/* Runs Python answers in a background worker with Pyodide (CPython and NumPy compiled for the browser).
   The page stops the worker if the code takes too long. Nothing is sent to a server. */
import { HARNESS } from './harness.mjs';

let ready = null;
const say = text => postMessage({status: text});

async function start(base) {
  say('Loading Python. The first time takes a few seconds.');
  const { loadPyodide } = await import(base + 'pyodide.mjs');
  const py = await loadPyodide({indexURL: base});
  say('Loading NumPy');
  await py.loadPackage('numpy', {messageCallback: () => {}});
  py.runPython(HARNESS);
  return py;
}

addEventListener('message', async ({data}) => {
  try {
    ready ||= start(data.base);
    const py = await ready;
    postMessage({running: true, id: data.id});
    if (!data.job) return;
    const check = py.globals.get('check');
    postMessage({id: data.id, done: JSON.parse(check(JSON.stringify(data.job)))});
    check.destroy();
  } catch (e) {
    ready = null;
    postMessage({id: data.id, failed: String(e && e.message || e)});
  }
});
