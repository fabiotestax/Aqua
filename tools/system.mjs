// Aqua as a system: one style sheet, a handful of parts, one rule for joining them.
// A first prototype (8 December 2026) to judge the direction before it goes into the Studio:
// every letter here is assembled from the same parts, at any stem, so the same decisions repeat
// across letters and weights.
//
//   node tools/system.mjs [letters]          build, print points per letter
//   PROOF=1 node tools/system.mjs [letters]  and render /tmp/system.svg (Aqua now | from the system)
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const E = require('../aqua/engine.js');
const K = E.KIT;

// ── the style sheet: everything that is Aqua, in one place ──
// Measured from the approved letters. The silhouette of a letter does not move with the weight:
// the ink grows inward, from the outside edge.
const STYLE = {
  xh: 521, asc: 751, cap: 715, desc: -230, ov: 7,    // lines
  W: 379,                                            // the o, n, u, b, d, p width
  thin: 0.72,                                        // horizontals: 0.72 of the stem, times the contrast
  slant: 0.34,                                       // every cut
  foot: 0.30,                                        // a stem's foot corners, in stems
  cutR: [0.55, 0.28],                                // a slanted cut's low and high corners, in stems
  bowlRy: 0.32,                                      // a bowl's outer corner, of its height
  counterR: 0.40,                                    // a counter's corner, of its width
  archGrow: 0.48,                                    // an arch's outer round = its counter's + this of a horizontal
  join: 0.39,                                        // how strokes meet: the water's tension (fillet 0.22 s)
  dot: 0.61, dotGap: 58,                             // the dot's radius in stems, its gap over the x-height
};
const th = s => STYLE.thin * s * K.contrastK(s);

// ── path helpers: every shape keeps the same points at every stem ──
const k = 0.5523, f = v => +v.toFixed(2);
const C = (a, b, c) => `C${f(a[0])} ${f(a[1])} ${f(b[0])} ${f(b[1])} ${f(c[0])} ${f(c[1])}`;
const lineC = (a, b) => C([a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3], [a[0] + 2 * (b[0] - a[0]) / 3, a[1] + 2 * (b[1] - a[1]) / 3], b);
// a box with elliptic corners [rx, ry] at bottom-left, bottom-right, top-right, top-left
function rr(x0, y0, x1, y1, c) {
  const [bl, br, tr, tl] = c;
  const P = [];
  let d = `M${f(x0 + bl[0])} ${f(y0)}`, cur = [x0 + bl[0], y0];
  const L = p => { d += lineC(cur, p); cur = p; };
  const A = (p, h1, h2) => { d += C(h1, h2, p); cur = p; };
  L([x1 - br[0], y0]); A([x1, y0 + br[1]], [x1 - br[0] * (1 - k), y0], [x1, y0 + br[1] * (1 - k)]);
  L([x1, y1 - tr[1]]); A([x1 - tr[0], y1], [x1, y1 - tr[1] * (1 - k)], [x1 - tr[0] * (1 - k), y1]);
  L([x0 + tl[0], y1]); A([x0, y1 - tl[1]], [x0 + tl[0] * (1 - k), y1], [x0, y1 - tl[1] * (1 - k)]);
  L([x0, y0 + bl[1]]); A([x0 + bl[0], y0], [x0, y0 + bl[1] * (1 - k)], [x0 + bl[0] * (1 - k), y0]);
  return d + 'Z';
}
const rot = (d, cx, cy) => K.flipPath(d, 2 * cx, 2 * cy);          // turned half round
const mirror = (d, cx) => K.windNonzero(K.flipPath(d, 2 * cx, null));

