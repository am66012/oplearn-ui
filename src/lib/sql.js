import { runPythonJSON } from "./python";
import { sqlSchemaJson } from "./sql-schema";

/**
 * SQL in the browser: queries run against the practice SQLite database (see sql-schema.js and the
 * amj_sql helper in public/pyodide-worker.js). The database is built once per session.
 */
const py = (s) => JSON.stringify(JSON.stringify(s)); // JS value → Python literal that json.loads() turns back into it
const SCHEMA = JSON.stringify(sqlSchemaJson()); // already JSON text → one level of quoting

const lastLine = (err) =>
  String(err || "")
    .trim()
    .split("\n")
    .pop()
    .replace(/^sqlite3\.(\w+):\s*/, "$1: ");

/** Run one query → { ok, columns, rows, truncated, ms, error } */
export async function runSql(query, { limit = 200 } = {}) {
  const res = await runPythonJSON(
    `import json, sqlite3, amj_sql
__schema = json.loads(${SCHEMA})
__cols, __rows, __trunc = amj_sql.run(__schema, json.loads(${py(query)}), ${limit})
print("__AMJ_JSON__" + json.dumps({"columns": __cols, "rows": __rows, "truncated": __trunc}, default=str))`,
    { timeout: 20000 }
  );
  if (!res.data) return { ok: false, error: lastLine(res.error) || "Query failed.", ms: res.ms };
  return { ok: true, ...res.data, ms: res.ms };
}

/**
 * Grade a learner query against a reference query by comparing RESULTS (not text):
 * same number of columns, same rows (order-insensitive unless `ordered`). Column names don't
 * matter; floats are compared to 2 decimals.
 */
export async function gradeSql(query, solution, { ordered = false } = {}) {
  const res = await runPythonJSON(
    `import json, sqlite3, amj_sql
from collections import Counter
__schema = json.loads(${SCHEMA})
__ordered = ${ordered ? "True" : "False"}
def __norm(rows):
    return [tuple(round(v, 2) if isinstance(v, float) else v for v in r) for r in rows]
__out = {}
try:
    __lc, __lr = amj_sql.all_rows(__schema, json.loads(${py(query)}))
except Exception as e:
    __out = {"ok": False, "error": type(e).__name__ + ": " + str(e)}
else:
    __sc, __sr = amj_sql.all_rows(__schema, json.loads(${py(solution)}))
    L, S = __norm(__lr), __norm(__sr)
    msg = None
    if len(__lc) != len(__sc):
        msg = f"Expected {len(__sc)} column(s), got {len(__lc)}."
    elif len(L) != len(S):
        msg = f"Expected {len(S)} row(s), got {len(L)}."
    elif Counter(map(repr, L)) != Counter(map(repr, S)):
        missing = list((Counter(map(repr, S)) - Counter(map(repr, L))).elements())
        msg = "Same shape, different values. For example, this expected row is missing: " + (missing[0] if missing else "?")
    elif __ordered and L != S:
        msg = "Right rows, wrong order — check your ORDER BY."
    __out = {
        "ok": msg is None, "message": msg,
        "columns": __lc, "rows": __lr[:50], "rowCount": len(__lr),
        "expectedColumns": __sc, "expectedRowCount": len(__sr), "expectedPreview": __sr[:3],
    }
print("__AMJ_JSON__" + json.dumps(__out, default=str))`,
    { timeout: 20000 }
  );
  if (!res.data) return { ok: false, error: lastLine(res.error) || "Query failed." };
  if (res.data.error) return { ok: false, error: lastLine(res.data.error) };
  return res.data;
}
