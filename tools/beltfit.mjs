// Fit belts to today's drawing: every glyph as rings of circles joined by tangents.
//   node tools/beltfit.mjs [chars]          → studio/belt-data.js (+ a report of how close each fit is)
// Each contour is walked with the ink on its left. Where it turns, a circle is fitted
// (left turn: outside corner, right turn: inside corner); where it runs nearly straight,
// the run between two circles keeps its rise as a bow. Radii within 10% of a size in the
// set snap to it. Closeness is the largest gap, both ways, between the belt and the drawing.
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
globalThis.self = { navigator: { userAgent: 'node' } };
const paper = require('../studio/vendor/paper-core.min.js');
const E = require('../aqua/engine.js');
const B = require('../studio/beltcore.js');
paper.setup(new paper.Size(10, 10));

const STEM = 78, SET = B.ladder(STEM).map(l => l.r);
const CHARS = [...(process.argv[2] || 'anoeksg')];
const STEP = 2, KFLAT = 1 / 900, MINTURN = 5 * Math.PI / 180;
const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const r1 = v => Math.round(v * 10) / 10;

function drawingOf(ch) {
  const key = E.OFFICIAL[ch] ? E.formOf(ch, E.OFFICIAL[ch]) : ch;
  const rule = E.fillRule(key);
  let item = new paper.CompoundPath({ pathData: E.outline(key, 78), insert: false });
  item.fillRule = rule;
  item = item.unite(new paper.Path({ insert: false }), { insert: false });   // one clean outline, overlaps merged
  return { key, d: E.outline(key, 78), item };
}
const childrenOf = it => it.children ? [...it.children] : [it];

// samples along a contour, ink on the left (outer counter-clockwise in y-up, holes clockwise)
function samplesOf(path, isHole) {
  const L = path.length, n = Math.max(24, Math.round(L / STEP)), P = [];
  for (let i = 0; i < n; i++) { const o = L * i / n, p = path.getPointAt(o), t = path.getTangentAt(o); P.push({ x: p.x, y: p.y, a: Math.atan2(t.y, t.x) }); }
  let A = 0; P.forEach((p, i) => { const q = P[(i + 1) % n]; A += p.x * q.y - q.x * p.y; });
  if ((A < 0) !== isHole) { P.reverse(); P.forEach(p => p.a = wrap(p.a + Math.PI)); }
  return { P, ds: L / n };
}

function kasa(pts) {
  let sx = 0, sy = 0; pts.forEach(p => { sx += p.x; sy += p.y; }); const mx = sx / pts.length, my = sy / pts.length;
  let suu = 0, svv = 0, suv = 0, suuu = 0, svvv = 0, suvv = 0, svuu = 0;
  pts.forEach(p => { const u = p.x - mx, v = p.y - my; suu += u * u; svv += v * v; suv += u * v; suuu += u * u * u; svvv += v * v * v; suvv += u * v * v; svuu += v * u * u; });
  const det = suu * svv - suv * suv; if (Math.abs(det) < 1e-9) return null;
  const b1 = (suuu + suvv) / 2, b2 = (svvv + svuu) / 2, uc = (b1 * svv - b2 * suv) / det, vc = (suu * b2 - suv * b1) / det;
  return { x: mx + uc, y: my + vc, r: Math.sqrt(uc * uc + vc * vc + (suu + svv) / pts.length) };
}

