// Checks every practice problem: fields, links, and that each solution passes while the starter code fails.
// Run: node scripts/check-practice.mjs   (needs python3 with numpy, nothing else)
// Add --examples to run the code in the RAG round too (needs fastapi, httpx, pytest, pandas and openpyxl)
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PROBLEMS, REPORTED, RAG_ROUND, POINTS } from '../practice/problems.mjs';
import { HARNESS } from '../practice/harness.mjs';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const schema = readFileSync(new URL('supabase/schema.sql', root), 'utf8');
const terms = new Set([...html.match(/\/\*TERMS\*\/([\s\S]*?)\/\*END\*\//)[1].matchAll(/\["([^"]+)","/g)].map(m => m[1]));
const roles = new Set([...html.match(/const ROLES = \[([\s\S]*?)\n\];/)[1].matchAll(/id:'(\w+)'/g)].map(m => m[1]));
const bad = [];
const need = (ok, msg) => { if (!ok) bad.push(msg); };

const ids = new Set();
for (const p of PROBLEMS) {
  const at = p.id;
  need(!ids.has(at), `${at}: id used twice`); ids.add(at);
  need(/^[a-z0-9-]{2,40}$/.test(at), `${at}: id must be lower-case letters, digits and dashes`);
  need(p.d in POINTS && ['py', 'sql', 'design'].includes(p.k) && p.t && p.c && p.q && p.why && p.hints.length, `${at}: a field is missing`);
  need(p.r.length && p.r.every(r => roles.has(r)), `${at}: unknown role in ${p.r}`);
  need(p.s.every(s => terms.has(s)), `${at}: skill not in JD_TERMS: ${p.s.filter(s => !terms.has(s))}`);
  need(p.at.every(([c, u]) => c && /^https:\/\//.test(u || '')), `${at}: company without a link`);
  if (p.k === 'design') need(p.check.length >= 5, `${at}: checklist too short`);
  if (p.k === 'py') need(p.tests.some(t => !t[1]) && p.tests.some(t => t[1]), `${at}: needs visible and hidden tests`);
  const row = schema.match(new RegExp(`\\('${at}', *(\\d+)\\)`));
  if (p.k === 'design') need(!row, `${at}: design problems earn no points, remove it from schema.sql`);
  else need(row && +row[1] === POINTS[p.d], `${at}: schema.sql should list ('${at}', ${POINTS[p.d]})`);
}
for (const [, id] of (schema.match(/insert into public\.practice_problems[\s\S]*?on conflict/) || [''])[0].matchAll(/\('([a-z0-9-]+)', *\d+\)/g)) need(ids.has(id), `schema.sql lists ${id}, which is not a problem`);
for (const [q, cos, r, s, round, when, url, id] of REPORTED) {
  need(r.every(x => roles.has(x)) && s.every(x => terms.has(x)), `reported "${q}": unknown role or skill`);
  need(Array.isArray(cos) && round && /^(\d{4}(-\d\d)?)?$/.test(when) && /^https:\/\//.test(url), `reported "${q}": check the round, date and link`);
  need(!id || ids.has(id), `reported "${q}": no problem called ${id}`);
}

for (const x of RAG_ROUND) {
  need(!ids.has(x.id) && /^rag-[a-z0-9-]{2,40}$/.test(x.id), `${x.id}: id used twice or badly written`); ids.add(x.id);
  need(x.q && x.t && x.a.length > 150 && x.skills.length && x.skills.every(s => terms.has(s)) && x.roles.every(r => roles.has(r)), `${x.id}: a field is missing, or an unknown skill or role`);
  need((x.a.match(/`/g) || []).length % 2 === 0, `${x.id}: a backtick is not closed`);
}

const jobs = PROBLEMS.filter(p => p.k !== 'design').map(({id, k, pre = '', start, sol, tests, db, db2, ord}) => ({id, k, pre, start, sol, tests, db, db2, ord: !!ord}));
const py = HARNESS + String.raw`
import sqlite3
def rows(setup, sql, ordered):
    con = sqlite3.connect(":memory:")
    con.executescript(setup)
    cur = con.execute(sql)
    got = cur.fetchall()
    return [c[0] for c in cur.description], got if ordered else sorted(got, key=repr)
jobs, verbose = json.loads(sys.stdin.read()), "-v" in sys.argv
for p in jobs:
    if p["k"] == "sql":
        for name in ("db", "db2"):
            try:
                cols, got = rows(p[name], p["sol"], p["ord"])
                if verbose: print("  ", p["id"], name, cols, got, file=sys.stderr)
                if not got: print(p["id"], name, "the solution returns no rows")
            except Exception as e:
                print(p["id"], name, e)
        continue
    tests = [t[0] for t in p["tests"]]
    good = json.loads(check(json.dumps({"pre": p["pre"], "code": p["sol"], "solution": p["sol"], "tests": tests})))
    if good["error"]: print(p["id"], good["error"])
    for r in good["results"]:
        if verbose: print("  ", p["id"], "|", r["test"].split("\n")[-1][:90], "=>", r["want"][:260], r.get("ms"), file=sys.stderr)
        if not r["ok"]: print(p["id"], "solution fails:", r["test"], r["error"] or r["got"])
    empty = json.loads(check(json.dumps({"pre": p["pre"], "code": p["start"], "solution": p["sol"], "tests": tests})))
    if empty["results"] and all(r["ok"] for r in empty["results"]): print(p["id"], "the starter code already passes")
`;
const run = spawnSync('python3', ['-W', 'error::RuntimeWarning', '-c', py, ...process.argv.slice(2)], {input: JSON.stringify(jobs), encoding: 'utf8'});
if (process.argv.includes('-v')) console.log(run.stderr);
if (run.status) bad.push(run.stderr);
bad.push(...run.stdout.split('\n').filter(Boolean));
if (process.argv.includes('--examples')) for (const x of RAG_ROUND.filter(x => x.run)) {
  const dir = mkdtempSync(join(tmpdir(), 'rag-')); writeFileSync(join(dir, 'test_example.py'), x.code);
  const r = spawnSync('python3', [...(/^def test_/m.test(x.code) ? ['-m', 'pytest', '-q'] : []), 'test_example.py'], {cwd: dir, encoding: 'utf8'});
  need(r.status === 0, `${x.id}: the example fails\n${r.stdout}${r.stderr}`);
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
const n = k => PROBLEMS.filter(p => p.k === k).length;
console.log(`All good: ${n('py')} Python, ${n('sql')} SQL and ${n('design')} design problems, ${REPORTED.length} reported questions, ${RAG_ROUND.length} RAG questions with solutions.`);
