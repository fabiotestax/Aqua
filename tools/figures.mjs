// S and the figures 3 4 5 6 7 8, drawn in the manner Fabio approved for the s and the 3
// (8 December 2026): centreline strokes on true ellipse arcs and straight lines, the family's
// contrast (full stem standing up, 0.72 of it lying down), round ends, a free start that swells
// a little and a tail that thins, necks pinched where two bowls meet. Strokes that meet overlap
// and are joined by plain union, then fitted to the same points at every weight.
//
// One style sheet below; every figure shares its bowls: the 3, 5 and 6 sit on the same lower
// bowl, the 3 and 8 on the same upper one.
//
//   node tools/figures.mjs [chars]       build, write /tmp/figures.json, proof in /tmp/figures.svg
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const E = require('../aqua/engine.js');
const K = E.KIT;
const nrm = K.nrm;

const F = {
  W: 380, top: 715, ov: 8,
  upper: { cx: 190, cy: 548, a: 140, b: 164 },     // the upper bowl (3, 8): centre, half-width, half-height (outside)
  lower: { cx: 190, cy: 196, a: 190, b: 204 },     // the lower bowl (3, 5, 6, 8)
  start: 0.16, tail: -0.30,                         // a free start swells, a tail thins
  pinch: 0.30,                                      // a neck thins this much
};
const th = s => 0.72 * s * K.contrastK(s);
const law = s => n => th(s) + (s - th(s)) * Math.abs(n[0]);

// nodes along an ellipse (angles in degrees, either direction), with circular-arc handles
function arc(cx, cy, rx, ry, a0, a1, step = 45) {
  const n = Math.max(1, Math.round(Math.abs(a1 - a0) / step)), d = (a1 - a0) / n * Math.PI / 180;
  const h = Math.abs(4 / 3 * Math.tan(d / 4) / (2 * Math.sin(Math.abs(d) / 2))), sg = Math.sign(a1 - a0), out = [];
  for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
    out.push({ p: [cx + rx * Math.cos(a), cy + ry * Math.sin(a)], t: nrm([-rx * Math.sin(a) * sg, ry * Math.cos(a) * sg]), h0: h, h1: h }); }
  return out;
}
const node = (x, y, tx, ty, h = 0.4) => ({ p: [x, y], t: nrm([tx, ty]), h0: h, h1: h });
// a bowl's centreline, from its outside measures: the stroke sits inside the outline
const mid = (B, s) => ({ cx: B.cx, cy: B.cy, rx: B.a - s / 2, ry: B.b - th(s) / 2 });
// the width along a stroke: the law, a swelling start / thinning tail, and pinches at given u
function width(s, o = {}) {
  return (u, n) => {
    let w = law(s)(n);
    if (o.e0) w *= 1 + o.e0 * Math.max(0, 1 - u / 0.14) ** 2;
    if (o.e1) w *= 1 + o.e1 * Math.max(0, 1 - (1 - u) / 0.18);
    for (const p of o.pinch || []) w *= 1 - (o.pinchK || F.pinch) * Math.exp(-Math.pow((u - p) / (o.pinchW || 0.06), 2));
    return w;
  };
}
const stroke = (s, nodes, o) => K.strokeRound(nodes, width(s, o));
const join = (nodesA, nodesB) => [...nodesA, ...nodesB.slice(1)];

