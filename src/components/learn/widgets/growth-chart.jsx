import { useMemo, useState } from "react";
import { ChartLineUp } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

/**
 * How cost grows with n. Colors run "flat gray → expensive red" on purpose:
 * the ordering IS the message. Identity never relies on color alone — each line also has a
 * dash pattern, a direct end label, and the table below.
 */
const SERIES = [
  { id: "1", label: "O(1)", f: () => 1, stroke: "stroke-muted-foreground", dot: "bg-muted-foreground", dash: "" },
  { id: "log", label: "O(log n)", f: (n) => Math.max(1, Math.log2(n)), stroke: "stroke-secondary", dot: "bg-secondary", dash: "2 4" },
  { id: "n", label: "O(n)", f: (n) => n, stroke: "stroke-primary", dot: "bg-primary", dash: "" },
  { id: "nlog", label: "O(n log n)", f: (n) => n * Math.max(1, Math.log2(n)), stroke: "stroke-warning", dot: "bg-warning", dash: "8 4" },
  { id: "n2", label: "O(n²)", f: (n) => n * n, stroke: "stroke-destructive", dot: "bg-destructive", dash: "" },
];

const EXAMPLES = {
  "1": "d[key], x in set, list.append",
  log: "binary search",
  n: "x in list, one loop",
  nlog: "sorted(), good sorts",
  n2: "nested loops over the data",
};

const RANGES = [10, 100, 1000, 10000];
const W = 560;
const H = 260;
const PAD = { l: 52, r: 86, t: 14, b: 30 };

/** 0, step, 2·step… with step from the 1-2-5 series, about 4 intervals. */
function niceTicks(max) {
  const raw = max / 4;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw);
  const ticks = [];
  for (let v = 0; v <= max + 1e-9; v += step) ticks.push(v);
  return ticks;
}

const fmtNum = (v) => (v >= 1e9 ? `${(v / 1e9).toFixed(1)}B` : v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e4 ? `${Math.round(v / 1e3)}k` : v >= 10 ? Math.round(v).toLocaleString() : v.toFixed(v % 1 ? 1 : 0));
const fmtTime = (ops) => {
  const us = ops; // 1 op = 1 µs
  if (us < 1000) return `${us < 10 ? us.toFixed(1) : Math.round(us)} µs`;
  if (us < 1e6) return `${(us / 1000).toFixed(1)} ms`;
  if (us < 6e7) return `${(us / 1e6).toFixed(1)} s`;
  if (us < 3.6e9) return `${(us / 6e7).toFixed(1)} min`;
  return `${(us / 3.6e9).toFixed(1)} h`;
};

