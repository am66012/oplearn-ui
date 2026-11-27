import { useCallback, useState } from "react";
import { toast } from "sonner";
import { ArrowCounterClockwise, CircleNotch, Copy, Database, Play, Table } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { usePythonInstalling, usePythonStatus } from "@/lib/python";
import { runSql } from "@/lib/sql";
import { CodeEditor } from "./code-editor";
import { cn } from "@/lib/utils";

const cellText = (v) => (v === null || v === undefined ? "NULL" : typeof v === "number" && !Number.isInteger(v) ? String(Math.round(v * 1000) / 1000) : String(v));

/** Query results as a compact table. NULL is shown explicitly — it matters in SQL. */
export function SqlResultTable({ columns, rows, truncated, rowCount, maxHeight = "max-h-80", testId }) {
  if (!columns?.length) return <div className="px-3.5 py-3 text-sm text-muted-foreground">Statement ran — it returned no table.</div>;
  return (
    <div className={cn("scrollbar-theme overflow-auto", maxHeight)} data-testid={testId}>
      <table className="w-full border-collapse font-mono text-[12.5px]">
        <thead className="sticky top-0 bg-muted text-left text-muted-foreground">
          <tr>
            {columns.map((c, i) => (
              <th key={i} className="whitespace-nowrap border-b px-3 py-1.5 font-medium">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-3 py-3 font-sans text-sm text-muted-foreground">
                0 rows.
              </td>
            </tr>
          ) : (
            rows.map((r, i) => (
              <tr key={i} className="border-b border-border/60 last:border-b-0 even:bg-muted/30">
                {r.map((v, j) => (
                  <td key={j} className={cn("whitespace-nowrap px-3 py-1", v === null && "italic text-muted-foreground/70", typeof v === "number" && "text-right tabular-nums")}>
                    {cellText(v)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
      <div className="border-t px-3 py-1.5 font-sans text-[11px] text-muted-foreground">
        {rowCount ?? rows.length} row{(rowCount ?? rows.length) === 1 ? "" : "s"}
        {truncated ? " (showing the first 200)" : ""}
      </div>
    </div>
  );
}

function SqlStatus() {
  const installing = usePythonInstalling();
  return (
    <div className="px-3.5 py-3 text-xs text-muted-foreground">
      {installing ? "Setting up the SQL engine in your browser — first time only…" : "Running…"}
    </div>
  );
}

/** Editable, runnable SQL against the practice database. */
export function SqlRunner({ code: initialCode, title = "query.sql", testId }) {
  const [code, setCode] = useState(initialCode.trim());
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const status = usePythonStatus();
  const edited = code !== initialCode.trim();

  const run = useCallback(async () => {
    setRunning(true);
    setResult(await runSql(code));
    setRunning(false);
  }, [code]);

  return (
    <div className="overflow-hidden rounded-lg border bg-card" data-testid={testId || "sql-runner"}>
      <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-3 py-1.5">
        <Database className="h-3.5 w-3.5 text-primary" weight="duotone" />
        <span className="truncate font-mono text-xs text-muted-foreground">{title}</span>
        {edited && <span className="text-[10px] text-primary">edited</span>}
        <div className="ml-auto flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                aria-label="Copy query"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(code);
                    toast.success("Query copied");
                  } catch {
                    toast.error("Could not copy");
                  }
                }}
              >
                <Copy className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Copy</TooltipContent>
          </Tooltip>
          {edited && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              aria-label="Reset query"
              onClick={() => {
                setCode(initialCode.trim());
                setResult(null);
              }}
            >
              <ArrowCounterClockwise className="h-3.5 w-3.5" />
            </Button>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="sm" className="h-7 gap-1.5 px-2.5" onClick={run} disabled={running} data-testid="run-sql">
                {running ? <CircleNotch className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" weight="fill" />}
                Run
              </Button>
            </TooltipTrigger>
            <TooltipContent>{status === "ready" ? "Run (Ctrl/⌘ + Enter)" : "First run sets up SQL in your browser"}</TooltipContent>
          </Tooltip>
        </div>
      </div>
      <CodeEditor value={code} onChange={setCode} onRun={run} language="sql" />
      {(result || running) && (
        <div className="border-t border-border bg-muted/40" data-testid="sql-output">
          <div className="flex items-center gap-2 px-3.5 pt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
            <Table className="h-3.5 w-3.5" /> Result
            {result?.ms != null && <span className="ml-auto font-normal normal-case tracking-normal">{result.ms} ms</span>}
          </div>
          {running ? (
            <SqlStatus />
          ) : result.ok ? (
            <SqlResultTable columns={result.columns} rows={result.rows} truncated={result.truncated} />
          ) : (
            <pre className="whitespace-pre-wrap px-3.5 py-3 font-mono text-[12.5px] text-destructive">{result.error}</pre>
          )}
        </div>
      )}
    </div>
  );
}
