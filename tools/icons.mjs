// Aqua's icons: pictures in the font, typed by a shortcut (:home: → the house), built on the same
// grid as the letters: circles and the straight lines between them, nothing else; drawn at Light
// and Black with the same structure, so the weight axis works on them too.
//   node tools/icons.mjs        → aqua/icons.js (the engine's ICON_SOURCE) and /tmp/icons.svg
import fs from 'fs';
import { createRequire } from 'module';
import { belt } from './grid.mjs';
import { poly, Ln, off, X } from './gridset.mjs';
const E = createRequire(import.meta.url)('../aqua/engine.js');
const K = E.KIT, CAP = 715;

// a polygon moved inward by t (ink on the left: every edge shifts to its left)
// the circle at each corner of a polygon (ink on the left), as poly() places them
const corners = (V, R) => V.map((v, i) => { const n = V.length, a = V[(i + n - 1) % n], b = V[(i + 1) % n], e1 = Ln(a, v), e2 = Ln(v, b);
  const turn = e1.u[0] * e2.u[1] - e1.u[1] * e2.u[0], sg = turn > 0 ? 1 : -1, c = X(off(e1, sg * R[i]), off(e2, sg * R[i]));
  return { x: c[0], y: c[1], r: R[i], cut: turn < 0 }; });
const inset = (V, t) => V.map((v, i) => { const n = V.length, a = V[(i + n - 1) % n], b = V[(i + 1) % n];
  return X(off(Ln(a, v), t), off(Ln(v, b), t)); });

// ── the house: a line drawing; the door rises out of the floor like water, the window is a drop ──
function house(s, force) {
  const t = 1.05 * s, W = 760, eave = 400, apex = CAP;
  const V = [[0, 0], [W, 0], [W, eave], [W / 2, apex], [0, eave]];        // the outside, anticlockwise
  const Ro = [0.55 * s, 0.55 * s, 1.0 * s, 2.2 * s, 1.0 * s];            // its corners: floor, eaves, a soft roof top
  const I = inset(V, t);                                                   // the inside, the same lines moved in by the stroke
  const Ri = Ro.map(r => Math.max(0.12 * s, r - t));
  // the hole runs clockwise: the inside's corners in reverse; out of the floor rises the door, a
  // drop standing on its round end, meeting the floor on two small rounds as water would
  const fl = I[0][1], hole = corners([I[0], I[4], I[3], I[2], I[1]], [Ri[0], Ri[4], Ri[3], Ri[2], Ri[1]]);
  const rb = 92 - 0.30 * (s - 78), body = { x: W / 2, y: fl + 0.92 * rb, r: rb }, rt = Math.max(3, 0.10 * s);
  const tip = { x: W / 2, y: body.y + 2.05 * rb, r: rt }, rf = 0.50 * s;
  const footY = fl + rf, dx = Math.sqrt((rb + rf) ** 2 - (footY - body.y) ** 2);
  const door = [{ x: W / 2 + dx, y: footY, r: rf, cut: true }, body, tip, body, { x: W / 2 - dx, y: footY, r: rf, cut: true }];
  const d = poly(V, Ro) + belt([...hole, ...door], force); house.counts = belt.counts;
  return { w: W, d };
}

const ICONS = { house: { build: house, shortcut: ':home:', desc: 'A house: a line drawing on the grid; its door is a drop rising out of the floor, meeting it on two small rounds.' } };

const out = {};
for (const [name, ic] of Object.entries(ICONS)) {
  ic.build(106); const c1 = ic.build.counts; ic.build(53); const c2 = ic.build.counts; ic.build(78); const c3 = ic.build.counts;
  const force = c1 ? c1.map((v, i) => Math.max(v, c2[i], c3[i])) : null;
  const b = ic.build(106, force), l = ic.build(53, force), r = ic.build(78, force);
  const n = d => (d.match(/-?\d*\.?\d+/g) || []).length;
  if (n(b.d) !== n(l.d)) throw new Error(name + ': the weights do not match');
  out[name] = { shortcut: ic.shortcut, desc: ic.desc, w: b.w, black: b.d, light: l.d, regular: r.d };
}
fs.writeFileSync(new URL('../aqua/icons.js', import.meta.url), `// Aqua's icons, written by tools/icons.mjs: pictures typed by a shortcut. Do not edit by hand.
const SOURCE = ${JSON.stringify(out)};
if (typeof module === 'object' && module.exports) module.exports = { SOURCE };
if (typeof globalThis !== 'undefined') globalThis.AQUA_ICONS = SOURCE;
`);
// proof: the three weights large, and the icon in a line of text
let s = '', x = 40;
for (const w of [53, 78, 106]) { const h = ICONS.house.build(w);
  s += `<g transform="translate(${x},820) scale(0.9,-0.9)"><path d="${h.d}" fill="#111" fill-rule="nonzero"/></g>`; x += h.w * 0.9 + 70; }
fs.writeFileSync('/tmp/icons.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${x}" height="900"><rect width="100%" height="100%" fill="#fff"/>${s}</svg>`);
console.log(Object.keys(out).join(', '), 'written');
