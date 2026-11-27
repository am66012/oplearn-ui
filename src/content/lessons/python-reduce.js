import { ArrowsInLineVertical, Lightbulb, Scales, Stack, Warning } from "@phosphor-icons/react";

/**
 * Lesson: functools.reduce
 * Source notes: AMJ/classnotes/python-reduce.md
 */
const lesson = {
  id: "reduce",
  phaseId: "python-for-ml",
  title: "functools.reduce",
  subtitle: "folding a sequence into one value",
  minutes: 20,
  source: "AMJ/classnotes/python-reduce.md",
  why: ["custom aggregations", "merging configs", "understanding accumulation", "interview “implement with reduce” questions"],
  outcomes: [
    "Explain the accumulator and the `(acc, item) -> new_acc` step",
    "Use an initializer — and know why empty input needs one",
    "Know when `sum`, `max`, `any` or a loop is better",
    "Avoid quadratic concatenation inside `reduce`",
  ],

  sections: [
    {
      id: "what",
      title: "What reduce does",
      kicker: "Accumulate, step by step",
      icon: ArrowsInLineVertical,
      blocks: [
        { type: "p", text: "`reduce(function, iterable, initializer)` repeatedly combines an **accumulator** with the next item. Step through it:" },
        {
          type: "widget",
          name: "trace-lab",
          props: {
            title: "reduce(add, [1, 2, 3, 4])",
            code: `from functools import reduce\n\ndef add(acc, item):\n    return acc + item\n\ntotal = reduce(add, [1, 2, 3, 4])\nprint(total)`,
            scenarios: [
              {
                label: "run",
                steps: [
                  { lines: [6], note: "No initializer, so the **first item becomes the accumulator**: `acc = 1`." },
                  { lines: [3, 4], note: "`add(1, 2)` → `acc = 3`" },
                  { lines: [3, 4], note: "`add(3, 3)` → `acc = 6`" },
                  { lines: [3, 4], note: "`add(6, 4)` → `acc = 10`" },
                  { lines: [6], note: "Items exhausted — `reduce` returns the final accumulator." },
                  { lines: [7], note: "", out: "10" },
                ],
              },
            ],
          },
        },
        { type: "code", code: `from functools import reduce\n\nprint(reduce(lambda a, b: a + b, [1, 2, 3], 10))   # initializer 10 → 16\nprint(reduce(lambda a, b: a * b, [2, 3, 4], 1))    # product\nprint(reduce(lambda a, b: a + b, [], 0))           # empty is safe with an initializer\nprint(reduce(lambda a, b: a + b, []))              # TypeError without one` },
      ],
    },
    {
      id: "examples",
      title: "Useful folds",
      kicker: "Beyond adding numbers",
      icon: Stack,
      blocks: [
        { type: "code", code: `from functools import reduce\n\nparts = [{"a": 1}, {"b": 2, "a": 9}, {"c": 3}]\nprint(reduce(lambda acc, d: acc | d, parts, {}))          # merge dicts, later wins\n\ndef step(acc, word):\n    acc[word] = acc.get(word, 0) + 1\n    return acc                                            # always return the accumulator!\nprint(reduce(step, ["a", "b", "a"], {}))                  # counts\n\nwords = ["hi", "hello", "hey"]\nprint(reduce(lambda acc, w: w if len(w) > len(acc) else acc, words))   # longest` },
        {
          type: "predict",
          id: "reduce-init",
          code: `from functools import reduce\nprint(reduce(lambda acc, x: acc + [x * 2], [1, 2, 3], []))`,
          options: ["[2, 4, 6]", "12", "[1, 2, 3, 2, 4, 6]", "TypeError"],
          answer: 0,
          explain: "The initializer `[]` makes the accumulator a list; each step appends `x * 2`. (It works — but that's really a `map`/comprehension job.)",
        },
      ],
    },
    {
      id: "when-not",
      title: "When not to use it",
      kicker: "Prefer the obvious built-in",
      icon: Scales,
      blocks: [
        { type: "table", head: ["Goal", "Prefer"], rows: [["sum of numbers", "`sum(nums)`"], ["maximum", "`max(nums)`"], ["any / all true", "`any(flags)` / `all(flags)`"], ["join strings", "`\"\".join(parts)`"], ["transform each item", "`map` / comprehension"], ["running total you need to debug", "a `for` loop"]] },
        { type: "callout", tone: "interview", text: "“`reduce` is right for a custom fold. If Python already has `sum` or `max`, I use that.”" },
      ],
    },
    {
      id: "performance",
      title: "The quadratic trap",
      kicker: "Repeated + copies everything",
      icon: Lightbulb,
      blocks: [
        {
          type: "compare",
          title: "Flattening 2,000 small lists",
          bad: { label: "acc + row copies acc every step — O(n²)", code: `import time\nfrom functools import reduce\n\nrows = [[i, i] for i in range(2000)]\nt = time.perf_counter()\nflat = reduce(lambda acc, row: acc + row, rows, [])\nprint(len(flat), f"{(time.perf_counter() - t) * 1000:.1f} ms")` },
          good: { label: "extend in place — O(n)", code: `import time\n\nrows = [[i, i] for i in range(2000)]\nt = time.perf_counter()\nflat = []\nfor row in rows:\n    flat.extend(row)\nprint(len(flat), f"{(time.perf_counter() - t) * 1000:.1f} ms")` },
        },
      ],
    },
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Recap",
      icon: Warning,
      blocks: [{ type: "callout", tone: "warn", title: "Watch out for", items: ["Empty iterable without an initializer → `TypeError`.", "A step function that mutates but forgets to `return acc`.", "Using `reduce` to transform items — that's `map`.", "Repeated `+` on lists or strings inside `reduce`."] }],
    },
  ],

  exercises: [
    {
      id: "product",
      title: "product",
      level: "Easy",
      prompt: "Write `product(nums)` using `reduce`. An empty list should return `1`.",
      hint: "Initializer `1`.",
      starter: `from functools import reduce\n\ndef product(nums):\n    pass`,
      solution: `from functools import reduce\n\ndef product(nums):\n    return reduce(lambda acc, n: acc * n, nums, 1)`,
      tests: [
        { call: "product([2, 3, 4])", expected: "24" },
        { call: "product([])", expected: "1" },
      ],
    },
    {
      id: "longest",
      title: "longest",
      level: "Medium",
      prompt: "Write `longest(words)` with `reduce`, returning the longest word (the first one wins ties).",
      hint: "Keep `acc` unless `w` is strictly longer.",
      starter: `from functools import reduce\n\ndef longest(words):\n    pass`,
      solution: `from functools import reduce\n\ndef longest(words):\n    return reduce(lambda acc, w: w if len(w) > len(acc) else acc, words)`,
      tests: [
        { call: "longest(['hi', 'hello', 'hey'])", expected: "'hello'" },
        { call: "longest(['ab', 'cd'])", expected: "'ab'" },
      ],
    },
    {
      id: "char_counts",
      title: "char_counts",
      level: "Medium",
      prompt: "Write `char_counts(text)` using `reduce` with a `{}` initializer.",
      hint: "The step updates the dict and **returns** it.",
      starter: `from functools import reduce\n\ndef char_counts(text):\n    pass`,
      solution: `from functools import reduce\n\ndef char_counts(text):\n    def step(acc, ch):\n        acc[ch] = acc.get(ch, 0) + 1\n        return acc\n    return reduce(step, text, {})`,
      tests: [
        { call: "char_counts('aab')", expected: "{'a': 2, 'b': 1}" },
        { call: "char_counts('')", expected: "{}" },
      ],
    },
    {
      id: "merge_all",
      title: "merge_all",
      level: "Medium",
      prompt: "Write `merge_all(dicts)` that merges a list of dicts left to right (later keys win) using `reduce` and `|`.",
      hint: "`reduce(lambda acc, d: acc | d, dicts, {})`",
      starter: `from functools import reduce\n\ndef merge_all(dicts):\n    pass`,
      solution: `from functools import reduce\n\ndef merge_all(dicts):\n    return reduce(lambda acc, d: acc | d, dicts, {})`,
      tests: [
        { call: "merge_all([{'a': 1}, {'b': 2, 'a': 9}, {'c': 3}])", expected: "{'a': 9, 'b': 2, 'c': 3}" },
        { call: "merge_all([])", expected: "{}" },
      ],
    },
    {
      id: "factorial",
      title: "factorial",
      level: "Interview",
      prompt: "Write `factorial(n)` with `reduce` and `range`. Return `1` for `0`, raise `ValueError` for negatives.",
      hint: "`reduce(lambda acc, x: acc * x, range(1, n + 1), 1)` — the initializer handles `n = 0`.",
      starter: `from functools import reduce\n\ndef factorial(n):\n    pass`,
      solution: `from functools import reduce\n\ndef factorial(n):\n    if n < 0:\n        raise ValueError("n must be >= 0")\n    return reduce(lambda acc, x: acc * x, range(1, n + 1), 1)`,
      tests: [
        { call: "factorial(5)", expected: "120" },
        { call: "factorial(0)", expected: "1" },
        { call: "__raises(factorial, -1)", expected: "'ValueError'" },
      ],
    },
  ],

  flashcards: [
    { q: "What are the three arguments of `reduce`?", a: "The step function `(acc, item) -> new_acc`, the iterable, and an optional initializer." },
    { q: "What is the accumulator?", a: "The running result passed into each step and replaced by what the step returns." },
    { q: "Why pass an initializer?", a: "So empty input doesn't raise `TypeError`, and so the result can be a different type than the items." },
    { q: "When is a loop better than `reduce`?", a: "When the logic is more than a one-liner or you need to debug it — loops are easier to read." },
    { q: "Why is `reduce(lambda a, r: a + r, rows, [])` slow?", a: "Each `+` copies the whole accumulated list, making it O(n²). Use `extend` in a loop." },
  ],

  cheatsheet: `from functools import reduce

print(reduce(lambda acc, x: acc + x, [1, 2, 3], 0))
print(reduce(lambda acc, d: acc | d, [{"a": 1}, {"b": 2}], {}))

# but prefer built-ins when they exist:
print(sum([1, 2, 3]), max([4, 9, 2]), any([0, 1]))`,

  resources: [{ group: "Official docs", label: "functools.reduce", href: "https://docs.python.org/3/library/functools.html#functools.reduce" }],
};

export default lesson;
