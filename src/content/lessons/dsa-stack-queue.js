import { Lightbulb, Stack, BracketsCurly, TrendDown, Queue, ChartBar, Warning } from "@phosphor-icons/react";
import { cells } from "../diagrams";

/**
 * Lesson: Stacks and queues — LIFO/FIFO in Python (list, deque), valid parentheses, min stack, monotonic stack
 * (daily temperatures, largest rectangle), queue from two stacks
 * Source: AMJ/classnotes/dsa-stack-queue.md · checklist AMJ/docs/03-dsa.md → "Stack / Queue — P1"
 */
const lesson = {
  id: "dsa-stack-queue",
  phaseId: "dsa",
  title: "Stacks & Queues",
  subtitle: "LIFO for matching and “next greater”, FIFO for order and BFS",
  minutes: 40,
  source: "AMJ/classnotes/dsa-stack-queue.md",
  why: ["parsing and validation (brackets, expressions)", "“next greater / warmer / taller” questions", "BFS on trees and graphs", "undo stacks and task queues in real systems"],
  outcomes: [
    "Use a list as a stack and a deque as a queue — and know why not `list.pop(0)`",
    "Validate brackets with a stack",
    "Keep a running minimum in O(1) with a min stack",
    "Solve “next greater element” problems with a monotonic stack",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Last in, first out vs first in, first out",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "A **stack** gives back the most recent item first (LIFO) — like a pile of plates. That's exactly what you need when the latest thing must be resolved first: the most recent open bracket, the last action to undo, the days still waiting for a warmer one. A **queue** gives back the oldest item first (FIFO) — like a line at a counter — which is what level-by-level traversal (BFS) needs." },
        { type: "table", head: ["", "Stack (LIFO)", "Queue (FIFO)"], rows: [["Python", "`list`: `append`, `pop()`, `[-1]`", "`collections.deque`: `append`, `popleft()`"], ["all operations", "O(1)", "O(1)"], ["typical uses", "brackets, undo, DFS, monotonic stack", "BFS, scheduling, sliding-window max (deque)"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["“Most recent unmatched thing” → stack.", "“Next greater / smaller element” → monotonic stack of **indices**.", "“Process in arrival order / level by level” → deque."] },
        { type: "callout", tone: "interview", text: "“Why not use a list as a queue?” → `list.pop(0)` shifts every remaining element, O(n) per dequeue. `collections.deque` pops from either end in O(1)." },
      ],
    },
    {
      id: "parentheses",
      title: "Valid parentheses",
      kicker: "Push openers, match closers",
      icon: BracketsCurly,
      blocks: [
        { type: "p", text: "Push every opening bracket. A closing bracket must match the **top** of the stack (the most recent unmatched opener) — pop it if it does, fail if it doesn't or the stack is empty. At the end the stack must be empty." },
        {
          type: "diagram",
          caption: "Reading “( [ { } ] )”: after “( [ {” the stack holds three openers. The next “}” matches the top “{”, so it pops; “]” then matches “[”, and so on.",
          svg: cells({ rows: [{ label: "input", cells: ["(", "[", "{", "}", "]", ")"], tones: { 3: "accent" }, faded: [4, 5] }, { label: "stack", cells: ["(", "[", "{"], tones: { 2: "primary" } }], pointers: [{ i: 3, label: "reading" , tone: "accent" }, { row: 1, i: 2, label: "top" }], label: "Bracket matching with a stack" }),
        },
        { type: "code", code: `def is_valid(s):\n    pairs = {")": "(", "]": "[", "}": "{"}\n    stack = []\n    for ch in s:\n        if ch in "([{":\n            stack.append(ch)\n        elif not stack or stack.pop() != pairs[ch]:\n            return False\n    return not stack\n\nfor s in ["([{}])", "([)]", "(("]:\n    print(s, is_valid(s))` },
      ],
    },
    {
      id: "min-stack",
      title: "Min stack",
      kicker: "Remember the minimum at every height",
      icon: Stack,
      blocks: [
        { type: "p", text: "To answer `get_min()` in O(1), push the pair `(value, minimum so far)`. When you pop, the minimum underneath is already stored with the item below — nothing to recompute." },
        { type: "table", head: ["operation", "stack (bottom → top)", "get_min()"], rows: [["push 5", "(5, 5)", "5"], ["push 3", "(5, 5) (3, 3)", "3"], ["push 7", "(5, 5) (3, 3) (7, 3)", "3"], ["pop", "(5, 5) (3, 3)", "3"], ["pop", "(5, 5)", "5"]] },
        { type: "code", code: `class MinStack:\n    def __init__(self):\n        self.items = []                       # (value, min so far)\n\n    def push(self, val):\n        low = min(val, self.items[-1][1]) if self.items else val\n        self.items.append((val, low))\n\n    def pop(self):\n        self.items.pop()\n\n    def top(self):\n        return self.items[-1][0]\n\n    def get_min(self):\n        return self.items[-1][1]\n\ns = MinStack()\nfor v in (5, 3, 7):\n    s.push(v)\nprint(s.get_min()); s.pop(); s.pop(); print(s.get_min())` },
      ],
    },
    {
      id: "monotonic",
      title: "Monotonic stack",
      kicker: "Next greater element in O(n)",
      icon: TrendDown,
      blocks: [
        { type: "p", text: "**Daily Temperatures**: for each day, how many days until a warmer one? Keep a stack of **indices** of days still waiting, with temperatures decreasing from bottom to top. A warmer day pops every cooler day it beats — and for each popped day the answer is the distance. Each index is pushed and popped once: O(n)." },
        {
          type: "diagram",
          caption: "At day 5 (72°): days 3 (71°) and 4 (69°) are waiting, so 72 pops both — answers 2 and 1 — then waits itself on top of day 2 (75°).",
          svg: cells({ rows: [{ label: "temp", cells: [73, 74, 75, 71, 69, 72, 76, 73], tones: { 2: "primary", 3: "red", 4: "red", 5: "accent" }, faded: [6, 7] }, { label: "answer", cells: [1, 1, "?", 2, 1, "?", "?", "?"], tones: { 3: "red", 4: "red" } }], indices: true, pointers: [{ i: 2, label: "wait" }, { i: 3, label: "pop", tone: "red" }, { i: 4, label: "pop", tone: "red" }, { i: 5, label: "now", tone: "accent" }], cell: 50, label: "Monotonic stack for daily temperatures" }),
        },
        { type: "code", code: `def daily_temperatures(temps):\n    answer = [0] * len(temps)\n    stack = []                                  # indices, temps decreasing\n    for i, t in enumerate(temps):\n        while stack and temps[stack[-1]] < t:   # today is warmer than those days\n            j = stack.pop()\n            answer[j] = i - j\n        stack.append(i)\n    return answer\n\nprint(daily_temperatures([73, 74, 75, 71, 69, 72, 76, 73]))` },
        {
          type: "predict",
          id: "indices",
          prompt: "Why does the stack hold indices rather than temperatures?",
          options: ["Indices use less memory", "The answer is a distance in days, which needs the index", "Temperatures can repeat", "Python lists can't hold floats"],
          answer: 1,
          explain: "The answer for day `j` is `i − j` — you need the **index**. (You can always read the temperature as `temps[j]`.)",
        },
      ],
    },
    {
      id: "queue",
      title: "Queues: deque, and a queue from two stacks",
      kicker: "FIFO in O(1)",
      icon: Queue,
      blocks: [
        { type: "code", code: `from collections import deque\n\nq = deque()\nq.append("a"); q.append("b"); q.append("c")\nprint(q.popleft(), q.popleft(), list(q))     # a b ['c']\n\nclass MyQueue:                                   # a queue built from two stacks\n    def __init__(self):\n        self.inbox, self.outbox = [], []\n\n    def push(self, x):\n        self.inbox.append(x)\n\n    def pop(self):\n        self.peek()\n        return self.outbox.pop()\n\n    def peek(self):\n        if not self.outbox:                       # refill only when empty\n            while self.inbox:\n                self.outbox.append(self.inbox.pop())\n        return self.outbox[-1]\n\nmq = MyQueue()\nfor x in (1, 2, 3):\n    mq.push(x)\nprint(mq.pop(), mq.pop())` },
        { type: "p", text: "The two-stack queue reverses the order once when moving items from `inbox` to `outbox`, so the oldest item ends up on top. Each item moves at most once: **amortized O(1)** per operation." },
      ],
    },
    {
      id: "histogram",
      title: "Largest rectangle in a histogram",
      kicker: "The hardest monotonic-stack classic",
      icon: ChartBar,
      blocks: [
        { type: "p", text: "Keep bar indices with **increasing** heights. When a shorter bar arrives, every taller bar on the stack can't extend further right — pop it and compute its rectangle: height × (distance between the new bar and the bar now below it on the stack). A sentinel 0 at the end flushes the stack." },
        { type: "code", code: `def largest_rectangle(heights):\n    stack = []                                   # indices, heights increasing\n    best = 0\n    for i, h in enumerate(heights + [0]):        # 0 flushes everything at the end\n        while stack and heights[stack[-1]] > h:\n            height = heights[stack.pop()]\n            left = stack[-1] + 1 if stack else 0\n            best = max(best, height * (i - left))\n        stack.append(i)\n    return best\n\nprint(largest_rectangle([2, 1, 5, 6, 2, 3]))      # bars 5 and 6, width 2 → 10` },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "Small bugs, failed tests",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Popping or peeking an empty stack — check first.", "Storing values when the answer needs distances (store indices).", "`list.pop(0)` as a queue — O(n); use `deque.popleft()`.", "Forgetting the leftovers: unmatched openers, days with no warmer day (stay 0).", "Monotonic stack with the wrong comparison (`<` vs `<=`) for equal values."] },
      ],
    },
  ],

  exercises: [
    {
      id: "is_valid",
      title: "is_valid",
      level: "Easy",
      prompt: "Write `is_valid(s)` for a string of `()[]{}` characters: `True` if every bracket is closed by the same type in the correct order.",
      hint: "Push openers; a closer must equal the popped top's partner; end with an empty stack.",
      starter: `def is_valid(s):\n    pass`,
      solution: `def is_valid(s):\n    pairs = {")": "(", "]": "[", "}": "{"}\n    stack = []\n    for ch in s:\n        if ch in "([{":\n            stack.append(ch)\n        elif not stack or stack.pop() != pairs[ch]:\n            return False\n    return not stack`,
      tests: [
        { call: "is_valid('()[]{}')", expected: "True" },
        { call: "is_valid('([)]')", expected: "False", label: "crossed" },
        { call: "is_valid('((')", expected: "False", label: "left open" },
        { call: "is_valid(']')", expected: "False", label: "closer with an empty stack" },
      ],
    },
    {
      id: "min_stack",
      title: "MinStack",
      level: "Easy",
      prompt: "Implement `MinStack` with `push(val)`, `pop()`, `top()` and `get_min()`, all O(1).",
      hint: "Store `(value, min_so_far)` pairs.",
      starter: `class MinStack:\n    def __init__(self):\n        pass\n\n    def push(self, val):\n        pass\n\n    def pop(self):\n        pass\n\n    def top(self):\n        pass\n\n    def get_min(self):\n        pass`,
      solution: `class MinStack:\n    def __init__(self):\n        self.items = []\n\n    def push(self, val):\n        low = min(val, self.items[-1][1]) if self.items else val\n        self.items.append((val, low))\n\n    def pop(self):\n        self.items.pop()\n\n    def top(self):\n        return self.items[-1][0]\n\n    def get_min(self):\n        return self.items[-1][1]`,
      tests: [
        { call: "(lambda s: [s.push(-2), s.push(0), s.push(-3), s.get_min(), s.pop(), s.top(), s.get_min()])(MinStack())", expected: "[None, None, None, -3, None, 0, -2]" },
        { call: "(lambda s: [s.push(2), s.push(2), s.pop(), s.get_min()])(MinStack())", expected: "[None, None, None, 2]", label: "duplicate minimums" },
      ],
    },
    {
      id: "daily_temperatures",
      title: "daily_temperatures",
      level: "Medium",
      prompt: "Write `daily_temperatures(temps)` returning, for each day, how many days you'd wait for a strictly warmer one (0 if never). O(n).",
      hint: "Stack of indices with decreasing temps; a warmer day pops and answers them.",
      starter: `def daily_temperatures(temps):\n    pass`,
      solution: `def daily_temperatures(temps):\n    answer = [0] * len(temps)\n    stack = []\n    for i, t in enumerate(temps):\n        while stack and temps[stack[-1]] < t:\n            j = stack.pop()\n            answer[j] = i - j\n        stack.append(i)\n    return answer`,
      tests: [
        { call: "daily_temperatures([73, 74, 75, 71, 69, 72, 76, 73])", expected: "[1, 1, 4, 2, 1, 1, 0, 0]" },
        { call: "daily_temperatures([30, 40, 50, 60])", expected: "[1, 1, 1, 0]" },
        { call: "daily_temperatures([30, 30, 30])", expected: "[0, 0, 0]", label: "equal is not warmer" },
      ],
    },
    {
      id: "my_queue",
      title: "MyQueue",
      level: "Medium",
      prompt: "Implement a FIFO `MyQueue` using only two Python lists used as stacks: `push(x)`, `pop()`, `peek()`, `empty()`. Amortized O(1).",
      hint: "Push to `inbox`; when `outbox` is empty, move everything from `inbox` to `outbox`.",
      starter: `class MyQueue:\n    def __init__(self):\n        pass\n\n    def push(self, x):\n        pass\n\n    def pop(self):\n        pass\n\n    def peek(self):\n        pass\n\n    def empty(self):\n        pass`,
      solution: `class MyQueue:\n    def __init__(self):\n        self.inbox, self.outbox = [], []\n\n    def push(self, x):\n        self.inbox.append(x)\n\n    def pop(self):\n        self.peek()\n        return self.outbox.pop()\n\n    def peek(self):\n        if not self.outbox:\n            while self.inbox:\n                self.outbox.append(self.inbox.pop())\n        return self.outbox[-1]\n\n    def empty(self):\n        return not self.inbox and not self.outbox`,
      tests: [
        { call: "(lambda q: [q.push(1), q.push(2), q.peek(), q.pop(), q.empty()])(MyQueue())", expected: "[None, None, 1, 1, False]" },
        { call: "(lambda q: [q.push(1), q.pop(), q.push(2), q.push(3), q.pop(), q.pop(), q.empty()])(MyQueue())", expected: "[None, 1, None, None, 2, 3, True]" },
      ],
    },
    {
      id: "largest_rectangle",
      title: "largest_rectangle",
      level: "Interview",
      prompt: "Write `largest_rectangle(heights)` returning the area of the largest rectangle in a histogram of unit-width bars, in O(n).",
      hint: "Increasing stack of indices; when a lower bar arrives, pop and compute height × width using the new top as the left boundary. Append a 0 sentinel.",
      starter: `def largest_rectangle(heights):\n    pass`,
      solution: `def largest_rectangle(heights):\n    stack = []\n    best = 0\n    for i, h in enumerate(heights + [0]):\n        while stack and heights[stack[-1]] > h:\n            height = heights[stack.pop()]\n            left = stack[-1] + 1 if stack else 0\n            best = max(best, height * (i - left))\n        stack.append(i)\n    return best`,
      tests: [
        { call: "largest_rectangle([2, 1, 5, 6, 2, 3])", expected: "10" },
        { call: "largest_rectangle([2, 4])", expected: "4" },
        { call: "largest_rectangle([3, 3, 3])", expected: "9", label: "the whole histogram" },
      ],
    },
  ],

  flashcards: [
    { q: "When do you reach for a stack?", a: "When the most recent unresolved item must be handled first: bracket matching, undo, DFS, and next-greater/smaller (monotonic stack)." },
    { q: "How does a monotonic stack solve Daily Temperatures?", a: "Keep indices of days with decreasing temps; a warmer day pops each cooler day and records i − j. Each index is pushed and popped once: O(n)." },
    { q: "How do you get the minimum of a stack in O(1)?", a: "Push (value, min so far) pairs; the top's stored min is always the current minimum." },
    { q: "How do you build a queue from two stacks?", a: "Push to inbox; pop/peek from outbox, refilling it from inbox only when empty. Amortized O(1)." },
    { q: "Why use deque instead of list for a queue?", a: "list.pop(0) is O(n) because it shifts elements; deque.popleft() is O(1)." },
  ],

  cheatsheet: `from collections import deque

def valid(s):
    st, pairs = [], {")": "(", "]": "[", "}": "{"}
    for ch in s:
        if ch in "([{": st.append(ch)
        elif not st or st.pop() != pairs[ch]: return False
    return not st

def warmer(t):
    ans, st = [0] * len(t), []
    for i, x in enumerate(t):
        while st and t[st[-1]] < x: j = st.pop(); ans[j] = i - j
        st.append(i)
    return ans

q = deque([1, 2]); q.append(3)
print(valid("([]{})"), warmer([73, 74, 75, 71, 69, 72, 76, 73]), q.popleft())`,

  resources: [
    { group: "Practice", label: "NeetCode 150 — Stack", href: "https://neetcode.io/practice?tab=neetcode150" },
    { group: "Practice", label: "LeetCode 739 — Daily Temperatures", href: "https://leetcode.com/problems/daily-temperatures/" },
    { group: "Practice", label: "LeetCode 84 — Largest Rectangle in Histogram", href: "https://leetcode.com/problems/largest-rectangle-in-histogram/" },
    { group: "Official docs", label: "collections.deque", href: "https://docs.python.org/3/library/collections.html#collections.deque" },
  ],
};

export default lesson;
