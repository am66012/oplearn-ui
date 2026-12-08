import { Lightbulb, TreeStructure, Stairs, Coins, GridFour, TrendUp, Backpack, Warning } from "@phosphor-icons/react";
import { cells, tree } from "../diagrams";

/**
 * Lesson: Dynamic programming — overlapping subproblems + optimal substructure, memoization vs tabulation,
 * the state → transition → base → order checklist, climbing stairs, house robber, coin change, unique paths (2D),
 * longest increasing subsequence, 0/1 knapsack, word break
 * Source: AMJ/classnotes/dsa-dynamic-programming.md, AMJ/dsa/notes/dp-patterns.md · checklist AMJ/docs/03-dsa.md → "Dynamic Programming — P0"
 */
const lesson = {
  id: "dsa-dynamic-programming",
  phaseId: "dsa",
  title: "Dynamic Programming",
  subtitle: "Solve each subproblem once: state, transition, base case, order",
  minutes: 60,
  source: "AMJ/classnotes/dsa-dynamic-programming.md",
  why: ["counting and optimisation questions", "sequence alignment, edit distance, Viterbi in NLP", "value iteration in reinforcement learning", "“memoization vs tabulation?”"],
  outcomes: [
    "Recognise the two properties that make a problem DP",
    "Go from a slow recursion to memoization to a bottom-up table",
    "Define a state and transition for 1D problems (stairs, robber, coins) and 2D grids",
    "Solve longest increasing subsequence, 0/1 knapsack and word break",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Recursion that remembers",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "Dynamic programming is for problems where a big answer is built from answers to **smaller versions of the same problem**, and those smaller versions **repeat**. A plain recursion recomputes them again and again — often exponentially many times. DP computes each one **once** and stores it, turning exponential time into polynomial." },
        { type: "table", head: ["Property", "Meaning", "Example"], rows: [["Optimal substructure", "the best answer is built from best answers to subproblems", "fewest coins for 11 = 1 + fewest coins for 11 − c"], ["Overlapping subproblems", "the same subproblem appears many times", "ways(5) needs ways(4) and ways(3); ways(4) needs ways(3) again"]] },
        { type: "callout", tone: "tip", title: "Learn it fast — the 4-step checklist", items: ["**State**: say in words what `dp[i]` (or `dp[i][j]`) means.", "**Transition**: how `dp[i]` is built from smaller states.", "**Base case**: the smallest states you know directly.", "**Order**: compute smaller states first (or recurse with a cache)."] },
        { type: "callout", tone: "interview", text: "“Memoization vs tabulation?” → Memoization is top-down: write the natural recursion and cache results — only the needed states are computed, but deep recursion can hit limits. Tabulation is bottom-up: fill a table in an order where every dependency is ready — no recursion, easy to optimise space. Same time complexity: number of states × work per state." },
      ],
    },
    {
      id: "overlap",
      title: "From recursion to memo to table",
      kicker: "See the repeated work, then remove it",
      icon: TreeStructure,
      blocks: [
        { type: "p", text: "**Climbing stairs**: you climb 1 or 2 steps at a time; how many ways to reach step n? To be on step n you came from n − 1 or n − 2, so `ways(n) = ways(n − 1) + ways(n − 2)`. The naive recursion recomputes the same calls over and over:" },
        {
          type: "diagram",
          caption: "The call tree of `ways(5)`. Amber calls are repeats: `ways(3)` is computed twice and `ways(2)` three times. With a cache, each is computed once.",
          svg: tree({ nodes: ["w5", "w4", "w3", "w3", "w2", "w2", "w1", "w2", "w1"], tones: { 3: "accent", 5: "accent", 7: "accent" }, gap: 50, label: "Recursion tree with repeated subproblems" }),
        },
        { type: "code", code: `from functools import lru_cache\n\ncalls = 0\ndef ways_naive(n):\n    global calls\n    calls += 1\n    return n if n <= 2 else ways_naive(n - 1) + ways_naive(n - 2)\n\n@lru_cache(maxsize=None)                 # top-down: memoization\ndef ways_memo(n):\n    return n if n <= 2 else ways_memo(n - 1) + ways_memo(n - 2)\n\ndef ways_table(n):                       # bottom-up: tabulation, O(1) space\n    if n <= 2:\n        return n\n    a, b = 1, 2                          # ways(1), ways(2)\n    for _ in range(3, n + 1):\n        a, b = b, a + b\n    return b\n\nprint(ways_naive(25), "naive calls:", calls)\nprint(ways_memo(25), ways_table(25))` },
      ],
    },
    {
      id: "one-d",
      title: "1D DP: house robber",
      kicker: "Rob it (and skip the last) or skip it",
      icon: Stairs,
      blocks: [
        { type: "p", text: "You can't rob two neighbouring houses. State: `best[i]` = most money from the first i houses. Transition: either skip house i (`best[i − 1]`) or rob it and add the best up to two houses back (`best[i − 2] + nums[i]`)." },
        {
          type: "diagram",
          caption: "nums = [2, 7, 9, 3, 1]. At house 2: rob it (2 + 9 = 11) beats skipping it (7). The answer, 12, robs houses 0, 2 and 4.",
          svg: cells({ rows: [{ label: "nums", cells: [2, 7, 9, 3, 1], tones: { 0: "accent", 2: "accent", 4: "accent" } }, { label: "best", cells: [2, 7, 11, 11, 12], tones: { 4: "primary" } }], indices: true, label: "House robber table" }),
        },
        { type: "code", code: `def rob(nums):\n    prev2, prev1 = 0, 0                  # best two houses back, best one house back\n    for x in nums:\n        prev2, prev1 = prev1, max(prev1, prev2 + x)\n    return prev1\n\nprint(rob([2, 7, 9, 3, 1]), rob([1, 2, 3, 1]))` },
      ],
    },
    {
      id: "coins",
      title: "Coin change",
      kicker: "Fewest coins for every amount up to the target",
      icon: Coins,
      blocks: [
        { type: "p", text: "State: `dp[a]` = fewest coins that make amount `a`. Transition: try every coin `c` as the last one: `dp[a] = min(dp[a − c] + 1)`. Base: `dp[0] = 0`. Fill amounts from small to large. Greedy (“take the biggest coin”) fails for coins like [1, 3, 4] and amount 6 — DP doesn't." },
        {
          type: "diagram",
          caption: "coins = [1, 2, 5]. `dp[11]` = `dp[10] + 1` = 3 (5 + 5 + 1). Each cell looks back by every coin value.",
          svg: cells({ rows: [{ label: "dp", cells: [0, 1, 1, 2, 2, 1, 2, 2, 3, 3, 2, 3], tones: { 10: "blue", 11: "primary", 9: "muted", 6: "muted" } }], indices: true, pointers: [{ i: 10, label: "−1", tone: "blue" }, { i: 9, label: "−2", tone: "muted" }, { i: 6, label: "−5", tone: "muted" }, { i: 11, label: "a = 11" }], cell: 38, label: "Coin change table" }),
        },
        { type: "code", code: `def coin_change(coins, amount):\n    INF = amount + 1\n    dp = [0] + [INF] * amount\n    for a in range(1, amount + 1):\n        for c in coins:\n            if c <= a:\n                dp[a] = min(dp[a], dp[a - c] + 1)\n    return dp[amount] if dp[amount] != INF else -1\n\nprint(coin_change([1, 2, 5], 11), coin_change([2], 3), coin_change([1, 3, 4], 6))` },
      ],
    },
    {
      id: "two-d",
      title: "2D DP: unique paths",
      kicker: "Each cell from above and from the left",
      icon: GridFour,
      blocks: [
        { type: "p", text: "A robot moves only right or down on an m × n grid. Ways to reach a cell = ways to reach the cell above + ways to reach the cell to the left. The top row and left column have exactly one way." },
        {
          type: "diagram",
          caption: "A 3 × 4 grid: each cell is the sum of the cell above and the cell to its left. The bottom-right holds the answer, 10.",
          svg: cells({ rows: [{ cells: [1, 1, 1, 1], tones: { 0: "muted", 1: "muted", 2: "muted", 3: "muted" } }, { cells: [1, 2, 3, 4], tones: { 0: "muted", 3: "blue" } }, { cells: [1, 3, 6, 10], tones: { 0: "muted", 2: "blue", 3: "primary" } }], gap: 4, cell: 44, label: "Unique paths grid" }),
        },
        { type: "code", code: `def unique_paths(m, n):\n    row = [1] * n                         # one rolling row instead of an m×n table\n    for _ in range(1, m):\n        for j in range(1, n):\n            row[j] += row[j - 1]          # above (old row[j]) + left (new row[j-1])\n    return row[-1]\n\nprint(unique_paths(3, 4), unique_paths(3, 7))` },
      ],
    },
    {
      id: "lis",
      title: "Longest increasing subsequence",
      kicker: "O(n²) DP, then O(n log n)",
      icon: TrendUp,
      blocks: [
        { type: "p", text: "State: `dp[i]` = length of the longest increasing subsequence **ending at i**. Transition: extend any earlier, smaller element: `dp[i] = 1 + max(dp[j] for j < i if nums[j] < nums[i])`. O(n²). The O(n log n) version keeps `tails[k]` = the smallest possible tail of an increasing run of length k + 1, updated with binary search." },
        { type: "code", code: `import bisect\n\ndef lis_quadratic(nums):\n    dp = [1] * len(nums)\n    for i in range(len(nums)):\n        for j in range(i):\n            if nums[j] < nums[i]:\n                dp[i] = max(dp[i], dp[j] + 1)\n    return max(dp, default=0)\n\ndef lis_fast(nums):\n    tails = []\n    for x in nums:\n        k = bisect.bisect_left(tails, x)\n        if k == len(tails):\n            tails.append(x)\n        else:\n            tails[k] = x                  # a smaller tail for runs of length k+1\n    return len(tails)\n\nnums = [10, 9, 2, 5, 3, 7, 101, 18]\nprint(lis_quadratic(nums), lis_fast(nums))   # e.g. 2, 3, 7, 18` },
      ],
    },
    {
      id: "knapsack",
      title: "0/1 knapsack and word break",
      kicker: "Choose or skip; can this prefix be built?",
      icon: Backpack,
      blocks: [
        { type: "p", text: "**0/1 knapsack**: items with weights and values, a capacity, each item used at most once. State: `dp[w]` = best value with capacity `w` using the items seen so far. For each item, either skip it or take it: `dp[w] = max(dp[w], dp[w − weight] + value)`. Loop `w` **downwards** so each item is counted only once." },
        { type: "code", code: `def knapsack(weights, values, capacity):\n    dp = [0] * (capacity + 1)\n    for wt, val in zip(weights, values):\n        for w in range(capacity, wt - 1, -1):   # backwards: each item used once\n            dp[w] = max(dp[w], dp[w - wt] + val)\n    return dp[capacity]\n\ndef word_break(s, words):\n    words = set(words)\n    ok = [True] + [False] * len(s)              # ok[i]: s[:i] can be built\n    for i in range(1, len(s) + 1):\n        ok[i] = any(ok[j] and s[j:i] in words for j in range(i))\n    return ok[-1]\n\nprint(knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7))           # 3 + 4 → value 9\nprint(word_break("leetcode", ["leet", "code"]), word_break("catsandog", ["cats", "dog", "sand", "and", "cat"]))` },
        {
          type: "predict",
          id: "knapsack-order",
          prompt: "In the 1D knapsack loop, what goes wrong if `w` runs upwards (small to large)?",
          options: ["Nothing", "An item can be added more than once (it becomes unbounded knapsack)", "It returns 0", "It's slower"],
          answer: 1,
          explain: "Going upwards, `dp[w − wt]` may already include this item from the same pass, so it can be counted again — that's the **unbounded** knapsack.",
        },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "Where DP solutions collapse",
      icon: Warning,
      blocks: [
        { type: "table", head: ["Problem", "States", "Work per state", "Time"], rows: [["Climbing stairs / house robber", "n", "O(1)", "O(n)"], ["Coin change", "amount", "O(#coins)", "O(amount × coins)"], ["Unique paths", "m × n", "O(1)", "O(mn)"], ["LIS", "n", "O(n) / O(log n)", "O(n²) / O(n log n)"], ["0/1 knapsack", "items × capacity", "O(1)", "O(n × W)"]] },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["A vague state — if you can't say what `dp[i]` means in one sentence, stop.", "Missing or wrong base cases (`dp[0]`).", "Wrong loop order (knapsack upwards; using a state before it's computed).", "Assuming greedy works (coin change with [1, 3, 4]).", "Recursion depth limits on top-down solutions for big n."] },
      ],
    },
  ],

  exercises: [
    {
      id: "climb_stairs",
      title: "climb_stairs",
      level: "Easy",
      prompt: "Write `climb_stairs(n)` returning how many distinct ways there are to climb `n` steps taking 1 or 2 steps at a time. Use O(1) extra space.",
      hint: "`ways(n) = ways(n-1) + ways(n-2)`, with `ways(1) = 1`, `ways(2) = 2`.",
      starter: `def climb_stairs(n):\n    pass`,
      solution: `def climb_stairs(n):\n    if n <= 2:\n        return n\n    a, b = 1, 2\n    for _ in range(3, n + 1):\n        a, b = b, a + b\n    return b`,
      tests: [
        { call: "climb_stairs(2)", expected: "2" },
        { call: "climb_stairs(5)", expected: "8" },
        { call: "climb_stairs(45)", expected: "1836311903", label: "fast for large n" },
      ],
    },
    {
      id: "rob",
      title: "rob",
      level: "Easy",
      prompt: "Write `rob(nums)` returning the most money you can rob from houses in a row without robbing two neighbours.",
      hint: "Keep the best two houses back and one house back: `new = max(prev1, prev2 + x)`.",
      starter: `def rob(nums):\n    pass`,
      solution: `def rob(nums):\n    prev2, prev1 = 0, 0\n    for x in nums:\n        prev2, prev1 = prev1, max(prev1, prev2 + x)\n    return prev1`,
      tests: [
        { call: "rob([1, 2, 3, 1])", expected: "4" },
        { call: "rob([2, 7, 9, 3, 1])", expected: "12" },
        { call: "rob([])", expected: "0" },
      ],
    },
    {
      id: "coin_change",
      title: "coin_change",
      level: "Medium",
      prompt: "Write `coin_change(coins, amount)` returning the fewest coins that add up to `amount` (unlimited coins of each value), or `-1` if impossible.",
      hint: "`dp[a] = min(dp[a - c] + 1)` over coins `c <= a`; `dp[0] = 0`.",
      starter: `def coin_change(coins, amount):\n    pass`,
      solution: `def coin_change(coins, amount):\n    INF = amount + 1\n    dp = [0] + [INF] * amount\n    for a in range(1, amount + 1):\n        for c in coins:\n            if c <= a:\n                dp[a] = min(dp[a], dp[a - c] + 1)\n    return dp[amount] if dp[amount] != INF else -1`,
      tests: [
        { call: "coin_change([1, 2, 5], 11)", expected: "3" },
        { call: "coin_change([2], 3)", expected: "-1" },
        { call: "coin_change([1, 3, 4], 6)", expected: "2", label: "greedy would give 3" },
        { call: "coin_change([7], 0)", expected: "0" },
      ],
    },
    {
      id: "unique_paths",
      title: "unique_paths",
      level: "Medium",
      prompt: "Write `unique_paths(m, n)` returning how many paths go from the top-left to the bottom-right of an m × n grid moving only right or down.",
      hint: "Each cell = above + left; a single rolling row is enough.",
      starter: `def unique_paths(m, n):\n    pass`,
      solution: `def unique_paths(m, n):\n    row = [1] * n\n    for _ in range(1, m):\n        for j in range(1, n):\n            row[j] += row[j - 1]\n    return row[-1]`,
      tests: [
        { call: "unique_paths(3, 7)", expected: "28" },
        { call: "unique_paths(3, 2)", expected: "3" },
        { call: "unique_paths(1, 1)", expected: "1" },
      ],
    },
    {
      id: "length_of_lis",
      title: "length_of_lis",
      level: "Medium",
      prompt: "Write `length_of_lis(nums)` returning the length of the longest strictly increasing subsequence.",
      hint: "O(n²): `dp[i] = 1 + max(dp[j])` for `j < i` with `nums[j] < nums[i]`. Or O(n log n) with `bisect_left` on tails.",
      starter: `def length_of_lis(nums):\n    pass`,
      solution: `import bisect\n\ndef length_of_lis(nums):\n    tails = []\n    for x in nums:\n        k = bisect.bisect_left(tails, x)\n        if k == len(tails):\n            tails.append(x)\n        else:\n            tails[k] = x\n    return len(tails)`,
      tests: [
        { call: "length_of_lis([10, 9, 2, 5, 3, 7, 101, 18])", expected: "4" },
        { call: "length_of_lis([0, 1, 0, 3, 2, 3])", expected: "4" },
        { call: "length_of_lis([7, 7, 7, 7])", expected: "1", label: "strictly increasing" },
      ],
    },
    {
      id: "word_break",
      title: "word_break",
      level: "Interview",
      prompt: "Write `word_break(s, words)` returning `True` if `s` can be split into a sequence of one or more dictionary words (words may be reused).",
      hint: "`ok[i]` = can `s[:i]` be built? `ok[0] = True`; `ok[i]` if some `ok[j]` and `s[j:i]` is a word.",
      starter: `def word_break(s, words):\n    pass`,
      solution: `def word_break(s, words):\n    words = set(words)\n    ok = [True] + [False] * len(s)\n    for i in range(1, len(s) + 1):\n        ok[i] = any(ok[j] and s[j:i] in words for j in range(i))\n    return ok[-1]`,
      tests: [
        { call: "word_break('leetcode', ['leet', 'code'])", expected: "True" },
        { call: "word_break('applepenapple', ['apple', 'pen'])", expected: "True", label: "words reused" },
        { call: "word_break('catsandog', ['cats', 'dog', 'sand', 'and', 'cat'])", expected: "False" },
      ],
    },
  ],

  flashcards: [
    { q: "What two properties does a problem need for DP?", a: "Optimal substructure (the answer is built from optimal sub-answers) and overlapping subproblems (the same sub-answers are needed repeatedly)." },
    { q: "Memoization vs tabulation?", a: "Memoization: top-down recursion with a cache, computes only needed states. Tabulation: bottom-up table in dependency order, no recursion, easier space optimisation. Same complexity." },
    { q: "How do you design a DP?", a: "Define the state in words, write the transition from smaller states, set base cases, and choose an order where dependencies are ready." },
    { q: "Why does greedy fail for coin change?", a: "Taking the largest coin first isn't always optimal: coins [1, 3, 4], amount 6 → greedy 4+1+1 (3 coins) vs 3+3 (2 coins)." },
    { q: "How do you get DP time complexity?", a: "Number of states × work per state (e.g. coin change: amount × number of coins)." },
  ],

  cheatsheet: `from functools import lru_cache
import bisect

@lru_cache(maxsize=None)
def stairs(n): return n if n <= 2 else stairs(n - 1) + stairs(n - 2)

def coins(cs, amt):
    dp = [0] + [amt + 1] * amt
    for a in range(1, amt + 1):
        for c in cs:
            if c <= a: dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amt] if dp[amt] <= amt else -1

def lis(nums):
    t = []
    for x in nums:
        k = bisect.bisect_left(t, x)
        t[k:k + 1] = [x]
    return len(t)

print(stairs(10), coins([1, 2, 5], 11), lis([10, 9, 2, 5, 3, 7, 101, 18]))`,

  resources: [
    { group: "Practice", label: "NeetCode 150 — 1-D and 2-D Dynamic Programming", href: "https://neetcode.io/practice?tab=neetcode150" },
    { group: "Practice", label: "LeetCode 322 — Coin Change", href: "https://leetcode.com/problems/coin-change/" },
    { group: "Practice", label: "LeetCode 300 — Longest Increasing Subsequence", href: "https://leetcode.com/problems/longest-increasing-subsequence/" },
    { group: "Practice", label: "LeetCode 139 — Word Break", href: "https://leetcode.com/problems/word-break/" },
  ],
};

export default lesson;
