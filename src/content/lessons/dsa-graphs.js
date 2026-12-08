import { Lightbulb, Graph, ArrowsOutCardinal, SquaresFour, ListChecks, Path, Warning } from "@phosphor-icons/react";
import { cells, graph } from "../diagrams";

/**
 * Lesson: Graphs — adjacency list vs matrix, BFS (shortest path, unweighted) vs DFS (components), grids as graphs
 * (number of islands), topological sort / cycle detection (course schedule), Dijkstra (network delay)
 * Source: AMJ/classnotes/dsa-graphs.md · checklist AMJ/docs/03-dsa.md → "Graphs — P1"
 */
const lesson = {
  id: "dsa-graphs",
  phaseId: "dsa",
  title: "Graphs: BFS, DFS, Topological Sort & Dijkstra",
  subtitle: "Connectivity, shortest paths and dependency order",
  minutes: 55,
  source: "AMJ/classnotes/dsa-graphs.md",
  why: ["recommendations and social networks", "task and pipeline dependencies (DAGs, Airflow)", "routing and shortest paths", "grid problems in interviews (islands, flood fill)"],
  outcomes: [
    "Represent a graph as an adjacency list and know when a matrix is better",
    "Choose BFS for unweighted shortest paths and DFS for connectivity",
    "Count connected components on a grid",
    "Order dependencies (and detect cycles) with a topological sort, and run Dijkstra",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Things and the links between them",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "A graph is a set of **nodes** joined by **edges**. Edges may have a direction (A depends on B) and a weight (a distance or cost). Trees, grids and linked lists are all special graphs — the difference is that a general graph can have **cycles**, so you must remember where you've been with a `visited` set." },
        { type: "table", head: ["Question", "Tool", "Time"], rows: [["Can I reach X? How many separate groups?", "DFS or BFS + visited", "O(V + E)"], ["Fewest steps / edges from A to B", "BFS", "O(V + E)"], ["In what order can tasks run? Is there a cycle?", "Topological sort (Kahn's BFS)", "O(V + E)"], ["Cheapest path with non-negative weights", "Dijkstra with a min-heap", "O((V + E) log V)"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["First ask: directed? weighted? can there be cycles?", "Unweighted shortest path → BFS, never DFS.", "Mark a node visited when you **enqueue** it in BFS, so it's never queued twice."] },
        { type: "callout", tone: "interview", text: "“BFS or DFS?” → BFS explores in layers of distance, so the first time it reaches a node is along a shortest path (in edges) — use it for shortest paths and nearest-first searches. DFS goes deep first and is simpler for reachability, connected components, cycle detection and backtracking." },
      ],
    },
    {
      id: "representation",
      title: "Adjacency list vs matrix",
      kicker: "How to store a graph",
      icon: Graph,
      blocks: [
        {
          type: "diagram",
          caption: "An undirected graph with 5 nodes and 5 edges. Its adjacency list: A: [B, C] · B: [A, D] · C: [A, D] · D: [B, C, E] · E: [D].",
          svg: graph({ nodes: [{ id: "A", x: 30, y: 60 }, { id: "B", x: 120, y: 22 }, { id: "C", x: 120, y: 100 }, { id: "D", x: 210, y: 60 }, { id: "E", x: 300, y: 60 }], edges: [{ from: "A", to: "B" }, { from: "A", to: "C" }, { from: "B", to: "D" }, { from: "C", to: "D" }, { from: "D", to: "E" }], label: "Undirected graph" }),
        },
        { type: "table", head: ["", "Adjacency list", "Adjacency matrix"], rows: [["memory", "O(V + E)", "O(V²)"], ["“neighbours of u”", "O(degree)", "O(V)"], ["“is u–v an edge?”", "O(degree)", "O(1)"], ["best for", "sparse graphs (most interview graphs)", "dense graphs, small V"]] },
        { type: "code", code: `from collections import defaultdict\n\nedges = [("A", "B"), ("A", "C"), ("B", "D"), ("C", "D"), ("D", "E")]\ngraph = defaultdict(list)\nfor u, v in edges:\n    graph[u].append(v)\n    graph[v].append(u)          # undirected: add both directions\nprint(dict(graph))` },
      ],
    },
    {
      id: "bfs-dfs",
      title: "BFS and DFS",
      kicker: "Layers vs depth",
      icon: ArrowsOutCardinal,
      blocks: [
        {
          type: "diagram",
          caption: "BFS from A visits by distance: A (0), then B and C (1), then D (2), then E (3). The number under each node is its shortest distance in edges.",
          svg: graph({ nodes: [{ id: "A", x: 30, y: 60, tone: "accent", note: "0" }, { id: "B", x: 120, y: 22, tone: "primary", note: "1" }, { id: "C", x: 120, y: 100, tone: "primary", note: "1" }, { id: "D", x: 210, y: 60, tone: "blue", note: "2" }, { id: "E", x: 300, y: 60, tone: "muted", note: "3" }], edges: [{ from: "A", to: "B", tone: "primary" }, { from: "A", to: "C", tone: "primary" }, { from: "B", to: "D", tone: "blue" }, { from: "C", to: "D" }, { from: "D", to: "E" }], label: "BFS layers" }),
        },
        { type: "code", code: `from collections import deque\n\ngraph = {"A": ["B", "C"], "B": ["A", "D"], "C": ["A", "D"], "D": ["B", "C", "E"], "E": ["D"]}\n\ndef bfs_distances(start):\n    dist = {start: 0}\n    q = deque([start])\n    while q:\n        u = q.popleft()\n        for v in graph[u]:\n            if v not in dist:              # mark when enqueued\n                dist[v] = dist[u] + 1\n                q.append(v)\n    return dist\n\ndef dfs_order(start):\n    seen, order = set(), []\n    def go(u):\n        seen.add(u)\n        order.append(u)\n        for v in graph[u]:\n            if v not in seen:\n                go(v)\n    go(start)\n    return order\n\nprint(bfs_distances("A"))\nprint(dfs_order("A"))` },
      ],
    },
    {
      id: "islands",
      title: "Grids as graphs: number of islands",
      kicker: "Each cell connects to its 4 neighbours",
      icon: SquaresFour,
      blocks: [
        { type: "p", text: "A grid is a graph where each cell is a node and edges go up, down, left and right. To count islands, scan every cell; each time you find unvisited land, that's a new island — flood-fill it (DFS or BFS) so its other cells aren't counted again." },
        {
          type: "diagram",
          caption: "Three islands, each in its own colour. The scan meets the top-left island first, flood-fills all four of its cells, and only counts again when it reaches the next untouched land.",
          svg: cells({ rows: [{ cells: [1, 1, 0, 0, 0], tones: { 0: "primary", 1: "primary" } }, { cells: [1, 1, 0, 0, 0], tones: { 0: "primary", 1: "primary" } }, { cells: [0, 0, 1, 0, 0], tones: { 2: "accent" } }, { cells: [0, 0, 0, 1, 1], tones: { 3: "blue", 4: "blue" } }], gap: 4, cell: 38, label: "Grid with three islands" }),
        },
        { type: "code", code: `def num_islands(grid):\n    rows, cols = len(grid), len(grid[0])\n    seen = set()\n\n    def sink(r, c):                                  # flood-fill one island\n        if not (0 <= r < rows and 0 <= c < cols) or grid[r][c] != "1" or (r, c) in seen:\n            return\n        seen.add((r, c))\n        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n            sink(r + dr, c + dc)\n\n    count = 0\n    for r in range(rows):\n        for c in range(cols):\n            if grid[r][c] == "1" and (r, c) not in seen:\n                count += 1\n                sink(r, c)\n    return count\n\ngrid = ["11000", "11000", "00100", "00011"]\nprint(num_islands(grid))` },
      ],
    },
    {
      id: "topo",
      title: "Topological sort and course schedule",
      kicker: "Kahn's algorithm: start with what has no prerequisites",
      icon: ListChecks,
      blocks: [
        { type: "p", text: "Edges `a → b` mean “a must come before b”. Count each node's **in-degree** (prerequisites). Start a queue with every node that has none; each time you take one, remove its outgoing edges — any node whose in-degree drops to 0 joins the queue. If you process every node, that's a valid order; if some are left over, they're stuck in a **cycle**." },
        {
          type: "diagram",
          caption: "Courses 0–4 with prerequisite arrows. In-degrees: 0 has none, so it goes first; then 1 and 2 (their only prerequisite, 0, is done), then 3, then 4. One valid order: 0, 1, 2, 3, 4.",
          svg: graph({ directed: true, nodes: [{ id: "0", x: 30, y: 60, tone: "accent", note: "in 0" }, { id: "1", x: 120, y: 22, tone: "primary", note: "in 1" }, { id: "2", x: 120, y: 100, tone: "primary", note: "in 1" }, { id: "3", x: 210, y: 60, note: "in 2" }, { id: "4", x: 300, y: 60, note: "in 1" }], edges: [{ from: "0", to: "1" }, { from: "0", to: "2" }, { from: "1", to: "3" }, { from: "2", to: "3" }, { from: "3", to: "4" }], label: "Prerequisite DAG" }),
        },
        { type: "code", code: `from collections import deque\n\ndef topo_order(n, prereqs):                 # prereqs: [course, needs]\n    graph = [[] for _ in range(n)]\n    indeg = [0] * n\n    for course, needs in prereqs:\n        graph[needs].append(course)\n        indeg[course] += 1\n    q = deque(i for i in range(n) if indeg[i] == 0)\n    order = []\n    while q:\n        u = q.popleft()\n        order.append(u)\n        for v in graph[u]:\n            indeg[v] -= 1\n            if indeg[v] == 0:\n                q.append(v)\n    return order if len(order) == n else None   # None → a cycle\n\nprint(topo_order(5, [[1, 0], [2, 0], [3, 1], [3, 2], [4, 3]]))\nprint(topo_order(2, [[0, 1], [1, 0]]))` },
      ],
    },
    {
      id: "dijkstra",
      title: "Dijkstra's shortest paths",
      kicker: "Always expand the closest unfinished node",
      icon: Path,
      blocks: [
        { type: "p", text: "With non-negative weights, the node with the smallest tentative distance can't be improved later — so pop it from a **min-heap**, finalise it, and **relax** its edges (if going through it is cheaper, update the neighbour and push it)." },
        {
          type: "diagram",
          caption: "From 1: the direct edge to 3 costs 4, but 1 → 2 → 3 costs 1 + 2 = 3, so Dijkstra settles 3 at distance 3. Final distances: 1: 0, 2: 1, 3: 3, 4: 4.",
          svg: graph({ directed: true, nodes: [{ id: "1", x: 30, y: 70, tone: "accent", note: "0" }, { id: "2", x: 130, y: 22, tone: "primary", note: "1" }, { id: "3", x: 190, y: 118, tone: "primary", note: "3" }, { id: "4", x: 300, y: 60, tone: "primary", note: "4" }], edges: [{ from: "1", to: "2", w: 1, tone: "primary" }, { from: "1", to: "3", w: 4, tone: "muted" }, { from: "2", to: "3", w: 2, tone: "primary" }, { from: "3", to: "4", w: 1, tone: "primary" }, { from: "2", to: "4", w: 5, tone: "muted" }], label: "Weighted graph for Dijkstra" }),
        },
        { type: "code", code: `import heapq\nfrom collections import defaultdict\n\ndef dijkstra(edges, start):\n    graph = defaultdict(list)\n    for u, v, w in edges:\n        graph[u].append((v, w))\n    dist = {start: 0}\n    heap = [(0, start)]\n    while heap:\n        d, u = heapq.heappop(heap)\n        if d > dist.get(u, float("inf")):\n            continue                          # stale entry\n        for v, w in graph[u]:\n            nd = d + w\n            if nd < dist.get(v, float("inf")):\n                dist[v] = nd\n                heapq.heappush(heap, (nd, v))\n    return dist\n\nedges = [(1, 2, 1), (1, 3, 4), (2, 3, 2), (3, 4, 1), (2, 4, 5)]\nprint(dijkstra(edges, 1))` },
        { type: "callout", tone: "warn", text: "Dijkstra is wrong with **negative** edge weights (a finalised node could later get cheaper). Use Bellman–Ford there — and plain BFS when every edge costs the same." },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "Infinite loops and wrong distances",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["No `visited` set → infinite loops on cycles.", "Adding only one direction for an undirected edge.", "Using DFS depth as a shortest distance.", "Marking BFS nodes visited on pop instead of on push (they get queued many times).", "Running Dijkstra with negative weights.", "Deep grids blowing Python's recursion limit — switch the flood fill to BFS/an explicit stack."] },
      ],
    },
  ],

  exercises: [
    {
      id: "num_islands",
      title: "num_islands",
      level: "Medium",
      prompt: "`grid` is a list of strings of `\"1\"` (land) and `\"0\"` (water). Write `num_islands(grid)` returning the number of islands (land connected up/down/left/right).",
      hint: "Scan cells; on unvisited land, count + 1 and flood-fill it with DFS/BFS.",
      starter: `def num_islands(grid):\n    pass`,
      solution: `def num_islands(grid):\n    if not grid:\n        return 0\n    rows, cols = len(grid), len(grid[0])\n    seen = set()\n    def sink(r, c):\n        stack = [(r, c)]\n        while stack:\n            r, c = stack.pop()\n            if not (0 <= r < rows and 0 <= c < cols) or grid[r][c] != "1" or (r, c) in seen:\n                continue\n            seen.add((r, c))\n            stack.extend([(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)])\n    count = 0\n    for r in range(rows):\n        for c in range(cols):\n            if grid[r][c] == "1" and (r, c) not in seen:\n                count += 1\n                sink(r, c)\n    return count`,
      tests: [
        { call: "num_islands(['11000', '11000', '00100', '00011'])", expected: "3" },
        { call: "num_islands(['11110', '11010', '11000', '00000'])", expected: "1" },
        { call: "num_islands(['101', '010', '101'])", expected: "5", label: "diagonals don't connect" },
      ],
    },
    {
      id: "shortest_path",
      title: "shortest_path",
      level: "Medium",
      prompt: "`graph` is an adjacency dict of an unweighted graph. Write `shortest_path(graph, start, goal)` returning the fewest edges from `start` to `goal`, or `-1` if unreachable.",
      hint: "BFS with a distance dict; mark nodes when you enqueue them.",
      starter: `def shortest_path(graph, start, goal):\n    pass`,
      solution: `from collections import deque\n\ndef shortest_path(graph, start, goal):\n    dist = {start: 0}\n    q = deque([start])\n    while q:\n        u = q.popleft()\n        if u == goal:\n            return dist[u]\n        for v in graph.get(u, []):\n            if v not in dist:\n                dist[v] = dist[u] + 1\n                q.append(v)\n    return -1`,
      tests: [
        { call: "shortest_path({'A': ['B', 'C'], 'B': ['A', 'D'], 'C': ['A', 'D'], 'D': ['B', 'C', 'E'], 'E': ['D']}, 'A', 'E')", expected: "3" },
        { call: "shortest_path({'A': ['B'], 'B': ['A'], 'C': []}, 'A', 'C')", expected: "-1" },
        { call: "shortest_path({'A': []}, 'A', 'A')", expected: "0" },
      ],
    },
    {
      id: "can_finish",
      title: "can_finish",
      level: "Medium",
      prompt: "There are `n` courses and `prereqs` pairs `[course, needs]`. Write `can_finish(n, prereqs)` returning `True` if all courses can be taken (no cycle).",
      hint: "Kahn's algorithm: in-degrees, queue the zeros, count processed nodes; all n processed ↔ no cycle.",
      starter: `def can_finish(n, prereqs):\n    pass`,
      solution: `from collections import deque\n\ndef can_finish(n, prereqs):\n    graph = [[] for _ in range(n)]\n    indeg = [0] * n\n    for course, needs in prereqs:\n        graph[needs].append(course)\n        indeg[course] += 1\n    q = deque(i for i in range(n) if indeg[i] == 0)\n    done = 0\n    while q:\n        u = q.popleft()\n        done += 1\n        for v in graph[u]:\n            indeg[v] -= 1\n            if indeg[v] == 0:\n                q.append(v)\n    return done == n`,
      tests: [
        { call: "can_finish(2, [[1, 0]])", expected: "True" },
        { call: "can_finish(2, [[1, 0], [0, 1]])", expected: "False", label: "a 2-cycle" },
        { call: "can_finish(5, [[1, 0], [2, 0], [3, 1], [3, 2], [4, 3]])", expected: "True" },
        { call: "can_finish(3, [[0, 1], [1, 2], [2, 0]])", expected: "False" },
      ],
    },
    {
      id: "network_delay",
      title: "network_delay_time",
      level: "Interview",
      prompt: "`times` holds directed edges `[u, v, w]` (signal from u to v takes w). Nodes are `1..n`. Write `network_delay_time(times, n, k)` returning how long until every node has the signal sent from `k`, or `-1` if some node never gets it.",
      hint: "Dijkstra from k; the answer is the largest shortest distance (if all n nodes were reached).",
      starter: `def network_delay_time(times, n, k):\n    pass`,
      solution: `import heapq\nfrom collections import defaultdict\n\ndef network_delay_time(times, n, k):\n    graph = defaultdict(list)\n    for u, v, w in times:\n        graph[u].append((v, w))\n    dist = {k: 0}\n    heap = [(0, k)]\n    while heap:\n        d, u = heapq.heappop(heap)\n        if d > dist[u]:\n            continue\n        for v, w in graph[u]:\n            if d + w < dist.get(v, float("inf")):\n                dist[v] = d + w\n                heapq.heappush(heap, (d + w, v))\n    return max(dist.values()) if len(dist) == n else -1`,
      tests: [
        { call: "network_delay_time([[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2)", expected: "2" },
        { call: "network_delay_time([[1, 2, 1]], 2, 2)", expected: "-1", label: "node 1 is unreachable from 2" },
        { call: "network_delay_time([[1, 2, 1], [1, 3, 4], [2, 3, 2], [3, 4, 1], [2, 4, 5]], 4, 1)", expected: "4" },
      ],
    },
  ],

  flashcards: [
    { q: "BFS vs DFS — when each?", a: "BFS (queue) explores by distance: unweighted shortest paths, nearest-first. DFS (stack/recursion) goes deep: reachability, components, cycles, backtracking. Both O(V + E)." },
    { q: "Adjacency list vs matrix?", a: "List: O(V + E) memory, fast neighbour iteration — best for sparse graphs. Matrix: O(V²) memory, O(1) edge checks — dense or small graphs." },
    { q: "How does Kahn's algorithm detect a cycle?", a: "It repeatedly removes nodes with in-degree 0; if fewer than V nodes get processed, the rest are in a cycle." },
    { q: "Why does Dijkstra need non-negative weights?", a: "It finalises the closest node assuming no later path can be cheaper; a negative edge could break that." },
    { q: "How do you count islands in a grid?", a: "Scan every cell; for each unvisited land cell, count one island and flood-fill its connected land (DFS/BFS) so it isn't counted again." },
  ],

  cheatsheet: `from collections import deque
import heapq

g = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}
dist, q = {"A": 0}, deque(["A"])
while q:
    u = q.popleft()
    for v in g[u]:
        if v not in dist: dist[v] = dist[u] + 1; q.append(v)
print("bfs:", dist)

w = {"A": [("B", 1), ("C", 4)], "B": [("C", 2)], "C": []}
best, h = {"A": 0}, [(0, "A")]
while h:
    d, u = heapq.heappop(h)
    for v, c in w[u]:
        if d + c < best.get(v, 1e9): best[v] = d + c; heapq.heappush(h, (d + c, v))
print("dijkstra:", best)`,

  resources: [
    { group: "Practice", label: "NeetCode 150 — Graphs", href: "https://neetcode.io/practice?tab=neetcode150" },
    { group: "Practice", label: "LeetCode 200 — Number of Islands", href: "https://leetcode.com/problems/number-of-islands/" },
    { group: "Practice", label: "LeetCode 207 — Course Schedule", href: "https://leetcode.com/problems/course-schedule/" },
    { group: "Practice", label: "LeetCode 743 — Network Delay Time", href: "https://leetcode.com/problems/network-delay-time/" },
  ],
};

export default lesson;
