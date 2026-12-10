// Arc fit: keep today's drawing, rebuild it in circles and straight lines.
// Each contour is walked from a corner (or its start) as a chain of arcs, each one beginning where
// the last ended and leaving in the same direction (a circle through that point with that tangent,
// its radius fitted to the drawing; an infinite radius is a straight line). A run grows while one
// arc stays within the tolerance of the drawing. The runs are planned on the Black and replayed on
// the Light and Regular by matched samples, so all weights have the same structure. Each contour
// closes with a biarc onto its start, so the whole outline is tangent-continuous except at the
// drawing's own corners.
//   node tools/arcfit.mjs g [tol]   → /tmp/arcfit.json, /tmp/arcfit.svg
import fs from 'fs';
import { createRequire } from 'module';
const E = createRequire(import.meta.url)('../aqua/engine.js');

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1], len = a => Math.hypot(a[0], a[1]), nrm = a => mul(a, 1 / (len(a) || 1));
const left = t => [-t[1], t[0]];

// ── the drawing: contours of cubics, sampled the same way at every weight ──
export function contours(d) {
  const out = []; let cur = null, p = null, st = null;
  const toks = d.match(/[MLCZ]|-?\d*\.?\d+(?:e-?\d+)?/gi); let i = 0, cmd = '';
  const num = () => +toks[i++];
  while (i < toks.length) {
    if (/[MLCZ]/i.test(toks[i])) cmd = toks[i++].toUpperCase();
    if (cmd === 'M') { p = [num(), num()]; st = p; cur = []; out.push(cur); cmd = 'L'; continue; }
    if (cmd === 'L') { const q = [num(), num()]; cur.push([p, add(p, mul(sub(q, p), 1 / 3)), add(p, mul(sub(q, p), 2 / 3)), q]); p = q; continue; }
    if (cmd === 'C') { const a = [num(), num()], b = [num(), num()], q = [num(), num()]; cur.push([p, a, b, q]); p = q; continue; }
    if (cmd === 'Z') { if (len(sub(p, st)) > 1e-6) cur.push([p, add(p, mul(sub(st, p), 1 / 3)), add(p, mul(sub(st, p), 2 / 3)), st]); p = st; continue; }
  }
  return out.map(c => c.filter(s => len(sub(s[3], s[0])) + len(sub(s[1], s[0])) + len(sub(s[2], s[3])) > 1e-6));
}
const bez = (c, u) => { const m = 1 - u; return [0, 1].map(k => m * m * m * c[0][k] + 3 * m * m * u * c[1][k] + 3 * m * u * u * c[2][k] + u * u * u * c[3][k]); };
const dbez = (c, u) => { const m = 1 - u; return [0, 1].map(k => 3 * m * m * (c[1][k] - c[0][k]) + 6 * m * u * (c[2][k] - c[1][k]) + 3 * u * u * (c[3][k] - c[2][k])); };
const M = 16;   // samples per segment
export function sample(con) {
  const pts = [], seg = [];
  con.forEach((c, si) => { for (let j = 0; j < M; j++) { pts.push(bez(c, j / M)); seg.push(si); } });
  return { pts, seg };
}

