# AMJ-UI — OPlearn

**OPlearn** ([onpointlearn.com](https://onpointlearn.com)) is an interactive learning platform built from the AMJ roadmaps — the **AI/ML Engineer** and **Data Analyst** paths. Every code example runs **real Python in the browser** (Pyodide in a Web Worker) and every SQL query runs against a **SQLite database in the browser**, so learners install nothing.

```bash
cd AMJ-UI
npm install
npm run dev        # http://localhost:5173 (proxies /api → AMJ-CORE on :4000)
npm run build      # vite build + SEO prerender (dist/)
npm run preview    # serve dist/ like production on :4173
```

Run AMJ-CORE too if you want accounts; without it the app works in guest mode.

## Stack

React 19 · Vite · React Router 7 · Tailwind 3.4 + shadcn/ui (new-york, CSS variables) · Radix · Phosphor icons · CodeMirror 6 · TanStack Query · sonner. Design tokens and the six theme packs live in `src/index.css`.

## How content works

| Piece | File |
| --- | --- |
| Paths, roadmaps, sidebar, search | `src/content/curriculum.js` (`CURRICULA` per path) |
| Path cards (/paths, landing) | `src/content/paths.js` |
| A lesson (sections, exercises, flashcards, cheat sheet) | `src/content/lessons/python-types.js` |
| Lesson registry | `src/content/lessons/index.js` |

Lesson blocks: `p`, `list` (`ordered: true` for numbered steps), `table`, `code` (runnable Python), `sql` (runnable query), `schema` (the practice database browser), `callout`, `compare` (avoid vs prefer; `lang: "sql"` for queries), `predict` (quiz; `lang: "sql"` to highlight SQL), `widget` (optional `props`).
Widgets (in `src/components/learn/widgets/`): `operator-lab`, `float-lab`, `slice-lab` (`props: { kind: "list" }`), `type-explorer`, `list-method-lab`, `copy-visualizer`, `unpacking-lab`, `set-ops-lab`, `hash-table-viz`, `growth-chart`, `broadcast-lab`, `axis-lab`, `groupby-lab`, `merge-lab`, `arg-binder` (live Python: how a call binds to a signature), `trace-lab` (data-driven step-through of any snippet — pass `code` and `scenarios` of steps as `props`), and the sorting games `truthy-sorter`, `tuple-sorter`, `hashable-sorter`, `complexity-sorter` (`props: { deck: "mixed" }` for dicts/sets). New two-bucket games can reuse `BinarySorter`.

Exercise tests may set a `label`; tests can also call `__raises(fn, *args)` (returns the raised exception's name, or `None`) and read `__AMJ_SRC` (the learner's code as a string, e.g. to re-run it with a different `__name__`). The `label` shows friendlier text than the raw call (handy for identity checks like `copy is not original`). For speed requirements, wrap a call with the `timed(call, seconds)` helper in `python-time-complexity.js` so slow-but-correct code fails.

> Tailwind skips `src/content/**` on purpose: lesson text such as slice expressions looks like arbitrary CSS classes and breaks the CSS build. Don't put Tailwind classes in lesson content.

Exercises are checked by a test harness that compares both **value and type** of each call.

### Learning paths

- `curriculum.js` holds one phase list per path (`AI_PHASES`, `DA_PHASES`). Phase ids are unique across paths, so a lesson URL `/learn/:phaseId/:topicId` tells the app which path you're in.
- The same **topic id** can appear in several paths (e.g. `pandas`, `matplotlib`, `eda-project` are in both). It's the same lesson and shares progress.
- `FREE_MODULES` lists each path's guest-accessible modules as `[phaseId, groupIndex]`.
- Helpers: `phasesFor(pathId)`, `pathTopics(pathId)`, `dashboardPath(pathId)`, `roadmapPath(pathId, phaseId?)`. The app shell shows the path from the URL, else the last one used (`src/lib/active-path.js`).

### Adding a lesson

1. Create `src/content/lessons/python-<topic>.js` (or `da-<topic>.js` for the Data Analyst path; copy the shape of `python-types.js`, or `da-sql-basics.js` for SQL).
2. Add a loader line to `LOADERS` in `src/content/lessons/index.js`: `classes: () => import("./python-classes"),`
3. Set the topic's `status: "ready"` (and `minutes`) in `src/content/curriculum.js`.

### SQL lessons

- Set `lang: "sql"` on the lesson: its exercises use the SQL card, and the cheat sheet runs as SQL. One statement per runnable block.
- A SQL exercise has `starter` and `solution` queries, plus `ordered: true` when row order matters. It's graded by **comparing results**, not query text: same column count and the same rows (any order unless `ordered`; floats compared to 2 decimals). Column names don't matter.
- The database (`customers`, `orders`, `events`) is described in `src/lib/sql-schema.js` and built once per session by the `amj_sql` helper in `public/pyodide-worker.js`. It's read-only (`PRAGMA query_only`). The 3 duplicate customer rows are dropped on load, so `customers` has 400 rows.

Never import a lesson file directly from a page or the sidebar — always go through `useLesson` / `prefetchLesson`, or it will be pulled back into the main bundle.

### How loading works

- Each lesson is its own JS chunk (~6–10 KB gzipped), fetched only when opened. Hovering a lesson link prefetches it.
- The lesson page itself (code editor + all lab widgets, ~200 KB gzipped) is a separate chunk too, so the home and roadmap pages never download it.
- Sidebar / home / roadmap percentages come from stored progress: on each visit the lesson saves its section and exercise ids (`meta`), so no lesson content is needed to show completion. A lesson never opened shows 0%.

## Python runtime, packages, plots, data

- **Packages install on first import**: `numpy`, `pandas`, `matplotlib`, `scikit-learn`, `scipy` and `statsmodels` come from Pyodide's CDN; `seaborn` installs from PyPI via micropip. Download time doesn't count toward the run timeout, and the output panel shows "Installing pandas…" while it happens. The browser caches them afterwards.
- **Plots**: matplotlib runs with the off-screen Agg backend; every open figure is captured as a PNG after the run and shown in the output panel (`plt.show()` is optional).
- **Practice datasets**: `public/data/customers.csv` (400 subscription customers + 3 duplicate rows, some missing values and untidy city names) `public/data/orders.csv` (997 orders, 2022–2024, including 2 orphan orders), and `public/data/events.csv` (4,745 website events in 2024: visit → add_to_cart → purchase, with a traffic source). They're copied into the Python filesystem at startup, so lessons just use `pd.read_csv("data/customers.csv")`. Both are synthetic and reproducible — regenerate with `node scripts/make-datasets.mjs`. To add a dataset, generate it into `public/data/` and add its file name to `DATASETS` in `public/pyodide-worker.js`.
- **Testing NumPy/pandas exercises**: the harness compares type *and* value, so test expressions should return plain Python values — use `.tolist()`, `.to_dict()`, `float(...)`, `bool(...)`.

## Accounts and progress

- **Guest:** progress lives only in this tab (`sessionStorage` key `amj-progress-v1`) — it survives reloads but is erased when the tab closes. With progress, guests see a "Your progress is temporary" banner, and closing/reloading triggers the browser's "Leave site?" prompt (`GuestUnloadGuard`). Browsers don't allow custom text in that prompt, and only show it after a real user interaction on the page.
- **Guest access:** each path's free modules are open (AI/ML: Role & Approach + Types & Collections; Data Analyst: The job + SQL fundamentals). Every other lesson shows a blurred preview with a translucent overlay and inline sign-up / sign-in (`LockedLesson`); it unlocks in place after signing in. The rule lives in `src/lib/access.js`. This is a UX gate, not content protection — lesson files ship in the site bundle (locked lessons just aren't downloaded until unlocked).
- **Signed in:** progress is saved to the account via AMJ-CORE and cached per user (`amj-progress-v1:u:<id>`). Changes are batched (~0.8 s), retried on failure, and flushed when the tab is hidden.
- **Signing in or creating an account** merges this browser's guest progress into the account, then clears the guest copy.
- **Signing out** removes that account's cached copy from the browser; the progress stays on the server.
- The session is an httpOnly cookie, so page scripts can't read it. Sign-in UI appears only when `/api/health` reports `accounts: true`.

Key files: `src/providers/auth-provider.jsx`, `src/lib/progress.js`, `src/lib/progress-sync.js`, `src/lib/access.js`, `src/components/auth/`, `src/pages/auth-page.jsx`.

## Pages

| Route | Page | Layout |
| --- | --- | --- |
| `/` | Landing page | marketing (top nav, footer) |
| `/paths` | Learning paths (`src/content/paths.js`) | marketing |
| `/path/:pathId` | Path dashboard (`ai-ml`, `data-analyst`) | app shell |
| `/path/:pathId/roadmap` | Path roadmap | app shell |
| `/learn/:phase/:topic` | Lessons | app shell |
| `/dashboard`, `/roadmap` | Redirect to the last-used path | — |
| `/login`, `/register` | Auth | app shell |

Illustrations are unDraw SVGs in `src/assets/illustrations/`, inlined by `src/components/illustration.jsx` so their accent color follows the theme pack.

## Notes

- The Python runtime (~10 MB) downloads once, on the first lesson visit; runs time out after 15 s (8 s for tests) so infinite loops can't freeze the page.

## Deploying to onpointlearn.com

- Set AMJ-CORE's `CORS_ORIGIN` to `https://onpointlearn.com` (comma-separate extra origins such as `https://www.onpointlearn.com`).
- Serve the UI and the API from the same site (e.g. the API under `/api`), so the session cookie stays first-party.
- `index.html` already sets the canonical URL and Open Graph tags for `https://onpointlearn.com/`.
- Browser storage keys (`amj-…`) and the session cookie name are unchanged by the rename, so existing progress and sign-ins keep working.

## SEO

The app is client-rendered, so `npm run build` adds a prerender step (`scripts/prerender.mjs`) that gives search engines and link previews real HTML for every public URL.

| What | Where |
| --- | --- |
| Titles, descriptions, canonical URLs, structured data (one source of truth) | `src/lib/seo.js` |
| Applying them to `<head>` while navigating | `src/lib/use-seo.js` (`useSeo`) in each page |
| Site name, URL, default description, FAQ | `src/content/site.js` |
| Static HTML per route, `sitemap.xml`, `robots.txt` | `scripts/prerender.mjs` → `dist/` |
| Social share image and logo | `public/og-image.png` (1200×630), `public/logo.png` |

- **Per route:** `/`, `/paths`, `/path/<id>`, `/path/<id>/roadmap` and every ready lesson get `dist/<route>/index.html` with their own `<title>`, description, canonical, Open Graph/Twitter tags and JSON-LD (`Organization`, `WebSite`, `FAQPage`, `Course`, `LearningResource`, `BreadcrumbList`, `ItemList`). The page content (headings, outcomes, section text, internal links) sits inside `#root`; React replaces it on load.
- **Shared lessons** (e.g. pandas in both paths) have one canonical URL (the first path that contains them); only canonical URLs go into the sitemap.
- **Locked lessons** are marked as free-with-registration content (`isAccessibleForFree: false` + `cssSelector: ".oplearn-gated"`), Google's documented markup for sign-in walls, so they can rank without being treated as cloaking.
- **Not indexed:** `/login`, `/register`, 404s and "coming soon" lessons (`noindex, follow`).
- After adding lessons, just rebuild — the sitemap and pages are generated from `curriculum.js` and the lesson files.

### Hosting rules

Serve `dist/<path>/index.html` for a path when it exists, and `dist/app-shell.html` (not `index.html`, which is the landing page) for any other client route.

**Cloudflare Workers (current setup):** `wrangler.jsonc` serves `dist/` as static assets with `html_handling: "drop-trailing-slash"` (so `/learn/x/y` maps to `dist/learn/x/y/index.html` with no redirect), and `worker/index.js` returns the app shell for anything that isn't a file. In the dashboard: build command `npm run build`, deploy command `npx wrangler deploy`. The `name` in `wrangler.jsonc` must match the Worker's name. Test locally with `npx wrangler dev`.

**API in production:** the Worker proxies `/api/*` to the backend set in `wrangler.jsonc` → `vars.API_ORIGIN` (currently `https://oplearn-core.onrender.com`). The browser only ever talks to `onpointlearn.com`, so the `SameSite=Lax` session cookie stays first-party — don't point `VITE_API_URL` at the Render URL directly, or sign-in breaks (the cookie would be cross-site). On Render's free plan the first request after idle can take ~30–60 s while the instance wakes; the UI keeps retrying the health check.

Other hosts:

```text
# nginx
location / { try_files $uri $uri/index.html /app-shell.html; }
```

Serve the API under `/api` on the same domain (the Worker does this). Use HTTPS, and redirect `www.onpointlearn.com` → `onpointlearn.com` (or the reverse — just pick one, matching `SITE.url`).

### Launch checklist (needs you)

1. **Google Search Console** — add the `onpointlearn.com` domain property (DNS TXT record), then submit `https://onpointlearn.com/sitemap.xml`. Use *URL inspection* on the home page and one lesson to confirm Google sees the content.
2. **Bing Webmaster Tools** — import the site from Search Console (also covers DuckDuckGo/Yahoo).
3. **Check rich results** — run a lesson and the home page through Google's Rich Results Test and the Schema.org validator.
4. **Check link previews** — paste the URL into LinkedIn's Post Inspector / WhatsApp to see the share card.
5. **Earn links** — share the free paths where learners are (Reddit r/learnmachinelearning, r/datascience, LinkedIn, dev.to articles that link to specific lessons). Rankings for competitive terms like "learn machine learning" depend mostly on links and engagement, which only real usage builds.
6. **Watch Search Console** weekly: which queries show the site, which lessons get impressions but few clicks (improve their titles/descriptions in `src/lib/seo.js`).
