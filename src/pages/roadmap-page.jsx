import { useEffect } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { ArrowRight, MapTrifold } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PageTitle } from "@/components/layout/page-title";
import { CURRICULA, allTopics, topicPath } from "@/content/curriculum";
import { pathById } from "@/content/paths";
import { lastPathId } from "@/lib/active-path";
import { BackToPaths } from "@/pages/home-page";
import { topicCompletion, useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { seoRoadmap } from "@/lib/seo";
import { useSeo } from "@/lib/use-seo";

const SUBTITLE = {
  "ai-ml": "12 phases from Python to interview-ready. Balanced pace: ~6 months at 12–15 hrs/week.",
  "data-analyst": "12 phases from your first query to offer-ready. Balanced pace: ~16 weeks at 10–12 hrs/week.",
};

/** /roadmap → the roadmap of the path you used last */
export function RoadmapRedirect() {
  const { hash } = useLocation();
  return <Navigate to={`/path/${lastPathId()}/roadmap${hash}`} replace />;
}

export function RoadmapPage() {
  const { pathId } = useParams();
  const progress = useProgress();
  const { hash } = useLocation();
  useSeo(seoRoadmap(pathId));

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash]);

  if (!CURRICULA[pathId]) return <Navigate to="/paths" replace />;
  const path = pathById(pathId);

  return (
    <div className="mx-auto max-w-5xl space-y-6" data-testid="roadmap-page">
      <BackToPaths />
      <PageTitle icon={MapTrifold} title={`${path.title} roadmap`} subtitle={SUBTITLE[pathId] ?? path.tagline} />

      <ol className="relative space-y-3 border-l border-border pl-6">
        {CURRICULA[pathId].map((phase) => {
          const topics = allTopics(phase);
          const ready = topics.filter((t) => t.status === "ready");
          const pcts = ready.map((t) => topicCompletion(progress[t.id]));
          const pct = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / topics.length) : 0;
          const Icon = phase.icon;
          const available = ready.length > 0;
          return (
            <li key={phase.id} id={phase.id} className="scroll-mt-6">
              <span
                className={cn(
                  "absolute -left-[13px] mt-5 flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-semibold",
                  available ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground"
                )}
              >
                {phase.number}
              </span>
              <Card className={cn(!available && "shadow-none")}>
                <CardContent className="flex flex-wrap items-center gap-4 p-5">
                  <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", available ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
                    <Icon className="h-5 w-5" weight="duotone" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{phase.title}</span>
                      {phase.weeks && <Badge variant="muted">Weeks {phase.weeks}</Badge>}
                      {available ? <Badge>Available</Badge> : <Badge variant="muted">Coming soon</Badge>}
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">{phase.summary}</p>
                    {topics.length > 0 && (
                      <div className="mt-2 flex items-center gap-3">
                        <Progress value={pct} className="h-1.5 max-w-xs" />
                        <span className="text-xs text-muted-foreground">
                          {ready.length}/{topics.length} lessons live
                        </span>
                      </div>
                    )}
                  </div>
                  {available && (
                    <Button size="sm" asChild>
                      <Link to={topicPath(phase.id, ready[0].id)}>
                        Open <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
