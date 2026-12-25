/* Python that checks an answer. It runs the person's code and our solution on the same tests and compares the results.
   Used in the browser (runner-py.mjs) and by scripts/check-practice.mjs. */
export const HARNESS = String.raw`
import ast, contextlib, io, json, math, sys, time, traceback

try:
    import numpy as _np
    _np.set_printoptions(precision=4, suppress=True, threshold=60)
except ImportError:
    _np = None

def _plain(v):
    if _np is not None and isinstance(v, _np.generic):
        return v.item()
    return v

def _same(a, b):
    a, b = _plain(a), _plain(b)
    if _np is not None and (isinstance(a, _np.ndarray) or isinstance(b, _np.ndarray)):
        try:
            a, b = _np.asarray(a, dtype=float), _np.asarray(b, dtype=float)
        except (TypeError, ValueError):
            return False
        return a.shape == b.shape and bool(_np.allclose(a, b, rtol=1e-6, atol=1e-6))
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return a == b or math.isclose(a, b, rel_tol=1e-6, abs_tol=1e-6)
    if isinstance(a, (list, tuple)) and isinstance(b, (list, tuple)):
        return len(a) == len(b) and all(_same(p, q) for p, q in zip(a, b))
    if isinstance(a, dict) and isinstance(b, dict):
        return a.keys() == b.keys() and all(_same(a[k], b[k]) for k in a)
    return type(a) == type(b) and a == b

def _show(v, limit=600):
    try:
        text = repr(_plain(v))
    except Exception as e:
        text = f"<could not show the result: {e}>"
    return text if len(text) <= limit else text[:limit] + " ..."

def _error(e):
    line = None
    if isinstance(e, SyntaxError) and e.filename == "solution.py":
        line = e.lineno
    for frame in traceback.extract_tb(e.__traceback__):
        if frame.filename == "solution.py":
            line = frame.lineno
    text = f"{type(e).__name__}: {e.msg if isinstance(e, SyntaxError) else e}"
    return f"Line {line}: {text}" if line else text

def _load(pre, code):
    env = {"__name__": "solution"}
    exec(compile(pre, "given.py", "exec"), env)
    exec(compile(code, "solution.py", "exec"), env)
    if _np is not None:
        env.setdefault("np", _np)
    return env

def _call(env, test):
    tree = ast.parse(test)
    last = tree.body.pop()
    if not isinstance(last, ast.Expr):
        raise ValueError("The last line of a test must be an expression, such as a call to your function.")
    scope = dict(env)
    exec(compile(tree, "test.py", "exec"), scope)
    return eval(compile(ast.Expression(last.value), "test.py", "eval"), scope)

def check(job):
    """job: JSON with pre, code, solution and tests. Returns JSON: a load error, or one result per test."""
    job = json.loads(job)
    ours = _load(job["pre"], job["solution"])
    said = io.StringIO()
    try:
        with contextlib.redirect_stdout(said):
            theirs = _load(job["pre"], job["code"])
    except BaseException as e:
        return json.dumps({"error": _error(e), "out": said.getvalue()[:2000], "results": []})
    results = []
    for test in job["tests"]:
        r = {"test": test, "ok": False, "want": "", "got": "", "out": "", "error": ""}
        try:
            want = _call(ours, test)
            r["want"] = _show(want)
        except BaseException as e:
            r["error"] = "This test does not work: " + _error(e)
            results.append(r)
            continue
        said = io.StringIO()
        start = time.perf_counter()
        try:
            with contextlib.redirect_stdout(said):
                got = _call(theirs, test)
            r["got"] = _show(got)
            r["ok"] = _same(got, want)
        except BaseException as e:
            r["error"] = _error(e)
        r["ms"] = round((time.perf_counter() - start) * 1000, 1)
        r["out"] = said.getvalue()[:2000]
        results.append(r)
    return json.dumps({"error": "", "out": "", "results": results})
`;
