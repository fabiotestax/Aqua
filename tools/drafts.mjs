// Claude's drafts of the pending glyphs (8 December 2026, at Fabio's request: "build the pending
// glyphs as a type designer using the tool, so I can give you my feedback").
//
// Every draft is constructed, never traced: from the approved letters' own outlines and the
// engine's construction kit (the capitals' rules: corner radii 0.20 s at a top, 0.30 s at a
// foot, 0.22 s inside a join), set at the lowercase's heights and stems. Parts that meet are
// melted together in Built water, so every join gets the family's round neck and both weights
// come out with one point structure; the result is cleaned (points on extremes, on a 2-unit grid).
//
// Each draft lands beside its glyph as a variation (aqua/drafts.js, loaded by the Studio and
// the engine); Fabio picks it in "In text" or leaves it archived.
//
//   node tools/drafts.mjs            build every draft, write aqua/drafts.js
//   node tools/drafts.mjs kvz        only these
//   PROOF=out.png node tools/drafts.mjs kvz   and render a proof (current | draft, Black and Light)
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const E = require('../aqua/engine.js');
const K = E.KIT;
const XH = 521, ASC = 751, DESC = -230;

// ── how parts become one glyph ──
// a part is a function of the stem s giving an outline; the water unites them (Built: true
// circular fillets of radius s·(0.08 + 0.36·tension)) and interprets both weights together
function compose(parts, o = {}) {
  const shapes = parts.map(f => ({ type: 'glyph', nonzero: false, light: f(53), regular: f(78), black: f(106), grow: 0 }));
  if (shapes.length === 1 && !o.water) return finish(shapes[0].black, shapes[0].light, o);
  const m = { drops: [], pours: [], shapes, cuts: [], tension: o.tension == null ? 0.39 : o.tension, construct: true };
  const r = E.waterInterpret(m, { neat: 0.5, tol: 1 });
  if (!r.ok) return { ok: false, why: r.why };
  return finish(r.black, r.light, o);
}
function finish(black, light, o) {
  const sm = E.smoothPair(null, { black, light, smooth: o.smooth == null ? 0.2 : o.smooth, grid: 2 });
  return sm ? { ok: true, black: sm.black, light: sm.light, points: sm.points, dev: sm.dev } : { ok: true, black, light };
}

// ── construction helpers, in the kit's terms ──
const R = s => K.CAPR(s);                       // { t: 0.20 s, f: 0.30 s, j: 0.22 s }
const top = y => K.hline(y);
// a diagonal stroke from a flat cut on one line to a flat cut on another (the x's arms): the
// outer edge from a to b, the inner edge moved in by the stroke's width measured across
function diag(a, b, w) { const d = K.nrm([b[0] - a[0], b[1] - a[1]]); const L = K.line(a, d); return [L, K.offL(L, w)]; }

const { contour, corner, isect, nrm, cutTop, foot, flipPath, TV, TVd, THr, THl, SL, SLANT, contrastK } = K;
const neg = v => [-v[0], -v[1]];
// the x's own diagonal: from a top cut of width w at the left to the baseline at the right
const xDir = (W, w) => nrm([W - w, -XH]);

// k: the stem, and the x's right half laid against it. The arm and the leg run at the x's
// angle with the x's width, cut flat on the x-height and the baseline with the x's corners;
// their outer edges meet inside the stem, their inner edges at a crotch, as in the x.
function kX(s, o = {}) {
  const w = 0.92 * s, r = 0.22 * s, fr2 = 0.28 * s, asc = ASC;
  const dx = o.spread || 1;                                  // 1 = the x's angle exactly
  const dA0 = xDir(340, 0.92 * s);                          // the x's (down-right) at this stem
  const dUp = nrm([dA0[0] * dx, -dA0[1]]);                  // arm, going up-right
  const dDn = nrm([dA0[0] * dx, dA0[1]]);                   // leg, going down-right
  const V = [o.vx == null ? 0.55 * s : o.vx * s, (o.vy || 0.5) * XH];   // where the outer edges meet
  const tA = (XH - V[1]) / dUp[1], aL = [V[0] + dUp[0] * tA, XH];       // arm's left top corner
  const tL = (0 - V[1]) / dDn[1], lL = [V[0] + dDn[0] * tL, 0];         // leg's left foot corner
  const aR = [aL[0] + w, XH], lR = [lL[0] + w, 0];
  const crotch = isect(aR, dUp, lR, dDn);
  const P1 = isect([s, 0], TV, aL, dUp), P2 = isect([s, 0], TV, lL, dDn);
  return contour([
    { p: [s, asc - fr2], t: TVd },
    ...corner(P1, TVd, dUp, r),
    ...corner(aL, dUp, THr, r), ...corner(aR, THr, neg(dUp), r),
    ...corner(crotch, neg(dUp), dDn, r),
    ...corner(lR, dDn, THl, r), ...corner(lL, THl, neg(dDn), r),
    ...corner(P2, neg(dDn), TVd, r),
    ...foot(0, s),
    ...cutTop(0, s, asc)]);
}

