import { useMemo, useState } from "react";
import { ArrowRight, TreeStructure } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { formatFloat } from "@/lib/pysim";
import { WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

const ROWS = [
  { customer: "C1", city: "Pune", plan: "basic", fee: 499 },
  { customer: "C2", city: "Delhi", plan: "pro", fee: 999 },
  { customer: "C3", city: "Pune", plan: "pro", fee: 999 },
  { customer: "C4", city: "Mumbai", plan: "basic", fee: 399 },
  { customer: "C5", city: "Delhi", plan: "enterprise", fee: 2499 },
  { customer: "C6", city: "Pune", plan: "basic", fee: 499 },
  { customer: "C7", city: "Mumbai", plan: "pro", fee: 799 },
];
const FUNCS = {
  sum: { f: (xs) => xs.reduce((a, b) => a + b, 0), sql: "SUM" },
  mean: { f: (xs) => xs.reduce((a, b) => a + b, 0) / xs.length, sql: "AVG" },
  count: { f: (xs) => xs.length, sql: "COUNT" },
  max: { f: (xs) => Math.max(...xs), sql: "MAX" },
};
const TINTS = ["bg-primary/15", "bg-secondary/15", "bg-warning/15", "bg-success/15"];
const show = (fn, v) => (fn === "mean" ? formatFloat(Math.round(v * 100) / 100) : String(v));

function Cell({ children, className }) {
  return <td className={cn("px-2 py-1 font-mono text-[12px]", className)}>{children}</td>;
}

export function GroupByLab() {
  const [key, setKey] = useState("city");
  const [fn, setFn] = useState("mean");
  const [mode, setMode] = useState("agg");

  const { keys, groups, values } = useMemo(() => {
    const ks = [...new Set(ROWS.map((r) => r[key]))].sort(); // groupby sorts keys by default
    const gs = Object.fromEntries(ks.map((k) => [k, ROWS.filter((r) => r[key] === k)]));
    const vs = Object.fromEntries(ks.map((k) => [k, FUNCS[fn].f(gs[k].map((r) => r.fee))]));
    return { keys: ks, groups: gs, values: vs };
  }, [key, fn]);
  const tint = (k) => TINTS[keys.indexOf(k) % TINTS.length];

  const code =
    mode === "agg" ? `df.groupby("${key}")["fee"].${fn}()` : `df["${key}_${fn}"] = df.groupby("${key}")["fee"].transform("${fn}")`;
  const sql = mode === "agg" ? `SELECT ${key}, ${FUNCS[fn].sql}(fee) FROM df GROUP BY ${key}` : `-- a window function: ${FUNCS[fn].sql}(fee) OVER (PARTITION BY ${key})`;

  return (
    <WidgetFrame icon={TreeStructure} title="groupby: split → apply → combine" description="Pick a key and a function. `agg` gives one row per group; `transform` gives one value per original row." testId="groupby-lab">
      <div className="flex flex-wrap gap-4">
        {[
          ["group by", ["city", "plan"], key, setKey],
          ["function", Object.keys(FUNCS), fn, setFn],
          ["mode", ["agg", "transform"], mode, setMode],
        ].map(([label, opts, val, set]) => (
          <div key={label} className="space-y-1">
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="flex flex-wrap gap-1">
              {opts.map((o) => (
                <Button key={o} size="sm" variant={o === val ? "default" : "outline"} className="font-mono" onClick={() => set(o)} data-testid={`gb-${o}`}>
                  {o}
                </Button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 space-y-1 rounded-md bg-muted/40 px-3 py-2 font-mono text-[12.5px]">
        <div>{code}</div>
        <div className="text-muted-foreground">{sql}</div>
      </div>

      <div className="scrollbar-theme mt-4 grid items-start gap-3 overflow-x-auto lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,0.8fr)]">
        {/* 1. split */}
        <div className="space-y-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">1 · split</div>
          <div className="space-y-1.5">
            {keys.map((k) => (
              <table key={k} className={cn("w-full overflow-hidden rounded-md ring-1 ring-border", tint(k))}>
                <tbody>
                  {groups[k].map((r) => (
                    <tr key={r.customer}>
                      <Cell className="w-10 text-muted-foreground">{r.customer}</Cell>
                      <Cell className="font-semibold">{r[key]}</Cell>
                      <Cell className="text-right">{r.fee}</Cell>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
          </div>
        </div>
        <ArrowRight className="mt-8 hidden h-4 w-4 text-muted-foreground lg:block" />

        {/* 2. apply */}
        <div className="space-y-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">2 · apply {fn}</div>
          <div className="space-y-1.5">
            {keys.map((k) => (
              <div key={k} className={cn("rounded-md px-2 py-1.5 font-mono text-[12px] ring-1 ring-border", tint(k))}>
                {fn}([{groups[k].map((r) => r.fee).join(", ")}]) = <span className="font-semibold">{show(fn, values[k])}</span>
              </div>
            ))}
          </div>
        </div>
        <ArrowRight className="mt-8 hidden h-4 w-4 text-muted-foreground lg:block" />

        {/* 3. combine */}
        <div className="space-y-1" data-testid="gb-result">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">3 · combine</div>
          {mode === "agg" ? (
            <table className="w-full overflow-hidden rounded-md ring-1 ring-border">
              <thead className="bg-muted/60 text-[11px] text-muted-foreground">
                <tr>
                  <th className="px-2 py-1 text-left font-mono font-medium">{key}</th>
                  <th className="px-2 py-1 text-right font-mono font-medium">fee</th>
                </tr>
              </thead>
              <tbody>
                {keys.map((k) => (
                  <tr key={k} className={tint(k)}>
                    <Cell className="font-semibold">{k}</Cell>
                    <Cell className="text-right">{show(fn, values[k])}</Cell>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full overflow-hidden rounded-md ring-1 ring-border">
              <thead className="bg-muted/60 text-[11px] text-muted-foreground">
                <tr>
                  <th className="px-2 py-1 text-left font-mono font-medium">row</th>
                  <th className="px-2 py-1 text-right font-mono font-medium">{key}_{fn}</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.customer} className={tint(r[key])}>
                    <Cell className="text-muted-foreground">{r.customer}</Cell>
                    <Cell className="text-right">{show(fn, values[r[key]])}</Cell>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="pt-1 text-[11px] text-muted-foreground">
            {mode === "agg" ? `${keys.length} rows — one per group.` : `${ROWS.length} rows — same length as df, so it can be a new column.`}
          </p>
        </div>
      </div>
    </WidgetFrame>
  );
}
