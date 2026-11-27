import { useEffect, useState } from "react";
import { ArrowCounterClockwise, CaretLeft, CaretRight, Footprints, Terminal } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/learn/rich-text";
import { WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

/**
 * Data-driven step-through of a code snippet — no runtime needed.
 * props: {
 *   title, description,
 *   code: string,
 *   scenarios: [{ label, steps: [{ lines: number[] (1-based), note: string, out?: string }] }]
 * }
 * Lesson content supplies the trace, so every lesson can reuse this for execution order:
 * closures, try/except/finally, `with`, generators, decorators…
 */
export function TraceLab({ title = "Step through it", description, code, scenarios, testId = "trace-lab" }) {
  const [sc, setSc] = useState(0);
  const [i, setI] = useState(0); // number of steps taken (0 = before start)
  const steps = scenarios[sc].steps;
  const lines = code.replace(/\n$/, "").split("\n");

  useEffect(() => setI(0), [sc]);

  const current = i > 0 ? steps[i - 1] : null;
  const ran = new Set(steps.slice(0, Math.max(0, i - 1)).flatMap((s) => s.lines));
  const now = new Set(current?.lines || []);
  const output = steps.slice(0, i).filter((s) => s.out != null).map((s) => s.out);

  return (
    <WidgetFrame icon={Footprints} title={title} description={description || "Press Next to run one step at a time."} badge="Step-through" testId={testId}>
      {scenarios.length > 1 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {scenarios.map((s, idx) => (
            <Button key={s.label} size="sm" variant={idx === sc ? "default" : "outline"} onClick={() => setSc(idx)} className="font-mono" data-testid={`${testId}-scenario-${idx}`}>
              {s.label}
            </Button>
          ))}
        </div>
      )}

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div className="overflow-hidden rounded-lg border bg-card">
          <pre className="scrollbar-theme overflow-x-auto py-2 font-mono text-[12.5px] leading-6">
            {lines.map((ln, idx) => {
              const n = idx + 1;
              return (
                <div
                  key={n}
                  className={cn(
                    "flex border-l-2 pr-3 transition-colors",
                    now.has(n) ? "border-primary bg-primary/15" : ran.has(n) ? "border-transparent bg-muted/60" : "border-transparent"
                  )}
                >
                  <span className="w-9 shrink-0 select-none pr-3 text-right text-muted-foreground/60">{n}</span>
                  <span className={cn("whitespace-pre", !now.has(n) && !ran.has(n) && i > 0 && "text-muted-foreground")}>{ln || " "}</span>
                </div>
              );
            })}
          </pre>
        </div>
        <div className="flex flex-col gap-3">
          <div className="min-h-[88px] rounded-lg border bg-muted/40 p-3 text-sm" data-testid={`${testId}-note`}>
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
              Step {i} of {steps.length}
            </div>
            {current ? <RichText text={current.note} /> : <span className="text-muted-foreground">Nothing has run yet.</span>}
          </div>
          <div className="flex-1 rounded-lg border bg-muted/40">
            <div className="flex items-center gap-1.5 border-b px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
              <Terminal className="h-3.5 w-3.5" /> Output
            </div>
            <pre className="min-h-[48px] whitespace-pre-wrap px-3 py-2 font-mono text-[12.5px]" data-testid={`${testId}-output`}>
              {output.length ? output.join("\n") : <span className="text-muted-foreground">—</span>}
            </pre>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => setI(0)} disabled={i === 0} aria-label="Restart">
          <ArrowCounterClockwise className="h-3.5 w-3.5" />
        </Button>
        <Button variant="outline" size="sm" onClick={() => setI((x) => Math.max(0, x - 1))} disabled={i === 0} aria-label="Previous step">
          <CaretLeft className="h-3.5 w-3.5" /> Back
        </Button>
        <Button size="sm" onClick={() => setI((x) => Math.min(steps.length, x + 1))} disabled={i === steps.length} data-testid={`${testId}-next`}>
          Next <CaretRight className="h-3.5 w-3.5" />
        </Button>
        <div className="ml-2 h-1.5 flex-1 overflow-hidden rounded-full bg-primary/15">
          <div className="h-full bg-primary transition-all" style={{ width: (i / steps.length) * 100 + "%" }} />
        </div>
      </div>
    </WidgetFrame>
  );
}
