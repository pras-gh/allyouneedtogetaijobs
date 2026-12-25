// Reads AI interview question lists that people keep up to date on GitHub under open licenses, tags each question with
// skills and roles, merges repeats, and writes questions.json. Run by .github/workflows/questions.yml every week.
// Questions reported for a named company are added by hand in practice/reported.mjs instead.
// Usage: node scripts/fetch-questions.mjs   (Node 20+, no dependencies; -v prints merged repeats)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

// Same keyword list as the site (JD_TERMS in index.html)
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const TERMS = JSON.parse(html.slice(html.indexOf('/*TERMS*/') + 9, html.indexOf('/*END*/'))).map(([label, rx]) => [label, new RegExp(rx, 'i')]);
const OUT = new URL('../questions.json', import.meta.url);

/* Only add a list whose license allows reuse. Each question links back to its list, which covers attribution.
   parse gets the Markdown and returns [question, section] pairs. */
const bullets = (from, to) => md => {
  const out = []; let section = '', on = !from;
  for (const line of md.split('\n')) {
    const h = line.match(/^(#{2,4})\s+(.+)|^\*\*([^*]+)\*\*$/);
    if (h) { section = (h[2] || h[3]).trim(); if (from && from.test(section)) on = true; else if (to && to.test(section)) on = false; continue; }
    const b = on && line.match(/^- (?!Answer)(.+)/);
    if (b) out.push([b[1], section]);
  }
  return out;
};
const boldQuestions = md => {
  const out = []; let section = '';
  for (const line of md.split('\n')) {
    const h = line.match(/^## (.+)/); if (h) section = h[1].trim();
    const b = line.match(/^\*\*(.+\?)\s*\S*\s*\*\*/); if (b) out.push([b[1], section]);
  }
  return out;
};
const tableRows = md => [...md.matchAll(/^\| *Q\d+ *\| *(.+?) *\| *\[Answer\]/gm)].map(m => [m[1], 'LLM fundamentals']);
const LISTS = [
  {name:'AI Engineering Interview Questions', repo:'amitshekhariitbhu/ai-engineering-interview-questions', file:'README.md', license:'Apache-2.0', parse: bullets(/^LLM Fundamentals$/i, /^License/i)},
  {name:'AIML Interviews', repo:'alirezadir/AIMLInterviews', file:'src/genai/llm-fundamentals.md', license:'MIT', parse: bullets(/Sample questions/i, /^\d+\. (?!Sample)/)},
  {name:'LLM Interview Questions Hub', repo:'KalyanKS-NLP/LLM-Interview-Questions-and-Answers-Hub', file:'README.md', license:'Apache-2.0', parse: tableRows},
  {name:'Data Science Interviews: theory', repo:'alexeygrigorev/data-science-interviews', file:'theory.md', license:'CC BY 4.0', parse: boldQuestions, roles:['mle','ana']}
];

const ROLE_RULES = [
  ['aipm', /product manager|\bPM\b|stakeholder|\bROI\b|roadmap|user trust|executive|prioriti[sz]e|success metric/i],
  ['cons', /\bROI\b|stakeholder|business|executive|cost|build (vs|or) buy|governance|compliance|traditional software/i],
  ['fde', /customer|enterprise|deploy|integrat|on-prem|permissions|debug/i],
  ['ana', /\bSQL\b|A\/B|statistic|p-value|regression|clustering|time series|distribution|dashboard|precision|recall/i],
  ['mle', /train|fine-?tun|LoRA|gradient|quanti[sz]|distill|transformer|attention|\bGPU|inference|KV cache|neural|\bloss\b|regulari|classif|regression|embedding|RLHF|DPO|GRPO|mixture|decod|random forest|boosting|clustering|overfit|batch/i],
  ['aie', /\bRAG\b|retriev|agent|prompt|\bLLM|embedding|vector|chunk|\bMCP\b|tool|eval|guardrail|hallucinat|context|token|latency|stream|cach|fine-?tun|design/i]
];
// Sections that several roles get asked about, whatever the wording
const GROUP_ROLES = [[/behaviou?ral|scenario/i, ['aipm','cons','fde','aie']], [/safety|responsible/i, ['aipm','cons']], [/system design|LLMOps|\(RAG\)|agentic/i, ['fde']], [/^evaluation/i, ['aipm']]];
const clean = s => s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\$\\sqrt\{d_k\}\$/g, '√d_k').replace(/\*\*|`|<[^>]+>/g, '').replace(/[\u{1F300}-\u{1FAFF}⭐‍️\u2600-\u27BF]/gu, '').replace(/\s+/g, ' ').trim();
const STOP = new Set('a an the is are do does did you your we i it its of to in on for and or with how what why when which would can explain describe between use used using be that this from'.split(' '));
const words = q => new Set(q.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w)).map(w => w.replace(/(ing|s)$/, '')));
const alike = (a, b) => { let n = 0; for (const w of a) if (b.has(w)) n++; return n / (a.size + b.size - n || 1); };

const old = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : null;
const before = new Map((old ? old.questions : []).map(x => [x.q, x]));
const today = new Date().toISOString().slice(0, 10);
const all = [];
for (const [src, list] of LISTS.entries()) {
  const page = `https://github.com/${list.repo}/blob/HEAD/${list.file}`;
  const kept = () => { const k = old ? old.sources.findIndex(s => s.url === page) : -1; return k < 0 ? [] : old.questions.filter(x => x.src === k).map(x => [x.q, x.group]); };
  let found = [];
  try {
    const r = await fetch(`https://raw.githubusercontent.com/${list.repo}/HEAD/${list.file}`, {signal: AbortSignal.timeout(20000)});
    if (!r.ok) throw new Error('HTTP ' + r.status);
    found = list.parse(await r.text());
  } catch (e) { console.warn(`${list.name}: ${e.message}`); }
  const last = kept();
  // The page moved or its layout changed: keep last week's questions rather than lose them
  if (found.length < 5 || found.length < last.length / 2) { console.warn(`${list.name}: found only ${found.length}, keeping the last ${last.length}`); found = last; }
  console.log(`${list.name}: ${found.length}`);
  for (const [raw, group] of found) {
    const q = clean(raw); if (q.length < 15 || q.length > 260 || (!q.includes('?') && q.split(' ').length < 5)) continue;
    const w = words(q); const same = all.find(x => alike(x.w, w) >= .8);
    if (same) { if (process.argv.includes('-v')) console.log(`  same: ${q}  =  ${same.q}`); same.in.add(src); continue; }
    const text = `${q} ${group}`; const inQ = TERMS.filter(([, rx]) => rx.test(q));   // the section name only helps when the question names no skill
    const roles = [...new Set([...(list.roles || []), ...ROLE_RULES.filter(([, rx]) => rx.test(text)).map(r => r[0]), ...GROUP_ROLES.filter(([rx]) => rx.test(group)).flatMap(g => g[1])])];
    all.push({q, w, in:new Set([src]), src, group:clean(group).replace(/^\d+\.\s*/, ''), url:page, roles: roles.length ? roles : ['aie','mle'],
      skills: (inQ.length ? inQ : TERMS.filter(([, rx]) => rx.test(text))).map(t => t[0]).slice(0, 6)});
  }
}
if (!all.length) { console.error('No questions found. questions.json is unchanged.'); process.exit(1); }
const questions = all.sort((a, b) => b.in.size - a.in.size).map(({q, src, group, url, roles, skills, in: lists}) => {
  const first = before.has(q) ? before.get(q).first : old ? today : '';   // empty for the first import, so not everything is marked New
  return {q, src, group, url, roles, skills, lists:lists.size, ...(first && {first})};
});
writeFileSync(OUT, JSON.stringify({updated:today, sources:LISTS.map(l => ({name:l.name, url:`https://github.com/${l.repo}/blob/HEAD/${l.file}`, license:l.license})), questions:null})
  .replace('"questions":null', '"questions":[\n' + questions.map(x => JSON.stringify(x)).join(',\n') + '\n]') + '\n');
console.log(`Wrote ${questions.length} questions`);
