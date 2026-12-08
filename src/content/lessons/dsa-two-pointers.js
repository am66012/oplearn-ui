import { Lightbulb, ArrowsLeftRight, ArrowsInLineHorizontal, Drop, Funnel, Palette, Warning } from "@phosphor-icons/react";
import { cells, bars } from "../diagrams";

/**
 * Lesson: Two pointers — opposite ends on sorted input, 3Sum, container with most water, trapping rain water,
 * reader/writer (remove duplicates), Dutch national flag (sort colors)
 * Source: AMJ/classnotes/dsa-two-pointers.md · checklist AMJ/docs/03-dsa.md → "Two Pointers — P0"
 */
const lesson = {
  id: "dsa-two-pointers",
  phaseId: "dsa",
  title: "Two Pointers",
  subtitle: "Two indices that only move forward — O(n) instead of O(n²)",
  minutes: 45,
  source: "AMJ/classnotes/dsa-two-pointers.md",
  why: ["pair and triplet sums", "in-place filtering with O(1) memory", "partitioning (the heart of quicksort)", "“why can you move that pointer?”"],
  outcomes: [
    "Recognise the three families: opposite ends, reader/writer, fast/slow",
    "Explain *why* moving a pointer never skips the answer",
    "Solve pair sum, 3Sum, container with most water and trapping rain water",
    "Filter and partition arrays in place",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Why two pointers work",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "A double loop checks every pair: O(n²). Two pointers check only the pairs that can still matter, because the data has an **order** that tells you which pointer to move. Each pointer only ever moves one way, so together they take at most n steps: **O(n)**." },
        { type: "table", head: ["Family", "Setup", "Typical problems"], rows: [["Opposite ends", "`l = 0`, `r = n − 1`, move inwards", "pair sum on sorted input, 3Sum, container, rain water, palindrome"], ["Reader / writer", "both start left; `r` reads every item, `w` writes the keepers", "remove duplicates, move zeros, in-place filters"], ["Fast / slow", "`fast` moves 2 steps, `slow` 1", "cycle detection, middle of a linked list (Linked Lists lesson)"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Before coding, say the rule: “if the sum is too small, move `l` right — that's the only way to increase it.”", "Opposite-ends pair sums need **sorted** input; unsorted Two Sum uses a hash map.", "Reader/writer: `w` is always the next free slot."] },
        { type: "callout", tone: "interview", text: "“Why does the opposite-ends pair sum need a sorted array?” → Sorting makes the sum monotonic: moving `l` right can only increase it and moving `r` left can only decrease it. So when the sum is too small, no pair using the current `l` can work — `l` is safe to discard." },
      ],
    },
    {
      id: "opposite",
      title: "Opposite ends on sorted input",
      kicker: "Too small → move left; too big → move right",
      icon: ArrowsLeftRight,
      blocks: [
        {
          type: "diagram",
          caption: "Target 9 in [1, 2, 4, 6, 8, 11]: 1 + 11 = 12 is too big, so drop 11 (`r −= 1`); 1 + 8 = 9 — found.",
          svg: cells({ rows: [{ cells: [1, 2, 4, 6, 8, 11], tones: { 0: "primary", 5: "muted", 4: "primary" }, faded: [5] }], indices: true, pointers: [{ i: 0, label: "l" }, { i: 4, label: "r" }, { i: 5, label: "r (was)", tone: "muted" }], label: "Opposite-ends pair sum" }),
        },
        { type: "code", code: `def two_sum_sorted(nums, target):\n    l, r = 0, len(nums) - 1\n    while l < r:\n        s = nums[l] + nums[r]\n        if s == target:\n            return [l, r]\n        if s < target:\n            l += 1          # need a bigger sum\n        else:\n            r -= 1          # need a smaller sum\n    return []\n\nprint(two_sum_sorted([1, 2, 4, 6, 8, 11], 9))` },
        { type: "p", text: "**3Sum** fixes one number and runs the pair search on the rest — after sorting, which also makes skipping duplicates easy. O(n²)." },
        { type: "code", code: `def three_sum(nums):\n    nums = sorted(nums)\n    out = []\n    for i in range(len(nums) - 2):\n        if i and nums[i] == nums[i - 1]:\n            continue                              # same first number as before\n        l, r = i + 1, len(nums) - 1\n        while l < r:\n            s = nums[i] + nums[l] + nums[r]\n            if s < 0:\n                l += 1\n            elif s > 0:\n                r -= 1\n            else:\n                out.append([nums[i], nums[l], nums[r]])\n                l, r = l + 1, r - 1\n                while l < r and nums[l] == nums[l - 1]:\n                    l += 1                        # skip duplicate second numbers\n    return out\n\nprint(three_sum([-1, 0, 1, 2, -1, -4]))` },
      ],
    },
    {
      id: "container",
      title: "Container with most water",
      kicker: "Move the shorter wall",
      icon: ArrowsInLineHorizontal,
      blocks: [
        { type: "p", text: "Area = width × the **shorter** height. Start with the widest container. Moving the taller wall inwards can never help — the width shrinks and the height is still capped by the shorter wall. So always move the shorter one." },
        { type: "code", code: `def max_area(height):\n    l, r = 0, len(height) - 1\n    best = 0\n    while l < r:\n        best = max(best, (r - l) * min(height[l], height[r]))\n        if height[l] < height[r]:\n            l += 1\n        else:\n            r -= 1\n    return best\n\nprint(max_area([1, 8, 6, 2, 5, 4, 8, 3, 7]))   # walls 8 and 7, width 7 → 49` },
      ],
    },
    {
      id: "rain",
      title: "Trapping rain water",
      kicker: "Water above a bar = min(left max, right max) − height",
      icon: Drop,
      blocks: [
        { type: "p", text: "Water sits on bar `i` up to the lower of the tallest bar on its left and the tallest on its right. The two-pointer version keeps `l_max` and `r_max`: whichever side has the smaller max is settled — its water level can't be raised by anything on the other side." },
        {
          type: "diagram",
          caption: "heights [0,1,0,2,1,0,1,3,2,1,2,1] trap 6 units (blue). Bar 5 (height 0) holds 2: min(left max 2, right max 3) − 0.",
          svg: bars({ heights: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1], water: [0, 0, 1, 0, 1, 2, 1, 0, 0, 1, 0, 0], label: "Elevation map with trapped water" }),
        },
        { type: "code", code: `def trap(height):\n    l, r = 0, len(height) - 1\n    l_max = r_max = water = 0\n    while l < r:\n        if height[l] < height[r]:          # left side is the limiting one\n            l_max = max(l_max, height[l])\n            water += l_max - height[l]\n            l += 1\n        else:\n            r_max = max(r_max, height[r])\n            water += r_max - height[r]\n            r -= 1\n    return water\n\nprint(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]), trap([4, 2, 0, 3, 2, 5]))` },
        { type: "callout", tone: "info", text: "In an interview, explain the O(n)-space version first (precompute `left_max[]` and `right_max[]`, then sum `min(...) − height`), then optimise to two pointers." },
      ],
    },
    {
      id: "reader-writer",
      title: "Reader / writer: remove duplicates in place",
      kicker: "`r` reads everything, `w` writes the keepers",
      icon: Funnel,
      blocks: [
        { type: "p", text: "In a sorted array duplicates are adjacent. `r` scans every element; whenever it finds a value different from the last one written, copy it to `w` and advance `w`. Everything before `w` is the answer. O(n), O(1) extra." },
        {
          type: "diagram",
          caption: "Mid-scan of [0,0,1,1,1,2,2,3]: [0, 1, 2] is already written; `r` has found 3, which goes to slot `w` = 3.",
          svg: cells({ rows: [{ cells: [0, 1, 2, 1, 1, 2, 2, 3], tones: { 0: "primary", 1: "primary", 2: "primary", 7: "accent" }, faded: [3, 4, 5, 6] }], indices: true, spans: [{ from: 0, to: 2, label: "kept so far" }], pointers: [{ i: 3, label: "w" }, { i: 7, label: "r", tone: "accent" }], label: "Reader and writer pointers" }),
        },
        { type: "code", code: `def remove_duplicates(nums):\n    if not nums:\n        return 0\n    w = 1\n    for r in range(1, len(nums)):\n        if nums[r] != nums[w - 1]:\n            nums[w] = nums[r]\n            w += 1\n    return w\n\na = [0, 0, 1, 1, 1, 2, 2, 3]\nk = remove_duplicates(a)\nprint(k, a[:k])` },
      ],
    },
    {
      id: "dutch-flag",
      title: "Sort colors (Dutch national flag)",
      kicker: "Three regions, one pass",
      icon: Palette,
      blocks: [
        { type: "p", text: "Sort an array of 0s, 1s and 2s in one pass with three pointers. Everything left of `lo` is 0, `lo..mid−1` is 1, right of `hi` is 2, and `mid..hi` is still unknown. Look at `nums[mid]`: a 0 swaps to `lo`, a 1 stays, a 2 swaps to `hi`." },
        {
          type: "diagram",
          caption: "Invariant mid-pass. After swapping a 2 to `hi`, **don't** advance `mid` — the value that came back from `hi` hasn't been checked yet.",
          svg: cells({ rows: [{ cells: [0, 0, 1, 1, 2, 0, 1, 2, 2], tones: { 0: "blue", 1: "blue", 2: "primary", 3: "primary", 7: "red", 8: "red" } }], spans: [{ from: 0, to: 1, label: "0s", tone: "blue" }, { from: 2, to: 3, label: "1s" }, { from: 4, to: 6, label: "unknown", tone: "muted" }, { from: 7, to: 8, label: "2s", tone: "red" }], pointers: [{ i: 2, label: "lo", tone: "blue" }, { i: 4, label: "mid", tone: "accent" }, { i: 6, label: "hi", tone: "red" }], label: "Dutch national flag regions" }),
        },
        { type: "code", code: `def sort_colors(nums):\n    lo, mid, hi = 0, 0, len(nums) - 1\n    while mid <= hi:\n        if nums[mid] == 0:\n            nums[lo], nums[mid] = nums[mid], nums[lo]\n            lo, mid = lo + 1, mid + 1\n        elif nums[mid] == 1:\n            mid += 1\n        else:\n            nums[mid], nums[hi] = nums[hi], nums[mid]\n            hi -= 1                       # mid stays: re-check the swapped-in value\n\na = [2, 0, 2, 1, 1, 0]\nsort_colors(a)\nprint(a)` },
        {
          type: "predict",
          id: "dutch-mid",
          prompt: "`nums[mid]` is 2, so you swap it with `nums[hi]` and do `hi -= 1`. Why not also do `mid += 1`?",
          options: ["It would be slower", "The value swapped in from `hi` hasn't been classified yet", "`mid` must never pass `lo`", "To keep the sort stable"],
          answer: 1,
          explain: "Whatever came from `hi` could be a 0, 1 or 2 — it still has to be checked, so `mid` stays put. (When swapping with `lo`, the incoming value is known to be a 1, so `mid` can advance.)",
        },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "Where two-pointer solutions break",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Opposite-ends pair sum on **unsorted** data.", "3Sum without sorting, or without skipping duplicates → repeated triplets.", "Sort colors: advancing `mid` after swapping with `hi`.", "Not moving either pointer in some branch → infinite loop.", "Container: moving the taller wall."] },
      ],
    },
  ],

  exercises: [
    {
      id: "two_sum_sorted",
      title: "two_sum_sorted",
      level: "Easy",
      prompt: "`nums` is sorted ascending. Write `two_sum_sorted(nums, target)` returning the indices `[l, r]` of two numbers that add up to `target`, using two pointers and O(1) extra space. Return `[]` if none.",
      hint: "Sum too small → `l += 1`; too big → `r -= 1`.",
      starter: `def two_sum_sorted(nums, target):\n    pass`,
      solution: `def two_sum_sorted(nums, target):\n    l, r = 0, len(nums) - 1\n    while l < r:\n        s = nums[l] + nums[r]\n        if s == target:\n            return [l, r]\n        if s < target:\n            l += 1\n        else:\n            r -= 1\n    return []`,
      tests: [
        { call: "two_sum_sorted([1, 2, 4, 6, 8, 11], 9)", expected: "[0, 4]" },
        { call: "two_sum_sorted([2, 7, 11, 15], 9)", expected: "[0, 1]" },
        { call: "two_sum_sorted([1, 2, 3], 7)", expected: "[]" },
      ],
    },
    {
      id: "remove_duplicates",
      title: "remove_duplicates",
      level: "Easy",
      prompt: "`nums` is sorted. Write `remove_duplicates(nums)` that moves the unique values to the front **in place** and returns how many there are (`k`).",
      hint: "Writer `w` starts at 1; copy `nums[r]` to `nums[w]` when it differs from `nums[w - 1]`.",
      starter: `def remove_duplicates(nums):\n    pass`,
      solution: `def remove_duplicates(nums):\n    if not nums:\n        return 0\n    w = 1\n    for r in range(1, len(nums)):\n        if nums[r] != nums[w - 1]:\n            nums[w] = nums[r]\n            w += 1\n    return w`,
      tests: [
        { call: "(lambda a: (lambda k: (k, a[:k]))(remove_duplicates(a)))([0, 0, 1, 1, 1, 2, 2, 3, 3, 4])", expected: "(5, [0, 1, 2, 3, 4])" },
        { call: "(lambda a: (lambda k: (k, a[:k]))(remove_duplicates(a)))([1, 1, 2])", expected: "(2, [1, 2])" },
        { call: "remove_duplicates([])", expected: "0" },
      ],
    },
    {
      id: "sort_colors",
      title: "sort_colors",
      level: "Medium",
      prompt: "Write `sort_colors(nums)` that sorts a list of 0s, 1s and 2s **in place** in one pass (don't call `sort`). It returns nothing.",
      hint: "`lo`, `mid`, `hi`: 0 → swap with `lo` and advance both; 1 → advance `mid`; 2 → swap with `hi`, decrement `hi` only.",
      starter: `def sort_colors(nums):\n    pass`,
      solution: `def sort_colors(nums):\n    lo, mid, hi = 0, 0, len(nums) - 1\n    while mid <= hi:\n        if nums[mid] == 0:\n            nums[lo], nums[mid] = nums[mid], nums[lo]\n            lo += 1\n            mid += 1\n        elif nums[mid] == 1:\n            mid += 1\n        else:\n            nums[mid], nums[hi] = nums[hi], nums[mid]\n            hi -= 1`,
      tests: [
        { call: "(lambda a: (sort_colors(a), a)[1])([2, 0, 2, 1, 1, 0])", expected: "[0, 0, 1, 1, 2, 2]" },
        { call: "(lambda a: (sort_colors(a), a)[1])([2, 2, 0])", expected: "[0, 2, 2]", label: "a 2 swapped in from hi" },
        { call: "(lambda a: (sort_colors(a), a)[1])([1])", expected: "[1]" },
      ],
    },
    {
      id: "three_sum",
      title: "three_sum",
      level: "Medium",
      prompt: "Write `three_sum(nums)` returning all **unique** triplets `[a, b, c]` with `a + b + c == 0`. Each triplet sorted ascending; the list of triplets sorted too.",
      hint: "Sort, fix `i`, two-pointer the rest; skip equal neighbours for `i` and after each match.",
      starter: `def three_sum(nums):\n    pass`,
      solution: `def three_sum(nums):\n    nums = sorted(nums)\n    out = []\n    for i in range(len(nums) - 2):\n        if i and nums[i] == nums[i - 1]:\n            continue\n        l, r = i + 1, len(nums) - 1\n        while l < r:\n            s = nums[i] + nums[l] + nums[r]\n            if s < 0:\n                l += 1\n            elif s > 0:\n                r -= 1\n            else:\n                out.append([nums[i], nums[l], nums[r]])\n                l += 1\n                r -= 1\n                while l < r and nums[l] == nums[l - 1]:\n                    l += 1\n    return out`,
      tests: [
        { call: "three_sum([-1, 0, 1, 2, -1, -4])", expected: "[[-1, -1, 2], [-1, 0, 1]]" },
        { call: "three_sum([0, 0, 0, 0])", expected: "[[0, 0, 0]]", label: "duplicates collapse to one triplet" },
        { call: "three_sum([0, 1, 1])", expected: "[]" },
      ],
    },
    {
      id: "trap",
      title: "trap",
      level: "Interview",
      prompt: "Write `trap(height)` returning how much rain water the elevation map traps, in O(n) time and O(1) extra space.",
      hint: "Two pointers with `l_max` / `r_max`; process the side whose height is smaller.",
      starter: `def trap(height):\n    pass`,
      solution: `def trap(height):\n    l, r = 0, len(height) - 1\n    l_max = r_max = water = 0\n    while l < r:\n        if height[l] < height[r]:\n            l_max = max(l_max, height[l])\n            water += l_max - height[l]\n            l += 1\n        else:\n            r_max = max(r_max, height[r])\n            water += r_max - height[r]\n            r -= 1\n    return water`,
      tests: [
        { call: "trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1])", expected: "6" },
        { call: "trap([4, 2, 0, 3, 2, 5])", expected: "9" },
        { call: "trap([])", expected: "0" },
      ],
    },
  ],

  flashcards: [
    { q: "Why does opposite-ends pair sum require a sorted array?", a: "Sorting makes the sum monotonic: moving l right only increases it, moving r left only decreases it — so a pointer can be discarded safely." },
    { q: "How do you avoid duplicate triplets in 3Sum?", a: "Sort first; skip an i equal to the previous i, and after a match skip l (and r) past equal neighbours." },
    { q: "Why move the shorter line in Container With Most Water?", a: "Area is capped by the shorter wall; moving the taller one shrinks the width without raising that cap, so it can never help." },
    { q: "What are the regions in Sort Colors?", a: "[0, lo) are 0s, [lo, mid) are 1s, [mid, hi] unknown, (hi, end] are 2s." },
    { q: "How much water sits above bar i?", a: "min(max height to the left, max height to the right) − height[i], or 0 if negative." },
  ],

  cheatsheet: `def pair(nums, t):
    l, r = 0, len(nums) - 1
    while l < r:
        s = nums[l] + nums[r]
        if s == t: return [l, r]
        l, r = (l + 1, r) if s < t else (l, r - 1)
    return []

def trap(h):
    l, r, lm, rm, w = 0, len(h) - 1, 0, 0, 0
    while l < r:
        if h[l] < h[r]: lm = max(lm, h[l]); w += lm - h[l]; l += 1
        else: rm = max(rm, h[r]); w += rm - h[r]; r -= 1
    return w

print(pair([1, 2, 4, 6, 8, 11], 9), trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]))`,

  resources: [
    { group: "Practice", label: "NeetCode 150 — Two Pointers", href: "https://neetcode.io/practice?tab=neetcode150" },
    { group: "Practice", label: "LeetCode 15 — 3Sum", href: "https://leetcode.com/problems/3sum/" },
    { group: "Practice", label: "LeetCode 42 — Trapping Rain Water", href: "https://leetcode.com/problems/trapping-rain-water/" },
    { group: "Practice", label: "LeetCode 75 — Sort Colors", href: "https://leetcode.com/problems/sort-colors/" },
  ],
};

export default lesson;