// ── the parts ──
const P = {
  // a stem from y0 to y1; its ends: 'cut' (the slanted cut), 'flat', 'round', 'foot', 'none'
  stem(s, x, y0, y1, top = 'cut', bot = 'foot') {
    const sl = STYLE.slant * s, [rLo, rHi] = STYLE.cutR.map(v => v * s);
    const T = { cut: [[x + s, y1], [x, y1 - sl], rHi, rLo], flat: [[x + s, y1], [x, y1], 0.3 * s, 0.3 * s],
                round: [[x + s, y1], [x, y1], 0.5 * s, 0.5 * s], none: [[x + s, y1], [x, y1], 1, 1] }[top];
    const B = { cut: [[x, y0 + sl], [x + s, y0], rLo, rHi], foot: [[x, y0], [x + s, y0], STYLE.foot * s, STYLE.foot * s],
                flat: [[x, y0], [x + s, y0], 0.3 * s, 0.3 * s], round: [[x, y0], [x + s, y0], 0.5 * s, 0.5 * s], none: [[x, y0], [x + s, y0], 1, 1] }[bot];
    return K.poly([B[0], B[1], T[0], T[1]], [B[2], B[3], T[2], T[3]]);
  },
  // a closed bowl: the o's outside (elliptic corners) and its counter (round corners)
  bowl(s, x0, y0, x1, y1, o = {}) {
    const w = x1 - x0, h = y1 - y0, rx = w / 2, ry = Math.min(rx, (o.ry || STYLE.bowlRy) * h);
    const t = th(s), cw = w - 2 * s, ch = h - 2 * t, rc = Math.min((o.cr || STYLE.counterR) * cw, 0.5 * ch);
    return rr(x0, y0, x1, y1, [[rx, ry], [rx, ry], [rx, ry], [rx, ry]]) +
           rr(x0 + s, y0 + t, x1 - s, y1 - t, [[rc, rc], [rc, rc], [rc, rc], [rc, rc]]);
  },
  // the arch over two stems (n, h, m): a horizontal on top, its counter a half round, its outer
  // right a round a little wider than the counter's; it rises out of the left stem's cut
  arch(s, x0, x1, yTop, yb) {
    const t = th(s), cw = x1 - x0 - 2 * s, rc = cw / 2, R = rc + STYLE.archGrow * t, xl = x0 + 0.62 * s;
    return K.poly([[xl, yb], [x0 + s, yb], [x0 + s, yTop - t], [x1 - s, yTop - t], [x1 - s, yb], [x1, yb], [x1, yTop], [xl, yTop]],
                  [0, 0, rc, rc, 0, 0, R, 0.9 * s]);
  },
  // the cup under two stems (u, y): the bowl's bottom, round outside and in
  cup(s, x0, x1, yb, yTop) {
    const t = th(s), w = x1 - x0, cw = w - 2 * s;
    return K.poly([[x0, yTop], [x0, yb], [x1, yb], [x1, yTop], [x1 - s, yTop], [x1 - s, yb + t], [x0 + s, yb + t], [x0 + s, yTop]],
                  [0, w / 2, w / 2, 0, 0, cw / 2, cw / 2, 0]);
  },
  // the tail: a stem's end carried round below the baseline into a flat end (y, j, g)
  tail(s, xr, yJ, xT) {
    const t = th(s), D = STYLE.desc, rr2 = 0.3 * t, cx = xT + 0.08 * (xr - xT), rx = xr - cx, ry = yJ - D;
    let d = `M${f(xr)} ${f(yJ + 60)}`;
    let cur = [xr, yJ + 60];
    const L = p => { d += lineC(cur, p); cur = p; };
    L([xr, yJ]);
    d += C([xr, yJ - ry * k], [cx + rx * k, D], [cx, D]); cur = [cx, D];
    L([xT + rr2, D]); d += C([xT + rr2 * (1 - k), D], [xT, D + rr2 * (1 - k)], [xT, D + rr2]); cur = [xT, D + rr2];
    L([xT, D + t - rr2]); d += C([xT, D + t - rr2 * (1 - k)], [xT + rr2 * (1 - k), D + t], [xT + rr2, D + t]); cur = [xT + rr2, D + t];
    L([cx, D + t]);
    const irx = rx - s, iry = ry - t;
    d += C([cx + irx * k, D + t], [xr - s, yJ - iry * k], [xr - s, yJ]); cur = [xr - s, yJ];
    L([xr - s, yJ + 60]); L([xr, yJ + 60]);
    return d + 'Z';
  },
  dot(s, cx, cy) { const r = STYLE.dot * s; return rr(cx - r, cy - r, cx + r, cy + r, [[r, r], [r, r], [r, r], [r, r]]); },
  // a diagonal stroke between two horizontal lines, cut flat on both, the x's width across
  diag(s, xTop, xBot, yTop, yBot, o = {}) {
    const w = (o.w || 0.92) * s, r = 0.22 * s;
    return '~' + K.poly([[xBot, yBot], [xBot + w, yBot], [xTop + w, yTop], [xTop, yTop]], [o.rb == null ? r : o.rb, o.rb == null ? r : o.rb, r, r]);
  },
  bar(s, x0, x1, y, o = {}) { const t = th(s) * (o.w || 1), r = 0.3 * t; return '~' + K.poly([[x0, y - t / 2], [x1, y - t / 2], [x1, y + t / 2], [x0, y + t / 2]], [r, r, r, r]); },
};

