// The rule (points only on extremes, turns and corners; two arcs between each) across key glyphs,
// against today's drawings at Light, Regular and Black.   node tools/gridplate.mjs [chars]
import fs from 'fs';
import { createRequire } from 'module';
import { arcFit, deviation } from './arcfit.mjs';
const E = createRequire(import.meta.url)('../aqua/engine.js');
const CH = [...(process.argv[2] || 'aegknosyRSG&@2?')];
const sc = 0.12, rows = [];
const res = {};
for (const c of CH) {
  const form = E.chooseForms([c])[0];
  try { const r = arcFit(c, { extremes: true, inflections: true, tol: +(process.env.TOL || 6) });
    const dev = Math.max(...[53, 78, 106].map(w => deviation(E.outline(form, w), r.d[w])));
    res[c] = { r, arcs: r.report.reduce((a, k) => a + k.biarcs * 2, 0), dev, form };
  } catch (e) { res[c] = { err: e.message, form }; }
  console.log(c, res[c].err || `${res[c].arcs} arcs, within ${res[c].dev.toFixed(1)}`);
}
let s = '', y = 60;
for (const [wl, w] of [['Light', 53], ['Regular', 78], ['Black', 106]]) {
  for (const which of ['today', 'rule']) {
    y += 1000 * sc + 10; let x = 150;
    s += `<text x="20" y="${y - 30}" font-family="sans-serif" font-size="14" fill="${which === 'rule' ? '#2a4fa0' : '#999'}">${which === 'rule' ? 'rule' : 'today'} · ${wl}</text>`;
    for (const c of CH) { const R = res[c], g = E.glyph(R.form, w), d = which === 'today' || !R.r ? g.d : R.r.d[w];
      // place by the drawing's own bearings: shift the rule's outline like today's glyph
      const shift = which === 'today' ? 0 : g.lsb - E.bbox(E.outline(R.form, w)).xmin + (E.bbox(E.outline(R.form, w)).xmin - E.bbox(g.d).xmin);
      s += `<g transform="translate(${x},${y}) scale(${sc},${-sc})"><path d="${d}" transform="translate(${which === 'today' ? 0 : E.bbox(g.d).xmin - E.bbox(E.outline(R.form, w)).xmin},0)" fill="${which === 'rule' ? '#111' : '#8a8a8a'}" fill-rule="${E.fillRule(R.form)}"/></g>`;
      x += (g.w + g.lsb + g.rsb) * sc + 10; void shift; }
  }
  y += 30;
}
let x = 150; s += `<text x="20" y="${y + 20}" font-family="sans-serif" font-size="13" fill="#888">arcs</text>`;
for (const c of CH) { const g = E.glyph(res[c].form, 78); s += `<text x="${x}" y="${y + 20}" font-family="sans-serif" font-size="12" fill="#2a4fa0">${res[c].arcs ?? '—'}</text>`; x += (g.w + g.lsb + g.rsb) * sc + 10; }
fs.writeFileSync('/tmp/gridplate.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${x + 40}" height="${y + 50}"><rect width="100%" height="100%" fill="#fff"/>${s}</svg>`);
