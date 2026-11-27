import { useMemo, useState } from "react";
import { ArrowsSplit } from "@phosphor-icons/react";
import { Input } from "@/components/ui/input";
import { TYPE_NAME, iterPy, parsePy, py, reprPy } from "@/lib/pyvalue";
import { Label } from "./label";
import { PresetChips, TypeBadge, WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

const PRESETS = [
  { label: "x, y", lhs: "x, y", rhs: "(10, 20)" },
  { label: "first, *middle, last", lhs: "first, *middle, last", rhs: "(1, 2, 3, 4, 5)" },
  { label: "head, *tail", lhs: "head, *tail", rhs: '"hey"' },
  { label: "name, (age, role)", lhs: "name, (age, role)", rhs: '("Alice", (28, "Engineer"))' },
  { label: "a, b  ← 3 values", lhs: "a, b", rhs: "(1, 2, 3)" },
  { label: "a, b, c  ← 2 values", lhs: "a, b, c", rhs: "(1, 2)" },
  { label: "*rest, last", lhs: "*rest, last", rhs: "[1]" },
  { label: "x, y  ← int", lhs: "x, y", rhs: "5" },
];

// Token-driven palette so every theme works (one color per top-level target).
const TONES = [
  "border-primary bg-primary/15 text-foreground",
  "border-secondary bg-secondary/15 text-foreground",
  "border-warning bg-warning/15 text-foreground",
  "border-success bg-success/15 text-foreground",
  "border-destructive bg-destructive/15 text-foreground",
  "border-accent bg-accent/15 text-foreground",
];

/** Parse an assignment target list: names, one *name, nested (a, b). */
function parseTargets(text) {
  const src = text.trim();
  let i = 0;
  const ws = () => {
    while (i < src.length && /\s/.test(src[i])) i++;
  };
  const list = (close) => {
    const items = [];
    for (;;) {
      ws();
      items.push(target());
      ws();
      if (src[i] === ",") {
        i++;
        ws();
        if (close ? src[i] === close : i >= src.length) break;
        continue;
      }
      break;
    }
    if (close) {
      if (src[i] !== close) throw new Error("SyntaxError: expected ')'");
      i++;
    }
    return items;
  };
  const target = () => {
    ws();
    if (src[i] === "(") {
      i++;
      return { kind: "nested", items: list(")") };
    }
    const star = src[i] === "*";
    if (star) i++;
    const m = /^[A-Za-z_]\w*/.exec(src.slice(i));
    if (!m) throw new Error("SyntaxError: cannot assign to that — use variable names");
    i += m[0].length;
    return { kind: star ? "star" : "name", name: m[0] };
  };
  if (!src) throw new Error("SyntaxError: nothing to assign to");
  const items = list(null);
  ws();
  if (i < src.length) throw new Error("SyntaxError: invalid syntax");
  // a single name without comma is plain assignment, not unpacking
  if (items.length === 1 && items[0].kind === "name" && !src.includes(",")) return { single: items[0] };
  return { items };
}

/** Python unpacking semantics → [{ name, value, tone }] or throws a Python-style error. */
function unpack(targets, value, tone, out) {
  if (!["list", "tuple", "str"].includes(value.k)) throw new Error(`TypeError: cannot unpack non-iterable ${TYPE_NAME[value.k]} object`);
  const items = iterPy(value);
  const stars = targets.filter((t) => t.kind === "star").length;
  if (stars > 1) throw new Error("SyntaxError: multiple starred expressions in assignment");
  const n = targets.length;
  if (!stars && items.length > n) throw new Error(`ValueError: too many values to unpack (expected ${n})`);
  if (!stars && items.length < n) throw new Error(`ValueError: not enough values to unpack (expected ${n}, got ${items.length})`);
  if (stars && items.length < n - 1) throw new Error(`ValueError: not enough values to unpack (expected at least ${n - 1}, got ${items.length})`);

  const starAt = targets.findIndex((t) => t.kind === "star");
  const after = starAt < 0 ? 0 : n - starAt - 1;
  const owners = []; // which top-level target each item belongs to
  let k = 0;
  targets.forEach((t, ti) => {
    const myTone = tone ?? ti;
    if (t.kind === "star") {
      const take = items.length - k - after;
      const slice = items.slice(k, k + take);
      slice.forEach(() => owners.push(myTone));
      out.push({ name: t.name, value: py.list(slice), tone: myTone, star: true });
      k += take;
    } else if (t.kind === "nested") {
      owners.push(myTone);
      unpack(t.items, items[k], myTone, out);
      k += 1;
    } else {
      owners.push(myTone);
      out.push({ name: t.name, value: items[k], tone: myTone });
      k += 1;
    }
  });
  return owners;
}

export function UnpackingLab() {
  const [lhs, setLhs] = useState("first, *middle, last");
  const [rhs, setRhs] = useState("(1, 2, 3, 4, 5)");

  const result = useMemo(() => {
    try {
      const value = parsePy(rhs);
      const targets = parseTargets(lhs);
      if (targets.single) return { value, bindings: [{ name: targets.single.name, value, tone: 0 }], owners: null };
      const bindings = [];
      const owners = unpack(targets.items, value, null, bindings);
      return { value, bindings, owners };
    } catch (e) {
      let value = null;
      try {
        value = parsePy(rhs);
      } catch {
        /* show only the error */
      }
      return { error: e.message, value };
    }
  }, [lhs, rhs]);

  const items = result.value && ["list", "tuple", "str"].includes(result.value.k) ? iterPy(result.value) : null;

  return (
    <WidgetFrame icon={ArrowsSplit} title="Unpacking lab" description="Write the left side of `= `, pick a value, and see which variable gets what." testId="unpacking-lab">
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-[180px] flex-1 space-y-1">
          <Label htmlFor="unpack-lhs">targets</Label>
          <Input id="unpack-lhs" value={lhs} onChange={(e) => setLhs(e.target.value)} className="font-mono" />
        </div>
        <span className="pb-2 font-mono text-lg text-muted-foreground">=</span>
        <div className="min-w-[180px] flex-1 space-y-1">
          <Label htmlFor="unpack-rhs">value</Label>
          <Input id="unpack-rhs" value={rhs} onChange={(e) => setRhs(e.target.value)} className="font-mono" />
        </div>
      </div>
      <div className="mt-3">
        <PresetChips
          items={PRESETS}
          active={PRESETS.find((p) => p.lhs === lhs && p.rhs === rhs)?.label}
          onPick={(p) => {
            setLhs(p.lhs);
            setRhs(p.rhs);
          }}
        />
      </div>

      {items && (
        <div className="mt-5">
          <div className="mb-1.5 text-xs text-muted-foreground">value, item by item</div>
          <div className="flex flex-wrap gap-1.5">
            {items.length === 0 && <span className="font-mono text-sm text-muted-foreground">(empty)</span>}
            {items.map((it, i) => (
              <div
                key={i}
                className={cn(
                  "flex h-10 min-w-10 items-center justify-center rounded-md border px-2.5 font-mono text-sm",
                  result.owners ? TONES[result.owners[i] % TONES.length] : "bg-muted/40"
                )}
              >
                {reprPy(it)}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4">
        {result.error ? (
          <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 font-mono text-[13px] text-destructive" data-testid="unpack-error">
            {result.error}
          </div>
        ) : (
          <div className="grid gap-1.5 sm:grid-cols-2" data-testid="unpack-result">
            {result.bindings.map((b) => (
              <div key={b.name} className={cn("flex items-center gap-2 rounded-md border px-3 py-2", TONES[b.tone % TONES.length])}>
                <code className="font-mono text-[13px] font-semibold">{b.star ? `*${b.name}` : b.name}</code>
                <span className="text-muted-foreground">→</span>
                <code className="min-w-0 flex-1 break-all font-mono text-[13px]">{reprPy(b.value)}</code>
                <TypeBadge type={TYPE_NAME[b.value.k]} />
              </div>
            ))}
          </div>
        )}
      </div>
      {result.bindings?.some((b) => b.star) && (
        <p className="mt-2 text-xs text-muted-foreground">
          Notice: the starred name always becomes a <span className="font-semibold text-foreground">list</span> — even when unpacking a tuple or string.
        </p>
      )}
    </WidgetFrame>
  );
}
