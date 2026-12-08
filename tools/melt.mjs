// The table's "softened" look, built for real: the letter at each weight, rasterised, then
// closed (joins and inside corners fill like a meniscus) and opened (outside corners and ends
// round into drops), with radii that grow with the stem; the edge is found again and both
// weights are paired into one point structure.
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const E = require('../aqua/engine.js');
const RES = 1;   // font units per pixel
function flatten(d) { return E.parsePath(d).map(sub => { const P = []; for (const sg of sub) { const K = sg[4] === 'L' ? 1 : 12; for (let i = 0; i < K; i++) { const t = i / K, u = 1 - t; P.push([u*u*u*sg[0][0]+3*u*u*t*sg[1][0]+3*u*t*t*sg[2][0]+t*t*t*sg[3][0], u*u*u*sg[0][1]+3*u*u*t*sg[1][1]+3*u*t*t*sg[2][1]+t*t*t*sg[3][1]]); } } return P; }); }
function raster(d, rule, box) {
  const polys = flatten(d), { x0, y0, W, H } = box, img = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) {
    const y = y0 + (j + 0.5) * RES, xs = [];
    for (const P of polys) for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] > y) !== (b[1] > y)) xs.push([a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]), b[1] > a[1] ? 1 : -1]); }
    xs.sort((p, q) => p[0] - q[0]);
    let w = 0;
    for (let k = 0; k < xs.length - 1; k++) { w += xs[k][1]; const inside = rule === 'nonzero' ? w !== 0 : (k % 2 === 0);
      if (inside) { const i0 = Math.max(0, Math.ceil((xs[k][0] - x0) / RES - 0.5)), i1 = Math.min(W - 1, Math.floor((xs[k + 1][0] - x0) / RES - 0.5)); for (let i = i0; i <= i1; i++) img[j * W + i] = 1; } }
  }
  return img;
}
// exact Euclidean distance transform (Felzenszwalb–Huttenlocher), squared, in pixels
function edt(mask, W, H) { // distance from each pixel to the nearest pixel where mask = 1
  const INF = 1e12, f = new Float64Array(Math.max(W, H)), out = new Float64Array(W * H);
  const d1 = (f, n) => { const d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1); let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < n; q++) { let s; while (true) { s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); if (s <= z[k]) { k--; continue; } break; } k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
    k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; } return d; };
  for (let i = 0; i < W; i++) { for (let j = 0; j < H; j++) f[j] = mask[j * W + i] ? 0 : INF; const d = d1(f, H); for (let j = 0; j < H; j++) out[j * W + i] = d[j]; }
  for (let j = 0; j < H; j++) { for (let i = 0; i < W; i++) f[i] = out[j * W + i]; const d = d1(f, W); for (let i = 0; i < W; i++) out[j * W + i] = d[i]; }
  return out;
}
// signed distance in font units: negative inside
function sdf(img, W, H) { const o = edt(img, W, H), inv = new Uint8Array(W * H); for (let k = 0; k < W * H; k++) inv[k] = img[k] ? 0 : 1; const i = edt(inv, W, H), S = new Float64Array(W * H); for (let k = 0; k < W * H; k++) S[k] = img[k] ? -(Math.sqrt(i[k]) - 0.5) * RES : (Math.sqrt(o[k]) - 0.5) * RES; return S; }
const thr = (S, t) => { const m = new Uint8Array(S.length); for (let k = 0; k < S.length; k++) m[k] = S[k] < t ? 1 : 0; return m; };
function contour(S, W, H, box) {
  const { x0, y0 } = box, P = new Map(), adj = new Map();
  const at = (i, j) => (i < 0 || j < 0 || i >= W || j >= H) ? 50 : S[j * W + i];
  const X = i => x0 + (i + 0.5) * RES, Y = j => y0 + (j + 0.5) * RES, WW = W + 2;
  const pt = id => { if (P.has(id)) return P.get(id); const h = id % 2 === 0, b = id >> 1, i = (b % WW) - 1, j = ((b / WW) | 0) - 1; const a = at(i, j), c = h ? at(i + 1, j) : at(i, j + 1), t = a / (a - c); const p = h ? [X(i) + t * RES, Y(j)] : [X(i), Y(j) + t * RES]; P.set(id, p); return p; };
  const eid = (i, j, h) => (((j + 1) * WW + (i + 1)) * 2) + (h ? 0 : 1);
  const link = (a, b) => { (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); };
  for (let j = -1; j < H; j++) for (let i = -1; i < W; i++) {
    const bl = at(i, j) < 0, br = at(i + 1, j) < 0, tr = at(i + 1, j + 1) < 0, tl = at(i, j + 1) < 0, c = (bl ? 1 : 0) | (br ? 2 : 0) | (tr ? 4 : 0) | (tl ? 8 : 0);
    if (!c || c === 15) continue;
    const B = eid(i, j, 1), R = eid(i + 1, j, 0), T = eid(i, j + 1, 1), L = eid(i, j, 0);
    if (c === 5 || c === 10) { const mid = (at(i, j) + at(i + 1, j) + at(i + 1, j + 1) + at(i, j + 1)) / 4 < 0; if ((c === 5) === mid) { link(B, R); link(T, L); } else { link(L, B); link(R, T); } continue; }
    const e = []; if (bl !== br) e.push(B); if (br !== tr) e.push(R); if (tr !== tl) e.push(T); if (tl !== bl) e.push(L); link(e[0], e[1]);
  }
  const seen = new Set(), loops = [];
  for (const s of adj.keys()) { if (seen.has(s)) continue; const loop = []; let prev = -1, cur = s; while (cur != null && !seen.has(cur)) { seen.add(cur); loop.push(pt(cur)); const nb = adj.get(cur); const nx = nb[0] !== prev ? nb[0] : nb[1]; prev = cur; cur = nx; } if (loop.length > 6) loops.push(loop); }
  // a light smoothing pass: the pixel steps go, the shape stays
  const sm = loops.map(L0 => { let L = L0; for (let it = 0; it < 3; it++) L = L.map((q, i) => { const a = L[(i - 1 + L.length) % L.length], b = L[(i + 1) % L.length]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; }); return L; }).filter(L => Math.abs(E.loopArea(L)) > 40);
  return sm.map((loop, i) => { let depth = 0; sm.forEach((o, j) => { if (j !== i && E.inPoly(loop[0], o)) depth++; }); const ccw = E.loopArea(loop) > 0, want = depth % 2 === 0; const pts = ccw === want ? loop : loop.slice().reverse(); let cx = 0, cy = 0; for (const q of pts) { cx += q[0]; cy += q[1]; } return { pts, depth, area: Math.abs(E.loopArea(loop)), c: [cx / pts.length, cy / pts.length] }; });
}
// melt one weight: close (fill joins) then open (round the outside), radii in stems
export function meltLoops(ch, s, o) {
  const d = E.outline(ch, s), b = E.bbox(d), pad = 0.8 * s + 20;
  const box = { x0: b.xmin - pad, y0: b.ymin - pad }; box.W = Math.ceil((b.xmax - b.xmin + 2 * pad) / RES); box.H = Math.ceil((b.ymax - b.ymin + 2 * pad) / RES);
  const { W, H } = box, rc = o.join * s, ro = o.round * s;
  let S = sdf(raster(d, E.fillRule(ch), box), W, H);
  if (rc > 0) { S = sdf(thr(S, rc), W, H); for (let k = 0; k < S.length; k++) S[k] += rc; }     // close
  if (ro > 0) { S = sdf(thr(S, -ro), W, H); for (let k = 0; k < S.length; k++) S[k] -= ro; }    // open
  return contour(S, W, H, box);
}
export function melt(ch, o = { join: 0.42, round: 0.22, neat: 0.55 }) {
  const B = meltLoops(ch, 106, o), L = meltLoops(ch, 53, o);
  const sig = ls => ls.map(l => l.depth).sort().join(',');
  if (sig(B) !== sig(L)) return { ok: false, why: `topology ${sig(B)} vs ${sig(L)}` };
  return E.pairFit(B, L, { neat: o.neat, tol: o.tol });
}
// node tools/melt.mjs kvxze '{"join":0.38,"round":0.2,"neat":0.7,"tol":1}'  → prints the master pairs as JSON
if (process.argv[1] && process.argv[1].endsWith('melt.mjs') && process.argv[2]) {
  const o = JSON.parse(process.argv[3] || '{"join":0.38,"round":0.2,"neat":0.7,"tol":1}'), out = {};
  for (const ch of process.argv[2]) { const r = melt(ch, o); out[ch] = r.ok ? { black: r.black, light: r.light, points: r.points } : { error: r.why }; }
  console.log(JSON.stringify(out, null, 1));
}
