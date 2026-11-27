import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Warning, X } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { hasGuestProgress, useProgress } from "@/lib/progress";
import { useAuth } from "@/providers/auth-provider";

/** Explains, in plain words, that guest progress disappears when the tab closes. */
export function GuestProgressBanner() {
  const { user, isLoading, accountsEnabled } = useAuth();
  useProgress(); // re-render as progress changes
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem("amj-guest-banner-dismissed") === "1";
    } catch {
      return false;
    }
  });

  if (isLoading || user || dismissed || !hasGuestProgress() || ["/login", "/register"].includes(pathname)) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-warning/30 bg-warning/10 px-4 py-2 text-sm sm:px-6" role="status" data-testid="guest-banner">
      <Warning className="h-4 w-4 shrink-0 text-warning" weight="fill" />
      <span className="min-w-0 flex-1">
        <span className="font-medium">Your progress is temporary.</span>{" "}
        <span className="text-muted-foreground">Closing this window will erase it.{accountsEnabled ? " Sign in to save it to your account." : ""}</span>
      </span>
      {accountsEnabled && (
        <Button asChild size="sm" className="h-7">
          <Link to={`/register?next=${encodeURIComponent(pathname)}`}>Save my progress</Link>
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7"
        aria-label="Dismiss"
        onClick={() => {
          setDismissed(true);
          try {
            sessionStorage.setItem("amj-guest-banner-dismissed", "1");
          } catch {
            /* ignore */
          }
        }}
      >
        <X className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
