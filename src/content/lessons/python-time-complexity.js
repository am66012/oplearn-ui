import { ChartLineUp, Hash, ListBullets, Path, Scales, Timer } from "@phosphor-icons/react";

/**
 * Lesson: Python Time Complexity — lists, dicts, sets (interview focus)
 * Source notes: AMJ/classnotes/python-time-complexity.md
 */

// Builds a test expression that checks the result AND that it ran under `limit` seconds.
const timed = (call, limit) =>
  `(lambda __t0: (${call}, __import__('time').perf_counter() - __t0 < ${limit}))(__import__('time').perf_counter())`;

const lesson = {
  id: "time-complexity",
  phaseId: "python-for-ml",
  title: "Time Complexity",
  subtitle: "Big-O for lists, dicts, and sets — the interview map",
  minutes: 35,
  source: "AMJ/classnotes/python-time-complexity.md",
  why: ["“what's the complexity of this?”", "“why a set instead of a list?”", "“can you make it faster?”", "scaling data pipelines", "choosing data structures"],
  outcomes: [
    "Read Big-O as “how cost grows with n”",
    "Know list, dict, and set operation costs by heart",
    "Say **amortized**, **average**, and **worst case** correctly",
    "Spot O(n·m) patterns and rewrite them as O(n + m)",
  ],

  sections: [
    {
      id: "big-o",
      title: "Big-O in one minute",
      kicker: "How cost grows with n",
      icon: ChartLineUp,
      blocks: [
        { type: "p", text: "Big-O describes how runtime **grows** as the input size `n` grows. It ignores constants — it's about the shape of the curve. Switch the range and watch O(n²) leave the chart:" },
        { type: "widget", name: "growth-chart" },
        {
          type: "table",
          head: ["Complexity", "Name", "Intuition"],
          rows: [
            ["O(1)", "constant", "same cost even if data grows"],
            ["O(log n)", "logarithmic", "halves the search space (binary search)"],
            ["O(n)", "linear", "touch each element once"],
            ["O(n log n)", "linearithmic", "efficient sorting territory"],
            ["O(n²)", "quadratic", "nested loops over the same data"],
          ],
        },
      ],
    },

    {
      id: "lists",
      title: "List operations",
      kicker: "Fast at the end, slow at the front",
      icon: ListBullets,
      blocks: [
        {
          type: "table",
          head: ["Operation", "Complexity", "Why"],
          rows: [
            ["`append(x)`", "**O(1)** amortized", "usually writes at the end"],
            ["`pop()`", "**O(1)**", "removes the last element"],
            ["`pop(0)`", "**O(n)**", "everything shifts left"],
            ["`insert(i, x)`", "**O(n)**", "elements after `i` shift right"],
            ["`remove(x)`", "**O(n)**", "search + shift"],
            ["`lst[i]`", "**O(1)**", "direct access"],
            ["`x in lst`", "**O(n)**", "may scan the whole list"],
            ["`lst[a:b]`", "**O(k)**", "copies k items"],
          ],
        },
        { type: "p", text: "One `insert(0, x)` is cheap enough. Doing it **in a loop** turns an O(n) job into O(n²). See for yourself:" },
        {
          type: "code",
          title: "append_vs_insert.py",
          code: `import time\n\nn = 30_000\n\nt = time.perf_counter()\nresult = []\nfor x in range(n):\n    result.append(x)        # O(1) each -> O(n) total\nappend_t = time.perf_counter() - t\n\nt = time.perf_counter()\nresult = []\nfor x in range(n):\n    result.insert(0, x)     # O(n) each -> O(n^2) total\ninsert_t = time.perf_counter() - t\n\nprint(f"append loop:    {append_t * 1000:7.1f} ms")\nprint(f"insert(0) loop: {insert_t * 1000:7.1f} ms")`,
        },
        { type: "callout", tone: "interview", text: "Need fast inserts or pops at the front? Use `collections.deque` — O(1) at both ends." },
      ],
    },

    {
      id: "dicts-sets",
      title: "Dict & set operations",
      kicker: "Hashing makes lookups O(1)",
      icon: Hash,
      blocks: [
        {
          type: "table",
          head: ["Operation", "Average", "Worst"],
          rows: [
            ["`d[key]`, `d.get(key)`", "**O(1)**", "O(n)"],
            ["`d[key] = value`", "**O(1)**", "O(n)"],
            ["`key in d`, `x in s`", "**O(1)**", "O(n)"],
            ["`d.pop(key)`, `s.add(x)`, `s.discard(x)`", "**O(1)**", "O(n)"],
            ["iterate keys / items", "O(n)", "O(n)"],
            ["`s | t`", "O(len(s) + len(t))", ""],
            ["`s & t`", "O(min(len(s), len(t)))", ""],
          ],
        },
        { type: "p", text: "Why O(1)? The key is hashed to a slot, and Python jumps straight there. The worst case needs pathological collisions — rare in practice:" },
        { type: "widget", name: "hash-table-viz" },
        { type: "widget", name: "complexity-sorter", props: { deck: "mixed" } },
      ],
    },

    {
      id: "choosing",
      title: "Choosing a structure",
      kicker: "Side by side",
      icon: Scales,
      blocks: [
        {
          type: "table",
          head: ["You need…", "Use", "Lookup cost"],
          rows: [
            ["an ordered sequence with index access", "`list`", "index O(1), `in` O(n)"],
            ["a key → value mapping", "`dict`", "O(1) average"],
            ["uniqueness + fast membership", "`set`", "O(1) average"],
            ["an immutable group / a key made of a group", "`frozenset`", "O(1) average"],
            ["a queue (append/pop at both ends)", "`deque`", "O(1) at both ends"],
          ],
        },
        { type: "p", text: "Watch the difference scale. Each time `n` doubles, the list lookup roughly doubles — the set stays flat:" },
        {
          type: "code",
          title: "scaling.py",
          code: `import time\n\ndef micros(fn, repeat=200):\n    t = time.perf_counter()\n    for _ in range(repeat):\n        fn()\n    return (time.perf_counter() - t) / repeat * 1e6\n\nprint(f"{'n':>7} {'x in list':>12} {'x in set':>10}")\nfor n in [10_000, 20_000, 40_000, 80_000]:\n    data = list(range(n))\n    s = set(data)\n    lt = micros(lambda: -1 in data)\n    st = micros(lambda: -1 in s)\n    print(f"{n:>7} {lt:>10.1f}us {st:>8.2f}us")`,
        },
      ],
    },

    {
      id: "cases",
      title: "Amortized vs average vs worst",
      kicker: "Words interviewers listen for",
      icon: Timer,
      blocks: [
        {
          type: "table",
          head: ["Term", "Applies to", "Meaning"],
          rows: [
            ["**Amortized**", "`list.append`", "an occasional expensive step (resize) spread over many cheap ones"],
            ["**Average**", "dict / set lookup", "typical hashing performance"],
            ["**Worst case**", "everything", "pathological collisions or forced shifting"],
          ],
        },
        { type: "p", text: "You can actually watch the amortization: a list over-allocates, so its memory only grows every few appends:" },
        { type: "code", title: "resize.py", code: `import sys\n\nlst = []\nprev = sys.getsizeof(lst)\nprint(f"len=0   bytes={prev}")\nfor i in range(40):\n    lst.append(i)\n    size = sys.getsizeof(lst)\n    if size != prev:\n        print(f"len={len(lst):<3} bytes={size}   <- resized (O(n) copy, but rare)")\n        prev = size` },
        { type: "callout", tone: "interview", title: "What to say", items: ["List append: “O(1) **amortized**.”", "Dict / set lookup: “O(1) **average**, O(n) worst case due to collisions — we design for the average.”"] },
      ],
    },

    {
      id: "patterns",
      title: "Complexity of common patterns",
      kicker: "Analyze, then optimize",
      icon: Path,
      blocks: [
        {
          type: "predict",
          id: "tc-append-loop",
          prompt: "Total complexity?",
          code: `for i in range(n):\n    lst.append(i)`,
          options: ["O(1)", "O(n)", "O(n log n)", "O(n²)"],
          answer: 1,
          explain: "n appends × O(1) amortized each = **O(n)**.",
        },
        {
          type: "predict",
          id: "tc-insert-loop",
          prompt: "Total complexity?",
          code: `for i in range(n):\n    lst.insert(0, i)`,
          options: ["O(n)", "O(n log n)", "O(n²)", "O(1)"],
          answer: 2,
          explain: "Each `insert(0, …)` shifts everything already there: 0 + 1 + 2 + … + (n−1) ≈ n²/2 → **O(n²)**.",
        },
        {
          type: "predict",
          id: "tc-dict-build",
          prompt: "Complexity of building the dict, then the lookup?",
          code: `d = {x: x * x for x in range(n)}\nprint(d[10])`,
          options: ["O(n), then O(n)", "O(n), then O(1)", "O(1), then O(1)", "O(n²), then O(1)"],
          answer: 1,
          explain: "n inserts at O(1) each = **O(n)** to build; one lookup is **O(1)** average.",
        },
        {
          type: "compare",
          title: "The pattern interviewers love: nested search",
          bad: { label: "O(n·m)", code: `a = list(range(2_000))\nb_list = list(range(1_000, 3_000))\n\nfound = 0\nfor x in a:            # O(n)\n    if x in b_list:    # O(m) each\n        found += 1\nprint(found)` },
          good: { label: "O(n + m)", code: `a = list(range(2_000))\nb_list = list(range(1_000, 3_000))\n\nb_set = set(b_list)    # O(m), once\nfound = 0\nfor x in a:            # O(n)\n    if x in b_set:     # O(1) average\n        found += 1\nprint(found)` },
          note: "Same answer, very different growth. Building the set costs O(m) once; every lookup after that is O(1).",
        },
        {
          type: "table",
          head: ["Pattern", "Total"],
          rows: [
            ["frequency count with a dict", "O(n)"],
            ["duplicate check with a `seen` set", "O(n)"],
            ["`x in other_list` inside a loop", "O(n·m)"],
            ["same, after converting to a set", "O(n + m)"],
          ],
        },
      ],
    },
  ],

  exercises: [
    {
      id: "count_found",
      title: "count_found (make it fast)",
      level: "Medium",
      prompt: "This works but is O(n·m). Rewrite `count_found(query, data)` to run in O(n + m). The last test times it on 20,000 items.",
      hint: "Convert `data` to a set once, before the loop.",
      starter: `def count_found(query, data):\n    total = 0\n    for q in query:\n        if q in data:   # data is a list -> O(m) each time\n            total += 1\n    return total`,
      solution: `def count_found(query, data):\n    data_set = set(data)   # O(m)\n    total = 0\n    for q in query:        # O(n)\n        if q in data_set:  # O(1) average\n            total += 1\n    return total`,
      tests: [
        { call: "count_found([1, 2, 3], [2, 3, 4])", expected: "2" },
        { call: "count_found([], [1])", expected: "0" },
        { call: timed("count_found(list(range(20000)), list(range(20000)))", 0.25), expected: "(20000, True)", label: "20,000 × 20,000 items → 20000, in under 0.25 s" },
      ],
    },
    {
      id: "has_common",
      title: "has_common",
      level: "Medium",
      prompt: "Write `has_common(a, b)` returning `True` if the two lists share any element — in expected O(n + m).",
      hint: "`not set(a).isdisjoint(b)` — or build a set from one list and scan the other.",
      starter: `def has_common(a, b):\n    pass`,
      solution: `def has_common(a, b):\n    return not set(a).isdisjoint(b)`,
      tests: [
        { call: "has_common([1, 2, 3], [9, 3])", expected: "True" },
        { call: "has_common([1, 2], [3, 4])", expected: "False" },
        { call: "has_common([], [])", expected: "False" },
        { call: timed("has_common(list(range(20000)), list(range(20000, 40000)))", 0.25), expected: "(False, True)", label: "two disjoint 20,000-item lists, in under 0.25 s" },
      ],
    },
    {
      id: "build_reversed",
      title: "build_reversed",
      level: "Interview",
      prompt: "This builds a reversed copy with `insert(0, …)` — O(n²). Make it O(n) while returning the same result.",
      hint: "Append in a loop and reverse once at the end, or just use slicing / `reversed()`.",
      starter: `def build_reversed(data):\n    result = []\n    for x in data:\n        result.insert(0, x)\n    return result`,
      solution: `def build_reversed(data):\n    return list(reversed(data))`,
      tests: [
        { call: "build_reversed([1, 2, 3])", expected: "[3, 2, 1]" },
        { call: "build_reversed([])", expected: "[]" },
        { call: timed("len(build_reversed(list(range(100000))))", 0.2), expected: "(100000, True)", label: "100,000 items, in under 0.2 s" },
      ],
    },
    {
      id: "has_duplicates",
      title: "has_duplicates",
      level: "Interview",
      prompt: "Write `has_duplicates(values)` that returns `True` if any value appears more than once. It must handle 20,000 unique items quickly — so no nested loops.",
      hint: "A `seen` set gives O(n). Even shorter: compare `len(set(values))` with `len(values)`.",
      starter: `def has_duplicates(values):\n    pass`,
      solution: `def has_duplicates(values):\n    seen = set()\n    for x in values:\n        if x in seen:\n            return True\n        seen.add(x)\n    return False`,
      tests: [
        { call: "has_duplicates([1, 2, 3, 2])", expected: "True" },
        { call: "has_duplicates([1, 2, 3])", expected: "False" },
        { call: "has_duplicates([])", expected: "False" },
        { call: timed("has_duplicates(list(range(20000)))", 0.25), expected: "(False, True)", label: "20,000 unique items, in under 0.25 s" },
      ],
    },
  ],

  flashcards: [
    { q: "Why is list append O(1) but insert O(n)?", a: "Append usually writes at the end. Insert at the front or middle must shift existing elements to keep order." },
    { q: "Why is dict lookup O(1) on average?", a: "Dicts are hash tables — the key is hashed to locate its slot directly instead of scanning every key." },
    { q: "When would you convert a list to a set?", a: "When you need many membership checks or uniqueness and order doesn't matter. Building costs O(n) once; each lookup is then O(1) average." },
    { q: "Is `x in list` ever acceptable?", a: "Yes — for small lists or one-off checks. For large data or repeated checks, use a set or dict." },
    { q: "What's fastest for repeatedly removing from the front?", a: "`collections.deque.popleft()` — O(1). `list.pop(0)` is O(n)." },
    { q: "Amortized vs average?", a: "Amortized: rare expensive steps spread over many cheap ones (list append + resize). Average: typical case over inputs (hash lookups)." },
  ],

  cheatsheet: `# list
#   append(x)      O(1) amortized
#   insert(i, x)   O(n)
#   pop() / pop(0) O(1) / O(n)
#   x in list      O(n)
# dict / set
#   d[key], key in d, x in s   O(1) average
# patterns
#   repeated left inserts -> deque
#   repeated membership   -> set / dict

from collections import deque

q = deque([1, 2, 3])
q.appendleft(0)
print(q.popleft(), list(q))

allowed = set(["a", "b"])
print([x for x in ["a", "z", "b"] if x in allowed])`,

  resources: [
    { group: "Reference", label: "Python TimeComplexity wiki", href: "https://wiki.python.org/moin/TimeComplexity" },
    { group: "Reference", label: "Big-O cheat sheet", href: "https://www.bigocheatsheet.com/" },
    { group: "Practice", label: "NeetCode practice", href: "https://neetcode.io/practice" },
  ],
};

export default lesson;
