/**
 * Runs only when no static file in dist/ matches the request (prerendered pages, JS, images, the
 * sitemap… are served directly by Cloudflare's asset layer).
 *
 *  - /api/*  → proxied to the backend (AMJ-CORE on Render, env.API_ORIGIN). Keeping the API on the
 *              same domain as the site means the httpOnly SameSite=Lax session cookie stays
 *              first-party — calling onrender.com directly from the browser would be cross-site and
 *              the cookie would not be sent.
 *  - a missing file (any path with an extension) → 404
 *  - anything else (/login, /register, unknown paths) → the neutral app shell, not index.html (the
 *              prerendered landing page with its own title and canonical). React renders the screen.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) return proxyApi(request, url, env);

    // A missing FILE (favicon.ico, an old image, a .js chunk…) is a real 404 — never the HTML shell, or
    // crawlers like Google's favicon fetcher get a web page where they expect an image.
    if (/\.[a-z0-9]{1,8}$/i.test(url.pathname) && !url.pathname.endsWith(".html")) {
      return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
    }

    url.pathname = "/app-shell"; // = dist/app-shell.html under html_handling "drop-trailing-slash"
    const shell = await env.ASSETS.fetch(new Request(url, request));
    return new Response(shell.body, { status: 200, headers: shell.headers });
  },
};

async function proxyApi(request, url, env) {
  if (!env.API_ORIGIN) return json({ message: "API origin not configured" }, 503);
  const target = new URL(url.pathname + url.search, env.API_ORIGIN);

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.set("x-forwarded-host", url.host);
  headers.set("x-forwarded-proto", url.protocol.replace(":", ""));
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) headers.set("x-forwarded-for", ip);
  // The real visitor IP for the API's per-user rate limits. Never trust copies sent by the client;
  // the API only believes x-oplearn-client-ip when the shared PROXY_SECRET matches.
  headers.delete("x-oplearn-client-ip");
  headers.delete("x-oplearn-proxy-secret");
  if (ip && env.PROXY_SECRET) {
    headers.set("x-oplearn-client-ip", ip);
    headers.set("x-oplearn-proxy-secret", env.PROXY_SECRET);
  }

  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
      redirect: "manual",
    });
    // pass the response through as-is (status, body, Set-Cookie); never cache API responses
    const res = new Response(upstream.body, upstream);
    res.headers.set("cache-control", "no-store");
    return res;
  } catch {
    // e.g. the Render instance is still waking up
    return json({ message: "The server is starting up. Please try again in a moment." }, 502);
  }
}

const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
