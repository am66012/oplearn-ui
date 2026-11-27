import { useState } from "react";
import { ArrowDown, ArrowRight, Table } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { formatFloat } from "@/lib/pysim";
import { WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

const DATA = [
  [3, 7, 1, 5],
  [8, 2, 6, 4],
  [9, 0, 2, 7],
];
const OPS = {
  sum: (xs) => xs.reduce((a, b) => a + b, 0),
  mean: (xs) => xs.reduce((a, b) => a + b, 0) / xs.length,
  max: (xs) => Math.max(...xs),
  argmax: (xs) => xs.indexOf(Math.max(...xs)),
};
// token-driven group tints (one per output value)
const TINTS = ["bg-primary/15", "bg-secondary/15", "bg-warning/15", "bg-success/15"];

const show = (op, v) => (op === "mean" ? formatFloat(v) : String(v));

export function AxisLab() {
  const [axis, setAxis] = useState(0);
  const [op, setOp] = useState("sum");
  const [hover, setHover] = useState(null);

  const R = DATA.length;
  const C = DATA[0].length;
  const groups = axis === null ? [DATA.flat()] : axis === 0 ? DATA[0].map((_, j) => DATA.map((r) => r[j])) : DATA;
  const result = groups.map((g) => OPS[op](g));
  const groupOf = (i, j) => (axis === null ? 0 : axis === 0 ? j : i);
  const resultText = axis === null ? show(op, result[0]) : `[${result.map((v) => show(op, v)).join(", ")}]`;
  const shape = axis === null ? "() — a single number" : axis === 0 ? `(${C},)` : `(${R},)`;

  return (
    <WidgetFrame icon={Table} title="Axis lab" description="`axis` is the dimension that gets **collapsed**. `a.shape` is (3, 4)." testId="axis-lab">
      <div className="flex flex-wrap gap-4">
        <div className="space-y-1">
          <div className="text-xs text-muted-foreground">operation</div>
          <div className="flex flex-wrap gap-1">
            {Object.keys(OPS).map((o) => (
              <Button key={o} size="sm" variant={o === op ? "default" : "outline"} className="font-mono" onClick={() => setOp(o)}>
                {o}
              </Button>
            ))}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-xs text-muted-foreground">axis</div>
          <div className="flex flex-wrap gap-1">
            {[null, 0, 1].map((ax) => (
              <Button key={String(ax)} size="sm" variant={ax === axis ? "default" : "outline"} className="font-mono" onClick={() => setAxis(ax)} data-testid={`axis-${ax}`}>
                {ax === null ? "None" : ax}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid items-center gap-4 md:grid-cols-[auto_auto_minmax(0,1fr)]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
            a {axis === 0 && <span className="flex items-center gap-0.5"><ArrowDown className="h-3 w-3" /> collapse rows</span>}
            {axis === 1 && <span className="flex items-center gap-0.5"><ArrowRight className="h-3 w-3" /> collapse columns</span>}
          </div>
          <div className="inline-grid gap-1" style={{ gridTemplateColumns: `repeat(${C}, minmax(0, 1fr))` }}>
            {DATA.flatMap((row, i) =>
              row.map((v, j) => {
                const g = groupOf(i, j);
                return (
                  <div
                    key={`${i}-${j}`}
                    onMouseEnter={() => setHover(g)}
                    onMouseLeave={() => setHover(null)}
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-md font-mono text-sm ring-1 ring-border transition-colors",
                      TINTS[g % TINTS.length],
                      hover !== null && hover !== g && "opacity-40"
                    )}
                  >
                    {v}
                  </div>
                );
              })
            )}
          </div>
        </div>
        <div className="hidden text-2xl text-muted-foreground md:block">→</div>
        <div className="space-y-2">
          <div className="rounded-lg border bg-muted/40 p-3" data-testid="axis-result">
            <div className="font-mono text-xs text-muted-foreground">
              a.{op}({axis === null ? "" : `axis=${axis}`})
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {result.map((v, g) => (
                <span
                  key={g}
                  onMouseEnter={() => setHover(g)}
                  onMouseLeave={() => setHover(null)}
                  className={cn("rounded-md px-2 py-1 font-mono text-sm font-semibold ring-1 ring-border", TINTS[g % TINTS.length])}
                >
                  {show(op, v)}
                </span>
              ))}
            </div>
            <div className="mt-2 font-mono text-[12px] text-muted-foreground">
              → {resultText} · shape {shape}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Colors show which cells combine into each output. Hover to trace one group.
            {op === "argmax" && " argmax returns the position of the max within each group, not the value."}
          </p>
        </div>
      </div>
    </WidgetFrame>
  );
}
