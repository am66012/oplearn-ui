import { lazy } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { Toaster } from "sonner";
import { MotionConfig } from "framer-motion";
import { ThemeProvider, useTheme } from "@/providers/theme-provider";
import { AuthProvider } from "@/providers/auth-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MarketingLayout } from "@/components/layout/marketing-layout";
import { GuestUnloadGuard } from "@/components/guest-unload-guard";
import { LandingPage } from "@/pages/landing-page";
import { PathsPage } from "@/pages/paths-page";

// The lesson page pulls in the code editor + all lab widgets — load it only when a lesson is opened.
const LessonPage = lazy(() => import("@/pages/lesson-page").then((m) => ({ default: m.LessonPage })));
const AuthPage = lazy(() => import("@/pages/auth-page").then((m) => ({ default: m.AuthPage })));

const router = createBrowserRouter([
  {
    // public marketing pages: normal document scroll, top navigation
    element: <MarketingLayout />,
    children: [
      { path: "/", element: <LandingPage /> },
      { path: "/paths", element: <PathsPage /> },
    ],
  },
  {
    // the learning app: sidebar + header shell. Loaded on demand (route.lazy) so the landing page —
    // the main entry from search — doesn't download the app screens. Good for page speed / SEO.
    lazy: async () => ({ Component: (await import("@/components/layout/app-shell")).AppShell }),
    children: [
      { path: "/path/:pathId", lazy: async () => ({ Component: (await import("@/pages/home-page")).HomePage }) },
      { path: "/path/:pathId/roadmap", lazy: async () => ({ Component: (await import("@/pages/roadmap-page")).RoadmapPage }) },
      { path: "/dashboard", lazy: async () => ({ Component: (await import("@/pages/home-page")).DashboardRedirect }) },
      { path: "/roadmap", lazy: async () => ({ Component: (await import("@/pages/roadmap-page")).RoadmapRedirect }) },
      { path: "/learn/:phaseId/:topicId", element: <LessonPage /> },
      { path: "/login", element: <AuthPage mode="login" /> },
      { path: "/register", element: <AuthPage mode="register" /> },
      { path: "*", lazy: async () => ({ Component: (await import("@/pages/not-found")).NotFound }) },
    ],
  },
]);

function ThemedToaster() {
  const { mode } = useTheme();
  return <Toaster theme={mode} position="bottom-right" richColors closeButton />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <TooltipProvider delayDuration={200}>
            <RouterProvider router={router} />
            <GuestUnloadGuard />
            <ThemedToaster />
          </TooltipProvider>
        </ThemeProvider>
        </MotionConfig>
      </AuthProvider>
    </QueryClientProvider>
  );
}
