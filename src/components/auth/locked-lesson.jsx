import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle, LockSimple } from "@phosphor-icons/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AuthForm } from "@/components/auth/auth-form";
import { PageTitle } from "@/components/layout/page-title";
import { firstFreeLesson, freeModuleTitle } from "@/lib/access";
import { FREE_MODULES } from "@/content/curriculum";
import { BookOpenText } from "@phosphor-icons/react";

/**
 * Shown instead of a lesson for guests beyond the free module: a blurred, non-interactive
 * preview of the page under a translucent overlay, with sign-in / sign-up inline.
 * As soon as the user signs in, LessonPage re-renders with the real lesson.
 * The lesson's content is not downloaded while locked.
 */
export function LockedLesson({ phase, group, topic }) {
  const [mode, setMode] = useState("register");
  const freeTitle = freeModuleTitle(phase.pathId);
  const several = (FREE_MODULES[phase.pathId] ?? []).length > 1;

  return (
    <div className="oplearn-gated relative mx-auto max-w-6xl" data-testid="locked-lesson">
      {/* blurred preview (decorative) */}
      <div className="pointer-events-none select-none space-y-6 blur-[3px]" aria-hidden="true">
        <PageTitle icon={BookOpenText} title={topic.title} subtitle={`Phase ${phase.number} · ${phase.title} · ${group?.title ?? ""}`} />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-40 lg:col-span-2" />
          <Skeleton className="h-40" />
        </div>
        <Skeleton className="h-9 w-80" />
        <Skeleton className="h-72" />
        <Skeleton className="h-56" />
      </div>

      {/* translucent overlay */}
      <div className="absolute inset-0 flex items-start justify-center bg-background/75 px-2 pt-6 backdrop-blur-[2px] sm:pt-12">
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader className="space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LockSimple className="h-5 w-5" weight="duotone" />
            </div>
            <CardTitle className="text-xl">Sign in to unlock this lesson</CardTitle>
            <CardDescription>
              You've reached <span className="font-medium text-foreground">{topic.short}</span>. {several ? "The free modules" : "The first module"} ({freeTitle}) {several ? "are" : "is"} open to everyone — create an account to keep going.
            </CardDescription>
            <ul className="space-y-1.5 text-sm">
              {["Unlock every lesson in the path", "Save progress and continue on any device", "Keep what you did as a guest"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 shrink-0 text-primary" weight="fill" /> {t}
                </li>
              ))}
            </ul>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs value={mode} onValueChange={setMode}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="register" data-testid="lock-tab-register">Create account</TabsTrigger>
                <TabsTrigger value="login" data-testid="lock-tab-login">Sign in</TabsTrigger>
              </TabsList>
            </Tabs>
            <AuthForm key={mode} mode={mode} idPrefix="lock" />
            <p className="text-center text-xs text-muted-foreground">
              Not yet?{" "}
              <Link to={firstFreeLesson(phase.pathId)} className="font-medium text-primary hover:underline">
                Keep exploring {freeTitle}
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
