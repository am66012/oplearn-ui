import { useState } from "react";
import { CheckCircle, Drop, XCircle } from "@phosphor-icons/react";
import { Input } from "@/components/ui/input";
import { formatFloat } from "@/lib/pysim";
import { Label } from "./label";
import { PresetChips, WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

const PRESETS = [
  { label: "0.1 + 0.2 vs 0.3", a: "0.1", b: "0.2", c: "0.3" },
  { label: "0.5 + 0.25 vs 0.75", a: "0.5", b: "0.25", c: "0.75" },
  { label: "1.1 + 2.2 vs 3.3", a: "1.1", b: "2.2", c: "3.3" },
  { label: "0.7 + 0.1 vs 0.8", a: "0.7", b: "0.1", c: "0.8" },
];

function Verdict({ ok, children }) {
  return (
    <div className={cn("flex items-center justify-between gap-3 rounded-md border px-3 py-2", ok ? "border-success/30 bg-success/5" : "border-destructive/30 bg-destructive/5")}>
      <code className="font-mono text-[13px]">{children}</code>
      <span className={cn("flex items-center gap-1 font-mono text-[13px] font-semibold", ok ? "text-success" : "text-destructive")}>
        {ok ? <CheckCircle className="h-4 w-4" weight="fill" /> : <XCircle className="h-4 w-4" weight="fill" />}
        {ok ? "True" : "False"}
      </span>
    </div>
  );
}

export function FloatLab() {
  const [a, setA] = useState("0.1");
  const [b, setB] = useState("0.2");
  const [c, setC] = useState("0.3");
  const [tolExp, setTolExp] = useState(9);

  const na = Number(a);
  const nb = Number(b);
  const nc = Number(c);
  const valid = [a, b, c].every((v) => v.trim() !== "" && Number.isFinite(Number(v)));
  const sum = na + nb;
  const diff = Math.abs(sum - nc);
  const tol = Math.pow(10, -tolExp);
  // math.isclose default rel_tol=1e-09
  const isClose = diff <= Math.max(1e-9 * Math.max(Math.abs(sum), Math.abs(nc)), 0);

  return (
    <WidgetFrame
      icon={Drop}
      title="Floating-point lab"
      description="See what's really stored in memory — and how to compare floats safely."
      testId="float-lab"
    >
      <div className="flex flex-wrap items-end gap-3">
        {[
          ["a", a, setA],
          ["b", b, setB],
          ["expected", c, setC],
        ].map(([name, val, set]) => (
          <div key={name} className="w-28 space-y-1">
            <Label>{name}</Label>
            <Input value={val} onChange={(e) => set(e.target.value)} className="font-mono" aria-label={name} />
          </div>
        ))}
        <div className="min-w-0 flex-1 space-y-1">
          <Label>Try</Label>
          <PresetChips
            items={PRESETS}
            active={PRESETS.find((p) => p.a === a && p.b === b && p.c === c)?.label}
            onPick={(p) => {
              setA(p.a);
              setB(p.b);
              setC(p.c);
            }}
          />
        </div>
      </div>

      {valid && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="rounded-lg border bg-muted/40 p-3">
              <div className="text-xs text-muted-foreground">print(a + b)</div>
              <div className="mt-1 break-all font-mono text-lg font-semibold">{formatFloat(sum)}</div>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-muted-foreground">What's actually stored (exact binary value)</div>
              {[
                ["a", na],
                ["b", nb],
                ["expected", nc],
              ].map(([k, v]) => (
                <div key={k} className="flex gap-2 font-mono text-[12px]">
                  <span className="w-16 shrink-0 text-muted-foreground">{k}</span>
                  <span className="break-all">{v.toPrecision(60).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "")}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Verdict ok={sum === nc}>a + b == expected</Verdict>
            <Verdict ok={diff < tol}>
              abs(a + b - expected) {"<"} 1e-{tolExp}
            </Verdict>
            <Verdict ok={isClose}>math.isclose(a + b, expected)</Verdict>
            <div className="space-y-1 pt-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Tolerance: 1e-{tolExp}</span>
                <span>actual difference: {diff === 0 ? "0.0" : diff.toExponential(2)}</span>
              </div>
              <input
                type="range"
                min={1}
                max={18}
                value={tolExp}
                onChange={(e) => setTolExp(Number(e.target.value))}
                className="w-full accent-[hsl(var(--primary))]"
                aria-label="Tolerance exponent"
              />
              <p className="text-xs text-muted-foreground">
                Drag right to make the tolerance tighter — at some point even “equal-looking” floats fail.
              </p>
            </div>
          </div>
        </div>
      )}
    </WidgetFrame>
  );
}
