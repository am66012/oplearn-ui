import { useState } from "react";
import { ArrowCounterClockwise, Hash, MagnifyingGlass, Plus } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "./label";
import { WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

/**
 * Teaching model of a dict: open addressing with linear probing, resize at 2/3 full.
 * (CPython uses a smarter probe sequence and randomized string hashes — same idea.)
 */
const toyHash = (key) => {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return h;
};

const SEED = [
  ["apple", "3"],
  ["banana", "5"],
  ["cherry", "7"],
];

function emptyTable(size) {
  return { size, slots: Array(size).fill(null), order: [] };
}

function rawInsert(table, key, value) {
  const probes = [];
  let i = toyHash(key) % table.size;
  for (;;) {
    probes.push(i);
    const slot = table.slots[i];
    if (!slot || slot.key === key) break;
    i = (i + 1) % table.size;
  }
  const isNew = !table.slots[i];
  table.slots[i] = { key, value };
  if (isNew) table.order.push(key);
  return { probes, at: i, isNew };
}

function build(pairs, size = 8) {
  let t = emptyTable(size);
  pairs.forEach(([k, v]) => {
    t = insert(t, k, v).table;
  });
  return t;
}

function insert(table, key, value) {
  let t = { size: table.size, slots: [...table.slots], order: [...table.order] };
  let resized = false;
  const exists = t.slots.some((s) => s?.key === key);
  if (!exists && (t.order.length + 1) > (t.size * 2) / 3) {
    // grow: allocate double and re-insert everything (O(n), but rare → amortized O(1))
    const pairs = t.order.map((k) => [k, t.slots.find((s) => s?.key === k).value]);
    t = emptyTable(t.size * 2);
    pairs.forEach(([k, v]) => rawInsert(t, k, v));
    resized = true;
  }
  const res = rawInsert(t, key, value);
  return { table: t, ...res, resized };
}

function lookup(table, key) {
  const probes = [];
  let i = toyHash(key) % table.size;
  for (let n = 0; n < table.size; n++) {
    probes.push(i);
    const slot = table.slots[i];
    if (!slot) return { probes, found: null };
    if (slot.key === key) return { probes, found: i };
    i = (i + 1) % table.size;
  }
  return { probes, found: null };
}

export function HashTableViz() {
  const [table, setTable] = useState(() => build(SEED));
  const [key, setKey] = useState("date");
  const [value, setValue] = useState("9");
  const [trace, setTrace] = useState(null);

  const k = key.trim();

  const doInsert = () => {
    if (!k) return;
    const res = insert(table, k, value.trim() || "0");
    setTable(res.table);
    setTrace({ kind: "insert", key: k, ...res, hash: toyHash(k), size: res.table.size });
  };

  const doLookup = () => {
    if (!k) return;
    const res = lookup(table, k);
    const listSteps = table.order.includes(k) ? table.order.indexOf(k) + 1 : table.order.length;
    setTrace({ kind: "lookup", key: k, ...res, hash: toyHash(k), size: table.size, listSteps });
  };

  const reset = () => {
    setTable(build(SEED));
    setTrace(null);
  };

  const fill = () => {
    let t = table;
    ["date", "elderberry", "fig", "grape", "kiwi", "lemon", "mango"].forEach((w, i) => {
      t = insert(t, w, String(i + 10)).table;
    });
    setTable(t);
    setTrace(null);
  };

  const probeSet = new Set(trace?.probes || []);
  const hitIdx = trace?.kind === "lookup" ? trace.found : trace?.at;
  const count = table.order.length;

  return (
    <WidgetFrame icon={Hash} title="How a dict finds a key" description="A dict hashes the key to pick a slot, then jumps straight there — no scanning." testId="hash-table-viz">
      <div className="flex flex-wrap items-end gap-2">
        <div className="w-36 space-y-1">
          <Label htmlFor="ht-key">key</Label>
          <Input id="ht-key" value={key} onChange={(e) => setKey(e.target.value)} className="font-mono" />
        </div>
        <div className="w-20 space-y-1">
          <Label htmlFor="ht-value">value</Label>
          <Input id="ht-value" value={value} onChange={(e) => setValue(e.target.value)} className="font-mono" />
        </div>
        <Button size="sm" className="font-mono" onClick={doInsert} data-testid="ht-insert">
          <Plus className="h-3.5 w-3.5" /> d[key] = value
        </Button>
        <Button size="sm" variant="secondary" className="font-mono" onClick={doLookup} data-testid="ht-lookup">
          <MagnifyingGlass className="h-3.5 w-3.5" /> d[key]
        </Button>
        <Button size="sm" variant="outline" onClick={fill}>
          Add 7 fruits
        </Button>
        <Button size="sm" variant="ghost" onClick={reset} aria-label="Reset table">
          <ArrowCounterClockwise className="h-3.5 w-3.5" /> Reset
        </Button>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {table.size} slots · {count} keys · {Math.round((count / table.size) * 100)}% full
            </span>
            <span>grows when over ⅔ full</span>
          </div>
          <div className={cn("grid gap-1", table.size > 8 ? "grid-cols-2" : "grid-cols-1")}>
            {table.slots.map((slot, i) => {
              const probed = probeSet.has(i);
              const hit = i === hitIdx && trace && (trace.kind === "insert" || trace.found != null);
              return (
                <div
                  key={i}
                  className={cn(
                    "flex h-8 items-center gap-2 rounded-md border px-2 font-mono text-[12.5px] transition-colors",
                    hit ? "border-success bg-success/15" : probed ? "border-warning bg-warning/10" : slot ? "bg-card" : "border-dashed bg-muted/30 text-muted-foreground/60"
                  )}
                >
                  <span className="w-5 text-right text-[10px] text-muted-foreground">{i}</span>
                  {slot ? (
                    <>
                      <span className="truncate">{`'${slot.key}'`}</span>
                      <span className="text-muted-foreground">:</span>
                      <span>{slot.value}</span>
                    </>
                  ) : (
                    <span>empty</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-3" data-testid="ht-trace">
          {!trace ? (
            <div className="rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
              Look up <code className="prose-code">banana</code>, then insert keys until the table grows. Watch how few slots are checked.
            </div>
          ) : (
            <div className="space-y-2 rounded-lg border bg-muted/40 p-3 text-sm">
              <div className="font-mono text-[12.5px]">
                hash('{trace.key}') = {trace.hash}
                <br />
                {trace.hash} % {trace.size} = <span className="font-semibold text-primary">{trace.hash % trace.size}</span>
              </div>
              {trace.resized && <Badge variant="warning">Passed ⅔ full → grew to {trace.size} slots and re-inserted every key</Badge>}
              {trace.kind === "insert" ? (
                <p className="text-muted-foreground">
                  {trace.isNew ? "Stored" : "Overwrote"} at slot <span className="font-semibold text-foreground">{trace.at}</span>
                  {trace.probes.length > 1 ? ` after ${trace.probes.length - 1} collision${trace.probes.length > 2 ? "s" : ""} (slot taken → try the next).` : " on the first try."}
                </p>
              ) : (
                <>
                  <p className={cn(trace.found == null ? "text-destructive" : "text-muted-foreground")}>
                    {trace.found == null ? `KeyError: '${trace.key}' — hit an empty slot, so it isn't here.` : `Found at slot ${trace.found}.`}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-md border bg-card p-2">
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">dict</div>
                      <div className="text-lg font-semibold tabular-nums text-success">{trace.probes.length}</div>
                      <div className="text-[11px] text-muted-foreground">slot{trace.probes.length > 1 ? "s" : ""} checked</div>
                    </div>
                    <div className="rounded-md border bg-card p-2">
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">list of pairs</div>
                      <div className="text-lg font-semibold tabular-nums text-warning">{trace.listSteps}</div>
                      <div className="text-[11px] text-muted-foreground">items scanned</div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
          <p className="text-xs leading-relaxed text-muted-foreground">
            Toy hash for illustration. Real Python randomizes string hashes per process — which is also why lists (mutable) can't be keys: their hash would change.
          </p>
        </div>
      </div>
    </WidgetFrame>
  );
}
