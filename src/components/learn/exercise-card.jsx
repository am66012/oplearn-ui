import { useCallback, useState } from "react";
import { toast } from "sonner";
import {
  ArrowCounterClockwise,
  CheckCircle,
  CircleNotch,
  Eye,
  EyeSlash,
  Lightbulb,
  Play,
  Target,
  XCircle,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { runPythonJSON, usePythonInstalling } from "@/lib/python";

function InstallingHint() {
  const installing = usePythonInstalling();
  if (!installing) return null;
  return (
    <p className="text-xs text-muted-foreground" data-testid="exercise-installing">
      Installing {installing.join(", ")} in your browser — first time only…
    </p>
  );
}
import { CodeEditor } from "./code-editor";
import { RichText } from "./rich-text";
import { cn } from "@/lib/utils";
import { useFocusCard } from "@/lib/focus-mode";

const LEVEL_VARIANT = { Easy: "success", Medium: "warning", Interview: "secondary" };

/** Wrap learner code with a strict test harness (type AND value must match). */
function harness(code, tests) {
  const cases = JSON.stringify(tests.map((t) => [t.call, t.expected]));
  return `${code}

import json as __json

__AMJ_SRC = __json.loads(${JSON.stringify(JSON.stringify(code))})  # the learner's code, for tests that re-run it

def __raises(fn, *args, **kwargs):
    """Test helper: name of the exception fn(*args) raises, or None."""
    try:
        fn(*args, **kwargs)
    except Exception as e:
        return type(e).__name__
    return None

__results = []
for __call, __expected in __json.loads(${JSON.stringify(cases)}):
    try:
        __got = eval(__call)
        __exp = eval(__expected)
        __ok = type(__got) is type(__exp) and __got == __exp
        __results.append({"call": __call, "ok": __ok, "got": repr(__got), "expected": repr(__exp)})
    except Exception as __e:
        __results.append({"call": __call, "ok": False, "got": type(__e).__name__ + ": " + str(__e), "expected": __expected})
print("__AMJ_JSON__" + __json.dumps(__results))
`;
}

export function ExerciseCard({ exercise, index, passed, onPass }) {
  const [code, setCode] = useState(exercise.starter.trim() + "\n");
  const focus = useFocusCard(`ex-${exercise.id}`);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState(null);
  const [runError, setRunError] = useState(null);
  const [stdout, setStdout] = useState([]);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const run = useCallback(async () => {
    setRunning(true);
    const res = await runPythonJSON(harness(code, exercise.tests), { timeout: 20000 });
    setRunning(false);
    setStdout(res.output);
    if (!res.data) {
      setResults(null);
      setRunError(
        res.error?.startsWith("TimeoutError")
          ? "TimeoutError: your code took longer than 20 s and was stopped.\nEither it loops forever, or it's correct but too slow for the big test — check the complexity."
          : res.error || "Your code didn't finish running."
      );
      return;
    }
    setRunError(null);
    setResults(res.data);
    const allOk = res.data.every((r) => r.ok);
    if (allOk) {
      if (!passed) toast.success(`“${exercise.title}” solved`, { description: "All tests pass. Nice work!" });
      onPass?.(exercise.id);
    }
  }, [code, exercise, onPass, passed]);

  const passCount = results?.filter((r) => r.ok).length ?? 0;
  const allPass = results && passCount === results.length;

  return (
    <div className={cn("overflow-hidden rounded-xl border bg-card shadow-sm", focus.className)} data-testid={`exercise-${exercise.id}`} id={`ex-${exercise.id}`} {...focus.props}>
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground ring-1 ring-border">
          {index + 1}
        </span>
        <span className="font-semibold">{exercise.title}</span>
        <Badge variant={LEVEL_VARIANT[exercise.level]}>{exercise.level}</Badge>
        {passed && (
          <span className="ml-auto flex items-center gap-1 text-xs font-medium text-success">
            <CheckCircle className="h-4 w-4" weight="fill" /> Solved
          </span>
        )}
      </div>

      <div className="space-y-3 p-4">
        <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
          <p>
            <RichText text={exercise.prompt} />
          </p>
          {exercise.rules && (
            <ul className="space-y-1">
              {exercise.rules.map((r, i) => (
                <li key={i} className="flex gap-2">
                  <Target className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>
                    <RichText text={r} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="overflow-hidden rounded-lg border">
          <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-3 py-1.5">
            <span className="font-mono text-xs text-muted-foreground">solution.py</span>
            <div className="ml-auto flex flex-wrap items-center gap-1">
              <Button variant="ghost" size="sm" className="h-7" onClick={() => setShowHint((v) => !v)}>
                <Lightbulb className="h-3.5 w-3.5" /> Hint
              </Button>
              <Button variant="ghost" size="sm" className="h-7" onClick={() => setShowSolution((v) => !v)} data-testid={`exercise-${exercise.id}-solution`}>
                {showSolution ? <EyeSlash className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />} Solution
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7"
                onClick={() => {
                  setCode(exercise.starter.trim() + "\n");
                  setResults(null);
                  setRunError(null);
                }}
                aria-label="Reset code"
              >
                <ArrowCounterClockwise className="h-3.5 w-3.5" />
              </Button>
              <Button size="sm" className="h-7" onClick={run} disabled={running} data-testid={`exercise-${exercise.id}-run`}>
                {running ? <CircleNotch className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" weight="fill" />}
                Run tests
              </Button>
            </div>
          </div>
          <CodeEditor value={code} onChange={setCode} onRun={run} minHeight="140px" />
        </div>

        {showHint && (
          <div className="flex gap-2 rounded-md border border-warning/30 bg-warning/5 p-3 text-sm">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-warning" weight="duotone" />
            <span className="text-muted-foreground">
              <RichText text={exercise.hint} />
            </span>
          </div>
        )}

        {showSolution && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Reference solution</span>
              <Button variant="outline" size="sm" className="h-7" onClick={() => setCode(exercise.solution.trim() + "\n")}>
                Load into editor
              </Button>
            </div>
            <div className="overflow-hidden rounded-lg border bg-muted/40">
              <CodeEditor value={exercise.solution.trim()} readOnly />
            </div>
          </div>
        )}

        {running && <InstallingHint />}

        {runError && (
          <pre className="scrollbar-theme overflow-auto whitespace-pre-wrap rounded-md border border-destructive/30 bg-destructive/5 p-3 font-mono text-[12.5px] text-destructive">
            {runError}
          </pre>
        )}

        {results && (
          <div className="space-y-2" data-testid={`exercise-${exercise.id}-results`}>
            <div className={cn("flex items-center gap-2 text-sm font-semibold", allPass ? "text-success" : "text-foreground")}>
              {allPass ? <CheckCircle className="h-5 w-5" weight="fill" /> : <Target className="h-5 w-5 text-warning" />}
              {passCount}/{results.length} tests passing
            </div>
            <div className="divide-y overflow-hidden rounded-lg border">
              {results.map((r, i) => (
                <div key={i} className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 font-mono text-[12.5px]", !r.ok && "bg-destructive/5")}>
                  {r.ok ? <CheckCircle className="h-4 w-4 shrink-0 text-success" weight="fill" /> : <XCircle className="h-4 w-4 shrink-0 text-destructive" weight="fill" />}
                  <span className="min-w-0 break-all">{exercise.tests[i]?.label ?? r.call}</span>
                  <span className="ml-auto flex flex-wrap gap-x-3 text-muted-foreground">
                    {!r.ok && (
                      <span>
                        got <span className="text-destructive">{r.got}</span>
                      </span>
                    )}
                    <span>
                      expected <span className="text-success">{r.expected}</span>
                    </span>
                  </span>
                </div>
              ))}
            </div>
            {stdout.some((o) => o.text != null) && (
              <pre className="scrollbar-theme max-h-40 overflow-auto rounded-md bg-muted/60 p-2.5 font-mono text-xs">
                {stdout
                  .filter((o) => o.text != null)
                  .map((o) => o.text)
                  .join("\n")}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
