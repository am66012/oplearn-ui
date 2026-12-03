import { Crosshair } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

// scattered "distractions" in the track — they fade away when focus mode turns on
const DOTS = [
  { left: "52%", top: "28%", size: 3, delay: "0ms" },
  { left: "66%", top: "64%", size: 2, delay: "60ms" },
  { left: "78%", top: "34%", size: 3, delay: "120ms" },
  { left: "88%", top: "70%", size: 2, delay: "180ms" },
];

/**
 * The "spotlight" switch for focus mode: a light track full of little distractions; switching on dims the
 * track, the distractions fade out and the knob slides across as a glowing lens.
 */
export function FocusSwitch({ checked, onCheckedChange, className, ...props }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label="Focus mode"
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "group inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-1 text-xs font-medium outline-none transition-colors sm:pr-2.5",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        checked ? "text-primary" : "text-muted-foreground hover:text-foreground",
        className
      )}
      {...props}
    >
      {/* track */}
      <span
        className={cn(
          "relative h-7 w-[3.25rem] shrink-0 overflow-hidden rounded-full border transition-colors duration-300",
          checked ? "border-primary/40 bg-zinc-950" : "border-border bg-muted group-hover:border-primary/30"
        )}
      >
        {/* spotlight glow that follows the knob */}
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1/2 h-10 w-10 -translate-y-1/2 rounded-full bg-primary/50 blur-md transition-all duration-500",
            checked ? "left-[calc(100%-2.1rem)] opacity-100" : "left-0 opacity-0"
          )}
        />
        {/* distractions */}
        {DOTS.map((d, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={cn(
              "absolute rounded-full bg-muted-foreground/60 transition-all duration-300",
              checked ? "scale-0 opacity-0" : "scale-100 opacity-100 group-hover:animate-pulse"
            )}
            style={{ left: d.left, top: d.top, width: d.size, height: d.size, transitionDelay: d.delay }}
          />
        ))}
        {/* knob: the lens */}
        <span
          aria-hidden="true"
          className={cn(
            "absolute left-0.5 top-1/2 flex h-[1.375rem] w-[1.375rem] -translate-y-1/2 items-center justify-center rounded-full shadow-sm transition-all duration-300 ease-[cubic-bezier(.34,1.56,.64,1)]",
            checked ? "translate-x-[1.5rem] bg-primary text-primary-foreground ring-2 ring-primary/40" : "translate-x-0 bg-background text-muted-foreground ring-1 ring-border"
          )}
        >
          <Crosshair className={cn("h-3.5 w-3.5 transition-transform duration-500", checked ? "rotate-90" : "rotate-0")} weight="bold" />
          {/* one ripple each time it turns on */}
          {checked && <span key="ripple" className="absolute inset-0 animate-ping rounded-full bg-primary/50 [animation-iteration-count:1]" />}
        </span>
      </span>
      <span className="hidden sm:inline">Focus</span>
    </button>
  );
}