// the c's ring, closed by a bar: the e (the c is the opening part)
// e: the approved c's own outline, closed. Its upper terminal is replaced by the right wall
// carried down to a bar; the eye is the c's inner top, closed on the bar with rounded corners.
// Same ring, same lower terminal, same point count at every weight.
function eC(s, o = {}) {
  const seg = E.outline('c', s).split(/(?=[MCLZ])/).map(t => t.trim());
  const nums = t => t.slice(1).trim().split(/\s+/).map(Number);
  const W = 379, xl = nums(seg[13])[4], xr = nums(seg[17])[4];
  const th = 0.72 * s * K.contrastK(s) * (o.barW || 1), mid = o.mid || 268;
  const dy = o.slant ? STYLE.slant * (W - xl) / 2 : 0;
  const yL = mid - th / 2 - dy, yR = mid - th / 2 + dy, tL = yL + th, tR = yR + th;
  const rb = 0.30 * th, rE = Math.min(o.rE || 0.40 * s, 0.45 * (nums(seg[14])[5] - tL));
  const ln = (a, b) => { const k = 1 / 3; return `C${a[0] + (b[0] - a[0]) * k} ${a[1] + (b[1] - a[1]) * k} ${a[0] + (b[0] - a[0]) * 2 * k} ${a[1] + (b[1] - a[1]) * 2 * k} ${b[0]} ${b[1]}`; };
  const rnd = (p, d1, d2, r) => { const [A, B] = K.corner(p, d1, d2, r), h = A.hx;
    return { a: A.p, b: B.p, c: `C${A.p[0] + d1[0] * h} ${A.p[1] + d1[1] * h} ${B.p[0] - d2[0] * h} ${B.p[1] - d2[1] * h} ${B.p[0]} ${B.p[1]}` }; };
  const bd = K.nrm([W - xl, yR - yL]), nb = [-bd[0], -bd[1]];
  const c1 = rnd([W, yR], bd, K.TV, rb), c2 = rnd([xl, yL], K.TVd, bd, rb);
  const e1 = seg[1].split(/\s+/).slice(-2).map(Number);
  const outer = `M${c1.b[0]} ${c1.b[1]}` + ln(c1.b, e1) + seg.slice(2, 14).join('') + ln(nums(seg[13]).slice(4), c2.a) + c2.c + ln(c2.b, c1.a) + c1.c + 'Z';
  const top14 = nums(seg[14]).slice(4);
  const c3 = rnd([xr, tR], K.TVd, nb, rE), c4 = rnd([xl, tL], nb, K.TV, rE);
  const eye = `M${c4.b[0]} ${c4.b[1]}` + ln(c4.b, top14) + seg.slice(15, 18).join('') + ln(nums(seg[17]).slice(4), c3.a) + c3.c + ln(c3.b, c4.a) + c4.c + 'Z';
  return outer + eye;
}

