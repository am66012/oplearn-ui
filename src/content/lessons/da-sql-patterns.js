import { ArrowsCounterClockwise, CurrencyInr, Funnel, Pulse, ShieldCheck, UsersThree } from "@phosphor-icons/react";

/**
 * Lesson: Analyst query patterns — funnels, conversion, active users, retention, repeat rate, data quality
 * Source checklist: AMJ/data-analyst/docs/03-sql-analytics.md → "Analyst query patterns — P0" + "Practice plan"
 */
const lesson = {
  id: "sql-patterns",
  phaseId: "da-sql",
  lang: "sql",
  title: "Analyst Query Patterns",
  subtitle: "Funnels, conversion, active users, retention and data checks",
  minutes: 55,
  source: "AMJ/data-analyst/docs/03-sql-analytics.md",
  why: ["product analytics", "weekly metric reviews", "take-home assignments", "business-question SQL screens"],
  outcomes: [
    "Build a funnel with distinct users per step",
    "Compute conversion by segment with a clear denominator",
    "Measure DAU/MAU, retention and repeat rate correctly",
    "Run a data-quality checklist before trusting any number",
  ],

  sections: [
    {
      id: "funnel",
      title: "Funnels",
      kicker: "Distinct users at each step",
      icon: Funnel,
      blocks: [
        { type: "p", text: "Our `events` table logs each customer's `visit → add_to_cart → purchase`. A funnel counts **distinct customers** at each step — not events, since one person can visit ten times." },
        { type: "sql", code: `SELECT\n  COUNT(DISTINCT CASE WHEN event_type = 'visit'       THEN customer_id END) AS visited,\n  COUNT(DISTINCT CASE WHEN event_type = 'add_to_cart' THEN customer_id END) AS carted,\n  COUNT(DISTINCT CASE WHEN event_type = 'purchase'    THEN customer_id END) AS purchased\nFROM events;` },
        { type: "sql", code: `-- strict funnel: count a step only if the customer also did every earlier step\nWITH steps AS (\n  SELECT customer_id,\n         MAX(event_type = 'visit')       AS v,\n         MAX(event_type = 'add_to_cart') AS c,\n         MAX(event_type = 'purchase')    AS p\n  FROM events\n  GROUP BY customer_id\n)\nSELECT SUM(v) AS visited, SUM(v AND c) AS carted, SUM(v AND c AND p) AS purchased\nFROM steps;` },
        { type: "callout", tone: "tip", text: "`CASE WHEN … THEN customer_id END` returns NULL for other rows, and `COUNT(DISTINCT …)` ignores NULLs — so each column counts only its step. Users who **skip** a step (purchase with no cart event) make loose and strict funnels differ; say which one you report." },
      ],
    },
    {
      id: "conversion",
      title: "Conversion rate",
      kicker: "Conversions ÷ eligible users",
      icon: UsersThree,
      blocks: [
        { type: "p", text: "A rate is only as good as its **denominator**. “Conversion by traffic source” = of the customers who visited from a source, what share purchased from that source?" },
        { type: "sql", code: `SELECT source,\n       COUNT(DISTINCT CASE WHEN event_type = 'visit'    THEN customer_id END) AS visitors,\n       COUNT(DISTINCT CASE WHEN event_type = 'purchase' THEN customer_id END) AS buyers,\n       ROUND(100.0 * COUNT(DISTINCT CASE WHEN event_type = 'purchase' THEN customer_id END)\n             / COUNT(DISTINCT CASE WHEN event_type = 'visit' THEN customer_id END), 1) AS conversion_pct\nFROM events\nGROUP BY source\nORDER BY conversion_pct DESC;` },
        { type: "callout", tone: "interview", text: "Before writing a conversion query, **define eligible**: all visitors? visitors in the same period? only new customers? An interviewer is checking that you ask, not just that you can divide." },
      ],
    },
    {
      id: "active",
      title: "Active users",
      kicker: "DAU, MAU, stickiness",
      icon: Pulse,
      blocks: [
        { type: "sql", code: `SELECT STRFTIME('%Y-%m', event_date) AS month,\n       COUNT(DISTINCT customer_id) AS mau,\n       COUNT(*)                    AS events   -- NOT a user count\nFROM events\nGROUP BY month\nORDER BY month;` },
        { type: "sql", code: `-- stickiness: average DAU / MAU per month\nWITH daily AS (\n  SELECT event_date, COUNT(DISTINCT customer_id) AS dau FROM events GROUP BY event_date\n),\nmonthly AS (\n  SELECT STRFTIME('%Y-%m', event_date) AS month, COUNT(DISTINCT customer_id) AS mau FROM events GROUP BY month\n)\nSELECT m.month, ROUND(AVG(d.dau), 1) AS avg_dau, m.mau,\n       ROUND(100.0 * AVG(d.dau) / m.mau, 1) AS dau_mau_pct\nFROM monthly m\nJOIN daily d ON STRFTIME('%Y-%m', d.event_date) = m.month\nGROUP BY m.month, m.mau\nORDER BY m.month;` },
        {
          type: "predict",
          id: "dau-count",
          lang: "sql",
          prompt: "Why is `COUNT(*)` from an events table a bad DAU?",
          options: ["It's slower", "It counts events, so heavy users are counted many times", "It ignores NULL user ids", "It's correct"],
          answer: 1,
          explain: "Active users are **people**: `COUNT(DISTINCT user_id)`. `COUNT(*)` grows when engaged users do more, even if no new user shows up.",
        },
      ],
    },
    {
      id: "retention",
      title: "Retention and repeat rate",
      kicker: "Cohorts and denominators",
      icon: ArrowsCounterClockwise,
      blocks: [
        { type: "p", text: "**Retention**: of the customers who were active in a starting period (the cohort), what share is active again in a later period? The denominator is the **cohort size**." },
        { type: "sql", code: `-- cohort = first active month; retained = active again N months later\nWITH activity AS (\n  SELECT DISTINCT customer_id, STRFTIME('%Y-%m', event_date) AS month FROM events\n),\nfirst AS (\n  SELECT customer_id, MIN(month) AS cohort FROM activity GROUP BY customer_id\n),\nlagged AS (\n  SELECT f.cohort, a.customer_id,\n         (CAST(SUBSTR(a.month, 1, 4) AS INTEGER) * 12 + CAST(SUBSTR(a.month, 6, 2) AS INTEGER))\n       - (CAST(SUBSTR(f.cohort, 1, 4) AS INTEGER) * 12 + CAST(SUBSTR(f.cohort, 6, 2) AS INTEGER)) AS month_n\n  FROM activity a JOIN first f ON f.customer_id = a.customer_id\n)\nSELECT cohort,\n       COUNT(DISTINCT CASE WHEN month_n = 0 THEN customer_id END) AS cohort_size,\n       ROUND(100.0 * COUNT(DISTINCT CASE WHEN month_n = 1 THEN customer_id END)\n             / COUNT(DISTINCT CASE WHEN month_n = 0 THEN customer_id END), 1) AS m1_pct,\n       ROUND(100.0 * COUNT(DISTINCT CASE WHEN month_n = 2 THEN customer_id END)\n             / COUNT(DISTINCT CASE WHEN month_n = 0 THEN customer_id END), 1) AS m2_pct\nFROM lagged\nGROUP BY cohort\nORDER BY cohort;` },
        { type: "p", text: "**Repeat rate** = customers with 2+ purchases ÷ customers with 1+ purchases." },
        { type: "sql", code: `WITH per_customer AS (\n  SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id\n)\nSELECT COUNT(*) AS buyers,\n       SUM(orders >= 2) AS repeat_buyers,\n       ROUND(100.0 * SUM(orders >= 2) / COUNT(*), 1) AS repeat_rate_pct\nFROM per_customer;` },
      ],
    },
    {
      id: "revenue",
      title: "Revenue metrics",
      kicker: "Sum amounts, not rows",
      icon: CurrencyInr,
      blocks: [
        { type: "sql", code: `SELECT STRFTIME('%Y', order_date) AS year,\n       SUM(amount)                                   AS revenue,\n       COUNT(*)                                      AS orders,\n       COUNT(DISTINCT customer_id)                   AS buyers,\n       ROUND(1.0 * SUM(amount) / COUNT(*), 0)        AS aov,          -- average order value\n       ROUND(1.0 * SUM(amount) / COUNT(DISTINCT customer_id), 0) AS revenue_per_buyer\nFROM orders\nGROUP BY year\nORDER BY year;` },
        { type: "callout", tone: "warn", text: "Real revenue queries also exclude **refunds, cancelled orders and test accounts** — ask where those live before you report a number." },
      ],
    },
    {
      id: "quality",
      title: "Data-quality checks",
      kicker: "Before you trust a number",
      icon: ShieldCheck,
      blocks: [
        { type: "p", text: "Run these on any new table: row counts, duplicate keys, null rates, date range, and orphaned foreign keys." },
        { type: "sql", code: `SELECT COUNT(*)                          AS rows_,\n       COUNT(DISTINCT order_id)          AS distinct_ids,      -- duplicates if smaller\n       SUM(amount IS NULL)               AS null_amounts,\n       MIN(order_date)                   AS min_date,\n       MAX(order_date)                   AS max_date,\n       SUM(customer_id NOT IN (SELECT customer_id FROM customers)) AS orphan_orders\nFROM orders;` },
        { type: "sql", code: `-- rows per day: sudden drops usually mean a broken pipeline, not a bad day\nSELECT event_date, COUNT(*) AS events\nFROM events\nGROUP BY event_date\nORDER BY events\nLIMIT 5;` },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Counting events instead of distinct users.", "A rate with an unstated or wrong denominator.", "Retention measured against all users instead of the cohort.", "Revenue from `COUNT(*)` or including refunds/test accounts.", "Trusting a table before checking duplicates, nulls and date range."] },
      ],
    },
  ],

  exercises: [
    {
      id: "funnel_counts",
      title: "Funnel counts",
      level: "Easy",
      prompt: "Return each `event_type` and the number of **distinct customers** who did it.",
      hint: "`SELECT event_type, COUNT(DISTINCT customer_id) FROM events GROUP BY event_type;`",
      starter: `SELECT event_type, COUNT(*)\nFROM events\nGROUP BY event_type;`,
      solution: `SELECT event_type, COUNT(DISTINCT customer_id) AS customers\nFROM events\nGROUP BY event_type;`,
    },
    {
      id: "mau_2024",
      title: "Monthly active customers",
      level: "Easy",
      prompt: "Return each month (`'YYYY-MM'`) and the number of distinct customers with any event that month, ordered by month. **Order matters.**",
      hint: "`STRFTIME('%Y-%m', event_date)` + `COUNT(DISTINCT customer_id)`.",
      starter: `SELECT STRFTIME('%Y-%m', event_date) AS month, COUNT(*)\nFROM events\nGROUP BY month\nORDER BY month;`,
      solution: `SELECT STRFTIME('%Y-%m', event_date) AS month, COUNT(DISTINCT customer_id) AS mau\nFROM events\nGROUP BY month\nORDER BY month;`,
      ordered: true,
    },
    {
      id: "conversion_by_source",
      title: "Conversion by source",
      level: "Medium",
      prompt: "For each `source`, return the source and the percentage of its distinct **visitors** who are distinct **purchasers** from the same source, rounded to 1 decimal.",
      hint: "`100.0 * COUNT(DISTINCT CASE WHEN event_type = 'purchase' THEN customer_id END) / COUNT(DISTINCT CASE WHEN event_type = 'visit' THEN customer_id END)`",
      starter: `SELECT source\nFROM events\nGROUP BY source;`,
      solution: `SELECT source,\n       ROUND(100.0 * COUNT(DISTINCT CASE WHEN event_type = 'purchase' THEN customer_id END)\n             / COUNT(DISTINCT CASE WHEN event_type = 'visit' THEN customer_id END), 1) AS conversion_pct\nFROM events\nGROUP BY source;`,
    },
    {
      id: "repeat_rate",
      title: "Repeat rate",
      level: "Medium",
      prompt: "Return one number: the percentage of customers with **1+ orders** who have **2+ orders**, rounded to 1 decimal.",
      hint: "CTE of orders per customer, then `100.0 * SUM(orders >= 2) / COUNT(*)`.",
      starter: `WITH per_customer AS (\n  SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id\n)\nSELECT COUNT(*)\nFROM per_customer;`,
      solution: `WITH per_customer AS (\n  SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id\n)\nSELECT ROUND(100.0 * SUM(orders >= 2) / COUNT(*), 1) AS repeat_rate_pct\nFROM per_customer;`,
    },
    {
      id: "active_both_months",
      title: "Active in both months",
      level: "Interview",
      prompt: "Count the customers who had at least one event in **November 2024** *and* at least one in **December 2024**.",
      hint: "Per customer: `MAX(event_date LIKE '2024-11%')` and the same for December; count those where both are 1. Or `INTERSECT` two distinct lists.",
      starter: `SELECT COUNT(DISTINCT customer_id)\nFROM events\nWHERE event_date LIKE '2024-11%' OR event_date LIKE '2024-12%';`,
      solution: `SELECT COUNT(*) AS customers\nFROM (\n  SELECT customer_id FROM events WHERE event_date LIKE '2024-11%'\n  INTERSECT\n  SELECT customer_id FROM events WHERE event_date LIKE '2024-12%'\n);`,
    },
    {
      id: "quality_report",
      title: "Orders quality report",
      level: "Interview",
      prompt: "In one row, return for `orders`: total rows, distinct `order_id`s, the earliest `order_date`, the latest `order_date`, and the number of orders whose customer doesn't exist.",
      hint: "`COUNT(*)`, `COUNT(DISTINCT order_id)`, `MIN`/`MAX(order_date)`, and `SUM(customer_id NOT IN (SELECT customer_id FROM customers))`.",
      starter: `SELECT COUNT(*)\nFROM orders;`,
      solution: `SELECT COUNT(*), COUNT(DISTINCT order_id), MIN(order_date), MAX(order_date),\n       SUM(customer_id NOT IN (SELECT customer_id FROM customers))\nFROM orders;`,
    },
  ],

  flashcards: [
    { q: "Define retention for a consumer app. What is the denominator?", a: "Share of a cohort (e.g. users who signed up or were first active in a month) who are active again in a later period. The denominator is the cohort size, not all users." },
    { q: "Why is `COUNT(*)` from an events table a bad DAU?", a: "It counts events, not people — heavy users inflate it. DAU is `COUNT(DISTINCT user_id)` per day." },
    { q: "How do you build a funnel in SQL?", a: "Count distinct users per step with `COUNT(DISTINCT CASE WHEN step = … THEN user_id END)`; for a strict funnel, require the earlier steps per user first." },
    { q: "What's repeat rate?", a: "Customers with 2+ purchases divided by customers with 1+ purchases." },
    { q: "Which data-quality checks do you run on a new table?", a: "Row counts (by day), duplicate keys, null rates per column, min/max dates, and orphaned foreign keys." },
    { q: "What do you clarify before computing conversion?", a: "Who is eligible (the denominator), the time window, the attribution (which source gets credit), and whether repeat events count." },
  ],

  cheatsheet: `WITH per_customer AS (
  SELECT customer_id,
         MAX(event_type = 'visit')       AS visited,
         MAX(event_type = 'add_to_cart') AS carted,
         MAX(event_type = 'purchase')    AS purchased
  FROM events GROUP BY customer_id
)
SELECT SUM(visited)                                AS visitors,
       SUM(visited AND carted)                     AS carted,
       SUM(visited AND carted AND purchased)       AS buyers,
       ROUND(100.0 * SUM(visited AND carted AND purchased) / SUM(visited), 1) AS conversion_pct
FROM per_customer;`,

  resources: [
    { group: "Practice", label: "LeetCode SQL 50", href: "https://leetcode.com/studyplan/top-sql-50/" },
    { group: "Practice", label: "Mode — SQL tutorial (advanced)", href: "https://mode.com/sql-tutorial/" },
    { group: "Reading", label: "Amplitude — retention analysis guide", href: "https://amplitude.com/blog/retention-analysis" },
  ],
};

export default lesson;
