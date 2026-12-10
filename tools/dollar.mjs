// $ on the grid: the official S, and a bar that rises out of its top and drops out of its foot,
// not struck through it. Each piece of the bar is a ring of circles: a round end, two small inside
// rounds where it leaves the S (touching the S's own curve, so the bar grows out of it like water
// pulled up from a surface), and a round hidden in the S's ink that closes the ring.
//   node tools/dollar.mjs   → $ as dollar.draft1 in aqua/drafts.js, proof /tmp/dollar.svg
import fs from 'fs';
import { createRequire } from 'module';
import { belt } from './grid.mjs';
const require = createRequire(import.meta.url);
const E = require('../aqua/engine.js');
const S = E.BUILTIN_GLYPHS['S.draft5'];
const CAP = 715, OV = 7, W = 440, cx = W / 2;

// the S's top (or foot) near the middle, as a circle fitted to its outline there
function surfaceCircle(d, top) {
  const pts = [], nums = d.match(/-?\d*\.?\d+/g).map(Number);
  // sample the cubics
  const toks = d.match(/[MCLZ]|-?\d*\.?\d+/g); let i = 0, p = null, cmd = '';
  const num = () => +toks[i++];
  while (i < toks.length) { if (/[MCLZ]/.test(toks[i])) cmd = toks[i++];
    if (cmd === 'M') { p = [num(), num()]; continue; }
    if (cmd === 'L') { const q = [num(), num()]; for (let k = 0; k <= 10; k++) pts.push([p[0] + (q[0] - p[0]) * k / 10, p[1] + (q[1] - p[1]) * k / 10]); p = q; continue; }
    if (cmd === 'C') { const a = [num(), num()], b = [num(), num()], q = [num(), num()];
      for (let k = 0; k <= 20; k++) { const u = k / 20, m = 1 - u; pts.push([0, 1].map(j => m * m * m * p[j] + 3 * m * m * u * a[j] + 3 * m * u * u * b[j] + u * u * u * q[j])); } p = q; continue; }
    if (cmd === 'Z') continue; }
  void nums;
  const near = pts.filter(q => Math.abs(q[0] - cx) < 80 && (top ? q[1] > CAP - 25 : q[1] < 25));
  // a flat stretch in the middle: the surface is a line there, a circle of huge radius
  const flat = pts.filter(q => Math.abs(q[0] - cx) < 50 && (top ? q[1] > CAP - 25 : q[1] < 25)), ys = flat.map(q => q[1]);
  if (ys.length && Math.max(...ys) - Math.min(...ys) < 0.6) { const y = top ? Math.max(...ys) : Math.min(...ys), R = 1e6; return { x: cx, y: top ? y - R : y + R, r: R }; }
  // Kasa fit
  let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, sxz = 0, syz = 0, sz = 0; const n = near.length;
  near.forEach(([x, y]) => { const z = x * x + y * y; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; sxz += x * z; syz += y * z; sz += z; });
  const A = [[sxx, sxy, sx], [sxy, syy, sy], [sx, sy, n]], bvec = [sxz, syz, sz];
  const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const D = det(A), rep = (c) => A.map((row, r) => row.map((v, k) => k === c ? bvec[r] : v));
  const a = det(rep(0)) / D, b = det(rep(1)) / D, c = det(rep(2)) / D;
  const x0 = a / 2, y0 = b / 2; return { x: x0, y: y0, r: Math.sqrt(c + x0 * x0 + y0 * y0) };
}
// a circle of radius r against the vertical line x = lx (on the side sg) and touching circle C from outside
const filletAt = (C, lx, sg, r, up) => { const x = lx + sg * r, dx = x - C.x; return { x, y: C.y + (up ? 1 : -1) * Math.sqrt((C.r + r) ** 2 - dx * dx), r, cut: true }; };

function stub(s, top, Sd) {
  const w = 0.68 * s, rf = 0.42 * s, reach = 100;                  // the bar's width, its inside rounds, how far it reaches out
  const C = surfaceCircle(Sd, top);
  const yEnd = top ? CAP + OV + reach : -OV - reach, sgn = top ? 1 : -1;
  const tip = { x: cx, y: yEnd - sgn * w / 2, r: w / 2 };
  const fL = filletAt(C, cx - w / 2, -1, rf, top), fR = filletAt(C, cx + w / 2, 1, rf, top);
  // two rounds hidden in the S's ink, under its surface, so the ring turns the right way at each fillet
  const t = s * (0.62 + 0.24 * K(s)), surf = x => C.y + (top ? 1 : -1) * Math.sqrt(C.r * C.r - (x - C.x) ** 2);
  // each touches the surface from inside, so the fillet runs on along the surface itself
  const rh = 2, hx = w / 2 + rf + 3;
  const inward = x => { const y = surf(x), nx = (x - C.x) / C.r, ny = (y - C.y) / C.r; return { x: x - nx * rh, y: y - ny * rh, r: rh }; };
  const hL = inward(cx - hx), hR = inward(cx + hx);
  // anticlockwise, ink on the left
  return top ? [tip, fL, hL, hR, fR] : [tip, fR, hR, hL, fL];
}
const K = s => E.KIT.contrastK(s);

const Wts = [53, 78, 106];
const built = {};
for (const s of Wts) { const Sd = E.outline(S.ch, s); built[s] = { Sd, rings: [stub(s, true, Sd), stub(s, false, Sd)] }; }
const counts = [0, 1].map(k => { const per = Wts.map(s => { belt(built[s].rings[k]); return belt.counts; }); return per[0].map((_, i) => Math.max(...per.map(p => p[i]))); });
const D = {}; Wts.forEach(s => { D[s] = built[s].Sd + built[s].rings.map((r, k) => belt(r, counts[k])).join(''); });
const n = x => (x.match(/-?\d*\.?\d+/g) || []).length;
if (n(D[53]) !== n(D[106])) throw new Error('weights differ');

const src = fs.readFileSync(new URL('../aqua/drafts.js', import.meta.url), 'utf8'), m = src.match(/const SOURCE = (\{.*?\});\n/s), SRC = JSON.parse(m[1]);
SRC['dollar.draft1'] = { base: '$', black: D[106], light: D[53], desc: 'Dollar: the official S, with a bar rising out of its top and dropping out of its foot on small inside rounds, like water drawn up from a surface; not struck through.' };
fs.writeFileSync(new URL('../aqua/drafts.js', import.meta.url), src.replace(m[1], JSON.stringify(SRC)));
let svg = '', x = 30;
for (const s of Wts) { svg += `<g transform="translate(${x},860) scale(0.9,-0.9)"><path d="${D[s]}" fill="#111" fill-rule="nonzero"/></g>`; x += 480; }
fs.writeFileSync('/tmp/dollar.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${x}" height="1000"><rect width="100%" height="100%" fill="#fff"/>${svg}</svg>`);
console.log('dollar.draft1 written');