const G = {
  // 8: the upper bowl on the lower one, each a closed ring; where they meet the neck is pinched
  // by the overlap itself. The upper ring sits a little right of centre, as a drawn 8 does.
  '8': s => { const U = mid({ ...F.upper, cx: 194, a: 146, b: 170, cy: 545 }, s), L = mid(F.lower, s);
    return [stroke(s, arc(U.cx, U.cy, U.rx, U.ry, 270, 630, 45)), stroke(s, arc(L.cx, L.cy, L.rx, L.ry, 90, 450, 45))]; },
  // 3: a round start at the upper left, over the upper bowl to a pinched neck, round the lower
  // bowl to a thin tail at the lower left
  '3': s => { const U = mid(F.upper, s), L = mid(F.lower, s), yN = (U.cy - U.ry + L.cy + L.ry) / 2 + 4, xN = U.cx - 34;
    const up = [...arc(U.cx, U.cy, U.rx, U.ry, 160, -50, 42), node(xN, yN, -1, -0.12, 0.42)];
    const lo = [node(xN, yN, 1, -0.12, 0.42), ...arc(L.cx, L.cy, L.rx, L.ry, 58, -158, 43)];
    return [stroke(s, up, { e0: F.start }), stroke(s, lo, { e1: F.tail })]; },
  // 5: a flat top stroke from a round start at the right, a short stem down the left, the lower
  // bowl from its upper left round to a thin tail at the lower left (the 3's bowl)
  '5': s => { const L = mid(F.lower, s), x0 = 46 + s / 2, yT = F.top - th(s) / 2;
    const bar = stroke(s, [node(F.W - 28 - s / 2, yT, -1, 0), node(x0, yT, -1, 0)], { e0: F.start });
    // the stem stands on the bowl's start: two round ends meeting, as the 3's neck does
    const B5 = { cx: L.cx, cy: L.cy + 14, rx: L.rx, ry: L.ry - 14 }, st = 150 * Math.PI / 180;
    const p0 = [B5.cx + B5.rx * Math.cos(st), B5.cy + B5.ry * Math.sin(st)];
    const stem = stroke(s, [node(x0, F.top - s / 2, 0, -1), node(p0[0], p0[1], (p0[0] - x0) / 300, -1)]);
    const bowl = stroke(s, arc(B5.cx, B5.cy, B5.rx, B5.ry, 150, -158, 44), { e1: F.tail });
    return [bar, stem, bowl]; },
  // 6: the lower bowl closed, and from its left side a stroke rising and turning right over the
  // top to a round start, as the 3 begins
  '6': s => { const L = mid({ ...F.lower, b: 214, cy: 206 }, s), hk = mid({ cx: 190, cy: 470, a: 190, b: 245 }, s);   // the hook shares the ring's left side, so they meet without a bump
    const ring = stroke(s, arc(L.cx, L.cy, L.rx, L.ry, 90, 450, 45));
    const hook = stroke(s, [...arc(hk.cx, hk.cy, hk.rx, hk.ry, 40, 180, 35), node(hk.cx - hk.rx, L.cy, 0, -1)], { e0: F.start });
    return [ring, hook]; },
  // 7: a flat top from a round start at the left, and a long stroke falling from its right end,
  // straight at first and easing upright toward the baseline, ending round
  '7': s => { const yT = F.top - th(s) / 2, xR = F.W - s / 2 - 6;
    const bar = stroke(s, [node(24 + s / 2, yT, 1, 0), node(xR, yT, 1, 0)], { e0: F.start });
    const fall = stroke(s, [node(xR, yT + 10, -0.38, -1), node(150, 0 + s / 2, -0.12, -1, 0.45)], { e1: F.tail * 0.5 });
    return [bar, fall]; },
  // 4: an upright stem, a diagonal from its top down to the bar, and the bar through the stem,
  // ending round at the right
  '4': s => { const xS = 262, yB = 196, xL = 22 + s / 2, yT = F.top - s / 2;
    const stem = stroke(s, [node(xS, yT, 0, -1), node(xS, s / 2, 0, -1)]);
    const dd = nrm([xL - (xS - 0.2 * s), yB - yT]), bis = nrm([dd[0] + 1, dd[1]]);
    // one stroke: down the diagonal, a tight round turn, along the bar to a round end at the right
    const zig = stroke(s, [{ p: [xS - 0.2 * s, yT], t: dd, h0: 0.4, h1: 0.4 }, { p: [xL + 6, yB + 4], t: bis, h0: 0.12, h1: 0.12 }, node(F.W - 14 - s / 2, yB, 1, 0, 0.4)]);
    return [stem, zig]; },
  // S: the s's construction at the cap height, wider: two bowls in one stroke, the upper one
  // smaller, a round start at the upper right, a thin tail at the lower left, the spine pinched
  'S': s => { const U = mid({ cx: 222, cy: 540, a: 186, b: 182 }, s), L = mid({ cx: 228, cy: 182, a: 214, b: 190 }, s);
    const up = arc(U.cx, U.cy, U.rx, U.ry, 10, 225, 43);
    const lo = arc(L.cx, L.cy, L.rx, L.ry, 45, -200, 49);
    return [stroke(s, [...up, ...lo], { e0: F.start + 0.06, e1: F.tail, pinch: [0.5], pinchK: 0.14, pinchW: 0.12 })]; },
};

// join the strokes (plain union, by winding) and fit both weights to one set of points
function build(ch) {
  const fn = G[ch];
  if (process.env.RAW) { const b = fn(106).join(''), l = fn(53).join(''); return { ok: true, black: b, light: l, points: 'raw' }; }
  // strokes keep their overlaps (they fill by winding, as the engine's figures do); each is
  // fitted to the same points at both weights
  const Bs = fn(106), Ls = fn(53); let black = '', light = '', points = 0;
  for (let i = 0; i < Bs.length; i++) {
    let r = null;
    try { r = E.smoothPair(null, { black: Bs[i], light: Ls[i], smooth: 0.12, grid: 1 }); } catch (e) { r = null; }
    if (!r) { const o = { tol: 1.0, corner: 60, span: 6 }, b = E.simplifyPath(Bs[i], o), l = E.simplifyPath(Ls[i], o, b.plan); r = { black: b.d, light: l.d, points: 0 }; }
    black += r.black; light += r.light; points += r.points || 0;
  }
  return { ok: true, black, light, points };
}

const want = process.argv[2] ? [...process.argv[2]] : Object.keys(G);
const res = {};
for (const ch of want) { let r; try { r = build(ch); } catch (e) { r = { ok: false, why: e.message }; }
  console.log(ch, r.ok ? `ok · ${r.points} points` : 'FAILED ' + r.why); if (r.ok) res[ch] = r; }
const prev = (() => { try { return JSON.parse(fs.readFileSync('/tmp/figures.json', 'utf8')); } catch { return {}; } })();
if (!process.env.RAW) fs.writeFileSync('/tmp/figures.json', JSON.stringify(Object.assign(prev, res)));
// proof: now (grey) and new (black) at Black and Light
const keys = Object.keys(res), sc = 0.2, cw = 150; let svg = '';
keys.forEach((ch, i) => {
  const x = 30 + i * cw * 2;
  svg += `<text x="${x}" y="24" font-family="Helvetica" font-size="14" fill="#666">${ch}</text>`;
  [[106, 0], [53, 1]].forEach(([s, row]) => {
    const y = 190 + row * 200;
    svg += `<g transform="translate(${x},${y}) scale(${sc},-${sc})"><path d="${E.outline(ch, s)}" fill="#a5a5aa" fill-rule="${E.fillRule(ch)}"/></g>`;
    svg += `<g transform="translate(${x + cw},${y}) scale(${sc},-${sc})"><path d="${s === 106 ? res[ch].black : res[ch].light}" fill="#1d1d1f"/></g>`;
  });
});
fs.writeFileSync(process.env.RAW ? '/tmp/figures-raw.svg' : '/tmp/figures.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${60 + keys.length * cw * 2}" height="420"><rect width="100%" height="100%" fill="#f6f6f7"/>${svg}</svg>`);
