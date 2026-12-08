// Aqua Studio — the Create room. An empty canvas for pouring a new glyph out of water.
//
// You say what the glyph is; a dim reference of it sits behind (Aqua's own if it has one,
// so a second @ becomes a variation of the first, or the system's otherwise). Drops fall
// where you tap, and drops that come close melt into one, like water. Pour drags water out
// of a drop, swelling where it starts and thinning to a tail. Bend pulls a pour softly,
// Move carries a drop or a pour, Erase lifts one off. The engine (engine.js, "Water") draws
// the water as a field: each drop and pour is a distance, and they melt with a smooth
// minimum. Interpret finds the outline at Light and at Black, pairs their points and fits
// both to the same curves, so the glyph runs from Light to Black like every other.
// The creation is kept in this browser (localStorage 'aqua.create') until it is added.
(() => {
'use strict';
const E = window.AquaEngine, D = window.AquaDoc;
const A = () => window.AquaStudio;
const r1 = v => Math.round(v * 10) / 10;
const SIZES = [['Tiny', 0.45], ['Small', 0.75], ['Medium', 1.15], ['Big', 1.7]];
const ICON = {
  drop: '<svg viewBox="0 0 20 20"><path d="M10 3c3 4 5 6 5 9a5 5 0 0 1-10 0c0-3 2-5 5-9z"/></svg>',
  pour: '<svg viewBox="0 0 20 20"><path d="M4 6a3 3 0 1 1 3 3c3 0 4 1 6 4 1 1.5 2 2.5 3 3"/></svg>',
  edit: '<svg viewBox="0 0 20 20"><path d="M4 3l12 7-5 1-3 5z"/></svg>',
  bend: '<svg viewBox="0 0 20 20"><path d="M3 15c3-8 11-8 14 0"/><circle cx="10" cy="9" r="1.6"/></svg>',
  move: '<svg viewBox="0 0 20 20"><path d="M10 2v16M2 10h16M7 5l3-3 3 3M7 15l3 3 3-3M5 7l-3 3 3 3M15 7l3 3-3 3"/></svg>',
  refine: '<svg viewBox="0 0 20 20"><path d="M3 13c2-3 4 2 7-1s4-4 7-2"/><path d="M3 7h14"/></svg>',
  erase: '<svg viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15"/></svg>'
};
const HINT = {
  drop: 'tap to drop water · drag a drop to move it · drops that come close melt into one',
  pour: 'drag to pour · start on a drop to stretch it · it swells where it starts and thins to a tail',
  edit: 'click a node · Shift or drag a box for more · arrows nudge · double-click a pour to add a node · Delete removes',
  bend: 'drag a pour to bend it, softly, like pulling a stream',
  move: 'drag a drop or a pour to move it',
  refine: 'brush over wobbly water to calm it: fewer points, straighter runs, an even width · Shape up (right) does the whole glyph',
  erase: 'brush over water to wipe it away, exactly where you pass · set the brush size on the right'
};
const KEYS = { d: 'drop', f: 'pour', a: 'edit', b: 'bend', v: 'move', r: 'refine', e: 'erase' };

const load = () => { try { return JSON.parse(localStorage.getItem('aqua.create')) || null; } catch { return null; } };
const blank = () => ({ ch: '', mode: 'variation', liga: 'always', neat: 0.5, key: null, model: { drops: [], pours: [], tension: 0.5 }, size: 2, tool: 'drop', ref: 0.14, brush: 24 });
const cr = Object.assign(blank(), load() || {}, { undo: [], redo: [], result: null, spine: false, drag: null, scrub: null, sel: [], view: null, space: false });
const persist = () => { try { localStorage.setItem('aqua.create', JSON.stringify({ ch: cr.ch, mode: cr.mode, liga: cr.liga, neat: cr.neat, key: cr.key, model: cr.model, size: cr.size, tool: cr.tool, ref: cr.ref, brush: cr.brush })); } catch {} dispatchEvent(new CustomEvent('aqua-create-change', { detail: `Create${cr.ch ? ' · ' + cr.ch : ''}` })); };
const clone = o => JSON.parse(JSON.stringify(o));
function snapshot() { cr.undo.push(clone(cr.model)); if (cr.undo.length > 120) cr.undo.shift(); cr.redo = []; cr.result = null; }
function undo() { if (!cr.undo.length) return; cr.redo.push(clone(cr.model)); cr.model = cr.undo.pop(); cr.result = null; persist(); A().renderRoom(); }
function redo() { if (!cr.redo.length) return; cr.undo.push(clone(cr.model)); cr.model = cr.redo.pop(); cr.result = null; persist(); A().renderRoom(); }

// ── what the glyph is ──
function parseTyped(v) {
  v = (v || '').trim(); if (!v) return '';
  const m = /^u\+?([0-9a-f]{2,6})$/i.exec(v); if (m) { try { return String.fromCodePoint(parseInt(m[1], 16)); } catch { return ''; } }
  return [...v.replace(/\s+/g, '')].slice(0, 4).join('');   // two to four characters: a ligature
}
const isLiga = ch => [...(ch || '')].length > 1;
function ligaName(seq) { return [...seq].map(c => { const g = E.glyph(c, 78); return g ? g.name : 'uni' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'); }).join('_'); }
function uniqueName(name) { const used = new Set(Object.values(D.newGlyphs()).map(g => g.name)); if (!used.has(name)) return name; for (let k = 2; ; k++) if (!used.has(`${name}.alt${k - 1}`)) return `${name}.alt${k - 1}`; }
const exists = ch => !!ch && (E.allChars().includes(ch) || E.kindOf(ch) != null);
const isAlt = ch => { const c = ch && ch.codePointAt(0); return c >= 0xE001 && c <= 0xE8FF; };
function baseName(ch) { const g = ch && E.glyph(ch, 78); return g ? g.name : ch; }
function altsOf(ch) { const all = D.newGlyphs(); return Object.keys(all).filter(k => all[k].alternateOf === ch); }
function nextAltChar() { const used = new Set(Object.values(D.newGlyphs()).map(g => g.ch)); for (let c = 0xE001; c < 0xE8FF; c++) { const s = String.fromCodePoint(c); if (!used.has(s)) return s; } return null; }
function status() {
  const ch = cr.ch;
  if (!ch) return { kind: 'none', text: 'Type the glyph you are making: a letter, a sign, or U+ and its code.' };
  const mine = cr.key && D.newGlyphs()[cr.key];
  if (mine) return { kind: 'editing', text: `You are reworking ${mine.name}, poured earlier.` };
  if (isLiga(ch)) return { kind: 'liga', text: `${[...ch].join(' + ')}: a ligature. When ${[...ch].join(' and ')} are typed together, this one glyph takes their place (${ligaName(ch)}).` };
  if (exists(ch)) return { kind: 'exists', text: `Aqua already has ${ch}. What you pour here becomes ${cr.mode === 'replace' ? `the new ${ch}, in place of the current one` : `a variation of it (${baseName(ch)}.alt${altsOf(ch).length + 1}), kept beside the original`}.` };
  return { kind: 'new', text: `${ch} is new to Aqua. What you pour here becomes it.` };
}

// ── drawing ──
const VB = { x: -200, y: -330, w: 1100, h: 1180 };   // font units shown, y up
const view = () => cr.view || VB;
function liveD(s, cell) { const m = cr.model; return (m.drops.length || m.pours.length) ? E.waterPath(m, s, cell) : ''; }
function refSVG(s) {
  const ch = cr.ch; if (!ch || cr.ref <= 0) return '';
  if (isLiga(ch)) {
    const L = E.layout(ch, s, true);
    if (L.glyphs.length) return `<g style="opacity:${cr.ref}">${L.glyphs.map(g => `<g transform="${g.tf}"><path class="ref" d="${g.d}" fill-rule="${E.fillRule(g.key)}"/></g>`).join('')}</g>`;
  }
  if (exists(ch) && !isAlt(ch)) { const d = E.outline(ch, s); if (d) return `<path class="ref" d="${d}" fill-rule="${E.fillRule(ch)}" style="opacity:${cr.ref}"/>`; }
  // not in Aqua: the system's drawing of it, scaled to Aqua's cap height
  return `<g transform="scale(1,-1)"><text class="ref" x="0" y="0" style="opacity:${cr.ref};font-family:'IBM Plex Sans',system-ui,sans-serif;font-size:1024px">${A().esc(ch)}</text></g>`;
}
const GUIDES = () => { const M = E.METRICS; return [[0, 'Baseline'], [M.xHeight, 'x-height'], [M.capHeight, 'Capitals'], [M.ascender, 'Ascender'], [M.descender, 'Descender']]; };
function guidesSVG() {
  const v = view(), x0 = v.x - v.w, x1 = v.x + 2 * v.w;
  let g = '';
  // a fine grid when you zoom in close: 10 units, every 50 a little darker
  if (v.w < 520) {
    const step = v.w < 200 ? 5 : 10;
    for (let x = Math.floor(v.x / step) * step; x < v.x + v.w; x += step) g += `<line class="grid ${x % 50 ? '' : 'g50'}" x1="${x}" x2="${x}" y1="${v.y}" y2="${v.y + v.h}"/>`;
    for (let y = Math.floor(v.y / step) * step; y < v.y + v.h; y += step) g += `<line class="grid ${y % 50 ? '' : 'g50'}" x1="${v.x}" x2="${v.x + v.w}" y1="${y}" y2="${y}"/>`;
  }
  return g + GUIDES().map(([y, n]) => `<line class="guide ${y === 0 ? 'base' : ''}" x1="${x0}" x2="${x1}" y1="${y}" y2="${y}"><title>${n} · ${y}</title></line>`).join('');
}
function spineSVG(s) {
  if (!cr.spine) return '';
  return E.waterSpine(cr.model, s).map(b => {
    if (b.kind === 'drop') return `<circle class="sp-dot" cx="${r1(b.pts[0][0])}" cy="${r1(b.pts[0][1])}" r="7"/>`;
    return `<polyline class="sp-line ${b.kind}" points="${b.pts.map(p => `${r1(p[0])},${r1(p[1])}`).join(' ')}"/>`;
  }).join('');
}
function pointsSVG(s) {
  if (!cr.spine || !cr.result || !cr.result.ok) return '';
  const d = E.waterOutline({ masters: cr.result }, s);
  return E.parsePath(d).flat().map(g => `<circle class="sp-pt" cx="${r1(g[3][0])}" cy="${r1(g[3][1])}" r="6"/>`).join('');
}
// the nodes you can take hold of with the Edit tool: every pour's nodes and every drop's centre
const isSel = (t, i, j) => cr.sel.some(q => q.t === t && q.i === i && (t === 'drop' || q.j === j));
function nodesSVG() {
  if (cr.tool !== 'edit') return '';
  const m = cr.model, k = unitPx(), r = 5.5 * k, out = [];
  m.pours.forEach((p, i) => {
    out.push(`<polyline class="nd-line" points="${p.pts.map(q => `${q.x},${q.y}`).join(' ')}" style="stroke-width:${1.2 * k}"/>`);
    p.pts.forEach((q, j) => out.push(`<rect class="nd ${isSel('pour', i, j) ? 'on' : ''}" x="${q.x - r}" y="${q.y - r}" width="${2 * r}" height="${2 * r}" style="stroke-width:${1.6 * k}"/>`));
  });
  m.drops.forEach((d, i) => out.push(`<circle class="nd ${isSel('drop', i) ? 'on' : ''}" cx="${d.x}" cy="${d.y}" r="${r * 1.1}" style="stroke-width:${1.6 * k}"/>`));
  return out.join('');
}
function shownD(s, cell) { return cr.result && cr.result.ok && cr.spine ? E.waterOutline({ masters: cr.result }, s) : liveD(s, cell); }
function canvasSVG(s, cell = 4) {
  const v = view();
  return `<svg id="csvg" viewBox="${v.x} ${-(v.y + v.h)} ${v.w} ${v.h}" preserveAspectRatio="xMidYMid meet">
    <g id="cg" transform="scale(1,-1)"><g id="guides">${guidesSVG()}</g><g id="ref">${refSVG(s)}</g>
      <path id="water" class="water" d="${shownD(s, cell)}" fill-rule="nonzero"/>
      <g id="spine">${spineSVG(s)}${pointsSVG(s)}</g><g id="nodes">${nodesSVG()}</g>
      <g id="flaws">${flawsSVG()}</g><g id="snapg"></g><circle id="brush" r="${cr.brush}" cx="-9999" cy="-9999"/></g></svg>`;
}
function redraw(fast) {
  const s = A().S.stem, w = document.getElementById('water'); if (!w) return;
  w.setAttribute('d', liveD(s, fast ? 9 : 4));
  const sp = document.getElementById('spine'); if (sp) sp.innerHTML = fast ? '' : spineSVG(s) + pointsSVG(s);
  const fl = document.getElementById('flaws'); if (fl) fl.innerHTML = fast ? '' : flawsSVG();
  const nd = document.getElementById('nodes'); if (nd) nd.innerHTML = nodesSVG();
}
let raf = 0;
const redrawSoon = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; redraw(true); }); };
// font units per screen pixel
function unitPx() { const svg = document.getElementById('csvg'); if (!svg || !svg.clientWidth) return view().w / 900; const v = view(); return Math.max(v.w / svg.clientWidth, v.h / svg.clientHeight); }

// ── hit tests ──
function spineOf(p) { return E.pourSpine(p); }
function hit(x, y) {
  const s = A().S.stem, m = cr.model; let best = null, bd = Infinity, slack = 6 * unitPx();
  m.drops.forEach((d, i) => { const r = 0.5 * s * d.w, g = Math.hypot(x - d.x, y - d.y) - r; if (g < slack && g < bd) { bd = g; best = { type: 'drop', i }; } });
  m.pours.forEach((p, i) => { const sp = spineOf(p); sp.forEach(q => { const g = Math.hypot(x - q[0], y - q[1]) - 0.5 * s * q[2] * 0.8; if (g < slack && g < bd) { bd = g; let j = 0, jd = Infinity; p.pts.forEach((n, k) => { const e = Math.hypot(n.x - q[0], n.y - q[1]); if (e < jd) { jd = e; j = k; } }); best = { type: 'pour', i, j }; } }); });
  return best;
}
function nodeAt(x, y) {
  const m = cr.model, reach = 9 * unitPx(); let best = null, bd = reach;
  m.pours.forEach((p, i) => p.pts.forEach((q, j) => { const e = Math.hypot(q.x - x, q.y - y); if (e < bd) { bd = e; best = { t: 'pour', i, j }; } }));
  m.drops.forEach((d, i) => { const e = Math.hypot(d.x - x, d.y - y); if (e < bd) { bd = e; best = { t: 'drop', i }; } });
  return best;
}
const nodeRef = q => q.t === 'drop' ? cr.model.drops[q.i] : cr.model.pours[q.i] && cr.model.pours[q.i].pts[q.j];

// ── pours: drawn freely, kept as a few nodes (Ramer–Douglas–Peucker), the curve smooth through them ──
const taper = (w0, t) => w0 * (1 - 0.62 * Math.pow(Math.max(0, (t - 0.35) / 0.65), 1.6));
function rdp(P, tol) {
  if (P.length < 3) return P.slice();
  // a loop (end back on its start): simplify each half, split at the point farthest from the start
  if (Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 30 && P.length > 6) {
    let f = 1, fd = -1; P.forEach((q, i) => { const d = Math.hypot(q[0] - P[0][0], q[1] - P[0][1]); if (d > fd) { fd = d; f = i; } });
    if (f > 1 && f < P.length - 2) return rdp(P.slice(0, f + 1), tol).concat(rdp(P.slice(f), tol).slice(1));
  }
  const keep = new Uint8Array(P.length); keep[0] = keep[P.length - 1] = 1;
  const go = (a, b) => { let w = -1, wd = tol; const [x0, y0] = P[a], [x1, y1] = P[b], L = Math.hypot(x1 - x0, y1 - y0) || 1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((P[i][0] - x0) * (y1 - y0) - (P[i][1] - y0) * (x1 - x0)) / L; if (d > wd) { wd = d; w = i; } }
    if (w > 0) { keep[w] = 1; go(a, w); go(w, b); } };
  go(0, P.length - 1);
  return P.filter((_, i) => keep[i]);
}
function shapePour(p, w0) {
  const cum = [0]; for (let i = 1; i < p.raw.length; i++) cum.push(cum[i - 1] + Math.hypot(p.raw[i][0] - p.raw[i - 1][0], p.raw[i][1] - p.raw[i - 1][1]));
  const L = cum[cum.length - 1] || 1;
  p.pts = p.raw.map((q, i) => ({ x: r1(q[0]), y: r1(q[1]), w: Math.round(taper(w0, cum[i] / L) * 1000) / 1000 }));
}
function settlePour(p) {
  if (!p.raw) return;
  const pts = p.pts.map(q => [q.x, q.y, q.w]), keep = rdp(pts, 5);
  p.pts = keep.map(q => ({ x: r1(q[0]), y: r1(q[1]), w: q[2] }));
  delete p.raw;
}
// ── the eraser: a round brush that cuts pours exactly where it passes and lifts drops it covers ──
function eraseAt(x, y) {
  const m = cr.model, R = cr.brush; let changed = false;
  for (let i = m.drops.length - 1; i >= 0; i--) if (Math.hypot(m.drops[i].x - x, m.drops[i].y - y) < R) { m.drops.splice(i, 1); changed = true; }
  const out = [];
  for (const p of m.pours) {
    const sp = spineOf(p);
    if (!sp.some(q => Math.hypot(q[0] - x, q[1] - y) < R + 14)) { out.push(p); continue; }
    // dense samples along the curve, then keep the runs outside the brush
    const dense = [];
    for (let k = 0; k < sp.length; k++) {
      const a = sp[k], b = sp[(k + 1) % sp.length]; dense.push(a);
      if (k === sp.length - 1 && !sp.closed) break;
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), K = Math.ceil(L / 2);
      for (let u = 1; u < K; u++) dense.push([a[0] + (b[0] - a[0]) * u / K, a[1] + (b[1] - a[1]) * u / K, a[2] + (b[2] - a[2]) * u / K]);
    }
    const inB = dense.map(q => Math.hypot(q[0] - x, q[1] - y) < R);
    if (!inB.some(Boolean)) { out.push(p); continue; }
    changed = true;
    let order = dense.map((q, k) => k);
    if (sp.closed) { const first = inB.indexOf(true); order = order.slice(first).concat(order.slice(0, first)); }
    let run = [];
    const flush = () => { if (run.length > 2) { const len = run.reduce((t, q, k) => k ? t + Math.hypot(q[0] - run[k - 1][0], q[1] - run[k - 1][1]) : 0, 0); if (len > 6) out.push({ pts: rdp(run, 1.5).map(q => ({ x: r1(q[0]), y: r1(q[1]), w: Math.round(q[2] * 1000) / 1000 })) }); } run = []; };
    for (const k of order) { if (inB[k]) flush(); else run.push(dense[k]); }
    flush();
  }
  m.pours = out;
  return changed;
}
// ── snapping: guides, other nodes, the drag's own start ──
function snapPoint(x, y, skip) {
  const tol = 7 * unitPx(), lines = []; let sx = x, sy = y, bx = tol, by = tol;
  for (const [g] of GUIDES()) if (Math.abs(y - g) < by) { by = Math.abs(y - g); sy = g; }
  const others = [];
  cr.model.pours.forEach((p, i) => p.pts.forEach((q, j) => { if (!skip(i, j, 'pour')) others.push(q); }));
  cr.model.drops.forEach((d, i) => { if (!skip(i, 0, 'drop')) others.push(d); });
  for (const o of others) { if (Math.abs(x - o.x) < bx) { bx = Math.abs(x - o.x); sx = o.x; } if (Math.abs(y - o.y) < by) { by = Math.abs(y - o.y); sy = o.y; } }
  if (sx !== x) lines.push(`<line class="snapl" x1="${sx}" x2="${sx}" y1="${sy - 4000}" y2="${sy + 4000}"/>`);
  if (sy !== y) lines.push(`<line class="snapl" x1="${sx - 4000}" x2="${sx + 4000}" y1="${sy}" y2="${sy}"/>`);
  return { x: sx, y: sy, lines: lines.join('') };
}