export function GrowthChart() {
  const [nMax, setNMax] = useState(100);
  const [logY, setLogY] = useState(false);
  const [hoverN, setHoverN] = useState(null);

  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;
  // Linear mode caps the y-axis near n·log n so O(n²) visibly leaves the chart.
  const yMax = logY ? nMax * nMax : nMax * Math.log2(nMax) * 1.15;
  const x = (n) => PAD.l + ((n - 1) / (nMax - 1)) * innerW;
  const y = (v) => {
    const t = logY ? Math.log10(Math.max(v, 1)) / Math.log10(yMax) : v / yMax;
    return PAD.t + innerH - Math.min(1, t) * innerH;
  };

  const paths = useMemo(() => {
    const steps = 120;
    return SERIES.map((s) => {
      let d = "";
      for (let i = 0; i <= steps; i++) {
        const n = 1 + ((nMax - 1) * i) / steps;
        const v = s.f(n);
        const yy = y(v);
        d += `${i ? "L" : "M"}${x(n).toFixed(1)},${yy.toFixed(1)}`;
        if (!logY && v > yMax) break; // stop once it leaves the top
      }
      return { ...s, d };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nMax, logY]);

  const yTicks = logY
    ? Array.from({ length: Math.floor(Math.log10(yMax)) + 1 }, (_, i) => 10 ** i).filter((_, i, a) => a.length < 6 || i % 2 === 0)
    : niceTicks(yMax);
  const xTicks = [1, Math.round(nMax / 4), Math.round(nMax / 2), Math.round((3 * nMax) / 4), nMax];

  const n = hoverN ?? nMax;
  const onMove = (e) => {
    const svg = e.currentTarget;
    const pt = svg.getBoundingClientRect();
    const px = ((e.clientX - pt.left) / pt.width) * W;
    const t = Math.min(1, Math.max(0, (px - PAD.l) / innerW));
    setHoverN(Math.max(1, Math.round(1 + t * (nMax - 1))));
  };

  // end labels, nudged apart so they don't collide
  const endLabels = (() => {
    const items = SERIES.map((s) => {
      const v = s.f(nMax);
      const off = !logY && v > yMax;
      return { ...s, yy: off ? PAD.t + 6 : y(v), off };
    }).sort((a, b) => b.yy - a.yy);
    for (let i = 1; i < items.length; i++) if (items[i - 1].yy - items[i].yy < 13) items[i].yy = items[i - 1].yy - 13;
    return items;
  })();

  return (
    <WidgetFrame icon={ChartLineUp} title="How cost grows" description="Operations needed as the input size n grows. Hover the chart to read values at any n." testId="growth-chart">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">n up to</span>
        {RANGES.map((r) => (
          <Button key={r} size="sm" variant={r === nMax ? "default" : "outline"} className="font-mono" onClick={() => setNMax(r)}>
            {r.toLocaleString()}
          </Button>
        ))}
        <div className="ml-auto flex gap-1">
          <Button size="sm" variant={!logY ? "secondary" : "ghost"} onClick={() => setLogY(false)}>
            Linear
          </Button>
          <Button size="sm" variant={logY ? "secondary" : "ghost"} onClick={() => setLogY(true)}>
            Log scale
          </Button>
        </div>
      </div>

      {/* legend */}
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {SERIES.map((s) => (
          <span key={s.id} className="flex items-center gap-1.5">
            <span className={cn("h-0.5 w-4 rounded-full", s.dot)} />
            <span className="font-mono">{s.label}</span>
          </span>
        ))}
      </div>

      <div className="mt-2 rounded-lg border bg-card p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-none" onMouseMove={onMove} onMouseLeave={() => setHoverN(null)} role="img" aria-label="Line chart of operation counts by complexity class">
          {/* grid + y axis */}
          {yTicks.map((v) => (
            <g key={v}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} className="stroke-border" />
              <text x={PAD.l - 6} y={y(v) + 4} textAnchor="end" className="fill-muted-foreground font-mono text-[10px]">
                {fmtNum(v)}
              </text>
            </g>
          ))}
          {xTicks.map((v) => (
            <text key={v} x={x(v)} y={H - 10} textAnchor="middle" className="fill-muted-foreground font-mono text-[10px]">
              {v.toLocaleString()}
            </text>
          ))}
          <text x={W - PAD.r + 30} y={H - 10} className="fill-muted-foreground font-mono text-[10px] italic">
            n →
          </text>

          {paths.map((p) => (
            <path key={p.id} d={p.d} fill="none" strokeWidth={2} strokeLinecap="round" strokeDasharray={p.dash} className={p.stroke} />
          ))}

          {endLabels.map((s) => (
            <text key={s.id} x={W - PAD.r + 6} y={s.yy + 4} className="fill-foreground font-mono text-[10.5px]">
              {s.label}
              {s.off ? " ↑" : ""}
            </text>
          ))}

          {hoverN != null && (
            <g>
              <line x1={x(hoverN)} x2={x(hoverN)} y1={PAD.t} y2={H - PAD.b} className="stroke-muted-foreground/50" strokeDasharray="3 3" />
              {SERIES.map((s) => {
                const v = s.f(hoverN);
                if (!logY && v > yMax) return null;
                return <circle key={s.id} cx={x(hoverN)} cy={y(v)} r={4} strokeWidth={2} className={cn("fill-card", s.stroke)} />;
              })}
            </g>
          )}
        </svg>
      </div>

      {/* table view (also the hover readout) */}
      <div className="mt-3 overflow-hidden rounded-lg border" data-testid="growth-table">
        <div className="flex items-center justify-between border-b bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground">
          <span>
            at <span className="font-mono font-semibold text-foreground">n = {n.toLocaleString()}</span>
            {hoverN == null && " (hover the chart to change)"}
          </span>
          <span>if 1 operation = 1 µs</span>
        </div>
        <table className="w-full text-sm">
          <tbody>
            {SERIES.map((s) => {
              const ops = s.f(n);
              return (
                <tr key={s.id} className="border-t first:border-t-0">
                  <td className="w-28 px-3 py-1.5">
                    <span className="flex items-center gap-2 font-mono text-[13px]">
                      <span className={cn("h-2 w-2 rounded-full", s.dot)} />
                      {s.label}
                    </span>
                  </td>
                  <td className="hidden px-3 py-1.5 text-xs text-muted-foreground sm:table-cell">{EXAMPLES[s.id]}</td>
                  <td className="px-3 py-1.5 text-right font-mono text-[13px] tabular-nums">{fmtNum(ops)} ops</td>
                  <td className="w-24 px-3 py-1.5 text-right font-mono text-[13px] tabular-nums text-muted-foreground">{fmtTime(ops)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </WidgetFrame>
  );
}
