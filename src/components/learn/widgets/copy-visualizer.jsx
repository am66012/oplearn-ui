import { useMemo, useState } from "react";
import { ArrowCounterClockwise, CheckCircle, Copy, XCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

/**
 * Memory-diagram for `b = a` vs shallow vs deep copy of a nested list.
 * Heap objects: { id, items: Array<{ref:id} | {val:string}> }. Names a/b point at heap ids.
 */
const MODES = [
  { id: "assign", code: "b = a", note: "No copy — two names, one list." },
  { id: "shallow", code: "b = a.copy()", note: "New outer list, but the inner lists are shared." },
  { id: "deep", code: "b = copy.deepcopy(a)", note: "Everything is copied — fully independent." },
];

const ACTIONS = [
  { id: "append", code: "b.append(5)" },
  { id: "inner-append", code: "b[0].append(99)" },
  { id: "rebind", code: "b[0] = [0, 0]" },
  { id: "inner-set", code: "b[1][0] = -1" },
];

function initial(mode) {
  let next = 100;
  const heap = {};
  const make = (items) => {
    const id = next++;
    heap[id] = { id, items };
    return id;
  };
  const i1 = make([{ val: "1" }, { val: "2" }]);
  const i2 = make([{ val: "3" }, { val: "4" }]);
  const a = make([{ ref: i1 }, { ref: i2 }]);
  let b = a;
  if (mode === "shallow") b = make([{ ref: i1 }, { ref: i2 }]);
  if (mode === "deep") {
    const d1 = make([{ val: "1" }, { val: "2" }]);
    const d2 = make([{ val: "3" }, { val: "4" }]);
    b = make([{ ref: d1 }, { ref: d2 }]);
  }
  return { heap, names: { a, b }, next, touched: null };
}

function apply(state, action) {
  const heap = Object.fromEntries(Object.entries(state.heap).map(([k, o]) => [k, { ...o, items: [...o.items] }]));
  const outer = heap[state.names.b];
  let next = state.next;
  let touched = outer.id;
  const refAt = (i) => outer.items[i]?.ref;
  switch (action) {
    case "append":
      outer.items.push({ val: "5" });
      break;
    case "inner-append": {
      const r = refAt(0);
      if (r == null) return { ...state, error: "AttributeError: 'int' object has no attribute 'append'" };
      heap[r].items.push({ val: "99" });
      touched = r;
      break;
    }
    case "rebind": {
      const id = next++;
      heap[id] = { id, items: [{ val: "0" }, { val: "0" }] };
      outer.items[0] = { ref: id };
      break;
    }
    case "inner-set": {
      const r = refAt(1);
      if (r == null) return { ...state, error: "TypeError: 'int' object does not support item assignment" };
      heap[r].items[0] = { val: "-1" };
      touched = r;
      break;
    }
    default:
  }
  return { heap, names: state.names, next, touched, error: null };
}

function repr(heap, id) {
  return `[${heap[id].items.map((it) => (it.ref != null ? repr(heap, it.ref) : it.val)).join(", ")}]`;
}

function reachable(heap, id, acc = new Set()) {
  acc.add(id);
  heap[id].items.forEach((it) => it.ref != null && !acc.has(it.ref) && reachable(heap, it.ref, acc));
  return acc;
}

// ── layout
const SLOT = 44;
const OUTER_X = 92;
const INNER_X = 400;
const ROW = 118;
const INNER_ROW = 66;

function Diagram({ state }) {
  const { heap, names, touched } = state;
  const fromA = reachable(heap, names.a);
  const fromB = reachable(heap, names.b);
  const outers = names.a === names.b ? [names.a] : [names.a, names.b];
  const inners = [];
  outers.forEach((o) => heap[o].items.forEach((it) => it.ref != null && !inners.includes(it.ref) && inners.push(it.ref)));

  const outerY = Object.fromEntries(outers.map((o, i) => [o, 24 + i * ROW]));
  const innerY = Object.fromEntries(inners.map((o, i) => [o, 14 + i * INNER_ROW]));
  const height = Math.max(outers.length * ROW + 20, inners.length * INNER_ROW + 20, 150);

  const boxClass = (id) =>
    cn(
      fromA.has(id) && fromB.has(id) ? "stroke-primary" : "stroke-muted-foreground/40",
      id === touched ? "fill-warning/15" : "fill-card"
    );

  const nameY = (n) => (n === "b" && names.a === names.b ? outerY[names.a] + 46 : outerY[names[n]] + 18);

  return (
    <svg viewBox={`0 0 640 ${height}`} className="w-full" role="img" aria-label="Memory diagram of a and b">
      <defs>
        <marker id="cv-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="fill-muted-foreground" />
        </marker>
      </defs>

      {/* names */}
      {["a", "b"].map((n) => (
        <g key={n}>
          <rect x={6} y={nameY(n) - 13} width={34} height={26} rx={6} className="fill-primary/10 stroke-primary" />
          <text x={23} y={nameY(n) + 5} textAnchor="middle" className="fill-primary font-mono text-[14px] font-semibold">
            {n}
          </text>
          <line x1={40} y1={nameY(n)} x2={OUTER_X - 3} y2={nameY(n)} className="stroke-muted-foreground" strokeWidth={1.5} markerEnd="url(#cv-arrow)" />
        </g>
      ))}

      {/* outer lists */}
      {outers.map((o) => {
        const y = outerY[o];
        const items = heap[o].items;
        const w = Math.max(items.length, 2) * SLOT + 8;
        return (
          <g key={o}>
            <rect x={OUTER_X} y={y - 14} width={w} height={60 + (names.a === names.b ? 20 : 0)} rx={8} strokeWidth={1.5} className={boxClass(o)} />
            <text x={OUTER_X + 6} y={y - 1} className="fill-muted-foreground font-mono text-[10px]">
              list #{o}
            </text>
            {items.map((it, k) => {
              const sx = OUTER_X + 4 + k * SLOT;
              return (
                <g key={k}>
                  <rect x={sx} y={y + 6} width={SLOT - 4} height={30} rx={5} className="fill-muted stroke-border" />
                  {it.ref != null ? (
                    <circle cx={sx + (SLOT - 4) / 2} cy={y + 21} r={4} className="fill-foreground" />
                  ) : (
                    <text x={sx + (SLOT - 4) / 2} y={y + 26} textAnchor="middle" className="fill-foreground font-mono text-[13px]">
                      {it.val}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* pointers outer → inner */}
      {outers.map((o) =>
        heap[o].items.map((it, k) => {
          if (it.ref == null) return null;
          const x1 = OUTER_X + 4 + k * SLOT + (SLOT - 4) / 2;
          const y1 = outerY[o] + 21;
          const x2 = INNER_X - 3;
          const y2 = innerY[it.ref] + 21;
          return (
            <path
              key={`${o}-${k}`}
              d={`M${x1},${y1} C${x1 + 120},${y1} ${x2 - 110},${y2} ${x2},${y2}`}
              fill="none"
              strokeWidth={1.4}
              className={fromA.has(it.ref) && fromB.has(it.ref) ? "stroke-primary" : "stroke-muted-foreground/60"}
              markerEnd="url(#cv-arrow)"
            />
          );
        })
      )}

      {/* inner lists */}
      {inners.map((id) => {
        const y = innerY[id];
        const items = heap[id].items;
        const w = Math.max(items.length, 2) * 40 + 8;
        const shared = fromA.has(id) && fromB.has(id);
        return (
          <g key={id}>
            <rect x={INNER_X} y={y} width={w} height={42} rx={8} strokeWidth={1.5} className={boxClass(id)} />
            {items.map((it, k) => (
              <text key={k} x={INNER_X + 24 + k * 40} y={y + 26} textAnchor="middle" className="fill-foreground font-mono text-[13px]">
                {it.val}
              </text>
            ))}
            <text x={INNER_X + w + 6} y={y + 17} className="fill-muted-foreground font-mono text-[10px]">
              #{id}
            </text>
            {shared && (
              <text x={INNER_X + w + 6} y={y + 31} className="fill-primary text-[10px] font-semibold">
                shared
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function CopyVisualizer() {
  const [mode, setMode] = useState("shallow");
  const [state, setState] = useState(() => initial("shallow"));
  const [history, setHistory] = useState([]);

  const pick = (m) => {
    setMode(m);
    setState(initial(m));
    setHistory([]);
  };

  const act = (a) => {
    const next = apply(state, a.id);
    setState(next);
    setHistory((h) => [...h, a.code]);
  };

  const { heap, names } = state;
  const checks = useMemo(() => {
    const a0 = heap[names.a].items[0]?.ref;
    const b0 = heap[names.b].items[0]?.ref;
    return [
      { code: "a is b", ok: names.a === names.b },
      { code: "a[0] is b[0]", ok: a0 != null && a0 === b0 },
    ];
  }, [heap, names]);

  const modeInfo = MODES.find((m) => m.id === mode);

  return (
    <WidgetFrame icon={Copy} title="Copy visualizer" description="`a = [[1, 2], [3, 4]]`. Pick how `b` is made, then mutate `b` and watch what happens to `a`." testId="copy-visualizer">
      <div className="flex flex-wrap gap-1.5">
        {MODES.map((m) => (
          <Button key={m.id} variant={mode === m.id ? "default" : "outline"} size="sm" className="font-mono" onClick={() => pick(m.id)} data-testid={`cv-mode-${m.id}`}>
            {m.code}
          </Button>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{modeInfo.note}</p>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-muted-foreground">Then:</span>
        {ACTIONS.map((a) => (
          <Button key={a.id} variant="secondary" size="sm" className="font-mono" onClick={() => act(a)} data-testid={`cv-${a.id}`}>
            {a.code}
          </Button>
        ))}
        <Button variant="ghost" size="sm" onClick={() => pick(mode)} aria-label="Reset">
          <ArrowCounterClockwise className="h-3.5 w-3.5" /> Reset
        </Button>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div className="rounded-lg border bg-muted/20 p-2">
          <Diagram state={state} />
        </div>
        <div className="space-y-3">
          <div className="rounded-lg border bg-muted/40 p-3 font-mono text-[12.5px]" data-testid="cv-output">
            <div className="text-muted-foreground">
              # {[modeInfo.code, ...history].join("; ")}
            </div>
            <div className="mt-1">
              <span className="text-muted-foreground">a →</span> <span className={cn(history.length && "font-semibold")}>{repr(heap, names.a)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">b →</span> {repr(heap, names.b)}
            </div>
            {state.error && <div className="mt-1 text-destructive">{state.error}</div>}
          </div>
          <div className="divide-y rounded-lg border">
            {checks.map((c) => (
              <div key={c.code} className="flex items-center justify-between px-3 py-1.5 font-mono text-[13px]">
                {c.code}
                <span className={cn("flex items-center gap-1 font-semibold", c.ok ? "text-primary" : "text-muted-foreground")}>
                  {c.ok ? <CheckCircle className="h-4 w-4" weight="fill" /> : <XCircle className="h-4 w-4" weight="fill" />}
                  {c.ok ? "True" : "False"}
                </span>
              </div>
            ))}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Boxes outlined in <span className="font-semibold text-primary">this color</span> are reachable from both <code className="prose-code">a</code> and{" "}
            <code className="prose-code">b</code> — changing them shows up in both. Highlighted = just changed.
          </p>
        </div>
      </div>
    </WidgetFrame>
  );
}