// ── one arc from P leaving along T, fitted to the points q (signed curvature k; 0 is a line) ──
function arcErr(P, T, k, q) {
  const N = left(T);
  if (Math.abs(k) < 1e-7) return Math.max(...q.map(x => Math.abs(dot(sub(x, P), N))));
  const r = 1 / k, c = add(P, mul(N, r));
  return Math.max(...q.map(x => Math.abs(len(sub(x, c)) - Math.abs(r))));
}
export function fitArc(P, T, q) {
  // curvature search: coarse, then golden refine
  let best = 0, be = arcErr(P, T, 0, q);
  for (let i = -400; i <= 400; i++) { const k = Math.sign(i) * (Math.abs(i) / 400) ** 2 / 4; const e = arcErr(P, T, k, q); if (e < be) { be = e; best = k; } }
  let a = best - 0.004, b = best + 0.004;
  for (let it = 0; it < 60; it++) { const m1 = a + (b - a) * 0.382, m2 = a + (b - a) * 0.618; if (arcErr(P, T, m1, q) < arcErr(P, T, m2, q)) b = m2; else a = m1; }
  const k = (a + b) / 2;
  return { k: arcErr(P, T, k, q) < be ? k : best, err: Math.min(be, arcErr(P, T, (a + b) / 2, q)) };
}
// where the arc ends: the point on it nearest the last sample, and its tangent there
function endOf(P, T, k, q) {
  const N = left(T);
  if (Math.abs(k) < 1e-7) { const s = dot(sub(q, P), T); return { p: add(P, mul(T, s)), t: T, sweep: 0, s }; }
  const r = 1 / k, c = add(P, mul(N, r)), a0 = Math.atan2(P[1] - c[1], P[0] - c[0]);
  const a1 = Math.atan2(q[1] - c[1], q[0] - c[0]);
  let sw = a1 - a0; if (k > 0) { while (sw < 0) sw += 2 * Math.PI; } else { while (sw > 0) sw -= 2 * Math.PI; }
  if (Math.abs(sw) > 1.95 * Math.PI) sw = 0;
  const p = add(c, mul([Math.cos(a0 + sw), Math.sin(a0 + sw)], Math.abs(r)));
  const t = nrm(k > 0 ? left(sub(p, c)) : mul(left(sub(p, c)), -1));
  return { p, t, sweep: sw, c, r };
}
// an arc from P along T to Q (a circle through both, tangent at P)
function arcTo(P, T, Q) {
  const v = sub(Q, P), N = left(T), h = dot(v, N);
  if (Math.abs(h) < 1e-6 * len(v)) return { k: 0 };
  return { k: 2 * h / dot(v, v) };
}
function biarc(P0, T0, P1, T1) {
  const v = sub(P1, P0), t = add(T0, T1), den = 2 * (1 - dot(T0, T1)), vt = dot(v, t);
  const d = Math.abs(den) < 1e-9 ? dot(v, v) / (4 * dot(v, T1)) : (-vt + Math.sqrt(vt * vt + den * dot(v, v))) / den;
  const Pm = mul(add(add(P0, mul(T0, d)), sub(P1, mul(T1, d))), 0.5);
  return Pm;
}

