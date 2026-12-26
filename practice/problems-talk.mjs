/* Questions you answer out loud. People write or say an answer, tick what they covered, then open ours.
   The rows are in talk-people.mjs (people, customers, products, analytics) and talk-tech.mjs (ML, LLMs, agents, production).

   Each row: [id, level, concept, roles, skills, title, question, points, answer, hint, reports]
   roles   ids from ROLES in index.html, or '*' for every role
   skills  labels from JD_TERMS in index.html
   points  what a strong answer covers. People tick these off themselves
   answer  one good way to answer. Blank line = new paragraph, "- " = bullet
   reports [[company or kind of interview, link], ...] when a question like this was reported. The wording is ours.
           A name that ends in "interviews" means the report names no company, so it isn't listed as one

   scripts/check-practice.mjs checks that every role has at least 50 problems, and one for each skill its jobs ask for. */
import { PEOPLE_ROWS } from './talk-people.mjs';
import { TECH_ROWS } from './talk-tech.mjs';

const ALL = ['aie', 'mle', 'aipm', 'fde', 'cons', 'ana'];
export const TALK = [...PEOPLE_ROWS, ...TECH_ROWS].map(([id, d, c, r, s, t, q, check, why, hint, at = []]) =>
  ({id: 'talk-' + id, t, d, k: 'talk', c, r: r === '*' ? ALL : r.split(' '), s: s.split(', '), at: at.filter(a => !/interviews$/.test(a[0])), seen: at.filter(a => /interviews$/.test(a[0])), q, check, why, hints: [hint]}));
