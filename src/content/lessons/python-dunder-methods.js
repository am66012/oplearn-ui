import { Database, Hash, ListNumbers, MagicWand, TextAa, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Python Dunder Methods — __str__, __repr__, __len__, __getitem__
 * Source notes: AMJ/classnotes/python-dunder-methods.md
 */
const lesson = {
  id: "dunder-methods",
  phaseId: "python-for-ml",
  title: "Dunder Methods",
  subtitle: "__str__, __repr__, __len__, __getitem__ — make classes feel built-in",
  minutes: 30,
  source: "AMJ/classnotes/python-dunder-methods.md",
  why: ["PyTorch Dataset (__len__, __getitem__)", "printable model wrappers", "data containers", "“make this class indexable” questions"],
  outcomes: [
    "Explain how Python syntax maps to dunder methods",
    "Write a good `__repr__` (and know when `__str__` is used)",
    "Implement `__len__` and `__getitem__`, including slices",
    "Build a minimal Dataset class",
  ],

  sections: [
    {
      id: "what",
      title: "What is a dunder method?",
      kicker: "Hooks into Python syntax",
      icon: MagicWand,
      blocks: [
        { type: "p", text: "Special methods with **d**ouble **under**scores. You rarely call them yourself — you implement them, and Python calls them when you use normal syntax:" },
        { type: "table", head: ["You write", "Python calls"], rows: [["`print(obj)`, `str(obj)`", "`obj.__str__()`"], ["`repr(obj)`, showing obj in a list", "`obj.__repr__()`"], ["`len(obj)`", "`obj.__len__()`"], ["`obj[i]`, `obj[1:3]`", "`obj.__getitem__(i)`"], ["`x in obj`", "`obj.__contains__(x)`"], ["`obj == other`", "`obj.__eq__(other)`"], ["`obj()`", "`obj.__call__()`"]] },
        { type: "code", code: `class Plain:\n    pass\n\nprint(Plain())        # the default, unhelpful form\nprint(len([1, 2]), [1, 2].__len__())` },
      ],
    },
    {
      id: "str-repr",
      title: "__str__ vs __repr__",
      kicker: "For users vs for developers",
      icon: TextAa,
      blocks: [
        { type: "code", code: `class User:\n    def __init__(self, name, age):\n        self.name, self.age = name, age\n\n    def __str__(self):                 # friendly\n        return f"{self.name} ({self.age})"\n\n    def __repr__(self):                # unambiguous, like constructor code\n        return f"User(name={self.name!r}, age={self.age!r})"\n\nu = User("Alice", 29)\nprint(u)\nprint(repr(u))\nprint([u])            # containers use __repr__ for their items` },
        { type: "callout", tone: "tip", items: ["`!r` inside an f-string calls `repr()` — strings get their quotes.", "If `__str__` is missing, Python falls back to `__repr__`."] },
        {
          type: "predict",
          id: "repr-fallback",
          code: `class A:\n    def __repr__(self):\n        return "A()"\n\nprint(str(A()))\nprint([A()])`,
          options: ["<__main__.A object>\n[A()]", "A()\n[A()]", "A()\n[<__main__.A object>]", "TypeError"],
          answer: 1,
          explain: "`str()` falls back to `__repr__` when there's no `__str__`, and lists always use `__repr__` for their items.",
        },
        { type: "callout", tone: "interview", text: "“`__str__` is for users, `__repr__` is for developers. If you implement only one, implement `__repr__`.”" },
      ],
    },
    {
      id: "len",
      title: "__len__",
      kicker: "Making len() work",
      icon: Hash,
      blocks: [
        { type: "code", code: `class Batch:\n    def __init__(self, items):\n        self.items = list(items)\n\n    def __len__(self):\n        return len(self.items)\n\nprint(len(Batch([10, 20, 30])))\n\nif Batch([]):\n    print("has data")\nelse:\n    print("empty — __len__ of 0 makes it falsy")` },
        {
          type: "compare",
          title: "__len__ must return an int ≥ 0",
          bad: { label: "ValueError", code: `class Box:\n    def __len__(self):\n        return -1\n\nlen(Box())` },
          good: { label: "Non-negative int", code: `class Box:\n    def __init__(self):\n        self.items = []\n    def __len__(self):\n        return len(self.items)\n\nprint(len(Box()))` },
        },
      ],
    },
    {
      id: "getitem",
      title: "__getitem__",
      kicker: "Indexing — and slices",
      icon: ListNumbers,
      blocks: [
        { type: "p", text: "`obj[key]` calls `__getitem__(key)`. For `obj[1:3]`, Python passes a **`slice` object**, not two numbers — delegating to a list handles both:" },
        { type: "code", code: `class Batch:\n    def __init__(self, items):\n        self.items = list(items)\n\n    def __getitem__(self, index):\n        print("got:", type(index).__name__, index)\n        return self.items[index]\n\nb = Batch(["a", "b", "c", "d"])\nprint(b[0])\nprint(b[-1])\nprint(b[1:3])` },
        { type: "callout", tone: "tip", text: "Bonus: with `__getitem__` (and no `__iter__`), a `for` loop also works — Python calls it with 0, 1, 2… until `IndexError`." },
      ],
    },
    {
      id: "dataset",
      title: "A tiny Dataset",
      kicker: "The PyTorch pattern",
      icon: Database,
      blocks: [
        { type: "p", text: "A PyTorch `Dataset` is basically `__len__` + `__getitem__`. This is the whole idea:" },
        { type: "code", code: `class Dataset:\n    def __init__(self, rows):\n        self.rows = rows\n\n    def __len__(self):\n        return len(self.rows)\n\n    def __getitem__(self, idx):\n        row = self.rows[idx]\n        return row["x"], row["y"]\n\n    def __repr__(self):\n        return f"Dataset(n={len(self)})"\n\nds = Dataset([{"x": [1, 2], "y": 0}, {"x": [3, 4], "y": 1}])\nprint(ds, len(ds), ds[1])\nfor x, y in ds:\n    print(x, y)` },
      ],
    },
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Recap",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Calling dunders directly — prefer `len(obj)`, `str(obj)`, `obj[i]`.", "`__len__` returning a float or a negative number.", "Implementing only `__str__` — lists and debuggers use `__repr__`.", "Assuming `__getitem__` only receives ints — it can get a `slice`.", "Side effects inside `__getitem__` — indexing should be a read."] },
      ],
    },
  ],

  exercises: [
    {
      id: "point_repr",
      title: "Point with __repr__ and __str__",
      level: "Easy",
      prompt: "Create `Point(x, y)` where `repr()` gives `Point(x=1, y=2)` and `str()` gives `(1, 2)`.",
      hint: "`f\"Point(x={self.x!r}, y={self.y!r})\"`",
      starter: `class Point:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y`,
      solution: `class Point:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\n    def __repr__(self):\n        return f"Point(x={self.x!r}, y={self.y!r})"\n\n    def __str__(self):\n        return f"({self.x}, {self.y})"`,
      tests: [
        { call: "repr(Point(1, 2))", expected: "'Point(x=1, y=2)'" },
        { call: "str(Point(1, 2))", expected: "'(1, 2)'" },
        { call: "repr([Point(3, 4)])", expected: "'[Point(x=3, y=4)]'" },
      ],
    },
    {
      id: "word_list",
      title: "WordList",
      level: "Easy",
      prompt: "Create `WordList(text)` that splits the text into words; `len()` returns the word count and `wl[i]` returns a word.",
      hint: "Store `text.split()` and delegate.",
      starter: `class WordList:\n    pass`,
      solution: `class WordList:\n    def __init__(self, text):\n        self.words = text.split()\n\n    def __len__(self):\n        return len(self.words)\n\n    def __getitem__(self, i):\n        return self.words[i]`,
      tests: [
        { call: "len(WordList('the quick brown fox'))", expected: "4" },
        { call: "WordList('the quick brown fox')[1]", expected: "'quick'" },
        { call: "WordList('a b c d')[1:3]", expected: "['b', 'c']" },
      ],
    },
    {
      id: "stack",
      title: "Stack",
      level: "Medium",
      prompt: "Create `Stack` with `push(item)`, `pop()`, `__len__`, and `__repr__` returning `Stack([...])`.",
      hint: "Keep a list in `self._items`.",
      starter: `class Stack:\n    pass`,
      solution: `class Stack:\n    def __init__(self):\n        self._items = []\n\n    def push(self, item):\n        self._items.append(item)\n\n    def pop(self):\n        return self._items.pop()\n\n    def __len__(self):\n        return len(self._items)\n\n    def __repr__(self):\n        return f"Stack({self._items!r})"`,
      tests: [
        { call: "(lambda s: (s.push(1), s.push(2), s.pop(), len(s), repr(s))[2:])(Stack())", expected: "(2, 1, 'Stack([1])')" },
        { call: "bool(Stack())", expected: "False", label: "an empty Stack is falsy" },
      ],
    },
    {
      id: "dataset",
      title: "Dataset",
      level: "Interview",
      prompt: "Implement `Dataset(rows)` where each row is `{\"x\": ..., \"y\": ...}`: `len(ds)` is the row count and `ds[i]` returns `(x, y)`.",
      hint: "`row = self.rows[idx]; return row[\"x\"], row[\"y\"]`",
      starter: `class Dataset:\n    pass`,
      solution: `class Dataset:\n    def __init__(self, rows):\n        self.rows = rows\n\n    def __len__(self):\n        return len(self.rows)\n\n    def __getitem__(self, idx):\n        row = self.rows[idx]\n        return row["x"], row["y"]`,
      tests: [
        { call: "len(Dataset([{'x': [1, 2], 'y': 0}, {'x': [3, 4], 'y': 1}]))", expected: "2" },
        { call: "Dataset([{'x': [1, 2], 'y': 0}, {'x': [3, 4], 'y': 1}])[1]", expected: "([3, 4], 1)" },
        { call: "list(Dataset([{'x': 1, 'y': 0}, {'x': 2, 'y': 1}]))", expected: "[(1, 0), (2, 1)]", label: "iterable via __getitem__" },
      ],
    },
    {
      id: "bag_contains",
      title: "Bag with __contains__ and __eq__",
      level: "Interview",
      prompt: "Create `Bag(items)` supporting `x in bag` and equality: two bags are equal when they hold the same items regardless of order.",
      hint: "`__eq__` can compare `sorted(...)` lists — return `NotImplemented` for non-Bags.",
      starter: `class Bag:\n    pass`,
      solution: `class Bag:\n    def __init__(self, items):\n        self.items = list(items)\n\n    def __contains__(self, item):\n        return item in self.items\n\n    def __eq__(self, other):\n        if not isinstance(other, Bag):\n            return NotImplemented\n        return sorted(self.items) == sorted(other.items)`,
      tests: [
        { call: "'a' in Bag(['a', 'b'])", expected: "True" },
        { call: "Bag([2, 1]) == Bag([1, 2])", expected: "True" },
        { call: "Bag([1]) == Bag([1, 1])", expected: "False" },
      ],
    },
  ],

  flashcards: [
    { q: "What is a dunder method?", a: "A special `__name__` method Python calls automatically for built-in syntax — `len(obj)` calls `__len__`, `obj[i]` calls `__getitem__`." },
    { q: "`__str__` vs `__repr__`?", a: "`__str__` is the friendly, user-facing string; `__repr__` is the unambiguous developer string, ideally valid constructor code." },
    { q: "What if `__str__` is missing?", a: "Python falls back to `__repr__`. Implement `__repr__` first." },
    { q: "What does `dataset[2:5]` pass to `__getitem__`?", a: "A `slice(2, 5, None)` object." },
    { q: "Why do PyTorch datasets implement `__len__` and `__getitem__`?", a: "The DataLoader uses `len()` to know the size and indexing to fetch individual samples." },
    { q: "What must `__len__` return?", a: "A non-negative integer; anything else raises an error." },
  ],

  cheatsheet: `class Bag:
    def __init__(self, items):
        self.items = list(items)
    def __len__(self):
        return len(self.items)
    def __getitem__(self, index):      # int or slice
        return self.items[index]
    def __repr__(self):                # developers
        return f"Bag({self.items!r})"
    def __str__(self):                 # users
        return f"Bag with {len(self)} items"

b = Bag("abc")
print(len(b), b[0], b[1:], repr(b), str(b))`,

  resources: [
    { group: "Official docs", label: "Python data model", href: "https://docs.python.org/3/reference/datamodel.html" },
    { group: "Tutorials", label: "Real Python — magic methods", href: "https://realpython.com/python-magic-methods/" },
    { group: "Official docs", label: "PyTorch Dataset", href: "https://pytorch.org/docs/stable/data.html#torch.utils.data.Dataset" },
  ],
};

export default lesson;