// v: two strokes at the x's angle, cut flat on the x-height, meeting in a soft foot whose
// round is the family's bowl (0.5 of the stroke) instead of a point
function vX(s, o = {}) {
  const W = o.W || 340, w = 0.92 * s, r = 0.22 * s;
  const dR = nrm([(W / 2 - w / 2) * (o.lean || 1), -XH]);  // right-going down: left stroke
  const dL = [-dR[0], dR[1]];
  const A1 = [0, XH], A2 = [w, XH], B2 = [W - w, XH], B1 = [W, XH];
  const bot = isect(A1, dR, B1, dL), inner = isect(A2, dR, B2, dL);
  const rf = (o.foot || 0.55) * s;
  return contour([
    ...corner(A1, neg(dR), THr, r), ...corner(A2, THr, dR, r),
    ...corner(inner, dR, neg(dL), 0.22 * s),
    ...corner(B2, neg(dL), THr, r), ...corner(B1, THr, dL, r),
    ...corner(bot, dL, neg(dR), rf)]);
}

// v as the u's bottom: the two sides lean in and the bottom is the u's round
function vU(s) {
  const W = 360, w = s, k = contrastK(s), th = 0.72 * s * k, ov = 7, r = 0.22 * s;
  const inset = 0.16 * W;                                    // how far each side leans in
  const dl = nrm([inset, -XH]), dr = [-dl[0], dl[1]];
  const yb = -ov, R = (W - 2 * inset) / 2;
  const iy = yb + th, Ri = R - w;
  const cx = W / 2;
  return contour([
    ...corner([0, XH], neg(dl), THr, r), ...corner([w, XH], THr, dl, r),
    { p: [inset + w, iy + Ri], t: [0, -1] }, { p: [cx, iy], t: THr }, { p: [W - inset - w, iy + Ri], t: TV },
    ...corner([W - w, XH], neg(dr), THr, r), ...corner([W, XH], THr, dr, r),
    { p: [W - inset, yb + R], t: TVd }, { p: [cx, yb], t: THl }, { p: [inset, yb + R], t: TV }]);
}

// z: the x's diagonal between two bars, the bars at the family's horizontal weight, every
// corner the x's 0.22 s
function zX(s, o = {}) {
  const W = 330, k = contrastK(s), th = (o.bar || 0.72) * s * k, w = 0.92 * s, r = 0.22 * s, rb = 0.30 * th;
  const d = nrm([-(W - w), -(XH - 2 * th)]);                 // down-left
  const top1 = [W, XH - th], bot1 = [w, th];                 // the diagonal's right edge runs from under the top bar's right end
  const L = [W, XH - th], L2 = [W - w, XH - th];
  const yb = th, yt = XH - th;
  const a = isect(L, d, [0, yb], THr), b = isect(L2, d, [0, yt], THr);
  return contour([
    ...corner([0, 0], TVd, THr, rb), ...corner([W, 0], THr, TV, rb), ...corner([W, yb], TV, THl, rb),
    ...corner(a, THl, neg(d), o.join || r),
    ...corner([W, yt], neg(d), TV, o.join || r), ...corner([W, XH], TV, THl, rb), ...corner([0, XH], THl, TVd, rb), ...corner([0, yt], TVd, THr, rb),
    ...corner(b, THr, d, o.join || r),
    ...corner([0, yb], d, TVd, o.join || r)]);
}

