import { Brain, Info, ListChecks, Question, Tag, TreeStructure, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Python Type Hints — list[int], dict[str, float], Optional, Union, TypedDict
 * Source notes: AMJ/classnotes/python-type-hints.md
 */
const lesson = {
  id: "type-hints",
  phaseId: "python-for-ml",
  title: "Type Hints",
  subtitle: "list[int], dict[str, float], Optional, Union, and TypedDict",
  minutes: 25,
  source: "AMJ/classnotes/python-type-hints.md",
  why: ["documenting function contracts", "catching refactor breaks early", "typed config dicts", "editor autocomplete and mypy"],
  outcomes: [
    "Annotate parameters, returns, and containers",
    "Explain that hints are **not** enforced at runtime",
    "Use `Optional` / `X | None` and `Union` correctly",
    "Describe dict-shaped data with `TypedDict`",
  ],

  sections: [
    {
      id: "basics",
      title: "Basic annotations",
      kicker: "Documentation that tools can check",
      icon: Tag,
      blocks: [
        { type: "code", code: `def scale(x: float, factor: float) -> float:\n    return x * factor\n\nepochs: int = 10\nprint(scale(2.0, 3.0))\nprint(scale.__annotations__)` },
        { type: "p", text: "Here's the key fact: **Python does not enforce hints**. This runs fine — a type checker like mypy (or your editor) is what would flag it:" },
        { type: "code", code: `def scale(x: float, factor: float) -> float:\n    return x * factor\n\nprint(scale("ab", 3))      # hints say float… Python doesn't care` },
        { type: "callout", tone: "interview", text: "“Hints are checked by tools, not by the interpreter. They make large ML codebases safer to change.”" },
      ],
    },
    {
      id: "containers",
      title: "Containers",
      kicker: "list[int], dict[str, float], tuple[…]",
      icon: ListChecks,
      blocks: [
        { type: "code", code: `def mean(nums: list[float]) -> float:\n    return sum(nums) / len(nums)\n\ndef normalize(scores: dict[str, float]) -> dict[str, float]:\n    total = sum(scores.values())\n    return {k: v / total for k, v in scores.items()}\n\nids: set[int] = {1, 2, 3}\npoint: tuple[float, float] = (0.1, 0.2)       # exactly two floats\nrow: tuple[str, ...] = ("a", "b", "c")        # any number of str\n\nprint(mean([1.0, 2.0]), normalize({"a": 1.0, "b": 3.0}))` },
        { type: "callout", tone: "tip", text: "On Python 3.9+, use built-in generics (`list[int]`). You'll still see `from typing import List, Dict` in older code — same meaning." },
      ],
    },
    {
      id: "optional",
      title: "Optional and Union",
      kicker: "Maybe-None and either-or",
      icon: Question,
      blocks: [
        { type: "code", code: `from typing import Optional, Union\n\ndef find_score(name: str, scores: dict[str, float]) -> Optional[float]:\n    return scores.get(name)                  # may be None\n\ndef find_score_310(name: str, scores: dict[str, float]) -> float | None:\n    return scores.get(name)                  # same thing, 3.10+ syntax\n\ndef parse_id(value: Union[int, str]) -> str:  # or: int | str\n    return str(value).strip()\n\nprint(find_score("ana", {"bob": 1.0}), parse_id(42), parse_id(" 7 "))` },
        {
          type: "predict",
          id: "optional-meaning",
          prompt: "What does `Optional[str]` mean?",
          code: `def load(path: Optional[str] = None) -> str: ...`,
          options: ["The argument can be left out", "The value can be a str or None", "The value must be a non-empty str", "It's checked at runtime"],
          answer: 1,
          explain: "`Optional[str]` is exactly `str | None` — it describes the **type**. Being omittable comes from the `= None` default, which is a separate thing.",
        },
      ],
    },
    {
      id: "typeddict",
      title: "TypedDict",
      kicker: "Dicts with known keys",
      icon: TreeStructure,
      blocks: [
        { type: "p", text: "`dict[str, int]` can't say “`text` is a str and `label` is an int”. `TypedDict` can — and the value stays a plain dict:" },
        { type: "code", code: `from typing import NotRequired, TypedDict\n\nclass Sample(TypedDict):\n    text: str\n    label: int\n\nclass TrainConfig(TypedDict):\n    epochs: int\n    lr: float\n    seed: NotRequired[int]       # this one key is optional\n\ndef train_step(sample: Sample) -> str:\n    return f"{sample['text']} -> {sample['label']}"\n\nrow: Sample = {"text": "good", "label": 1}\nprint(train_step(row), type(row).__name__)\nprint(Sample.__annotations__)` },
        { type: "callout", tone: "info", text: "Data with **behavior** (methods, validation) → a dataclass (next lesson). Data that must **stay a dict** (JSON rows, configs) → `TypedDict`." },
      ],
    },
    {
      id: "others",
      title: "Callable and Any",
      kicker: "Functions as values, and escape hatches",
      icon: Brain,
      blocks: [
        { type: "code", code: `from typing import Any, Callable\n\nMetricFn = Callable[[list[int], list[int]], float]   # (y_true, y_pred) -> float\n\ndef accuracy(y_true: list[int], y_pred: list[int]) -> float:\n    return sum(t == p for t, p in zip(y_true, y_pred)) / len(y_true)\n\ndef evaluate(fn: MetricFn, y_true: list[int], y_pred: list[int]) -> float:\n    return fn(y_true, y_pred)\n\ndef from_json(raw: Any) -> dict[str, Any]:        # Any at the boundary, then narrow\n    return dict(raw)\n\nprint(evaluate(accuracy, [1, 0, 1], [1, 1, 1]))` },
        { type: "callout", tone: "tip", text: "`Any` switches checking off for that value. Use it only at boundaries (raw JSON), then convert to real types." },
      ],
    },
    {
      id: "why",
      title: "What hints do (and don't)",
      kicker: "In an ML codebase",
      icon: Info,
      blocks: [
        { type: "table", head: ["They help…", "They don't…"], rows: [["show batch layouts: `-> tuple[list[str], list[int]]`", "validate data at runtime (use pydantic for that)"], ["stop `\"1e-3\"` being passed as `lr: float`", "check tensor shapes on their own"], ["force a `None` check for `path: str | None`", "replace tests"], ["make config-key refactors fail early", "fix logic bugs like dividing by zero"]] },
      ],
    },
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Recap",
      icon: Warning,
      blocks: [
        {
          type: "predict",
          id: "hints-not-saving",
          code: `def mean(xs: list[float]) -> float:\n    return sum(xs) / len(xs)\n\nprint(mean([]))`,
          options: ["0.0", "None", "ZeroDivisionError", "TypeError from the hint"],
          answer: 2,
          explain: "The hints are satisfied (an empty list of floats), but nothing checks the list is non-empty — so `len(xs)` is 0.",
        },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Thinking hints are enforced.", "Reading `Optional` as “can be omitted” — it means “may be None”.", "Bare `list` instead of `list[int]` — says nothing about contents.", "`dict[str, Any]` everywhere — use `TypedDict` for known keys.", "Mutable defaults are still a bug, hints or not."] },
      ],
    },
  ],

  exercises: [
    {
      id: "annotate_add",
      title: "Annotate add",
      level: "Easy",
      prompt: "Write `add(a, b)` with both arguments and the return value annotated as `int`.",
      hint: "`def add(a: int, b: int) -> int:`",
      starter: `def add(a, b):\n    return a + b`,
      solution: `def add(a: int, b: int) -> int:\n    return a + b`,
      tests: [
        { call: "add(2, 3)", expected: "5" },
        { call: "add.__annotations__ == {'a': int, 'b': int, 'return': int}", expected: "True", label: "annotations are int, int -> int" },
      ],
    },
    {
      id: "first_item",
      title: "first",
      level: "Easy",
      prompt: "Write `first(items: list[int]) -> int | None` returning the first item, or `None` for an empty list.",
      hint: "`if not items: return None`",
      starter: `def first(items):\n    pass`,
      solution: `def first(items: list[int]) -> int | None:\n    if not items:\n        return None\n    return items[0]`,
      tests: [
        { call: "first([7, 8])", expected: "7" },
        { call: "first([])", expected: "None" },
        { call: "first.__annotations__['return'] == (int | None)", expected: "True", label: "return type is int | None" },
      ],
    },
    {
      id: "as_int",
      title: "as_int",
      level: "Medium",
      prompt: "Write `as_int(value: int | str) -> int` that accepts either and returns an int (strip whitespace from strings).",
      hint: "`int(value.strip())` for str, `value` for int — or simply `int(str(value).strip())`.",
      starter: `def as_int(value):\n    pass`,
      solution: `def as_int(value: int | str) -> int:\n    if isinstance(value, str):\n        value = value.strip()\n    return int(value)`,
      tests: [
        { call: "as_int(' 42 ')", expected: "42" },
        { call: "as_int(7)", expected: "7" },
        { call: "as_int.__annotations__['value'] == (int | str)", expected: "True" },
      ],
    },
    {
      id: "metrics_typeddict",
      title: "Metrics TypedDict",
      level: "Medium",
      prompt: "Define a `TypedDict` called `Metrics` with `loss: float` and `accuracy: float`, and `summarize(m: Metrics) -> str` returning `\"loss=<loss>, acc=<accuracy>\"`.",
      hint: "`class Metrics(TypedDict): loss: float; accuracy: float`",
      starter: `from typing import TypedDict\n\n# define Metrics\n\ndef summarize(m):\n    pass`,
      solution: `from typing import TypedDict\n\nclass Metrics(TypedDict):\n    loss: float\n    accuracy: float\n\ndef summarize(m: Metrics) -> str:\n    return f"loss={m['loss']}, acc={m['accuracy']}"`,
      tests: [
        { call: "summarize({'loss': 0.3, 'accuracy': 0.9})", expected: "'loss=0.3, acc=0.9'" },
        { call: "Metrics.__annotations__", expected: "{'loss': float, 'accuracy': float}" },
      ],
    },
    {
      id: "batch_labels",
      title: "batch_labels",
      level: "Interview",
      prompt: "Each row has `text: str` and `label: int`. Define `Row` as a `TypedDict` and write a fully annotated `batch_labels(rows: list[Row]) -> list[int]`.",
      hint: "`return [row[\"label\"] for row in rows]`",
      starter: `from typing import TypedDict\n\ndef batch_labels(rows):\n    return [row["label"] for row in rows]`,
      solution: `from typing import TypedDict\n\nclass Row(TypedDict):\n    text: str\n    label: int\n\ndef batch_labels(rows: list[Row]) -> list[int]:\n    return [row["label"] for row in rows]`,
      tests: [
        { call: "batch_labels([{'text': 'a', 'label': 1}, {'text': 'b', 'label': 0}])", expected: "[1, 0]" },
        { call: "Row.__annotations__", expected: "{'text': str, 'label': int}" },
        { call: "batch_labels.__annotations__['return'] == list[int]", expected: "True" },
      ],
    },
  ],

  flashcards: [
    { q: "Do type hints stop a bad call at runtime?", a: "No. They're for tools (mypy, Pyright, editors); Python ignores them when running." },
    { q: "What does `list[int]` mean?", a: "A list whose items are ints." },
    { q: "What is `Optional[str]` equivalent to?", a: "`str | None` (or `Union[str, None]`)." },
    { q: "`Union[int, str]` vs `Optional[int]`?", a: "`Union[int, str]` is int or str; `Optional[int]` is int or None." },
    { q: "When is `TypedDict` better than `dict[str, Any]`?", a: "When the keys are known — it types each key separately while the value stays a plain dict." },
    { q: "When choose a dataclass over a TypedDict?", a: "When you want a real object with attribute access, defaults, methods or validation." },
  ],

  cheatsheet: `from typing import Optional, TypedDict, Callable

def f(xs: list[int]) -> float | None:
    return sum(xs) / len(xs) if xs else None

scores: dict[str, float] = {"a": 0.9}

class Sample(TypedDict):
    text: str
    label: int

Metric = Callable[[list[int], list[int]], float]

print(f([1, 2, 3]), f([]), f.__annotations__)`,

  resources: [
    { group: "Official docs", label: "typing", href: "https://docs.python.org/3/library/typing.html" },
    { group: "Official docs", label: "TypedDict", href: "https://docs.python.org/3/library/typing.html#typing.TypedDict" },
    { group: "Reference", label: "mypy cheat sheet", href: "https://mypy.readthedocs.io/en/stable/cheat_sheet_py3.html" },
  ],
};

export default lesson;
