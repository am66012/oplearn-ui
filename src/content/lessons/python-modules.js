import { Compass, FileCode, FolderSimple, Package, Play, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Python Modules and Packages — if __name__ == "__main__"
 * Source notes: AMJ/classnotes/python-modules.md
 *
 * Demos write real .py files into the in-browser Python's filesystem and import them,
 * so import behavior and __name__ are genuine — no setup needed.
 */
const SETUP = `import sys, importlib
from pathlib import Path
sys.path.insert(0, ".")          # make the demo folder importable
importlib.invalidate_caches()
`;

const lesson = {
  id: "modules",
  phaseId: "python-for-ml",
  title: "Modules & Packages",
  subtitle: 'imports, packages, and if __name__ == "__main__"',
  minutes: 30,
  source: "AMJ/classnotes/python-modules.md",
  why: ["splitting training, data, and config code", "reusing functions across notebooks and scripts", "not running training on import", "explaining project layout"],
  outcomes: [
    "Explain what happens when Python imports a module",
    "Use `if __name__ == \"__main__\"` correctly",
    "Organize a package with `__init__.py` and relative imports",
    "Avoid import-time side effects, circular imports, and shadowing",
  ],

  sections: [
    {
      id: "modules",
      title: "What is a module?",
      kicker: "Any .py file",
      icon: FileCode,
      blocks: [
        { type: "p", text: "A module is just a `.py` file. This demo **writes a real file** into the in-browser Python, then imports it:" },
        { type: "code", code: `${SETUP}\nPath("math_utils.py").write_text('''\nprint("math_utils is being imported!")\n\nPI = 3.14159\n\ndef clamp(value, low, high):\n    return max(low, min(high, value))\n''')\nsys.modules.pop("math_utils", None)   # forget earlier demo runs\n\nimport math_utils\nprint(math_utils.clamp(15, 0, 10), math_utils.PI)\n\nimport math_utils                     # cached: the file does NOT run again\nfrom math_utils import clamp as c\nprint(c(-3, 0, 10))` },
        { type: "list", items: ["Python finds the file", "runs its top-level code **once**", "stores its names in a module object", "caches it in `sys.modules` — later imports reuse it"] },
        { type: "table", head: ["Style", "Use as"], rows: [["`import math_utils`", "`math_utils.clamp(...)`"], ["`import math_utils as mu`", "`mu.clamp(...)`"], ["`from math_utils import clamp`", "`clamp(...)`"], ["`from math_utils import *`", "avoid — unclear where names come from"]] },
      ],
    },
    {
      id: "main-guard",
      title: 'if __name__ == "__main__"',
      kicker: "Entry point vs import",
      icon: Play,
      blocks: [
        { type: "p", text: "Every module has a `__name__`. It's `\"__main__\"` when the file is **run directly**, and the module's name when it's **imported**:" },
        { type: "code", code: `${SETUP}\nimport runpy\n\nPath("train.py").write_text('''\ndef train():\n    print("training...")\n\nprint("__name__ is", repr(__name__))\n\nif __name__ == "__main__":\n    train()\n''')\nsys.modules.pop("train", None)\n\nprint("--- python train.py ---")\nrunpy.run_path("train.py", run_name="__main__")\n\nprint("--- import train ---")\nimport train          # defines train(), but does NOT call it` },
        { type: "table", head: ["How the file is used", "`__name__`"], rows: [["`python train.py`", "`\"__main__\"`"], ["`import train`", "`\"train\"`"]] },
        {
          type: "compare",
          title: "A module that trains on import",
          bad: { label: "Side effect at import time", code: `def train():\n    print("training...")\n    return {"f1": 0.7}\n\nresult = train()      # runs for anyone who imports this file\nprint(result)` },
          good: { label: "Guarded entry point", code: `def train():\n    print("training...")\n    return {"f1": 0.7}\n\ndef main():\n    print(train())\n\nif __name__ == "__main__":\n    main()` },
          note: "Put argument parsing and real work inside `main()`; importing stays safe and fast.",
        },
        { type: "callout", tone: "interview", text: "“`__name__ == '__main__'` means this file is the entry point, not an import. It keeps library code from running on import.”" },
      ],
    },
    {
      id: "packages",
      title: "Packages",
      kicker: "Folders of modules",
      icon: Package,
      blocks: [
        { type: "p", text: "A package is a folder of modules, marked with `__init__.py`. Inside it, use **relative imports** (`.` = this package). Build one for real:" },
        {
          type: "code",
          code: `${SETUP}\nimport shutil\nshutil.rmtree("churn", ignore_errors=True)\nPath("churn").mkdir()\nPath("churn/__init__.py").write_text('from .data import load_rows\\n__all__ = ["load_rows"]\\n')\nPath("churn/config.py").write_text("SEED = 42\\n")\nPath("churn/data.py").write_text('''\ndef load_rows():\n    return [{"tenure": 3}, {"tenure": 12}]\n''')\nPath("churn/train.py").write_text('''\nfrom .config import SEED\nfrom .data import load_rows\n\ndef run():\n    rows = load_rows()\n    return f"{len(rows)} rows, seed={SEED}"\n''')\nfor m in [m for m in sys.modules if m == "churn" or m.startswith("churn.")]:\n    del sys.modules[m]\n\nfrom churn.train import run\nimport churn\nprint(run())\nprint(churn.load_rows())      # re-exported by __init__.py`,
        },
        { type: "code", code: `# churn/\n#   __init__.py     public API (optional re-exports)\n#   config.py       SEED = 42\n#   data.py         load_rows()\n#   train.py        from .config import SEED  ← relative import\n#\n# Run package modules with -m so imports resolve:\n#   python -m churn.train\nprint("layout only")` },
      ],
    },
    {
      id: "search-path",
      title: "How Python finds modules",
      kicker: "sys.path and shadowing",
      icon: Compass,
      blocks: [
        { type: "list", items: ["the entry script's folder (or current directory)", "`PYTHONPATH`", "the standard library", "`site-packages` (where pip installs)"] },
        { type: "code", code: `import sys\nfor p in sys.path[:5]:\n    print(p)` },
        { type: "p", text: "Because your folder is searched **first**, a file named like a stdlib module hides it:" },
        { type: "code", code: `${SETUP}\nPath("random.py").write_text("def choice(x):\\n    return 'not the real random!'\\n")\nsys.modules.pop("random", None)\n\nimport random\nprint(random.choice([1, 2, 3]))\n\n# clean up so other demos get the real module back\nPath("random.py").unlink()\nsys.modules.pop("random", None)\nimport random\nprint(random.choice([1, 2, 3]) in [1, 2, 3])` },
        { type: "callout", tone: "warn", text: "Don't name your files `math.py`, `random.py`, `json.py`, `email.py`… if you also need the real ones." },
      ],
    },
    {
      id: "layout",
      title: "Scripts vs libraries",
      kicker: "A tiny ML project",
      icon: FolderSimple,
      blocks: [
        { type: "table", head: ["Kind", "Role", "`__main__` guard"], rows: [["library module", "imported functions / classes", "no side effects"], ["script / CLI", "meant to be executed", "yes — calls `main()`"]] },
        { type: "code", code: `# mlapp/\n#   __init__.py\n#   data.py      load_csv()\n#   model.py     train_model()\n#   cli.py       main() + if __name__ == "__main__"   ← the only entry point\nprint("one entry point, everything else importable")` },
      ],
    },
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Recap",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Heavy work at import time (loading data, training) — move it into `main()`.", "Circular imports (`a` imports `b` imports `a`) — move shared code into a third module.", "Running a package file directly (`python churn/train.py`) breaks relative imports — use `python -m churn.train`.", "`from module import *` hides where names come from."] },
      ],
    },
  ],

  exercises: [
    {
      id: "write_module",
      title: "Write and import a module",
      level: "Easy",
      prompt: "Write the file `greetings.py` containing `hello(name)` that returns `\"Hello, <name>\"`, then import it. Your code should leave `greetings` importable.",
      hint: "`Path(\"greetings.py\").write_text(...)` — the setup lines are already there.",
      starter: `${SETUP}Path("greetings.py").unlink(missing_ok=True)   # start clean\n\n# write greetings.py here\n`,
      solution: `${SETUP}Path("greetings.py").unlink(missing_ok=True)   # start clean\n\nPath("greetings.py").write_text('''\ndef hello(name):\n    return f"Hello, {name}"\n''')\nsys.modules.pop("greetings", None)`,
      tests: [
        { call: "(__import__('sys').modules.pop('greetings', None), __import__('greetings').hello('Ana'))[1]", expected: "'Hello, Ana'" },
      ],
    },
    {
      id: "fix_import_side_effect",
      title: "Fix the bug: training on import",
      level: "Medium",
      prompt: "This module trains as soon as it's imported. Restructure it with a `main()` and a `__main__` guard so importing it only defines functions.",
      hint: "Move the two bottom lines into `def main():` and call it under `if __name__ == \"__main__\":`.",
      starter: `CALLS = []\n\ndef train():\n    CALLS.append("train")\n    return {"f1": 0.7}\n\nresult = train()\nprint(result)`,
      solution: `CALLS = []\n\ndef train():\n    CALLS.append("train")\n    return {"f1": 0.7}\n\ndef main():\n    result = train()\n    print(result)\n\nif __name__ == "__main__":\n    main()`,
      tests: [
        { call: "callable(globals().get('main'))", expected: "True", label: "defines main()" },
        { call: "(lambda src: (lambda ns: (exec(src, ns), ns['CALLS'])[1])({'__name__': 'trainer'}))(__AMJ_SRC)", expected: "[]", label: "importing (name='trainer') doesn't train" },
        { call: "(lambda src: (lambda ns: (exec(src, ns), ns['CALLS'])[1])({'__name__': '__main__'}))(__AMJ_SRC)", expected: "['train']", label: "running as __main__ trains once" },
      ],
    },
    {
      id: "build_package",
      title: "Build a package",
      level: "Interview",
      prompt: "Create a package `app/` with `config.py` (`SEED = 7`) and `cli.py` that defines `get_seed()` returning `SEED` via a **relative import**.",
      hint: "In `cli.py`: `from .config import SEED`. Don't forget `app/__init__.py` (it can be empty).",
      starter: `${SETUP}\nimport shutil\nshutil.rmtree("app", ignore_errors=True)\nPath("app").mkdir()\n# write app/__init__.py, app/config.py, app/cli.py\n`,
      solution: `${SETUP}\nimport shutil\nshutil.rmtree("app", ignore_errors=True)\nPath("app").mkdir()\nPath("app/__init__.py").write_text("")\nPath("app/config.py").write_text("SEED = 7\\n")\nPath("app/cli.py").write_text("from .config import SEED\\n\\ndef get_seed():\\n    return SEED\\n")\nfor m in [m for m in sys.modules if m == "app" or m.startswith("app.")]:\n    del sys.modules[m]`,
      tests: [
        { call: "__import__('importlib').import_module('app.cli').get_seed()", expected: "7" },
        { call: "'from .config import' in open('app/cli.py').read()", expected: "True", label: "uses a relative import" },
      ],
    },
  ],

  flashcards: [
    { q: "Module vs package?", a: "A module is a `.py` file; a package is a folder of modules (marked with `__init__.py`)." },
    { q: "What is `__name__` when a file is run vs imported?", a: "`\"__main__\"` when run directly; the module's name (e.g. `\"train\"`) when imported." },
    { q: "Why use `if __name__ == \"__main__\"`?", a: "So the script's real work runs only when it's the entry point — importing it just defines functions." },
    { q: "Does importing a module twice run it twice?", a: "No — modules are cached in `sys.modules`, so the second import reuses the first." },
    { q: "What is a circular import and how do you fix it?", a: "Two modules importing each other. Move the shared code into a third module, or restructure so dependencies point one way." },
    { q: "Why `python -m pkg.module`?", a: "It runs the module as part of its package, so relative imports resolve correctly." },
  ],

  cheatsheet: `# library.py
def add(a, b):
    return a + b

def main():
    print(add(2, 3))

if __name__ == "__main__":
    main()

# pkg/
#   __init__.py
#   data.py
#   train.py      # from .data import load_csv
#
# python -m pkg.train`,

  resources: [
    { group: "Official docs", label: "Modules", href: "https://docs.python.org/3/tutorial/modules.html" },
    { group: "Official docs", label: "__main__", href: "https://docs.python.org/3/library/__main__.html" },
    { group: "Tutorials", label: "Real Python — Modules and packages", href: "https://realpython.com/python-modules-packages/" },
  ],
};

export default lesson;
