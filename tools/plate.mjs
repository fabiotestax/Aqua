// A specimen plate of every glyph so far, at Light, Regular and Black, with the drafts picked
// so far in place of the glyphs they replace.
//
//   node tools/plate.mjs [out.svg]      then rsvg-convert to PNG or PDF
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const E = require('../aqua/engine.js');
const B = E.BUILTIN_GLYPHS;

// the drafts standing in for their glyphs on this plate
const PICKS = { e: 'e.draft3', k: 'k.draft3', M: 'M.draft1',
  B: 'B.draft3', D: 'D.draft1', G: 'G.draft1', K: 'K.draft1', N: 'N.draft1', P: 'P.draft1', Q: 'Q.draft1', R: 'R.draft1',
  V: 'V.draft1', W: 'W.draft1', Z: 'Z.draft1', S: 'S.draft4', '?': 'question.draft1', '&': 'ampersand.draft2', '£': 'sterling.draft1', '+': 'plus.draft1',
  '2': 'two.draft3', '0': 'zero.draft2', '1': 'one.draft2', '3': 'three.draft2', '4': 'four.draft2', '5': 'five.draft3',
  '6': 'six.draft3', '7': 'seven.draft2', '8': 'eight.draft2', '9': 'nine.draft2' };
const sub = str => [...str].map(c => PICKS[c] && B[PICKS[c]] ? B[PICKS[c]].ch : c).join('');

const ROWS = [
  ['lowercase', 'abcdefghijklmnopqrstuvwxyz'],
  ['capitals', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],
  ['figures', '0123456789'],
  ['punctuation and signs', '.,:;…·•!¡?¿\'"‘’“”-–—_()[]{}/\\|<>+−=×÷^~#%&@*$€£°«»'],
  ['accents', 'àáâäãåçèéêëìíîïñòóôöõùúûüýÿ ÀÁÂÄÃÅÇÈÉÊËÌÍÎÏÑÒÓÔÖÕÙÚÛÜÝ ﬁﬂ'],
  ['text', 'Water finds its level, 2026. Aqua flows 1,850 km.'],
];
const WEIGHTS = [[53, 'Light'], [78, 'Regular'], [106, 'Black']];
const sc = 0.062, lineH = 1000 * sc, left = 190, W = 2500;
let svg = '', y = 70;
svg += `<text x="40" y="44" font-family="Helvetica" font-size="26" font-weight="bold" fill="#111">Aqua · every glyph so far</text>`;
svg += `<text x="420" y="44" font-family="Helvetica" font-size="15" fill="#888">8 December 2026 · new drafts in place: ${Object.keys(PICKS).join(' ').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
for (const [s, name] of WEIGHTS) {
  y += 40;
  svg += `<text x="40" y="${y}" font-family="Helvetica" font-size="20" font-weight="bold" fill="#111">${name}</text><line x1="40" y1="${y + 10}" x2="${W - 40}" y2="${y + 10}" stroke="#ddd"/>`;
  y += 20;
  for (const [label, str] of ROWS) {
    const L = E.layout(sub(str), s);
    let row = '';
    for (const g of L.glyphs) if (g.d) row += `<path transform="translate(${g.x},0)" d="${g.d}" fill-rule="${E.fillRule(g.key)}"/>`;
    y += lineH * (label === 'text' ? 1.15 : 1.05);
    svg += `<text x="40" y="${y - 0.12 * lineH}" font-family="Helvetica" font-size="12" fill="#999">${label}</text>`;
    svg += `<g transform="translate(${left},${y - 0.25 * lineH}) scale(${sc},-${sc})" fill="#111">${row}</g>`;
  }
  y += 20;
}
const out = process.argv[2] || '/tmp/plate.svg';
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${y + 40}"><rect width="100%" height="100%" fill="#fff"/>${svg}</svg>`);
console.log('wrote', out);
