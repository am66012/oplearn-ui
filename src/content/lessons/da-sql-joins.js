import { ArrowsMerge, Copy, Intersect, Link as LinkIcon, UserMinus, Users } from "@phosphor-icons/react";

/**
 * Lesson: Joins — inner/left, anti-joins, the WHERE trap, fan-out, self-joins
 * Source checklist: AMJ/data-analyst/docs/03-sql-analytics.md → "Joins — P0"
 */
const lesson = {
  id: "sql-joins",
  phaseId: "da-sql",
  lang: "sql",
  title: "Joins",
  subtitle: "Inner vs left, anti-joins, and the fan-out trap",
  minutes: 45,
  source: "AMJ/data-analyst/docs/03-sql-analytics.md",
  why: ["combining customers with their activity", "finding who did NOT do something", "debugging wrong totals", "every SQL interview"],
  outcomes: [
    "Choose between `INNER` and `LEFT JOIN` from the question",
    "Find rows with **no match** (anti-join)",
    "Spot the WHERE clause that silently turns a left join into an inner join",
    "Prevent fan-out by aggregating before joining",
  ],

  sections: [
    {
      id: "inner",
      title: "INNER JOIN",
      kicker: "Only rows that match on both sides",
      icon: Intersect,
      blocks: [
        { type: "p", text: "A join lines up rows from two tables on a key. `INNER JOIN` keeps a row only when the key exists **in both** tables." },
        { type: "sql", code: `SELECT o.order_id, o.order_date, o.amount, c.plan, c.city\nFROM orders AS o\nJOIN customers AS c ON c.customer_id = o.customer_id\nLIMIT 8;` },
        { type: "sql", code: `-- revenue by plan: join first, then aggregate\nSELECT c.plan, COUNT(*) AS orders, SUM(o.amount) AS revenue\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id\nGROUP BY c.plan\nORDER BY revenue DESC;` },
        { type: "callout", tone: "tip", text: "Use short table aliases (`o`, `c`) and prefix **every** column once there is more than one table. It prevents “ambiguous column” errors and makes the query easy to read aloud." },
      ],
    },
    {
      id: "left",
      title: "LEFT JOIN",
      kicker: "Keep everyone from the left table",
      icon: Users,
      blocks: [
        { type: "p", text: "`LEFT JOIN` keeps **every** row of the left table; where there is no match, the right side's columns are `NULL`. Start from the entity you're reporting on (customers) so nobody disappears." },
        { type: "sql", code: `SELECT c.customer_id, c.plan, COUNT(o.order_id) AS orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id, c.plan\nORDER BY orders, c.customer_id\nLIMIT 10;` },
        {
          type: "predict",
          id: "left-count",
          lang: "sql",
          prompt: "Customer `b` has no orders. What is b's count?",
          code: `WITH c(id) AS (VALUES ('a'), ('b')),\n     o(cid) AS (VALUES ('a'), ('a'))\nSELECT c.id, COUNT(*) AS n_star, COUNT(o.cid) AS n_col\nFROM c LEFT JOIN o ON o.cid = c.id\nGROUP BY c.id;`,
          options: ["n_star 0, n_col 0", "n_star 1, n_col 0", "n_star 1, n_col 1", "b is not in the result"],
          answer: 1,
          explain: "The left join keeps b as **one row** with NULLs on the right. `COUNT(*)` counts that row → 1; `COUNT(o.cid)` skips the NULL → 0. Count a right-side column to get true zeros.",
        },
        { type: "callout", tone: "info", text: "`RIGHT JOIN` is a left join with the tables swapped — just swap them. `FULL OUTER JOIN` keeps unmatched rows from both sides; it's handy for reconciling two sources." },
      ],
    },
    {
      id: "anti",
      title: "Finding what's missing",
      kicker: "Anti-joins",
      icon: UserMinus,
      blocks: [
        { type: "p", text: "“Customers with no orders” is a **left join + IS NULL on the right key**. `NOT EXISTS` says the same thing and is often clearer." },
        { type: "sql", code: `SELECT c.customer_id, c.signup_date, c.plan\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.order_id IS NULL;` },
        { type: "sql", code: `SELECT c.customer_id, c.signup_date, c.plan\nFROM customers c\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id);` },
        { type: "sql", code: `-- data quality: orders whose customer doesn't exist ("orphans")\nSELECT o.*\nFROM orders o\nLEFT JOIN customers c ON c.customer_id = o.customer_id\nWHERE c.customer_id IS NULL;` },
        { type: "callout", tone: "warn", text: "Avoid `NOT IN (subquery)` when the subquery can return NULL: `x NOT IN (1, NULL)` is unknown for every x, so you get **zero rows**. `NOT EXISTS` doesn't have this problem." },
      ],
    },
    {
      id: "where-trap",
      title: "The WHERE trap",
      kicker: "Why did my left join drop rows?",
      icon: LinkIcon,
      blocks: [
        { type: "p", text: "A filter on the **right** table in `WHERE` removes the NULL rows the left join kept — your left join silently becomes an inner join. Put such filters in the `ON` clause." },
        {
          type: "compare",
          lang: "sql",
          title: "Every customer with their 2024 order count",
          bad: { label: "Filter in WHERE — zero-order customers vanish", code: `SELECT COUNT(*) AS customers_in_result\nFROM (\n  SELECT c.customer_id, COUNT(o.order_id) AS n\n  FROM customers c\n  LEFT JOIN orders o ON o.customer_id = c.customer_id\n  WHERE o.order_date >= '2024-01-01'\n  GROUP BY c.customer_id\n);` },
          good: { label: "Filter in ON — everyone stays", code: `SELECT COUNT(*) AS customers_in_result\nFROM (\n  SELECT c.customer_id, COUNT(o.order_id) AS n\n  FROM customers c\n  LEFT JOIN orders o ON o.customer_id = c.customer_id\n                    AND o.order_date >= '2024-01-01'\n  GROUP BY c.customer_id\n);` },
          note: "The right version returns all 400 customers, with `n = 0` for anyone who didn't order in 2024.",
        },
        { type: "callout", tone: "interview", text: "“Why did a left join still drop rows?” → A `WHERE` condition on the right table is false/unknown for the unmatched (NULL) rows. Move it into `ON`, or explicitly allow `IS NULL`." },
      ],
    },
    {
      id: "fanout",
      title: "Fan-out",
      kicker: "When a join multiplies rows",
      icon: Copy,
      blocks: [
        { type: "p", text: "Joining one row to **many** rows repeats it. Join customers to orders *and* events at once, and each order is repeated once per event — totals explode." },
        {
          type: "compare",
          lang: "sql",
          title: "Orders and events for customer C0001",
          bad: { label: "Join both, then count — inflated", code: `SELECT COUNT(o.order_id) AS orders, COUNT(e.event_id) AS events\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nLEFT JOIN events e ON e.customer_id = c.customer_id\nWHERE c.customer_id = 'C0001';` },
          good: { label: "Aggregate each side first, then join", code: `WITH o AS (SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id),\n     e AS (SELECT customer_id, COUNT(*) AS events FROM events GROUP BY customer_id)\nSELECT c.customer_id, COALESCE(o.orders, 0) AS orders, COALESCE(e.events, 0) AS events\nFROM customers c\nLEFT JOIN o ON o.customer_id = c.customer_id\nLEFT JOIN e ON e.customer_id = c.customer_id\nWHERE c.customer_id = 'C0001';` },
        },
        { type: "callout", tone: "tip", text: "Before trusting a joined number, check the grain: `SELECT COUNT(*), COUNT(DISTINCT customer_id)` on the result. If the counts differ when you expected one row per customer, you have fan-out." },
      ],
    },
    {
      id: "self",
      title: "Self-joins and CTEs",
      kicker: "A table joined to itself",
      icon: ArrowsMerge,
      blocks: [
        { type: "p", text: "A **CTE** (`WITH name AS (…)`) names a sub-result so the main query reads top to bottom. A **self-join** joins a table to itself — e.g. pairs of customers in the same city on the same plan." },
        { type: "sql", code: `WITH ent AS (\n  SELECT customer_id, LOWER(TRIM(city)) AS city FROM customers WHERE plan = 'enterprise'\n)\nSELECT a.city, a.customer_id AS customer_a, b.customer_id AS customer_b\nFROM ent a\nJOIN ent b ON a.city = b.city AND a.customer_id < b.customer_id   -- each pair once\nORDER BY a.city, customer_a, customer_b\nLIMIT 10;` },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Starting from the event table when you need everyone (customers with zero events vanish).", "Right-table filters in `WHERE` after a left join.", "`NOT IN` with a subquery that can contain NULL.", "Joining two one-to-many tables at once (fan-out).", "`COUNT(*)` after a left join counting phantom rows as 1."] },
      ],
    },
  ],

  exercises: [
    {
      id: "orders_with_plan",
      title: "Orders with plan",
      level: "Easy",
      prompt: "Return `order_id`, `amount` and the customer's `plan` for every order whose customer exists.",
      hint: "`FROM orders o JOIN customers c ON c.customer_id = o.customer_id`",
      starter: `SELECT o.order_id, o.amount\nFROM orders o;`,
      solution: `SELECT o.order_id, o.amount, c.plan\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id;`,
    },
    {
      id: "no_orders",
      title: "Customers with no orders",
      level: "Easy",
      prompt: "Return the `customer_id` of every customer who has **never** ordered.",
      hint: "`LEFT JOIN orders … WHERE o.order_id IS NULL` (or `NOT EXISTS`).",
      starter: `SELECT c.customer_id\nFROM customers c;`,
      solution: `SELECT c.customer_id\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.order_id IS NULL;`,
    },
    {
      id: "orphans",
      title: "Orphan orders",
      level: "Easy",
      prompt: "Return `order_id` and `customer_id` of orders whose customer does **not** exist in `customers`.",
      hint: "Left join from orders to customers, keep rows where `c.customer_id IS NULL`.",
      starter: `SELECT o.order_id, o.customer_id\nFROM orders o;`,
      solution: `SELECT o.order_id, o.customer_id\nFROM orders o\nLEFT JOIN customers c ON c.customer_id = o.customer_id\nWHERE c.customer_id IS NULL;`,
    },
    {
      id: "revenue_by_plan",
      title: "Revenue by plan",
      level: "Medium",
      prompt: "Return each `plan` and the total order `amount` of its customers.",
      hint: "Join orders to customers, then `GROUP BY c.plan`.",
      starter: `SELECT c.plan\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id;`,
      solution: `SELECT c.plan, SUM(o.amount) AS revenue\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id\nGROUP BY c.plan;`,
    },
    {
      id: "orders_2024_all",
      title: "Everyone's 2024 orders",
      level: "Medium",
      prompt: "Return **every** customer's `customer_id` with their number of orders in 2024 — `0` for customers with none. (400 rows.)",
      hint: "Left join with the date condition in `ON`, then `COUNT(o.order_id)`.",
      starter: `SELECT c.customer_id, COUNT(o.order_id) AS orders_2024\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.order_date >= '2024-01-01' AND o.order_date < '2025-01-01'\nGROUP BY c.customer_id;`,
      solution: `SELECT c.customer_id, COUNT(o.order_id) AS orders_2024\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.customer_id\n AND o.order_date >= '2024-01-01' AND o.order_date < '2025-01-01'\nGROUP BY c.customer_id;`,
    },
    {
      id: "no_fanout",
      title: "Orders and events, no fan-out",
      level: "Interview",
      prompt: "Return every customer's `customer_id`, their number of **orders** and number of **events** (0 when none) — without fan-out.",
      hint: "Two CTEs that aggregate orders and events per customer, then left join both to customers; `COALESCE(…, 0)`.",
      starter: `SELECT c.customer_id, COUNT(o.order_id), COUNT(e.event_id)\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nLEFT JOIN events e ON e.customer_id = c.customer_id\nGROUP BY c.customer_id;`,
      solution: `WITH o AS (SELECT customer_id, COUNT(*) AS n FROM orders GROUP BY customer_id),\n     e AS (SELECT customer_id, COUNT(*) AS n FROM events GROUP BY customer_id)\nSELECT c.customer_id, COALESCE(o.n, 0) AS orders, COALESCE(e.n, 0) AS events\nFROM customers c\nLEFT JOIN o ON o.customer_id = c.customer_id\nLEFT JOIN e ON e.customer_id = c.customer_id;`,
    },
  ],

  flashcards: [
    { q: "How do you find customers with no orders?", a: "`customers LEFT JOIN orders ON key WHERE orders.key IS NULL`, or `WHERE NOT EXISTS (SELECT 1 FROM orders WHERE …)`." },
    { q: "Why did a left join still drop rows?", a: "A WHERE filter on the right table is not true for the NULL (unmatched) rows. Move it into the ON clause." },
    { q: "What is fan-out?", a: "Joining to a one-to-many table repeats the left row per match, inflating sums and counts. Aggregate to the needed grain before joining." },
    { q: "Why avoid `NOT IN (subquery)`?", a: "If the subquery returns any NULL, `NOT IN` is unknown for every row and returns nothing. Use NOT EXISTS." },
    { q: "`COUNT(*)` vs `COUNT(right.col)` after a left join?", a: "`COUNT(*)` counts the unmatched row as 1; `COUNT(right.col)` gives the true 0." },
    { q: "How do you check a join didn't change the grain?", a: "Compare `COUNT(*)` with `COUNT(DISTINCT key)` on the result — they should match if you expect one row per key." },
  ],

  cheatsheet: `WITH o AS (                       -- aggregate first: no fan-out
  SELECT customer_id, COUNT(*) AS orders, SUM(amount) AS spend
  FROM orders
  WHERE order_date >= '2024-01-01'
  GROUP BY customer_id
)
SELECT c.customer_id, c.plan,
       COALESCE(o.orders, 0) AS orders_2024,
       COALESCE(o.spend, 0)  AS spend_2024
FROM customers c                  -- start from the entity
LEFT JOIN o ON o.customer_id = c.customer_id
ORDER BY spend_2024 DESC
LIMIT 10;`,

  resources: [
    { group: "Practice", label: "SQLBolt — joins", href: "https://sqlbolt.com/lesson/select_queries_with_joins" },
    { group: "Practice", label: "Mode — SQL joins", href: "https://mode.com/sql-tutorial/sql-joins/" },
    { group: "Reference", label: "SQLite SELECT (joins, CTEs)", href: "https://www.sqlite.org/lang_select.html" },
  ],
};

export default lesson;
