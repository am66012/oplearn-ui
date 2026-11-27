import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import {
  clearGuestProgress,
  forgetUserCache,
  readGuestProgress,
  setProgressOwner,
  setProgressSink,
} from "@/lib/progress";
import { createProgressSaver, topicToApi, topicsFromApi } from "@/lib/progress-sync";

const AuthContext = createContext(null);

/** Does the API have accounts enabled? (false when the API is down or has no database) */
async function fetchAccountsEnabled() {
  try {
    const { data } = await api.get("/health", { timeout: 5000 });
    return Boolean(data.accounts);
  } catch {
    return false;
  }
}

async function fetchMe() {
  try {
    const { data } = await api.get("/auth/me");
    return data.user;
  } catch (err) {
    if (err.response?.status === 401) return null;
    throw err;
  }
}

/** Load the account's progress, optionally folding this browser's guest progress into it first. */
async function loadAccountProgress({ mergeGuest }) {
  if (mergeGuest) {
    const guest = readGuestProgress();
    const topics = Object.entries(guest).map(([id, t]) => topicToApi(id, t));
    if (topics.length) {
      const { data } = await api.post("/progress/merge", { topics });
      clearGuestProgress(); // it now belongs to the account
      return topicsFromApi(data.topics);
    }
  }
  const { data } = await api.get("/progress");
  return topicsFromApi(data.topics);
}

export function AuthProvider({ children }) {
  const qc = useQueryClient();
  const saver = useRef(null);
  const mergeNext = useRef(false); // true right after an explicit sign-in / sign-up

  const accountsQuery = useQuery({
    queryKey: ["accounts-enabled"],
    queryFn: fetchAccountsEnabled,
    staleTime: 5 * 60_000,
    // If the API is down (or still starting), keep checking so Sign in appears as soon as it's up.
    refetchInterval: (query) => (query.state.data === true ? false : 15_000),
    refetchOnWindowFocus: (query) => query.state.data !== true,
  });
  const accountsEnabled = accountsQuery.data === true;

  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: fetchMe,
    enabled: accountsEnabled,
    staleTime: Infinity,
    retry: false,
  });
  const user = accountsEnabled ? meQuery.data ?? null : null;

  const progressQuery = useQuery({
    queryKey: ["progress", user?.id],
    queryFn: () => loadAccountProgress({ mergeGuest: mergeNext.current }),
    enabled: Boolean(user),
    staleTime: Infinity,
    retry: 1,
  });

  // Point the progress store at the right owner whenever the user or their data changes.
  useEffect(() => {
    if (!user) {
      saver.current?.dispose();
      saver.current = null;
      setProgressSink(null);
      setProgressOwner(null);
      return;
    }
    if (!saver.current) {
      saver.current = createProgressSaver();
      setProgressSink(saver.current);
    }
    if (progressQuery.data) {
      mergeNext.current = false;
      setProgressOwner(user.id, progressQuery.data);
    } else {
      setProgressOwner(user.id); // show the cached copy while the server loads
    }
  }, [user, progressQuery.data]);

  const signIn = useCallback(
    async (credentials) => {
      const { data } = await api.post("/auth/login", credentials);
      mergeNext.current = true;
      qc.setQueryData(["me"], data.user);
      return data.user;
    },
    [qc]
  );

  const signUp = useCallback(
    async (fields) => {
      const { data } = await api.post("/auth/register", fields);
      mergeNext.current = true;
      qc.setQueryData(["me"], data.user);
      return data.user;
    },
    [qc]
  );

  const signOut = useCallback(async () => {
    const id = user?.id;
    try {
      await api.post("/auth/logout");
    } finally {
      if (id) {
        forgetUserCache(id); // don't leave this account's progress on a shared computer
        qc.removeQueries({ queryKey: ["progress", id] });
      }
      qc.setQueryData(["me"], null);
    }
  }, [qc, user?.id]);

  const value = useMemo(
    () => ({
      user,
      accountsEnabled,
      isLoading: accountsQuery.isPending || (accountsEnabled && meQuery.isPending),
      isSyncingProgress: Boolean(user) && progressQuery.isPending,
      progressError: progressQuery.isError,
      signIn,
      signUp,
      signOut,
    }),
    [user, accountsEnabled, accountsQuery.isPending, meQuery.isPending, progressQuery.isPending, progressQuery.isError, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
