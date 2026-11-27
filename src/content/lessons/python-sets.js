import { Cube, IntersectThree, Lightning, PlusMinus, Snowflake, Sparkle, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Python Sets — union, intersection, difference, O(1) lookup
 * Source notes: AMJ/classnotes/python-sets.md
 */
const lesson = {
  id: "sets",
  phaseId: "python-for-ml",
  title: "Python Sets",
  subtitle: "uniqueness, O(1) membership, and set algebra",
  minutes: 30,
  source: "AMJ/classnotes/python-sets.md",
  why: ["turning O(n²) into O(n) in interviews", "unique labels and ids", "vocabulary building", "“seen before?” checks", "comparing feature groups"],
  outcomes: [
    "Create sets correctly — and avoid the `{}` trap",
    "Explain why `x in a_set` is O(1) on average",
    "Use `|`, `&`, `-`, `^` and subset checks fluently",
    "Know when to reach for `frozenset`",
  ],

  sections: [
    {
      id: "basics",
      title: "What is a set?",
      kicker: "Unique, unordered, hashable",
      icon: Cube,
      blocks: [
        { type: "p", text: "A set is an **unordered** collection of **unique, hashable** items. Duplicates disappear automatically:" },
        { type: "code", code: `nums = {1, 2, 3, 3, 2}\nprint(nums)\nprint(len(nums))\n\nprint(set([1, 2, 2, 3]))\nprint(set("hello"))\nprint({x for x in range(10) if x % 2 == 0})` },
        { type: "list", items: ["**unique** items only", "**unordered** — no `s[0]`", "**mutable** (`set`)", "membership is **O(1)** on average", "items must be **hashable**"] },
        {
          type: "compare",
          title: "The empty-set trap",
          bad: { label: "That's a dict!", code: `not_a_set = {}\nprint(type(not_a_set))` },
          good: { label: "An empty set", code: `empty = set()\nprint(type(empty))` },
        },
        { type: "p", text: "Removing duplicates from a list — with or without keeping the order:" },
        { type: "code", code: `nums = [3, 1, 3, 2, 1]\n\nprint(list(set(nums)))            # order NOT guaranteed\nprint(list(dict.fromkeys(nums)))   # keeps first-seen order` },
      ],
    },

    {
      id: "add-remove",
      title: "Adding and removing",
      kicker: "add, update, remove vs discard",
      icon: PlusMinus,
      blocks: [
        { type: "code", code: `s = {1, 2}\ns.add(3)\ns.add(3)          # no effect — already there\ns.update([4, 5])  # add many\nprint(s)\n\ns.discard(99)     # missing? no problem\nprint(s)\ns.remove(99)      # missing? KeyError` },
        { type: "table", head: ["Method", "If the item is missing"], rows: [["`s.remove(x)`", "raises `KeyError`"], ["`s.discard(x)`", "does nothing"], ["`s.pop()`", "removes an **arbitrary** item (`KeyError` if empty)"]] },
        { type: "callout", tone: "interview", text: "“`remove` raises if the item is absent; `discard` doesn't.”" },
      ],
    },

    {
      id: "membership",
      title: "Fast membership",
      kicker: "Why sets are powerful",
      icon: Lightning,
      blocks: [
        { type: "p", text: "A list answers `x in nums` by checking items one by one — O(n). A set **hashes** `x` and jumps straight to where it would live — O(1) on average. Measure it:" },
        {
          type: "code",
          title: "membership_race.py",
          code: `import time\n\nn = 200_000\nnums_list = list(range(n))\nnums_set = set(nums_list)\nmissing = -1     # worst case for the list: scan everything\n\nt = time.perf_counter()\nfor _ in range(200):\n    missing in nums_list\nlist_t = time.perf_counter() - t\n\nt = time.perf_counter()\nfor _ in range(200):\n    missing in nums_set\nset_t = time.perf_counter() - t\n\nprint(f"list: {list_t * 1000:.1f} ms")\nprint(f"set:  {set_t * 1000:.3f} ms")`,
        },
        { type: "p", text: "This is the classic interview upgrade — convert once, then look up cheaply:" },
        {
          type: "compare",
          bad: { label: "O(n·m) — list lookups", code: `def has_common(a, b):\n    for x in a:\n        if x in b:        # b is a list: O(m) each\n            return True\n    return False\n\nprint(has_common([1, 2, 3], [9, 8, 3]))` },
          good: { label: "O(n + m) — set lookups", code: `def has_common(a, b):\n    b_set = set(b)        # O(m), once\n    for x in a:\n        if x in b_set:    # O(1) average\n            return True\n    return False\n\nprint(has_common([1, 2, 3], [9, 8, 3]))\n# or simply:\nprint(not set([1, 2, 3]).isdisjoint([9, 8, 3]))` },
        },
      ],
    },

    {
      id: "operations",
      title: "Set operations",
      kicker: "Union, intersection, difference",
      icon: IntersectThree,
      blocks: [
        { type: "p", text: "Sets support math-style operators. Each has a method twin (`a.union(b)`, …). Play with them:" },
        { type: "widget", name: "set-ops-lab" },
        {
          type: "table",
          head: ["Operator", "Method", "Keeps"],
          rows: [
            ["`a | b`", "`a.union(b)`", "items in either"],
            ["`a & b`", "`a.intersection(b)`", "items in both"],
            ["`a - b`", "`a.difference(b)`", "in `a`, not in `b`"],
            ["`a ^ b`", "`a.symmetric_difference(b)`", "in exactly one"],
            ["`a <= b`", "`a.issubset(b)`", "is every item of `a` in `b`?"],
          ],
        },
        { type: "p", text: "In-place versions modify the existing set instead of building a new one:" },
        { type: "code", code: `a = {1, 2, 3}\nb = {3, 4}\n\na |= b\nprint(a)\na -= {1}\nprint(a)\n\nprint({1, 2} <= {1, 2, 3}, {1, 2}.isdisjoint({9}))` },
        {
          type: "predict",
          id: "set-ops",
          code: `a = {1, 2, 3, 4}\nb = {3, 4, 5}\nprint(sorted(a ^ b))`,
          options: ["[3, 4]", "[1, 2, 5]", "[1, 2, 3, 4, 5]", "[1, 2]"],
          answer: 1,
          explain: "`^` keeps items in **exactly one** set: `1, 2` (only in a) and `5` (only in b).",
        },
      ],
    },

    {
      id: "when",
      title: "When to use a set",
      kicker: "Real-world patterns",
      icon: Sparkle,
      blocks: [
        { type: "table", head: ["Use a set when…", "Don't, when…"], rows: [["you need uniqueness", "you need indexing or order"], ["you do many `in` checks", "duplicates matter"], ["you need union / intersection / difference", "items are unhashable (lists)"]] },
        {
          type: "code",
          code: `labels = ["cat", "dog", "cat", "bird", "dog"]\nprint(sorted(set(labels)))           # unique labels\n\nseen = set()\nfor x in [3, 1, 3, 2, 1]:\n    if x in seen:\n        print("duplicate:", x)\n        continue\n    seen.add(x)\n\nfeatures_a = ["age", "income", "city"]\nfeatures_b = ["age", "city", "score"]\nprint(set(features_a) & set(features_b))   # shared features`,
        },
      ],
    },

    {
      id: "frozenset",
      title: "frozenset",
      kicker: "The immutable set",
      icon: Snowflake,
      blocks: [
        { type: "p", text: "`frozenset` is a set that can't change. Because it's immutable it's **hashable** — so it can be a dict key or live inside another set:" },
        { type: "code", code: `fs = frozenset([1, 2, 3])\nprint(fs, 2 in fs)\n\ngroups = {frozenset(["alice", "bob"]): "team A"}\nprint(groups[frozenset(["bob", "alice"])])   # order doesn't matter\n\nfs.add(4)   # AttributeError` },
        { type: "callout", tone: "tip", text: "Lists can't go in a set either — convert them to tuples: `{(1, 2), (3, 4)}`." },
      ],
    },

    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Spot the bug",
      icon: Warning,
      blocks: [
        {
          type: "predict",
          id: "set-index",
          code: `s = {10, 20, 30}\nprint(s[0])`,
          options: ["10", "30", "TypeError", "KeyError"],
          answer: 2,
          explain: "Sets are unordered and don't support indexing: `TypeError: 'set' object is not subscriptable`.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Watch out for",
          items: ["`{}` is an empty **dict** — use `set()`.", "Expecting order or `s[0]` from a set.", "Putting lists in a set → `TypeError: unhashable type: 'list'`.", "Converting to a set and silently losing duplicates or order you needed."],
        },
      ],
    },
  ],

  exercises: [
    {
      id: "count_unique",
      title: "count_unique",
      level: "Easy",
      prompt: "Write `count_unique(values)` that returns how many **distinct** values are in the list.",
      hint: "`len(set(values))`",
      starter: `def count_unique(values):\n    pass`,
      solution: `def count_unique(values):\n    return len(set(values))`,
      tests: [
        { call: "count_unique([1, 2, 2, 3, 1])", expected: "3" },
        { call: "count_unique([])", expected: "0" },
        { call: "count_unique(['a', 'A', 'a'])", expected: "2" },
      ],
    },
    {
      id: "union_inter",
      title: "union_and_intersection",
      level: "Easy",
      prompt: "Write `union_and_intersection(a, b)` that takes two sets and returns a tuple `(union, intersection)`.",
      hint: "`return a | b, a & b`",
      starter: `def union_and_intersection(a, b):\n    pass`,
      solution: `def union_and_intersection(a, b):\n    return a | b, a & b`,
      tests: [
        { call: "union_and_intersection({1, 2, 3}, {3, 4, 5})", expected: "({1, 2, 3, 4, 5}, {3})" },
        { call: "union_and_intersection({1}, {2})", expected: "({1, 2}, set())" },
      ],
    },
    {
      id: "unique_preserve_order",
      title: "unique_preserve_order",
      level: "Medium",
      prompt: "Write `unique_preserve_order(values)` returning the unique values **in first-seen order**.",
      hint: "Either `list(dict.fromkeys(values))`, or a `seen` set plus a result list.",
      starter: `def unique_preserve_order(values):\n    pass`,
      solution: `def unique_preserve_order(values):\n    return list(dict.fromkeys(values))`,
      tests: [
        { call: "unique_preserve_order([3, 1, 3, 2, 1])", expected: "[3, 1, 2]" },
        { call: "unique_preserve_order(['b', 'a', 'b'])", expected: "['b', 'a']" },
        { call: "unique_preserve_order([])", expected: "[]" },
      ],
    },
    {
      id: "common",
      title: "common",
      level: "Medium",
      prompt: "Write `common(a, b)` that returns the elements present in **both** lists, **sorted**, without duplicates — efficiently.",
      hint: "`sorted(set(a) & set(b))`",
      starter: `def common(a, b):\n    pass`,
      solution: `def common(a, b):\n    return sorted(set(a) & set(b))`,
      tests: [
        { call: "common([1, 2, 2, 3], [3, 2, 9])", expected: "[2, 3]" },
        { call: "common([1], [2])", expected: "[]" },
      ],
    },
    {
      id: "only_in_a",
      title: "only_in_a",
      level: "Medium",
      prompt: "Given two feature lists, write `only_in_a(a, b)` returning the features in `a` but not in `b`, **sorted**.",
      hint: "Set difference, then `sorted()`.",
      starter: `def only_in_a(a, b):\n    pass`,
      solution: `def only_in_a(a, b):\n    return sorted(set(a) - set(b))`,
      tests: [
        { call: "only_in_a(['age', 'income', 'city'], ['age', 'score'])", expected: "['city', 'income']" },
        { call: "only_in_a(['x'], ['x'])", expected: "[]" },
      ],
    },
    {
      id: "first_repeated",
      title: "first_repeated",
      level: "Interview",
      prompt: "Write `first_repeated(values)` returning the first value that appears a **second time** while scanning left to right, or `None` if all are unique. Aim for O(n).",
      rules: ["`first_repeated([2, 5, 1, 5, 2])` → `5` (the second `5` comes before the second `2`)"],
      hint: "Keep a `seen` set; return as soon as an item is already in it.",
      starter: `def first_repeated(values):\n    pass`,
      solution: `def first_repeated(values):\n    seen = set()\n    for x in values:\n        if x in seen:\n            return x\n        seen.add(x)\n    return None`,
      tests: [
        { call: "first_repeated([2, 5, 1, 5, 2])", expected: "5" },
        { call: "first_repeated([1, 2, 3])", expected: "None" },
        { call: "first_repeated(['a', 'a'])", expected: "'a'" },
      ],
    },
    {
      id: "same_members",
      title: "same_members",
      level: "Interview",
      prompt: "Write `same_members(groups)` that takes a list of lists of names and returns how many **distinct groups** there are, where order and duplicates inside a group don't matter.",
      rules: ["`same_members([['a', 'b'], ['b', 'a'], ['c']])` → `2`"],
      hint: "Turn each group into a `frozenset` (hashable!), then put those into a set.",
      starter: `def same_members(groups):\n    pass`,
      solution: `def same_members(groups):\n    return len({frozenset(g) for g in groups})`,
      tests: [
        { call: "same_members([['a', 'b'], ['b', 'a'], ['c']])", expected: "2" },
        { call: "same_members([['a', 'a', 'b'], ['b', 'a']])", expected: "1" },
        { call: "same_members([])", expected: "0" },
      ],
    },
  ],

  flashcards: [
    { q: "Why is membership faster in a set than in a list?", a: "A set is a hash table: it hashes the item and jumps to its slot — O(1) on average. A list must scan item by item — O(n)." },
    { q: "`remove` vs `discard`?", a: "`remove` raises `KeyError` if the item is missing; `discard` silently does nothing." },
    { q: "How do you create an empty set?", a: "`set()`. `{}` creates an empty **dict**." },
    { q: "Name the four set operators.", a: "`|` union, `&` intersection, `-` difference, `^` symmetric difference." },
    { q: "When would you use `frozenset`?", a: "When you need an immutable, hashable set — as a dict key or as an element of another set." },
    { q: "How do you speed up a nested-loop “is it in the other list?” check?", a: "Convert the inner list to a set once (O(m)), then each lookup is O(1) → O(n + m) total instead of O(n·m)." },
  ],

  cheatsheet: `s = {1, 2, 3}
s.add(4)
print(3 in s)              # O(1) average

a, b = {1, 2, 3}, {3, 4}
print(a | b)               # union
print(a & b)               # intersection
print(a - b)               # difference
print(a ^ b)               # symmetric difference
print({1, 2} <= a)         # subset

empty = set()              # not {}
fs = frozenset(a)          # hashable
print(type(empty).__name__, fs)`,

  resources: [
    { group: "Official docs", label: "Sets tutorial", href: "https://docs.python.org/3/tutorial/datastructures.html#sets" },
    { group: "Official docs", label: "frozenset", href: "https://docs.python.org/3/library/stdtypes.html#frozenset" },
    { group: "Tutorials", label: "Real Python — Sets", href: "https://realpython.com/python-sets/" },
  ],
};

export default lesson;
