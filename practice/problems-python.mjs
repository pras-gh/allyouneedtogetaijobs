// AI concepts in Python: retrieval, model internals, machine learning, evals. Fields are explained in problems.mjs.
import { x, LABS, DEVTO, INBYTE, AIML, PRAC, FIELD } from './sources.mjs';

export const PYTHON = [
/* ---------------- RAG and search ---------------- */
{id:'cosine-top-k', t:'Find the closest passages', d:'Easy', k:'py', c:'RAG and search', r:['aie','mle','fde'], s:['RAG','Embeddings','Vector databases'], at:[],
q:x`You have a query embedding and one embedding per passage. Return the indexes of the \`k\` passages with the highest cosine similarity, best first.

- Break ties by the lower index.
- A vector of all zeros has similarity 0 with everything.
- If \`k\` is larger than the number of passages, return them all.`,
start:x`import numpy as np

def top_k(query, passages, k):
    """query: list of d floats, passages: list of n lists of d floats"""
    `,
sol:x`import numpy as np

def top_k(query, passages, k):
    q = np.asarray(query, dtype=float)
    P = np.asarray(passages, dtype=float)
    norms = np.linalg.norm(P, axis=1) * np.linalg.norm(q)
    scores = np.divide(P @ q, norms, out=np.zeros(len(P)), where=norms > 0)
    return np.argsort(-scores.round(12), kind="stable")[:k].tolist()`,
why:'One matrix product scores every passage at once. Guard the division so zero vectors do not turn into NaN, and use a stable sort so ties keep their original order. Rounding stops tiny floating point differences from deciding a tie.',
hints:['Cosine similarity is the dot product divided by both lengths.','`P @ q` gives all the dot products in one go.','`np.argsort(-scores, kind="stable")` sorts from high to low and keeps ties in order.'], big:'O(n·d + n log n)',
tests:[[x`top_k([1, 0], [[0, 1], [2, 0], [1, 1]], 2)`],[x`top_k([1, 1], [[1, 1], [3, 3], [0, 0]], 3)`],[x`top_k([1, 0], [[1, 0]], 5)`,1],[x`top_k([0, 0], [[1, 0], [0, 1]], 1)`,1],[x`rng = np.random.default_rng(1)
top_k(rng.normal(size=16).tolist(), rng.normal(size=(200, 16)).tolist(), 7)`,1]]},

{id:'markdown-chunks', t:'Chunk a document by heading', d:'Medium', k:'py', c:'RAG and search', r:['aie','fde'], s:['RAG'], at:[['Sierra', LABS]],
q:x`Split a Markdown document into chunks for a RAG index. Each chunk is a pair \`(heading, text)\`.

- A line starting with \`#\` (any level) starts a new section. Its heading is the line without the \`#\` signs and outer spaces.
- Text before the first heading has the heading \`""\`.
- Inside a section, join whole non-empty lines with \`"\n"\` while the chunk stays at or under \`limit\` characters. When the next line would not fit, start a new chunk with the same heading.
- A single line longer than \`limit\` becomes its own chunk. Never cut a line.
- Skip sections with no text.`,
start:x`def chunk(doc, limit):
    `,
sol:x`def chunk(doc, limit):
    out, heading, buf = [], "", []

    def flush():
        if buf:
            out.append((heading, "\n".join(buf)))
            buf.clear()

    for line in doc.split("\n"):
        line = line.strip()
        if line.startswith("#"):
            flush()
            heading = line.lstrip("#").strip()
        elif line:
            size = sum(len(b) + 1 for b in buf) + len(line)
            if buf and size > limit:
                flush()
            buf.append(line)
    flush()
    return out`,
why:'Keep one open buffer and flush it for two reasons: a new heading, or no room for the next line. Carrying the heading onto every chunk matters in practice, because a passage that lost its heading is hard to retrieve.',
hints:['Keep a list of lines for the chunk you are building.','Write one `flush` helper and call it at a heading, when full, and at the end.','The new size is the lines so far, one newline each, plus the new line.'], big:'O(n) for short chunks',
tests:[[x`chunk("# Returns\n30 days.\nKeep the box.\n## Shoes\nUnworn only.", 40)`],[x`chunk("Intro line\n# A\none\ntwo\nthree", 7)`],[x`chunk("# Empty\n\n# Full\nx", 10)`,1],[x`chunk("# Long\nabcdefghijkl\nab\ncd", 5)`,1],[x`chunk("", 5)`,1],[x`chunk("a\nbc", 4)`,1]]},

{id:'bm25', t:'Score documents with BM25', d:'Medium', k:'py', c:'RAG and search', r:['aie','mle'], s:['RAG'], at:[['Cohere', LABS],['Perplexity', LABS]],
q:x`Keyword search still beats embeddings on names and codes, so hybrid search needs BM25. Return one score per document for the query.

For each query term \`t\` found in a document, add

\`idf(t) * f * (k1 + 1) / (f + k1 * (1 - b + b * len / avg_len))\`

- \`f\` is how many times \`t\` occurs in the document, \`len\` its number of tokens, \`avg_len\` the average over all documents.
- \`idf(t) = ln(1 + (N - n + 0.5) / (n + 0.5))\`, where \`n\` is the number of documents containing \`t\` out of \`N\`.
- Tokens are lower-case words split on spaces. A term repeated in the query counts each time.`,
start:x`import math
from collections import Counter

def bm25(query, docs, k1=1.5, b=0.75):
    `,
sol:x`import math
from collections import Counter

def bm25(query, docs, k1=1.5, b=0.75):
    counts = [Counter(d.lower().split()) for d in docs]
    lengths = [sum(c.values()) for c in counts]
    N = len(docs)
    avg = sum(lengths) / N if N else 0
    terms = query.lower().split()
    idf = {}
    for t in set(terms):
        n = sum(t in c for c in counts)
        idf[t] = math.log(1 + (N - n + 0.5) / (n + 0.5))
    scores = []
    for c, length in zip(counts, lengths):
        s = 0.0
        for t in terms:
            f = c[t]
            if f:
                s += idf[t] * f * (k1 + 1) / (f + k1 * (1 - b + b * length / avg))
        scores.append(s)
    return scores`,
why:'Three ideas in one formula: rare words count more (idf), repeats help less and less (k1), and long documents are marked down (b). Being able to say that is usually the follow-up question.',
hints:['Count tokens once per document with `Counter`.','Work out the idf for each query term before the scoring loop.','Skip terms with f = 0. This also avoids dividing by zero for empty documents.'], big:'O(total tokens + N · query terms)',
tests:[[x`bm25("refund policy", ["refund policy for shoes", "shipping times", "refund refund"])`],[x`bm25("SKU-42", ["the sku-42 cable", "a cable"])`],[x`bm25("a a", ["a b", "b"])`,1],[x`bm25("zebra", ["a", "b"])`,1],[x`bm25("x", ["x x x y", "", "x"], k1=1.2, b=0.5)`,1]]},

{id:'rank-fusion', t:'Merge keyword and vector results', d:'Easy', k:'py', c:'RAG and search', r:['aie','fde'], s:['RAG','Vector databases'], at:[['Perplexity', LABS]],
q:x`Hybrid search gives you several ranked lists of document ids. Merge them with reciprocal rank fusion: a document gets \`1 / (k + rank)\` from every list it appears in, where rank starts at 1.

Return the ids from the highest total to the lowest. Break ties alphabetically.`,
start:x`def fuse(rankings, k=60):
    """rankings: list of lists of ids, best first"""
    `,
sol:x`from collections import defaultdict

def fuse(rankings, k=60):
    score = defaultdict(float)
    for ranking in rankings:
        for rank, doc in enumerate(ranking, start=1):
            score[doc] += 1 / (k + rank)
    return sorted(score, key=lambda d: (-round(score[d], 12), d))`,
why:'BM25 scores and cosine scores are on different scales, so adding them directly is wrong. Ranks are comparable. Rounding stops tiny floating point differences from deciding a tie.',
hints:['You only need the position in each list, not the original scores.','A dictionary from id to running total is enough.','Sort by `(-score, id)`, with the score rounded to 12 decimals so equal totals really are equal.'], big:'O(n log n)',
tests:[[x`fuse([["a", "b", "c"], ["c", "a", "d"]])`],[x`fuse([["b"], ["a"]])`],[x`fuse([])`,1],[x`fuse([["x", "y"], ["y", "x"], ["z"]], k=0)`,1],[x`fuse([["d%d" % (i * 7 % 50) for i in range(50)], ["d%d" % i for i in range(50)]])`,1]]},

{id:'semantic-cache', t:'Build a semantic cache', d:'Medium', k:'py', c:'RAG and search', r:['aie','fde'], s:['Embeddings','LLMs','Inference optimization'], at:[],
q:x`Repeated questions waste tokens. Write a cache that returns a saved answer when a new question is close enough in meaning.

- \`put(vec, answer, now)\` saves an answer. When there are already \`size\` entries, drop the oldest saved one first.
- \`get(vec, now)\` returns the answer with the highest cosine similarity, if that is at least \`threshold\` and the entry is younger than \`ttl\` seconds. Otherwise \`None\`. On a tie, prefer the newest entry.

Treat similarities within 0.000001 of each other, or of the threshold, as equal. Vectors are never all zeros.`,
start:x`import math

class SemanticCache:
    def __init__(self, threshold, ttl, size):
        pass

    def put(self, vec, answer, now):
        pass

    def get(self, vec, now):
        pass
`,
sol:x`import math

class SemanticCache:
    def __init__(self, threshold, ttl, size):
        self.threshold, self.ttl, self.size = threshold, ttl, size
        self.items = []  # (unit vector, answer, saved at), oldest first

    @staticmethod
    def _unit(vec):
        n = math.sqrt(sum(v * v for v in vec))
        return [v / n for v in vec]

    def put(self, vec, answer, now):
        if len(self.items) >= self.size:
            self.items.pop(0)
        self.items.append((self._unit(vec), answer, now))

    def get(self, vec, now):
        u = self._unit(vec)
        best, best_score = None, None
        for v, answer, saved in reversed(self.items):
            if now - saved >= self.ttl:
                continue
            score = sum(a * b for a, b in zip(u, v))
            if score < self.threshold - 1e-6:
                continue
            if best_score is None or score > best_score + 1e-6:
                best, best_score = answer, score
        return best`,
why:'Normalising on the way in makes every lookup a plain dot product. In an interview, bring up the risk: set the threshold too low and "cancel my order" gets the answer to "track my order". Tune it on real question pairs.',
hints:['Store unit vectors so similarity is just a dot product.','Going through the entries from newest to oldest makes ties easy.','Check the age before the similarity.'], big:'O(entries · d) per lookup',
tests:[[x`c = SemanticCache(0.9, 60, 2)
c.put([1, 0], "A", 0)
[c.get([1, 0.1], 10), c.get([0, 1], 10), c.get([1, 0], 60)]`],[x`c = SemanticCache(0.5, 100, 2)
c.put([1, 0], "A", 0); c.put([0, 1], "B", 1); c.put([1, 1], "C", 2)
[c.get([1, 0], 3), c.get([0, 1], 3)]`],[x`c = SemanticCache(0.9, 100, 5)
c.put([2, 0], "old", 0); c.put([5, 0], "new", 1)
c.get([1, 0], 2)`,1],[x`c = SemanticCache(1.0, 100, 5)
c.put([3, 4], "same", 0)
c.get([3, 4], 1)`,1],[x`SemanticCache(0.1, 5, 1).get([1, 2], 0)`,1]]},

/* ---------------- Inside an LLM ---------------- */
{id:'softmax-cross-entropy', t:'Softmax and cross-entropy that never overflow', d:'Easy', k:'py', c:'Inside an LLM', r:['mle','aie'], s:['Deep learning','PyTorch','Machine learning'], at:[['Waymo', LABS]],
q:x`Return the average cross-entropy loss for a batch: \`logits\` has shape \`(batch, classes)\` and \`targets\` holds the right class for each row.

The logits can be as large as 10,000, so \`exp\` on its own will overflow.`,
start:x`import numpy as np

def cross_entropy(logits, targets):
    `,
sol:x`import numpy as np

def cross_entropy(logits, targets):
    z = np.asarray(logits, dtype=float)
    z = z - z.max(axis=1, keepdims=True)
    log_probs = z - np.log(np.exp(z).sum(axis=1, keepdims=True))
    return float(-log_probs[np.arange(len(z)), targets].mean())`,
why:'Subtracting the row maximum does not change softmax but makes the largest exponent 0. Staying in log space means you never take the log of a probability that rounded down to 0.',
hints:['Softmax gives the same result if you subtract a constant from a row.','Compute log-probabilities directly instead of `log(softmax(x))`.','`log_probs[np.arange(n), targets]` picks one number per row.'], big:'O(batch · classes)',
tests:[[x`cross_entropy([[2.0, 1.0, 0.1]], [0])`],[x`cross_entropy([[10000.0, 0.0], [0.0, 10000.0]], [0, 1])`],[x`cross_entropy([[10000.0, 0.0]], [1])`,1],[x`cross_entropy([[-5000.0, -5000.0, -5000.0]], [2])`,1],[x`rng = np.random.default_rng(3)
cross_entropy(rng.normal(size=(20, 5)) * 30, rng.integers(0, 5, 20))`,1]]},

{id:'causal-attention', t:'Scaled dot-product attention with a causal mask', d:'Medium', k:'py', c:'Inside an LLM', r:['mle','aie'], s:['Transformers','Deep learning','PyTorch'], at:[['Anthropic', INBYTE],['Meta', DEVTO],['Mistral', DEVTO]],
q:x`Implement attention for one sequence: \`softmax(Q Kᵀ / sqrt(d) + mask) V\`.

- \`Q\` and \`K\` have shape \`(T, d)\`, \`V\` has shape \`(T, d_v)\`.
- Position \`i\` may only look at positions \`0..i\`.
- \`pad\` is an optional list of \`T\` booleans. \`True\` means that position is padding and must get no attention. If a position has nothing it may look at, its output is all zeros.

Return a \`(T, d_v)\` array.`,
start:x`import numpy as np

def attention(Q, K, V, pad=None):
    `,
sol:x`import numpy as np

def attention(Q, K, V, pad=None):
    Q, K, V = (np.asarray(m, dtype=float) for m in (Q, K, V))
    T, d = Q.shape
    scores = Q @ K.T / np.sqrt(d)
    allowed = np.tril(np.ones((T, T), dtype=bool))
    if pad is not None:
        allowed &= ~np.asarray(pad, dtype=bool)
    scores = np.where(allowed, scores, -np.inf)
    top = scores.max(axis=1, keepdims=True)
    top[~np.isfinite(top)] = 0
    weights = np.exp(scores - top)
    total = weights.sum(axis=1, keepdims=True)
    weights = np.divide(weights, total, out=np.zeros_like(weights), where=total > 0)
    return weights @ V`,
why:'The mask goes in before softmax, as minus infinity, so the remaining weights still add up to 1. Dividing by sqrt(d) keeps the scores from growing with the dimension, which would push softmax towards one-hot and kill the gradients.',
hints:['`np.tril` builds the lower-triangular "may look at" table.','Put `-inf` where attention is not allowed, then take softmax over the last axis.','A row that is all `-inf` would give NaN. Handle it.'], big:'O(T² · d)',
tests:[[x`attention([[1, 0], [0, 1]], [[1, 0], [0, 1]], [[1, 2], [3, 4]])`],[x`attention([[0, 0]] * 3, [[0, 0]] * 3, [[3], [6], [9]])`],[x`attention([[0, 0]] * 3, [[0, 0]] * 3, [[3], [6], [9]], pad=[True, False, False])`,1],[x`attention([[900, 900], [900, 0]], [[900, 0], [0, 900]], [[1], [2]])`,1],[x`rng = np.random.default_rng(0)
attention(rng.normal(size=(6, 4)), rng.normal(size=(6, 4)), rng.normal(size=(6, 3)), pad=[False] * 5 + [True])`,1]]},

{id:'multi-head-attention', t:'Multi-head self-attention', d:'Hard', k:'py', c:'Inside an LLM', r:['mle'], s:['Transformers','Deep learning','PyTorch'], at:[['Mistral', DEVTO],['Meta', DEVTO],['Anthropic', INBYTE],['Aleph Alpha', AIML]],
q:x`Implement batched multi-head self-attention with a causal mask.

- \`X\` has shape \`(B, T, D)\`. \`Wq\`, \`Wk\`, \`Wv\` and \`Wo\` have shape \`(D, D)\` and multiply from the right (\`X @ Wq\`).
- Split \`D\` into \`heads\` equal parts, in order: head 0 gets the first \`D / heads\` columns.
- Each head does scaled dot-product attention, using its own dimension in the square root.
- Put the heads back together in the same order, then multiply by \`Wo\`.

Avoid Python loops over the batch, heads or positions.`,
start:x`import numpy as np

def multi_head(X, Wq, Wk, Wv, Wo, heads):
    `,
sol:x`import numpy as np

def multi_head(X, Wq, Wk, Wv, Wo, heads):
    B, T, D = X.shape
    d = D // heads

    def split(M):  # (B, T, D) -> (B, heads, T, d)
        return M.reshape(B, T, heads, d).transpose(0, 2, 1, 3)

    Q, K, V = split(X @ Wq), split(X @ Wk), split(X @ Wv)
    scores = Q @ K.transpose(0, 1, 3, 2) / np.sqrt(d)
    scores = np.where(np.tril(np.ones((T, T), dtype=bool)), scores, -np.inf)
    weights = np.exp(scores - scores.max(axis=-1, keepdims=True))
    weights /= weights.sum(axis=-1, keepdims=True)
    out = (weights @ V).transpose(0, 2, 1, 3).reshape(B, T, D)
    return out @ Wo`,
why:'Everything hangs on the two reshapes. Go to (B, heads, T, d) so the matrix product works on the last two axes, then transpose back before you reshape. Reshaping without the transpose gives the right shape and the wrong numbers, which is the bug interviewers plant.',
hints:['Write the shape after every line.','`reshape(B, T, heads, d)` first, then swap the T and heads axes.','Undo the transpose before the final reshape.'], big:'O(B · T² · D)',
tests:[[x`X = np.arange(8, dtype=float).reshape(1, 2, 4) / 8
I = np.eye(4)
multi_head(X, I, I, I, I, 2)`],[x`rng = np.random.default_rng(0)
W = [rng.normal(size=(6, 6)) for _ in range(4)]
multi_head(rng.normal(size=(2, 3, 6)), *W, 3)`],[x`rng = np.random.default_rng(5)
W = [rng.normal(size=(4, 4)) for _ in range(4)]
multi_head(rng.normal(size=(1, 5, 4)), *W, 1)`,1],[x`rng = np.random.default_rng(9)
W = [rng.normal(size=(8, 8)) for _ in range(4)]
multi_head(rng.normal(size=(3, 7, 8)), *W, 4)`,1]]},

{id:'top-k-top-p', t:'Top-k and top-p sampling', d:'Medium', k:'py', c:'Inside an LLM', r:['mle','aie'], s:['LLMs','Transformers'], at:[['Mistral', DEVTO]],
q:x`Turn next-token logits into the probabilities you would sample from. Apply the steps in this order:

- Divide by \`temperature\`. At temperature 0, put all the probability on the highest logit (the lowest index on a tie).
- If \`top_k\` is set, keep only the \`top_k\` highest logits.
- Take softmax.
- If \`top_p\` is set, go from the most to the least likely token and keep tokens until their total reaches \`top_p\`. The token that crosses the line is kept.
- Rescale so the kept probabilities add up to 1.

Break ties by the lower index. Return a list with one probability per token.`,
start:x`import numpy as np

def next_token_probs(logits, temperature=1.0, top_k=None, top_p=None):
    `,
sol:x`import numpy as np

def next_token_probs(logits, temperature=1.0, top_k=None, top_p=None):
    z = np.asarray(logits, dtype=float)
    order = np.argsort(-z, kind="stable")
    probs = np.zeros(len(z))
    if temperature == 0:
        probs[order[0]] = 1.0
        return probs.tolist()
    if top_k is not None:
        order = order[:top_k]
    kept = z[order] / temperature
    p = np.exp(kept - kept.max())
    p /= p.sum()
    if top_p is not None:
        before = np.cumsum(p) - p
        keep = before < top_p - 1e-12
        keep[0] = True
        order, p = order[keep], p[keep]
        p /= p.sum()
    probs[order] = p
    return probs.tolist()`,
why:'Sort once and everything else is a slice. For top-p, keep a token when the total before it is still under the limit, which is exactly "the token that crosses the line is kept". Forgetting to rescale is the usual mistake.',
hints:['Sort the token indexes by logit once and reuse that order.','The total before each token is `np.cumsum(p) - p`.','Always keep at least one token.'], big:'O(V log V)',
tests:[[x`next_token_probs([2.0, 1.0, 0.0], top_k=2)`],[x`next_token_probs([3.0, 2.0, 1.0, 0.0], top_p=0.8)`],[x`next_token_probs([1.0, 3.0, 3.0], temperature=0)`],[x`next_token_probs([1.0, 1.0, 1.0, 1.0], top_p=0.5)`,1],[x`next_token_probs([5.0, 1.0], top_p=0.01)`,1],[x`next_token_probs([1.0, 4.0, 2.0, 3.0, 0.5], temperature=0.7, top_k=4, top_p=0.9)`,1],[x`next_token_probs([1000.0, 999.0], temperature=0.5)`,1]]},

{id:'bpe', t:'Train a byte-pair tokenizer', d:'Medium', k:'py', c:'Inside an LLM', r:['mle','aie'], s:['LLMs','NLP'], at:[['Mistral', LABS]],
q:x`Learn byte-pair merges, then use them to split a new word.

- \`train(words, merges)\`: start with each word as a list of characters. Repeat up to \`merges\` times: count every neighbouring pair over all the words (a word that appears twice counts twice), take the most frequent pair, and join it everywhere, left to right. Break ties by the alphabetically smaller pair. Stop early when there are no pairs. Return the list of merged pairs in order.
- \`encode(word, rules)\`: split into characters and apply the rules in the order they were learned.`,
start:x`from collections import Counter

def train(words, merges):
    pass

def encode(word, rules):
    pass
`,
sol:x`from collections import Counter

def _join(tokens, pair):
    out, i = [], 0
    while i < len(tokens):
        if i + 1 < len(tokens) and (tokens[i], tokens[i + 1]) == pair:
            out.append(tokens[i] + tokens[i + 1])
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out

def train(words, merges):
    vocab = [[list(w), n] for w, n in Counter(words).items()]
    rules = []
    for _ in range(merges):
        pairs = Counter()
        for tokens, n in vocab:
            for pair in zip(tokens, tokens[1:]):
                pairs[pair] += n
        if not pairs:
            break
        best = min(pairs, key=lambda p: (-pairs[p], p))
        rules.append(best)
        for item in vocab:
            item[0] = _join(item[0], best)
    return rules

def encode(word, rules):
    tokens = list(word)
    for pair in rules:
        tokens = _join(tokens, tuple(pair))
    return tokens`,
why:'Store each different word once with its count, so a big corpus does not mean recounting the same word. Fixed tie-breaking matters because two runs must give the same tokenizer.',
hints:['Write a helper that joins one pair in one word. Both functions need it.','Count each distinct word once and multiply by how often it appears.','`min(pairs, key=lambda p: (-pairs[p], p))` handles the tie rule.'], big:'O(merges · corpus size)',
tests:[[x`train(["low", "low", "lower", "newest"], 3)`],[x`rules = train(["low", "low", "lower", "newest"], 3)
encode("slowest", rules)`],[x`train(["aaa", "aaaa"], 2)`,1],[x`train(["a"], 5)`,1],[x`rules = train("the cat sat on the mat with the hat".split(), 8)
[rules, encode("that", rules), encode("", rules)]`,1]]},

{id:'kv-cache', t:'Add a KV cache to decoding', d:'Hard', k:'py', c:'Inside an LLM', r:['mle'], s:['Inference optimization','Transformers'], at:[['OpenAI', PRAC],['Mistral', DEVTO],['Netflix', DEVTO]],
q:x`Generating token by token recomputes keys and values for the whole prompt every time. Write a single-head attention layer that remembers them.

\`CachedAttention(Wq, Wk, Wv).step(x)\` takes the new tokens only, with shape \`(n, d)\`, and returns their outputs, with shape \`(n, d)\`. \`n\` can be more than 1 (the prompt) or 1 (each new token).

- The output must equal running causal attention over the full sequence so far and taking the last \`n\` rows.
- Multiply from the right (\`x @ Wq\`) and scale by \`sqrt(d)\`.
- \`self.computed\` must count how many tokens you computed keys for. It has to equal the number of tokens fed in, never more.`,
start:x`import numpy as np

class CachedAttention:
    def __init__(self, Wq, Wk, Wv):
        self.Wq, self.Wk, self.Wv = Wq, Wk, Wv
        self.computed = 0

    def step(self, x):
        pass
`,
sol:x`import numpy as np

class CachedAttention:
    def __init__(self, Wq, Wk, Wv):
        self.Wq, self.Wk, self.Wv = Wq, Wk, Wv
        self.computed = 0
        d = Wk.shape[1]
        self.K = np.zeros((0, d))
        self.V = np.zeros((0, d))

    def step(self, x):
        n, d = x.shape
        past = len(self.K)
        self.K = np.concatenate([self.K, x @ self.Wk])
        self.V = np.concatenate([self.V, x @ self.Wv])
        self.computed += n
        scores = (x @ self.Wq) @ self.K.T / np.sqrt(d)
        # New token i sits at position past + i and may see everything up to itself
        allowed = np.tril(np.ones((n, past + n), dtype=bool), k=past)
        scores = np.where(allowed, scores, -np.inf)
        w = np.exp(scores - scores.max(axis=1, keepdims=True))
        w /= w.sum(axis=1, keepdims=True)
        return w @ self.V`,
why:'Keys and values of old tokens never change under a causal mask, so you append and never recompute. The part people miss is the mask for a prompt of several tokens arriving on top of a cache: it is n × (past + n), shifted by past. The price is memory that grows with every token.',
hints:['Only the queries of the new tokens are needed.','Append the new keys and values before you compute the scores.','`np.tril(..., k=past)` shifts the triangle to the right by the cached length.'], big:'O(n · T · d) per step instead of O(T² · d)',
tests:[[x`rng = np.random.default_rng(0)
W = [rng.normal(size=(4, 4)) for _ in range(3)]
X = rng.normal(size=(5, 4))
m = CachedAttention(*W)
out = [m.step(X[:3]), m.step(X[3:4]), m.step(X[4:])]
[np.concatenate(out), m.computed]`],[x`m = CachedAttention(np.eye(2), np.eye(2), np.eye(2))
m.step(np.array([[1.0, 0.0]]))`],[x`rng = np.random.default_rng(2)
W = [rng.normal(size=(3, 3)) for _ in range(3)]
X = rng.normal(size=(8, 3))
a, b = CachedAttention(*W), CachedAttention(*W)
one = a.step(X)
two = np.concatenate([b.step(X[:2]), b.step(X[2:6]), b.step(X[6:])])
[one, two, a.computed, b.computed]`,1]]},

{id:'beam-search', t:'Beam search', d:'Hard', k:'py', c:'Inside an LLM', r:['mle'], s:['LLMs','NLP'], at:[['xAI', LABS]],
q:x`Find a likely sequence without trying them all. \`step(tokens)\` takes a tuple of tokens so far and returns a dictionary of next token to log-probability.

- Start from the empty tuple with score 0. In each round, extend every unfinished beam with every next token and add the log-probability.
- Keep the \`width\` best candidates of the round, by total score. Break ties by the smaller tuple.
- A kept candidate that ends with \`"<end>"\` is finished. Put it aside. It takes one of the \`width\` places in that round only.
- Stop when no unfinished beam is left or after \`max_len\` rounds. Unfinished beams then count as results too.

Return the result with the highest score divided by its length, as \`(tokens, score)\` where score is that average. Break ties by the smaller tuple.`,
start:x`def beam_search(step, width, max_len):
    `,
sol:x`def beam_search(step, width, max_len):
    beams, done = [((), 0.0)], []
    for _ in range(max_len):
        candidates = [(toks + (t,), score + lp)
                      for toks, score in beams for t, lp in step(toks).items()]
        candidates.sort(key=lambda c: (-c[1], c[0]))
        beams = []
        for c in candidates[:width]:
            (done if c[0][-1] == "<end>" else beams).append(c)
        if not beams:
            break
    results = [(toks, s / len(toks)) for toks, s in done + beams if toks]
    return min(results, key=lambda r: (-r[1], r[0]))`,
why:'Without the length division, short answers always win, because every extra token adds a negative number. Keep finished sequences out of the live beams so they stop taking up places in later rounds.',
hints:['Keep two lists: live beams and finished ones.','Collect all extensions first, then cut to the best `width`.','Divide by length only at the end, not while searching.'], big:'O(max_len · width · V log(width · V))',
tests:[[x`import math
def step(t):
    if not t: return {"a": math.log(.6), "b": math.log(.4)}
    if t[-1] == "a": return {"x": math.log(.5), "<end>": math.log(.5)}
    if t[-1] == "b": return {"<end>": math.log(.95), "x": math.log(.05)}
    return {"<end>": 0.0}
[beam_search(step, 1, 5), beam_search(step, 2, 5)]`],[x`beam_search(lambda t: {"a": -1.0, "b": -0.5}, 2, 3)`],[x`beam_search(lambda t: {"<end>": -0.25, "z": -0.25}, 1, 4)`,1],[x`def step(t):
    n = len(t)
    return {c: -((ord(c) * 7 + n * 3) % 11 + 1) / 4 for c in "abcde"} | {"<end>": -2.0 + n * 0.25}
beam_search(step, 3, 6)`,1]]},

/* ---------------- Machine learning ---------------- */
{id:'k-means', t:'K-means without running out of memory', d:'Medium', k:'py', c:'Machine learning', r:['mle','ana'], s:['Machine learning','Pandas'], at:[['Mistral', LABS]],
q:x`Run k-means from the given starting centres. In each of \`steps\` rounds:

- assign each point to its nearest centre (the lower index on a tie)
- move each centre to the average of its points. A centre with no points stays where it is.

Return \`(labels, centres)\`, where the labels are from the last assignment. If \`steps\` is 0, do one assignment and do not move the centres.

With N points, K centres and D dimensions, do not build an N × K × D array.`,
start:x`import numpy as np

def kmeans(X, centres, steps):
    """X: (N, D) array, centres: (K, D) array"""
    `,
sol:x`import numpy as np

def kmeans(X, centres, steps):
    X = np.asarray(X, dtype=float)
    C = np.array(centres, dtype=float)

    def assign():
        # |x - c|^2 = |x|^2 - 2 x.c + |c|^2, and |x|^2 is the same for every centre
        return np.argmin((-2 * (X @ C.T) + (C ** 2).sum(axis=1)).round(9), axis=1)

    labels = assign() if steps == 0 else None
    for _ in range(steps):
        labels = assign()
        for k in range(len(C)):
            mine = X[labels == k]
            if len(mine):
                C[k] = mine.mean(axis=0)
    return labels, C`,
why:'Expanding the square turns the distance into one matrix product, so memory is N × K instead of N × K × D. The two cases interviewers wait for are the empty cluster, where a mean over nothing gives NaN, and changing the caller\'s array by accident.',
hints:['Expand (x − c)² into three terms.','You can leave out the term that is the same for every centre.','Copy the centres before you change them.'], big:'O(steps · N · K · D) time, O(N · K) memory',
tests:[[x`kmeans(np.array([[0, 0], [0, 2], [10, 10], [10, 12]]), np.array([[0, 0], [10, 10]]), 2)`],[x`kmeans(np.array([[0.0], [1.0]]), np.array([[0.0], [100.0]]), 3)`],[x`kmeans(np.array([[1.0]]), np.array([[0.0], [2.0]]), 0)`,1],[x`rng = np.random.default_rng(8)
X = rng.normal(size=(120, 3)); C = X[:4].copy()
out = kmeans(X, C, 6)
[out[0], out[1], bool(np.allclose(C, X[:4]))]`,1]]},

{id:'logistic-regression', t:'Logistic regression from scratch', d:'Medium', k:'py', c:'Machine learning', r:['mle','ana'], s:['Machine learning','Statistics'], at:[['Mistral', FIELD]],
q:x`Train logistic regression with full-batch gradient descent.

- Start with all weights and the bias at 0.
- The loss is the average binary cross-entropy plus \`l2 / 2 * sum(w²)\`. Do not apply the penalty to the bias.
- Update the weights and the bias together in each of \`steps\` steps, with learning rate \`lr\`.

Return \`(weights, bias)\`. Large inputs must not give NaN.`,
start:x`import numpy as np

def fit(X, y, lr=0.1, steps=100, l2=0.0):
    `,
sol:x`import numpy as np

def fit(X, y, lr=0.1, steps=100, l2=0.0):
    X, y = np.asarray(X, dtype=float), np.asarray(y, dtype=float)
    n, d = X.shape
    w, b = np.zeros(d), 0.0
    for _ in range(steps):
        z = np.clip(X @ w + b, -500, 500)
        error = 1 / (1 + np.exp(-z)) - y
        w, b = w - lr * (X.T @ error / n + l2 * w), b - lr * error.mean()
    return w, float(b)`,
why:'The gradient is simply (prediction − label) times the input. It is worth being able to derive. Leave the bias out of the penalty, or the model gets pushed towards predicting 50%.',
hints:['The gradient for the weights is `X.T @ (p - y) / n`.','Work out both gradients before you update either one.','Clip the scores before `exp`.'], big:'O(steps · n · d)',
tests:[[x`fit([[0.0], [1.0], [2.0], [3.0]], [0, 0, 1, 1], lr=0.5, steps=200)`],[x`fit([[1.0, 0.0]], [1], lr=1.0, steps=1, l2=0.5)`],[x`fit([[5000.0], [-5000.0]], [1, 0], lr=1.0, steps=5)`,1],[x`rng = np.random.default_rng(0)
X = rng.normal(size=(80, 3)); y = (X @ [2, -1, 0.5] + 0.3 > 0).astype(int)
fit(X, y, 0.3, 150, 0.01)`,1]]},

{id:'streaming-entropy', t:'Entropy of a stream', d:'Medium', k:'py', c:'Machine learning', r:['mle'], s:['Machine learning','Statistics'], at:[['OpenAI', PRAC]],
q:x`Positive weights arrive in chunks and there are too many to keep. Return the entropy, in nats, of the distribution you get when you divide every weight by the total:

\`H = -sum(p * ln p)\` with \`p = w / total\`

Go through the stream once and keep only a fixed number of values. Skip weights that are 0. Return \`0.0\` if there is nothing left.`,
start:x`import math

def entropy(chunks):
    """chunks: an iterator of lists of numbers >= 0"""
    `,
sol:x`import math

def entropy(chunks):
    total = weighted = 0.0
    for chunk in chunks:
        for w in chunk:
            if w > 0:
                total += w
                weighted += w * math.log(w)
    if total == 0:
        return 0.0
    return math.log(total) - weighted / total`,
why:'You do not know the total until the end, so it looks like you need two passes. Put p = w / S into the formula and it becomes ln S − (1/S) · Σ w ln w. Both sums can be kept as you go.',
hints:['You cannot compute p until the end. Can you avoid needing it?','Replace p with w / S and split the logarithm.','You only need two running sums.'], big:'O(n) time, O(1) memory',
tests:[[x`entropy(iter([[1, 1], [1, 1]]))`],[x`entropy(iter([[3], [1, 0]]))`],[x`entropy(iter([[], [0]]))`,1],[x`entropy(iter([[7]]))`,1],[x`import random
random.seed(5)
entropy([random.random() * 9 for _ in range(100)] for _ in range(50))`,1]]},

/* ---------------- Evals and metrics ---------------- */
{id:'retrieval-metrics', t:'Measure a retriever: recall@k and MRR', d:'Easy', k:'py', c:'Evals and metrics', r:['aie','mle','ana','aipm'], s:['Evals','RAG','Metrics'], at:[['Cohere', LABS]],
q:x`For each question you have the ids your retriever returned (best first) and the set of ids that are really relevant. Return \`(recall_at_k, mrr)\` averaged over the questions.

- Recall@k for a question: how many of its relevant ids are in the top \`k\`, divided by how many relevant ids it has.
- Reciprocal rank: 1 divided by the position of the first relevant id in the full list, or 0 if none was returned.
- Leave out questions with no relevant ids. If none are left, return \`(0.0, 0.0)\`.`,
start:x`def evaluate(results, relevant, k):
    """results: list of lists of ids, relevant: list of sets of ids"""
    `,
sol:x`def evaluate(results, relevant, k):
    recalls, rrs = [], []
    for got, want in zip(results, relevant):
        if not want:
            continue
        recalls.append(len(set(got[:k]) & set(want)) / len(want))
        rrs.append(next((1 / i for i, d in enumerate(got, 1) if d in want), 0.0))
    if not recalls:
        return (0.0, 0.0)
    return (sum(recalls) / len(recalls), sum(rrs) / len(rrs))`,
why:'Recall@k tells you whether the answer could reach the model at all. MRR tells you how high it sits. Measure these before you judge the generated text, or you cannot tell which half failed.',
hints:['Use a set intersection for recall.','`next(..., 0.0)` finds the first match or falls back to 0.','Decide what to do with an empty relevant set before you divide.'], big:'O(total results)',
tests:[[x`evaluate([["a", "b", "c"], ["x", "y"]], [{"c"}, {"x", "q"}], 2)`],[x`evaluate([["a"]], [{"z"}], 1)`],[x`evaluate([["a"]], [set()], 1)`,1],[x`evaluate([["a", "a", "b"]], [{"a", "b"}], 2)`,1],[x`evaluate([["a", "b"], ["b"], []], [{"b"}, set(), {"c"}], 5)`,1]]},

{id:'judge-agreement', t:'Can you trust your LLM judge?', d:'Easy', k:'py', c:'Evals and metrics', r:['aie','aipm','ana','cons'], s:['Evals','LLMs','Metrics'], at:[],
q:x`Before you let a model grade answers, compare it with people. \`human\` and \`judge\` are lists of labels for the same answers. Return \`(agreement, kappa)\`, rounded to 4 decimals.

- \`agreement\` is the share of answers with the same label.
- Cohen's kappa takes out the agreement you would get by luck: \`(agreement - chance) / (1 - chance)\`, where \`chance\` adds up, for every label, the human share times the judge share of that label.
- If \`chance\` is 1, kappa is \`1.0\`.`,
start:x`def compare(human, judge):
    `,
sol:x`from collections import Counter

def compare(human, judge):
    n = len(human)
    agreement = sum(h == j for h, j in zip(human, judge)) / n
    H, J = Counter(human), Counter(judge)
    chance = sum(H[label] * J[label] for label in H) / (n * n)
    kappa = 1.0 if chance == 1 else (agreement - chance) / (1 - chance)
    return round(agreement, 4), round(kappa, 4)`,
why:'If 90% of answers are good, a judge that always says "good" agrees 90% of the time and has a kappa of 0. That is why agreement alone is not enough to trust a judge.',
hints:['Count each label on both sides.','Chance for one label is (human share) × (judge share).'], big:'O(n)',
tests:[[x`compare(["good"] * 9 + ["bad"], ["good"] * 10)`],[x`compare(["a", "b", "a", "b"], ["a", "b", "b", "b"])`],[x`compare(["a", "a"], ["a", "a"])`,1],[x`compare(["a", "b"], ["b", "a"])`,1],[x`compare(list("aabbccabca"), list("aabcccabbd"))`,1]]},

{id:'roc-auc', t:'ROC AUC with tied scores', d:'Medium', k:'py', c:'Evals and metrics', r:['mle','ana'], s:['Machine learning','Metrics','Fraud detection'], at:[],
q:x`A fraud model gives each payment a score. ROC AUC is the chance that a random fraud case scores higher than a random normal one, where a tie counts as half.

Return the AUC, or \`None\` if one of the two classes is missing. Do better than comparing every pair: there can be 100,000 payments.`,
start:x`def auc(labels, scores):
    """labels: 1 for fraud, 0 for normal"""
    `,
sol:x`def auc(labels, scores):
    pos = sum(labels)
    neg = len(labels) - pos
    if not pos or not neg:
        return None
    pairs = sorted(zip(scores, labels))
    wins, neg_before, i = 0.0, 0, 0
    while i < len(pairs):
        j, p, n = i, 0, 0
        while j < len(pairs) and pairs[j][0] == pairs[i][0]:
            p += pairs[j][1]
            n += 1 - pairs[j][1]
            j += 1
        wins += p * (neg_before + n / 2)
        neg_before += n
        i = j
    return wins / (pos * neg)`,
why:'Sort once and walk up the scores. Each fraud case beats every normal case below it, plus half of the ones it ties with. Follow up with the caveat: with very rare fraud, AUC can look great while precision is poor, so show a precision-recall curve too.',
hints:['After sorting by score, how many normal cases does a fraud case beat?','Handle all payments with the same score as one group.','Divide by fraud count × normal count.'], big:'O(n log n)',
tests:[[x`auc([0, 0, 1, 1], [0.1, 0.4, 0.35, 0.8])`],[x`auc([1, 0], [0.5, 0.5])`],[x`auc([1, 1], [0.2, 0.9])`,1],[x`auc([0, 1, 0, 1, 1], [1, 1, 1, 1, 2])`,1],[x`import random
random.seed(2)
L = [int(random.random() < .1) for _ in range(100000)]
S = [round(random.random() + .3 * l, 2) for l in L]
auc(L, S)`,1]]},

{id:'ab-test', t:'Is the A/B test result real?', d:'Medium', k:'py', c:'Evals and metrics', r:['ana','aipm','mle','cons'], s:['A/B testing','Statistics','Metrics'], at:[],
q:x`Compare two conversion rates with a two-sided z-test. \`a\` and \`b\` are \`(conversions, visitors)\`. Return \`(lift, p_value, decision)\`.

- \`lift\` is \`rate_b / rate_a - 1\`
- \`z = (rate_b - rate_a) / sqrt(p * (1 - p) * (1/n_a + 1/n_b))\`, where \`p\` is the conversion rate of both groups together
- \`p_value = erfc(|z| / sqrt(2))\`
- \`decision\` is \`"wait"\` if either group has fewer than \`min_n\` visitors, otherwise \`"ship"\` if p is under \`alpha\` and the lift is positive, \`"stop"\` if p is under \`alpha\` and it is negative, and \`"no difference"\` in every other case

Round \`lift\` and \`p_value\` to 4 decimals.`,
start:x`import math

def ab_test(a, b, alpha=0.05, min_n=1000):
    `,
sol:x`import math

def ab_test(a, b, alpha=0.05, min_n=1000):
    (ca, na), (cb, nb) = a, b
    ra, rb = ca / na, cb / nb
    p = (ca + cb) / (na + nb)
    z = (rb - ra) / math.sqrt(p * (1 - p) * (1 / na + 1 / nb))
    p_value = math.erfc(abs(z) / math.sqrt(2))
    lift = rb / ra - 1
    if min(na, nb) < min_n:
        decision = "wait"
    elif p_value < alpha:
        decision = "ship" if lift > 0 else "stop"
    else:
        decision = "no difference"
    return round(lift, 4), round(p_value, 4), decision`,
why:'The code is the easy part. The interview is about the sample size you fixed in advance, not peeking every day until it looks good, and checking that other metrics did not get worse.',
hints:['The pooled rate uses all conversions over all visitors.','`math.erfc` gives you the two-sided p-value directly.','Check the sample size before you look at the p-value.'], big:'O(1)',
tests:[[x`ab_test((500, 10000), (570, 10000))`],[x`ab_test((50, 500), (80, 500))`],[x`ab_test((500, 10000), (510, 10000))`,1],[x`ab_test((600, 10000), (480, 10000))`,1],[x`ab_test((500, 10000), (570, 10000), alpha=0.01)`,1]]}
];
