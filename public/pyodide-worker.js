/* Runs Python in the browser via Pyodide, off the main thread. */
/* eslint-disable no-restricted-globals */
const PYODIDE_VERSION = "0.27.2";
importScripts(`https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/pyodide.js`);

// Practice datasets shipped with the site (public/data). Copied into the Python filesystem
// at startup so lessons can simply do: pd.read_csv("data/customers.csv")
const DATASETS = ["customers.csv", "orders.csv", "events.csv"];

// import name → Pyodide package, for packages bundled with Pyodide (downloaded on first import).
const KNOWN_PACKAGES = {
  numpy: "numpy",
  pandas: "pandas",
  matplotlib: "matplotlib",
  sklearn: "scikit-learn",
  scipy: "scipy",
  statsmodels: "statsmodels",
  sqlite3: "sqlite3", // SQL lessons
};

// Packages that aren't bundled with Pyodide but install from PyPI on demand.
const PYPI_FALLBACK = { seaborn: "seaborn" };

const SETUP = `
import os, sys, warnings
os.environ["MPLBACKEND"] = "AGG"           # render plots off-screen; we capture them as images
warnings.filterwarnings("ignore", message=".*non-interactive.*")
warnings.filterwarnings("ignore", message=".*FigureCanvasAgg.*")

def __amj_capture_figures():
    """Return every open matplotlib figure as a PNG data URL, then close them."""
    if "matplotlib.pyplot" not in sys.modules:
        return []
    import base64, io
    import matplotlib.pyplot as plt
    images = []
    for num in plt.get_fignums():
        fig = plt.figure(num)
        buf = io.BytesIO()
        fig.savefig(buf, format="png", dpi=110, bbox_inches="tight")
        images.append("data:image/png;base64," + base64.b64encode(buf.getvalue()).decode())
    plt.close("all")
    return images

# ── amj_sql: the practice SQL database, built once from data/*.csv and cached for the session
import types as __types
amj_sql = __types.ModuleType("amj_sql")
exec('''
_conn = None

def connect(schema):
    """Read-only in-memory SQLite DB with the practice tables (schema comes from sql-schema.js)."""
    global _conn
    if _conn is not None:
        return _conn
    import csv, sqlite3
    conn = sqlite3.connect(":memory:")
    for table in schema:
        cols = table["columns"]
        pk = cols[0][0] if table.get("dedupe") else None
        ddl = ", ".join(f"{c} {t}" + (" PRIMARY KEY" if c == pk else "") for c, t in cols)
        conn.execute(f"CREATE TABLE {table['name']} ({ddl})")
        with open(f"/home/pyodide/data/{table['file']}", newline="", encoding="utf-8") as f:
            rows = []
            for r in csv.DictReader(f):
                vals = []
                for c, t in cols:
                    v = r.get(c, "")
                    if v == "":
                        vals.append(None)
                    elif t == "INTEGER":
                        vals.append(int(float(v)))
                    elif t == "REAL":
                        vals.append(float(v))
                    else:
                        vals.append(v)
                rows.append(vals)
        verb = "INSERT OR IGNORE" if pk else "INSERT"
        conn.executemany(f"{verb} INTO {table['name']} VALUES ({', '.join('?' * len(cols))})", rows)
    conn.commit()
    conn.execute("PRAGMA query_only = ON")   # lessons can't modify the shared tables
    _conn = conn
    return conn

def run(schema, query, limit=200):
    """Execute one statement → (columns, rows, truncated)."""
    cur = connect(schema).execute(query)
    if cur.description is None:
        return [], [], False
    cols = [d[0] for d in cur.description]
    rows = cur.fetchmany(limit + 1)
    return cols, [list(r) for r in rows[:limit]], len(rows) > limit

def all_rows(schema, query):
    cur = connect(schema).execute(query)
    cols = [d[0] for d in cur.description] if cur.description else []
    return cols, [list(r) for r in cur.fetchall()]
''', amj_sql.__dict__)
sys.modules["amj_sql"] = amj_sql
`;

