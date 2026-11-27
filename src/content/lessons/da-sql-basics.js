import { ArrowsDownUp, Broom, Funnel, GitBranch, Question, Rows, Table } from "@phosphor-icons/react";

/**
 * Lesson: SQL basics — SELECT, WHERE, ORDER BY/LIMIT, NULL, CASE WHEN, CAST, text cleanup
 * Source checklist: AMJ/data-analyst/docs/03-sql-analytics.md → "Core query shape — P0"
 */
const lesson = {
  id: "sql-basics",
  phaseId: "da-sql",
  lang: "sql",
  title: "SQL Basics",
  subtitle: "SELECT, WHERE, ORDER BY, NULL and CASE WHEN",
  minutes: 40,
  source: "AMJ/data-analyst/docs/03-sql-analytics.md",
  why: ["every ad-hoc question", "the first round of a SQL screen", "cleaning data before analysis", "building dashboard queries"],
  outcomes: [
    "Read and write the core query shape in the order SQL runs it",
    "Filter with `WHERE`, `IN`, `BETWEEN`, `LIKE`",
    "Handle `NULL` correctly with `IS NULL` and `COALESCE`",
    "Bucket and label rows with `CASE WHEN`, and clean messy text",
  ],

  sections: [
    {
      id: "shape",
      title: "The shape of a query",
      kicker: "Written order vs run order",
      icon: Table,
      blocks: [
        { type: "p", text: "Every analytics query fits one shape. You **write** it top to bottom, but the database **runs** it in a different order — which explains most beginner errors (like using a column alias in `WHERE`)." },
        {
          type: "table",
          head: ["Written", "Runs", "Does"],
          rows: [
            ["`SELECT`", "5", "picks / computes the output columns"],
            ["`FROM`", "1", "chooses the table(s)"],
            ["`WHERE`", "2", "keeps rows that match — **before** grouping"],
            ["`GROUP BY`", "3", "collapses rows into groups"],
            ["`HAVING`", "4", "keeps groups that match — **after** grouping"],
            ["`ORDER BY`", "6", "sorts the result"],
            ["`LIMIT`", "7", "keeps the first N rows"],
          ],
        },
        { type: "sql", code: `SELECT customer_id, plan, monthly_fee, monthly_fee * 12 AS annual_fee\nFROM customers\nLIMIT 5;` },
        { type: "callout", tone: "warn", text: "Avoid `SELECT *` in real work: on wide warehouse tables it is slow and expensive, and it hides which columns your analysis depends on. It's fine for a quick peek." },
      ],
    },
    {
      id: "where",
      title: "Filtering rows",
      kicker: "WHERE, AND/OR, IN, BETWEEN, LIKE",
      icon: Funnel,
      blocks: [
        { type: "sql", code: `SELECT customer_id, plan, tenure_months, support_tickets\nFROM customers\nWHERE plan = 'pro'\n  AND tenure_months >= 12\n  AND support_tickets > 3;` },
        { type: "sql", code: `SELECT COUNT(*) AS n\nFROM customers\nWHERE plan IN ('pro', 'enterprise')\n  AND monthly_fee BETWEEN 500 AND 2000;   -- BETWEEN includes both ends` },
        { type: "sql", code: `SELECT DISTINCT city\nFROM customers\nWHERE city LIKE 'P%';   -- % = any characters, _ = exactly one` },
        { type: "callout", tone: "warn", text: "`AND` binds tighter than `OR`. `WHERE plan = 'pro' OR plan = 'basic' AND churned = 1` means `pro OR (basic AND churned)`. Use parentheses — or `IN`." },
      ],
    },
    {
      id: "order",
      title: "Sorting and limiting",
      kicker: "ORDER BY, LIMIT, tie-breakers",
      icon: ArrowsDownUp,
      blocks: [
        { type: "sql", code: `SELECT customer_id, monthly_fee, tenure_months\nFROM customers\nORDER BY monthly_fee DESC, tenure_months DESC, customer_id\nLIMIT 10;` },
        { type: "callout", tone: "tip", text: "Many rows share the same fee, so “top 10 by fee” is ambiguous on its own. Add a **tie-breaker** (here `customer_id`) so the result is the same every time you run it." },
        { type: "callout", tone: "info", text: "Without `ORDER BY`, row order is **not guaranteed** — even if it looks sorted today. Never rely on it." },
      ],
    },
    {
      id: "null",
      title: "NULL means unknown",
      kicker: "IS NULL, COALESCE, and three-valued logic",
      icon: Question,
      blocks: [
        { type: "p", text: "`NULL` is not zero or an empty string — it is **unknown**. Any comparison with `NULL` (`=`, `<>`, `>`) gives unknown, and `WHERE` keeps only rows where the condition is true." },
        { type: "sql", code: `SELECT\n  COUNT(*)                                     AS all_rows,\n  SUM(CASE WHEN age IS NULL THEN 1 ELSE 0 END) AS age_missing,\n  SUM(CASE WHEN age = NULL  THEN 1 ELSE 0 END) AS wrong_way   -- always 0!\nFROM customers;` },
        {
          type: "predict",
          id: "null-neq",
          lang: "sql",
          prompt: "`t` has satisfaction values 5, 3 and NULL. How many rows does this return?",
          code: `WITH t(satisfaction) AS (VALUES (5), (3), (NULL))\nSELECT COUNT(*) FROM t WHERE satisfaction <> 5;`,
          options: ["0", "1", "2", "3"],
          answer: 1,
          explain: "`3 <> 5` is true, but `NULL <> 5` is **unknown**, so that row is filtered out too. Result: 1. To keep unknowns, add `OR satisfaction IS NULL`.",
        },
        { type: "sql", code: `SELECT customer_id, age, COALESCE(age, -1) AS age_or_flag,\n       satisfaction, COALESCE(satisfaction, 0) AS sat_filled\nFROM customers\nWHERE age IS NULL OR satisfaction IS NULL\nLIMIT 8;` },
        { type: "callout", tone: "interview", text: "“Why did my `<>` filter drop rows?” → Because rows where the column is `NULL` evaluate to unknown, not true. Use `IS NULL` / `IS NOT NULL` or `COALESCE` to make the intent explicit." },
      ],
    },
    {
      id: "case",
      title: "CASE WHEN",
      kicker: "Buckets and labels",
      icon: GitBranch,
      blocks: [
        { type: "p", text: "`CASE` returns the value for the **first** condition that is true — order your branches from most specific to least." },
        { type: "sql", code: `SELECT customer_id, tenure_months,\n  CASE\n    WHEN tenure_months < 6  THEN 'new'\n    WHEN tenure_months < 24 THEN 'established'\n    ELSE 'loyal'\n  END AS tenure_band\nFROM customers\nLIMIT 10;` },
        { type: "sql", code: `-- CAST changes type: integer division truncates, so cast (or multiply by 1.0)\nSELECT 7 / 2            AS int_division,\n       CAST(7 AS REAL) / 2 AS real_division,\n       7 * 1.0 / 2         AS also_real,\n       CAST('42' AS INTEGER) + 1 AS text_to_int;` },
        {
          type: "predict",
          id: "int-div",
          lang: "sql",
          prompt: "What does this return in SQLite (and Postgres)?",
          code: `SELECT 45 / 100 * 100 AS pct;`,
          options: ["45", "45.0", "0", "NULL"],
          answer: 2,
          explain: "Both operands are integers, so `45 / 100` is integer division → `0`, and `0 * 100 = 0`. A classic “my conversion rate is 0%” bug. Write `45 * 100.0 / 100`.",
        },
      ],
    },
    {
      id: "text",
      title: "Cleaning text",
      kicker: "TRIM, LOWER, REPLACE",
      icon: Broom,
      blocks: [
        { type: "p", text: "Real data is messy. Our `city` column has a few values with stray spaces or lowercase letters — so the same city shows up as different groups." },
        {
          type: "compare",
          lang: "sql",
          title: "How many distinct cities?",
          bad: { label: "Raw values — inflated", code: `SELECT COUNT(DISTINCT city) AS cities\nFROM customers;` },
          good: { label: "Normalized — the real count", code: `SELECT COUNT(DISTINCT LOWER(TRIM(city))) AS cities\nFROM customers;` },
        },
        { type: "sql", code: `SELECT DISTINCT city, LOWER(TRIM(city)) AS clean_city, LENGTH(city) AS len\nFROM customers\nORDER BY clean_city, city;` },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["`= NULL` instead of `IS NULL` (always unknown).", "Integer division turning rates into 0.", "`LIMIT` without `ORDER BY` — random rows.", "Missing parentheses when mixing `AND` and `OR`.", "Grouping on uncleaned text, splitting one category into many."] },
      ],
    },
  ],

  exercises: [
    {
      id: "pro_customers",
      title: "Pro customers",
      level: "Easy",
      prompt: "Return `customer_id` and `monthly_fee` for every customer on the `pro` plan.",
      hint: "`WHERE plan = 'pro'`",
      starter: `SELECT customer_id, monthly_fee\nFROM customers;`,
      solution: `SELECT customer_id, monthly_fee\nFROM customers\nWHERE plan = 'pro';`,
    },
    {
      id: "top_fees",
      title: "Top 5 by fee",
      level: "Easy",
      prompt: "Return `customer_id` and `monthly_fee` for the 5 customers with the highest fee. Break ties by `customer_id` ascending. **Order matters.**",
      hint: "`ORDER BY monthly_fee DESC, customer_id LIMIT 5`",
      starter: `SELECT customer_id, monthly_fee\nFROM customers\nLIMIT 5;`,
      solution: `SELECT customer_id, monthly_fee\nFROM customers\nORDER BY monthly_fee DESC, customer_id\nLIMIT 5;`,
      ordered: true,
    },
    {
      id: "missing_age",
      title: "Missing ages",
      level: "Easy",
      prompt: "Count the customers whose `age` is unknown.",
      hint: "`WHERE age IS NULL` — not `= NULL`.",
      starter: `SELECT COUNT(*)\nFROM customers\nWHERE age = NULL;`,
      solution: `SELECT COUNT(*) AS missing_age\nFROM customers\nWHERE age IS NULL;`,
    },
    {
      id: "tenure_band",
      title: "Tenure bands",
      level: "Medium",
      prompt: "Return `customer_id` and a `tenure_band` column: `'new'` if `tenure_months < 6`, `'established'` if under 24, otherwise `'loyal'`.",
      hint: "`CASE WHEN tenure_months < 6 THEN 'new' WHEN tenure_months < 24 THEN 'established' ELSE 'loyal' END`",
      starter: `SELECT customer_id,\n  -- CASE ... END AS tenure_band\nFROM customers;`,
      solution: `SELECT customer_id,\n  CASE\n    WHEN tenure_months < 6 THEN 'new'\n    WHEN tenure_months < 24 THEN 'established'\n    ELSE 'loyal'\n  END AS tenure_band\nFROM customers;`,
    },
    {
      id: "unhappy_or_unknown",
      title: "Unhappy or unknown",
      level: "Medium",
      prompt: "Count customers whose `satisfaction` is **not 4 or 5** — and count those who never answered (NULL) as well.",
      hint: "`WHERE satisfaction NOT IN (4, 5)` drops NULLs. Add `OR satisfaction IS NULL`.",
      starter: `SELECT COUNT(*)\nFROM customers\nWHERE satisfaction NOT IN (4, 5);`,
      solution: `SELECT COUNT(*) AS n\nFROM customers\nWHERE satisfaction NOT IN (4, 5) OR satisfaction IS NULL;`,
    },
    {
      id: "clean_cities",
      title: "Clean city list",
      level: "Interview",
      prompt: "Return each distinct city **normalized** to lowercase with surrounding spaces removed — one row per real city.",
      hint: "`SELECT DISTINCT LOWER(TRIM(city)) FROM customers;`",
      starter: `SELECT DISTINCT city\nFROM customers;`,
      solution: `SELECT DISTINCT LOWER(TRIM(city)) AS city\nFROM customers;`,
    },
  ],

  flashcards: [
    { q: "In what order does SQL run a query?", a: "FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. That's why a SELECT alias can't be used in WHERE (but can in ORDER BY)." },
    { q: "Why does `WHERE col = NULL` return nothing?", a: "Any comparison with NULL is unknown, never true. Use `IS NULL` / `IS NOT NULL`." },
    { q: "What does `COALESCE(a, b, c)` do?", a: "Returns the first non-NULL argument — e.g. `COALESCE(discount, 0)` to treat missing as zero (only when that is semantically right)." },
    { q: "Why might a rate come out as 0?", a: "Integer division: `45 / 100` is 0. Multiply by `100.0` or `CAST` to a real type first." },
    { q: "How does `CASE WHEN` choose a branch?", a: "It returns the value of the first true condition, top to bottom, else the ELSE value (NULL if there is no ELSE)." },
    { q: "Why add a tie-breaker to ORDER BY?", a: "So results are deterministic when the sort key has ties — important for top-N lists and reproducible reports." },
  ],

  cheatsheet: `SELECT customer_id,
       COALESCE(age, -1) AS age_or_flag,
       LOWER(TRIM(city)) AS city,
       CASE WHEN tenure_months < 6 THEN 'new'
            WHEN tenure_months < 24 THEN 'established'
            ELSE 'loyal' END AS tenure_band,
       monthly_fee * 1.0 / 100 AS fee_hundreds
FROM customers
WHERE plan IN ('pro', 'enterprise')
  AND (satisfaction <= 2 OR satisfaction IS NULL)
ORDER BY monthly_fee DESC, customer_id
LIMIT 10;`,

  resources: [
    { group: "Practice", label: "SQLBolt lessons 1–6", href: "https://sqlbolt.com/" },
    { group: "Practice", label: "Mode — Basic SQL", href: "https://mode.com/sql-tutorial/introduction-to-sql/" },
    { group: "Reference", label: "SQLite core functions", href: "https://www.sqlite.org/lang_corefunc.html" },
  ],
};

export default lesson;
