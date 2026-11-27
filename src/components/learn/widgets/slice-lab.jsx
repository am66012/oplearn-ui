import { useState } from "react";
import { Scissors } from "@phosphor-icons/react";
import { Input } from "@/components/ui/input";
import { pyStrRepr, sliceIndices } from "@/lib/pysim";
import { Label } from "./label";
import { PresetChips, WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

const PRESETS = {
  str: [
    { s: "1", e: "4", st: "" },
    { s: "", e: "2", st: "" },
    { s: "2", e: "", st: "" },
    { s: "-3", e: "", st: "" },
    { s: "", e: "", st: "2" },
    { s: "", e: "", st: "-1" },
    { s: "4", e: "1", st: "-1" },
  ],
  list: [
    { s: "1", e: "4", st: "" },
    { s: "", e: "3", st: "" },
    { s: "3", e: "", st: "" },
    { s: "", e: "", st: "" },
    { s: "", e: "", st: "2" },
    { s: "", e: "", st: "-1" },
    { s: "-4", e: "-1", st: "" },
    { s: "10", e: "20", st: "" },
  ],
};

// Labels are built at runtime: a literal slice label in source would be picked up by Tailwind as an arbitrary CSS property.
const labelOf = (p) => `[${p.s}:${p.e}${p.st ? ":" + p.st : ""}]`;
Object.values(PRESETS).forEach((list) => list.forEach((p) => (p.label = labelOf(p))));

const toInt = (v) => (v.trim() === "" ? null : /^-?\d+$/.test(v.trim()) ? Number(v) : NaN);

/** Slicing playground for strings (`kind="str"`) or lists (`kind="list"`). */
export function SliceLab({ kind = "str" }) {
  const isList = kind === "list";
  const name = isList ? "nums" : "word";
  const [source, setSource] = useState(isList ? "0, 1, 2, 3, 4, 5, 6" : "python");
  const [s, setS] = useState("1");
  const [e, setE] = useState("4");
  const [st, setSt] = useState("");
  const [focus, setFocus] = useState(null);

  const items = isList
    ? source
        .split(",")
        .map((x) => x.trim())
        .filter((x) => x !== "")
        .slice(0, 12)
    : [...source];
  const show = (x) => (isList ? x : x === " " ? "␣" : x);
  const repr = (arr) => (isList ? `[${arr.join(", ")}]` : pyStrRepr(arr.join("")));

  const start = toInt(s);
  const stop = toInt(e);
  const step = toInt(st);
  const invalid = [start, stop, step].some((v) => Number.isNaN(v));
  const res = invalid ? null : sliceIndices(items.length, start, stop, step);
  const order = new Map((res?.indices || []).map((idx, i) => [idx, i + 1]));
  const out = res?.indices ? res.indices.map((i) => items[i]) : [];
  const expr = `${name}[${s.trim()}:${e.trim()}${st.trim() ? ":" + st.trim() : ""}]`;
  const presets = PRESETS[kind];

  return (
    <WidgetFrame
      icon={Scissors}
      title={isList ? "List slicing lab" : "Slicing lab"}
      description={`\`${name}[start:stop:step]\` — stop is exclusive. Blank means “use the default”.`}
      testId={`slice-lab-${kind}`}
    >
      <div className="flex flex-wrap items-end gap-3">
        <div className={cn("space-y-1", isList ? "w-56" : "w-40")}>
          <Label htmlFor={`slice-src-${kind}`}>{isList ? `${name} (comma separated)` : name}</Label>
          <Input id={`slice-src-${kind}`} value={source} maxLength={isList ? 60 : 16} onChange={(ev) => setSource(ev.target.value)} className="font-mono" />
        </div>
        {[
          ["start", s, setS],
          ["stop", e, setE],
          ["step", st, setSt],
        ].map(([label, val, set]) => (
          <div key={label} className="w-20 space-y-1">
            <Label>{label}</Label>
            <Input value={val} onChange={(ev) => set(ev.target.value)} placeholder="—" className="font-mono" aria-label={label} />
          </div>
        ))}
      </div>
      <div className="mt-3">
        <PresetChips
          items={presets}
          active={presets.find((p) => p.s === s && p.e === e && p.st === st)?.label}
          onPick={(p) => {
            setS(p.s);
            setE(p.e);
            setSt(p.st);
          }}
        />
      </div>

      <div className="scrollbar-theme mt-5 overflow-x-auto pb-2">
        <div className="inline-flex flex-col gap-1">
          <div className="flex gap-1">
            {items.map((_, i) => (
              <div key={i} className="w-11 text-center font-mono text-[11px] text-muted-foreground">{i}</div>
            ))}
          </div>
          <div className="flex gap-1">
            {items.map((ch, i) => {
              const n = order.get(i);
              return (
                <button
                  type="button"
                  key={i}
                  onMouseEnter={() => setFocus(i)}
                  onMouseLeave={() => setFocus(null)}
                  onFocus={() => setFocus(i)}
                  onBlur={() => setFocus(null)}
                  className={cn(
                    "relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-md border font-mono transition-colors",
                    String(ch).length > 3 ? "text-xs" : "text-lg",
                    n ? "border-primary bg-primary text-primary-foreground" : "bg-muted/40 text-muted-foreground"
                  )}
                >
                  {show(ch)}
                  {n && (
                    <span className="absolute right-0.5 top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-secondary px-1 text-[9px] font-semibold text-secondary-foreground">
                      {n}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex gap-1">
            {items.map((_, i) => (
              <div key={i} className="w-11 text-center font-mono text-[11px] text-muted-foreground">{i - items.length}</div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-lg border bg-muted/40 p-3">
          <div className="font-mono text-xs text-muted-foreground">{expr}</div>
          <div className={cn("mt-1 break-all font-mono text-lg font-semibold", (invalid || res?.error) && "text-base text-destructive")}>
            {invalid ? "TypeError: slice indices must be integers or None" : res.error ? res.error : repr(out)}
          </div>
        </div>
        <div className="rounded-lg border p-3 text-sm text-muted-foreground">
          {focus != null ? (
            <span className="font-mono text-[13px]">
              {name}[{focus}] == {name}[{focus - items.length}] == {isList ? items[focus] : pyStrRepr(items[focus])}
            </span>
          ) : (
            <span>
              Hover an item to see its positive and negative index. Numbered badges show the order items are picked.
              {isList && " Out-of-range slices never raise — they just return fewer items."}
            </span>
          )}
        </div>
      </div>
    </WidgetFrame>
  );
}
