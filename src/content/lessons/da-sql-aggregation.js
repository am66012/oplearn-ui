import { Calculator, Funnel, Hash, Rows, SquaresFour, Table } from "@phosphor-icons/react";

/**
 * Lesson: Aggregation — COUNT variants, GROUP BY, HAVING, conditional aggregation, rates
 * Source checklist: AMJ/data-analyst/docs/03-sql-analytics.md → "Core query shape — P0"
 */
const lesson = {
  id: "sql-aggregation",
  phaseId: "da-sql",
  lang: "sql",
  title: "Aggregation & GROUP BY",
  subtitle: "COUNT variants, GROUP BY, HAVING and conditional sums",
  minutes: 40,
  source: "AMJ/data-analyst/docs/03-sql-analytics.md",
  why: ["metric tables", "segment comparisons", "pivot-style reports", "the most common screen question"],
  outcomes: [
    "Explain why `COUNT(*)`, `COUNT(col)` and `COUNT(DISTINCT col)` differ",
    "Group rows and compute per-segment metrics",
    "Use `WHERE` before and `HAVING` after grouping",
    "Pivot with conditional aggregation and compute rates safely",
  ],

  sections: [
    {
      id: "aggregates",
      title: "Aggregate functions",
      kicker: "Many rows in, one number out",
      icon: Calculator,
      blocks: [
        { type: "sql", code: `SELECT COUNT(*)              AS orders,\n       SUM(amount)           AS revenue,\n       ROUND(AVG(amount), 1) AS avg_order_value,\n       MIN(amount)           AS smallest,\n       MAX(amount)           AS largest,\n       MIN(order_date)       AS first_order,\n       MAX(order_date)       AS last_order\nFROM orders;` },
        { type: "callout", tone: "info", text: "Aggregates **ignore NULL** values (except `COUNT(*)`, which counts rows). `AVG(satisfaction)` is the average of people who answered — not of everyone." },
      ],
    },
    {
      id: "counts",
      title: "Three kinds of COUNT",
      kicker: "Rows, values, distinct values",
      icon: Hash,
      blocks: [
        { type: "sql", code: `SELECT COUNT(*)                     AS rows_,\n       COUNT(satisfaction)          AS answered,\n       COUNT(DISTINCT satisfaction) AS distinct_scores\nFROM customers;` },
        {
          type: "table",
          head: ["Expression", "Counts"],
          rows: [
            ["`COUNT(*)`", "rows, NULLs included"],
            ["`COUNT(col)`", "rows where `col` is **not NULL**"],
            ["`COUNT(DISTINCT col)`", "unique non-NULL values"],
          ],
        },
        {
          type: "predict",
          id: "count-variants",
          lang: "sql",
          code: `WITH e(user_id) AS (VALUES ('a'), ('a'), ('b'), (NULL))\nSELECT COUNT(*), COUNT(user_id), COUNT(DISTINCT user_id) FROM e;`,
          options: ["4 4 3", "4 3 2", "3 3 2", "4 3 3"],
          answer: 1,
          explain: "`COUNT(*)` counts all 4 rows; `COUNT(user_id)` skips the NULL → 3; `COUNT(DISTINCT user_id)` counts unique non-NULL values a, b → 2.",
        },
        { type: "callout", tone: "interview", text: "“Why can `COUNT(*)` and `COUNT(user_id)` differ?” → `COUNT(user_id)` skips rows where `user_id` is NULL (e.g. logged-out events). And for **users**, you want `COUNT(DISTINCT user_id)` — one user can have many rows." },
      ],
    },
    {
      id: "group-by",
      title: "GROUP BY",
      kicker: "One row per segment",
      icon: SquaresFour,
      blocks: [
        { type: "p", text: "`GROUP BY` collapses rows that share a value into one output row. Every column in `SELECT` must be either **grouped** or **aggregated**." },
        { type: "sql", code: `SELECT plan,\n       COUNT(*)                   AS customers,\n       ROUND(AVG(monthly_fee), 0) AS avg_fee,\n       ROUND(AVG(churned) * 100, 1) AS churn_pct\nFROM customers\nGROUP BY plan\nORDER BY customers DESC;` },
        { type: "sql", code: `-- group by two columns: one row per (category, year)\nSELECT category, SUBSTR(order_date, 1, 4) AS year, COUNT(*) AS orders, SUM(amount) AS revenue\nFROM orders\nGROUP BY category, year\nORDER BY category, year;` },
        { type: "callout", tone: "warn", text: "SQLite lets you `SELECT` a column that is neither grouped nor aggregated and silently picks some row's value. Postgres and most warehouses raise an error. Don't rely on it." },
      ],
    },
    {
      id: "having",
      title: "WHERE vs HAVING",
      kicker: "Before vs after grouping",
      icon: Funnel,
      blocks: [
        { type: "p", text: "`WHERE` filters **rows** before they are grouped. `HAVING` filters **groups** after aggregation, so it can use `COUNT`, `SUM`, …" },
        { type: "sql", code: `-- customers with 3+ orders in 2024\nSELECT customer_id, COUNT(*) AS orders_2024, SUM(amount) AS spend\nFROM orders\nWHERE order_date >= '2024-01-01' AND order_date < '2025-01-01'   -- rows\nGROUP BY customer_id\nHAVING COUNT(*) >= 3                                            -- groups\nORDER BY orders_2024 DESC, customer_id;` },
        {
          type: "predict",
          id: "where-having",
          lang: "sql",
          prompt: "Which query fails?",
          code: `-- A\nSELECT plan, COUNT(*) FROM customers WHERE COUNT(*) > 100 GROUP BY plan;\n-- B\nSELECT plan, COUNT(*) FROM customers GROUP BY plan HAVING COUNT(*) > 100;`,
          options: ["A", "B", "Both", "Neither"],
          answer: 0,
          explain: "`WHERE` runs before grouping, so aggregates don't exist yet — `COUNT(*)` in `WHERE` is an error. Filters on aggregates go in `HAVING`.",
        },
        { type: "callout", tone: "tip", text: "Put every filter that doesn't need an aggregate in `WHERE`: fewer rows reach the grouping step, so it's faster, and the intent is clearer." },
      ],
    },
    {
      id: "conditional",
      title: "Conditional aggregation",
      kicker: "Pivot with SUM(CASE …)",
      icon: Table,
      blocks: [
        { type: "p", text: "Put a `CASE` **inside** an aggregate to count or sum only some rows. This is how you build a pivot table in SQL — one row per segment, one column per condition." },
        { type: "sql", code: `SELECT plan,\n       SUM(CASE WHEN churned = 1 THEN 1 ELSE 0 END) AS churned,\n       SUM(CASE WHEN churned = 0 THEN 1 ELSE 0 END) AS active,\n       ROUND(100.0 * SUM(CASE WHEN churned = 1 THEN 1 ELSE 0 END) / COUNT(*), 1) AS churn_pct\nFROM customers\nGROUP BY plan;` },
        { type: "sql", code: `-- revenue by category, one column per year\nSELECT category,\n       SUM(CASE WHEN order_date LIKE '2023%' THEN amount ELSE 0 END) AS rev_2023,\n       SUM(CASE WHEN order_date LIKE '2024%' THEN amount ELSE 0 END) AS rev_2024\nFROM orders\nGROUP BY category\nORDER BY rev_2024 DESC;` },
      ],
    },
    {
      id: "rates",
      title: "Rates without bugs",
      kicker: "Numerator, denominator, 100.0",
      icon: Rows,
      blocks: [
        {
          type: "compare",
          lang: "sql",
          title: "Share of customers with 4+ support tickets",
          bad: { label: "Integer division → 0", code: `SELECT SUM(CASE WHEN support_tickets >= 4 THEN 1 ELSE 0 END) / COUNT(*) * 100 AS pct\nFROM customers;` },
          good: { label: "Real division first", code: `SELECT ROUND(100.0 * SUM(CASE WHEN support_tickets >= 4 THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct\nFROM customers;` },
        },
        { type: "p", text: "For a 0/1 column, `AVG` **is** the rate: `AVG(churned)` = share churned. And always say what the denominator is — all customers? only active ones? only those who answered?" },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["`COUNT(*)` when you meant distinct users.", "Filtering an aggregate in `WHERE` instead of `HAVING`.", "Averaging a column with NULLs and assuming it covers everyone.", "Integer division in rates.", "Selecting non-grouped columns (works in SQLite, fails elsewhere)."] },
      ],
    },
  ],

  exercises: [
    {
      id: "customers_per_plan",
      title: "Customers per plan",
      level: "Easy",
      prompt: "Return each `plan` and its number of customers.",
      hint: "`SELECT plan, COUNT(*) FROM customers GROUP BY plan;`",
      starter: `SELECT plan\nFROM customers;`,
      solution: `SELECT plan, COUNT(*) AS customers\nFROM customers\nGROUP BY plan;`,
    },
    {
      id: "count_variants",
      title: "Rows vs answers",
      level: "Easy",
      prompt: "In one row, return: the number of customers, the number who answered `satisfaction`, and the number of **distinct** satisfaction scores.",
      hint: "`COUNT(*)`, `COUNT(satisfaction)`, `COUNT(DISTINCT satisfaction)`",
      starter: `SELECT COUNT(*)\nFROM customers;`,
      solution: `SELECT COUNT(*), COUNT(satisfaction), COUNT(DISTINCT satisfaction)\nFROM customers;`,
    },
    {
      id: "revenue_by_category",
      title: "Revenue by category",
      level: "Easy",
      prompt: "Return each `category` with its total revenue (`SUM(amount)`), highest first. **Order matters.**",
      hint: "`GROUP BY category ORDER BY SUM(amount) DESC`",
      starter: `SELECT category\nFROM orders;`,
      solution: `SELECT category, SUM(amount) AS revenue\nFROM orders\nGROUP BY category\nORDER BY revenue DESC;`,
      ordered: true,
    },
    {
      id: "churn_by_plan",
      title: "Churn by plan",
      level: "Medium",
      prompt: "Return each `plan` with its churn percentage **rounded to 1 decimal**.",
      hint: "`ROUND(AVG(churned) * 100, 1)` grouped by plan.",
      starter: `SELECT plan\nFROM customers\nGROUP BY plan;`,
      solution: `SELECT plan, ROUND(AVG(churned) * 100, 1) AS churn_pct\nFROM customers\nGROUP BY plan;`,
    },
    {
      id: "frequent_buyers",
      title: "Frequent buyers",
      level: "Medium",
      prompt: "Return `customer_id` and order count for customers with **5 or more** orders (all time).",
      hint: "`GROUP BY customer_id HAVING COUNT(*) >= 5`",
      starter: `SELECT customer_id, COUNT(*) AS orders\nFROM orders\nGROUP BY customer_id;`,
      solution: `SELECT customer_id, COUNT(*) AS orders\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) >= 5;`,
    },
    {
      id: "plan_pivot",
      title: "Churned vs active pivot",
      level: "Interview",
      prompt: "Return one row per `plan` with three columns: plan, number of **churned** customers, number of **active** customers.",
      hint: "`SUM(CASE WHEN churned = 1 THEN 1 ELSE 0 END)` and the same for `churned = 0`.",
      starter: `SELECT plan\nFROM customers\nGROUP BY plan;`,
      solution: `SELECT plan,\n       SUM(CASE WHEN churned = 1 THEN 1 ELSE 0 END) AS churned,\n       SUM(CASE WHEN churned = 0 THEN 1 ELSE 0 END) AS active\nFROM customers\nGROUP BY plan;`,
    },
  ],

  flashcards: [
    { q: "Why can `COUNT(*)` and `COUNT(user_id)` differ?", a: "`COUNT(*)` counts rows; `COUNT(user_id)` skips NULL user_ids. For people, use `COUNT(DISTINCT user_id)`." },
    { q: "Where does HAVING sit relative to GROUP BY?", a: "After it: WHERE filters rows before grouping, HAVING filters groups after aggregation, so only HAVING can use aggregates." },
    { q: "How do you pivot in SQL?", a: "Conditional aggregation: `SUM(CASE WHEN cond THEN x ELSE 0 END)` per output column, grouped by the row key." },
    { q: "How do aggregates treat NULL?", a: "SUM/AVG/MIN/MAX/COUNT(col) ignore NULLs; COUNT(*) counts every row. AVG is therefore over non-NULL values only." },
    { q: "Fastest way to get a rate from a 0/1 flag?", a: "`AVG(flag)` — the mean of a 0/1 column is the share of 1s. Multiply by 100 for a percentage." },
    { q: "Rule for columns in a grouped SELECT?", a: "Each must be in GROUP BY or inside an aggregate; otherwise most databases error (SQLite silently picks a value)." },
  ],

  cheatsheet: `SELECT plan,
       COUNT(*)                                     AS customers,
       COUNT(satisfaction)                          AS answered,
       ROUND(AVG(churned) * 100, 1)                 AS churn_pct,
       SUM(CASE WHEN support_tickets >= 4 THEN 1 ELSE 0 END) AS heavy_support
FROM customers
WHERE tenure_months > 0          -- rows, before grouping
GROUP BY plan
HAVING COUNT(*) >= 10            -- groups, after grouping
ORDER BY churn_pct DESC;`,

  resources: [
    { group: "Practice", label: "SQLBolt — aggregates", href: "https://sqlbolt.com/lesson/select_queries_with_aggregates" },
    { group: "Practice", label: "Mode — SQL aggregate functions", href: "https://mode.com/sql-tutorial/sql-aggregate-functions/" },
    { group: "Practice", label: "LeetCode SQL 50", href: "https://leetcode.com/studyplan/top-sql-50/" },
  ],
};

export default lesson;