// ── plan on one weight, then build every weight from the plan ──
export function cornersOf(con) {   // segment indices whose start is a corner of the drawing (> 25°)
  const out = [];
  con.forEach((c, i) => { const pv = con[(i + con.length - 1) % con.length]; const tin = nrm(dbez(pv, 1 - 1e-4)), tout = nrm(dbez(c, 1e-4));
    if (dot(tin, tout) < Math.cos(25 * Math.PI / 180)) out.push(i); });
  return out;
}
export function plan(S, cornerSegs, tol) {
  const n = S.pts.length, starts = cornerSegs.map(si => si * M);
  const first = starts.length ? starts[0] : 0;
  const idx = i => (first + i) % n, runs = [];
  const isCornerAt = i => starts.includes(idx(i));
  let i = 0, P = S.pts[idx(0)], T = tangentAt(S, idx(0), 1);
  while (i < n) {
    let last = null;
    for (let j = i + 1; j <= n; j++) {
      const q = []; for (let m = i + 1; m <= j; m++) q.push(S.pts[idx(m % n)]);
      const f = fitArc(P, T, q);
      if (f.err > tol && last) break;
      last = { j, k: f.k };
      if (j === n || isCornerAt(j)) break;
    }
    runs.push(last.j);
    const e = endOf(P, T, last.k, S.pts[idx(last.j % n)]);
    i = last.j; P = e.p; T = e.t;
    if (isCornerAt(i % n)) { P = S.pts[idx(i % n)]; T = tangentAt(S, idx(i % n), 1); }
  }
  return { first, runs, corners: new Set(starts) };
}
function tangentAt(S, i, dir) { const n = S.pts.length; return nrm(sub(S.pts[(i + dir + n) % n], S.pts[i])); }
function build(S, pl, tol) {
  const n = S.pts.length, idx = i => (pl.first + i) % n, arcs = [];
  let i = 0, P = S.pts[idx(0)], T = tangentAt(S, idx(0), 1); const P0 = P, T0 = T;
  for (let r = 0; r < pl.runs.length; r++) {
    const j = pl.runs[r], lastRun = r === pl.runs.length - 1;
    if (lastRun && !pl.corners.has(idx(0)) || (lastRun && j >= n && !pl.corners.has(pl.first))) {
      const Pm = biarc(P, T, P0, T0); const a1 = arcTo(P, T, Pm), e1 = endOf(P, T, a1.k, Pm);
      arcs.push({ P, T, k: a1.k, Q: e1.p, sw: e1.sweep, s: e1.s });
      const a2 = arcTo(e1.p, e1.t, P0), e2 = endOf(e1.p, e1.t, a2.k, P0);
      arcs.push({ P: e1.p, T: e1.t, k: a2.k, Q: P0, sw: e2.sweep, s: e2.s }); break;
    }
    const q = []; for (let m = i + 1; m <= j; m++) q.push(S.pts[idx(m % n)]);
    const f = fitArc(P, T, q), e = endOf(P, T, f.k, S.pts[idx(j % n)]);
    arcs.push({ P, T, k: f.k, Q: e.p, sw: e.sweep, s: e.s });
    i = j; P = e.p; T = e.t;
    if (pl.corners.has(idx(i % n))) { const cp = S.pts[idx(i % n)]; if (len(sub(cp, P)) > 1e-6) arcs.push({ P, T: nrm(sub(cp, P)), k: 0, Q: cp, sw: 0, s: len(sub(cp, P)) }); P = cp; T = tangentAt(S, idx(i % n), 1); }
    if (lastRun && pl.corners.has(pl.first) && len(sub(P, P0)) > 1e-6) arcs.push({ P, T: nrm(sub(P0, P)), k: 0, Q: P0, sw: 0, s: len(sub(P0, P)) });
  }
  return arcs;
}
// cubics for an arc in n pieces (a line in n pieces too, so every weight has the same count)
function emit(a, n) {
  const f = v => Math.round(v * 100) / 100; let out = '';
  if (Math.abs(a.k) < 1e-7 || Math.abs(a.sw) < 1e-6) {
    for (let i = 0; i < n; i++) { const A = add(a.P, mul(sub(a.Q, a.P), i / n)), B = add(a.P, mul(sub(a.Q, a.P), (i + 1) / n));
      const h1 = add(A, mul(sub(B, A), 1 / 3)), h2 = add(A, mul(sub(B, A), 2 / 3)); out += `C${f(h1[0])} ${f(h1[1])} ${f(h2[0])} ${f(h2[1])} ${f(B[0])} ${f(B[1])}`; }
    return out;
  }
  const r = 1 / a.k, c = add(a.P, mul(left(a.T), r)), R = Math.abs(r), a0 = Math.atan2(a.P[1] - c[1], a.P[0] - c[0]), st = a.sw / n, kk = 4 / 3 * Math.tan(st / 4);
  for (let i = 0; i < n; i++) { const u0 = a0 + st * i, u1 = u0 + st, A = [c[0] + R * Math.cos(u0), c[1] + R * Math.sin(u0)], B = [c[0] + R * Math.cos(u1), c[1] + R * Math.sin(u1)];
    const h1 = [A[0] - kk * R * Math.sin(u0), A[1] + kk * R * Math.cos(u0)], h2 = [B[0] + kk * R * Math.sin(u1), B[1] - kk * R * Math.cos(u1)];
    out += `C${f(h1[0])} ${f(h1[1])} ${f(h2[0])} ${f(h2[1])} ${f(B[0])} ${f(B[1])}`; }
  return out;
}

