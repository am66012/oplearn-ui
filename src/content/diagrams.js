/**
 * Static teaching diagrams for lesson content — `{ type: "diagram", svg, caption }` blocks.
 *
 * Each helper returns an SVG string. Colours are the app's CSS tokens (hsl(var(--primary)) …), so a
 * diagram follows the theme pack and dark mode. Nothing here is interactive: a diagram exists only
 * where a picture explains something faster than text (pointers, windows, regions, bars, intervals).
 */

const FONT = `font-family="'JetBrains Mono', ui-monospace, monospace"`;
const C = {
  ink: "hsl(var(--foreground))",
  muted: "hsl(var(--muted-foreground))",
  line: "hsl(var(--muted-foreground) / 0.45)",
  cell: "hsl(var(--card))",
  sunk: "hsl(var(--muted))",
};
// a tone colours a cell (tint fill + solid stroke) and its pointer/label
const TONES = {
  primary: { fill: "hsl(var(--primary) / 0.16)", stroke: "hsl(var(--primary))", text: "hsl(var(--primary))" },
  accent: { fill: "hsl(var(--warning) / 0.2)", stroke: "hsl(var(--warning))", text: "hsl(var(--warning))" },
  blue: { fill: "hsl(var(--secondary) / 0.16)", stroke: "hsl(var(--secondary))", text: "hsl(var(--secondary))" },
  red: { fill: "hsl(var(--destructive) / 0.14)", stroke: "hsl(var(--destructive))", text: "hsl(var(--destructive))" },
  muted: { fill: C.sunk, stroke: C.line, text: C.muted },
};
const tone = (t) => TONES[t] || null;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function svg(w, h, body, label) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label || "diagram")}" ${FONT}>${body}</svg>`;
}

/**
 * Rows of cells with optional indices, pointers and spans.
 *  rows:     [{ label?, cells: [..], tones?: {i: tone}, faded?: [i…] }]
 *  indices:  true → index numbers above the first row
 *  pointers: [{ row?, i, label, tone? }]  arrows under a cell (stacked when they share a cell)
 *  spans:    [{ row?, from, to, label, tone? }]  a bracket above a range of cells
 */
export function cells({ rows, indices = false, pointers = [], spans = [], cell = 44, gap = 16, label }) {
  const labelW = rows.some((r) => r.label) ? Math.max(...rows.map((r) => (r.label ? r.label.length * 7.4 + 14 : 0))) : 0;
  const n = Math.max(...rows.map((r) => r.cells.length));
  const spanSpace = spans.length ? 26 : 0;
  const idxSpace = indices ? 18 : 0;
  const ptrRows = (r) => {
    const per = {};
    pointers.filter((p) => (p.row ?? 0) === r).forEach((p) => (per[p.i] = (per[p.i] || 0) + 1));
    return Math.max(0, ...Object.values(per));
  };
  const rowY = [];
  let y = 8 + spanSpace + idxSpace;
  rows.forEach((_, r) => {
    rowY.push(y);
    y += cell * 0.82 + (ptrRows(r) ? ptrRows(r) * 18 + 10 : 0) + (r < rows.length - 1 ? gap : 0);
  });
  const H = Math.ceil(y + 8);
  const W = Math.ceil(labelW + n * cell + 16);
  const ch = cell * 0.82;
  const x0 = labelW + 8;
  let b = "";

  if (indices) {
    for (let i = 0; i < n; i++) b += `<text x="${x0 + i * cell + cell / 2}" y="${rowY[0] - 6}" font-size="11" fill="${C.muted}" text-anchor="middle">${i}</text>`;
  }
  rows.forEach((row, r) => {
    const ry = rowY[r];
    if (row.label) b += `<text x="${labelW - 6}" y="${ry + ch / 2 + 4}" font-size="12" fill="${C.muted}" text-anchor="end">${esc(row.label)}</text>`;
    row.cells.forEach((v, i) => {
      const t = tone(row.tones?.[i]);
      const faded = row.faded?.includes(i);
      b += `<rect x="${x0 + i * cell + 2}" y="${ry}" width="${cell - 4}" height="${ch}" rx="6" fill="${t ? t.fill : C.cell}" stroke="${t ? t.stroke : C.line}" stroke-width="${t ? 1.6 : 1}" opacity="${faded ? 0.4 : 1}"/>`;
      b += `<text x="${x0 + i * cell + cell / 2}" y="${ry + ch / 2 + 5}" font-size="14" fill="${C.ink}" text-anchor="middle" opacity="${faded ? 0.5 : 1}">${esc(v)}</text>`;
    });
  });
  const stack = {};
  pointers.forEach((p) => {
    const r = p.row ?? 0;
    const k = `${r}:${p.i}`;
    const level = (stack[k] = (stack[k] ?? -1) + 1);
    const t = tone(p.tone || "primary");
    const cx = x0 + p.i * cell + cell / 2;
    const top = rowY[r] + ch + 3 + level * 18;
    b += `<path d="M${cx} ${top} l-4 6 h8 z" fill="${t.stroke}"/>`;
    b += `<text x="${cx}" y="${top + 17}" font-size="12" font-weight="600" fill="${t.text}" text-anchor="middle">${esc(p.label)}</text>`;
  });
  spans.forEach((s) => {
    const r = s.row ?? 0;
    const t = tone(s.tone || "primary");
    const xa = x0 + s.from * cell + 3;
    const xb = x0 + (s.to + 1) * cell - 3;
    const yy = rowY[r] - idxSpace - 8;
    b += `<path d="M${xa} ${yy + 6} v-6 h${xb - xa} v6" fill="none" stroke="${t.stroke}" stroke-width="1.6"/>`;
    b += `<text x="${(xa + xb) / 2}" y="${yy - 5}" font-size="12" font-weight="600" fill="${t.text}" text-anchor="middle">${esc(s.label)}</text>`;
  });
  return svg(W, H, b, label);
}

