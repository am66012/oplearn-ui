import { Lightning } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { RichText } from "@/components/learn/rich-text";
import { cn } from "@/lib/utils";

/** Consistent chrome for every interactive lab. */
export function WidgetFrame({ icon: Icon = Lightning, title, description, badge = "Interactive", children, className, testId }) {
  return (
    <div className={cn("overflow-hidden rounded-xl border bg-card shadow-sm", className)} data-testid={testId}>
      <div className="flex flex-wrap items-start gap-3 border-b border-border bg-primary/5 px-4 py-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
          <Icon className="h-[18px] w-[18px]" weight="duotone" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">{title}</div>
          {description && (
            <div className="text-xs text-muted-foreground">
              <RichText text={description} />
            </div>
          )}
        </div>
        {badge && <Badge>{badge}</Badge>}
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

export function PresetChips({ items, onPick, active }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((it) => {
        const label = typeof it === "string" ? it : it.label;
        return (
          <button
            key={label}
            type="button"
            onClick={() => onPick(it)}
            className={cn(
              "rounded-md border px-2 py-0.5 font-mono text-xs transition-colors hover:border-primary/50 hover:bg-primary/5",
              active === label && "border-primary/50 bg-primary/10 text-primary"
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function TypeBadge({ type }) {
  const variant = { int: "default", float: "secondary", str: "success", bool: "warning", NoneType: "muted" }[type] || "muted";
  return (
    <Badge variant={variant} className="font-mono">
      {type}
    </Badge>
  );
}
