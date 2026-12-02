import { Lightbulb, CalendarBlank, Database, GitMerge, Lightning, Ranking, Table, TreeStructure, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Pandas — groupby/agg/transform, merge/concat, pivot/melt, map/apply, datetime, rank, SQL equivalents
 * Source checklist: AMJ/docs/01-python-for-ml.md → "Pandas — P0" and "Pandas SQL Equivalents — P1"
 * Datasets: data/customers.csv and data/orders.csv (synthetic)
 */
const LOAD = `import pandas as pd\n\ncustomers = pd.read_csv("data/customers.csv").drop_duplicates()\norders = pd.read_csv("data/orders.csv", parse_dates=["order_date"])\n`;

const lesson = {
  id: "pandas-groupby",
  phaseId: "python-for-ml",
  title: "Pandas: Group, Join, Reshape",
  subtitle: "groupby, merge, pivot tables, dates — and their SQL equivalents",
  minutes: 45,
  source: "AMJ/docs/01-python-for-ml.md",
  why: ["aggregate features per user", "joining tables", "monthly metrics", "SQL-style interview questions in pandas"],
  outcomes: [
    "Explain split-apply-combine and use `agg` vs `transform`",
    "Merge tables with the right `how` — and catch row explosions",
    "Reshape with `pivot_table` and `melt`; resample time series",
    "Translate GROUP BY, JOIN and window functions into pandas",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Group, join, reshape — the analytics trio",
      kicker: "Where features come from",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "Most questions about data are aggregations: average fee per plan, revenue per month, churn rate per city. **`groupby`** is pandas' *split–apply–combine*: split rows into groups, apply an aggregation to each, combine the results into a new table. **`merge`** joins tables like SQL joins, and **`pivot_table` / `melt`** switch between long and wide layouts." },
        { type: "p", text: "In ML this is **feature engineering**: customer-level features such as orders per customer, average spend or days since the last order are built with `groupby` + `merge` before training." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["1 · EDA project", "segment comparisons: churn by plan, tenure by class"], ["4 · SQL", "the same thinking as GROUP BY and JOIN"], ["5 · Classical ML", "aggregate features and (carefully) target encoding"], ["10 · System design", "offline feature pipelines and feature stores"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["`groupby` = SQL `GROUP BY`; name outputs with `.agg(n=(\"id\", \"count\"))`.", "`agg` returns one row per group; `transform` returns values aligned to the original rows.", "`merge(how=...)` mirrors SQL: inner, left, right, outer.", "**Check row counts after every merge** to catch fan-out.", "Long format (one row per observation) suits groupby and plotting; wide suits matrices."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["`as_index=False` or `.reset_index()` gives back a flat table.", "`merge(..., validate=\"one_to_many\", indicator=True)` catches bad keys and unmatched rows.", "`size()` counts rows; `count()` skips NaN.", "`pd.crosstab(a, b, normalize=\"index\")` for quick two-way rate tables.", "Compute group-level features on training data only (or inside CV folds) to avoid leakage."] },
        { type: "callout", tone: "interview", text: "“Build a feature: each customer's average order value.” → `orders.groupby(\"customer_id\")[\"amount\"].mean()`, then left-merge onto the customer table and decide how to fill customers with no orders." },
      ],
    },
    {
      id: "groupby",
      title: "groupby",
      kicker: "Split → apply → combine",
      icon: TreeStructure,
      blocks: [
        { type: "widget", name: "groupby-lab" },
        { type: "code", code: `${LOAD}\nprint(customers.groupby("plan")["churned"].mean().round(3))     # churn rate per plan\nprint(customers.groupby("plan").size())                          # rows per group\n\nsummary = customers.groupby("plan").agg(\n    customers=("customer_id", "count"),\n    avg_fee=("monthly_fee", "mean"),\n    churn_rate=("churned", "mean"),\n    max_tickets=("support_tickets", "max"),\n).round(2)\nprint(summary.sort_values("churn_rate", ascending=False))` },
        { type: "callout", tone: "tip", text: "Named aggregation — `agg(new_name=(\"column\", \"func\"))` — gives clean, flat column names. Group by several keys with a list: `groupby([\"plan\", \"city\"])`." },
      ],
    },
    {
      id: "transform",
      title: "transform",
      kicker: "Group statistics on every row",
      icon: Lightning,
      blocks: [
        { type: "p", text: "`agg` returns one row per group. `transform` returns a value for **every original row**, aligned to the index — perfect for features like “how does this customer compare to others on the same plan?”:" },
        { type: "code", code: `${LOAD}\ncustomers["plan_avg_tickets"] = customers.groupby("plan")["support_tickets"].transform("mean")\ncustomers["tickets_vs_plan"] = customers["support_tickets"] - customers["plan_avg_tickets"]\nprint(customers[["customer_id", "plan", "support_tickets", "plan_avg_tickets", "tickets_vs_plan"]].head().round(2))` },
        {
          type: "predict",
          id: "agg-vs-transform",
          code: `import pandas as pd\ndf = pd.DataFrame({"g": ["a", "a", "b"], "x": [1, 3, 10]})\nprint(len(df.groupby("g")["x"].mean()), len(df.groupby("g")["x"].transform("mean")))`,
          options: ["2 2", "3 3", "2 3", "3 2"],
          answer: 2,
          explain: "`mean()` aggregates to one value per group (2 groups); `transform(\"mean\")` broadcasts each group's mean back to all 3 rows.",
        },
      ],
    },
    {
      id: "merge",
      title: "merge, join, concat",
      kicker: "Combining tables",
      icon: GitMerge,
      blocks: [
        { type: "widget", name: "merge-lab" },
        { type: "code", code: `${LOAD}\nper_customer = orders.groupby("customer_id").agg(n_orders=("order_id", "count"), spend=("amount", "sum")).reset_index()\n\njoined = customers.merge(per_customer, on="customer_id", how="left")          # keep every customer\njoined[["n_orders", "spend"]] = joined[["n_orders", "spend"]].fillna(0)\nprint(joined[["customer_id", "plan", "n_orders", "spend"]].head())\nprint((joined["n_orders"] == 0).sum(), "customers never ordered")\n\ncheck = customers.merge(orders, on="customer_id", how="outer", indicator=True)\nprint(check["_merge"].value_counts())                                     # orphan orders show as right_only` },
        { type: "code", code: `import pandas as pd\n\njan = pd.DataFrame({"month": ["Jan", "Jan"], "sales": [10, 20]})\nfeb = pd.DataFrame({"month": ["Feb"], "sales": [15]})\nprint(pd.concat([jan, feb], ignore_index=True))     # stack rows\n\nleft = pd.DataFrame({"a": [1, 2]}, index=["x", "y"])\nright = pd.DataFrame({"b": [3, 4]}, index=["x", "y"])\nprint(left.join(right))                              # join on the index` },
        { type: "callout", tone: "warn", text: "After a merge, **check the row count**. A one-to-many key duplicates rows; `validate=\"one_to_one\"` or `\"many_to_one\"` makes pandas raise if your assumption is wrong." },
      ],
    },
    {
      id: "reshape",
      title: "pivot_table and melt",
      kicker: "Long ↔ wide",
      icon: Table,
      blocks: [
        { type: "code", code: `${LOAD}\nwide = customers.pivot_table(index="plan", columns="churned", values="customer_id", aggfunc="count")\nprint(wide)\n\nrate = customers.pivot_table(index="city", columns="plan", values="churned", aggfunc="mean").round(2)\nprint(rate)\n\nprint(pd.crosstab(customers["plan"], customers["churned"], normalize="index").round(3))` },
        { type: "code", code: `import pandas as pd\n\nscores = pd.DataFrame({"model": ["cnn", "rf"], "f1": [0.91, 0.84], "accuracy": [0.93, 0.88]})\nlong = scores.melt(id_vars="model", var_name="metric", value_name="score")   # wide → long\nprint(long)\nprint(long.pivot(index="model", columns="metric", values="score"))             # long → wide again` },
      ],
    },
    {
      id: "apply",
      title: "map and apply",
      kicker: "Custom functions — sparingly",
      icon: Database,
      blocks: [
        { type: "code", code: `${LOAD}\nplan_tier = {"basic": 1, "pro": 2, "enterprise": 3}\ncustomers["tier"] = customers["plan"].map(plan_tier)                 # Series.map with a dict\ncustomers["city"] = customers["city"].map(str.strip)                 # Series.map with a function\n\ndef risk(row):\n    return "high" if row["support_tickets"] >= 4 and row["tenure_months"] < 12 else "normal"\ncustomers["risk"] = customers.apply(risk, axis=1)                    # row-wise: flexible but slow\nprint(customers[["plan", "tier", "risk"]].head())\nprint(customers["risk"].value_counts())` },
        { type: "callout", tone: "tip", text: "`DataFrame.applymap` is deprecated — use `DataFrame.map` for element-wise functions. And reach for vectorized code (`np.where`, comparisons, `.str`, `.dt`) before `apply`." },
      ],
    },
    {
      id: "dates",
      title: "Dates and resampling",
      kicker: "Time series basics",
      icon: CalendarBlank,
      blocks: [
        { type: "code", code: `${LOAD}\nprint(orders["order_date"].dtype)\norders["month"] = orders["order_date"].dt.to_period("M")\norders["weekday"] = orders["order_date"].dt.day_name()\nprint(orders[["order_date", "month", "weekday"]].head(3))\n\nmonthly = orders.set_index("order_date").resample("MS")["amount"].sum()   # MS = month start\nprint(monthly.tail(6))\nprint(monthly.rolling(3).mean().tail(3).round(0))                          # 3-month moving average` },
      ],
    },
    {
      id: "rank",
      title: "Ranking within groups",
      kicker: "Window functions in pandas",
      icon: Ranking,
      blocks: [
        { type: "code", code: `${LOAD}\norders["rank_in_customer"] = orders.groupby("customer_id")["amount"].rank(method="first", ascending=False)\ntop = orders[orders["rank_in_customer"] == 1]                 # each customer's biggest order\nprint(top[["customer_id", "order_id", "amount"]].head())\n\norders = orders.sort_values(["customer_id", "order_date"])\norders["running_spend"] = orders.groupby("customer_id")["amount"].cumsum()\nprint(orders[["customer_id", "order_date", "amount", "running_spend"]].head())` },
        {
          type: "table",
          head: ["SQL", "pandas"],
          rows: [
            ["`SELECT col, COUNT(*) … GROUP BY col`", "`df.groupby(\"col\").size()` or `df[\"col\"].value_counts()`"],
            ["`… HAVING COUNT(*) > 5`", "`s = df.groupby(\"col\").size(); s[s > 5]`"],
            ["`INNER / LEFT JOIN … USING (id)`", "`a.merge(b, on=\"id\", how=\"inner\" / \"left\")`"],
            ["`ORDER BY x DESC LIMIT 5`", "`df.nlargest(5, \"x\")`"],
            ["`RANK() OVER (PARTITION BY g ORDER BY x DESC)`", "`df.groupby(\"g\")[\"x\"].rank(ascending=False)`"],
            ["`SUM(x) OVER (PARTITION BY g ORDER BY t)`", "`df.sort_values(\"t\").groupby(\"g\")[\"x\"].cumsum()`"],
            ["`AVG(x) OVER (PARTITION BY g)`", "`df.groupby(\"g\")[\"x\"].transform(\"mean\")`"],
          ],
        },
      ],
    },
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Recap",
      icon: Warning,
      blocks: [
        {
          type: "compare",
          title: "Counting customers with zero orders",
          bad: { label: "Inner join drops them", code: `${LOAD}\nm = customers.merge(orders, on="customer_id")\nprint(m.groupby("customer_id").size().min(), "← no zeros possible")` },
          good: { label: "Left join + count non-null", code: `${LOAD}\nm = customers.merge(orders, on="customer_id", how="left")\ncounts = m.groupby("customer_id")["order_id"].count()     # count() skips NaN\nprint(counts.min(), (counts == 0).sum())` },
        },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Row explosion after merging on a non-unique key.", "`size()` counts rows including NaN; `count()` counts non-null values.", "Forgetting `reset_index()` after groupby when you want a flat table.", "Dates stored as strings — parse with `pd.to_datetime` (or `parse_dates=`) first."] },
      ],
    },
  ],

  exercises: [
    {
      id: "churn_by_plan",
      title: "churn_by_plan",
      level: "Easy",
      prompt: "Write `churn_by_plan(df)` returning a dict `{plan: churn_rate}` rounded to 2 decimals.",
      hint: "`df.groupby(\"plan\")[\"churned\"].mean().round(2).to_dict()`",
      starter: `import pandas as pd\n\ndef churn_by_plan(df):\n    pass`,
      solution: `import pandas as pd\n\ndef churn_by_plan(df):\n    return df.groupby("plan")["churned"].mean().round(2).to_dict()`,
      tests: [{ call: "churn_by_plan(pd.DataFrame({'plan': ['a', 'a', 'b', 'b', 'b'], 'churned': [1, 0, 0, 0, 1]}))", expected: "{'a': 0.5, 'b': 0.33}" }],
    },
    {
      id: "plan_summary",
      title: "plan_summary",
      level: "Medium",
      prompt: "Write `plan_summary(df)` returning a DataFrame indexed by `plan` with columns `n` (customer count) and `avg_fee` (mean `monthly_fee`), using named aggregation.",
      hint: "`df.groupby(\"plan\").agg(n=(\"customer_id\", \"count\"), avg_fee=(\"monthly_fee\", \"mean\"))`",
      starter: `import pandas as pd\n\ndef plan_summary(df):\n    pass`,
      solution: `import pandas as pd\n\ndef plan_summary(df):\n    return df.groupby("plan").agg(n=("customer_id", "count"), avg_fee=("monthly_fee", "mean"))`,
      tests: [
        { call: "plan_summary(pd.DataFrame({'customer_id': [1, 2, 3], 'plan': ['pro', 'pro', 'basic'], 'monthly_fee': [900, 1100, 500]})).to_dict('index')", expected: "{'basic': {'n': 1, 'avg_fee': 500.0}, 'pro': {'n': 2, 'avg_fee': 1000.0}}" },
      ],
    },
    {
      id: "share_of_plan",
      title: "fee_share_in_plan",
      level: "Medium",
      prompt: "Write `fee_share_in_plan(df)` returning a copy with a new column `share` = each row's `monthly_fee` divided by the **total fee of its plan**, rounded to 2 decimals.",
      hint: "`df.groupby(\"plan\")[\"monthly_fee\"].transform(\"sum\")` keeps the original length.",
      starter: `import pandas as pd\n\ndef fee_share_in_plan(df):\n    pass`,
      solution: `import pandas as pd\n\ndef fee_share_in_plan(df):\n    out = df.copy()\n    out["share"] = (out["monthly_fee"] / out.groupby("plan")["monthly_fee"].transform("sum")).round(2)\n    return out`,
      tests: [{ call: "fee_share_in_plan(pd.DataFrame({'plan': ['a', 'a', 'b'], 'monthly_fee': [100, 300, 50]}))['share'].tolist()", expected: "[0.25, 0.75, 1.0]" }],
    },
    {
      id: "orders_per_customer",
      title: "orders_per_customer",
      level: "Medium",
      prompt: "Write `orders_per_customer(customers, orders)` returning a dict `{customer_id: number_of_orders}` for **every** customer — including those with 0 orders.",
      hint: "Left-merge, then `groupby(\"customer_id\")[\"order_id\"].count()` (count skips NaN).",
      starter: `import pandas as pd\n\ndef orders_per_customer(customers, orders):\n    pass`,
      solution: `import pandas as pd\n\ndef orders_per_customer(customers, orders):\n    m = customers.merge(orders, on="customer_id", how="left")\n    return {k: int(v) for k, v in m.groupby("customer_id")["order_id"].count().items()}`,
      tests: [
        {
          call: "orders_per_customer(pd.DataFrame({'customer_id': ['C1', 'C2', 'C3']}), pd.DataFrame({'order_id': ['O1', 'O2', 'O3'], 'customer_id': ['C1', 'C1', 'C3']}))",
          expected: "{'C1': 2, 'C2': 0, 'C3': 1}",
        },
      ],
    },
    {
      id: "monthly_revenue",
      title: "monthly_revenue",
      level: "Interview",
      prompt: "Write `monthly_revenue(orders)` returning a dict `{\"YYYY-MM\": total_amount}`. `order_date` may arrive as strings.",
      hint: "`pd.to_datetime`, then `groupby(dates.dt.to_period(\"M\"))[\"amount\"].sum()` and format the keys with `str()`.",
      starter: `import pandas as pd\n\ndef monthly_revenue(orders):\n    pass`,
      solution: `import pandas as pd\n\ndef monthly_revenue(orders):\n    dates = pd.to_datetime(orders["order_date"])\n    totals = orders.groupby(dates.dt.to_period("M"))["amount"].sum()\n    return {str(k): int(v) for k, v in totals.items()}`,
      tests: [
        {
          call: "monthly_revenue(pd.DataFrame({'order_date': ['2024-01-05', '2024-01-20', '2024-02-02'], 'amount': [100, 50, 70]}))",
          expected: "{'2024-01': 150, '2024-02': 70}",
        },
      ],
    },
    {
      id: "top_order",
      title: "top_order_per_customer",
      level: "Interview",
      prompt: "Write `top_order_per_customer(orders)` returning a dict `{customer_id: order_id}` of each customer's **largest** order (first one wins ties).",
      hint: "Rank within groups (`method=\"first\"`, descending) and keep rank 1 — or use `idxmax`.",
      starter: `import pandas as pd\n\ndef top_order_per_customer(orders):\n    pass`,
      solution: `import pandas as pd\n\ndef top_order_per_customer(orders):\n    r = orders.groupby("customer_id")["amount"].rank(method="first", ascending=False)\n    top = orders[r == 1]\n    return dict(zip(top["customer_id"], top["order_id"]))`,
      tests: [
        {
          call: "top_order_per_customer(pd.DataFrame({'order_id': ['O1', 'O2', 'O3', 'O4'], 'customer_id': ['A', 'A', 'B', 'B'], 'amount': [10, 40, 25, 25]}))",
          expected: "{'A': 'O2', 'B': 'O3'}",
        },
      ],
    },
  ],

  flashcards: [
    { q: "Explain `groupby().agg()` step by step.", a: "Split the rows into groups by key, apply an aggregation to each group's column(s), and combine the results into one row per group." },
    { q: "`agg` vs `transform`?", a: "`agg` returns one row per group; `transform` returns a same-length result aligned to the original rows — usable as a new column." },
    { q: "How do you keep customers with no orders when joining?", a: "A left merge from customers, then count a non-null order column (`count()` skips NaN)." },
    { q: "What does `indicator=True` add to a merge?", a: "A `_merge` column saying whether each row came from both tables, left only, or right only." },
    { q: "SQL `RANK() OVER (PARTITION BY g ORDER BY x DESC)` in pandas?", a: "`df.groupby(\"g\")[\"x\"].rank(ascending=False)`." },
    { q: "`size()` vs `count()` after groupby?", a: "`size()` counts rows (including NaN); `count()` counts non-null values per column." },
  ],

  cheatsheet: `import pandas as pd

customers = pd.read_csv("data/customers.csv").drop_duplicates()
orders = pd.read_csv("data/orders.csv", parse_dates=["order_date"])

print(customers.groupby("plan").agg(n=("customer_id", "count"),
                                    churn=("churned", "mean")).round(2))
customers["plan_avg"] = customers.groupby("plan")["monthly_fee"].transform("mean")
spend = orders.groupby("customer_id")["amount"].sum().rename("spend").reset_index()
joined = customers.merge(spend, on="customer_id", how="left").fillna({"spend": 0})
print(joined.pivot_table(index="plan", values="spend", aggfunc="mean").round(0))
print(orders.set_index("order_date").resample("MS")["amount"].sum().tail(3))`,

  resources: [
    { group: "Official docs", label: "Group by: split-apply-combine", href: "https://pandas.pydata.org/docs/user_guide/groupby.html" },
    { group: "Official docs", label: "Merge, join, concatenate", href: "https://pandas.pydata.org/docs/user_guide/merging.html" },
    { group: "Official docs", label: "Comparison with SQL", href: "https://pandas.pydata.org/docs/getting_started/comparison/comparison_with_sql.html" },
  ],
};

export default lesson;
