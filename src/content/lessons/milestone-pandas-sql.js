import { ArrowsLeftRight, CheckSquare, GitMerge, Ranking, Table, Target } from "@phosphor-icons/react";

/**
 * Milestone guide: Pandas SQL equivalents — P1 (no graded exercises; translation guide, hints and a self-check block)
 * Source: AMJ/docs/01-python-for-ml.md → "Practice Milestones · Pandas SQL Equivalents — P1", AMJ/notebooks/pandas_sql_equivalents.py
 */
const DATA = `import pandas as pd\n\ncustomers = pd.DataFrame({\n    "customer_id": [1, 2, 3, 4, 5],\n    "name": ["Alice", "Bob", "Charlie", "Diana", "Eve"],\n    "city": ["NYC", "LA", "NYC", "Chicago", "LA"],\n})\norders = pd.DataFrame({\n    "order_id": [101, 102, 103, 104, 105, 106],\n    "customer_id": [1, 1, 2, 3, 1, 4],\n    "amount": [50.0, 75.0, 120.0, 30.0, 200.0, 45.0],\n})\n`;

const SELF_CHECK = `${DATA}
# TODO 1 — GROUP BY:  SELECT city, COUNT(*) AS customers FROM customers GROUP BY city
by_city = None

# TODO 2 — LEFT JOIN: every customer with total spent (0 when they have no orders)
#   SELECT c.name, COALESCE(SUM(o.amount), 0) AS total FROM customers c LEFT JOIN orders o USING (customer_id) GROUP BY c.name
spend = None

# TODO 3 — RANK: rank each customer's orders by amount, largest = 1
#   RANK() OVER (PARTITION BY customer_id ORDER BY amount DESC)
orders["rank"] = None

# ---- checks (don't edit) ----
def check(name, fn):
    try:
        print(("PASS  " if fn() else "FAIL  ") + name)
    except Exception as e:
        print(f"FAIL  {name}  ({type(e).__name__}: {e})")

check("group by", lambda: dict(zip(by_city["city"], by_city["customers"])) == {"Chicago": 1, "LA": 2, "NYC": 2})
check("left join", lambda: dict(zip(spend["name"], spend["total"])) == {"Alice": 325.0, "Bob": 120.0, "Charlie": 30.0, "Diana": 45.0, "Eve": 0.0})
check("rank", lambda: orders.loc[orders["order_id"] == 105, "rank"].item() == 1 and orders.loc[orders["order_id"] == 101, "rank"].item() == 3)`;

