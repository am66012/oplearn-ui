import { Lightbulb, LinkSimple, ArrowCounterClockwise, GitMerge, ArrowsCounterClockwise, Ruler, Warning } from "@phosphor-icons/react";
import { linkedList } from "../diagrams";

/**
 * Lesson: Linked lists — singly vs doubly, the dummy head, reversing, merging two sorted lists,
 * fast/slow pointers (cycle detection, middle, remove n-th from end)
 * Source: AMJ/classnotes/dsa-linked-lists.md · checklist AMJ/docs/03-dsa.md → "Linked Lists — P1"
 */
const NODE = `class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val, self.next = val, next\n\ndef build(vals):                 # [1, 2, 3] -> 1 -> 2 -> 3\n    head = None\n    for v in reversed(vals):\n        head = ListNode(v, head)\n    return head\n\ndef to_list(head):               # 1 -> 2 -> 3 -> [1, 2, 3]\n    out = []\n    while head:\n        out.append(head.val)\n        head = head.next\n    return out\n`;

const lesson = {
  id: "dsa-linked-lists",
  phaseId: "dsa",
  title: "Linked Lists",
  subtitle: "Pointer rewiring, the dummy head and fast/slow pointers",
  minutes: 40,
  source: "AMJ/classnotes/dsa-linked-lists.md",
  why: ["pointer manipulation under pressure", "the building block of LRU caches and queues", "cycle detection (also in graphs and iterators)", "“reverse a linked list” on a whiteboard"],
  outcomes: [
    "Know what a linked list is good and bad at compared with an array",
    "Reverse a list in place with prev / cur / nxt",
    "Use a dummy head to remove edge cases when building or deleting",
    "Detect cycles and find positions with fast and slow pointers",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Nodes and arrows",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "A linked list is a chain of nodes, each holding a value and a pointer to the **next** node. There's no index: to reach the 5th node you walk 5 steps (**O(n)**). In exchange, inserting or removing a node you already hold is **O(1)** — just rewire a pointer, nothing shifts." },
        { type: "table", head: ["", "Array / Python list", "Linked list"], rows: [["access i-th", "O(1)", "O(n)"], ["insert/delete at a known position", "O(n) (shift)", "O(1) (rewire)"], ["memory", "one block", "a node + pointer per item"], ["used for", "almost everything", "LRU caches, queues, adjacency lists, undo chains"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["**Draw it first.** Boxes and arrows, before any code.", "Save `nxt = cur.next` **before** you change `cur.next` — or the rest of the list is lost.", "A dummy head node removes the “what if it's the first node?” special case."] },
        { type: "callout", tone: "interview", text: "“How do you detect a cycle in O(1) space?” → Floyd's fast/slow pointers: slow moves one step, fast moves two. If there's a cycle, fast eventually laps slow and they meet; if fast reaches None, there's no cycle." },
      ],
    },
    {
      id: "basics",
      title: "Singly, doubly and the dummy head",
      kicker: "The node and the trick that saves edge cases",
      icon: LinkSimple,
      blocks: [
        {
          type: "diagram",
          caption: "A singly linked list 1 → 2 → 3 → None. `head` is just a reference to the first node; the last node's `next` is None.",
          svg: linkedList({ nodes: [{ val: 1, next: 1 }, { val: 2, next: 2 }, { val: 3, next: null }], pointers: [{ i: 0, label: "head" }], label: "Singly linked list" }),
        },
        { type: "p", text: "A **doubly** linked list adds `prev`, so you can delete a node or walk backwards in O(1) — at the cost of one more pointer per node. (That's why LRU caches use one.)" },
        { type: "code", code: `${NODE}\n# the dummy-head pattern: build a new list without special-casing the first node\ndef evens_only(head):\n    dummy = tail = ListNode(0)\n    while head:\n        if head.val % 2 == 0:\n            tail.next = ListNode(head.val)\n            tail = tail.next\n        head = head.next\n    return dummy.next            # the real head (or None)\n\nprint(to_list(evens_only(build([1, 2, 3, 4, 6]))))` },
      ],
    },
    {
      id: "reverse",
      title: "Reverse a linked list",
      kicker: "prev, cur, nxt",
      icon: ArrowCounterClockwise,
      blocks: [
        { type: "p", text: "Walk the list once and flip each arrow to point backwards. Three references: `prev` (the already-reversed part), `cur` (the node being flipped) and `nxt` (saved before flipping, so the rest isn't lost)." },
        {
          type: "diagram",
          caption: "Halfway through reversing 1 → 2 → 3 → 4: nodes 1 and 2 already point backwards (teal arrows). Next step: save `nxt` = 4, point 3 back at `prev`, then move both forward.",
          svg: linkedList({ lead: true, nodes: [{ val: 1, next: null }, { val: 2, next: 0 }, { val: 3, next: 3, tone: "accent" }, { val: 4, next: null }], pointers: [{ i: 1, label: "prev" }, { i: 2, label: "cur", tone: "accent" }, { i: 3, label: "nxt", tone: "blue" }], label: "Reversing a linked list" }),
        },
        { type: "code", code: `${NODE}\ndef reverse_list(head):\n    prev, cur = None, head\n    while cur:\n        nxt = cur.next       # 1. save the rest\n        cur.next = prev      # 2. flip the arrow\n        prev = cur           # 3. advance prev\n        cur = nxt            # 4. advance cur\n    return prev              # the old tail is the new head\n\nprint(to_list(reverse_list(build([1, 2, 3, 4]))))` },
      ],
    },
    {
      id: "merge",
      title: "Merge two sorted lists",
      kicker: "Dummy head + a tail pointer",
      icon: GitMerge,
      blocks: [
        { type: "p", text: "Keep a `tail` at the end of the merged list. Repeatedly attach the smaller of the two current heads, advance that list, and finally attach whatever is left. The dummy head means the first attachment needs no special case." },
        { type: "code", code: `${NODE}\ndef merge_two_lists(a, b):\n    dummy = tail = ListNode(0)\n    while a and b:\n        if a.val <= b.val:\n            tail.next, a = a, a.next\n        else:\n            tail.next, b = b, b.next\n        tail = tail.next\n    tail.next = a or b           # one list may still have nodes\n    return dummy.next\n\nprint(to_list(merge_two_lists(build([1, 2, 4]), build([1, 3, 4]))))` },
      ],
    },
    {
      id: "fast-slow",
      title: "Fast and slow pointers",
      kicker: "Cycles, middles and “n from the end”",
      icon: ArrowsCounterClockwise,
      blocks: [
        { type: "p", text: "Two pointers walking at different speeds answer position questions in one pass and O(1) space. Slow moves 1 step, fast moves 2: when fast reaches the end, slow is in the **middle**. If the list loops back on itself, fast eventually **meets** slow." },
        {
          type: "diagram",
          caption: "A cycle: node 5 points back to node 3. Fast (2 steps) and slow (1 step) are both trapped in the loop 3 → 4 → 5 → 3, so fast gains one node per step and must land on slow.",
          svg: linkedList({ nodes: [{ val: 1, next: 1 }, { val: 2, next: 2 }, { val: 3, next: 3 }, { val: 4, next: 4 }, { val: 5, next: 2, curve: "below" }], pointers: [{ i: 2, label: "slow" }, { i: 4, label: "fast", tone: "accent" }], label: "Linked list with a cycle" }),
        },
        { type: "code", code: `${NODE}\ndef has_cycle(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow, fast = slow.next, fast.next.next\n        if slow is fast:\n            return True\n    return False\n\ndef middle(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow, fast = slow.next, fast.next.next\n    return slow.val\n\nloop = build([1, 2, 3, 4, 5])\nloop.next.next.next.next.next = loop.next.next          # 5 -> 3\nprint(has_cycle(loop), has_cycle(build([1, 2, 3])), middle(build([1, 2, 3, 4, 5])))` },
      ],
    },
    {
      id: "nth",
      title: "Remove the n-th node from the end",
      kicker: "A gap of n between two pointers",
      icon: Ruler,
      blocks: [
        { type: "p", text: "Move `fast` n steps ahead, then move both until `fast` hits the last node: `slow` now sits just **before** the node to delete. Starting both at a dummy node handles “delete the head” for free." },
        {
          type: "diagram",
          caption: "Removing the 2nd node from the end of 1 → 2 → 3 → 4 → 5: when `fast` reaches 5, `slow` is at 3, so `slow.next = slow.next.next` unlinks 4.",
          svg: linkedList({ nodes: [{ val: 1, next: 1 }, { val: 2, next: 2 }, { val: 3, next: 3, tone: "primary" }, { val: 4, next: 4, tone: "red" }, { val: 5, next: null }], pointers: [{ i: 2, label: "slow" }, { i: 3, label: "delete", tone: "red" }, { i: 4, label: "fast", tone: "accent" }], label: "Remove n-th from end" }),
        },
        { type: "code", code: `${NODE}\ndef remove_nth_from_end(head, n):\n    dummy = ListNode(0, head)\n    slow = fast = dummy\n    for _ in range(n):\n        fast = fast.next\n    while fast.next:\n        slow, fast = slow.next, fast.next\n    slow.next = slow.next.next\n    return dummy.next\n\nprint(to_list(remove_nth_from_end(build([1, 2, 3, 4, 5]), 2)), to_list(remove_nth_from_end(build([1]), 1)))` },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "How lists get lost",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Overwriting `cur.next` before saving it — the rest of the list is gone.", "Forgetting the empty list (`head is None`) and the single node.", "Off-by-one in “n from the end” — use a dummy so `slow` stops one node early.", "`fast.next.next` without checking `fast.next` first.", "Returning `dummy` instead of `dummy.next`."] },
      ],
    },
  ],

  exercises: [
    {
      id: "reverse_list",
      title: "reverse_list",
      level: "Easy",
      prompt: "Write `reverse_list(head)` that reverses a singly linked list in place and returns the new head. `ListNode`, `build` and `to_list` are provided.",
      hint: "`prev, cur = None, head`; loop: save `nxt`, flip `cur.next`, advance both.",
      starter: `${NODE}\ndef reverse_list(head):\n    pass`,
      solution: `${NODE}\ndef reverse_list(head):\n    prev, cur = None, head\n    while cur:\n        nxt = cur.next\n        cur.next = prev\n        prev = cur\n        cur = nxt\n    return prev`,
      tests: [
        { call: "to_list(reverse_list(build([1, 2, 3, 4, 5])))", expected: "[5, 4, 3, 2, 1]" },
        { call: "to_list(reverse_list(build([1])))", expected: "[1]" },
        { call: "to_list(reverse_list(build([])))", expected: "[]" },
      ],
    },
    {
      id: "merge_two_lists",
      title: "merge_two_lists",
      level: "Easy",
      prompt: "Write `merge_two_lists(a, b)` merging two sorted linked lists into one sorted list (reuse the nodes) and returning its head.",
      hint: "Dummy head and a tail; attach the smaller head each step; finish with `tail.next = a or b`.",
      starter: `${NODE}\ndef merge_two_lists(a, b):\n    pass`,
      solution: `${NODE}\ndef merge_two_lists(a, b):\n    dummy = tail = ListNode(0)\n    while a and b:\n        if a.val <= b.val:\n            tail.next, a = a, a.next\n        else:\n            tail.next, b = b, b.next\n        tail = tail.next\n    tail.next = a or b\n    return dummy.next`,
      tests: [
        { call: "to_list(merge_two_lists(build([1, 2, 4]), build([1, 3, 4])))", expected: "[1, 1, 2, 3, 4, 4]" },
        { call: "to_list(merge_two_lists(build([]), build([0])))", expected: "[0]" },
        { call: "to_list(merge_two_lists(build([]), build([])))", expected: "[]" },
      ],
    },
    {
      id: "has_cycle",
      title: "has_cycle",
      level: "Medium",
      prompt: "Write `has_cycle(head)` returning `True` if the list loops back on itself, using O(1) extra space. `make_cycle(vals, pos)` builds a list whose tail points back to index `pos` (or no cycle if `pos` is -1).",
      hint: "Slow 1 step, fast 2 steps; they meet only if there's a cycle.",
      starter: `${NODE}\ndef make_cycle(vals, pos):\n    head = build(vals)\n    if pos >= 0 and head:\n        nodes, cur = [], head\n        while cur:\n            nodes.append(cur)\n            cur = cur.next\n        nodes[-1].next = nodes[pos]\n    return head\n\ndef has_cycle(head):\n    pass`,
      solution: `${NODE}\ndef make_cycle(vals, pos):\n    head = build(vals)\n    if pos >= 0 and head:\n        nodes, cur = [], head\n        while cur:\n            nodes.append(cur)\n            cur = cur.next\n        nodes[-1].next = nodes[pos]\n    return head\n\ndef has_cycle(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow, fast = slow.next, fast.next.next\n        if slow is fast:\n            return True\n    return False`,
      tests: [
        { call: "has_cycle(make_cycle([3, 2, 0, -4], 1))", expected: "True" },
        { call: "has_cycle(make_cycle([1, 2], 0))", expected: "True" },
        { call: "has_cycle(make_cycle([1, 2, 3], -1))", expected: "False" },
        { call: "has_cycle(make_cycle([], -1))", expected: "False" },
      ],
    },
    {
      id: "remove_nth_from_end",
      title: "remove_nth_from_end",
      level: "Medium",
      prompt: "Write `remove_nth_from_end(head, n)` that removes the n-th node from the end in one pass and returns the head.",
      hint: "Dummy node; move `fast` n steps; move both until `fast.next` is None; unlink `slow.next`.",
      starter: `${NODE}\ndef remove_nth_from_end(head, n):\n    pass`,
      solution: `${NODE}\ndef remove_nth_from_end(head, n):\n    dummy = ListNode(0, head)\n    slow = fast = dummy\n    for _ in range(n):\n        fast = fast.next\n    while fast.next:\n        slow, fast = slow.next, fast.next\n    slow.next = slow.next.next\n    return dummy.next`,
      tests: [
        { call: "to_list(remove_nth_from_end(build([1, 2, 3, 4, 5]), 2))", expected: "[1, 2, 3, 5]" },
        { call: "to_list(remove_nth_from_end(build([1, 2]), 2))", expected: "[2]", label: "removing the head" },
        { call: "to_list(remove_nth_from_end(build([1]), 1))", expected: "[]" },
      ],
    },
    {
      id: "reorder_list",
      title: "reorder_list",
      level: "Interview",
      prompt: "Write `reorder_list(head)` that rewires L0 → L1 → … → Ln into L0 → Ln → L1 → Ln−1 → … in place (returns nothing).",
      hint: "Find the middle (fast/slow), reverse the second half, then weave the two halves together.",
      starter: `${NODE}\ndef reorder_list(head):\n    pass`,
      solution: `${NODE}\ndef reorder_list(head):\n    if not head or not head.next:\n        return\n    slow = fast = head\n    while fast.next and fast.next.next:\n        slow, fast = slow.next, fast.next.next\n    prev, cur = None, slow.next\n    slow.next = None\n    while cur:\n        nxt = cur.next\n        cur.next = prev\n        prev, cur = cur, nxt\n    first, second = head, prev\n    while second:\n        n1, n2 = first.next, second.next\n        first.next = second\n        second.next = n1\n        first, second = n1, n2`,
      tests: [
        { call: "(lambda h: (reorder_list(h), to_list(h))[1])(build([1, 2, 3, 4]))", expected: "[1, 4, 2, 3]" },
        { call: "(lambda h: (reorder_list(h), to_list(h))[1])(build([1, 2, 3, 4, 5]))", expected: "[1, 5, 2, 4, 3]" },
        { call: "(lambda h: (reorder_list(h), to_list(h))[1])(build([1]))", expected: "[1]" },
      ],
    },
  ],

  flashcards: [
    { q: "How do you reverse a linked list?", a: "prev = None, cur = head; loop: nxt = cur.next, cur.next = prev, prev = cur, cur = nxt; return prev. O(n), O(1)." },
    { q: "Why use a dummy head node?", a: "So inserting before or deleting the first node needs no special case; return dummy.next at the end." },
    { q: "How does Floyd's cycle detection work?", a: "Slow moves 1, fast moves 2. In a cycle fast gains a step each move and must meet slow; reaching None means no cycle." },
    { q: "How do you remove the n-th node from the end in one pass?", a: "Start two pointers at a dummy, move fast n steps, then move both until fast.next is None; slow is just before the target." },
    { q: "Linked list vs array?", a: "Array: O(1) index access, O(n) middle inserts. Linked list: O(n) access, O(1) insert/delete at a known node." },
  ],

  cheatsheet: `${NODE}
def reverse(h):
    prev = None
    while h: h.next, prev, h = prev, h, h.next
    return prev

def middle(h):
    slow = fast = h
    while fast and fast.next: slow, fast = slow.next, fast.next.next
    return slow.val

print(to_list(reverse(build([1, 2, 3]))), middle(build([1, 2, 3, 4, 5])))`,

  resources: [
    { group: "Practice", label: "NeetCode 150 — Linked List", href: "https://neetcode.io/practice?tab=neetcode150" },
    { group: "Practice", label: "LeetCode 206 — Reverse Linked List", href: "https://leetcode.com/problems/reverse-linked-list/" },
    { group: "Practice", label: "LeetCode 141 — Linked List Cycle", href: "https://leetcode.com/problems/linked-list-cycle/" },
    { group: "Practice", label: "LeetCode 143 — Reorder List", href: "https://leetcode.com/problems/reorder-list/" },
  ],
};

export default lesson;
