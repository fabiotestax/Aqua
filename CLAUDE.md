# Aqua — working notes for Claude Code

A variable typeface built from an existing logotype. One weight axis, 30 characters.
Everything — generator, proofs, SVG export, SVG reimport — lives in a single HTML file.

**Read `AQUA-STATUS.md` first.** It is the full project state: metrics, the weight law, the
construction rules, a glyph-by-glyph inventory, the spacing system, the round-trip workflow,
and open questions. This file only covers how to work in the repo.

---

## Running it

```
cd aqua && python3 -m http.server     # then open http://localhost:8000/Aqua.dc.html
```

`aqua/Aqua.dc.html` is a plain static page. It loads `engine.js` (the typeface) and
`support.js` (the component runtime) from the same folder, `masters/edited-paths.json` for
section 08, and pulls IBM Plex Sans + IBM Plex Mono from Google Fonts. No build step, no
package manager. Serve it over HTTP — `file://` blocks the `fetch` that section 08 needs.
(The runtime also loads React + Babel from unpkg; in a sandbox without CDN access,
`tools/export_glyphs.mjs` and `tools/shoot_page.mjs` serve them from a local npm pack:
`npm pack react@18.3.1 react-dom@18.3.1 @babel/standalone@7.29.0`, unpack, and point
`AQUA_VENDOR` at a folder holding `umd/react*.production.min.js` and `babel.min.js`.)

**The geometry is `aqua/engine.js`** (lifted out of the page 2026-09-19, byte-identical
export before and after). It is a plain script with no dependencies: `window.AquaEngine` in a
browser, `require('./aqua/engine.js')` in Node. The page's own script block is now only the
`Component` class; the Studio (`studio/`) imports the same file. Edit glyphs in the engine,
never in the page.

**This file is canonical.** Decided 2026-09-19: `Aqua.dc.html` + `MASTERS` is the single
source of truth for the typeface. The earlier skeleton-stroking engine (`archive/aqua-kit/`)
is retired; only its verification tools and the Studio blueprints carry forward.

### Aqua Studio

**Live:** https://fabiotestax.github.io/Aqua/studio/ — GitHub Pages, served from this
branch's root (repository made public and Pages switched on by Fabio, 2026-09-19). Every push
to the branch redeploys it within a minute or two. `.nojekyll` at the root keeps Pages from
processing the files. When the branch is merged, switch the Pages branch to `main`.

```
python3 -m http.server 8000        # locally: from the repo root, then open http://localhost:8000/studio/
```

`studio/` is the app around the typeface (spec: `studio/SPEC.md`; blueprints:
`studio/blueprints/`). Plain HTML + CSS + JS, no framework, no build: `index.html` loads
`../aqua/engine.js`, `health.js` (the health score, ported from `tools/health.py` and
validated against it) and `studio.js` (the rooms). It reads `../tools/hand.json` for Fabio's
verdicts and `../aqua/masters/edited-paths.json` for the Import room's diff. Serve the repo
root, not `aqua/`, so those relative paths resolve. `node tools/shoot_studio.mjs` screenshots
every room in light and dark into `studio/shots/` — that is how the app is shown to Fabio.

All four milestones of `studio/SPEC.md` are built: 1 shell, 2 editing, 3 font build /
Spacing / health gate, 4 the six optical audits, the New-glyph room with image tracing, and
the manual (`studio/GUIDE.md`, first tab of the Guide room).

**The six optical audits** live in `studio/audit.js` (`audit(ch, s)` → findings per law:
overshoot, weight illusion, gravity, irradiation, crowding at joins, rhythm; ~100 ms for the
whole set). They are advisory only: the Health room's "Six optical checks" table, the
inspector's "Optical" lines, and red haloes on the canvas for dark joins. The canvas also
shows the Middle guide at 0.515 of the x-height (of the cap height for B).

**New letters from drops** (`studio/newglyph.js`, engine `strokeDrops` / `dropsOutline`).
A new letter is `doc.newGlyphs[key] = { ch, name, height, thick, ends, round, strokes, use,
category, liquid }`: strokes of drop centres on the 40-unit tile grid. The engine draws a
spine through each stroke (bisector tangents clamped to the shorter chord), thickens it with
the family's contrast (full stem standing up, thinner lying down, eased along the stroke),
ends it in a round cap or a flat cut, and gathers any self-crossing loop at a sharp corner
onto the crossing point so the outline never crosses itself and keeps the same point count
at every weight. A stroke whose end meets its own start is gathered too, so a closed ring is
always two overlapping open arcs. Strokes overlap where they meet, so a drops letter fills
**nonzero** (`fillRule(ch)`); the Studio's renderers and the export sheet honour that, and
the font build keeps the overlaps (TrueType fills by winding) with every stroke oriented as
an outer contour. **Liquid joins** (`junctions` / `webs`, on unless `liquid: false`): every
junction is found on the spines (a stroke's end within 1.6 tiles of another stroke, or two
spines crossing), the ending stroke is stretched so its cap just touches the other stroke's
far edge from inside, and each notch between two adjacent arms (angle 20°–160°) gets a web:
a 3-point patch bounded by the two edges and a fillet tangent to both, radius 0.9 of the
thinner arm's half-width at that weight. Junctions do not depend on the weight, so the webs
keep the point count matched. The tracer (`traceImage`) thresholds a reference image, thins
it (Zhang–Suen), walks the skeleton into polylines, simplifies, snaps to tiles and joins the
pieces end to end — a first pass to edit, not a drawing. The density rule of the health
score does not apply to drops letters.

