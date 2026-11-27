/**
 * Generates the synthetic practice datasets served at /data/*.csv and copied into the
 * in-browser Python filesystem (data/customers.csv, data/orders.csv).
 *
 *   node scripts/make-datasets.mjs
 *
 * Deterministic (seeded), so lesson outputs stay stable. Includes a little realistic mess on
 * purpose — missing values, a few duplicate rows, untidy city names, orphan orders — so the
 * cleaning and merging lessons have something to find.
 */
import fs from "node:fs";
import path from "node:path";

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(42);
const pick = (arr, weights) => {
  if (!weights) return arr[Math.floor(rand() * arr.length)];
  let r = rand() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < arr.length; i++) if ((r -= weights[i]) < 0) return arr[i];
  return arr[arr.length - 1];
};
const randint = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
const normal = (mu, sd) => mu + sd * Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(2 * Math.PI * rand());
const poisson = (lambda) => {
  let k = 0;
  let p = Math.exp(-lambda);
  let s = p;
  const u = rand();
  while (u > s) {
    k++;
    p *= lambda / k;
    s += p;
  }
  return k;
};
const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);

const CITIES = ["Mumbai", "Delhi", "Bengaluru", "Pune", "Hyderabad", "Chennai"];
const PLANS = { basic: 499, pro: 999, enterprise: 2499 };
const ASOF = new Date("2025-01-01");

// ── customers
const customers = [];
for (let i = 1; i <= 400; i++) {
  const plan = pick(["basic", "pro", "enterprise"], [50, 35, 15]);
  const signup = addDays(new Date("2022-01-15"), randint(0, 1050));
  const tenure = Math.max(1, Math.round((ASOF - signup) / (30.4 * 86400000)));
  const tickets = poisson(plan === "enterprise" ? 1.2 : 2);
  let satisfaction = Math.min(5, Math.max(1, Math.round(normal(4 - tickets * 0.35, 0.8))));
  const age = Math.min(70, Math.max(18, Math.round(normal(36, 10))));
  const fee = PLANS[plan] - (rand() < 0.15 ? Math.round(PLANS[plan] * 0.2) : 0); // some discounts
  // churn risk: more tickets, lower satisfaction, short tenure, basic plan
  const z = -1.2 + 0.45 * tickets - 0.6 * (satisfaction - 3) - 0.03 * tenure + (plan === "basic" ? 0.5 : 0);
  const churned = rand() < 1 / (1 + Math.exp(-z)) ? 1 : 0;
  let city = pick(CITIES, [22, 20, 20, 14, 14, 10]);
  if (rand() < 0.03) city = ` ${city.toLowerCase()} `; // untidy text to clean
  customers.push({
    customer_id: `C${String(i).padStart(4, "0")}`,
    signup_date: iso(signup),
    city,
    plan,
    monthly_fee: fee,
    tenure_months: tenure,
    age: rand() < 0.06 ? "" : age, // missing ages
    support_tickets: tickets,
    satisfaction: rand() < 0.08 ? "" : satisfaction, // missing satisfaction
    churned,
  });
}
// three exact duplicate rows (a classic data-cleaning catch)
customers.push({ ...customers[10] }, { ...customers[57] }, { ...customers[203] });

// ── orders
const CATEGORIES = { Books: [150, 900], Electronics: [1500, 45000], Grocery: [200, 2500], Fashion: [500, 6000] };
const orders = [];
let orderNo = 1;
for (const c of customers.slice(0, 400)) {
  const n = rand() < 0.12 ? 0 : poisson(c.plan === "enterprise" ? 5 : c.plan === "pro" ? 3.5 : 2.2); // some never order
  for (let k = 0; k < n; k++) {
    const cat = pick(Object.keys(CATEGORIES), [25, 15, 40, 20]);
    const [lo, hi] = CATEGORIES[cat];
    const date = addDays(new Date(c.signup_date), randint(0, Math.max(1, Math.round((ASOF - new Date(c.signup_date)) / 86400000) - 1)));
    orders.push({
      order_id: `O${String(orderNo++).padStart(5, "0")}`,
      customer_id: c.customer_id,
      order_date: iso(date),
      category: cat,
      amount: Math.round(lo + (hi - lo) * Math.pow(rand(), 2)),
    });
  }
}
// orphan orders: customer ids that don't exist (for outer-join demos)
for (const cid of ["C9998", "C9999"]) {
  orders.push({ order_id: `O${String(orderNo++).padStart(5, "0")}`, customer_id: cid, order_date: "2024-06-01", category: "Books", amount: 499 });
}
orders.sort((a, b) => a.order_date.localeCompare(b.order_date) || a.order_id.localeCompare(b.order_id));

// ── events (2024 only): visit → add_to_cart → purchase, with a traffic source.
// Generated AFTER customers/orders so their random stream — and their files — stay unchanged.
const SOURCES = ["organic", "paid", "email", "referral"];
const SOURCE_W = [40, 30, 15, 15];
const YEAR_START = new Date("2024-01-01");
const YEAR_END = new Date("2024-12-31");
const events = [];
const real = new Set(customers.slice(0, 400).map((c) => c.customer_id));
// every 2024 order is a purchase, preceded the same day by a visit and an add_to_cart
for (const o of orders) {
  if (!real.has(o.customer_id) || o.order_date < "2024-01-01" || o.order_date > "2024-12-31") continue;
  const source = pick(SOURCES, SOURCE_W);
  events.push({ customer_id: o.customer_id, event_date: o.order_date, event_type: "visit", source, order_id: "" });
  events.push({ customer_id: o.customer_id, event_date: o.order_date, event_type: "add_to_cart", source, order_id: "" });
  events.push({ customer_id: o.customer_id, event_date: o.order_date, event_type: "purchase", source, order_id: o.order_id });
}
// plus browsing sessions that don't convert (some abandon the cart)
for (const c of customers.slice(0, 400)) {
  const from = new Date(Math.max(new Date(c.signup_date), YEAR_START));
  if (from > YEAR_END) continue;
  const span = Math.round((YEAR_END - from) / 86400000);
  const n = poisson(c.churned ? 3 : 6);
  for (let k = 0; k < n; k++) {
    const date = iso(addDays(from, randint(0, span)));
    const source = pick(SOURCES, SOURCE_W);
    events.push({ customer_id: c.customer_id, event_date: date, event_type: "visit", source, order_id: "" });
    if (rand() < 0.35) events.push({ customer_id: c.customer_id, event_date: date, event_type: "add_to_cart", source, order_id: "" });
  }
}
const STEP = { visit: 0, add_to_cart: 1, purchase: 2 };
events.sort((a, b) => a.event_date.localeCompare(b.event_date) || a.customer_id.localeCompare(b.customer_id) || STEP[a.event_type] - STEP[b.event_type]);
events.forEach((e, i) => (e.event_id = `E${String(i + 1).padStart(6, "0")}`));
const eventRows = events.map(({ event_id, customer_id, event_date, event_type, source, order_id }) => ({ event_id, customer_id, event_date, event_type, source, order_id }));

const toCsv = (rows) => {
  const cols = Object.keys(rows[0]);
  const esc = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n") + "\n";
};

const out = path.join(import.meta.dirname, "..", "public", "data");
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "customers.csv"), toCsv(customers));
fs.writeFileSync(path.join(out, "orders.csv"), toCsv(orders));
fs.writeFileSync(path.join(out, "events.csv"), toCsv(eventRows));
console.log(`customers.csv: ${customers.length} rows, orders.csv: ${orders.length} rows, events.csv: ${eventRows.length} rows → ${out}`);
