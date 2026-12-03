import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  BookOpenText,
  CheckCircle,
  Clock,
  Code,
  Lightning,
  Notebook,
  Target,
  UserSound,
  WarningCircle,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { PageTitle } from "@/components/layout/page-title";
import { LessonSection } from "@/components/learn/lesson-section";
import { ExerciseCard } from "@/components/learn/exercise-card";
import { SqlExerciseCard } from "@/components/learn/sql-exercise-card";
import { Flashcards } from "@/components/learn/flashcards";
import { CodeRunner } from "@/components/learn/code-runner";
import { SqlRunner } from "@/components/learn/sql-runner";
import { RichText } from "@/components/learn/rich-text";
import { dashboardPath, findTopic, pathTopics, roadmapPath, topicPath } from "@/content/curriculum";
import { hasLesson, prefetchLesson, useLesson } from "@/content/lessons";
import { LockedLesson } from "@/components/auth/locked-lesson";
import { useTopicAccess } from "@/lib/access";
import { lessonCompletion, useTopicProgress } from "@/lib/progress";
import { usePythonStatus } from "@/lib/python";
import { cn } from "@/lib/utils";
import { useFocusCard } from "@/lib/focus-mode";
import { ComingSoon } from "./coming-soon";
import { NotFound } from "./not-found";
import { seoLesson } from "@/lib/seo";
import { useSeo } from "@/lib/use-seo";

/** A Card that takes part in focus mode (lib/focus-mode.js). */
function FocusableCard({ focusId, className, ...props }) {
  const focus = useFocusCard(focusId);
  return <Card className={cn(focus.className, className)} {...focus.props} {...props} />;
}

function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const root = document.getElementById("main-scroll");
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id.replace("section-", ""));
      },
      { root, rootMargin: "0px 0px -65% 0px", threshold: 0 }
    );
    ids.forEach((id) => {
      const el = document.getElementById(`section-${id}`);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [ids]);
  return active;
}

const scrollToSection = (id) => document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

function LessonToc({ lesson, topic, active, onPractice, showPractice = true }) {
  return (
    <div className="sticky top-0 space-y-4">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">On this page</div>
      <nav className="space-y-0.5 border-l border-border" aria-label="Lesson sections">
        {lesson.sections.map((s) => {
          const done = topic.sections?.[s.id];
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollToSection(s.id)}
              className={cn(
                "-ml-px flex w-full items-center gap-2 border-l-2 py-1.5 pl-3 text-left text-[13px] transition-colors",
                active === s.id ? "border-primary font-medium text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              <span className="truncate">{s.title}</span>
              {done && <CheckCircle className="ml-auto h-3.5 w-3.5 shrink-0 text-success" weight="fill" />}
            </button>
          );
        })}
      </nav>
      {showPractice && (
        <Button variant="outline" size="sm" className="w-full" onClick={onPractice}>
          <Target className="h-4 w-4" /> Go to practice
        </Button>
      )}
    </div>
  );
}

export function LessonPage() {
  const { phaseId, topicId } = useParams();
  const { phase, topic: topicMeta, group } = findTopic(phaseId, topicId);
  const { locked, checking } = useTopicAccess(phaseId, topicId);
  // locked lessons aren't downloaded (and Python isn't warmed) until the visitor signs in
  const { data: lesson, isPending, isError, refetch } = useLesson(topicId, { enabled: !locked && !checking });
  usePythonStatus(!locked && !checking); // start downloading Python while the lesson chunk loads
  // full metadata once the lesson is loaded; until then (or when locked) keep the prerendered head
  useSeo(useMemo(() => {
    const meta = seoLesson(phaseId, topicId, lesson);
    return meta && { ...meta, partial: !lesson };
  }, [phaseId, topicId, lesson]));

  if (!phase || !topicMeta) return <NotFound />;
  if (!hasLesson(topicId)) return <ComingSoon phase={phase} topic={topicMeta} />;
  if (locked) return <LockedLesson phase={phase} group={group} topic={topicMeta} />;
  if (checking) return <LessonSkeleton />;
  if (isError) return <LessonLoadError onRetry={refetch} />;
  if (isPending) return <LessonSkeleton />;
  return <Lesson key={lesson.id} phase={phase} group={group} lesson={lesson} />;
}

function LessonSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-6" data-testid="lesson-loading" aria-busy="true" aria-label="Loading lesson">
      <Skeleton className="h-4 w-72" />
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-44 lg:col-span-2" />
        <Skeleton className="h-44" />
      </div>
      <Skeleton className="h-9 w-80 max-w-full" />
      <Skeleton className="h-96" />
    </div>
  );
}

