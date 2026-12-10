// Aqua belt core: a glyph's outline as belts run round circles (pulleys).
// Pure geometry, no DOM. Used by the belt editor (studio/belt.html) and tools/beltfit.mjs;
// window.BeltCore in a browser, require('./beltcore.js') in Node.
(function (root) {
const f = v => Math.round(v * 100) / 100;
// ── the belt: a straight tangent from each circle to the next, an arc round each ──
// signed radius: an outside corner is +R, an inside one −R; ink on the left of travel
function tangent(a, b) {
  const ra = a.cut ? -a.R : a.R, rb = b.cut ? -b.R : b.R, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
  let q = (rb - ra) / L; if (Math.abs(q) > 1 && Math.abs(q) < 1 + 1e-6) q = Math.sign(q);
  if (!(Math.abs(q) <= 1)) return null;
  const th = Math.atan2(dy, dx) - Math.asin(q), n = [Math.sin(th), -Math.cos(th)];
  return { p: [a.x + ra * n[0], a.y + ra * n[1]], q: [b.x + rb * n[0], b.y + rb * n[1]], n };
}
function sweepOf(c, p0, p1) {
  const a0 = Math.atan2(p0[1] - c.y, p0[0] - c.x), a1 = Math.atan2(p1[1] - c.y, p1[0] - c.x); let sw = a1 - a0;
  if (!c.cut) { while (sw < 0) sw += 2 * Math.PI; } else { while (sw > 0) sw -= 2 * Math.PI; }
  return sw;
}
// how much the outline turns going round an arc, as arc() draws it (0 where it draws none)
function turnOf(c, p0, p1) {
  const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (L < 0.05) return 0;
  const sw = sweepOf(c, p0, p1); return Math.abs(sw) > 1.8 * Math.PI && L < 1.5 ? 0 : sw;
}
function arc(c, p0, p1) {
  if (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < 0.05) return '';
  const sw = sweepOf(c, p0, p1);
  if (Math.abs(sw) > 1.8 * Math.PI && Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < 1.5) return `L${f(p1[0])} ${f(p1[1])}`;   // a hair backwards: no arc
  return `A${f(c.R)} ${f(c.R)} 0 ${Math.abs(sw) > Math.PI ? 1 : 0} ${c.cut ? 0 : 1} ${f(p1[0])} ${f(p1[1])}`;
}
// A bowed run: instead of a straight tangent, an arc that is tangent to both pulleys.
// bow > 0 pushes the run out of the ink, bow < 0 pulls it in; it is the rise at mid-run.
function bowRun(a, b, t, bow) {
  const h = Math.abs(bow), L = Math.hypot(t.q[0] - t.p[0], t.q[1] - t.p[1]); if (L < 1) return null;
  const R = (L * L / 4 + h * h) / (2 * h), sg = bow > 0 ? 1 : -1;
  const ra = a.cut ? -a.R : a.R, rb = b.cut ? -b.R : b.R, da = Math.abs(sg * R - ra), db = Math.abs(sg * R - rb);
  const ux = b.x - a.x, uy = b.y - a.y, D = Math.hypot(ux, uy);
  if (D > da + db || D < Math.abs(da - db) || D < 1e-6) return null;
  const al = (da * da - db * db + D * D) / (2 * D), hh = Math.sqrt(Math.max(0, da * da - al * al));
  const bx = a.x + al * ux / D, by = a.y + al * uy / D, mx = (t.p[0] + t.q[0]) / 2, my = (t.p[1] + t.q[1]) / 2;
  const cands = [[bx - hh * uy / D, by + hh * ux / D], [bx + hh * uy / D, by - hh * ux / D]];
  const ex = [mx - sg * t.n[0] * (R - h), my - sg * t.n[1] * (R - h)];   // where the centre should sit
  const X = cands.sort((u, v) => Math.hypot(u[0] - ex[0], u[1] - ex[1]) - Math.hypot(v[0] - ex[0], v[1] - ex[1]))[0];
  const touch = c => { const dx = c.x - X[0], dy = c.y - X[1], l = Math.hypot(dx, dy) || 1;
    const P1 = [X[0] + R * dx / l, X[1] + R * dy / l], P2 = [X[0] - R * dx / l, X[1] - R * dy / l];
    return Math.abs(Math.hypot(P1[0] - c.x, P1[1] - c.y) - c.R) < Math.abs(Math.hypot(P2[0] - c.x, P2[1] - c.y) - c.R) ? P1 : P2; };
  const circ = { x: X[0], y: X[1], R, cut: sg < 0 }, pa = touch(a), pb = touch(b);
  if (Math.abs(sweepOf(circ, pa, pb)) > Math.PI) return null;
  return { pa, pb, circ };
}
// A pulley the belt can't reach (swallowed by its neighbour, or pushed through the belt)
// simply stops touching it, as in a real belt drive: it goes idle and the belt runs past.
function beltPath(ring, o = {}) {
  const Rof = o.Rof || (c => c.r), ri = o.ri || 0, idle = o.idle || new Set(), runs = o.runs || [];
  let act = ring.map((c, i) => i);
  for (let guard = 0; guard < ring.length * 2; guard++) {
    if (act.length < 2) return '';
    const C = act.map(i => ({ ...ring[i], R: Rof(ring[i]) })), n = C.length;
    const T = C.map((c, k) => tangent(c, C[(k + 1) % n]));
    let drop = -1;
    T.forEach((t, k) => { if (!t && drop < 0) { const j = (k + 1) % n; drop = C[k].R < C[j].R ? k : j; } });
    if (drop < 0) for (let k = 0; k < n; k++) {
      const j = (k + 1) % n, t = T[k], tn = T[j];
      if (n > 2 && Math.hypot(tn.p[0] - t.q[0], tn.p[1] - t.q[1]) > 1.5 && Math.abs(sweepOf(C[j], t.q, tn.p)) > 1.8 * Math.PI) { drop = j; break; }
    }
    if (drop >= 0) { idle.add(ring[act[drop]]); act.splice(drop, 1); continue; }
    const B = T.map((t, k) => ring[act[k]].bow ? bowRun(C[k], C[(k + 1) % n], t, ring[act[k]].bow) : null);
    const st = k => B[k] ? B[k].pa : T[k].p, en = k => B[k] ? B[k].pb : T[k].q;
    let d = `M${f(st(0)[0])} ${f(st(0)[1])}`, turn = 0;
    for (let k = 0; k < n; k++) {
      const t = T[k], j = (k + 1) % n, bw = ring[act[k]].bow || 0;
      runs.push({ ri, after: act[k], to: act[j], p: t.p, q: t.q, n: t.n, bow: bw, ok: !bw || !!B[k] });
      d += B[k] ? arc(B[k].circ, B[k].pa, B[k].pb) : `L${f(t.q[0])} ${f(t.q[1])}`;
      d += arc(C[j], en(k), st(j));
      if (B[k]) turn += turnOf(B[k].circ, B[k].pa, B[k].pb);
      turn += turnOf(C[j], en(k), st(j));
    }
    if (o.stats) o.stats.turn = turn;
    return d + 'Z';
  }
  return '';
}

// The size ladder: the named sizes (stem multiples) with even steps between them, each step
// no more than ~9% bigger than the last, so a circle can grow gently without leaving the system.
const NAMED = [['XS', .12], ['S', .28], ['M', .38], ['L', .52], ['XL', 1.2], ['2XL', 1.34], ['3XL', 1.92], ['4XL', 3], ['5XL', 5], ['6XL', 8]];
function ladder(stem = 78) {
  const out = [], r1 = v => Math.round(v * 10) / 10;
  NAMED.forEach(([n, k], i) => {
    const v = r1(k * stem); out.push({ name: n, r: v, named: true });
    if (i === NAMED.length - 1) return;
    const w = NAMED[i + 1][1] * stem, m = Math.ceil(Math.log(w / v) / Math.log(1.09));
    for (let j = 1; j < m; j++) out.push({ name: `${n}+${j}`, r: r1(v * Math.pow(w / v, j / m)), named: false });
  });
  return out;
}
root.BeltCore = { tangent, sweepOf, arc, bowRun, beltPath, f, ladder, NAMED };
if (typeof module !== 'undefined') module.exports = root.BeltCore;
})(typeof window !== 'undefined' ? window : globalThis);
