import { Link } from "react-router-dom";
import { ArrowRight, BookOpenText, Briefcase, Clock, LockOpen, Wrench } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PATHS } from "@/content/paths";
import { CURRICULA, pathTopics } from "@/content/curriculum";
import { topicCompletion, useProgress } from "@/lib/progress";
import { useAuth } from "@/providers/auth-provider";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { cn } from "@/lib/utils";
import { seoPaths } from "@/lib/seo";
import { useSeo } from "@/lib/use-seo";

/** Completion of each live path from stored progress (lessons not yet opened count as 0). */
function usePathProgress() {
  const progress = useProgress();
  return Object.fromEntries(
    Object.keys(CURRICULA).map((pathId) => {
      const ready = [...new Set(pathTopics(pathId).filter((e) => e.topic.status === "ready").map((e) => e.topic.id))];
      const started = ready.filter((id) => progress[id]?.visitedAt).length;
      const pct = ready.length ? Math.round(ready.reduce((s, id) => s + topicCompletion(progress[id]), 0) / ready.length) : 0;
      return [pathId, { started, pct }];
    })
  );
}

export function PathsPage() {
  const { user } = useAuth();
  const byPath = usePathProgress();
  useSeo(seoPaths());

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-14 sm:px-6" data-testid="paths-page">
      <Reveal className="max-w-2xl space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-primary">Learning paths</div>
        <h1 className="text-4xl font-light tracking-tighter sm:text-5xl">Choose your path</h1>
        <p className="text-muted-foreground">
          Each path is a phase-by-phase roadmap toward a role, with live code, labs, graded exercises and interview prep.
          {!user && " Start right away — the first module is open without an account."}
        </p>
      </Reveal>

      <Stagger className="grid gap-5 md:grid-cols-2" stagger={0.1} delay={0.15} immediate>
        {PATHS.map((p) => {
          const available = p.status === "available";
          const prog = byPath[p.id] ?? { started: 0, pct: 0 };
          return (
            <StaggerItem key={p.id} className="h-full">
            <Card className={cn("flex h-full flex-col", available ? "hover-lift border-primary/30 shadow-md" : "bg-muted/30")} data-testid={`path-${p.id}`}>
              <CardHeader className="flex-row items-start gap-4 space-y-0">
                <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl", available ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                  <p.icon className="h-6 w-6" weight={available ? "fill" : "duotone"} />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold tracking-tight">{p.title}</h2>
                    {available ? (
                      <Badge variant="success">Available</Badge>
                    ) : (
                      <Badge variant="warning" className="gap-1">
                        <Wrench className="h-3 w-3" /> Under maintenance
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{p.tagline}</p>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <p className="text-sm leading-relaxed">{p.description}</p>
                {available && (
                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5"><BookOpenText className="h-4 w-4" /> {p.lessons} lessons live</span>
                    <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {p.phases} phases · {p.weeks}</span>
                  </div>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {p.skills.map((s) => (
                    <Badge key={s} variant="muted">{s}</Badge>
                  ))}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Briefcase className="h-4 w-4" /> Roles: {p.roles.join(", ")}
                </div>
                {available && prog.started > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Your progress</span>
                      <span className="tabular-nums">{prog.pct}%</span>
                    </div>
                    <Progress value={prog.pct} />
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex flex-wrap items-center gap-3">
                {available ? (
                  <>
                    <Button asChild data-testid={`path-${p.id}-start`}>
                      <Link to={p.start}>
                        {prog.started > 0 ? "Continue learning" : "Start learning"} <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                    {!user && (
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <LockOpen className="h-4 w-4 text-primary" /> Module 1 is free to explore
                      </span>
                    )}
                  </>
                ) : (
                  <Button variant="outline" disabled>
                    <Wrench className="h-4 w-4" /> We're building this path
                  </Button>
                )}
              </CardFooter>
            </Card>
            </StaggerItem>
          );
        })}
      </Stagger>
    </div>
  );
}
