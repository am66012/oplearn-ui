import { Gift, IdentificationCard, Sliders, Stack, Timer, Warning, Wrench } from "@phosphor-icons/react";

/**
 * Lesson: Python Decorators — wrappers and @decorator
 * Source notes: AMJ/classnotes/python-decorators.md
 */
const DEC_CODE = `def dec(fn):
    print("decorate", fn.__name__)
    def wrapper(*args, **kwargs):
        print("call")
        return fn(*args, **kwargs)
    return wrapper

@dec
def add(a, b):
    return a + b

print("defined")
print(add(1, 2))`;

const lesson = {
  id: "decorators",
  phaseId: "python-for-ml",
  title: "Decorators",
  subtitle: "wrapping functions with @ — timing, logging, caching",
  minutes: 35,
  source: "AMJ/classnotes/python-decorators.md",
  why: ["logging and timing", "auth checks and caching", "@torch.no_grad()", "@dataclass, @property"],
  outcomes: [
    "Explain that `@dec` means `fn = dec(fn)` — at definition time",
    "Write a timing decorator with `functools.wraps`",
    "Write a decorator that takes arguments (three levels)",
    "Predict the order of stacked decorators",
  ],

  sections: [
    {
      id: "idea",
      title: "The idea",
      kicker: "A function that wraps a function",
      icon: Gift,
      blocks: [
        { type: "p", text: "A decorator takes a function and returns a **new** function that adds behavior around it. It's a closure — the wrapper remembers `fn`:" },
        { type: "code", code: `def shout(fn):\n    def wrapper(*args, **kwargs):\n        result = fn(*args, **kwargs)\n        return str(result).upper()\n    return wrapper\n\ndef greet(name):\n    return f"hello {name}"\n\ngreet = shout(greet)         # decorate by hand\nprint(greet("alice"))` },
        {
          type: "compare",
          title: "@ is just shorthand",
          bad: { label: "By hand", code: `def shout(fn):\n    def wrapper(*args, **kwargs):\n        return str(fn(*args, **kwargs)).upper()\n    return wrapper\n\ndef greet(name):\n    return f"hello {name}"\ngreet = shout(greet)\nprint(greet("bob"))` },
          good: { label: "With @", code: `def shout(fn):\n    def wrapper(*args, **kwargs):\n        return str(fn(*args, **kwargs)).upper()\n    return wrapper\n\n@shout\ndef greet(name):\n    return f"hello {name}"\nprint(greet("bob"))` },
          note: "Identical results — `@shout` above `def greet` means `greet = shout(greet)`.",
        },
      ],
    },
    {
      id: "when",
      title: "When does it run?",
      kicker: "Definition time vs call time",
      icon: Timer,
      blocks: [
        { type: "p", text: "The decorator itself runs **once, when the function is defined**. The wrapper runs **every time you call it**. Step through:" },
        {
          type: "widget",
          name: "trace-lab",
          props: {
            title: "Decorating vs calling",
            code: DEC_CODE,
            scenarios: [
              {
                label: "run",
                steps: [
                  { lines: [1], note: "`def dec` defines the decorator (nothing printed)." },
                  { lines: [8, 9], note: "`def add` creates the function, and `@dec` **immediately** calls `dec(add)`." },
                  { lines: [2], note: "So this prints at **definition time** — before any call.", out: "decorate add" },
                  { lines: [3], note: "`wrapper` is defined (not run)." },
                  { lines: [6, 8], note: "`dec` returns `wrapper` — the name `add` now refers to `wrapper`." },
                  { lines: [12], note: "", out: "defined" },
                  { lines: [13, 3], note: "`add(1, 2)` actually calls **wrapper**." },
                  { lines: [4], note: "", out: "call" },
                  { lines: [5, 9, 10], note: "The wrapper calls the original `add` it remembered." },
                  { lines: [5, 13], note: "…and returns its result.", out: "3" },
                ],
              },
            ],
          },
        },
      ],
    },
    {
      id: "timed",
      title: "A timing decorator",
      kicker: "The classic interview answer",
      icon: Wrench,
      blocks: [
        { type: "code", code: `import functools\nimport time\n\ndef timed(fn):\n    @functools.wraps(fn)                 # keep fn's name and docstring\n    def wrapper(*args, **kwargs):        # accept any signature\n        start = time.perf_counter()\n        try:\n            return fn(*args, **kwargs)   # return the real result\n        finally:                         # report even if fn raises\n            ms = (time.perf_counter() - start) * 1000\n            print(f"{fn.__name__} took {ms:.1f} ms")\n    return wrapper\n\n@timed\ndef work(n):\n    """Sum a range."""\n    return sum(range(n))\n\nprint(work(1_000_000))\nprint(work.__name__, "-", work.__doc__)` },
        {
          type: "compare",
          title: "Why functools.wraps",
          bad: { label: "Name becomes 'wrapper'", code: `def logged(fn):\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs)\n    return wrapper\n\n@logged\ndef train():\n    """Train the model."""\n\nprint(train.__name__, train.__doc__)` },
          good: { label: "Metadata preserved", code: `import functools\n\ndef logged(fn):\n    @functools.wraps(fn)\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs)\n    return wrapper\n\n@logged\ndef train():\n    """Train the model."""\n\nprint(train.__name__, train.__doc__)` },
        },
        { type: "callout", tone: "interview", text: "“A decorator takes a function and returns a wrapped one. The wrapper uses `*args, **kwargs`, returns the original result, and I add `functools.wraps` to keep the metadata.”" },
      ],
    },
    {
      id: "args",
      title: "Decorators with arguments",
      kicker: "One more level",
      icon: Sliders,
      blocks: [
        { type: "p", text: "`@repeat(3)` first **calls** `repeat(3)`, which must return the real decorator. So there are three levels: arguments → function → wrapper:" },
        { type: "code", code: `import functools\n\ndef repeat(times):                 # 1. takes the decorator's arguments\n    def decorator(fn):             # 2. takes the function\n        @functools.wraps(fn)\n        def wrapper(*args, **kwargs):   # 3. runs instead of the function\n            result = None\n            for _ in range(times):\n                result = fn(*args, **kwargs)\n            return result\n        return wrapper\n    return decorator\n\n@repeat(3)\ndef ping():\n    print("ping")\n\nping()` },
      ],
    },
    {
      id: "stacking",
      title: "Stacking decorators",
      kicker: "Closest to the function wraps first",
      icon: Stack,
      blocks: [
        { type: "code", code: `def tag(name):\n    def decorator(fn):\n        def wrapper(*args, **kwargs):\n            print("enter", name)\n            result = fn(*args, **kwargs)\n            print("exit", name)\n            return result\n        return wrapper\n    return decorator\n\n@tag("outer")\n@tag("inner")\ndef work():\n    print("work")\n\nwork()       # work = tag("outer")(tag("inner")(work))` },
        {
          type: "predict",
          id: "stack-order",
          prompt: "With `@a` on top of `@b` on top of `def f`, what is `f`?",
          code: `@a\n@b\ndef f():\n    ...`,
          options: ["b(a(f))", "a(b(f))", "a(f) and b(f) separately", "only a(f)"],
          answer: 1,
          explain: "Decorators apply bottom-up: `b` wraps `f` first, then `a` wraps that. Calls enter `a`, then `b`, then `f`.",
        },
      ],
    },
    {
      id: "ml",
      title: "Decorators you already use",
      kicker: "In ML and the standard library",
      icon: IdentificationCard,
      blocks: [
        { type: "table", head: ["Decorator", "Role"], rows: [["`@torch.no_grad()`", "inference without recording gradients"], ["`@functools.lru_cache`", "memoize a pure function"], ["`@property`", "a method read like an attribute"], ["`@dataclass`", "generates `__init__`, `__repr__`, `__eq__`"], ["`@staticmethod` / `@classmethod`", "change how a method is bound"]] },
        { type: "code", code: `import functools\n\n@functools.lru_cache(maxsize=None)\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\n\nprint(fib(80))\nprint(fib.cache_info())` },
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
          title: "Forgetting to return",
          bad: { label: "The result disappears", code: `def logged(fn):\n    def wrapper(*args, **kwargs):\n        print("calling", fn.__name__)\n        fn(*args, **kwargs)          # no return!\n    return wrapper\n\n@logged\ndef add(a, b):\n    return a + b\n\nprint(add(2, 3))` },
          good: { label: "Return fn's result", code: `def logged(fn):\n    def wrapper(*args, **kwargs):\n        print("calling", fn.__name__)\n        return fn(*args, **kwargs)\n    return wrapper\n\n@logged\ndef add(a, b):\n    return a + b\n\nprint(add(2, 3))` },
        },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Not returning `wrapper` from the decorator — the name becomes `None`.", "A wrapper with fixed parameters instead of `*args, **kwargs`.", "`@timed(unit=\"ms\")` needs the three-level shape; `@timed` doesn't.", "Losing `__name__` / `__doc__` without `functools.wraps`."] },
      ],
    },
  ],

  exercises: [
    {
      id: "shout",
      title: "@shout",
      level: "Easy",
      prompt: "Write a decorator `shout` that uppercases whatever string the function returns.",
      hint: "`return str(fn(*args, **kwargs)).upper()`",
      starter: `def shout(fn):\n    pass`,
      solution: `import functools\n\ndef shout(fn):\n    @functools.wraps(fn)\n    def wrapper(*args, **kwargs):\n        return str(fn(*args, **kwargs)).upper()\n    return wrapper`,
      tests: [
        { call: "shout(lambda name: f'hi {name}')('ana')", expected: "'HI ANA'" },
        { call: "shout(lambda a, b=1: a * b)('x', b=3)", expected: "'XXX'", label: "passes through *args and **kwargs" },
      ],
    },
    {
      id: "count_calls",
      title: "@count_calls",
      level: "Easy",
      prompt: "Write `count_calls` that counts calls in `wrapper.calls` (starting at 0) and returns the original result.",
      hint: "Set `wrapper.calls = 0` before returning the wrapper; increment inside.",
      starter: `def count_calls(fn):\n    pass`,
      solution: `import functools\n\ndef count_calls(fn):\n    @functools.wraps(fn)\n    def wrapper(*args, **kwargs):\n        wrapper.calls += 1\n        return fn(*args, **kwargs)\n    wrapper.calls = 0\n    return wrapper`,
      tests: [
        { call: "(lambda f: (f(1, 2), f(3, 4), f.calls))(count_calls(lambda a, b: a + b))", expected: "(3, 7, 2)" },
      ],
    },
    {
      id: "timed_dec",
      title: "@timed",
      level: "Medium",
      prompt: "Write `timed` that stores the last call's duration in seconds on `wrapper.last_seconds`, returns the original result, and keeps the original `__name__`.",
      hint: "`time.perf_counter()` around the call (in `try`/`finally`), plus `@functools.wraps(fn)`.",
      starter: `import functools\nimport time\n\ndef timed(fn):\n    pass`,
      solution: `import functools\nimport time\n\ndef timed(fn):\n    @functools.wraps(fn)\n    def wrapper(*args, **kwargs):\n        start = time.perf_counter()\n        try:\n            return fn(*args, **kwargs)\n        finally:\n            wrapper.last_seconds = time.perf_counter() - start\n    return wrapper`,
      tests: [
        { call: "(lambda f: (f(1000), f.last_seconds >= 0))(timed(lambda n: sum(range(n))))", expected: "(499500, True)" },
        { call: "timed(len).__name__", expected: "'len'", label: "keeps __name__ via functools.wraps" },
      ],
    },
    {
      id: "repeat_dec",
      title: "@repeat(n)",
      level: "Medium",
      prompt: "Write `repeat(times)` so that `@repeat(3)` calls the function 3 times and returns the last result.",
      hint: "Three levels: `repeat(times)` → `decorator(fn)` → `wrapper(*args, **kwargs)`.",
      starter: `def repeat(times):\n    pass`,
      solution: `import functools\n\ndef repeat(times):\n    def decorator(fn):\n        @functools.wraps(fn)\n        def wrapper(*args, **kwargs):\n            result = None\n            for _ in range(times):\n                result = fn(*args, **kwargs)\n            return result\n        return wrapper\n    return decorator`,
      tests: [
        { call: "(lambda log: (repeat(3)(lambda: log.append(1) or len(log))(), log))([])", expected: "(3, [1, 1, 1])" },
      ],
    },
    {
      id: "memoize",
      title: "@memoize",
      level: "Interview",
      prompt: "Write `memoize` for one-argument functions using a dict cache, so repeated calls don't recompute.",
      hint: "`if x not in cache: cache[x] = fn(x)`",
      starter: `def memoize(fn):\n    pass`,
      solution: `import functools\n\ndef memoize(fn):\n    cache = {}\n    @functools.wraps(fn)\n    def wrapper(x):\n        if x not in cache:\n            cache[x] = fn(x)\n        return cache[x]\n    return wrapper`,
      tests: [
        { call: "(lambda log: (lambda f: (f(4), f(4), f(5), len(log)))(memoize(lambda x: log.append(x) or x * x)))([])", expected: "(16, 16, 25, 2)", label: "f(4) computed once, f(5) once" },
      ],
    },
    {
      id: "require_positive",
      title: "@require_positive",
      level: "Interview",
      prompt: "Write `require_positive` that raises `ValueError` if any positional numeric argument (not a bool) is negative; otherwise calls the function.",
      hint: "Loop over `args`; check `isinstance(arg, (int, float)) and not isinstance(arg, bool) and arg < 0`.",
      starter: `def require_positive(fn):\n    pass`,
      solution: `import functools\n\ndef require_positive(fn):\n    @functools.wraps(fn)\n    def wrapper(*args, **kwargs):\n        for arg in args:\n            if isinstance(arg, (int, float)) and not isinstance(arg, bool) and arg < 0:\n                raise ValueError("arguments must be >= 0")\n        return fn(*args, **kwargs)\n    return wrapper`,
      tests: [
        { call: "require_positive(lambda a, b: a + b)(2, 3)", expected: "5" },
        { call: "__raises(require_positive(lambda a, b: a + b), 2, -1)", expected: "'ValueError'" },
        { call: "require_positive(lambda a, s: s * a)(2, 'x')", expected: "'xx'", label: "non-numbers are ignored" },
      ],
    },
  ],

  flashcards: [
    { q: "What is a decorator?", a: "A callable that takes a function and returns a (usually wrapped) function." },
    { q: "What is `@timed` above `def work` equivalent to?", a: "`work = timed(work)`." },
    { q: "When does the decorator function run?", a: "Once, when the decorated function is defined. The wrapper runs on every call." },
    { q: "Why `*args, **kwargs` in the wrapper?", a: "So it works for any signature and passes all arguments through unchanged." },
    { q: "What does `functools.wraps` do?", a: "Copies the original function's `__name__`, `__doc__` and other metadata onto the wrapper." },
    { q: "What's the shape of a decorator with arguments?", a: "Three levels: `repeat(times)` returns `decorator(fn)`, which returns `wrapper(*args, **kwargs)`." },
    { q: "How does `@torch.no_grad()` relate to `with torch.no_grad()`?", a: "Same effect: the decorator wraps the whole function call in the no-grad context." },
  ],

  cheatsheet: `import functools, time

def timed(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            print(f"{fn.__name__}: {time.perf_counter() - start:.4f}s")
    return wrapper

def repeat(times):                  # decorator with arguments
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*a, **k):
            for _ in range(times):
                result = fn(*a, **k)
            return result
        return wrapper
    return decorator

@timed
@repeat(2)
def hello():
    print("hello")

hello()`,

  resources: [
    { group: "Official docs", label: "functools.wraps", href: "https://docs.python.org/3/library/functools.html#functools.wraps" },
    { group: "Official docs", label: "Glossary — decorator", href: "https://docs.python.org/3/glossary.html#term-decorator" },
    { group: "Tutorials", label: "Real Python — Decorators", href: "https://realpython.com/primer-on-python-decorators/" },
  ],
};

export default lesson;
