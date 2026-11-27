import { CalendarBlank, ChartPieSlice, Funnel, GitFork, Skull, UserCheck } from "@phosphor-icons/react";

/**
 * Lesson: Segments and bias — Simpson's paradox, survivorship, selection and non-response bias, confounding, seasonality
 * Source checklist: AMJ/data-analyst/docs/05-statistics.md → "Segments and bias — P1"
 */
const CUSTOMERS = `import pandas as pd\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")\n`;
const STONES = `import pandas as pd\n\n# a classic medical example: two treatments, small and large kidney stones\nt = pd.DataFrame({\n    "size":      ["small", "small", "large", "large"],\n    "treatment": ["A", "B", "A", "B"],\n    "patients":  [87, 270, 263, 80],\n    "success":   [81, 234, 192, 55],\n})\n`;

const lesson = {
  id: "stats-bias",
  phaseId: "da-stats",
  title: "Simpson's Paradox & Bias",
  subtitle: "When the data you have isn't the data you need",
  minutes: 40,
  source: "AMJ/data-analyst/docs/05-statistics.md",
  why: ["critiquing an analysis", "segment comparisons", "survey and opt-in data", "case-interview follow-ups"],
  outcomes: [
    "Spot Simpson's paradox and report segment and pooled results together",
    "Recognize survivorship, selection and non-response bias",
    "Name a confounder behind a misleading correlation",
    "Compare periods without being fooled by seasonality",
  ],

  sections: [
    {
      id: "simpson",
      title: "Simpson's paradox",
      kicker: "Every segment says A, the total says B",
      icon: ChartPieSlice,
      blocks: [
        { type: "p", text: "A trend in every segment can **reverse** when the segments are pooled — because the groups are made of different mixes of segments." },
        { type: "code", code: `${STONES}t["rate"] = (t["success"] / t["patients"]).round(3)\nprint(t.pivot(index="size", columns="treatment", values="rate"))\n\npooled = t.groupby("treatment")[["success", "patients"]].sum()\nprint((pooled["success"] / pooled["patients"]).round(3))` },
        {
          type: "predict",
          id: "simpson",
          prompt: "A wins for small stones **and** for large stones. Which treatment has the higher pooled success rate?",
          code: `${STONES}p = t.groupby("treatment")[["success", "patients"]].sum()\nprint((p["success"] / p["patients"]).round(2).idxmax())`,
          options: ["A", "B", "They're equal", "Can't be computed"],
          answer: 1,
          explain: "**B** wins pooled (83% vs 78%) even though A wins in both segments: A was given mostly the hard **large** stones, B mostly easy small ones. The mix, not the treatment, drives the pooled number.",
        },
        { type: "callout", tone: "interview", text: "Whenever groups differ in composition (device mix, country mix, new vs returning), show the **segment-level** comparison next to the pooled one — and ask what decided which unit got which treatment." },
      ],
    },
    {
      id: "survivorship",
      title: "Survivorship bias",
      kicker: "Only looking at who stayed",
      icon: Skull,
      blocks: [
        { type: "p", text: "Analyze only current (surviving) customers and you miss everyone who left — often the very people you need to understand." },
        { type: "code", code: `${CUSTOMERS}print("avg satisfaction, active customers only:", round(df.loc[df["churned"] == 0, "satisfaction"].mean(), 2))\nprint("avg satisfaction, everyone:            ", round(df["satisfaction"].mean(), 2))\nprint("avg satisfaction, churned:             ", round(df.loc[df["churned"] == 1, "satisfaction"].mean(), 2))` },
        { type: "callout", tone: "warn", text: "“Our customers love us — average satisfaction is high!” computed on today's customers ignores the unhappy ones who already left. Always ask: **who is missing from this table, and why?**" },
      ],
    },
    {
      id: "selection",
      title: "Selection and non-response bias",
      kicker: "Who chose to be in the data?",
      icon: UserCheck,
      blocks: [
        { type: "list", items: ["**Selection bias** — the people in your data chose themselves: beta testers, survey respondents, users who enabled a feature. They differ from everyone else.", "**Non-response bias** — some people don't answer, and they aren't random. Our `satisfaction` column has gaps; who skipped it?", "**Opt-in feature analysis** — “users of feature X retain 2× better” mostly says engaged users try more features."] },
        { type: "code", code: `${CUSTOMERS}answered = df["satisfaction"].notna()\nprint(f"response rate: {answered.mean():.1%}")\nprint(df.groupby(answered)[["churned", "support_tickets", "tenure_months"]].mean().round(2)\n        .rename(index={True: "answered", False: "skipped"}))` },
      ],
    },
    {
      id: "confounding",
      title: "Confounders",
      kicker: "A third variable behind the correlation",
      icon: GitFork,
      blocks: [
        { type: "p", text: "A **confounder** affects both the “cause” and the outcome. Ice-cream sales and drownings both rise in summer; heat drives both. A product version: engaged users are more likely to try a new feature **and** more likely to stay — so feature users retain better even if the feature does nothing." },
        { type: "code", code: `import numpy as np, pandas as pd\n\nrng = np.random.default_rng(0)\nn = 10_000\nengaged = rng.random(n) < 0.4                                   # the hidden confounder\nuses_feature = rng.random(n) < np.where(engaged, 0.6, 0.15)     # engaged users try it more\nretained = rng.random(n) < np.where(engaged, 0.8, 0.4)          # the feature has NO effect\n\nd = pd.DataFrame({"engaged": engaged, "uses_feature": uses_feature, "retained": retained})\nprint("naive: retention by feature use")\nprint(d.groupby("uses_feature")["retained"].mean().round(2))\nprint("\\nwithin each engagement level")\nprint(d.groupby(["engaged", "uses_feature"])["retained"].mean().unstack().round(2))` },
        { type: "callout", tone: "tip", text: "Comparing **within** levels of the confounder (stratifying) removes the fake effect here — but only for confounders you know and measured. **Randomization** — an A/B test — balances all confounders, measured or not." },
      ],
    },
    {
      id: "seasonality",
      title: "Seasonality",
      kicker: "Compare like with like",
      icon: CalendarBlank,
      blocks: [
        { type: "p", text: "Many metrics have weekly and yearly cycles. Monday vs Sunday, or December vs January, differ for reasons that have nothing to do with your change." },
        { type: "code", code: `import pandas as pd\n\norders = pd.read_csv("data/orders.csv", parse_dates=["order_date"])\nby_dow = orders.groupby(orders["order_date"].dt.day_name())["order_id"].count()\nprint(by_dow.reindex(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]))` },
        { type: "list", items: ["Daily metric → compare with the **same weekday** last week.", "Strong yearly cycle (festive sales, holidays) → compare **year over year**.", "Experiments → run **whole weeks**, so both arms see every weekday."] },
      ],
    },
    {
      id: "checklist",
      title: "A bias checklist",
      kicker: "Before you trust a comparison",
      icon: Funnel,
      blocks: [
        { type: "list", ordered: true, items: ["Who is **in** the data, and who is missing (churned, non-responders, logged-out)?", "How were groups **assigned** — randomly, or did people choose?", "Do the groups have the same **mix** of segments?", "Could a **third variable** drive both sides?", "Are the periods comparable (weekday, season, holidays)?"] },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Reporting only the pooled rate when group mixes differ.", "Satisfaction or NPS from current customers only.", "“Feature users retain better” presented as the feature's effect.", "Correlations driven by exposure time.", "Comparing a festive month with a normal one."] },
      ],
    },
  ],

  exercises: [
    {
      id: "pooled_rates",
      title: "pooled_rates",
      level: "Easy",
      prompt: "Given a DataFrame with columns `group`, `n`, `success` (one row per segment × group), write `pooled_rates(df)` returning `{group: success_rate}` pooled over segments, rates rounded to 3 decimals.",
      hint: "`s = df.groupby(\"group\")[[\"success\", \"n\"]].sum()`, then `round(float(success / n), 3)` per group.",
      starter: `import pandas as pd\n\ndef pooled_rates(df):\n    pass`,
      solution: `import pandas as pd\n\ndef pooled_rates(df):\n    s = df.groupby("group")[["success", "n"]].sum()\n    return {g: round(float(r.success / r.n), 3) for g, r in s.iterrows()}`,
      tests: [
        { call: "pooled_rates(pd.DataFrame({'group': ['A', 'B', 'A', 'B'], 'n': [87, 270, 263, 80], 'success': [81, 234, 192, 55]}))", expected: "{'A': 0.78, 'B': 0.826}" },
      ],
    },
    {
      id: "is_simpson",
      title: "is_simpson",
      level: "Medium",
      prompt: "With columns `segment`, `group` (`\"A\"`/`\"B\"`), `n`, `success`, write `is_simpson(df)` returning `True` when one group has the higher rate in **every** segment but the **other** group has the higher pooled rate.",
      hint: "Compute `rate` per row, pivot to segment × group; check `(A > B).all()` vs pooled, and the mirror case.",
      starter: `import pandas as pd\n\ndef is_simpson(df):\n    pass`,
      solution: `import pandas as pd\n\ndef is_simpson(df):\n    d = df.assign(rate=df["success"] / df["n"])\n    seg = d.pivot(index="segment", columns="group", values="rate")\n    pooled = d.groupby("group")["success"].sum() / d.groupby("group")["n"].sum()\n    a_seg, b_seg = (seg["A"] > seg["B"]).all(), (seg["B"] > seg["A"]).all()\n    return bool((a_seg and pooled["B"] > pooled["A"]) or (b_seg and pooled["A"] > pooled["B"]))`,
      tests: [
        { call: "is_simpson(pd.DataFrame({'segment': ['s', 's', 'l', 'l'], 'group': ['A', 'B', 'A', 'B'], 'n': [87, 270, 263, 80], 'success': [81, 234, 192, 55]}))", expected: "True" },
        { call: "is_simpson(pd.DataFrame({'segment': ['s', 's', 'l', 'l'], 'group': ['A', 'B', 'A', 'B'], 'n': [100, 100, 100, 100], 'success': [60, 50, 40, 30]}))", expected: "False" },
      ],
    },
    {
      id: "survivor_gap",
      title: "survivor_gap",
      level: "Easy",
      prompt: "Write `survivor_gap(df, col)` returning `(mean_all, mean_active)` for column `col`, where active means `churned == 0`; floats rounded to 2 decimals.",
      hint: "`df[col].mean()` and `df.loc[df[\"churned\"] == 0, col].mean()`.",
      starter: `import pandas as pd\n\ndef survivor_gap(df, col):\n    pass`,
      solution: `import pandas as pd\n\ndef survivor_gap(df, col):\n    return round(float(df[col].mean()), 2), round(float(df.loc[df["churned"] == 0, col].mean()), 2)`,
      tests: [
        { call: "survivor_gap(pd.DataFrame({'churned': [0, 0, 1, 1], 'satisfaction': [5, 4, 1, 2]}), 'satisfaction')", expected: "(3.0, 4.5)" },
      ],
    },
    {
      id: "response_rate",
      title: "response_rate",
      level: "Medium",
      prompt: "Write `response_rate(df, col)` returning the share of rows where `col` is **not** missing, as a float rounded to 3 decimals.",
      hint: "`df[col].notna().mean()`",
      starter: `import pandas as pd\n\ndef response_rate(df, col):\n    pass`,
      solution: `import pandas as pd\n\ndef response_rate(df, col):\n    return round(float(df[col].notna().mean()), 3)`,
      tests: [
        { call: "response_rate(pd.DataFrame({'s': [5, None, 3, None]}), 's')", expected: "0.5" },
        { call: "response_rate(pd.DataFrame({'s': [1, 2, 3]}), 's')", expected: "1.0" },
      ],
    },
    {
      id: "same_weekday_change",
      title: "same_weekday_change",
      level: "Interview",
      prompt: "`daily` is a pandas Series of a metric indexed by consecutive dates. Write `same_weekday_change(daily, day)` returning the % change of `daily[day]` versus **7 days earlier**, rounded to 1 decimal.",
      hint: "`prev = daily[pd.Timestamp(day) - pd.Timedelta(days=7)]`; `(cur - prev) / prev * 100`.",
      starter: `import pandas as pd\n\ndef same_weekday_change(daily, day):\n    pass`,
      solution: `import pandas as pd\n\ndef same_weekday_change(daily, day):\n    cur = daily[pd.Timestamp(day)]\n    prev = daily[pd.Timestamp(day) - pd.Timedelta(days=7)]\n    return round(float((cur - prev) / prev * 100), 1)`,
      tests: [
        { call: "same_weekday_change(pd.Series(range(100, 115), index=pd.date_range('2024-01-01', periods=15)), '2024-01-15')", expected: "6.5" },
        { call: "same_weekday_change(pd.Series([50] * 7 + [40] * 7, index=pd.date_range('2024-03-01', periods=14)), '2024-03-10')", expected: "-20.0" },
      ],
    },
  ],

  flashcards: [
    { q: "What is Simpson's paradox?", a: "A trend that holds in every segment reverses when the segments are pooled, because the groups contain different mixes of segments." },
    { q: "What is survivorship bias?", a: "Drawing conclusions only from the units that remained (current customers, surviving companies) while ignoring those that dropped out." },
    { q: "Why are opt-in or survey results biased?", a: "People who opt in or respond differ systematically from those who don't (selection / non-response bias)." },
    { q: "What is a confounder?", a: "A third variable that influences both the supposed cause and the outcome, creating a misleading correlation — e.g. tenure driving total tickets." },
    { q: "How do you handle seasonality in comparisons?", a: "Compare the same weekday, use year-over-year baselines for strong yearly cycles, and run experiments over whole weeks." },
    { q: "Best defense against confounding?", a: "Randomization (an A/B test). Otherwise stratify/segment, normalize by exposure, and state the limits." },
  ],

  cheatsheet: `import pandas as pd

df = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")
print("response rate:", round(df["satisfaction"].notna().mean(), 3))
print("satisfaction all vs active:",
      round(df["satisfaction"].mean(), 2), round(df.loc[df.churned == 0, "satisfaction"].mean(), 2))
seg = df.groupby(["plan", "churned"]).size().unstack()     # segment before you pool
print(seg)`,

  resources: [
    { group: "Reading", label: "Simpson's paradox (Wikipedia)", href: "https://en.wikipedia.org/wiki/Simpson%27s_paradox" },
    { group: "Reading", label: "Survivorship bias (Wikipedia)", href: "https://en.wikipedia.org/wiki/Survivorship_bias" },
    { group: "Reading", label: "Seeing Theory — visual statistics", href: "https://seeing-theory.brown.edu/" },
  ],
};

export default lesson;
