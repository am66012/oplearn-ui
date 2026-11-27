import { Hash, MagnifyingGlass, Percent, Prohibit, TextAa, ToggleRight, TreeStructure, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Python Types — int, float, str, bool, None
 * Source notes: AMJ/classnotes/python-types.md
 *
 * Block types: p | list | code | callout | widget | predict | compare
 */
const lesson = {
  id: "types",
  phaseId: "python-for-ml",
  title: "Python Types",
  subtitle: "int, float, str, bool, None — and how to check them correctly",
  minutes: 35,
  source: "AMJ/classnotes/python-types.md",
  why: [
    "coding interviews",
    "Pandas / NumPy preprocessing",
    "model training scripts",
    "API request handling",
    "debugging data pipelines",
  ],
  outcomes: [
    "Know what each built-in type represents and its common operations",
    "Explain `/` vs `//`, float precision, and string immutability",
    "Tell **falsy** apart from **missing** (`None`)",
    "Choose between `type()` and `isinstance()` — and say why",
  ],

  sections: [
    // ───────────────────────────── int
    {
      id: "int",
      title: "int",
      kicker: "Whole numbers",
      icon: Hash,
      blocks: [
        { type: "p", text: "`int` represents whole numbers — positive, negative, or zero." },
        { type: "code", code: `age = 29\ncount = 0\ntemperature = -3\n\nprint(age, count, temperature)\nprint(type(age))` },
        { type: "p", text: "The arithmetic operators look familiar, but two of them (`/` and `//`) trip people up in interviews. Play with them below — the results follow Python's exact rules." },
        { type: "widget", name: "operator-lab" },
        {
          type: "callout",
          tone: "tip",
          items: [
            "Python ints **never overflow** — try `2 ** 100` above.",
            "`10 / 2` gives `5.0`, a **float**, not an int.",
            "Use `//` when you want integer (floor) division.",
            "In DSA, `mid = (lo + hi) // 2` is everywhere.",
          ],
        },
        {
          type: "predict",
          id: "int-bool-add",
          code: `print(True + True)\nprint(False + 5)`,
          options: ["TrueTrue\n5", "2\n5", "TypeError", "True\n5"],
          answer: 1,
          explain: "`bool` is a subclass of `int`: `True` behaves like `1` and `False` like `0`. It works — but avoid relying on it unless it clearly makes code better.",
        },
        {
          type: "callout",
          tone: "interview",
          items: ["Be crisp about `/` vs `//`.", "Mention negative numbers and zero as valid `int` values.", "Know that `bool` behaves like an integer in arithmetic."],
        },
      ],
    },

    // ───────────────────────────── float
    {
      id: "float",
      title: "float",
      kicker: "Decimal numbers",
      icon: Percent,
      blocks: [
        { type: "p", text: "`float` represents decimal numbers. In ML, metrics, probabilities, learning rates, and most preprocessed features are floats." },
        { type: "code", code: `price = 99.99\naccuracy = 0.87\nlearning_rate = 0.001\n\nx = 2.5\ny = 1.2\nprint(x + y)\nprint(x * y)` },
        { type: "p", text: "Now the most famous interview gotcha. Run this:" },
        { type: "code", code: `print(0.1 + 0.2)\nprint(0.1 + 0.2 == 0.3)` },
        { type: "p", text: "Decimal values are stored in **binary** floating-point, and some decimals (like `0.1`) can't be represented exactly. The lab shows the exact value really stored in memory." },
        { type: "widget", name: "float-lab" },
        {
          type: "compare",
          title: "Comparing floats",
          bad: { label: "Fragile", code: `a = 0.1 + 0.2\nb = 0.3\nprint(a == b)` },
          good: { label: "Robust", code: `import math\n\na = 0.1 + 0.2\nb = 0.3\nprint(abs(a - b) < 1e-9)\nprint(math.isclose(a, b))` },
          note: "Never compare floats with plain `==` when precision matters — use a tolerance or `math.isclose`.",
        },
        {
          type: "callout",
          tone: "interview",
          items: [
            "Asked why `0.1 + 0.2 != 0.3`? Say: **binary floating-point representation**.",
            "For money, mention `decimal.Decimal` when exact decimal precision is required.",
          ],
        },
      ],
    },

    // ───────────────────────────── str
    {
      id: "str",
      title: "str",
      kicker: "Text",
      icon: TextAa,
      blocks: [
        { type: "p", text: "`str` represents text. Single or double quotes both work, and Python strings are **Unicode** by default." },
        { type: "code", code: `name = "Alice"\ncity = 'Ahmedabad'\ngreeting = "नमस्ते 👋"\n\nprint(name, city, greeting)\nprint(len(greeting))` },
        {
          type: "compare",
          title: "Strings are immutable",
          bad: { label: "TypeError", code: `text = "python"\ntext[0] = "P"` },
          good: { label: "Build a new string", code: `text = "python"\nnew_text = "P" + text[1:]\nprint(new_text)` },
          note: "You can't change a string in place — every “update” creates a new string object.",
        },
        { type: "p", text: "Common operations — edit and re-run to explore:" },
        {
          type: "code",
          code: `text = "  machine learning  "\n\nprint(len(text))\nprint(text.upper())\nprint(text.strip())\nprint(text.split())\nprint("-".join(["a", "b", "c"]))\nprint("learn" in text)`,
        },
        { type: "p", text: "Indexing and slicing are interview staples (palindromes, reversals, windows). Get a feel for them here:" },
        { type: "widget", name: "slice-lab" },
        {
          type: "predict",
          id: "str-slice",
          code: `word = "python"\nprint(word[-1] + word[:2])`,
          options: ["npy", "nyp", "pyn", "IndexError"],
          answer: 0,
          explain: "`word[-1]` is the last char `'n'`; `word[:2]` is `'py'` (stop index 2 is excluded). Joined: `'npy'`.",
        },
        {
          type: "callout",
          tone: "tip",
          items: [
            "Strings are sequences — you can loop over them character by character.",
            "Repeated `+=` in a loop can be slow; prefer `\"\".join(parts)` for building big strings.",
          ],
        },
      ],
    },

    // ───────────────────────────── bool
    {
      id: "bool",
      title: "bool",
      kicker: "Truth values",
      icon: ToggleRight,
      blocks: [
        { type: "p", text: "`bool` has exactly two values: `True` and `False`. Comparisons produce bools, and `and` / `or` / `not` combine them." },
        { type: "code", code: `print(5 > 3)\nprint(2 == 7)\nprint("a" in "cat")\n\nx, y = True, False\nprint(x and y, x or y, not x)` },
        { type: "p", text: "Python also treats **every** value as truthy or falsy in an `if`. Falsy values: `False`, `None`, `0`, `0.0`, `\"\"`, and empty containers (`[]`, `{}`, `set()`, `()`). Test your instincts:" },
        { type: "widget", name: "truthy-sorter" },
        {
          type: "compare",
          title: "Falsy is not the same as missing",
          bad: { label: "Treats 0 as missing", code: `value = 0\n\nif value:\n    print("truthy")\nelse:\n    print("falsy -> treated as missing!")` },
          good: { label: "Checks for missing explicitly", code: `value = 0\n\nif value is not None:\n    print("has a value:", value)` },
          note: "Distinguish `if value:` from `if value is not None:` — it matters whenever `0`, `False`, or `\"\"` are valid inputs.",
        },
        {
          type: "callout",
          tone: "tip",
          items: ["`bool` is a subclass of `int`.", "`True == 1` and `False == 0` are both `True` — real Python behavior, but don't overuse it."],
        },
      ],
    },

    // ───────────────────────────── None
    {
      id: "none",
      title: "None",
      kicker: "The absence of a value",
      icon: Prohibit,
      blocks: [
        { type: "p", text: "`None` represents “no value”. It's like `null` in JavaScript, but Python has a single `None` object (a **singleton**) of type `NoneType`." },
        {
          type: "list",
          items: ["default initial value", "missing or not-yet-computed value", "optional function arguments", "what a function returns when it has no `return`"],
        },
        { type: "code", code: `def greet():\n    print("Hello")\n\nvalue = greet()\nprint(value)\nprint(type(value))` },
        {
          type: "compare",
          title: "Comparing with None",
          bad: { label: "Less idiomatic", code: `value = None\n\nif value == None:\n    print("No value")` },
          good: { label: "Idiomatic", code: `value = None\n\nif value is None:\n    print("No value")\n\nprint(None is None)` },
          note: "Because `None` is a singleton, identity (`is`) is the clearest and most correct check.",
        },
        { type: "p", text: "Here's why this matters in real code — a default argument where `0` is a perfectly valid age:" },
        { type: "code", code: `def set_age(age=None):\n    if age is None:\n        age = 18\n    return age\n\nprint(set_age())    # 18\nprint(set_age(0))   # 0  (would be 18 with "if not age:")` },
        {
          type: "predict",
          id: "none-eq-false",
          code: `print(None == False)\nprint(not None)`,
          options: ["True\nTrue", "False\nTrue", "False\nFalse", "TypeError"],
          answer: 1,
          explain: "`None` is **falsy** (`not None` is `True`) but it is **not equal** to `False`. Falsy ≠ equal to False.",
        },
      ],
    },

    // ───────────────────────────── type vs isinstance
    {
      id: "type-vs-isinstance",
      title: "type() vs isinstance()",
      kicker: "Checking types correctly",
      icon: MagnifyingGlass,
      blocks: [
        { type: "p", text: "`type(obj)` returns the **exact** type. `isinstance(obj, T)` asks “is this a `T` — **or a subclass** of it?” Explore it with real Python:" },
        { type: "widget", name: "type-explorer" },
        { type: "code", code: `print(type(True) == int)       # exact type check\nprint(isinstance(True, int))   # allows subclasses` },
        { type: "p", text: "The same idea with your own classes:" },
        {
          type: "code",
          code: `class Animal:\n    pass\n\nclass Dog(Animal):\n    pass\n\npet = Dog()\n\nprint(type(pet) == Animal)\nprint(isinstance(pet, Animal))`,
        },
        { type: "p", text: "Need to accept several types? Pass a tuple:" },
        { type: "code", code: `value = 3.14\n\nif isinstance(value, (int, float)):\n    print("numeric")` },
        {
          type: "callout",
          tone: "interview",
          title: "Rule of thumb",
          items: ["Prefer `isinstance()` in application code.", "Use `type()` only when the **exact** type is required.", "Use `is None` for `None`."],
        },
        {
          type: "predict",
          id: "isinstance-four",
          code: `print(isinstance(True, int))\nprint(type(True) == int)\nprint(None is None)`,
          options: ["True\nTrue\nTrue", "False\nFalse\nTrue", "True\nFalse\nTrue", "True\nFalse\nFalse"],
          answer: 2,
          explain: "`bool` subclasses `int`, so `isinstance` says `True`, but the exact type of `True` is `bool`, not `int`. `None is None` is always `True` (singleton).",
        },
      ],
    },

    // ───────────────────────────── hierarchy facts
    {
      id: "hierarchy",
      title: "Type facts worth remembering",
      kicker: "Quick wins in interviews",
      icon: TreeStructure,
      blocks: [
        { type: "code", code: `print(isinstance(True, int))\nprint(type(True))\nprint(type(None))\nprint(type(7 / 7))\nprint(bool(""), bool([]), bool(0))` },
        {
          type: "callout",
          tone: "tip",
          title: "Five facts",
          items: [
            "`bool` inherits from `int`",
            "`None` has type `NoneType`",
            "`str` is immutable",
            "`int / int` returns `float`",
            "`0`, `\"\"`, `[]`, `{}`, `None` are falsy",
          ],
        },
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
          type: "compare",
          title: "1 · Confusing 0 with None",
          bad: {
            label: "0 is reported as missing",
            code: `def normalize(score=None):\n    if not score:\n        return "missing"\n    return score / 100\n\nprint(normalize(0))`,
          },
          good: {
            label: "Only None is missing",
            code: `def normalize(score=None):\n    if score is None:\n        return "missing"\n    return score / 100\n\nprint(normalize(0))`,
          },
        },
        {
          type: "compare",
          title: "2 · Using type() when subclasses should count",
          bad: { label: "Rejects the subclass", code: `class Base: pass\nclass Child(Base): pass\n\nobj = Child()\nprint(type(obj) == Base)` },
          good: { label: "Accepts subclasses", code: `class Base: pass\nclass Child(Base): pass\n\nobj = Child()\nprint(isinstance(obj, Base))` },
        },
        {
          type: "callout",
          tone: "warn",
          title: "Also watch out for",
          items: [
            "Comparing floats directly: `0.1 + 0.2 == 0.3` is `False`.",
            "Trying to mutate strings: `text[0] = \"A\"` raises `TypeError`.",
            "Leaning on `True == 1` in ways that make code confusing.",
          ],
        },
      ],
    },
  ],

  // ───────────────────────────── practice
  exercises: [
    {
      id: "get_type_name",
      title: "get_type_name",
      level: "Easy",
      prompt: "Write `get_type_name(value)` that returns the type name as a string.",
      rules: ['Return `"int"`, `"float"`, `"str"`, `"bool"`, `"none"`, or `"unknown"`.', "Careful: `True` should give `\"bool\"`, not `\"int\"`."],
      hint: "Check `None` first, then `bool` **before** `int` — because `isinstance(True, int)` is `True`.",
      starter: `def get_type_name(value):\n    # your code here\n    pass`,
      solution: `def get_type_name(value):\n    if value is None:\n        return "none"\n    if isinstance(value, bool):\n        return "bool"\n    if isinstance(value, int):\n        return "int"\n    if isinstance(value, float):\n        return "float"\n    if isinstance(value, str):\n        return "str"\n    return "unknown"`,
      tests: [
        { call: "get_type_name(42)", expected: "'int'" },
        { call: "get_type_name(3.14)", expected: "'float'" },
        { call: "get_type_name('hi')", expected: "'str'" },
        { call: "get_type_name(True)", expected: "'bool'" },
        { call: "get_type_name(None)", expected: "'none'" },
        { call: "get_type_name([1, 2])", expected: "'unknown'" },
      ],
    },
    {
      id: "is_numeric",
      title: "is_numeric",
      level: "Easy",
      prompt: "Write `is_numeric(value)` that returns `True` for `int` and `float`, but `False` for `bool`.",
      hint: "`isinstance(value, (int, float))` is a good start — then exclude bools.",
      starter: `def is_numeric(value):\n    pass`,
      solution: `def is_numeric(value):\n    return isinstance(value, (int, float)) and not isinstance(value, bool)`,
      tests: [
        { call: "is_numeric(5)", expected: "True" },
        { call: "is_numeric(2.5)", expected: "True" },
        { call: "is_numeric(True)", expected: "False" },
        { call: "is_numeric('5')", expected: "False" },
        { call: "is_numeric(None)", expected: "False" },
      ],
    },
    {
      id: "safe_divide",
      title: "safe_divide",
      level: "Easy",
      prompt: "Write `safe_divide(a, b)` that returns `None` when `b == 0`, otherwise `a / b`.",
      hint: "Guard clause first: `if b == 0: return None`.",
      starter: `def safe_divide(a, b):\n    pass`,
      solution: `def safe_divide(a, b):\n    if b == 0:\n        return None\n    return a / b`,
      tests: [
        { call: "safe_divide(10, 2)", expected: "5.0" },
        { call: "safe_divide(1, 0)", expected: "None" },
        { call: "safe_divide(-9, 3)", expected: "-3.0" },
      ],
    },
    {
      id: "is_empty_string",
      title: "is_empty_string",
      level: "Easy",
      prompt: "Write `is_empty_string(value)` — `True` only if `value` is a string **and** empty.",
      rules: ["Return `False` for `None`, `0`, `[]`, and non-empty strings."],
      hint: "Combine an `isinstance` check with `== \"\"`.",
      starter: `def is_empty_string(value):\n    pass`,
      solution: `def is_empty_string(value):\n    return isinstance(value, str) and value == ""`,
      tests: [
        { call: "is_empty_string('')", expected: "True" },
        { call: "is_empty_string(' ')", expected: "False" },
        { call: "is_empty_string(None)", expected: "False" },
        { call: "is_empty_string([])", expected: "False" },
        { call: "is_empty_string(0)", expected: "False" },
      ],
    },
    {
      id: "normalize_input",
      title: "normalize_input",
      level: "Medium",
      prompt: "Write `normalize_input(value)`:",
      rules: [
        'If `value is None` → `"missing"`',
        "If it's a string → stripped, lowercase text",
        'If it\'s a `bool` → `"yes"` or `"no"`',
        "If it's an `int` or `float` → the number unchanged",
      ],
      hint: "Order matters: test `bool` before `int`/`float`.",
      starter: `def normalize_input(value):\n    pass`,
      solution: `def normalize_input(value):\n    if value is None:\n        return "missing"\n    if isinstance(value, str):\n        return value.strip().lower()\n    if isinstance(value, bool):\n        return "yes" if value else "no"\n    if isinstance(value, (int, float)):\n        return value\n    return value`,
      tests: [
        { call: "normalize_input(None)", expected: "'missing'" },
        { call: "normalize_input('  Hello ')", expected: "'hello'" },
        { call: "normalize_input(True)", expected: "'yes'" },
        { call: "normalize_input(False)", expected: "'no'" },
        { call: "normalize_input(0)", expected: "0" },
        { call: "normalize_input(2.5)", expected: "2.5" },
      ],
    },
    {
      id: "count_types",
      title: "count_types",
      level: "Medium",
      prompt: "Write `count_types(items)` that returns a dict counting values by type.",
      rules: ['Keys: `"int"`, `"float"`, `"str"`, `"bool"`, `"none"` — always present, even when 0.'],
      hint: "Start with `counts = {\"int\": 0, ...}` and use an `if/elif` chain with `bool` before `int`.",
      starter: `def count_types(items):\n    pass`,
      solution: `def count_types(items):\n    counts = {"int": 0, "float": 0, "str": 0, "bool": 0, "none": 0}\n    for item in items:\n        if item is None:\n            counts["none"] += 1\n        elif isinstance(item, bool):\n            counts["bool"] += 1\n        elif isinstance(item, int):\n            counts["int"] += 1\n        elif isinstance(item, float):\n            counts["float"] += 1\n        elif isinstance(item, str):\n            counts["str"] += 1\n    return counts`,
      tests: [
        { call: "count_types([1, 2.0, 'a', True, None, 3])", expected: "{'int': 2, 'float': 1, 'str': 1, 'bool': 1, 'none': 1}" },
        { call: "count_types([])", expected: "{'int': 0, 'float': 0, 'str': 0, 'bool': 0, 'none': 0}" },
        { call: "count_types([False, False, 0])", expected: "{'int': 1, 'float': 0, 'str': 0, 'bool': 2, 'none': 0}" },
      ],
    },
    {
      id: "filter_strings",
      title: "filter_strings",
      level: "Medium",
      prompt: "Write `filter_strings(values)` that returns only the string values from a mixed list, in order.",
      hint: "A list comprehension with `isinstance(v, str)` does it in one line.",
      starter: `def filter_strings(values):\n    pass`,
      solution: `def filter_strings(values):\n    return [v for v in values if isinstance(v, str)]`,
      tests: [
        { call: "filter_strings([1, 'a', None, 'b', 2.0])", expected: "['a', 'b']" },
        { call: "filter_strings([])", expected: "[]" },
        { call: "filter_strings(['', 0, False])", expected: "['']" },
      ],
    },
    {
      id: "separate_values",
      title: "separate_values",
      level: "Interview",
      prompt: "Given a mixed list, write `separate_values(items)` that returns a dict of lists:",
      rules: [
        '`"numeric"` — ints and floats (not bools)',
        '`"strings"`, `"booleans"`, and `"missing"` (the `None`s)',
      ],
      hint: "Same ordering trick: `None` → `bool` → numeric → `str`.",
      starter: `def separate_values(items):\n    pass`,
      solution: `def separate_values(items):\n    out = {"numeric": [], "strings": [], "booleans": [], "missing": []}\n    for item in items:\n        if item is None:\n            out["missing"].append(item)\n        elif isinstance(item, bool):\n            out["booleans"].append(item)\n        elif isinstance(item, (int, float)):\n            out["numeric"].append(item)\n        elif isinstance(item, str):\n            out["strings"].append(item)\n    return out`,
      tests: [
        {
          call: "separate_values([1, 'x', True, None, 2.5, False])",
          expected: "{'numeric': [1, 2.5], 'strings': ['x'], 'booleans': [True, False], 'missing': [None]}",
        },
        { call: "separate_values([])", expected: "{'numeric': [], 'strings': [], 'booleans': [], 'missing': []}" },
      ],
    },
    {
      id: "fix_process",
      title: "Fix the bug: process",
      level: "Interview",
      prompt: "This function is buggy — `process(0)` returns `\"missing\"`. Fix it so only `None` is treated as missing.",
      hint: "`not score` is `True` for `0`. What check only matches `None`?",
      starter: `def process(score=None):\n    if not score:\n        return "missing"\n    return score * 2`,
      solution: `def process(score=None):\n    if score is None:\n        return "missing"\n    return score * 2`,
      tests: [
        { call: "process()", expected: "'missing'" },
        { call: "process(0)", expected: "0" },
        { call: "process(5)", expected: "10" },
        { call: "process(None)", expected: "'missing'" },
      ],
    },
  ],

  // ───────────────────────────── interview prep
  flashcards: [
    { q: "How should you check if a value is `None`?", a: "Use `is None`, not `== None`. `None` is a singleton, so identity comparison is the clearest and most correct check." },
    { q: "When do you prefer `isinstance()` over `type()`?", a: "`isinstance()` respects inheritance, so it's preferred in application code. Use `type()` only when you need the **exact** type." },
    { q: "Why does the order of type checks matter?", a: "`bool` is a subclass of `int`, so `isinstance(True, int)` is `True`. Check `bool` before `int`." },
    { q: "Why does `0.1 + 0.2 != 0.3`?", a: "Floats are stored in binary; `0.1` and `0.2` can't be represented exactly. Compare with a tolerance or `math.isclose`." },
    { q: "Can you modify a string in place?", a: "No — strings are immutable. “Updates” create new string objects; build large strings with `\"\".join(parts)`." },
    { q: "Is falsy the same as missing?", a: "No. `0`, `\"\"`, and `False` are falsy but are real values. Missing means `None` — check it with `is None`." },
    { q: "What does `10 / 2` return? And `7 // 2`?", a: "`10 / 2` is `5.0` (true division always returns a float). `7 // 2` is `3` (floor division)." },
    { q: "Do Python ints overflow?", a: "No. Python ints are arbitrary precision — `2 ** 100` just works." },
  ],

  cheatsheet: `x = 3.14

# exact type
print(type(x))

# preferred general type check
print(isinstance(x, int))

# multiple allowed types
print(isinstance(x, (int, float)))

# correct None checks
y = None
print(y is None)
print(y is not None)

# remember:
print(isinstance(True, int))   # True
print(type(True) == int)       # False
print(0.1 + 0.2 == 0.3)        # False`,

  resources: [
    { group: "Official docs", label: "Python built-in types", href: "https://docs.python.org/3/library/stdtypes.html" },
    { group: "Official docs", label: "type()", href: "https://docs.python.org/3/library/functions.html#type" },
    { group: "Official docs", label: "isinstance()", href: "https://docs.python.org/3/library/functions.html#isinstance" },
    { group: "Tutorials", label: "Python docs tutorial", href: "https://docs.python.org/3/tutorial/" },
    { group: "Tutorials", label: "Real Python", href: "https://realpython.com/" },
    { group: "Practice", label: "HackerRank Python", href: "https://www.hackerrank.com/domains/python" },
    { group: "Practice", label: "Exercism Python", href: "https://exercism.org/tracks/python" },
    { group: "Practice", label: "Codewars", href: "https://www.codewars.com/" },
  ],
};

export default lesson;
