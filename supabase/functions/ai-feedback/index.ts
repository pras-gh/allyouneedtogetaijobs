// Supabase Edge Function: real AI feedback on resumes and mock-interview answers (a Pro feature).
// The browser sends the resume or answer with the signed-in user's token. This function checks
// who they are and whether they have Pro, counts their reviews, asks Claude, and returns the review.
// Nothing the person sends is stored; only the time and type of each review (public.ai_usage).
//
// Deploy:  supabase functions deploy ai-feedback
// Secret:  supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
// Optional: AI_MODEL (default claude-opus-5-5), AI_PRO_DAILY (15), AI_PRO_MONTHLY (150), AI_FREE_PER_WEEK (1)
// (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided to every function automatically.)

import { SCHEMAS, SYSTEM, checkQuota, cleanOutput, isActivePro, mockPrompt, readInput, readLimits, resumePrompt } from './lib.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const fail = (code: string, message: string, status = 400) => json({ error: { code, message } }, status);

type Env = Record<string, string | undefined>;
type Ask = (args: { model: string; system: string; prompt: string; schema: object; effort: string }) => Promise<{ data: unknown; refused?: boolean }>;

export async function handle(req: Request, env: Env, ask: Ask, fetchFn: typeof fetch = fetch) {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return fail('method', 'Use POST.', 405);
  if (!env.ANTHROPIC_API_KEY) return fail('setup', 'AI feedback isn\'t switched on yet.', 503);
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const svc = env.SUPABASE_SERVICE_ROLE_KEY || '';
  const db = (path: string, init: RequestInit = {}) => fetchFn(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    ...init, headers: { apikey: svc, Authorization: `Bearer ${svc}`, 'Content-Type': 'application/json', ...(init.headers || {}) }
  });

  // 1. Who is asking (a real signed-in user, not just the public key)
  const u = token ? await fetchFn(`${env.SUPABASE_URL}/auth/v1/user`, { headers: { apikey: svc, Authorization: `Bearer ${token}` } }) : null;
  const user = u && u.ok ? await u.json() : null;
  if (!user || !user.id || !user.email) return fail('signin', 'Log in to get AI feedback.', 401);
  const email = String(user.email).toLowerCase();

  let body: unknown;
  try { body = await req.json(); } catch { return fail('input', 'Send a JSON body.'); }
  const input = readInput(body);
  if ('error' in input) return fail('input', input.error);

  // 2. Pro or admin? And how many reviews they've had lately
  const since = new Date(Date.now() - 31 * 864e5).toISOString();
  const [ent, adm, use] = await Promise.all([
    db(`entitlements?select=pro,expires_at&email=eq.${encodeURIComponent(email)}`),
    db(`admins?select=email&email=eq.${encodeURIComponent(email)}`),
    db(`ai_usage?select=created_at&user_id=eq.${user.id}&created_at=gte.${encodeURIComponent(since)}&order=created_at.desc&limit=1000`)
  ]);
  if (!ent.ok || !use.ok) return fail('db', 'Couldn\'t check your plan. Try again in a minute.', 500);
  const pro = isActivePro((await ent.json())[0]) || (adm.ok && (await adm.json()).length > 0);
  const quota = checkQuota(pro, (await use.json()).map((r: { created_at: string }) => r.created_at), readLimits(k => env[k]));
  if (!quota.ok) return fail(quota.code!, quota.message!, 429);

  // 3. Ask Claude
  let out;
  try {
    const r = await ask({
      model: env.AI_MODEL || 'claude-opus-5-5',
      system: SYSTEM,
      prompt: input.kind === 'resume' ? resumePrompt(input) : mockPrompt(input),
      schema: SCHEMAS[input.kind],
      effort: input.kind === 'resume' ? 'medium' : 'low'
    });
    if (r.refused) return fail('refused', 'The reviewer couldn\'t review this text. Try removing anything unusual and send it again.', 422);
    out = cleanOutput(input.kind, r.data, input);
  } catch (e) {
    console.error('Claude call failed', e);
    return fail('ai', 'The AI reviewer is busy. Try again in a minute.', 502);
  }
  if (!out) return fail('ai', 'The AI reviewer sent back something we couldn\'t read. Try again.', 502);

  // 4. Count it (only successful reviews count)
  await db('ai_usage', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ user_id: user.id, kind: input.kind }) });
  return json({ kind: input.kind, pro, left: quota.left, review: out });
}

// @ts-ignore: Deno global exists when deployed
if (typeof Deno !== 'undefined') {
  const { default: Anthropic } = await import('npm:@anthropic-ai/sdk@1.23.0');
  // @ts-ignore: Deno global
  const env = Deno.env.toObject();
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, timeout: 120_000 });
  const ask: Ask = async ({ model, system, prompt, schema, effort }) => {
    const msg = await client.beta.messages.create({
      model, max_tokens: 16000, system,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',   // if a safety check declines, the API retries on a fallback model
      output_config: { effort, format: { type: 'json_schema', schema } },
      messages: [{ role: 'user', content: prompt }]
    } as any);
    if (msg.stop_reason === 'refusal') return { data: null, refused: true };
    const text = msg.content.filter((b: any) => b.type === 'text').map((b: any) => b.text).join('');
    return { data: JSON.parse(text) };
  };
  // @ts-ignore: Deno global
  Deno.serve(req => handle(req, env, ask));
}
