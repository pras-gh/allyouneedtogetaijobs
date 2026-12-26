// Pulls current AI job postings from the public job-board APIs that companies use for their own
// careers pages (Greenhouse, Lever, Ashby), keeps roles in India or remote that fit one of the
// site's six roles, and writes jobs.json. Run by .github/workflows/jobs.yml every day.
// Usage: node scripts/fetch-jobs.mjs   (Node 20+, no dependencies)
import { writeFile, readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';

// The keyword list lives in index.html (JD_TERMS) so the site and this script always agree.
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const TERMS = JSON.parse(html.slice(html.indexOf('/*TERMS*/') + 9, html.indexOf('/*END*/'))).map(([label, rx]) => [label, new RegExp(rx, 'gi')]);
// Keywords a job description asks for, most important first: [label, weight]. Mentioned more, or in the title, weighs more.
export function jdKeywords(title, text) {
  const out = [];
  for (const [label, rx] of TERMS) {
    const n = (String(text).match(rx) || []).length; rx.lastIndex = 0;
    const inTitle = rx.test(title); rx.lastIndex = 0;
    if (n || inTitle) out.push([label, Math.min(3, n) + (inTitle ? 2 : 0)]);
  }
  return out.sort((a, b) => b[1] - a[1]).slice(0, 25);
}
const yearsAsked = text => { const m = [...String(text).matchAll(/(\d{1,2})\s*\+?\s*(?:years|yrs)/gi)].map(m => +m[1]).filter(n => n > 0 && n < 20); return m.length ? Math.min(...m) : 0; };

// [display name, ATS, board id]. A board that fails or has moved is skipped and logged.
// To add a company: find its careers page URL (boards.greenhouse.io/<id>, jobs.lever.co/<id> or jobs.ashbyhq.com/<id>).
export const COMPANIES = [
  ['Anthropic', 'greenhouse', 'anthropic'],
  ['Databricks', 'greenhouse', 'databricks'],
  ['Scale AI', 'greenhouse', 'scaleai'],
  ['Stripe', 'greenhouse', 'stripe'],
  ['Vercel', 'greenhouse', 'vercel'],
  ['Glean', 'greenhouse', 'gleanwork'],
  ['AssemblyAI', 'greenhouse', 'assemblyai'],
  ['Together AI', 'greenhouse', 'togetherai'],
  ['CoreWeave', 'greenhouse', 'coreweave'],
  ['Groww', 'greenhouse', 'groww'],
  ['Palantir', 'lever', 'palantir'],
  ['Meesho', 'lever', 'meesho'],
  ['CRED', 'lever', 'cred'],
  ['Zeta', 'lever', 'zeta'],
  ['OpenAI', 'ashby', 'openai'],
  ['Cohere', 'ashby', 'cohere'],
  ['Perplexity', 'ashby', 'perplexity'],
  ['ElevenLabs', 'ashby', 'elevenlabs'],
  ['LangChain', 'ashby', 'langchain'],
  ['Runway', 'ashby', 'runway'],
  ['Replit', 'ashby', 'replit'],
  ['Modal', 'ashby', 'modal'],
  ['Pinecone', 'ashby', 'pinecone'],
  ['Notion', 'ashby', 'notion'],
  ['Supabase', 'ashby', 'supabase'],
  ['Sierra', 'ashby', 'sierra'],
  ['Harvey', 'ashby', 'harvey'],
  ['Sarvam AI', 'ashby', 'sarvam'],
  // Added 2026-12-25: companies with many open roles in India
  ['MongoDB', 'greenhouse', 'mongodb'],
  ['Okta', 'greenhouse', 'okta'],
  ['Zscaler', 'greenhouse', 'zscaler'],
  ['Rubrik', 'greenhouse', 'rubrik'],
  ['InMobi', 'greenhouse', 'inmobi'],
  ['GitLab', 'greenhouse', 'gitlab'],
  ['HackerRank', 'greenhouse', 'hackerrank'],
  ['Twilio', 'greenhouse', 'twilio'],
  ['Sumo Logic', 'greenhouse', 'sumologic'],
  ['Elastic', 'greenhouse', 'elastic'],
  ['Datadog', 'greenhouse', 'datadog'],
  ['Druva', 'greenhouse', 'druva'],
  ['Coinbase', 'greenhouse', 'coinbase'],
  ['Paytm', 'lever', 'paytm'],
  ['Mindtickle', 'lever', 'mindtickle'],
  ['Snowflake', 'ashby', 'snowflake'],
  ['Atlan', 'ashby', 'atlan']
];

// Same skill names as SKILLS in index.html
const SKILL_RX = [
  ['Python', /\bpython\b/i], ['TypeScript', /\btypescript\b/i], ['SQL', /\bsql\b/i], ['RAG', /\bRAG\b|retrieval/], ['Agents', /\bagent/i],
  ['Evals', /\bevals?\b|evaluation/i], ['Fine-tuning', /fine-?tun|post-training|\bRLHF\b/i], ['PyTorch', /pytorch/i], ['Serving', /inference|serving|latency/i],
  ['CUDA', /\bcuda\b|\bgpu kernel|triton\b/i], ['Voice', /\bvoice\b|speech|\baudio\b/i], ['Product', /product manag|roadmap|\bPRD\b/i], ['Strategy', /strategy|stakeholder|go-to-market/i]
];
// First match wins. Titles that match none are not AI-career roles we cover (sales, legal, recruiting...).
const ROLE_RX = [
  ['fde', /forward[- ]deployed|solutions? (engineer|architect)|customer engineer|deployment (engineer|strategist)|field engineer|implementation engineer|applied (ai )?engineer.*customer/i],
  ['aipm', /product manager|program manager|product lead|head of product|group product/i],
  ['ana', /data scientist|data analyst|analytics|business intelligence|data engineer|insights/i],
  ['cons', /consultant|strategist|transformation|engagement manager|ai advisor|solutions consultant/i],
  ['mle', /machine learning|\bml\b|research (engineer|scientist)|inference|training|pre-?training|post-?training|deep learning|computer vision|\bnlp\b|model|cuda|gpu|kernel/i],
  ['aie', /\bai\b|llm|genai|generative|agent|applied|software engineer|full[- ]?stack|backend|platform engineer|developer/i]
];
const SKIP_RX = /recruit|sales|account (executive|manager)|legal|counsel|finance|accountant|payroll|office|executive assistant|marketing|design(er)?\b|security officer|facilities|people partner|hr\b|talent/i;
const INDIA_RX = /india|bengaluru|bangalore|mumbai|delhi|gurgaon|gurugram|noida|hyderabad|pune|chennai|kolkata|ahmedabad/i;
const REMOTE_RX = /remote|anywhere|distributed/i;
// Remote roles tied to another country or region aren't open to most of our readers
const ELSEWHERE_RX = /\b(us|usa|u\.s\.|united states|canada|uk|united kingdom|europe|emea|eu|americas|north america|latam|germany|france|spain|netherlands|ireland|poland|australia|japan|brazil|mexico|california|new york|texas|washington|seattle|san francisco|ontario|toronto|amer|denmark|sweden|switzerland|singapore|israel|korea|china|travel[- ]required)\b/i;

const strip = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ');
const day = d => { const t = new Date(d); return isNaN(t) ? '' : t.toISOString().slice(0, 10); };
async function getJSON(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'aijobs-feed/1.0', Accept: 'application/json' }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
async function fromBoard([name, ats, id]) {
  if (ats === 'greenhouse') {
    const d = await getJSON(`https://boards-api.greenhouse.io/v1/boards/${id}/jobs?content=true`);
    return d.jobs.map(j => ({ title: j.title, loc: j.location?.name || '', url: j.absolute_url, posted: day(j.first_published || j.updated_at), text: strip(j.content), pay: '' }));
  }
  if (ats === 'lever') {
    const d = await getJSON(`https://api.lever.co/v0/postings/${id}?mode=json`);
    return d.map(j => ({ title: j.text, loc: [j.categories?.location, ...(j.categories?.allLocations || [])].filter(Boolean).join(' · '), url: j.hostedUrl, posted: day(j.createdAt), text: j.descriptionPlain + ' ' + strip(j.additionalPlain), pay: j.salaryRange ? `${j.salaryRange.currency} ${j.salaryRange.min}–${j.salaryRange.max}` : '' }));
  }
  const d = await getJSON(`https://api.ashbyhq.com/posting-api/job-board/${id}?includeCompensation=true`);
  return d.jobs.filter(j => j.isListed !== false).map(j => ({ title: j.title, loc: [j.location, ...(j.secondaryLocations || []).map(s => s.location)].filter(Boolean).join(' · '), url: j.jobUrl, posted: day(j.publishedAt), text: j.descriptionPlain || strip(j.descriptionHtml), pay: j.compensation?.compensationTierSummary || '' }));
}
// Bengaluru jobs list kept in a published Google Sheet (Company, Role, Domain, Experience, Apply, Added).
// Only the IT and tech domains below go in the feed. Add a domain name from the sheet to take more.
export const SHEET_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTdZZUPqnGDnHDOIBKJwXLkuQ-SoV9-g__pPwxqueJkOyRXIsLSqggCz9-DdGHfEAhe2lhVSfZRH6pg/pubhtml';
export const SHEET_DOMAINS = ['Software engineering', 'Data & AI', 'Cloud, DevOps & IT', 'Enterprise apps (SAP, Salesforce & more)', 'Hardware & semiconductor', 'Analytics & business analysis', 'Product, program & design'];
const unent = s => String(s || '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, '&');
const cellText = c => unent(c.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
// Sheet links go through google.com/url?q=<real link>; keep the real link
const unwrap = href => { const u = unent(href); try { const g = new URL(u); return g.hostname.endsWith('google.com') && g.pathname === '/url' ? g.searchParams.get('q') || '' : u; } catch { return ''; } };
export function parseSheet(html) {
  const out = [];
  for (const [row] of html.matchAll(/<tr[\s\S]*?<\/tr>/g)) {
    const cells = [...row.matchAll(/<td[\s\S]*?<\/td>/g)].map(m => m[0]);
    if (cells.length < 6) continue;
    const [company, title, domain, exp, , added] = cells.map(cellText);
    const href = (cells[4].match(/href="([^"]+)"/) || [])[1];
    if (!company || !title || company === 'Company' || !href) continue;
    out.push({ company, title, domain, url: unwrap(href), posted: day(added + " UTC"), years: +((exp.match(/\d+/) || [0])[0]), loc: 'Bengaluru, India', text: '', pay: '' });
  }
  return out;
}
export async function fromSheet() {
  // The sheet page loads its tab in a frame; read the frame's own page
  const page = await fetch(SHEET_URL, { signal: AbortSignal.timeout(30000) }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); });
  const gids = [...new Set([...page.matchAll(/gid=(\d+)/g)].map(m => m[1]))];
  const rows = [];
  for (const gid of gids.length ? gids : ['0']) {
    const r = await fetch(`${SHEET_URL}/sheet?headers=false&gid=${gid}`, { signal: AbortSignal.timeout(60000) });
    if (r.ok) rows.push(...parseSheet(await r.text()));
  }
  const kept = rows.filter(j => SHEET_DOMAINS.includes(j.domain));
  // The sheet has no descriptions. Its Apply links are myjobb.ai jobs, and blrjobs.in (same jobs, same ids,
  // robots.txt allows /job/) has each one's JobPosting data. A job it reports closed (410) is dropped.
  const open = []; let next = 0, closed = 0, described = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (next < kept.length) {
      const j = kept[next++];
      const id = (j.url.match(/\/(\d{5,})(?:[/?#]|$)/) || [])[1];
      if (id) {
        try {
          const r = await fetch(`https://blrjobs.in/job/${id}/`, { headers: { 'User-Agent': 'aijobs-feed/1.0' }, signal: AbortSignal.timeout(30000) });
          if (r.status === 404 || r.status === 410) { closed++; continue; }
          if (r.ok) {
            const html = await r.text();
            const ld = ldJob(html);
            if (ld?.validThrough && new Date(ld.validThrough) < new Date()) { closed++; continue; }
            if (ld?.description) { j.text = strip(ld.description); described++; }
            if (!j.years && ld?.experienceRequirements?.monthsOfExperience) j.years = Math.round(ld.experienceRequirements.monthsOfExperience / 12);
          }
        } catch { /* keep the row without a description */ }
      }
      open.push(j);
    }
  }));
  console.log(`✓ Google Sheet: ${rows.length} jobs, ${kept.length} in IT and tech domains, ${closed} closed, ${described} with descriptions`);
  return open;
}

// New Bangalore IT jobs, found on their own every day so the feed doesn't depend on someone adding sheet rows.
// blrjobs.in's sitemap lists its newest ~3,000 job pages (robots.txt allows everything but /api/). We keep the
// ones whose title looks like IT, read each page's JobPosting data (4 requests at a time) and keep the newest.
export const BLR_MAX = 400;
const IT_RX = /software|developer|programmer|\bsde\b|sdet|devops|devsecops|\bsre\b|site reliability|cloud|data (engineer|scientist|analyst|architect)|data eng|big data|databricks|snowflake|pyspark|spark|airflow|\betl\b|machine learning|\bml\b|\bai\b|genai|gen ai|llm|nlp|computer vision|deep learning|qa (engineer|automation|lead)|test automation|automation (test|engineer)|selenium|cyber|security (engineer|analyst|architect)|soc analyst|network (engineer|admin)|networking|embedded|firmware|vlsi|asic|fpga|\bsap\b|salesforce|servicenow|full[- ]?stack|front[- ]?end|back[- ]?end|\bmern\b|\bmean\b|mobile app|android|\bios\b|flutter|react|angular|node\.?js|java\b|python|\.net|golang|kubernetes|terraform|\baws\b|azure|\bgcp\b|database|\bdba\b|\bsql\b|\bit support|desktop support|helpdesk|service desk|system administrator|sysadmin|solutions? architect|tech(nical)? lead|engineering manager|power bi|tableau|business intelligence|product manager/i;
const NOT_IT_RX = /mechanical|civil|electrical|chemical|instrumentation|process engineer|site engineer|quality engineer|\bqc\b|cad\b|design engineer|nesting|sourcing|plant|hvac|operator|application engineer|sales|business development|marketing|\bhr\b|human resources|recruit|talent|accountant|accounts|finance|teacher|nurse|doctor|surgeon|pharma|legal|customer support|customer service|telecaller|voice|driver|delivery|chef|cook|front office|aviation|hotel|retail|store/i;
const ldJob = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => { try { return JSON.parse(m[1]); } catch { return null; } }).find(d => d && d['@type'] === 'JobPosting');
export async function fromBlrJobs(skipIds = new Set()) {
  const get = url => fetch(url, { headers: { 'User-Agent': 'aijobs-feed/1.0' }, signal: AbortSignal.timeout(30000) });
  const r = await get('https://blrjobs.in/sitemap.xml'); if (!r.ok) throw new Error('sitemap HTTP ' + r.status);
  const all = [...(await r.text()).matchAll(/<loc>https:\/\/blrjobs\.in\/job\/(\d+)\/([a-z0-9-]*)<\/loc>/g)];
  const slugText = slug => slug.replace(/-/g, ' ');
  const ids = all.filter(([, id, slug]) => !skipIds.has(id) && IT_RX.test(slugText(slug)) && !NOT_IT_RX.test(slugText(slug))).map(([, id]) => id);
  const out = []; let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    // The sitemap lists newest first, so stop once we have enough
    while (next < ids.length && out.length < BLR_MAX) {
      const id = ids[next++];
      try {
        const res = await get(`https://blrjobs.in/job/${id}/`); if (!res.ok) continue;
        const ld = ldJob(await res.text());
        if (!ld?.title || (ld.validThrough && new Date(ld.validThrough) < new Date())) continue;
        const title = unent(ld.title).trim();
        if (!IT_RX.test(title) || NOT_IT_RX.test(title)) continue;
        const months = ld.experienceRequirements?.monthsOfExperience;
        out.push({ company: unent(ld.hiringOrganization?.name || '').trim(), title, loc: `${ld.jobLocation?.address?.addressLocality || 'Bengaluru'}, India`,
          url: ld.url || `https://blrjobs.in/job/${id}/`, posted: day(ld.datePosted), text: strip(ld.description), pay: '', years: months ? Math.round(months / 12) : 0 });
      } catch { /* page failed: skip it */ }
    }
  }));
  out.sort((a, b) => b.posted.localeCompare(a.posted));
  console.log(`✓ blrjobs.in: ${all.length} jobs in sitemap, ${ids.length} look like IT, read ${next}, keeping the newest ${Math.min(BLR_MAX, out.length)}`);
  return out.slice(0, BLR_MAX);
}

