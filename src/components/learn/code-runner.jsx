import { useCallback, useState } from "react";
import { toast } from "sonner";
import { ArrowCounterClockwise, CircleNotch, Copy, DownloadSimple, Play, Terminal } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { runPython, usePythonInstalling, usePythonStatus } from "@/lib/python";
import { CodeEditor } from "./code-editor";
import { cn } from "@/lib/utils";

function RunningLine() {
  const installing = usePythonInstalling();
  if (!installing) return <span className="text-muted-foreground">Running…</span>;
  return (
    <span className="flex items-center gap-2 font-sans text-xs text-muted-foreground" data-testid="installing">
      <DownloadSimple className="h-4 w-4 animate-pulse text-primary" />
      Installing {installing.join(", ")} in your browser — first time only, then it's cached…
    </span>
  );
}

export function OutputPanel({ result, running, emptyHint = "Press Run to see the output." }) {
  return (
    <div className="border-t border-border bg-muted/60" data-testid="code-output">
      <div className="flex items-center gap-2 px-3.5 pt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
        <Terminal className="h-3.5 w-3.5" /> Output
        {result?.ms != null && <span className="ml-auto font-normal normal-case tracking-normal">{result.ms} ms</span>}
      </div>
      {/* whitespace-pre keeps DataFrame / array columns aligned; scroll sideways if wide */}
      <pre className="scrollbar-theme max-h-[44rem] overflow-auto whitespace-pre px-3.5 pb-3 pt-1.5 font-mono text-[12.5px] leading-relaxed">
        {running ? (
          <RunningLine />
        ) : !result ? (
          <span className="text-muted-foreground">{emptyHint}</span>
        ) : (
          <>
            {result.output.map((o, i) =>
              o.stream === "image" ? (
                <img key={i} src={o.src} alt="Plot output" className="my-2 max-w-full rounded-md border bg-white" data-testid="plot-image" />
              ) : (
                <div key={i} className={o.stream === "stderr" ? "whitespace-pre-wrap text-warning" : "text-foreground"}>
                  {o.text || " "}
                </div>
              )
            )}
            {result.error && <div className="whitespace-pre-wrap text-destructive">{result.error}</div>}
            {result.ok && result.output.length === 0 && (
              <span className="text-muted-foreground">(no output — add a print() to see values)</span>
            )}
          </>
        )}
      </pre>
    </div>
  );
}

export function CodeRunner({ code: initialCode, title, readOnly = false, className, testId }) {
  const [code, setCode] = useState(initialCode.trim());
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const status = usePythonStatus();
  const edited = code !== initialCode.trim();

  const run = useCallback(async () => {
    setRunning(true);
    const res = await runPython(code);
    setResult(res);
    setRunning(false);
  }, [code]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("Code copied");
    } catch {
      toast.error("Could not copy");
    }
  };

  return (
    <div className={cn("overflow-hidden rounded-lg border bg-card", className)} data-testid={testId || "code-runner"}>
      <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-3 py-1.5">
        <span className="flex gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/25" />
          <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/25" />
          <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/25" />
        </span>
        <span className="truncate font-mono text-xs text-muted-foreground">{title || "main.py"}</span>
        {edited && <span className="text-[10px] text-primary">edited</span>}
        <div className="ml-auto flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={copy} aria-label="Copy code">
                <Copy className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Copy</TooltipContent>
          </Tooltip>
          {edited && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => {
                    setCode(initialCode.trim());
                    setResult(null);
                  }}
                  aria-label="Reset code"
                >
                  <ArrowCounterClockwise className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Reset to original</TooltipContent>
            </Tooltip>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="sm" className="h-7 gap-1.5 px-2.5" onClick={run} disabled={running} data-testid="run-code">
                {running ? <CircleNotch className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" weight="fill" />}
                Run
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {status === "ready" ? "Run (Ctrl/⌘ + Enter)" : "First run downloads Python (~10 MB, once)"}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
      <CodeEditor value={code} onChange={setCode} onRun={run} readOnly={readOnly} />
      {(result || running) && <OutputPanel result={result} running={running} />}
    </div>
  );
}
