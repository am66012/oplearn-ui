import { BracketsCurly, Infinity as InfinityIcon, Memory, Pause, Scales, Stack, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Python Generators — yield, generator expressions vs list comprehensions
 * Source notes: AMJ/classnotes/python-generators.md
 */
const GEN_CODE = `def gen():
    print("start")
    yield 1
    print("middle")
    yield 2

g = gen()
print("created")
print(next(g))
print(next(g))
print(next(g))`;

const lesson = {
  id: "generators",
  phaseId: "python-for-ml",
  title: "Generators",
  subtitle: "yield, laziness, and generator expressions vs list comprehensions",
  minutes: 30,
  source: "AMJ/classnotes/python-generators.md",
  why: ["reading large files", "streaming training batches", "infinite or unknown-length sequences", "memory questions in interviews"],
  outcomes: [
    "Explain how `yield` pauses and resumes a function",
    "Say why generators are memory-efficient",
    "Choose between a generator expression and a list comprehension",
    "Write batching and streaming generators",
  ],

  sections: [
    {
      id: "yield",
      title: "yield pauses the function",
      kicker: "Calling it runs nothing",
      icon: Pause,
      blocks: [
        { type: "p", text: "A function containing `yield` is a **generator function**. Calling it returns a generator object and runs **none** of the body. Each `next()` runs until the next `yield`, then pauses — keeping all local variables:" },
        {
          type: "widget",
          name: "trace-lab",
          props: {
            title: "next() resumes until the next yield",
            code: GEN_CODE,
            scenarios: [
              {
                label: "run",
                steps: [
                  { lines: [7], note: "`gen()` returns a generator object. **No line of the body has run.**" },
                  { lines: [8], note: "Proof — this prints before `\"start\"`.", out: "created" },
                  { lines: [9, 1, 2], note: "The first `next(g)` starts the body.", out: "start" },
                  { lines: [3, 9], note: "`yield 1` hands `1` back and **pauses** right here.", out: "1" },
                  { lines: [10, 4], note: "The next `next(g)` resumes **after** the yield.", out: "middle" },
                  { lines: [5, 10], note: "`yield 2` hands back `2` and pauses again.", out: "2" },
                  { lines: [11, 5], note: "Resumes after `yield 2`… and falls off the end of the function." },
                  { lines: [11], note: "So `next` raises **StopIteration**. (A `for` loop catches this for you.)", out: "StopIteration" },
                ],
              },
            ],
          },
        },
        { type: "code", code: `def running_total(nums):\n    total = 0                # survives between yields\n    for n in nums:\n        total += n\n        yield total\n\nprint(list(running_total([1, 2, 3])))\nfor t in running_total([10, 20]):\n    print(t)` },
      ],
    },
    {
      id: "memory",
      title: "Why they save memory",
      kicker: "A recipe, not a list",
      icon: Memory,
      blocks: [
        { type: "p", text: "A list stores every item. A generator stores only the recipe and its current state:" },
        { type: "code", code: `import sys\n\nsquares_list = [n * n for n in range(1_000_000)]\nsquares_gen = (n * n for n in range(1_000_000))\n\nprint(f"list:      {sys.getsizeof(squares_list):>10,} bytes")\nprint(f"generator: {sys.getsizeof(squares_gen):>10,} bytes")\nprint(sum(squares_gen) == sum(squares_list))` },
        { type: "callout", tone: "interview", text: "“A generator yields values lazily and keeps only the current state, so it never materializes the whole sequence.”" },
      ],
    },
    {
      id: "expressions",
      title: "Generator expressions",
      kicker: "( ) instead of [ ]",
      icon: BracketsCurly,
      blocks: [
        { type: "code", code: `squares_list = [n * n for n in range(5)]    # list — eager\nsquares_gen = (n * n for n in range(5))     # generator — lazy\nprint(squares_list, squares_gen)\n\nprint(sum(n * n for n in range(5)))        # parentheses optional as the only argument` },
        {
          type: "table",
          head: ["", "List comprehension", "Generator expression"],
          rows: [
            ["Syntax", "`[x for x in xs]`", "`(x for x in xs)`"],
            ["When work happens", "immediately", "as you iterate"],
            ["Memory", "all items", "one at a time"],
            ["Reuse", "many passes", "**once**"],
            ["`len()` / indexing", "yes", "no"],
          ],
        },
        {
          type: "predict",
          id: "gen-twice",
          code: `gen = (n * n for n in range(3))\nprint(list(gen))\nprint(list(gen))`,
          options: ["[0, 1, 4]\n[0, 1, 4]", "[0, 1, 4]\n[]", "[1, 4, 9]\n[]", "TypeError"],
          answer: 1,
          explain: "Generators are single-pass. Once exhausted, they stay empty.",
        },
      ],
    },
    {
      id: "choose",
      title: "List or generator?",
      kicker: "Choosing",
      icon: Scales,
      blocks: [
        {
          type: "compare",
          bad: { label: "Builds a huge list just to sum it", code: `total = sum([n * n for n in range(2_000_000)])\nprint(total)` },
          good: { label: "Streams into sum", code: `total = sum(n * n for n in range(2_000_000))\nprint(total)` },
        },
        { type: "list", items: ["**List** when you need `len`, indexing, or several passes — or the data is small.", "**Generator** when the stream is large or infinite, you walk it once, or you feed `sum` / `max` / `any` / a loop."] },
      ],
    },
    {
      id: "patterns",
      title: "Batching and streaming",
      kicker: "Patterns you'll use in ML",
      icon: Stack,
      blocks: [
        { type: "code", code: `def batches(items, size):\n    batch = []\n    for item in items:\n        batch.append(item)\n        if len(batch) == size:\n            yield batch\n            batch = []\n    if batch:\n        yield batch          # the last, smaller batch\n\nfor b in batches(range(7), 3):\n    print(b)` },
        { type: "code", code: `from pathlib import Path\n\nPath("app.log").write_text("INFO start\\nERROR disk\\n\\nINFO ok\\nERROR net\\n")\n\ndef error_lines(path):\n    with open(path, encoding="utf-8") as f:\n        for line in f:              # the file is read lazily, line by line\n            if "ERROR" in line:\n                yield line.strip()\n\nprint(sum(1 for _ in error_lines("app.log")))\nprint(list(error_lines("app.log")))` },
      ],
    },
    {
      id: "infinite",
      title: "Infinite streams",
      kicker: "Only pull what you need",
      icon: InfinityIcon,
      blocks: [
        { type: "code", code: `from itertools import islice\n\ndef naturals():\n    n = 0\n    while True:          # never ends — that's fine for a generator\n        yield n\n        n += 1\n\nprint(list(islice(naturals(), 5)))\n# list(naturals()) would run forever` },
      ],
    },
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Recap",
      icon: Warning,
      blocks: [{ type: "callout", tone: "warn", title: "Watch out for", items: ["Thinking the call runs the function — it doesn't until the first `next`.", "Iterating a generator twice.", "Passing a generator to code that needs `len()` or indexing.", "Appending everything to a list inside the generator and yielding at the end — that loses the benefit."] }],
    },
  ],

  exercises: [
    {
      id: "count_up",
      title: "count_up",
      level: "Easy",
      prompt: "Write a generator `count_up(n)` that yields `0` to `n - 1` (without using `range`).",
      hint: "A `while` loop with `yield i`.",
      starter: `def count_up(n):\n    pass`,
      solution: `def count_up(n):\n    i = 0\n    while i < n:\n        yield i\n        i += 1`,
      tests: [
        { call: "list(count_up(4))", expected: "[0, 1, 2, 3]" },
        { call: "type(count_up(3)).__name__", expected: "'generator'" },
      ],
    },
    {
      id: "evens_gen",
      title: "sum_of_even_squares",
      level: "Easy",
      prompt: "Write `sum_of_even_squares(n)` that sums the squares of even numbers below `n` using a **generator expression**.",
      hint: "`sum(x * x for x in range(n) if x % 2 == 0)`",
      starter: `def sum_of_even_squares(n):\n    pass`,
      solution: `def sum_of_even_squares(n):\n    return sum(x * x for x in range(n) if x % 2 == 0)`,
      tests: [
        { call: "sum_of_even_squares(5)", expected: "20" },
        { call: "sum_of_even_squares(0)", expected: "0" },
      ],
    },
    {
      id: "chunks",
      title: "chunks",
      level: "Medium",
      prompt: "Write a generator `chunks(text, size)` yielding successive slices of a string.",
      hint: "`for i in range(0, len(text), size): yield text[i:i + size]`",
      starter: `def chunks(text, size):\n    pass`,
      solution: `def chunks(text, size):\n    for i in range(0, len(text), size):\n        yield text[i:i + size]`,
      tests: [
        { call: "list(chunks('abcdefg', 3))", expected: "['abc', 'def', 'g']" },
        { call: "list(chunks('', 2))", expected: "[]" },
      ],
    },
    {
      id: "nonempty_lines",
      title: "nonempty_lines",
      level: "Medium",
      prompt: "Write a generator `nonempty_lines(lines)` that strips each line and skips blank ones.",
      hint: "`text = line.strip()` then `if text: yield text`.",
      starter: `def nonempty_lines(lines):\n    pass`,
      solution: `def nonempty_lines(lines):\n    for line in lines:\n        text = line.strip()\n        if text:\n            yield text`,
      tests: [{ call: "list(nonempty_lines(['  a ', '', '   ', 'b']))", expected: "['a', 'b']" }],
    },
    {
      id: "first_n",
      title: "first_n",
      level: "Interview",
      prompt: "Write `first_n(gen, n)` returning a list of at most `n` items pulled from any iterable — it must work on an **infinite** generator.",
      hint: "Loop with `enumerate` and `break` once you have `n` (or use `itertools.islice`).",
      starter: `def first_n(gen, n):\n    pass`,
      solution: `def first_n(gen, n):\n    result = []\n    for i, item in enumerate(gen):\n        if i >= n:\n            break\n        result.append(item)\n    return result`,
      tests: [
        { call: "first_n(iter(range(10)), 3)", expected: "[0, 1, 2]" },
        { call: "first_n(__import__('itertools').count(), 4)", expected: "[0, 1, 2, 3]", label: "works on an infinite generator" },
        { call: "first_n([1, 2], 5)", expected: "[1, 2]" },
      ],
    },
    {
      id: "batches",
      title: "batches",
      level: "Interview",
      prompt: "Write a generator `batches(items, size)` that yields lists of `size` items, with a final smaller batch if needed. It must work on any iterable, not just lists.",
      hint: "Collect into `batch`, yield when full, yield the leftover at the end.",
      starter: `def batches(items, size):\n    pass`,
      solution: `def batches(items, size):\n    batch = []\n    for item in items:\n        batch.append(item)\n        if len(batch) == size:\n            yield batch\n            batch = []\n    if batch:\n        yield batch`,
      tests: [
        { call: "list(batches(range(5), 2))", expected: "[[0, 1], [2, 3], [4]]" },
        { call: "list(batches((x for x in 'abcd'), 2))", expected: "[['a', 'b'], ['c', 'd']]", label: "works on a generator input" },
        { call: "list(batches([], 3))", expected: "[]" },
      ],
    },
  ],

  flashcards: [
    { q: "What is a generator?", a: "An iterator produced by a function that uses `yield` (or a generator expression); it computes values lazily, one at a time." },
    { q: "Why is a generator memory-efficient?", a: "It keeps only its current state, not the whole sequence." },
    { q: "What does `yield` do to local variables?", a: "They're preserved while the generator is paused and available when it resumes." },
    { q: "`(x for x in xs)` vs `[x for x in xs]`?", a: "The first is a lazy, single-pass generator; the second builds the whole list immediately." },
    { q: "Can you index a generator or take its `len()`?", a: "No. Convert with `list(gen)` if the data fits in memory." },
    { q: "How would you count ERROR lines in a 10 GB log?", a: "A generator that reads the file line by line and yields matches, consumed by `sum(1 for _ in ...)` — never a list of lines." },
  ],

  cheatsheet: `def countdown(n):
    while n > 0:
        yield n            # pause here
        n -= 1

g = countdown(3)
print(next(g), next(g), list(g))   # 3 2 [1]

total = sum(x * x for x in range(10))   # generator expression
print(total)

from itertools import islice
def naturals():
    n = 0
    while True:
        yield n
        n += 1
print(list(islice(naturals(), 5)))`,

  resources: [
    { group: "Official docs", label: "Functional HOWTO — generators", href: "https://docs.python.org/3/howto/functional.html#generators" },
    { group: "Tutorials", label: "Real Python — Generators", href: "https://realpython.com/introduction-to-python-generators/" },
  ],
};

export default lesson;
