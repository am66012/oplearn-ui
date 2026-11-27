import { Clock, Divide, Funnel, ListChecks, Rows, Scales } from "@phosphor-icons/react";

/**
 * Lesson: Anatomy of a metric — name, question, numerator, denominator, window, grain, filters, timezone, what it is not
 * Source checklist: AMJ/data-analyst/docs/07-metrics-and-kpis.md → "Anatomy of a metric — P0"
 */
const lesson = {
  id: "metrics-anatomy",
  phaseId: "da-metrics",
  lang: "sql",
  title: "Anatomy of a Metric",
  subtitle: "Define a number so two analysts get the same answer",
  minutes: 40,
  source: "AMJ/data-analyst/docs/07-metrics-and-kpis.md",
  why: ["“how would you measure X?” questions", "metric reviews", "dashboard definitions", "settling “whose number is right?”"],
  outcomes: [
    "Write a metric with all nine parts, including what it is **not**",
    "Show how the **denominator** and the **grain** change the answer",
    "Apply filters and exclusions explicitly",
    "Define DAU and checkout conversion in under two minutes",
  ],

  sections: [
    {
      id: "why",
      title: "Two analysts, two numbers",
      kicker: "Why definitions come first",
      icon: Scales,
      blocks: [
        { type: "p", text: "Ask two analysts for “2024 revenue” and you can get two different numbers — both computed correctly. One included orders whose customer doesn't exist in our customer table; the other didn't. Neither is wrong; the **definition** was missing." },
        { type: "sql", code: `SELECT\n  (SELECT SUM(amount) FROM orders\n    WHERE order_date >= '2024-01-01' AND order_date < '2025-01-01') AS revenue_all_orders,\n  (SELECT SUM(o.amount) FROM orders o JOIN customers c ON c.customer_id = o.customer_id\n    WHERE o.order_date >= '2024-01-01' AND o.order_date < '2025-01-01') AS revenue_known_customers;` },
        { type: "callout", tone: "interview", text: "“Why can two teams both be right and still disagree on revenue?” → Different definitions: gross vs net of refunds, booking date vs payment date, including or excluding test/internal accounts, different time zones, different currency conversion dates." },
      ],
    },
    {
      id: "template",
      title: "The nine-part template",
      kicker: "Write every important metric like this",
      icon: ListChecks,
      blocks: [
        {
          type: "table",
          head: ["Part", "Question to answer", "Example: checkout conversion"],
          rows: [
            ["**Name**", "What do we call it?", "Checkout conversion"],
            ["**Question**", "What decision does it inform?", "Is the checkout flow losing buyers?"],
            ["**Numerator**", "What is counted?", "distinct users with a successful order"],
            ["**Denominator**", "Who was eligible?", "distinct users who started checkout"],
            ["**Time window**", "Over what period?", "last 7 complete days"],
            ["**Grain**", "Per what?", "per user (not per session)"],
            ["**Filters**", "Who is excluded?", "employees, test accounts, fraud"],
            ["**Timezone**", "Which calendar?", "UTC days"],
            ["**What it is not**", "Common confusion?", "not orders ÷ sessions"],
          ],
        },
        { type: "callout", tone: "tip", text: "Say it as one sentence: *“Checkout conversion, last 7 days, UTC: distinct users with a successful order divided by distinct users who started checkout. Excludes employees. Not the same as orders / sessions.”*" },
      ],
    },
    {
      id: "denominator",
      title: "The denominator decides",
      kicker: "Who was eligible?",
      icon: Divide,
      blocks: [
        { type: "p", text: "Same numerator — purchasers — three different denominators. Each is a legitimate metric with a different meaning, so the name must say which one." },
        { type: "sql", code: `WITH u AS (\n  SELECT customer_id,\n         MAX(event_type = 'visit')       AS visited,\n         MAX(event_type = 'add_to_cart') AS carted,\n         MAX(event_type = 'purchase')    AS purchased\n  FROM events\n  GROUP BY customer_id\n)\nSELECT ROUND(100.0 * SUM(purchased) / (SELECT COUNT(*) FROM customers), 1)        AS of_all_customers,\n       ROUND(100.0 * SUM(purchased AND visited) / SUM(visited), 1)              AS of_visitors,\n       ROUND(100.0 * SUM(purchased AND carted) / SUM(carted), 1)                AS of_carters\nFROM u;` },
        {
          type: "predict",
          id: "denominator",
          lang: "sql",
          prompt: "100 users visit, 40 add to cart, 10 buy (all buyers carted). Which rate is **checkout conversion** in the template above?",
          options: ["10%", "25%", "40%", "4%"],
          answer: 1,
          explain: "Checkout conversion's denominator is users who **started checkout** (carted): 10 / 40 = **25%**. 10% is visit-to-purchase conversion; 40% is visit-to-cart.",
        },
      ],
    },
    {
      id: "grain",
      title: "Grain: per user or per event?",
      kicker: "Same data, different metric",
      icon: Rows,
      blocks: [
        { type: "p", text: "Counting **events** and counting **users** answer different questions. Heavy users generate many events, so event-based rates are dominated by them." },
        {
          type: "compare",
          lang: "sql",
          title: "Visit → purchase conversion",
          bad: { label: "Per event — weighted by heavy users", code: `SELECT ROUND(100.0 * SUM(event_type = 'purchase') / SUM(event_type = 'visit'), 1) AS purchases_per_100_visits\nFROM events;` },
          good: { label: "Per user — share of people who bought", code: `SELECT ROUND(100.0 * COUNT(DISTINCT CASE WHEN event_type = 'purchase' THEN customer_id END)\n             / COUNT(DISTINCT CASE WHEN event_type = 'visit' THEN customer_id END), 1) AS pct_visitors_who_bought\nFROM events;` },
          note: "Neither is wrong — but they're different metrics, and the name has to say which one it is.",
        },
        { type: "callout", tone: "interview", text: "“Define DAU.” → *Distinct users with at least one qualifying action on a calendar day, in a stated time zone, excluding bots/internal accounts.* Then say what counts as qualifying (app open? any event? a core action?)." },
      ],
    },
    {
      id: "filters",
      title: "Filters and exclusions",
      kicker: "Write them down",
      icon: Funnel,
      blocks: [
        { type: "p", text: "Exclusions belong **in the definition**, not in someone's head. Common ones: employees and test accounts, cancelled or refunded orders, fraud, bots, and records that fail a data-quality check (like our orphan orders)." },
        { type: "sql", code: `-- churn rate, but only for customers who were eligible to churn: tenure of at least 3 months\nSELECT COUNT(*) AS eligible,\n       SUM(churned) AS churned,\n       ROUND(100.0 * SUM(churned) / COUNT(*), 1) AS churn_pct\nFROM customers\nWHERE tenure_months >= 3;` },
        { type: "callout", tone: "warn", text: "A filter applied silently is a definition change. If you exclude something this week that you didn't last week, the trend line lies." },
      ],
    },
    {
      id: "window",
      title: "Time window and timezone",
      kicker: "Complete periods, stated clock",
      icon: Clock,
      blocks: [
        { type: "list", items: ["Use **complete** periods: “last 7 complete days” — today is still filling in.", "Prefer half-open ranges: `>= start AND < end`.", "State the timezone: UTC days and IST days give different daily counts.", "Rolling vs calendar: “last 30 days” moves daily; “November” doesn't."] },
        { type: "sql", code: `-- average DAU in December 2024 (calendar days, data's own date)\nWITH daily AS (\n  SELECT event_date, COUNT(DISTINCT customer_id) AS dau\n  FROM events\n  WHERE event_date >= '2024-12-01' AND event_date < '2025-01-01'\n  GROUP BY event_date\n)\nSELECT COUNT(*) AS days_with_activity, ROUND(AVG(dau), 1) AS avg_dau\nFROM daily;` },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["A rate without a stated denominator.", "Mixing per-event and per-user numbers in one table.", "Exclusions that live only in one analyst's query.", "Including today's partial data in a daily trend.", "Averaging DAU only over days that had activity (zero days vanish)."] },
      ],
    },
  ],

  exercises: [
    {
      id: "revenue_known",
      title: "Revenue, known customers only",
      level: "Easy",
      prompt: "Return 2024 revenue (`SUM(amount)`) **excluding** orders whose customer is not in `customers`.",
      hint: "Inner join orders to customers, then filter 2024.",
      starter: `SELECT SUM(amount)\nFROM orders\nWHERE order_date >= '2024-01-01' AND order_date < '2025-01-01';`,
      solution: `SELECT SUM(o.amount) AS revenue\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id\nWHERE o.order_date >= '2024-01-01' AND o.order_date < '2025-01-01';`,
    },
    {
      id: "eligible_churn",
      title: "Churn among eligible customers",
      level: "Easy",
      prompt: "Return the churn percentage (rounded to 1 decimal) among customers with **at least 3 months** of tenure.",
      hint: "`WHERE tenure_months >= 3` then `ROUND(100.0 * SUM(churned) / COUNT(*), 1)`.",
      starter: `SELECT ROUND(100.0 * SUM(churned) / COUNT(*), 1)\nFROM customers;`,
      solution: `SELECT ROUND(100.0 * SUM(churned) / COUNT(*), 1) AS churn_pct\nFROM customers\nWHERE tenure_months >= 3;`,
    },
    {
      id: "event_vs_user",
      title: "Per event vs per user",
      level: "Medium",
      prompt: "In one row return two numbers, each rounded to 1 decimal: purchases per 100 **visit events**, and the % of distinct **visitors** who purchased.",
      hint: "`100.0 * SUM(event_type = 'purchase') / SUM(event_type = 'visit')` and the `COUNT(DISTINCT CASE …)` version.",
      starter: `SELECT\nFROM events;`,
      solution: `SELECT ROUND(100.0 * SUM(event_type = 'purchase') / SUM(event_type = 'visit'), 1),\n       ROUND(100.0 * COUNT(DISTINCT CASE WHEN event_type = 'purchase' THEN customer_id END)\n             / COUNT(DISTINCT CASE WHEN event_type = 'visit' THEN customer_id END), 1)\nFROM events;`,
    },
    {
      id: "checkout_conversion",
      title: "Checkout conversion",
      level: "Medium",
      prompt: "Of the distinct customers who **added to cart**, what % also **purchased**? Round to 1 decimal.",
      hint: "Distinct carters left join distinct purchasers; count matches over all carters.",
      starter: `WITH carted AS (\n  SELECT DISTINCT customer_id FROM events WHERE event_type = 'add_to_cart'\n)\nSELECT COUNT(*)\nFROM carted;`,
      solution: `WITH carted AS (\n  SELECT DISTINCT customer_id FROM events WHERE event_type = 'add_to_cart'\n),\nbought AS (\n  SELECT DISTINCT customer_id FROM events WHERE event_type = 'purchase'\n)\nSELECT ROUND(100.0 * COUNT(b.customer_id) / COUNT(*), 1) AS checkout_conversion\nFROM carted c\nLEFT JOIN bought b ON b.customer_id = c.customer_id;`,
    },
    {
      id: "avg_dau_dec",
      title: "Average daily buyers, December",
      level: "Interview",
      prompt: "Return the average number of **distinct customers with a purchase** per day in December 2024, averaged over **all 31 days** (days with no purchase count as 0), rounded to 1 decimal.",
      hint: "`AVG` over the grouped days skips days with no purchases. Sum the daily distinct counts and divide by 31.0 — or generate the 31 days and left join.",
      starter: `WITH daily AS (
  SELECT event_date, COUNT(DISTINCT customer_id) AS buyers
  FROM events
  WHERE event_type = 'purchase' AND event_date LIKE '2024-12%'
  GROUP BY event_date
)
SELECT ROUND(AVG(buyers), 1)
FROM daily;`,
      solution: `WITH daily AS (
  SELECT event_date, COUNT(DISTINCT customer_id) AS buyers
  FROM events
  WHERE event_type = 'purchase' AND event_date LIKE '2024-12%'
  GROUP BY event_date
)
SELECT ROUND(SUM(buyers) / 31.0, 1) AS avg_daily_buyers
FROM daily;`,
    },
  ],

  flashcards: [
    { q: "What are the nine parts of a metric definition?", a: "Name, question it answers, numerator, denominator (who was eligible), time window, grain, filters/exclusions, timezone, and what it is not." },
    { q: "Define DAU.", a: "Distinct users with at least one qualifying action on a calendar day, in a stated timezone, excluding bots and internal accounts — and say what “qualifying” means." },
    { q: "Why can two teams disagree on revenue and both be right?", a: "They use different definitions: gross vs net, booking vs payment date, exclusions, timezone, currency conversion." },
    { q: "Per-event vs per-user conversion?", a: "Per-event rates are weighted toward heavy users; per-user rates give the share of people. Name which one you report." },
    { q: "Why use complete periods?", a: "The current day/week is still filling in, so it always looks like a drop. Report the last complete period." },
    { q: "Define checkout conversion.", a: "Distinct users with a successful order ÷ distinct users who started checkout, over a stated window and timezone, excluding employees/tests. Not orders ÷ sessions." },
  ],

  cheatsheet: `-- Checkout conversion · all of 2024 · per user · data's own dates
-- numerator: carted users who purchased · denominator: users who added to cart
-- excludes: nothing yet (state it!) · not: purchases / visits
WITH u AS (
  SELECT customer_id,
         MAX(event_type = 'add_to_cart') AS carted,
         MAX(event_type = 'purchase')    AS purchased
  FROM events
  WHERE event_date >= '2024-01-01' AND event_date < '2025-01-01'
  GROUP BY customer_id
)
SELECT SUM(carted) AS eligible,
       SUM(carted AND purchased) AS converted,
       ROUND(100.0 * SUM(carted AND purchased) / SUM(carted), 1) AS checkout_conversion
FROM u;`,

  resources: [
    { group: "Reading", label: "Amplitude — the North Star playbook", href: "https://amplitude.com/books/north-star" },
    { group: "Reading", label: "Lenny's Newsletter — what is good retention", href: "https://www.lennysnewsletter.com/p/what-is-good-retention-issue-29" },
    { group: "Practice", label: "Mode — analytics case studies", href: "https://mode.com/sql-tutorial/sql-business-analytics-training/" },
  ],
};

export default lesson;
