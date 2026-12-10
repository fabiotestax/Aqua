import fs from 'fs';
import { createRequire } from 'module';
import { arcFit, deviation } from './arcfit.mjs';
const E = createRequire(import.meta.url)('../aqua/engine.js');
const form = E.chooseForms(['g'])[0], fill = E.fillRule(form);
const steps = [['today', null], ['A · free', { tol: 1 }], ['B · on extremes', { extremes: true, inflections: true, tol: 3 }], ['C · extremes, looser', { extremes: true, inflections: true, tol: 7 }], ['D · extremes and turns only', { extremes: true, inflections: true, tol: 1e9 }]];
let s = '', y = 40; const sc = 0.42;
for (const [lab, o] of steps) {
  const r = o ? arcFit('g', o) : null;
  const arcs = r ? r.report.reduce((a, c) => a + c.biarcs * 2, 0) : null;
  let x = 260, devs = [];
  for (const w of [53, 78, 106]) {
    const d = r ? r.d[w] : E.outline(form, w);
    if (r) devs.push(deviation(E.outline(form, w), d));
    s += `<g transform="translate(${x},${y + 560 * sc}) scale(${sc},${-sc})"><path d="${d}" fill="${r ? '#111' : '#8a8a8a'}" fill-rule="${fill}"/></g>`;
    x += 220;
  }
  s += `<text x="24" y="${y + 150}" font-family="sans-serif" font-size="21" fill="#222">${lab}</text>`;
  s += `<text x="24" y="${y + 180}" font-family="sans-serif" font-size="15" fill="#888">${r ? arcs + ' arcs · off by ' + Math.max(...devs).toFixed(1) : 'the drawing'}</text>`;
  console.log(lab, arcs, r && Math.max(...devs).toFixed(1));
  y += 360;
}
s += ['Light', 'Regular', 'Black'].map((t, i) => `<text x="${260 + i * 220}" y="28" font-family="sans-serif" font-size="15" fill="#888">${t}</text>`).join('');
fs.writeFileSync('/tmp/ladder2.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="940" height="${y + 20}"><rect width="100%" height="100%" fill="#fff"/>${s}</svg>`);
