import { DoorOpen, FileText, Flask, Lightning, Scales, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Python Context Managers — with, __enter__, __exit__
 * Source notes: AMJ/classnotes/python-context-managers.md
 */
const GUARD_CODE = `class Guard:
    def __enter__(self):
        print("enter")
        return "resource"

    def __exit__(self, exc_type, exc, tb):
        print("exit, error:", exc_type is not None)
        return False

with Guard() as value:
    print("using", value)
    if fail:
        raise ValueError("boom")
print("after the with block")`;

const lesson = {
  id: "context-managers",
  phaseId: "python-for-ml",
  title: "Context Managers",
  subtitle: "with, __enter__ / __exit__, and @contextmanager",
  minutes: 30,
  source: "AMJ/classnotes/python-context-managers.md",
  why: ["files and connections", "locks and timers", "mlflow.start_run()", "torch.no_grad()"],
  outcomes: [
    "Explain what `with` does step by step",
    "Write a class with `__enter__` and `__exit__`",
    "Know what `__exit__`'s arguments and return value mean",
    "Write a context manager with `@contextmanager` — cleanup in `finally`",
  ],

  sections: [
    {
      id: "with",
      title: "The with statement",
      kicker: "Guaranteed cleanup",
      icon: FileText,
      blocks: [
        { type: "p", text: "`with` runs setup, then your block, then cleanup — **even if the block raises**. Files are the classic example:" },
        { type: "code", code: `with open("notes.txt", "w", encoding="utf-8") as f:\n    f.write("hello\\n")\nprint("closed?", f.closed)\n\nwith open("notes.txt", encoding="utf-8") as f:\n    print(f.read().strip())` },
        {
          type: "compare",
          title: "try/finally vs with",
          bad: { label: "Manual — easy to forget", code: `f = open("notes.txt", "w", encoding="utf-8")\ntry:\n    f.write("hello")\nfinally:\n    f.close()\nprint(f.closed)` },
          good: { label: "Reusable and readable", code: `with open("notes.txt", "w", encoding="utf-8") as f:\n    f.write("hello")\nprint(f.closed)` },
          note: "Both are correct. A context manager is **reusable** `try/finally` — callers can't forget the cleanup.",
        },
        { type: "callout", tone: "interview", text: "“Use a context manager when a resource must be acquired and released. `with` is structured `try/finally`.”" },
      ],
    },
    {
      id: "protocol",
      title: "__enter__ and __exit__",
      kicker: "The protocol, step by step",
      icon: DoorOpen,
      blocks: [
        { type: "p", text: "`with` calls `__enter__` (its return value becomes the `as` target), runs the block, then calls `__exit__` — with details about any exception. Step through both paths:" },
        {
          type: "widget",
          name: "trace-lab",
          props: {
            title: "What with really does",
            code: GUARD_CODE,
            scenarios: [
              {
                label: "fail = False",
                steps: [
                  { lines: [10], note: "`Guard()` is created and `with` calls its `__enter__`." },
                  { lines: [2, 3], note: "Setup runs.", out: "enter" },
                  { lines: [4, 10], note: "`__enter__` returns `\"resource\"`, which is bound to `value`." },
                  { lines: [11], note: "The block runs.", out: "using resource" },
                  { lines: [12], note: "`fail` is False — no exception." },
                  { lines: [6, 7], note: "Block finished, so Python calls `__exit__(None, None, None)`.", out: "exit, error: False" },
                  { lines: [8], note: "Return value doesn't matter here — nothing to suppress." },
                  { lines: [14], note: "Execution continues after the block.", out: "after the with block" },
                ],
              },
              {
                label: "fail = True",
                steps: [
                  { lines: [10, 2, 3], note: "`__enter__` runs.", out: "enter" },
                  { lines: [4, 10], note: "`value = \"resource\"`." },
                  { lines: [11], note: "The block starts.", out: "using resource" },
                  { lines: [12, 13], note: "A `ValueError` is raised inside the block." },
                  { lines: [6, 7], note: "`__exit__` **still runs**, now receiving the exception type, the exception, and the traceback.", out: "exit, error: True" },
                  { lines: [8], note: "It returns `False`, so the exception is **not** suppressed…" },
                  { lines: [13], note: "…and keeps propagating. Line 14 never runs.", out: "ValueError: boom" },
                ],
              },
            ],
          },
        },
        { type: "table", head: ["`__exit__` argument", "Meaning"], rows: [["`exc_type`", "exception class, or `None`"], ["`exc`", "exception instance, or `None`"], ["`tb`", "traceback, or `None`"]] },
        { type: "callout", tone: "warn", text: "Returning `True` from `__exit__` **swallows** the exception. Almost always return `False` — only suppress when that's the documented job (like `contextlib.suppress`)." },
      ],
    },
    {
      id: "timer",
      title: "Writing your own",
      kicker: "A Timer class",
      icon: Lightning,
      blocks: [
        { type: "code", code: `import time\n\nclass Timer:\n    def __enter__(self):\n        self.start = time.perf_counter()\n        return self                      # so "as t" gives the Timer\n\n    def __exit__(self, exc_type, exc, tb):\n        self.elapsed = time.perf_counter() - self.start\n        return False\n\nwith Timer() as t:\n    total = sum(range(1_000_000))\nprint(f"took {t.elapsed * 1000:.1f} ms")` },
        {
          type: "predict",
          id: "cm-enter-none",
          code: `class C:\n    def __enter__(self):\n        print("enter")\n\n    def __exit__(self, *args):\n        return False\n\nwith C() as obj:\n    print(obj)`,
          options: ["enter\n<__main__.C object>", "enter\nNone", "None", "AttributeError"],
          answer: 1,
          explain: "`obj` is whatever `__enter__` **returns** — and this one returns nothing, i.e. `None`. Add `return self`.",
        },
      ],
    },
    {
      id: "contextmanager",
      title: "@contextmanager",
      kicker: "The generator shortcut",
      icon: Flask,
      blocks: [
        { type: "p", text: "For simple cases, a generator is shorter than a class: code before `yield` is setup, the yielded value is the `as` target, and code in `finally` is cleanup:" },
        { type: "code", code: `from contextlib import contextmanager\nimport random\n\n@contextmanager\ndef temporary_seed(seed):\n    old = random.getstate()\n    random.seed(seed)\n    try:\n        yield\n    finally:\n        random.setstate(old)     # restored even if the block raises\n\nwith temporary_seed(42):\n    a = random.random()\nwith temporary_seed(42):\n    b = random.random()\nprint(a == b)` },
        {
          type: "compare",
          title: "Cleanup must be in finally",
          bad: { label: "Release skipped on error", code: `from contextlib import contextmanager\n\nlog = []\n\n@contextmanager\ndef locked():\n    log.append("acquired")\n    yield\n    log.append("released")\n\ntry:\n    with locked():\n        raise ValueError\nexcept ValueError:\n    pass\nprint(log)` },
          good: { label: "Always released", code: `from contextlib import contextmanager\n\nlog = []\n\n@contextmanager\ndef locked():\n    log.append("acquired")\n    try:\n        yield\n    finally:\n        log.append("released")\n\ntry:\n    with locked():\n        raise ValueError\nexcept ValueError:\n    pass\nprint(log)` },
        },
      ],
    },
    {
      id: "ml",
      title: "In ML code",
      kicker: "You already use these",
      icon: Scales,
      blocks: [
        { type: "code", code: `# MLflow — the run is closed even if training raises\n# with mlflow.start_run(run_name="baseline"):\n#     mlflow.log_metric("f1", 0.69)\n\n# PyTorch — gradients are off only inside the block\n# with torch.no_grad():\n#     preds = model(batch)\n\nfrom contextlib import suppress\nwith suppress(KeyError):\n    value = {"a": 1}["b"]\nprint("KeyError suppressed, still running")` },
        { type: "table", head: ["Use try/finally when…", "Use a context manager when…"], rows: [["cleanup is one-off", "the same acquire/release repeats"], ["logic is local and tiny", "you want `with` readability"], ["you're not building an API", "callers must not forget cleanup"]] },
      ],
    },
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Recap",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Accidentally returning `True` from `__exit__` — exceptions vanish.", "In `@contextmanager`, cleanup after `yield` but outside `finally`.", "`__enter__` returning `None` when you expected `self`.", "Heavy cleanup in `__exit__` that can itself fail and hide the original error."] },
      ],
    },
  ],

  exercises: [
    {
      id: "indent",
      title: "Indent",
      level: "Easy",
      prompt: "Write a class `Indent` that appends `\"{\"` to a shared list `LOG` on enter and `\"}\"` on exit.",
      hint: "`__enter__` returns `self`; `__exit__` returns `False`.",
      starter: `LOG = []\n\nclass Indent:\n    pass`,
      solution: `LOG = []\n\nclass Indent:\n    def __enter__(self):\n        LOG.append("{")\n        return self\n\n    def __exit__(self, exc_type, exc, tb):\n        LOG.append("}")\n        return False`,
      tests: [
        { call: "(LOG.clear(), exec('with Indent():\\n    LOG.append(\"body\")\\n', globals()), list(LOG))[2]", expected: "['{', 'body', '}']", label: "with Indent(): → ['{', 'body', '}']" },
        { call: "(LOG.clear(), __raises(lambda: exec('with Indent():\\n    raise ValueError\\n', globals())), list(LOG))[1:]", expected: "('ValueError', ['{', '}'])", label: "closes even on error, and doesn't swallow it" },
      ],
    },
    {
      id: "timer_cm",
      title: "Timer",
      level: "Medium",
      prompt: "Write a class context manager `Timer` that stores the elapsed seconds on `self.elapsed` when the block ends.",
      hint: "`time.perf_counter()` in `__enter__` and `__exit__`; `__enter__` returns `self`.",
      starter: `import time\n\nclass Timer:\n    pass`,
      solution: `import time\n\nclass Timer:\n    def __enter__(self):\n        self.start = time.perf_counter()\n        return self\n\n    def __exit__(self, exc_type, exc, tb):\n        self.elapsed = time.perf_counter() - self.start\n        return False`,
      tests: [
        { call: "(lambda t: (t.__enter__() is t, sum(range(10000)), t.__exit__(None, None, None), t.elapsed >= 0)[0::3])(Timer())", expected: "(True, True)", label: "__enter__ returns self; elapsed ≥ 0" },
        { call: "__raises(lambda: __import__('builtins').exec('with Timer() as t:\\n    raise KeyError\\n', globals()))", expected: "'KeyError'", label: "exceptions are not swallowed" },
      ],
    },
    {
      id: "suppress_key_error",
      title: "SuppressKeyError",
      level: "Medium",
      prompt: "Write `SuppressKeyError` that suppresses **only** `KeyError` — any other exception must propagate.",
      hint: "`return exc_type is KeyError` (or `issubclass`).",
      starter: `class SuppressKeyError:\n    pass`,
      solution: `class SuppressKeyError:\n    def __enter__(self):\n        return self\n\n    def __exit__(self, exc_type, exc, tb):\n        return exc_type is not None and issubclass(exc_type, KeyError)`,
      tests: [
        { call: "__raises(lambda: exec('with SuppressKeyError():\\n    {}[\"x\"]\\n', globals()))", expected: "None", label: "KeyError is suppressed" },
        { call: "__raises(lambda: exec('with SuppressKeyError():\\n    int(\"x\")\\n', globals()))", expected: "'ValueError'", label: "ValueError still propagates" },
      ],
    },
    {
      id: "locked",
      title: "Fix the bug: locked",
      level: "Interview",
      prompt: "`locked(log)` should always append `\"released\"`, even if the block raises. Fix it.",
      hint: "Wrap the `yield` in `try` / `finally`.",
      starter: `from contextlib import contextmanager\n\n@contextmanager\ndef locked(log):\n    log.append("acquired")\n    yield\n    log.append("released")`,
      solution: `from contextlib import contextmanager\n\n@contextmanager\ndef locked(log):\n    log.append("acquired")\n    try:\n        yield\n    finally:\n        log.append("released")`,
      tests: [
        { call: "(lambda log: (exec('with locked(log):\\n    pass\\n', {**globals(), 'log': log}), log)[1])([])", expected: "['acquired', 'released']" },
        { call: "(lambda log: (__raises(lambda: exec('with locked(log):\\n    raise ValueError\\n', {**globals(), 'log': log})), log))([])", expected: "('ValueError', ['acquired', 'released'])", label: "released even when the block raises" },
      ],
    },
    {
      id: "temporary_value",
      title: "temporary_value",
      level: "Interview",
      prompt: "Write `@contextmanager temporary_value(d, key, value)` that sets `d[key] = value` inside the block and restores the old value afterwards (deleting the key if it didn't exist).",
      hint: "Remember whether the key existed and its old value before yielding.",
      starter: `from contextlib import contextmanager\n\n@contextmanager\ndef temporary_value(d, key, value):\n    pass`,
      solution: `from contextlib import contextmanager\n\n@contextmanager\ndef temporary_value(d, key, value):\n    missing = key not in d\n    old = d.get(key)\n    d[key] = value\n    try:\n        yield d\n    finally:\n        if missing:\n            del d[key]\n        else:\n            d[key] = old`,
      tests: [
        { call: "(lambda d: (exec('with temporary_value(d, \"lr\", 0.1):\\n    inside = d[\"lr\"]\\n', {**globals(), 'd': d}), d)[1])({'lr': 0.01})", expected: "{'lr': 0.01}", label: "old value restored" },
        { call: "(lambda d: (exec('with temporary_value(d, \"x\", 1):\\n    pass\\n', {**globals(), 'd': d}), d)[1])({})", expected: "{}", label: "new key removed afterwards" },
      ],
    },
  ],

  flashcards: [
    { q: "What methods does a context manager need?", a: "`__enter__` (setup, returns the `as` value) and `__exit__(exc_type, exc, tb)` (cleanup)." },
    { q: "When does `__exit__` run?", a: "Whenever the block ends — normally, by `return`, or because of an exception." },
    { q: "What happens if `__exit__` returns True?", a: "The exception raised in the block is suppressed. Return False unless suppression is the point." },
    { q: "Context manager vs try/finally?", a: "Same guarantee; a context manager packages a reusable acquire/release pair so callers can't forget the cleanup." },
    { q: "What does `yield` mean inside `@contextmanager`?", a: "Code before it is setup, the yielded value is the `as` target, and code after it (in `finally`) is cleanup." },
    { q: "Give two ML examples.", a: "`with mlflow.start_run():` closes the run; `with torch.no_grad():` disables gradients only inside the block." },
  ],

  cheatsheet: `from contextlib import contextmanager

class CM:
    def __enter__(self):
        print("setup")
        return self
    def __exit__(self, exc_type, exc, tb):
        print("cleanup")
        return False          # don't swallow errors

@contextmanager
def cm():
    print("setup")
    try:
        yield "resource"
    finally:
        print("cleanup")

with CM():
    print("block")
with cm() as r:
    print("block with", r)`,

  resources: [
    { group: "Official docs", label: "The with statement", href: "https://docs.python.org/3/reference/compound_stmts.html#the-with-statement" },
    { group: "Official docs", label: "contextlib", href: "https://docs.python.org/3/library/contextlib.html" },
    { group: "Tutorials", label: "Real Python — with statement", href: "https://realpython.com/python-with-statement/" },
  ],
};

export default lesson;
