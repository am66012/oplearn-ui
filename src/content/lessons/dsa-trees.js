import { Lightbulb, TreeStructure, Path, ShieldCheck, Stack, GitFork, Warning } from "@phosphor-icons/react";
import { tree } from "../diagrams";

/**
 * Lesson: Trees — binary tree vs BST, the four traversals, recursive depth / invert / same tree,
 * validating a BST with bounds, level-order BFS, lowest common ancestor in a BST
 * Source: AMJ/classnotes/dsa-trees.md, AMJ/dsa/notes/tree-patterns.md · checklist AMJ/docs/03-dsa.md → "Trees — P0"
 */
const TREE = `from collections import deque\n\nclass TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef build_tree(vals):            # LeetCode level order: [3, 9, 20, None, None, 15, 7]\n    if not vals or vals[0] is None:\n        return None\n    root = TreeNode(vals[0])\n    q, i = deque([root]), 1\n    while q and i < len(vals):\n        node = q.popleft()\n        for side in ("left", "right"):\n            if i < len(vals) and vals[i] is not None:\n                child = TreeNode(vals[i])\n                setattr(node, side, child)\n                q.append(child)\n            i += 1\n    return root\n`;

const lesson = {
  id: "dsa-trees",
  phaseId: "dsa",
  title: "Trees & Binary Search Trees",
  subtitle: "Recursion on shape: traversals, depth, BST rules and level order",
  minutes: 50,
  source: "AMJ/classnotes/dsa-trees.md",
  why: ["decision trees and tree ensembles in ML", "parsing (syntax trees), file systems, the DOM", "the most common recursion questions in interviews", "“validate a BST in O(n)”"],
  outcomes: [
    "Tell a binary tree from a binary search tree",
    "Write preorder, inorder, postorder and level-order traversals",
    "Solve depth, invert and same-tree problems with short recursion",
    "Validate a BST with bounds and find a lowest common ancestor",
  ],

  sections: [
    {
      id: "big-picture",
      title: "A tree is a recursive shape",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "A binary tree is a node with up to two children — and each child is itself a binary tree. That's why most tree solutions are three lines of recursion: **handle the empty tree, recurse on left and right, combine the answers**. A **binary search tree (BST)** adds an ordering rule: everything in the left subtree is smaller than the node, everything in the right is larger — which lets you search in O(height)." },
        { type: "table", head: ["Question shape", "Approach"], rows: [["a property of the whole tree (depth, same, balanced)", "DFS recursion: combine left and right answers"], ["anything “per level” or “nearest to the root”", "BFS with a queue, one level at a time"], ["sorted order, k-th smallest", "inorder traversal of a BST"], ["search / LCA in a BST", "walk down using the ordering"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Always start with `if not root: return …` (the base case).", "Trust the recursion: assume `f(root.left)` already works.", "Time O(n); space O(h) for the recursion stack (h = height, up to n when the tree is a line)."] },
        { type: "callout", tone: "interview", text: "“What are the four traversal orders and when do you use each?” → Preorder (node, left, right) to copy or serialize a tree; inorder (left, node, right) for sorted order of a BST; postorder (left, right, node) when a node needs its children's answers first (heights, deleting); level order (BFS) for per-level questions and shortest depth." },
      ],
    },
    {
      id: "traversals",
      title: "The four traversals",
      kicker: "Same tree, four visiting orders",
      icon: Path,
      blocks: [
        {
          type: "diagram",
          caption: "A BST. Numbers in amber show the **inorder** visiting order — left, node, right — which reads the values in sorted order: 1, 2, 3, 4, 6, 7, 9.",
          svg: tree({ nodes: [4, 2, 7, 1, 3, 6, 9], badges: { 3: 1, 1: 2, 4: 3, 0: 4, 5: 5, 2: 6, 6: 7 }, tones: { 0: "primary" }, label: "Binary search tree with inorder order" }),
        },
        { type: "table", head: ["Traversal", "Order", "For the tree above", "Use"], rows: [["Preorder", "node, left, right", "4 2 1 3 7 6 9", "copy / serialize"], ["Inorder", "left, node, right", "1 2 3 4 6 7 9", "sorted BST output"], ["Postorder", "left, right, node", "1 3 2 6 9 7 4", "children before parent (heights, delete)"], ["Level order", "row by row", "4 · 2 7 · 1 3 6 9", "per-level answers, BFS"]] },
        { type: "code", code: `${TREE}\ndef preorder(n):  return [n.val] + preorder(n.left) + preorder(n.right) if n else []\ndef inorder(n):   return inorder(n.left) + [n.val] + inorder(n.right) if n else []\ndef postorder(n): return postorder(n.left) + postorder(n.right) + [n.val] if n else []\n\nroot = build_tree([4, 2, 7, 1, 3, 6, 9])\nprint("pre ", preorder(root))\nprint("in  ", inorder(root))\nprint("post", postorder(root))` },
      ],
    },
    {
      id: "recursion",
      title: "Depth, invert, same tree",
      kicker: "Base case + combine left and right",
      icon: TreeStructure,
      blocks: [
        { type: "code", code: `${TREE}\ndef max_depth(root):\n    if not root:\n        return 0\n    return 1 + max(max_depth(root.left), max_depth(root.right))\n\ndef invert(root):                      # mirror image\n    if root:\n        root.left, root.right = invert(root.right), invert(root.left)\n    return root\n\ndef same_tree(a, b):\n    if not a or not b:\n        return a is b                  # both empty → True; only one empty → False\n    return a.val == b.val and same_tree(a.left, b.left) and same_tree(a.right, b.right)\n\nroot = build_tree([3, 9, 20, None, None, 15, 7])\nprint(max_depth(root), same_tree(build_tree([1, 2]), build_tree([1, None, 2])))` },
        {
          type: "predict",
          id: "depth-empty",
          prompt: "What does `max_depth` return for a tree that is a single node?",
          options: ["0", "1", "2", "None"],
          answer: 1,
          explain: "Both children are empty (depth 0), so it returns `1 + max(0, 0)` = **1**.",
        },
      ],
    },
    {
      id: "validate",
      title: "Validate a BST",
      kicker: "Check bounds, not just the parent",
      icon: ShieldCheck,
      blocks: [
        { type: "p", text: "Comparing each node only with its parent is the classic bug. Every node must respect **all** its ancestors: pass down the allowed range `(lo, hi)`. Going left tightens `hi` to the node's value; going right tightens `lo`." },
        {
          type: "diagram",
          caption: "Each parent–child pair looks fine (3 < 6), but 3 is in the **right** subtree of 5, so it must be greater than 5. The bounds check catches it: 3 must be in (5, 6).",
          svg: tree({ nodes: [5, 4, 6, null, null, 3, 7], tones: { 5: "red", 0: "accent" }, edgeTones: { 2: "accent", 5: "red" }, label: "Invalid BST where a local check passes" }),
        },
        { type: "code", code: `${TREE}\ndef is_valid_bst(root, lo=float("-inf"), hi=float("inf")):\n    if not root:\n        return True\n    if not (lo < root.val < hi):\n        return False\n    return is_valid_bst(root.left, lo, root.val) and is_valid_bst(root.right, root.val, hi)\n\nprint(is_valid_bst(build_tree([2, 1, 3])), is_valid_bst(build_tree([5, 4, 6, None, None, 3, 7])))` },
      ],
    },
    {
      id: "level-order",
      title: "Level-order traversal (BFS)",
      kicker: "A queue, one level at a time",
      icon: Stack,
      blocks: [
        { type: "p", text: "Put the root in a queue. While the queue isn't empty, its current length is exactly the number of nodes on this level: pop that many, record their values, and enqueue their children for the next level." },
        { type: "code", code: `${TREE}\ndef level_order(root):\n    if not root:\n        return []\n    q, out = deque([root]), []\n    while q:\n        level = []\n        for _ in range(len(q)):           # exactly this level's nodes\n            node = q.popleft()\n            level.append(node.val)\n            if node.left:\n                q.append(node.left)\n            if node.right:\n                q.append(node.right)\n        out.append(level)\n    return out\n\nprint(level_order(build_tree([3, 9, 20, None, None, 15, 7])))` },
      ],
    },
    {
      id: "lca",
      title: "Lowest common ancestor in a BST",
      kicker: "Walk down until the targets split",
      icon: GitFork,
      blocks: [
        { type: "p", text: "In a BST, if both targets are smaller than the current node the LCA is on the left; if both are larger, it's on the right. Otherwise they split here (or one of them *is* this node) — so this node is the lowest common ancestor. O(h), no recursion needed." },
        {
          type: "diagram",
          caption: "LCA of 3 and 5: at 6 both are smaller → go left; at 2, 3 and 5 are both larger → go right; at 4 they split (3 left, 5 right) → the LCA is 4.",
          svg: tree({ nodes: [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], tones: { 0: "muted", 1: "muted", 4: "accent", 9: "primary", 10: "primary" }, edgeTones: { 1: "accent", 4: "accent" }, gap: 40, label: "Lowest common ancestor path in a BST" }),
        },
        { type: "code", code: `${TREE}\ndef lca_bst(root, p, q):\n    while root:\n        if p < root.val and q < root.val:\n            root = root.left\n        elif p > root.val and q > root.val:\n            root = root.right\n        else:\n            return root.val\n\nroot = build_tree([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5])\nprint(lca_bst(root, 3, 5), lca_bst(root, 2, 8), lca_bst(root, 2, 4))` },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "Where tree code breaks",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Missing the `if not root` base case.", "Validating a BST against the parent only.", "Unclear duplicate policy in a BST (ask: strictly less, or ≤?).", "Mixing up depth (from the root) and height (from the leaves).", "Very deep (line-shaped) trees can hit Python's recursion limit — iterate with a stack if needed."] },
      ],
    },
  ],

  exercises: [
    {
      id: "max_depth",
      title: "max_depth",
      level: "Easy",
      prompt: "Write `max_depth(root)` returning the number of nodes on the longest root-to-leaf path. `TreeNode` and `build_tree` (LeetCode level-order lists) are provided.",
      hint: "`0` for None, else `1 + max(left, right)`.",
      starter: `${TREE}\ndef max_depth(root):\n    pass`,
      solution: `${TREE}\ndef max_depth(root):\n    if not root:\n        return 0\n    return 1 + max(max_depth(root.left), max_depth(root.right))`,
      tests: [
        { call: "max_depth(build_tree([3, 9, 20, None, None, 15, 7]))", expected: "3" },
        { call: "max_depth(build_tree([1, None, 2]))", expected: "2" },
        { call: "max_depth(build_tree([]))", expected: "0" },
      ],
    },
    {
      id: "invert_tree",
      title: "invert_tree",
      level: "Easy",
      prompt: "Write `invert_tree(root)` that mirrors the tree (swap every left and right child) and returns the root. Tests read the result with `level_values`.",
      hint: "Swap the inverted children: `root.left, root.right = invert(root.right), invert(root.left)`.",
      starter: `${TREE}\ndef level_values(root):\n    out, q = [], deque([root] if root else [])\n    while q:\n        n = q.popleft()\n        out.append(n.val)\n        q.extend(c for c in (n.left, n.right) if c)\n    return out\n\ndef invert_tree(root):\n    pass`,
      solution: `${TREE}\ndef level_values(root):\n    out, q = [], deque([root] if root else [])\n    while q:\n        n = q.popleft()\n        out.append(n.val)\n        q.extend(c for c in (n.left, n.right) if c)\n    return out\n\ndef invert_tree(root):\n    if root:\n        root.left, root.right = invert_tree(root.right), invert_tree(root.left)\n    return root`,
      tests: [
        { call: "level_values(invert_tree(build_tree([4, 2, 7, 1, 3, 6, 9])))", expected: "[4, 7, 2, 9, 6, 3, 1]" },
        { call: "level_values(invert_tree(build_tree([2, 1, 3])))", expected: "[2, 3, 1]" },
        { call: "invert_tree(None)", expected: "None" },
      ],
    },
    {
      id: "level_order",
      title: "level_order",
      level: "Medium",
      prompt: "Write `level_order(root)` returning the node values level by level, as a list of lists.",
      hint: "Queue; for each level pop `len(q)` nodes and enqueue their children.",
      starter: `${TREE}\ndef level_order(root):\n    pass`,
      solution: `${TREE}\ndef level_order(root):\n    if not root:\n        return []\n    q, out = deque([root]), []\n    while q:\n        level = []\n        for _ in range(len(q)):\n            node = q.popleft()\n            level.append(node.val)\n            if node.left:\n                q.append(node.left)\n            if node.right:\n                q.append(node.right)\n        out.append(level)\n    return out`,
      tests: [
        { call: "level_order(build_tree([3, 9, 20, None, None, 15, 7]))", expected: "[[3], [9, 20], [15, 7]]" },
        { call: "level_order(build_tree([1]))", expected: "[[1]]" },
        { call: "level_order(build_tree([]))", expected: "[]" },
      ],
    },
    {
      id: "is_valid_bst",
      title: "is_valid_bst",
      level: "Medium",
      prompt: "Write `is_valid_bst(root)`: every node's left subtree holds strictly smaller values and its right subtree strictly larger ones.",
      hint: "Recurse with bounds `(lo, hi)`; left child gets `(lo, node.val)`, right child `(node.val, hi)`.",
      starter: `${TREE}\ndef is_valid_bst(root):\n    pass`,
      solution: `${TREE}\ndef is_valid_bst(root, lo=float("-inf"), hi=float("inf")):\n    if not root:\n        return True\n    if not (lo < root.val < hi):\n        return False\n    return is_valid_bst(root.left, lo, root.val) and is_valid_bst(root.right, root.val, hi)`,
      tests: [
        { call: "is_valid_bst(build_tree([2, 1, 3]))", expected: "True" },
        { call: "is_valid_bst(build_tree([5, 1, 4, None, None, 3, 6]))", expected: "False" },
        { call: "is_valid_bst(build_tree([5, 4, 6, None, None, 3, 7]))", expected: "False", label: "a local check would pass" },
        { call: "is_valid_bst(build_tree([2, 2, 2]))", expected: "False", label: "duplicates aren't allowed" },
      ],
    },
    {
      id: "lca_bst",
      title: "lca_bst",
      level: "Interview",
      prompt: "Write `lca_bst(root, p, q)` returning the **value** of the lowest common ancestor of the nodes with values `p` and `q` in a BST (both exist). A node can be its own ancestor.",
      hint: "Both smaller → go left; both larger → go right; otherwise you're at the LCA.",
      starter: `${TREE}\ndef lca_bst(root, p, q):\n    pass`,
      solution: `${TREE}\ndef lca_bst(root, p, q):\n    while root:\n        if p < root.val and q < root.val:\n            root = root.left\n        elif p > root.val and q > root.val:\n            root = root.right\n        else:\n            return root.val`,
      tests: [
        { call: "lca_bst(build_tree([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5]), 2, 8)", expected: "6" },
        { call: "lca_bst(build_tree([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5]), 2, 4)", expected: "2", label: "a node is its own ancestor" },
        { call: "lca_bst(build_tree([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5]), 3, 5)", expected: "4" },
      ],
    },
  ],

  flashcards: [
    { q: "What are the four traversal orders and when do you use each?", a: "Preorder (node, L, R) to copy/serialize; inorder (L, node, R) for sorted BST output; postorder (L, R, node) when parents need children's answers; level order (BFS) for per-level questions." },
    { q: "How do you validate a BST in O(n)?", a: "Recurse with an allowed range (lo, hi): each node must satisfy lo < val < hi; left children get (lo, val), right children (val, hi)." },
    { q: "Binary tree vs BST?", a: "A binary tree has at most two children per node; a BST also requires left subtree < node < right subtree, enabling O(h) search." },
    { q: "How does level-order traversal know where a level ends?", a: "At the start of each level, len(queue) is exactly that level's node count; pop that many." },
    { q: "Time and space of a tree DFS?", a: "O(n) time; O(h) space for the call stack — O(log n) if balanced, O(n) if the tree is a line." },
  ],

  cheatsheet: `${TREE}
def depth(n): return 1 + max(depth(n.left), depth(n.right)) if n else 0
def inorder(n): return inorder(n.left) + [n.val] + inorder(n.right) if n else []
def valid(n, lo=float("-inf"), hi=float("inf")):
    return not n or (lo < n.val < hi and valid(n.left, lo, n.val) and valid(n.right, n.val, hi))

root = build_tree([4, 2, 7, 1, 3, 6, 9])
print(depth(root), inorder(root), valid(root))`,

  resources: [
    { group: "Practice", label: "NeetCode 150 — Trees", href: "https://neetcode.io/practice?tab=neetcode150" },
    { group: "Practice", label: "LeetCode 98 — Validate Binary Search Tree", href: "https://leetcode.com/problems/validate-binary-search-tree/" },
    { group: "Practice", label: "LeetCode 102 — Binary Tree Level Order Traversal", href: "https://leetcode.com/problems/binary-tree-level-order-traversal/" },
    { group: "Practice", label: "LeetCode 235 — LCA of a BST", href: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/" },
  ],
};

export default lesson;
