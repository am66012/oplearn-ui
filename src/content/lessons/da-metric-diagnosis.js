import { CalendarBlank, ChartPieSlice, Divide, ListNumbers, MagnifyingGlass, Stethoscope } from "@phosphor-icons/react";

/**
 * Lesson: Diagnosing a metric move — the diagnostic order, volume vs rate, segment slicing, mix shift, period comparisons
 * Source checklist: AMJ/data-analyst/docs/07-metrics-and-kpis.md → "Comparing periods — P0", "Diagnosing a metric move — P0"
 */
const MONTHS = `WITH m AS (\n  SELECT STRFTIME('%Y-%m', event_date) AS month,\n         COUNT(DISTINCT CASE WHEN event_type = 'visit'    THEN customer_id END) AS visitors,\n         COUNT(DISTINCT CASE WHEN event_type = 'purchase' THEN customer_id END) AS buyers\n  FROM events\n  GROUP BY month\n)\n`;
const MIX = `WITH t(segment, period, visitors, buyers) AS (VALUES\n  ('mobile',  'before', 200,  20), ('desktop', 'before', 800, 240),\n  ('mobile',  'after',  800,  96), ('desktop', 'after',  200,  64)\n)\n`;

const lesson = {
  id: "metric-diagnosis",
  phaseId: "da-metrics",
  lang: "sql",
  title: "Diagnosing a Metric Move",
  subtitle: "The number moved — find out why, in the right order",
  minutes: 50,
  source: "AMJ/data-analyst/docs/07-metrics-and-kpis.md",
  why: ["“DAU dropped 8% — why?” case questions", "weekly metric reviews", "incident triage", "not chasing fake drops"],
  outcomes: [
    "Follow a default diagnostic order before telling a story",
    "Split a ratio into numerator and denominator moves",
    "Slice by segment and spot a **mix shift**",
    "Compare periods fairly: WoW, same weekday, YoY, normalized",
  ],

  sections: [
    {
      id: "order",
      title: "The diagnostic order",
      kicker: "Data first, story last",
      icon: Stethoscope,
      blocks: [
        {
          type: "list",
          ordered: true,
          items: [
            "**Confirm the definition and the pipeline.** Did tracking break, a filter change, a job fail, or the day not finish loading?",
            "**Volume vs rate.** Did the count move, the rate, or both? Which part of the ratio moved?",
            "**Slice by segment.** Platform, country, channel, new vs returning, plan. Is the move everywhere or in one slice?",
            "**Walk the funnel.** Which step lost people?",
            "**Check a guardrail.** Errors, latency, refunds, support tickets — did something break alongside?",
            "**Only then tell a product story** — a release, a campaign ending, seasonality, a competitor.",
          ],
        },
        { type: "callout", tone: "interview", text: "“DAU dropped 8% yesterday. What do you check first?” → Is it real: was yesterday's data fully loaded, did event tracking change, is it a weekday effect (compare to the same weekday last week)? Then slice by platform/app version/country before guessing causes." },
      ],
    },
    {
      id: "ratio",
      title: "Volume vs rate",
      kicker: "Which side of the ratio moved?",
      icon: Divide,
      blocks: [
        { type: "p", text: "A ratio can move because the **numerator** moved, the **denominator** moved, or both. Always show the parts next to the rate." },
        { type: "sql", code: `${MONTHS}SELECT month, visitors, buyers,\n       ROUND(100.0 * buyers / visitors, 1) AS conversion_pct,\n       visitors - LAG(visitors) OVER (ORDER BY month) AS visitors_change,\n       buyers   - LAG(buyers)   OVER (ORDER BY month) AS buyers_change\nFROM m\nORDER BY month;` },
        {
          type: "predict",
          id: "ratio-move",
          lang: "sql",
          prompt: "Conversion went from 10% (100 / 1,000) to 8% (100 / 1,250). What happened?",
          options: ["Fewer people bought", "More visitors came, buyers stayed flat", "The checkout broke", "Nothing — it's noise"],
          answer: 1,
          explain: "Buyers are flat at 100; the **denominator** grew from 1,000 to 1,250. Often a traffic campaign bringing lower-intent visitors — not a broken checkout. Volume tells you which story to look into.",
        },
        { type: "callout", tone: "tip", text: "“Conversion is flat and revenue is up — where do you look?” → Revenue = buyers × orders per buyer × average order value. If conversion is flat, look at **traffic volume**, **order frequency** and **AOV** (price changes, mix of categories)." },
      ],
    },
    {
      id: "slice",
      title: "Slice by segment",
      kicker: "Everywhere, or one place?",
      icon: MagnifyingGlass,
      blocks: [
        { type: "p", text: "Put the periods side by side per segment. A move concentrated in one slice points to a specific cause (one channel, one platform); a uniform move points to something global (seasonality, pricing, tracking)." },
        { type: "sql", code: `SELECT source,\n       COUNT(DISTINCT CASE WHEN event_date LIKE '2024-11%' AND event_type = 'purchase' THEN customer_id END) AS buyers_nov,\n       COUNT(DISTINCT CASE WHEN event_date LIKE '2024-12%' AND event_type = 'purchase' THEN customer_id END) AS buyers_dec\nFROM events\nGROUP BY source\nORDER BY source;` },
        { type: "callout", tone: "warn", text: "Small segments swing wildly by chance. Look at **absolute** contributions to the total change, not only the % change of each slice." },
      ],
    },
    {
      id: "mix",
      title: "Mix shift",
      kicker: "Every segment up, total down",
      icon: ChartPieSlice,
      blocks: [
        { type: "p", text: "An average can change because the **composition** changed, even when every segment stayed the same — or moved the other way (Simpson's paradox). Here mobile converts worse than desktop, and traffic shifted to mobile:" },
        { type: "sql", code: `${MIX}SELECT period, segment, visitors, ROUND(100.0 * buyers / visitors, 1) AS conversion_pct\nFROM t\nORDER BY segment, period DESC;` },
        {
          type: "predict",
          id: "mix-pooled",
          lang: "sql",
          prompt: "Both segments **improved** (mobile 10% → 12%, desktop 30% → 32%). What is the pooled conversion before → after?",
          code: `${MIX}SELECT period, ROUND(100.0 * SUM(buyers) / SUM(visitors), 1) AS pooled_pct\nFROM t GROUP BY period;`,
          options: ["26% → 28%", "26% → 16%", "20% → 22%", "16% → 26%"],
          answer: 1,
          explain: "Before: (20 + 240) / 1,000 = **26%**. After: (96 + 64) / 1,000 = **16%**. Traffic moved to the lower-converting mobile segment, so the total fell even though each segment improved.",
        },
        { type: "callout", tone: "interview", text: "When the total moves, check whether the **mix** of segments changed before concluding the product got worse. Report both: within-segment rates and the shift in mix." },
      ],
    },
    {
      id: "periods",
      title: "Comparing periods",
      kicker: "WoW, same weekday, YoY, normalized",
      icon: CalendarBlank,
      blocks: [
        {
          type: "table",
          head: ["Comparison", "Use when"],
          rows: [
            ["Day over day", "rarely — weekday patterns dominate"],
            ["Same weekday last week", "daily metrics with a weekly cycle"],
            ["Week over week", "smoothing daily noise"],
            ["Year over year", "strong seasonality (festivals, holidays, sales)"],
            ["Normalized (per user, per 1,000 sessions)", "when the base itself grew"],
          ],
        },
        { type: "sql", code: `-- year over year by month: line the months up\nSELECT STRFTIME('%m', order_date) AS month,\n       SUM(CASE WHEN order_date LIKE '2023%' THEN amount ELSE 0 END) AS rev_2023,\n       SUM(CASE WHEN order_date LIKE '2024%' THEN amount ELSE 0 END) AS rev_2024\nFROM orders\nWHERE order_date >= '2023-01-01'\nGROUP BY month\nORDER BY month;` },
        { type: "sql", code: `-- normalize: revenue per buyer separates "more buyers" from "buyers spending more"\nSELECT STRFTIME('%Y', order_date) AS year,\n       COUNT(DISTINCT customer_id) AS buyers,\n       SUM(amount) AS revenue,\n       ROUND(1.0 * SUM(amount) / COUNT(DISTINCT customer_id), 0) AS revenue_per_buyer\nFROM orders\nGROUP BY year\nORDER BY year;` },
      ],
    },
    {
      id: "writeup",
      title: "Writing it up",
      kicker: "Answer, evidence, next step",
      icon: ListNumbers,
      blocks: [
        { type: "list", items: ["**Lead with the answer**: “Conversion fell 2 points because paid traffic doubled; buyers were flat.”", "**Show the evidence**: the parts of the ratio, the slice where it moved.", "**Rule things out**: “Tracking and pipeline checked; no change in other channels.”", "**Recommend**: what to do, or what to measure next, and who owns it."] },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Telling a product story before checking the pipeline.", "Reporting a rate without its numerator and denominator.", "Comparing a Monday to a Sunday.", "Missing a mix shift behind a pooled average.", "Over-reading % swings in tiny segments."] },
      ],
    },
  ],

  exercises: [
    {
      id: "rate_parts",
      title: "Show the parts",
      level: "Easy",
      prompt: "For November and December 2024, return month (`'YYYY-MM'`), distinct visitors, distinct buyers, and conversion % (1 decimal), ordered by month. **Order matters.**",
      hint: "Monthly CTE with conditional `COUNT(DISTINCT …)`, filter to the two months.",
      starter: `${MONTHS}SELECT month, ROUND(100.0 * buyers / visitors, 1)\nFROM m\nORDER BY month;`,
      solution: `${MONTHS}SELECT month, visitors, buyers, ROUND(100.0 * buyers / visitors, 1) AS conversion_pct\nFROM m\nWHERE month IN ('2024-11', '2024-12')\nORDER BY month;`,
      ordered: true,
    },
    {
      id: "source_slice",
      title: "Slice by source",
      level: "Medium",
      prompt: "Return each `source` with distinct buyers in November 2024 and in December 2024 (two columns).",
      hint: "`COUNT(DISTINCT CASE WHEN event_date LIKE '2024-11%' AND event_type = 'purchase' THEN customer_id END)` and the December version.",
      starter: `SELECT source, COUNT(*)\nFROM events\nWHERE event_type = 'purchase'\nGROUP BY source;`,
      solution: `SELECT source,\n       COUNT(DISTINCT CASE WHEN event_date LIKE '2024-11%' AND event_type = 'purchase' THEN customer_id END),\n       COUNT(DISTINCT CASE WHEN event_date LIKE '2024-12%' AND event_type = 'purchase' THEN customer_id END)\nFROM events\nGROUP BY source;`,
    },
    {
      id: "yoy",
      title: "Year over year",
      level: "Medium",
      prompt: "Return month number (`'01'`–`'12'`), 2023 revenue and 2024 revenue for that month, ordered by month. **Order matters.**",
      hint: "`STRFTIME('%m', order_date)` with two conditional sums.",
      starter: `SELECT STRFTIME('%m', order_date) AS month, SUM(amount)\nFROM orders\nGROUP BY month;`,
      solution: `SELECT STRFTIME('%m', order_date) AS month,\n       SUM(CASE WHEN order_date LIKE '2023%' THEN amount ELSE 0 END) AS rev_2023,\n       SUM(CASE WHEN order_date LIKE '2024%' THEN amount ELSE 0 END) AS rev_2024\nFROM orders\nWHERE order_date >= '2023-01-01' AND order_date < '2025-01-01'\nGROUP BY month\nORDER BY month;`,
      ordered: true,
    },
    {
      id: "plan_mix",
      title: "Plan mix by signup year",
      level: "Interview",
      prompt: "For each signup year and `plan`, return year, plan, and that plan's **share of the year's signups** in %, rounded to 1 decimal.",
      hint: "Group by year and plan; divide `COUNT(*)` by `SUM(COUNT(*)) OVER (PARTITION BY year)`.",
      starter: `SELECT STRFTIME('%Y', signup_date) AS year, plan, COUNT(*)\nFROM customers\nGROUP BY year, plan;`,
      solution: `SELECT STRFTIME('%Y', signup_date) AS year, plan,\n       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (PARTITION BY STRFTIME('%Y', signup_date)), 1) AS share\nFROM customers\nGROUP BY year, plan;`,
    },
    {
      id: "per_buyer",
      title: "Normalize per buyer",
      level: "Interview",
      prompt: "For each order year, return year, distinct buyers, and revenue per buyer rounded to a whole number.",
      hint: "`ROUND(1.0 * SUM(amount) / COUNT(DISTINCT customer_id), 0)` grouped by `STRFTIME('%Y', order_date)`.",
      starter: `SELECT STRFTIME('%Y', order_date) AS year, SUM(amount)\nFROM orders\nGROUP BY year;`,
      solution: `SELECT STRFTIME('%Y', order_date) AS year,\n       COUNT(DISTINCT customer_id) AS buyers,\n       ROUND(1.0 * SUM(amount) / COUNT(DISTINCT customer_id), 0) AS revenue_per_buyer\nFROM orders\nGROUP BY year;`,
    },
  ],

  flashcards: [
    { q: "DAU dropped 8% yesterday. What do you check first?", a: "Whether it's real: data fully loaded, tracking/definition unchanged, same weekday last week. Then slice by platform, version, country, new vs returning before forming a story." },
    { q: "What's the default order for diagnosing a metric move?", a: "Definition and pipeline → volume vs rate → segment slices → funnel steps → guardrails → only then a product story." },
    { q: "What is a mix shift?", a: "The overall average changes because the composition of segments changed, not because the segments themselves changed — sometimes even opposite to every segment (Simpson's paradox)." },
    { q: "Conversion is flat and revenue is up. Where do you look?", a: "Revenue = traffic × conversion × orders per buyer × AOV. Check traffic volume, purchase frequency, price and category mix." },
    { q: "Why compare to the same weekday last week?", a: "Daily metrics have weekly cycles; Monday vs Sunday differences are normal and not a change." },
    { q: "Why show the numerator and denominator with a rate?", a: "A rate can move because either side moved; the parts tell you whether people stopped converting or more low-intent people arrived." },
  ],

  cheatsheet: `-- the parts of a ratio, month by month, with the change in each
WITH m AS (
  SELECT STRFTIME('%Y-%m', event_date) AS month,
         COUNT(DISTINCT CASE WHEN event_type = 'visit'    THEN customer_id END) AS visitors,
         COUNT(DISTINCT CASE WHEN event_type = 'purchase' THEN customer_id END) AS buyers
  FROM events GROUP BY month
)
SELECT month, visitors, buyers,
       ROUND(100.0 * buyers / visitors, 1)                           AS conv_pct,
       ROUND(100.0 * buyers / visitors
           - LAG(100.0 * buyers / visitors) OVER (ORDER BY month), 1) AS conv_change_pts,
       visitors - LAG(visitors) OVER (ORDER BY month)                 AS visitors_change
FROM m
ORDER BY month;`,

  resources: [
    { group: "Reading", label: "Simpson's paradox (Wikipedia)", href: "https://en.wikipedia.org/wiki/Simpson%27s_paradox" },
    { group: "Practice", label: "Exponent — analytics case questions", href: "https://www.tryexponent.com/questions?role=data-analyst" },
    { group: "Reading", label: "Lenny's Newsletter — diagnosing a metric drop", href: "https://www.lennysnewsletter.com/" },
  ],
};

export default lesson;
