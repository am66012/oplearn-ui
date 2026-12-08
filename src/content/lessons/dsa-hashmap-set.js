import { Lightbulb, Hash, MagnifyingGlass, ListNumbers, SquaresFour, ClockCounterClockwise, Warning } from "@phosphor-icons/react";
import { cells, hashTable } from "../diagrams";

/**
 * Lesson: Hash map / set — how hashing works, average O(1), set vs dict, frequency maps, Two Sum,
 * top-k frequent (bucket sort), valid Sudoku (box id), LRU cache (map + doubly linked list / OrderedDict)
 * Source: AMJ/classnotes/dsa-hashmap-set.md · checklist AMJ/docs/03-dsa.md → "Hash Map / Set — P0"
 */
const lesson = {
  id: "dsa-hashmap-set",
  phaseId: "dsa",
  title: "Hash Maps & Sets",
  subtitle: "Store what you've seen, look up what you need — in O(1)",
  minutes: 40,
  source: "AMJ/classnotes/dsa-hashmap-set.md",
  why: ["turning O(n²) loops into O(n)", "counting, grouping and de-duplicating data", "feature lookups and caches in ML systems", "“design an LRU cache”"],
  outcomes: [
    "Explain how a hash table gives O(1) average lookups — and when it doesn't",
    "Pick a set, a dict, a Counter or a defaultdict for the job",
    "Solve Two Sum, top-k frequent and valid Sudoku in one pass",
    "Describe and build an LRU cache",
  ],

  sections: [
    {
      id: "big-picture",
      title: "The most useful trick in coding interviews",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "Most brute-force answers have the shape “for each item, search the rest” — **O(n²)**. A hash map removes the inner search: as you walk the data once, you **store what you've seen** and **look up what you need** in O(1) on average. That single idea solves Two Sum, duplicates, anagrams, frequencies and a large share of medium problems." },
        { type: "table", head: ["You need to know…", "Use", "Example"], rows: [["“have I seen this?”", "`set`", "contains duplicate"], ["“how many times?”", "`dict` / `Counter`", "top-k frequent, anagrams"], ["“where did I see it?”", "`dict` value → index", "Two Sum"], ["“which items belong together?”", "`defaultdict(list)`", "group anagrams"], ["“what was used least recently?”", "dict + linked list / `OrderedDict`", "LRU cache"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Replace the inner loop with a lookup.", "Say “O(1) **average**” — collisions make the worst case O(n).", "Keys must be hashable: use a `tuple`, never a `list`."] },
        { type: "callout", tone: "interview", text: "“Why is a hash map lookup O(1)?” → The key is hashed to a number that picks a bucket directly, so you jump to it instead of searching. With a good hash and a table that resizes as it fills, buckets stay tiny — O(1) on average; many collisions in one bucket degrade it toward O(n)." },
      ],
    },
    {
      id: "how",
      title: "How a hash table works",
      kicker: "Hash, pick a bucket, chain on collision",
      icon: Hash,
      blocks: [
        { type: "p", text: "A hash function turns the key into a number; `hash % size` picks a bucket. Two keys can land in the same bucket — a **collision** — and the table keeps both (here, chained in a list). When it gets too full it resizes, so buckets stay short." },
        {
          type: "diagram",
          caption: "Four keys, eight buckets. “cat” and “fig” collide in bucket 5 and are chained; looking up “fig” checks just those two entries, not the whole table.",
          svg: hashTable({ size: 8, entries: [{ key: "apple", value: 3, bucket: 1 }, { key: "cat", value: 7, bucket: 5 }, { key: "dog", value: 2, bucket: 3 }, { key: "fig", value: 9, bucket: 5 }], label: "Hash table with chaining" }),
        },
        { type: "table", head: ["Operation", "dict / set (average)", "worst case"], rows: [["insert, lookup, delete", "O(1)", "O(n) — all keys in one bucket"], ["iterate", "O(n)", "O(n)"]] },
        { type: "callout", tone: "info", text: "You won't implement collision handling in a normal coding round — but name it if asked: **chaining** (a list per bucket, as drawn) or **open addressing** (probe for the next free slot; Python's dict does this)." },
      ],
    },
    {
      id: "patterns",
      title: "Patterns: seen-set, frequency map, value → index",
      kicker: "Three shapes cover most problems",
      icon: MagnifyingGlass,
      blocks: [
        { type: "code", code: `from collections import Counter, defaultdict\n\ndef contains_duplicate(nums):          # seen-set, with early exit\n    seen = set()\n    for n in nums:\n        if n in seen:\n            return True\n        seen.add(n)\n    return False\n\nprint(contains_duplicate([1, 2, 3, 1]), contains_duplicate([1, 2, 3]))\nprint(Counter("mississippi").most_common(2))   # frequency map\n\ngroups = defaultdict(list)                   # grouping\nfor word in ["apple", "avocado", "banana"]:\n    groups[word[0]].append(word)\nprint(dict(groups))` },
        { type: "p", text: "**Two Sum** is the classic value → index map. Check for the complement **before** storing the current number, so an element can't pair with itself." },
        { type: "table", head: ["i", "n", "need = 9 − n", "in seen?", "seen after"], rows: [["0", "2", "7", "no", "{2: 0}"], ["1", "7", "2", "**yes → [0, 1]**", "—"]] },
        { type: "code", code: `def two_sum(nums, target):\n    seen = {}                       # value -> index\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n\nprint(two_sum([2, 7, 11, 15], 9), two_sum([3, 3], 6))` },
      ],
    },
    {
      id: "top-k",
      title: "Top K frequent elements",
      kicker: "Count, then bucket by frequency",
      icon: ListNumbers,
      blocks: [
        { type: "p", text: "Count with a `Counter`. A frequency can only be between 1 and n, so put each value in a bucket indexed by its count, then read buckets from the highest count down. O(n) — no sort needed. (A heap gives O(n log k) and is also fine to mention.)" },
        {
          type: "diagram",
          caption: "nums = [1, 1, 1, 2, 2, 3]: 1 appears 3 times, 2 twice, 3 once. Reading buckets from the right gives the top two: 1, then 2.",
          svg: cells({ rows: [{ label: "values", cells: ["—", "3", "2", "1", "—", "—", "—"], tones: { 3: "primary", 2: "primary", 1: "muted" } }], indices: true, spans: [{ from: 2, to: 3, label: "top k = 2" }], pointers: [{ i: 3, label: "read first" }], label: "Buckets indexed by frequency" }),
        },
        { type: "code", code: `from collections import Counter\n\ndef top_k_frequent(nums, k):\n    buckets = [[] for _ in range(len(nums) + 1)]   # index = frequency\n    for val, freq in Counter(nums).items():\n        buckets[freq].append(val)\n    out = []\n    for freq in range(len(buckets) - 1, 0, -1):\n        for val in buckets[freq]:\n            out.append(val)\n            if len(out) == k:\n                return out\n    return out\n\nprint(top_k_frequent([1, 1, 1, 2, 2, 3], 2))` },
      ],
    },
    {
      id: "sudoku",
      title: "Valid Sudoku",
      kicker: "Three sets per row, column and box",
      icon: SquaresFour,
      blocks: [
        { type: "p", text: "Each digit may appear once per row, once per column and once per 3×3 box. Keep a set for each of the 27 units and check them in one pass. The part people forget is the **box id**: `(r // 3) * 3 + c // 3`." },
        {
          type: "diagram",
          caption: "Box ids for a 9×9 board: cell (4, 7) is in box (4 // 3) * 3 + 7 // 3 = 3 + 2 = **5**.",
          svg: cells({
            rows: Array.from({ length: 9 }, (_, r) => ({
              cells: Array.from({ length: 9 }, (_, c) => Math.floor(r / 3) * 3 + Math.floor(c / 3)),
              tones: Object.fromEntries(Array.from({ length: 9 }, (_, c) => [c, r === 4 && c === 7 ? "accent" : (Math.floor(r / 3) + Math.floor(c / 3)) % 2 ? "primary" : null]).filter(([, t]) => t)),
            })),
            cell: 30,
            gap: 3,
            label: "Box ids of a sudoku board",
          }),
        },
        { type: "code", code: `def is_valid_sudoku(board):\n    rows = [set() for _ in range(9)]\n    cols = [set() for _ in range(9)]\n    boxes = [set() for _ in range(9)]\n    for r in range(9):\n        for c in range(9):\n            v = board[r][c]\n            if v == ".":\n                continue\n            b = (r // 3) * 3 + c // 3\n            if v in rows[r] or v in cols[c] or v in boxes[b]:\n                return False\n            rows[r].add(v); cols[c].add(v); boxes[b].add(v)\n    return True\n\nempty = [["."] * 9 for _ in range(9)]\nempty[0][0] = empty[1][1] = "5"          # same box twice\nprint(is_valid_sudoku(empty))` },
      ],
    },
    {
      id: "lru",
      title: "LRU cache",
      kicker: "Fast lookup plus fast recency order",
      icon: ClockCounterClockwise,
      blocks: [
        { type: "p", text: "An LRU cache needs O(1) `get` and `put`, and evicts the **least recently used** key when full. A dict alone gives fast lookup but no order; a list gives order but slow moves. The classic answer combines a **hash map** (key → node) with a **doubly linked list** ordered by recency, so a node can be unlinked and moved to the front in O(1)." },
        { type: "table", head: ["Call", "Cache after (most recent last)", "Returns"], rows: [["put(1, 1)", "[1]", ""], ["put(2, 2)", "[1, 2]", ""], ["get(1)", "[2, 1]", "1"], ["put(3, 3)", "[1, 3] — 2 evicted", ""], ["get(2)", "[1, 3]", "-1"]] },
        { type: "code", code: `from collections import OrderedDict\n\nclass LRUCache:\n    def __init__(self, capacity):\n        self.cap = capacity\n        self.data = OrderedDict()          # a dict that remembers order\n\n    def get(self, key):\n        if key not in self.data:\n            return -1\n        self.data.move_to_end(key)          # now most recently used\n        return self.data[key]\n\n    def put(self, key, value):\n        if key in self.data:\n            self.data.move_to_end(key)\n        self.data[key] = value\n        if len(self.data) > self.cap:\n            self.data.popitem(last=False)    # drop the least recently used\n\nc = LRUCache(2)\nc.put(1, 1); c.put(2, 2); print(c.get(1)); c.put(3, 3); print(c.get(2))` },
        { type: "callout", tone: "interview", text: "“Design an LRU cache.” → Hash map from key to a node in a doubly linked list ordered by recency. `get`: look up the node, move it to the front. `put`: update or insert at the front; if over capacity, remove the tail node and its map entry. Both O(1). In Python, `OrderedDict` with `move_to_end` / `popitem(last=False)` is the same structure." },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "Common slips",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["A `list` as a dict key → `TypeError`; use a `tuple`.", "Two Sum storing before checking (pairs an element with itself).", "Sudoku box id written as `r // 3 + c // 3` (collides boxes).", "LRU: updating a value without moving it to most recent.", "Claiming O(1) worst case."] },
      ],
    },
  ],

  exercises: [
    {
      id: "contains_duplicate",
      title: "contains_duplicate",
      level: "Easy",
      prompt: "Write `contains_duplicate(nums)` returning `True` if any value appears at least twice. Return as soon as you find one.",
      hint: "A `seen` set; return True the moment `n in seen`.",
      starter: `def contains_duplicate(nums):\n    pass`,
      solution: `def contains_duplicate(nums):\n    seen = set()\n    for n in nums:\n        if n in seen:\n            return True\n        seen.add(n)\n    return False`,
      tests: [
        { call: "contains_duplicate([1, 2, 3, 1])", expected: "True" },
        { call: "contains_duplicate([1, 2, 3, 4])", expected: "False" },
        { call: "contains_duplicate([])", expected: "False" },
      ],
    },
    {
      id: "two_sum",
      title: "two_sum",
      level: "Easy",
      prompt: "Write `two_sum(nums, target)` returning the indices `[i, j]` (i < j) of the two numbers that add up to `target`, in one pass. Exactly one answer exists.",
      hint: "Dict value → index; check `target - n` before storing `n`.",
      starter: `def two_sum(nums, target):\n    pass`,
      solution: `def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i`,
      tests: [
        { call: "two_sum([2, 7, 11, 15], 9)", expected: "[0, 1]" },
        { call: "two_sum([3, 2, 4], 6)", expected: "[1, 2]" },
        { call: "two_sum([3, 3], 6)", expected: "[0, 1]", label: "the same value twice" },
      ],
    },
    {
      id: "top_k_frequent",
      title: "top_k_frequent",
      level: "Medium",
      prompt: "Write `top_k_frequent(nums, k)` returning the `k` most frequent values, most frequent first. Frequencies in the tests are all different.",
      hint: "`Counter`, then bucket by frequency and read from the highest bucket down (or `most_common(k)`).",
      starter: `def top_k_frequent(nums, k):\n    pass`,
      solution: `from collections import Counter\n\ndef top_k_frequent(nums, k):\n    buckets = [[] for _ in range(len(nums) + 1)]\n    for val, freq in Counter(nums).items():\n        buckets[freq].append(val)\n    out = []\n    for freq in range(len(buckets) - 1, 0, -1):\n        for val in buckets[freq]:\n            out.append(val)\n            if len(out) == k:\n                return out\n    return out`,
      tests: [
        { call: "top_k_frequent([1, 1, 1, 2, 2, 3], 2)", expected: "[1, 2]" },
        { call: "top_k_frequent([4, 4, 4, 6, 6, 5, 5, 5, 5], 2)", expected: "[5, 4]" },
        { call: "top_k_frequent([7], 1)", expected: "[7]" },
      ],
    },
    {
      id: "is_valid_sudoku",
      title: "is_valid_sudoku",
      level: "Medium",
      prompt: "Write `is_valid_sudoku(board)` for a 9×9 list of lists of `\"1\"`–`\"9\"` or `\".\"`. Return `True` if no digit repeats in any row, column or 3×3 box (the board need not be solvable). `BOARD` is a valid example.",
      hint: "27 sets; box id `(r // 3) * 3 + c // 3`.",
      starter: `BOARD = [\n    ["5","3",".",".","7",".",".",".","."],\n    ["6",".",".","1","9","5",".",".","."],\n    [".","9","8",".",".",".",".","6","."],\n    ["8",".",".",".","6",".",".",".","3"],\n    ["4",".",".","8",".","3",".",".","1"],\n    ["7",".",".",".","2",".",".",".","6"],\n    [".","6",".",".",".",".","2","8","."],\n    [".",".",".","4","1","9",".",".","5"],\n    [".",".",".",".","8",".",".","7","9"],\n]\n\ndef is_valid_sudoku(board):\n    pass`,
      solution: `BOARD = [\n    ["5","3",".",".","7",".",".",".","."],\n    ["6",".",".","1","9","5",".",".","."],\n    [".","9","8",".",".",".",".","6","."],\n    ["8",".",".",".","6",".",".",".","3"],\n    ["4",".",".","8",".","3",".",".","1"],\n    ["7",".",".",".","2",".",".",".","6"],\n    [".","6",".",".",".",".","2","8","."],\n    [".",".",".","4","1","9",".",".","5"],\n    [".",".",".",".","8",".",".","7","9"],\n]\n\ndef is_valid_sudoku(board):\n    rows = [set() for _ in range(9)]\n    cols = [set() for _ in range(9)]\n    boxes = [set() for _ in range(9)]\n    for r in range(9):\n        for c in range(9):\n            v = board[r][c]\n            if v == ".":\n                continue\n            b = (r // 3) * 3 + c // 3\n            if v in rows[r] or v in cols[c] or v in boxes[b]:\n                return False\n            rows[r].add(v)\n            cols[c].add(v)\n            boxes[b].add(v)\n    return True`,
      tests: [
        { call: "is_valid_sudoku(BOARD)", expected: "True" },
        { call: "is_valid_sudoku([['8'] + row[1:] if i == 0 else row for i, row in enumerate(BOARD)])", expected: "False", label: "two 8s in the top-left box" },
        { call: "is_valid_sudoku([row[:8] + (['5'] if i == 1 else row[8:]) for i, row in enumerate(BOARD)])", expected: "False", label: "two 5s in row 1" },
      ],
    },
    {
      id: "lru_cache",
      title: "LRUCache",
      level: "Interview",
      prompt: "Implement `LRUCache(capacity)` with `get(key)` (the value, or `-1`) and `put(key, value)`, both O(1). When a put exceeds capacity, evict the least recently used key. Both `get` and `put` count as a use.",
      hint: "`OrderedDict`: `move_to_end(key)` on every use, `popitem(last=False)` to evict.",
      starter: `class LRUCache:\n    def __init__(self, capacity):\n        pass\n\n    def get(self, key):\n        pass\n\n    def put(self, key, value):\n        pass`,
      solution: `from collections import OrderedDict\n\nclass LRUCache:\n    def __init__(self, capacity):\n        self.cap = capacity\n        self.data = OrderedDict()\n\n    def get(self, key):\n        if key not in self.data:\n            return -1\n        self.data.move_to_end(key)\n        return self.data[key]\n\n    def put(self, key, value):\n        if key in self.data:\n            self.data.move_to_end(key)\n        self.data[key] = value\n        if len(self.data) > self.cap:\n            self.data.popitem(last=False)`,
      tests: [
        { call: "(lambda c: [c.put(1, 1), c.put(2, 2), c.get(1), c.put(3, 3), c.get(2), c.put(4, 4), c.get(1), c.get(3), c.get(4)])(LRUCache(2))", expected: "[None, None, 1, None, -1, None, -1, 3, 4]" },
        { call: "(lambda c: [c.put(1, 1), c.put(1, 10), c.put(2, 2), c.get(1)])(LRUCache(2))", expected: "[None, None, None, 10]", label: "updating a key keeps one copy" },
      ],
    },
  ],

  flashcards: [
    { q: "Why is a hash map lookup O(1) on average?", a: "The key's hash picks a bucket directly; with a good hash and resizing, buckets hold very few items. Many collisions degrade it toward O(n)." },
    { q: "Design an LRU cache: which structures?", a: "A hash map key → node plus a doubly linked list ordered by recency: O(1) lookup and O(1) move-to-front / evict-tail. In Python, OrderedDict." },
    { q: "Set or dict for Contains Duplicate?", a: "A set — you only need membership. Loop with early exit, or compare len(nums) with len(set(nums))." },
    { q: "How does bucket sort give O(n) top-k frequent?", a: "Frequencies are between 1 and n, so bucket values by count in a list of n+1 lists and read from the highest bucket down." },
    { q: "What is a hash collision?", a: "Two keys mapping to the same bucket. Tables handle it with chaining (a list per bucket) or open addressing (probing for another slot)." },
  ],

  cheatsheet: `from collections import Counter, OrderedDict

nums = [4, 4, 4, 6, 6, 5, 5, 5, 5]
print("dup?", len(nums) != len(set(nums)), "| top 2:", [v for v, _ in Counter(nums).most_common(2)])
seen = {}
for i, n in enumerate([2, 7, 11, 15]):
    if 9 - n in seen: print("two sum:", [seen[9 - n], i]); break
    seen[n] = i
r, c = 4, 7
print("sudoku box of (4,7):", (r // 3) * 3 + c // 3)`,

  resources: [
    { group: "Practice", label: "NeetCode 150 — Arrays & Hashing", href: "https://neetcode.io/practice?tab=neetcode150" },
    { group: "Practice", label: "LeetCode 347 — Top K Frequent Elements", href: "https://leetcode.com/problems/top-k-frequent-elements/" },
    { group: "Practice", label: "LeetCode 36 — Valid Sudoku", href: "https://leetcode.com/problems/valid-sudoku/" },
    { group: "Practice", label: "LeetCode 146 — LRU Cache", href: "https://leetcode.com/problems/lru-cache/" },
  ],
};

export default lesson;
