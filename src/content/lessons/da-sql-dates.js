import { CalendarBlank, CalendarDots, Clock, Globe, Timer } from "@phosphor-icons/react";

/**
 * Lesson: Dates — truncation, differences, arithmetic, filling missing days, time zones
 * Source checklist: AMJ/data-analyst/docs/03-sql-analytics.md → "Dates — P0"
 * Dialect: SQLite (STRFTIME / DATE / julianday); Postgres equivalents shown in tables.
 */
const lesson = {
  id: "sql-dates",
  phaseId: "da-sql",
  lang: "sql",
  title: "Working with Dates",
  subtitle: "Truncate, diff, add, and fill missing days",
  minutes: 40,
  source: "AMJ/data-analyst/docs/03-sql-analytics.md",
  why: ["daily / weekly / monthly reports", "time-to-convert metrics", "cohorts", "charts without gaps"],
  outcomes: [
    "Truncate dates to month, week or year with `STRFTIME`",
    "Compute differences in days with `julianday`",
    "Shift dates with `DATE(d, '+7 days')` and filter windows safely",
    "Generate a date series so zero-activity days still appear",
  ],

  sections: [
    {
      id: "truncate",
      title: "Truncating to a period",
      kicker: "Day → month, week, year",
      icon: CalendarBlank,
      blocks: [
        { type: "p", text: "Our dates are stored as text `'YYYY-MM-DD'` (ISO format), so they sort and compare correctly as strings. To report by month, **truncate** each date to its month and group." },
        { type: "sql", code: `SELECT STRFTIME('%Y-%m', order_date) AS month,\n       COUNT(*) AS orders, SUM(amount) AS revenue\nFROM orders\nWHERE order_date >= '2024-01-01'\nGROUP BY month\nORDER BY month;` },
        {
          type: "table",
          head: ["Want", "SQLite", "Postgres"],
          rows: [
            ["month", "`STRFTIME('%Y-%m', d)` or `DATE(d, 'start of month')`", "`DATE_TRUNC('month', d)`"],
            ["year", "`STRFTIME('%Y', d)`", "`DATE_TRUNC('year', d)`"],
            ["week (Monday start)", "`DATE(d, '-6 days', 'weekday 1')`", "`DATE_TRUNC('week', d)`"],
            ["day of week", "`STRFTIME('%w', d)` → 0 = Sunday", "`EXTRACT(DOW FROM d)`"],
          ],
        },
        { type: "sql", code: `SELECT DATE(order_date, '-6 days', 'weekday 1') AS week_start,\n       COUNT(*) AS orders\nFROM orders\nWHERE order_date >= '2024-01-01'\nGROUP BY week_start\nORDER BY week_start\nLIMIT 8;` },
      ],
    },
    {
      id: "diff",
      title: "Differences between dates",
      kicker: "julianday",
      icon: Timer,
      blocks: [
        { type: "p", text: "`julianday(d)` turns a date into a number of days, so subtracting two of them gives the gap in days." },
        { type: "sql", code: `WITH first_order AS (\n  SELECT customer_id, MIN(order_date) AS first_date\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT c.customer_id, c.signup_date, f.first_date,\n       CAST(julianday(f.first_date) - julianday(c.signup_date) AS INTEGER) AS days_to_first_order\nFROM customers c\nJOIN first_order f ON f.customer_id = c.customer_id\nORDER BY c.customer_id\nLIMIT 10;` },
        {
          type: "predict",
          id: "julian-diff",
          lang: "sql",
          code: `SELECT julianday('2024-03-01') - julianday('2024-02-01') AS days;`,
          options: ["28.0", "29.0", "30.0", "31.0"],
          answer: 1,
          explain: "2024 is a leap year, so February has **29** days. Date functions handle calendars for you — never compute day gaps by hand from month numbers.",
        },
        { type: "callout", tone: "info", text: "Postgres: `d2::date - d1::date` gives an integer number of days; `AGE(d2, d1)` gives an interval." },
      ],
    },
    {
      id: "shift",
      title: "Shifting and windows",
      kicker: "DATE(d, '+N days')",
      icon: CalendarDots,
      blocks: [
        { type: "sql", code: `SELECT DATE('2024-01-31', '+1 month')   AS plus_month,   -- careful: rolls into March\n       DATE('2024-01-31', '+7 days')    AS plus_week,\n       DATE('2024-05-15', 'start of month') AS month_start,\n       DATE('2024-05-15', 'start of month', '+1 month', '-1 day') AS month_end;` },
        { type: "p", text: "For “the last N days” relative to a reference date, use half-open intervals: **inclusive** start, **exclusive** end." },
        { type: "sql", code: `-- orders in the 30 days before 2024-12-31 (inclusive)\nSELECT COUNT(*) AS orders_last_30d\nFROM orders\nWHERE order_date >= DATE('2024-12-31', '-29 days')\n  AND order_date <  DATE('2024-12-31', '+1 day');` },
        { type: "callout", tone: "tip", text: "Half-open ranges (`>= start AND < end`) never double count the boundary day and keep working when the column has times as well as dates." },
      ],
    },
    {
      id: "series",
      title: "Filling missing days",
      kicker: "A recursive date series",
      icon: Clock,
      blocks: [
        { type: "p", text: "`GROUP BY day` only returns days that **have** rows. A chart built from it silently skips zero days and a 7-day rolling average reaches too far back. Generate every day, then left join." },
        { type: "sql", code: `WITH RECURSIVE days(d) AS (\n  SELECT '2024-01-01'\n  UNION ALL\n  SELECT DATE(d, '+1 day') FROM days WHERE d < '2024-01-31'\n),\npurchases AS (\n  SELECT event_date, COUNT(*) AS n\n  FROM events\n  WHERE event_type = 'purchase'\n  GROUP BY event_date\n)\nSELECT days.d AS day, COALESCE(p.n, 0) AS purchases\nFROM days\nLEFT JOIN purchases p ON p.event_date = days.d\nORDER BY day;` },
        { type: "callout", tone: "info", text: "Postgres has `generate_series('2024-01-01'::date, '2024-01-31', interval '1 day')`. Warehouses often have a ready-made **date dimension** table — use it when it exists." },
      ],
    },
    {
      id: "timezones",
      title: "Time zones",
      kicker: "Say which clock the metric uses",
      icon: Globe,
      blocks: [
        { type: "p", text: "Timestamps are usually stored in **UTC**. An order at 02:00 IST on 1 March is 20:30 UTC on 28 February — so a “daily” metric in UTC and one in IST disagree near midnight." },
        { type: "sql", code: `SELECT DATETIME('2024-02-29 20:30:00', '+5 hours', '+30 minutes') AS ist_time,\n       DATE(DATETIME('2024-02-29 20:30:00', '+5 hours', '+30 minutes')) AS ist_day;` },
        { type: "callout", tone: "interview", text: "When you present a daily or monthly number, state the time zone: “Daily active customers, **IST** calendar days.” It's the kind of detail interviewers listen for." },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["`BETWEEN '2024-01-01' AND '2024-01-31'` on timestamps — misses most of the 31st.", "Charts and rolling averages over days with no rows.", "`'+1 month'` from the 31st rolling into the next month.", "Comparing dates stored in different formats (`DD/MM/YYYY` doesn't sort).", "Mixing UTC and local days in one report."] },
      ],
    },
  ],

  exercises: [
    {
      id: "orders_per_month",
      title: "Orders per month, 2024",
      level: "Easy",
      prompt: "Return each month of 2024 as `'YYYY-MM'` and its number of orders, ordered by month. **Order matters.**",
      hint: "`STRFTIME('%Y-%m', order_date)`, filter to 2024, `GROUP BY` and `ORDER BY` the month.",
      starter: `SELECT order_date, COUNT(*)\nFROM orders\nGROUP BY order_date;`,
      solution: `SELECT STRFTIME('%Y-%m', order_date) AS month, COUNT(*) AS orders\nFROM orders\nWHERE order_date >= '2024-01-01' AND order_date < '2025-01-01'\nGROUP BY month\nORDER BY month;`,
      ordered: true,
    },
    {
      id: "signups_by_year",
      title: "Signups by year",
      level: "Easy",
      prompt: "Return each signup year (`'YYYY'`) and the number of customers who signed up that year.",
      hint: "`STRFTIME('%Y', signup_date)`",
      starter: `SELECT signup_date\nFROM customers;`,
      solution: `SELECT STRFTIME('%Y', signup_date) AS year, COUNT(*) AS signups\nFROM customers\nGROUP BY year;`,
    },
    {
      id: "weekday_orders",
      title: "Orders by weekday",
      level: "Medium",
      prompt: "Return the day-of-week number (`STRFTIME('%w', …)`, 0 = Sunday) and the order count for each.",
      hint: "`GROUP BY STRFTIME('%w', order_date)`",
      starter: `SELECT COUNT(*)\nFROM orders;`,
      solution: `SELECT STRFTIME('%w', order_date) AS dow, COUNT(*) AS orders\nFROM orders\nGROUP BY dow;`,
    },
    {
      id: "days_to_first",
      title: "Days to first order",
      level: "Medium",
      prompt: "For each customer who has ordered, return `customer_id` and the whole number of days from `signup_date` to their **first** order (`CAST(… AS INTEGER)`).",
      hint: "CTE with `MIN(order_date)` per customer, join to customers, `julianday(first) - julianday(signup)`.",
      starter: `WITH first_order AS (\n  SELECT customer_id, MIN(order_date) AS first_date\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT f.customer_id\nFROM first_order f;`,
      solution: `WITH first_order AS (\n  SELECT customer_id, MIN(order_date) AS first_date\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT c.customer_id,\n       CAST(julianday(f.first_date) - julianday(c.signup_date) AS INTEGER) AS days_to_first\nFROM customers c\nJOIN first_order f ON f.customer_id = c.customer_id;`,
    },
    {
      id: "daily_purchases",
      title: "Every day in February",
      level: "Interview",
      prompt: "Return **every** day of February 2024 (`'YYYY-MM-DD'`) with its number of `purchase` events — `0` on days with none — ordered by day. **Order matters.**",
      hint: "A recursive CTE from `'2024-02-01'` to `'2024-02-29'`, left join daily purchase counts, `COALESCE(n, 0)`.",
      starter: `SELECT event_date, COUNT(*)\nFROM events\nWHERE event_type = 'purchase' AND event_date LIKE '2024-02%'\nGROUP BY event_date\nORDER BY event_date;`,
      solution: `WITH RECURSIVE days(d) AS (\n  SELECT '2024-02-01'\n  UNION ALL\n  SELECT DATE(d, '+1 day') FROM days WHERE d < '2024-02-29'\n),\np AS (\n  SELECT event_date, COUNT(*) AS n FROM events\n  WHERE event_type = 'purchase' GROUP BY event_date\n)\nSELECT days.d AS day, COALESCE(p.n, 0) AS purchases\nFROM days\nLEFT JOIN p ON p.event_date = days.d\nORDER BY day;`,
      ordered: true,
    },
  ],

  flashcards: [
    { q: "How do you group by month in SQLite and in Postgres?", a: "SQLite: `STRFTIME('%Y-%m', d)` (or `DATE(d, 'start of month')`). Postgres: `DATE_TRUNC('month', d)`." },
    { q: "Difference between two dates in days (SQLite)?", a: "`julianday(d2) - julianday(d1)`; in Postgres, subtract two `date` values." },
    { q: "How do you make days with zero activity appear?", a: "Generate a date series (recursive CTE, generate_series, or a date dimension) and LEFT JOIN the daily counts, with COALESCE(n, 0)." },
    { q: "Why prefer `>= start AND < end` for date filters?", a: "Half-open ranges never double count boundaries and stay correct when the column contains times." },
    { q: "Why mention time zones in a metric?", a: "Stored timestamps are usually UTC; local-day and UTC-day counts differ near midnight, so the number depends on which calendar you use." },
  ],

  cheatsheet: `WITH RECURSIVE days(d) AS (
  SELECT '2024-01-01'
  UNION ALL SELECT DATE(d, '+1 day') FROM days WHERE d < '2024-01-14'
)
SELECT d,
       STRFTIME('%Y-%m', d)              AS month,
       STRFTIME('%w', d)                 AS dow,
       DATE(d, '-6 days', 'weekday 1')   AS week_start,
       julianday(d) - julianday('2024-01-01') AS day_n,
       (SELECT COUNT(*) FROM orders o WHERE o.order_date = d) AS orders
FROM days;`,

  resources: [
    { group: "Reference", label: "SQLite date and time functions", href: "https://www.sqlite.org/lang_datefunc.html" },
    { group: "Reference", label: "Postgres date/time functions", href: "https://www.postgresql.org/docs/current/functions-datetime.html" },
    { group: "Practice", label: "Mode — SQL date format", href: "https://mode.com/sql-tutorial/sql-datetime-format/" },
  ],
};

export default lesson;
