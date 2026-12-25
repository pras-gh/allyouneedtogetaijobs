/* Runs SQL answers in a background worker with sql.js (SQLite compiled for the browser).
   Each set of tables is a new in-memory database, so nothing a query does can last. */
let ready = null;

// Runs every statement and returns the columns and rows of the last one that gives a result
function query(SQL, setup, sql) {
  const db = new SQL.Database();
  try {
    db.run(setup);
    let out = null;
    for (const st of db.iterateStatements(sql)) {
      const cols = st.getColumnNames(), rows = [];
      while (st.step()) { rows.push(st.get()); if (rows.length > 5000) throw new Error('More than 5,000 rows. Check your join.'); }
      if (cols.length) out = {cols, rows};
    }
    return out;
  } finally { db.close(); }
}

const near = (a, b) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b)) : a === b;
const sameRow = (a, b) => a.length === b.length && a.every((v, i) => near(v, b[i]));
const key = row => JSON.stringify(row.map(v => typeof v === 'number' ? Number(v.toFixed(6)) : v));

function compare(got, want, ordered) {
  if (!got) return 'Your query did not return a table. End with a SELECT.';
  const names = c => c.map(n => n.toLowerCase()).join(', ');
  if (names(got.cols) !== names(want.cols)) return `The columns should be: ${want.cols.join(', ')}. You returned: ${got.cols.join(', ')}.`;
  if (got.rows.length !== want.rows.length) return `Expected ${want.rows.length} row${want.rows.length === 1 ? '' : 's'}, got ${got.rows.length}.`;
  const sorted = rows => ordered ? rows : [...rows].sort((a, b) => key(a) < key(b) ? -1 : 1);
  const a = sorted(got.rows), b = sorted(want.rows);
  if (a.every((r, i) => sameRow(r, b[i]))) return '';
  const loose = rows => [...rows].sort((p, q) => key(p) < key(q) ? -1 : 1);
  return ordered && loose(got.rows).every((r, i) => sameRow(r, loose(want.rows)[i])) ? 'The rows are right but the order is not.' : 'Some values are different.';
}

function check(SQL, job) {
  return {error: '', results: job.sets.map(setup => {
    const want = query(SQL, setup, job.solution);
    const t = performance.now();
    try {
      const got = query(SQL, setup, job.code);
      const error = compare(got, want, job.ordered);
      return {ok: !error, error, got, want, ms: Math.round((performance.now() - t) * 10) / 10};
    } catch (e) { return {ok: false, error: String(e.message || e), got: null, want}; }
  })};
}

self.addEventListener('message', async ({data}) => {
  try {
    if (!ready) {
      self.postMessage({status: 'Loading SQLite'});
      importScripts(data.base + 'sql-wasm.js');
      ready = initSqlJs({locateFile: f => data.base + f});
    }
    const SQL = await ready;
    self.postMessage({running: true, id: data.id});
    if (data.job) self.postMessage({id: data.id, done: check(SQL, data.job)});
  } catch (e) {
    ready = null;
    self.postMessage({id: data.id, failed: String(e && e.message || e)});
  }
});
