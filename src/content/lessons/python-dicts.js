import { BookOpen, Funnel, GitMerge, Hash, Key, TreeStructure, Warning, Wrench } from "@phosphor-icons/react";

/**
 * Lesson: Python Dicts — get/set, defaultdict, comprehensions, merge
 * Source notes: AMJ/classnotes/python-dicts.md
 */
const lesson = {
  id: "dicts",
  phaseId: "python-for-ml",
  title: "Python Dicts",
  subtitle: "get/set, defaultdict, comprehensions, and merging",
  minutes: 40,
  source: "AMJ/classnotes/python-dicts.md",
  why: ["counting frequencies", "caching / memoization", "JSON-like nested data", "feature maps and configs", "graph adjacency lists"],
  outcomes: [
    "Read and write keys safely — `[]` vs `.get()`",
    "Explain why dict lookup is O(1) on average",
    "Count and group with `defaultdict`",
    "Merge dicts with `update`, `{**a, **b}`, `|` and `|=`",
  ],

  sections: [
    {
      id: "basics",
      title: "What is a dict?",
      kicker: "Key → value maps",
      icon: BookOpen,
      blocks: [
        { type: "p", text: "A dict maps **keys** to **values**. If lists are sequences, dicts are lookup tables. Since Python 3.7 they keep **insertion order**." },
        { type: "code", code: `user = {\n    "name": "Alice",\n    "age": 29,\n    "active": True,\n}\n\nprint(user["name"])\nuser["city"] = "NYC"     # add a key\nuser["age"] = 30         # overwrite\nprint(user)` },
        { type: "list", items: ["keys must be **hashable**", "values can be anything", "ordered by insertion (3.7+)", "mutable", "get / set / `in` are **O(1)** on average"] },
        { type: "p", text: "Ways to create one:" },
        { type: "code", code: `print(dict(a=1, b=2))\nprint(dict([("a", 1), ("b", 2)]))\nprint(dict.fromkeys(["x", "y"], 0))\nprint({n: n * n for n in range(5)})` },
      ],
    },

    {
      id: "hashing",
      title: "Why lookup is O(1)",
      kicker: "Hash tables under the hood",
      icon: Hash,
      blocks: [
        { type: "p", text: "A dict doesn't search for your key. It **hashes** the key into a number, uses that to pick a slot, and jumps straight there. Insert and look up keys below — compare the slots checked with how many items a plain list would scan:" },
        { type: "widget", name: "hash-table-viz" },
        { type: "callout", tone: "interview", text: "“Dictionary lookup is O(1) on average — the key is hashed to find its slot. Worst case is O(n) with heavy collisions, but we design for the average.”" },
      ],
    },

    {
      id: "get-set",
      title: "Get, set, and methods",
      kicker: "[] vs .get()",
      icon: Key,
      blocks: [
        {
          type: "compare",
          title: "Reading a key that might be missing",
          bad: { label: "KeyError if missing", code: `scores = {"alice": 95, "bob": 80}\nprint(scores["carol"])` },
          good: { label: "Default instead", code: `scores = {"alice": 95, "bob": 80}\nprint(scores.get("carol"))\nprint(scores.get("carol", 0))` },
          note: "Use `[]` when the key **must** exist (a missing key is a bug). Use `.get()` when missing keys are expected.",
        },
        { type: "code", code: `user = {"name": "Alice", "age": 29}\n\nprint(list(user.keys()), list(user.values()))\nfor key, value in user.items():\n    print(key, "->", value)\n\nprint(user.pop("age"))           # remove + return\nprint(user.pop("city", "N/A"))   # default if missing\nuser.update({"city": "NYC"})\nprint(user)` },
        {
          type: "predict",
          id: "dict-in",
          code: `d = {"a": 1, "b": 2}\nprint(1 in d)\nprint(1 in d.values())`,
          options: ["True\nTrue", "False\nTrue", "False\nFalse", "True\nFalse"],
          answer: 1,
          explain: "`in` on a dict checks **keys**, not values. To search values use `d.values()` — and note that's an O(n) scan.",
        },
      ],
    },

    {
      id: "missing-keys",
      title: "Missing-key patterns",
      kicker: "get, setdefault, defaultdict",
      icon: Wrench,
      blocks: [
        { type: "p", text: "Counting and grouping are where missing keys show up constantly. Three ways to handle them — all produce the same result:" },
        { type: "code", title: "pattern_get.py", code: `counts = {}\nfor w in ["a", "b", "a", "c", "a"]:\n    counts[w] = counts.get(w, 0) + 1\nprint(counts)` },
        { type: "code", title: "pattern_setdefault.py", code: `graph = {}\ngraph.setdefault("A", []).append("B")\ngraph.setdefault("A", []).append("C")\nprint(graph)` },
        { type: "code", title: "pattern_defaultdict.py", code: `from collections import defaultdict\n\nfreq = defaultdict(int)          # missing key -> 0\nfor w in ["a", "b", "a", "c", "a"]:\n    freq[w] += 1\nprint(dict(freq))\n\ngroups = defaultdict(list)       # missing key -> []\nfor kind, item in [("fruit", "apple"), ("fruit", "banana"), ("color", "red")]:\n    groups[kind].append(item)\nprint(dict(groups))` },
        { type: "table", head: ["Factory", "Default for a missing key"], rows: [["`defaultdict(int)`", "`0`"], ["`defaultdict(list)`", "`[]`"], ["`defaultdict(set)`", "`set()`"], ["`defaultdict(dict)`", "`{}`"]] },
        {
          type: "predict",
          id: "defaultdict-creates",
          code: `from collections import defaultdict\n\nd = defaultdict(int)\nif d["missing"] == 0:\n    pass\nprint(len(d))`,
          options: ["0", "1", "KeyError", "None"],
          answer: 1,
          explain: "Just **reading** a missing key on a `defaultdict` creates it. Use `\"missing\" in d` when you only want to check.",
        },
      ],
    },

    {
      id: "comprehensions",
      title: "Dict comprehensions",
      kicker: "Build and transform maps",
      icon: Funnel,
      blocks: [
        { type: "code", code: `nums = [1, 2, 3, 4]\nprint({n: n * n for n in nums})\nprint({n: n * n for n in nums if n % 2 == 0})\n\nscores = {"alice": 90, "bob": 70, "carol": 85}\nprint({k: v for k, v in scores.items() if v >= 80})\n\noriginal = {"a": 1, "b": 2}\nprint({v: k for k, v in original.items()})   # invert` },
        { type: "callout", tone: "warn", text: "Inverting only works cleanly when values are **unique** — duplicate values collapse into one key (the last one wins)." },
      ],
    },

    {
      id: "merging",
      title: "Merging dicts",
      kicker: "update, **, |, |=",
      icon: GitMerge,
      blocks: [
        { type: "p", text: "Four ways to merge. When both dicts have a key, the **right-hand** dict wins:" },
        {
          type: "compare",
          title: "New dict vs in place",
          bad: { label: "| builds a new dict", code: `a = {"x": 1, "y": 2}\nb = {"y": 9, "z": 3}\n\nmerged = a | b\nprint(merged)\nprint(a)          # unchanged` },
          good: { label: "|= and update() modify a", code: `a = {"x": 1, "y": 2}\nb = {"y": 9, "z": 3}\n\na |= b            # same as a.update(b)\nprint(a)` },
          note: "Neither side is “wrong” — pick based on whether the original must stay untouched. `|` and `|=` need Python **3.9+**; `{**a, **b}` works on older versions.",
        },
        { type: "code", code: `a = {"x": 1, "y": 2}\nb = {"y": 9, "z": 3}\nprint({**a, **b})\nprint({"lr": 0.1} | {"lr": 0.01})   # right side wins` },
      ],
    },

    {
      id: "nested",
      title: "Nested dicts & valid keys",
      kicker: "Configs, JSON, hashability",
      icon: TreeStructure,
      blocks: [
        { type: "code", code: `model = {\n    "name": "resnet",\n    "params": {"lr": 0.001, "epochs": 10},\n}\n\nprint(model["params"]["lr"])\nprint(model.get("optimizer", {}).get("momentum"))   # safe nested access` },
        { type: "p", text: "Keys must be hashable — roughly, immutable all the way down. Sort these:" },
        { type: "widget", name: "hashable-sorter" },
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
          title: "Changing a dict while looping over it",
          bad: { label: "RuntimeError", code: `d = {"a": 1, "b": 0, "c": 3}\nfor k in d:\n    if d[k] == 0:\n        del d[k]` },
          good: { label: "Build a new dict", code: `d = {"a": 1, "b": 0, "c": 3}\nd = {k: v for k, v in d.items() if v != 0}\nprint(d)` },
        },
        {
          type: "callout",
          tone: "warn",
          title: "Watch out for",
          items: [
            "`d[\"missing\"]` raises `KeyError`; `d.get(\"missing\")` returns `None`.",
            "Assuming dicts are unordered — they keep insertion order since 3.7.",
            "Reading a missing key on a `defaultdict` silently creates it.",
            "`x in d` checks keys, not values.",
          ],
        },
        { type: "widget", name: "complexity-sorter", props: { deck: "mixed" } },
      ],
    },
  ],

  exercises: [
    {
      id: "char_freq",
      title: "char_freq",
      level: "Easy",
      prompt: "Write `char_freq(text)` that counts how often each character appears, using a **normal dict** and `.get()`.",
      hint: "`counts[ch] = counts.get(ch, 0) + 1`",
      starter: `def char_freq(text):\n    pass`,
      solution: `def char_freq(text):\n    counts = {}\n    for ch in text:\n        counts[ch] = counts.get(ch, 0) + 1\n    return counts`,
      tests: [
        { call: "char_freq('hello')", expected: "{'h': 1, 'e': 1, 'l': 2, 'o': 1}" },
        { call: "char_freq('')", expected: "{}" },
      ],
    },
    {
      id: "safe_lookup",
      title: "safe_lookup",
      level: "Easy",
      prompt: "Write `safe_lookup(d, key)` that returns the value for `key`, or `\"unknown\"` if the key is missing.",
      hint: "`d.get(key, \"unknown\")`",
      starter: `def safe_lookup(d, key):\n    pass`,
      solution: `def safe_lookup(d, key):\n    return d.get(key, "unknown")`,
      tests: [
        { call: "safe_lookup({'a': 1}, 'a')", expected: "1" },
        { call: "safe_lookup({'a': 1}, 'b')", expected: "'unknown'" },
        { call: "safe_lookup({'a': None}, 'a')", expected: "None" },
      ],
    },
    {
      id: "parity_map",
      title: "parity_map",
      level: "Easy",
      prompt: "Write `parity_map(n)` returning a dict comprehension mapping each number `1..n` to `\"even\"` or `\"odd\"`.",
      hint: "`{i: (\"even\" if i % 2 == 0 else \"odd\") for i in range(1, n + 1)}`",
      starter: `def parity_map(n):\n    pass`,
      solution: `def parity_map(n):\n    return {i: ("even" if i % 2 == 0 else "odd") for i in range(1, n + 1)}`,
      tests: [
        { call: "parity_map(4)", expected: "{1: 'odd', 2: 'even', 3: 'odd', 4: 'even'}" },
        { call: "parity_map(0)", expected: "{}" },
      ],
    },
    {
      id: "word_freq",
      title: "word_freq",
      level: "Medium",
      prompt: "Write `word_freq(words)` using `defaultdict(int)`. Return a **plain dict**.",
      hint: "Count with `counts[w] += 1`, then `return dict(counts)`.",
      starter: `from collections import defaultdict\n\ndef word_freq(words):\n    pass`,
      solution: `from collections import defaultdict\n\ndef word_freq(words):\n    counts = defaultdict(int)\n    for w in words:\n        counts[w] += 1\n    return dict(counts)`,
      tests: [
        { call: "word_freq(['a', 'b', 'a', 'c', 'b', 'a'])", expected: "{'a': 3, 'b': 2, 'c': 1}" },
        { call: "type(word_freq(['x'])).__name__", expected: "'dict'", label: "returns a plain dict" },
      ],
    },
    {
      id: "group_pairs",
      title: "group_pairs",
      level: "Medium",
      prompt: "Write `group_pairs(pairs)` that groups `(category, item)` pairs into a dict of lists, keeping item order. Return a plain dict.",
      hint: "`defaultdict(list)` and `groups[key].append(value)`.",
      starter: `from collections import defaultdict\n\ndef group_pairs(pairs):\n    pass`,
      solution: `from collections import defaultdict\n\ndef group_pairs(pairs):\n    groups = defaultdict(list)\n    for key, value in pairs:\n        groups[key].append(value)\n    return dict(groups)`,
      tests: [
        { call: "group_pairs([('fruit', 'apple'), ('fruit', 'banana'), ('color', 'red')])", expected: "{'fruit': ['apple', 'banana'], 'color': ['red']}" },
        { call: "group_pairs([])", expected: "{}" },
      ],
    },
    {
      id: "merge_configs",
      title: "merge_configs",
      level: "Medium",
      prompt: "Write `merge_configs(defaults, overrides)` that returns a **new** merged dict where overrides win — without changing `defaults`.",
      hint: "`defaults | overrides` (or `{**defaults, **overrides}`).",
      starter: `def merge_configs(defaults, overrides):\n    pass`,
      solution: `def merge_configs(defaults, overrides):\n    return defaults | overrides`,
      tests: [
        { call: "merge_configs({'lr': 0.1, 'epochs': 5}, {'lr': 0.01})", expected: "{'lr': 0.01, 'epochs': 5}" },
        {
          call: "(lambda d: (merge_configs(d, {'lr': 9}), d)[1])({'lr': 0.1})",
          expected: "{'lr': 0.1}",
          label: "defaults is left unchanged",
        },
      ],
    },
    {
      id: "two_sum",
      title: "two_sum",
      level: "Interview",
      prompt: "The classic: write `two_sum(nums, target)` returning the indices `[i, j]` (i < j) of the two numbers that add up to `target`. Do it in **one pass** with a dict.",
      rules: ["`two_sum([2, 7, 11, 15], 9)` → `[0, 1]`", "Return `None` if no pair exists."],
      hint: "Store `value → index` as you go. For each `x`, check whether `target - x` is already in the dict.",
      starter: `def two_sum(nums, target):\n    pass`,
      solution: `def two_sum(nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n        need = target - x\n        if need in seen:\n            return [seen[need], i]\n        seen[x] = i\n    return None`,
      tests: [
        { call: "two_sum([2, 7, 11, 15], 9)", expected: "[0, 1]" },
        { call: "two_sum([3, 2, 4], 6)", expected: "[1, 2]" },
        { call: "two_sum([3, 3], 6)", expected: "[0, 1]" },
        { call: "two_sum([1, 2], 10)", expected: "None" },
      ],
    },
    {
      id: "get_lr",
      title: "get_lr",
      level: "Interview",
      prompt: "Configs are often partial. Write `get_lr(config)` that returns `config[\"params\"][\"lr\"]`, or `None` if either level is missing — no exceptions.",
      hint: "Chain `.get()` with an empty-dict default: `config.get(\"params\", {}).get(\"lr\")`.",
      starter: `def get_lr(config):\n    return config["params"]["lr"]`,
      solution: `def get_lr(config):\n    return config.get("params", {}).get("lr")`,
      tests: [
        { call: "get_lr({'params': {'lr': 0.001}})", expected: "0.001" },
        { call: "get_lr({'params': {}})", expected: "None" },
        { call: "get_lr({})", expected: "None" },
      ],
    },
  ],

  flashcards: [
    { q: "Why is dict lookup O(1) on average?", a: "Dicts are hash tables: the key is hashed to locate its slot directly instead of scanning all keys. Worst case O(n) with heavy collisions." },
    { q: "`d[key]` vs `d.get(key)`?", a: "`d[key]` raises `KeyError` if missing; `d.get(key, default)` returns the default (`None` if not given)." },
    { q: "What does `defaultdict` do?", a: "It calls a factory (`int`, `list`, …) to create a value the first time a missing key is accessed — no `if key not in d` boilerplate." },
    { q: "`a | b` vs `a |= b`?", a: "`a | b` returns a **new** merged dict; `a |= b` updates `a` in place. On conflicts the right side wins. Python 3.9+." },
    { q: "Why can't a list be a dict key?", a: "Keys must be hashable. Lists are mutable, so their hash could change after insertion and the key would be lost." },
    { q: "Are dicts ordered?", a: "Yes — since Python 3.7 they preserve insertion order." },
  ],

  cheatsheet: `from collections import defaultdict

d = {"a": 1}
d["b"] = 2
print(d.get("c", 0))

freq = defaultdict(int)
for w in ["x", "y", "x"]:
    freq[w] += 1
print(dict(freq))

squares = {n: n * n for n in range(5)}
print(squares)

a, b = {"x": 1, "y": 2}, {"y": 9}
print(a | b)       # new dict, right side wins
a |= b             # in place
print(a)`,

  resources: [
    { group: "Official docs", label: "Dictionaries", href: "https://docs.python.org/3/tutorial/datastructures.html#dictionaries" },
    { group: "Official docs", label: "collections.defaultdict", href: "https://docs.python.org/3/library/collections.html#collections.defaultdict" },
    { group: "Tutorials", label: "Real Python — Dictionaries", href: "https://realpython.com/python-dicts/" },
  ],
};

export default lesson;
