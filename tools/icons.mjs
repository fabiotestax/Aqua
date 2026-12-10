// Aqua's icons: pictures in the font, typed by a shortcut (:home: → the house), built on the same
// grid as the letters: rings of circles and the straight lines between them, nothing else. Every
// icon is a line drawing with the letters' stroke (1.05 stems) and its rounds from the same set;
// the water is in the details: drops, soft tips, small rounds where one part meets another.
// Each icon is drawn at Light, Regular and Black with the same arcs, so the weight axis works.
//   node tools/icons.mjs        → aqua/icons.js (the engine's ICON_SOURCE) and /tmp/icons.svg
import fs from 'fs';
import { belt } from './grid.mjs';
import { Ln, off, X } from './gridset.mjs';
const CAP = 715;

// ── helpers ──
// the circle at each corner of a polygon (ink on the left), tangent to both its edges
const corners = (V, R) => V.map((v, i) => { const n = V.length, a = V[(i + n - 1) % n], b = V[(i + 1) % n], e1 = Ln(a, v), e2 = Ln(v, b);
  const turn = e1.u[0] * e2.u[1] - e1.u[1] * e2.u[0], sg = turn > 0 ? 1 : -1, c = X(off(e1, sg * R[i]), off(e2, sg * R[i]));
  return { x: c[0], y: c[1], r: R[i], cut: turn < 0 }; });
// a polygon moved inward by t (every edge shifts to its left)
const inset = (V, t) => V.map((v, i) => { const n = V.length, a = V[(i + n - 1) % n], b = V[(i + 1) % n];
  return X(off(Ln(a, v), t), off(Ln(v, b), t)); });
// the hole of a ring: run the other way round (outside corners become inside ones)
const hole = ring => ring.slice().reverse().map(c => ({ ...c, cut: !c.cut }));
// a line drawing of a polygon: its outside, and its inside the same lines moved in by the stroke
const outlined = (V, R, t, rmin) => [corners(V, R), hole(corners(inset(V, t), R.map(r => Math.max(rmin, r - t))))];
// a ring of circles drawn as a line: the same centres, the inside rounds smaller by the stroke
const shrink = (ring, t, rmin) => hole(ring.map(c => ({ ...c, r: c.cut ? c.r + t : Math.max(rmin, c.r - t) })));
// a circle touching two others from outside, on the side of `side` (a point it should be near)
const touch = (A, B, r, side) => { const a = A.r + r, b = B.r + r, dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)), ux = dx / d, uy = dy / d;
  const p = [{ x: A.x + ux * x - uy * h, y: A.y + uy * x + ux * h }, { x: A.x + ux * x + uy * h, y: A.y + uy * x - ux * h }];
  const dd = q => (q.x - side[0]) ** 2 + (q.y - side[1]) ** 2; return dd(p[0]) < dd(p[1]) ? p[0] : p[1]; };
// a stroke along a polyline: round ends, the joints rounded outside and filleted inside
function stroke(P, t, rj = 0.3 * t) {
  const n = P.length, L = [], R = [];
  for (let i = 0; i < n - 1; i++) { const l = Ln(P[i], P[i + 1]); L.push(off(l, t / 2)); R.push(off(l, -t / 2)); }
  const V = [], rad = [], cap = 0.49 * t;
  const nrmv = (a, b) => { const d = [b[0] - a[0], b[1] - a[1]], s = Math.hypot(d[0], d[1]); return [d[0] / s, d[1] / s]; };
  const side = (pt, i, sg) => { const u = nrmv(P[i], P[i + 1]); return [pt[0] + sg * u[1] * t / 2, pt[1] - sg * u[0] * t / 2]; };
  V.push(side(P[0], 0, 1)); rad.push(cap);                                   // the right side, forward
  for (let i = 1; i < n - 1; i++) { V.push(X(R[i - 1], R[i])); const u1 = nrmv(P[i - 1], P[i]), u2 = nrmv(P[i], P[i + 1]); rad.push(u1[0] * u2[1] - u1[1] * u2[0] > 0 ? rj + t : rj); }
  V.push(side(P[n - 1], n - 2, 1)); rad.push(cap); V.push(side(P[n - 1], n - 2, -1)); rad.push(cap);
  for (let i = n - 2; i >= 1; i--) { V.push(X(L[i], L[i - 1])); const u1 = nrmv(P[i - 1], P[i]), u2 = nrmv(P[i], P[i + 1]); rad.push(u1[0] * u2[1] - u1[1] * u2[0] > 0 ? rj : rj + t); }
  V.push(side(P[0], 0, -1)); rad.push(cap);
  return corners(V, rad);
}
const circle = (x, y, r) => [{ x, y, r }, { x: x + 1e-3, y, r }];        // a full circle, as a ring of one round
// a tip's inside round, moved up its axis so the stroke keeps its width round the point
const tipInside = (tip, lobe, t, ri) => { const dx = Math.abs(lobe.x - tip.x), dy = lobe.y - tip.y, Ld = Math.hypot(dx, dy);
  const a = Math.atan2(dx, dy) + Math.asin(Math.max(-1, Math.min(1, (lobe.r - tip.r) / Ld)));
  return { x: tip.x, y: tip.y + (t - (tip.r - ri)) / Math.sin(a), r: ri }; };

