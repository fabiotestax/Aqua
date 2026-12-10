// Export the masters for a font build, straight from the engine (no browser needed).
//
//   node tools/export_masters.mjs [aqua-studio-edits.json] [--out build/masters.json]
//
// Writes one JSON with, per glyph and per master stem (53 Light, 78 Regular, 106 Black):
// the outline in font units placed at its left sidebearing, and its advance width; plus the
// kerning per master, the word space, the metrics, the health of every glyph, and where
// the outlines came from (commit, date, edits file). tools/build_font.py reads it.
import fs from 'fs';
import { execSync } from 'child_process';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const E = require('../aqua/engine.js');
const H = require('../studio/health.js');

const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const out = outIdx >= 0 ? args[outIdx + 1] : 'build/masters.json';
const editsFile = args.find(a => a.endsWith('.json') && a !== out);
let edits = null;
if (editsFile) { edits = JSON.parse(fs.readFileSync(editsFile, 'utf8')); E.setDoc(edits); }
const hand = fs.existsSync('tools/hand.json') ? JSON.parse(fs.readFileSync('tools/hand.json', 'utf8')) : null;

const STEMS = E.WEIGHTS.map(w => w.stem);
const UNI = { '!': 0x21, '.': 0x2e, ',': 0x2c, B: 0x42 };
// production glyph names: the Studio's 'B.cap' is a font glyph called 'B'
const prod = ch => { const ng = E.newGlyphFor(ch); if (ng && (ng.alternateOf || ng.ligatureOf)) return ng.name; const n = E.GNAME[ch] || ch; return n === 'B.cap' ? 'B' : n; };
const glyphs = {}, kern = {}, space = {};
for (const s of STEMS) {
  const kS = 0.40 + 0.32 * s / 106;
  kern[s] = {}; space[s] = 4 * E.bearing(s);
  const pairs = E.kernPairs();
  for (const p of Object.keys(pairs)) {
    const a = p[0], b = p[1];
    if (!E.allChars().includes(a) || !E.allChars().includes(b)) continue;
    const v = Math.round(pairs[p] * kS);
    if (v) kern[s][`${prod(a)},${prod(b)}`] = v;
  }
}
const CHARS = E.allChars().concat(E.RESHAPE.s && !E.allChars().includes(E.S_ALT) ? [E.S_ALT] : []);
// In text (doc.inText): a glyph anchored to one drawing is exported with that drawing and its
// other variations stay out (archived); glyphs taking turns export each turn, the first under
// the glyph's own name, the rest as alternates the calt feature cycles through.
const drawFrom = {}, skip = new Set(), turnsOf = {};
const keyOfCh = c => { const g = E.newGlyphFor(c); return g ? Object.keys(E.newGlyphs()).find(k => E.newGlyphs()[k] === g) : null; };
for (const ch of CHARS) {
  const t = E.inTextOf(ch); if (!t) continue;
  const alts = CHARS.filter(c => { const g = E.newGlyphFor(c); return g && g.alternateOf === ch; });
  if (t.mode === 'one') { if (t.pick !== 'base') drawFrom[ch] = E.formOf(ch, t.pick); alts.forEach(c => skip.add(c)); continue; }
  const P = (t.picks || []).filter(id => id === 'base' || E.newGlyphs()[id]); if (!P.length) continue;
  const forms = P.map(id => E.formOf(ch, id));
  if (forms[0] !== ch) drawFrom[ch] = forms[0];
  alts.forEach(c => { if (!forms.slice(1).includes(c)) skip.add(c); });
  turnsOf[ch] = forms;   // the base's own drawing, when not first, goes out as <name>.orig
}
// Claude's drafts stay out of the font until picked in In text
for (const ch of CHARS) { const g = E.newGlyphFor(ch); if (g && g.draft && E.isArchived(ch)) skip.add(ch); }
const extraForms = [];
for (const [ch, forms] of Object.entries(turnsOf)) forms.forEach((f, i) => { if (i && f === ch) extraForms.push({ ch, as: prod(ch) + '.orig' }); });
for (const ch of CHARS) {
  if (skip.has(ch)) continue;
  const name = prod(ch);
  // s.alt has no character of its own: it is reached only through the calt feature
  glyphs[name] = { ch, unicode: ch === E.S_ALT || (E.newGlyphFor(ch) && !E.newGlyphFor(ch).icon && (E.newGlyphFor(ch).alternateOf || E.newGlyphFor(ch).ligatureOf)) ? null : (UNI[ch] ?? ch.codePointAt(0)), alternateOf: E.newGlyphFor(ch) && E.newGlyphFor(ch).alternateOf ? prod(E.newGlyphFor(ch).alternateOf) : null, ligatureOf: E.newGlyphFor(ch) && E.newGlyphFor(ch).ligatureOf ? [...E.newGlyphFor(ch).ligatureOf].map(prod) : null, liga: E.newGlyphFor(ch) && E.newGlyphFor(ch).ligatureOf ? (E.newGlyphFor(ch).liga || 'always') : null, kind: E.kindOf(ch), fill: E.fillRule(drawFrom[ch] || ch), asDrawn: E.WIND_AS_DRAWN.has(ch) || (!!drawFrom[ch] && E.fillRule(drawFrom[ch]) === 'nonzero') || !!(E.newGlyphFor(ch) && E.newGlyphFor(ch).icon), masters: {} };
  const from = drawFrom[ch] || ch;
  if (turnsOf[ch]) glyphs[name].turns = turnsOf[ch].map((f, i) => i === 0 ? name : f === ch ? name + '.orig' : prod(f));
  for (const s of STEMS) {
    const g = E.glyph(from, s);
    glyphs[name].masters[s] = { d: E.translatePath(g.d, g.lsb - g.minX, 0), adv: Math.round(g.adv * 10) / 10 };
  }
}
for (const { ch, as } of extraForms) {
  glyphs[as] = { ch, unicode: null, kind: E.kindOf(ch), fill: E.fillRule(ch), asDrawn: E.WIND_AS_DRAWN.has(ch), masters: {} };
  for (const s of STEMS) { const g = E.glyph(ch, s); glyphs[as].masters[s] = { d: E.translatePath(g.d, g.lsb - g.minX, 0), adv: Math.round(g.adv * 10) / 10 }; }
}
const health = {};
for (const ch of CHARS) { if (skip.has(ch)) continue; const r = H.assess(drawFrom[ch] || ch, hand); health[prod(ch)] = { score: r.score, colour: r.colour, compatible: r.compatible, flags: r.flags.map(f => f.text) }; }
let commit = 'unknown'; try { commit = execSync('git rev-parse --short HEAD').toString().trim(); } catch {}
const data = {
  family: 'Aqua', date: new Date().toISOString(), commit, edits: editsFile || null,
  metrics: E.METRICS, weights: E.WEIGHTS, stems: STEMS,
  glyphs, kern, space, health
};
fs.mkdirSync(out.replace(/\/[^/]*$/, ''), { recursive: true });
fs.writeFileSync(out, JSON.stringify(data));
const c = { green: 0, amber: 0, red: 0 }; for (const n in health) c[health[n].colour]++;
console.log(`${Object.keys(glyphs).length} glyphs × ${STEMS.length} masters → ${out} · health green ${c.green} / amber ${c.amber} / red ${c.red}${editsFile ? ' · with edits from ' + editsFile : ''}`);