// ── Clean-up: calm, flaws, and telling a stroke what it is ──
// All three work on a pour's dense spine (its curve sampled every 14 units, width included),
// then give it back as a few nodes. Smoothing is Taubin's (a step in, a slightly larger step
// out), so a ring is calmed without shrinking.
const denseOf = p => { const D = E.pourSpine(p); return { D: D.map(q => q.slice()), closed: !!D.closed }; };
function fromDense(D, closed, tol) {
  const P = closed ? D.concat([D[0].slice()]) : D;
  return rdp(P, tol).map(q => ({ x: r1(q[0]), y: r1(q[1]), w: Math.round(q[2] * 1000) / 1000 }));
}
function taubin(D, closed, iters, lo = 0, hi = D.length - 1, widthToo = 1) {
  const n = D.length; if (n < 3) return D;
  const inRange = i => i >= lo && i <= hi && (closed || (i > 0 && i < n - 1));
  for (let it = 0; it < iters; it++) for (const f of [0.5, -0.53]) {
    const C = D.map(q => q.slice());
    for (let i = 0; i < n; i++) {
      if (!inRange(i)) continue;
      const a = C[closed ? (i - 1 + n) % n : i - 1], b = C[closed ? (i + 1) % n : i + 1];
      D[i][0] = C[i][0] + f * ((a[0] + b[0]) / 2 - C[i][0]); D[i][1] = C[i][1] + f * ((a[1] + b[1]) / 2 - C[i][1]);
      if (widthToo && f > 0) D[i][2] = C[i][2] + f * widthToo * ((a[2] + b[2]) / 2 - C[i][2]);
    }
  }
  return D;
}
// Calm, 0 to 1, from a copy of the model as it was when the slider was picked up
function calmed(base, a) {
  const m = clone(base);
  if (a <= 0) return m;
  m.pours = m.pours.map(p => {
    if (p.pts.length < 3) return p;
    const { D, closed } = denseOf(p);
    taubin(D, closed, Math.round(2 + a * 26), 0, D.length - 1, 1);
    // the width settles toward the stroke's own median, except where a pour starts or ends
    const med = D.map(q => q[2]).sort((x, y) => x - y)[D.length >> 1];
    D.forEach((q, i) => { const endish = !closed && (i < 2 || i > D.length - 3); if (!endish) q[2] += a * 0.7 * (med - q[2]); });
    return { pts: fromDense(D, closed, 1.5 + a * 7) };
  });
  return m;
}
// Flaws: where the thickness swells or pinches against its surroundings, where the path
// wobbles, and where one pour restarts on top of another
function flaws() {
  const out = [], m = cr.model, s = A().S.stem;
  m.pours.forEach((p, pi) => {
    if (p.pts.length < 2) return;
    const { D, closed } = denseOf(p), n = D.length; if (n < 6) return;
    const at = i => D[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    const turn = i => { const a = at(i - 1), b = at(i), c = at(i + 1); const t = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); return Math.atan2(Math.sin(t), Math.cos(t)); };
    for (let i = closed ? 0 : 3; i < (closed ? n : n - 3); i++) {
      let wa = 0, ta = 0, k = 0; for (let d = -5; d <= 5; d++) { if (!d) continue; wa += at(i + d)[2]; ta += turn(i + d); k++; } wa /= k; ta /= k;
      const w = D[i][2];
      if (Math.abs(w - wa) / wa > 0.14 && Math.abs(w - wa) >= Math.max(Math.abs(at(i - 1)[2] - wa), Math.abs(at(i + 1)[2] - wa))) out.push({ x: D[i][0], y: D[i][1], kind: w > wa ? 'blob' : 'pinch', pi, i });
      const tw = Math.abs(turn(i) - ta);
      if (tw > 0.2 && tw >= Math.abs(turn(i - 1) - ta) && tw >= Math.abs(turn(i + 1) - ta)) out.push({ x: D[i][0], y: D[i][1], kind: 'wobble', pi, i });
    }
  });
  // restarts: a pour's end lying on another pour, running the same way
  m.pours.forEach((p, pi) => {
    if (p.pts.length < 2 || isLoop(p)) return;
    for (const e of [0, p.pts.length - 1]) {
      const q = p.pts[e], nb = p.pts[e === 0 ? 1 : p.pts.length - 2], dir = Math.atan2(q.y - nb.y, q.x - nb.x);
      m.pours.forEach((o, oi) => {
        if (oi === pi || isLoop(o)) return;
        for (const f of [0, o.pts.length - 1]) {
          const r = o.pts[f], rn = o.pts[f === 0 ? 1 : o.pts.length - 2];
          if (Math.hypot(q.x - r.x, q.y - r.y) > 0.6 * s * Math.max(q.w, r.w) + 20) continue;
          const d2 = Math.atan2(rn.y - r.y, rn.x - r.x), diff = Math.abs(Math.atan2(Math.sin(dir - d2), Math.cos(dir - d2)));
          if (diff < 0.5 && pi < oi) out.push({ x: (q.x + r.x) / 2, y: (q.y + r.y) / 2, kind: 'restart', pi, e, oi, f });
        }
      });
    }
  });
  // one mark per place
  const kept = [];
  for (const f of out) if (!kept.some(k => k.pi === f.pi && Math.hypot(k.x - f.x, k.y - f.y) < 45)) kept.push(f);
  return kept;
}
const FLAW = { blob: 'a lump in the thickness', pinch: 'a pinch in the thickness', wobble: 'a wobble in the line', restart: 'two pours meeting end to end' };
function fixFlaw(f) {
  const m = cr.model;
  if (f.kind === 'restart') {
    const A1 = m.pours[f.pi], B1 = m.pours[f.oi]; if (!A1 || !B1) return;
    let a = A1.pts.slice(), b = B1.pts.slice();
    if (f.e === 0) a.reverse(); if (f.f !== 0) b.reverse();
    const joined = a.concat(b.slice(1)), pour = { pts: joined };
    const { D, closed } = denseOf(pour); const mid = a.length > 1 ? Math.round(D.length * a.length / joined.length) : 0;
    taubin(D, closed, 10, Math.max(0, mid - 8), Math.min(D.length - 1, mid + 8));
    m.pours[f.pi] = { pts: fromDense(D, closed, 3) }; m.pours.splice(f.oi, 1);
    return;
  }
  const p = m.pours[f.pi]; if (!p) return;
  const { D, closed } = denseOf(p), n = D.length;
  const lo = closed ? f.i - 6 : Math.max(0, f.i - 6), hi = closed ? f.i + 6 : Math.min(n - 1, f.i + 6);
  // rotate a ring so the range does not wrap
  let R = D, off = 0; if (closed && (lo < 0 || hi >= n)) { off = (lo + n) % n; R = D.slice(off).concat(D.slice(0, off)); }
  const L = closed && (lo < 0 || hi >= n) ? 0 : lo, H = closed && (lo < 0 || hi >= n) ? 12 : hi;
  if (f.kind === 'wobble') taubin(R, closed, 12, L, H, 0.5);
  else { const ws = R.filter((q, i) => i < L || i > H).map(q => q[2]); const target = ws.length ? ws.reduce((a, b) => a + b, 0) / ws.length : R[f.i][2]; for (let i = L; i <= H; i++) { const k = 1 - Math.abs(i - (L + H) / 2) / ((H - L) / 2 + 1); R[i][2] += k * (target - R[i][2]); } taubin(R, closed, 3, L, H, 1); }
  m.pours[f.pi] = { pts: fromDense(R, closed, 2.5) };
}
// one stroke, told what it is
function strokeAs(pi, what) {
  const m = cr.model, p = m.pours[pi]; if (!p) return;
  const keep = m.pours; m.pours = [p];
  if (what === 'shape') shapeUp();
  else if (what === 'straight') { const sp = E.pourSpine(p); const a = sp[0], b = sp[sp.length - 1]; m.pours = [{ pts: [{ x: r1(a[0]), y: r1(a[1]), w: p.pts[0].w }, { x: r1((a[0] + b[0]) / 2), y: r1((a[1] + b[1]) / 2), w: p.pts[p.pts.length >> 1].w }, { x: r1(b[0]), y: r1(b[1]), w: p.pts[p.pts.length - 1].w }] }]; }
  else if (what === 'smooth') { const { D, closed } = denseOf(p); taubin(D, closed, 20, 0, D.length - 1, 0); m.pours = [{ pts: fromDense(D, closed, 4) }]; }
  else if (what === 'even') { const med = p.pts.map(q => q.w).sort((x, y) => x - y)[p.pts.length >> 1]; m.pours = [{ pts: p.pts.map(q => Object.assign({}, q, { w: med })) }]; }
  const done1 = m.pours[0]; m.pours = keep; m.pours[pi] = done1;
}
function flawsSVG() {
  if (cr.drag || cr.hideFlaws) return '';
  const k = unitPx();
  return flaws().map((f, i) => `<g class="flaw ${f.kind}" data-flaw="${i}"><title>${FLAW[f.kind]} · click to fix</title><circle cx="${r1(f.x)}" cy="${r1(f.y)}" r="${16 * k}" style="stroke-width:${2.4 * k}"/><circle class="dot" cx="${r1(f.x)}" cy="${r1(f.y)}" r="${4 * k}"/></g>`).join('');
}