// ── the icons; s is the stem; each returns { w, rings } ──
const I = {};
I.house = s => { const t = 1.05 * s, W = 760, eave = 400;
  const V = [[0, 0], [W, 0], [W, eave], [W / 2, CAP], [0, eave]], Ro = [0.55 * s, 0.55 * s, 1.0 * s, 2.2 * s, 1.0 * s];
  const In = inset(V, t), Ri = Ro.map(r => Math.max(0.12 * s, r - t));
  const fl = In[0][1], inner = corners([In[0], In[4], In[3], In[2], In[1]], [Ri[0], Ri[4], Ri[3], Ri[2], Ri[1]]);
  const rb = 92 - 0.30 * (s - 78), body = { x: W / 2, y: fl + 0.92 * rb, r: rb }, rt = Math.max(3, 0.10 * s);
  const tip = { x: W / 2, y: body.y + 2.05 * rb, r: rt }, rf = 0.50 * s, footY = fl + rf, dx = Math.sqrt((rb + rf) ** 2 - (footY - body.y) ** 2);
  const door = [{ x: W / 2 + dx, y: footY, r: rf, cut: true }, body, tip, body, { x: W / 2 - dx, y: footY, r: rf, cut: true }];
  return { w: W, rings: [corners(V, Ro), [...inner, ...door]] }; };

I.heart = s => { const t = 1.05 * s, W = 760, R = 192, cy = 505;
  const Lb = { x: R, y: cy, r: R }, Rb = { x: W - R, y: cy, r: R }, tip = { x: W / 2, y: 0.5 * s + 6, r: 0.5 * s };
  const cl = { ...touch(Lb, Rb, 0.45 * s, [W / 2, CAP]), r: 0.45 * s, cut: true };
  const out = [tip, Rb, cl, Lb];
  const ti = tipInside(tip, Rb, t, Math.max(3, 0.12 * s));
  const inn = [ti, { ...Rb, r: R - t }, { ...cl, r: cl.r + t }, { ...Lb, r: R - t }];
  return { w: W, rings: [out, hole(inn)] }; };

I.search = s => { const t = 1.05 * s, R = 262, c = [300, 425], a = -Math.PI / 4;
  const A = [c[0] + (R - t * 0.4) * Math.cos(a), c[1] + (R - t * 0.4) * Math.sin(a)], B = [700, 50], rc = 0.62 * t;
  return { w: 760, rings: [circle(c[0], c[1], R), hole(circle(c[0], c[1], R - t)), [{ x: A[0], y: A[1], r: rc }, { x: B[0], y: B[1], r: rc }]] }; };

I.mail = s => { const t = 1.05 * s, W = 760, y0 = 90, y1 = 625;
  const [o, h] = outlined([[0, y0], [W, y0], [W, y1], [0, y1]], [0.7 * s, 0.7 * s, 0.7 * s, 0.7 * s], t, 0.15 * s);
  const flap = stroke([[t * 0.55, y1 - t * 0.55], [W / 2, 300 + 0.4 * (s - 78)], [W - t * 0.55, y1 - t * 0.55]], 0.95 * t, 0.35 * s);
  return { w: W, rings: [o, h, flap] }; };

I.star = s => { const t = 1.05 * s, R = 380, c = [380, CAP - R], ri = 0.47 * R, V = [];
  for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? ri : R; V.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); }
  const Ro = V.map((_, k) => k % 2 ? 0.40 * s : 0.62 * s);
  return { w: 760, rings: outlined(V, Ro, t, 0.15 * s) }; };

I.check = s => ({ w: 760, rings: [stroke([[60, 380], [285, 130], [700, 610]], 1.3 * s, 0.3 * s)] });

I.user = s => { const t = 1.05 * s, W = 760, hr = 168, hc = [W / 2, CAP - hr];
  const [o, h] = outlined([[90, 0], [W - 90, 0], [W - 90, 300], [90, 300]], [0.5 * s, 0.5 * s, 255, 255], t, 0.15 * s);
  return { w: W, rings: [circle(hc[0], hc[1], hr), hole(circle(hc[0], hc[1], hr - t)), o, h] }; };

I.bell = s => { const t = 1.05 * s, W = 760, rim = 150;
  const V = [[30, rim], [W - 30, rim], [W - 150, rim + 150], [W - 165, 520], [W / 2, CAP], [165, 520], [150, rim + 150]];
  const Ro = [0.45 * s, 0.45 * s, 0.5 * s, 150, 175, 150, 0.5 * s];
  const [o, h] = outlined(V, Ro, t, 0.15 * s);
  const rd = 58, drop = [{ x: W / 2, y: 30 + rd * 0 + rd, r: rd }, { x: W / 2, y: rim + 0.3 * t, r: Math.max(3, 0.1 * s) }];   // the clapper: a drop hanging
  return { w: W, rings: [o, h, drop] }; };

