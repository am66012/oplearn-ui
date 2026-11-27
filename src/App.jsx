import { lazy } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { Toaster } from "sonner";
import { MotionConfig } from "framer-motion";
import { ThemeProvider, useTheme } from "@/providers/theme-provider";
import { AuthProvider } from "@/providers/auth-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppShell } from "@/components/layout/app-shell";
import { MarketingLayout } from "@/components/layout/marketing-layout";
import { GuestUnloadGuard } from "@/components/guest-unload-guard";
import { LandingPage } from "@/pages/landing-page";
import { PathsPage } from "@/pages/paths-page";
import { DashboardRedirect, HomePage } from "@/pages/home-page";
import { RoadmapPage, RoadmapRedirect } from "@/pages/roadmap-page";
import { NotFound } from "@/pages/not-found";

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
    // the learning app: sidebar + header shell
    element: <AppShell />,
    children: [
      { path: "/path/:pathId", element: <HomePage /> },
      { path: "/path/:pathId/roadmap", element: <RoadmapPage /> },
      { path: "/dashboard", element: <DashboardRedirect /> },
      { path: "/roadmap", element: <RoadmapRedirect /> },
      { path: "/learn/:phaseId/:topicId", element: <LessonPage /> },
      { path: "/login", element: <AuthPage mode="login" /> },
      { path: "/register", element: <AuthPage mode="register" /> },
      { path: "*", element: <NotFound /> },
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
