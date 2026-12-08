import { ArrowDown, CheckCircle, Circle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Callout } from "./callout";
import { CodeRunner } from "./code-runner";
import { SqlRunner } from "./sql-runner";
import { SchemaViewer } from "./schema-viewer";
import { Compare } from "./compare";
import { PredictQuiz } from "./predict-quiz";
import { RichText } from "./rich-text";
import { OperatorLab } from "./widgets/operator-lab";
import { FloatLab } from "./widgets/float-lab";
import { SliceLab } from "./widgets/slice-lab";
import { ComplexitySorterDeck, HashableSorter, TruthySorter, TupleSorter } from "./widgets/truthy-sorter";
import { UnpackingLab } from "./widgets/unpacking-lab";
import { SetOpsLab } from "./widgets/set-ops-lab";
import { HashTableViz } from "./widgets/hash-table-viz";
import { GrowthChart } from "./widgets/growth-chart";
import { TypeExplorer } from "./widgets/type-explorer";
import { ListMethodLab } from "./widgets/list-method-lab";
import { CopyVisualizer } from "./widgets/copy-visualizer";
import { ArgBinder } from "./widgets/arg-binder";
import { TraceLab } from "./widgets/trace-lab";
import { BroadcastLab } from "./widgets/broadcast-lab";
import { AxisLab } from "./widgets/axis-lab";
import { GroupByLab } from "./widgets/groupby-lab";
import { MergeLab } from "./widgets/merge-lab";
import { cn } from "@/lib/utils";
import { useFocusCard } from "@/lib/focus-mode";

const WIDGETS = {
  "operator-lab": OperatorLab,
  "float-lab": FloatLab,
  "slice-lab": SliceLab,
  "truthy-sorter": TruthySorter,
  "complexity-sorter": ComplexitySorterDeck,
  "tuple-sorter": TupleSorter,
  "hashable-sorter": HashableSorter,
  "unpacking-lab": UnpackingLab,
  "set-ops-lab": SetOpsLab,
  "hash-table-viz": HashTableViz,
  "growth-chart": GrowthChart,
  "arg-binder": ArgBinder,
  "trace-lab": TraceLab,
  "broadcast-lab": BroadcastLab,
  "axis-lab": AxisLab,
  "groupby-lab": GroupByLab,
  "merge-lab": MergeLab,
  "type-explorer": TypeExplorer,
  "list-method-lab": ListMethodLab,
  "copy-visualizer": CopyVisualizer,
};

function TableBlock({ head, rows }) {
  return (
    <div className="scrollbar-theme overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
          <tr>
            {head.map((h) => (
              <th key={h} className="whitespace-nowrap px-3 py-2 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t">
              {row.map((cell, j) => (
                <td key={j} className="px-3 py-2 align-top">
                  <RichText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A static teaching diagram: an SVG string from content/diagrams.js (our own content, never user input). */
function DiagramBlock({ svg, caption }) {
  return (
    <figure className="space-y-2">
      <div
        className="scrollbar-theme overflow-x-auto rounded-lg border bg-muted/30 p-4 [&_svg]:mx-auto [&_svg]:block [&_svg]:h-auto [&_svg]:max-w-none"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      {caption && (
        <figcaption className="text-center text-xs text-muted-foreground">
          <RichText text={caption} />
        </figcaption>
      )}
    </figure>
  );
}

function Block({ block, quizzes, onQuiz }) {
  switch (block.type) {
    case "p":
      return (
        <p className="text-[15px] leading-7 text-foreground/90">
          <RichText text={block.text} />
        </p>
      );
    case "list":
      return (
        <ul className={block.ordered ? "grid gap-2" : "grid gap-1.5 sm:grid-cols-2"}>
          {block.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-[15px] text-foreground/90">
              {block.ordered ? (
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-primary/10 text-[11px] font-semibold text-primary">{i + 1}</span>
              ) : (
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              )}
              <span>
                <RichText text={item} />
              </span>
            </li>
          ))}
        </ul>
      );
    case "code":
      return <CodeRunner code={block.code} title={block.title} />;
    case "sql":
      return <SqlRunner code={block.code} title={block.title} />;
    case "schema":
      return <SchemaViewer />;
    case "callout":
      return <Callout {...block} />;
    case "compare":
      return <Compare {...block} />;
    case "predict":
      return <PredictQuiz {...block} solved={quizzes?.[block.id]} onSolved={onQuiz} />;
    case "widget": {
      const W = WIDGETS[block.name];
      return W ? <W {...(block.props || {})} /> : null;
    }
    case "table":
      return <TableBlock {...block} />;
    case "diagram":
      return <DiagramBlock {...block} />;
    default:
      return null;
  }
}

export function LessonSection({ section, index, done, onToggleDone, next, onNext, quizzes, onQuiz }) {
  const Icon = section.icon;
  const focus = useFocusCard(`section-${section.id}`);
  return (
    <Card id={`section-${section.id}`} className={cn("scroll-mt-6 overflow-hidden", focus.className)} data-testid={`section-${section.id}`} {...focus.props}>
      <div className="flex items-center gap-3 border-b border-border px-5 py-4 sm:px-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {Icon ? <Icon className="h-5 w-5" weight="duotone" /> : index + 1}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
            {String(index + 1).padStart(2, "0")} · {section.kicker}
          </div>
          <h2 className="truncate font-mono text-lg font-semibold tracking-tight">{section.title}</h2>
        </div>
        {done && <CheckCircle className="h-6 w-6 shrink-0 text-success" weight="fill" />}
      </div>

      <div className="space-y-5 px-5 py-5 sm:px-6">
        {section.blocks.map((block, i) => (
          <Block key={i} block={block} quizzes={quizzes} onQuiz={onQuiz} />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/40 px-5 py-3 sm:px-6">
        <Button
          variant={done ? "outline" : "default"}
          size="sm"
          onClick={onToggleDone}
          data-testid={`section-${section.id}-done`}
          className={cn(done && "text-success")}
        >
          {done ? <CheckCircle className="h-4 w-4" weight="fill" /> : <Circle className="h-4 w-4" />}
          {done ? "Understood" : "Mark as understood"}
        </Button>
        {next && (
          <Button variant="ghost" size="sm" onClick={onNext}>
            Next: <span className="font-mono">{next.title}</span> <ArrowDown className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </Card>
  );
}
