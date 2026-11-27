import { ArrowsLeftRight, Copy, LinkSimple, ListBullets, ListPlus, Scissors, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Python Lists — append, extend, slice, copy (shallow vs deep)
 * Source notes: AMJ/classnotes/python-lists.md
 */
const lesson = {
  id: "lists",
  phaseId: "python-for-ml",
  title: "Python Lists",
  subtitle: "append, extend, slicing, and shallow vs deep copy",
  minutes: 40,
  source: "AMJ/classnotes/python-lists.md",
  why: [
    "coding interviews and DSA problems",
    "batches of samples in ML pipelines",
    "collecting predictions, losses, metrics",
    "data before NumPy / Pandas conversion",
    "preprocessing text, features, labels",
  ],
  outcomes: [
    "Explain `append` vs `extend` (and `+=` vs `+`)",
    "Slice lists confidently, including negative and reversed slices",
    "Explain **shallow vs deep copy** with a nested-list example",
    "Know which list operations are O(1) and which are O(n)",
  ],

  sections: [
    // ───────────────────────────── what is a list
    {
      id: "basics",
      title: "What is a list?",
      kicker: "Ordered, mutable collections",
      icon: ListBullets,
      blocks: [
        { type: "p", text: "A list is an **ordered, mutable** collection of items. Coming from JavaScript? It's the Python version of an array — but with more powerful slicing." },
        { type: "code", code: `nums = [1, 2, 3]\nnames = ["Alice", "Bob"]\nmixed = [1, "hello", True, None]\nempty = []\n\nprint(nums[0], nums[-1])\nprint(len(mixed), mixed)` },
        {
          type: "list",
          items: ["**Ordered** — items keep their position", "**Mutable** — change, add, and remove items", "**Heterogeneous** — can mix types", "**Indexed** — `0`, `1`, … and `-1` for the last item"],
        },
        { type: "p", text: "Three ways to create a list:" },
        { type: "code", code: `a = [1, 2, 3]                        # literal\nb = list("abc")                      # from any iterable\nc = list(range(5))\nsquares = [x * x for x in range(5)]  # list comprehension\n\nprint(b)\nprint(c)\nprint(squares)` },
        { type: "callout", tone: "tip", text: "Prefer a list comprehension when the logic is short and readable; switch to a normal loop once it gets complex." },
      ],
    },

    // ───────────────────────────── append vs extend
    {
      id: "append-extend",
      title: "append vs extend",
      kicker: "The classic interview question",
      icon: ListPlus,
      blocks: [
        { type: "p", text: "`append(x)` adds **one element** to the end. `extend(iterable)` adds **each item** from an iterable. The difference shows up the moment you pass a list:" },
        { type: "code", code: `a = [1, 2, 3]\nb = [1, 2, 3]\n\na.append([4, 5])\nb.extend([4, 5])\n\nprint(a)  # nested\nprint(b)  # merged` },
        {
          type: "table",
          head: ["Method", "Adds", "Result", "Cost"],
          rows: [
            ["`append(x)`", "one element", "nested if `x` is a list", "O(1) amortized"],
            ["`extend(iterable)`", "each element of the iterable", "flattened merge", "O(k) for k items"],
          ],
        },
        { type: "callout", tone: "info", title: "Mental model", items: ["`append` = put one box into the list.", "`extend` = unpack the box and put each item in."] },
        { type: "p", text: "`extend` works with **any** iterable — including strings, which unpack into characters:" },
        { type: "code", code: `nums = [1, 2]\nnums.extend("ab")\nprint(nums)\n\nnums = [1, 2]\nnums.extend(range(3))\nprint(nums)` },
        {
          type: "predict",
          id: "append-len",
          code: `nums = [1, 2]\nnums.append([3, 4])\nnums.extend([5, 6])\nprint(len(nums))`,
          options: ["4", "5", "6", "TypeError"],
          answer: 1,
          explain: "`append([3, 4])` adds **one** item — the whole list — while `extend([5, 6])` adds two. Result: `[1, 2, [3, 4], 5, 6]`, which has **5** items.",
        },
        { type: "p", text: "`+=` and `+` look alike, but only one changes the list in place:" },
        {
          type: "code",
          code: `a = [1, 2]\nalias = a\na += [3, 4]          # in place, like extend\nprint(alias)         # alias sees the change\n\nb = [1, 2]\nalias_b = b\nb = b + [3, 4]       # builds a NEW list\nprint(alias_b)       # alias still has the old list`,
        },
        { type: "callout", tone: "interview", items: ["`append` adds one element; `extend` unpacks an iterable.", "`+=` mutates in place; `list + list` creates a new list."] },
      ],
    },

    // ───────────────────────────── mutation + complexity
    {
      id: "methods",
      title: "Mutation methods & cost",
      kicker: "insert, remove, pop — and why some are slow",
      icon: ArrowsLeftRight,
      blocks: [
        { type: "p", text: "A Python list is a **dynamic array**: items sit side by side in memory. Adding or removing at the **end** is cheap. Doing it at the **front** forces every other item to shift. Try it — watch the shifted items light up:" },
        { type: "widget", name: "list-method-lab" },
        {
          type: "table",
          head: ["Operation", "Complexity", "Why"],
          rows: [
            ["`append(x)`", "O(1) amortized", "end of list"],
            ["`pop()`", "O(1)", "remove last"],
            ["`pop(0)`", "O(n)", "shifts all remaining items"],
            ["`insert(i, x)`", "O(n)", "shifts items after `i`"],
            ["`remove(x)`", "O(n)", "search + shift"],
            ["`extend(iterable)`", "O(k)", "adds k items"],
            ["`x in nums`", "O(n)", "linear scan"],
          ],
        },
        { type: "widget", name: "complexity-sorter" },
        { type: "p", text: "Does it matter in practice? Run this race between `list.pop(0)` and `deque.popleft()`:" },
        {
          type: "code",
          title: "queue_race.py",
          code: `import time\nfrom collections import deque\n\nn = 50_000\n\nlst = list(range(n))\nt = time.perf_counter()\nwhile lst:\n    lst.pop(0)\nlist_time = time.perf_counter() - t\n\ndq = deque(range(n))\nt = time.perf_counter()\nwhile dq:\n    dq.popleft()\ndeque_time = time.perf_counter() - t\n\nprint(f"list.pop(0):     {list_time * 1000:.1f} ms")\nprint(f"deque.popleft(): {deque_time * 1000:.1f} ms")`,
        },
        { type: "callout", tone: "interview", text: "Need frequent inserts or removes at the front (a queue, BFS)? Say: “I'd use `collections.deque` — `popleft` is O(1), `list.pop(0)` is O(n).”" },
      ],
    },

    // ───────────────────────────── indexing + slicing
    {
      id: "slicing",
      title: "Indexing & slicing",
      kicker: "start:stop:step",
      icon: Scissors,
      blocks: [
        { type: "p", text: "Indexing reads or **updates** one item. Unlike strings, lists let you assign by index:" },
        { type: "code", code: `nums = [10, 20, 30, 40, 50]\nprint(nums[0], nums[2], nums[-1], nums[-2])\n\nnums[1] = 99\nprint(nums)\n\nprint(nums[10])  # IndexError` },
        { type: "p", text: "Slicing works exactly as with strings — `start` included, `stop` excluded — and returns a **new list**. Notice that out-of-range slices never raise:" },
        { type: "widget", name: "slice-lab", props: { kind: "list" } },
        { type: "p", text: "Lists also support **slice assignment** — replace a whole range in one go (the sizes don't have to match):" },
        { type: "code", code: `nums = [1, 2, 3, 4, 5]\nnums[1:4] = [9, 9]\nprint(nums)\n\nnums[:0] = [-1, 0]   # insert at the front\nprint(nums)` },
        {
          type: "predict",
          id: "slice-oob",
          code: `nums = [1, 2, 3]\nprint(nums[10:20])\nprint(nums[-100:2])`,
          options: ["IndexError", "[]\n[1, 2]", "None\n[1, 2]", "[]\nIndexError"],
          answer: 1,
          explain: "Slices clamp out-of-range bounds instead of raising: `nums[10:20]` is just empty, and `-100` is clamped to the start. Only single-item indexing like `nums[10]` raises `IndexError`.",
        },
        { type: "callout", tone: "tip", items: ["`nums[::-1]` is a quick reversed copy.", "`nums[:]` is a **shallow** copy.", "Sliding-window problems use slicing conceptually, but efficient solutions avoid creating many slices (each one is O(k))."] },
      ],
    },

    // ───────────────────────────── assignment
    {
      id: "assignment",
      title: "Assignment is not a copy",
      kicker: "Two names, one list",
      icon: LinkSimple,
      blocks: [
        { type: "p", text: "In Python, a variable is a **name pointing at an object**. `b = a` doesn't copy anything — it makes a second name for the same list:" },
        { type: "code", code: `a = [1, 2, 3]\nb = a\n\nb.append(4)\n\nprint(a)\nprint(b)\nprint(a is b)\nprint(id(a) == id(b))` },
        {
          type: "predict",
          id: "alias-three",
          code: `a = [1, 2, 3]\nb = a\nc = a[:]\nb.append(4)\nc.append(5)\nprint(a, b, c)`,
          options: ["[1, 2, 3] [1, 2, 3, 4] [1, 2, 3, 5]", "[1, 2, 3, 4] [1, 2, 3, 4] [1, 2, 3, 5]", "[1, 2, 3, 4, 5] [1, 2, 3, 4, 5] [1, 2, 3, 4, 5]", "[1, 2, 3, 4] [1, 2, 3, 4] [1, 2, 3, 4, 5]"],
          answer: 1,
          explain: "`b` is the same object as `a`, so `b.append(4)` changes `a` too. `c = a[:]` was copied **before** that append, so `c` is independent and only gets `5`.",
        },
        { type: "callout", tone: "interview", text: "“`b = a` does not copy; both names point to the same list. Use `is` to check whether two names share an object.”" },
      ],
    },

    // ───────────────────────────── shallow vs deep
    {
      id: "copies",
      title: "Shallow vs deep copy",
      kicker: "The interview favorite",
      icon: Copy,
      blocks: [
        { type: "p", text: "A **shallow copy** creates a new outer list, but the items inside are the **same objects**. For a flat list of numbers or strings that's all you need. With nested lists, the inner lists are still shared. Try each copy mode below, then mutate `b`:" },
        { type: "widget", name: "copy-visualizer" },
        { type: "p", text: "Four ways to make a shallow copy — all equivalent:" },
        { type: "code", code: `import copy\n\na = [1, 2, 3]\nb = a.copy()\nc = list(a)\nd = a[:]\ne = copy.copy(a)\n\nprint(all(x == a and x is not a for x in (b, c, d, e)))` },
        {
          type: "compare",
          title: "Nested lists: shallow vs deep",
          bad: { label: "Shallow — inner lists shared", code: `a = [[1, 2], [3, 4]]\nb = a.copy()\n\nb[0].append(99)\n\nprint(a)\nprint(a[0] is b[0])` },
          good: { label: "Deep — fully independent", code: `import copy\n\na = [[1, 2], [3, 4]]\nb = copy.deepcopy(a)\n\nb[0].append(99)\n\nprint(a)\nprint(a[0] is b[0])` },
          note: "Deep copy is safer isolation, but slower and uses more memory — only reach for it when nested mutable objects must not stay linked.",
        },
        {
          type: "table",
          head: ["", "Outer list", "Nested objects", "Use when"],
          rows: [
            ["`b = a`", "shared", "shared", "you want the same object"],
            ["Shallow copy", "**new**", "shared", "flat list, or nested items may stay linked"],
            ["Deep copy", "**new**", "**new**", "full independence is required"],
          ],
        },
        {
          type: "predict",
          id: "slice-shallow",
          code: `a = [[1], [2]]\nb = a[:]\nb[0].append(9)\nb[1] = [0]\nprint(a)`,
          options: ["[[1], [2]]", "[[1, 9], [2]]", "[[1, 9], [0]]", "[[1], [0]]"],
          answer: 1,
          explain: "`a[:]` is shallow: `b[0]` is the same inner list as `a[0]`, so appending `9` shows in `a`. But `b[1] = [0]` **rebinds** a slot in `b`'s own outer list — `a` is unaffected.",
        },
        { type: "callout", tone: "interview", text: "“Shallow copy duplicates the container; deep copy duplicates the container **and** all nested mutable objects.”" },
      ],
    },

    // ───────────────────────────── pitfalls
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Spot the bug",
      icon: Warning,
      blocks: [
        {
          type: "predict",
          id: "mutate-iter",
          prompt: "Removing items while looping over the same list. What does this print?",
          code: `nums = [2, 4, 6, 8]\nfor n in nums:\n    if n % 2 == 0:\n        nums.remove(n)\nprint(nums)`,
          options: ["[]", "[4, 8]", "[2, 4, 6, 8]", "RuntimeError"],
          answer: 1,
          explain: "Removing `2` shifts everything left, so the loop's next index lands on `6` and **skips** `4`. Same again for `8`. Never mutate a list while iterating it — build a new one instead.",
        },
        {
          type: "compare",
          title: "Filtering a list",
          bad: { label: "Mutating while iterating", code: `nums = [2, 4, 6, 8, 9]\nfor n in nums:\n    if n % 2 == 0:\n        nums.remove(n)\nprint(nums)` },
          good: { label: "Build a new list", code: `nums = [2, 4, 6, 8, 9]\nnums = [n for n in nums if n % 2 != 0]\nprint(nums)` },
        },
        {
          type: "compare",
          title: "Creating a 2-D grid",
          bad: { label: "Same row repeated 3 times", code: `grid = [[0] * 3] * 3\ngrid[0][0] = 1\nprint(grid)` },
          good: { label: "A new row each time", code: `grid = [[0] * 3 for _ in range(3)]\ngrid[0][0] = 1\nprint(grid)` },
          note: "`[[0] * 3] * 3` repeats a **reference** to one inner list — the same shallow-copy trap in disguise.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Also watch out for",
          items: [
            "Thinking `b = a` copies — it doesn't.",
            "Confusing `append` (nested) with `extend` (flattened).",
            "Assuming a slice gives deep independence — `a[:]` is shallow.",
            "`pop(0)` / `insert(0, x)` inside loops — O(n) each; use `deque`.",
          ],
        },
      ],
    },
  ],

  // ───────────────────────────── practice
  exercises: [
    {
      id: "build_numbers",
      title: "build_numbers",
      level: "Easy",
      prompt: "Write `build_numbers()` that:",
      rules: ["creates a list of numbers from `1` to `10`", "appends `11`", "extends it with `[12, 13]`", "returns the final list"],
      hint: "`list(range(1, 11))` gives 1–10. Then one `append` and one `extend`.",
      starter: `def build_numbers():\n    pass`,
      solution: `def build_numbers():\n    nums = list(range(1, 11))\n    nums.append(11)\n    nums.extend([12, 13])\n    return nums`,
      tests: [
        { call: "build_numbers()", expected: "[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]" },
        { call: "len(build_numbers())", expected: "13" },
      ],
    },
    {
      id: "slice_report",
      title: "slice_report",
      level: "Easy",
      prompt: "Write `slice_report(nums)` returning a tuple of three lists: `(first 3, last 2, reversed)` — using slicing only.",
      hint: "`nums[:3]`, `nums[-2:]`, `nums[::-1]`.",
      starter: `def slice_report(nums):\n    pass`,
      solution: `def slice_report(nums):\n    return nums[:3], nums[-2:], nums[::-1]`,
      tests: [
        { call: "slice_report([10, 20, 30, 40, 50])", expected: "([10, 20, 30], [40, 50], [50, 40, 30, 20, 10])" },
        { call: "slice_report([1, 2])", expected: "([1, 2], [1, 2], [2, 1])" },
      ],
    },
    {
      id: "safe_copy",
      title: "safe_copy",
      level: "Easy",
      prompt: "Write `safe_copy(values)` that returns a **shallow copy** — equal to the input, but a different list object.",
      hint: "`values.copy()`, `list(values)` or `values[:]` — any one works.",
      starter: `def safe_copy(values):\n    pass`,
      solution: `def safe_copy(values):\n    return values.copy()`,
      tests: [
        { call: "safe_copy([1, 2, 3])", expected: "[1, 2, 3]" },
        { call: "(lambda v: safe_copy(v) is not v)([1, 2, 3])", expected: "True", label: "safe_copy(v) is not v" },
        { call: "safe_copy([])", expected: "[]" },
      ],
    },
    {
      id: "independent_copy",
      title: "independent_copy",
      level: "Medium",
      prompt: "Write `independent_copy(values)` that returns a **deep copy** of a nested list, so changing the copy's inner lists never affects the original.",
      hint: "`import copy` then `copy.deepcopy(values)`.",
      starter: `def independent_copy(values):\n    pass`,
      solution: `import copy\n\ndef independent_copy(values):\n    return copy.deepcopy(values)`,
      tests: [
        { call: "independent_copy([[1, 2], [3]])", expected: "[[1, 2], [3]]" },
        { call: "(lambda v: independent_copy(v)[0] is not v[0])([[1, 2], [3]])", expected: "True", label: "copy[0] is not original[0]" },
        {
          call: "(lambda v: (lambda c: (c[0].append(9), v)[1])(independent_copy(v)))([[1], [2]])",
          expected: "[[1], [2]]",
          label: "original unchanged after copy[0].append(9)",
        },
      ],
    },
    {
      id: "flatten_once",
      title: "flatten_once",
      level: "Medium",
      prompt: "Write `flatten_once(values)`: if an item is a list, unpack it **one level**; otherwise keep it as is.",
      rules: ["`flatten_once([1, [2, 3], 4, [5]])` → `[1, 2, 3, 4, 5]`", "Only one level: `[[1, [2]]]` → `[1, [2]]`"],
      hint: "Loop over items: `extend` when it's a list, `append` otherwise.",
      starter: `def flatten_once(values):\n    pass`,
      solution: `def flatten_once(values):\n    result = []\n    for item in values:\n        if isinstance(item, list):\n            result.extend(item)\n        else:\n            result.append(item)\n    return result`,
      tests: [
        { call: "flatten_once([1, [2, 3], 4, [5]])", expected: "[1, 2, 3, 4, 5]" },
        { call: "flatten_once([[1, [2]]])", expected: "[1, [2]]" },
        { call: "flatten_once([])", expected: "[]" },
        { call: "flatten_once(['ab', ['c']])", expected: "['ab', 'c']" },
      ],
    },
    {
      id: "rotate_left",
      title: "rotate_left",
      level: "Medium",
      prompt: "Write `rotate_left(values, k)` that rotates a list left by `k` positions **using slicing**.",
      rules: ["`rotate_left([1, 2, 3, 4, 5], 2)` → `[3, 4, 5, 1, 2]`", "Handle `k` larger than the list, and an empty list."],
      hint: "Use `k % len(values)` — but guard the empty list first (division by zero!).",
      starter: `def rotate_left(values, k):\n    pass`,
      solution: `def rotate_left(values, k):\n    if not values:\n        return []\n    k = k % len(values)\n    return values[k:] + values[:k]`,
      tests: [
        { call: "rotate_left([1, 2, 3, 4, 5], 2)", expected: "[3, 4, 5, 1, 2]" },
        { call: "rotate_left([1, 2, 3], 0)", expected: "[1, 2, 3]" },
        { call: "rotate_left([1, 2, 3], 4)", expected: "[2, 3, 1]" },
        { call: "rotate_left([], 3)", expected: "[]" },
      ],
    },
    {
      id: "remove_evens",
      title: "Fix the bug: remove_evens",
      level: "Interview",
      prompt: "This function mutates the list while iterating it, so it skips items — `remove_evens([2, 4, 6, 8])` returns `[4, 8]`. Fix it.",
      hint: "Don't remove inside the loop — return a new list with a comprehension.",
      starter: `def remove_evens(nums):\n    for n in nums:\n        if n % 2 == 0:\n            nums.remove(n)\n    return nums`,
      solution: `def remove_evens(nums):\n    return [n for n in nums if n % 2 != 0]`,
      tests: [
        { call: "remove_evens([2, 4, 6, 8])", expected: "[]" },
        { call: "remove_evens([1, 2, 3, 4])", expected: "[1, 3]" },
        { call: "remove_evens([1, 3, 5])", expected: "[1, 3, 5]" },
      ],
    },
    {
      id: "chunk",
      title: "chunk (mini-batches)",
      level: "Interview",
      prompt: "In ML you often split data into mini-batches. Write `chunk(values, size)` that splits a list into consecutive chunks of `size`; the last chunk may be shorter.",
      rules: ["`chunk([1, 2, 3, 4, 5], 2)` → `[[1, 2], [3, 4], [5]]`"],
      hint: "`range(0, len(values), size)` gives each chunk's start; slice from there.",
      starter: `def chunk(values, size):\n    pass`,
      solution: `def chunk(values, size):\n    return [values[i:i + size] for i in range(0, len(values), size)]`,
      tests: [
        { call: "chunk([1, 2, 3, 4, 5], 2)", expected: "[[1, 2], [3, 4], [5]]" },
        { call: "chunk([1, 2, 3], 3)", expected: "[[1, 2, 3]]" },
        { call: "chunk([], 4)", expected: "[]" },
        { call: "chunk([1, 2, 3], 5)", expected: "[[1, 2, 3]]" },
      ],
    },
  ],

  // ───────────────────────────── interview prep
  flashcards: [
    { q: "What's the difference between `append` and `extend`?", a: "`append` adds **one** element (a list becomes a nested item); `extend` unpacks an iterable and adds each item." },
    { q: "Does `b = a` copy a list?", a: "No. Both names point to the **same** list object — `a is b` is `True`, and changes through one show in the other." },
    { q: "How do you make a shallow copy?", a: "`a.copy()`, `list(a)`, `a[:]`, or `copy.copy(a)` — all create a new outer list sharing the same items." },
    { q: "Why can a shallow copy still cause bugs?", a: "Nested mutable objects are shared. Mutating `b[0]` changes `a[0]` too. Use `copy.deepcopy` when nested data must be independent." },
    { q: "Why are `pop(0)` and `insert(0, x)` O(n)?", a: "A list is a dynamic array, so every remaining element has to shift one slot. `append` and `pop()` work at the end and are O(1)." },
    { q: "What would you use for a queue?", a: "`collections.deque` — `append` and `popleft` are both O(1)." },
    { q: "`a += b` vs `a = a + b`?", a: "`a += b` extends the list **in place** (other references see it). `a = a + b` builds a **new** list and rebinds `a`." },
    { q: "Is `x in my_list` fast?", a: "It's O(n) — a linear scan. For frequent membership checks, convert to a `set` for O(1) average lookups." },
  ],

  cheatsheet: `import copy

lst = [1, 2, 3]

lst.append(4)          # add one item
lst.extend([5, 6])     # add many items
print(lst)

print(lst[1:4])        # slicing: start included, stop excluded
print(lst[::-1])       # reversed copy

a = [[1, 2], [3, 4]]
b = a                  # same object
c = a.copy()           # shallow: new outer, shared inner
d = copy.deepcopy(a)   # deep: everything new
print(b is a, c is a, c[0] is a[0], d[0] is a[0])

# complexities
# append / pop()      -> O(1)
# pop(0) / insert(0)  -> O(n)
# x in list           -> O(n)`,

  resources: [
    { group: "Official docs", label: "Python list methods", href: "https://docs.python.org/3/tutorial/datastructures.html" },
    { group: "Official docs", label: "copy module", href: "https://docs.python.org/3/library/copy.html" },
    { group: "Tutorials", label: "Real Python — Lists and Tuples", href: "https://realpython.com/python-lists-tuples/" },
    { group: "Tutorials", label: "Real Python — Shallow vs Deep Copy", href: "https://realpython.com/copying-python-objects/" },
    { group: "Practice", label: "HackerRank Python", href: "https://www.hackerrank.com/domains/python" },
    { group: "Practice", label: "LeetCode Array problems", href: "https://leetcode.com/tag/array/" },
    { group: "Practice", label: "NeetCode Arrays & Hashing", href: "https://neetcode.io/practice" },
  ],
};

export default lesson;