const shortLoc = loc => {
  const parts = [...new Set(loc.split(/\s*[·;|]\s*|\s*,\s*(?=[A-Z][a-z]+\s*(?:$|[·;|]))/).map(s => s.trim()).filter(Boolean))];
  const remote = parts.find(p => REMOTE_RX.test(p));
  let india = parts.filter(p => INDIA_RX.test(p) && p !== remote);
  if (india.length > 1) india = india.filter(p => !/^india$/i.test(p));   // "Bengaluru · India" -> "Bengaluru"
  const city = p => p.replace(/bangalore/i, 'Bengaluru').replace(/,?\s*india$/i, '').trim() || 'India';
  return [...new Set([...india.slice(0, 2).map(city), remote])].filter(Boolean).join(' · ').slice(0, 60) || loc.slice(0, 60);
};

// keepAll: keep every role (the sheet's IT jobs), with role '' when it isn't one of the six AI roles
export function pick(name, raw, keepAll = false) {
  const out = [];
  for (const j of raw) {
    if (!j.url || !/^https:\/\//.test(j.url) || !j.title || (!keepAll && SKIP_RX.test(j.title))) continue;
    const india = INDIA_RX.test(j.loc);
    // Remote roles tied to another region ("Remote - US", "Remote, Europe") aren't open to most of our readers
    const remote = REMOTE_RX.test(j.loc) && !ELSEWHERE_RX.test(j.loc);
    if (!india && !remote) continue;
    const role = (ROLE_RX.find(([, rx]) => rx.test(j.title)) || [])[0] || (keepAll ? '' : null);
    if (role === null) continue;
    const blob = j.title + ' ' + (j.text || '');
    const skills = SKILL_RX.filter(([, rx]) => rx.test(blob)).map(([s]) => s).slice(0, 6);
    out.push([j.title.trim().slice(0, 90), j.company || name, shortLoc(j.loc), String(j.pay || '').slice(0, 40), j.posted || '', role, skills.length || keepAll ? skills : ['Python'], j.url, india ? 'india' : 'remote', jdKeywords(j.title, j.text || ''), j.years || yearsAsked(j.text)]);
  }
  return out;
}

async function main() {
  const all = []; const report = [];
  const results = await Promise.allSettled(COMPANIES.map(fromBoard));
  results.forEach((r, i) => {
    const [name, ats, id] = COMPANIES[i];
    if (r.status === 'rejected') { report.push(`✗ ${name} (${ats}/${id}): ${r.reason.message}`); return; }
    const kept = pick(name, r.value); all.push(...kept);
    report.push(`✓ ${name}: ${r.value.length} open, ${kept.length} kept`);
  });
  console.log(report.join('\n'));
  // Newest first, at most 25 per company so one big board doesn't drown the rest, 300 in total.
  all.sort((a, b) => b[4].localeCompare(a[4]));
  const per = {}; const jobs = all.filter(j => (per[j[1]] = (per[j[1]] || 0) + 1) <= 25).slice(0, 300);
  // Every IT job from the Google Sheet, newest first, after the careers-page roles
  try {
    const seen = new Set(jobs.map(j => j[7]));
    jobs.push(...pick('', await fromSheet(), true).filter(j => j[1] && !seen.has(j[7]) && seen.add(j[7])).sort((a, b) => b[4].localeCompare(a[4])));
  } catch (e) { console.log(`✗ Google Sheet: ${e.message}`); }
  // Fresh Bangalore IT jobs found on their own (skipping ones the sheet already has)
  try {
    const seen = new Set(jobs.map(j => j[7]));
    const sheetIds = new Set(jobs.map(j => (j[7].match(/myjobb\.ai\/jobs\/[^/]+\/(\d+)/) || [])[1]).filter(Boolean));
    jobs.push(...pick('', await fromBlrJobs(sheetIds), true).filter(j => j[1] && !seen.has(j[7]) && seen.add(j[7])));
  } catch (e) { console.log(`✗ blrjobs.in: ${e.message}`); }
  if (jobs.length < 10) {
    let prev = 0; try { prev = JSON.parse(await readFile('jobs.json', 'utf8')).jobs.length; } catch {}
    if (prev > jobs.length) { console.error(`Only ${jobs.length} jobs found (had ${prev}). Keeping the old file.`); process.exit(1); }
  }
  const companies = new Set(jobs.map(j => j[1])).size;
  await writeFile('jobs.json', JSON.stringify({ updated: new Date().toISOString(), companies, jobs }, null, 0) + '\n');
  console.log(`Wrote ${jobs.length} jobs from ${companies} companies.`);
}
if (import.meta.url === `file://${process.argv[1]}`) main();
