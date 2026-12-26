/* Practice problems for the Interview tab. Loaded only when someone opens it.

   Every statement, dataset and solution is written for this site. `at` says which company reports asked for the
   same idea, with a link to where that was reported. It never means the company uses this wording.

   id     never change it: saved progress and the ranking (supabase/schema.sql) use it
   t, d   title, and Easy | Medium | Hard (10, 20 or 40 ranking points)
   k      'py' (Python with NumPy), 'sql' (SQLite) 'design' (whiteboard and a self-review checklist, no points)
          or 'talk' (answered in words, same kind of checklist, no points). Those are rows in talk-*.mjs, see problems-talk.mjs
   c      concept it is listed under
   r, s   roles (ids from ROLES in index.html) and skills (labels from JD_TERMS in index.html)
   at     [[company, link], ...]
   q      the problem. Blank line = new paragraph, "- " = bullet, `x` = code
   start, sol, why, hints, big    starter code, solution, explanation, hints, complexity
   py:    tests = [code, hidden?]. The last line of the code is the result. It is compared with what `sol` returns.
          pre = code that is already there for both
   sql:   db = the sample tables people see, db2 = a second set used on Submit, ord = true when row order matters
   design and talk: check = what a strong answer covers. The keywords for each of those points are in keywords.mjs

   After a change run: node scripts/check-practice.mjs */
import { PYTHON } from './problems-python.mjs';
import { SYSTEMS } from './problems-systems.mjs';
import { SQL } from './problems-sql.mjs';
import { DESIGN } from './problems-design.mjs';
import { TALK } from './problems-talk.mjs';
export { REPORTED } from './reported.mjs';
export { RAG_ROUND } from './rag-round.mjs';
export { matchKeywords, keywordsOf } from './keywords.mjs';

// Every Python problem also counts for the skill Python, so the skill filter finds it
const python = p => p.k === 'py' && !p.s.includes('Python') ? {...p, s: [...p.s, 'Python']} : p;
export const PROBLEMS = [...[...PYTHON, ...SYSTEMS].map(python), ...SQL, ...DESIGN, ...TALK];
export const POINTS = {Easy: 10, Medium: 20, Hard: 40};
