import { useState } from "react";
import { ArrowCounterClockwise, ListPlus } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { eqPy, iterPy, parsePy, py, reprPy } from "@/lib/pyvalue";
import { Label } from "./label";
import { WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

const START = () => [py.int(1), py.int(2), py.int(3)];

/**
 * Each op returns { list, added, shifted, scanned, result, cost } or throws a Python-style error.
 * `shifted` = how many existing items had to move — the reason some ops are O(n).
 */
const OPS = [
  {
    id: "append",
    code: (v) => `nums.append(${v})`,
    needs: "value",
    cost: "O(1)",
    run(list, val) {
      return { list: [...list, val], added: [list.length], shifted: 0 };
    },
  },
  {
    id: "extend",
    code: (v) => `nums.extend(${v})`,
    needs: "value",
    cost: "O(k)",
    run(list, val) {
      const items = iterPy(val);
      return { list: [...list, ...items], added: items.map((_, i) => list.length + i), shifted: 0 };
    },
  },
  {
    id: "insert",
    code: (v, i) => `nums.insert(${i}, ${v})`,
    needs: "both",
    cost: "O(n)",
    run(list, val, idx) {
      let at = idx < 0 ? Math.max(0, list.length + idx) : Math.min(idx, list.length);
      const next = [...list.slice(0, at), val, ...list.slice(at)];
      return { list: next, added: [at], shifted: list.length - at, shiftedFrom: at + 1 };
    },
  },
  {
    id: "pop",
    code: () => "nums.pop()",
    cost: "O(1)",
    run(list) {
      if (!list.length) throw new Error("IndexError: pop from empty list");
      return { list: list.slice(0, -1), result: list[list.length - 1], shifted: 0 };
    },
  },
  {
    id: "pop0",
    code: () => "nums.pop(0)",
    cost: "O(n)",
    run(list) {
      if (!list.length) throw new Error("IndexError: pop from empty list");
      return { list: list.slice(1), result: list[0], shifted: list.length - 1, shiftedFrom: 0 };
    },
  },
  {
    id: "remove",
    code: (v) => `nums.remove(${v})`,
    needs: "value",
    cost: "O(n)",
    run(list, val) {
      const at = list.findIndex((x) => eqPy(x, val));
      if (at < 0) throw new Error("ValueError: list.remove(x): x not in list");
      return { list: [...list.slice(0, at), ...list.slice(at + 1)], shifted: list.length - at - 1, scanned: at + 1, shiftedFrom: at };
    },
  },
  {
    id: "in",
    code: (v) => `${v} in nums`,
    needs: "value",
    cost: "O(n)",
    run(list, val) {
      const at = list.findIndex((x) => eqPy(x, val));
      return { list, result: { k: "bool", v: at >= 0 }, scanned: at >= 0 ? at + 1 : list.length, shifted: 0 };
    },
  },
  {
    id: "clear",
    code: () => "nums.clear()",
    cost: "O(n)",
    run() {
      return { list: [], shifted: 0 };
    },
  },
];

export function ListMethodLab() {
  const [list, setList] = useState(START);
  const [value, setValue] = useState("4");
  const [index, setIndex] = useState("0");
  const [last, setLast] = useState(null);
  const [log, setLog] = useState([]);

  const exec = (op) => {
    let val = null;
    let line = op.code(value.trim(), index.trim());
    try {
      if (op.needs) val = parsePy(value);
      if (op.needs === "both" && !/^-?\d+$/.test(index.trim())) throw new Error("TypeError: index must be an integer");
      const res = op.run(list, val, Number(index));
      setList(res.list);
      setLast({ ...res, op });
      setLog((l) => [{ line, out: res.result ? reprPy(res.result) : null, cost: op.cost, shifted: res.shifted }, ...l].slice(0, 6));
    } catch (e) {
      setLast({ error: e.message, op });
      setLog((l) => [{ line, error: e.message }, ...l].slice(0, 6));
    }
  };

  const reset = () => {
    setList(START());
    setLast(null);
    setLog([]);
  };

  const added = new Set(last?.added || []);

  return (
    <WidgetFrame icon={ListPlus} title="List methods lab" description="Call methods on `nums` and watch what changes — and how many items have to shift." testId="list-method-lab">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-40 space-y-1">
          <Label htmlFor="lm-value">value (any Python literal)</Label>
          <Input id="lm-value" value={value} onChange={(e) => setValue(e.target.value)} className="font-mono" placeholder="4, 'a', [4, 5]" />
        </div>
        <div className="w-20 space-y-1">
          <Label htmlFor="lm-index">index</Label>
          <Input id="lm-index" value={index} onChange={(e) => setIndex(e.target.value)} className="font-mono" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["4", "[4, 5]", "'ab'", "2"].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setValue(v)}
              className={cn("rounded-md border px-2 py-0.5 font-mono text-xs hover:border-primary/50 hover:bg-primary/5", value === v && "border-primary/50 bg-primary/10 text-primary")}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {OPS.map((op) => (
          <Button key={op.id} variant="outline" size="sm" className="font-mono" onClick={() => exec(op)} data-testid={`lm-${op.id}`}>
            {op.code(op.needs ? "x" : "", "i")}
          </Button>
        ))}
        <Button variant="ghost" size="sm" onClick={reset} aria-label="Reset list">
          <ArrowCounterClockwise className="h-3.5 w-3.5" /> Reset
        </Button>
      </div>

      {/* list tape */}
      <div className="scrollbar-theme mt-5 overflow-x-auto pb-2">
        <div className="flex min-h-[72px] items-start gap-1">
          <span className="mr-1 pt-3 font-mono text-sm text-muted-foreground">nums =</span>
          {list.length === 0 ? (
            <span className="pt-3 font-mono text-sm text-muted-foreground">[] (empty)</span>
          ) : (
            list.map((item, i) => {
              const isAdded = added.has(i);
              const isShifted = last && !last.error && last.shifted > 0 && !isAdded && i >= (last.shiftedFrom ?? 0) && (last.op.id !== "insert" || i > (last.added?.[0] ?? -1));
              return (
                <div key={`${i}-${reprPy(item)}`} className="flex flex-col items-center gap-1">
                  <div
                    className={cn(
                      "flex h-11 min-w-11 items-center justify-center rounded-md border px-2 font-mono text-sm transition-colors animate-in fade-in-0 zoom-in-95",
                      isAdded ? "border-success bg-success/15 text-foreground" : isShifted ? "border-warning bg-warning/10" : "bg-muted/40"
                    )}
                  >
                    {reprPy(item)}
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground">{i}</span>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm border border-success bg-success/15" /> added</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm border border-warning bg-warning/10" /> had to shift</span>
        <span className="font-mono">len(nums) = {list.length}</span>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border bg-muted/40" data-testid="lm-log">
        <div className="border-b px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">History</div>
        {log.length === 0 ? (
          <div className="px-3 py-3 text-sm text-muted-foreground">Set value to <code className="prose-code">[4, 5]</code>, press <code className="prose-code">append</code>, then <code className="prose-code">extend</code> — spot the difference. Then try <code className="prose-code">pop(0)</code> on a long list.</div>
        ) : (
          <div className="divide-y">
            {log.map((l, i) => (
              <div key={log.length - i} className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1.5 font-mono text-[12.5px]", i > 0 && "opacity-60")}>
                <span>
                  <span className="text-muted-foreground">&gt;&gt;&gt; </span>
                  {l.line}
                </span>
                {l.error ? (
                  <span className="text-destructive">{l.error}</span>
                ) : (
                  <>
                    {l.out && <span className="text-primary">→ {l.out}</span>}
                    <span className="ml-auto flex items-center gap-2">
                      {l.shifted > 0 && <span className="font-sans text-xs text-warning">{l.shifted} shifted</span>}
                      <Badge variant={l.cost === "O(1)" ? "success" : "warning"} className="font-mono">
                        {l.cost}
                      </Badge>
                    </span>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </WidgetFrame>
  );
}
