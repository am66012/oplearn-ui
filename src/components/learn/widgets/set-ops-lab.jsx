import { useMemo, useState } from "react";
import { CheckCircle, IntersectThree, XCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "./label";
import { WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

const OPS = [
  { id: "union", sym: "|", method: "union", regions: ["a", "both", "b"], note: "items in either set" },
  { id: "inter", sym: "&", method: "intersection", regions: ["both"], note: "items in both sets" },
  { id: "diff", sym: "-", method: "difference", regions: ["a"], note: "in a but not in b" },
  { id: "rdiff", sym: "-", method: "difference", regions: ["b"], flip: true, note: "in b but not in a" },
  { id: "sym", sym: "^", method: "symmetric_difference", regions: ["a", "b"], note: "in exactly one of them" },
];

const isNum = (t) => /^-?\d+(\.\d+)?$/.test(t);
const fmt = (t) => (isNum(t) ? t : `'${t.replace(/^['"]|['"]$/g, "")}'`);
const parse = (text) => {
  const raw = text.split(",").map((x) => x.trim()).filter(Boolean).map((x) => x.replace(/^['"]|['"]$/g, ""));
  return { raw, set: [...new Set(raw)] };
};
const sortItems = (arr) => [...arr].sort((x, y) => (isNum(x) && isNum(y) ? Number(x) - Number(y) : String(x).localeCompare(String(y))));
const reprSet = (arr) => (arr.length ? `{${sortItems(arr).map(fmt).join(", ")}}` : "set()");

// Venn geometry
const CA = { cx: 170, cy: 120, r: 100 };
const CB = { cx: 290, cy: 120, r: 100 };

function RegionItems({ items, x, active }) {
  const shown = sortItems(items).slice(0, 6);
  const extra = items.length - shown.length;
  const start = 120 - ((shown.length + (extra > 0 ? 1 : 0) - 1) * 22) / 2;
  return (
    <g>
      {shown.map((it, i) => (
        <text
          key={it}
          x={x}
          y={start + i * 22 + 5}
          textAnchor="middle"
          className={cn("font-mono text-[14px]", active ? "fill-foreground font-semibold" : "fill-muted-foreground")}
        >
          {fmt(it)}
        </text>
      ))}
      {extra > 0 && (
        <text x={x} y={start + shown.length * 22 + 5} textAnchor="middle" className="fill-muted-foreground text-[11px]">
          +{extra} more
        </text>
      )}
    </g>
  );
}

export function SetOpsLab() {
  const [aText, setA] = useState("1, 2, 3, 4");
  const [bText, setB] = useState("3, 4, 5, 6");
  const [opId, setOp] = useState("inter");
  const op = OPS.find((o) => o.id === opId);

  const { A, B, aOnly, both, bOnly, dupes } = useMemo(() => {
    const pa = parse(aText);
    const pb = parse(bText);
    const bs = new Set(pb.set);
    const as = new Set(pa.set);
    return {
      A: pa.set,
      B: pb.set,
      aOnly: pa.set.filter((x) => !bs.has(x)),
      both: pa.set.filter((x) => bs.has(x)),
      bOnly: pb.set.filter((x) => !as.has(x)),
      dupes: pa.raw.length - pa.set.length + (pb.raw.length - pb.set.length),
    };
  }, [aText, bText]);

  const regionItems = { a: aOnly, both, b: bOnly };
  const result = op.regions.flatMap((r) => regionItems[r]);
  const on = (r) => op.regions.includes(r);
  const expr = op.flip ? `b ${op.sym} a` : `a ${op.sym} b`;
  const methodExpr = op.flip ? `b.${op.method}(a)` : `a.${op.method}(b)`;

  const checks = [
    { code: "a <= b  # subset", ok: aOnly.length === 0 },
    { code: "a >= b  # superset", ok: bOnly.length === 0 },
    { code: "a.isdisjoint(b)", ok: both.length === 0 },
  ];

  return (
    <WidgetFrame icon={IntersectThree} title="Set operations lab" description="Edit the two sets, pick an operator, and see which region it keeps." testId="set-ops-lab">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="set-a">a (comma separated)</Label>
          <Input id="set-a" value={aText} onChange={(e) => setA(e.target.value)} className="font-mono" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="set-b">b (comma separated)</Label>
          <Input id="set-b" value={bText} onChange={(e) => setB(e.target.value)} className="font-mono" />
        </div>
      </div>
      {dupes > 0 && <p className="mt-2 text-xs text-warning">{dupes} duplicate{dupes > 1 ? "s" : ""} removed — a set keeps each value once.</p>}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {OPS.map((o) => (
          <Button key={o.id} size="sm" variant={o.id === opId ? "default" : "outline"} className="font-mono" onClick={() => setOp(o.id)} data-testid={`set-op-${o.id}`}>
            {o.flip ? `b ${o.sym} a` : `a ${o.sym} b`}
          </Button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="rounded-lg border bg-muted/20 p-2">
          <svg viewBox="0 0 460 240" className="w-full" role="img" aria-label={`Venn diagram for ${expr}`}>
            <defs>
              <clipPath id="clip-b">
                <circle cx={CB.cx} cy={CB.cy} r={CB.r} />
              </clipPath>
            </defs>
            {/* region fills: A, B, then the lens drawn over both */}
            <circle {...CA} className={on("a") ? "fill-primary/20" : "fill-card"} />
            <circle {...CB} className={on("b") ? "fill-primary/20" : "fill-card"} />
            <circle {...CA} clipPath="url(#clip-b)" className={on("both") ? "fill-primary/35" : "fill-card"} />
            <circle {...CA} fill="none" strokeWidth={2} className="stroke-primary" />
            <circle {...CB} fill="none" strokeWidth={2} className="stroke-secondary" />
            <text x={CA.cx - 70} y={30} className="fill-primary font-mono text-[16px] font-semibold">a</text>
            <text x={CB.cx + 62} y={30} className="fill-secondary font-mono text-[16px] font-semibold">b</text>
            <RegionItems items={aOnly} x={120} active={on("a")} />
            <RegionItems items={both} x={230} active={on("both")} />
            <RegionItems items={bOnly} x={340} active={on("b")} />
          </svg>
        </div>
        <div className="space-y-3">
          <div className="rounded-lg border bg-muted/40 p-3" data-testid="set-result">
            <div className="font-mono text-xs text-muted-foreground">
              {expr}   # same as {methodExpr}
            </div>
            <div className="mt-1 break-all font-mono text-lg font-semibold">{reprSet(result)}</div>
            <div className="mt-1 text-xs text-muted-foreground">{op.note}</div>
          </div>
          <div className="divide-y rounded-lg border">
            {checks.map((c) => (
              <div key={c.code} className="flex items-center justify-between px-3 py-1.5 font-mono text-[12.5px]">
                {c.code}
                <span className={cn("flex items-center gap-1 font-semibold", c.ok ? "text-success" : "text-muted-foreground")}>
                  {c.ok ? <CheckCircle className="h-4 w-4" weight="fill" /> : <XCircle className="h-4 w-4" weight="fill" />}
                  {c.ok ? "True" : "False"}
                </span>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            len(a) = {A.length}, len(b) = {B.length}. Sets are unordered — items are shown sorted for readability.
          </p>
        </div>
      </div>
    </WidgetFrame>
  );
}
