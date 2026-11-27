import { Cube, Factory, Gear, Hammer, UsersThree, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Python Classes — __init__, instance vs class variables, @staticmethod, @classmethod
 * Source notes: AMJ/classnotes/python-classes.md
 */
const lesson = {
  id: "classes",
  phaseId: "python-for-ml",
  title: "Python Classes",
  subtitle: "__init__, self, instance vs class variables, staticmethod vs classmethod",
  minutes: 35,
  source: "AMJ/classnotes/python-classes.md",
  why: ["PyTorch nn.Module", "custom Dataset classes", "config objects", "trainers and pipelines"],
  outcomes: [
    "Explain what `__init__` and `self` do",
    "Tell instance variables from class variables — and avoid shared mutable state",
    "Choose between `@staticmethod` and `@classmethod`",
    "Write alternative constructors that work with subclasses",
  ],

  sections: [
    {
      id: "basics",
      title: "Classes, __init__ and self",
      kicker: "Blueprints and objects",
      icon: Cube,
      blocks: [
        { type: "p", text: "A class is a blueprint; an instance is an object built from it. `__init__` sets up each new object, and `self` is that object:" },
        { type: "code", code: `class User:\n    def __init__(self, name, age):\n        self.name = name      # stored on THIS object\n        self.age = age\n\n    def greet(self):\n        return f"Hi, I'm {self.name}"\n\nu = User("Alice", 29)\nprint(u.name, u.age)\nprint(u.greet())\nprint(User.greet(u))      # what u.greet() really does` },
        { type: "callout", tone: "tip", items: ["`User(\"Alice\", 29)` creates an empty object, then calls `User.__init__(obj, \"Alice\", 29)`.", "`__init__` must return `None` — it initializes, it doesn't build.", "Call the first parameter `self` by convention."] },
      ],
    },
    {
      id: "variables",
      title: "Instance vs class variables",
      kicker: "Per object vs shared",
      icon: UsersThree,
      blocks: [
        { type: "p", text: "Instance variables (set on `self`) belong to one object. Class variables (set in the class body) are **shared** by all instances:" },
        { type: "code", code: `class Model:\n    framework = "pytorch"      # class variable — shared\n\n    def __init__(self, name):\n        self.name = name       # instance variable — per object\n\nm1, m2 = Model("cnn"), Model("resnet")\nprint(m1.name, m2.name)\nprint(m1.framework, m2.framework)\n\nModel.framework = "sklearn"\nprint(m1.framework, m2.framework)   # both see the change` },
        {
          type: "compare",
          title: "Mutable class variable",
          bad: { label: "One list for every object", code: `class Bucket:\n    items = []\n\na, b = Bucket(), Bucket()\na.items.append("x")\nprint(b.items)` },
          good: { label: "A list per object", code: `class Bucket:\n    def __init__(self):\n        self.items = []\n\na, b = Bucket(), Bucket()\na.items.append("x")\nprint(b.items)` },
          note: "Same lesson as mutable default arguments: put mutable state on `self` in `__init__`.",
        },
        {
          type: "predict",
          id: "class-list",
          code: `class A:\n    x = []\n    def __init__(self):\n        self.x.append(1)\n\na1 = A()\na2 = A()\nprint(A.x)`,
          options: ["[1]", "[1, 1]", "[]", "AttributeError"],
          answer: 1,
          explain: "`self.x` finds the **class** list (no instance `x` exists), so both objects append to the same list.",
        },
      ],
    },
    {
      id: "methods",
      title: "staticmethod vs classmethod",
      kicker: "Three kinds of methods",
      icon: Gear,
      blocks: [
        { type: "code", code: `class Demo:\n    kind = "demo"\n\n    def __init__(self, value):\n        self.value = value\n\n    def instance_hi(self):          # gets the object\n        return f"instance:{self.value}"\n\n    @classmethod\n    def class_hi(cls):              # gets the class\n        return f"class:{cls.kind}"\n\n    @staticmethod\n    def static_hi():                # gets nothing\n        return "static:hello"\n\nd = Demo(10)\nprint(d.instance_hi(), Demo.class_hi(), Demo.static_hi(), d.static_hi())` },
        {
          type: "table",
          head: ["", "`@staticmethod`", "`@classmethod`"],
          rows: [
            ["First argument", "none", "`cls`"],
            ["Knows the class?", "no", "yes"],
            ["Typical use", "utility helper", "alternative constructor / factory"],
            ["Subclass-friendly factories", "no", "yes"],
          ],
        },
        { type: "callout", tone: "interview", text: "“`staticmethod` is just a namespaced function. `classmethod` receives the class, so it's ideal for factories.”" },
      ],
    },
    {
      id: "factories",
      title: "Alternative constructors",
      kicker: "Why cls matters",
      icon: Factory,
      blocks: [
        { type: "p", text: "Because a classmethod receives the class it was called on, a factory automatically builds the right subclass:" },
        {
          type: "compare",
          bad: { label: "staticmethod — always builds User", code: `class User:\n    def __init__(self, name):\n        self.name = name\n\n    @staticmethod\n    def from_dict(data):\n        return User(data["name"])\n\nclass Admin(User):\n    pass\n\nprint(type(Admin.from_dict({"name": "Bob"})).__name__)` },
          good: { label: "classmethod — builds the caller", code: `class User:\n    def __init__(self, name):\n        self.name = name\n\n    @classmethod\n    def from_dict(cls, data):\n        return cls(data["name"])\n\nclass Admin(User):\n    pass\n\nprint(type(Admin.from_dict({"name": "Bob"})).__name__)` },
        },
        { type: "code", code: `class TrainerConfig:\n    def __init__(self, epochs, lr):\n        self.epochs, self.lr = epochs, lr\n\n    @classmethod\n    def from_dict(cls, data):\n        return cls(data.get("epochs", 10), data.get("lr", 0.001))\n\n    @staticmethod\n    def valid_lr(lr):\n        return lr > 0\n\ncfg = TrainerConfig.from_dict({"epochs": 20})\nprint(cfg.epochs, cfg.lr, TrainerConfig.valid_lr(cfg.lr))` },
      ],
    },
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Spot the bug",
      icon: Warning,
      blocks: [
        {
          type: "compare",
          title: "Forgetting self",
          bad: { label: "TypeError", code: `class Rect:\n    def __init__(self, w, h):\n        self.w, self.h = w, h\n    def area():\n        return self.w * self.h\n\nRect(2, 3).area()` },
          good: { label: "self is the first parameter", code: `class Rect:\n    def __init__(self, w, h):\n        self.w, self.h = w, h\n    def area(self):\n        return self.w * self.h\n\nprint(Rect(2, 3).area())` },
        },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Mutable class variables shared by every instance.", "Returning a value from `__init__` → `TypeError`.", "Using `staticmethod` for a factory — subclasses won't work."] },
      ],
    },
    {
      id: "ml",
      title: "Classes in ML code",
      kicker: "Where you'll see this",
      icon: Hammer,
      blocks: [
        { type: "p", text: "PyTorch models and datasets are classes that follow exactly this pattern — `__init__` stores configuration, methods use it:" },
        { type: "code", code: `class TinyDataset:\n    def __init__(self, xs, ys):\n        self.xs, self.ys = xs, ys\n\n    def __len__(self):\n        return len(self.xs)\n\n    def __getitem__(self, i):\n        return self.xs[i], self.ys[i]\n\nds = TinyDataset([1, 2, 3], [0, 1, 0])\nprint(len(ds), ds[1])` },
        { type: "callout", tone: "info", text: "`__len__` and `__getitem__` are “dunder” methods — they're the next lesson after Inheritance." },
      ],
    },
  ],

  exercises: [
    {
      id: "book",
      title: "Book",
      level: "Easy",
      prompt: "Create a `Book` class with `title` and `author`, a method `info()` returning `\"<title> by <author>\"`, and a class variable `book_type = \"paperback\"`.",
      hint: "Store both on `self` in `__init__`.",
      starter: `class Book:\n    pass`,
      solution: `class Book:\n    book_type = "paperback"\n\n    def __init__(self, title, author):\n        self.title = title\n        self.author = author\n\n    def info(self):\n        return f"{self.title} by {self.author}"`,
      tests: [
        { call: "Book('Dune', 'Herbert').info()", expected: "'Dune by Herbert'" },
        { call: "Book.book_type", expected: "'paperback'" },
        { call: "Book('A', 'B').book_type", expected: "'paperback'" },
      ],
    },
    {
      id: "rectangle",
      title: "Rectangle",
      level: "Easy",
      prompt: "Create `Rectangle(w, h)` with `area()` and `perimeter()`, plus a static method `is_square(w, h)`.",
      hint: "`@staticmethod` — no `self`.",
      starter: `class Rectangle:\n    pass`,
      solution: `class Rectangle:\n    def __init__(self, w, h):\n        self.w = w\n        self.h = h\n\n    def area(self):\n        return self.w * self.h\n\n    def perimeter(self):\n        return 2 * (self.w + self.h)\n\n    @staticmethod\n    def is_square(w, h):\n        return w == h`,
      tests: [
        { call: "Rectangle(3, 4).area()", expected: "12" },
        { call: "Rectangle(3, 4).perimeter()", expected: "14" },
        { call: "Rectangle.is_square(5, 5)", expected: "True" },
      ],
    },
    {
      id: "from_email",
      title: "User.from_email",
      level: "Medium",
      prompt: "Give `User(name, email)` a classmethod `from_email(email)` that uses the part before `@` as the name.",
      hint: "`cls(email.split(\"@\")[0], email)`",
      starter: `class User:\n    def __init__(self, name, email):\n        self.name = name\n        self.email = email\n\n    # add from_email here`,
      solution: `class User:\n    def __init__(self, name, email):\n        self.name = name\n        self.email = email\n\n    @classmethod\n    def from_email(cls, email):\n        return cls(email.split("@")[0], email)`,
      tests: [
        { call: "User.from_email('ana@site.com').name", expected: "'ana'" },
        { call: "(lambda Sub: type(Sub.from_email('b@x.io')).__name__)(type('Admin', (User,), {}))", expected: "'Admin'", label: "works for subclasses (returns Admin)" },
      ],
    },
    {
      id: "counter_class",
      title: "Counter with a creation count",
      level: "Medium",
      prompt: "Create `Counter(start=0)` with `inc()` that increments and returns the value. A class variable `created` counts how many counters exist.",
      hint: "Increase `Counter.created` (not `self.created`) inside `__init__`.",
      starter: `class Counter:\n    pass`,
      solution: `class Counter:\n    created = 0\n\n    def __init__(self, start=0):\n        self.value = start\n        Counter.created += 1\n\n    def inc(self):\n        self.value += 1\n        return self.value`,
      tests: [
        { call: "(lambda c: (c.inc(), c.inc()))(Counter())", expected: "(1, 2)" },
        { call: "(lambda before: (Counter(), Counter(5), Counter.created - before)[2])(Counter.created)", expected: "2", label: "creating two counters adds 2 to created" },
        { call: "Counter(10).inc()", expected: "11" },
      ],
    },
    {
      id: "point_from_tuple",
      title: "Point.from_tuple",
      level: "Interview",
      prompt: "Create `Point(x, y)` with an alternative constructor `from_tuple(t)` and a method `distance_to_origin()` (rounded to 2 decimals).",
      hint: "`(self.x ** 2 + self.y ** 2) ** 0.5`",
      starter: `class Point:\n    pass`,
      solution: `class Point:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\n    @classmethod\n    def from_tuple(cls, t):\n        return cls(t[0], t[1])\n\n    def distance_to_origin(self):\n        return round((self.x ** 2 + self.y ** 2) ** 0.5, 2)`,
      tests: [
        { call: "Point.from_tuple((3, 4)).distance_to_origin()", expected: "5.0" },
        { call: "(lambda p: (p.x, p.y))(Point.from_tuple((1, 2)))", expected: "(1, 2)" },
      ],
    },
  ],

  flashcards: [
    { q: "What does `__init__` do?", a: "It initializes a newly created instance — sets its attributes. It must return `None`." },
    { q: "Instance vs class variables?", a: "Instance variables live on one object (`self.x`). Class variables are defined in the class body and shared by all instances." },
    { q: "Why is a mutable class variable dangerous?", a: "Every instance shares the same object, so a change through one instance shows up in all of them." },
    { q: "`@staticmethod` vs `@classmethod`?", a: "A staticmethod receives nothing implicitly — it's a namespaced function. A classmethod receives `cls`, which makes it right for factories." },
    { q: "Why does a classmethod factory use `cls(...)`?", a: "So that calling it on a subclass builds the subclass, not the base class." },
    { q: "Can you call a static method on an instance?", a: "Yes — `obj.helper()` works, it just doesn't receive the object." },
  ],

  cheatsheet: `class C:
    shared = 0                  # class variable

    def __init__(self, x):      # initializer
        self.x = x              # instance variable

    def method(self):           # instance method
        return self.x

    @classmethod
    def from_data(cls, data):   # alternative constructor
        return cls(data["x"])

    @staticmethod
    def helper(v):              # namespaced utility
        return v * 2

c = C.from_data({"x": 5})
print(c.method(), C.helper(3), C.shared)`,

  resources: [
    { group: "Official docs", label: "Classes tutorial", href: "https://docs.python.org/3/tutorial/classes.html" },
    { group: "Tutorials", label: "Real Python — OOP in Python", href: "https://realpython.com/python3-object-oriented-programming/" },
    { group: "Tutorials", label: "Real Python — instance, class, static methods", href: "https://realpython.com/instance-class-and-static-methods-demystified/" },
  ],
};

export default lesson;
