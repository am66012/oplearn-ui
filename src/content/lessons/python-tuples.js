import { ArrowsSplit, Key, LockSimple, ListNumbers, Scales, Tag, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Python Tuples — immutability, unpacking, named tuples
 * Source notes: AMJ/classnotes/python-tuples.md
 */
const lesson = {
  id: "tuples",
  phaseId: "python-for-ml",
  title: "Python Tuples",
  subtitle: "immutability, unpacking, and named tuples",
  minutes: 35,
  source: "AMJ/classnotes/python-tuples.md",
  why: [
    "returning multiple values",
    "unpacking rows and key-value pairs",
    "dict keys and set items",
    "shapes and configs in ML code",
    "readable records with namedtuple",
  ],
  outcomes: [
    "Create tuples correctly — including the one-element `(42,)` gotcha",
    "Explain what “immutable” really means when a tuple holds a list",
    "Unpack values with `*`, nesting, and swaps",
    "Choose tuple vs list, and use `namedtuple` for readable records",
  ],

  sections: [
    {
      id: "basics",
      title: "What is a tuple?",
      kicker: "Ordered and immutable",
      icon: ListNumbers,
      blocks: [
        { type: "p", text: "A tuple is an **ordered, immutable** collection. It supports indexing and slicing just like a list — but once created, it can't change." },
        { type: "code", code: `point = (10, 20)\ncolors = ("red", "green", "blue")\nempty = ()\n\nprint(point[0], colors[-1])\nprint(colors[1:])      # slicing a tuple gives a tuple\nprint(len(colors), "red" in colors)` },
        { type: "p", text: "Here's the twist: it's the **comma** that makes a tuple, not the parentheses. Test yourself:" },
        { type: "widget", name: "tuple-sorter" },
        {
          type: "compare",
          title: "The one-element gotcha",
          bad: { label: "Just an int", code: `not_a_tuple = (42)\nprint(type(not_a_tuple))` },
          good: { label: "A real tuple", code: `is_a_tuple = (42,)\nprint(type(is_a_tuple))\n\nalso_tuple = 10, 20\nprint(type(also_tuple))` },
        },
        { type: "p", text: "Other ways to build tuples, plus the operations they support:" },
        { type: "code", code: `print(tuple([1, 2, 3]))\nprint(tuple("abc"))\n\nnums = (1, 2, 2, 3)\nprint(nums.count(2), nums.index(3))\nprint((1, 2) + (3, 4))   # new tuple\nprint((1, 2) * 3)` },
      ],
    },

    {
      id: "immutability",
      title: "Immutability",
      kicker: "What can and can't change",
      icon: LockSimple,
      blocks: [
        { type: "p", text: "You can't change, add, or remove items after a tuple is created. There's no `append`, and item assignment fails:" },
        { type: "code", code: `nums = (1, 2, 3)\nnums[0] = 99` },
        { type: "list", items: ["safe to use as dict keys and set members", "clear intent: “this should not change”", "a bit lighter than lists", "great for fixed records"] },
        { type: "p", text: "But immutability is **shallow**. The tuple's slots can't be rebound — yet a mutable object sitting in a slot can still change:" },
        { type: "code", code: `data = ([1, 2], [3, 4])\ndata[0].append(99)     # allowed: the list mutates\nprint(data)\n\ndata[0] = [0]          # not allowed: rebinding the slot` },
        {
          type: "predict",
          id: "tuple-nested-mutate",
          code: `t = ([1, 2],)\nt[0].append(3)\nprint(t)`,
          options: ["([1, 2],)", "([1, 2, 3],)", "TypeError", "([1, 2], 3)"],
          answer: 1,
          explain: "The tuple still holds the **same list object** — that list just grew. Tuple slots never changed, so no error.",
        },
        { type: "callout", tone: "interview", text: "“Tuples are immutable, but nested mutable objects can still be modified.”" },
      ],
    },

    {
      id: "unpacking",
      title: "Unpacking",
      kicker: "The most useful tuple feature",
      icon: ArrowsSplit,
      blocks: [
        { type: "p", text: "Unpacking assigns each item to its own name in one line. Try the patterns below — including the ones that fail:" },
        { type: "widget", name: "unpacking-lab" },
        { type: "p", text: "Everyday uses — swapping without a temp variable, looping over pairs, and returning several values:" },
        {
          type: "code",
          code: `a, b = 1, 2\na, b = b, a\nprint(a, b)\n\nfor number, letter in [(1, "a"), (2, "b")]:\n    print(number, letter)\n\ndef min_max(values):\n    return min(values), max(values)   # returns a tuple\n\nlow, high = min_max([4, 1, 9, 2])\nprint(low, high)`,
        },
        {
          type: "compare",
          title: "Indexing vs unpacking",
          bad: { label: "Repeated indexing", code: `point = (10, 20)\nx = point[0]\ny = point[1]\nprint(x, y)` },
          good: { label: "Pythonic", code: `point = (10, 20)\nx, y = point\nprint(x, y)` },
        },
        {
          type: "predict",
          id: "star-type",
          code: `first, *rest = (1, 2, 3)\nprint(type(rest).__name__, rest)`,
          options: ["tuple (2, 3)", "list [2, 3]", "list [1, 2, 3]", "ValueError"],
          answer: 1,
          explain: "A starred target always collects into a **list**, even when the source is a tuple.",
        },
      ],
    },

    {
      id: "tuple-vs-list",
      title: "Tuple vs list",
      kicker: "Choosing the right one",
      icon: Scales,
      blocks: [
        {
          type: "table",
          head: ["Use a tuple when…", "Use a list when…"],
          rows: [
            ["data should not change", "data will grow or shrink"],
            ["it's a fixed-length record", "it's a sequence of similar items"],
            ["you need a hashable key", "you need mutation methods"],
            ["you return multiple values", "you collect results dynamically"],
          ],
        },
        { type: "code", code: `employee = ("Alice", 28, "Engineer")   # fixed record\n\nscores = []                             # growing collection\nscores.append(0.91)\nscores.append(0.88)\nprint(employee, scores)` },
        { type: "callout", tone: "tip", text: "In ML code you'll see tuples everywhere for **shapes**: `x.shape == (32, 3, 224, 224)` — a fixed record of dimensions." },
      ],
    },

    {
      id: "keys",
      title: "Tuples as dict keys",
      kicker: "Hashable, so they can be keys",
      icon: Key,
      blocks: [
        { type: "p", text: "Because tuples are immutable, they can be dictionary keys and set members — perfect for coordinates or composite keys. Lists can't:" },
        {
          type: "compare",
          bad: { label: "TypeError", code: `grid = {[0, 0]: "origin"}` },
          good: { label: "Works", code: `grid = {(0, 0): "origin", (1, 2): "point A"}\nprint(grid[(1, 2)])` },
        },
        { type: "code", code: `print(hash((1, 2, 3)))\nprint(hash((1, [2, 3])))   # a tuple is hashable only if ALL items are` },
      ],
    },

    {
      id: "namedtuple",
      title: "Named tuples",
      kicker: "Readable, lightweight records",
      icon: Tag,
      blocks: [
        { type: "p", text: "`collections.namedtuple` gives tuple fields **names**. You keep immutability, indexing and unpacking, and gain readable attribute access." },
        { type: "code", code: `from collections import namedtuple\n\nPoint = namedtuple("Point", ["x", "y"])\np = Point(10, 20)\n\nprint(p.x, p.y, p[0])\nprint(p)\nx, y = p\nprint(x, y)` },
        { type: "code", code: `from collections import namedtuple\n\nPoint = namedtuple("Point", ["x", "y"])\np = Point(10, 20)\n\nprint(p._asdict())\nprint(p._replace(x=99))   # returns a NEW Point\nprint(p)                  # original unchanged\nprint(Point._fields)\n\nEmployee = namedtuple("Employee", ["name", "role", "active"], defaults=[True])\nprint(Employee("Alice", "Engineer"))` },
        {
          type: "compare",
          title: "Readability in ML code",
          bad: { label: "What is index 1?", code: `row = ("cat", 0.91)\nprint(row[1])` },
          good: { label: "Self-documenting", code: `from collections import namedtuple\n\nPrediction = namedtuple("Prediction", ["label", "confidence"])\nrow = Prediction("cat", 0.91)\nprint(row.confidence)` },
        },
        { type: "callout", tone: "interview", items: ["“`namedtuple` gives immutable, lightweight, readable records with both index and attribute access.”", "For new code, `@dataclass` is a popular alternative — but namedtuple is the one to know when you want real tuple behavior."] },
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
          id: "unpack-count",
          code: `a, b = (1, 2, 3)`,
          prompt: "What happens?",
          options: ["a=1, b=2", "a=1, b=(2, 3)", "ValueError: too many values to unpack", "a=(1, 2), b=3"],
          answer: 2,
          explain: "Without a starred name, the number of targets must match exactly. Use `a, *b = (1, 2, 3)` to collect the rest.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Watch out for",
          items: [
            "Forgetting the comma: `(5)` is an int, `(5,)` is a tuple.",
            "Thinking nested lists are frozen — `t[0].append(9)` works.",
            "Calling list methods: `t.append(4)` → `AttributeError`.",
            "Mismatched unpacking counts → `ValueError`.",
          ],
        },
      ],
    },
  ],

  exercises: [
    {
      id: "first_last",
      title: "first_last",
      level: "Easy",
      prompt: "Write `first_last(t)` that returns a tuple of the first and last items of `t`.",
      hint: "`t[0]` and `t[-1]` — and return them separated by a comma.",
      starter: `def first_last(t):\n    pass`,
      solution: `def first_last(t):\n    return t[0], t[-1]`,
      tests: [
        { call: "first_last((1, 2, 3, 4, 5))", expected: "(1, 5)" },
        { call: "first_last(('only',))", expected: "('only', 'only')" },
      ],
    },
    {
      id: "swap",
      title: "swap",
      level: "Easy",
      prompt: "Write `swap(a, b)` that returns the two values swapped, using tuple packing.",
      hint: "One line: `return b, a`.",
      starter: `def swap(a, b):\n    pass`,
      solution: `def swap(a, b):\n    return b, a`,
      tests: [
        { call: "swap(1, 2)", expected: "(2, 1)" },
        { call: "swap('x', None)", expected: "(None, 'x')" },
      ],
    },
    {
      id: "make_single",
      title: "make_single",
      level: "Easy",
      prompt: "Write `make_single(value)` that returns a **one-element tuple** containing `value`.",
      hint: "Remember the trailing comma.",
      starter: `def make_single(value):\n    return (value)`,
      solution: `def make_single(value):\n    return (value,)`,
      tests: [
        { call: "make_single(5)", expected: "(5,)" },
        { call: "make_single('a')", expected: "('a',)" },
      ],
    },
    {
      id: "get_xs",
      title: "get_xs",
      level: "Medium",
      prompt: "Given a list of `(x, y)` points, write `get_xs(points)` returning just the x values — use unpacking in the loop.",
      hint: "`[x for x, y in points]`",
      starter: `def get_xs(points):\n    pass`,
      solution: `def get_xs(points):\n    return [x for x, y in points]`,
      tests: [
        { call: "get_xs([(1, 2), (3, 4), (5, 6)])", expected: "[1, 3, 5]" },
        { call: "get_xs([])", expected: "[]" },
      ],
    },
    {
      id: "head_middle_tail",
      title: "head_middle_tail",
      level: "Medium",
      prompt: "Write `head_middle_tail(values)` returning `(first, middle, last)` using **extended unpacking** — `middle` is a list.",
      rules: ["`head_middle_tail((1, 2, 3, 4))` → `(1, [2, 3], 4)`"],
      hint: "`first, *middle, last = values`",
      starter: `def head_middle_tail(values):\n    pass`,
      solution: `def head_middle_tail(values):\n    first, *middle, last = values\n    return first, middle, last`,
      tests: [
        { call: "head_middle_tail((1, 2, 3, 4))", expected: "(1, [2, 3], 4)" },
        { call: "head_middle_tail([1, 2])", expected: "(1, [], 2)" },
        { call: "head_middle_tail('abc')", expected: "('a', ['b'], 'c')" },
      ],
    },
    {
      id: "top_students",
      title: "top_students (namedtuple)",
      level: "Medium",
      prompt: "A `Student` namedtuple is defined for you. Write `top_students(students)` returning the **names** of students with `score >= 80`, in order.",
      hint: "`[s.name for s in students if s.score >= 80]`",
      starter: `from collections import namedtuple\n\nStudent = namedtuple("Student", ["name", "score"])\n\ndef top_students(students):\n    pass`,
      solution: `from collections import namedtuple\n\nStudent = namedtuple("Student", ["name", "score"])\n\ndef top_students(students):\n    return [s.name for s in students if s.score >= 80]`,
      tests: [
        { call: "top_students([Student('Alice', 91), Student('Bob', 72), Student('Carol', 85)])", expected: "['Alice', 'Carol']" },
        { call: "top_students([Student('Dan', 80)])", expected: "['Dan']" },
        { call: "top_students([])", expected: "[]" },
      ],
    },
    {
      id: "make_point",
      title: "make_point",
      level: "Interview",
      prompt: "Define a namedtuple `Point` with fields `x` and `y`, and a function `make_point(x, y)` that returns one.",
      hint: "`Point = namedtuple(\"Point\", [\"x\", \"y\"])` at module level, then `return Point(x, y)`.",
      starter: `from collections import namedtuple\n\n# define Point here\n\ndef make_point(x, y):\n    pass`,
      solution: `from collections import namedtuple\n\nPoint = namedtuple("Point", ["x", "y"])\n\ndef make_point(x, y):\n    return Point(x, y)`,
      tests: [
        { call: "(lambda p: (p.x, p.y))(make_point(3, 4))", expected: "(3, 4)", label: "make_point(3, 4) has .x and .y" },
        { call: "make_point(3, 4)[0]", expected: "3" },
        { call: "type(make_point(1, 2)).__name__", expected: "'Point'" },
        { call: "make_point(1, 2) == (1, 2)", expected: "True", label: "a Point still equals the plain tuple (1, 2)" },
      ],
    },
    {
      id: "count_points",
      title: "count_points",
      level: "Interview",
      prompt: "Write `count_points(points)` that takes a list of `[x, y]` **lists** and returns a dict counting how often each point appears. Keys must be tuples (lists can't be keys).",
      rules: ["`count_points([[0, 0], [1, 2], [0, 0]])` → `{(0, 0): 2, (1, 2): 1}`"],
      hint: "Convert each point with `tuple(p)` before using it as a key.",
      starter: `def count_points(points):\n    pass`,
      solution: `def count_points(points):\n    counts = {}\n    for p in points:\n        key = tuple(p)\n        counts[key] = counts.get(key, 0) + 1\n    return counts`,
      tests: [
        { call: "count_points([[0, 0], [1, 2], [0, 0]])", expected: "{(0, 0): 2, (1, 2): 1}" },
        { call: "count_points([])", expected: "{}" },
      ],
    },
  ],

  flashcards: [
    { q: "What's the difference between a list and a tuple?", a: "Both are ordered sequences. Lists are **mutable**; tuples are **immutable**, hashable (if their items are), and signal “this won't change”." },
    { q: "How do you write a one-element tuple?", a: "With a trailing comma: `(42,)`. `(42)` is just the int `42` — the comma makes the tuple." },
    { q: "Can a tuple's contents ever change?", a: "Its slots can't be rebound, but a mutable object inside (like a list) can still be mutated. Immutability is shallow." },
    { q: "Why can tuples be dict keys but lists can't?", a: "Keys must be hashable. Tuples are immutable, so their hash never changes — as long as every item is hashable too. Lists are mutable, so they're unhashable." },
    { q: "What does `first, *rest = (1, 2, 3)` give?", a: "`first = 1` and `rest = [2, 3]` — the starred name always becomes a **list**." },
    { q: "Tuple vs named tuple?", a: "A `namedtuple` is still a tuple (immutable, indexable, unpackable) but adds named fields: `p.x` instead of `p[0]`." },
  ],

  cheatsheet: `from collections import namedtuple

t = (1, 2, 3)
single = (42,)            # comma makes the tuple
x, y = (10, 20)           # unpacking
first, *rest = (1, 2, 3, 4)
print(single, x, y, first, rest)

a, b = 1, 2
a, b = b, a               # swap
print(a, b)

Point = namedtuple("Point", ["x", "y"])
p = Point(1, 2)
print(p.x, p[1], p._replace(x=9))

locations = {(0, 0): "origin"}   # tuples as keys
print(locations[(0, 0)])`,

  resources: [
    { group: "Official docs", label: "Tuples and sequences", href: "https://docs.python.org/3/tutorial/datastructures.html#tuples-and-sequences" },
    { group: "Official docs", label: "collections.namedtuple", href: "https://docs.python.org/3/library/collections.html#collections.namedtuple" },
    { group: "Tutorials", label: "Real Python — Lists and Tuples", href: "https://realpython.com/python-lists-tuples/" },
  ],
};

export default lesson;