/** Bars (e.g. elevation) with optional water stacked on top, per index. */
export function bars({ heights, water = [], unit = 22, label }) {
  const n = heights.length;
  const max = Math.max(...heights.map((h, i) => h + (water[i] || 0)));
  const W = n * unit + 24;
  const base = max * unit + 14;
  const H = base + 26;
  let b = `<line x1="8" y1="${base}" x2="${W - 8}" y2="${base}" stroke="${C.line}"/>`;
  heights.forEach((h, i) => {
    const x = 12 + i * unit;
    if (h) b += `<rect x="${x + 1}" y="${base - h * unit}" width="${unit - 2}" height="${h * unit}" fill="hsl(var(--muted-foreground) / 0.55)"/>`;
    const w = water[i] || 0;
    if (w) b += `<rect x="${x + 1}" y="${base - (h + w) * unit}" width="${unit - 2}" height="${w * unit}" fill="hsl(var(--secondary) / 0.45)" stroke="hsl(var(--secondary))" stroke-width="1"/>`;
    b += `<text x="${x + unit / 2}" y="${base + 16}" font-size="11" fill="${C.muted}" text-anchor="middle">${h}</text>`;
  });
  return svg(W, H, b, label);
}

/** Intervals on a number line: rows of [start, end] bars, e.g. before / after merging. */
export function intervals({ rows, max, unit = 26, label }) {
  const labelW = Math.max(...rows.map((r) => r.label.length * 7.4 + 14));
  const W = Math.ceil(labelW + (max + 1) * unit + 16);
  const laneH = 26;
  const rowGap = 12;
  // overlapping intervals in one row go on separate lanes, so the overlap is visible
  const laid = rows.map((row) => {
    const ends = [];
    const items = [...row.items].sort((a, b) => a[0] - b[0]).map(([s, e]) => {
      let lane = ends.findIndex((end) => s > end);
      if (lane < 0) lane = ends.length;
      ends[lane] = e;
      return { s, e, lane };
    });
    return { ...row, items, lanes: Math.max(1, ends.length) };
  });
  const rowTop = [];
  let y0 = 8;
  laid.forEach((row) => {
    rowTop.push(y0);
    y0 += row.lanes * laneH + rowGap;
  });
  const H = y0 + 22;
  let b = "";
  for (let v = 0; v <= max; v++) {
    const x = labelW + 8 + v * unit;
    b += `<line x1="${x}" y1="6" x2="${x}" y2="${H - 22}" stroke="${C.line}" stroke-dasharray="${v % 5 ? "1 4" : "3 3"}" opacity="0.6"/>`;
    if (v % 2 === 0 || max <= 10) b += `<text x="${x}" y="${H - 6}" font-size="11" fill="${C.muted}" text-anchor="middle">${v}</text>`;
  }
  laid.forEach((row, r) => {
    const y = rowTop[r];
    const t = tone(row.tone || "primary");
    b += `<text x="${labelW - 4}" y="${y + (row.lanes * laneH) / 2 + 2}" font-size="12" fill="${C.muted}" text-anchor="end">${esc(row.label)}</text>`;
    row.items.forEach(({ s, e, lane }) => {
      const xa = labelW + 8 + s * unit;
      const xb = labelW + 8 + e * unit;
      const yy = y + lane * laneH;
      b += `<rect x="${xa}" y="${yy + 2}" width="${Math.max(xb - xa, 4)}" height="20" rx="5" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.6"/>`;
      b += `<text x="${(xa + xb) / 2}" y="${yy + 16}" font-size="11" fill="${C.ink}" text-anchor="middle">${s}–${e}</text>`;
    });
  });
  return svg(W, H, b, label);
}

