import { Lightbulb, Columns, ArrowsLeftRight, CursorText, Scan, Warning } from "@phosphor-icons/react";
import { cells } from "../diagrams";

/**
 * Lesson: Sliding window — fixed vs variable windows, the expand/shrink template, longest substring without
 * repeats, max consecutive ones III, character replacement, permutation in string, minimum window substring
 * Source: AMJ/classnotes/dsa-sliding-window.md · checklist AMJ/docs/03-dsa.md → "Sliding Window — P0"
 */
const lesson = {
  id: "dsa-sliding-window",
  phaseId: "dsa",
  title: "Sliding Window",
  subtitle: "Contiguous subarrays and substrings in O(n)",
  minutes: 50,
  source: "AMJ/classnotes/dsa-sliding-window.md",
  why: ["“longest / shortest substring that…” questions", "rolling metrics over time series (moving averages)", "rate limiting and stream processing", "the most common medium string pattern"],
  outcomes: [
    "Tell fixed windows from variable windows",
    "Use the expand-right / shrink-left template and state its invariant",
    "Know when to shrink while invalid (longest) vs while valid (shortest)",
    "Solve longest unique substring, max ones with k flips, character replacement and minimum window",
  ],

  sections: [
    {
      id: "big-picture",
      title: "A window that only moves forward",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "When the question is about a **contiguous** stretch — a subarray or substring — checking every start and end is O(n²) or worse. A sliding window keeps one stretch `[left, right]` and a little **state** about it (a sum, a count of zeros, a character frequency map). `right` moves forward every step; `left` moves forward only when the window breaks the rule. Each index enters once and leaves once: **O(n)**." },
        { type: "table", head: ["Type", "Window size", "Example"], rows: [["Fixed", "always `k`", "max sum of any `k` consecutive numbers, anagram of `p` inside `s`"], ["Variable — longest", "grows, shrinks only when invalid", "longest substring without repeats"], ["Variable — shortest", "grows until valid, then shrinks while still valid", "minimum window containing all of `t`"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["First check the word **contiguous**. Subsequences are not windows.", "Name the invariant in one sentence: “no character repeats”, “at most k zeros”.", "Longest: shrink **while invalid**, then record. Shortest: record and shrink **while valid**."] },
        { type: "callout", tone: "interview", text: "“Why is a sliding window O(n) when it has a nested `while`?” → `left` only moves forward and never passes `right`, so across the whole run it moves at most n times. Each element is added once and removed once — O(n) total, as long as each state update is O(1) (or O(alphabet))." },
      ],
    },
    {
      id: "fixed",
      title: "Fixed-size windows",
      kicker: "Add the new right, drop the old left",
      icon: Columns,
      blocks: [
        { type: "p", text: "Keep the running sum of the current `k` elements. Sliding by one adds `nums[i]` and removes `nums[i − k]` — no need to re-add the window." },
        {
          type: "diagram",
          caption: "Sliding from [2, 1, 5] to [1, 5, 1]: subtract the 2 that leaves, add the 1 that enters. Sum 8 → 7.",
          svg: cells({ rows: [{ cells: [2, 1, 5, 1, 3, 2], tones: { 0: "red", 1: "primary", 2: "primary", 3: "blue" } }], indices: true, spans: [{ from: 1, to: 3, label: "window k = 3" }], pointers: [{ i: 0, label: "− out", tone: "red" }, { i: 3, label: "+ in", tone: "blue" }], label: "Fixed window sliding by one" }),
        },
        { type: "code", code: `def max_sum_k(nums, k):\n    window = sum(nums[:k])\n    best = window\n    for i in range(k, len(nums)):\n        window += nums[i] - nums[i - k]    # in comes nums[i], out goes nums[i-k]\n        best = max(best, window)\n    return best\n\nprint(max_sum_k([2, 1, 5, 1, 3, 2], 3))   # [5, 1, 3] → 9` },
      ],
    },
    {
      id: "template",
      title: "The variable-window template",
      kicker: "Expand right, repair from the left",
      icon: ArrowsLeftRight,
      blocks: [
        { type: "code", code: `# the shape of every "longest window" problem\ndef longest_window(items, is_valid):\n    left, best = 0, 0\n    state = []                                   # whatever describes the window\n    for right, x in enumerate(items):\n        state.append(x)                          # 1. expand: let items[right] in\n        while not is_valid(state):               # 2. repair: shrink from the left\n            state.pop(0)\n            left += 1\n        best = max(best, right - left + 1)       # 3. record the valid window\n    return best\n\n# e.g. longest run with at most one odd number\nprint(longest_window([2, 4, 1, 6, 8, 3, 2], lambda w: sum(x % 2 for x in w) <= 1))` },
        { type: "callout", tone: "info", text: "Real solutions replace the list `state` with O(1) bookkeeping — a counter of zeros, a dict of character counts, a `missing` total — so each step costs O(1)." },
        { type: "table", head: ["Goal", "When to move `left`", "When to record"], rows: [["Longest valid window", "**while invalid**", "after repairing"], ["Shortest valid window", "**while valid** (try to make it smaller)", "inside the loop, before each shrink"], ["Fixed length k", "always, once the window has k items", "every step"]] },
      ],
    },
    {
      id: "unique",
      title: "Longest substring without repeating characters",
      kicker: "Jump `left` past the repeat",
      icon: CursorText,
      blocks: [
        { type: "p", text: "Remember the last index of each character. When `s[right]` was already seen **inside** the window, jump `left` to one past that earlier position — everything before it can't be part of a repeat-free window anymore." },
        {
          type: "diagram",
          caption: "s = “abcabcbb”, right = 3 reads a second “a”. Its last index 0 is inside the window, so `left` jumps to 1: the window is now “bca”.",
          svg: cells({ rows: [{ cells: ["a", "b", "c", "a", "b", "c", "b", "b"], tones: { 0: "red", 1: "primary", 2: "primary", 3: "primary" }, faded: [4, 5, 6, 7] }], indices: true, spans: [{ from: 1, to: 3, label: "window “bca”" }], pointers: [{ i: 0, label: "old a", tone: "red" }, { i: 1, label: "left" }, { i: 3, label: "right", tone: "accent" }], label: "Longest substring without repeats" }),
        },
        { type: "code", code: `def length_of_longest_substring(s):\n    last = {}                 # char -> last index seen\n    left = best = 0\n    for right, ch in enumerate(s):\n        if ch in last and last[ch] >= left:     # repeat inside the window\n            left = last[ch] + 1\n        last[ch] = right\n        best = max(best, right - left + 1)\n    return best\n\nfor s in ["abcabcbb", "bbbbb", "pwwkew"]:\n    print(s, length_of_longest_substring(s))` },
        {
          type: "predict",
          id: "stale-index",
          prompt: "Why check `last[ch] >= left` and not just `ch in last`?",
          options: ["It's faster", "An old occurrence left of the window isn't a repeat any more — jumping back would move `left` backwards", "To handle uppercase letters", "It isn't needed"],
          answer: 1,
          explain: "In “abba”, at the final “a” the old “a” (index 0) is outside the window (left is 2). Without the check, `left` would jump **back** to 1 and the answer would be wrong.",
        },
      ],
    },
    {
      id: "counts",
      title: "Windows with a budget: k flips, k replacements",
      kicker: "Count what you're allowed to spend",
      icon: Scan,
      blocks: [
        { type: "p", text: "**Max Consecutive Ones III**: the window may contain at most `k` zeros (they're the ones you flip). Count zeros; shrink while there are more than `k`." },
        { type: "code", code: `def longest_ones(nums, k):\n    left = zeros = best = 0\n    for right, x in enumerate(nums):\n        zeros += x == 0\n        while zeros > k:                # over budget: shrink\n            zeros -= nums[left] == 0\n            left += 1\n        best = max(best, right - left + 1)\n    return best\n\nprint(longest_ones([1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], 2))   # 6` },
        { type: "p", text: "**Longest Repeating Character Replacement**: to turn the window into one repeated letter you must replace everything except the most frequent letter. Valid while `window length − max count ≤ k`." },
        { type: "code", code: `def character_replacement(s, k):\n    counts = {}\n    left = max_count = best = 0\n    for right, ch in enumerate(s):\n        counts[ch] = counts.get(ch, 0) + 1\n        max_count = max(max_count, counts[ch])\n        while (right - left + 1) - max_count > k:\n            counts[s[left]] -= 1\n            left += 1\n        best = max(best, right - left + 1)\n    return best\n\nprint(character_replacement("AABABBA", 1))   # e.g. "AABA" → replace one B → 4` },
        { type: "callout", tone: "info", text: "`max_count` is never decreased when `left` moves. That's fine: the answer only grows when a window beats the best `max_count` so far, so a stale value can't produce a wrong maximum length." },
      ],
    },
    {
      id: "min-window",
      title: "Minimum window substring",
      kicker: "Grow until valid, then squeeze",
      icon: Scan,
      blocks: [
        { type: "p", text: "Find the shortest part of `s` containing every character of `t` (with multiplicity). Track `need` (counts still required) and `missing` (how many characters are still owed). Expand until `missing == 0`, then shrink from the left **while it stays valid**, recording the smallest window." },
        { type: "table", head: ["Step", "Window", "missing", "Action"], rows: [["expand to index 5", "ADOBEC", "0", "valid → record (len 6), start shrinking"], ["drop A", "DOBEC", "1", "invalid → expand again"], ["expand to index 10", "DOBECODEBA", "0", "valid → shrink to “CODEBA” (len 6, not better); dropping that C breaks it"], ["expand to index 12", "ODEBANC", "0", "valid → shrink to “BANC” (len 4) → new best"]] },
        { type: "code", code: `from collections import Counter\n\ndef min_window(s, t):\n    need = Counter(t)\n    missing = len(t)\n    left, best = 0, (0, float("inf"))\n    for right, ch in enumerate(s):\n        if need[ch] > 0:\n            missing -= 1\n        need[ch] -= 1\n        while missing == 0:                       # valid: try to shrink\n            if right + 1 - left < best[1] - best[0]:\n                best = (left, right + 1)\n            need[s[left]] += 1\n            if need[s[left]] > 0:\n                missing += 1                      # just dropped a needed char\n            left += 1\n    return "" if best[1] == float("inf") else s[best[0]:best[1]]\n\nprint(min_window("ADOBECODEBANC", "ABC"))` },
        { type: "p", text: "**Permutation in String** is the fixed-size cousin: slide a window of length `len(s1)` over `s2` and compare character counts." },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "Where windows go wrong",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Using a window on a non-contiguous (subsequence) problem.", "Forgetting to update the state when `left` moves.", "Shortest-window problems: shrinking while invalid, or recording before the window is valid.", "Comparing counters with leftover zero entries (delete keys that hit 0).", "Sum-based windows with negative numbers — shrinking no longer always lowers the sum (use prefix sums instead)."] },
      ],
    },
  ],

  exercises: [
    {
      id: "max_sum_k",
      title: "max_sum_k",
      level: "Easy",
      prompt: "Write `max_sum_k(nums, k)` returning the largest sum of any `k` consecutive elements, in O(n).",
      hint: "Start with `sum(nums[:k])`; each step add `nums[i]` and subtract `nums[i - k]`.",
      starter: `def max_sum_k(nums, k):\n    pass`,
      solution: `def max_sum_k(nums, k):\n    window = sum(nums[:k])\n    best = window\n    for i in range(k, len(nums)):\n        window += nums[i] - nums[i - k]\n        best = max(best, window)\n    return best`,
      tests: [
        { call: "max_sum_k([2, 1, 5, 1, 3, 2], 3)", expected: "9" },
        { call: "max_sum_k([-1, -2, -3], 2)", expected: "-3" },
        { call: "max_sum_k([4, 2], 2)", expected: "6", label: "the whole array" },
      ],
    },
    {
      id: "longest_unique",
      title: "length_of_longest_substring",
      level: "Easy",
      prompt: "Write `length_of_longest_substring(s)` returning the length of the longest substring with no repeated characters.",
      hint: "Dict of last index; if the repeat is inside the window, `left = last[ch] + 1`.",
      starter: `def length_of_longest_substring(s):\n    pass`,
      solution: `def length_of_longest_substring(s):\n    last = {}\n    left = best = 0\n    for right, ch in enumerate(s):\n        if ch in last and last[ch] >= left:\n            left = last[ch] + 1\n        last[ch] = right\n        best = max(best, right - left + 1)\n    return best`,
      tests: [
        { call: "length_of_longest_substring('abcabcbb')", expected: "3" },
        { call: "length_of_longest_substring('pwwkew')", expected: "3" },
        { call: "length_of_longest_substring('abba')", expected: "2", label: "stale index outside the window" },
        { call: "length_of_longest_substring('')", expected: "0" },
      ],
    },
    {
      id: "longest_ones",
      title: "longest_ones",
      level: "Medium",
      prompt: "`nums` contains 0s and 1s. Write `longest_ones(nums, k)` returning the longest run of 1s you can get by flipping at most `k` zeros.",
      hint: "Window with at most `k` zeros; shrink while `zeros > k`.",
      starter: `def longest_ones(nums, k):\n    pass`,
      solution: `def longest_ones(nums, k):\n    left = zeros = best = 0\n    for right, x in enumerate(nums):\n        if x == 0:\n            zeros += 1\n        while zeros > k:\n            if nums[left] == 0:\n                zeros -= 1\n            left += 1\n        best = max(best, right - left + 1)\n    return best`,
      tests: [
        { call: "longest_ones([1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], 2)", expected: "6" },
        { call: "longest_ones([0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1], 3)", expected: "10" },
        { call: "longest_ones([0, 0, 0], 0)", expected: "0" },
      ],
    },
    {
      id: "character_replacement",
      title: "character_replacement",
      level: "Medium",
      prompt: "Write `character_replacement(s, k)` returning the length of the longest substring you can turn into a single repeated letter by replacing at most `k` characters.",
      hint: "Valid while `window_length - max_count <= k`; keep counts in a dict.",
      starter: `def character_replacement(s, k):\n    pass`,
      solution: `def character_replacement(s, k):\n    counts = {}\n    left = max_count = best = 0\n    for right, ch in enumerate(s):\n        counts[ch] = counts.get(ch, 0) + 1\n        max_count = max(max_count, counts[ch])\n        while (right - left + 1) - max_count > k:\n            counts[s[left]] -= 1\n            left += 1\n        best = max(best, right - left + 1)\n    return best`,
      tests: [
        { call: "character_replacement('ABAB', 2)", expected: "4" },
        { call: "character_replacement('AABABBA', 1)", expected: "4" },
        { call: "character_replacement('AAAA', 0)", expected: "4" },
      ],
    },
    {
      id: "min_window",
      title: "min_window",
      level: "Interview",
      prompt: "Write `min_window(s, t)` returning the shortest substring of `s` that contains every character of `t` (counting duplicates), or `\"\"` if none exists.",
      hint: "`need = Counter(t)`, `missing = len(t)`; expand until `missing == 0`, then shrink while valid, recording the best.",
      starter: `def min_window(s, t):\n    pass`,
      solution: `from collections import Counter\n\ndef min_window(s, t):\n    need = Counter(t)\n    missing = len(t)\n    left, best = 0, (0, float("inf"))\n    for right, ch in enumerate(s):\n        if need[ch] > 0:\n            missing -= 1\n        need[ch] -= 1\n        while missing == 0:\n            if right + 1 - left < best[1] - best[0]:\n                best = (left, right + 1)\n            need[s[left]] += 1\n            if need[s[left]] > 0:\n                missing += 1\n            left += 1\n    return "" if best[1] == float("inf") else s[best[0]:best[1]]`,
      tests: [
        { call: "min_window('ADOBECODEBANC', 'ABC')", expected: "'BANC'" },
        { call: "min_window('a', 'a')", expected: "'a'" },
        { call: "min_window('a', 'aa')", expected: "''", label: "t needs two a's" },
      ],
    },
  ],

  flashcards: [
    { q: "Fixed vs variable sliding window?", a: "Fixed: the size is always k — add the new right, drop the old left. Variable: grow right every step and move left only to restore (longest) or tighten (shortest) the window." },
    { q: "When do you shrink while invalid vs while valid?", a: "Longest valid window: shrink while invalid, then record. Shortest valid window: while valid, record and shrink." },
    { q: "Why is a sliding window O(n) despite the inner while?", a: "left only moves forward and at most n times overall; each element is added once and removed once." },
    { q: "How does “window − max_count ≤ k” model character replacement?", a: "To make the window one letter you replace everything except the most frequent letter; that count must be at most k." },
    { q: "Why is minimum window substring O(n)?", a: "Each character enters and leaves the window once, and `need` / `missing` update in O(1) per step." },
  ],

  cheatsheet: `def longest_unique(s):
    last, left, best = {}, 0, 0
    for right, ch in enumerate(s):
        if last.get(ch, -1) >= left: left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best

def max_sum_k(nums, k):
    w = best = sum(nums[:k])
    for i in range(k, len(nums)):
        w += nums[i] - nums[i - k]; best = max(best, w)
    return best

print(longest_unique("pwwkew"), max_sum_k([2, 1, 5, 1, 3, 2], 3))`,

  resources: [
    { group: "Practice", label: "NeetCode 150 — Sliding Window", href: "https://neetcode.io/practice?tab=neetcode150" },
    { group: "Practice", label: "LeetCode 3 — Longest Substring Without Repeating Characters", href: "https://leetcode.com/problems/longest-substring-without-repeating-characters/" },
    { group: "Practice", label: "LeetCode 424 — Longest Repeating Character Replacement", href: "https://leetcode.com/problems/longest-repeating-character-replacement/" },
    { group: "Practice", label: "LeetCode 76 — Minimum Window Substring", href: "https://leetcode.com/problems/minimum-window-substring/" },
  ],
};

export default lesson;
