import { cn } from "@/lib/utils";

export function PageTitle({ icon: Icon, title, subtitle, hero = false, className, children }) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3", className)}>
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <Icon
            className={cn("shrink-0 text-primary", hero ? "mt-2 h-9 w-9" : "mt-0.5 h-7 w-7")}
            weight="duotone"
          />
        )}
        <div className="min-w-0">
          {hero ? (
            <h1 className="text-4xl font-light tracking-tighter md:text-5xl">{title}</h1>
          ) : (
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h1>
          )}
          {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