**The new-letter dialog** (`startNew()` / `openDialog()` in `newglyph.js`, Cmd/Ctrl+N or the
+ tile): typed-as (one character or `U+XXXX`, with the keys Aqua does not use laid out),
name, category, height, and where to start — an empty grid, a suggested structure, a traced
image, or Aqua's rules. **The skeleton library** (`studio/skeletons.js`, `AquaSkeletons`)
holds 110 structures — a–z, A–Z, 0–9, punctuation and signs, a few pictos — as drop strokes
in font units with a plain-language `describe(ch)`; `strokes(ch, height)` scales one to a
height. It is a codified library of the usual construction of each character, not learned
from other fonts, and the dialog says so. `node tools/shoot_skeletons.mjs` renders the whole
library through the engine to `studio/shots/skeletons-light.png`.

**The construction, extended** (engine section of that name, after `BUILD`). The generator:
146 more glyphs built from the parts the thirty use — capitals A–Z, punctuation and signs,
the accents alone, the composed letters (àáâäãå ç èéêë ìíîï ñ òóôöõ ùúûü ýÿ and their
capitals), fi and fl. The capital's rules come from the B, the one capital in the artwork:
stem 1.20 s, bar 0.68 s·k, bowl walls 1.03 s, bowl top and bottom 0.76 s·k, tops cornered
at 0.20 s, feet at 0.30 s, the inside of a junction at 0.22 s, a bar end on 0.30 of its own
thickness. Helpers: `poly(vertices, radii)` (a polygon with a true circular fillet at every
vertex, via `corner`), `rrect`, `bar`, `box`, lines as `[point, direction]` with `offL` (a
line moved by the stroke) and `X` (where two cross), `ringOpen` (the c's construction at any
size), `sCurve` (the s's), `circleRing`, `shiftPath`, `scalePath`. Straight capitals are
polygons; diagonal ones place their outer edges and derive the inner ones by offset, so every
junction is where two edges cross; round ones sit on the ring's and the bowl's rules; curved
signs are centrelines under the contrast law (`strokePath`). Marks are drawn at the origin
and placed by `compose(base, mark)` on the base's ink centre (the stem for i and j, whose
dot is dropped), one dot-gap above the x-height or the cap. The table `EXT` holds
`[builder, width | 'ink', spacing class, production name, description, nonzero?, stroke?]`;
the loop after it registers everything in `BUILD`, `GNAME`, `EXT_W`, `EXT_SHAPE`,
`NONZERO` (glyphs that overlap and fill by winding: `windNonzero` runs every hole the other
way) and `POLISH`. `describeGlyph(ch)` is the plain sentence the dialog and the inspector
show. `node tools/shoot_construction.mjs [out] [chars]` renders the set at Black and Light.

**Polish.** `strokePath` outlines (the s, 2, 3, 5 and every stroke-built sign) are polylines
of hundreds of pieces; `polishPath(key, d, at106)` fits them into cubics — corners judged
over 6 units at 60°, a point at every extreme, one cubic per run, split where it misses by
more than 1.2 — with the plan found at Black and replayed at every other weight
(`simplifyPath` with `onlyLines`, so a cubic contour such as a drop is left alone). The
stroke's ends are cut square with both corners softened on the family's 0.34 (K = 4 samples
give way at each end, so the count is the same at every weight). The s now exports as
about 30 points, not 354; `export identical to HEAD` no longer holds for s 2 3 5 by
decision (2026-09-20). Health may still flag a tight inner turn at Black on a stroke glyph:
that is a design note for Fabio, not a fault of the fit.

**The digits and the set.** `spareChars()` lists everything `BUILD` can draw beyond
`ORDER` (146 glyphs), `doc.extra` switches them on (`D.addExtra` / `addExtras` /
`removeExtra`, the Health room's chips grouped by category with "add all", the dialog's
"Aqua's construction"), `extraChars()` reads that, and `allChars()` is `ORDER` + extras +
the drops letters in use. Every room, the export sheet, the health, the audits and the font
build go through `allChars()`; a draft build with all 146 on gives 178 glyphs and
`interpolatable: every glyph interpolates`. Categories: `doc.categories` (editable list,
`DEFAULT_CATEGORIES`) and `doc.category[ch]`; `categoryOf` guesses from the character; a new
letter carries its own `category`. The Health room's "The set" panel shows the counts.