// ── biarcs: each piece starts and ends on the drawing with the drawing's own tangents, so the fit
// never drifts; a piece is two arcs meeting tangentially ──
export function samplesT(con) {
  const pts = [], tin = [], tout = [];
  con.forEach((c, si) => { for (let j = 0; j < M; j++) { const u = j / M; pts.push(bez(c, u));
    const t = nrm(dbez(c, Math.max(u, 1e-4))); tout.push(t);
    tin.push(j === 0 ? nrm(dbez(con[(si + con.length - 1) % con.length], 1 - 1e-4)) : t); } });
  return { pts, tin, tout };
}
function arcPts(P, T, Q, k) {   // points along an arc from P (tangent T) to Q
  const out = [], N = left(T);
  if (Math.abs(k) < 1e-9) { for (let i = 0; i <= 12; i++) out.push(add(P, mul(sub(Q, P), i / 12))); return out; }
  const r = 1 / k, c = add(P, mul(N, r)), a0 = Math.atan2(P[1] - c[1], P[0] - c[0]), a1 = Math.atan2(Q[1] - c[1], Q[0] - c[0]);
  let sw = a1 - a0; if (k > 0) { while (sw < 0) sw += 2 * Math.PI; } else { while (sw > 0) sw -= 2 * Math.PI; }
  for (let i = 0; i <= 12; i++) { const a = a0 + sw * i / 12; out.push([c[0] + Math.abs(r) * Math.cos(a), c[1] + Math.abs(r) * Math.sin(a)]); }
  return out;
}
function biarcOf(P0, T0, P1, T1) {
  const Pm = biarc(P0, T0, P1, T1);
  const k1 = arcTo(P0, T0, Pm).k, e1 = endOf(P0, T0, k1, Pm);
  const k2 = arcTo(Pm, e1.t, P1).k;
  return [{ P: P0, T: T0, Q: Pm, k: k1 }, { P: Pm, T: e1.t, Q: P1, k: k2 }];
}
function arcSweep(a) { if (Math.abs(a.k) < 1e-9) return 0; return endOf(a.P, a.T, a.k, a.Q).sweep; }
function biErr(S, i, j, n) {
  const P0 = S.pts[i % n], P1 = S.pts[j % n], T0 = S.tout[i % n], T1 = S.tin[j % n];
  if (len(sub(P1, P0)) < 1e-6) return 1e9;
  const B = biarcOf(P0, T0, P1, T1), poly = [...arcPts(B[0].P, B[0].T, B[0].Q, B[0].k), ...arcPts(B[1].P, B[1].T, B[1].Q, B[1].k)];
  if (poly.some(p => !isFinite(p[0]))) return 1e9;
  let worst = 0;
  for (let m = i + 1; m < j; m++) { const p = S.pts[m % n]; let best = 1e9;
    for (let q = 0; q < poly.length - 1; q++) { const a = poly[q], b = poly[q + 1], ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / (dot(ab, ab) || 1))); best = Math.min(best, len(sub(p, add(a, mul(ab, t))))); }
    worst = Math.max(worst, best); }
  // a biarc must also leave and arrive the right way round (no loops)
  const sw = Math.abs(arcSweep(B[0])) + Math.abs(arcSweep(B[1]));
  return sw > Math.PI * 1.2 ? 1e9 : worst;
}
export function arcFit(ch, opts = {}) {
  const tol = opts.tol ?? 1.0, W = opts.weights ?? [53, 78, 106];
  const form = E.chooseForms([ch])[0];
  const D = {}; W.forEach(s => { D[s] = contours(E.outline(form, s)); });
  const res = {}; W.forEach(s => { res[s] = []; });
  const report = [], circles = [];
  D[106].forEach((con, ci) => {
    const SS = {}; W.forEach(s => { SS[s] = samplesT(D[s][ci]); });
    const n = SS[106].pts.length, corners = cornersOf(con).map(si => si * M), first = corners.length ? corners[0] : 0;
    // breakpoints: corners always; between them, as far as a biarc stays within tol at every weight
    let brk = [first]; let i = first;
    if (opts.extremes) {
      // points where the drawing runs level or upright, where it changes its turn, and its corners:
      // one biarc between each, split in two only where it would stray more than opts.tol
      const S = SS[106], key = new Set(corners);
      const cr = k => { const a = S.tout[(k + n - 1) % n], b = S.tout[k % n]; return a[0] * b[1] - a[1] * b[0]; };
      for (let k = 0; k < n; k++) { const a = S.tout[(k + n - 1) % n], b = S.tout[k];
        if (Math.sign(a[0]) !== Math.sign(b[0]) || Math.sign(a[1]) !== Math.sign(b[1])) key.add(k);
        if (opts.inflections && Math.sign(cr(k)) !== Math.sign(cr(k + 1)) && Math.abs(cr(k)) + Math.abs(cr(k + 1)) > 1e-3) key.add(k); }
      let ks = [...key].map(k => (k - first + n) % n + first).sort((a, b) => a - b).filter((k, idx, arr) => idx === 0 || k - arr[idx - 1] > 2);
      if (ks[0] !== first) ks.unshift(first);
      ks.push(first + n);
      const out = [ks[0]];
      for (let q = 1; q < ks.length; q++) { const a = out[out.length - 1], z = ks[q];
        const split = (a, z) => { if (z - a > 3 && W.some(s => biErr(SS[s], a, z, n) > tol)) { const m = Math.round((a + z) / 2); split(a, m); split(m, z); } else out.push(z); };
        split(a, z); }
      brk = out; i = first + n;
    }
    while (i < first + n) {
      let best = i + 1;
      for (let j = i + 2; j <= first + n; j++) {
        if (W.some(s => biErr(SS[s], i, j, n) > tol)) break;
        best = j; if (corners.includes(j % n) && j !== i) break;
      }
      for (const c of corners) { const cc = c < i ? c + n : c; if (cc > i && cc < best) best = cc; }
      brk.push(best); i = best;
    }
    const pieces = {}; W.forEach(s => { const S = SS[s]; pieces[s] = [];
      for (let b = 0; b < brk.length - 1; b++) { const a = brk[b], z = brk[b + 1];
        pieces[s].push(...biarcOf(S.pts[a % n], S.tout[a % n], S.pts[z % n], S.tin[z % n])); } });
    const ns = pieces[106].map((_, k) => Math.max(1, ...W.map(s => Math.ceil(Math.abs(arcSweep(pieces[s][k])) / (Math.PI / 2) - 1e-9))));
    W.forEach(s => { const a = pieces[s]; res[s].push(`M${a[0].P.map(v => Math.round(v * 100) / 100).join(' ')}` + a.map((x, k) => emit({ ...x, sw: arcSweep(x) }, ns[k])).join('') + 'Z'); });
    (pieces[78] || []).forEach(x => { if (Math.abs(x.k) > 1e-9) { const r = 1 / x.k, N = left(x.T); circles.push({ x: x.P[0] + N[0] * r, y: x.P[1] + N[1] * r, r: Math.abs(r), cut: x.k < 0 }); } });
    report.push({ contour: ci, biarcs: brk.length - 1, radii: pieces[106].map(x => Math.abs(x.k) < 1e-9 ? 'line' : Math.round(1 / Math.abs(x.k))) });
  });
  const out = {}; W.forEach(s => { out[s] = res[s].join(''); });
  return { d: out, report, circles, fill: E.fillRule(form) };
}

