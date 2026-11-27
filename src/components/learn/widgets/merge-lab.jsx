import { useMemo, useState } from "react";
import { GitMerge } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

const CUSTOMERS = [
  { customer_id: "C1", name: "Asha" },
  { customer_id: "C2", name: "Ben" },
  { customer_id: "C3", name: "Chen" },
];
const ORDERS = [
  { order_id: "O1", customer_id: "C1", amount: 250 },
  { order_id: "O2", customer_id: "C1", amount: 90 },
  { order_id: "O3", customer_id: "C3", amount: 400 },
  { order_id: "O4", customer_id: "C9", amount: 120 },
];
const HOWS = ["inner", "left", "right", "outer"];
const SQL = { inner: "INNER JOIN", left: "LEFT JOIN", right: "RIGHT JOIN", outer: "FULL OUTER JOIN" };
const ORIGIN = { both: "both", left_only: "left_only", right_only: "right_only" };

function mergeRows(how) {
  const rows = [];
  for (const c of CUSTOMERS) {
    const matches = ORDERS.filter((o) => o.customer_id === c.customer_id);
    if (matches.length) matches.forEach((o) => rows.push({ ...c, ...o, _merge: ORIGIN.both }));
    else if (how === "left" || how === "outer") rows.push({ ...c, order_id: null, amount: null, _merge: ORIGIN.left_only });
  }
  if (how === "right" || how === "outer") {
    for (const o of ORDERS) if (!CUSTOMERS.some((c) => c.customer_id === o.customer_id)) rows.push({ customer_id: o.customer_id, name: null, order_id: o.order_id, amount: o.amount, _merge: ORIGIN.right_only });
  }
  if (how === "right") {
    // pandas keeps the right frame's order for how="right"
    const order = ORDERS.map((o) => o.order_id);
    rows.sort((a, b) => order.indexOf(a.order_id) - order.indexOf(b.order_id));
  }
  return rows;
}

const NaN_ = () => <span className="font-semibold text-warning">NaN</span>;
const BADGE = { both: "success", left_only: "secondary", right_only: "warning" };

function MiniTable({ title, rows, cols }) {
  return (
    <div className="space-y-1">
      <div className="font-mono text-[11px] text-muted-foreground">{title}</div>
      <table className="overflow-hidden rounded-md text-[12px] ring-1 ring-border">
        <thead className="bg-muted/60 text-muted-foreground">
          <tr>{cols.map((c) => <th key={c} className="px-2 py-1 text-left font-mono font-medium">{c}</th>)}</tr>
        </thead>
        <tbody className="font-mono">
          {rows.map((r, i) => (
            <tr key={i} className="border-t">{cols.map((c) => <td key={c} className="px-2 py-1">{r[c]}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function MergeLab() {
  const [how, setHow] = useState("inner");
  const rows = useMemo(() => mergeRows(how), [how]);
  const cols = ["customer_id", "name", "order_id", "amount"];

  return (
    <WidgetFrame icon={GitMerge} title="Merge lab" description="Join customers to orders on `customer_id`. Pick `how` and see which rows survive — and where NaN appears." testId="merge-lab">
      <div className="flex flex-wrap gap-1">
        {HOWS.map((h) => (
          <Button key={h} size="sm" variant={h === how ? "default" : "outline"} className="font-mono" onClick={() => setHow(h)} data-testid={`merge-${h}`}>
            how="{h}"
          </Button>
        ))}
      </div>
      <div className="mt-3 space-y-1 rounded-md bg-muted/40 px-3 py-2 font-mono text-[12.5px]">
        <div>customers.merge(orders, on="customer_id", how="{how}", indicator=True)</div>
        <div className="text-muted-foreground">SELECT * FROM customers {SQL[how]} orders USING (customer_id)</div>
      </div>

      <div className="scrollbar-theme mt-4 flex flex-wrap items-start gap-4 overflow-x-auto">
        <MiniTable title="customers (left)" rows={CUSTOMERS} cols={["customer_id", "name"]} />
        <MiniTable title="orders (right)" rows={ORDERS} cols={["order_id", "customer_id", "amount"]} />
        <div className="space-y-1" data-testid="merge-result">
          <div className="font-mono text-[11px] text-muted-foreground">result · {rows.length} rows</div>
          <table className="overflow-hidden rounded-md text-[12px] ring-1 ring-primary/30">
            <thead className="bg-primary/10 text-muted-foreground">
              <tr>
                {cols.map((c) => <th key={c} className="px-2 py-1 text-left font-mono font-medium">{c}</th>)}
                <th className="px-2 py-1 text-left font-mono font-medium">_merge</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              {rows.map((r, i) => (
                <tr key={i} className={cn("border-t", r._merge !== "both" && "bg-warning/5")}>
                  {cols.map((c) => <td key={c} className="px-2 py-1">{r[c] == null ? <NaN_ /> : r[c]}</td>)}
                  <td className="px-2 py-1"><Badge variant={BADGE[r._merge]} className="font-mono">{r._merge}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Notice: C1 has two orders, so it appears twice — merges can add rows. Ben (C2) has no orders; order O4 has no customer.
      </p>
    </WidgetFrame>
  );
}
