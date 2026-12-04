import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowCounterClockwise,
  CloudArrowUp,
  CloudCheck,
  CloudSlash,
  List,
  Moon,
  Palette,
  SignIn,
  SignOut,
  Signpost,
  Sun,
  User,
  UserPlus,
} from "@phosphor-icons/react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { THEME_PACKS, useTheme } from "@/providers/theme-provider";
import { useAuth } from "@/providers/auth-provider";
import { resetProgress } from "@/lib/progress";
import { useSyncStatus } from "@/lib/progress-sync";
import { usePythonStatus } from "@/lib/python";
import { HeaderSearch } from "./header-search";
import { FocusSwitch } from "./focus-switch";
import { cn } from "@/lib/utils";
import { toggleFocusMode, useFocusMode } from "@/lib/focus-mode";

const RUNTIME_LABEL = {
  idle: "Python idle",
  loading: "Loading Python…",
  ready: "Python ready",
  error: "Python offline",
};

function RuntimePill() {
  const status = usePythonStatus();
  return (
    <div
      className="hidden items-center gap-2 whitespace-nowrap rounded-md border bg-card px-2.5 py-1 text-xs text-muted-foreground md:flex"
      title="Code runs in your browser — nothing to install."
      data-testid="python-status"
    >
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          status === "ready" && "bg-success",
          status === "loading" && "animate-pulse bg-warning",
          status === "error" && "bg-destructive",
          status === "idle" && "bg-muted-foreground/40"
        )}
      />
      {RUNTIME_LABEL[status]}
    </div>
  );
}

const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("") || "?";

function SyncLine() {
  const status = useSyncStatus();
  const { isSyncingProgress, progressError } = useAuth();
  const s = progressError ? "error" : isSyncingProgress ? "saving" : status;
  const Icon = s === "error" ? CloudSlash : s === "saving" ? CloudArrowUp : CloudCheck;
  const text = s === "error" ? "Can't reach the server — will retry" : s === "saving" ? "Saving progress…" : "Progress synced";
  return (
    <div className={cn("mt-1.5 flex items-center gap-1.5 text-xs", s === "error" ? "text-destructive" : "text-muted-foreground")} data-testid="sync-status">
      <Icon className="h-3.5 w-3.5" /> {text}
    </div>
  );
}

export function Header({ onOpenMobileNav }) {
  const { mode, toggleMode, pack, setPack } = useTheme();
  const { user, accountsEnabled, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // come back to the current page after signing in
  const authLink = (path) => (location.pathname === "/" || location.pathname.startsWith("/log") || location.pathname.startsWith("/reg") ? path : path + "?next=" + encodeURIComponent(location.pathname + location.search));
  const [confirmReset, setConfirmReset] = useState(false);
  const focusMode = useFocusMode();
  // only where there is something to focus (not on locked or loading lessons)
  const onLesson = location.pathname.startsWith("/learn/") && focusMode.cards > 0;

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenMobileNav} aria-label="Open navigation" data-testid="mobile-nav-open">
        <List className="h-5 w-5" />
      </Button>

      <HeaderSearch />

      <div className="ml-auto flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild className="px-2 sm:px-3" data-testid="header-all-paths">
          <Link to="/paths" aria-label="All learning paths" title="All learning paths">
            <Signpost className="h-5 w-5 sm:h-4 sm:w-4" /> <span className="hidden sm:inline">All paths</span>
          </Link>
        </Button>
        <RuntimePill />
        {onLesson && (
          <FocusSwitch
            checked={focusMode.enabled}
            onCheckedChange={(on) => {
              toggleFocusMode();
              if (on) toast("Focus mode on", { description: "The card you're reading is in focus. Click it again (or press Esc) to release, then click another card." });
            }}
            title={focusMode.enabled ? "Focus mode is on — click a card to focus it, click it again to release" : "Focus mode: click a card to dim everything else"}
            data-testid="focus-mode-toggle"
          />
        )}
        <Button variant="ghost" size="icon" onClick={toggleMode} aria-label="Toggle dark mode" data-testid="theme-toggle">
          {mode === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>

        {!user && accountsEnabled && (
          <Button size="sm" variant="outline" className="hidden sm:inline-flex" onClick={() => navigate(authLink("/login"))} data-testid="header-sign-in">
            <SignIn className="h-4 w-4" /> Sign in
          </Button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Account menu"
              data-testid="avatar-menu"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary ring-1 ring-border transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-ring"
            >
              {user ? initials(user.name) : <User className="h-5 w-5" weight="bold" />}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <div className="px-2 py-2">
              {user ? (
                <>
                  <div className="truncate text-sm font-semibold" data-testid="account-name">
                    {user.name}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">{user.email}</div>
                  <SyncLine />
                </>
              ) : (
                <>
                  <div className="text-sm font-semibold">Guest learner</div>
                  <div className="text-xs text-muted-foreground">
                    {accountsEnabled ? "Progress is kept only in this tab until you sign in" : "Progress is kept only in this tab (accounts unavailable)"}
                  </div>
                </>
              )}
            </div>
            {!user && accountsEnabled && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => navigate(authLink("/login"))} data-testid="menu-sign-in">
                  <SignIn /> Sign in
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate(authLink("/register"))}>
                  <UserPlus /> Create account
                </DropdownMenuItem>
              </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="flex items-center gap-1.5">
              <Palette className="h-3.5 w-3.5" /> Theme
            </DropdownMenuLabel>
            <DropdownMenuRadioGroup value={pack} onValueChange={setPack}>
              {THEME_PACKS.map((t) => (
                <DropdownMenuRadioItem key={t.id} value={t.id}>
                  {/* swatch preview: hard-coded hex is allowed here */}
                  <span className="h-3 w-3 rounded-sm ring-1 ring-border" style={{ background: t.swatch }} />
                  {t.name}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setConfirmReset(true)} data-testid="menu-reset">
              <ArrowCounterClockwise /> Reset progress
            </DropdownMenuItem>
            {user && (
              <DropdownMenuItem
                onSelect={async () => {
                  await signOut();
                  toast("Signed out", { description: "Your progress stays saved in your account." });
                }}
                data-testid="menu-sign-out"
              >
                <SignOut /> Sign out
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset all progress?</AlertDialogTitle>
            <AlertDialogDescription>
              {user
                ? "This permanently clears completed sections, exercises and quizzes from your account on every device. It can't be undone."
                : "This clears completed sections, exercises and quizzes saved in this browser. It can't be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className={buttonVariants({ variant: "destructive" })}
              onClick={() => {
                resetProgress();
                toast.success("Progress reset");
              }}
              data-testid="confirm-reset"
            >
              Reset progress
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  );
}
