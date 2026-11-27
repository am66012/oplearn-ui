import { Asterisk, BracketsCurly, ListNumbers, PlugsConnected, Tag, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Python Functions — positional, keyword, default, *args, **kwargs
 * Source notes: AMJ/classnotes/python-functions.md
 */
const lesson = {
  id: "functions",
  phaseId: "python-for-ml",
  title: "Python Functions",
  subtitle: "positional, keyword, defaults, *args and **kwargs",
  minutes: 35,
  source: "AMJ/classnotes/python-functions.md",
  why: ["reusable utilities", "configuring training functions", "wrapping library APIs", "clean interfaces in pipelines"],
  outcomes: [
    "Match arguments by position and by name",
    "Avoid the mutable-default-argument bug",
    "Explain `*args` (tuple) and `**kwargs` (dict) — and unpack with `*` / `**`",
    "Use keyword-only parameters with a bare `*`",
  ],

  sections: [
    {
      id: "positional-keyword",
      title: "Positional & keyword",
      kicker: "Matching by order or by name",
      icon: ListNumbers,
      blocks: [
        { type: "p", text: "**Positional** arguments are matched by order; **keyword** arguments by parameter name. Keyword calls are clearer when a function has several parameters:" },
        { type: "code", code: `def greet(name, city):\n    return f"{name} from {city}"\n\nprint(greet("Alice", "NYC"))\nprint(greet("NYC", "Alice"))            # order matters — probably wrong!\nprint(greet(city="NYC", name="Alice"))  # by name — order doesn't matter` },
        {
          type: "compare",
          title: "Mixing positional and keyword",
          bad: { label: "Keyword first → SyntaxError", code: `def train(model, epochs, lr):\n    return f"{model}, epochs={epochs}, lr={lr}"\n\nprint(train(epochs=10, "resnet", lr=0.001))` },
          good: { label: "Positional first", code: `def train(model, epochs, lr):\n    return f"{model}, epochs={epochs}, lr={lr}"\n\nprint(train("resnet", epochs=10, lr=0.001))` },
          note: "You can mix them, but positional arguments must come **before** keyword arguments.",
        },
      ],
    },
    {
      id: "defaults",
      title: "Default arguments",
      kicker: "…and the mutable-default trap",
      icon: Tag,
      blocks: [
        { type: "code", code: `def greet(name, city="Unknown"):\n    return f"{name} from {city}"\n\nprint(greet("Alice"))\nprint(greet("Alice", "London"))` },
        { type: "callout", tone: "tip", items: ["Defaults must come after non-default parameters.", "Defaults are evaluated **once** — when the function is defined, not on each call."] },
        { type: "p", text: "That second rule causes one of the most famous Python bugs:" },
        {
          type: "compare",
          title: "Mutable default argument",
          bad: { label: "Shared list across calls", code: `def add_item(item, bucket=[]):\n    bucket.append(item)\n    return bucket\n\nprint(add_item("a"))\nprint(add_item("b"))   # surprise!` },
          good: { label: "Fresh list each call", code: `def add_item(item, bucket=None):\n    if bucket is None:\n        bucket = []\n    bucket.append(item)\n    return bucket\n\nprint(add_item("a"))\nprint(add_item("b"))` },
          note: "The `[]` is created once and reused forever. Use `None` as the default and create the list inside.",
        },
        { type: "callout", tone: "interview", text: "“Never use mutable defaults like `[]` or `{}`. Use `None` and create the object inside the function.”" },
      ],
    },
    {
      id: "args-kwargs",
      title: "*args and **kwargs",
      kicker: "Any number of arguments",
      icon: Asterisk,
      blocks: [
        { type: "p", text: "`*args` collects extra positional arguments into a **tuple**. `**kwargs` collects extra keyword arguments into a **dict**:" },
        { type: "code", code: `def add_all(*args):\n    print(type(args).__name__, args)\n    return sum(args)\n\nprint(add_all(1, 2, 3))\n\ndef build_user(**kwargs):\n    print(type(kwargs).__name__, kwargs)\n\nbuild_user(name="Alice", age=29)` },
        { type: "p", text: "The same symbols **unpack** at the call site — a tuple with `*`, a dict with `**`:" },
        { type: "code", code: `def greet(name, city):\n    return f"{name} from {city}"\n\npair = ("Alice", "NYC")\nopts = {"name": "Bob", "city": "Paris"}\nprint(greet(*pair))\nprint(greet(**opts))` },
        { type: "code", code: `def train_model(name, **kwargs):\n    epochs = kwargs.get("epochs", 10)\n    lr = kwargs.get("lr", 0.001)\n    return f"{name}: epochs={epochs}, lr={lr}"\n\nprint(train_model("cnn", epochs=20, lr=0.01))\nprint(train_model("mlp"))` },
      ],
    },
    {
      id: "binding",
      title: "How arguments bind",
      kicker: "Signature order and keyword-only",
      icon: PlugsConnected,
      blocks: [
        { type: "p", text: "Python enforces this parameter order: **normal params → `*args` (or a bare `*`) → keyword-only params → `**kwargs`**. Try calls against different signatures — including ones that fail:" },
        { type: "widget", name: "arg-binder" },
        { type: "p", text: "A bare `*` forces everything after it to be passed by name — great for config flags you never want passed by accident:" },
        { type: "code", code: `def train(model, *, epochs=10, lr=0.001):\n    return model, epochs, lr\n\nprint(train("resnet", epochs=20))\nprint(train("resnet", 20))     # TypeError: positional not allowed` },
        {
          type: "predict",
          id: "fn-bind",
          code: `def f(a, b=2, *args, **kwargs):\n    return a, b, args, kwargs\n\nprint(f(1, 3, 4, 5, x=9))`,
          options: ["(1, 2, (3, 4, 5), {'x': 9})", "(1, 3, (4, 5), {'x': 9})", "(1, 3, [4, 5], {'x': 9})", "TypeError"],
          answer: 1,
          explain: "`1 → a`, `3 → b` (overrides the default), the rest of the positionals `(4, 5)` go to `args` as a **tuple**, and `x=9` lands in `kwargs`.",
        },
      ],
    },
    {
      id: "full-example",
      title: "Putting it together",
      kicker: "A realistic signature",
      icon: BracketsCurly,
      blocks: [
        { type: "code", code: `def create_experiment(name, framework="pytorch", *tags, **config):\n    return {"name": name, "framework": framework, "tags": tags, "config": config}\n\nprint(create_experiment("churn-v1", "sklearn", "tabular", "baseline", lr=0.1, max_depth=5))` },
        { type: "table", head: ["Parameter", "Collects", "Type"], rows: [["`name`", "first positional", "any"], ["`framework`", "second positional (or default)", "any"], ["`*tags`", "remaining positionals", "tuple"], ["`**config`", "remaining keywords", "dict"]] },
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
          id: "fn-multiple",
          code: `def f(a, b):\n    return a + b\n\nprint(f(1, a=2))`,
          options: ["3", "TypeError: multiple values for argument 'a'", "SyntaxError", "None"],
          answer: 1,
          explain: "`1` already filled `a` by position, then `a=2` tries to fill it again.",
        },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Mutable default arguments.", "`*args` is a **tuple**, not a list.", "A keyword argument before a positional one → `SyntaxError`.", "Passing the same parameter twice → `TypeError`."] },
      ],
    },
  ],

  exercises: [
    {
      id: "multiply_all",
      title: "multiply_all",
      level: "Easy",
      prompt: "Write `multiply_all(*nums)` that returns the product of all numbers (1 when none are given).",
      hint: "Start with `result = 1` and multiply in a loop.",
      starter: `def multiply_all(*nums):\n    pass`,
      solution: `def multiply_all(*nums):\n    result = 1\n    for n in nums:\n        result *= n\n    return result`,
      tests: [
        { call: "multiply_all(2, 3, 4)", expected: "24" },
        { call: "multiply_all()", expected: "1" },
        { call: "multiply_all(5)", expected: "5" },
      ],
    },
    {
      id: "introduce",
      title: "introduce",
      level: "Easy",
      prompt: "Write `introduce(name, age=18)` returning `\"<name> is <age>\"`.",
      hint: "An f-string: `f\"{name} is {age}\"`.",
      starter: `def introduce(name, age=18):\n    pass`,
      solution: `def introduce(name, age=18):\n    return f"{name} is {age}"`,
      tests: [
        { call: "introduce('Ana')", expected: "'Ana is 18'" },
        { call: "introduce('Ben', 30)", expected: "'Ben is 30'" },
        { call: "introduce(age=25, name='Cy')", expected: "'Cy is 25'" },
      ],
    },
    {
      id: "format_user",
      title: "format_user",
      level: "Medium",
      prompt: "Write `format_user(name, city, **extra)` returning a dict with `name`, `city`, plus any extra fields.",
      hint: "Build `{\"name\": name, \"city\": city}` then `.update(extra)`.",
      starter: `def format_user(name, city, **extra):\n    pass`,
      solution: `def format_user(name, city, **extra):\n    data = {"name": name, "city": city}\n    data.update(extra)\n    return data`,
      tests: [
        { call: "format_user('Ana', 'Pune', age=30)", expected: "{'name': 'Ana', 'city': 'Pune', 'age': 30}" },
        { call: "format_user('Ben', 'Oslo')", expected: "{'name': 'Ben', 'city': 'Oslo'}" },
      ],
    },
    {
      id: "sum_scores",
      title: "sum_scores",
      level: "Medium",
      prompt: "Write `sum_scores(*scores, bonus=0)` that sums the scores and adds a **keyword-only** `bonus`.",
      hint: "Anything after `*scores` is automatically keyword-only.",
      starter: `def sum_scores(*scores, bonus=0):\n    pass`,
      solution: `def sum_scores(*scores, bonus=0):\n    return sum(scores) + bonus`,
      tests: [
        { call: "sum_scores(10, 20, 30)", expected: "60" },
        { call: "sum_scores(10, 20, bonus=5)", expected: "35" },
        { call: "sum_scores()", expected: "0" },
      ],
    },
    {
      id: "configure",
      title: "configure",
      level: "Interview",
      prompt: "Write `configure(**options)` returning a config dict with defaults `epochs=10` and `lr=0.001`, overridden by any options passed.",
      hint: "Start from the defaults dict, then `update(options)`.",
      starter: `def configure(**options):\n    pass`,
      solution: `def configure(**options):\n    config = {"epochs": 10, "lr": 0.001}\n    config.update(options)\n    return config`,
      tests: [
        { call: "configure()", expected: "{'epochs': 10, 'lr': 0.001}" },
        { call: "configure(lr=0.1, dropout=0.5)", expected: "{'epochs': 10, 'lr': 0.1, 'dropout': 0.5}" },
      ],
    },
    {
      id: "append_metric",
      title: "Fix the bug: append_metric",
      level: "Interview",
      prompt: "Calling `append_metric(1)` then `append_metric(2)` returns `[1, 2]` the second time. Fix it so each call without `history` starts fresh.",
      hint: "Default to `None`, then create the list inside.",
      starter: `def append_metric(value, history=[]):\n    history.append(value)\n    return history`,
      solution: `def append_metric(value, history=None):\n    if history is None:\n        history = []\n    history.append(value)\n    return history`,
      tests: [
        { call: "(append_metric(1), append_metric(2))[1]", expected: "[2]", label: "second call without history → [2]" },
        { call: "append_metric(3, [1, 2])", expected: "[1, 2, 3]" },
      ],
    },
  ],

  flashcards: [
    { q: "Positional vs keyword arguments?", a: "Positional arguments match by order; keyword arguments match by parameter name." },
    { q: "Why are mutable default arguments dangerous?", a: "Defaults are evaluated once at definition time, so a default `[]` is shared across every call. Use `None` and create it inside." },
    { q: "What type is `args` in `def f(*args)`?", a: "A **tuple** of the extra positional values." },
    { q: "What type is `kwargs` in `def f(**kwargs)`?", a: "A **dict** of the extra keyword values." },
    { q: "What does the bare `*` do in `def train(model, *, epochs=10)`?", a: "Everything after it is keyword-only — `train(\"m\", 20)` raises `TypeError`; you must write `epochs=20`." },
    { q: "`greet(*data)` vs `greet(**data)`?", a: "`*data` unpacks a sequence into positional arguments; `**data` unpacks a dict into keyword arguments." },
  ],

  cheatsheet: `def f(a, b=10, *args, **kwargs):
    return a, b, args, kwargs

print(f(1))
print(f(1, 2, 3, 4, x=5))

vals = (1, 2)
print(f(*vals))           # unpack a tuple

opts = {"b": 20}
print(f(1, **opts))       # unpack a dict

def train(model, *, epochs=10):   # keyword-only
    return model, epochs
print(train("cnn", epochs=3))`,

  resources: [
    { group: "Official docs", label: "Defining functions", href: "https://docs.python.org/3/tutorial/controlflow.html#defining-functions" },
    { group: "Tutorials", label: "Real Python — *args and **kwargs", href: "https://realpython.com/python-kwargs-and-args/" },
  ],
};

export default lesson;
