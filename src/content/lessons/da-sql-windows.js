import { ArrowsClockwise, ChartLineUp, ClockCounterClockwise, Funnel, ListNumbers, Ranking } from "@phosphor-icons/react";

/**
 * Lesson: Window functions — ROW_NUMBER/RANK/DENSE_RANK, top-N per group, LAG/LEAD, running and moving totals, dedupe
 * Source checklist: AMJ/data-analyst/docs/03-sql-analytics.md → "Windows — P0"
 */
const MONTHLY = `WITH monthly AS (\n  SELECT SUBSTR(order_date, 1, 7) AS month, SUM(amount) AS revenue\n  FROM orders\n  WHERE order_date >= '2024-01-01' AND order_date < '2025-01-01'\n  GROUP BY month\n)\n`;

const lesson = {
  id: "sql-windows",
  phaseId: "da-sql",
  lang: "sql",
  title: "Window Functions",
  subtitle: "Ranking, top-N per group, LAG and running totals",
  minutes: 50,
  source: "AMJ/data-analyst/docs/03-sql-analytics.md",
  why: ["top-N per group questions", "month-over-month change", "deduplicating to the latest row", "the hardest part of most SQL screens"],
  outcomes: [
    "Explain how a window differs from `GROUP BY`",
    "Pick `ROW_NUMBER`, `RANK` or `DENSE_RANK` based on how ties should behave",
    "Write top-N per group and latest-row-per-key with a CTE",
    "Compute period-over-period change, running totals and moving averages",
  ],

  sections: [
    {
      id: "over",
      title: "What a window does",
      kicker: "Aggregate without collapsing rows",
      icon: ArrowsClockwise,
      blocks: [
        { type: "p", text: "`GROUP BY` turns many rows into one. A **window function** computes across related rows but **keeps every row** — so you can put a row next to its group's total, rank, or previous value." },
        { type: "sql", code: `SELECT order_id, customer_id, amount,\n       SUM(amount) OVER (PARTITION BY customer_id) AS customer_total,\n       ROUND(100.0 * amount / SUM(amount) OVER (PARTITION BY customer_id), 1) AS pct_of_customer\nFROM orders\nORDER BY customer_id, order_id\nLIMIT 10;` },
        {
          type: "table",
          head: ["Part", "Meaning"],
          rows: [
            ["`PARTITION BY col`", "restart the calculation for each value of `col` (like a group)"],
            ["`ORDER BY col`", "the order within the partition — needed for ranks, LAG, running totals"],
            ["`ROWS BETWEEN …`", "the frame: which nearby rows count (e.g. last 3)"],
          ],
        },
        { type: "callout", tone: "info", text: "Window functions run **after** `WHERE`, `GROUP BY` and `HAVING`, so you can't filter on them in `WHERE`. Wrap the query in a CTE and filter outside." },
      ],
    },
    {
      id: "ranking",
      title: "ROW_NUMBER, RANK, DENSE_RANK",
      kicker: "How ties are treated",
      icon: Ranking,
      blocks: [
        { type: "sql", code: `WITH s(name, score) AS (VALUES ('a', 90), ('b', 85), ('c', 85), ('d', 70))\nSELECT name, score,\n       ROW_NUMBER() OVER (ORDER BY score DESC) AS row_number,\n       RANK()       OVER (ORDER BY score DESC) AS rank,\n       DENSE_RANK() OVER (ORDER BY score DESC) AS dense_rank\nFROM s;` },
        {
          type: "table",
          head: ["Function", "Ties", "Sequence for 90, 85, 85, 70"],
          rows: [
            ["`ROW_NUMBER`", "broken arbitrarily — always unique", "1, 2, 3, 4"],
            ["`RANK`", "same rank, then **skips**", "1, 2, 2, 4"],
            ["`DENSE_RANK`", "same rank, **no gaps**", "1, 2, 2, 3"],
          ],
        },
        {
          type: "predict",
          id: "rank-ties",
          lang: "sql",
          prompt: "What rank does `d` get?",
          code: `WITH s(name, score) AS (VALUES ('a', 9), ('b', 9), ('c', 9), ('d', 5))\nSELECT name, RANK() OVER (ORDER BY score DESC) AS r FROM s;`,
          options: ["2", "3", "4", "1"],
          answer: 2,
          explain: "Three rows tie at rank 1, and `RANK` skips the positions they used, so `d` is **4**. `DENSE_RANK` would give 2.",
        },
        { type: "callout", tone: "interview", text: "“Second-highest value?” → `DENSE_RANK() = 2` if ties should count as one value; `ROW_NUMBER() = 2` if you need exactly one row (add a tie-breaker to `ORDER BY`)." },
      ],
    },
    {
      id: "top-n",
      title: "Top-N per group",
      kicker: "Rank in a CTE, filter outside",
      icon: ListNumbers,
      blocks: [
        { type: "sql", code: `WITH ranked AS (\n  SELECT category, order_id, amount,\n         ROW_NUMBER() OVER (PARTITION BY category ORDER BY amount DESC, order_id) AS rn\n  FROM orders\n)\nSELECT category, order_id, amount\nFROM ranked\nWHERE rn <= 3\nORDER BY category, rn;` },
        { type: "p", text: "The same shape **deduplicates**: keep the latest row per key with `ROW_NUMBER() … ORDER BY date DESC` and `rn = 1`." },
        { type: "sql", code: `-- latest order per customer\nWITH ranked AS (\n  SELECT customer_id, order_id, order_date, amount,\n         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) AS rn\n  FROM orders\n)\nSELECT customer_id, order_id, order_date, amount\nFROM ranked\nWHERE rn = 1\nORDER BY customer_id\nLIMIT 10;` },
      ],
    },
    {
      id: "lag",
      title: "LAG and LEAD",
      kicker: "Previous and next rows",
      icon: ClockCounterClockwise,
      blocks: [
        { type: "p", text: "`LAG(x)` reads `x` from the previous row in the window order; `LEAD(x)` from the next. Perfect for month-over-month change and time between events." },
        { type: "sql", code: `${MONTHLY}SELECT month, revenue,\n       LAG(revenue) OVER (ORDER BY month) AS prev_revenue,\n       revenue - LAG(revenue) OVER (ORDER BY month) AS change,\n       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month)) / LAG(revenue) OVER (ORDER BY month), 1) AS pct_change\nFROM monthly\nORDER BY month;` },
        { type: "sql", code: `-- days since the customer's previous order\nSELECT customer_id, order_id, order_date,\n       LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS prev_date,\n       julianday(order_date) - julianday(LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id)) AS days_since_prev\nFROM orders\nORDER BY customer_id, order_date\nLIMIT 12;` },
        {
          type: "predict",
          id: "lag-first",
          lang: "sql",
          prompt: "What is `prev` on the first row?",
          code: `WITH m(month, revenue) AS (VALUES ('2024-01', 100), ('2024-02', 120))\nSELECT month, LAG(revenue) OVER (ORDER BY month) AS prev FROM m;`,
          options: ["0", "100", "NULL", "120"],
          answer: 2,
          explain: "The first row has no previous row, so `LAG` returns **NULL** (or the default you pass: `LAG(revenue, 1, 0)`). Any arithmetic with it is NULL too.",
        },
      ],
    },
    {
      id: "running",
      title: "Running and moving totals",
      kicker: "Frames: ROWS BETWEEN",
      icon: ChartLineUp,
      blocks: [
        { type: "sql", code: `${MONTHLY}SELECT month, revenue,\n       SUM(revenue) OVER (ORDER BY month) AS running_total,\n       ROUND(AVG(revenue) OVER (ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 0) AS moving_avg_3m\nFROM monthly\nORDER BY month;` },
        { type: "callout", tone: "warn", text: "With `ORDER BY` and no frame, the default is `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` — rows with the **same** sort value are summed together. Use `ROWS BETWEEN …` (and a unique order) when that matters." },
        { type: "callout", tone: "tip", text: "A 7-day rolling metric over *days* needs one row per day first — if some days have no orders, `ROWS BETWEEN 6 PRECEDING` would reach back more than 7 days. Fill the gaps first (next lesson: date series)." },
      ],
    },
    {
      id: "pitfalls",
      title: "Filtering on a window",
      kicker: "The CTE pattern",
      icon: Funnel,
      blocks: [
        {
          type: "compare",
          lang: "sql",
          title: "Most expensive order per category",
          bad: { label: "Window in WHERE — error", code: `SELECT category, order_id, amount\nFROM orders\nWHERE ROW_NUMBER() OVER (PARTITION BY category ORDER BY amount DESC) = 1;` },
          good: { label: "Rank in a CTE, filter outside", code: `WITH r AS (\n  SELECT category, order_id, amount,\n         ROW_NUMBER() OVER (PARTITION BY category ORDER BY amount DESC, order_id) AS rn\n  FROM orders\n)\nSELECT category, order_id, amount FROM r WHERE rn = 1;` },
        },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Filtering a window result in `WHERE` (wrap in a CTE).", "`ROW_NUMBER` without a tie-breaker — results change run to run.", "Using `RANK` when you need exactly N rows.", "Forgetting `PARTITION BY` — one ranking over the whole table.", "Rolling windows over rows when days are missing."] },
      ],
    },
  ],

  exercises: [
    {
      id: "latest_order",
      title: "Latest order per customer",
      level: "Easy",
      prompt: "Return `customer_id` and `order_id` of each customer's **most recent** order. Break same-day ties by the larger `order_id`.",
      hint: "`ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC)` in a CTE, then `rn = 1`.",
      starter: `WITH ranked AS (\n  SELECT customer_id, order_id\n         -- , ROW_NUMBER() OVER (...) AS rn\n  FROM orders\n)\nSELECT customer_id, order_id\nFROM ranked;`,
      solution: `WITH ranked AS (\n  SELECT customer_id, order_id,\n         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) AS rn\n  FROM orders\n)\nSELECT customer_id, order_id\nFROM ranked\nWHERE rn = 1;`,
    },
    {
      id: "top2_per_category",
      title: "Top 2 orders per category",
      level: "Medium",
      prompt: "Return `category`, `order_id`, `amount` for the 2 largest orders in each category. Break ties by smaller `order_id`.",
      hint: "`ROW_NUMBER() OVER (PARTITION BY category ORDER BY amount DESC, order_id)` and `rn <= 2`.",
      starter: `SELECT category, order_id, amount\nFROM orders;`,
      solution: `WITH r AS (\n  SELECT category, order_id, amount,\n         ROW_NUMBER() OVER (PARTITION BY category ORDER BY amount DESC, order_id) AS rn\n  FROM orders\n)\nSELECT category, order_id, amount\nFROM r\nWHERE rn <= 2;`,
    },
    {
      id: "fee_dense_rank",
      title: "Fee levels",
      level: "Easy",
      prompt: "Return each distinct `monthly_fee` and its **dense rank** from highest (1) to lowest.",
      hint: "`SELECT DISTINCT monthly_fee, DENSE_RANK() OVER (ORDER BY monthly_fee DESC) FROM customers`",
      starter: `SELECT DISTINCT monthly_fee\nFROM customers;`,
      solution: `SELECT DISTINCT monthly_fee, DENSE_RANK() OVER (ORDER BY monthly_fee DESC) AS fee_rank\nFROM customers;`,
    },
    {
      id: "running_revenue",
      title: "Running revenue 2024",
      level: "Medium",
      prompt: "For each month of 2024 (`'YYYY-MM'`), return month, revenue and the **running total** of revenue, ordered by month. **Order matters.**",
      hint: "Monthly CTE with `SUBSTR(order_date, 1, 7)`, then `SUM(revenue) OVER (ORDER BY month)`.",
      starter: `${MONTHLY}SELECT month, revenue\nFROM monthly;`,
      solution: `${MONTHLY}SELECT month, revenue, SUM(revenue) OVER (ORDER BY month) AS running_total\nFROM monthly\nORDER BY month;`,
      ordered: true,
    },
    {
      id: "mom_change",
      title: "Month-over-month change",
      level: "Interview",
      prompt: "For each month of 2024, return month, revenue and the change vs the **previous month** (NULL for January), ordered by month. **Order matters.**",
      hint: "`revenue - LAG(revenue) OVER (ORDER BY month)`",
      starter: `${MONTHLY}SELECT month, revenue\nFROM monthly\nORDER BY month;`,
      solution: `${MONTHLY}SELECT month, revenue, revenue - LAG(revenue) OVER (ORDER BY month) AS change\nFROM monthly\nORDER BY month;`,
      ordered: true,
    },
    {
      id: "second_order",
      title: "Second purchase date",
      level: "Interview",
      prompt: "Return `customer_id` and the date of each customer's **second** order (only customers with 2+ orders). Order orders by date, then `order_id`.",
      hint: "`ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, order_id)` then `rn = 2`.",
      starter: `SELECT customer_id, order_date\nFROM orders;`,
      solution: `WITH r AS (\n  SELECT customer_id, order_date,\n         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS rn\n  FROM orders\n)\nSELECT customer_id, order_date AS second_order_date\nFROM r\nWHERE rn = 2;`,
    },
  ],

  flashcards: [
    { q: "RANK vs DENSE_RANK vs ROW_NUMBER with ties?", a: "ROW_NUMBER is always unique (ties broken arbitrarily); RANK gives ties the same rank and skips (1,2,2,4); DENSE_RANK doesn't skip (1,2,2,3)." },
    { q: "How do you write top-N per group?", a: "ROW_NUMBER() OVER (PARTITION BY group ORDER BY metric DESC, tiebreak) in a CTE, then filter rn <= N outside." },
    { q: "Month-over-month change in SQL?", a: "Aggregate to one row per month, then `revenue - LAG(revenue) OVER (ORDER BY month)`; divide by the LAG for a percentage." },
    { q: "Why can't you use a window function in WHERE?", a: "Windows are computed after WHERE/GROUP BY/HAVING. Compute it in a CTE or subquery and filter in the outer query." },
    { q: "How do you keep the latest row per user?", a: "ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY updated_at DESC) = 1." },
    { q: "Window vs GROUP BY?", a: "GROUP BY collapses rows to one per group; a window computes over a group but keeps every row." },
  ],

  cheatsheet: `WITH monthly AS (
  SELECT SUBSTR(order_date, 1, 7) AS month, SUM(amount) AS revenue
  FROM orders WHERE order_date LIKE '2024%' GROUP BY month
)
SELECT month, revenue,
       LAG(revenue) OVER (ORDER BY month)                    AS prev,
       SUM(revenue) OVER (ORDER BY month)                    AS running,
       AVG(revenue) OVER (ORDER BY month
                          ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS ma3,
       RANK() OVER (ORDER BY revenue DESC)                   AS best_rank
FROM monthly
ORDER BY month;`,

  resources: [
    { group: "Practice", label: "Mode — window functions", href: "https://mode.com/sql-tutorial/sql-window-functions/" },
    { group: "Reference", label: "SQLite window functions", href: "https://www.sqlite.org/windowfunctions.html" },
    { group: "Practice", label: "LeetCode SQL 50", href: "https://leetcode.com/studyplan/top-sql-50/" },
  ],
};

export default lesson;