/** A hash table: keys → hash(key) % size → buckets, with chaining for collisions. */
export function hashTable({ entries, size, label }) {
  // entries: [{ key, value, bucket }]
  const rowH = 34;
  const H = size * rowH + 16;
  const keysX = 10;
  const bucketX = 250;
  const byBucket = {};
  entries.forEach((e) => (byBucket[e.bucket] = [...(byBucket[e.bucket] || []), e]));
  const W = bucketX + 70 + Math.max(1, ...Object.values(byBucket).map((l) => l.length)) * 104;
  let b = "";
  entries.forEach((e, k) => {
    const ky = 14 + k * ((H - 30) / Math.max(1, entries.length - 1 || 1));
    const by = 8 + e.bucket * rowH + rowH / 2 - 2;
    b += `<text x="${keysX}" y="${ky + 4}" font-size="12" fill="${C.ink}">${esc(JSON.stringify(e.key))}</text>`;
    b += `<path d="M${keysX + 70} ${ky} C ${keysX + 140} ${ky}, ${bucketX - 70} ${by}, ${bucketX - 6} ${by}" fill="none" stroke="${C.line}" stroke-width="1.2"/>`;
    b += `<path d="M${bucketX - 6} ${by} l-6 -4 v8 z" fill="${C.line}"/>`;
  });
  b += `<text x="${(keysX + 70 + bucketX) / 2}" y="${H - 2}" font-size="11" fill="${C.muted}" text-anchor="middle">hash(key) % ${size}</text>`;
  for (let i = 0; i < size; i++) {
    const y = 8 + i * rowH;
    b += `<rect x="${bucketX}" y="${y}" width="44" height="${rowH - 6}" rx="5" fill="${C.sunk}" stroke="${C.line}"/>`;
    b += `<text x="${bucketX + 22}" y="${y + rowH / 2 + 2}" font-size="12" fill="${C.muted}" text-anchor="middle">${i}</text>`;
    (byBucket[i] || []).forEach((e, j) => {
      const x = bucketX + 60 + j * 104;
      const t = j ? TONES.accent : TONES.primary;
      b += `<path d="M${x - 14} ${y + rowH / 2 - 3} h10" stroke="${C.line}"/>`;
      b += `<rect x="${x}" y="${y}" width="92" height="${rowH - 6}" rx="5" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.4"/>`;
      b += `<text x="${x + 46}" y="${y + rowH / 2 + 2}" font-size="12" fill="${C.ink}" text-anchor="middle">${esc(JSON.stringify(e.key))}: ${esc(e.value)}</text>`;
    });
  }
  return svg(W, H, b, label);
}

/**
 * A linked list: nodes in a row, each with a `next` (index, or null for None).
 *  nodes:    [{ val, next, tone? }]   next = i + 1 (forward), an earlier index (drawn as a curve), or null
 *  pointers: [{ i, label, tone? }]    labels under a node (stacked); i = -1 places it under the leading "None"
 *  lead:     true → draw a "None" box before node 0 (for reversal pictures)
 */
