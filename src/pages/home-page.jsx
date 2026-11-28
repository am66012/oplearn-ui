import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpenText, CheckCircle, Code, Lightning, LockKey, LockSimple, Play, Question, Target } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PageTitle } from "@/components/layout/page-title";
import { CURRICULA, pathTopics, roadmapPath, topicPath } from "@/content/curriculum";
import { pathById } from "@/content/paths";
import { prefetchLesson } from "@/content/lessons";
import { isFreeTopic, useIsGuest } from "@/lib/access";
import { lastPathId } from "@/lib/active-path";
import { topicCompletion, topicExercises, useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { seoPath } from "@/lib/seo";
import { useSeo } from "@/lib/use-seo";

const HERO = {
  "ai-ml": { title: "Learn AI/ML, hands-on", subtitle: "From Python basics to training your own models — every example runs right here in your browser." },
  "data-analyst": { title: "Become a data analyst", subtitle: "SQL, pandas, statistics and dashboards — queries and code run right here in your browser." },
};

function Kpi({ label, value, icon: Icon, hint }) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div>
          <div className="text-sm text-muted-foreground">{label}</div>
          <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
          {hint && <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div>}
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Icon className="h-5 w-5" weight="duotone" />
        </div>
      </CardContent>
    </Card>
  );
}

/** Small link back to the path picker, shown at the top of a path's pages. */
export function BackToPaths() {
  return (
    <Button variant="ghost" size="sm" asChild className="-ml-2 text-muted-foreground hover:text-foreground">
      <Link to="/paths" data-testid="back-to-paths">
        <ArrowLeft className="h-4 w-4" /> All learning paths
      </Link>
    </Button>
  );
}

/** /dashboard → the path you used last */
export function DashboardRedirect() {
  return <Navigate to={`/path/${lastPathId()}`} replace />;
}

export function HomePage() {
  const { pathId } = useParams();
  const progress = useProgress();
  const isGuest = useIsGuest();
  useSeo(seoPath(pathId));
  if (!CURRICULA[pathId]) return <Navigate to="/paths" replace />;

  const path = pathById(pathId);
  const hero = HERO[pathId] ?? { title: path.title, subtitle: path.tagline };
  const entries = pathTopics(pathId);
  const ready = entries.filter((e) => e.topic.status === "ready");
  // Computed from stored progress only — no lesson content is downloaded on the home page.
  const solved = ready.reduce((n, e) => n + topicExercises(progress[e.topic.id]).solved, 0);
  const visited = ready.filter((e) => progress[e.topic.id]?.visitedAt).length;
  const quizzes = ready.reduce((n, e) => n + Object.keys(progress[e.topic.id]?.quizzes || {}).length, 0);

  // continue: most recently visited lesson in this path, else the first lesson
  const recent = [...ready].sort((a, b) => (progress[b.topic.id]?.visitedAt || 0) - (progress[a.topic.id]?.visitedAt || 0))[0];
  const started = Boolean(recent && progress[recent.topic.id]?.visitedAt);
  const next = started ? recent : ready[0];
  const nextPct = next ? topicCompletion(progress[next.topic.id]) : 0;
  const phasesWithTopics = CURRICULA[pathId].filter((p) => p.groups.length);

  return (
    <div className="mx-auto max-w-6xl space-y-6" data-testid="home-page">
      <BackToPaths />
      <PageTitle hero title={hero.title} subtitle={hero.subtitle} />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Lessons ready" value={`${ready.length}/${entries.length}`} icon={BookOpenText} hint={path.title} />
        <Kpi label="Exercises solved" value={solved} icon={Target} hint={`across ${visited} lesson${visited === 1 ? "" : "s"} started`} />
        <Kpi label="Quizzes answered" value={quizzes} icon={Question} />
        <Kpi label="Setup needed" value="None" icon={Lightning} hint="Code and SQL run in the browser" />
      </div>

      {next && (
        <Card className="overflow-hidden">
          <div className="grid md:grid-cols-[1fr_auto]">
            <CardHeader>
              <CardDescription>{started ? "Continue where you left off" : "Start here"}</CardDescription>
              <CardTitle className="text-xl">{next.topic.title}</CardTitle>
              <p className="text-sm text-muted-foreground">
                Phase {next.phase.number} · {next.phase.title}
                {next.topic.minutes ? ` · ~${next.topic.minutes} min` : ""}
              </p>
              <div className="flex items-center gap-3 pt-2">
                <Progress value={nextPct} className="max-w-xs" />
                <span className="text-xs tabular-nums text-muted-foreground">{nextPct}%</span>
              </div>
            </CardHeader>
            <div className="flex items-center p-6 pt-0 md:pt-6">
              <Button asChild size="lg" data-testid="continue-lesson">
                <Link to={topicPath(next.phase.id, next.topic.id)} onMouseEnter={() => prefetchLesson(next.topic.id)}>
                  <Play className="h-4 w-4" weight="fill" /> {started ? "Continue" : "Start lesson"}
                </Link>
              </Button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { icon: BookOpenText, title: "Read", text: "Short, focused explanations built from curated notes." },
          { icon: Play, title: "Run & tweak", text: "Every snippet and query is editable and runs instantly." },
          { icon: Code, title: "Practice", text: "Exercises with automatic checks, hints, and solutions." },
        ].map((s, i) => (
          <Card key={s.title}>
            <CardContent className="flex gap-3 p-5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 font-heading text-sm font-bold text-primary">{i + 1}</div>
              <div>
                <div className="flex items-center gap-1.5 font-semibold">
                  <s.icon className="h-4 w-4 text-primary" /> {s.title}
                </div>
                <p className="mt-0.5 text-sm text-muted-foreground">{s.text}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight">Modules</h2>
          <Button variant="outline" size="sm" asChild>
            <Link to={roadmapPath(pathId)}>
              Full roadmap <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {phasesWithTopics.flatMap((phase) =>
            phase.groups.map((g) => (
              <Card key={`${phase.id}-${g.title}`}>
                <CardHeader className="pb-3">
                  <CardDescription className="text-[11px] uppercase tracking-wider">
                    Phase {phase.number} · {phase.title}
                  </CardDescription>
                  <CardTitle className="text-base">{g.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1">
                  {g.topics.map((t) => {
                    const pct = topicCompletion(progress[t.id]);
                    const isReady = t.status === "ready";
                    const gated = isReady && isGuest && !isFreeTopic(phase.id, t.id);
                    const inner = (
                      <>
                        {!isReady ? (
                          <LockSimple className="h-4 w-4" />
                        ) : gated ? (
                          <LockKey className="h-4 w-4 text-muted-foreground" />
                        ) : pct === 100 ? (
                          <CheckCircle className="h-4 w-4 text-success" weight="fill" />
                        ) : (
                          <BookOpenText className="h-4 w-4 text-primary" />
                        )}
                        <span className="flex-1 truncate">{t.title}</span>
                        {!isReady ? <Badge variant="muted">Soon</Badge> : gated ? <Badge variant="muted">Sign in</Badge> : <Badge>{pct}%</Badge>}
                      </>
                    );
                    return isReady ? (
                      <Link
                        key={t.id}
                        to={topicPath(phase.id, t.id)}
                        onMouseEnter={() => !gated && prefetchLesson(t.id)}
                        className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-muted"
                      >
                        {inner}
                      </Link>
                    ) : (
                      <div key={t.id} className={cn("flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground")}>
                        {inner}
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
