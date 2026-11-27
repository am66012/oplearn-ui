import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ArrowRight, List, Moon, Sun } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useTheme } from "@/providers/theme-provider";
import { lastPathId } from "@/lib/active-path";
import { useAuth } from "@/providers/auth-provider";

const NAV = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Paths", href: "/paths" },
  { label: "FAQ", href: "/#faq" },
];

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="OPlearn home">
      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary font-heading text-sm font-bold text-primary-foreground">O</span>
      <span className="font-heading text-lg font-bold tracking-tight">
        OP<span className="text-primary">learn</span>
      </span>
    </Link>
  );
}

function NavLinkItem({ item, onClick, className }) {
  // in-page anchors on the landing page; routes elsewhere
  return item.href.startsWith("/#") ? (
    <a href={item.href} onClick={onClick} className={className}>
      {item.label}
    </a>
  ) : (
    <Link to={item.href} onClick={onClick} className={className}>
      {item.label}
    </Link>
  );
}

export function MarketingLayout() {
  const { mode, toggleMode } = useTheme();
  const { user, accountsEnabled } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  const linkClass = "text-sm text-muted-foreground transition-colors hover:text-foreground";

  return (
    <div className="marketing-page min-h-screen bg-background" data-testid="marketing-layout">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Brand />
          <nav className="ml-6 hidden items-center gap-6 md:flex" aria-label="Main">
            {NAV.map((item) => (
              <NavLinkItem key={item.label} item={item} className={linkClass} />
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleMode} aria-label="Toggle dark mode">
              {mode === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            {user ? (
              <Button asChild size="sm" data-testid="mk-dashboard">
                <Link to={`/path/${lastPathId()}`}>
                  My learning <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <>
                {accountsEnabled && (
                  <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex" data-testid="mk-login">
                    <Link to="/login?next=%2Fpaths">Log in</Link>
                  </Button>
                )}
                <Button asChild size="sm" data-testid="mk-get-started">
                  <Link to="/paths">Get started</Link>
                </Button>
              </>
            )}
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <List className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-[min(100vw-3rem,18rem)] p-6">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <nav className="mt-8 flex flex-col gap-4" aria-label="Mobile">
            {NAV.map((item) => (
              <NavLinkItem key={item.label} item={item} onClick={() => setOpen(false)} className="text-base text-foreground" />
            ))}
            {!user && accountsEnabled && (
              <Link to="/login?next=%2Fpaths" onClick={() => setOpen(false)} className="text-base text-foreground">
                Log in
              </Link>
            )}
          </nav>
        </SheetContent>
      </Sheet>

      <main>
        <Outlet />
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
          <div className="max-w-xs space-y-2">
            <Brand />
            <p className="text-sm text-muted-foreground">Interactive, interview-focused learning paths. Every example runs in your browser.</p>
          </div>
          <div className="grid grid-cols-2 gap-8 text-sm">
            <div className="space-y-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">Learn</div>
              <Link to="/paths" className={`block ${linkClass}`}>Learning paths</Link>
              <Link to="/path/ai-ml/roadmap" className={`block ${linkClass}`}>AI/ML roadmap</Link>
              <Link to="/path/data-analyst/roadmap" className={`block ${linkClass}`}>Data Analyst roadmap</Link>
            </div>
            <div className="space-y-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">Site</div>
              <a href="/#features" className={`block ${linkClass}`}>Features</a>
              <a href="/#faq" className={`block ${linkClass}`}>FAQ</a>
            </div>
          </div>
        </div>
        <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} OPlearn · <a href="https://onpointlearn.com" className="hover:text-foreground">onpointlearn.com</a> · Illustrations by unDraw
        </div>
      </footer>
    </div>
  );
}