// ── the letters, as recipes of parts ──
const { W, xh, asc, desc, ov } = STYLE;
const R = {
  o: s => [P.bowl(s, 0, -ov, W, xh + ov)],
  n: s => [P.stem(s, 0, 0, xh), P.stem(s, W - s, 0, xh - 100, 'none'), P.arch(s, 0, W, xh + ov, 250)],
  h: s => [P.stem(s, 0, 0, asc), P.stem(s, W - s, 0, xh - 100, 'none'), P.arch(s, 0, W, xh + ov, 250)],
  m: s => { const Wm = 554, mid = (Wm - s) / 2 + s * 0.0, x2 = 224 + (106 - s) * 0;  // the second stem keeps its outside edge
    return [P.stem(s, 0, 0, xh), P.stem(s, 224, 0, xh - 100, 'none'), P.stem(s, Wm - s, 0, xh - 100, 'none'),
            P.arch(s, 0, 224 + s, xh + ov, 250), P.arch(s, 224, Wm, xh + ov, 250)]; },
  u: s => [P.stem(s, 0, 380, xh), P.stem(s, W - s, 380, xh), P.cup(s, 0, W, -ov, 400)],
  b: s => [P.stem(s, 0, -ov, asc, 'cut', 'foot'), P.bowl(s, 0, -ov, W, xh + ov)],
  d: s => [P.bowl(s, 0, -ov, W, xh + ov), P.stem(s, W - s, -ov, asc - 10, 'round', 'foot')],
  p: s => [P.stem(s, 0, desc + 10, xh + ov, 'flat', 'cut'), P.bowl(s, 0, -ov, W, xh + ov)],
  q: s => [P.bowl(s, 0, -ov, W, xh + ov), P.stem(s, W - s, desc + 10, xh + ov, 'flat', 'cut')],
  l: s => [P.stem(s, 0, 0, asc)],
  i: s => [P.stem(s, 0, 0, xh), P.dot(s, s / 2, xh + STYLE.dotGap + STYLE.dot * s)],
  j: s => [P.stem(s, 96, -60, xh, 'cut', 'none'), P.tail(s, 96 + s, -60, 0), P.dot(s, 96 + s / 2, xh + STYLE.dotGap + STYLE.dot * s)],
  y: s => [P.stem(s, 0, 380, xh), P.stem(s, W - s, -60, xh, 'cut', 'none'), P.cup(s, 0, W, -ov, 400), P.tail(s, W, -60, 0.42 * W)],
  x: s => [P.diag(s, 0, 340 - 0.92 * s, xh, 0), P.diag(s, 340 - 0.92 * s, 0, xh, 0)],
  v: s => [P.diag(s, 0, 170 - 0.46 * s, xh, 0, { rb: 0.5 * s }), P.diag(s, 340 - 0.92 * s, 170 - 0.46 * s, xh, 0, { rb: 0.5 * s })],
  w: s => { const a = 0.92 * s; return [P.diag(s, 0, 140 - a / 2, xh, 0, { rb: 0.5 * s }), P.diag(s, 277 - a / 2, 140 - a / 2, xh * 0.8, 0, { rb: 0.5 * s }),
                                        P.diag(s, 277 - a / 2, 414 - a / 2, xh * 0.8, 0, { rb: 0.5 * s }), P.diag(s, 554 - a, 414 - a / 2, xh, 0, { rb: 0.5 * s })]; },
  z: s => [P.bar(s, 0, 330, xh - th(s) / 2), P.bar(s, 0, 330, th(s) / 2), P.diag(s, 330 - 0.92 * s * 1.15, 0, xh - th(s) * 0.6, th(s) * 0.6, { w: 1.15 })],
  k: s => { const w = 0.92 * s, a0 = [s * 0.5, 0.36 * xh], a1 = [360 - w, xh], m = [(a0[0] + a1[0]) / 2 + w / 2, (a0[1] + a1[1]) / 2];
    return [P.stem(s, 0, 0, asc), P.diag(s, a1[0], a0[0], a1[1], a0[1]), P.diag(s, m[0] - w / 2, 372 - w, m[1], 0)]; },
  e: s => [eC(s, { mid: 285, rE: 0.55 * s })],
  // the g from the system: a smaller bowl, a short link and a lower bowl lying down
  g: s => [P.bowl(s, 40, 200, W - 40, xh + ov), P.stem(s, 50, 60, 280, 'none', 'none'), P.bowl(s, -10, desc, W + 10, 90, { ry: 0.5 })],
  // the g as the q with the y's tail: one bowl, one stem, one tail
  'g.2': s => [P.bowl(s, 0, -ov, W, xh + ov), P.stem(s, W - s, -60, xh, 'flat', 'none'), P.tail(s, W, -60, 0.42 * W)],
};

