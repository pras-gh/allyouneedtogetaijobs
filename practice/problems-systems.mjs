// Agents, tools and practical systems coding in Python. Fields are explained in problems.mjs.
import { x, ACED, ACED_FDE, IGOT, LABS, XAI, AGENT, AIML, META } from './sources.mjs';

export const SYSTEMS = [
/* ---------------- Agents and tools ---------------- */
{id:'tool-arguments', t:'Check a tool call before you run it', d:'Easy', k:'py', c:'Agents and tools', r:['aie','fde'], s:['Tool use','Agents','APIs'], at:[['Anthropic', AIML],['OpenAI', AIML]],
q:x`Models sometimes send broken arguments. Check them against a small schema before you run anything, and return a list of error messages the model can read and fix.

The schema maps each name to \`{"type": ..., "required": bool, "enum": [...]}\`. \`required\` and \`enum\` are optional. Types are \`"string"\`, \`"integer"\`, \`"number"\` and \`"boolean"\`.

- Missing required argument: \`"<name>: missing"\`
- Wrong type: \`"<name>: expected <type>"\`
- Right type but not in the enum: \`"<name>: not allowed"\`
- Argument that is not in the schema: \`"<name>: unknown"\`

An integer counts as a number. \`True\` is not an integer. Sort the messages alphabetically.`,
start:x`def check_args(schema, args):
    `,
sol:x`def check_args(schema, args):
    def fits(value, kind):
        if isinstance(value, bool):
            return kind == "boolean"
        return {"string": isinstance(value, str),
                "integer": isinstance(value, int),
                "number": isinstance(value, (int, float)),
                "boolean": False}[kind]

    errors = [f"{name}: unknown" for name in args if name not in schema]
    for name, rule in schema.items():
        if name not in args:
            if rule.get("required"):
                errors.append(f"{name}: missing")
        elif not fits(args[name], rule["type"]):
            errors.append(f"{name}: expected {rule['type']}")
        elif "enum" in rule and args[name] not in rule["enum"]:
            errors.append(f"{name}: not allowed")
    return sorted(errors)`,
why:'In Python, `isinstance(True, int)` is true, so test for booleans first. Return every error at once, so the model can fix them all in one turn.',
hints:['Test for `bool` before `int`.','Go through the schema for missing and wrong values, and through the arguments for unknown names.'], big:'O(arguments)',
tests:[[x`S = {"city": {"type": "string", "required": True}, "unit": {"type": "string", "enum": ["C", "F"]}, "days": {"type": "integer"}}
[check_args(S, {"city": "Pune", "unit": "K"}), check_args(S, {"days": "3", "zip": 1})]`],[x`check_args({"n": {"type": "integer"}}, {"n": True})`],[x`check_args({"n": {"type": "number"}}, {"n": 3})`,1],[x`check_args({"ok": {"type": "boolean", "required": True}}, {"ok": 1})`,1],[x`check_args({}, {})`,1],[x`check_args({"n": {"type": "number", "enum": [1, 2]}, "s": {"type": "string"}}, {"n": 2.5, "s": None})`,1]]},

{id:'retry-backoff', t:'Retry with exponential backoff', d:'Easy', k:'py', c:'Agents and tools', r:['aie','fde'], s:['APIs','Backend'], at:[['Sierra', ACED],['Cohere', LABS]],
q:x`Model APIs fail now and then. Write \`call(fn, sleep, tries=4, base=1.0, cap=8.0)\` that runs \`fn()\` and retries when it makes sense.

- \`fn\` raises \`ApiError\`, which has a \`status\` and a \`retry_after\` (seconds or \`None\`).
- Retry only on status 429 and on 500 or above. Raise anything else straight away.
- Before retry number \`n\` (starting at 0) call \`sleep(min(cap, base * 2 ** n))\`. If \`retry_after\` is set and longer than that, sleep for \`retry_after\` instead.
- Call \`fn\` at most \`tries\` times. When the last try fails, raise its error without sleeping.

\`ApiError\` is already defined for you.`,
start:x`def call(fn, sleep, tries=4, base=1.0, cap=8.0):
    `,
pre:x`class ApiError(Exception):
    def __init__(self, status, retry_after=None):
        super().__init__(f"status {status}")
        self.status, self.retry_after = status, retry_after
`,
sol:x`def call(fn, sleep, tries=4, base=1.0, cap=8.0):
    for n in range(tries):
        try:
            return fn()
        except ApiError as e:
            if not (e.status == 429 or e.status >= 500) or n == tries - 1:
                raise
            sleep(max(min(cap, base * 2 ** n), e.retry_after or 0))`,
why:'A 400 will fail the same way every time, so retrying only hides the bug. Passing `sleep` in is what makes this testable. In production add random jitter, so thousands of clients do not all retry in the same second.',
hints:['Decide first which errors are worth another try.','The last failed try must raise, not sleep.','A bare `raise` inside `except` keeps the original error.'], big:'O(tries)',
tests:[[x`log = []
replies = iter([429, 503, None])
def fn():
    s = next(replies)
    if s: raise ApiError(s)
    return "ok"
[call(fn, log.append), log]`],[x`log = []
def fn(): raise ApiError(400)
try: r = call(fn, log.append)
except ApiError as e: r = e.status
[r, log]`],[x`log = []; n = [0]
def fn():
    n[0] += 1
    raise ApiError(500)
try: r = call(fn, log.append, tries=6)
except ApiError as e: r = e.status
[r, log, n[0]]`,1],[x`log = []
replies = iter([ApiError(429, 20), ApiError(429, 0.5), None])
def fn():
    e = next(replies)
    if e: raise e
    return 1
[call(fn, log.append), log]`,1]]},

{id:'agent-loop', t:'Write the agent loop', d:'Medium', k:'py', c:'Agents and tools', r:['aie','fde'], s:['Agents','Tool use','LLMs'], at:[['Anthropic', AGENT],['Cohere', LABS],['OpenAI', AIML]],
q:x`Write the loop that lets a model use tools until it has an answer. \`model(messages)\` returns either

- \`{"text": "..."}\`, the final answer, or
- \`{"calls": [{"id": ..., "name": ..., "args": {...}}, ...]}\`, tools to run.

After each reply with calls, append \`{"role": "assistant", "calls": calls}\`, run the calls in order, and append one \`{"role": "tool", "id": id, "content": result}\` for each. Then ask the model again.

- Results are turned into strings with \`str()\`.
- An unknown tool gives \`"error: unknown tool <name>"\`. A tool that raises gives \`"error: <message>"\`. The loop keeps going in both cases.
- Call the model at most \`max_turns\` times.

Return \`(answer, messages)\`, or \`(None, messages)\` if you run out of turns. Start with \`[{"role": "user", "content": question}]\`. Do not add the final answer to the messages.`,
start:x`def run_agent(model, tools, question, max_turns=5):
    """tools: dictionary of name to function"""
    `,
sol:x`def run_agent(model, tools, question, max_turns=5):
    messages = [{"role": "user", "content": question}]
    for _ in range(max_turns):
        reply = model(messages)
        if "text" in reply:
            return reply["text"], messages
        messages.append({"role": "assistant", "calls": reply["calls"]})
        for call in reply["calls"]:
            if call["name"] not in tools:
                result = f"error: unknown tool {call['name']}"
            else:
                try:
                    result = str(tools[call["name"]](**call["args"]))
                except Exception as e:
                    result = f"error: {e}"
            messages.append({"role": "tool", "id": call["id"], "content": result})
    return None, messages`,
why:'Errors go back to the model as text, because it can often fix its own mistake. Every call id needs exactly one result, or real model APIs reject the next request. The turn limit is what stops a confused agent from spending all night.',
hints:['The loop body is: ask, finish or run the tools, append.','Catch exceptions around the tool call only, not around the model.','`tools[name](**args)` passes a dictionary as named arguments.'], big:'O(turns · calls)',
tests:[[x`def model(ms):
    done = [m for m in ms if m["role"] == "tool"]
    if not done: return {"calls": [{"id": 1, "name": "price", "args": {"s": "A"}}, {"id": 2, "name": "price", "args": {"s": "B"}}]}
    return {"text": "total " + str(sum(int(m["content"]) for m in done))}
run_agent(model, {"price": lambda s: {"A": 10, "B": 32}[s]}, "A plus B?")`],[x`seen = []
def model(ms):
    seen.append(len(ms))
    return {"text": ms[-1]["content"]} if len(ms) > 1 else {"calls": [{"id": 7, "name": "nope", "args": {}}]}
[run_agent(model, {}, "hi"), seen]`],[x`run_agent(lambda ms: {"calls": [{"id": len(ms), "name": "f", "args": {}}]}, {"f": lambda: 1 / 0}, "loop", 2)`,1],[x`run_agent(lambda ms: {"text": "ok"}, {}, "q", 1)`,1],[x`n = [0]
def model(ms):
    n[0] += 1
    return {"calls": []}
[run_agent(model, {}, "q", 3)[0], n[0]]`,1]]},

{id:'token-budget', t:'Fit a chat into the context window', d:'Medium', k:'py', c:'Agents and tools', r:['aie','fde'], s:['Context engineering','LLMs'], at:[['Cognition', LABS]],
q:x`A long chat no longer fits. Choose which messages to send. Each message is a dictionary with \`role\`, \`tokens\` and sometimes \`pinned\`, oldest first.

- Always keep pinned messages, even if they go over the budget.
- Then add the other messages from newest to oldest while they fit. Stop at the first one that does not fit, so there is no gap in the recent history.
- The oldest kept message that is not pinned must not have the role \`"tool"\`, because a tool result without its call is invalid. Drop such messages until it is not.

Return the indexes to keep, in their original order.`,
start:x`def fit(messages, budget):
    `,
sol:x`def fit(messages, budget):
    pinned = [i for i, m in enumerate(messages) if m.get("pinned")]
    left = budget - sum(messages[i]["tokens"] for i in pinned)
    recent = []
    for i in range(len(messages) - 1, -1, -1):
        m = messages[i]
        if m.get("pinned"):
            continue
        if m["tokens"] > left:
            break
        left -= m["tokens"]
        recent.append(i)
    while recent and messages[recent[-1]]["role"] == "tool":
        recent.pop()
    return sorted(pinned + recent)`,
why:'Take the pinned cost off first, then fill up from the newest. Skipping one big message and carrying on would leave a hole that confuses the model, so stop instead. The orphaned tool result is the edge case that breaks real apps.',
hints:['Subtract the pinned tokens before anything else.','Loop backwards and `break`, not `continue`, when something does not fit.','Your list is newest first, so its last item is the oldest.'], big:'O(n)',
tests:[[x`M = [dict(role="system", tokens=50, pinned=True), dict(role="user", tokens=100), dict(role="assistant", tokens=80), dict(role="user", tokens=30)]
[fit(M, 170), fit(M, 100), fit(M, 260)]`],[x`M = [dict(role="user", tokens=10), dict(role="assistant", tokens=90), dict(role="tool", tokens=20), dict(role="assistant", tokens=10)]
fit(M, 40)`],[x`fit([dict(role="system", tokens=99, pinned=True), dict(role="user", tokens=1)], 10)`,1],[x`fit([dict(role="tool", tokens=1), dict(role="tool", tokens=1)], 10)`,1],[x`M = [dict(role="user", tokens=5), dict(role="user", tokens=500), dict(role="user", tokens=5)]
fit(M, 20)`,1],[x`fit([], 10)`,1]]},

{id:'json-from-text', t:'Pull the JSON out of a model reply', d:'Medium', k:'py', c:'Agents and tools', r:['aie','fde'], s:['LLMs','Prompt engineering','APIs'], at:[],
q:x`You asked for JSON and got \`Sure! Here it is: {...} Hope that helps\`. Return the first valid JSON object in the text as a dictionary, or \`None\`.

- Look for an object that starts at a \`{\` and is valid from there. If the text from one \`{\` is not valid JSON, try the next one.
- Braces inside strings must not confuse you.
- A list or a number on its own does not count.`,
start:x`import json

def first_object(text):
    `,
sol:x`import json

def first_object(text):
    decoder = json.JSONDecoder()
    i = text.find("{")
    while i != -1:
        try:
            return decoder.raw_decode(text, i)[0]
        except json.JSONDecodeError:
            i = text.find("{", i + 1)
    return None`,
why:'`raw_decode` parses one value from a position and ignores what follows, so strings and nesting are handled for you. A greedy regex from the first to the last brace breaks as soon as there are two objects. When the API offers structured output, use that instead.',
hints:['Counting braces goes wrong when a string contains one.','The standard library has a decoder that stops at the end of the first value.','Look up `json.JSONDecoder().raw_decode`.'], big:'O(n) for normal replies',
tests:[[x`first_object('Sure! {"city": "Pune", "tags": ["a}", "{b"]} Hope that helps {}')`],[x`first_object('Use {curly} braces like {"a": 1}')`],[x`first_object("no json here")`,1],[x`first_object('{"a": {"b": [1, 2, {"c": null}]}}')`,1],[x`first_object('[1, 2] then {"x": tru} and {"y": true}')`,1]]},

/* ---------------- Systems coding ---------------- */
{id:'duplicate-files', t:'Find duplicate files', d:'Easy', k:'py', c:'Systems coding', r:['aie','ana','fde'], s:['Backend','Data pipelines'], at:[['Anthropic', ACED]],
q:x`You are cleaning a training set. Return the groups of \`paths\` whose files have exactly the same content.

- \`size(path)\` gives the length of a file and is quick. \`read(path)\` gives its content (a string) and is slow. Never read a file whose size no other file has.
- Only return groups with at least two paths.
- Sort the paths in each group, and sort the groups by their first path.`,
start:x`def duplicates(paths, size, read):
    `,
sol:x`import hashlib
from collections import defaultdict

def duplicates(paths, size, read):
    by_size = defaultdict(list)
    for p in paths:
        by_size[size(p)].append(p)
    by_hash = defaultdict(list)
    for same in by_size.values():
        if len(same) > 1:
            for p in same:
                digest = hashlib.sha256(read(p).encode()).hexdigest()
                by_hash[digest].append(p)
    return sorted(sorted(g) for g in by_hash.values() if len(g) > 1)`,
why:'Cheap check first, expensive check second. Size rules out most files without opening them. For large files, say you would hash the first few kilobytes next, and read the rest in blocks.',
hints:['Two files with different sizes cannot be equal.','Group by size, then hash only the groups with two or more files.'], big:'O(n) sizes plus reading only the candidates',
tests:[[x`F = {"b.txt": "hi", "a.txt": "hi", "c.txt": "yo", "d.txt": "longer"}
seen = []
[duplicates(list(F), lambda p: len(F[p]), lambda p: seen.append(p) or F[p]), "d.txt" in seen]`],[x`duplicates([], None, None)`],[x`F = {"z": "x", "y": "x", "q": "ab", "p": "ab", "r": "ab", "one": "abc"}
seen = []
[duplicates(list(F), lambda p: len(F[p]), lambda p: seen.append(p) or F[p]), "one" in seen]`,1],[x`F = {"a": "", "b": ""}
duplicates(list(F), lambda p: len(F[p]), F.get)`,1]]},

{id:'rate-limiter', t:'Rate limiter with per-user and global limits', d:'Medium', k:'py', c:'Systems coding', r:['aie','fde','mle'], s:['APIs','Backend','System design'], at:[['Anthropic', ACED_FDE],['xAI', LABS]],
q:x`Protect a model API with two sliding windows. \`allow(user, now)\` returns \`True\` and records the request if both of these hold for the last \`window\` seconds:

- the user has made fewer than \`per_user\` accepted requests
- everyone together has made fewer than \`total\` accepted requests

A request made at time \`t\` no longer counts at \`t + window\`. Refused requests are not recorded. Times never go backwards.`,
start:x`class RateLimiter:
    def __init__(self, per_user, total, window):
        pass

    def allow(self, user, now):
        pass
`,
sol:x`from collections import defaultdict, deque

class RateLimiter:
    def __init__(self, per_user, total, window):
        self.per_user, self.total, self.window = per_user, total, window
        self.users, self.all = defaultdict(deque), deque()

    def allow(self, user, now):
        mine = self.users[user]
        for q in (mine, self.all):
            while q and q[0] <= now - self.window:
                q.popleft()
        if len(mine) >= self.per_user or len(self.all) >= self.total:
            return False
        mine.append(now)
        self.all.append(now)
        return True`,
why:'Check both limits before you record anything, or a refused request eats into the other limit. Each time enters and leaves a queue once, so the cost averages out to O(1). The follow-up is usually many servers: move the counters to Redis and update them in one atomic step.',
hints:['Keep one queue of times per user and one for everybody.','Throw out old times from the front before counting.','Only append after both checks pass.'], big:'O(1) on average',
tests:[[x`r = RateLimiter(2, 3, 10)
[r.allow("a", 0), r.allow("a", 1), r.allow("a", 2), r.allow("b", 3), r.allow("c", 4), r.allow("a", 10)]`],[x`r = RateLimiter(1, 1, 5)
[r.allow("a", 0), r.allow("b", 4), r.allow("b", 5)]`],[x`r = RateLimiter(1, 10, 5)
[r.allow("a", 0), r.allow("a", 3), r.allow("a", 5), r.allow("a", 9), r.allow("a", 10)]`,1],[x`import random
random.seed(4)
r = RateLimiter(3, 8, 20)
[r.allow(random.choice("abcd"), t) for t in range(0, 300, 2)]`,1]]},

{id:'lru-cache', t:'LRU cache with expiry', d:'Medium', k:'py', c:'Systems coding', r:['aie','mle','fde'], s:['Backend','System design'], at:[['Meta', META],['OpenAI', IGOT],['xAI', XAI],['Cohere', LABS]],
q:x`Build a cache that holds at most \`capacity\` items, where each item expires after \`ttl\` seconds.

- \`get(key, now)\` returns the value, or \`None\` if it is missing or expired. A successful get makes the item the most recently used.
- \`put(key, value, now)\` adds or replaces the item, restarts its expiry and makes it the most recently used. If the cache is over capacity, remove expired items first. If it is still over, remove the least recently used one.

An item saved at \`t\` has expired at \`t + ttl\`. Make \`get\` run in O(1).`,
start:x`class Cache:
    def __init__(self, capacity, ttl):
        pass

    def get(self, key, now):
        pass

    def put(self, key, value, now):
        pass
`,
sol:x`from collections import OrderedDict

class Cache:
    def __init__(self, capacity, ttl):
        self.capacity, self.ttl = capacity, ttl
        self.items = OrderedDict()  # key -> (value, expires at), least recently used first

    def get(self, key, now):
        if key not in self.items:
            return None
        value, expires = self.items[key]
        if now >= expires:
            del self.items[key]
            return None
        self.items.move_to_end(key)
        return value

    def put(self, key, value, now):
        self.items[key] = (value, now + self.ttl)
        self.items.move_to_end(key)
        if len(self.items) > self.capacity:
            for k in [k for k, (_, e) in self.items.items() if now >= e]:
                del self.items[k]
        while len(self.items) > self.capacity:
            self.items.popitem(last=False)`,
why:'An OrderedDict is a hash map and a linked list in one. Some interviewers want you to build that yourself with a dictionary and a doubly linked list, so practise that version too.',
hints:['You need fast lookup and a fast way to change the order.','`OrderedDict` has `move_to_end` and `popitem(last=False)`.','Watch capacity 1 and putting the same key twice.'], big:'O(1) get. O(1) put, or O(n) when it has to clear expired items',
tests:[[x`c = Cache(2, 100)
c.put("a", 1, 0); c.put("b", 2, 1); c.get("a", 2); c.put("c", 3, 3)
[c.get("a", 4), c.get("b", 4), c.get("c", 4)]`],[x`c = Cache(2, 10)
c.put("a", 1, 0)
[c.get("a", 9), c.get("a", 10)]`],[x`c = Cache(2, 10)
c.put("a", 1, 0); c.put("b", 2, 8); c.get("a", 9); c.put("c", 3, 12)
[c.get("a", 12), c.get("b", 12), c.get("c", 12)]`,1],[x`c = Cache(1, 50)
c.put("a", 1, 0); c.put("a", 2, 1); c.put("b", 3, 2)
[c.get("a", 3), c.get("b", 3)]`,1],[x`c = Cache(2, 10)
c.put("a", 1, 0); c.put("b", 1, 1); c.put("a", 9, 5); c.put("c", 1, 6)
[c.get("b", 7), c.get("c", 7), c.get("a", 14)]`,1]]},

{id:'time-kv', t:'Key-value store that remembers the past', d:'Medium', k:'py', c:'Systems coding', r:['aie','mle','fde'], s:['Backend','System design'], at:[['OpenAI', IGOT]],
q:x`Store every version of a value and answer "what was it at time t?".

- \`set(key, value, time)\` saves a version. Times can arrive in any order. Setting the same key and time again replaces that version.
- \`get(key, time)\` returns the value with the latest time at or before \`time\`, or \`None\`.

Make \`get\` run in O(log n).`,
start:x`class TimeStore:
    def __init__(self):
        pass

    def set(self, key, value, time):
        pass

    def get(self, key, time):
        pass
`,
sol:x`from bisect import bisect_left, bisect_right
from collections import defaultdict

class TimeStore:
    def __init__(self):
        self.times = defaultdict(list)
        self.values = defaultdict(list)

    def set(self, key, value, time):
        times, values = self.times[key], self.values[key]
        i = bisect_left(times, time)
        if i < len(times) and times[i] == time:
            values[i] = value
        else:
            times.insert(i, time)
            values.insert(i, value)

    def get(self, key, time):
        times = self.times.get(key, [])
        i = bisect_right(times, time)
        return self.values[key][i - 1] if i else None`,
why:'Two parallel sorted lists let `bisect` work on plain times. Out-of-order writes are the twist: the easy version only appends, which breaks here. Expect a follow-up on locking when several threads write.',
hints:['Keep the times of each key sorted.','`bisect_right(times, t)` is the number of versions at or before t.','Use `.get(key, [])` so reading does not create an empty key.'], big:'O(log n) get, O(n) worst-case set',
tests:[[x`s = TimeStore()
s.set("m", "v1", 10); s.set("m", "v2", 20)
[s.get("m", 9), s.get("m", 10), s.get("m", 15), s.get("m", 99), s.get("x", 5)]`],[x`s = TimeStore()
s.set("m", "late", 30); s.set("m", "early", 5); s.set("m", "fixed", 30)
[s.get("m", 6), s.get("m", 30)]`],[x`import random
random.seed(1)
s = TimeStore()
for i in range(300): s.set(random.choice("ab"), i, random.randrange(100))
[s.get(k, t) for k in "ab" for t in range(0, 100, 9)]`,1]]},

{id:'spreadsheet-cycles', t:'Spreadsheet with circular references', d:'Medium', k:'py', c:'Systems coding', r:['aie','fde'], s:['Backend'], at:[['Sierra', ACED],['OpenAI', IGOT]],
q:x`Evaluate a small spreadsheet. \`cells\` maps a name to a number or to a formula such as \`"=A1+B2+5"\`. Formulas only add cell names and whole numbers.

Return a dictionary with the value of every cell. A cell is \`"#CYCLE"\` if working it out would need itself, or needs a cell that is \`"#CYCLE"\`. A name that is not in \`cells\` counts as 0.`,
start:x`def evaluate(cells):
    `,
sol:x`def evaluate(cells):
    values, visiting = {}, set()

    def value(name):
        if name not in cells:
            return 0
        if name in values:
            return values[name]
        if name in visiting:
            return "#CYCLE"
        raw = cells[name]
        if not isinstance(raw, str):
            values[name] = raw
            return raw
        visiting.add(name)
        total = 0
        for part in raw[1:].split("+"):
            part = part.strip()
            v = int(part) if part.isdigit() else value(part)
            if v == "#CYCLE":
                total = v
                break
            total += v
        visiting.discard(name)
        values[name] = total
        return total

    for name in cells:
        value(name)
    return values`,
why:'This is depth-first search with three states: not seen, in progress and done. Meeting a cell that is in progress means a cycle. Saving finished values keeps shared cells from being worked out again and again.',
hints:['Think of formulas as arrows from one cell to another.','Track which cells are being worked out right now.','Save each finished value.'], big:'O(cells + references)',
tests:[[x`evaluate({"A1": 5, "B1": "=A1+2", "C1": "=B1+A1"})`],[x`evaluate({"A": "=B", "B": "=A", "C": "=A+1", "D": 4})`],[x`evaluate({"A": "=A+1"})`,1],[x`evaluate({"X": "=ZZ9+3"})`,1],[x`evaluate({"D": "=B+C", "B": "=A", "C": "=A", "A": 2})`,1],[x`evaluate({"P": "=Q+R", "Q": 1, "R": "=S", "S": "=R"})`,1]]},

{id:'batch-requests', t:'Batch requests for one GPU', d:'Medium', k:'py', c:'Systems coding', r:['mle','aie'], s:['Inference optimization','System design'], at:[['Anthropic', ACED],['xAI', LABS]],
q:x`A GPU runs one batch at a time. Requests arrive as \`(arrival, tokens)\`, sorted by arrival. Work out when each one finishes.

- A batch starts when the GPU is free and at least one request is waiting. It never waits to fill up.
- Take waiting requests in arrival order (arrived at or before the start) while there are at most \`max_size\` of them and their padded size, number of requests × longest \`tokens\`, is at most \`max_tokens\`. Stop at the first one that does not fit. The first request always goes in.
- A batch takes \`setup + longest tokens\` time. All its requests finish together.

Return the finish times in the original order.`,
start:x`def finish_times(requests, max_size, max_tokens, setup):
    `,
sol:x`def finish_times(requests, max_size, max_tokens, setup):
    out, i, now = [], 0, 0
    while i < len(requests):
        now = max(now, requests[i][0])
        longest, n = requests[i][1], 1
        while i + n < len(requests) and n < max_size:
            arrival, tokens = requests[i + n]
            if arrival > now or (n + 1) * max(longest, tokens) > max_tokens:
                break
            longest = max(longest, tokens)
            n += 1
        now += setup + longest
        out += [now] * n
        i += n
    return out`,
why:'Padding means one long request makes everyone in the batch pay, which is why the limit uses the longest length. That leads to the real follow-up: continuous batching lets finished requests leave and new ones join after every token.',
hints:['Because requests are sorted, each batch is a slice.','The start time is the later of "GPU free" and "next arrival".','Check the padded size with the new request included.'], big:'O(n)',
tests:[[x`finish_times([(0, 10), (1, 20), (2, 5), (3, 8)], 2, 100, 5)`],[x`finish_times([(0, 10), (0, 10), (0, 50)], 8, 60, 1)`],[x`finish_times([(0, 500), (0, 1)], 4, 100, 0)`,1],[x`finish_times([(5, 1), (100, 1)], 4, 100, 2)`,1],[x`finish_times([], 1, 1, 1)`,1],[x`import random
random.seed(3)
R = sorted((random.randrange(200), random.randrange(1, 40)) for _ in range(60))
finish_times(R, 6, 120, 4)`,1]]},

{id:'db-transactions', t:'In-memory database with nested transactions', d:'Hard', k:'py', c:'Systems coding', r:['aie','mle','fde'], s:['Backend','System design'], at:[['OpenAI', ACED],['xAI', LABS]],
q:x`Build a small key-value database. The class has these methods:

- \`set(key, value)\`, \`get(key)\` (\`None\` if missing) and \`delete(key)\`. Values are never \`None\`.
- \`count(value)\`: how many keys hold this value right now
- \`begin()\`: start a transaction. Transactions can be nested.
- \`rollback()\`: undo everything since the latest \`begin\`. Return \`False\` if there is no open transaction, otherwise \`True\`.
- \`commit()\`: close all open transactions and keep the changes. Return \`False\` if there is none, otherwise \`True\`.

\`set\`, \`delete\` and \`begin\` return nothing. Every method except \`rollback\` should be O(1), so do not copy the whole database in \`begin\`.`,
start:x`class Database:
    def __init__(self):
        pass
`,
sol:x`from collections import Counter

class Database:
    def __init__(self):
        self.data, self.counts = {}, Counter()
        self.undo = []  # one list of (key, old value) per open transaction

    def _write(self, key, value):
        old = self.data.get(key)
        if old is not None:
            self.counts[old] -= 1
        if value is None:
            self.data.pop(key, None)
        else:
            self.data[key] = value
            self.counts[value] += 1
        return old

    def set(self, key, value):
        old = self._write(key, value)
        if self.undo:
            self.undo[-1].append((key, old))

    def delete(self, key):
        self.set(key, None)

    def get(self, key):
        return self.data.get(key)

    def count(self, value):
        return self.counts[value]

    def begin(self):
        self.undo.append([])

    def rollback(self):
        if not self.undo:
            return False
        for key, old in reversed(self.undo.pop()):
            self._write(key, old)
        return True

    def commit(self):
        if not self.undo:
            return False
        self.undo.clear()
        return True`,
why:'Write changes straight to the data and keep an undo log. Reads stay O(1) because they never search through layers of transactions. Undo in reverse order, so a key changed twice ends up at its first value. One private write method keeps `count` right in every case.',
hints:['Instead of copying, remember the old value each time you change something.','Undo the changes in reverse order.','Send every change, including undo, through one method that also updates the counts.'], big:'O(1), and O(changes) for rollback',
tests:[[x`d = Database()
d.set("a", 10); d.set("b", 10); d.begin(); d.set("a", 20); d.delete("b")
r = [d.get("a"), d.get("b"), d.count(10)]
r + [d.rollback(), d.get("a"), d.count(10), d.rollback()]`],[x`d = Database()
d.begin(); d.set("a", 1); d.begin(); d.set("a", 2); d.set("a", 3)
[d.rollback(), d.get("a"), d.commit(), d.rollback(), d.get("a")]`],[x`d = Database()
d.set("a", 1); d.begin(); d.begin(); d.set("a", 5); d.set("z", 5)
[d.count(5), d.commit(), d.commit(), d.count(1), d.count(5), d.get("nope")]`,1],[x`d = Database()
d.set("k", "x"); d.set("k", "x"); d.delete("k"); d.delete("k")
[d.count("x"), d.get("k"), d.commit()]`,1],[x`import random
random.seed(7)
d = Database(); out = []
for i in range(400):
    op = random.choice(["set", "set", "delete", "begin", "rollback", "count", "get", "commit" if i % 5 == 0 else "get"])
    k, v = random.choice("abcde"), random.randrange(1, 4)
    if op == "set": d.set(k, v)
    elif op == "delete": d.delete(k)
    elif op == "begin": d.begin()
    else: out.append(d.count(v) if op == "count" else d.get(k) if op == "get" else getattr(d, op)())
out`,1]]},

{id:'gpu-credits', t:'GPU credits that expire', d:'Hard', k:'py', c:'Systems coding', r:['aie','fde','mle'], s:['Backend','System design'], at:[['OpenAI', ACED]],
q:x`Track a customer's GPU credits. Events can be recorded in any order.

- \`grant(amount, start, end)\`: credits that can be used at any time \`t\` with \`start <= t < end\`
- \`charge(amount, time)\`: credits spent at that time
- \`balance(time)\`: credits left at \`time\`, counting every event at or before it

Play the events back in order of time. At the same time, grants come before charges. Each charge uses the credits that expire soonest first. If a charge asks for more than there is, \`balance\` returns \`None\` for that time and any later one.`,
start:x`class Credits:
    def __init__(self):
        pass

    def grant(self, amount, start, end):
        pass

    def charge(self, amount, time):
        pass

    def balance(self, time):
        pass
`,
sol:x`import heapq

class Credits:
    def __init__(self):
        self.events = []

    def grant(self, amount, start, end):
        self.events.append((start, 0, amount, end))

    def charge(self, amount, time):
        self.events.append((time, 1, amount, 0))

    def balance(self, time):
        heap = []  # [expires at, amount left], soonest first

        def drop_expired(now):
            while heap and heap[0][0] <= now:
                heapq.heappop(heap)

        for t, kind, amount, end in sorted(self.events):
            if t > time:
                break
            if kind == 0:
                heapq.heappush(heap, [end, amount])
                continue
            drop_expired(t)
            while amount > 0 and heap:
                used = min(amount, heap[0][1])
                amount -= used
                heap[0][1] -= used
                if heap[0][1] == 0:
                    heapq.heappop(heap)
            if amount > 0:
                return None
        drop_expired(time)
        return sum(left for _, left in heap)`,
why:'Because events arrive out of order, saving the raw events and playing them back is the simplest thing that is always right. A heap keyed on expiry gives you "use what expires soonest". Offer snapshots as the way to speed it up, after it works.',
hints:['A late event can change an old balance, so store events and compute on demand.','Sort by (time, grant before charge).','Keep live grants in a heap ordered by expiry.'], big:'O(n log n) per balance',
tests:[[x`c = Credits()
c.grant(10, 0, 100); c.grant(5, 10, 20); c.charge(7, 15)
[c.balance(5), c.balance(12), c.balance(15), c.balance(20), c.balance(100)]`],[x`c = Credits()
c.charge(3, 5); c.grant(3, 5, 6)
[c.balance(4), c.balance(5), c.balance(6)]`],[x`c = Credits()
c.grant(5, 0, 10); c.charge(6, 3); c.grant(50, 4, 90)
[c.balance(2), c.balance(3), c.balance(50)]`,1],[x`c = Credits()
c.grant(5, 0, 50); c.grant(5, 0, 10); c.charge(5, 1); c.charge(4, 20)
[c.balance(1), c.balance(15), c.balance(20)]`,1],[x`Credits().balance(3)`,1]]}
];
