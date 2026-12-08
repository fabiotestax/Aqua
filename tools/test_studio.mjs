// Drive the Studio the way Fabio would and check what happens: drag a point, undo it, nudge
// with the keyboard, edit one weight only, make a variation, save and reopen the file, and
// bring a sheet back in. Prints one line per check; exits non-zero on the first failure.
// Usage: node tools/test_studio.mjs   (serve the repo root on http://localhost:8000 first)
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const b = await chromium.launch({ args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
const errors = [];
p.on('pageerror', e => errors.push(String(e)));
p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
p.on('dialog', d => d.accept(d.type() === 'prompt' ? 'h · open' : undefined));
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) { throw new Error(msg); } };
const nodePos = i => p.evaluate(i => { const c = document.querySelectorAll('#nodes .node')[i]; return [+c.getAttribute('cx'), +c.getAttribute('cy')]; }, i);
const nodeClient = async i => { const box = await p.locator(`#nodes .node[data-i="${i}"]`).boundingBox(); return [box.x + box.width / 2, box.y + box.height / 2]; };
const unitsPerPx = () => p.evaluate(() => 1 / window.AquaEditor.state.view.k);

await p.goto('http://localhost:8000/studio/?room=Glyphs&theme=light&glyph=h&stem=78', { waitUntil: 'networkidle' });
await p.waitForFunction(() => window.studioReady === true);
await p.evaluate(() => { localStorage.clear(); window.AquaDoc.clearAll(); });
await p.waitForTimeout(100);

// 1. drag point 3 of the h to the right by ~40 units, in both weights
const before = await nodePos(3), upp = await unitsPerPx();
let [cx, cy] = await nodeClient(3);
await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx + 20, cy, { steps: 4 }); await p.mouse.move(cx + 40 / upp, cy, { steps: 8 }); await p.mouse.up();
await p.waitForTimeout(100);
let after = await nodePos(3);
ok(Math.abs((after[0] - before[0]) - 40) <= 3 && Math.abs(after[1] - before[1]) <= 3, `drag moved point 3 by ~40 units (${(after[0] - before[0]).toFixed(1)}, ${(after[1] - before[1]).toFixed(1)})`);
let st = await p.evaluate(() => window.AquaDoc.nodeState('h', 0, 3));
ok(st.regular && !st.light && !st.black, `at Regular, a drag edits the Regular drawing only (${JSON.stringify(st)})`);
ok(await p.evaluate(() => document.querySelector('#docstate').textContent.startsWith('1 change')), 'top bar counts the change');
ok((await p.evaluate(() => window.AquaEngine.glyph('h', 78).d)) !== (await p.evaluate(() => { const k = window.AquaEngine.getDoc(); window.AquaEngine.setDoc(null); const d = window.AquaEngine.glyph('h', 78).d; window.AquaEngine.setDoc(k); return d; })), 'the engine draws the edited outline everywhere');

// 2. undo / redo
await p.keyboard.press('Control+z'); await p.waitForTimeout(100);
after = await nodePos(3); ok(Math.abs(after[0] - before[0]) < 0.6, 'undo puts the point back');
await p.keyboard.press('Control+Shift+z'); await p.waitForTimeout(100);
after = await nodePos(3); ok(Math.abs((after[0] - before[0]) - 40) <= 3, 'redo moves it again');

// 3. select + arrow nudge
[cx, cy] = await nodeClient(5); await p.mouse.click(cx, cy); await p.waitForTimeout(50);
ok(await p.evaluate(() => window.AquaEditor.state.sel.has(5) && window.AquaEditor.state.sel.size === 1), 'clicking a point selects it');
const b5 = await nodePos(5);
await p.keyboard.press('ArrowUp'); await p.keyboard.press('Shift+ArrowLeft'); await p.waitForTimeout(100);
after = await nodePos(5); ok(after[1] - b5[1] === 1 && b5[0] - after[0] === 10, `arrow keys nudge (up 1, left 10): ${after[0] - b5[0]}, ${after[1] - b5[1]}`);
ok(await p.locator('#selnudge').textContent().then(t => t.includes('nudged')), 'inspector shows the nudge');

// 4. snap: drag point 5 near the Small letters line and it lands on 521
[cx, cy] = await nodeClient(5);
const pos5 = await nodePos(5), dyPx = (pos5[1] - 521 + 4) / upp;   // aim 4 units below the line
await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx, cy + dyPx, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(100);
after = await nodePos(5); ok(after[1] === 521, `snaps to the Small letters guide (y ${after[1]})`);