export function linkedList({ nodes, pointers = [], lead = false, label }) {
  const bw = 46;
  const step = 80;
  const x0 = lead ? 70 : 12;
  const top = nodes.some((n) => n.next !== null && n.next !== undefined && n.next < nodes.indexOf(n) && n.curve !== "below") ? 40 : 12;
  const rowY = top;
  const bh = 34;
  const cx = (i) => x0 + i * step;
  const stackCount = {};
  pointers.forEach((p) => (stackCount[p.i] = (stackCount[p.i] || 0) + 1));
  const below = nodes.some((n, i) => n.curve === "below" && n.next !== null && n.next < i) ? 40 : 0;
  const H = rowY + bh + 14 + Math.max(0, ...Object.values(stackCount)) * 18 + below + 10;
  const tail = nodes[nodes.length - 1];
  const W = cx(nodes.length - 1) + bw + (tail.next === null ? 74 : 16);
  let b = `<defs><marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L8 4 L0 8 z" fill="${C.muted}"/></marker></defs>`;
  if (lead) {
    b += `<rect x="${x0 - 62}" y="${rowY + 6}" width="44" height="${bh - 12}" rx="5" fill="none" stroke="${C.line}" stroke-dasharray="3 3"/>`;
    b += `<text x="${x0 - 40}" y="${rowY + bh / 2 + 4}" font-size="11" fill="${C.muted}" text-anchor="middle">None</text>`;
  }
  nodes.forEach((n, i) => {
    const t = tone(n.tone);
    b += `<rect x="${cx(i)}" y="${rowY}" width="${bw}" height="${bh}" rx="7" fill="${t ? t.fill : C.cell}" stroke="${t ? t.stroke : C.line}" stroke-width="${t ? 1.6 : 1}"/>`;
    b += `<text x="${cx(i) + bw / 2}" y="${rowY + bh / 2 + 5}" font-size="14" fill="${C.ink}" text-anchor="middle">${esc(n.val)}</text>`;
    const y = rowY + bh / 2;
    if (n.next === null || n.next === undefined) {
      if (i === nodes.length - 1 && !(lead && i === 0)) {
        b += `<line x1="${cx(i) + bw}" y1="${y}" x2="${cx(i) + bw + 24}" y2="${y}" stroke="${C.muted}" stroke-width="1.4" marker-end="url(#ah)"/>`;
        b += `<text x="${cx(i) + bw + 30}" y="${y + 4}" font-size="11" fill="${C.muted}">None</text>`;
      } else if (i === 0 && lead) {
        b += `<line x1="${cx(0)}" y1="${y}" x2="${x0 - 16}" y2="${y}" stroke="${C.muted}" stroke-width="1.4" marker-end="url(#ah)"/>`;
      } else {
        b += `<text x="${cx(i) + bw + 8}" y="${y + 4}" font-size="11" fill="${C.muted}">None</text>`;
      }
    } else if (n.next === i + 1) {
      b += `<line x1="${cx(i) + bw}" y1="${y}" x2="${cx(i + 1) - 2}" y2="${y}" stroke="${C.muted}" stroke-width="1.4" marker-end="url(#ah)"/>`;
    } else if (n.next === i - 1 && n.curve !== "below") {
      b += `<line x1="${cx(i)}" y1="${y}" x2="${cx(i - 1) + bw + 2}" y2="${y}" stroke="${tone(n.linkTone || "primary").stroke}" stroke-width="1.6" marker-end="url(#ah)"/>`;
    } else {
      const j = n.next;
      const dir = n.curve === "below" ? 1 : -1;
      const ya = dir > 0 ? rowY + bh : rowY;
      const lift = 30 * dir;
      b += `<path d="M${cx(i) + bw / 2} ${ya} C ${cx(i) + bw / 2} ${ya + lift}, ${cx(j) + bw / 2} ${ya + lift}, ${cx(j) + bw / 2} ${ya + 2 * Math.sign(dir)}" fill="none" stroke="${tone(n.linkTone || "accent").stroke}" stroke-width="1.6" marker-end="url(#ah)"/>`;
    }
  });
  const stack = {};
  pointers.forEach((p) => {
    const level = (stack[p.i] = (stack[p.i] ?? -1) + 1);
    const t = tone(p.tone || "primary");
    const x = p.i < 0 ? x0 - 40 : cx(p.i) + bw / 2;
    const yy = rowY + bh + 5 + level * 18 + below;
    b += `<path d="M${x} ${yy} l-4 6 h8 z" fill="${t.stroke}"/>`;
    b += `<text x="${x}" y="${yy + 17}" font-size="12" font-weight="600" fill="${t.text}" text-anchor="middle">${esc(p.label)}</text>`;
  });
  return svg(Math.ceil(W), Math.ceil(H), b, label);
}

/**
 * A binary tree from a heap-indexed array: index 0 is the root, children of i are 2i+1 and 2i+2; null = no node.
 *  tones:  {index: tone}   badges: {index: text}  (a small label beside the node, e.g. a visit order)
 *  edgeTones: {childIndex: tone}  colours the edge from a node to its parent
 */
