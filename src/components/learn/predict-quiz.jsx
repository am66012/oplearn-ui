import { useState } from "react";
import { ArrowCounterClockwise, CheckCircle, Question, XCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { CodeEditor } from "./code-editor";
import { RichText } from "./rich-text";
import { cn } from "@/lib/utils";

/** "What does this print?" — pick an option, then see the explanation. */
export function PredictQuiz({ id, prompt = "What does this print?", code, options, answer, explain, onSolved, solved, lang = "python" }) {
  const [picked, setPicked] = useState(null);
  const revealed = picked !== null;
  const correct = picked === answer;

  const choose = (i) => {
    if (revealed) return;
    setPicked(i);
    if (i === answer) onSolved?.(id);
  };

  return (
    <div className="overflow-hidden rounded-lg border bg-card" data-testid={`quiz-${id}`}>
      <div className="flex items-center gap-2 border-b border-border bg-secondary/5 px-4 py-2.5">
        <Question className="h-4 w-4 text-secondary" weight="duotone" />
        <span className="text-sm font-semibold">Predict the output</span>
        {solved && !revealed && (
          <span className="ml-auto flex items-center gap-1 text-xs text-success">
            <CheckCircle className="h-3.5 w-3.5" weight="fill" /> Solved before
          </span>
        )}
      </div>
      <div className="space-y-3 p-4">
        <p className="text-sm text-muted-foreground">
          <RichText text={prompt} />
        </p>
        {code && (
          <div className="overflow-hidden rounded-md border bg-muted/40">
            <CodeEditor value={code.trim()} readOnly lineNumbers={false} language={lang} />
          </div>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          {options.map((opt, i) => {
            const isAnswer = i === answer;
            const isPicked = i === picked;
            return (
              <button
                key={i}
                type="button"
                onClick={() => choose(i)}
                disabled={revealed}
                data-testid={`quiz-${id}-option-${i}`}
                className={cn(
                  "flex items-center gap-2 rounded-md border px-3 py-2 text-left font-mono text-[13px] transition-colors",
                  !revealed && "hover:border-primary/50 hover:bg-primary/5",
                  revealed && isAnswer && "border-success/50 bg-success/10 text-foreground",
                  revealed && isPicked && !isAnswer && "border-destructive/50 bg-destructive/10",
                  revealed && !isAnswer && !isPicked && "opacity-60"
                )}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-muted font-sans text-[11px] font-semibold text-muted-foreground">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="whitespace-pre-wrap">{opt}</span>
                {revealed && isAnswer && <CheckCircle className="ml-auto h-4 w-4 shrink-0 text-success" weight="fill" />}
                {revealed && isPicked && !isAnswer && <XCircle className="ml-auto h-4 w-4 shrink-0 text-destructive" weight="fill" />}
              </button>
            );
          })}
        </div>
        {revealed && (
          <div
            className={cn(
              "flex flex-wrap items-start gap-3 rounded-md p-3 text-sm",
              correct ? "bg-success/10" : "bg-destructive/10"
            )}
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="font-semibold">{correct ? "Correct!" : "Not quite."}</div>
              <p className="leading-relaxed text-muted-foreground">
                <RichText text={explain} />
              </p>
            </div>
            {!correct && (
              <Button variant="outline" size="sm" onClick={() => setPicked(null)}>
                <ArrowCounterClockwise className="h-3.5 w-3.5" /> Try again
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
