import { Factory, Lock, Stack, Timer, TreeStructure, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Python Closures and Nested Functions
 * Source notes: AMJ/classnotes/python-closures.md
 */
const lesson = {
  id: "closures",
  phaseId: "python-for-ml",
  title: "Closures",
  subtitle: "nested functions, LEGB scope, nonlocal, and the late-binding trap",
  minutes: 30,
  source: "AMJ/classnotes/python-closures.md",
  why: ["the foundation of decorators", "callback and function factories", "delayed configuration in ML pipelines", "scope questions in interviews"],
  outcomes: [
    "Explain the LEGB lookup order",
    "Define a closure and show what it remembers",
    "Use `nonlocal` to update enclosing state",
    "Spot and fix late binding in loops",
  ],

  sections: [
    {
      id: "nested",
      title: "Nested functions & LEGB",
      kicker: "Where Python looks up names",
      icon: TreeStructure,
      blocks: [
        { type: "p", text: "A function can be defined inside another one. When Python looks up a name it searches **L**ocal → **E**nclosing → **G**lobal → **B**uilt-in, and stops at the first match:" },
        { type: "code", code: `x = "global"\n\ndef outer():\n    x = "enclosing"\n\n    def inner():\n        x = "local"\n        print(x)\n\n    inner()\n    print(x)\n\nouter()\nprint(x)` },
        { type: "callout", tone: "tip", text: "Nesting hides helper logic and keeps related behavior together — and it's what makes closures possible." },
      ],
    },
    {
      id: "closure",
      title: "What is a closure?",
      kicker: "Functions that remember",
      icon: Lock,
      blocks: [
        { type: "p", text: "A closure is a nested function that **remembers values from its enclosing scope**, even after the outer function has returned:" },
        { type: "code", code: `def make_multiplier(n):\n    def multiply(x):\n        return x * n      # n comes from the enclosing scope\n    return multiply\n\ndouble = make_multiplier(2)\ntriple = make_multiplier(3)\nprint(double(5), triple(5))\n\nprint(double.__closure__[0].cell_contents)   # the remembered n` },
        { type: "callout", tone: "interview", text: "“A closure is a nested function that remembers enclosing-scope variables. That's what makes function factories and decorators work.”" },
      ],
    },
    {
      id: "nonlocal",
      title: "nonlocal",
      kicker: "Updating remembered state",
      icon: Stack,
      blocks: [
        { type: "p", text: "Reading an enclosing variable just works. **Reassigning** it needs `nonlocal` — otherwise Python creates a new local variable. Step through a counter:" },
        {
          type: "widget",
          name: "trace-lab",
          props: {
            title: "A counter that remembers",
            code: `def make_counter():\n    count = 0\n\n    def counter():\n        nonlocal count\n        count += 1\n        return count\n\n    return counter\n\nc = make_counter()\nprint(c())\nprint(c())`,
            scenarios: [
              {
                label: "run",
                steps: [
                  { lines: [11], note: "Call `make_counter()`." },
                  { lines: [2], note: "`count = 0` is created in `make_counter`'s scope." },
                  { lines: [4], note: "`def counter` **defines** the inner function — it doesn't run yet." },
                  { lines: [9], note: "`make_counter` returns `counter` and finishes… but `count` lives on inside the closure." },
                  { lines: [11], note: "`c` now refers to `counter`, which remembers `count = 0`." },
                  { lines: [12, 4], note: "`c()` runs the inner function." },
                  { lines: [5, 6], note: "`nonlocal count` lets it **reassign** the enclosing variable: `count` becomes `1`." },
                  { lines: [7, 12], note: "Returns `1`, which is printed.", out: "1" },
                  { lines: [13, 6], note: "Second call: the same remembered `count` goes from `1` to `2`." },
                  { lines: [7, 13], note: "Returns `2`. State persisted between calls — no class needed.", out: "2" },
                ],
              },
            ],
          },
        },
        {
          type: "compare",
          title: "Forgetting nonlocal",
          bad: { label: "UnboundLocalError", code: `def make_counter():\n    count = 0\n    def counter():\n        count += 1     # assignment makes count local\n        return count\n    return counter\n\nmake_counter()()` },
          good: { label: "With nonlocal", code: `def make_counter():\n    count = 0\n    def counter():\n        nonlocal count\n        count += 1\n        return count\n    return counter\n\nc = make_counter()\nprint(c(), c(), c())` },
        },
        { type: "table", head: ["Keyword", "Affects"], rows: [["`global`", "a module-level variable"], ["`nonlocal`", "the nearest enclosing function's variable"]] },
      ],
    },
    {
      id: "factories",
      title: "Closures in practice",
      kicker: "Factories and closures vs classes",
      icon: Factory,
      blocks: [
        { type: "code", code: `def make_trainer(lr):\n    def train(epochs):\n        return f"training with lr={lr}, epochs={epochs}"\n    return train\n\ntrain_fast = make_trainer(0.01)\nprint(train_fast(10))\n\ndef power_of(exp):\n    return lambda base: base ** exp\n\nsquare, cube = power_of(2), power_of(3)\nprint(square(4), cube(3))` },
        {
          type: "compare",
          title: "Closure vs class",
          bad: { label: "Closure — small, one behavior", code: `def make_adder(n):\n    return lambda x: x + n\n\nadd5 = make_adder(5)\nprint(add5(10))` },
          good: { label: "Class — richer state, many methods", code: `class Adder:\n    def __init__(self, n):\n        self.n = n\n    def __call__(self, x):\n        return x + self.n\n\nadd5 = Adder(5)\nprint(add5(10))` },
          note: "Neither is wrong: use a closure for a small “call me” factory, a class when state or behavior grows.",
        },
      ],
    },
    {
      id: "late-binding",
      title: "The late-binding trap",
      kicker: "A classic interview question",
      icon: Timer,
      blocks: [
        {
          type: "predict",
          id: "late-binding",
          code: `funcs = []\nfor i in range(3):\n    funcs.append(lambda: i)\n\nprint([f() for f in funcs])`,
          options: ["[0, 1, 2]", "[2, 2, 2]", "[3, 3, 3]", "NameError"],
          answer: 1,
          explain: "Closures capture the **variable** `i`, not its value at that moment. When the lambdas finally run, the loop is over and `i` is `2`.",
        },
        {
          type: "compare",
          bad: { label: "All see the final i", code: `funcs = [lambda: i for i in range(3)]\nprint([f() for f in funcs])` },
          good: { label: "Bind the value now", code: `funcs = [lambda i=i: i for i in range(3)]\nprint([f() for f in funcs])` },
          note: "A default argument is evaluated when the lambda is **created**, so `i=i` freezes each value.",
        },
      ],
    },
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Recap",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["A nested function is only a closure if it captures enclosing variables and is used later.", "Reassigning an enclosing variable needs `nonlocal`.", "Lambdas created in a loop all share the loop variable."] },
        { type: "p", text: "Preview: a decorator is just a closure that remembers the function it wraps:" },
        { type: "code", code: `def logger(fn):\n    def wrapper(*args, **kwargs):\n        print(f"calling {fn.__name__}")\n        return fn(*args, **kwargs)\n    return wrapper\n\n@logger\ndef add(a, b):\n    return a + b\n\nprint(add(2, 3))` },
      ],
    },
  ],

  exercises: [
    {
      id: "make_adder",
      title: "make_adder",
      level: "Easy",
      prompt: "Write `make_adder(n)` that returns a function adding `n` to its input.",
      hint: "Define `add(x)` inside and return it (or return a lambda).",
      starter: `def make_adder(n):\n    pass`,
      solution: `def make_adder(n):\n    def add(x):\n        return x + n\n    return add`,
      tests: [
        { call: "make_adder(5)(10)", expected: "15" },
        { call: "(lambda a: (a(1), a(2)))(make_adder(100))", expected: "(101, 102)", label: "the same adder reused" },
      ],
    },
    {
      id: "make_greeter",
      title: "make_greeter",
      level: "Easy",
      prompt: "Write `make_greeter(name)` returning a function that returns `\"Hello, <name>\"`.",
      hint: "The inner function takes no arguments.",
      starter: `def make_greeter(name):\n    pass`,
      solution: `def make_greeter(name):\n    def greet():\n        return f"Hello, {name}"\n    return greet`,
      tests: [{ call: "make_greeter('Alice')()", expected: "'Hello, Alice'" }],
    },
    {
      id: "make_counter",
      title: "make_counter",
      level: "Medium",
      prompt: "Write `make_counter(start=0)` returning a function that increments and returns a count each call.",
      hint: "`nonlocal count` inside the inner function.",
      starter: `def make_counter(start=0):\n    pass`,
      solution: `def make_counter(start=0):\n    count = start\n    def counter():\n        nonlocal count\n        count += 1\n        return count\n    return counter`,
      tests: [
        { call: "(lambda c: (c(), c(), c()))(make_counter())", expected: "(1, 2, 3)" },
        { call: "(lambda c: c())(make_counter(10))", expected: "11" },
        { call: "(lambda a, b: (a(), a(), b()))(make_counter(), make_counter())", expected: "(1, 2, 1)", label: "two counters keep separate counts" },
      ],
    },
    {
      id: "fix_late_binding",
      title: "Fix the bug: make_funcs",
      level: "Medium",
      prompt: "`make_funcs(3)` should return functions that return `0`, `1`, `2` — but they all return `2`. Fix it.",
      hint: "Freeze the current value with a default argument: `lambda i=i: i`.",
      starter: `def make_funcs(n):\n    return [lambda: i for i in range(n)]`,
      solution: `def make_funcs(n):\n    return [lambda i=i: i for i in range(n)]`,
      tests: [{ call: "[f() for f in make_funcs(3)]", expected: "[0, 1, 2]" }],
    },
    {
      id: "compose",
      title: "compose",
      level: "Interview",
      prompt: "Write `compose(f, g)` returning a function `h` where `h(x) == f(g(x))`.",
      hint: "The inner function closes over both `f` and `g`.",
      starter: `def compose(f, g):\n    pass`,
      solution: `def compose(f, g):\n    def h(x):\n        return f(g(x))\n    return h`,
      tests: [
        { call: "compose(lambda x: x + 1, lambda x: x * 2)(5)", expected: "11" },
        { call: "compose(str, abs)(-7)", expected: "'7'" },
      ],
    },
    {
      id: "once",
      title: "once",
      level: "Interview",
      prompt: "Write `once(fn)` returning a function that runs `fn` only on the **first** call and returns that first result on every later call.",
      hint: "Remember `called` and `result` with `nonlocal`.",
      starter: `def once(fn):\n    pass`,
      solution: `def once(fn):\n    called = False\n    result = None\n    def wrapper(*args, **kwargs):\n        nonlocal called, result\n        if not called:\n            result = fn(*args, **kwargs)\n            called = True\n        return result\n    return wrapper`,
      tests: [
        { call: "(lambda f: (f(2), f(10)))(once(lambda x: x * 3))", expected: "(6, 6)" },
        { call: "(lambda log: (lambda f: (f(), f(), len(log)))(once(lambda: log.append(1))))([])", expected: "(None, None, 1)", label: "fn really runs only once" },
      ],
    },
  ],

  flashcards: [
    { q: "What is a closure?", a: "A nested function that remembers variables from its enclosing scope, even after the outer function has returned." },
    { q: "What is the LEGB rule?", a: "Name lookup order: Local → Enclosing → Global → Built-in." },
    { q: "When do you need `nonlocal`?", a: "When a nested function **reassigns** an enclosing variable. Reading it doesn't need anything." },
    { q: "`global` vs `nonlocal`?", a: "`global` targets a module-level name; `nonlocal` targets the nearest enclosing function's name." },
    { q: "Why does `[lambda: i for i in range(3)]` return 2 every time?", a: "Late binding: each lambda looks up `i` when called, after the loop has ended. Fix with `lambda i=i: i`." },
    { q: "How do closures relate to decorators?", a: "A decorator returns a wrapper function that closes over the original function." },
  ],

  cheatsheet: `def outer(n):
    def inner(x):
        return x + n        # remembers n
    return inner

f = outer(10)
print(f(5))

def make_counter():
    c = 0
    def inc():
        nonlocal c          # reassign enclosing var
        c += 1
        return c
    return inc

inc = make_counter()
print(inc(), inc())

funcs = [lambda i=i: i for i in range(3)]   # avoid late binding
print([g() for g in funcs])`,

  resources: [
    { group: "Tutorials", label: "Real Python — Scope and the LEGB rule", href: "https://realpython.com/python-scope-legb-rule/" },
    { group: "Tutorials", label: "Real Python — Inner functions", href: "https://realpython.com/inner-functions-what-are-they-good-for/" },
    { group: "Official docs", label: "Programming FAQ — UnboundLocalError", href: "https://docs.python.org/3/faq/programming.html#why-am-i-getting-an-unboundlocalerror-when-the-variable-has-a-value" },
  ],
};

export default lesson;
