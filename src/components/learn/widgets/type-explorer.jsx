import { useCallback, useEffect, useState } from "react";
import { ArrowRight, CheckCircle, CircleNotch, MagnifyingGlass, Play, XCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { runPythonJSON, usePythonStatus } from "@/lib/python";
import { PresetChips, TypeBadge, WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

const PRESETS = ["42", "3.14", '"hi"', "True", "None", "0", '""', "10 / 2", "7 // 2", "1e3", 'int("5")', "False + 1"];

const CHECKS = ["int", "float", "str", "bool", "NoneType"];

function inspectCode(expr) {
  return `
import json
__src = json.loads(${JSON.stringify(JSON.stringify(expr))})
__v = eval(__src)
__checks = {"int": int, "float": float, "str": str, "bool": bool, "NoneType": type(None)}
print("__AMJ_JSON__" + json.dumps({
    "repr": repr(__v),
    "type": type(__v).__name__,
    "truthy": bool(__v),
    "mro": [c.__name__ for c in type(__v).__mro__],
    "isinstance": {k: isinstance(__v, t) for k, t in __checks.items()},
}))
`;
}

export function TypeExplorer() {
  const [expr, setExpr] = useState("True");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const status = usePythonStatus(true);

  const inspect = useCallback(async (value) => {
    setBusy(true);
    const res = await runPythonJSON(inspectCode(value));
    setBusy(false);
    if (res.data) {
      setData(res.data);
      setError(null);
    } else {
      setError(res.error?.split("\n").pop() || "Could not evaluate that expression.");
    }
  }, []);

  useEffect(() => {
    if (status === "ready" && !data && !busy) inspect(expr);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  return (
    <WidgetFrame
      icon={MagnifyingGlass}
      title="Type explorer"
      description="Type any Python expression. Real Python (running in your browser) tells you its type."
      badge="Live Python"
      testId="type-explorer"
    >
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          inspect(expr);
        }}
      >
        <Input value={expr} onChange={(e) => setExpr(e.target.value)} className="font-mono" aria-label="Python expression" data-testid="type-explorer-input" />
        <Button type="submit" disabled={busy || !expr.trim()}>
          {busy ? <CircleNotch className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" weight="fill" />}
          Inspect
        </Button>
      </form>
      <div className="mt-2">
        <PresetChips
          items={PRESETS}
          active={expr}
          onPick={(p) => {
            setExpr(p);
            inspect(p);
          }}
        />
      </div>

      <div className="mt-4">
        {status !== "ready" && !data ? (
          <div className="space-y-2">
            <Skeleton className="h-16 w-full" />
            <p className="text-xs text-muted-foreground">
              {status === "error" ? "Python couldn't load — check your connection." : "Loading Python in your browser (first time only)…"}
            </p>
          </div>
        ) : error ? (
          <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 font-mono text-[13px] text-destructive">{error}</div>
        ) : data ? (
          <div className={cn("grid gap-3 md:grid-cols-2", busy && "opacity-60")}>
            <div className="space-y-3 rounded-lg border bg-muted/40 p-3">
              <div>
                <div className="text-xs text-muted-foreground">value</div>
                <div className="break-all font-mono text-lg font-semibold">{data.repr}</div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <code className="font-mono text-[13px] text-muted-foreground">type(x) →</code>
                <TypeBadge type={data.type} />
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <code className="font-mono text-[13px] text-muted-foreground">bool(x) →</code>
                <span className={cn("font-mono text-[13px] font-semibold", data.truthy ? "text-success" : "text-destructive")}>
                  {data.truthy ? "True" : "False"}
                </span>
                <span className="text-xs text-muted-foreground">({data.truthy ? "truthy" : "falsy"})</span>
              </div>
              <div>
                <div className="mb-1 text-xs text-muted-foreground">Family tree (MRO)</div>
                <div className="flex flex-wrap items-center gap-1">
                  {data.mro.map((m, i) => (
                    <span key={m} className="flex items-center gap-1">
                      {i > 0 && <ArrowRight className="h-3 w-3 text-muted-foreground" />}
                      <span className="rounded-sm bg-card px-1.5 py-0.5 font-mono text-xs ring-1 ring-border">{m}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="rounded-lg border">
              <div className="border-b px-3 py-2 text-xs font-medium text-muted-foreground">isinstance(x, …)</div>
              {CHECKS.map((k) => {
                const ok = data.isinstance[k];
                const surprise = ok && k !== data.type;
                return (
                  <div key={k} className="flex items-center justify-between border-b px-3 py-1.5 last:border-b-0">
                    <code className="font-mono text-[13px]">isinstance(x, {k === "NoneType" ? "type(None)" : k})</code>
                    <span className="flex items-center gap-1.5">
                      {surprise && <span className="text-[10px] font-medium text-warning">subclass!</span>}
                      {ok ? <CheckCircle className="h-4 w-4 text-success" weight="fill" /> : <XCircle className="h-4 w-4 text-muted-foreground/50" weight="fill" />}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </WidgetFrame>
  );
}