// ── the join: every part melts into the next by the same rule ──
function compose(parts, extra = {}) {
  const soft = d => d.startsWith('~'), cl = d => d.replace(/^~/, '');
  const shapes = parts.map(fn => ({ type: 'glyph', nonzero: false, hard: !soft(fn(80)), light: cl(fn(53)), regular: cl(fn(78)), black: cl(fn(106)), grow: 0 }));
  const m = { drops: [], pours: extra.pours || [], shapes, cuts: [], tension: extra.tension == null ? STYLE.join : extra.tension, construct: true };
  const r = E.waterInterpret(m, { neat: 0.5, tol: 1 });
  if (!r.ok) return { ok: false, why: r.why };
  const sm = process.env.NOSMOOTH ? null : E.smoothPair(null, { black: r.black, light: r.light, smooth: extra.smooth || 0.15, grid: 2 });
  const wn = K.windNonzero, loops = d => d.split('Z').filter(x => x.length > 120).length;
  if (sm && loops(sm.black) !== loops(r.black)) return { ok: true, black: wn(r.black), light: wn(r.light), points: r.points };
  return sm ? { ok: true, black: wn(sm.black), light: wn(sm.light), points: sm.points } : { ok: true, black: wn(r.black), light: wn(r.light) };
}

// the g, after the original: two oval bowls and a liquid neck poured down the left between them,
// melted in (not joined plainly), so the neck is water and the bowls are Aqua's
const neck = (pts) => [{ pts: pts.map(([x, y, w]) => ({ x, y, w })) }];
R['g.3'] = Object.assign(s => ['~' + P.bowl(s, 64, 220, 436, xh + ov, { ry: 0.5, cr: 0.5 }), '~' + P.bowl(s, 52, -174, 468, 97, { ry: 0.5, cr: 0.5 })],
  { pours: neck([[205, 233, 0.5], [118, 208, 0.82], [82, 152, 0.9], [116, 104, 0.82], [205, 84, 0.5]]), tension: 0.62, smooth: 0.35 });
R['g.4'] = Object.assign(s => ['~' + P.bowl(s, 70, 220, 430, xh + ov), '~' + P.bowl(s, 52, -174, 468, 97, { ry: 0.5 })],
  { pours: neck([[205, 233, 0.5], [118, 208, 0.82], [82, 152, 0.9], [116, 104, 0.82], [205, 84, 0.5]]), tension: 0.62, smooth: 0.35 });
const want = process.argv[2] ? Object.keys(R).filter(c => process.argv[2].includes(c[0])) : Object.keys(R);
const out = {};
for (const ch of want) {
  const fn = R[ch]; let r;
  try { r = compose([0, 1, 2, 3, 4, 5].map(i => s => fn(s)[i]).slice(0, fn(80).length), { pours: fn.pours, tension: fn.tension, smooth: fn.smooth }); } catch (e) { r = { ok: false, why: e.message }; }
  console.log(ch.padEnd(4), r.ok ? `ok · ${r.points || '?'} points` : 'FAILED ' + r.why);
  if (r.ok) out[ch] = r;
}
fs.writeFileSync('/tmp/system.json', JSON.stringify(out));
if (process.env.PROOF) {
  const sc = 0.2, colW = 140; let svg = '', y = 40;
  const rows = [['Aqua now', ch => E.outline(ch.split('.')[0], 106), ch => E.fillRule(ch.split('.')[0])], ['from the system', ch => out[ch].black, () => 'nonzero'],
                ['Aqua now', ch => E.outline(ch.split('.')[0], 53), ch => E.fillRule(ch.split('.')[0])], ['from the system', ch => out[ch].light, () => 'nonzero']];
  const keys = Object.keys(out);
  rows.forEach(([label, get, fr], ri) => {
    svg += `<text x="20" y="${y + 120}" font-size="13" font-family="Helvetica" fill="#888">${label}${ri < 2 ? ' · Black' : ' · Light'}</text>`;
    keys.forEach((ch, i) => { const g = ri % 2 ? '#111' : '#9a9aa0';
      svg += `<g transform="translate(${170 + i * colW},${y + 160}) scale(${sc},-${sc})"><path d="${get(ch)}" fill-rule="${fr(ch)}" fill="${g}"/></g>`; });
    y += ri % 2 ? 260 : 210;
  });
  keys.forEach((ch, i) => { svg += `<text x="${170 + i * colW}" y="28" font-size="13" font-family="Helvetica" fill="#666">${ch}</text>`; });
  fs.writeFileSync('/tmp/system.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${200 + keys.length * colW}" height="${y + 20}"><rect width="100%" height="100%" fill="#f4f4f5"/>${svg}</svg>`);
}