**Create** (`studio/create.js`, engine section "Water"). An empty canvas to pour a glyph out
of water. The model is `{ drops: [{x, y, w}], pours: [{pts: [{x, y, w}]}], tension }`, sizes in
stems, so it draws at any weight. Every drop is a disc and every pour a chain of round cones
(Quilez's uneven capsule, radius with the family contrast by tangent); bodies melt with a cubic
smooth minimum, k = s·(0.3 + 1.2·tension). `waterGrid` rasterises the field cone by cone,
`waterLoops` runs marching squares and pulls points onto the zero line. `waterThreads` ties
every pair of bodies that melt at Black with a thin cone, so the topology holds at Light.
`waterInterpret` checks the loops match at 53 / 78 / 106, pairs each Black loop with its Light
loop by dynamic time warping anchored on extremes, plans the points (`waterPlan`: extremes,
corners, more where a cubic misses at either weight) and fits both with `simplifyPath`'s plan
replay → `{ ok, black, light }`. A saved glyph is a new glyph with `kind: 'water'`, `water`,
`masters`; `basePath` draws it with `waterOutline` (`makeMaster`). One that already exists in
Aqua is kept as a variation: a private-use character, name `<base>.alt<n>`, `alternateOf`; the
font build offers it through `salt` and `ss01`. `waterFit` places the points: extremes
(handles forced level or upright, Light's paired by the DTW anchors), corners, crowds merged,
one cubic per run split where it strays at either weight; `neat` 0–1 widens the corner angle,
the merge gap and the tolerance; `dev` is the worst distance from the water (the field is a
distance). Tidy in the room tries six neatnesses and keeps the lowest points + 10·(dev − 3).
A poured variation is never a tile of its own: it sits under "Variations of" its base, and
the base's tile carries a count (`letterOrder()` / `pouredOf()` in `editor.js`). **Precision in
Create:** a pour is a few nodes (`settlePour`: RDP at 5 units, loops split in two) and the engine's `pourSpine`
draws a centripetal Catmull-Rom through them, widths eased node to node. The Edit tool (A)
selects nodes (click, Shift, marquee), drags with snapping (`snapPoint`: guides and other
nodes; Alt off), nudges with the arrows, takes typed X / Y / width, adds a node on
double-click, deletes. The eraser is a brush (`eraseAt`, radius `cr.brush`) that cuts pours
where it passes. Zoom and pan (`cr.view`), a fine grid below 520 units wide, a cursor readout. **Refine** (R,
`refineAt` / `settleRefined`): a brush that pulls each node toward its neighbours' middle and
evens its width (falloff by distance), then RDP at 3 on release. **Shape up** (`shapeUp`): closed
pours → 12-node ellipses (centroid, RMS radii, median width); near-straight pours (deviation
< 7% of length or 12 units) → least-squares lines, angle snapped to 0/45/90 within 5°, three
nodes, end widths kept within 0.85–1.25 of the median; others → RDP 8 + smoothing; rings within
20% in size equalised; collinear lines merged. **Drawing tools** (as in a font editor): Select (V), Points (A), Pen (P), Pour (F), Drop (D),
Rectangle (U), Ellipse (O), Bend, Refine, Erase, Hand (H), Zoom (Z), Measure (M). The model has
`shapes: [{ type: 'rect' | 'ellipse' | 'path', x, y, w, h, angle, r, grow, nodes }]` and `cuts:
[{ r, pts }]`. The engine's `shapeBody` makes each a filled field body (`custom`, rasterised
over its box in `waterGrid`): rect = rounded box, ellipse = Quilez's approximation, path = the
flattened Bézier polygon's signed distance; the edge moves out by 0.5·(s − 78)·grow so shapes
gain weight like strokes; sample points just inside the Light edge let `waterThreads` tie them.
`cutFn` takes the eraser's strokes over shapes and drops away last (max with −cut). Select
works on a frame (`frameOf` / `applyFrame`: move, scale about the opposite corner in the
shape's own turn, rotate about the centre); the Pen builds `cr.pen.nodes` with absolute
handles, `penFinish(true)` makes a path shape, `(false)` a pour sampled along the Bézier.
**Clean up:** `calmed(base, a)` (Taubin smoothing on each pour's dense spine, 2 + 26a
passes, width toward the stroke's median except at its ends, RDP 1.5 + 7a back to nodes) from a
copy taken when the Calm slider is picked up; `flaws()` finds width lumps and pinches (> 14%
against ±5 samples), wobbles (turn > 0.2 rad off the local mean) and restarts (two pours' ends
together, running the same way), one mark per 45 units, drawn in `#flaws`; `fixFlaw` smooths
±6 samples there or joins the restart into one pour; `strokeAs(pi, 'straight' | 'smooth' |
'even' | 'shape')` from the Edit inspector. **Cuts clean up too** (8 December): a cut is the eraser's stroke `{ r, pts }` until
something acts on it; `settleCut` turns it into `{ loops }`, the outline of what it removes
(engine `cutContours` / `cutDist`, the same hole), and Calm, the flaw marks, Refine and Shape up
then smooth those loops (Shape up makes a nearly elliptical hole a true 64-point ellipse). The thickness slider in Create only redraws the
water roughly while dragging (`quickStem`), other rooms once a frame; the full redraw is on
release.
**Points and Water, one room** (8 December): the Create tab is gone from the bar (the room still
exists as `S.room === 'Create'`, shown under Glyphs); a Points / Water switch (W) sits at the
start of both tool bars. Water calls `AquaCreate.fromGlyph(ch)`: the letter's outlines at 53 / 78 /
106 become a locked `{ type: 'glyph' }` shape (engine `glyphRings`, polygon distance, piecewise
blend). `waterInterpret` then uses `waterSplice`: segments of the original outline that still lie
on the water's edge at both weights are kept verbatim, only the changed runs are refitted
(`fitRun` at Black, replayed by arc length at Light), new loops go through `pairFit`, contours are
turned by nesting. "Put it back" → `D.setWaterMaster` (masters, source 'water', point edits
cleared) → back to Points. **Grow / shrink** (B, `swellAt` in editor.js) moves points along the
outward normal with a (1 − r²/R²)² falloff, each master scaled by its stem. **Regular is a third
edit layer** (`v.regular`, engine `editAt`): the editor edits the master on screen.
**Built water** (8 December, `m.construct`, default for new canvases and brought-in letters;
old models without it stay Free): `waterK` becomes a fillet radius s·(0.08 + 0.36·tension) and
bodies join with `sminRound` (true circular fillets; `b.hard` bodies, stem-wide caps, join by
plain min and are united last). Drops snap in `snapDrop` (create.js) to the stems found by the
engine's `glyphStems` (pairs of upright straight edges, named by segment index), the font's lines
and a grid of s/4; sizes come from `CSIZES` (stem multiples). A snapped drop keeps
`anchor: { l, r, u }`, and `warpModel` places it from those segments at every weight; on a stem's
end it gets `cap: 'top' | 'bottom'`, and `waterBodies` trims the letter's body beyond the drop's
centre over the drop's width + 0.8 s. Threads are skipped between bodies that already overlap.
`waterSplice` plans the changed runs on both weights together (pieces split until both miss by
< 1 unit), pairing the weights by a half-length, half-turning measure.
**The eraser works in time** (8 December): every drop, pour, shape and cut gets a `z` when it
first appears (`stampZ` in create.js, `m.seq`); the engine sorts bodies by z and lays each cut
only over the bodies older than it (`cutFn(m).list`, `cutsBefore`, in both `waterFieldFn` and
`waterGrid`). Elements without z (saved water glyphs from before) keep the old rule: every cut
last. A canvas without `seq` takes its cuts as the oldest; the brought-in letter (z 0) is older
than all. Clean-ups that rebuild a pour carry its z. While reshaping a letter the dim copy behind
(`refSVG`) is off, and cut edges are no longer flaw-marked (`flaws({ cuts: true })` to ask).
**Every letter goes into the water as the font fills it** (8 December): a nonzero letter (the
figures, & @ * $ # × € £ Q, and now ç Ç) reads by the winding number across all its rings in
`shapeBody` (an overlap is ink, not a hole; the 8's self-crossing rings too); the glyph body's
sample points include the rings' four extremes, so a sharp tip (the quotes) is inside its box;
`fieldContours` drops loops under 150 units² (pinholes such as the one at the foot of the 2 at
Regular). Nonzero letters come back from `waterInterpret` merged through `pairFit`, not spliced
(their outlines run inside their own ink). `glyphOwnTopology(g)` names a letter that changes
shape between its own weights (B, @, { }, ﬁ ﬂ today): Water shows that in red when the letter is
brought in, and says it instead of a water message. `waterSplice` puts a point at every extreme
of a changed stretch (handles level/upright at both weights), trusts a kept segment's ends only
within 1.6 units, and fits at 1.0 / splits over 1.5. Checked over all 182 glyphs: water fill =
font fill, and an untouched round trip comes back within 1.5% (merged letters) or exactly.
**Smooth** (8 December, S in the Glyphs room, `smoothBar` / `smoothRun` / `smoothApply` in
editor.js, `D.smoothApply`, engine `smoothPair(ch, { smooth, grid })` / `smoothAuto`): both weights
sampled by Black's length; straight segments of the drawing (handles on the chord, ≥ 20 units)
kept as exact lines with their own end points; Taubin smoothing (60·smooth passes) with corners
and lines held; a point at every corner (> 45° over 4 samples), line end and extreme (judged ±4
samples, ≥ 0.4 unit each way); pieces split until both weights stay within 0.5 + 6·smooth;
then every point snapped to the grid and the curves refitted to it. Saved as masters with
source 'smoothed'. (Also fixed: masterPair's polish plan is cached as 'rules:<ch>', so the
rules' s no longer replays the reshaped s's plan.)
**Tidy anywhere:** `tidyPair(ch, neat)` / `tidyGlyph(ch)` in the engine redraw any glyph with
`waterFit` (both weights sampled by Black's arc length, straight stretches kept straight);
`D.tidy(ch)` makes a 'tidied' master pair (or a poured glyph's masters) and clears its point
edits. It is the inspector's "Tidy up" in the Glyphs room, in place of "Redraw with fewer
points". **History:** `studio/versions.js` keeps a snapshot of the document and the Create
canvas in IndexedDB three seconds after each change settles (400 kept, named checkpoints
always), with a History panel in the top bar to restore or download any version.
**In text** (`doc.inText[ch]`, `D.setInText`, the engine's `inTextOf` / `chooseForms` /
`formOf` / `isArchived`): `{ mode: 'one', pick }` anchors one drawing (others archived: listed,
left out of text and font) or `{ mode: 'turns', picks }` cycles them (next turn when the last
stood within three letters in the same word, else the first: the engine and the calt rules
`build_font.py` writes agree, checked with HarfBuzz). `chooseForms` runs in `layout` after
`alternateS`; kerning reads a form as its base (`baseOfForm`). `export_masters.mjs` exports an
anchored glyph under its own name with the picked drawing, skips archived variations, and
gives turns `glyphs[name].turns`. **Built-in variations** (`BUILTIN_GLYPHS`, merged under the
document's new glyphs in `newGlyphs()`): the water k v x z e of 8 December, made by
`tools/melt.mjs` (raster, close 0.38·s, open 0.20·s, contour, `pairFit` with neat 0.7 and
tol 1). `waterFit` only forces a level or upright handle where that weight really turns.
**Claude's drafts** (8 December): `node tools/drafts.mjs [chars]` constructs drafts of pending glyphs from the approved letters and `E.KIT` (the construction kit, now exported: `poly`, `corner`, `contour`, lines, `cutTop`, `foot`, `flipPath`, the tangents, `CAPR`...), joins parts in Built water when there are several, cleans with `smoothPair` (grid 2) and writes `aqua/drafts.js` (`SOURCE[key] = { base, black, light, desc }`; `PROOF=out node tools/drafts.mjs kvz` renders a proof to /tmp/proof.svg). The engine merges them into `BUILTIN_GLYPHS` as `<base>.draftN` with `draft: true` (U+EA00 on); `isArchived` holds a draft archived until it is picked in In text, and `export_masters.mjs` leaves archived drafts out. The Studio loads `aqua/drafts.js` before the engine. **Official drawings** (8 December, Fabio): the engine's `OFFICIAL` table (next to `inTextOf`)
anchors 29 drafts as the glyph's drawing in text and in the font at every weight (e k M B D G K
N P Q R V W Z S ? & £ + $ and 0–9); the earlier drawing stays as an archived variation, and a
document's own In text choice wins (pick 'base' to bring it back). Their bases are always in the
set (`extraChars`). `export_masters.mjs` takes the fill rule and contour direction from the
picked drawing, not the base (a nonzero draft keeps its directions). **Icons** (10 December): `node tools/icons.mjs` builds pictures on the circle grid (tools/grid.mjs
`belt`, tools/gridset.mjs `poly`) at Light, Regular and Black with matched arc counts, and writes
`aqua/icons.js` (`SOURCE[name] = { shortcut, desc, w, black, light, regular }`). The engine registers
each as a builtin glyph at U+E100 on with `ligatureOf: shortcut`, `liga: 'always'`, `icon: true`,
category Icons; the shortcut's characters (the colon) join the set (`ICON_CHARS`). The font gets a
liga rule and the private-use codepoint; `export_masters.mjs` keeps an icon's contour directions as
drawn. Ten icons: :home: :heart: :search: :mail: :star: :check: :user: :bell: :pin: :cloud: (helpers in tools/icons.mjs: `corners`, `inset`, `outlined`, `shrink`, `stroke` for a polyline with round ends, `touch`, `tipInside`; `draw` forces the same arc counts at every weight). The Studio loads `aqua/icons.js` before the engine. **Ligatures:** typing 2–4 characters in Create makes `ligatureOf: 'fi'`, `liga: 'always' |
'asked'`, name `f_i`; the engine's `ligate()` runs in `layout` before `alternateS` (asked
ones only with `setLigatures({ asked: true })`, the Test room's switch); the font build
writes `liga` / `dlig`.

**Copy and paste.** `D.clip()` is the clipboard in `localStorage`. In the outline editor
Cmd/Ctrl+C copies the contours holding the selected points (all with nothing selected) at
both weights, from `E.outline(ch, 53 / 106)`; Cmd/Ctrl+V adds them to the current letter as
an `addsub` op (`D.addContours`, applied by `applyOps` blended by t, so the blend keeps
working). In the drops room the same keys copy the selected stroke (or all) and paste
strokes. **Smart guides:** `snap()` in the editor snaps a dragged point to the guides and to
other points' x and y, and failing that to a 45° ray from its neighbours or from where the
drag started, drawn dashed with the angle. **Blob** (default tool in the drops room, key B):
`addBlob` puts a drop that joins the end of any stroke it touches, bridges two strokes it
touches at both ends, or starts a branch off the middle of one; on its own it is a round
blob. S is the Stroke tool (taps continue the stroke, however far apart).

**The belt editor** (10 December, `studio/belt.html`, live at `/studio/belt.html`): a glyph as rings of
circles joined by tangents, like a serpentine belt drive. `studio/beltcore.js` (`BeltCore`: `tangent`,
`sweepOf`, `bowRun`, `beltPath`) is the geometry, shared by the page and `tools/beltfit.mjs`; signed
radii (outside corner +r, inside −r), ink on the left of travel. A pulley the belt cannot reach
(swallowed, tucked inside its neighbours' line, or pushed through) goes idle and the belt runs past. A
run can carry `bow` (rise at mid-run): an arc tangent to both pulleys. Loose circles add or cut ink in
order through paper.js booleans (`studio/vendor/paper-core.min.js`, MIT). `node tools/beltfit.mjs [chars]`
fits belts to today's drawing (turns grouped by curvature sign, one circle per turn within a tolerance,
split where it misses, sizes snapped to the set only when the snapped circle still sits on the drawing,
neighbours made to touch, skipped or over-wrapping circles merged and refitted; six tolerances tried, the
closest kept) and writes `studio/belt-data.js`. Today: a n o e k s g, every one within 7 units.
`node tools/build_belt.mjs [out]` inlines the scripts into one standalone page for sharing. Edits are
kept per letter in localStorage (`aqua-belt-v1`). Not yet wired into the Studio's document or font build.
Sizes follow `BeltCore.ladder(stem)`: the named sizes with steps of at most ~9% between (54 rungs); Alt
leaves the ladder. Add to belt (10 December, second round) snaps the tap to the outline (paper.js nearest point), shows
a dashed preview on hover, and places a bump (outside) or dent (inside) that shows at once (0.6 of its
size). On a round, the round carries on after it (the same circle twice, linked by `id`); where the new
circle would overlap the round or the run's neighbours, two small *lips* of the opposite kind go either
side (on a round they ride it: `ride: { id, a }`), so the outline rolls in and out. A placement is kept
only if its ring turns the same as before and the outline moves only near the tap. A bump and its lips
share `grp`: Delete removes them together, Flip re-places the bump as a dent. Blob and Bite are the loose
circles (booleans, sharp joins). **The guard:** every drag, nudge, flip, bow and placement is kept
only if each ring still turns as much as the fitted letter's (`beltPath`'s `stats.turn`, the summed
arc sweeps), no ring crosses itself and no two rings cross (paper.js `getCrossings`); otherwise the
change is undone and the hint says why. A stored state that fails shows a red banner (Undo / Reset).
**Handling** (third round): circles are drawn as the arc the belt runs on, the rest faint ("Show whole
circles" brings them back); picking is by distance (`pickAt`: nearest centre, then nearest rim), a
second click on the same spot steps to the next circle there, Tab / Shift+Tab walk all of them, and
the circle under the pointer lights up. Lips and a round's second stretch have no handle: a bump keeps
its host (`host: { kind: 'arc', id }` or `{ kind: 'run', p0, dir, n, s2 }`) and `relayout` slides its
lips as it moves; dragged off its round, it is seated again on release (`reseat`). Lips are
pickable again as *shoulders* (`moveLip`): dragging slides one along its round or run, the rim sets
how soft it is, and it always stays touching; Flip and Delete on a shoulder act on its bump. The
guard also refuses a change that lets a shoulder or a bump's round go idle (`lostHold`), which is what
left a lump; placement tries the tapped spot and spots up to 30 units either way along the outline.
**The n editor** (11 December, `studio/belt-n.html`, from the interaction spec in Fabio's doc "Aqua belt
editor: interaction spec"): the belt editor forked for the n. The outline is the handle: dragging it out
or in grows a bump or dent there (`outlineDrag`; depth follows the pointer), Shift (or "Dragging the
outline moves the whole edge") moves the edge's circles along its normal. Drags go as far toward the
pointer as the rules allow (`dragTo`, halving the distance), so the hand meets a wall. The guard checks
Light / Regular / Black (`WEIGHTS`, edge moves of (stem − 78)/2); a bump or dent scales with the weight
(`KF`: dent 0.5, bump 1.5), corners and shoulders move with the edge. Shift-scroll or Softer / Sharper
step a corner along the ladder. Rims are grabbable only on the selected circle. The spec's seven test
tasks sit in a panel (`aqua-belt-n-v1-tasks`).
**The points editor** (11 December, `studio/points-n.html`, self-contained but for paper.js): after the
belt editors proved too stiff, the n drawn with points that sit on the outline. Curves are Hobby's
(Metafont's) through the points (`hobby()`: θ/φ per segment, curvature matched at smooth points, curl
at corners, a given direction where a run meets a straight segment or at an extreme, where a smooth
point keeps a level or upright tangent; Hobby's velocity for the handles, `full` scales them).
Today's n parses into 16 points and comes back within 0.6 units. Nothing is refused: a crossing shows
as a warning. Light and Black move each point along the outline's normal by (stem − 78)/2, thin
(horizontal) strokes by 0.6 of that, with the same points and flags, so the weights always match.
Construction circles are an optional guide; "Make it round" puts selected points on one fitted circle.
Edits in localStorage `aqua-points-n-v1`.

**History.** Rewritten 2026-09-20 with git-filter-repo at Fabio's request: the source brand's
files are gone from every commit, his working folder is `refs/fabio-files/`, and the name is
replaced in every file and message. All three branches were force-pushed. Clones and forks
made before that still carry the old history.

**Simplify** (`simplifyPath` / `simplifyPair`, `D.simplify(ch)`, "Redraw with fewer points"
in the inspector for any letter over 40 points): the outline is flattened (8 samples per
curve), corners (turning over 50° within 12 units either side) and extremes (x or y
direction changing sign) become the points, one cubic is fitted per run (least squares for
the handle lengths, four Newton reparameterisations), and a run that misses by more than
1.5 units is split at its worst point. The splits are found on the Black and replayed index
for index on the Light, so both weights come out with the same structure; the result is a
master pair with `source: 'simplified'` that `forgetMaster` undoes. The s goes from 354
points to 24 within about 2 units of the original.

**Not offered, and why** (also in the Guide): booleans change the point count and can do so
differently per weight, which breaks the blend; a freehand pencil would trace, and Aqua is
constructed. Drops letters keep their overlaps instead.

**The font build.** `node tools/export_masters.mjs [edits.json]` writes `build/masters.json`
straight from the engine (no browser): every glyph at the three master stems 53 / 78 / 106,
placed at its sidebearing with its advance, plus kerning per master, the word space, the
metrics and the health of the set. `python3 tools/build_font.py [--draft]` (venv) turns that
into three UFOs + a designspace (wght 300 Light · 400 Regular · 900 Black, mapped to the
stems), runs `fontTools.varLib.interpolatable`, then fontmake → `build/Aqua-VF.ttf`,
WOFF2, and glyphsLib → `build/Aqua.glyphs`. Contour direction is set by nesting parity (outer
counter-clockwise in the UFO; ufo2ft flips for TrueType). `build/` is ignored; the WOFF2 and
`build-info.json` (version, date, gate, interpolatable) are copied to `studio/fonts/`, which
is committed, so the Test room can show the real font ("Show the built font") and the Export
room offers the download. The gate: a red glyph stops the build; `--draft` builds anyway as
"Aqua Draft". The Regular master at 78 is the engine's own output (true for the parametric
glyphs, the blend for drawn ones) and is what keeps the variable font faithful between the
drawn weights.

**Spacing by eye** (top of the Spacing room, `eye()` / `nudgeSpacing` in `studio.js`): a line
set large from `layout` (which now records `x`, `ox`, `adv`, `lsb`, `rsb`, `after`, `kern` per
glyph); a click between letters picks the pair and steps it in units seen at this weight
(stored at Black, ÷ kS, to 0.1, `D.setKern`); a click on a letter steps its own room left or
right (`doc.spacing.side[ch] = [l, r]`, `D.setSide`, the engine's `sideOf`, added to the
bearings at every weight). Arrows step the pick; a slider sets the pair live (`D.setKern(pair, v, false)` while dragging, committed on release) with a close-up of the pair alone and in n·n, o·o, doubled and its word; the pairs table also previews live while you type. **Spacing.** Otherwise as before; the room is live to try: "Room from ink" (advance
from the drawing's bounds instead of the hardcoded table), edge classes per letter, the kern
pairs (edit, remove, add). All of it goes through `doc.spacing` and the engine's `spacing()`
/ `shapeOf()` / `kernOf()` / `kernPairs()`, so it lands in every room, the export sheet and
the font build; `bake_edits.mjs` bakes it into `BAKED.spacing`.

**The December 2026 reshape** (`DESIGN-LOG.md` has the why and how to undo). A section of
`engine.js` after the `MASTERS` assignment replaces s, d, 0–9 (not the 2), @, * and & with new builders,
each behind a switch in `RESHAPE` (set one to `false` and that glyph returns exactly as it
was; commit `52345d2` is the whole face before). The new glyphs are centreline strokes with
round ends (`strokeRound`, sampled the same way at every weight, then polished) or, for the
d, the o's own curves; overlapping strokes fill nonzero and are listed in `WIND_AS_DRAWN`, so
the font build keeps each contour's direction (a counter inside overlapping strokes stays a
counter). The s has a second form, s.alt (`S_ALT`, private-use U+E000 in the engine, no
codepoint in the font): `alternateS` in `layout` and a three-rule calt feature written by
`build_font.py` alternate them. `RESHAPE_W` holds widths that changed (the figures are 380).
`RESHAPE_SHOWN` (s.alt, 0–9, @, *, &) is always part of `extraChars()`, so these show in
the Studio and every build without being switched on.
Fabio's verdicts of 7–8 December are in `tools/hand.json`. Record every design change in
`DESIGN-LOG.md`.

**How editing works.** The Studio never writes to `engine.js`. Its changes live in a
document (`studio/doc.js`): per glyph, one or more *variations*, each holding point edits
per master weight — `{ [nodeIndex]: { d: [dx, dy], r: roundness } }` for `light`,
`black` and (since 8 December) `regular` — plus any drawings brought in from an SVG sheet as replacement masters. The engine
applies the document at draw time (`setDoc` → `outline(ch, s, variant)`): a node edit moves
the on-curve point and its two handles, `r` scales those handles, and any weight between the
masters blends Light and Black. With no document the engine's output is byte-identical to
before. The document autosaves in the browser (`localStorage`), saves to and opens from
`aqua-studio-edits.json` (top bar, or Cmd/Ctrl+S), and has undo/redo (Cmd/Ctrl+Z, Shift for
redo, 80 steps). `node tools/bake_edits.mjs <file.json>` makes a document permanent: imported
drawings become `MASTERS` lines, and the used variation's point edits go into the engine's
`BAKED` table. Clear the Studio's document after baking.

**Import.** Drop an exported sheet on the Import room. Each `glyph.<name>` path is read
through `normalizeSVGPath` (any SVG commands, relative or absolute) into font units from its
cell, the export's left-ink shift is undone, and it is compared with the letter *as it is
now* (edits included). A drawing whose point structure differs is refused with the reason.
Bringing one in replaces that weight's master, freezes the other weight as it looks now, and
clears that letter's point edits, so the axis always has two matching outlines.

**The editor** (`studio/editor.js`): selection is a Set — click, Shift-click, a marquee on
empty canvas (Shift adds), Cmd/Ctrl+A, Tab; a drag on any selected point moves them all
through `D.nudgeMany`; arrows nudge; Backspace removes points (`D.deleteNodes`, an
`op` in the variation, applied by the engine's `applyOps` before the nudges, identically at
every weight); Add point inserts on the outline (`E.nearestOnPath` → `D.insertNode`, a de
Casteljau split); Measure draws a ruler; rotate / scale / flip act about the selection's
centre. Space or the middle button pans, scroll / + / − zoom, 0 fits. The health module's
`marks(ch, s)` puts amber haloes on overlapping points and bumps, the audit's crowding
finding puts red ones on dark joins; the neighbours draw as ghosts from `E.layout`; a line
of the set runs under the canvas; "Aqua's rules at this weight" lists the derived numbers.
The Save button gets `attn` while the document has unsaved changes and the inspector carries
a savebar. **Handles:** a selected point (up to 12) shows its handles (`handlesOf`,
`handlesSVG`); dragging one stores an offset, `hi` (arriving) or `ho` (leaving), per weight
through `D.moveHandles`; the engine's `applyEdits` adds the offsets after the point's own
move and roundness, blended between the weights. A smooth point's partner handle turns with
it (Alt breaks, Shift locks level/upright); `D.resetHandles` clears them. **Preview** (P or
the button on the canvas, `togglePreview`, class `clean`) hides everything but the letter. `?` opens the cheat sheet (`CHEAT` in `studio.js`).

`node tools/test_studio.mjs` drives the running app end to end (drag, undo, nudge, snap,
multi-select, marquee, pan, add / remove point, measure, cheat sheet, one-weight editing,
variations, save/open, autosave, import, forget, spacing, the built font, the digits, the
Health counts and categories, the new-letter dialog, drops letters, the tracer, the skeleton
library, liquid joins, simplify, Aqua's construction through the dialog and the Health
room, the polish, copy/paste in both editors, the blob tool, the phone layout, handles and Preview, the Create room (variations, Tidy, ligatures, precise editing, the brush), History, In text, Spacing by eye, Refine and Shape up, Clean up, the drawing tools —
140 checks) and must stay green.

**On a phone** (below 820px, the `@media` block at the end of `studio.css`) the Studio is one
column that scrolls: the top bar wraps and the rooms become a strip you swipe (the open room
is kept in view), the canvas comes first at 58% of the screen, then the letters, the
inspector and the weights. The keyboard hint and the three small previews are hidden there.
Editing uses pointer events, so a finger drags points like a mouse.

### One thing that will look strange

The file is written in a component format (`<x-dc>` template + a `Component` logic class),
and `support.js` is that format's runtime. It works as-is offline. But it is not React, not
Vue, and not a format you will recognise.

**Do not port it to a framework as a first move.** The value here is the geometry — the
builder functions, the metrics, the contrast curve, the spacing tables — and all of that is
plain JavaScript sitting in one `<script>` block. If the format gets in the way, lift the
script out into a `.js` module and drive it from whatever you like. The typeface does not
care.

---

## Where things are

```
CLAUDE.md                     this file — how to work in the repo
AQUA-STATUS.md                the full state of the project — read this first

aqua/                         THE TYPEFACE (canonical)
  engine.js                   the typeface: builders, masters, spacing, export, reimport
  Aqua.dc.html                the proof page — loads engine.js, adds only its own UI
  support.js                  the component runtime the page needs
  masters/masters.json        the drawn weights as ingested
  masters/edited-paths.json   raw paths parsed from the returned SVGs (section 08 reads this)
  masters/edited-summary.json bbox / segment count / subpath count per glyph per weight
  masters/aqua-*.txt          the two returned SVGs as text
  exports/aqua-*.svg          the round-trip exports (what goes out to Illustrator)
  sources/g_refit-22pt.svg    the production g, 22 cubic points
  sources/para.json           early parametric h/a/exclam paths, historical

brief/                        the original handoff: README.md, measurements.json, sources/
refs/logotype/                (removed 2026-09-19 — the source artwork is no longer kept here)
refs/sessions/                screenshots from the design sessions
tools/                        the workshop: build, verify, health score (Python + Playwright)
studio/blueprints/            Aqua Studio screen designs (HTML + PNG)
archive/aqua-kit/             the retired skeleton engine and its proofs, kept as history
archive/design-sync/          the old Claude Design ↔ GitHub sync record
```

### Decisions taken 2026-09-19 (with Fabio)

- Descender is **−230**. The drawn y and j tails are the design; the brief's −178 is retired.
- Target family: **three weights — Light, Regular, Black** — with the spine (point structure)
  kept interpolation-clean on every glyph so further instances can be added later.
  Weight naming settled by Fabio 2026-09-19: **53 is the Light**, 106 the Black; Regular is a
  new master to be drawn near 78.
- The g gets rebuilt on the same parametric parts as the rest, and must still look like the g.
- Every glyph carries a **health score** (curvature, interpolation compatibility, point
  discipline, spacing sanity, hand-checked) shown as a colour code, so the state of the set
  can be read at a glance. The same score gates any font build.
- The reshape phase from AQUA-STATUS §13 never happened; many glyphs are half-baked. Spacing
  stays on hold until the set is reshaped, per the existing rule.

Inside `engine.js`, in order: constants and the contrast curve → shared primitives
(`contour`, `cutTop`, `foot`, `arch`, `corner`, `buildRing`, `strokePath`, `offsetPath`) →
one `buildX(s)` per parametric glyph → SVG export + reimport → the spacing block (`SHAPE`,
`SBK`, `KERN`, `glyphWidth`, `layout`) → `MASTERS` and `makeMaster` → `layout` → the reimport diff. The `Component` class stays in the page.

---

## How a glyph actually gets drawn

Three different mechanisms, and you need to know which one you are touching:

1. **Parametric** (14 glyphs: `l m n o s t u v w x z B ! .`) — a `buildX(s)` function of stem
   width. Change the function, every weight changes.
2. **Drawn masters** (15 glyphs: `a b c d e f h i j k p q r y ,`) — two hand-drawn outlines in
   the `MASTERS` object. `makeMaster` lerps every coordinate between them. Editing the builder
   for one of these does nothing; `MASTERS` overwrites `BUILD` at load.
3. **Offset** (`g`) — the original refit outline, thickened by anisotropic offset with a
   compensation table for the neck.

`MASTERS` wins. That assignment is the last thing that touches `BUILD`:

```js
Object.keys(MASTERS).forEach(n => { BUILD[MASTERS[n].ch] = makeMaster(...); });
```

Since the Studio, every outline goes through `outline(ch, s)`: the base from `BUILD` (or the
g's offset, or a document's imported master), with the document's or `BAKED` point edits
laid on. `RULES` keeps the parametric builders as written, before `MASTERS` overwrote them.

---

## Rules that are not negotiable

These were each learned by breaking something. `AQUA-STATUS.md` has the reasoning.

- **Never trace. Construct.** Points on extrema, axis-aligned tangents, handles at 0.5523 on
  quarter turns. No solver places a control point.
- **Both masters of a drawn glyph must have identical point counts, order, and start points
  per contour.** `makeMaster` splits both path strings on their numbers and lerps
  index-by-index. Mismatched counts produce garbage, not an error. This is exactly what
  blocks the capital B today (39 segments vs 34).
- **Any coordinate describing where two strokes meet is a function of stroke width.** Fixed
  landmarks cross moving ones at the light end and the contour self-intersects.
- **The offset is anisotropic.** `k = 0.50`. A uniform offset flattens the 105:60 contrast
  into 1:1 and the face stops looking like itself at the first interpolation step.
- **Terminals are parametric caps, not flat cuts with corner radii.** A 30-unit radius offset
  inward by 39 is a negative radius and renders as a spike.

---

## Known debt

- **Capital B does not interpolate.** Two weights, different segment counts. Needs redrawing
  from one skeleton in both weights.
- **`glyphWidth()` advances are hardcoded** from when every glyph was parametric. When a
  glyph became a drawn master its ink moved and the table did not follow — that is the whole
  cause of the `j` and `k` spacing bugs. Derive advances from measured ink at the next
  reimport and this class of bug goes away.
- **Descender is ambiguous.** The brief says −178; the drawn `y` and `j` tails reach −230 and
  the file uses −230. Settle this before any font build.
- **Kern table is fitted to current outlines.** ~150 pairs. Any significant reshape
  invalidates it. Bearing *ratios* and the word space survive; the pairs do not.
- **Numbers 0–9** have working builders but are out of `CHARSET` / `ORDER`.
- **No capitals but B, no ampersand, no font binary.** Nothing has been through
  glyphsLib/fontmake yet.

---

## The workflow this project runs on

Export SVG → edit in Illustrator → push → reimport as drawn masters. It works; keep it.

1. Section 07 of the page exports every glyph as one plain path on a ruled font grid, at
   both masters or at the live weight.
2. Edit in Illustrator. Save as **plain SVG**. Ignore the `#guides` layer. **Move points,
   never add or delete them.**
3. Section 08 diffs the returned files against the generator and reports what changed.
4. Changed glyphs get promoted into `MASTERS`.

Edit both weights. Editing one and mirroring it onto the other is a stopgap that has already
been used four times (`c e h` Black→Regular, `y` Regular→Black) and those masters no longer
match the SVG they came back in.

---

## Current phase

The designer is about to reshape a significant number of glyphs. **Spacing work is on hold
until that lands** — bearings are measured off outlines and every contour that moves
invalidates them. Do not re-kern preemptively.

Order of operations: reshape → redraw B → reimport → switch advances to measured-from-ink →
*then* re-kern.

---

## If you take it toward a real font

Glyphs.app cannot be scripted headlessly, but `.glyphs` is a plain-text plist and
`glyphsLib` reads and writes it:

```
glyphsLib (GSFont) → .glyphs → designspace + UFO masters → fontmake → variable TTF → woff2
verify with: fonttools varLib.interpolatable, fontbakery
```

Run `varLib.interpolatable` after every master-generation change. It catches topology drift
before it reaches a build — the B problem, found automatically.

Ship the `.glyphs` alongside the WOFF2 so the design stays editable.
