import { Suspense, useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { GuestProgressBanner } from "@/components/guest-progress-banner";
import { cn } from "@/lib/utils";
import { FocusOverlay } from "./focus-overlay";
import { clearFocus } from "@/lib/focus-mode";

function PageFallback() {
  return (
    <div className="mx-auto max-w-6xl space-y-6" aria-busy="true" aria-label="Loading page">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-44" />
      <Skeleton className="h-96" />
    </div>
  );
}

export function AppShell() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem("amj-sidebar-collapsed") === "1";
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const mainRef = useRef(null);
  const { pathname, hash } = useLocation();

  // Shell owns scroll: reset on route change (unless jumping to an anchor)
  useEffect(() => {
    if (!hash) mainRef.current?.scrollTo({ top: 0 });
  }, [pathname, hash]);

  useEffect(() => {
    clearFocus();
  }, [pathname]);

  const toggle = () =>
    setCollapsed((c) => {
      try {
        localStorage.setItem("amj-sidebar-collapsed", c ? "0" : "1");
      } catch {
        /* ignore */
      }
      return !c;
    });

  return (
    <div className="flex h-screen max-h-screen overflow-hidden bg-background" data-app-shell="true">
      <aside
        className={cn(
          "hidden shrink-0 border-r border-border bg-card transition-[width] duration-200 lg:block",
          collapsed ? "w-16" : "w-64"
        )}
      >
        <Sidebar collapsed={collapsed} onToggleCollapse={toggle} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[min(100vw-3rem,20rem)] p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <Sidebar onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <Header onOpenMobileNav={() => setMobileOpen(true)} />
        <GuestProgressBanner />
        <main ref={mainRef} id="main-scroll" className="scrollbar-theme min-h-0 flex-1 overflow-y-auto">
          <div className="p-4 pb-8 sm:p-6">
            <Suspense fallback={<PageFallback />}>
              {/* soft entrance on route change (skipped with reduce-motion) */}
              <div key={pathname} className="duration-300 animate-in fade-in-0 slide-in-from-bottom-1 motion-reduce:animate-none">
                <Outlet />
              </div>
            </Suspense>
          </div>
        </main>
      </div>
      <FocusOverlay />
    </div>
  );
}
