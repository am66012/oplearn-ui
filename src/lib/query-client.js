import { QueryClient } from "@tanstack/react-query";

/** Shared client so non-component code (e.g. link prefetching) can use the cache. */
export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false } },
});
