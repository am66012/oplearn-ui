import { Link, NavLink, useLocation } from "react-router-dom";
import { CaretDoubleLeft, CaretDoubleRight, CheckCircle, CloudArrowUp, House, LockKey, LockSimple, MapTrifold, Signpost } from "@phosphor-icons/react";
import { dashboardPath, phasesFor, roadmapPath, topicPath } from "@/content/curriculum";
import { pathById } from "@/content/paths";
import { useActivePathId } from "@/lib/active-path";
import { prefetchLesson } from "@/content/lessons";
import { topicCompletion, useProgress } from "@/lib/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@/providers/auth-provider";
import { isFreeTopic, useIsGuest } from "@/lib/access";
import { cn } from "@/lib/utils";


function GroupLabel({ children, collapsed }) {
  if (collapsed) return <div className="mx-auto my-2 h-px w-6 bg-border" />;
  return (
    <div className="px-3 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
      {children}
    </div>
  );
}

function TopItem({ to, icon: Icon, label, collapsed, onNavigate, end }) {
  const link = (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      data-testid={`nav-${label.toLowerCase()}`}
      className={({ isActive }) =>
        cn(
          "flex h-9 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors",
          collapsed && "justify-center px-0",
          isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon className="h-5 w-5 shrink-0" weight={isActive ? "fill" : "regular"} />
          {!collapsed && <span className="truncate">{label}</span>}
        </>
      )}
    </NavLink>
  );
  if (!collapsed) return link;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

function TopicItem({ phaseId, topic, onNavigate, done, gated }) {
  if (topic.status !== "ready") {
    return (
      <div
        className="flex h-8 cursor-not-allowed items-center gap-2 rounded-md pl-9 pr-3 text-[13px] text-muted-foreground/60"
        title="Coming soon"
      >
        <span className="truncate">{topic.short}</span>
        <LockSimple className="ml-auto h-3.5 w-3.5 shrink-0" />
      </div>
    );
  }
  return (
    <NavLink
      to={topicPath(phaseId, topic.id)}
      onClick={onNavigate}
      onMouseEnter={() => !gated && prefetchLesson(topic.id)}
      onFocus={() => !gated && prefetchLesson(topic.id)}
      title={gated ? "Sign in to unlock" : undefined}
      data-testid={`nav-topic-${topic.id}`}
      className={({ isActive }) =>
        cn(
          "flex h-8 items-center gap-2 rounded-md pl-9 pr-3 text-[13px] font-medium transition-colors",
          isActive ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )
      }
    >
      <span className="truncate">{topic.short}</span>
      {gated ? (
        <LockKey className="ml-auto h-3.5 w-3.5 shrink-0 text-muted-foreground/70" data-testid={`nav-gated-${topic.id}`} />
      ) : done === 100 ? (
        <CheckCircle className="ml-auto h-4 w-4 shrink-0 text-success" weight="fill" />
      ) : done > 0 ? (
        <span className="ml-auto text-[10px] tabular-nums text-muted-foreground">{done}%</span>
      ) : null}
    </NavLink>
  );
}

export function Sidebar({ collapsed = false, onToggleCollapse, onNavigate, className }) {
  const progress = useProgress();
  const { user, accountsEnabled } = useAuth();
  const isGuest = useIsGuest();
  const { pathname } = useLocation();
  const pathId = useActivePathId();
  const path = pathById(pathId);
  // phases that have topics; empty "coming later" phases live on the roadmap page
  const phases = phasesFor(pathId).filter((p) => p.groups.length);

  return (
    <div className={cn("flex h-full flex-col bg-card", className)} data-testid="sidebar">
      {/* Brand */}
      <Link
        to="/paths"
        onClick={onNavigate}
        title="All learning paths"
        className={cn("flex h-16 shrink-0 items-center gap-2.5 border-b border-border px-4 hover:bg-muted/50", collapsed && "justify-center px-0")}
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary font-heading text-sm font-bold text-primary-foreground">
          O
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="truncate font-heading text-sm font-bold leading-tight">OPlearn</div>
            <div className="truncate text-[11px] text-muted-foreground" data-testid="sidebar-path">
              {path?.title ?? "Learning"} path · switch
            </div>
          </div>
        )}
      </Link>

      <nav className="scrollbar-theme flex-1 overflow-y-auto px-2 pb-4" aria-label="Main">
        <GroupLabel collapsed={collapsed}>Overview</GroupLabel>
        <div className="space-y-0.5">
          <TopItem to={dashboardPath(pathId)} end icon={House} label="Home" collapsed={collapsed} onNavigate={onNavigate} />
          <TopItem to={roadmapPath(pathId)} icon={MapTrifold} label="Roadmap" collapsed={collapsed} onNavigate={onNavigate} />
          <TopItem to="/paths" icon={Signpost} label="All paths" collapsed={collapsed} onNavigate={onNavigate} />
        </div>

        {phases.map((phase) => {
          const PhaseIcon = phase.icon;
          const firstReady = phase.groups.flatMap((g) => g.topics).find((t) => t.status === "ready");
          const inPhase = pathname.startsWith(`/learn/${phase.id}/`);
          return (
            <div key={phase.id}>
              <GroupLabel collapsed={collapsed}>
                Phase {phase.number} · {phase.title}
              </GroupLabel>
              {collapsed ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <NavLink
                      to={firstReady ? topicPath(phase.id, firstReady.id) : roadmapPath(pathId, phase.id)}
                      className={cn(
                        "flex h-9 items-center justify-center rounded-md transition-colors",
                        inPhase ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <PhaseIcon className="h-5 w-5" weight={inPhase ? "fill" : "regular"} />
                    </NavLink>
                  </TooltipTrigger>
                  <TooltipContent side="right">{phase.title}</TooltipContent>
                </Tooltip>
              ) : (
                <div className="space-y-3">
                  {phase.groups.map((group) => (
                    <div key={group.title} className="space-y-0.5">
                      <div className="flex h-8 items-center gap-3 px-3 text-sm font-medium text-foreground">
                        <PhaseIcon className="h-5 w-5 text-muted-foreground" />
                        <span className="truncate">{group.title}</span>
                      </div>
                      {group.topics.map((topic) => (
                        <TopicItem
                          key={topic.id}
                          phaseId={phase.id}
                          topic={topic}
                          onNavigate={onNavigate}
                          done={topicCompletion(progress[topic.id])}
                          gated={isGuest && !isFreeTopic(phase.id, topic.id)}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {!collapsed && !user && accountsEnabled && !["/login", "/register"].includes(pathname) && (
        <div className="mx-2 mb-2 shrink-0 rounded-lg border border-primary/20 bg-primary/5 p-3" data-testid="sidebar-save-prompt">
          <div className="flex items-center gap-1.5 text-sm font-medium">
            <CloudArrowUp className="h-4 w-4 text-primary" /> Save your progress
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">Sign in to keep it across devices.</p>
          <Link
            to={pathname === "/" ? "/login" : "/login?next=" + encodeURIComponent(pathname)}
            onClick={onNavigate}
            className="mt-2 inline-flex h-7 items-center rounded-md bg-primary px-2.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
          >
            Sign in
          </Link>
        </div>
      )}

      {onToggleCollapse && (
        <div className="shrink-0 border-t border-border p-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            data-testid="sidebar-collapse"
            className={cn(
              "flex h-9 w-full items-center gap-3 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              collapsed && "justify-center px-0"
            )}
          >
            {collapsed ? <CaretDoubleRight className="h-4 w-4" /> : <CaretDoubleLeft className="h-4 w-4" />}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      )}
    </div>
  );
}
