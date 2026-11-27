import { Briefcase, Database, Lightbulb, ListChecks, Path, Ruler } from "@phosphor-icons/react";

/**
 * Lesson: The data analyst role — titles, work products, the analyst loop, first queries
 * Source checklist: AMJ/data-analyst/docs/01-role-and-setup.md
 * Database: SQLite in the browser, built from public/data (see src/lib/sql-schema.js)
 */
const lesson = {
  id: "analyst-role",
  phaseId: "da-role",
  lang: "sql",
  title: "The Data Analyst Role",
  subtitle: "What the job is, what you deliver, and your first queries",
  minutes: 30,
  source: "AMJ/data-analyst/docs/01-role-and-setup.md",
  why: ["knowing the job you interview for", "answering “why analytics?”", "every stakeholder request", "the rest of this path"],
  outcomes: [
    "Tell a **Data Analyst** apart from a Business Analyst and an Analytics Engineer",
    "Name the five work products analysts ship",
    "State the analyst loop: question → data → analysis → decision",
    "Run your first queries against the practice database",
  ],

  sections: [
    {
      id: "titles",
      title: "Three titles you will see",
      kicker: "Read the job post, not the title",
      icon: Briefcase,
      blocks: [
        { type: "p", text: "Job posts reuse the same words for different jobs. Before you prepare, know which one you are aiming at. This path targets **Data Analyst**, with enough SQL modeling to talk comfortably with analytics engineers." },
        {
          type: "table",
          head: ["Title", "Day to day", "Main tools"],
          rows: [
            ["**Data Analyst**", "Answers business questions with data; owns metrics, dashboards and deep dives", "SQL, Excel, Python/pandas, a BI tool"],
            ["Business Analyst", "Requirements, processes and stakeholder alignment; less hands-on querying", "Docs, Excel, process diagrams"],
            ["Analytics Engineer", "Builds clean, tested data models that analysts query", "SQL at scale, dbt, version control"],
          ],
        },
        { type: "callout", tone: "tip", text: "Read 10 real job posts (product, finance, marketing, ops) and tally the repeated skills. You will almost always see **SQL** first, then a spreadsheet tool, a BI tool, and “communicate insights to stakeholders”." },
      ],
    },
    {
      id: "deliverables",
      title: "What an analyst delivers",
      kicker: "Five work products",
      icon: ListChecks,
      blocks: [
        {
          type: "table",
          head: ["Work product", "What it is", "Typical ask"],
          rows: [
            ["Ad-hoc query", "A one-off number or list", "“How many pro customers churned last month?”"],
            ["Weekly metric review", "The same KPIs every week, with commentary on what moved", "“Why is conversion down 4%?”"],
            ["Dashboard", "A self-serve view people check repeatedly", "“I want to see signups by channel daily.”"],
            ["Experiment readout", "Did the A/B test win, by how much, and how sure are we", "“Should we ship the new checkout?”"],
            ["Deep dive", "A written investigation with a recommendation", "“Who churns, and what can we do about it?”"],
          ],
        },
        { type: "callout", tone: "interview", text: "“Dashboard or one-off analysis?” → If the same question will be asked **repeatedly** by people who can read it themselves, build a dashboard. If it is a single decision, or the answer needs explanation and caveats, write an analysis." },
      ],
    },
    {
      id: "loop",
      title: "The analyst loop",
      kicker: "Question → data → analysis → decision",
      icon: Path,
      blocks: [
        {
          type: "list",
          ordered: true,
          items: [
            "**Question** — restate the ask as something measurable, and agree on it. “Is the app doing well?” becomes “Did weekly active customers grow in Q4 vs Q3?”",
            "**Data** — find the tables, check the grain (one row per what?), and check quality: duplicates, nulls, date range.",
            "**Analysis** — query, aggregate, compare, chart. Sanity-check every number against something you already know.",
            "**Decision** — say what the number means and what to do. 5–8 sentences, not only a chart.",
          ],
        },
        { type: "callout", tone: "info", text: "A backend engineer ships a working system; an analyst ships a **decision someone can act on**. The SQL is a means, not the deliverable." },
      ],
    },
    {
      id: "database",
      title: "Meet the practice database",
      kicker: "Three tables, running in your browser",
      icon: Database,
      blocks: [
        { type: "p", text: "Every SQL lesson in this path uses the same small database — a subscription business with customers, their orders, and website events. It runs on **SQLite inside your browser**, so nothing to install. Browse the tables and preview a few rows:" },
        { type: "schema" },
        { type: "p", text: "Press **Run** to execute a query. Edit it and run again — you can't break anything (the database is read-only)." },
        { type: "sql", code: `SELECT customer_id, signup_date, city, plan, monthly_fee\nFROM customers\nLIMIT 5;` },
        { type: "sql", code: `-- how big is each table?\nSELECT 'customers' AS table_name, COUNT(*) AS row_count FROM customers\nUNION ALL\nSELECT 'orders', COUNT(*) FROM orders\nUNION ALL\nSELECT 'events', COUNT(*) FROM events;` },
        { type: "callout", tone: "tip", text: "The first thing to learn about any table is its **grain** — what one row represents. `customers`: one row per customer. `orders`: one row per order. `events`: one row per event. Most wrong numbers come from forgetting this." },
      ],
    },
    {
      id: "definitions",
      title: "Every number needs a definition",
      kicker: "Definition, filter, time window",
      icon: Ruler,
      blocks: [
        { type: "p", text: "“How many orders do we have?” has several right answers. A good analyst states **what is counted**, **which rows are included**, and **over what period**." },
        { type: "sql", code: `-- All orders ever\nSELECT COUNT(*) AS orders_all_time FROM orders;` },
        { type: "sql", code: `-- Orders in 2024 only (dates are stored as 'YYYY-MM-DD' text, so text comparison works)\nSELECT COUNT(*) AS orders_2024\nFROM orders\nWHERE order_date >= '2024-01-01' AND order_date < '2025-01-01';` },
        {
          type: "predict",
          id: "count-window",
          lang: "sql",
          prompt: "A stakeholder asks for “revenue last year”. Which part of this query is the **time window**?",
          code: `SELECT SUM(amount) AS revenue\nFROM orders\nWHERE order_date >= '2024-01-01'\n  AND order_date <  '2025-01-01';`,
          options: ["SUM(amount)", "FROM orders", "The WHERE clause", "There is none"],
          answer: 2,
          explain: "`SUM(amount)` is the **definition** (revenue = sum of order amounts), and the `WHERE` clause sets the **time window**. Writing the end as `< '2025-01-01'` (not `<= '2024-12-31'`) keeps it correct even if timestamps had times.",
        },
      ],
    },
    {
      id: "practice",
      title: "How you'll practice",
      kicker: "Habits that compound",
      icon: Lightbulb,
      blocks: [
        {
          type: "list",
          items: [
            "**SQL four times a week** in focused sessions; start timing yourself after week 3.",
            "**One written insight per analysis** — 5–8 sentences that a manager could forward.",
            "**Keep a metric notebook** — every metric you meet, with its definition, filters and window.",
            "**Tools to have ready:** Excel or Google Sheets, Power BI Desktop (free on Windows), and a Kaggle account for datasets.",
          ],
        },
        { type: "callout", tone: "interview", text: "“Which tool for what?” → SQL or pandas for **exploration**, a BI dashboard for a **recurring report**, and a short written doc for a **one-off decision**." },
      ],
    },
  ],

  exercises: [
    {
      id: "total_customers",
      title: "Count the customers",
      level: "Easy",
      prompt: "Return the number of rows in `customers` — one column, one row.",
      hint: "`SELECT COUNT(*) FROM customers;`",
      starter: `-- how many customers are there?\nSELECT\nFROM customers;`,
      solution: `SELECT COUNT(*) AS customers FROM customers;`,
    },
    {
      id: "plans",
      title: "Which plans exist?",
      level: "Easy",
      prompt: "Return each distinct value of `plan` in `customers`, one per row.",
      hint: "`SELECT DISTINCT plan FROM customers;`",
      starter: `SELECT plan\nFROM customers;`,
      solution: `SELECT DISTINCT plan FROM customers;`,
    },
    {
      id: "orders_2024",
      title: "Orders in 2024",
      level: "Easy",
      prompt: "Count the orders placed in calendar year **2024**.",
      hint: "Filter with `order_date >= '2024-01-01' AND order_date < '2025-01-01'`.",
      starter: `SELECT COUNT(*)\nFROM orders;`,
      solution: `SELECT COUNT(*) AS orders_2024\nFROM orders\nWHERE order_date >= '2024-01-01' AND order_date < '2025-01-01';`,
    },
    {
      id: "revenue_2024",
      title: "Revenue in 2024",
      level: "Medium",
      prompt: "Return the total `amount` of all orders placed in 2024 (revenue = sum of amounts, not a count of rows).",
      hint: "`SUM(amount)` with the same date filter as before.",
      starter: `SELECT\nFROM orders\nWHERE order_date >= '2024-01-01' AND order_date < '2025-01-01';`,
      solution: `SELECT SUM(amount) AS revenue_2024\nFROM orders\nWHERE order_date >= '2024-01-01' AND order_date < '2025-01-01';`,
    },
    {
      id: "churn_pct",
      title: "Churn rate",
      level: "Interview",
      prompt: "Return the percentage of customers who churned (`churned = 1`), **rounded to 1 decimal**, e.g. `23.5`.",
      hint: "`churned` is 0/1, so its average is the churn share. Multiply by 100 and `ROUND(…, 1)`.",
      starter: `SELECT\nFROM customers;`,
      solution: `SELECT ROUND(AVG(churned) * 100, 1) AS churn_pct FROM customers;`,
    },
  ],

  flashcards: [
    { q: "What does a data analyst deliver that a backend engineer does not?", a: "Decisions backed by numbers — metric reviews, dashboards, experiment readouts and deep dives with a recommendation. The engineer ships the system; the analyst explains what it is doing and what to change." },
    { q: "Dashboard or one-off analysis?", a: "A dashboard when the same question recurs and people can read the answer themselves; a written analysis for a single decision or when the answer needs context and caveats." },
    { q: "What is the analyst loop?", a: "Question → data → analysis → decision: make the ask measurable, find and check the data, analyze and sanity-check, then recommend an action." },
    { q: "Data Analyst vs Analytics Engineer?", a: "Analysts answer business questions with data; analytics engineers build the clean, tested models (often in dbt) that analysts query." },
    { q: "What three things does every metric need?", a: "A definition (what is counted), filters (which rows), and a time window — plus the time zone when it matters." },
    { q: "What is a table's grain?", a: "What one row represents — one per customer, per order, per event. Knowing it prevents double counting after joins." },
  ],

  cheatsheet: `-- one metric = definition + filter + time window
SELECT COUNT(*)                    AS orders,      -- definition: what is counted
       SUM(amount)                 AS revenue,
       COUNT(DISTINCT customer_id) AS buyers
FROM orders                                       -- grain: one row per order
WHERE category <> 'Grocery'                       -- filter: which rows
  AND order_date >= '2024-01-01'                  -- window: inclusive start
  AND order_date <  '2025-01-01';                 --         exclusive end`,

  resources: [
    { group: "Practice", label: "Mode SQL tutorial", href: "https://mode.com/sql-tutorial/" },
    { group: "Practice", label: "SQLBolt — interactive lessons", href: "https://sqlbolt.com/" },
    { group: "Tools", label: "Power BI Desktop (free)", href: "https://www.microsoft.com/power-platform/products/power-bi/desktop" },
  ],
};

export default lesson;
