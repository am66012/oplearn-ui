import { useMemo, useState } from "react";
import { CheckCircle, GridFour, XCircle } from "@phosphor-icons/react";
import { Input } from "@/components/ui/input";
import { Label } from "./label";
import { PresetChips, WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

const PRESETS = [
  { label: "(3,4) + scalar", a: "3,4", b: "" },
  { label: "(3,4) + (4,)", a: "3,4", b: "4" },
  { label: "(3,1) + (1,4)", a: "3,1", b: "1,4" },
  { label: "(4,1) + (3,)", a: "4,1", b: "3" },
  { label: "(3,4) + (3,)", a: "3,4", b: "3" },
  { label: "(2,3) + (3,1)", a: "2,3", b: "3,1" },
];

const parseShape = (text) => {
  const t = text.trim().replace(/[()]/g, "");
  if (!t) return [];
  const parts = t.split(",").map((s) => s.trim()).filter(Boolean);
  if (!parts.every((p) => /^\d+$/.test(p) && Number(p) > 0)) return null;
  return parts.map(Number);
};
const fmt = (s) => `(${s.join(", ")}${s.length === 1 ? "," : ""})`;

/** NumPy broadcasting: align shapes on the right; each pair must be equal or contain a 1. */
function broadcast(a, b) {
  const n = Math.max(a.length, b.length);
  const pa = [...Array(n - a.length).fill(null), ...a];
  const pb = [...Array(n - b.length).fill(null), ...b];
  const rows = pa.map((x, i) => {
    const y = pb[i];
    const xa = x ?? 1;
    const yb = y ?? 1;
    const ok = xa === yb || xa === 1 || yb === 1;
    return { a: x, b: y, ok, out: ok ? Math.max(xa, yb) : null };
  });
  return { rows, ok: rows.every((r) => r.ok), shape: rows.map((r) => r.out) };
}

/** Value of a (≤2-D) array at result cell (i, j), plus whether that cell is a broadcast copy. */
function cell(shape, base, i, j) {
  const s = [...Array(Math.max(0, 2 - shape.length)).fill(1), ...shape];
  const r = s[0] > 1 ? i : 0;
  const c = s[1] > 1 ? j : 0;
  return { v: base(r, c, s[1]), copy: r !== i || c !== j };
}

function Grid({ title, rows, cols, at, tone }) {
  return (
    <div className="space-y-1">
      <div className="text-center font-mono text-[11px] text-muted-foreground">{title}</div>
      <div className="inline-grid gap-0.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: rows }).flatMap((_, i) =>
          Array.from({ length: cols }).map((__, j) => {
            const { v, copy } = at(i, j);
            return (
              <div
                key={`${i}-${j}`}
                className={cn(
                  "flex h-8 w-9 items-center justify-center rounded-sm font-mono text-xs",
                  tone === "result" ? "bg-primary/15 font-semibold text-foreground ring-1 ring-primary/30" : copy ? "border border-dashed text-muted-foreground/70" : "bg-card ring-1 ring-border"
                )}
                title={copy ? "copied by broadcasting (no real memory used)" : undefined}
              >
                {v}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function BroadcastLab() {
  const [aText, setA] = useState("3,1");
  const [bText, setB] = useState("1,4");
  const A = parseShape(aText);
  const B = parseShape(bText);
  const res = useMemo(() => (A && B ? broadcast(A, B) : null), [aText, bText]); // eslint-disable-line react-hooks/exhaustive-deps

  const drawable = res?.ok && res.shape.length <= 2 && res.shape.every((d) => d <= 6);
  const [R, C] = res?.ok ? [...Array(Math.max(0, 2 - res.shape.length)).fill(1), ...res.shape] : [0, 0];
  const baseA = (r, c, cols) => (r * cols + c) * 10;
  const baseB = (r, c, cols) => r * cols + c;

  return (
    <WidgetFrame icon={GridFour} title="Broadcasting lab" description="Type two shapes. NumPy lines them up from the **right**; each pair must match or one must be 1." testId="broadcast-lab">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-28 space-y-1">
          <Label htmlFor="bc-a">a.shape</Label>
          <Input id="bc-a" value={aText} onChange={(e) => setA(e.target.value)} className="font-mono" placeholder="3,4" />
        </div>
        <span className="pb-2 font-mono text-muted-foreground">+</span>
        <div className="w-28 space-y-1">
          <Label htmlFor="bc-b">b.shape</Label>
          <Input id="bc-b" value={bText} onChange={(e) => setB(e.target.value)} className="font-mono" placeholder="(blank = scalar)" />
        </div>
      </div>
      <div className="mt-3">
        <PresetChips
          items={PRESETS}
          active={PRESETS.find((p) => p.a === aText && p.b === bText)?.label}
          onPick={(p) => {
            setA(p.a);
            setB(p.b);
          }}
        />
      </div>

      {!res ? (
        <p className="mt-4 text-sm text-destructive">Shapes are comma-separated positive integers, e.g. 3,4.</p>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
          <div className="overflow-hidden rounded-lg border" data-testid="bc-table">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-1.5 text-left font-medium">a</th>
                  <th className="px-3 py-1.5 text-left font-medium">b</th>
                  <th className="px-3 py-1.5 text-left font-medium">result</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {res.rows.map((r, i) => (
                  <tr key={i} className={cn("border-t", !r.ok && "bg-destructive/10")}>
                    <td className="px-3 py-1.5">{r.a ?? <span className="text-muted-foreground">·</span>}</td>
                    <td className="px-3 py-1.5">{r.b ?? <span className="text-muted-foreground">·</span>}</td>
                    <td className="px-3 py-1.5">
                      {r.ok ? (
                        <span className="flex items-center gap-1">
                          <CheckCircle className="h-3.5 w-3.5 text-success" weight="fill" /> {r.out}
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-destructive">
                          <XCircle className="h-3.5 w-3.5" weight="fill" /> {r.a} ≠ {r.b}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className={cn("border-t px-3 py-2 font-mono text-[12.5px]", res.ok ? "text-foreground" : "text-destructive")} data-testid="bc-result">
              {res.ok ? `→ shape ${fmt(res.shape)}` : `ValueError: operands could not be broadcast together with shapes ${fmt(A)} ${fmt(B)}`}
            </div>
          </div>

          {drawable ? (
            <div className="scrollbar-theme flex flex-wrap items-center gap-3 overflow-x-auto">
              <Grid title={`a ${fmt(A)}`} rows={R} cols={C} at={(i, j) => cell(A, baseA, i, j)} />
              <span className="font-mono text-lg text-muted-foreground">+</span>
              <Grid title={`b ${fmt(B)}`} rows={R} cols={C} at={(i, j) => cell(B, baseB, i, j)} />
              <span className="font-mono text-lg text-muted-foreground">=</span>
              <Grid
                title={`result ${fmt(res.shape)}`}
                rows={R}
                cols={C}
                tone="result"
                at={(i, j) => ({ v: cell(A, baseA, i, j).v + cell(B, baseB, i, j).v, copy: false })}
              />
              <p className="w-full text-xs text-muted-foreground">Dashed cells are “stretched” copies — NumPy reuses the same values without allocating memory for them.</p>
            </div>
          ) : (
            res.ok && <p className="text-sm text-muted-foreground">Result is too large to draw — the rule still applies dimension by dimension.</p>
          )}
        </div>
      )}
    </WidgetFrame>
  );
}
