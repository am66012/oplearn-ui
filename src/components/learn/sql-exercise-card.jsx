import { useCallback, useState } from "react";
import { toast } from "sonner";
import { ArrowCounterClockwise, CheckCircle, CircleNotch, Eye, EyeSlash, Lightbulb, Play, Target, XCircle } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePythonInstalling } from "@/lib/python";
import { gradeSql } from "@/lib/sql";
import { CodeEditor } from "./code-editor";
import { RichText } from "./rich-text";
import { SqlResultTable } from "./sql-runner";
import { cn } from "@/lib/utils";
import { useFocusCard } from "@/lib/focus-mode";

const LEVEL_VARIANT = { Easy: "success", Medium: "warning", Interview: "secondary" };

/**
 * A SQL exercise: the learner's query is graded by comparing its RESULT to the reference
 * query's result (column count + rows; order only when `ordered: true`). Column names are free.
 */
export function SqlExerciseCard({ exercise, index, passed, onPass }) {
  const [code, setCode] = useState(exercise.starter.trim() + "\n");
  const focus = useFocusCard(`ex-${exercise.id}`);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const installing = usePythonInstalling();

  const run = useCallback(async () => {
    setRunning(true);
    const res = await gradeSql(code, exercise.solution, { ordered: !!exercise.ordered });
    setRunning(false);
    setResult(res);
    if (res.ok) {
      if (!passed) toast.success(`“${exercise.title}” solved`, { description: "Your result matches. Nice query!" });
      onPass?.(exercise.id);
    }
  }, [code, exercise, onPass, passed]);

  return (
    <div className={cn("overflow-hidden rounded-xl border bg-card shadow-sm", focus.className)} data-testid={`exercise-${exercise.id}`} id={`ex-${exercise.id}`} {...focus.props}>
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground ring-1 ring-border">{index + 1}</span>
        <span className="font-semibold">{exercise.title}</span>
        <Badge variant={LEVEL_VARIANT[exercise.level]}>{exercise.level}</Badge>
        <Badge variant="muted" className="font-mono">SQL</Badge>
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
            <span className="font-mono text-xs text-muted-foreground">answer.sql</span>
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
                aria-label="Reset query"
                onClick={() => {
                  setCode(exercise.starter.trim() + "\n");
                  setResult(null);
                }}
              >
                <ArrowCounterClockwise className="h-3.5 w-3.5" />
              </Button>
              <Button size="sm" className="h-7" onClick={run} disabled={running} data-testid={`exercise-${exercise.id}-run`}>
                {running ? <CircleNotch className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" weight="fill" />}
                Check answer
              </Button>
            </div>
          </div>
          <CodeEditor value={code} onChange={setCode} onRun={run} language="sql" minHeight="110px" />
        </div>

        {running && installing && <p className="text-xs text-muted-foreground">Setting up the SQL engine in your browser — first time only…</p>}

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
              <CodeEditor value={exercise.solution.trim()} readOnly language="sql" />
            </div>
          </div>
        )}

        {result && (
          <div className="space-y-2" data-testid={`exercise-${exercise.id}-results`}>
            {result.error ? (
              <pre className="whitespace-pre-wrap rounded-md border border-destructive/30 bg-destructive/5 p-3 font-mono text-[12.5px] text-destructive">{result.error}</pre>
            ) : (
              <>
                <div className={cn("flex items-start gap-2 text-sm font-semibold", result.ok ? "text-success" : "text-foreground")}>
                  {result.ok ? <CheckCircle className="mt-0.5 h-5 w-5 shrink-0" weight="fill" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" weight="fill" />}
                  <span>
                    {result.ok ? "Correct — your result matches the expected result." : result.message}
                    {!result.ok && (
                      <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                        Expected {result.expectedRowCount} row(s) × {result.expectedColumns.length} column(s). Column names don't matter{exercise.ordered ? "; row order does." : "; row order doesn't."}
                      </span>
                    )}
                  </span>
                </div>
                <div className="overflow-hidden rounded-lg border">
                  <SqlResultTable columns={result.columns} rows={result.rows} rowCount={result.rowCount} maxHeight="max-h-64" />
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