async function boot() {
  const py = await loadPyodide({ indexURL: `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/` });
  await py.runPythonAsync(SETUP);
  // datasets: best effort — lessons still work if one is missing
  try {
    py.FS.mkdirTree("/home/pyodide/data");
    await Promise.all(
      DATASETS.map(async (name) => {
        const res = await fetch(`${self.location.origin}/data/${name}`);
        if (res.ok) py.FS.writeFile(`/home/pyodide/data/${name}`, new Uint8Array(await res.arrayBuffer()));
      })
    );
  } catch {
    /* ignore */
  }
  return py;
}

const ready = boot()
  .then((py) => {
    self.postMessage({ type: "ready" });
    return py;
  })
  .catch((err) => {
    self.postMessage({ type: "load-error", error: String(err) });
    throw err;
  });

/** Strip Pyodide's internal frames so learners only see their own traceback. */
function cleanTraceback(message) {
  const lines = String(message).split("\n");
  const kept = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s+File "\/lib\/python/.test(line)) {
      while (i + 1 < lines.length && /^\s{4,}/.test(lines[i + 1]) && !/^\s+File /.test(lines[i + 1])) i++;
      continue;
    }
    kept.push(line);
  }
  return kept.join("\n").trim();
}

/** Install whatever third-party packages the code imports (numpy, pandas, sklearn…). */
async function ensurePackages(py, id, code) {
  let imports = [];
  try {
    const find = py.pyimport("pyodide.code").find_imports;
    imports = find(code).toJs();
  } catch {
    return; // syntax error etc. — let the run report it
  }
  const loaded = py.loadedPackages;
  const missing = [...new Set(imports)].filter((name) => {
    const pkg = KNOWN_PACKAGES[name] || PYPI_FALLBACK[name];
    return pkg && !loaded[pkg];
  });
  if (!missing.length) return;

  self.postMessage({ type: "phase", id, phase: "packages", names: missing });
  await py.loadPackagesFromImports(code);
  const fromPypi = missing.filter((n) => PYPI_FALLBACK[n]);
  if (fromPypi.length) {
    await py.loadPackage("micropip");
    const micropip = py.pyimport("micropip");
    await micropip.install(fromPypi.map((n) => PYPI_FALLBACK[n]));
  }
  if (missing.includes("pandas")) {
    // show more columns before pandas abbreviates with "..." (the output panel scrolls sideways)
    await py.runPythonAsync(
      'import pandas as __pd\n__pd.set_option("display.width", 140)\n__pd.set_option("display.max_columns", 20)\ndel __pd'
    );
  }
  self.postMessage({ type: "phase", id, phase: "running" });
}

self.onmessage = async (event) => {
  const { id, code } = event.data;
  let py;
  try {
    py = await ready;
  } catch (err) {
    self.postMessage({ type: "result", id, ok: false, output: [], error: "Python runtime failed to load: " + err });
    return;
  }

  const output = [];
  py.setStdout({ batched: (text) => output.push({ stream: "stdout", text }) });
  py.setStderr({
    batched: (text) => {
      if (/Matplotlib is building the font cache/.test(text)) return; // one-time notice, not the learner's concern
      output.push({ stream: "stderr", text });
    },
  });

  try {
    await ensurePackages(py, id, code);
  } catch (err) {
    self.postMessage({ type: "result", id, ok: false, output, error: "Could not install packages: " + (err?.message || err) });
    return;
  }

  const globals = py.globals.get("dict")();
  const capture = () => {
    try {
      const figs = py.globals.get("__amj_capture_figures")();
      const urls = figs.toJs();
      figs.destroy();
      urls.forEach((src) => output.push({ stream: "image", src }));
    } catch {
      /* ignore */
    }
  };
  const started = performance.now();
  try {
    await py.runPythonAsync(code, { globals });
    capture();
    self.postMessage({ type: "result", id, ok: true, output, ms: Math.round(performance.now() - started) });
  } catch (err) {
    capture();
    self.postMessage({
      type: "result",
      id,
      ok: false,
      output,
      error: cleanTraceback(err && err.message ? err.message : err),
      ms: Math.round(performance.now() - started),
    });
  } finally {
    globals.destroy();
  }
};