I.pin = s => { const t = 1.05 * s, W = 760, R = 250, big = { x: W / 2, y: CAP - R, r: R }, tip = { x: W / 2, y: 0.4 * s, r: 0.4 * s };
  const ti = tipInside(tip, big, t, Math.max(3, 0.12 * s));
  return { w: W, rings: [[tip, big], hole([ti, { ...big, r: R - t }]), circle(big.x, big.y, 0.42 * (R - t))] }; };

I.cloud = s => { const t = 1.05 * s, W = 760, y0 = 110, rc = 118;
  const BL = { x: rc, y: y0 + rc, r: rc }, BR = { x: W - rc, y: y0 + rc, r: rc };
  const LL = { x: 215, y: 330, r: 150 }, TL = { x: 410, y: 420, r: 205 }, RL = { x: W - 150, y: 345, r: 140 };
  const d1 = { ...touch(TL, LL, 0.45 * s, [250, 600]), r: 0.45 * s, cut: true }, d2 = { ...touch(RL, TL, 0.45 * s, [560, 600]), r: 0.45 * s, cut: true };
  const out = [BL, BR, RL, d2, TL, d1, LL];
  return { w: W, rings: [out, shrink(out, t, 0.12 * s)] }; };

const ICONS = {
  house: { build: I.house, shortcut: ':home:', desc: 'A house: a line drawing on the grid; standing in it, a drop rising from the floor on two small rounds.' },
  heart: { build: I.heart, shortcut: ':heart:', desc: 'A heart: two round lobes, a soft cleft, and a point rounded like a drop.' },
  search: { build: I.search, shortcut: ':search:', desc: 'Search: a round lens and a handle with round ends.' },
  mail: { build: I.mail, shortcut: ':mail:', desc: 'Mail: an envelope, its flap one stroke folded at a round joint.' },
  star: { build: I.star, shortcut: ':star:', desc: 'A star: five points, every tip and every notch a round from the set.' },
  check: { build: I.check, shortcut: ':check:', desc: 'A tick: one stroke with round ends, rounded at its turn.' },
  user: { build: I.user, shortcut: ':user:', desc: 'A person: a round head and round-shouldered body, both line drawings.' },
  bell: { build: I.bell, shortcut: ':bell:', desc: 'A bell: a dome flaring to its rim; its clapper a drop.' },
  pin: { build: I.pin, shortcut: ':pin:', desc: 'A place pin: a drop standing on its point, with a round inside.' },
  cloud: { build: I.cloud, shortcut: ':cloud:', desc: 'A cloud: three rounds on a flat floor, the dips between them small inside rounds.' },
};

// draw every ring at every weight with the same number of arcs
function draw(build) {
  const W = [53, 78, 106], R = Object.fromEntries(W.map(s => [s, build(s)]));
  const counts = R[106].rings.map((ring, k) => { const per = W.map(s => { belt(R[s].rings[k]); return belt.counts; }); return per[0].map((_, i) => Math.max(...per.map(p => p[i]))); });
  const d = Object.fromEntries(W.map(s => [s, R[s].rings.map((ring, k) => belt(ring, counts[k])).join('')]));
  const n = x => (x.match(/-?\d*\.?\d+/g) || []).length;
  if (n(d[53]) !== n(d[106]) || n(d[78]) !== n(d[106])) throw new Error('the weights do not match');
  return { w: R[106].w, d };
}

const out = {}, proofs = {};
for (const [name, ic] of Object.entries(ICONS)) {
  const r = draw(ic.build); proofs[name] = r;
  out[name] = { shortcut: ic.shortcut, desc: ic.desc, w: r.w, black: r.d[106], light: r.d[53], regular: r.d[78] };
}
fs.writeFileSync(new URL('../aqua/icons.js', import.meta.url), `// Aqua's icons, written by tools/icons.mjs: pictures typed by a shortcut. Do not edit by hand.
const SOURCE = ${JSON.stringify(out)};
if (typeof module === 'object' && module.exports) module.exports = { SOURCE };
if (typeof globalThis !== 'undefined') globalThis.AQUA_ICONS = SOURCE;
`);
// proof: every icon at Light, Regular and Black
let svg = '', y = 0; const sc = 0.22;
for (const [lab, w] of [['Light', 53], ['Regular', 78], ['Black', 106]]) {
  y += 1000 * sc * 0.85; let x = 120;
  svg += `<text x="16" y="${y - 60}" font-family="sans-serif" font-size="15" fill="#999">${lab}</text>`;
  for (const [name, p] of Object.entries(proofs)) { svg += `<g transform="translate(${x},${y}) scale(${sc},${-sc})"><path d="${p.d[w]}" fill="#111" fill-rule="nonzero"/></g>`; x += p.w * sc + 34; }
  y += 30;
}
let x = 120; for (const name of Object.keys(proofs)) { svg += `<text x="${x}" y="${y + 6}" font-family="monospace" font-size="12" fill="#2a4fa0">${ICONS[name].shortcut}</text>`; x += proofs[name].w * sc + 34; }
fs.writeFileSync('/tmp/icons.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${x + 20}" height="${y + 30}"><rect width="100%" height="100%" fill="#fff"/>${svg}</svg>`);
console.log(Object.keys(out).join(', '), 'written');
