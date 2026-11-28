/**
 * Runs only when no static file in dist/ matches the request (prerendered pages, JS, images, the
 * sitemap… are served directly by Cloudflare's asset layer).
 *
 * Client-side routes that aren't prerendered (/login, /register, unknown paths) get the neutral app
 * shell — not index.html, which is the prerendered landing page with its own title and canonical.
 * React then renders the right screen (and marks auth/404 pages noindex).
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      // The API (AMJ-CORE) isn't hosted on this Worker. Point /api at it with a route or proxy later.
      return new Response(JSON.stringify({ error: "API not available" }), { status: 503, headers: { "content-type": "application/json" } });
    }
    url.pathname = "/app-shell"; // = dist/app-shell.html under html_handling "drop-trailing-slash"
    const shell = await env.ASSETS.fetch(new Request(url, request));
    return new Response(shell.body, { status: 200, headers: shell.headers });
  },
};