function LessonLoadError({ onRetry }) {
  return (
    <div className="mx-auto max-w-xl pt-10" data-testid="lesson-error">
      <Card>
        <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
          <WarningCircle className="h-10 w-10 text-destructive" weight="duotone" />
          <div className="font-heading text-lg font-semibold">Couldn't load this lesson</div>
          <p className="text-sm text-muted-foreground">Check your connection. If the site was just updated, a page refresh fixes it.</p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onRetry()}>Try again</Button>
            <Button variant="ghost" onClick={() => window.location.reload()}>Refresh page</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Lesson({ phase, group, lesson }) {
  const [params, setParams] = useSearchParams();
  // guide pages (offline milestones) have no graded exercises → no Practice tab
  const isGuide = lesson.exercises.length === 0;
  const requested = params.get("tab") || "learn";
  const tab = isGuide && requested === "practice" ? "learn" : requested;
  const setTab = useCallback((t) => setParams(t === "learn" ? {} : { tab: t }, { replace: true }), [setParams]);
  const { topic, mark, touch } = useTopicProgress(lesson.id);
  const pythonStatus = usePythonStatus(true);
  const [sectionIds] = useState(() => lesson.sections.map((s) => s.id));
  const tocIds = useMemo(() => (tab === "learn" ? sectionIds : []), [tab, sectionIds]);
  const active = useActiveSection(tocIds);

  useEffect(() => {
    touch(lesson);
  }, [touch, lesson]);

  // prev/next walk the whole path, across phases
  const entries = pathTopics(phase.pathId);
  const topicIdx = entries.findIndex((e) => e.phase.id === phase.id && e.topic.id === lesson.id);
  const prevEntry = entries.slice(0, topicIdx).reverse().find((e) => e.topic.status === "ready");
  // skip "coming soon" lessons, so the pager always leads somewhere you can open
  const nextEntry = entries.slice(topicIdx + 1).find((e) => e.topic.status === "ready") ?? entries[topicIdx + 1];
  const prevTopic = prevEntry?.topic;
  const nextTopic = nextEntry?.topic;
  const isSql = lesson.lang === "sql";

  const pct = lessonCompletion(lesson, topic);
  const sectionsDone = lesson.sections.filter((s) => topic.sections?.[s.id]).length;
  const exercisesDone = lesson.exercises.filter((e) => topic.exercises?.[e.id]).length;

  const onPass = useCallback((id) => mark("exercises", id), [mark]);
  const onQuiz = useCallback((id) => mark("quizzes", id), [mark]);

  const goPractice = () => {
    setTab("practice");
    document.getElementById("main-scroll")?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6" data-testid="lesson-page">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={dashboardPath(phase.pathId)}>Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={roadmapPath(phase.pathId, phase.id)}>
                Phase {phase.number} · {phase.title}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem className="hidden sm:inline-flex">{group?.title}</BreadcrumbItem>
          <BreadcrumbSeparator className="hidden sm:block" />
          <BreadcrumbItem>
            <BreadcrumbPage>{lesson.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <PageTitle icon={BookOpenText} title={lesson.title} subtitle={lesson.subtitle}>
        <Badge variant="muted">
          <Clock className="h-3.5 w-3.5" /> {lesson.minutes} min
        </Badge>
        <Badge variant={pythonStatus === "ready" ? "success" : "muted"}>
          <Lightning className="h-3.5 w-3.5" weight="fill" /> {pythonStatus === "ready" ? "Python ready" : "Runs in your browser"}
        </Badge>
      </PageTitle>

      {/* Overview */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">What you'll be able to do</CardTitle>
            <CardDescription>
              {isGuide
                ? "A milestone you complete in your own notebook or on a practice site. Use the checklists and tips, and mark each section done as you finish it."
                : "Everything here runs live — edit any code block and press Run. No setup."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="grid gap-2 sm:grid-cols-2">
              {lesson.outcomes.map((o, i) => (
                <li key={i} className="flex gap-2 text-sm">
                  <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" weight="duotone" />
                  <span>
                    <RichText text={o} />
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-muted-foreground">You'll use this in:</span>
              {lesson.why.map((w) => (
                <Badge key={w} variant="muted">
                  {w}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Your progress</CardDescription>
            <div className="text-2xl font-semibold" data-testid="lesson-progress">
              {pct}%
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Progress value={pct} />
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-md bg-muted px-3 py-2 ring-1 ring-border">
                <div className="text-xs text-muted-foreground">Sections</div>
                <div className="font-semibold tabular-nums">
                  {sectionsDone}/{lesson.sections.length}
                </div>
              </div>
              <div className="rounded-md bg-muted px-3 py-2 ring-1 ring-border">
                <div className="text-xs text-muted-foreground">{isGuide ? "Type" : "Exercises"}</div>
                <div className="font-semibold tabular-nums">
                  {isGuide ? "Milestone" : `${exercisesDone}/${lesson.exercises.length}`}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <div className="scrollbar-theme -mx-1 overflow-x-auto px-1 pb-1">
          <TabsList>
            <TabsTrigger value="learn" data-testid="tab-learn">
              <BookOpenText className="h-4 w-4" /> Learn
            </TabsTrigger>
            {!isGuide && (
              <TabsTrigger value="practice" data-testid="tab-practice">
                <Code className="h-4 w-4" /> Practice
                <span className="rounded-sm bg-primary/10 px-1 text-[10px] tabular-nums text-primary">
                  {exercisesDone}/{lesson.exercises.length}
                </span>
              </TabsTrigger>
            )}
            <TabsTrigger value="interview" data-testid="tab-interview">
              <UserSound className="h-4 w-4" /> Interview
            </TabsTrigger>
            <TabsTrigger value="cheatsheet" data-testid="tab-cheatsheet">
              <Notebook className="h-4 w-4" /> Cheat sheet
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Learn */}
        <TabsContent value="learn" className="mt-4">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_200px]">
            <div className="min-w-0 space-y-6">
              {lesson.sections.map((s, i) => {
                const next = lesson.sections[i + 1];
                const done = !!topic.sections?.[s.id];
                return (
                  <LessonSection
                    key={s.id}
                    section={s}
                    index={i}
                    done={done}
                    quizzes={topic.quizzes}
                    onQuiz={onQuiz}
                    next={next}
                    onNext={() => next && scrollToSection(next.id)}
                    onToggleDone={() => {
                      mark("sections", s.id, !done);
                      if (!done && next) setTimeout(() => scrollToSection(next.id), 250);
                    }}
                  />
                );
              })}
              {isGuide ? (
                <Card className="border-primary/30 bg-primary/5" data-testid="milestone-footer">
                  <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
                    <div>
                      <div className="font-heading text-lg font-semibold">Finished this milestone?</div>
                      <p className="text-sm text-muted-foreground">
                        Mark each section done as you complete it — your progress here counts toward the phase. Then review the Interview tab.
                      </p>
                    </div>
                    <Button variant="outline" onClick={() => setTab("interview")}>
                      Interview questions <ArrowRight className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ) : (
              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
                  <div>
                    <div className="font-heading text-lg font-semibold">Ready to practice?</div>
                    <p className="text-sm text-muted-foreground">
                      {lesson.exercises.length} {isSql ? "query" : "coding"} exercises with instant checks — from easy to interview-style.
                    </p>
                  </div>
                  <Button onClick={goPractice} data-testid="start-practice">
                    Start practice <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
              )}
            </div>
            <aside className="hidden xl:block">
              <LessonToc lesson={lesson} topic={topic} active={active} onPractice={goPractice} showPractice={!isGuide} />
            </aside>
          </div>
        </TabsContent>

        {/* Practice */}
        <TabsContent value="practice" className="mt-4 space-y-4">
          <Card>
            <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4">
              <div className="flex items-center gap-2 text-sm">
                <Target className="h-5 w-5 text-primary" weight="duotone" />
                {isSql ? (
                  <>
                    Write the query, press <span className="font-semibold">Check answer</span> (or Ctrl/⌘ + Enter). Your result is
                    compared with the expected rows and columns.
                  </>
                ) : (
                  <>
                    Write the function, press <span className="font-semibold">Run tests</span> (or Ctrl/⌘ + Enter). Tests check both
                    the value <em>and</em> its type.
                  </>
                )}
              </div>
              <div className="ml-auto flex flex-wrap gap-1.5">
                {lesson.exercises.map((e) => (
                  <a
                    key={e.id}
                    href={`#ex-${e.id}`}
                    onClick={(ev) => {
                      ev.preventDefault();
                      document.getElementById(`ex-${e.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    title={e.title}
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-md text-xs font-semibold ring-1 ring-border transition-colors",
                      topic.exercises?.[e.id] ? "bg-success/15 text-success ring-success/30" : "bg-muted text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {topic.exercises?.[e.id] ? <CheckCircle className="h-4 w-4" weight="fill" /> : lesson.exercises.indexOf(e) + 1}
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
          {["Easy", "Medium", "Interview"].map((level) => {
            const items = lesson.exercises.filter((e) => e.level === level);
            if (!items.length) return null;
            return (
              <div key={level} className="space-y-3">
                <h3 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">{level}</h3>
                {items.map((e) => (
                  (e.lang ?? lesson.lang) === "sql" ? (
                    <SqlExerciseCard key={e.id} exercise={e} index={lesson.exercises.indexOf(e)} passed={!!topic.exercises?.[e.id]} onPass={onPass} />
                  ) : (
                    <ExerciseCard
                      key={e.id}
                      exercise={e}
                      index={lesson.exercises.indexOf(e)}
                      passed={!!topic.exercises?.[e.id]}
                      onPass={onPass}
                    />
                  )
                ))}
              </div>
            );
          })}
        </TabsContent>

        {/* Interview */}
        <TabsContent value="interview" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <FocusableCard focusId="interview-flashcards">
              <CardHeader>
                <CardTitle className="text-base">Say it out loud</CardTitle>
                <CardDescription>Answer each question aloud, then flip to compare with a strong answer.</CardDescription>
              </CardHeader>
              <CardContent>
                <Flashcards cards={lesson.flashcards} />
              </CardContent>
            </FocusableCard>
            <FocusableCard focusId="interview-oneliners">
              <CardHeader>
                <CardTitle className="text-base">One-liners that signal experience</CardTitle>
                <CardDescription>Drop these naturally into answers — they show practical understanding, not memorized syntax.</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5">
                  {lesson.flashcards.map((c, i) => (
                    <li key={i} className="flex gap-2.5 text-sm">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-primary/10 text-[11px] font-semibold text-primary">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">
                        <RichText text={c.a} />
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </FocusableCard>
          </div>
        </TabsContent>

        {/* Cheat sheet */}
        <TabsContent value="cheatsheet" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
            <FocusableCard focusId="cheatsheet-code">
              <CardHeader>
                <CardTitle className="text-base">Quick revision</CardTitle>
                <CardDescription>The whole lesson in one runnable snippet.</CardDescription>
              </CardHeader>
              <CardContent>
                {isSql ? <SqlRunner code={lesson.cheatsheet} title="cheatsheet.sql" /> : <CodeRunner code={lesson.cheatsheet} title="cheatsheet.py" />}
              </CardContent>
            </FocusableCard>
            <FocusableCard focusId="cheatsheet-resources">
              <CardHeader>
                <CardTitle className="text-base">Resources</CardTitle>
                <CardDescription>Hand-picked — no need to search around.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[...new Set(lesson.resources.map((r) => r.group))].map((g) => (
                  <div key={g} className="space-y-1">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">{g}</div>
                    {lesson.resources
                      .filter((r) => r.group === g)
                      .map((r) => (
                        <a
                          key={r.href}
                          href={r.href}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-muted"
                        >
                          {r.label}
                          <ArrowSquareOut className="h-3.5 w-3.5 text-muted-foreground" />
                        </a>
                      ))}
                  </div>
                ))}
              </CardContent>
            </FocusableCard>
          </div>
        </TabsContent>
      </Tabs>

      {pct === 100 && (
        <Card className="border-success/30 bg-success/5">
          <CardContent className="flex items-center gap-3 p-4 text-sm">
            <CheckCircle className="h-6 w-6 text-success" weight="fill" />
            <span>
              <span className="font-semibold">Lesson complete.</span>{" "}
              {nextTopic ? (nextTopic.status === "ready" ? `Next up: ${nextTopic.short}.` : `Next up: ${nextTopic.short} — coming soon.`) : "You've finished this path."}
            </span>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2" data-testid="lesson-pager">
        {prevTopic ? (
          <Link
            to={topicPath(prevEntry.phase.id, prevTopic.id)}
            onMouseEnter={() => prefetchLesson(prevTopic.id)}
            className="group rounded-xl border bg-card p-4 shadow-sm transition-colors hover:border-primary/40"
          >
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <ArrowLeft className="h-3.5 w-3.5" /> Previous
            </div>
            <div className="mt-1 font-semibold group-hover:text-primary">{prevTopic.title}</div>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}
        {nextTopic &&
          (nextTopic.status === "ready" ? (
            <Link
              to={topicPath(nextEntry.phase.id, nextTopic.id)}
              onMouseEnter={() => prefetchLesson(nextTopic.id)}
              className="group rounded-xl border bg-card p-4 text-right shadow-sm transition-colors hover:border-primary/40"
              data-testid="next-lesson"
            >
              <div className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                Next <ArrowRight className="h-3.5 w-3.5" />
              </div>
              <div className="mt-1 font-semibold group-hover:text-primary">{nextTopic.title}</div>
            </Link>
          ) : (
            <div className="rounded-xl border border-dashed p-4 text-right">
              <div className="text-xs text-muted-foreground">Next · coming soon</div>
              <div className="mt-1 font-semibold text-muted-foreground">{nextTopic.title}</div>
            </div>
          ))}
      </div>
    </div>
  );
}
