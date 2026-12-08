// The Studio's document: everything Fabio changes, kept apart from the typeface until it is
// baked in (tools/bake_edits.mjs). Point edits per glyph per variation, imported drawings,
// undo and redo, autosave in the browser, save to and open from a file.
//
//   { version: 1, saved: ISO,
//     glyphs:  { [ch]: { use: 0, variants: [{ name, light: { [node]: { d, r } }, black: {...} }] } },
//     masters: { [ch]: { black, regular, source, when } } }
//
// Loads as a classic <script> (window.AquaDoc) and as CommonJS (require). Needs the engine.
(function (root, factory) {
  const E = typeof module === 'object' && module.exports ? require('../aqua/engine.js') : root.AquaEngine;
  const api = factory(E);
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.AquaDoc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (E) {
'use strict';

const KEY = 'aqua.doc';
const empty = () => ({ version: 1, saved: null, glyphs: {}, masters: {} });
let doc = empty();
let history = [], at = -1, savedAt = -1;      // history: JSON snapshots; at: current; savedAt: last file save
const listeners = new Set();
const clone = o => JSON.parse(JSON.stringify(o));
const store = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch {} };
const read = k => { try { return localStorage.getItem(k); } catch { return null; } };

function push(label) {
  history = history.slice(0, at + 1);
  history.push({ label, json: JSON.stringify(doc) });
  if (history.length > 80) { history.shift(); if (savedAt >= 0) savedAt--; }
  at = history.length - 1;
}
function apply(notify = true) {
  E.setDoc(doc);
  store(KEY, JSON.stringify(doc));
  if (notify) listeners.forEach(f => f());
}
// A change worth remembering: record it, apply it, tell the rooms.
function commit(label) { push(label); apply(); }
// A change in flight (a drag): apply without a history entry; commit() when it lands.
function live() { E.setDoc(doc); }

function init() {
  const raw = read(KEY);
  if (raw) { try { doc = Object.assign(empty(), JSON.parse(raw)); } catch { doc = empty(); } }
  history = [{ label: 'Opened', json: JSON.stringify(doc) }]; at = 0; savedAt = 0;
  apply(false);
}
function undo() { if (at > 0) { at--; doc = JSON.parse(history[at].json); apply(); } }
function redo() { if (at < history.length - 1) { at++; doc = JSON.parse(history[at].json); apply(); } }
const canUndo = () => at > 0, canRedo = () => at < history.length - 1;
const lastLabel = () => (history[at] && history[at].label) || '';
const dirty = () => at !== savedAt;

// ── glyph entries ──
function entry(ch, create) {
  if (!doc.glyphs[ch] && create) doc.glyphs[ch] = { use: 0, variants: [{ name: 'main', light: {}, black: {} }] };
  return doc.glyphs[ch] || null;
}
function variants(ch) { const g = entry(ch); return g ? g.variants : [{ name: 'main', light: {}, black: {} }]; }
function variant(ch, i) { const g = entry(ch, true); return g.variants[Math.min(i, g.variants.length - 1)]; }
function used(ch) { const g = entry(ch); return g ? g.use || 0 : 0; }
const has = o => o && Object.keys(o).length > 0;
function hasEdits(ch, i) { const any = x => has(x.light) || has(x.black) || has(x.regular) || !!(x.ops && x.ops.length); const v = i == null ? null : variants(ch)[i]; return v ? any(v) : variants(ch).some(any); }
// The three masters a point edit can go to. 'all' (or the old 'both') moves every one: Light and
// Black always, Regular where it has a point of its own (elsewhere it follows the blend anyway).
const LAYERS = ['light', 'regular', 'black'];
function layers(v, node, which) { if (which === 'all' || which === 'both') return LAYERS.filter(w => w !== 'regular' || (v.regular && v.regular[node])); return [which]; }
function edit(ch, i, node, which) { const v = variant(ch, i); const side = v[which] || (v[which] = {}); if (side[node]) return side[node];
  // a Regular point starts where the blend of Light and Black puts it, so taking it over moves nothing
  if (which === 'regular') { const L = (v.light || {})[node], B = (v.black || {})[node], e = { d: E.editAt(L, null, B, E.TM, 'd', [0, 0]), r: E.editAt(L, null, B, E.TM, 'r', 1) };
    for (const k of ['hi', 'ho']) if ((L && L[k]) || (B && B[k])) e[k] = E.editAt(L, null, B, E.TM, k, [0, 0]); return side[node] = e; }
  return side[node] = { d: [0, 0], r: 1 }; }
const zero2 = a => !a || (Math.abs(a[0]) < 1e-9 && Math.abs(a[1]) < 1e-9);
function clean(v) { if (v.regular) { for (const k in v.regular) { const e = v.regular[k], L = v.light[k], B = v.black[k], near = (a, b) => Math.abs(a - b) < 1e-6;
    const same = kk => { const x = E.editAt(L, null, B, E.TM, kk, [0, 0]), y = e[kk] || [0, 0]; return near(x[0], y[0]) && near(x[1], y[1]); };
    if (same('d') && same('hi') && same('ho') && near(E.editAt(L, null, B, E.TM, 'r', 1), e.r ?? 1)) delete v.regular[k]; }
    if (!Object.keys(v.regular).length) delete v.regular; }
  for (const w of ['light', 'black']) for (const k in v[w]) { const e = v[w][k]; if (zero2(e.hi)) delete e.hi; if (zero2(e.ho)) delete e.ho; if (zero2(e.d) && Math.abs((e.r ?? 1) - 1) < 1e-9 && !e.hi && !e.ho) delete v[w][k]; } }
// Pull one handle of a point (side 'in' or 'out') by (dx, dy), and optionally its partner by
// (odx, ody) so a smooth point stays smooth. Stored as offsets, so nothing underneath is lost.
function moveHandles(ch, i, node, moves, which = 'both', settle = true) {
  for (const w of layers(variant(ch, i), node, which)) { const e = edit(ch, i, node, w);
    for (const [side, dx, dy] of moves) { const k = side === 'in' ? 'hi' : 'ho', o = e[k] || [0, 0]; e[k] = [o[0] + dx, o[1] + dy]; } }
  clean(variant(ch, i));
  if (settle) commit(`Pull a handle of point ${node + 1} of ${ch}`); else live();
}
function resetHandles(ch, i, node) { const v = variant(ch, i); for (const w of LAYERS) { const e = (v[w] || {})[node]; if (e) { delete e.hi; delete e.ho; } } clean(v); commit(`Reset the handles of point ${node + 1} of ${ch}`); }
// Move a node by (dx, dy) — in both weights, or in one.
function nudge(ch, i, node, dx, dy, which = 'both', settle = true) {
  for (const w of layers(variant(ch, i), node, which)) { const e = edit(ch, i, node, w); e.d = [e.d[0] + dx, e.d[1] + dy]; }
  clean(variant(ch, i));
  if (settle) commit(`Move point ${node + 1} of ${ch}`); else live();
}
function setNode(ch, i, node, patch, which = 'both', settle = true) {
  for (const w of layers(variant(ch, i), node, which)) Object.assign(edit(ch, i, node, w), clone(patch));
  clean(variant(ch, i));
  if (settle) commit(`Change point ${node + 1} of ${ch}`); else live();
}
// structural edits: insert a point on a segment / remove a point — both weights alike.
// Node keys of the nudges shift so they keep pointing at the same points.
function nodeIndexOfSeg(ch, i, sub, seg) { const subs = E.parsePath(E.outline(ch, 53, i)); let n = 0; for (let k = 0; k < sub; k++) n += subs[k].length; return n + seg; }
function shiftKeys(v, from, by) { for (const w of LAYERS) { if (!v[w]) continue; const o = {}; for (const k in v[w]) { const n = +k; o[n >= from ? n + by : n] = v[w][k]; } v[w] = o; } }
function insertNode(ch, i, sub, seg, t) { const v = variant(ch, i); const at = nodeIndexOfSeg(ch, i, sub, seg) + 1; (v.ops || (v.ops = [])).push({ op: 'insert', sub, seg, t }); shiftKeys(v, at, 1); commit(`Add a point to ${ch}`); return at; }
function deleteNodes(ch, i, nodes) { const v = variant(ch, i); const list = [...new Set(nodes)].sort((a, b) => b - a); for (const n of list) { (v.ops || (v.ops = [])).push({ op: 'delete', node: n }); delete v.light[n]; delete v.black[n]; if (v.regular) delete v.regular[n]; shiftKeys(v, n + 1, -1); } commit(`Remove ${list.length} point${list.length > 1 ? 's' : ''} from ${ch}`); }
function hasOps(ch, i) { const v = variants(ch)[i]; return !!(v && v.ops && v.ops.length); }
// move several nodes at once (a drag of a selection, a rotate, a scale)
function nudgeMany(ch, i, deltas, which = 'both', settle = true, label) { for (const n in deltas) for (const w of layers(variant(ch, i), +n, which)) { const e = edit(ch, i, +n, w); e.d = [e.d[0] + deltas[n][0], e.d[1] + deltas[n][1]]; } clean(variant(ch, i)); if (settle) commit(label || `Move ${Object.keys(deltas).length} points of ${ch}`); else live(); }
function resetNode(ch, i, node) { const v = variant(ch, i); delete v.light[node]; delete v.black[node]; if (v.regular) delete v.regular[node]; commit(`Reset point ${node + 1} of ${ch}`); }
function nodeState(ch, i, node) { const v = variants(ch)[i] || variants(ch)[0]; return { light: v.light[node] || null, black: v.black[node] || null, regular: (v.regular && v.regular[node]) || null }; }
// "Apply to all weights": carry one weight's edits onto the other.
function applyToAll(ch, i, from) { const v = variant(ch, i); const src = clone(v[from] || {}); v.light = clone(src); v.black = clone(src); if (from === 'regular') v.regular = clone(src); else delete v.regular; commit(`Apply ${ch}'s ${from[0].toUpperCase() + from.slice(1)} edits to every weight`); }
function weightsDiffer(ch, i) { const v = variants(ch)[i] || variants(ch)[0]; const j = JSON.stringify; return j(v.light) !== j(v.black) || (v.regular && Object.keys(v.regular).length && j(v.regular) !== j(v.light)); }
function resetGlyph(ch, i) { if (doc.glyphs[ch]) { const k = i == null ? doc.glyphs[ch].use || 0 : i; doc.glyphs[ch].variants[k] = { name: doc.glyphs[ch].variants[k].name, light: {}, black: {}, ops: [] }; } commit(`Start ${ch} over`); }

// ── variations ──
function addVariant(ch, name, from) { const g = entry(ch, true); const src = g.variants[from ?? g.use ?? 0]; g.variants.push({ name: name || `${ch} · ${g.variants.length + 1}`, light: clone(src.light), black: clone(src.black), ...(src.regular ? { regular: clone(src.regular) } : {}) }); commit(`New variation of ${ch}`); return g.variants.length - 1; }
function useVariant(ch, i) { const g = entry(ch, true); g.use = i; commit(`Use ${g.variants[i].name} in text`); }
function renameVariant(ch, i, name) { const g = entry(ch, true); g.variants[i].name = name; commit(`Rename variation`); }
function removeVariant(ch, i) { const g = entry(ch, true); if (g.variants.length < 2 || i === 0) return; g.variants.splice(i, 1); if (g.use >= g.variants.length) g.use = 0; else if (g.use > i) g.use--; commit(`Remove variation of ${ch}`); }

// ── imported drawings ──
// Bring one weight's drawing in. The other weight stays what it is (its drawing, or the rules
// built at that stem) so the axis keeps two masters with the same points.
// The drawing carries every point edit the sheet went out with, so the edits it came from are
// cleared and the other weight is frozen as it looks now: two complete outlines, edits at zero.
function importMaster(ch, weight, d) {
  const cur = E.masterPair(ch); if (!cur) return { ok: false, why: 'no such letter' };
  const other = E.serializePath(E.parsePath(E.outline(ch, weight === 'black' ? 53 : 106)));
  const chk = E.sameSkeleton(d, other);
  if (!chk.ok) return { ok: false, why: chk.why };
  doc.masters[ch] = { black: weight === 'black' ? d : other, regular: weight === 'regular' ? d : other,
                      source: 'imported', when: new Date().toISOString().slice(0, 10), from: cur.source };
  const g = doc.glyphs[ch]; if (g) { const v = g.variants[g.use || 0]; v.light = {}; v.black = {}; delete v.regular; }
  return { ok: true };
}
function forgetMaster(ch) { delete doc.masters[ch]; commit(`Forget the drawing of ${ch}`); }
// Redraw a letter with few points: corners and extremes, one curve between them, the same
// structure in both weights. It becomes a drawn letter (a master pair) that can be edited
// point by point, and forgetMaster() brings the old drawing back.
function simplify(ch) {
  const r = E.simplifyPair(ch); if (!r) return { ok: false, why: 'the two weights did not come out with the same points' };
  const cur = E.masterPair(ch);
  doc.masters[ch] = { black: r.black, regular: r.regular, source: 'simplified', when: new Date().toISOString().slice(0, 10), from: cur ? cur.source : 'rules' };
  const g = doc.glyphs[ch]; if (g) for (const v of g.variants) { v.light = {}; v.black = {}; delete v.regular; delete v.ops; }
  commit(`Redraw ${ch} with ${r.points} points`);
  return { ok: true, points: r.points };
}
// Tidy: the letter as it looks now (edits included) redrawn by the engine's tidy, in both
// weights. A poured glyph keeps its water and gets the tidy drawing as its masters; any other
// letter becomes a drawn letter with a 'tidied' master pair (forgetMaster brings it back).
function tidy(ch) {
  const r = E.tidyGlyph(ch); if (!r) return { ok: false, why: 'Light and Black do not have the same points yet' };
  const before = E.parsePath(E.outline(ch, 106)).reduce((k, x) => k + x.length, 0);
  const ng = E.newGlyphFor(ch), all = E.newGlyphs(), key = ng && Object.keys(all).find(k => all[k] === ng);
  if (ng && ng.kind === 'water' && key) { if (!doc.newGlyphs) doc.newGlyphs = {}; doc.newGlyphs[key] = Object.assign({}, ng, { masters: { black: r.black, light: r.regular } }); delete doc.newGlyphs[key].builtin; }
  else { const cur = E.masterPair(ch); doc.masters[ch] = { black: r.black, regular: r.regular, source: 'tidied', when: new Date().toISOString().slice(0, 10), from: cur ? cur.source : 'rules' }; }
  const g = doc.glyphs[ch]; if (g) for (const v of g.variants) { v.light = {}; v.black = {}; delete v.regular; delete v.ops; }
  commit(`Tidy ${ch}: ${before} → ${r.points} points`);
  return { ok: true, before, points: r.points, dev: r.dev };
}
// Smooth (the Glyphs room's Smooth bar): the result becomes the letter's drawn masters, like a tidy
function smoothApply(ch, r) {
  if (!r || !E.sameSkeleton(r.black, r.light).ok) return { ok: false };
  const before = E.parsePath(E.outline(ch, 106)).reduce((k, x) => k + x.length, 0);
  const ng = E.newGlyphFor(ch), all = E.newGlyphs(), key = ng && Object.keys(all).find(k => all[k] === ng);
  if (ng && ng.kind === 'water' && key) { if (!doc.newGlyphs) doc.newGlyphs = {}; doc.newGlyphs[key] = Object.assign({}, ng, { masters: { black: r.black, light: r.light } }); delete doc.newGlyphs[key].builtin; }
  else { const cur = E.masterPair(ch); doc.masters[ch] = { black: r.black, regular: r.light, source: 'smoothed', when: new Date().toISOString().slice(0, 10), from: cur ? cur.source : 'rules' }; }
  const g = doc.glyphs[ch]; if (g) for (const v of g.variants) { v.light = {}; v.black = {}; delete v.regular; delete v.ops; }
  commit(`Smooth ${ch}: ${before} → ${r.points} points`);
  return { ok: true, before, points: r.points };
}
// A letter of the set brought back from the water (Glyphs room, Water): its new outlines become
// its drawn masters, like a tidy, and its point edits are cleared (they are in the drawing now),
// so it can go on being edited point by point. forgetMaster brings the old drawing back.
function setWaterMaster(ch, black, light) {
  const chk = E.sameSkeleton(black, light); if (!chk.ok) return { ok: false, why: chk.why };
  const cur = E.masterPair(ch);
  doc.masters[ch] = { black, regular: light, source: 'water', when: new Date().toISOString().slice(0, 10), from: cur ? cur.source : 'rules' };
  const g = doc.glyphs[ch]; if (g) { const v = g.variants[g.use || 0]; v.light = {}; v.black = {}; delete v.regular; delete v.ops; }
  commit(`Reshape ${ch} in water`);
  return { ok: true };
}
// which drawing a glyph uses in text: null (as drawn), { mode: 'one', pick }, { mode: 'turns', picks }
function inText(ch) { return (doc.inText && doc.inText[ch]) || null; }
function setInText(ch, v, label) { if (!doc.inText) doc.inText = {}; if (v) doc.inText[ch] = v; else delete doc.inText[ch]; commit(label || `${ch}: which drawing in text`); }
function hasMaster(ch) { return !!doc.masters[ch]; }

// ── spacing ──
// doc.spacing = { fromInk, shape: { ch: 'rf' }, kern: { pair: units at Black } } — on hold by
// decision, but live to try; the engine reads it through spacing() / shapeOf() / kernOf().
function spacingDoc() { return doc.spacing || (doc.spacing = { fromInk: false, shape: {}, kern: {} }); }
function setFromInk(on) { spacingDoc().fromInk = !!on; commit(on ? 'Room from ink: on' : 'Room from ink: off'); }
function setShape(ch, cls) { const sp = spacingDoc(); if (cls === E.SHAPE[ch] || (!E.SHAPE[ch] && cls === 'ff')) delete sp.shape[ch]; else sp.shape[ch] = cls; commit(`Edges of ${ch}: ${cls}`); }
function setKern(pair, v, settle = true) { const sp = spacingDoc(); v = Math.round((v || 0) * 10) / 10; if (v === (E.KERN[pair] || 0)) delete sp.kern[pair]; else sp.kern[pair] = v; if (settle) commit(v ? `Pair ${pair}: ${v}` : `Remove pair ${pair}`); else live(); }
// a letter's own room: units added to its left and right, kept apart from the edge classes
function setSide(ch, side, v, settle = true) { const sp = spacingDoc(); if (!sp.side) sp.side = {}; const cur = sp.side[ch] || [0, 0]; cur[side] = Math.round(v); if (!cur[0] && !cur[1]) delete sp.side[ch]; else sp.side[ch] = cur; if (settle) commit(`${ch}: room on the ${side ? 'right' : 'left'} ${cur[side] > 0 ? '+' : ''}${cur[side]}`); else live(); }
function resetSpacing() { delete doc.spacing; commit('Spacing back to the tables'); }
function spacingChanges() { const sp = doc.spacing; if (!sp) return 0; return (sp.fromInk ? 1 : 0) + Object.keys(sp.shape || {}).length + Object.keys(sp.kern || {}).length + Object.keys(sp.side || {}).length; }

// ── new letters from drops ──
function newGlyphs() { return doc.newGlyphs || {}; }
function addNewGlyph(key, init) { if (!doc.newGlyphs) doc.newGlyphs = {}; doc.newGlyphs[key] = Object.assign({ ch: key[0], name: key, height: 'small', thick: 1, ends: 'round', round: 0.5, strokes: [], use: false, shape: 'rr' }, init || {}); commit(`New letter ${key}`); }
function updateNewGlyph(key, patch, settle = true, label) { const g = doc.newGlyphs && doc.newGlyphs[key]; if (!g) return; Object.assign(g, patch); if (settle) commit(label || `Change ${key}`); else live(); }
function setStrokes(key, strokes, settle = true, label) { const g = doc.newGlyphs && doc.newGlyphs[key]; if (!g) return; g.strokes = clone(strokes); if (settle) commit(label || `Change the drops of ${key}`); else live(); }
function removeNewGlyph(key) { if (doc.newGlyphs) delete doc.newGlyphs[key]; commit(`Delete the letter ${key}`); }

// ── the rules' spare characters (digits, capitals, punctuation, accents) switched on ──
function extras() { return doc.extra || []; }
function addExtra(ch) { if (!doc.extra) doc.extra = []; if (!doc.extra.includes(ch)) { doc.extra.push(ch); commit(`Add ${ch} from Aqua's construction`); } }
function addExtras(list, label) { if (!doc.extra) doc.extra = []; let n = 0; for (const ch of list) if (!doc.extra.includes(ch)) { doc.extra.push(ch); n++; } if (n) commit(label || `Add ${n} glyphs from Aqua's construction`); }
// ── contours pasted from another letter: an op that adds them at both weights ──
function addContours(ch, vi, light, black) {
  const v = variant(ch, vi); if (!v.ops) v.ops = [];
  v.ops.push({ op: 'addsub', light, black });
  commit(`Paste ${light.split('M').length - 1} contour${light.split('M').length > 2 ? 's' : ''} into ${ch}`);
}
// ── the clipboard: contours (at both weights) or strokes, kept in the browser ──
function clip(v) {
  if (v === undefined) { try { return JSON.parse(localStorage.getItem('aqua.clip') || 'null'); } catch { return null; } }
  try { localStorage.setItem('aqua.clip', JSON.stringify(v)); } catch {}
}
function removeExtra(ch) { if (doc.extra) { doc.extra = doc.extra.filter(c => c !== ch); if (!doc.extra.length) delete doc.extra; } commit(`Take ${ch} out of the set`); }

// ── categories ──
// doc.categories: the list (editable); doc.category[ch]: which one a letter belongs to.
const DEFAULT_CATEGORIES = ['Letters', 'Capitals', 'Numbers', 'Punctuation', 'Diacritics', 'Ligatures', 'Pictos', 'Other'];
function categories() { return doc.categories || DEFAULT_CATEGORIES.slice(); }
function setCategories(list) { doc.categories = list.filter(Boolean); commit('Change the categories'); }
function categoryOf(ch) {
  if (doc.category && doc.category[ch]) return doc.category[ch];
  const g = newGlyphs(); for (const k in g) if (g[k].ch === ch && g[k].category) return g[k].category;
  if (/^[a-z]$/.test(ch)) return 'Letters'; if (/^[A-Z]$/.test(ch)) return 'Capitals'; if (/^[0-9]$/.test(ch)) return 'Numbers';
  if (/^[!?.,;:'"()\[\]{}\-\u2013\u2014\u2212_&@#%*+=<>^~|\/\\\u2026\u00B7\u2022\u2018\u2019\u201C\u201D\u00AB\u00BB\u00A1\u00BF\u00B0\u20AC$\u00A3\u00D7\u00F7]$/.test(ch)) return 'Punctuation';
  if (/^[\u00C0-\u017F\u00B4`\u02C6\u00A8\u02DC\u02DA\u00B8\u00AF\u02C7]$/.test(ch)) return 'Diacritics';
  if (/^[\uFB01\uFB02]$/.test(ch)) return 'Ligatures';
  return 'Other';
}
function setCategory(ch, cat) { (doc.category || (doc.category = {}))[ch] = cat; commit(`${ch} is a ${cat.toLowerCase()} glyph`); }

// ── files ──
function changeCount() { let n = 0; for (const ch in doc.glyphs) for (const v of doc.glyphs[ch].variants) n += Object.keys(v.light).length + Object.keys(v.black).length + Object.keys(v.regular || {}).length + (v.ops ? v.ops.length : 0); return n + Object.keys(doc.masters).length + spacingChanges() + Object.keys(doc.newGlyphs || {}).length + (doc.extra || []).length; }
function toJSON() { doc.saved = new Date().toISOString(); return JSON.stringify(doc, null, 1); }
function download() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([toJSON()], { type: 'application/json' })); a.download = 'aqua-studio-edits.json';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  savedAt = at; listeners.forEach(f => f());
}
function openText(text, label) {
  const d = JSON.parse(text);
  if (!d || typeof d !== 'object' || !d.glyphs) throw new Error('not a Studio file');
  doc = Object.assign(empty(), d); commit(label || 'Open file'); if (!label) savedAt = at; listeners.forEach(f => f());
}
function clearAll() { doc = empty(); commit('Clear every change'); }
function onChange(f) { listeners.add(f); return () => listeners.delete(f); }
function get() { return doc; }

return { init, get, commit, live, undo, redo, canUndo, canRedo, lastLabel, dirty,
         variants, variant, used, hasEdits, nudge, setNode, resetNode, nodeState, applyToAll, weightsDiffer, resetGlyph,
         addVariant, useVariant, renameVariant, removeVariant,
         importMaster, forgetMaster, hasMaster, simplify, tidy, inText, setInText, changeCount, toJSON, download, openText, clearAll, onChange,
         setFromInk, setShape, setKern, setSide, resetSpacing, spacingChanges, spacing: spacingDoc,
         newGlyphs, addNewGlyph, updateNewGlyph, setStrokes, removeNewGlyph,
         insertNode, deleteNodes, hasOps, nudgeMany, categories, setCategories, categoryOf, setCategory,
         extras, addExtra, addExtras, removeExtra, setWaterMaster, smoothApply, moveHandles, resetHandles, addContours, clip, DEFAULT_CATEGORIES };
});
