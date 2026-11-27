import { useEffect } from "react";
import { hasGuestProgress, useProgress } from "@/lib/progress";
import { useAuth } from "@/providers/auth-provider";

/**
 * Guests' progress lives only in this tab. If they've completed anything and try to close or
 * reload the tab, ask the browser to confirm.
 *
 * Browsers show their own generic "Leave site? Changes you made may not be saved" dialog —
 * custom text isn't allowed — so the in-app GuestProgressBanner explains it in our words.
 */
export function GuestUnloadGuard() {
  const { user, isLoading } = useAuth();
  const progress = useProgress(); // re-evaluate when progress changes
  const shouldWarn = !isLoading && !user && hasGuestProgress();

  useEffect(() => {
    if (!shouldWarn) return undefined;
    const onBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = ""; // required by some browsers to show the dialog
      return "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [shouldWarn, progress]);

  return null;
}