// 4b. more than one point: Shift-click, a rectangle, a group drag, Backspace
[cx, cy] = await nodeClient(6); await p.keyboard.down('Shift'); await p.mouse.click(cx, cy); await p.keyboard.up('Shift'); await p.waitForTimeout(50);
ok(await p.evaluate(() => { const s = window.AquaEditor.state.sel; return s.size === 2 && s.has(5) && s.has(6); }), 'Shift-click adds a second point');
const ptsBefore = await p.evaluate(() => [...document.querySelectorAll('#nodes .node')].map(c => [+c.getAttribute('cx'), +c.getAttribute('cy')]));
const bb = await p.locator('#nodes').boundingBox();
await p.mouse.move(bb.x - 12, bb.y - 12); await p.mouse.down(); await p.mouse.move(bb.x + bb.width + 12, bb.y + bb.height + 12, { steps: 8 });
ok(await p.evaluate(() => !!document.querySelector('#cv .marquee')), 'dragging on empty canvas draws a rectangle');
await p.mouse.up(); await p.waitForTimeout(80);
const nAll = ptsBefore.length;
ok(await p.evaluate(n => window.AquaEditor.state.sel.size === n, nAll), `the rectangle selects every point inside it (${nAll})`);
[cx, cy] = await nodeClient(2); await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx + 10, cy, { steps: 3 }); await p.mouse.move(cx + 30 / upp, cy, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(100);
const ptsAfter = await p.evaluate(() => [...document.querySelectorAll('#nodes .node')].map(c => [+c.getAttribute('cx'), +c.getAttribute('cy')]));
ok(ptsAfter.every((q, i) => Math.abs((q[0] - ptsBefore[i][0]) - 30) <= 3), 'dragging one selected point moves the whole selection');
await p.keyboard.press('Control+z'); await p.waitForTimeout(80);
await p.keyboard.press('Escape'); await p.waitForTimeout(50);
ok(await p.evaluate(() => window.AquaEditor.state.sel.size === 0), 'Esc clears the selection');
// Space + drag looks around
const panBefore = await p.evaluate(() => [window.AquaEditor.state.pan.slice(), window.AquaDoc.changeCount()]);
await p.keyboard.down(' '); await p.mouse.move(bb.x + 40, bb.y + 40); await p.mouse.down(); await p.mouse.move(bb.x + 140, bb.y + 60, { steps: 5 }); await p.mouse.up(); await p.keyboard.up(' '); await p.waitForTimeout(80);
ok(await p.evaluate(([p0, n0]) => { const p1 = window.AquaEditor.state.pan; return Math.abs(p1[0] - p0[0]) > 20 && window.AquaDoc.changeCount() === n0; }, panBefore), 'Space + drag pans the canvas without editing anything');
await p.keyboard.press('0');
// add a point on the outline, then remove it again
const nPts = await p.evaluate(() => document.querySelectorAll('#nodes .node').length);
await p.keyboard.press('a'); await p.waitForTimeout(50);
const mid = await p.evaluate(() => { const E = window.AquaEngine, d = E.outline('h', 78); const sub = E.parsePath(d)[0]; const a = sub[0][0], b = sub[1][0]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; });
const midClient = await p.evaluate(([ux, uy]) => { const svg = document.getElementById('cv'), flip = document.getElementById('flip'); const pt = svg.createSVGPoint(); pt.x = ux; pt.y = uy; const c = pt.matrixTransform(flip.getScreenCTM()); return [c.x, c.y]; }, mid);
await p.mouse.click(midClient[0], midClient[1]); await p.waitForTimeout(120);
ok(await p.evaluate(n => document.querySelectorAll('#nodes .node').length === n + 1 && window.AquaEditor.state.sel.size === 1, nPts), `Add point puts a point on the outline (${nPts} → ${nPts + 1})`);
ok(await p.evaluate(() => window.AquaEngine.parsePath(window.AquaEngine.outline('h', 53))[0].length === window.AquaEngine.parsePath(window.AquaEngine.outline('h', 106))[0].length), 'both weights got the point');
p.removeAllListeners('dialog'); p.on('dialog', d => d.accept());
await p.keyboard.press('v'); await p.keyboard.press('Backspace'); await p.waitForTimeout(120);
ok(await p.evaluate(n => document.querySelectorAll('#nodes .node').length === n, nPts), 'Backspace removes it again');
p.removeAllListeners('dialog'); p.on('dialog', d => d.accept(d.type() === 'prompt' ? 'h · open' : undefined));
// measure
await p.keyboard.press('r'); await p.mouse.move(bb.x + 20, bb.y + 20); await p.mouse.down(); await p.mouse.move(bb.x + 120, bb.y + 20, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(80);
ok(await p.evaluate(() => !!document.querySelector('#cv .measure')), 'the measure tool draws a ruler');
await p.keyboard.press('Escape'); await p.keyboard.press('v');
// the cheat sheet
await p.keyboard.press('?'); await p.waitForTimeout(80);
ok(await p.evaluate(() => !!document.querySelector('#cheatsheet') && document.querySelector('#cheatsheet').textContent.includes('Space')), '? opens the cheat sheet');
await p.screenshot({ path: 'studio/shots/cheatsheet-light.png' });
await p.keyboard.press('Escape'); await p.waitForTimeout(50);
ok(await p.evaluate(() => !document.querySelector('#cheatsheet')), 'Esc closes it');
ok(await p.evaluate(() => document.querySelector('#save').classList.contains('attn') && !!document.querySelector('.savebar')), 'the Save button and the inspector remind you to save');

// 5. one weight at a time, as in a three-master editor (Fabio, 8 Dec: a point moved at Light
// must not move when he edits Regular)
await p.click('[data-act="weights"] b[data-stem="53"]'); await p.waitForTimeout(100);
[cx, cy] = await nodeClient(7); await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx + 25 / (await unitsPerPx()), cy, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(100);
await p.click('[data-act="weights"] b[data-stem="78"]'); await p.waitForTimeout(100);
[cx, cy] = await nodeClient(7); await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx, cy - 20 / (await unitsPerPx()), { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(100);
st = await p.evaluate(() => window.AquaDoc.nodeState('h', 0, 7));
ok(st.light && st.light.d[0] > 10 && Math.abs(st.light.d[1]) < 1e-6 && !st.black, `Light keeps its own move after Regular is edited (${JSON.stringify(st.light)})`);
ok(st.regular && st.regular.d[1] > 10, 'Regular holds its own move');
await p.click('[data-act="weights"] b[data-stem="106"]'); await p.waitForTimeout(100);
[cx, cy] = await nodeClient(7); await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx, cy - 30 / (await unitsPerPx()), { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(100);
st = await p.evaluate(() => window.AquaDoc.nodeState('h', 0, 7));
ok(st.black && Math.abs(st.light.d[1]) < 1e-6, `at Black, a drag edits Black only (${JSON.stringify(st)})`);
ok(await p.evaluate(() => !document.querySelector('[data-act="applyall"]').classList.contains('off')), '"Apply to all weights" lights up');
await p.click('[data-act="applyall"]'); await p.waitForTimeout(100);
st = await p.evaluate(() => window.AquaDoc.nodeState('h', 0, 7)); ok(st.light && st.light.d[1] === st.black.d[1] && !st.regular, 'apply to all copies Black onto the others');
await p.click('#linked'); await p.waitForTimeout(80);

// the Grow / shrink brush (Fabio, 8 Dec: shrink the s's oversized tip, every weight, saved)
{ await p.keyboard.press('b'); await p.waitForTimeout(80);
  ok(await p.evaluate(() => window.AquaEditor.state.tool === 'swell' && !!document.querySelector('.swellp')), 'B picks the Grow / shrink brush and shows its panel');
  const r = await p.evaluate(() => { const E = window.AquaEngine, ink = s => { const b = E.bbox(E.outline('h', s)); return b[2] - b[0]; }; return [ink(53), ink(106)]; });
  [cx, cy] = await nodeClient(0); await p.keyboard.down('Alt'); await p.mouse.dblclick(cx, cy); await p.keyboard.up('Alt'); await p.waitForTimeout(150);
  const after = await p.evaluate(() => { const v = window.AquaDoc.variant('h', 0); return { l: Object.keys(v.light).length, b: Object.keys(v.black).length }; });
  ok(after.l > 0 && after.b > 0, `a shrink lands in Light and Black (${JSON.stringify(after)})`);
  ok(await p.evaluate(() => window.AquaEngine.sameSkeleton(window.AquaEngine.outline('h', 53), window.AquaEngine.outline('h', 106)).ok), 'the weights still match point for point');
  await p.keyboard.press('v'); }

// 6. roundness
await p.locator('#nodes .node[data-i="9"]').click(); await p.waitForTimeout(50);
await p.locator('#round').fill('1.4'); await p.locator('#round').dispatchEvent('input'); await p.locator('#round').dispatchEvent('change'); await p.waitForTimeout(100);
st = await p.evaluate(() => window.AquaDoc.nodeState('h', 0, 9)); ok(st.light && Math.abs(st.light.r - 1.4) < 1e-9 && Math.abs(st.black.r - 1.4) < 1e-9, 'roundness slider sets r (all weights together)');
await p.click('#linked'); await p.waitForTimeout(50);

// 7. variation
await p.click('[data-act="savevar"]'); await p.waitForTimeout(150);
ok(await p.evaluate(() => window.AquaDoc.variants('h').length === 2 && window.AquaEditor.state.variant === 1), 'saved as a variation and selected it');
await p.click('[data-act="usevar"]'); await p.waitForTimeout(100);
ok(await p.evaluate(() => window.AquaDoc.used('h') === 1), 'the variation is now used in text');

// 8. health and matrix follow the edits
ok(await p.evaluate(() => document.querySelector('#matrix .c[data-ch="h"] .edited') !== null), 'matrix marks the h as changed');

// 9. save to a file, clear, reopen
const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#save')]);
const path = await dl.path(); const json = fs.readFileSync(path, 'utf8');
ok(JSON.parse(json).glyphs.h.variants.length === 2, 'saved file holds the h and its variation');
await p.evaluate(() => window.AquaDoc.clearAll()); await p.waitForTimeout(100);
ok(await p.evaluate(() => window.AquaDoc.changeCount() === 0), 'cleared');
await p.locator('#openfile').setInputFiles({ name: 'aqua-studio-edits.json', mimeType: 'application/json', buffer: Buffer.from(json) }); await p.waitForTimeout(200);
ok(await p.evaluate(() => window.AquaDoc.variants('h').length === 2), 'reopened the file');

// 10. autosave survives a reload
await p.reload({ waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
ok(await p.evaluate(() => window.AquaDoc.variants('h').length === 2), 'edits survive a reload (autosave)');

// 11. import: export the Black sheet, move the n's first point, drop it back
const sheet = await p.evaluate(() => window.AquaEngine.exportSVG(106));
// move the n's first point 25 to the right — and the closing point that sits on it, as Illustrator would
const moved = sheet.replace(/<path id="glyph\.n" d="([^"]*)"/, (m, d) => {
  const [, x, y] = /^M([-\d.]+) ([-\d.]+)/.exec(d);
  return `<path id="glyph.n" d="${d.split(`${x} ${y}`).join(`${(+x + 25).toFixed(1)} ${y}`)}"`; });
ok(moved !== sheet, 'made a sheet with the n moved');
await p.goto('http://localhost:8000/studio/?room=Import&theme=light', { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
await p.locator('#svgfile').setInputFiles({ name: 'aqua-black-106.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(moved) }); await p.waitForTimeout(800);
const rowText = await p.evaluate(() => [...document.querySelectorAll('tbody tr')].map(tr => tr.innerText.replace(/\s+/g, ' ')).join(' | '));
ok(/n \d+ points.*?units moved/.test(rowText), 'import shows the n as moved');
ok((rowText.match(/unchanged/g) || []).length >= 25, 'and the rest as unchanged');
ok(await p.evaluate(() => document.querySelectorAll('input[type=checkbox][data-ch]').length === 1), 'only the n is ticked to bring in');
await p.screenshot({ path: 'studio/shots/import-review-light.png' });
await p.click('[data-bring]'); await p.waitForTimeout(300);
ok(await p.evaluate(() => window.AquaDoc.hasMaster('n') && window.AquaEngine.kindOf('n') === 'drawn'), 'the n is now a drawn weight');
const n106 = await p.evaluate(() => window.AquaEngine.parsePath(window.AquaEngine.glyph('n', 106).d)[0][0][0][0]);
const n53 = await p.evaluate(() => window.AquaEngine.parsePath(window.AquaEngine.glyph('n', 53).d)[0][0][0][0]);
ok(Math.abs(n106 - 283.5) < 0.2 && Math.abs(n53 - 232) < 0.2, `Black took the moved point (${n106}) and Light kept the rules (${n53})`);

// 12. forget it
await p.goto('http://localhost:8000/studio/?room=Glyphs&glyph=n&stem=106&theme=light', { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
await p.click('[data-act="forget"]'); await p.waitForTimeout(150);
ok(await p.evaluate(() => !window.AquaDoc.hasMaster('n') && window.AquaEngine.kindOf('n') === 'parametric'), 'forgetting the drawing restores the rules');

await p.evaluate(() => { window.AquaDoc.clearAll(); localStorage.clear(); });

// ── Milestone 3: spacing edits and the built font ──
await p.goto('http://localhost:8000/studio/?room=Spacing&theme=light&stem=106', { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
await p.evaluate(() => { window.AquaDoc.clearAll(); });
await p.waitForTimeout(100);
const advB0 = await p.evaluate(() => window.AquaEngine.glyph('B', 106).w);
await p.click('#fromink'); await p.waitForTimeout(150);
const advB1 = await p.evaluate(() => window.AquaEngine.glyph('B', 106).w);
ok(Math.abs(advB0 - 400) < 0.1 && Math.abs(advB1 - 453) < 0.1, `room from ink: B width ${advB0} → ${advB1}`);
await p.click('[data-edge="n"][data-side="1"] b[data-k="o"]'); await p.waitForTimeout(150);
ok(await p.evaluate(() => window.AquaEngine.shapeOf('n') === 'fo'), 'edge class of n set to flat · open');
await p.locator('input[data-pair="ma"]').fill('-40'); await p.locator('input[data-pair="ma"]').dispatchEvent('change'); await p.waitForTimeout(150);
ok(await p.evaluate(() => window.AquaEngine.kernOf('ma') === -40), 'pair ma changed to -40');
await p.locator('#np').fill('zz'); await p.locator('#nv').fill('-9'); await p.click('#addpair'); await p.waitForTimeout(150);
ok(await p.evaluate(() => window.AquaEngine.kernOf('zz') === -9 && window.AquaDoc.changeCount() >= 4), 'new pair zz added and counted');
await p.click('a[data-drop="zz"]'); await p.waitForTimeout(150);
ok(await p.evaluate(() => window.AquaEngine.kernOf('zz') === 0), 'pair removed again');
await p.goto('http://localhost:8000/studio/?room=Test&theme=light&stem=106&real=1', { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
await p.waitForFunction(() => document.querySelector('.realfont'), null, { timeout: 5000 });
// give the font its moment to load before asking (the check raced the download and failed now and then)
await p.evaluate(() => document.fonts.load('40px AquaVF')).catch(() => {});
ok(await p.evaluate(() => document.fonts.check("40px AquaVF")), 'the built font loads in the Test room');
await p.screenshot({ path: 'studio/shots/test-realfont-light.png' });
await p.evaluate(() => { window.AquaDoc.clearAll(); localStorage.clear(); });

// ── Milestone 4: a new letter from drops, and a traced image ──
await p.goto('http://localhost:8000/studio/?room=Glyphs&theme=light&glyph=a&stem=106', { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
await p.evaluate(() => { window.AquaDoc.clearAll(); });
p.removeAllListeners('dialog'); p.on('dialog', d => d.accept());
// a capital: Aqua's rules already draw it, so the dialog offers to bring an A in as it is
// (the figures are in the set from the start since the December 2026 reshape)
await p.click('[data-act="newletter"]'); await p.waitForSelector('#newletter');
ok(await p.evaluate(() => document.querySelectorAll('#nl-keys b').length > 20 && [...document.querySelectorAll('#nl-keys b')].some(b => b.textContent === 'A')), 'the new-letter dialog lists the free keys');
await p.locator('#nl-ch').fill('A'); await p.waitForTimeout(50);
ok(await p.evaluate(() => !document.querySelector('input[value="rules"]').disabled && document.querySelector('#nl-cat').value === 'Capitals' && document.querySelector('#nl-height b.on').dataset.h === 'caps'), 'typing A offers Aqua\'s rules and guesses Capitals · Capitals');
await p.click('input[value="rules"]'); await p.click('#nl-go'); await p.waitForTimeout(200);
ok(await p.evaluate(() => window.AquaEngine.allChars().includes('A') && window.AquaStudio.S.glyph === 'A' && window.AquaEngine.kindOf('A') === 'parametric' && !!document.querySelector('#nodes .node')), 'the A joins the set, drawn by the rules, open for editing');
ok(await p.evaluate(() => document.querySelector('#matrix .c[data-ch="A"]') !== null && window.AquaStudio.S.health['A'] !== undefined), 'the matrix and the health know the A');
await p.goto('http://localhost:8000/studio/?room=Health&theme=light', { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
ok(await p.evaluate(() => document.body.innerText.includes('Glyphs in Aqua') && document.body.innerText.includes('Capitals · 14') && document.body.innerText.includes('Numbers · 10') && document.body.innerText.includes('Letters · 26')), 'the Health room counts the set by category');
await p.locator('#newcat').fill('Arrows'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
ok(await p.evaluate(() => window.AquaDoc.categories().includes('Arrows') && document.body.innerText.includes('Arrows · 0')), 'a category can be added');
await p.click('[data-dropx="A"]'); await p.waitForTimeout(200);
ok(await p.evaluate(() => !window.AquaEngine.allChars().includes('A') && !!document.querySelector('[data-addx="A"]')), 'and the A can leave the set again from the Health room');
await p.screenshot({ path: 'studio/shots/health-set-light.png' });
// a new letter from drops, through the dialog
await p.goto('http://localhost:8000/studio/?room=Glyphs&theme=light&glyph=a&stem=106', { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
await p.keyboard.press('Control+n'); await p.waitForSelector('#newletter');
await p.locator('#nl-ch').fill('L'); await p.locator('#nl-name').fill('L'); await p.waitForTimeout(50);
ok(await p.evaluate(() => document.querySelector('input[value="rules"]').checked && document.querySelector('#nl-from').textContent.includes('a stem and a bar')), 'for an L the dialog offers Aqua\'s construction first: a stem and a bar');
await p.screenshot({ path: 'studio/shots/newletter-dialog-light.png' });
await p.click('input[value="blank"]');
await p.keyboard.press('Enter'); await p.waitForTimeout(200);
ok(await p.evaluate(() => window.AquaStudio.S.newKey === 'L' && !!document.querySelector('#tiles')), 'a new letter opens the drops room');
ok(await p.evaluate(() => window.AquaDoc.newGlyphs().L.category === 'Capitals' && window.AquaDoc.newGlyphs().L.height === 'caps'), 'with its category and height set from the key');
const tileClient = (ux, uy) => p.evaluate(([ux, uy]) => { const svg = document.getElementById('cv'), flip = document.getElementById('flip'); const pt = svg.createSVGPoint(); pt.x = ux; pt.y = uy; const c = pt.matrixTransform(flip.getScreenCTM()); return [c.x, c.y]; }, [ux, uy]);
await p.keyboard.press('s'); await p.waitForTimeout(100);   // the Stroke tool: taps continue the stroke, however far apart
ok(await p.evaluate(() => window.AquaNew.state.tool === 'add'), 'S picks the Stroke tool');
for (const [x, y] of [[40, 680], [40, 520], [40, 360], [40, 200], [40, 40], [40, 0], [200, 0], [360, 0]]) { const [cx, cy] = await tileClient(x, y); await p.mouse.click(cx, cy); await p.waitForTimeout(60); }
let strokes = await p.evaluate(() => window.AquaDoc.newGlyphs().L.strokes);
ok(strokes.length === 1 && strokes[0].length === 8, `eight taps make one stroke of eight drops (${strokes.map(s => s.length).join('+')})`);
ok(await p.evaluate(() => !!document.querySelector('#skin')), 'the stroked outline draws on the canvas');
await p.click('[data-act="use"]'); await p.waitForTimeout(200);
ok(await p.evaluate(() => window.AquaEngine.allChars().includes('L') && window.AquaEngine.kindOf('L') === 'drops'), 'Add to Aqua puts the L in the set');
ok(await p.evaluate(() => window.AquaEngine.layout('aLa', 78).glyphs.length === 3), 'the L lays out in text');
ok(await p.evaluate(() => window.AquaStudio.S.health.L && window.AquaStudio.S.health.L.compatible), 'the L has a health score and blends across weights');
// erase the corner drop: the stroke splits in two
await p.click('#tools [data-tool="erase"]'); await p.waitForTimeout(100);
let [ex, ey] = await tileClient(40, 200); await p.mouse.click(ex, ey); await p.waitForTimeout(150);
strokes = await p.evaluate(() => window.AquaDoc.newGlyphs().L.strokes);
ok(strokes.length === 2, `erasing a middle drop splits the stroke (${strokes.map(s => s.length).join('+')})`);
await p.keyboard.press('Control+z'); await p.waitForTimeout(150);
ok(await p.evaluate(() => window.AquaDoc.newGlyphs().L.strokes.length === 1), 'undo joins it back');
await p.screenshot({ path: 'studio/shots/newglyph-light.png' });
// trace: render the engine's own "a" at Black to a PNG and hand it to the tracer
const traced = await p.evaluate(async () => {
  const E = window.AquaEngine; const g = E.glyph('a', 106); const b = E.bbox(g.d);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.xmin} ${-b.ymax} ${b.xmax - b.xmin} ${b.ymax - b.ymin}" width="${Math.round(b.xmax - b.xmin)}" height="${Math.round(b.ymax - b.ymin)}"><g transform="scale(1,-1)"><path d="${g.d}" fill="#000" fill-rule="evenodd"/></g></svg>`;
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode();
  const strokes = window.AquaNew.traceImage(im, { x: 0, y: b.ymin, w: b.xmax - b.xmin, h: b.ymax - b.ymin });
  return { n: strokes.length, drops: strokes.reduce((k, s) => k + s.length, 0), first: strokes[0] };
});
ok(traced.n >= 1 && traced.drops >= 6, `tracing an image of the a gives ${traced.n} stroke(s), ${traced.drops} drops`);
// a suggested structure from the library: an ampersand, then the button in the room
await p.keyboard.press('Control+n'); await p.waitForSelector('#newletter');
await p.locator('#nl-ch').fill('&'); await p.locator('#nl-name').fill('ampersand'); await p.waitForTimeout(50);
ok(await p.evaluate(() => !document.querySelector('input[value="suggest"]').disabled && document.querySelector('#nl-from').textContent.includes('loop')), 'the dialog describes the library\'s ampersand');
await p.click('input[value="suggest"]'); await p.click('#nl-go'); await p.waitForTimeout(250);
const amp = await p.evaluate(() => window.AquaDoc.newGlyphs().ampersand);
ok(amp && amp.strokes.length === 2 && amp.strokes[0].length >= 6 && amp.category === 'Punctuation' && await p.evaluate(() => !!document.querySelector('#skin')), `the ampersand starts from the suggested structure (${amp && amp.strokes[0].length} drops) and draws`);
ok(await p.evaluate(() => [...document.querySelectorAll('[data-act="suggest"]')].length === 1), 'the room offers to replace it with the suggestion again');
await p.screenshot({ path: 'studio/shots/newglyph-suggest-light.png' });
// liquid joins: a T from two strokes gets two webs at every weight; the toggle turns them off
const liq = await p.evaluate(() => { const E = window.AquaEngine; const g = { ch: 'T', strokes: [[[0, 720], [440, 720]], [[220, 720], [220, 0]]], thick: 1, ends: 'round', round: 0.5 };
  const n = s => E.parsePath(E.dropsOutline(g, s)).length; return { on: [n(53), n(78), n(106)], off: E.parsePath(E.dropsOutline({ ...g, liquid: false }, 106)).length, webs: E.webs(g, 106).length }; });
ok(liq.on.every(n => n === 4) && liq.off === 2 && liq.webs === 2, `a T from two strokes gets two webs at every weight (${liq.on.join('/')} contours, ${liq.off} plain)`);
ok(await p.evaluate(() => document.querySelector('#ngliquid') && document.querySelector('#ngliquid').checked), 'the drops room offers "Joins flow like water", on by default');
await p.click('#ngliquid'); await p.waitForTimeout(150);
ok(await p.evaluate(() => window.AquaDoc.newGlyphs().ampersand.liquid === false), 'and it can be switched off per letter');
// simplify: the s by rules has 354 points; the redraw keeps the shape with a few dozen, in both weights
await p.goto('http://localhost:8000/studio/?room=Glyphs&theme=light&glyph=s&stem=106', { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
ok(await p.evaluate(() => document.querySelectorAll('#nodes .node').length < 40 && !window.AquaStudio.S.health.s.flags.some(f => /Too many/.test(f.text))), `the s by rules is polished into ${await p.evaluate(() => document.querySelectorAll('#nodes .node').length)} points`);
await p.evaluate(() => { window.AquaEngine.POLISH.delete('s'); window.AquaStudio.renderRoom(); }); await p.waitForTimeout(150);
ok(await p.evaluate(() => document.querySelector('[data-act="tidy"]') !== null && document.querySelectorAll('#nodes .node').length > 300), 'unpolished, the s offers "Tidy up"');
await p.click('[data-act="tidy"]'); await p.waitForTimeout(600);
const simp = await p.evaluate(() => { const E = window.AquaEngine; const n = s => E.parsePath(E.outline('s', s)).map(x => x.length).join('+'); return { n106: n(106), n53: n(53), kind: E.kindOf('s'), nodes: document.querySelectorAll('#nodes .node').length, src: E.masterPair('s').source }; });
ok(simp.kind === 'drawn' && simp.src === 'tidied' && simp.nodes < 40 && simp.n106 === simp.n53, `Tidy redraws the s with ${simp.nodes} points, the same in both weights`);
ok(await p.evaluate(() => { const h = window.AquaStudio.S.health.s; return h.compatible && !h.flags.some(f => /Too many points/.test(f.text)); }), 'blends across weights and is no longer flagged as a trace');
await p.screenshot({ path: 'studio/shots/glyphs-simplified-light.png' });
await p.click('[data-act="forget"]'); await p.waitForTimeout(200);
ok(await p.evaluate(() => window.AquaEngine.kindOf('s') === 'parametric' && document.querySelectorAll('#nodes .node').length > 300), '"Forget the tidy" brings the rules back');
await p.evaluate(() => { window.AquaEngine.POLISH.add('s'); });
// ── Aqua's construction: a capital from the family's parts, through the dialog ──
await p.goto('http://localhost:8000/studio/?room=Glyphs&theme=light&glyph=a&stem=106', { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
await p.evaluate(() => { window.AquaDoc.clearAll(); });
await p.keyboard.press('Control+n'); await p.waitForSelector('#newletter');
await p.locator('#nl-ch').fill('H'); await p.waitForTimeout(50);
ok(await p.evaluate(() => document.querySelector('input[value="rules"]').checked && document.querySelector('#nl-from').textContent.includes('two stems and a bar')), 'typing H offers Aqua\'s construction: two stems and a bar');
await p.keyboard.press('Enter'); await p.waitForTimeout(250);
const H = await p.evaluate(() => { const E = window.AquaEngine; const n = s => E.parsePath(E.outline('H', s)).map(x => x.length).join('+'); return { inSet: E.allChars().includes('H'), kind: E.kindOf('H'), glyph: window.AquaStudio.S.glyph, n106: n(106), n53: n(53), health: window.AquaStudio.S.health.H && window.AquaStudio.S.health.H.compatible }; });
ok(H.inSet && H.kind === 'parametric' && H.glyph === 'H' && H.n106 === H.n53 && H.health, `the H joins the set, built from the parts, ${H.n106} points at every weight`);
await p.screenshot({ path: 'studio/shots/glyphs-construction-H-light.png' });
// every glyph Aqua can build has the same structure at every weight
const allBuilt = await p.evaluate(() => { const E = window.AquaEngine; let bad = 0; for (const c of E.spareChars()) { const n = s => E.parsePath(E.outline(c, s)).map(x => x.length).join('+'); if (n(53) !== n(106) || n(78) !== n(106)) bad++; } return { n: E.spareChars().length, bad }; });
ok(allBuilt.bad === 0 && allBuilt.n > 120, `all ${allBuilt.n} buildable glyphs keep their structure across the weights`);
// the Health room: add all the capitals in one go
await p.goto('http://localhost:8000/studio/?room=Health&theme=light', { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
await p.click('[data-addall="Capitals"]'); await p.waitForTimeout(400);
ok(await p.evaluate(() => window.AquaEngine.allChars().filter(c => /^[A-Z]$/.test(c)).length === 26 && document.body.innerText.includes('Capitals · 26')), 'the Health room brings in all the capitals at once');
await p.screenshot({ path: 'studio/shots/health-capitals-light.png' });
// copy and paste between outline letters: the o's outer contour into the i
await p.goto('http://localhost:8000/studio/?room=Glyphs&theme=light&glyph=o&stem=106', { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
await p.locator('#nodes .node[data-i="0"]').click(); await p.keyboard.press('Control+c'); await p.waitForTimeout(80);
ok(await p.evaluate(() => { const c = window.AquaDoc.clip(); return c && c.kind === 'contours' && c.n === 1 && c.from === 'o'; }), 'Cmd/Ctrl+C copies the contour under the selected point, at both weights');
await p.goto('http://localhost:8000/studio/?room=Glyphs&theme=light&glyph=i&stem=106', { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
const iBefore = await p.evaluate(() => document.querySelectorAll('#nodes .node').length);
await p.keyboard.press('Control+v'); await p.waitForTimeout(200);
const iAfter = await p.evaluate(() => { const E = window.AquaEngine; return { nodes: document.querySelectorAll('#nodes .node').length, sel: window.AquaEditor.state.sel.size, same: E.parsePath(E.outline('i', 53)).length === E.parsePath(E.outline('i', 106)).length }; });
ok(iAfter.nodes === iBefore + 6 && iAfter.sel === 6 && iAfter.same, `Cmd/Ctrl+V pastes it into the i (${iBefore} → ${iAfter.nodes} points), selected, in both weights`);
await p.keyboard.press('Control+z'); await p.waitForTimeout(100);
ok(await p.evaluate(n => document.querySelectorAll('#nodes .node').length === n, iBefore), 'and undo takes it out again');
// the blob tool: blobs that touch merge like water
await p.evaluate(() => { window.AquaDoc.clearAll(); });
await p.keyboard.press('Control+n'); await p.waitForSelector('#newletter');
await p.locator('#nl-ch').fill('W'); await p.locator('#nl-name').fill('wave'); await p.click('input[value="blank"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
ok(await p.evaluate(() => window.AquaNew.state.tool === 'blob'), 'a new drops letter starts with the blob tool');
const tile2 = (ux, uy) => p.evaluate(([ux, uy]) => { const svg = document.getElementById('cv'), flip = document.getElementById('flip'); const pt = svg.createSVGPoint(); pt.x = ux; pt.y = uy; const c = pt.matrixTransform(flip.getScreenCTM()); return [c.x, c.y]; }, [ux, uy]);
for (const [x, y] of [[40, 0], [40, 40], [40, 80], [40, 200], [40, 240]]) { const [cx, cy] = await tile2(x, y); await p.mouse.click(cx, cy); await p.waitForTimeout(60); }
let stw = await p.evaluate(() => window.AquaDoc.newGlyphs().wave.strokes.map(s => s.length));
ok(stw.join('+') === '3+2', `blobs that touch join into a stroke, a far one starts another (${stw.join('+')})`);
for (const [x, y] of [[40, 120], [40, 160]]) { const [cx, cy] = await tile2(x, y); await p.mouse.click(cx, cy); await p.waitForTimeout(60); }
stw = await p.evaluate(() => window.AquaDoc.newGlyphs().wave.strokes.map(s => s.length));
ok(stw.join('+') === '7', `a blob between two strokes bridges them into one (${stw.join('+')})`);
{ const [cx, cy] = await tile2(80, 80); await p.mouse.click(cx, cy); await p.waitForTimeout(60); }
stw = await p.evaluate(() => window.AquaDoc.newGlyphs().wave.strokes.map(s => s.length));
ok(stw.join('+') === '7+2', `a blob beside the middle of a stroke starts a branch (${stw.join('+')})`);
await p.screenshot({ path: 'studio/shots/newglyph-blob-light.png' });
await p.keyboard.press('Escape'); await p.keyboard.press('Control+c'); await p.waitForTimeout(60);
await p.keyboard.press('Control+n'); await p.waitForSelector('#newletter');
await p.locator('#nl-ch').fill('X'); await p.locator('#nl-name').fill('wave2'); await p.click('input[value="blank"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
await p.keyboard.press('Control+v'); await p.waitForTimeout(150);
ok(await p.evaluate(() => window.AquaDoc.newGlyphs().wave2.strokes.length === 2), 'strokes copy and paste between drops letters');
await p.evaluate(() => { window.AquaDoc.clearAll(); localStorage.clear(); });
// ── handles: pulled one at a time, kept as offsets, a smooth point stays smooth; and Preview ──
await p.goto('http://localhost:8000/studio/?room=Glyphs&theme=light&glyph=o&stem=106', { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
await p.evaluate(() => { window.AquaDoc.clearAll(); });
await p.locator('#nodes .node').nth(1).click(); await p.waitForTimeout(150);
ok(await p.locator('#hlines .handle').count() === 2, 'a selected point shows its two handles');
{ const bb = await p.locator('#hlines .handle').first().boundingBox();
  await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.mouse.move(bb.x + 40, bb.y - 30, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(150); }
ok(await p.evaluate(() => { const e = window.AquaEngine.getDoc().glyphs.o.variants[0].black[1]; return !!(e && e.hi && e.ho && e.d[0] === 0 && e.d[1] === 0); }), 'pulling a handle stores it as an offset, the point stays put, and the smooth partner turns with it');
await p.keyboard.press('Control+z'); await p.waitForTimeout(150);
ok(await p.evaluate(() => !window.AquaEngine.getDoc().glyphs.o || !Object.keys(window.AquaEngine.getDoc().glyphs.o.variants[0].black).length), 'undo takes the handle back');
await p.keyboard.press('p'); await p.waitForTimeout(150);
ok(await p.evaluate(() => document.getElementById('canvas').classList.contains('clean') && getComputedStyle(document.getElementById('nodes')).display === 'none'), 'P shows the letter clean, without points or guides');
await p.keyboard.press('p'); await p.evaluate(() => { window.AquaDoc.clearAll(); localStorage.clear(); });

// ── Create: pour a glyph out of water ──
await p.evaluate(() => { localStorage.removeItem('aqua.create'); window.AquaDoc.clearAll(); });
await p.goto('http://localhost:8000/studio/?room=Create&theme=light&stem=78', { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
ok(await p.locator('#csvg').count() === 1 && await p.locator('.cr-empty').count() === 1, 'the Create room opens on an empty canvas');
ok(await p.evaluate(() => window.AquaCreate.state.model.construct === true && !!document.querySelector('#cr-build .on[data-b="1"]')), 'water starts Built (construction), as Fabio asked on 8 Dec');
// the tests below were written for free water: switch it to Free, as a designer would for an exception
await p.click('#cr-build [data-b="0"]'); await p.waitForTimeout(80);
ok(await p.evaluate(() => !window.AquaCreate.state.model.construct), 'Free switches construction off');
await p.evaluate(() => { window.AquaCreate.state.tool = 'drop'; window.AquaStudio.renderRoom(); });
await p.fill('#cr-ch', '@'); await p.waitForTimeout(900);
ok(await p.evaluate(() => /variation/.test(document.getElementById('cr-status').textContent) && !!document.querySelector('#ref path')), 'typing @ says it will be a variation and shows Aqua\'s @ dim behind');
{ const at = (x, y) => p.evaluate(([x, y]) => { const g = document.getElementById('cg'), svg = document.getElementById('csvg'), pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const q = pt.matrixTransform(g.getScreenCTM()); return [q.x, q.y]; }, [x, y]);
  const tap = async (x, y) => { const [a, c] = await at(x, y); await p.mouse.click(a, c); await p.waitForTimeout(80); };
  const drag = async pts => { let [a, c] = await at(...pts[0]); await p.mouse.move(a, c); await p.mouse.down(); for (const q of pts.slice(1)) { [a, c] = await at(...q); await p.mouse.move(a, c, { steps: 2 }); } await p.mouse.up(); await p.waitForTimeout(120); };
  await tap(150, 300); await tap(260, 300);
  ok(await p.evaluate(() => window.AquaCreate.state.model.drops.length === 2 && window.AquaEngine.waterLoops(window.AquaCreate.state.model, 78).length === 1), 'two drops tapped close together melt into one');
  await drag([[260, 300], [400, 300]]);
  ok(await p.evaluate(() => window.AquaEngine.waterLoops(window.AquaCreate.state.model, 78).length === 2), 'dragging one away pulls them apart');
  await p.keyboard.press('Control+z'); await p.waitForTimeout(120);
  ok(await p.evaluate(() => window.AquaCreate.state.model.drops[1].x === 260), 'undo puts the drop back');
  await p.click('[data-act="fresh"]'); await p.fill('#cr-ch', '@'); await p.waitForTimeout(900);
  await p.click('[data-tool="pour"]');
  const ring = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  await drag(ring(330, 250, 100, 110, 90, 450, 30));
  await drag([[440, 360], [440, 250], [445, 170], [490, 140], [560, 170], [610, 280], ...ring(330, 270, 285, 300, 0, 320, 36).slice(1)]);
  ok(await p.evaluate(() => { const m = window.AquaCreate.state.model; return m.pours.length === 2 && m.pours[1].pts[0].w > m.pours[1].pts[m.pours[1].pts.length - 1].w; }), 'a pour swells where it starts and thins to a tail');
  await p.click('[data-tool="bend"]'); await drag([[330, -30], [330, -70]]);
  ok(await p.evaluate(() => Math.min(...window.AquaCreate.state.model.pours[1].pts.map(q => q.y)) < -40), 'bend pulls a pour softly');
}
await p.click('#cr-interpret'); await p.waitForTimeout(300);
ok(await p.evaluate(() => { const r = window.AquaCreate.state.result; return r && r.ok && window.AquaEngine.sameSkeleton(r.black, r.light).ok; }), 'interpret finds the same points at Light and Black');
await p.click('#cr-add'); await p.waitForTimeout(300);
ok(await p.evaluate(() => { const E = window.AquaEngine, c = E.allChars().find(c => E.kindOf(c) === 'water' && E.newGlyphFor(c).alternateOf === '@'); const g = c && E.newGlyphFor(c); return g && g.alternateOf === '@' && g.name === 'at.alt1' && E.glyph(c, 53).d !== E.glyph(c, 106).d; }), 'Add to Aqua keeps it beside the @ as at.alt1, drawn at every weight');
await p.evaluate(() => window.AquaStudio.setGlyph('@')); await p.waitForTimeout(200);
ok(await p.evaluate(() => [...document.querySelectorAll('#vars .var.poured')].some(v => /at\.alt1/.test(v.textContent))), 'the Glyphs room lists the poured at.alt1 under Variations of @');
ok(await p.evaluate(() => { const alt = Object.values(window.AquaDoc.newGlyphs()).find(g => g.alternateOf === '@').ch; return !document.querySelector(`#matrix [data-ch="${alt}"]`) && !!document.querySelector('#matrix [data-ch="@"] .vbadge'); }), 'the variation lives inside the @: no tile of its own, a count on the @');
await p.waitForTimeout(3500);
ok(await p.evaluate(async () => (await window.AquaVersions.list()).length >= 1), 'every change is kept in the History, automatically');
await p.click('#histbtn'); await p.waitForTimeout(300);
ok(await p.evaluate(() => document.querySelectorAll('#history .hrow').length >= 1), 'the History panel lists the versions');
await p.keyboard.press('Escape');
await p.evaluate(() => window.AquaStudio.go('Create')); await p.waitForTimeout(200);
{ const before = await p.evaluate(() => window.AquaCreate.state.result && window.AquaCreate.state.result.points);
  await p.evaluate(() => window.AquaCreate.interpret()); await p.click('#cr-tidy'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const r = window.AquaCreate.state.result; return r.ok && r.dev <= 6 && window.AquaEngine.sameSkeleton(r.black, r.light).ok; }), 'Tidy up keeps a clean drawing that still follows the water at both weights'); }
// precise editing: a node moved by the arrows, a width typed in, the brush cutting a pour in two
await p.evaluate(() => { const c = window.AquaCreate.state; c.model = { drops: [], pours: [{ pts: [{ x: 100, y: 300, w: 1 }, { x: 300, y: 300, w: 1 }, { x: 500, y: 300, w: 1 }] }], tension: 0.5 }; c.sel = []; c.tool = 'edit'; window.AquaStudio.renderRoom(); });
{ const [sx, sy] = await p.evaluate(() => { const g = document.getElementById('cg'), svg = document.getElementById('csvg'), pt = svg.createSVGPoint(); pt.x = 300; pt.y = 300; const q = pt.matrixTransform(g.getScreenCTM()); return [q.x, q.y]; });
  await p.mouse.click(sx, sy); await p.waitForTimeout(100); await p.keyboard.press('ArrowUp'); await p.keyboard.press('Shift+ArrowRight'); await p.waitForTimeout(100); }
ok(await p.evaluate(() => { const q = window.AquaCreate.state.model.pours[0].pts[1]; return q.x === 310 && q.y === 301; }), 'Edit: a node nudged one unit up and ten right, exactly');
await p.fill('#nw', '0.5'); await p.press('#nw', 'Enter'); await p.waitForTimeout(150);
ok(await p.evaluate(() => window.AquaCreate.state.model.pours[0].pts[1].w === 0.5), 'a width typed in sets the water there');
await p.evaluate(() => { const c = window.AquaCreate.state; c.tool = 'erase'; c.brush = 12; window.AquaStudio.renderRoom(); });
{ const [sx, sy] = await p.evaluate(() => { const g = document.getElementById('cg'), svg = document.getElementById('csvg'), pt = svg.createSVGPoint(); pt.x = 200; pt.y = 300; const q = pt.matrixTransform(g.getScreenCTM()); return [q.x, q.y]; });
  await p.mouse.click(sx, sy); await p.waitForTimeout(150); }
ok(await p.evaluate(() => { const P = window.AquaCreate.state.model.pours; return P.length === 2 && Math.max(...P[0].pts.map(q => q.x)) < 200 && Math.min(...P[1].pts.map(q => q.x)) > 200; }), 'the eraser brush cuts the pour where it passes, and only there');
// Refine and Shape up: a wobbly ring becomes a true ellipse, a wobbly stroke a straight line
await p.evaluate(() => { const c = window.AquaCreate.state; let sd = 7; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647 - 0.5; };
  const ring = Array.from({ length: 31 }, (_, i) => { const a = Math.PI / 2 + 2 * Math.PI * i / 30; return { x: 200 + (100 + 16 * r()) * Math.cos(a), y: 300 + (120 + 16 * r()) * Math.sin(a), w: 0.8 + 0.2 * r() }; }); ring[30] = Object.assign({}, ring[0]);
  const line = Array.from({ length: 21 }, (_, i) => ({ x: 400 + 6 * i + 12 * r(), y: 20 * i + 12 * r(), w: 1 + 0.3 * r() }));
  c.model = { drops: [], pours: [{ pts: ring }, { pts: line }], tension: 0.5 }; window.AquaCreate.shapeUp(); window.AquaStudio.renderRoom(); });
ok(await p.evaluate(() => { const [R, L] = window.AquaCreate.state.model.pours; const ws = new Set(R.pts.map(q => q.w)); return R.pts.length === 13 && ws.size === 1 && L.pts.length === 3 && Math.abs((L.pts[1].x - L.pts[0].x) * (L.pts[2].y - L.pts[0].y) - (L.pts[1].y - L.pts[0].y) * (L.pts[2].x - L.pts[0].x)) / Math.hypot(L.pts[2].x - L.pts[0].x, L.pts[2].y - L.pts[0].y) < 0.5; }), 'Shape up: the wobbly ring is a true ellipse with an even wall, the wobbly stroke a straight line');
await p.evaluate(() => { const c = window.AquaCreate.state; c.model = { drops: [], pours: [{ pts: Array.from({ length: 25 }, (_, i) => ({ x: 100 + 15 * i, y: 300 + (i % 2 ? 14 : -14), w: 1 })) }], tension: 0.5 }; c.tool = 'refine'; c.brush = 200; window.AquaStudio.renderRoom(); });
{ const at = (x, y) => p.evaluate(([x, y]) => { const g = document.getElementById('cg'), svg = document.getElementById('csvg'), pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const q = pt.matrixTransform(g.getScreenCTM()); return [q.x, q.y]; }, [x, y]);
  let [a, c] = await at(150, 300); await p.mouse.move(a, c); await p.mouse.down(); for (const x of [200, 250, 300, 350, 400, 450, 300, 200, 300, 400]) { [a, c] = await at(x, 300); await p.mouse.move(a, c, { steps: 3 }); } await p.mouse.up(); await p.waitForTimeout(150); }
ok(await p.evaluate(() => { const P = window.AquaCreate.state.model.pours[0].pts; return P.length < 25 && Math.max(...P.slice(1, -1).map(q => Math.abs(q.y - 300))) < 6; }), 'the Refine brush calms a zigzag: fewer points, almost straight');
// Clean up: flaws marked, Calm melts them, Fix all fixes the rest, a stroke told it is straight
await p.evaluate(() => { const c = window.AquaCreate.state; let sd = 11; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647 - 0.5; };
  const ring = Array.from({ length: 31 }, (_, i) => { const a = Math.PI / 2 + 2 * Math.PI * i / 30; return { x: 200 + (100 + 18 * r()) * Math.cos(a), y: 300 + (120 + 18 * r()) * Math.sin(a), w: 0.8 + 0.4 * r() }; }); ring[30] = Object.assign({}, ring[0]);
  c.model = { drops: [], pours: [{ pts: ring }, { pts: [{ x: 420, y: 0, w: 1 }, { x: 450, y: 150, w: 1.3 }, { x: 470, y: 300, w: 1 }] }, { pts: [{ x: 472, y: 305, w: 1 }, { x: 500, y: 500, w: 1 }] }], tension: 0.5 }; c.tool = 'drop'; window.AquaStudio.renderRoom(); });
ok(await p.evaluate(() => window.AquaCreate.flaws().length >= 3 && document.querySelectorAll('#flaws .flaw').length === window.AquaCreate.flaws().length), 'flaws are found and marked on the canvas');
await p.evaluate(() => { const k = document.getElementById('cr-calm'); k.value = 0.7; k.dispatchEvent(new Event('input')); k.dispatchEvent(new Event('change')); }); await p.waitForTimeout(200);
const fl1 = await p.evaluate(() => window.AquaCreate.flaws().length);
await p.click('#cr-fixall').catch(() => {}); await p.waitForTimeout(200);
ok(await p.evaluate(() => window.AquaCreate.flaws().length === 0 && window.AquaCreate.state.model.pours.length === 2), `Calm melts most of them (${fl1} left), Fix all the rest, and the two pours meeting end to end become one`);
await p.evaluate(() => { window.AquaCreate.strokeAs(1, 'straight'); });
ok(await p.evaluate(() => window.AquaCreate.state.model.pours[1].pts.length === 3), 'a stroke told it is straight becomes a straight line');
await p.evaluate(() => { window.AquaCreate.state.tool = 'drop'; });
// the drawing tools: a rectangle and an ellipse by dragging, Select to move, the eraser cutting a shape, Interpret
await p.evaluate(() => { const c = window.AquaCreate.state; c.model = { drops: [], pours: [], shapes: [], cuts: [], tension: 0.5 }; c.obj = null; c.tool = 'rect'; window.AquaStudio.renderRoom(); });
{ const at = (x, y) => p.evaluate(([x, y]) => { const g = document.getElementById('cg'), svg = document.getElementById('csvg'), pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const q = pt.matrixTransform(g.getScreenCTM()); return [q.x, q.y]; }, [x, y]);
  const drag = async (a0, b0) => { let [a, c] = await at(...a0); await p.mouse.move(a, c); await p.mouse.down(); [a, c] = await at(...b0); await p.mouse.move(a, c, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(150); };
  await drag([110, 200], [190, 700]);
  ok(await p.evaluate(() => { const S = window.AquaCreate.state.model.shapes; return S.length === 1 && S[0].type === 'rect' && Math.abs(S[0].w - 80) < 3 && Math.abs(S[0].h - 500) < 3; }), 'Rectangle: a drag draws a straight blob, 80 × 500');
  await p.evaluate(() => { window.AquaCreate.state.tool = 'ellipse'; window.AquaStudio.renderRoom(); }); await drag([100, 20], [200, 120]);
  ok(await p.evaluate(() => { const S = window.AquaCreate.state.model.shapes; return S.length === 2 && S[1].type === 'ellipse' && window.AquaCreate.state.tool === 'select'; }), 'Ellipse: a drag draws an ellipse, and Select takes over to place it');
  await drag([150, 450], [180, 450]);
  ok(await p.evaluate(() => Math.abs(window.AquaCreate.state.model.shapes[0].x - 180) < 3), 'Select: dragging the rectangle moves it');
  await p.evaluate(() => { window.AquaCreate.state.tool = 'erase'; window.AquaCreate.state.brush = 20; window.AquaStudio.renderRoom(); }); await drag([100, 420], [260, 420]);
  ok(await p.evaluate(() => (window.AquaCreate.state.model.cuts || []).length === 1 && window.AquaEngine.waterLoops(window.AquaCreate.state.model, 78).length === 3), 'the eraser cuts the rectangle in two'); }
await p.evaluate(() => window.AquaCreate.interpret()); await p.waitForTimeout(300);
ok(await p.evaluate(() => { const r = window.AquaCreate.state.result; return r && r.ok && window.AquaEngine.sameSkeleton(r.black, r.light).ok; }), 'shapes and cuts interpret into Light and Black with the same points');
// a wobbly counter cut by the eraser calms, and Shape up makes it a true ellipse (Fabio's %, 8 Dec)
ok(await p.evaluate(() => {
  const C = window.AquaCreate, cr = C.state, E = window.AquaEngine, keep = cr.model;
  const pts = []; for (let a = 0; a <= 2 * Math.PI + 0.01; a += Math.PI / 6) pts.push({ x: 250 + 95 * Math.cos(a), y: 400 + 110 * Math.sin(a), w: 1.2 });
  const cut = { r: 16, pts: [] }; for (let a = 0; a <= 2 * Math.PI + 0.3; a += 0.08) cut.pts.push({ x: 250 + 30 * Math.cos(a) + (a > 4.5 && a < 6 ? 9 * Math.sin(14 * a) : 0), y: 400 + 45 * Math.sin(a) });
  const rough = l => { let t = 0; const n = l.length; for (let i = 0; i < n; i++) { const a = l[(i - 1 + n) % n], b = l[i], c = l[(i + 1) % n]; const u = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); t += Math.abs(Math.atan2(Math.sin(u), Math.cos(u))); } return t; };
  cr.model = { drops: [], pours: [{ pts }], shapes: [], cuts: [cut], tension: 0.5 };
  const found = C.flaws({ cuts: true }).some(f => f.ci != null), before = rough(E.cutContours(cut)[0]);
  const m2 = C.calmed(cr.model, 0.68), after = rough(m2.cuts[0].loops[0]);
  cr.model = m2; const fits = E.waterInterpret(cr.model).ok;
  cr.model = { drops: [], pours: [{ pts }], shapes: [], cuts: [JSON.parse(JSON.stringify(cut))], tension: 0.5 }; C.shapeUp();
  const ell = cr.model.cuts[0].loops.some(l => l.length === 64);
  cr.model = keep; return found && after < before * 0.8 && fits && ell;
}), 'a wobbly cut can be found, calms, and Shape up turns its outer edge into an ellipse');
await p.evaluate(() => { window.AquaCreate.state.tool = 'drop'; window.AquaCreate.state.obj = null; });
// a ligature: f + i typed together become one glyph
await p.click('[data-act="fresh"]'); await p.fill('#cr-ch', 'fi'); await p.waitForTimeout(900);
ok(await p.evaluate(() => /ligature/.test(document.getElementById('cr-status').textContent) && document.querySelectorAll('#ref path').length === 2), 'typing fi makes a ligature, with f and i dim behind');
await p.evaluate(() => { const c = window.AquaCreate.state; c.model = { drops: [{ x: 330, y: 650, w: 1 }], pours: [{ pts: [{ x: 120, y: 0, w: 1 }, { x: 120, y: 500, w: 1 }, { x: 170, y: 690, w: 0.9 }, { x: 300, y: 720, w: 0.7 }] }, { pts: [{ x: 330, y: 0, w: 1 }, { x: 330, y: 480, w: 1 }] }, { pts: [{ x: 30, y: 480, w: 0.8 }, { x: 260, y: 480, w: 0.8 }] }], tension: 0.5 }; window.AquaCreate.interpret(); });
await p.waitForTimeout(300); await p.click('#cr-add'); await p.waitForTimeout(300);
ok(await p.evaluate(() => { const E = window.AquaEngine, L = E.layout('fish', 78), g = Object.values(E.newGlyphs()).find(g => g.ligatureOf === 'fi'); return g && g.name === 'f_i' && L.glyphs.length === 3 && L.glyphs[0].key === g.ch; }), 'Add to Aqua: "fish" is now set with the f_i ligature');
await p.evaluate(() => { window.AquaDoc.clearAll(); localStorage.removeItem('aqua.create'); });

// ── In text: anchor one drawing, or let them take turns ──
await p.evaluate(() => { window.AquaDoc.clearAll(); });
await p.goto('http://localhost:8000/studio/?room=Glyphs&theme=light&glyph=k&stem=106', { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
ok(await p.evaluate(() => [...document.querySelectorAll('#vars .var.poured')].some(v => /k\.water/.test(v.textContent))), 'the water k is listed under Variations of k');
await p.click('#intext [data-m="one"]'); await p.waitForTimeout(150); await p.click('[data-it="k.water"]'); await p.waitForTimeout(150);
ok(await p.evaluate(() => { const E = window.AquaEngine, L = E.layout('kick', 106).glyphs; return L[0].key === E.formOf('k', 'k.water') && L[3].key === L[0].key; }), 'Anchor one: every k in text is the water k, the original archived');
await p.evaluate(() => window.AquaDoc.setInText('k', { mode: 'turns', picks: ['base', 'k.water'] }));
ok(await p.evaluate(() => { const E = window.AquaEngine, w = E.formOf('k', 'k.water'); return E.layout('kkk kak', 106).glyphs.map(g => g.key === w ? 1 : 0).join('') === '010001'; }), 'Take turns: k, water k, k, and a new word starts again (as the font does)');
await p.evaluate(() => { window.AquaDoc.clearAll(); });

// ── Spacing by eye ──
await p.goto('http://localhost:8000/studio/?room=Spacing&theme=light&stem=106', { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.studioReady === true);
{ const gi = await p.evaluate(() => { const L = window.AquaEngine.layout('kiwi vexes lazy zebras', 106); for (let i = 1; i < L.glyphs.length; i++) if (L.glyphs[i - 1].key === 'r' && L.glyphs[i].key === 'a') return i; });
  await p.click(`[data-gi="${gi}"] .hit`); await p.waitForTimeout(150); const k0 = await p.evaluate(() => window.AquaEngine.kernOf('ra'));
  await p.click('[data-k="-5"]'); await p.waitForTimeout(150); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(150);
  ok(await p.evaluate(k0 => { const kS = 0.40 + 0.32; return Math.abs((window.AquaEngine.kernOf('ra') - k0) * kS + 6) < 0.6; }, k0), 'Space by eye: clicking between r and a and pressing −5 then ← pulls that pair 6 units closer');
  ok(await p.evaluate(() => document.querySelectorAll('#closeup svg').length === 5), 'the pair is shown up close and in company (n·n, o·o, doubled, its word)');
  await p.evaluate(() => { const k = document.getElementById('kslide'); k.value = -40; k.dispatchEvent(new Event('input')); });
  ok(await p.evaluate(() => Math.abs(window.AquaEngine.kernOf('ra') * 0.72 + 40) < 0.6 && document.getElementById('kval').textContent === '-40'), 'dragging the slider moves the pair live, before letting go');
  await p.evaluate(() => { const k = document.getElementById('kslide'); k.dispatchEvent(new Event('change')); }); await p.waitForTimeout(150);
  const ri = await p.evaluate(() => window.AquaEngine.layout('kiwi vexes lazy zebras', 106).glyphs.findIndex(g => g.key === 'r'));
  await p.click(`[data-li="${ri}"] .hit`); await p.waitForTimeout(150); await p.click('[data-side="1"][data-d="1"]'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => window.AquaEngine.sideOf('r')[1] === 1 && window.AquaEngine.glyph('r', 106).rsb > 0), 'clicking a letter gives it more room on the right, everywhere'); }
await p.evaluate(() => { window.AquaDoc.clearAll(); });

// ── Points and Water are one room: a letter of the set reshaped in water (Fabio, 8 Dec: round the q's tail) ──
{ await p.evaluate(() => { window.AquaStudio.setGlyph('q'); window.AquaStudio.setStem(106); window.AquaStudio.go('Glyphs'); }); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !document.querySelector('#rooms [data-room="Create"]') && document.querySelector('#rooms .on').dataset.room === 'Glyphs'), 'there is no separate Create tab: Glyphs holds both');
  await p.click('#tools [data-mode="water"]'); await p.waitForTimeout(900);
  ok(await p.evaluate(() => window.AquaStudio.S.room === 'Create' && window.AquaCreate.state.ch === 'q' && window.AquaCreate.state.model.shapes.some(s => s.type === 'glyph')), 'Water brings the q in as it stands');
  const before = await p.evaluate(() => window.AquaEngine.outline('q', 106));
  await p.evaluate(() => { window.AquaCreate.interpret(); });
  ok(await p.evaluate(b => { const r = window.AquaCreate.state.result, E = window.AquaEngine; return r.ok && r.spliced && E.parsePath(r.black).flat().length === E.parsePath(b).flat().length; }, before), 'untouched, it comes back with exactly its own points');
  const tail = await p.evaluate(() => { const bb = window.AquaEngine.bbox(window.AquaEngine.outline('q', 106)); return [bb.xmax - 40, bb.ymin + 14]; });
  await p.evaluate(([x, y]) => { window.AquaCreate.state.model.drops.push({ x, y, w: 0.62 }); window.AquaCreate.interpret(); window.AquaStudio.renderRoom(); }, tail); await p.waitForTimeout(300);
  ok(await p.evaluate(b => { const r = window.AquaCreate.state.result, E = window.AquaEngine; if (!r.ok || !r.spliced) return false;
    // the bowl (above the baseline) is exactly as it was
    const top = d => E.parsePath(d).flat().map(g => g[0]).filter(q => q[1] > 40).map(q => q.map(v => Math.round(v)).join(',')).sort().join(' ');
    return top(r.black) === top(b) && E.sameSkeleton(r.black, r.light).ok; }, before), 'a drop on the tail changes the tail only; the rest keeps its points, at both weights');
  await p.click('#cr-add'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => window.AquaStudio.S.room === 'Glyphs' && window.AquaEngine.masterPair('q').source === 'water' && !!document.querySelector('#nodes .node')), '"Put it back" returns the q to its points, ready to edit');
  await p.evaluate(() => { window.AquaDoc.clearAll(); }); }

// ── the eraser works in time (Fabio, 8 Dec: a rectangle drawn over an erased spot sat behind it) ──
ok(await p.evaluate(() => { const E = window.AquaEngine, ch = 'k', sh = { type: 'glyph', ch, light: E.outline(ch, 53), regular: E.outline(ch, 78), black: E.outline(ch, 106), grow: 0 };
  const cut = { r: 40, pts: [{ x: 50, y: 150 }, { x: 50, y: 350 }], z: 1 }, rect = { type: 'rect', x: 50, y: 250, w: 120, h: 500, angle: 0, r: 10, grow: 0, z: 2 };
  const inside = m => { const L = E.waterLoops(m, 106, 3); let c = 0; for (const l of L) if (E.inPoly([50, 250], l.pts)) c++; return c % 2 === 1; };
  const m = sh2 => ({ drops: [], pours: [], shapes: sh2, cuts: [cut], tension: 0.5, construct: true });
  return !inside(m([sh])) && inside(m([sh, rect])) && !inside({ drops: [], pours: [], shapes: [sh, rect], cuts: [Object.assign({}, cut, { z: 3 })], tension: 0.5, construct: true }); }),
  'an erasure takes away what was there before it, and a rectangle drawn after it stays whole');

// ── every letter goes into the water as the font fills it (Fabio, 8 Dec: the 3 had a hole) ──
ok(await p.evaluate(() => { const E = window.AquaEngine; return ['3', '8', '0', '&', '‘', 'ç'].every(ch => {
  const g = { type: 'glyph', ch, light: E.outline(ch, 53), regular: E.outline(ch, 78), black: E.outline(ch, 106), grow: 0 };
  const L = E.waterLoops({ drops: [], pours: [], shapes: [g], cuts: [], tension: 0.5, construct: true }, 106, 3);
  // as many counters in the water as the letter shows (the 3, ‘ and ç none, the 0 one, the 8 and the & two)
  const want = { '3': 0, '8': 2, '0': 1, '&': 2, '‘': 0, 'ç': 0 }[ch]; return L.filter(l => l.depth % 2).length === want && L.filter(l => !(l.depth % 2)).length === 1; }); }),
  'the 3, 8, 0, &, ‘ and ç go into the water whole: overlaps filled, sharp tips kept, no stray holes');
ok(await p.evaluate(() => { const E = window.AquaEngine, g = { type: 'glyph', ch: 'ﬁ', light: E.outline('ﬁ', 53), regular: E.outline('ﬁ', 78), black: E.outline('ﬁ', 106), grow: 0 };
  return /itself changes between its weights/.test(E.glyphOwnTopology(g) || ''); }), 'a letter that changes shape between its own weights is named as such');

// ── Smooth (Fabio, 8 Dec: Illustrator's Simplify, every point on the grid) ──
{ await p.evaluate(() => { window.AquaStudio.setGlyph('b'); window.AquaStudio.setStem(106); window.AquaStudio.go('Glyphs'); }); await p.waitForTimeout(150);
  await p.keyboard.press('s'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!document.getElementById('smoothbar') && !!window.AquaEditor.state.sm.r), 'S opens the Smooth bar with a live result');
  await p.click('#smauto'); await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const r = window.AquaEditor.state.sm.r, E = window.AquaEngine; const P = E.parsePath(r.black).flat().map(g => g[0]).concat(E.parsePath(r.light).flat().map(g => g[0]));
    return { ok: E.sameSkeleton(r.black, r.light).ok, grid: P.every(q => Math.abs(q[0] / 2 - Math.round(q[0] / 2)) < 1e-6 && Math.abs(q[1] / 2 - Math.round(q[1] / 2)) < 1e-6), dev: r.dev,
      straight: E.parsePath(r.black).flat().some(g => Math.abs(g[0][0] - 380) < 1e-6 && Math.abs(g[3][0] - 380) < 1e-6) }; });
  ok(r.ok && r.grid && r.dev <= 4, `Auto smooths the b within ${r.dev} units, every point on the 2-unit grid, both weights matching`);
  ok(r.straight, 'the b\'s straight right side stays a true vertical');
  await p.click('#smkeep'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => window.AquaEngine.masterPair('b').source === 'smoothed' && !document.getElementById('smoothbar') && window.AquaEditor.state.tool === 'select'), 'Keep makes it the b\'s drawing and closes the bar');
  await p.keyboard.press('Control+z'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => window.AquaEngine.masterPair('b').source !== 'smoothed'), 'undo brings the old b back');
  await p.keyboard.press('s'); await p.waitForTimeout(200); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => !document.getElementById('smoothbar') && window.AquaEngine.masterPair('b').source !== 'smoothed'), 'Esc lets it go');
  await p.evaluate(() => window.AquaDoc.clearAll()); }

// ── Built water: a drop dropped near the tip of the b's ascender snaps onto the stem's axis, becomes
// its end, and the end comes out symmetric at Black and at Light (Fabio, 8 Dec: no Comic Sans) ──
{ await p.evaluate(() => { window.AquaStudio.setGlyph('b'); window.AquaStudio.go('Glyphs'); }); await p.waitForTimeout(150);
  await p.click('#tools [data-mode="water"]'); await p.waitForTimeout(700);
  await p.evaluate(() => { const C = window.AquaCreate; C.state.tool = 'drop'; C.state.size = 2; window.AquaStudio.renderRoom(); });
  const st = await p.evaluate(() => { const g = window.AquaCreate.state.model.shapes.find(s => s.type === 'glyph'); return window.AquaEngine.glyphStems(g).find(o => o.xl === 0); });
  const [a, c] = await p.evaluate(([x, y]) => { const g = document.getElementById('cg'), svg = document.getElementById('csvg'), pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const q = pt.matrixTransform(g.getScreenCTM()); return [q.x, q.y]; }, [(st.xl + st.xr) / 2 + 9, st.y1 - 60]);
  await p.mouse.click(a, c); await p.waitForTimeout(200);
  const d = await p.evaluate(() => window.AquaCreate.state.model.drops[0]);
  ok(d && d.x === 53 && d.cap === 'top' && d.anchor && d.anchor.u === 0.5, `a drop clicked a little off the ascender snaps onto its axis and becomes its end (${JSON.stringify(d)})`);
  await p.evaluate(() => window.AquaCreate.interpret()); await p.waitForTimeout(100);
  ok(await p.evaluate(() => { const r = window.AquaCreate.state.result, E = window.AquaEngine; if (!r || !r.ok) return false;
    // the ends at Black and Light are mirror images about the stem's axis
    // the drawn curve, sampled, not just its points: its left and right reach meet round the stem's axis
    const sym = (d, ax, ytop) => { const P = []; E.parsePath(d).flat().forEach(g => { for (let k = 0; k < 16; k++) { const t = k / 16, u = 1 - t; P.push([u*u*u*g[0][0] + 3*u*u*t*g[1][0] + 3*u*t*t*g[2][0] + t*t*t*g[3][0], u*u*u*g[0][1] + 3*u*u*t*g[1][1] + 3*u*t*t*g[2][1] + t*t*t*g[3][1]]); } });
      const xs = P.filter(q => q[1] > ytop).map(q => q[0]); return Math.abs((Math.min(...xs) + Math.max(...xs)) / 2 - ax) < 1.5; };
    return sym(r.black, 53, 640) && sym(r.light, 26.5, 640); }), 'the new end is symmetric about the stem at Black and at Light');
  await p.evaluate(() => { window.AquaCreate.fresh ? 0 : 0; localStorage.removeItem('aqua.create'); }); }

// ── on a phone: every room fits the width and the page scrolls ──
{ const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const m = await ctx.newPage();
  m.on('pageerror', e => errors.push(e.message));
  for (const r of ['Glyphs', 'Create', 'Weights', 'Spacing', 'Test', 'Import', 'Export', 'Guide', 'Health']) {
    await m.goto(`http://localhost:8000/studio/?room=${r}&theme=light`, { waitUntil: 'networkidle' }); await m.waitForFunction(() => window.studioReady === true);
    ok(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `on a phone, ${r} fits the width`); }
  await m.goto('http://localhost:8000/studio/?room=Glyphs&theme=light', { waitUntil: 'networkidle' }); await m.waitForFunction(() => window.studioReady === true);
  await m.mouse.wheel(0, 800); await m.waitForTimeout(200);
  ok(await m.evaluate(() => scrollY > 0), 'on a phone, the Glyphs room scrolls down to the letters and the inspector');
  await m.evaluate(() => localStorage.clear()); await ctx.close(); }
console.log(`console errors: ${errors.length}`); errors.forEach(e => console.log('  ' + e));
await b.close();
process.exit(errors.length ? 1 : 0);
