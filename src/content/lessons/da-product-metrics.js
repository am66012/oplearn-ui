import { ArrowsCounterClockwise, Compass, CurrencyInr, Pulse, ShoppingCart, Storefront } from "@phosphor-icons/react";

/**
 * Lesson: Product, SaaS & commerce metrics — AARRR, DAU/MAU, retention, churn, north star, MRR/ARR/NRR, GMV/AOV
 * Source checklist: AMJ/data-analyst/docs/07-metrics-and-kpis.md → "Product metrics — P0", "Marketplace, SaaS, and commerce — P1"
 */
const lesson = {
  id: "product-metrics",
  phaseId: "da-metrics",
  lang: "sql",
  title: "Product, SaaS & Commerce Metrics",
  subtitle: "DAU/MAU, retention, churn, MRR, GMV and AOV",
  minutes: 50,
  source: "AMJ/data-analyst/docs/07-metrics-and-kpis.md",
  why: ["product analyst interviews", "SaaS and e-commerce roles", "choosing a north star", "weekly business reviews"],
  outcomes: [
    "Use AARRR as a map of where a metric sits",
    "Compute stickiness, retention and both kinds of churn",
    "Tell a north star from input, leading from lagging metrics",
    "Compute MRR, ARPU, AOV and explain GMV vs revenue and NRR",
  ],

  sections: [
    {
      id: "aarrr",
      title: "AARRR and the north star",
      kicker: "A map, not a religion",
      icon: Compass,
      blocks: [
        {
          type: "table",
          head: ["Stage", "Question", "Example metric"],
          rows: [
            ["**Acquisition**", "Do people find us?", "signups by channel"],
            ["**Activation**", "Do they get the first value?", "% of signups who place a first order within 7 days"],
            ["**Retention**", "Do they come back?", "Day-30 retention, monthly churn"],
            ["**Referral**", "Do they bring others?", "invites sent per user, % of signups referred"],
            ["**Revenue**", "Do we make money?", "ARPU, MRR, AOV"],
          ],
        },
        { type: "p", text: "A **north star** metric captures the value customers get (e.g. *weekly orders delivered*) and moves slowly. **Input metrics** are the levers a team can move this month (delivery time, app crash rate, restaurant selection)." },
        {
          type: "table",
          head: ["Type", "Moves", "Example"],
          rows: [
            ["Leading", "early — predicts the future", "signups, activation rate, add-to-carts"],
            ["Lagging", "late — confirms the past", "revenue, annual churn, NPS"],
          ],
        },
        { type: "callout", tone: "interview", text: "“Is a higher session count always good?” → No. More sessions can mean people can't find what they need, or a bug forces restarts. Pair activity metrics with an **outcome** (orders, tasks completed) and a guardrail (errors, time to complete)." },
      ],
    },
    {
      id: "active",
      title: "Active users and stickiness",
      kicker: "DAU, WAU, MAU, DAU/MAU",
      icon: Pulse,
      blocks: [
        { type: "sql", code: `-- stickiness for December 2024: average DAU ÷ MAU\nWITH daily AS (\n  SELECT event_date, COUNT(DISTINCT customer_id) AS dau\n  FROM events WHERE event_date LIKE '2024-12%' GROUP BY event_date\n)\nSELECT ROUND(SUM(dau) / 31.0, 1)                                                 AS avg_dau,\n       (SELECT COUNT(DISTINCT customer_id) FROM events WHERE event_date LIKE '2024-12%') AS mau,\n       ROUND(100.0 * SUM(dau) / 31.0\n             / (SELECT COUNT(DISTINCT customer_id) FROM events WHERE event_date LIKE '2024-12%'), 1) AS stickiness_pct\nFROM daily;` },
        { type: "p", text: "DAU/MAU ≈ “on how many days of the month does a typical monthly user show up?” 50% is exceptional for a social app; a shopping site with purchase-driven visits will be far lower — and that's fine. Compare against your own category." },
        {
          type: "predict",
          id: "stickiness",
          lang: "sql",
          prompt: "An app has 1,000 MAU and an average DAU of 200. What is its stickiness?",
          options: ["5%", "20%", "200%", "Can't tell"],
          answer: 1,
          explain: "Stickiness = average DAU ÷ MAU = 200 / 1,000 = **20%** — a typical monthly user is active on about 6 days a month.",
        },
      ],
    },
    {
      id: "retention",
      title: "Retention and churn",
      kicker: "Cohorts, windows, logo vs revenue",
      icon: ArrowsCounterClockwise,
      blocks: [
        { type: "list", items: ["**Day-N retention**: of users who signed up on day 0, the share active on day N (or within a window around it).", "The **cohort** is fixed by signup date (or first use) — the denominator never changes as time passes.", "**Churn** needs an inactivity window (“no order in 60 days”) or a contract event (cancelled).", "**Logo churn** counts customers; **revenue churn** weights them by what they paid."] },
        { type: "sql", code: `-- logo churn vs revenue churn (monthly_fee as the revenue weight)\nSELECT ROUND(100.0 * SUM(churned) / COUNT(*), 1)                          AS logo_churn_pct,\n       ROUND(100.0 * SUM(churned * monthly_fee) / SUM(monthly_fee), 1)      AS revenue_churn_pct\nFROM customers;` },
        { type: "p", text: "Here revenue churn is **lower** than logo churn: the customers who leave tend to be on cheaper plans. That's good news a logo-only report would hide." },
        { type: "sql", code: `SELECT plan,\n       COUNT(*) AS customers,\n       ROUND(100.0 * AVG(churned), 1) AS churn_pct,\n       SUM(monthly_fee * (1 - churned)) AS remaining_mrr\nFROM customers\nGROUP BY plan\nORDER BY remaining_mrr DESC;` },
        { type: "callout", tone: "interview", text: "“Design a retention metric for a food-delivery app.” → Cohort by first order week; retained = placed ≥1 order in week N (4, 8, 12). Report a curve, not one number; exclude test/employee accounts; watch that promos don't inflate early weeks." },
      ],
    },
    {
      id: "saas",
      title: "SaaS metrics",
      kicker: "MRR, ARR, ARPU, NRR",
      icon: CurrencyInr,
      blocks: [
        {
          type: "table",
          head: ["Metric", "Definition"],
          rows: [
            ["**MRR**", "monthly recurring revenue of active subscriptions"],
            ["**ARR**", "MRR × 12 (annualized run-rate)"],
            ["**ARPU**", "MRR ÷ active customers"],
            ["**Logo churn**", "customers lost ÷ customers at period start"],
            ["**NRR**", "(start MRR + expansion − contraction − churned MRR) ÷ start MRR, for the same cohort"],
          ],
        },
        { type: "sql", code: `SELECT COUNT(*)                                AS active_customers,\n       SUM(monthly_fee)                        AS mrr,\n       SUM(monthly_fee) * 12                   AS arr,\n       ROUND(1.0 * SUM(monthly_fee) / COUNT(*), 1) AS arpu\nFROM customers\nWHERE churned = 0;` },
        { type: "callout", tone: "info", text: "**NRR above 100% with positive logo churn** is normal for strong B2B SaaS: the customers who stay **upgrade** (expansion) by more than the MRR lost from those who leave." },
      ],
    },
    {
      id: "commerce",
      title: "Commerce and marketplace metrics",
      kicker: "GMV, revenue, AOV, repeat rate",
      icon: Storefront,
      blocks: [
        {
          type: "table",
          head: ["Metric", "Definition"],
          rows: [
            ["**GMV**", "total value of goods sold through the platform"],
            ["**Net revenue**", "what the company keeps: commission/fees, after refunds and discounts"],
            ["**Take rate**", "net revenue ÷ GMV"],
            ["**AOV**", "revenue (or GMV) ÷ orders"],
            ["**Repeat purchase rate**", "customers with 2+ orders ÷ customers with 1+ orders"],
            ["**Refund rate**", "refunded orders (or value) ÷ orders (or value)"],
          ],
        },
        { type: "sql", code: `SELECT category,\n       COUNT(*)              AS orders,\n       SUM(amount)           AS gmv,\n       ROUND(AVG(amount), 0) AS aov\nFROM orders\nWHERE order_date >= '2024-01-01' AND order_date < '2025-01-01'\nGROUP BY category\nORDER BY gmv DESC;` },
        { type: "callout", tone: "interview", text: "“GMV vs revenue for a marketplace?” → GMV is everything buyers paid; revenue is the platform's cut (take rate) after refunds and incentives. GMV can grow while revenue shrinks if discounts or a lower take rate pay for the growth." },
      ],
    },
    {
      id: "ads",
      title: "Ads metrics and vanity counts",
      kicker: "When up isn't good",
      icon: ShoppingCart,
      blocks: [
        {
          type: "table",
          head: ["Metric", "Definition"],
          rows: [["Impressions", "times an ad was shown"], ["CTR", "clicks ÷ impressions"], ["CPC", "spend ÷ clicks"], ["Conversion rate", "conversions ÷ clicks"], ["CPA / ROAS", "spend ÷ conversions · revenue ÷ spend"]],
        },
        { type: "p", text: "**CTR can rise while profit falls** — clickbait creatives attract curious clicks that don't buy. Judge ads on cost per acquisition and return on ad spend, not CTR alone." },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Vanity counts (total signups ever, page views) with no outcome attached.", "Logo churn reported without revenue churn (or vice versa).", "GMV presented as revenue.", "A retention denominator that changes over time (not a fixed cohort).", "Comparing stickiness across very different product categories."] },
      ],
    },
  ],

  exercises: [
    {
      id: "mrr",
      title: "MRR",
      level: "Easy",
      prompt: "Return the current MRR: the sum of `monthly_fee` over customers who have **not** churned.",
      hint: "`SUM(monthly_fee) WHERE churned = 0`",
      starter: `SELECT SUM(monthly_fee)\nFROM customers;`,
      solution: `SELECT SUM(monthly_fee) AS mrr\nFROM customers\nWHERE churned = 0;`,
    },
    {
      id: "arpu",
      title: "ARPU",
      level: "Easy",
      prompt: "Return the average revenue per **active** customer (MRR ÷ active customers), rounded to 1 decimal.",
      hint: "`ROUND(1.0 * SUM(monthly_fee) / COUNT(*), 1)` with `churned = 0`.",
      starter: `SELECT ROUND(AVG(monthly_fee), 1)\nFROM customers;`,
      solution: `SELECT ROUND(1.0 * SUM(monthly_fee) / COUNT(*), 1) AS arpu\nFROM customers\nWHERE churned = 0;`,
    },
    {
      id: "logo_vs_revenue",
      title: "Logo vs revenue churn",
      level: "Medium",
      prompt: "In one row return logo churn % and revenue churn % (churned customers' fees ÷ all fees), each rounded to 1 decimal.",
      hint: "`100.0 * SUM(churned) / COUNT(*)` and `100.0 * SUM(churned * monthly_fee) / SUM(monthly_fee)`.",
      starter: `SELECT ROUND(100.0 * SUM(churned) / COUNT(*), 1)\nFROM customers;`,
      solution: `SELECT ROUND(100.0 * SUM(churned) / COUNT(*), 1) AS logo_churn,\n       ROUND(100.0 * SUM(churned * monthly_fee) / SUM(monthly_fee), 1) AS revenue_churn\nFROM customers;`,
    },
    {
      id: "aov_by_category",
      title: "AOV by category, 2024",
      level: "Medium",
      prompt: "Return each `category` and its average order value in 2024, rounded to a whole number.",
      hint: "`ROUND(AVG(amount), 0)` grouped by category, 2024 only.",
      starter: `SELECT category, AVG(amount)\nFROM orders\nGROUP BY category;`,
      solution: `SELECT category, ROUND(AVG(amount), 0) AS aov\nFROM orders\nWHERE order_date >= '2024-01-01' AND order_date < '2025-01-01'\nGROUP BY category;`,
    },
    {
      id: "mrr_share",
      title: "MRR share by plan",
      level: "Interview",
      prompt: "For active customers, return each `plan` and its share of total MRR in %, rounded to 1 decimal.",
      hint: "`100.0 * SUM(monthly_fee) / SUM(SUM(monthly_fee)) OVER ()` — or divide by a subquery total.",
      starter: `SELECT plan, SUM(monthly_fee)\nFROM customers\nWHERE churned = 0\nGROUP BY plan;`,
      solution: `SELECT plan, ROUND(100.0 * SUM(monthly_fee) / SUM(SUM(monthly_fee)) OVER (), 1) AS mrr_share\nFROM customers\nWHERE churned = 0\nGROUP BY plan;`,
    },
    {
      id: "stickiness_dec",
      title: "Stickiness, December",
      level: "Interview",
      prompt: "Return December 2024 stickiness: average DAU over all 31 days ÷ December MAU, as a % rounded to 1 decimal.",
      hint: "Daily distinct counts summed ÷ 31.0, divided by the distinct customers active in December.",
      starter: `SELECT COUNT(DISTINCT customer_id)\nFROM events\nWHERE event_date LIKE '2024-12%';`,
      solution: `WITH daily AS (\n  SELECT event_date, COUNT(DISTINCT customer_id) AS dau\n  FROM events WHERE event_date LIKE '2024-12%' GROUP BY event_date\n)\nSELECT ROUND(100.0 * SUM(dau) / 31.0\n       / (SELECT COUNT(DISTINCT customer_id) FROM events WHERE event_date LIKE '2024-12%'), 1)\nFROM daily;`,
    },
  ],

  flashcards: [
    { q: "What is AARRR?", a: "Acquisition, Activation, Retention, Referral, Revenue — a map of the customer lifecycle to place metrics on, not a rule." },
    { q: "North star vs input metric?", a: "The north star reflects customer value and moves slowly; input metrics are levers a team can change this month that should drive it." },
    { q: "Logo churn vs revenue churn?", a: "Logo churn counts customers lost; revenue churn weights them by revenue. They diverge when churners are on cheaper (or pricier) plans." },
    { q: "Why can NRR exceed 100% with positive churn?", a: "Expansion revenue from customers who stay (upgrades, more seats) outweighs the revenue lost from those who churn." },
    { q: "GMV vs revenue for a marketplace?", a: "GMV is the total value transacted; revenue is the platform's take after refunds and incentives. Take rate = revenue ÷ GMV." },
    { q: "What does DAU/MAU tell you?", a: "Stickiness — roughly the share of days in a month a typical monthly user is active. Compare only within a product category." },
  ],

  cheatsheet: `SELECT plan,
       COUNT(*)                                             AS customers,
       SUM(churned)                                         AS churned,
       ROUND(100.0 * AVG(churned), 1)                       AS logo_churn_pct,
       ROUND(100.0 * SUM(churned * monthly_fee) / SUM(monthly_fee), 1) AS revenue_churn_pct,
       SUM(monthly_fee * (1 - churned))                     AS mrr,
       SUM(monthly_fee * (1 - churned)) * 12                AS arr,
       ROUND(1.0 * SUM(monthly_fee * (1 - churned)) / NULLIF(SUM(1 - churned), 0), 1) AS arpu
FROM customers
GROUP BY plan
ORDER BY mrr DESC;`,

  resources: [
    { group: "Reading", label: "a16z — 16 startup metrics", href: "https://a16z.com/16-startup-metrics/" },
    { group: "Reading", label: "Amplitude — the North Star playbook", href: "https://amplitude.com/books/north-star" },
    { group: "Reading", label: "Lenny's Newsletter — what is good retention", href: "https://www.lennysnewsletter.com/p/what-is-good-retention-issue-29" },
  ],
};

export default lesson;