// how far the fit strays from the drawing: the worst distance from the drawing's samples to the fit
export function deviation(dA, dB) {
  const sa = contours(dA).flatMap(c => sample(c).pts), sb = contours(dB).flatMap(c => { const out = []; c.forEach(s => { for (let j = 0; j < 40; j++) out.push(bez(s, j / 40)); }); return out; });
  let worst = 0; for (const p of sa) { let m = 1e9; for (const q of sb) { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (d < m) m = d; } worst = Math.max(worst, Math.sqrt(m)); }
  return worst;
}

if ((process.argv[1] || '').endsWith('arcfit.mjs')) {
  const ch = process.argv[2] || 'g', tol = +(process.argv[3] || 1.2);
  const r = arcFit(ch, { tol });
  const form = E.chooseForms([ch])[0];
  fs.writeFileSync('/tmp/arcfit.json', JSON.stringify(r));
  let s = '', x = 30;
  for (const w of [53, 78, 106]) {
    const today = E.outline(form, w), dev = deviation(today, r.d[w]);
    s += `<g transform="translate(${x},560) scale(0.8,-0.8)"><path d="${today}" fill="#999" fill-rule="${r.fill}"/></g>`;
    s += `<g transform="translate(${x},1300) scale(0.8,-0.8)"><path d="${r.d[w]}" fill="#111" fill-rule="${r.fill}"/></g>`;
    s += `<text x="${x}" y="1500" font-family="sans-serif" font-size="20" fill="#888">${w} · within ${dev.toFixed(1)} units</text>`;
    x += 440;
  }
  fs.writeFileSync('/tmp/arcfit.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${x}" height="1540"><rect width="100%" height="100%" fill="#fff"/>${s}</svg>`);
  console.log(JSON.stringify(r.report));
}