// ── Refine: calm the water where the brush passes ──
// Each pass pulls a node toward the middle of its neighbours (the wobble goes, a run straightens),
// evens its width with theirs, and when the stroke ends the touched pours drop the nodes they no
// longer need.
const isLoop = p => p.pts.length > 3 && Math.hypot(p.pts[0].x - p.pts[p.pts.length - 1].x, p.pts[0].y - p.pts[p.pts.length - 1].y) < 30;
function refineAt(x, y, touched) {
  const R = cr.brush; let any = false;
  cr.model.pours.forEach((p, pi) => {
    const P = p.pts, n = P.length, loop = isLoop(p), m = loop ? n - 1 : n;
    if (n < 3) return;
    const nx = P.map((q, i) => {
      const d = Math.hypot(q.x - x, q.y - y); if (d > R) return null;
      if (!loop && (i === 0 || i === n - 1)) return null;
      const a = P[loop ? (i - 1 + m) % m : i - 1], b = P[loop ? (i + 1) % m : i + 1], f = 0.45 * (1 - 0.5 * d / R);
      return { x: q.x + f * ((a.x + b.x) / 2 - q.x), y: q.y + f * ((a.y + b.y) / 2 - q.y), w: q.w + f * ((a.w + b.w) / 2 - q.w) };
    });
    nx.forEach((v, i) => { if (v) { P[i].x = r1(v.x); P[i].y = r1(v.y); P[i].w = Math.round(v.w * 1000) / 1000; any = true; touched.add(pi); } });
    if (loop) { const f = P[0], l = P[n - 1]; l.x = f.x; l.y = f.y; l.w = f.w; }
  });
  return any;
}
function settleRefined(touched) {
  for (const pi of touched) { const p = cr.model.pours[pi]; if (!p) continue; const keep = rdp(p.pts.map(q => [q.x, q.y, q.w]), 3); p.pts = keep.map(q => ({ x: r1(q[0]), y: r1(q[1]), w: q[2] })); }
}
// ── Shape up: the whole glyph led toward Aqua's way of drawing ──
// Every pour is read as what it most likely means: a ring (a pour that closes) becomes a true
// ellipse with an even wall; a stroke that is nearly straight becomes a straight line, its angle
// settled on level, upright or 45° when it is close; any other stroke keeps its course with fewer
// nodes and a smooth width. Rings of nearly the same size are made the same; lines that continue
// one another become one. Free ends stay round.
function shapeUp() {
  const m = cr.model, rings = [], lines = [], rest = [];
  const dense = p => E.pourSpine(p);
  const med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
  for (const p of m.pours) {
    if (p.pts.length < 2) continue;
    const sp = dense(p);
    if (sp.closed || isLoop(p)) {
      let cx = 0, cy = 0; sp.forEach(q => { cx += q[0]; cy += q[1]; }); cx /= sp.length; cy /= sp.length;
      let vx = 0, vy = 0; sp.forEach(q => { vx += (q[0] - cx) ** 2; vy += (q[1] - cy) ** 2; });
      rings.push({ cx, cy, rx: Math.sqrt(2 * vx / sp.length), ry: Math.sqrt(2 * vy / sp.length), w: med(sp.map(q => q[2])) });
      continue;
    }
    const a = sp[0], b = sp[sp.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const dev = Math.max(...sp.map(q => Math.abs((q[0] - a[0]) * (b[1] - a[1]) - (q[1] - a[1]) * (b[0] - a[0])) / L));
    if (dev < 0.07 * L || dev < 12) {
      // least-squares line through the stroke, ends projected onto it
      let mx = 0, my = 0; sp.forEach(q => { mx += q[0]; my += q[1]; }); mx /= sp.length; my /= sp.length;
      let sxx = 0, sxy = 0, syy = 0; sp.forEach(q => { const dx = q[0] - mx, dy = q[1] - my; sxx += dx * dx; sxy += dx * dy; syy += dy * dy; });
      let ang = 0.5 * Math.atan2(2 * sxy, sxx - syy);
      for (const t of [0, 45, 90, 135, 180, -45, -90, -135, -180]) if (Math.abs(ang * 180 / Math.PI - t) < 5) ang = t * Math.PI / 180;
      const ux = Math.cos(ang), uy = Math.sin(ang), proj = q => (q[0] - mx) * ux + (q[1] - my) * uy;
      const t0 = proj(a), t1 = proj(b);
      lines.push({ mx, my, ux, uy, t0, t1, w0: med(sp.slice(0, Math.max(2, sp.length >> 2)).map(q => q[2])), w1: med(sp.slice(-Math.max(2, sp.length >> 2)).map(q => q[2])), w: med(sp.map(q => q[2])) });
      continue;
    }
    const keep = rdp(p.pts.map(q => [q.x, q.y, q.w]), 8);
    let pts = keep.map(q => ({ x: q[0], y: q[1], w: q[2] }));
    for (let it = 0; it < 2; it++) pts = pts.map((q, i) => i === 0 || i === pts.length - 1 ? q : { x: (pts[i - 1].x + 2 * q.x + pts[i + 1].x) / 4, y: (pts[i - 1].y + 2 * q.y + pts[i + 1].y) / 4, w: (pts[i - 1].w + 2 * q.w + pts[i + 1].w) / 4 });
    rest.push({ pts });
  }
  // rings of nearly one size are made one size
  for (let i = 0; i < rings.length; i++) for (let j = i + 1; j < rings.length; j++) {
    const A = rings[i], B = rings[j], sa = (A.rx + A.ry) / 2, sb = (B.rx + B.ry) / 2;
    if (Math.abs(sa - sb) / Math.max(sa, sb) < 0.2) { const rx = (A.rx + B.rx) / 2, ry = (A.ry + B.ry) / 2, w = (A.w + B.w) / 2; Object.assign(A, { rx, ry, w }); Object.assign(B, { rx, ry, w }); }
  }
  // lines that run on from one another become one line
  for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) {
    const A = lines[i], B = lines[j]; if (!A || !B) continue;
    if (Math.abs(A.ux * B.uy - A.uy * B.ux) > 0.09) continue;
    const off = Math.abs((B.mx - A.mx) * A.uy - (B.my - A.my) * A.ux); if (off > 0.6 * 0.5 * A2().S.stem * Math.max(A.w, B.w) + 10) continue;
    const pb = t => [(B.mx + B.ux * t - A.mx) * A.ux + (B.my + B.uy * t - A.my) * A.uy], ts = [A.t0, A.t1, ...pb(B.t0), ...pb(B.t1)];
    const lo = Math.min(...ts), hi = Math.max(...ts), wlo = ts.indexOf(lo) < 2 ? (ts.indexOf(lo) ? A.w1 : A.w0) : (ts.indexOf(lo) === 2 ? B.w0 : B.w1), whi = ts.indexOf(hi) < 2 ? (ts.indexOf(hi) ? A.w1 : A.w0) : (ts.indexOf(hi) === 2 ? B.w0 : B.w1);
    lines[i] = Object.assign({}, A, { t0: lo, t1: hi, w0: wlo, w1: whi, w: (A.w + B.w) / 2 }); lines[j] = null;
  }
  const out = [];
  for (const r of rings) { const N = 12, pts = []; for (let k = 0; k <= N; k++) { const t = Math.PI / 2 + 2 * Math.PI * k / N; pts.push({ x: r1(r.cx + r.rx * Math.cos(t)), y: r1(r.cy + r.ry * Math.sin(t)), w: Math.round(r.w * 1000) / 1000 }); } out.push({ pts }); }
  for (const l of lines.filter(Boolean)) {
    // an even line, the ends keeping a little of how they were poured (a swell stays a swell)
    const at = t => ({ x: r1(l.mx + l.ux * t), y: r1(l.my + l.uy * t) }), e0 = Math.max(0.85, Math.min(1.25, l.w0 / l.w)), e1 = Math.max(0.85, Math.min(1.25, l.w1 / l.w));
    out.push({ pts: [Object.assign(at(l.t0), { w: Math.round(l.w * e0 * 1000) / 1000 }), Object.assign(at((l.t0 + l.t1) / 2), { w: Math.round(l.w * 1000) / 1000 }), Object.assign(at(l.t1), { w: Math.round(l.w * e1 * 1000) / 1000 })] });
  }
  for (const r of rest) out.push({ pts: r.pts.map(q => ({ x: r1(q.x), y: r1(q.y), w: Math.round(q.w * 1000) / 1000 })) });
  m.pours = out;
}
const A2 = () => window.AquaStudio;
function toFont(e) {
  const g = document.getElementById('cg'), svg = document.getElementById('csvg'), pt = svg.createSVGPoint();
  pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(g.getScreenCTM().inverse()); return [p.x, p.y];
}
function setView(v) { cr.view = v; const svg = document.getElementById('csvg'); if (svg) svg.setAttribute('viewBox', `${v.x} ${-(v.y + v.h)} ${v.w} ${v.h}`); const gd = document.getElementById('guides'); if (gd) gd.innerHTML = guidesSVG(); const nd = document.getElementById('nodes'); if (nd) nd.innerHTML = nodesSVG(); const z = document.getElementById('cr-zoom'); if (z) z.textContent = Math.round(100 * VB.w / v.w) + '%'; }
function zoomAt(x, y, f) { const v = view(), w = Math.max(60, Math.min(4000, v.w / f)), h = v.h * w / v.w; setView({ x: x - (x - v.x) * w / v.w, y: y - (y - v.y) * h / v.h, w, h }); }
function bindCanvas(root) {
  const svg = root.querySelector('#csvg'); if (!svg) return;
  svg.style.touchAction = 'none';
  const brush = root.querySelector('#brush'), coords = root.querySelector('#cr-xy'), snapg = root.querySelector('#snapg');
  svg.onpointerdown = e => {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const fl = e.target.closest && e.target.closest('[data-flaw]');
    if (fl && !e.button && !['refine', 'erase', 'pour'].includes(cr.tool)) { const f = flaws()[+fl.dataset.flaw]; if (f) { snapshot(); fixFlaw(f); done(); } return; }
    if (e.button === 1 || cr.space) { cr.drag = { kind: 'pan', cx: e.clientX, cy: e.clientY, k: unitPx(), v: { ...view() } }; svg.setPointerCapture(e.pointerId); e.preventDefault(); return; }
    if (e.button) return;
    const [x, y] = toFont(e), m = cr.model, size = SIZES[cr.size][1];
    svg.setPointerCapture(e.pointerId);
    if (cr.tool === 'edit') {
      const n = nodeAt(x, y);
      if (n) {
        const has = cr.sel.some(q => q.t === n.t && q.i === n.i && q.j === n.j);
        if (e.shiftKey) cr.sel = has ? cr.sel.filter(q => !(q.t === n.t && q.i === n.i && q.j === n.j)) : cr.sel.concat([n]);
        else if (!has) cr.sel = [n];
        snapshot(); cr.drag = { kind: 'nodes', x, y, n, o: cr.sel.map(q => ({ ...nodeRef(q) })), moved: false };
        redraw(); renderSel(); return;
      }
      if (e.detail === 2) { // double-click on a pour: a new node there
        const h = hit(x, y);
        if (h && h.type === 'pour') { snapshot(); const P = m.pours[h.i].pts; let at = 0, bd = Infinity;
          for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k], dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / L2)), d = Math.hypot(x - a.x - t * dx, y - a.y - t * dy); if (d < bd) { bd = d; at = k; } }
          const a = P[at - 1], b = P[at]; P.splice(at, 0, { x: r1(x), y: r1(y), w: Math.round((a.w + b.w) / 2 * 1000) / 1000 }); cr.sel = [{ t: 'pour', i: h.i, j: at }]; done(); return; }
      }
      cr.drag = { kind: 'marquee', x, y, add: e.shiftKey ? cr.sel.slice() : [] }; if (!e.shiftKey) cr.sel = []; redraw(); renderSel(); return;
    }
    const h = hit(x, y);
    if (cr.tool === 'erase') { snapshot(); cr.drag = { kind: 'erase', any: eraseAt(x, y) }; redrawSoon(); return; }
    if (cr.tool === 'refine') { snapshot(); const t = new Set(); cr.drag = { kind: 'refine', touched: t, any: refineAt(x, y, t) }; redrawSoon(); return; }
    if (cr.tool === 'drop' || cr.tool === 'move') {
      if (h) { snapshot(); const o = h.type === 'drop' ? [{ ...m.drops[h.i] }] : m.pours[h.i].pts.map(q => ({ ...q })); cr.drag = { kind: 'move', h, x, y, o, moved: false }; return; }
      if (cr.tool === 'drop') { snapshot(); const p = e.altKey ? { x, y } : snapPoint(x, y, () => false); m.drops.push({ x: r1(p.x), y: r1(p.y), w: size }); cr.drag = { kind: 'move', h: { type: 'drop', i: m.drops.length - 1 }, x, y, o: [{ ...m.drops[m.drops.length - 1] }], moved: true }; redraw(true); }
      return;
    }
    if (cr.tool === 'bend') {
      if (!h || h.type !== 'pour') return;
      snapshot(); const P = m.pours[h.i].pts, cum = [0];
      for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y));
      cr.drag = { kind: 'bend', i: h.i, j: h.j, x, y, o: P.map(q => ({ ...q })), cum };
      return;
    }
    if (cr.tool === 'pour') {
      snapshot();
      let start = [x, y], w0 = size;
      if (h && h.type === 'drop') { const d = m.drops[h.i]; start = [d.x, d.y]; w0 = d.w; }
      else if (h && h.type === 'pour') { const q = m.pours[h.i].pts[h.j]; start = [q.x, q.y]; w0 = q.w; }
      const p = { raw: [start], pts: [] }; m.pours.push(p); shapePour(p, w0);
      cr.drag = { kind: 'pour', p, w0 };
    }
  };
  svg.onpointermove = e => {
    const [x, y] = toFont(e);
    if (coords) coords.textContent = `x ${Math.round(x)} · y ${Math.round(y)}`;
    if ((cr.tool === 'erase' || cr.tool === 'refine') && brush) { brush.setAttribute('cx', x); brush.setAttribute('cy', y); brush.setAttribute('class', cr.tool); }
    const dr = cr.drag; if (!dr) return;
    const m = cr.model;
    if (dr.kind === 'pan') { const v = dr.v; setView({ x: v.x - (e.clientX - dr.cx) * dr.k, y: v.y + (e.clientY - dr.cy) * dr.k, w: v.w, h: v.h }); return; }
    if (dr.kind === 'erase') { if (eraseAt(x, y)) { dr.any = true; redrawSoon(); } return; }
    if (dr.kind === 'refine') { if (refineAt(x, y, dr.touched)) { dr.any = true; redrawSoon(); } return; }
    if (dr.kind === 'marquee') {
      const x0 = Math.min(dr.x, x), x1 = Math.max(dr.x, x), y0 = Math.min(dr.y, y), y1 = Math.max(dr.y, y), inn = q => q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1, sel = dr.add.slice();
      m.pours.forEach((p, i) => p.pts.forEach((q, j) => { if (inn(q)) sel.push({ t: 'pour', i, j }); }));
      m.drops.forEach((d, i) => { if (inn(d)) sel.push({ t: 'drop', i }); });
      cr.sel = sel; snapg.innerHTML = `<rect class="marq" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/>`; redraw(); return;
    }
    if (dr.kind === 'nodes') {
      let dx = x - dr.x, dy = y - dr.y; if (Math.hypot(dx, dy) > unitPx()) dr.moved = true;
      if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
      const k0 = cr.sel.findIndex(q => q.t === dr.n.t && q.i === dr.n.i && q.j === dr.n.j), o0 = dr.o[Math.max(0, k0)];
      if (!e.altKey) { const sp = snapPoint(o0.x + dx, o0.y + dy, (i, j, t) => cr.sel.some(q => q.t === t && q.i === i && (t === 'drop' || q.j === j))); dx = sp.x - o0.x; dy = sp.y - o0.y; snapg.innerHTML = sp.lines; } else snapg.innerHTML = '';
      cr.sel.forEach((q, k) => { const n = nodeRef(q); if (n) { n.x = r1(dr.o[k].x + dx); n.y = r1(dr.o[k].y + dy); } });
      renderSel(true); redrawSoon(); return;
    }
    if (dr.kind === 'move') {
      let dx = x - dr.x, dy = y - dr.y; if (Math.hypot(dx, dy) > 2) dr.moved = true;
      if (dr.h.type === 'drop') { const d = m.drops[dr.h.i]; let nx = dr.o[0].x + dx, ny = dr.o[0].y + dy; if (!e.altKey) { const sp = snapPoint(nx, ny, (i, j, t) => t === 'drop' && i === dr.h.i); nx = sp.x; ny = sp.y; snapg.innerHTML = sp.lines; } d.x = r1(nx); d.y = r1(ny); }
      else m.pours[dr.h.i].pts.forEach((q, k) => { q.x = r1(dr.o[k].x + dx); q.y = r1(dr.o[k].y + dy); });
    } else if (dr.kind === 'bend') {
      const dx = x - dr.x, dy = y - dr.y, P = m.pours[dr.i].pts, c0 = dr.cum[dr.j], R = Math.max(80, 0.22 * dr.cum[dr.cum.length - 1]);
      P.forEach((q, k) => { const f = Math.exp(-Math.pow((dr.cum[k] - c0) / R, 2)); q.x = r1(dr.o[k].x + dx * f); q.y = r1(dr.o[k].y + dy * f); });
    } else if (dr.kind === 'pour') {
      const last = dr.p.raw[dr.p.raw.length - 1];
      if (Math.hypot(x - last[0], y - last[1]) < 3 * unitPx()) return;
      dr.p.raw.push([x, y]); shapePour(dr.p, dr.w0);
    }
    redrawSoon();
  };
  svg.onpointerleave = () => { if (brush) { brush.setAttribute('cx', -9999); } };
  svg.onpointerup = svg.onpointercancel = () => {
    const dr = cr.drag; cr.drag = null; if (snapg) snapg.innerHTML = ''; if (!dr) return;
    if (dr.kind === 'pan') return;
    if (dr.kind === 'marquee') { renderSel(); return; }
    if (dr.kind === 'nodes' && !dr.moved) { cr.undo.pop(); return; }
    if (dr.kind === 'erase' && !dr.any) { cr.undo.pop(); return; }
    if (dr.kind === 'refine') { if (!dr.any) { cr.undo.pop(); return; } settleRefined(dr.touched); }
    if (dr.kind === 'pour') {
      const p = dr.p;
      if (p.raw.length < 3) { cr.model.pours.pop(); const [x, y] = p.raw[0]; if (!hit(x, y)) cr.model.drops.push({ x: r1(x), y: r1(y), w: dr.w0 }); }
      else settlePour(p);
    }
    if (dr.kind === 'move' && !dr.moved && cr.tool === 'drop' && dr.h.type === 'drop') { cr.undo.pop(); }
    done();
  };
  svg.onwheel = e => {
    const [x, y] = toFont(e);
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoomAt(x, y, Math.exp(-e.deltaY * 0.01)); return; }
    const sel = cr.tool === 'edit' ? nodeAt(x, y) : null, h = !sel && cr.tool !== 'edit' ? hit(x, y) : null;
    if (!sel && !h) { e.preventDefault(); const v = view(), k = unitPx(); setView({ x: v.x + e.deltaX * k, y: v.y - e.deltaY * k, w: v.w, h: v.h }); return; }
    e.preventDefault(); if (!cr.wheelT) snapshot(); const f = e.deltaY < 0 ? 1.04 : 1 / 1.04;
    if (sel) { const n = nodeRef(sel); n.w = Math.round(Math.max(0.1, Math.min(3.5, n.w * f)) * 1000) / 1000; renderSel(true); }
    else if (h.type === 'drop') cr.model.drops[h.i].w = Math.max(0.2, Math.min(3.5, cr.model.drops[h.i].w * f));
    else cr.model.pours[h.i].pts.forEach(q => { q.w = Math.max(0.1, Math.min(3.5, q.w * f)); });
    redrawSoon(); clearTimeout(cr.wheelT); cr.wheelT = setTimeout(() => { cr.wheelT = 0; done(); }, 300);
  };
}
function done() { cr.model.pours.forEach(settlePour); cr.sel = cr.sel.filter(q => nodeRef(q)); cr.result = null; persist(); A().renderRoom(); }
// the selection panel: exact numbers for the nodes you hold
function selPanel() {
  if (cr.tool !== 'edit') return '';
  if (!cr.sel.length) return `<h6>Nodes</h6><p class="small sub" style="margin:0 0 12px">Click a node to hold it, Shift-click or drag a box for more. Drag, or nudge with the arrows (Shift: 10 units). Snaps to the guides and to other nodes; Alt drags freely. Double-click a pour to add a node. Delete removes. Scroll over a node to make the water there thicker or thinner.</p>`;
  const one = cr.sel.length === 1 ? nodeRef(cr.sel[0]) : null, ws = cr.sel.map(q => nodeRef(q).w), wAvg = ws.reduce((a, b) => a + b, 0) / ws.length;
  return `<h6>${cr.sel.length === 1 ? (cr.sel[0].t === 'drop' ? 'Drop' : 'Node') : `${cr.sel.length} nodes`}</h6>
    <div class="numrow">${one ? `<label>X<input type="number" step="1" id="nx" value="${Math.round(one.x * 10) / 10}"></label><label>Y<input type="number" step="1" id="ny" value="${Math.round(one.y * 10) / 10}"></label>` : ''}<label>Width<input type="number" step="0.05" min="0.1" max="3.5" id="nw" value="${Math.round(wAvg * 100) / 100}"></label></div>
    <p class="small sub" style="margin:4px 0 12px">Width in stems: 1 is as thick as the stem at every weight.</p>
    ${(() => { const ps = [...new Set(cr.sel.filter(q => q.t === 'pour').map(q => q.i))]; if (ps.length !== 1) return ''; const loop = isLoop(cr.model.pours[ps[0]]);
      return `<h6>This stroke is…</h6><div class="intent" data-pi="${ps[0]}">${loop ? '<b data-as="shape" title="A true ellipse with an even wall">a ring</b>' : '<b data-as="straight" title="A straight line from end to end">straight</b>'}<b data-as="smooth" title="The same course, without the wobble">a smooth curve</b><b data-as="even" title="One thickness all along">even in thickness</b>${loop ? '' : '<b data-as="shape" title="Let Shape up decide">let Aqua decide</b>'}</div>`; })()}`;
}
function renderSel(liveOnly) {
  const box = document.getElementById('cr-sel'); if (!box) return;
  if (liveOnly) { const one = cr.sel.length === 1 ? nodeRef(cr.sel[0]) : null; if (one) { const a = document.getElementById('nx'), b = document.getElementById('ny'), c = document.getElementById('nw'); if (a && document.activeElement !== a) a.value = Math.round(one.x * 10) / 10; if (b && document.activeElement !== b) b.value = Math.round(one.y * 10) / 10; if (c && document.activeElement !== c) c.value = Math.round(one.w * 100) / 100; } return; }
  box.innerHTML = selPanel(); bindSel(box);
}
function bindSel(box) {
  box.querySelectorAll('.intent [data-as]').forEach(b => b.onclick = () => { const pi = +b.parentElement.dataset.pi; snapshot(); strokeAs(pi, b.dataset.as); cr.sel = []; done(); });
  const set = (k, v) => { if (!isFinite(v)) return; snapshot(); cr.sel.forEach(q => { const n = nodeRef(q); if (n) n[k] = k === 'w' ? Math.max(0.1, Math.min(3.5, v)) : v; }); done(); };
  const a = box.querySelector('#nx'), b = box.querySelector('#ny'), c = box.querySelector('#nw');
  [[a, 'x'], [b, 'y'], [c, 'w']].forEach(([el, k]) => { if (!el) return; el.onchange = () => set(k, +el.value); el.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') el.blur(); }; });
}
function nudge(dx, dy) { if (!cr.sel.length) return; snapshot(); cr.sel.forEach(q => { const n = nodeRef(q); n.x = r1(n.x + dx); n.y = r1(n.y + dy); }); done(); }
function deleteSel() {
  if (!cr.sel.length) return; snapshot();
  const m = cr.model, byPour = {};
  cr.sel.filter(q => q.t === 'pour').forEach(q => (byPour[q.i] = byPour[q.i] || []).push(q.j));
  Object.keys(byPour).forEach(i => { const P = m.pours[i]; P.pts = P.pts.filter((_, j) => !byPour[i].includes(j)); });
  const drops = cr.sel.filter(q => q.t === 'drop').map(q => q.i);
  m.drops = m.drops.filter((_, i) => !drops.includes(i));
  m.pours = m.pours.filter(p => p.pts.length >= 2);
  cr.sel = []; done();
}

// ── interpret, and add to Aqua ──
function interpret() {
  const r = E.waterInterpret(cr.model, { neat: cr.neat });
  cr.result = r; cr.tidied = null; cr.spine = r.ok; A().renderRoom();
}
// Tidy: try every neatness, keep the calmest drawing that still follows the water closely
function tidy() {
  const before = cr.result && cr.result.ok ? cr.result.points : null;
  let best = null, bestScore = Infinity;
  for (const neat of [1, 0.85, 0.7, 0.55, 0.4, 0.25]) {
    const r = E.waterInterpret(cr.model, { neat }); if (!r.ok) continue;
    const score = r.points + 10 * Math.max(0, r.dev - 3);
    if (score < bestScore) { bestScore = score; best = r; }
  }
  if (!best) { interpret(); return; }
  cr.neat = best.neat; cr.result = best; cr.spine = true; cr.tidied = { before, after: best.points, dev: best.dev }; persist(); A().renderRoom();
}
function addToAqua() {
  if (!cr.result || !cr.result.ok || !cr.ch) return;
  const st = status(), cat = (window.AquaDoc.categoryOf && D.categoryOf(cr.ch)) || null;
  const rec = { kind: 'water', water: clone(cr.model), masters: { black: cr.result.black, light: cr.result.light }, neat: cr.result.neat, use: true, strokes: [], shape: 'rr' };
  if (st.kind === 'editing' && D.newGlyphs()[cr.key].ligatureOf) rec.liga = cr.liga;
  let key = cr.key;
  if (st.kind === 'editing') { D.updateNewGlyph(key, rec, true, `Pour ${D.newGlyphs()[key].name} again`); }
  else if (st.kind === 'liga') {
    const name = uniqueName(ligaName(cr.ch));
    key = name; D.addNewGlyph(key, Object.assign(rec, { ch: nextAltChar(), name, ligatureOf: cr.ch, liga: cr.liga, category: 'Ligatures' }));
  }
  else if (st.kind === 'exists' && cr.mode === 'variation') {
    const alt = nextAltChar(), name = `${baseName(cr.ch)}.alt${altsOf(cr.ch).length + 1}`;
    key = name; D.addNewGlyph(key, Object.assign(rec, { ch: alt, name, alternateOf: cr.ch, category: cat }));
  } else {
    key = cr.ch; const name = st.kind === 'exists' ? baseName(cr.ch) : (cr.ch.length === 1 && /\w/.test(cr.ch) ? cr.ch : 'uni' + cr.ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'));
    D.addNewGlyph(key, Object.assign(rec, { ch: cr.ch, name, category: cat }));
  }
  cr.key = key; persist();
  A().S.saved = key; A().renderTop(); A().renderRoom();
}
function open(key) {
  const g = D.newGlyphs()[key]; if (!g || g.kind !== 'water' || !g.water) return;
  cr.key = key; cr.ch = g.ligatureOf || g.alternateOf || g.ch; cr.mode = g.alternateOf ? 'variation' : 'replace'; cr.liga = g.liga || 'always';
  cr.model = clone(g.water); cr.undo = []; cr.redo = []; cr.result = null; cr.spine = false; persist();
}
function fresh() { const keep = { size: cr.size, tool: cr.tool, ref: cr.ref }; Object.assign(cr, blank(), keep, { undo: [], redo: [], result: null, spine: false }); persist(); }

// ── the room ──
function room(root) {
  const { S, esc, glyphSVG } = A(), s = S.stem;
  root.classList.add('three', 'create');
  const st = status(), m = cr.model, n = m.drops.length + m.pours.length, res = cr.result;
  const mine = Object.entries(D.newGlyphs()).filter(([, g]) => g.kind === 'water');
  const tool = (k, name) => `<div class="t ${cr.tool === k ? 'on' : ''}" data-tool="${k}" title="${HINT[k]} (${Object.keys(KEYS).find(c => KEYS[c] === k).toUpperCase()})">${ICON[k]}${name}</div>`;
  const wt = w => { const d = res && res.ok ? E.waterOutline({ masters: res }, w.stem) : liveD(w.stem, 6); return `<div class="wt ${w.stem === s ? 'on' : ''}" data-stem="${w.stem}">${d ? `<svg viewBox="-150 -800 1000 1080"><g transform="scale(1,-1)"><path d="${d}" fill-rule="nonzero"/></g></svg>` : '<svg viewBox="0 0 10 10"></svg>'}<small>${w.name}</small></div>`; };
  root.innerHTML = `
    <aside class="side">
      <h6>What are you making?</h6>
      <input class="search" id="cr-ch" placeholder="A glyph, U+0040, or fi for a ligature" value="${esc(cr.ch)}" maxlength="12" autocomplete="off">
      <p class="small sub cr-status ${st.kind}" id="cr-status">${esc(st.text)}</p>
      ${st.kind === 'liga' || (st.kind === 'editing' && isLiga(cr.ch)) ? `<div class="seg s" id="cr-liga"><b class="${cr.liga !== 'asked' ? 'on' : ''}" data-liga="always" title="Like f + i: every text uses it">Always</b><b class="${cr.liga === 'asked' ? 'on' : ''}" data-liga="asked" title="A conceptual ligature: only when a text asks for it">When asked</b></div>
      <p class="small sub" style="margin:8px 0 12px">${cr.liga === 'asked' ? 'Conceptual: off in ordinary text, on when switched on (the Test room has the switch; in the font, discretionary ligatures).' : 'On in every text, like the classic fi (in the font, standard ligatures).'}</p>` : ''}
      ${st.kind === 'exists' ? `<div class="seg s" id="cr-mode"><b class="${cr.mode === 'variation' ? 'on' : ''}" data-mode="variation">A variation</b><b class="${cr.mode === 'replace' ? 'on' : ''}" data-mode="replace">Replace it</b></div>` : ''}
      <h6>Reference behind</h6>
      <div class="row"><label>Strength</label><input type="range" min="0" max="0.4" step="0.02" value="${cr.ref}" id="cr-ref"><div class="v">${Math.round(cr.ref * 250)}%</div></div>
      <h6>Poured so far</h6>
      <div class="matrix">${mine.map(([k, g]) => `<div class="c gen ${k === cr.key ? 'on' : ''}" data-open="${esc(k)}" title="${esc(g.name)}">${glyphSVG(g.ch, s, { box: 'metrics', pad: 4 })}</div>`).join('')}<div class="c gen plus" data-act="fresh" title="A new, empty canvas">+</div></div>
      ${mine.length ? '' : '<p class="small sub">Nothing yet. What you add to Aqua from here shows up in this list, to open again.</p>'}
    </aside>
    <div class="canvas" id="canvas">${canvasSVG(s)}
      <div class="crumb"><b>Create${cr.ch ? ' · ' + esc(cr.ch) : ''}</b> &nbsp;·&nbsp; ${E.weightName(s)} &nbsp;·&nbsp; ${m.drops.length} drop${m.drops.length === 1 ? '' : 's'}, ${m.pours.length} pour${m.pours.length === 1 ? '' : 's'}${res && res.ok ? ' · interpreted' : ''}</div>
      <div class="hint">${HINT[cr.tool]}</div>
      <div class="cr-zoom"><b data-z="out" title="Zoom out (−)">−</b><span id="cr-zoom" data-z="fit" title="Fit (0)">${Math.round(100 * VB.w / view().w)}%</span><b data-z="in" title="Zoom in (+)">+</b></div>
      <div class="cr-xy" id="cr-xy">Cmd/Ctrl + scroll zooms · Space-drag pans</div>
      <div class="tools" id="tools">${tool('drop', 'Drop')}${tool('pour', 'Pour')}${tool('edit', 'Edit')}${tool('bend', 'Bend')}${tool('move', 'Move')}${tool('refine', 'Refine')}${tool('erase', 'Erase')}</div>
      ${n ? '' : `<div class="cr-empty">${cr.ch ? 'Tap to drop water.' : 'Say what you are making, on the left.<br>Then tap to drop water.'}</div>`}
    </div>
    <aside class="insp" id="insp">
      ${A().weightPicker()}
      <div id="cr-sel">${selPanel()}</div>
      ${cr.tool === 'refine' ? `<h6>Refine brush</h6><div class="row"><label>Brush</label><input type="range" min="10" max="200" step="1" value="${cr.brush}" id="cr-brush"><div class="v">${cr.brush}</div></div><p class="small sub" style="margin:-6px 0 12px">Brush over the wobbly parts: each pass smooths the line, evens the width and drops the points it no longer needs. Go over a part again to calm it more.</p>` : ''}
      ${cr.tool === 'erase' ? `<h6>Eraser</h6><div class="row"><label>Brush</label><input type="range" min="4" max="120" step="1" value="${cr.brush}" id="cr-brush"><div class="v">${cr.brush}</div></div><p class="small sub" style="margin:-6px 0 12px">The brush's radius, in font units (a stem at Regular is 78). Zoom in for fine work.</p>` : ''}
      <h6>Drop size</h6>
      <div class="seg w" id="cr-size">${SIZES.map(([name], i) => `<b class="${cr.size === i ? 'on' : ''}" data-size="${i}">${name}</b>`).join('')}</div>
      <p class="small sub" style="margin:-6px 0 12px">Sizes follow the weight: a Medium drop is a little wider than the stem, at every weight. Scroll over a drop or a pour to grow or shrink it.</p>
      <h6>Surface tension</h6>
      <div class="row"><label>Melt</label><input type="range" min="0" max="1" step="0.05" value="${m.tension == null ? 0.5 : m.tension}" id="cr-ten"><div class="v">${Math.round((m.tension == null ? 0.5 : m.tension) * 100)}</div></div>
      <p class="small sub" style="margin:-6px 0 12px">How far apart two drops can be and still pull into one, and how full the neck between them is.</p>
      <h6>Light to Black</h6>
      <h6>Clean up</h6>
      <div class="row calmrow"><label>Calm</label><input type="range" min="0" max="1" step="0.02" value="0" id="cr-calm" ${m.pours.length ? '' : 'disabled'}><div class="v" id="cr-calmv">as poured</div></div>
      <p class="small sub" style="margin:-6px 0 8px">Drag to calm the whole glyph: the wobble, the lumps and the extra points melt away as you go. Let go when it looks right.</p>
      ${(() => { const F = m.pours.length ? flaws() : []; return F.length ? `<div class="flawbar"><span><i class="fdot"></i>${F.length} flaw${F.length > 1 ? 's' : ''} marked on the canvas</span><a href="#" id="cr-fixall">Fix all</a><a href="#" id="cr-hideflaws">${cr.hideFlaws ? 'Show' : 'Hide'}</a></div><p class="small sub" style="margin:2px 0 10px">Click a red mark to fix that spot: ${[...new Set(F.map(f => FLAW[f.kind]))].join(', ')}.</p>` : (m.pours.length ? '<p class="small sub" style="margin:0 0 10px">No flaws found. ✓</p>' : ''); })()}
      <div class="btn ${n ? '' : 'off'}" id="cr-shape" title="Read every pour for what it means: rings become true ellipses with an even wall, near-straight strokes become straight lines, other strokes keep their course with fewer points; matching rings are made equal, broken lines joined">Shape up · make it typographic</div>
      <div class="btn pri ${n ? '' : 'off'}" id="cr-interpret">Interpret · find the spine</div>
      <div class="row"><label>Points</label><input type="range" min="0" max="1" step="0.05" value="${cr.neat}" id="cr-neat"><div class="v" style="width:64px">${cr.neat < 0.3 ? 'faithful' : cr.neat > 0.7 ? 'neat' : 'balanced'}</div></div>
      ${res ? (res.ok ? `<div class="banner ok cr-res"><span>✓</span><span>Works in every weight. ${res.points} points${res.counters ? `, ${res.counters} counter${res.counters > 1 ? 's' : ''}` : ''}, the same at Light and Black.</span></div>
        <p class="small sub" style="margin:0 0 6px">${cr.tidied ? `Tidied${cr.tidied.before ? `: ${cr.tidied.before} points down to ${cr.tidied.after}` : ''}, ` : ''}never more than ${res.dev} units off the water. Points sit on every outer edge with level handles.</p>
        <div class="btn" id="cr-tidy" title="Tries every setting and keeps the calmest drawing that still follows the water">Tidy up · fewer, cleaner points</div>
        <label class="small cr-tog"><input type="checkbox" id="cr-spine" ${cr.spine ? 'checked' : ''}> Show the spine and the points</label>
        <div class="btn pri ${cr.ch ? '' : 'off'}" id="cr-add">${status().kind === 'editing' ? 'Update in Aqua' : 'Add to Aqua'}</div>
        ${cr.ch ? '' : '<p class="small sub">Say what it is first, on the left.</p>'}`
        : `<div class="banner bad cr-res"><span>!</span><span>${A().esc(res.why)}</span></div>`) : '<p class="small sub" style="margin:8px 0 0">Interpret reads the water as a spine with flesh on it, then draws it at Light and at Black with the same points, so every weight between them is a clean blend.</p>'}
      ${A().S.saved && A().S.saved === cr.key && res && res.ok ? `<p class="small sub">In Aqua as <b>${esc(D.newGlyphs()[cr.key] ? D.newGlyphs()[cr.key].name : '')}</b>. It is in every room now: the Glyphs, Test, the font build.</p><div class="btn" id="cr-edit">Edit its points in Glyphs</div>` : ''}
      <h6>Canvas</h6>
      <div class="btnrow"><span class="btn inline ${cr.undo.length ? '' : 'off'}" id="cr-undo">Undo</span><span class="btn inline ${cr.redo.length ? '' : 'off'}" id="cr-redo">Redo</span><span class="btn inline ${n ? '' : 'off'}" id="cr-clear">Clear</span></div>
    </aside>
    <div class="bottom">
      ${E.WEIGHTS.map(wt).join('')}
      <div class="note">${res && res.ok ? 'Interpreted: these are the real Light, Regular and Black, blended from two matched drawings.' : 'Live water at each weight. Interpret to make it a glyph that blends.'}</div>
    </div>`;
  A().bindWeightPicker(root);
  const chIn = root.querySelector('#cr-ch');
  chIn.oninput = () => {
    const v = parseTyped(chIn.value); if (v === cr.ch) return;
    cr.ch = v; if (cr.key && D.newGlyphs()[cr.key] && (D.newGlyphs()[cr.key].ligatureOf || D.newGlyphs()[cr.key].alternateOf || D.newGlyphs()[cr.key].ch) !== v) cr.key = null;
    persist();
    const s2 = status(); root.querySelector('#cr-status').textContent = s2.text;
    const ref = root.querySelector('#ref'); if (ref) ref.innerHTML = refSVG(S.stem);
    clearTimeout(cr.chT); cr.chT = setTimeout(() => { const pos = chIn.selectionStart; A().renderRoom(); const i = document.getElementById('cr-ch'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch {} } }, 700);
  };
  chIn.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { chIn.blur(); A().renderRoom(); } };
  root.querySelectorAll('#cr-liga [data-liga]').forEach(b => b.onclick = () => { cr.liga = b.dataset.liga; persist(); if (cr.key && D.newGlyphs()[cr.key] && D.newGlyphs()[cr.key].ligatureOf) D.updateNewGlyph(cr.key, { liga: cr.liga }, true, 'Ligature setting'); A().renderRoom(); });
  const neat = root.querySelector('#cr-neat'); neat.onchange = () => { cr.neat = +neat.value; persist(); if (cr.result) interpret(); else A().renderRoom(); };
  const td = root.querySelector('#cr-tidy'); if (td) td.onclick = tidy;
  root.querySelectorAll('#cr-mode [data-mode]').forEach(b => b.onclick = () => { cr.mode = b.dataset.mode; persist(); A().renderRoom(); });
  const ref = root.querySelector('#cr-ref'); ref.oninput = () => { cr.ref = +ref.value; ref.nextElementSibling.textContent = Math.round(cr.ref * 250) + '%'; persist(); document.getElementById('ref').innerHTML = refSVG(S.stem); };
  root.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { open(b.dataset.open); A().renderRoom(); });
  root.querySelectorAll('[data-act="fresh"]').forEach(b => b.onclick = () => { fresh(); A().renderRoom(); });
  root.querySelector('#tools').onclick = e => { const t = e.target.closest('[data-tool]'); if (!t) return; cr.tool = t.dataset.tool; persist(); A().renderRoom(); };
  root.querySelectorAll('#cr-size [data-size]').forEach(b => b.onclick = () => { cr.size = +b.dataset.size; persist(); A().renderRoom(); });
  const ten = root.querySelector('#cr-ten');
  ten.oninput = () => { if (!cr.tenSnap) { snapshot(); cr.tenSnap = true; } cr.model.tension = +ten.value; ten.nextElementSibling.textContent = Math.round(+ten.value * 100); redrawSoon(); };
  ten.onchange = () => { cr.tenSnap = false; done(); };
  root.querySelector('#cr-interpret').onclick = () => { if (n) interpret(); };
  const calm = root.querySelector('#cr-calm');
  if (calm) {
    calm.oninput = () => { if (!cr.calmBase) { snapshot(); cr.calmBase = clone(cr.model); } const a = +calm.value; cr.model = calmed(cr.calmBase, a); root.querySelector('#cr-calmv').textContent = a < 0.05 ? 'as poured' : a > 0.9 ? 'very calm' : Math.round(a * 100) + '%'; redrawSoon(); };
    calm.onchange = () => { cr.calmBase = null; done(); };
  }
  const fa = root.querySelector('#cr-fixall'); if (fa) fa.onclick = e => { e.preventDefault(); snapshot(); for (let k = 0; k < 4; k++) { const F = flaws(); if (!F.length) break; F.slice().sort((a, b) => b.pi - a.pi || (b.i || 0) - (a.i || 0)).forEach(f => fixFlaw(f)); } done(); };
  const hf = root.querySelector('#cr-hideflaws'); if (hf) hf.onclick = e => { e.preventDefault(); cr.hideFlaws = !cr.hideFlaws; A().renderRoom(); };
  root.querySelector('#cr-shape').onclick = () => { if (!m.pours.length) return; snapshot(); shapeUp(); done(); };
  const add = root.querySelector('#cr-add'); if (add) add.onclick = addToAqua;
  const ed = root.querySelector('#cr-edit'); if (ed) ed.onclick = () => { const g = D.newGlyphs()[cr.key]; if (g) A().setGlyph(g.ch); };
  const sp = root.querySelector('#cr-spine'); if (sp) sp.onchange = () => { cr.spine = sp.checked; A().renderRoom(); };
  root.querySelector('#cr-undo').onclick = undo; root.querySelector('#cr-redo').onclick = redo;
  root.querySelector('#cr-clear').onclick = () => { if (!n) return; snapshot(); cr.model.drops = []; cr.model.pours = []; done(); };
  root.querySelectorAll('.bottom .wt').forEach(w => w.onclick = () => A().setStem(+w.dataset.stem));
  bindCanvas(root); bindSel(root.querySelector('#cr-sel'));
  const br = root.querySelector('#cr-brush'); if (br) br.oninput = () => { cr.brush = +br.value; br.nextElementSibling.textContent = cr.brush; const c = document.getElementById('brush'); if (c) c.setAttribute('r', cr.brush); persist(); };
  root.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { const v = view(), cx = v.x + v.w / 2, cy = v.y + v.h / 2; if (b.dataset.z === 'fit') setView(VB), cr.view = null; else zoomAt(cx, cy, b.dataset.z === 'in' ? 1.5 : 1 / 1.5); });
}
function keydown(e) {
  if (A().S.room !== 'Create') return false;
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName), mod = e.metaKey || e.ctrlKey;
  if (mod && e.key.toLowerCase() === 'z') { if (e.shiftKey) redo(); else undo(); return true; }
  if (typing || mod) return false;
  const k = e.key.toLowerCase();
  if (e.key === ' ') { cr.space = true; return true; }
  if (cr.tool === 'edit' && cr.sel.length) {
    const st = e.shiftKey ? 10 : 1, mv = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, st], ArrowDown: [0, -st] }[e.key];
    if (mv) { nudge(mv[0], mv[1]); return true; }
    if (e.key === 'Backspace' || e.key === 'Delete') { deleteSel(); return true; }
    if (e.key === 'Escape') { cr.sel = []; A().renderRoom(); return true; }
  }
  if (e.key === '0') { cr.view = null; A().renderRoom(); return true; }
  if (e.key === '+' || e.key === '=' || e.key === '-') { const v = view(); zoomAt(v.x + v.w / 2, v.y + v.h / 2, e.key === '-' ? 1 / 1.5 : 1.5); return true; }
  if (KEYS[k]) { cr.tool = KEYS[k]; persist(); A().renderRoom(); return true; }
  if (e.key === '[' || e.key === ']') { cr.size = Math.max(0, Math.min(SIZES.length - 1, cr.size + (e.key === ']' ? 1 : -1))); persist(); A().renderRoom(); return true; }
  if (k === 'i') { interpret(); return true; }
  if (k === 't') { tidy(); return true; }
  return false;
}
let qT = 0;
function quickStem(v) { cancelAnimationFrame(qT); qT = requestAnimationFrame(() => { const w = document.getElementById('water'); if (w) w.setAttribute('d', liveD(v, 10)); const sp = document.getElementById('spine'); if (sp) sp.innerHTML = ''; }); }
window.AquaCreate = { calmed, flaws, fixFlaw, strokeAs, shapeUp, quickStem, room, keydown, state: cr, interpret, tidy, addToAqua, open, fresh, undo, redo };
addEventListener('keyup', e => { if (e.key === ' ') cr.space = false; });
})();