// e: the approved c's own outline, closed. Its upper terminal is replaced by the right wall
// carried down to a bar; the eye is the c's inner top, closed on the bar with rounded corners.
// Same ring, same lower terminal, same point count at every weight.
function eC(s, o = {}) {
  const seg = E.outline('c', s).split(/(?=[MCLZ])/).map(t => t.trim());
  const nums = t => t.slice(1).trim().split(/\s+/).map(Number);
  const W = 379, xl = nums(seg[13])[4], xr = nums(seg[17])[4];
  const th = 0.72 * s * contrastK(s) * (o.barW || 1), mid = o.mid || 268;
  const dy = o.slant ? SLANT * (W - xl) / 2 : 0;
  const yL = mid - th / 2 - dy, yR = mid - th / 2 + dy, tL = yL + th, tR = yR + th;
  const rb = 0.30 * th, rE = Math.min(o.rE || 0.40 * s, 0.45 * (nums(seg[14])[5] - tL));
  const ln = (a, b) => { const k = 1 / 3; return `C${a[0] + (b[0] - a[0]) * k} ${a[1] + (b[1] - a[1]) * k} ${a[0] + (b[0] - a[0]) * 2 * k} ${a[1] + (b[1] - a[1]) * 2 * k} ${b[0]} ${b[1]}`; };
  const rnd = (p, d1, d2, r) => { const [A, B] = corner(p, d1, d2, r), h = A.hx;
    return { a: A.p, b: B.p, c: `C${A.p[0] + d1[0] * h} ${A.p[1] + d1[1] * h} ${B.p[0] - d2[0] * h} ${B.p[1] - d2[1] * h} ${B.p[0]} ${B.p[1]}` }; };
  const bd = nrm([W - xl, yR - yL]), nb = neg(bd);
  const c1 = rnd([W, yR], bd, TV, rb), c2 = rnd([xl, yL], TVd, bd, rb);
  const e1 = seg[1].split(/\s+/).slice(-2).map(Number);
  const outer = `M${c1.b[0]} ${c1.b[1]}` + ln(c1.b, e1) + seg.slice(2, 14).join('') + ln(nums(seg[13]).slice(4), c2.a) + c2.c + ln(c2.b, c1.a) + c1.c + 'Z';
  const top14 = nums(seg[14]).slice(4);
  const c3 = rnd([xr, tR], TVd, nb, rE), c4 = rnd([xl, tL], nb, TV, rE);
  const eye = `M${c4.b[0]} ${c4.b[1]}` + ln(c4.b, top14) + seg.slice(15, 18).join('') + ln(nums(seg[17]).slice(4), c3.a) + c3.c + ln(c3.b, c4.a) + c4.c + 'Z';
  return outer + eye;
}

// q: the d turned over, as the p is the b turned over: the o, a stem carried down to a round
// end, the soft foot of the d now a soft shoulder at the x-height
const qD = s => K.windNonzero(flipPath(E.outline('d', s), null, XH));

// a bowl: a rounded box with a rounded counter, corners [bottom-left, bottom-right, top-right, top-left]
function bowl(x0, y0, x1, y1, ro, cx0, cy0, cx1, cy1, rc) {
  return K.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], ro) +
         K.poly([[cx0, cy1], [cx1, cy1], [cx1, cy0], [cx0, cy0]], [rc, rc, rc, rc]);
}
// B: the capital stem with two rounded-box bowls, the lower one wider. Where they meet, the
// outline steps in with two equal rounds, an S-shaped waist (the water's join, but drawn).
// Rules from the capitals: stem 1.20 s, walls 1.03 s, top and bottom 0.76 s·k, middle bar
// 0.68 s·k, corners 0.20 s at the top, 0.30 s at the foot.
function bB(s, o = {}) {
  const CAP = 715, k = contrastK(s), st = 1.2 * s, wl = 1.03 * s, tb = 0.76 * s * k, mb = 0.68 * s * k;
  const yM = (o.mid || 0.47) * CAP, Wt = o.Wt || 360, Wb = o.Wb || 462, rw = 0.49 * (Wb - Wt);
  const outer = K.poly([[0, 0], [Wb, 0], [Wb, yM], [Wt, yM], [Wt, CAP], [0, CAP]],
                       [0.3 * s, Math.min(150, 0.45 * yM), rw, rw, Math.min(140, 0.45 * (CAP - yM)), 0.2 * s]);
  const cnt = (x0, y0, x1, y1, f) => { const r = Math.min(x1 - x0, y1 - y0) * f; return K.poly([[x0, y1], [x1, y1], [x1, y0], [x0, y0]], [r, r, r, r]); };
  return outer + cnt(st, yM + mb / 2, Wt - wl, CAP - tb, o.round || 0.5) + cnt(st, tb, Wb - wl, yM - mb / 2, o.round || 0.5);
}
// commas: the right quote set on the baseline (the period's height), or the period's own dot
// with a short tail poured from it
const periodTop = s => { const n = E.outline('.', s).match(/-?[\d.]+/g).map(Number); return Math.max(...n.filter((_, i) => i % 2)); };
const commaQ = s => K.shiftPath(E.outline('’', s), 0, periodTop(s) - 715);

