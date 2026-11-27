import { useCallback, useEffect, useState } from "react";
import { CircleNotch, Play, PlugsConnected } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { runPythonJSON, usePythonStatus } from "@/lib/python";
import { Label } from "./label";
import { PresetChips, WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

const PRESETS = [
  { label: "f(1, 3, 4, 5, x=9)", def: "def f(a, b=2, *args, **kwargs):", call: "f(1, 3, 4, 5, x=9)" },
  { label: "defaults", def: "def greet(name, city='Unknown'):", call: "greet('Alice')" },
  { label: "keyword order", def: "def greet(name, city):", call: "greet(city='NYC', name='Alice')" },
  { label: "keyword-only", def: "def train(model, *, epochs=10, lr=0.001):", call: "train('resnet', 20)" },
  { label: "multiple values", def: "def f(a, b):", call: "f(1, a=2)" },
  { label: "missing", def: "def f(a, b, c=0):", call: "f(1)" },
  { label: "unpack *", def: "def greet(name, city):", call: "greet(*('Alice', 'NYC'))" },
  { label: "unpack **", def: "def greet(name, city):", call: "greet(**{'name': 'Alice', 'city': 'NYC'})" },
];

const KIND_LABEL = {
  POSITIONAL_ONLY: "positional-only",
  POSITIONAL_OR_KEYWORD: "normal",
  VAR_POSITIONAL: "*args → tuple",
  KEYWORD_ONLY: "keyword-only",
  VAR_KEYWORD: "**kwargs → dict",
};

function bindCode(defLine, callLine) {
  return `
import json, inspect
__def = json.loads(${JSON.stringify(JSON.stringify(defLine))}).strip()
__call = json.loads(${JSON.stringify(JSON.stringify(callLine))}).strip()
if __def.endswith(":"):
    __def += " pass"
__ns = {}
exec(__def, __ns)
__fn = [v for k, v in __ns.items() if callable(v) and not k.startswith("__")][0]
__name = __fn.__name__
if not __call.startswith(__name + "("):
    raise NameError(f"call the function by its name: {__name}(...)")
def __cap(*a, **k):
    return a, k
__args, __kwargs = eval("__cap" + __call[len(__name):], {"__cap": __cap})
__sig = inspect.signature(__fn)
__err = None
try:
    __fn(*__args, **__kwargs)          # the real call → the real error message
except TypeError as e:
    __err = f"TypeError: {e}"
__rows = []
if __err is None:
    __b = __sig.bind(*__args, **__kwargs)
    __given = set(__b.arguments)
    __b.apply_defaults()
    for __p in __sig.parameters.values():
        __rows.append({
            "name": __p.name,
            "kind": __p.kind.name,
            "value": repr(__b.arguments[__p.name]),
            "type": type(__b.arguments[__p.name]).__name__,
            "default": __p.name not in __given,
        })
print("__AMJ_JSON__" + json.dumps({"rows": __rows, "error": __err, "sig": __name + str(__sig)}))
`;
}

export function ArgBinder() {
  const [defLine, setDef] = useState(PRESETS[0].def);
  const [callLine, setCall] = useState(PRESETS[0].call);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const status = usePythonStatus(true);

  const bind = useCallback(async (d, c) => {
    setBusy(true);
    const res = await runPythonJSON(bindCode(d, c));
    setBusy(false);
    setResult(res.data ?? { error: res.error?.split("\n").pop() || "Could not run that." });
  }, []);

  useEffect(() => {
    if (status === "ready" && !result) bind(defLine, callLine);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  return (
    <WidgetFrame
      icon={PlugsConnected}
      title="Argument binder"
      description="Write a signature and a call. Real Python shows which value lands in which parameter — or the exact error."
      badge="Live Python"
      testId="arg-binder"
    >
      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          bind(defLine, callLine);
        }}
      >
        <div className="space-y-1">
          <Label htmlFor="ab-def">signature</Label>
          <Input id="ab-def" value={defLine} onChange={(e) => setDef(e.target.value)} className="font-mono" />
        </div>
        <div className="flex gap-2">
          <div className="flex-1 space-y-1">
            <Label htmlFor="ab-call">call</Label>
            <Input id="ab-call" value={callLine} onChange={(e) => setCall(e.target.value)} className="font-mono" />
          </div>
          <Button type="submit" className="self-end" disabled={busy} data-testid="ab-run">
            {busy ? <CircleNotch className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" weight="fill" />}
            Bind
          </Button>
        </div>
      </form>
      <div className="mt-2">
        <PresetChips
          items={PRESETS}
          active={PRESETS.find((p) => p.def === defLine && p.call === callLine)?.label}
          onPick={(p) => {
            setDef(p.def);
            setCall(p.call);
            bind(p.def, p.call);
          }}
        />
      </div>

      <div className={cn("mt-4", busy && "opacity-60")} data-testid="ab-result">
        {!result ? (
          <div className="space-y-2">
            <Skeleton className="h-24 w-full" />
            <p className="text-xs text-muted-foreground">{status === "error" ? "Python couldn't load." : "Loading Python in your browser…"}</p>
          </div>
        ) : result.error ? (
          <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 font-mono text-[13px] text-destructive">{result.error}</div>
        ) : (
          <div className="overflow-hidden rounded-lg border">
            <div className="border-b bg-muted/60 px-3 py-1.5 font-mono text-xs text-muted-foreground">{result.sig}</div>
            <table className="w-full text-sm">
              <tbody>
                {result.rows.map((r) => (
                  <tr key={r.name} className="border-t first:border-t-0">
                    <td className="w-28 px-3 py-1.5 font-mono text-[13px] font-semibold">{r.name}</td>
                    <td className="px-3 py-1.5 font-mono text-[13px]">
                      {r.value}
                      {r.default && <span className="ml-2 font-sans text-[11px] text-muted-foreground">(default)</span>}
                    </td>
                    <td className="hidden px-3 py-1.5 text-right text-xs text-muted-foreground sm:table-cell">{KIND_LABEL[r.kind]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </WidgetFrame>
  );
}
