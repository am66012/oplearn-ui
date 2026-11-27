import { useState } from "react";
import { CircleNotch, Database, Eye, Key } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SQL_TABLES } from "@/lib/sql-schema";
import { runSql } from "@/lib/sql";
import { SqlResultTable } from "./sql-runner";

/** The practice database at a glance: tables, grain, columns — plus a live 5-row preview. */
export function SchemaViewer() {
  const [active, setActive] = useState(SQL_TABLES[0].name);
  const [preview, setPreview] = useState({});
  const [loading, setLoading] = useState(false);
  const table = SQL_TABLES.find((t) => t.name === active);

  const loadPreview = async () => {
    setLoading(true);
    const res = await runSql(`SELECT * FROM ${table.name} LIMIT 5`);
    const count = await runSql(`SELECT COUNT(*) FROM ${table.name}`);
    setPreview((p) => ({ ...p, [table.name]: { ...res, total: count.ok ? count.rows[0][0] : null } }));
    setLoading(false);
  };
  const p = preview[table.name];

  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-sm" data-testid="schema-viewer">
      <div className="flex flex-wrap items-center gap-3 border-b border-border bg-primary/5 px-4 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/15 text-primary">
          <Database className="h-[18px] w-[18px]" weight="duotone" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">The practice database</div>
          <div className="text-xs text-muted-foreground">Three tables you'll query in every SQL lesson. Runs in your browser (SQLite).</div>
        </div>
      </div>
      <div className="space-y-3 p-4">
        <Tabs value={active} onValueChange={setActive}>
          <TabsList>
            {SQL_TABLES.map((t) => (
              <TabsTrigger key={t.name} value={t.name} className="font-mono" data-testid={`schema-tab-${t.name}`}>
                {t.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="text-xs text-muted-foreground">
          Grain: <span className="font-medium text-foreground">{table.grain}</span>
        </div>
        <div className="overflow-hidden rounded-lg border">
          <table className="w-full text-sm">
            <tbody>
              {table.columns.map(([name, type, note], i) => (
                <tr key={name} className="border-b last:border-b-0">
                  <td className="w-44 px-3 py-1.5 font-mono text-[12.5px] font-semibold">
                    <span className="flex items-center gap-1.5">
                      {i === 0 && table.dedupe && <Key className="h-3.5 w-3.5 text-warning" weight="fill" />}
                      {name}
                    </span>
                  </td>
                  <td className="w-24 px-3 py-1.5 font-mono text-[11px] text-muted-foreground">{type}</td>
                  <td className="px-3 py-1.5 text-xs text-muted-foreground">{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {p ? (
          <div className="overflow-hidden rounded-lg border">
            <div className="border-b bg-muted/40 px-3 py-1.5 font-mono text-xs text-muted-foreground">
              SELECT * FROM {table.name} LIMIT 5 {p.total != null && `— ${p.total.toLocaleString()} rows in total`}
            </div>
            {p.ok ? <SqlResultTable columns={p.columns} rows={p.rows} maxHeight="max-h-60" /> : <pre className="p-3 text-xs text-destructive">{p.error}</pre>}
          </div>
        ) : (
          <Button variant="outline" size="sm" onClick={loadPreview} disabled={loading} data-testid="schema-preview">
            {loading ? <CircleNotch className="h-3.5 w-3.5 animate-spin" /> : <Eye className="h-3.5 w-3.5" />} Preview 5 rows
          </Button>
        )}
      </div>
    </div>
  );
}
