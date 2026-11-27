import { ArrowsClockwise, Bug, FlowArrow, Megaphone, ShieldWarning, TreeStructure, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Python Exceptions — try / except / else / finally, custom exceptions
 * Source notes: AMJ/classnotes/python-exceptions.md
 */
const TRY_CODE = `try:
    print("1 try")
    value = int(text)
    print("2 try ok")
except ValueError:
    print("3 except")
else:
    print("4 else")
finally:
    print("5 finally")`;

const lesson = {
  id: "exceptions",
  phaseId: "python-for-ml",
  title: "Exceptions",
  subtitle: "try / except / else / finally, raising, and custom exceptions",
  minutes: 35,
  source: "AMJ/classnotes/python-exceptions.md",
  why: ["file and API error handling", "validating ML inputs", "libraries that fail with clear messages", "control-flow interview questions"],
  outcomes: [
    "Say exactly which of `try`, `except`, `else`, `finally` run — and when",
    "Raise, re-raise, and chain exceptions",
    "Design a small custom exception hierarchy",
    "Choose between EAFP and LBYL",
  ],

  sections: [
    {
      id: "basics",
      title: "try / except",
      kicker: "Handling failures",
      icon: ShieldWarning,
      blocks: [
        { type: "p", text: "An exception is an object Python raises when something goes wrong. If nothing handles it, the program stops with a traceback. Each of these lines raises a different one:" },
        { type: "code", code: `for snippet in ['int("abc")', '1 / 0', '[1, 2][5]', '{"a": 1}["b"]', 'len(5)']:\n    try:\n        eval(snippet)\n    except Exception as e:\n        print(f"{snippet:<14} -> {type(e).__name__}: {e}")` },
        { type: "code", code: `try:\n    int("abc")\nexcept ValueError as e:\n    print("not an integer:", e)\n\ntry:\n    {"a": 1}["b"]\nexcept (ValueError, KeyError) as e:     # several types at once\n    print("caught", type(e).__name__)` },
        { type: "callout", tone: "tip", text: "Put **specific** exceptions before general ones. `except Exception` catches almost everything — use it sparingly, and never a bare `except:`." },
      ],
    },
    {
      id: "flow",
      title: "else and finally",
      kicker: "What runs, what's skipped",
      icon: FlowArrow,
      blocks: [
        { type: "p", text: "`else` runs only if the `try` block **didn't raise**. `finally` **always** runs. Step through three inputs:" },
        {
          type: "widget",
          name: "trace-lab",
          props: {
            title: "try / except / else / finally",
            description: "Pick a value for `text`, then step through.",
            code: TRY_CODE,
            scenarios: [
              {
                label: 'text = "42"',
                steps: [
                  { lines: [1], note: "Enter the `try` block." },
                  { lines: [2], note: "Prints.", out: "1 try" },
                  { lines: [3], note: "`int(\"42\")` succeeds — `value = 42`." },
                  { lines: [4], note: "Still in `try`, still fine.", out: "2 try ok" },
                  { lines: [7, 8], note: "No exception happened, so `except` is skipped and **`else` runs**.", out: "4 else" },
                  { lines: [9, 10], note: "`finally` always runs.", out: "5 finally" },
                ],
              },
              {
                label: 'text = "abc"',
                steps: [
                  { lines: [1, 2], note: "Enter `try`, print.", out: "1 try" },
                  { lines: [3], note: "`int(\"abc\")` raises **ValueError**. The rest of `try` is skipped." },
                  { lines: [5, 6], note: "The `except ValueError` clause matches and handles it.", out: "3 except" },
                  { lines: [9, 10], note: "`else` is skipped (there was an error). `finally` still runs.", out: "5 finally" },
                ],
              },
              {
                label: "text = None",
                steps: [
                  { lines: [1, 2], note: "Enter `try`, print.", out: "1 try" },
                  { lines: [3], note: "`int(None)` raises **TypeError** — not a ValueError." },
                  { lines: [5], note: "`except ValueError` doesn't match, so nothing handles it." },
                  { lines: [9, 10], note: "`finally` runs **even while the exception is propagating**.", out: "5 finally" },
                  { lines: [3], note: "Then the TypeError continues upward and crashes the program.", out: "TypeError: int() argument must be a string, a bytes-like object or a real number, not 'NoneType'" },
                ],
              },
            ],
          },
        },
        {
          type: "predict",
          id: "flow-predict",
          code: `try:\n    print("A")\n    raise ValueError("x")\n    print("B")\nexcept ValueError:\n    print("C")\nelse:\n    print("D")\nfinally:\n    print("E")`,
          options: ["A B C D E", "A C E", "A C D E", "A E"],
          answer: 1,
          explain: "`B` never runs (the raise jumps out), `else` is skipped because an exception happened, and `finally` always runs.",
        },
        { type: "code", code: `def load():\n    try:\n        return "data"\n    finally:\n        print("cleanup runs even on return")\n\nprint(load())` },
        { type: "callout", tone: "tip", text: "Keep the `try` block small — only the risky line. Put the success path in `else` so you don't accidentally catch errors from it." },
      ],
    },
    {
      id: "raising",
      title: "Raising & re-raising",
      kicker: "Failing loudly and clearly",
      icon: Megaphone,
      blocks: [
        { type: "code", code: `def set_learning_rate(lr):\n    if lr <= 0:\n        raise ValueError("learning rate must be > 0")\n    return lr\n\nprint(set_learning_rate(0.01))\nset_learning_rate(-1)` },
        { type: "p", text: "Inside `except`, a bare `raise` re-raises the same exception with its original traceback. `raise New(...) from e` wraps it while keeping the cause:" },
        { type: "code", code: `class DataError(Exception):\n    pass\n\ndef get_label(row):\n    try:\n        return row["label"]\n    except KeyError as e:\n        raise DataError("label missing") from e\n\ntry:\n    get_label({})\nexcept DataError as e:\n    print(repr(e), "caused by", repr(e.__cause__))` },
      ],
    },
    {
      id: "custom",
      title: "Custom exceptions",
      kicker: "A small hierarchy",
      icon: TreeStructure,
      blocks: [
        { type: "p", text: "Subclass `Exception` (never `BaseException`). A base class for your project lets callers catch everything with one `except`:" },
        { type: "code", code: `class PipelineError(Exception):\n    """Base error for the training pipeline."""\n\nclass DataError(PipelineError):\n    def __init__(self, message, path):\n        super().__init__(message)\n        self.path = path\n\nclass ModelError(PipelineError):\n    pass\n\nfor step in ["data", "model"]:\n    try:\n        if step == "data":\n            raise DataError("missing column", "train.csv")\n        raise ModelError("fit failed")\n    except DataError as e:\n        print("data problem in", e.path, "-", e)\n    except PipelineError as e:\n        print("pipeline problem:", type(e).__name__, e)` },
        { type: "table", head: ["Exception", "Typical cause"], rows: [["`ValueError`", "right type, wrong value — `int(\"abc\")`"], ["`TypeError`", "wrong type — `len(5)`"], ["`KeyError` / `IndexError`", "missing key / index out of range"], ["`FileNotFoundError`", "file missing"], ["`AttributeError`", "no such attribute"], ["`NotImplementedError`", "a subclass forgot to implement a method"]] },
      ],
    },
    {
      id: "eafp",
      title: "EAFP vs LBYL",
      kicker: "Two styles",
      icon: ArrowsClockwise,
      blocks: [
        {
          type: "compare",
          bad: { label: "LBYL — look before you leap", code: `data = {"a": 1}\nkey = "b"\nif key in data:\n    value = data[key]\nelse:\n    value = None\nprint(value)` },
          good: { label: "EAFP — ask forgiveness", code: `data = {"a": 1}\nkey = "b"\ntry:\n    value = data[key]\nexcept KeyError:\n    value = None\nprint(value)` },
          note: "Both are valid. EAFP is idiomatic when failure is the exception; for an expected missing key, `data.get(key)` is clearest of all.",
        },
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
          title: "Swallowing errors",
          bad: { label: "Hides the bug", code: `def train():\n    return 1 / 0     # a real bug\n\ntry:\n    train()\nexcept Exception:\n    pass\nprint("looks fine?")` },
          good: { label: "Log, then re-raise", code: `def train():\n    return 1 / 0\n\ntry:\n    train()\nexcept Exception as e:\n    print("training failed:", repr(e))\n    raise` },
        },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Bare `except:` also catches `KeyboardInterrupt` and `SystemExit`.", "`except Exception: pass` — silent failures.", "Confusing `else` (try succeeded) with code after the whole block.", "Raising strings — always raise an exception instance."] },
      ],
    },
  ],

  exercises: [
    {
      id: "to_int",
      title: "to_int",
      level: "Easy",
      prompt: "Write `to_int(text)` that returns the int, or `None` if the text isn't a valid integer.",
      hint: "Catch `ValueError` only.",
      starter: `def to_int(text):\n    pass`,
      solution: `def to_int(text):\n    try:\n        return int(text)\n    except ValueError:\n        return None`,
      tests: [
        { call: "to_int('42')", expected: "42" },
        { call: "to_int('abc')", expected: "None" },
        { call: "to_int(' 7 ')", expected: "7" },
      ],
    },
    {
      id: "set_score",
      title: "set_score",
      level: "Easy",
      prompt: "Write `set_score(score)` that returns the score, but raises `ValueError` if it's outside `0..100`.",
      hint: "`if not 0 <= score <= 100: raise ValueError(...)`",
      starter: `def set_score(score):\n    pass`,
      solution: `def set_score(score):\n    if not 0 <= score <= 100:\n        raise ValueError("score must be between 0 and 100")\n    return score`,
      tests: [
        { call: "set_score(85)", expected: "85" },
        { call: "__raises(set_score, 101)", expected: "'ValueError'" },
        { call: "__raises(set_score, -1)", expected: "'ValueError'" },
      ],
    },
    {
      id: "safe_div_log",
      title: "divide_with_log",
      level: "Medium",
      prompt: "Write `divide_with_log(a, b, log)` that appends `\"start\"` to `log`, returns `a / b`, appends `\"error\"` on `ZeroDivisionError` (returning `None`), and **always** appends `\"done\"` last.",
      hint: "`try` / `except ZeroDivisionError` / `finally`.",
      starter: `def divide_with_log(a, b, log):\n    pass`,
      solution: `def divide_with_log(a, b, log):\n    log.append("start")\n    try:\n        return a / b\n    except ZeroDivisionError:\n        log.append("error")\n        return None\n    finally:\n        log.append("done")`,
      tests: [
        { call: "(lambda log: (divide_with_log(6, 3, log), log))([])", expected: "(2.0, ['start', 'done'])" },
        { call: "(lambda log: (divide_with_log(1, 0, log), log))([])", expected: "(None, ['start', 'error', 'done'])" },
      ],
    },
    {
      id: "config_error",
      title: "ConfigError",
      level: "Medium",
      prompt: "Create `ConfigError(Exception)` and `get_epochs(config)` that returns `config[\"epochs\"]`, raising `ConfigError` (not `KeyError`) when it's missing.",
      hint: "Catch `KeyError` and `raise ConfigError(...) from e`.",
      starter: `class ConfigError(Exception):\n    pass\n\ndef get_epochs(config):\n    return config["epochs"]`,
      solution: `class ConfigError(Exception):\n    pass\n\ndef get_epochs(config):\n    try:\n        return config["epochs"]\n    except KeyError as e:\n        raise ConfigError("epochs is required") from e`,
      tests: [
        { call: "get_epochs({'epochs': 5})", expected: "5" },
        { call: "__raises(get_epochs, {})", expected: "'ConfigError'" },
      ],
    },
    {
      id: "parse_lr",
      title: "parse_lr",
      level: "Interview",
      prompt: "Write `parse_lr(text)` returning a float. Raise `ValueError` if the text isn't a number **or** if the number is `<= 0`.",
      hint: "`float(text)` already raises `ValueError` for bad text; then check the sign.",
      starter: `def parse_lr(text):\n    pass`,
      solution: `def parse_lr(text):\n    try:\n        lr = float(text)\n    except ValueError as e:\n        raise ValueError("learning rate must be a number") from e\n    if lr <= 0:\n        raise ValueError("learning rate must be > 0")\n    return lr`,
      tests: [
        { call: "parse_lr('0.001')", expected: "0.001" },
        { call: "__raises(parse_lr, 'fast')", expected: "'ValueError'" },
        { call: "__raises(parse_lr, '0')", expected: "'ValueError'" },
      ],
    },
    {
      id: "train_errors",
      title: "TrainError hierarchy",
      level: "Interview",
      prompt: "Create `TrainError`, `DataError(TrainError)`, `ModelError(TrainError)`. Write `start(path, epochs)` raising `DataError` for an empty path, `ModelError` if `epochs < 1`, else returning `\"started\"`.",
      hint: "Check the path first, then epochs.",
      starter: `# define the exceptions\n\ndef start(path, epochs):\n    pass`,
      solution: `class TrainError(Exception):\n    pass\n\nclass DataError(TrainError):\n    pass\n\nclass ModelError(TrainError):\n    pass\n\ndef start(path, epochs):\n    if not path:\n        raise DataError("empty path")\n    if epochs < 1:\n        raise ModelError("epochs must be >= 1")\n    return "started"`,
      tests: [
        { call: "start('train.csv', 3)", expected: "'started'" },
        { call: "__raises(start, '', 3)", expected: "'DataError'" },
        { call: "__raises(start, 'x.csv', 0)", expected: "'ModelError'" },
        { call: "issubclass(DataError, TrainError) and issubclass(ModelError, TrainError)", expected: "True" },
      ],
    },
  ],

  flashcards: [
    { q: "When does `else` run?", a: "Only when the `try` block finished without raising." },
    { q: "When does `finally` run?", a: "Always — after success, after a handled error, while an unhandled error propagates, and even on `return`." },
    { q: "Bare `raise` vs `raise e` inside `except`?", a: "Bare `raise` re-raises the current exception with its original traceback. Prefer it." },
    { q: "Why subclass `Exception`, not `BaseException`?", a: "`BaseException` also covers `KeyboardInterrupt` and `SystemExit`, which normal handlers shouldn't catch." },
    { q: "Why have a base custom exception?", a: "Callers can catch every error from your library with one `except BaseError`, or specific subclasses when they care." },
    { q: "What is EAFP?", a: "“Easier to Ask Forgiveness than Permission” — try the operation and handle the exception, instead of checking first." },
    { q: "What does `raise X from e` do?", a: "Raises X while recording `e` as its cause (`X.__cause__`), so the traceback shows both." },
  ],

  cheatsheet: `class PipelineError(Exception):
    pass

def risky(x):
    if x < 0:
        raise PipelineError("negative")
    return x

for x in (5, -1):
    try:
        value = risky(x)
    except PipelineError as e:
        print("handled:", e)
    else:
        print("ok:", value)
    finally:
        print("cleanup")`,

  resources: [
    { group: "Official docs", label: "Errors and exceptions", href: "https://docs.python.org/3/tutorial/errors.html" },
    { group: "Official docs", label: "Built-in exceptions", href: "https://docs.python.org/3/library/exceptions.html" },
    { group: "Tutorials", label: "Real Python — Exceptions", href: "https://realpython.com/python-exceptions/" },
  ],
};

export default lesson;