function fitContour(path, isHole, TOL) {
  const { P, ds } = samplesOf(path, isHole), n = P.length;
  const turn = P.map((p, i) => wrap(P[(i + 1) % n].a - p.a));
  const k = turn.map((_, i) => { let s = 0; for (let j = -2; j <= 2; j++) s += turn[(i + j + n) % n]; return s / 5 / ds; });
  // sharp corners: a big turn in one step stays its own group even if smoothing spreads it
  const sign = i => Math.abs(k[i]) < KFLAT ? 0 : Math.sign(k[i]);
  // start at the middle of the longest flat, or anywhere if there is none
  let best = -1, bl = 0;
  for (let i = 0; i < n; i++) if (sign(i) === 0) { let l = 0; while (l < n && sign((i + l) % n) === 0) l++; if (l > bl) { bl = l; best = (i + (l >> 1)) % n; } }
  const start = best < 0 ? 0 : best, idx = i => (start + i) % n;
  // group the walk into turns of one sign
  const groups = []; let cur = null;
  for (let i = 0; i < n; i++) {
    const j = idx(i), sg = sign(j);
    if (sg === 0) { cur = null; continue; }
    if (!cur || cur.sg !== sg) { cur = { sg, ids: [] }; groups.push(cur); }
    cur.ids.push(j);
  }
  // merge a turn with the next of the same sign across a tiny flat
  for (let g = 0; g < groups.length - 1; g++) {
    const A = groups[g], Bg = groups[g + 1], gap = (Bg.ids[0] - A.ids[A.ids.length - 1] + n) % n - 1;
    if (A.sg === Bg.sg && gap * ds < 8) { A.ids.push(...Bg.ids); groups.splice(g + 1, 1); g--; }
  }
  if (best < 0 && groups.length > 1 && groups[0].sg === groups[groups.length - 1].sg) { const L = groups.pop(); groups[0].ids.unshift(...L.ids); }
  // one circle per turn when it fits within TOL; otherwise split it at its middle turn and try again
  const fitPts = (ids, sg) => {
    const pts = ids.map(j => P[j]), tt = Math.abs(ids.reduce((s, j) => s + turn[j], 0)), rAvg = pts.length * ds / Math.max(tt, 1e-3);
    let c = pts.length >= 5 && tt > 0.25 ? kasa(pts) : null;
    if (!c || !isFinite(c.r) || c.r > 4 * rAvg + 20 || c.r < rAvg / 4) {
      const m = pts[pts.length >> 1], nl = [-Math.sin(m.a), Math.cos(m.a)];
      c = { x: m.x + sg * nl[0] * rAvg, y: m.y + sg * nl[1] * rAvg, r: rAvg };
    }
    const err = Math.max(...pts.map(p => Math.abs(Math.hypot(p.x - c.x, p.y - c.y) - c.r)));
    return { c, err, tt };
  };
  const pieces = [];
  const place = (ids, sg) => {
    const F = fitPts(ids, sg);
    if (F.err <= TOL || ids.length < 8) { pieces.push({ sg, ids, c: F.c }); return; }
    let acc = 0, half = F.tt / 2, cut = 1;
    for (let i = 0; i < ids.length; i++) { acc += Math.abs(turn[ids[i]]); if (acc >= half) { cut = Math.max(3, Math.min(ids.length - 3, i)); break; } }
    place(ids.slice(0, cut), sg); place(ids.slice(cut), sg);
  };
  groups.forEach(G => { const tot = G.ids.reduce((s, j) => s + turn[j], 0); if (Math.abs(tot) >= MINTURN) place(G.ids, G.sg); });
  const build = () => { const ring = pieces.map(pc => {
    const c = pc.c; let r = c.r; const near = SET.reduce((b, v) => Math.abs(v - r) < Math.abs(b - r) ? v : b, SET[0]);
    let x = c.x, y = c.y;
    if (Math.abs(near - r) / r < 0.05) {          // snap the size to the ladder, keep the circle on the drawing
      const m = P[pc.ids[pc.ids.length >> 1]], dx = m.x - c.x, dy = m.y - c.y, l = Math.hypot(dx, dy) || 1;
      const nx = m.x - dx / l * near, ny = m.y - dy / l * near;
      const err = Math.max(...pc.ids.map(j => Math.abs(Math.hypot(P[j].x - nx, P[j].y - ny) - near)));
      if (err <= 2.5) { x = nx; y = ny; r = near; }   // only when the snapped circle still sits on the drawing
    }
    return { x, y, r: r1(Math.max(1, r)), cut: pc.sg < 0, _ids: pc.ids, _pc: pc };
  });
  // neighbours that became the same circle (often after the size snap) are one circle
  for (let i = 0; ring.length > 2 && i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    if (a.cut === b.cut && Math.abs(a.r - b.r) < 1 && Math.hypot(a.x - b.x, a.y - b.y) < 0.06 * a.r) {
      a.x = (a.x + b.x) / 2; a.y = (a.y + b.y) / 2; a._ids = a._ids.concat(b._ids); a._pc = { sg: a._pc.sg, ids: a._ids, c: a._pc.c }; ring.splice((i + 1) % ring.length, 1); i--;
    }
  }
  // neighbours that swallow or bite each other have no belt between them: move the smaller
  // just far enough that they touch (same side: one inside the other; opposite sides: kissing)
  for (let pass = 0; pass < 6; pass++) ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]; if (a === b) return;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6;
    const need = a.cut === b.cut ? Math.abs(a.r - b.r) + 0.05 : a.r + b.r + 0.05;
    if (d >= need) return;
    const [big, small] = a.r >= b.r ? [a, b] : [b, a], ux = (small.x - big.x) / d, uy = (small.y - big.y) / d;
    small.x = big.x + ux * need; small.y = big.y + uy * need;
  });
  ring.forEach(c => { c.x = Math.round(c.x * 100) / 100; c.y = Math.round(c.y * 100) / 100; });
  return ring; };
  // check the belt against the drawing: a circle the belt skips, or wraps far more than the
  // drawing turns there, is merged with its neighbours of the same side and fitted again
  let ring;
  for (let round = 0; round < 12; round++) {
    ring = build();
    const idle = new Set(); B.beltPath(ring, { idle });
    const act = ring.filter(c => !idle.has(c)), C = act.map(c => ({ ...c, R: c.r })), T = C.map((c, k) => B.tangent(c, C[(k + 1) % C.length]));
    let bad = ring.find(c => idle.has(c));
    if (!bad && T.every(Boolean)) C.forEach((c, j) => {
      if (bad) return; const t = T[(j - 1 + C.length) % C.length], tn = T[j];
      const sw = Math.abs(B.sweepOf(c, t.q, tn.p)), tt = Math.abs(act[j]._ids.reduce((s, i) => s + turn[i], 0));
      if (sw > tt + 2.2) bad = act[j];
    });
    if (!bad) break;
    const k = pieces.indexOf(bad._pc); if (k < 0) break;
    const ids = [...pieces[k].ids]; let lo = k, hi = k;
    const prev = pieces[(k - 1 + pieces.length) % pieces.length], next = pieces[(k + 1) % pieces.length];
    if (prev !== pieces[k] && prev.sg === pieces[k].sg) { ids.unshift(...prev.ids); lo = (k - 1 + pieces.length) % pieces.length; }
    if (next !== pieces[k] && next !== prev && next.sg === pieces[k].sg) { ids.push(...next.ids); hi = (k + 1) % pieces.length; }
    if (lo === k && hi === k) { pieces.splice(k, 1); continue; }        // nothing to merge with: let it go
    const merged = { sg: pieces[k].sg, ids, c: fitPts(ids, pieces[k].sg).c };
    const drop = new Set([pieces[lo], pieces[k], pieces[hi]]);
    const at = Math.min(...[...drop].map(x => pieces.indexOf(x)));
    for (let i = pieces.length - 1; i >= 0; i--) if (drop.has(pieces[i])) pieces.splice(i, 1);
    pieces.splice(Math.min(at, pieces.length), 0, merged);
  }
  // the rise of each run: samples between two circles against the straight tangent
  const C = ring.map(c => ({ ...c, R: c.r }));
  ring.forEach((c, i) => {
    const nx = ring[(i + 1) % ring.length], t = B.tangent(C[i], C[(i + 1) % C.length]); if (!t) return;
    const a = c._ids[c._ids.length - 1], b = nx._ids[0]; let rise = 0;
    for (let j = (a + 1) % n; j !== b; j = (j + 1) % n) {
      const p = P[j], dx = t.q[0] - t.p[0], dy = t.q[1] - t.p[1], L2 = dx * dx + dy * dy; if (L2 < 1) break;
      const u = ((p.x - t.p[0]) * dx + (p.y - t.p[1]) * dy) / L2; if (u < 0.1 || u > 0.9) continue;
      const h = (p.x - t.p[0]) * t.n[0] + (p.y - t.p[1]) * t.n[1]; if (Math.abs(h) > Math.abs(rise)) rise = h;
    }
    if (Math.abs(rise) >= 2 && B.bowRun(C[i], C[(i + 1) % C.length], t, Math.round(rise))) c.bow = Math.round(rise);
  });
  ring.forEach(c => { delete c._ids; delete c._pc; });
  if (ring.length === 1) { const c = ring[0]; ring.splice(0, 1, { ...c, x: c.x - 0.5 }, { ...c, x: c.x + 0.5 }); }   // a round counter: two halves
  return ring;
}

