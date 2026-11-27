import { CheckSquare, Database, Equals, Lock, Scales, Snowflake, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Python dataclasses — structured data
 * Source notes: AMJ/classnotes/python-dataclasses.md
 */
const lesson = {
  id: "dataclasses",
  phaseId: "python-for-ml",
  title: "Dataclasses",
  subtitle: "typed records with generated __init__, __repr__ and __eq__",
  minutes: 25,
  source: "AMJ/classnotes/python-dataclasses.md",
  why: ["training configs", "samples and predictions", "experiment records", "replacing ambiguous tuples and dicts"],
  outcomes: [
    "Define a dataclass with defaults",
    "Use `field(default_factory=list)` for mutable defaults",
    "Make records immutable with `frozen=True`",
    "Validate in `__post_init__` and convert with `asdict`",
  ],

  sections: [
    {
      id: "basics",
      title: "A basic dataclass",
      kicker: "Less boilerplate",
      icon: Database,
      blocks: [
        { type: "p", text: "`@dataclass` reads your annotated fields and generates `__init__`, `__repr__` and `__eq__`:" },
        {
          type: "compare",
          title: "Hand-written vs dataclass",
          bad: { label: "Lots of boilerplate", code: `class Point:\n    def __init__(self, x: float, y: float):\n        self.x = x\n        self.y = y\n\n    def __repr__(self):\n        return f"Point(x={self.x!r}, y={self.y!r})"\n\n    def __eq__(self, other):\n        return (self.x, self.y) == (other.x, other.y)\n\nprint(Point(1.5, 2.5), Point(1, 2) == Point(1, 2))` },
          good: { label: "Same behavior", code: `from dataclasses import dataclass\n\n@dataclass\nclass Point:\n    x: float\n    y: float\n\nprint(Point(1.5, 2.5), Point(1, 2) == Point(1, 2))` },
        },
        {
          type: "compare",
          title: "Why not a tuple?",
          bad: { label: "Which number is which?", code: `def evaluate():\n    return 0.91, 0.88      # f1? accuracy? callers forget\n\nf1, acc = evaluate()\nprint(f1, acc)` },
          good: { label: "Named fields", code: `from dataclasses import dataclass\n\n@dataclass(frozen=True)\nclass EvalResult:\n    f1: float\n    accuracy: float\n\ndef evaluate() -> EvalResult:\n    return EvalResult(f1=0.91, accuracy=0.88)\n\nr = evaluate()\nprint(r, r.accuracy)` },
        },
      ],
    },
    {
      id: "defaults",
      title: "Defaults & default_factory",
      kicker: "The mutable-default trap, again",
      icon: CheckSquare,
      blocks: [
        { type: "code", code: `from dataclasses import dataclass\n\n@dataclass\nclass TrainConfig:\n    model: str               # required fields first\n    epochs: int = 10\n    lr: float = 0.001\n\nprint(TrainConfig("resnet"))\nprint(TrainConfig("cnn", epochs=3))` },
        {
          type: "compare",
          title: "A list default",
          bad: { label: "ValueError at class definition", code: `from dataclasses import dataclass\n\n@dataclass\nclass Experiment:\n    name: str\n    tags: list = []` },
          good: { label: "A fresh list per instance", code: `from dataclasses import dataclass, field\n\n@dataclass\nclass Experiment:\n    name: str\n    tags: list[str] = field(default_factory=list)\n\na, b = Experiment("run-1"), Experiment("run-2")\na.tags.append("baseline")\nprint(a.tags, b.tags)` },
          note: "Dataclasses refuse a bare `[]` default precisely to stop the shared-list bug. `default_factory` is called for each new instance.",
        },
      ],
    },
    {
      id: "frozen",
      title: "frozen=True",
      kicker: "Immutable records",
      icon: Snowflake,
      blocks: [
        { type: "code", code: `from dataclasses import dataclass, FrozenInstanceError\n\n@dataclass(frozen=True)\nclass Prediction:\n    label: str\n    confidence: float\n\n    def is_confident(self, threshold: float = 0.8) -> bool:\n        return self.confidence >= threshold\n\np = Prediction("cat", 0.91)\nprint(p.is_confident(), {p: "hashable, so it can be a dict key"})\ntry:\n    p.confidence = 0.2\nexcept FrozenInstanceError as e:\n    print("FrozenInstanceError:", e)` },
        {
          type: "predict",
          id: "frozen-list",
          code: `from dataclasses import dataclass\n\n@dataclass(frozen=True)\nclass Box:\n    items: list\n\nb = Box([1])\nb.items.append(2)\nprint(b.items)`,
          options: ["[1]", "[1, 2]", "FrozenInstanceError", "TypeError"],
          answer: 1,
          explain: "Frozen stops **reassigning** fields (`b.items = ...`), but the list object inside can still be mutated — immutability is shallow, just like tuples.",
        },
      ],
    },
    {
      id: "equality",
      title: "Equality",
      kicker: "By value, not identity",
      icon: Equals,
      blocks: [
        { type: "code", code: `from dataclasses import dataclass\n\n@dataclass\nclass P:\n    x: int\n\nclass Plain:\n    def __init__(self, x):\n        self.x = x\n\nprint(P(1) == P(1))          # compares fields\nprint(Plain(1) == Plain(1))  # compares identity` },
      ],
    },
    {
      id: "post-init",
      title: "__post_init__ and asdict",
      kicker: "Validation and logging",
      icon: Lock,
      blocks: [
        { type: "p", text: "Type hints aren't validation — `TrainConfig(\"m\", epochs=\"ten\")` would happily construct. Validate in `__post_init__`, which runs right after the generated `__init__`:" },
        { type: "code", code: `from dataclasses import dataclass, asdict, astuple\n\n@dataclass\nclass TrainConfig:\n    model_name: str\n    epochs: int = 10\n    lr: float = 1e-3\n\n    def __post_init__(self) -> None:\n        if self.epochs < 1:\n            raise ValueError("epochs must be >= 1")\n        if self.lr <= 0:\n            raise ValueError("lr must be > 0")\n\ncfg = TrainConfig("resnet", epochs=5)\nprint(asdict(cfg))       # e.g. mlflow.log_params(asdict(cfg))\nprint(astuple(cfg))\n\ntry:\n    TrainConfig("bad", epochs=0)\nexcept ValueError as e:\n    print("ValueError:", e)` },
      ],
    },
    {
      id: "compare",
      title: "dataclass vs NamedTuple vs TypedDict",
      kicker: "Choosing",
      icon: Scales,
      blocks: [
        { type: "table", head: ["", "dataclass", "NamedTuple", "TypedDict"], rows: [["Access", "`obj.x`", "`obj.x` and `obj[0]`", "`d[\"x\"]`"], ["Mutable", "yes (unless frozen)", "no", "yes (it's a dict)"], ["Methods", "yes", "yes", "no"], ["Best for", "configs, records with behavior", "small immutable records", "dicts at API boundaries"]] },
        { type: "callout", tone: "interview", text: "“I use a dataclass when I want a typed object. I use a TypedDict when the value has to stay a dict, like a JSON row.”" },
        { type: "callout", tone: "tip", text: "Also worth knowing: `@dataclass(slots=True)` (less memory, 3.10+) and `@dataclass(order=True)` (adds `<`, `>`… by field order — only when ordering is meaningful)." },
      ],
    },
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Recap",
      icon: Warning,
      blocks: [
        {
          type: "compare",
          title: "Default before required",
          bad: { label: "TypeError", code: `from dataclasses import dataclass\n\n@dataclass\nclass Bad:\n    epochs: int = 10\n    model: str` },
          good: { label: "Required fields first", code: `from dataclasses import dataclass\n\n@dataclass\nclass Good:\n    model: str\n    epochs: int = 10\n\nprint(Good("cnn"))` },
        },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Mutable defaults without `field(default_factory=...)`.", "Expecting runtime type checks — validate in `__post_init__`.", "Freezing an object that holds a list — the list can still change.", "Forcing a dataclass onto ragged JSON whose keys change every time."] },
      ],
    },
  ],

  exercises: [
    {
      id: "user_dc",
      title: "User",
      level: "Easy",
      prompt: "Create a dataclass `User` with `name: str` and `active: bool = True`.",
      hint: "`@dataclass` above the class; fields as annotations.",
      starter: `from dataclasses import dataclass\n\nclass User:\n    pass`,
      solution: `from dataclasses import dataclass\n\n@dataclass\nclass User:\n    name: str\n    active: bool = True`,
      tests: [
        { call: "repr(User('Ana'))", expected: "\"User(name='Ana', active=True)\"" },
        { call: "User('Ana') == User('Ana', True)", expected: "True" },
        { call: "User('Bo', active=False).active", expected: "False" },
      ],
    },
    {
      id: "experiment_dc",
      title: "Experiment",
      level: "Easy",
      prompt: "Create a dataclass `Experiment` with `name: str` and `tags: list[str]` defaulting to a **new** empty list per instance.",
      hint: "`field(default_factory=list)`",
      starter: `from dataclasses import dataclass, field\n\n@dataclass\nclass Experiment:\n    pass`,
      solution: `from dataclasses import dataclass, field\n\n@dataclass\nclass Experiment:\n    name: str\n    tags: list[str] = field(default_factory=list)`,
      tests: [
        { call: "(lambda a, b: (a.tags.append('x'), b.tags)[1])(Experiment('a'), Experiment('b'))", expected: "[]", label: "instances don't share the list" },
        { call: "Experiment('a', ['t']).tags", expected: "['t']" },
      ],
    },
    {
      id: "prediction_dc",
      title: "Prediction (frozen)",
      level: "Medium",
      prompt: "Create a frozen dataclass `Prediction(label: str, confidence: float)` with `is_confident(threshold=0.8)`.",
      hint: "`@dataclass(frozen=True)`",
      starter: `from dataclasses import dataclass\n\nclass Prediction:\n    pass`,
      solution: `from dataclasses import dataclass\n\n@dataclass(frozen=True)\nclass Prediction:\n    label: str\n    confidence: float\n\n    def is_confident(self, threshold: float = 0.8) -> bool:\n        return self.confidence >= threshold`,
      tests: [
        { call: "Prediction('cat', 0.91).is_confident()", expected: "True" },
        { call: "Prediction('cat', 0.5).is_confident(0.4)", expected: "True" },
        { call: "__raises(setattr, Prediction('cat', 0.9), 'confidence', 0.1)", expected: "'FrozenInstanceError'", label: "fields can't be reassigned" },
      ],
    },
    {
      id: "loader_config",
      title: "LoaderConfig validation",
      level: "Medium",
      prompt: "Create a dataclass `LoaderConfig(batch_size: int, shuffle: bool = True)` that raises `ValueError` in `__post_init__` if `batch_size < 1`.",
      hint: "`def __post_init__(self): if self.batch_size < 1: raise ValueError(...)`",
      starter: `from dataclasses import dataclass\n\n@dataclass\nclass LoaderConfig:\n    pass`,
      solution: `from dataclasses import dataclass\n\n@dataclass\nclass LoaderConfig:\n    batch_size: int\n    shuffle: bool = True\n\n    def __post_init__(self) -> None:\n        if self.batch_size < 1:\n            raise ValueError("batch_size must be >= 1")`,
      tests: [
        { call: "LoaderConfig(32).batch_size", expected: "32" },
        { call: "__raises(LoaderConfig, 0)", expected: "'ValueError'" },
      ],
    },
    {
      id: "summary_dc",
      title: "TrainConfig + summary",
      level: "Interview",
      prompt: "Create `TrainConfig(model_name: str, epochs: int = 10, lr: float = 0.001)` and `summary(cfg)` returning `\"<model> for <epochs> epochs at lr=<lr>\"`. Also write `to_params(cfg)` returning a plain dict of the fields.",
      hint: "`asdict(cfg)` for `to_params`.",
      starter: `from dataclasses import dataclass, asdict\n\n# TrainConfig, summary, to_params`,
      solution: `from dataclasses import dataclass, asdict\n\n@dataclass\nclass TrainConfig:\n    model_name: str\n    epochs: int = 10\n    lr: float = 0.001\n\ndef summary(cfg: TrainConfig) -> str:\n    return f"{cfg.model_name} for {cfg.epochs} epochs at lr={cfg.lr}"\n\ndef to_params(cfg: TrainConfig) -> dict:\n    return asdict(cfg)`,
      tests: [
        { call: "summary(TrainConfig('resnet', epochs=5))", expected: "'resnet for 5 epochs at lr=0.001'" },
        { call: "to_params(TrainConfig('cnn'))", expected: "{'model_name': 'cnn', 'epochs': 10, 'lr': 0.001}" },
      ],
    },
  ],

  flashcards: [
    { q: "What does `@dataclass` generate?", a: "`__init__`, `__repr__` and `__eq__` from the annotated fields (plus more with options like `order=True`)." },
    { q: "How do you give a field a default empty list safely?", a: "`tags: list[str] = field(default_factory=list)` — a new list per instance." },
    { q: "What does `frozen=True` do?", a: "Blocks reassigning fields (raises `FrozenInstanceError`) and makes instances hashable if all fields are." },
    { q: "When does `__post_init__` run?", a: "Right after the generated `__init__` — the place for validation and derived fields." },
    { q: "dataclass vs TypedDict?", a: "A dataclass is a real object with attributes, defaults and methods; a TypedDict types a plain dict that must stay a dict." },
    { q: "How do you log a config dataclass to MLflow?", a: "`mlflow.log_params(asdict(cfg))`." },
  ],

  cheatsheet: `from dataclasses import dataclass, field, asdict

@dataclass
class TrainConfig:
    model: str
    epochs: int = 10
    tags: list[str] = field(default_factory=list)

    def __post_init__(self) -> None:
        if self.epochs < 1:
            raise ValueError("epochs must be >= 1")

@dataclass(frozen=True)
class Prediction:
    label: str
    confidence: float

cfg = TrainConfig("resnet")
print(cfg, asdict(cfg), Prediction("cat", 0.9))`,

  resources: [
    { group: "Official docs", label: "dataclasses", href: "https://docs.python.org/3/library/dataclasses.html" },
    { group: "Tutorials", label: "Real Python — Data classes", href: "https://realpython.com/python-data-classes/" },
    { group: "Reference", label: "PEP 557", href: "https://peps.python.org/pep-0557/" },
  ],
};

export default lesson;
