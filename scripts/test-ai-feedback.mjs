// Tests for supabase/functions/ai-feedback with fake Supabase and fake Claude. Run: node scripts/test-ai-feedback.mjs
// (Node 22.18+ runs the .ts files directly.)
import assert from 'node:assert/strict';
import { handle } from '../supabase/functions/ai-feedback/index.ts';
import { checkQuota, cleanOutput, readInput, readLimits } from '../supabase/functions/ai-feedback/lib.ts';

const RESUME = `Asha Rao · Bengaluru · github.com/asha · linkedin.com/in/asha
Experience
Software Engineer, Acme Payments (2022 to now)
- Worked on the search service for merchants.
- Built a RAG chatbot over support docs with LangChain and pgvector, cutting tickets by 18%.
- Responsible for on-call and various bug fixes.
Projects
- Eval harness for an LLM summariser with 200 hand-labelled cases.
Skills: Python, TypeScript, SQL, Docker, AWS.
Education: B.Tech, Computer Science, 2022. ` + 'More detail about the work and results. '.repeat(10);

const env = { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'svc', ANTHROPIC_API_KEY: 'k' };
function fakeDb({ pro = false, admin = false, times = [] } = {}) {
  const calls = [];
  const f = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    const u = String(url);
    const ok = body => new Response(JSON.stringify(body), { status: 200 });
    if (u.endsWith('/auth/v1/user')) return init.headers.Authorization === 'Bearer good' ? ok({ id: '11111111-1111-1111-1111-111111111111', email: 'Asha@Example.com' }) : new Response('no', { status: 401 });
    if (u.includes('/entitlements?')) { assert.ok(u.includes('email=eq.asha%40example.com')); return ok(pro ? [{ pro: true, expires_at: null }] : []); }
    if (u.includes('/admins?')) return ok(admin ? [{ email: 'asha@example.com' }] : []);
    if (u.includes('/ai_usage?')) return ok(times.map(t => ({ created_at: t })));
    if (u.endsWith('/ai_usage') && init.method === 'POST') return new Response(null, { status: 201 });
    throw new Error('unexpected ' + u);
  };
  return { f, calls };
}
const req = (body, token = 'good') => new Request('https://x/functions/v1/ai-feedback', { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify(body) });
const resumeReview = { score: 61, verdict: 'Good start.', strengths: ['RAG bullet has a number'], fixes: [{ priority: 'high', issue: '"Worked on the search service"', fix: 'Say what you built and the result.' }],
  rewrites: [{ before: 'Worked on the search service for merchants.', after: 'Rebuilt merchant search, cutting p95 latency by [X]%.', why: 'Verb and result.' }, { before: 'Led a team of 40 at Google', after: 'x', why: 'made up' }],
  missing: ['Evals in production'], questions: ['How did you measure the 18%?'] };
let asked = null;
const ask = async a => { asked = a; return { data: a.schema.properties.improved_answer ? { score: 72, verdict: 'Pass.', good: ['clear'], missing: ['trade-offs'], improved_answer: 'Better.', follow_up: 'Why?' } : resumeReview }; };

// 1. Signed out is refused before anything else happens
{ const { f } = fakeDb(); const r = await handle(req({ kind: 'resume', resume: RESUME }, 'bad'), env, ask, f);
  assert.equal(r.status, 401); assert.equal((await r.json()).error.code, 'signin'); }

// 2. Not set up (no API key)
{ const { f } = fakeDb(); const r = await handle(req({ kind: 'resume', resume: RESUME }), { ...env, ANTHROPIC_API_KEY: '' }, ask, f);
  assert.equal(r.status, 503); }

// 3. Pro user gets a cleaned review; made-up rewrite is dropped; usage is recorded
{ const { f, calls } = fakeDb({ pro: true }); asked = null;
  const r = await handle(req({ kind: 'resume', resume: RESUME, role: 'AI Engineer', job: { title: 'Applied AI Engineer', company: 'Razorpay', keywords: ['RAG', 'Evals'] } }), env, ask, f);
  assert.equal(r.status, 200); const j = await r.json();
  assert.equal(j.review.score, 61); assert.equal(j.review.rewrites.length, 1); assert.equal(j.pro, true); assert.equal(j.left, 14);
  assert.equal(asked.model, 'claude-opus-5-5'); assert.ok(asked.prompt.includes('Applied AI Engineer') && asked.prompt.includes('Razorpay'));
  assert.ok(calls.some(c => c.url.endsWith('/ai_usage') && c.init.method === 'POST' && JSON.parse(c.init.body).kind === 'resume')); }

// 4. Free user: one a week, then the paywall code
{ const { f } = fakeDb(); const r = await handle(req({ kind: 'mock', question: 'What is RAG?', reference: 'Retrieve then generate.', answer: 'You retrieve documents and then generate an answer from them.' }), env, ask, f);
  assert.equal(r.status, 200); assert.equal((await r.json()).review.score, 72); }
{ const { f } = fakeDb({ times: [new Date(Date.now() - 3 * 864e5).toISOString()] });
  const r = await handle(req({ kind: 'mock', question: 'Q?', answer: 'one two three four five six' }), env, ask, f);
  assert.equal(r.status, 429); assert.equal((await r.json()).error.code, 'pro'); }

// 5. Admins count as Pro; daily cap holds
{ const { f } = fakeDb({ admin: true, times: Array(15).fill(new Date().toISOString()) });
  const r = await handle(req({ kind: 'mock', question: 'Q?', answer: 'one two three four five six' }), env, ask, f);
  assert.equal(r.status, 429); assert.equal((await r.json()).error.code, 'limit'); }

// 6. Claude failure and refusal don't count as usage
{ const { f, calls } = fakeDb({ pro: true });
  let r = await handle(req({ kind: 'resume', resume: RESUME }), env, async () => { throw new Error('529'); }, f);
  assert.equal(r.status, 502);
  r = await handle(req({ kind: 'resume', resume: RESUME }), env, async () => ({ data: null, refused: true }), f);
  assert.equal(r.status, 422);
  assert.ok(!calls.some(c => c.url.endsWith('/ai_usage') && c.init.method === 'POST')); }

// 7. Input checks, quota maths, cleanup
assert.ok('error' in readInput({ kind: 'resume', resume: 'too short' }));
assert.ok('error' in readInput({ kind: 'other' }));
assert.equal(readInput({ kind: 'resume', resume: RESUME, job: { title: '', description: '' } }).job, undefined);
assert.deepEqual(readLimits(() => undefined), { proDaily: 15, proMonthly: 150, freePerWeek: 1 });
assert.equal(checkQuota(false, [], { proDaily: 1, proMonthly: 1, freePerWeek: 0 }).code, 'pro');
assert.equal(checkQuota(true, Array(150).fill(new Date(Date.now() - 5 * 864e5).toISOString()), readLimits(() => undefined)).code, 'limit');
assert.equal(cleanOutput('mock', { score: 140, good: 'x', missing: [1, 'a'] }).score, 100);
assert.deepEqual(cleanOutput('mock', { score: 140, good: 'x', missing: [1, 'a'] }).missing, ['a']);
const opt = await handle(new Request('https://x', { method: 'OPTIONS' }), env, ask, fakeDb().f);
assert.equal(opt.headers.get('access-control-allow-origin'), '*');
console.log('ai-feedback: all tests passed');
