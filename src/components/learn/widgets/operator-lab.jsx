import { useMemo, useState } from "react";
import { Calculator } from "@phosphor-icons/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/learn/widgets/label";
import { parseNumber, pyBinary } from "@/lib/pysim";
import { PresetChips, TypeBadge, WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

const OPS = [
  { op: "+", name: "add" },
  { op: "-", name: "subtract" },
  { op: "*", name: "multiply" },
  { op: "/", name: "true division", note: "always returns a float" },
  { op: "//", name: "floor division", note: "rounds down toward −∞" },
  { op: "%", name: "remainder", note: "sign follows the divisor" },
  { op: "**", name: "power", note: "ints never overflow" },
];

const PRESETS = [
  { label: "10, 3", a: "10", b: "3" },
  { label: "10, 2", a: "10", b: "2" },
  { label: "-7, 2", a: "-7", b: "2" },
  { label: "7, -2", a: "7", b: "-2" },
  { label: "2, 100", a: "2", b: "100" },
  { label: "7.5, 2", a: "7.5", b: "2" },
  { label: "5, 0", a: "5", b: "0" },
];

export function OperatorLab() {
  const [a, setA] = useState("10");
  const [b, setB] = useState("3");
  const A = parseNumber(a);
  const B = parseNumber(b);

  const rows = useMemo(() => (A && B ? OPS.map((o) => ({ ...o, res: pyBinary(o.op, A, B) })) : []), [A, B]);

  return (
    <WidgetFrame
      icon={Calculator}
      title="Operator lab"
      description="Change a and b — results follow Python 3 rules exactly, instantly."
      testId="operator-lab"
    >
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-28 space-y-1">
          <Label htmlFor="op-a">a</Label>
          <Input id="op-a" value={a} onChange={(e) => setA(e.target.value)} className={cn("font-mono", !A && "border-destructive animate-field-error-blink")} />
        </div>
        <div className="w-28 space-y-1">
          <Label htmlFor="op-b">b</Label>
          <Input id="op-b" value={b} onChange={(e) => setB(e.target.value)} className={cn("font-mono", !B && "border-destructive animate-field-error-blink")} />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <Label>Try</Label>
          <PresetChips
            items={PRESETS}
            active={PRESETS.find((p) => p.a === a && p.b === b)?.label}
            onPick={(p) => {
              setA(p.a);
              setB(p.b);
            }}
          />
        </div>
      </div>

      {!A || !B ? (
        <p className="mt-4 text-sm text-destructive">Enter whole numbers (e.g. 10) or decimals (e.g. 7.5).</p>
      ) : (
        <div className="mt-4 overflow-hidden rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">Expression</th>
                <th className="px-3 py-2 font-medium">Result</th>
                <th className="hidden px-3 py-2 font-medium sm:table-cell">Type</th>
                <th className="hidden px-3 py-2 font-medium md:table-cell">Why</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.op} className="border-t">
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-[13px]">
                    {a.trim()} <span className="font-semibold text-primary">{r.op}</span> {b.trim()}
                  </td>
                  <td className={cn("break-all px-3 py-2 font-mono text-[13px]", r.res.error && "text-destructive")}>
                    {r.res.error || r.res.repr}
                  </td>
                  <td className="hidden px-3 py-2 sm:table-cell">{!r.res.error && <TypeBadge type={r.res.type} />}</td>
                  <td className="hidden px-3 py-2 text-xs text-muted-foreground md:table-cell">{r.note || r.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </WidgetFrame>
  );
}
