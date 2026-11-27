import { ChatCircleText, Info, Lightbulb, Warning } from "@phosphor-icons/react";
import { RichText } from "./rich-text";
import { cn } from "@/lib/utils";

const TONES = {
  tip: { icon: Lightbulb, label: "Good to know", cls: "border-primary/25 bg-primary/5", iconCls: "text-primary" },
  info: { icon: Info, label: "Note", cls: "border-secondary/25 bg-secondary/5", iconCls: "text-secondary" },
  warn: { icon: Warning, label: "Gotcha", cls: "border-warning/30 bg-warning/5", iconCls: "text-warning" },
  interview: { icon: ChatCircleText, label: "Interview tip", cls: "border-secondary/25 bg-secondary/5", iconCls: "text-secondary" },
};

export function Callout({ tone = "tip", title, text, items }) {
  const t = TONES[tone] || TONES.tip;
  const Icon = t.icon;
  return (
    <div className={cn("flex gap-3 rounded-lg border p-4", t.cls)}>
      <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", t.iconCls)} weight="duotone" />
      <div className="min-w-0 space-y-1.5 text-sm">
        <div className="font-semibold">{title || t.label}</div>
        {text && (
          <p className="leading-relaxed text-muted-foreground">
            <RichText text={text} />
          </p>
        )}
        {items && (
          <ul className="space-y-1 text-muted-foreground">
            {items.map((item, i) => (
              <li key={i} className="flex gap-2 leading-relaxed">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
                <span>
                  <RichText text={item} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