const lesson = {
  id: "milestone-pandas-sql",
  phaseId: "python-for-ml",
  title: "Milestone: Pandas SQL Equivalents",
  subtitle: "Re-implement GROUP BY, JOINs and window ranking in pandas",
  minutes: 20,
  source: "AMJ/notebooks/pandas_sql_equivalents.py",
  why: ["moving between SQL and Python in interviews", "feature engineering in pandas", "Phase 4 (SQL) preparation", "take-home data tasks"],
  outcomes: [
    "Translate `GROUP BY … COUNT/AVG … HAVING` into `groupby().agg()`",
    "Do inner and left joins with `merge` and handle the NaNs a left join creates",
    "Rank rows within groups with `groupby().rank()`",
  ],

  sections: [
    {
      id: "goal",
      title: "The milestone",
      kicker: "Work in AMJ/notebooks/01-pandas-sql-equivalents.ipynb",
      icon: Target,
      blocks: [
        { type: "p", text: "Write each SQL query first, then the pandas version, and check they return the same rows. Do it in `AMJ/notebooks/01-pandas-sql-equivalents.ipynb` (the reference script is `pandas_sql_equivalents.py` — read it **after** you try)." },
        { type: "callout", tone: "tip", text: "The **Pandas: groupby, merge, reshape** lesson in this phase covers every tool you need. Keep its cheat sheet open." },
      ],
    },
    {
      id: "translation",
      title: "SQL → pandas translation table",
      kicker: "Keep this beside you",
      icon: ArrowsLeftRight,
      blocks: [
        {
          type: "table",
          head: ["SQL", "pandas"],
          rows: [
            ["`SELECT a, b`", "`df[[\"a\", \"b\"]]`"],
            ["`WHERE x > 5 AND y = 'k'`", "`df[(df.x > 5) & (df.y == \"k\")]` or `df.query(\"x > 5 and y == 'k'\")`"],
            ["`GROUP BY g` + `COUNT(*)`", "`df.groupby(\"g\").size()`"],
            ["`COUNT(col)` / `AVG(col)`", "`.agg(n=(\"col\", \"count\"), avg=(\"col\", \"mean\"))`"],
            ["`HAVING COUNT(*) > 1`", "filter the grouped result: `res[res[\"n\"] > 1]`"],
            ["`INNER JOIN … USING (k)`", "`a.merge(b, on=\"k\")` (default `how=\"inner\"`)"],
            ["`LEFT JOIN`", "`a.merge(b, on=\"k\", how=\"left\")`"],
            ["`COALESCE(x, 0)`", "`.fillna(0)`"],
            ["`ORDER BY x DESC LIMIT 5`", "`df.sort_values(\"x\", ascending=False).head(5)`"],
            ["`RANK() OVER (PARTITION BY g ORDER BY x DESC)`", "`df.groupby(\"g\")[\"x\"].rank(method=\"min\", ascending=False)`"],
          ],
        },
      ],
    },
    {
      id: "groupby",
      title: "Task 1 — GROUP BY with aggregation",
      kicker: "groupby().agg() with named outputs",
      icon: Table,
      blocks: [
        { type: "code", code: `${DATA}# SELECT city, COUNT(*) AS orders, AVG(amount) AS avg_order\n# FROM customers JOIN orders USING (customer_id) GROUP BY city HAVING COUNT(*) > 1\nmerged = customers.merge(orders, on="customer_id")\nres = merged.groupby("city", as_index=False).agg(orders=("order_id", "count"), avg_order=("amount", "mean"))\nprint(res[res["orders"] > 1])` },
        { type: "list", items: ["`size()` counts rows (like `COUNT(*)`); `count` skips NaN (like `COUNT(col)`).", "`as_index=False` (or `.reset_index()`) gives back a normal table.", "`HAVING` is just a filter on the aggregated frame."] },
      ],
    },
    {
      id: "joins",
      title: "Task 2 — Inner and left joins",
      kicker: "merge(how=…)",
      icon: GitMerge,
      blocks: [
        { type: "code", code: `${DATA}inner = customers.merge(orders, on="customer_id")                 # Eve disappears\nleft = customers.merge(orders, on="customer_id", how="left")     # Eve kept, amount = NaN\nprint(len(inner), "rows inner,", len(left), "rows left")\nprint(left.groupby("name")["amount"].sum().reset_index())        # sum of all-NaN → 0.0` },
        { type: "list", items: ["A left join keeps every left row; unmatched right columns become **NaN** — fill them on purpose.", "Check the row count before and after: a jump means a one-to-many join (**fan-out**).", "`validate=\"one_to_many\"` in `merge` raises if the keys aren't what you expect.", "`indicator=True` adds a `_merge` column showing `left_only`, `right_only`, `both` — great for finding unmatched rows."] },
      ],
    },
    {
      id: "rank",
      title: "Task 3 — Window-style ranking",
      kicker: "groupby().rank()",
      icon: Ranking,
      blocks: [
        { type: "code", code: `${DATA}orders["rank_in_customer"] = orders.groupby("customer_id")["amount"].rank(method="min", ascending=False)\norders["running_total"] = orders.groupby("customer_id")["amount"].cumsum()     # SUM() OVER (PARTITION BY …)\nprint(orders.sort_values(["customer_id", "rank_in_customer"]))\nprint(orders[orders["rank_in_customer"] == 1])                                  # top order per customer` },
        { type: "table", head: ["`method=`", "SQL equivalent", "Ties 90, 85, 85, 70"], rows: [["`\"min\"`", "`RANK()`", "1, 2, 2, 4"], ["`\"dense\"`", "`DENSE_RANK()`", "1, 2, 2, 3"], ["`\"first\"`", "`ROW_NUMBER()`", "1, 2, 3, 4"]] },
        { type: "callout", tone: "info", text: "The default `method=\"average\"` gives ties 2.5 — almost never what an interviewer wants. Always pass `method`." },
      ],
    },
    {
      id: "self-check",
      title: "Self-check and done when",
      kicker: "Fill in the TODOs and run",
      icon: CheckSquare,
      blocks: [
        { type: "code", code: SELF_CHECK },
        { type: "list", items: ["All three checks print PASS.", "Each task in your notebook shows the SQL in a comment above the pandas code.", "You can explain why a left join creates NaN, and why `rank()` needs a `method`.", "Bonus: re-do the three tasks on the course's `orders.csv` / `customers.csv` and compare with the SQL lessons in the Data Analyst path."] },
      ],
    },
  ],

  exercises: [],

  flashcards: [
    { q: "pandas equivalent of SELECT col, COUNT(*) GROUP BY col?", a: "df.groupby(\"col\").size() — or df[\"col\"].value_counts()." },
    { q: "How do you write HAVING in pandas?", a: "Aggregate first, then filter the result: res[res[\"n\"] > 1]." },
    { q: "What does a left merge do to unmatched rows?", a: "Keeps every left row; columns from the right are NaN where there was no match." },
    { q: "RANK vs DENSE_RANK vs ROW_NUMBER in pandas?", a: "groupby(...).rank(method=\"min\") / method=\"dense\" / method=\"first\"." },
    { q: "size() vs count() after groupby?", a: "size counts all rows (COUNT(*)); count skips NaN (COUNT(col))." },
  ],

  cheatsheet: `import pandas as pd
c = pd.DataFrame({"customer_id": [1, 2, 3], "city": ["NYC", "LA", "NYC"]})
o = pd.DataFrame({"order_id": [1, 2, 3, 4], "customer_id": [1, 1, 2, 9], "amount": [50, 75, 120, 10]})

print(c.groupby("city").size())                                          # GROUP BY + COUNT(*)
m = c.merge(o, on="customer_id", how="left", indicator=True)             # LEFT JOIN
print(m.groupby("customer_id")["amount"].sum())                           # COALESCE(SUM, 0)
o["rk"] = o.groupby("customer_id")["amount"].rank(method="min", ascending=False)   # RANK() OVER
print(o)`,

  resources: [
    { group: "Official docs", label: "pandas — comparison with SQL", href: "https://pandas.pydata.org/docs/getting_started/comparison/comparison_with_sql.html" },
    { group: "Official docs", label: "pandas — merge, join, concatenate", href: "https://pandas.pydata.org/docs/user_guide/merging.html" },
    { group: "Official docs", label: "GroupBy.rank", href: "https://pandas.pydata.org/docs/reference/api/pandas.core.groupby.SeriesGroupBy.rank.html" },
  ],
};

export default lesson;
