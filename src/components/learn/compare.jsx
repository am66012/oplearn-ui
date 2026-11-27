import { CheckCircle, XCircle } from "@phosphor-icons/react";
import { CodeRunner } from "./code-runner";
import { RichText } from "./rich-text";
import { SqlRunner } from "./sql-runner";

/** Side-by-side "avoid / prefer" code comparison. Both sides are runnable (Python or SQL). */
export function Compare({ title, bad, good, note, lang = "python" }) {
  const Runner = lang === "sql" ? SqlRunner : CodeRunner;
  const ext = lang === "sql" ? "sql" : "py";
  return (
    <div className="space-y-3">
      {title && <div className="text-sm font-semibold">{title}</div>}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-destructive">
            <XCircle className="h-4 w-4" weight="fill" /> {bad.label || "Avoid"}
          </div>
          <Runner code={bad.code} title={`avoid.${ext}`} />
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-success">
            <CheckCircle className="h-4 w-4" weight="fill" /> {good.label || "Prefer"}
          </div>
          <Runner code={good.code} title={`prefer.${ext}`} />
        </div>
      </div>
      {note && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          <RichText text={note} />
        </p>
      )}
    </div>
  );
}