// largest gap between two outlines, both ways
function gap(dA, dB) {
  const A = new paper.CompoundPath({ pathData: dA, insert: false }), Bp = new paper.CompoundPath({ pathData: dB, insert: false });
  let worst = 0;
  for (const [X, Y] of [[A, Bp], [Bp, A]]) childrenOf(X).forEach(c => {
    const L = c.length; for (let o = 0; o < L; o += 4) { const p = c.getPointAt(o); const q = Y.getNearestPoint(p); worst = Math.max(worst, p.getDistance(q)); }
  });
  return worst;
}

const OUT = {}, report = [];
for (const ch of CHARS) {
  const { key, item } = drawingOf(ch);
  const kids = childrenOf(item);
  // a contour is a hole when another contour holds it
  const cons = kids.filter(c => Math.abs(c.area) > 50);
  const today = cons.map(c => c.pathData).join('');
  // try a few tolerances; keep the closest fit, a little in favour of fewer circles
  let best = null;
  for (const tol of [0.8, 1.0, 1.5, 2.0, 2.5, 3.5]) {
    const rings = cons.map(c => ({ hole: c.area < 0, ring: fitContour(c, c.area < 0, tol), area: Math.abs(c.area) }))
      .sort((a, b) => (a.hole - b.hole) || b.area - a.area);
    const belt = rings.map(r => B.beltPath(r.ring)).join(''), g = gap(belt, today), count = rings.reduce((s, r) => s + r.ring.length, 0);
    const score = g + 0.15 * count;
    if (process.env.DEBUG) console.log(ch, tol, g.toFixed(1), count, rings.map((r, i) => r.ring.length + ":" + gap(B.beltPath(r.ring), cons.filter(c => Math.abs(c.area) > 50).sort((a, b) => ((a.area < 0) - (b.area < 0)) || Math.abs(b.area) - Math.abs(a.area))[i].pathData).toFixed(1)).join(" "));
    if (!best || score < best.score) best = { score, g, rings, tol, count };
  }
  const { rings, g } = best;
  OUT[ch] = { key, today, gap: Math.round(g * 10) / 10, rings: rings.map(r => r.ring), holes: rings.map(r => r.hole) };
  report.push(`${ch}  ${rings.map(r => r.ring.length).join('+')} circles  gap ${g.toFixed(1)}  (tolerance ${best.tol})`);
}
const js = `// Written by tools/beltfit.mjs from today's drawing (Regular, stem 78). Do not edit by hand.\nwindow.BELT_DATA = ${JSON.stringify(OUT)};\n`;
fs.writeFileSync(new URL('../studio/belt-data.js', import.meta.url), js);
console.log(report.join('\n'));
process.exit(0);