const DRAFTS = {
  'k.1': { base: 'k', desc: 'the stem and the x’s right half: arm and leg at the x’s angle and width, cut flat like the x', build: () => compose([s => kX(s, { spread: 1.55 })]) },
  'k.2': { base: 'k', desc: 'as k.1, opened wider, joined a little lower', build: () => compose([s => kX(s, { spread: 1.9, vy: 0.45 })]) },
  'v.1': { base: 'v', desc: 'two strokes at the x’s angle, cut flat like the x, meeting in a soft round foot', build: () => compose([s => vX(s)]) },
  'v.2': { base: 'v', desc: 'as v.1 with a tight foot, nearly a point', build: () => compose([s => vX(s, { foot: 0.22 })]) },
  'z.1': { base: 'z', desc: 'the x’s diagonal between two bars at the family’s horizontal weight, the x’s corners', build: () => compose([s => zX(s)]) },
  'z.2': { base: 'z', desc: 'as z.1, with soft, liquid joins where the diagonal meets the bars', build: () => compose([s => zX(s, { join: 0.6 * s })]) },
  'e.1': { base: 'e', desc: 'the approved c\u2019s own ring closed: the right wall down to a level bar, the eye a small rounded counter', build: () => compose([s => eC(s, { mid: 285, rE: 0.55 * s })]) },
  'e.2': { base: 'e', desc: 'as e.1, the bar on the family\u2019s 0.34 slant, rising to the right', build: () => compose([s => eC(s, { mid: 280, slant: true, rE: 0.5 * s })]) },
  'B.1': { base: 'B', desc: 'the capital stem with two rounded-box bowls, the lower one wider, stepping in at the waist with two equal rounds', build: () => compose([s => bB(s)]) },
  'B.2': { base: 'B', desc: 'as B.1, bowls nearer in width, the waist at the middle, counters squarer like the P\u2019s', build: () => compose([s => bB(s, { mid: 0.5, Wt: 384, Wb: 456, round: 0.36 })]) },
  'comma.1': { base: ',', desc: 'the right quote set down on the baseline at the period\u2019s height: one drawing for both', build: () => compose([commaQ]) },
  'q.1': { base: 'q', desc: 'the d turned over (as the p is the b): round end below, soft shoulder at the top', build: () => compose([qD]) },
};

// ── run ──
const want = process.argv[2] ? Object.keys(DRAFTS).filter(k => process.argv[2].includes(DRAFTS[k].base)) : Object.keys(DRAFTS);
const out = {};
for (const ch of want) {
  const D = DRAFTS[ch]; if (!D) { console.log(ch, 'no draft yet'); continue; }
  let r; try { r = D.build(); } catch (e) { r = { ok: false, why: e.message }; }
  const same = r.ok && E.sameSkeleton(r.black, r.light).ok;
  console.log(ch.padEnd(4), r.ok && same ? `ok · ${r.points} points · within ${r.dev}` : `FAILED: ${r.why || 'weights do not match'}`);
  if (r.ok && same) out[ch] = { base: D.base, black: r.black, light: r.light, desc: D.desc };
}
if (process.env.PROOF) {
  const sc = 0.3, cw = 4 * 170 + 40; let svg = '', y = 0;
  for (const ch of Object.keys(out)) {
    const bb = out[ch].base; const cells = [[E.outline(bb, 106), E.fillRule(bb)], [E.outline(bb, 53), E.fillRule(bb)], [out[ch].black, 'nonzero'], [out[ch].light, 'nonzero']];
    cells.forEach(([d, fr], i) => { svg += `<g transform="translate(${20 + i * 170 + (i > 1 ? 30 : 0)},${y + 260}) scale(${sc},-${sc})"><path d="${d}" fill-rule="${fr}" fill="${i > 1 ? '#1d1d1f' : '#9a9aa0'}"/></g>`; });
    svg += `<text x="20" y="${y + 300}" font-size="15" font-family="Helvetica" fill="#666">${ch} · now (grey) · draft (black) · ${out[ch].desc.replace(/&/g, '&amp;')}</text>`;
    y += 320;
  }
  fs.writeFileSync('/tmp/proof.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${cw + 40}" height="${y + 20}"><rect width="100%" height="100%" fill="#f4f4f5"/>${svg}</svg>`);
  console.log('proof svg /tmp/proof.svg');
}
if (!process.argv[2] || process.env.WRITE) {
  const prev = (() => { try { return require('../aqua/drafts.js'); } catch { return {}; } })();
  const named = {}; for (const k in out) named[k.replace(/\.(\d+)$/, '.draft$1')] = out[k];
  const all = Object.assign({}, prev.SOURCE || {}, named);   // drafts made elsewhere (tools/system.mjs) are kept
  fs.writeFileSync(new URL('../aqua/drafts.js', import.meta.url), `// Claude's drafts of the pending glyphs, written by tools/drafts.mjs: do not edit by hand.\n(function (root) {\n  const SOURCE = ${JSON.stringify(all)};\n  if (typeof module === 'object' && module.exports) module.exports = { SOURCE }; else root.AQUA_DRAFTS = SOURCE;\n})(typeof self !== 'undefined' ? self : this);\n`);
  console.log('wrote aqua/drafts.js with', Object.keys(all).length, 'drafts');
}
