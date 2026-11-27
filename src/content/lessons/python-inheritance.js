import { ArrowBendDownRight, GitFork, PuzzlePiece, Stack, TreeStructure, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Python Inheritance — super(), method overriding
 * Source notes: AMJ/classnotes/python-inheritance.md
 */
const lesson = {
  id: "inheritance",
  phaseId: "python-for-ml",
  title: "Inheritance",
  subtitle: "overriding, super(), MRO, and composition",
  minutes: 30,
  source: "AMJ/classnotes/python-inheritance.md",
  why: ["custom exceptions", "PyTorch nn.Module subclasses", "custom Dataset classes", "specialized trainers and callbacks"],
  outcomes: [
    "Override a parent method in a child class",
    "Extend parent behavior with `super()`",
    "Explain what the MRO is and how `super()` follows it",
    "Choose composition over inheritance when it fits better",
  ],

  sections: [
    {
      id: "basics",
      title: "Inheritance & overriding",
      kicker: "Reuse, then specialize",
      icon: TreeStructure,
      blocks: [
        { type: "p", text: "A child class inherits everything from its parent. Defining a method with the same name **overrides** it:" },
        { type: "code", code: `class Animal:\n    def speak(self):\n        return "..."\n\n    def describe(self):\n        return f"I say {self.speak()}"\n\nclass Dog(Animal):\n    def speak(self):\n        return "woof"\n\nclass Fish(Animal):\n    pass\n\nprint(Dog().describe())    # inherited describe, overridden speak\nprint(Fish().describe())` },
        { type: "callout", tone: "tip", text: "Python has no method **overloading** (same name, different signatures). A method with the same name simply replaces the parent's." },
      ],
    },
    {
      id: "super",
      title: "Extending with super()",
      kicker: "Parent behavior + more",
      icon: ArrowBendDownRight,
      blocks: [
        { type: "p", text: "Often you want the parent's behavior **plus** something extra. `super()` calls the parent's version:" },
        { type: "code", code: `class Animal:\n    def __init__(self, name):\n        self.name = name\n\n    def info(self):\n        return f"Animal:{self.name}"\n\nclass Dog(Animal):\n    def __init__(self, name, breed):\n        super().__init__(name)      # set up the parent part\n        self.breed = breed\n\n    def info(self):\n        return f"{super().info()}, breed={self.breed}"\n\nprint(Dog("Rex", "Lab").info())` },
        {
          type: "compare",
          title: "Forgetting super().__init__",
          bad: { label: "Parent attributes missing", code: `class Animal:\n    def __init__(self, name):\n        self.name = name\n\nclass Dog(Animal):\n    def __init__(self, name, breed):\n        self.breed = breed\n\nprint(Dog("Rex", "Lab").name)` },
          good: { label: "Parent initialized", code: `class Animal:\n    def __init__(self, name):\n        self.name = name\n\nclass Dog(Animal):\n    def __init__(self, name, breed):\n        super().__init__(name)\n        self.breed = breed\n\nprint(Dog("Rex", "Lab").name)` },
        },
        {
          type: "predict",
          id: "super-chain",
          code: `class A:\n    def f(self):\n        return "A"\n\nclass B(A):\n    def f(self):\n        return "B-" + super().f()\n\nprint(B().f())`,
          options: ["B", "A", "B-A", "RecursionError"],
          answer: 2,
          explain: "`B.f` runs first, then `super().f()` calls `A.f`, giving `\"B-\" + \"A\"`.",
        },
      ],
    },
    {
      id: "checks",
      title: "isinstance & issubclass",
      kicker: "Type checks that respect inheritance",
      icon: Stack,
      blocks: [
        { type: "code", code: `class Animal: ...\nclass Dog(Animal): ...\n\nd = Dog()\nprint(isinstance(d, Dog), isinstance(d, Animal))\nprint(issubclass(Dog, Animal), issubclass(Animal, Dog))\nprint(type(d) == Animal)    # exact type — False` },
        { type: "callout", tone: "info", text: "This is why `isinstance(obj, Base)` beats `type(obj) == Base` — from the Types lesson." },
      ],
    },
    {
      id: "mro",
      title: "Multiple inheritance & MRO",
      kicker: "Which parent wins?",
      icon: GitFork,
      blocks: [
        { type: "p", text: "A class can have several parents. The **Method Resolution Order (MRO)** is the exact order Python searches for a method — left to right, children before parents:" },
        { type: "code", code: `class A:\n    def hello(self):\n        return "A"\n\nclass B:\n    def hello(self):\n        return "B"\n\nclass C(A, B):\n    pass\n\nprint(C().hello())\nprint([k.__name__ for k in C.__mro__])` },
        { type: "p", text: "`super()` means “the **next** class in the MRO”, not strictly “my parent” — which is what lets every class in a diamond run exactly once:" },
        { type: "code", code: `class Base:\n    def setup(self):\n        print("Base")\n\nclass Left(Base):\n    def setup(self):\n        print("Left")\n        super().setup()\n\nclass Right(Base):\n    def setup(self):\n        print("Right")\n        super().setup()\n\nclass Child(Left, Right):\n    def setup(self):\n        print("Child")\n        super().setup()\n\nChild().setup()\nprint([k.__name__ for k in Child.__mro__])` },
        { type: "callout", tone: "interview", text: "“`super()` calls the next method in the MRO. That makes cooperative multiple inheritance work — but prefer composition when hierarchies get complicated.”" },
      ],
    },
    {
      id: "composition",
      title: "Composition vs inheritance",
      kicker: "is-a vs has-a",
      icon: PuzzlePiece,
      blocks: [
        {
          type: "compare",
          bad: { label: "Inheritance — a Car is not an Engine", code: `class Engine:\n    def start(self):\n        return "vroom"\n\nclass Car(Engine):\n    pass\n\nprint(Car().start())` },
          good: { label: "Composition — a Car has an Engine", code: `class Engine:\n    def start(self):\n        return "vroom"\n\nclass Car:\n    def __init__(self):\n        self.engine = Engine()\n\n    def start(self):\n        return self.engine.start()\n\nprint(Car().start())` },
          note: "Inheritance models **is-a**; composition models **has-a**. If subclassing feels forced, compose.",
        },
      ],
    },
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Recap",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Forgetting `super().__init__(...)` — parent attributes go missing.", "Overriding a method and accidentally dropping parent behavior you still needed.", "Deep, fragile hierarchies — keep them shallow.", "Expecting overloading — Python just replaces the method."] },
        { type: "code", code: `class PipelineError(Exception):\n    pass\n\nclass DataError(PipelineError):\n    pass\n\ntry:\n    raise DataError("bad csv")\nexcept PipelineError as e:          # catches every subclass\n    print(type(e).__name__, "-", e)` },
      ],
    },
  ],

  exercises: [
    {
      id: "vehicle",
      title: "Vehicle / Car",
      level: "Easy",
      prompt: "Create `Vehicle` with `move()` returning `\"moving\"`, and `Car(Vehicle)` overriding it to return `\"driving\"`.",
      hint: "Same method name in the child.",
      starter: `class Vehicle:\n    pass\n\nclass Car(Vehicle):\n    pass`,
      solution: `class Vehicle:\n    def move(self):\n        return "moving"\n\nclass Car(Vehicle):\n    def move(self):\n        return "driving"`,
      tests: [
        { call: "Vehicle().move()", expected: "'moving'" },
        { call: "Car().move()", expected: "'driving'" },
        { call: "isinstance(Car(), Vehicle)", expected: "True" },
      ],
    },
    {
      id: "employee",
      title: "Person / Employee",
      level: "Easy",
      prompt: "`Person(name)` has `info()` → `\"Person:<name>\"`. Create `Employee(Person)` taking `name` and `role`, whose `info()` returns `\"Person:<name>, role=<role>\"` using `super()`.",
      hint: "`super().__init__(name)` and `super().info()`.",
      starter: `class Person:\n    def __init__(self, name):\n        self.name = name\n\n    def info(self):\n        return f"Person:{self.name}"\n\nclass Employee(Person):\n    pass`,
      solution: `class Person:\n    def __init__(self, name):\n        self.name = name\n\n    def info(self):\n        return f"Person:{self.name}"\n\nclass Employee(Person):\n    def __init__(self, name, role):\n        super().__init__(name)\n        self.role = role\n\n    def info(self):\n        return f"{super().info()}, role={self.role}"`,
      tests: [
        { call: "Employee('Ana', 'ML Engineer').info()", expected: "'Person:Ana, role=ML Engineer'" },
        { call: "Employee('Ana', 'x').name", expected: "'Ana'" },
      ],
    },
    {
      id: "filtered_logger",
      title: "FilteredLogger",
      level: "Medium",
      prompt: "`Logger.log(msg)` appends to `self.lines`. Write `FilteredLogger(Logger)` whose `log` ignores empty messages and otherwise calls the parent.",
      hint: "`if not msg: return` then `super().log(msg)`.",
      starter: `class Logger:\n    def __init__(self):\n        self.lines = []\n\n    def log(self, msg):\n        self.lines.append(msg)\n\nclass FilteredLogger(Logger):\n    pass`,
      solution: `class Logger:\n    def __init__(self):\n        self.lines = []\n\n    def log(self, msg):\n        self.lines.append(msg)\n\nclass FilteredLogger(Logger):\n    def log(self, msg):\n        if not msg:\n            return\n        super().log(msg)`,
      tests: [{ call: "(lambda l: (l.log('a'), l.log(''), l.log('b'), l.lines)[3])(FilteredLogger())", expected: "['a', 'b']" }],
    },
    {
      id: "square",
      title: "Shape / Rectangle / Square",
      level: "Interview",
      prompt: "Build `Shape` (its `area()` raises `NotImplementedError`), `Rectangle(Shape)` with `w`, `h`, and `Square(Rectangle)` that only takes `side`.",
      hint: "`Square.__init__` calls `super().__init__(side, side)`.",
      starter: `class Shape:\n    pass\n\nclass Rectangle(Shape):\n    pass\n\nclass Square(Rectangle):\n    pass`,
      solution: `class Shape:\n    def area(self):\n        raise NotImplementedError\n\nclass Rectangle(Shape):\n    def __init__(self, w, h):\n        self.w = w\n        self.h = h\n\n    def area(self):\n        return self.w * self.h\n\nclass Square(Rectangle):\n    def __init__(self, side):\n        super().__init__(side, side)`,
      tests: [
        { call: "Rectangle(2, 5).area()", expected: "10" },
        { call: "Square(4).area()", expected: "16" },
        { call: "isinstance(Square(1), Shape)", expected: "True" },
        { call: "__raises(Shape().area)", expected: "'NotImplementedError'", label: "Shape().area() raises NotImplementedError" },
      ],
    },
    {
      id: "error_hierarchy",
      title: "Exception hierarchy",
      level: "Interview",
      prompt: "Create `PipelineError(Exception)`, plus `DataError` and `ModelError` that subclass it. Then write `run(step)` that raises `DataError` for `\"data\"`, `ModelError` for `\"model\"`, and returns `\"ok\"` otherwise.",
      hint: "Empty class bodies are fine: `class DataError(PipelineError): pass`.",
      starter: `# define the exceptions\n\ndef run(step):\n    pass`,
      solution: `class PipelineError(Exception):\n    pass\n\nclass DataError(PipelineError):\n    pass\n\nclass ModelError(PipelineError):\n    pass\n\ndef run(step):\n    if step == "data":\n        raise DataError("bad csv")\n    if step == "model":\n        raise ModelError("fit failed")\n    return "ok"`,
      tests: [
        { call: "run('train')", expected: "'ok'" },
        { call: "issubclass(DataError, PipelineError) and issubclass(ModelError, PipelineError)", expected: "True" },
        { call: "__raises(run, 'data')", expected: "'DataError'", label: "run('data') raises DataError" },
        { call: "__raises(run, 'model')", expected: "'ModelError'", label: "run('model') raises ModelError" },
      ],
    },
  ],

  flashcards: [
    { q: "What is method overriding?", a: "A child class defines a method with the same name as the parent's, replacing its behavior for the child." },
    { q: "What does `super()` do?", a: "It calls the next method in the MRO — usually the parent's implementation — so you can extend rather than replace it." },
    { q: "Why call `super().__init__()` in a child constructor?", a: "So the parent sets up its own attributes. Skip it and those attributes won't exist." },
    { q: "What is the MRO?", a: "The Method Resolution Order: the sequence of classes Python searches for an attribute. See it with `Class.__mro__`." },
    { q: "Inheritance vs composition?", a: "Inheritance models is-a; composition (holding another object as an attribute) models has-a and is often more flexible." },
    { q: "`isinstance` vs `issubclass`?", a: "`isinstance(obj, C)` checks an object; `issubclass(A, B)` checks a class. Both respect inheritance." },
  ],

  cheatsheet: `class Parent:
    def __init__(self, name):
        self.name = name
    def info(self):
        return self.name

class Child(Parent):
    def __init__(self, name, role):
        super().__init__(name)        # parent setup
        self.role = role
    def info(self):                   # override + extend
        return f"{super().info()} ({self.role})"

c = Child("Ana", "engineer")
print(c.info())
print(isinstance(c, Parent), [k.__name__ for k in Child.__mro__])`,

  resources: [
    { group: "Official docs", label: "Inheritance", href: "https://docs.python.org/3/tutorial/classes.html#inheritance" },
    { group: "Official docs", label: "super()", href: "https://docs.python.org/3/library/functions.html#super" },
    { group: "Tutorials", label: "Real Python — Inheritance and composition", href: "https://realpython.com/inheritance-composition-python/" },
  ],
};

export default lesson;