export function tree({ nodes, tones = {}, badges = {}, edgeTones = {}, gap = 46, levelH = 58, r = 17, label }) {
  const depth = Math.floor(Math.log2(nodes.length)) + 1;
  const slots = 2 ** (depth - 1);
  const W = Math.max(slots * gap, 140) + 24;
  const H = depth * levelH + 10;
  const pos = (i) => {
    const d = Math.floor(Math.log2(i + 1));
    const k = i + 1 - 2 ** d;
    const span = (W - 24) / 2 ** d;
    return [12 + span * (k + 0.5), 10 + r + d * levelH];
  };
  let b = "";
  nodes.forEach((v, i) => {
    if (v === null || v === undefined || i === 0) return;
    const p = Math.floor((i - 1) / 2);
    if (nodes[p] === null || nodes[p] === undefined) return;
    const [x1, y1] = pos(p);
    const [x2, y2] = pos(i);
    const t = tone(edgeTones[i]);
    b += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${t ? t.stroke : C.line}" stroke-width="${t ? 2.2 : 1.4}"/>`;
  });
  nodes.forEach((v, i) => {
    if (v === null || v === undefined) return;
    const [x, y] = pos(i);
    const t = tone(tones[i]);
    const w = String(v).length > 2 ? r * 2 + (String(v).length - 2) * 8 : r * 2;
    b += `<rect x="${x - w / 2}" y="${y - r}" width="${w}" height="${r * 2}" rx="${r}" fill="${t ? t.fill : C.cell}" stroke="${t ? t.stroke : C.line}" stroke-width="${t ? 1.8 : 1.2}"/>`;
    b += `<text x="${x}" y="${y + 5}" font-size="13" fill="${C.ink}" text-anchor="middle">${esc(v)}</text>`;
    if (badges[i] !== undefined) {
      b += `<circle cx="${x + w / 2 + 2}" cy="${y - r + 2}" r="9" fill="hsl(var(--warning))"/>`;
      b += `<text x="${x + w / 2 + 2}" y="${y - r + 6}" font-size="10" font-weight="700" fill="#0f1b2d" text-anchor="middle">${esc(badges[i])}</text>`;
    }
  });
  return svg(Math.ceil(W), Math.ceil(H), b, label);
}

/**
 * A graph with hand-placed nodes.
 *  nodes: [{ id, x, y, tone?, note? }]   note = small text under the node (e.g. a distance)
 *  edges: [{ from, to, w?, tone? }]       w = weight label
 *  directed: arrows on edges
 */
export function graph({ nodes, edges, directed = false, r = 18, label }) {
  const at = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const W = Math.max(...nodes.map((n) => n.x)) + r + 24;
  const H = Math.max(...nodes.map((n) => n.y + (n.note ? 18 : 0))) + r + 14;
  let b = `<defs><marker id="gh" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="${C.muted}"/></marker></defs>`;
  edges.forEach((e) => {
    const a = at[e.from];
    const c = at[e.to];
    const dx = c.x - a.x;
    const dy = c.y - a.y;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const t = tone(e.tone);
    const x1 = a.x + ux * r;
    const y1 = a.y + uy * r;
    const x2 = c.x - ux * (r + (directed ? 3 : 0));
    const y2 = c.y - uy * (r + (directed ? 3 : 0));
    b += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${t ? t.stroke : C.line}" stroke-width="${t ? 2.2 : 1.4}" ${directed ? 'marker-end="url(#gh)"' : ""}/>`;
    if (e.w !== undefined) {
      const mx = (a.x + c.x) / 2 - uy * 10;
      const my = (a.y + c.y) / 2 + ux * 10;
      b += `<text x="${mx}" y="${my + 4}" font-size="12" font-weight="600" fill="${t ? t.text : C.muted}" text-anchor="middle">${esc(e.w)}</text>`;
    }
  });
  nodes.forEach((n) => {
    const t = tone(n.tone);
    b += `<circle cx="${n.x}" cy="${n.y}" r="${r}" fill="${t ? t.fill : C.cell}" stroke="${t ? t.stroke : C.line}" stroke-width="${t ? 1.8 : 1.2}"/>`;
    b += `<text x="${n.x}" y="${n.y + 5}" font-size="13" fill="${C.ink}" text-anchor="middle">${esc(n.id)}</text>`;
    if (n.note) b += `<text x="${n.x}" y="${n.y + r + 15}" font-size="11" font-weight="600" fill="${t ? t.text : C.muted}" text-anchor="middle">${esc(n.note)}</text>`;
  });
  return svg(Math.ceil(W), Math.ceil(H), b, label);
}
