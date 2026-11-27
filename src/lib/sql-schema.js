/**
 * The practice database used by SQL lessons — built in the browser (SQLite via Pyodide) from
 * the CSVs in public/data. Single source of truth: the SQL runner sends this to Python, and the
 * schema viewer renders it.
 *
 * Notes on the data (synthetic, see scripts/make-datasets.mjs):
 *  - customers: 400 rows, one per customer_id (the CSV's 3 duplicate rows are dropped on load)
 *  - orders: ~1,000 rows from 2022–2024, including 2 "orphan" orders whose customer doesn't exist
 *  - events: 2024 only — visit → add_to_cart → purchase, with a traffic source
 */
export const SQL_TABLES = [
  {
    name: "customers",
    file: "customers.csv",
    dedupe: true,
    grain: "one row per customer",
    columns: [
      ["customer_id", "TEXT", "e.g. C0001 (primary key)"],
      ["signup_date", "TEXT", "YYYY-MM-DD"],
      ["city", "TEXT", "a few values have stray spaces / lowercase"],
      ["plan", "TEXT", "basic · pro · enterprise"],
      ["monthly_fee", "INTEGER", "₹ per month"],
      ["tenure_months", "INTEGER", "months as a customer"],
      ["age", "INTEGER", "NULL when unknown"],
      ["support_tickets", "INTEGER", "tickets filed"],
      ["satisfaction", "INTEGER", "1–5, NULL when not answered"],
      ["churned", "INTEGER", "1 = churned, 0 = active"],
    ],
  },
  {
    name: "orders",
    file: "orders.csv",
    grain: "one row per order",
    columns: [
      ["order_id", "TEXT", "e.g. O00001"],
      ["customer_id", "TEXT", "→ customers.customer_id (2 orphans)"],
      ["order_date", "TEXT", "YYYY-MM-DD, 2022–2024"],
      ["category", "TEXT", "Books · Electronics · Grocery · Fashion"],
      ["amount", "INTEGER", "₹"],
    ],
  },
  {
    name: "events",
    file: "events.csv",
    grain: "one row per event (2024)",
    columns: [
      ["event_id", "TEXT", "e.g. E000001"],
      ["customer_id", "TEXT", "→ customers.customer_id"],
      ["event_date", "TEXT", "YYYY-MM-DD"],
      ["event_type", "TEXT", "visit · add_to_cart · purchase"],
      ["source", "TEXT", "organic · paid · email · referral"],
      ["order_id", "TEXT", "set on purchase events, else NULL"],
    ],
  },
];

/** Python snippet prefix: hands the schema to the in-browser helper module. */
export const sqlSchemaJson = () => JSON.stringify(SQL_TABLES.map(({ name, file, dedupe, columns }) => ({ name, file, dedupe: !!dedupe, columns: columns.map(([c, t]) => [c, t]) })));
