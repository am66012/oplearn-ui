import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { CloudCheck, SignIn, UserPlus } from "@phosphor-icons/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AuthForm } from "@/components/auth/auth-form";
import { useAuth } from "@/providers/auth-provider";
import { readGuestProgress } from "@/lib/progress";
import { seoNoindex } from "@/lib/seo";
import { useSeo } from "@/lib/use-seo";

/** Only allow same-site relative redirects after sign-in. */
const safeNext = (next) => (next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");

export function AuthPage({ mode }) {
  useSeo(seoNoindex(mode === "register" ? "/register" : "/login", mode === "register" ? "Create account" : "Sign in"));
  const isSignUp = mode === "register";
  const { user, accountsEnabled } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"));
  const guestTopics = Object.keys(readGuestProgress()).length;

  if (user) return <Navigate to={next} replace />;

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 pt-4 sm:pt-10" data-testid={isSignUp ? "register-page" : "login-page"}>
      <Card>
        <CardHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
            {isSignUp ? <UserPlus className="h-5 w-5" weight="duotone" /> : <SignIn className="h-5 w-5" weight="duotone" />}
          </div>
          <CardTitle className="text-xl">{isSignUp ? "Create your account" : "Sign in"}</CardTitle>
          <CardDescription>{isSignUp ? "Unlock the full path and save your progress on any device." : "Continue where you left off."}</CardDescription>
        </CardHeader>
        <CardContent>
          {/* key: remount when switching modes so the form schema resets */}
          <AuthForm key={mode} mode={mode} idPrefix="page" onSuccess={() => navigate(next, { replace: true })} />
        </CardContent>
      </Card>

      {guestTopics > 0 && accountsEnabled && (
        <div className="flex items-start gap-2 px-1 text-xs text-muted-foreground">
          <CloudCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          You have progress on {guestTopics} lesson{guestTopics > 1 ? "s" : ""} in this session — it will be added to your account.
        </div>
      )}

      <p className="text-center text-sm text-muted-foreground">
        {isSignUp ? "Already have an account? " : "New here? "}
        <Link to={`${isSignUp ? "/login" : "/register"}${next !== "/dashboard" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-medium text-primary hover:underline">
          {isSignUp ? "Sign in" : "Create an account"}
        </Link>
        {" · "}
        <Link to="/paths" className="hover:text-foreground hover:underline">
          Continue as guest
        </Link>
      </p>
    </div>
  );
}
