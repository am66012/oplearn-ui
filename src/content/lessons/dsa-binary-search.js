import { Lightbulb, MagnifyingGlass, ArrowLineDown, Target, ArrowsClockwise, Warning } from "@phosphor-icons/react";
import { cells } from "../diagrams";

/**
 * Lesson: Binary search — the exact-match template, lower/upper bound, binary search on the answer (Koko),
 * rotated sorted arrays, peak finding
 * Source: AMJ/classnotes/dsa-binary-search.md · checklist AMJ/docs/03-dsa.md → "Binary Search — P0"
 */
const lesson = {
  id: "dsa-binary-search",
  phaseId: "dsa",
  title: "Binary Search",
  subtitle: "Halve the search space every step — O(log n)",
  minutes: 45,
  source: "AMJ/classnotes/dsa-binary-search.md",
  why: ["searching sorted data and indexes", "“minimum speed / capacity / time that works” questions", "threshold tuning and `bisect` in real code", "“write binary search without off-by-one bugs”"],
  outcomes: [
    "Write the exact-match template and lower bound without off-by-one errors",
    "Recognise a monotonic yes/no condition and binary search on the answer",
    "Search a rotated sorted array and find a peak",
    "State the invariant before you code",
  ],

  sections: [
    {
      id: "big-picture",
      title: "When can you throw away half?",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "Binary search looks at the middle and discards the half that **cannot** contain the answer. Each step halves the range, so a million items need about 20 steps: **O(log n)**. It works whenever the search space is **monotonic** — a sorted array, or a yes/no question whose answers go `no, no, …, no, yes, yes, …` as the input grows." },
        { type: "table", head: ["You see…", "Binary search over…"], rows: [["a sorted array, “find x / where to insert x”", "indices"], ["“minimum speed / capacity / days such that …”", "the answer value itself"], ["a rotated sorted array", "indices, checking which half is sorted"], ["“find a peak / local maximum”", "indices, walking uphill"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Say the invariant: “if the answer exists, it's in `[l, r]`.”", "Always shrink: `l = m + 1` or `r = m − 1` (or `r = m` in lower-bound style) — never `l = m`.", "`m = l + (r − l) // 2` (Python ints don't overflow, but say why in other languages)."] },
        { type: "callout", tone: "interview", text: "“When can you binary search on the answer?” → When you can write a check `feasible(x)` that is monotonic: once it's true for some x it stays true for every larger x (or the reverse). Then search the range of possible answers for the first x where it becomes true — e.g. the slowest eating speed that still finishes in h hours." },
      ],
    },
    {
      id: "template",
      title: "The exact-match template",
      kicker: "`while l <= r`, move past `m`",
      icon: MagnifyingGlass,
      blocks: [
        {
          type: "diagram",
          caption: "Searching for 23: `m` = 4 holds 16 < 23, so the answer can only be right of `m` — indices 0–4 are discarded and `l` = m + 1.",
          svg: cells({ rows: [{ cells: [2, 5, 8, 12, 16, 23, 38, 56, 72], tones: { 4: "accent", 5: "primary", 8: "primary" }, faded: [0, 1, 2, 3, 4] }], indices: true, spans: [{ from: 5, to: 8, label: "still possible" }], pointers: [{ i: 4, label: "m", tone: "accent" }, { i: 5, label: "new l" }, { i: 8, label: "r" }], label: "Binary search step" }),
        },
        { type: "code", code: `def binary_search(nums, target):\n    l, r = 0, len(nums) - 1\n    while l <= r:                      # range [l, r] is non-empty\n        m = l + (r - l) // 2\n        if nums[m] == target:\n            return m\n        if nums[m] < target:\n            l = m + 1                  # answer is right of m\n        else:\n            r = m - 1                  # answer is left of m\n    return -1\n\nnums = [2, 5, 8, 12, 16, 23, 38, 56, 72]\nprint(binary_search(nums, 23), binary_search(nums, 7))` },
        { type: "table", head: ["l", "r", "m", "nums[m]", "decision"], rows: [["0", "8", "4", "16", "16 < 23 → l = 5"], ["5", "8", "6", "38", "38 > 23 → r = 5"], ["5", "5", "5", "23", "found → 5"]] },
      ],
    },
    {
      id: "bounds",
      title: "Lower and upper bound",
      kicker: "The first index where a condition becomes true",
      icon: ArrowLineDown,
      blocks: [
        { type: "p", text: "**Lower bound** = the first index with `nums[i] >= x` (where x would be inserted to keep order; also the first occurrence). **Upper bound** = the first index with `nums[i] > x`. They use a half-open range `[l, r)` and `r = m` instead of `m − 1`, because `m` itself might be the answer." },
        { type: "code", code: `import bisect\n\ndef lower_bound(nums, x):\n    l, r = 0, len(nums)                # answer is in [l, r]; r = len means "after the end"\n    while l < r:\n        m = (l + r) // 2\n        if nums[m] >= x:\n            r = m                      # m could be the first one — keep it\n        else:\n            l = m + 1\n    return l\n\nnums = [1, 2, 2, 2, 5, 7]\nprint(lower_bound(nums, 2), bisect.bisect_left(nums, 2))     # first 2 → 1\nprint(bisect.bisect_right(nums, 2))                          # upper bound → 4\nprint("count of 2s:", bisect.bisect_right(nums, 2) - bisect.bisect_left(nums, 2))` },
        {
          type: "predict",
          id: "lower-loop",
          prompt: "In the lower-bound loop, what happens if you write `r = m - 1` instead of `r = m`?",
          options: ["Nothing changes", "It can skip the answer when `nums[m]` is the first match", "It becomes O(n)", "It never terminates"],
          answer: 1,
          explain: "When `nums[m] >= x`, index `m` may itself be the **first** match. `r = m − 1` throws it away, so you can return the wrong index.",
        },
      ],
    },
    {
      id: "answer",
      title: "Binary search on the answer",
      kicker: "Search the range of possible answers",
      icon: Target,
      blocks: [
        { type: "p", text: "**Koko Eating Bananas**: piles `[3, 6, 7, 11]`, `h = 8` hours, one pile per hour at most `k` bananas per hour. What's the smallest `k` that finishes in time? Faster always works if slower works, so `can_finish(k)` is monotonic: search `k` in `[1, max(piles)]` for the first true." },
        {
          type: "diagram",
          caption: "`can_finish(k)` for k = 1…11 is false, false, false, then true from k = 4 on. Binary search finds that first true without testing every speed.",
          svg: cells({ rows: [{ label: "k", cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], tones: { 3: "accent" } }, { label: "finishes?", cells: ["no", "no", "no", "yes", "yes", "yes", "yes", "yes", "yes", "yes", "yes"], tones: { 0: "red", 1: "red", 2: "red", 3: "primary", 4: "primary", 5: "primary", 6: "primary", 7: "primary", 8: "primary", 9: "primary", 10: "primary" } }], pointers: [{ row: 1, i: 3, label: "first yes", tone: "accent" }], cell: 40, label: "Monotonic feasibility" }),
        },
        { type: "code", code: `import math\n\ndef min_eating_speed(piles, h):\n    def can_finish(k):\n        return sum(math.ceil(p / k) for p in piles) <= h\n\n    l, r = 1, max(piles)\n    while l < r:                       # find the first k where can_finish is True\n        m = (l + r) // 2\n        if can_finish(m):\n            r = m\n        else:\n            l = m + 1\n    return l\n\nprint(min_eating_speed([3, 6, 7, 11], 8), min_eating_speed([30, 11, 23, 4, 20], 5))` },
      ],
    },
    {
      id: "rotated",
      title: "Rotated arrays and peaks",
      kicker: "One half is always in order",
      icon: ArrowsClockwise,
      blocks: [
        { type: "p", text: "A sorted array rotated at an unknown point (`[4, 5, 6, 7, 0, 1, 2]`) still has one useful property: at any `m`, **one of the two halves is sorted**. Check whether the target lies inside the sorted half's range; if yes go there, else go to the other half." },
        {
          type: "diagram",
          caption: "Searching 0: `m` = 3. The left half [4, 5, 6, 7] is sorted (4 ≤ 7) but 0 isn't in 4…7, so search the right half.",
          svg: cells({ rows: [{ cells: [4, 5, 6, 7, 0, 1, 2], tones: { 0: "muted", 1: "muted", 2: "muted", 3: "accent", 4: "primary", 5: "primary", 6: "primary" } }], indices: true, spans: [{ from: 0, to: 3, label: "sorted, no 0", tone: "muted" }, { from: 4, to: 6, label: "search here" }], pointers: [{ i: 3, label: "m", tone: "accent" }], label: "Rotated sorted array" }),
        },
        { type: "code", code: `def search_rotated(nums, target):\n    l, r = 0, len(nums) - 1\n    while l <= r:\n        m = (l + r) // 2\n        if nums[m] == target:\n            return m\n        if nums[l] <= nums[m]:                       # left half sorted\n            if nums[l] <= target < nums[m]:\n                r = m - 1\n            else:\n                l = m + 1\n        else:                                        # right half sorted\n            if nums[m] < target <= nums[r]:\n                l = m + 1\n            else:\n                r = m - 1\n    return -1\n\ndef find_peak(nums):                                 # any index bigger than its neighbours\n    l, r = 0, len(nums) - 1\n    while l < r:\n        m = (l + r) // 2\n        if nums[m] < nums[m + 1]:\n            l = m + 1                                # uphill to the right: a peak is there\n        else:\n            r = m\n    return l\n\nprint(search_rotated([4, 5, 6, 7, 0, 1, 2], 0), find_peak([1, 2, 3, 1]))` },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "The classic bugs",
      icon: Warning,
      blocks: [
        { type: "table", head: ["Style", "Loop", "Shrink", "Use for"], rows: [["closed `[l, r]`", "`while l <= r`", "`l = m + 1`, `r = m − 1`", "exact match"], ["half-open `[l, r)`", "`while l < r`", "`l = m + 1`, `r = m`", "first true / lower bound / answer search"]] },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Mixing the two styles (`while l < r` with `r = m − 1`).", "`l = m` — with `m = (l + r) // 2` this can loop forever.", "Binary searching data that isn't monotonic.", "Forgetting the empty-array or not-found case."] },
      ],
    },
  ],

  exercises: [
    {
      id: "binary_search",
      title: "binary_search",
      level: "Easy",
      prompt: "Write `binary_search(nums, target)` returning the index of `target` in the sorted list `nums`, or `-1`. O(log n).",
      hint: "`while l <= r`, `m = l + (r - l) // 2`, move `l = m + 1` or `r = m - 1`.",
      starter: `def binary_search(nums, target):\n    pass`,
      solution: `def binary_search(nums, target):\n    l, r = 0, len(nums) - 1\n    while l <= r:\n        m = l + (r - l) // 2\n        if nums[m] == target:\n            return m\n        if nums[m] < target:\n            l = m + 1\n        else:\n            r = m - 1\n    return -1`,
      tests: [
        { call: "binary_search([-1, 0, 3, 5, 9, 12], 9)", expected: "4" },
        { call: "binary_search([-1, 0, 3, 5, 9, 12], 2)", expected: "-1" },
        { call: "binary_search([], 1)", expected: "-1" },
      ],
    },
    {
      id: "lower_bound",
      title: "lower_bound",
      level: "Easy",
      prompt: "Write `lower_bound(nums, x)` returning the first index `i` with `nums[i] >= x` (or `len(nums)` if none) — without `bisect`.",
      hint: "Half-open `[0, len)`, `while l < r`, `r = m` when `nums[m] >= x`.",
      starter: `def lower_bound(nums, x):\n    pass`,
      solution: `def lower_bound(nums, x):\n    l, r = 0, len(nums)\n    while l < r:\n        m = (l + r) // 2\n        if nums[m] >= x:\n            r = m\n        else:\n            l = m + 1\n    return l`,
      tests: [
        { call: "lower_bound([1, 2, 2, 2, 5, 7], 2)", expected: "1" },
        { call: "lower_bound([1, 2, 2, 2, 5, 7], 3)", expected: "4", label: "insert position" },
        { call: "lower_bound([1, 2, 3], 10)", expected: "3", label: "past the end" },
      ],
    },
    {
      id: "min_eating_speed",
      title: "min_eating_speed",
      level: "Medium",
      prompt: "Koko eats from one pile per hour, at most `k` bananas per hour. Write `min_eating_speed(piles, h)` returning the smallest integer `k` that finishes all piles within `h` hours.",
      hint: "Hours at speed k = `sum(ceil(p / k))`. Binary search k in `[1, max(piles)]` for the first feasible value.",
      starter: `def min_eating_speed(piles, h):\n    pass`,
      solution: `import math\n\ndef min_eating_speed(piles, h):\n    l, r = 1, max(piles)\n    while l < r:\n        m = (l + r) // 2\n        if sum(math.ceil(p / m) for p in piles) <= h:\n            r = m\n        else:\n            l = m + 1\n    return l`,
      tests: [
        { call: "min_eating_speed([3, 6, 7, 11], 8)", expected: "4" },
        { call: "min_eating_speed([30, 11, 23, 4, 20], 5)", expected: "30" },
        { call: "min_eating_speed([30, 11, 23, 4, 20], 6)", expected: "23" },
      ],
    },
    {
      id: "search_rotated",
      title: "search_rotated",
      level: "Medium",
      prompt: "`nums` is a sorted list of distinct values rotated at an unknown pivot. Write `search_rotated(nums, target)` returning the index of `target` or `-1`, in O(log n).",
      hint: "At each `m`, decide which half is sorted (`nums[l] <= nums[m]`), then check if the target is inside that half's range.",
      starter: `def search_rotated(nums, target):\n    pass`,
      solution: `def search_rotated(nums, target):\n    l, r = 0, len(nums) - 1\n    while l <= r:\n        m = (l + r) // 2\n        if nums[m] == target:\n            return m\n        if nums[l] <= nums[m]:\n            if nums[l] <= target < nums[m]:\n                r = m - 1\n            else:\n                l = m + 1\n        else:\n            if nums[m] < target <= nums[r]:\n                l = m + 1\n            else:\n                r = m - 1\n    return -1`,
      tests: [
        { call: "search_rotated([4, 5, 6, 7, 0, 1, 2], 0)", expected: "4" },
        { call: "search_rotated([4, 5, 6, 7, 0, 1, 2], 3)", expected: "-1" },
        { call: "search_rotated([1], 1)", expected: "0" },
        { call: "search_rotated([5, 1, 3], 5)", expected: "0" },
      ],
    },
    {
      id: "find_min_rotated",
      title: "find_min_rotated",
      level: "Interview",
      prompt: "Write `find_min_rotated(nums)` returning the minimum of a rotated sorted list of distinct values in O(log n).",
      hint: "Compare `nums[m]` with `nums[r]`: if `nums[m] > nums[r]` the minimum is right of `m` (`l = m + 1`), else it's at `m` or left (`r = m`).",
      starter: `def find_min_rotated(nums):\n    pass`,
      solution: `def find_min_rotated(nums):\n    l, r = 0, len(nums) - 1\n    while l < r:\n        m = (l + r) // 2\n        if nums[m] > nums[r]:\n            l = m + 1\n        else:\n            r = m\n    return nums[l]`,
      tests: [
        { call: "find_min_rotated([3, 4, 5, 1, 2])", expected: "1" },
        { call: "find_min_rotated([4, 5, 6, 7, 0, 1, 2])", expected: "0" },
        { call: "find_min_rotated([11, 13, 15, 17])", expected: "11", label: "not rotated" },
      ],
    },
  ],

  flashcards: [
    { q: "When can you binary search on the answer?", a: "When feasible(x) is monotonic — false…false then true…true — so you can search the answer range for the first (or last) true." },
    { q: "Write the off-by-one-safe templates.", a: "Exact match: [l, r], while l <= r, l = m+1 / r = m−1. First true: [l, r), while l < r, r = m if true else l = m+1." },
    { q: "Lower vs upper bound?", a: "Lower: first index with nums[i] >= x (bisect_left). Upper: first index with nums[i] > x (bisect_right). Their difference counts x." },
    { q: "How do you search a rotated sorted array?", a: "At each m one half is sorted; if the target lies in that sorted half's range go there, otherwise go to the other half. O(log n)." },
    { q: "Time and space of binary search?", a: "O(log n) time, O(1) space iteratively." },
  ],

  cheatsheet: `import bisect, math

nums = [1, 2, 2, 2, 5, 7]
print("lower:", bisect.bisect_left(nums, 2), "upper:", bisect.bisect_right(nums, 2))

def first_true(lo, hi, ok):          # smallest x in [lo, hi] with ok(x)
    while lo < hi:
        m = (lo + hi) // 2
        if ok(m): hi = m
        else: lo = m + 1
    return lo

print("koko:", first_true(1, 11, lambda k: sum(math.ceil(p / k) for p in [3, 6, 7, 11]) <= 8))`,

  resources: [
    { group: "Practice", label: "NeetCode 150 — Binary Search", href: "https://neetcode.io/practice?tab=neetcode150" },
    { group: "Practice", label: "LeetCode 33 — Search in Rotated Sorted Array", href: "https://leetcode.com/problems/search-in-rotated-sorted-array/" },
    { group: "Practice", label: "LeetCode 875 — Koko Eating Bananas", href: "https://leetcode.com/problems/koko-eating-bananas/" },
    { group: "Official docs", label: "Python bisect module", href: "https://docs.python.org/3/library/bisect.html" },
  ],
};

export default lesson;
