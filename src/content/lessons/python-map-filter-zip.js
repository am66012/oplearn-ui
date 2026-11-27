import { ArrowsMerge, Funnel, Hourglass, ListNumbers, MagicWand, Scales, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Python map, filter, zip, enumerate
 * Source notes: AMJ/classnotes/python-map-filter-zip.md
 */
const lesson = {
  id: "map-filter-zip",
  phaseId: "python-for-ml",
  title: "map, filter, zip, enumerate",
  subtitle: "transform, keep, pair, and count — lazily",
  minutes: 25,
  source: "AMJ/classnotes/python-map-filter-zip.md",
  why: ["transforming columns", "pairing features with labels", "looping with an index", "one-pass processing of big streams"],
  outcomes: [
    "Use `map`, `filter`, `zip`, and `enumerate` fluently",
    "Explain that they return **lazy, single-pass** iterators",
    "Know when a comprehension is the clearer choice",
    "Handle unequal lengths with `zip` / `zip_longest`",
  ],

  sections: [
    {
      id: "map",
      title: "map",
      kicker: "Transform every item",
      icon: MagicWand,
      blocks: [
        { type: "code", code: `nums = [1, 2, 3]\nsquares = map(lambda n: n * n, nums)\nprint(squares)            # a lazy map object, not a list\nprint(list(squares))\n\ndef normalize(text):\n    return text.strip().lower()\n\nprint(list(map(normalize, [" Apple ", "BANANA"])))\nprint(list(map(int, ["1", "2", "3"])))\nprint(list(map(lambda a, b: a + b, [1, 2, 3], [10, 20])))   # stops at the shortest` },
        {
          type: "compare",
          title: "map vs comprehension",
          bad: { label: "lambda inside map", code: `texts = [" Hi ", "THERE "]\nprint(list(map(lambda s: s.strip().lower(), texts)))` },
          good: { label: "comprehension reads better", code: `texts = [" Hi ", "THERE "]\nprint([s.strip().lower() for s in texts])` },
          note: "`map` is great with an existing named function (`map(int, xs)`). With a lambda, a comprehension is usually clearer.",
        },
      ],
    },
    {
      id: "filter",
      title: "filter",
      kicker: "Keep some items",
      icon: Funnel,
      blocks: [
        { type: "code", code: `nums = [0, 1, 2, 3, 4]\nprint(list(filter(lambda n: n % 2 == 0, nums)))\nprint([n for n in nums if n % 2 == 0])          # same thing\n\nprint(list(filter(None, [0, 1, "", "hi", None, 2])))   # None drops falsy values` },
      ],
    },
    {
      id: "zip",
      title: "zip",
      kicker: "Pair sequences",
      icon: ArrowsMerge,
      blocks: [
        { type: "code", code: `names = ["alice", "bob", "carol"]\nscores = [90, 80, 70]\n\nprint(list(zip(names, scores)))\nprint(dict(zip(names, scores)))\n\nletters, nums = zip(*[("a", 1), ("b", 2)])      # unzip\nprint(letters, nums)` },
        {
          type: "compare",
          title: "Unequal lengths",
          bad: { label: "zip silently drops extras", code: `print(list(zip([1, 2, 3], ["a"])))` },
          good: { label: "Pad, or insist on equal length", code: `from itertools import zip_longest\nprint(list(zip_longest([1, 2, 3], ["a"], fillvalue=None)))\n\ntry:\n    list(zip([1, 2, 3], ["a"], strict=True))   # Python 3.10+\nexcept ValueError as e:\n    print("ValueError:", e)` },
        },
      ],
    },
    {
      id: "enumerate",
      title: "enumerate",
      kicker: "Index + value",
      icon: ListNumbers,
      blocks: [
        {
          type: "compare",
          bad: { label: "range(len(...))", code: `names = ["alice", "bob"]\nfor i in range(len(names)):\n    print(i, names[i])` },
          good: { label: "enumerate", code: `names = ["alice", "bob"]\nfor i, name in enumerate(names, start=1):\n    print(i, name)` },
        },
      ],
    },
    {
      id: "lazy",
      title: "They're lazy",
      kicker: "Work happens when you pull",
      icon: Hourglass,
      blocks: [
        { type: "p", text: "`map`, `filter`, `zip` and `enumerate` return **iterators**: nothing is computed until you ask for the next item. Watch when `square` actually runs:" },
        {
          type: "widget",
          name: "trace-lab",
          props: {
            title: "Lazy map",
            code: `def square(n):\n    print("squaring", n)\n    return n * n\n\nlazy = map(square, [1, 2, 3])\nprint("map created")\nprint(next(lazy))\nfor v in lazy:\n    print("got", v)`,
            scenarios: [
              {
                label: "run",
                steps: [
                  { lines: [5], note: "Creating the map **squares nothing** yet — it just remembers the function and the list." },
                  { lines: [6], note: "Proof: this prints before any squaring.", out: "map created" },
                  { lines: [7, 1, 2], note: "`next(lazy)` pulls one item, so `square(1)` runs now.", out: "squaring 1" },
                  { lines: [3, 7], note: "…and its result is printed.", out: "1" },
                  { lines: [8, 2], note: "The loop pulls the next item: `square(2)`.", out: "squaring 2" },
                  { lines: [9], note: "", out: "got 4" },
                  { lines: [8, 2], note: "Then `square(3)`.", out: "squaring 3" },
                  { lines: [9], note: "", out: "got 9" },
                  { lines: [8], note: "The iterator is now **exhausted** — `1` was already consumed by `next`, so the loop only saw 2 and 3." },
                ],
              },
            ],
          },
        },
        {
          type: "predict",
          id: "single-pass",
          code: `a = map(lambda x: x + 1, [1, 2, 3])\nprint(list(a))\nprint(list(a))`,
          options: ["[2, 3, 4]\n[2, 3, 4]", "[2, 3, 4]\n[]", "[2, 3, 4]\nNone", "TypeError"],
          answer: 1,
          explain: "Iterators are **single-pass**. The first `list()` consumed everything; the second gets nothing.",
        },
        { type: "callout", tone: "interview", text: "Need just the first 5 of a million transformed rows? A lazy `map` (or generator) does 5 units of work; a list comprehension does a million." },
      ],
    },
    {
      id: "choose",
      title: "When to use which",
      kicker: "Readability first",
      icon: Scales,
      blocks: [
        { type: "table", head: ["Situation", "Prefer"], rows: [["simple transform or filter", "list / dict comprehension"], ["need a list right away", "comprehension"], ["already have a named function", "`map(fn, items)`"], ["huge stream, one pass", "lazy `map` / `filter` / generator"], ["pairing two columns", "`zip`"], ["index + value", "`enumerate`"]] },
      ],
    },
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Recap",
      icon: Warning,
      blocks: [{ type: "callout", tone: "warn", title: "Watch out for", items: ["Expecting a list from `map` / `filter` — wrap in `list()` if you need one.", "`zip` silently dropping extra items.", "Multi-line logic squeezed into a lambda.", "Consuming the same iterator twice."] }],
    },
  ],

  exercises: [
    {
      id: "to_ints",
      title: "to_ints",
      level: "Easy",
      prompt: "Write `to_ints(strings)` that converts a list of numeric strings to a **list** of ints using `map`.",
      hint: "`list(map(int, strings))`",
      starter: `def to_ints(strings):\n    pass`,
      solution: `def to_ints(strings):\n    return list(map(int, strings))`,
      tests: [
        { call: "to_ints(['1', '2', '3'])", expected: "[1, 2, 3]" },
        { call: "to_ints([])", expected: "[]" },
      ],
    },
    {
      id: "long_words",
      title: "long_words",
      level: "Easy",
      prompt: "Write `long_words(words)` returning a list of words longer than 3 characters, using `filter`.",
      hint: "`filter(lambda w: len(w) > 3, words)`",
      starter: `def long_words(words):\n    pass`,
      solution: `def long_words(words):\n    return list(filter(lambda w: len(w) > 3, words))`,
      tests: [{ call: "long_words(['cat', 'banana', 'dog', 'apple'])", expected: "['banana', 'apple']" }],
    },
    {
      id: "to_records",
      title: "to_records",
      level: "Medium",
      prompt: "Write `to_records(names, scores)` returning a list of `{\"name\": ..., \"score\": ...}` dicts using `zip`.",
      hint: "`[{\"name\": n, \"score\": s} for n, s in zip(names, scores)]`",
      starter: `def to_records(names, scores):\n    pass`,
      solution: `def to_records(names, scores):\n    return [{"name": n, "score": s} for n, s in zip(names, scores)]`,
      tests: [{ call: "to_records(['a', 'b'], [90, 70])", expected: "[{'name': 'a', 'score': 90}, {'name': 'b', 'score': 70}]" }],
    },
    {
      id: "numbered",
      title: "numbered",
      level: "Medium",
      prompt: "Write `numbered(lines)` returning strings like `\"1: first\"`, using `enumerate` starting at 1.",
      hint: "`enumerate(lines, start=1)`",
      starter: `def numbered(lines):\n    pass`,
      solution: `def numbered(lines):\n    return [f"{i}: {line}" for i, line in enumerate(lines, start=1)]`,
      tests: [{ call: "numbered(['first', 'second'])", expected: "['1: first', '2: second']" }],
    },
    {
      id: "common_prefix_len",
      title: "common_prefix_len",
      level: "Interview",
      prompt: "Write `common_prefix_len(a, b)` returning how many leading characters match, using `zip`.",
      hint: "Count matching pairs from `zip(a, b)` and `break` on the first mismatch.",
      starter: `def common_prefix_len(a, b):\n    pass`,
      solution: `def common_prefix_len(a, b):\n    n = 0\n    for x, y in zip(a, b):\n        if x != y:\n            break\n        n += 1\n    return n`,
      tests: [
        { call: "common_prefix_len('flower', 'flow')", expected: "4" },
        { call: "common_prefix_len('dog', 'racecar')", expected: "0" },
        { call: "common_prefix_len('', 'abc')", expected: "0" },
      ],
    },
    {
      id: "passing_pairs",
      title: "passing_pairs",
      level: "Interview",
      prompt: "Given `names` and `scores` of equal length, return `(name, score)` pairs where the score is at least 80 — and raise `ValueError` if the lengths differ.",
      hint: "`zip(..., strict=True)` raises `ValueError` on unequal lengths (Python 3.10+).",
      starter: `def passing_pairs(names, scores):\n    pass`,
      solution: `def passing_pairs(names, scores):\n    return [(n, s) for n, s in zip(names, scores, strict=True) if s >= 80]`,
      tests: [
        { call: "passing_pairs(['a', 'b', 'c'], [90, 70, 85])", expected: "[('a', 90), ('c', 85)]" },
        { call: "__raises(passing_pairs, ['a', 'b'], [90])", expected: "'ValueError'" },
      ],
    },
  ],

  flashcards: [
    { q: "What does `map` return before you call `list()`?", a: "A lazy iterator — nothing has been computed yet." },
    { q: "What does `filter(None, items)` do?", a: "Keeps only truthy items." },
    { q: "What does `zip` do with unequal lengths?", a: "Stops at the shortest. Use `itertools.zip_longest` to pad, or `strict=True` to raise." },
    { q: "Why prefer `enumerate` over `range(len(xs))`?", a: "It gives index and value together, reads better, and works with any iterable." },
    { q: "When choose a comprehension over `map`?", a: "When the logic is a lambda — the comprehension is clearer. `map` shines with an existing named function or when you want laziness." },
    { q: "Can you iterate a map object twice?", a: "No — iterators are single-pass; the second pass is empty." },
  ],

  cheatsheet: `nums = [1, 2, 3, 4]
print(list(map(str, nums)))
print(list(filter(lambda n: n % 2 == 0, nums)))
print(list(zip("abc", nums)))          # stops at shortest
for i, x in enumerate(nums, start=1):
    print(i, x)

# usually clearer:
print([n * n for n in nums if n > 1])`,

  resources: [
    { group: "Official docs", label: "Built-in functions", href: "https://docs.python.org/3/library/functions.html" },
    { group: "Official docs", label: "itertools.zip_longest", href: "https://docs.python.org/3/library/itertools.html#itertools.zip_longest" },
    { group: "Tutorials", label: "Real Python — comprehensions", href: "https://realpython.com/list-comprehension-python/" },
  ],
};

export default lesson;
