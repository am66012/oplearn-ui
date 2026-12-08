import { Lightbulb, BracketsSquare, ChartLineUp, ArrowsClockwise, Rows, Stack, Warning } from "@phosphor-icons/react";
import { cells, intervals } from "../diagrams";

/**
 * Lesson: Arrays — costs, prefix sums, Kadane, Two Sum / stock, product except self, merge intervals, rotate
 * Source: AMJ/classnotes/dsa-arrays.md · checklist AMJ/docs/03-dsa.md → "Arrays — P0"
 */
const lesson = {
  id: "dsa-arrays",
  phaseId: "dsa",
  title: "Arrays: Prefix Sums, Kadane & Intervals",
  subtitle: "The patterns behind most medium array problems",
  minutes: 45,
  source: "AMJ/classnotes/dsa-arrays.md",
  why: ["the first question in most coding screens", "range queries in O(1)", "“explain Kadane's algorithm”", "every later pattern is an array loop done smarter"],
  outcomes: [
    "Know the cost of every array operation and when slicing copies",
    "Answer any range-sum query in O(1) with a prefix array",
    "Find the maximum subarray with Kadane's “extend or restart”",
    "Solve product-except-self, merge intervals and rotate in place",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Why arrays come first",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "An array is a row of slots you can jump to by index in **O(1)**. That one property makes it the base of almost everything: strings are arrays of characters, matrices are arrays of arrays, and two pointers, sliding windows and prefix sums are all *array loops done smarter*." },
        { type: "p", text: "Interviewers use array problems to see if you can move from a brute-force **O(n²)** double loop to a single **O(n)** pass by keeping the right running state: a running minimum, a running sum, a hash map of what you've seen." },
        { type: "table", head: ["Pattern", "Turns this…", "…into this"], rows: [["Prefix sums", "re-adding a range for every query", "two lookups per query"], ["Kadane", "checking every subarray, O(n²)", "one pass with “extend or restart”"], ["Running min/max", "comparing every pair (buy/sell)", "one pass"], ["Sort then scan", "comparing every interval pair", "O(n log n) sort + one pass"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Say the brute force first, then name its bottleneck, then the pattern that removes it.", "Ask: in place? duplicates? negatives? empty input?", "Most O(n) array answers keep 1–2 running variables."] },
        { type: "callout", tone: "interview", text: "“How would you find two numbers that sum to a target in O(n)?” → One pass with a hash map from value to index: for each number, check whether `target − n` is already in the map; if not, store `n`." },
      ],
    },
    {
      id: "basics",
      title: "Indexing, slicing and costs",
      kicker: "What each operation really costs",
      icon: BracketsSquare,
      blocks: [
        {
          type: "diagram",
          caption: "`a[1:3]` covers indices 1 and 2 — the end index is excluded. Slicing **copies** those elements into a new list.",
          svg: cells({ rows: [{ cells: [10, 20, 30, 40], tones: { 1: "primary", 2: "primary" } }], indices: true, spans: [{ from: 1, to: 2, label: "a[1:3]" }], pointers: [{ i: 3, label: "a[-1]", tone: "muted" }], label: "Array a = [10, 20, 30, 40] with the slice a[1:3] highlighted" }),
        },
        { type: "table", head: ["Operation", "Time", "Note"], rows: [["`a[i]`, `a[i] = x`", "O(1)", "jump straight to the slot"], ["`a.append(x)`", "O(1) amortized", "occasionally resizes"], ["`a.insert(i, x)`, `a.pop(i)`", "O(n)", "shifts everything after `i`"], ["`x in a`, scan", "O(n)", "use a set for repeated lookups"], ["`a[l:r]`, `a[::-1]`", "O(r − l)", "creates a copy"]] },
        { type: "code", code: `a = [10, 20, 30, 40]\nprint(a[0], a[-1], a[1:3], a[::-1])\nfor i, v in enumerate(a):          # index and value together\n    if i and v > a[i - 1]:\n        print(f"a[{i}]={v} is bigger than its left neighbour {a[i - 1]}")` },
        { type: "callout", tone: "warn", text: "“O(1) extra space” rules out `a[::-1]` and other slice copies as the answer — move indices instead." },
      ],
    },
    {
      id: "prefix",
      title: "Prefix sums",
      kicker: "Any range sum in O(1)",
      icon: Stack,
      blocks: [
        { type: "p", text: "Build `pref` where `pref[i]` is the sum of the first `i` elements (`pref[0] = 0`). Then the sum of `a[l..r]` (inclusive) is `pref[r + 1] − pref[l]`: everything up to `r`, minus everything before `l`." },
        {
          type: "diagram",
          caption: "sum(a[1..3]) = pref[4] − pref[1] = 14 − 3 = 11, i.e. 1 + 4 + 6.",
          svg: cells({
            rows: [
              { label: "a", cells: [3, 1, 4, 6, 2], tones: { 1: "primary", 2: "primary", 3: "primary" } },
              { label: "pref", cells: [0, 3, 4, 8, 14, 16], tones: { 1: "red", 4: "blue" } },
            ],
            indices: true,
            spans: [{ from: 1, to: 3, label: "a[1..3] = 11" }],
            pointers: [{ row: 1, i: 1, label: "− pref[1]", tone: "red" }, { row: 1, i: 4, label: "pref[4]", tone: "blue" }],
            label: "Array and its prefix sums with a range sum highlighted",
          }),
        },
        { type: "code", code: `def prefix_sums(a):\n    pref = [0]\n    for x in a:\n        pref.append(pref[-1] + x)\n    return pref\n\na = [3, 1, 4, 6, 2]\npref = prefix_sums(a)\nprint("pref =", pref)\nprint("sum a[1..3] =", pref[4] - pref[1])` },
        { type: "p", text: "Pair a prefix sum with a hash map of “prefix values seen so far” and you can count subarrays that sum to `k` in one pass: a subarray ending here sums to `k` exactly when `pref − k` was seen before." },
      ],
    },
    {
      id: "kadane",
      title: "Kadane's algorithm",
      kicker: "Maximum subarray: extend or restart",
      icon: ChartLineUp,
      blocks: [
        { type: "p", text: "At each number, the best subarray *ending here* either extends the previous one or starts fresh: `current = max(n, current + n)`. Keep the best `current` you ever saw. One pass, O(1) space." },
        { type: "table", head: ["n", "-2", "1", "-3", "4", "-1", "2", "1", "-5", "4"], rows: [["current", "-2", "1", "-2", "**4**", "3", "5", "**6**", "1", "5"], ["best", "-2", "1", "1", "4", "4", "5", "**6**", "6", "6"]] },
        { type: "code", code: `def max_subarray(nums):\n    best = current = nums[0]          # not 0 — all-negative input must still work\n    for n in nums[1:]:\n        current = max(n, current + n)  # extend, or restart at n\n        best = max(best, current)\n    return best\n\nprint(max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]))   # 6  ([4, -1, 2, 1])\nprint(max_subarray([-3, -1, -2]))                       # -1` },
        {
          type: "predict",
          id: "kadane-start",
          prompt: "Why initialise `best` and `current` to `nums[0]` instead of `0`?",
          options: ["It's faster", "With all-negative input the answer is negative, and 0 would be wrong", "To handle an empty list", "It makes no difference"],
          answer: 1,
          explain: "For `[-3, -1, -2]` the answer is **-1**. Starting at 0 would report 0 — a subarray that doesn't exist.",
        },
        { type: "p", text: "**Best Time to Buy and Sell Stock** is the same idea: keep the cheapest price so far and the best `price − cheapest`." },
        { type: "code", code: `def max_profit(prices):\n    cheapest, best = prices[0], 0\n    for p in prices[1:]:\n        best = max(best, p - cheapest)\n        cheapest = min(cheapest, p)\n    return best\n\nprint(max_profit([7, 1, 5, 3, 6, 4]))   # buy at 1, sell at 6 → 5` },
      ],
    },
    {
      id: "product",
      title: "Product of array except self",
      kicker: "Prefix and suffix passes, no division",
      icon: Rows,
      blocks: [
        { type: "p", text: "`out[i]` = (product of everything left of `i`) × (product of everything right of `i`). Fill the left products in one pass, then multiply in the right products in a backwards pass." },
        { type: "table", head: ["i", "0", "1", "2", "3"], rows: [["nums", "1", "2", "3", "4"], ["left product", "1", "1", "2", "6"], ["right product", "24", "12", "4", "1"], ["out = left × right", "**24**", "**12**", "**8**", "**6**"]] },
        { type: "code", code: `def product_except_self(nums):\n    n = len(nums)\n    out = [1] * n\n    left = 1\n    for i in range(n):\n        out[i] = left\n        left *= nums[i]\n    right = 1\n    for i in range(n - 1, -1, -1):\n        out[i] *= right\n        right *= nums[i]\n    return out\n\nprint(product_except_self([1, 2, 3, 4]))` },
      ],
    },
    {
      id: "intervals",
      title: "Merge intervals",
      kicker: "Sort by start, then extend or append",
      icon: Rows,
      blocks: [
        { type: "p", text: "After sorting by start, overlapping intervals sit next to each other. Walk once: if the next start is ≤ the current end, extend the end; otherwise start a new interval." },
        {
          type: "diagram",
          caption: "[1,3] and [2,6] overlap (2 ≤ 3) and merge into [1,6]; [8,10] and [15,18] stand alone.",
          svg: intervals({ max: 18, rows: [{ label: "input", items: [[1, 3], [2, 6], [8, 10], [15, 18]], tone: "muted" }, { label: "merged", items: [[1, 6], [8, 10], [15, 18]], tone: "primary" }], label: "Intervals before and after merging" }),
        },
        { type: "code", code: `def merge(intervals):\n    intervals = sorted(intervals, key=lambda x: x[0])\n    merged = [list(intervals[0])]\n    for s, e in intervals[1:]:\n        if s <= merged[-1][1]:                 # overlaps the last one\n            merged[-1][1] = max(merged[-1][1], e)\n        else:\n            merged.append([s, e])\n    return merged\n\nprint(merge([[1, 3], [2, 6], [8, 10], [15, 18]]))` },
      ],
    },
    {
      id: "rotate",
      title: "Rotate in place",
      kicker: "Three reversals, O(1) extra space",
      icon: ArrowsClockwise,
      blocks: [
        { type: "p", text: "Rotating right by `k` moves the last `k` elements to the front. Reverse the whole array, then reverse the first `k` and the rest separately. Take `k %= n` first." },
        {
          type: "diagram",
          caption: "Rotate [1..7] right by k = 3: reverse all → reverse the first 3 → reverse the last 4.",
          svg: cells({
            rows: [
              { label: "start", cells: [1, 2, 3, 4, 5, 6, 7], tones: { 4: "accent", 5: "accent", 6: "accent" } },
              { label: "reverse all", cells: [7, 6, 5, 4, 3, 2, 1], tones: { 0: "accent", 1: "accent", 2: "accent" } },
              { label: "rev first 3", cells: [5, 6, 7, 4, 3, 2, 1], tones: { 0: "accent", 1: "accent", 2: "accent", 3: "primary", 4: "primary", 5: "primary", 6: "primary" } },
              { label: "rev rest", cells: [5, 6, 7, 1, 2, 3, 4], tones: { 0: "accent", 1: "accent", 2: "accent", 3: "primary", 4: "primary", 5: "primary", 6: "primary" } },
            ],
            label: "Rotate by three reversals",
          }),
        },
        { type: "code", code: `def rotate(nums, k):\n    n = len(nums)\n    k %= n\n    def rev(l, r):\n        while l < r:\n            nums[l], nums[r] = nums[r], nums[l]\n            l, r = l + 1, r - 1\n    rev(0, n - 1)\n    rev(0, k - 1)\n    rev(k, n - 1)\n\na = [1, 2, 3, 4, 5, 6, 7]\nrotate(a, 3)\nprint(a)` },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls and complexity",
      kicker: "What costs people the offer",
      icon: Warning,
      blocks: [
        { type: "table", head: ["Problem", "Time", "Space"], rows: [["Two Sum (hash map)", "O(n)", "O(n)"], ["Max profit, Kadane", "O(n)", "O(1)"], ["Product except self", "O(n)", "O(1) besides the output"], ["Merge intervals", "O(n log n)", "O(n)"], ["Rotate (reversals)", "O(n)", "O(1)"]] },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["`a[l:r]` excludes `r` — off-by-one on slices.", "Kadane started at 0 fails on all-negative input.", "Two Sum: check the map **before** inserting, or an element pairs with itself.", "Merge intervals without sorting first.", "Rotate without `k %= n`."] },
      ],
    },
  ],

  exercises: [
    {
      id: "max_subarray",
      title: "max_subarray",
      level: "Easy",
      prompt: "Write `max_subarray(nums)` returning the largest sum of a contiguous, non-empty subarray (Kadane).",
      hint: "`current = max(n, current + n)`, `best = max(best, current)`; start both at `nums[0]`.",
      starter: `def max_subarray(nums):\n    pass`,
      solution: `def max_subarray(nums):\n    best = current = nums[0]\n    for n in nums[1:]:\n        current = max(n, current + n)\n        best = max(best, current)\n    return best`,
      tests: [
        { call: "max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4])", expected: "6" },
        { call: "max_subarray([-3, -1, -2])", expected: "-1", label: "all negative" },
        { call: "max_subarray([5])", expected: "5" },
      ],
    },
    {
      id: "max_profit",
      title: "max_profit",
      level: "Easy",
      prompt: "Write `max_profit(prices)` returning the best profit from one buy followed by one later sell (0 if no profit is possible).",
      hint: "Track the cheapest price so far and the best `price − cheapest`.",
      starter: `def max_profit(prices):\n    pass`,
      solution: `def max_profit(prices):\n    cheapest, best = prices[0], 0\n    for p in prices[1:]:\n        best = max(best, p - cheapest)\n        cheapest = min(cheapest, p)\n    return best`,
      tests: [
        { call: "max_profit([7, 1, 5, 3, 6, 4])", expected: "5" },
        { call: "max_profit([7, 6, 4, 3, 1])", expected: "0", label: "prices only fall" },
      ],
    },
    {
      id: "product_except_self",
      title: "product_except_self",
      level: "Medium",
      prompt: "Write `product_except_self(nums)` returning a list where `out[i]` is the product of all elements except `nums[i]` — without using division.",
      hint: "First pass: left products. Second pass, backwards: multiply in right products.",
      starter: `def product_except_self(nums):\n    pass`,
      solution: `def product_except_self(nums):\n    n = len(nums)\n    out = [1] * n\n    left = 1\n    for i in range(n):\n        out[i] = left\n        left *= nums[i]\n    right = 1\n    for i in range(n - 1, -1, -1):\n        out[i] *= right\n        right *= nums[i]\n    return out`,
      tests: [
        { call: "product_except_self([1, 2, 3, 4])", expected: "[24, 12, 8, 6]" },
        { call: "product_except_self([-1, 1, 0, -3, 3])", expected: "[0, 0, 9, 0, 0]", label: "a zero in the input" },
      ],
    },
    {
      id: "merge_intervals",
      title: "merge_intervals",
      level: "Medium",
      prompt: "Write `merge_intervals(intervals)` that merges all overlapping `[start, end]` intervals and returns them sorted by start. Touching intervals (`[1,4]`, `[4,5]`) merge.",
      hint: "Sort by start; extend the last merged interval when `start <= last_end`, else append.",
      starter: `def merge_intervals(intervals):\n    pass`,
      solution: `def merge_intervals(intervals):\n    intervals = sorted(intervals, key=lambda x: x[0])\n    merged = [list(intervals[0])]\n    for s, e in intervals[1:]:\n        if s <= merged[-1][1]:\n            merged[-1][1] = max(merged[-1][1], e)\n        else:\n            merged.append([s, e])\n    return merged`,
      tests: [
        { call: "merge_intervals([[1, 3], [2, 6], [8, 10], [15, 18]])", expected: "[[1, 6], [8, 10], [15, 18]]" },
        { call: "merge_intervals([[1, 4], [4, 5]])", expected: "[[1, 5]]", label: "touching intervals merge" },
        { call: "merge_intervals([[8, 10], [1, 3]])", expected: "[[1, 3], [8, 10]]", label: "unsorted input" },
      ],
    },
    {
      id: "subarray_sum",
      title: "subarray_sum",
      level: "Interview",
      prompt: "Write `subarray_sum(nums, k)` returning how many contiguous subarrays sum to exactly `k`, in O(n). Numbers may be negative.",
      hint: "Running prefix sum + a dict of how often each prefix value occurred (start with `{0: 1}`); add `freq[pref − k]` at each step.",
      starter: `def subarray_sum(nums, k):\n    pass`,
      solution: `def subarray_sum(nums, k):\n    count, pref = 0, 0\n    freq = {0: 1}\n    for x in nums:\n        pref += x\n        count += freq.get(pref - k, 0)\n        freq[pref] = freq.get(pref, 0) + 1\n    return count`,
      tests: [
        { call: "subarray_sum([1, 1, 1], 2)", expected: "2" },
        { call: "subarray_sum([1, 2, 3], 3)", expected: "2", label: "[1,2] and [3]" },
        { call: "subarray_sum([1, -1, 0], 0)", expected: "3", label: "negatives and zeros" },
      ],
    },
  ],

  flashcards: [
    { q: "How do you find two numbers that sum to a target in O(n)?", a: "One pass with a dict value → index: for each n, if target − n is in the dict return both indices, else store n." },
    { q: "Explain Kadane's algorithm.", a: "At each element the best subarray ending there either extends the previous one or restarts: current = max(n, current + n); keep the best current. O(n), O(1)." },
    { q: "What does a prefix array give you?", a: "Any range sum in O(1): sum(a[l..r]) = pref[r+1] − pref[l], after O(n) preprocessing." },
    { q: "Why does product-except-self need two passes?", a: "out[i] needs the product of everything to its left and to its right; one forward pass builds the left products, one backward pass multiplies in the right products — no division." },
    { q: "How do you merge intervals?", a: "Sort by start, then scan: extend the last merged interval when the next start ≤ its end, otherwise append. O(n log n)." },
  ],

  cheatsheet: `def prefix(a):
    p = [0]
    for x in a: p.append(p[-1] + x)
    return p

def kadane(nums):
    best = cur = nums[0]
    for n in nums[1:]:
        cur = max(n, cur + n); best = max(best, cur)
    return best

p = prefix([3, 1, 4, 6, 2])
print("range sum a[1..3]:", p[4] - p[1], "| kadane:", kadane([-2, 1, -3, 4, -1, 2, 1, -5, 4]))`,

  resources: [
    { group: "Practice", label: "NeetCode 150 — Arrays & Hashing", href: "https://neetcode.io/practice?tab=neetcode150" },
    { group: "Practice", label: "LeetCode 53 — Maximum Subarray", href: "https://leetcode.com/problems/maximum-subarray/" },
    { group: "Practice", label: "LeetCode 238 — Product of Array Except Self", href: "https://leetcode.com/problems/product-of-array-except-self/" },
    { group: "Practice", label: "LeetCode 56 — Merge Intervals", href: "https://leetcode.com/problems/merge-intervals/" },
  ],
};

export default lesson;
