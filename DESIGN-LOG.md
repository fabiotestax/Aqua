# Aqua — design log

Every design change to the typeface, newest first, with how to undo it. Written in plain
language; the code that each entry points to is in `aqua/engine.js`.

## How to change your mind

There are three ways back, from the smallest to the largest.

1. **One glyph, instantly.** Near the end of `aqua/engine.js`, in the section called
   *The December 2026 reshape*, there is one switch per glyph:

   ```js
   const RESHAPE = { s: true, d: true, '3': true, '@': true, '*': true, '&': true,
     '0': true, '1': true, '4': true, '5': true, '6': true, '7': true, '8': true, '9': true };
   ```

   Change a `true` to `false` and that glyph goes back to exactly how it was before. Nothing
   else changes. Tell a Claude session "switch the d back" and this is what it will do.

2. **One step of work.** Every change is its own commit on GitHub, with a message saying what
   it did. Any one can be undone on its own ("revert commit …").

3. **Everything.** The whole typeface as it was before this round is commit `52345d2`
   (7 December 2026, "Add HANDOFF.md"). Any file, or the whole project, can be brought back
   from it.

GitHub keeps the full history:
https://github.com/fabiotestax/Aqua/commits/claude/aqua-kit-setup-stage-1-26lpix

---

## 8 December 2026 — Create gets a font editor's tools

Fabio wanted the freedom of a font editor (Glyphs' tool bar): a straight blob, a pen. Create now
has Select, Points, Pen, Rectangle, Ellipse, Hand, Zoom and Measure beside the water tools.
Shapes are water too (they melt into what they touch and gain weight like strokes), the eraser
cuts them, and Interpret turns everything into Light and Black with the same points.

## 8 December 2026, after midnight — Create leads to Aqua's style

Fabio poured a % and got wobbly, lumpy, alien-script water. Two tools now lead the canvas toward
the right style: a Refine brush that calms wobble where it passes (fewer points, straighter
runs, an even width), and Shape up, which reads each pour for what it means (ring → true
ellipse, near-straight → straight line, the rest smoothed), makes matching rings equal and
joins broken lines. Also fixed: dragging the thickness slider froze the page (every step
redrew everything).

## 8 December 2026, late night — the water k v x z e, and choosing what text uses

The "softened" k, v, x, z and e of the first reshape table were only a picture (a blur, then
a threshold). They are now real outlines: each letter as it is, at Light and at Black, with
its joins filled and its corners and ends rounded, more at Black than at Light, a touch calmer
than the table (Fabio: "a touch calmer"), both weights matched point for point. They ship as
variations (k.water and so on); the original letters are unchanged and still used in text
until Fabio anchors a water one. Each glyph now has an In text switch: as drawn, anchor one
(the rest archived), or take turns; the font build follows it. To undo: delete the entry
from `BUILTIN_GLYPHS` in `aqua/engine.js`.

## 8 December 2026, night — precision in Create, variations inside the glyph, Tidy in Glyphs, History

Fabio: creating should be exact, the eraser was too coarse, variations must not fill the
letter table, the polish button belongs in the Glyphs room too, and work should save itself
with version control. Pours now keep a few nodes with a smooth curve through them; the Edit
tool moves nodes exactly (arrows, typed numbers, snapping to the guides); the eraser is a
brush that cuts where it passes; the canvas zooms and pans with a fine grid. Variations live
under their glyph. Tidy up is in the Glyphs inspector for every letter (Forget the tidy undoes
it). Every change is kept in the History panel. No glyph of the set was changed.

## 8 December 2026, late — Create: variations you can find, Tidy, ligatures

Fabio poured a second asterisk and could not find it: it had been saved as asterisk.alt1 but
the Glyphs room did not list it. Poured variations now sit right after their glyph and under
"Variations of". Interpret now puts a point on every outer edge with its handles exactly level
or upright and merges crowded points; Tidy up picks the calmest drawing that stays close to
the water. Ligatures: type fi in Create and pour; it replaces f + i in text ("Always") or
only when asked ("When asked", conceptual). Nothing in the existing glyphs changed.

## 8 December 2026, evening — the Create room

A new room for pouring glyphs out of water, in place of the "Add drop" tool that never
worked. Drops are round bodies, pours are flowing strokes; each is a distance field and they
melt together with a smooth minimum (the method of Blinn's blobby objects and Wyvill's soft
objects, with Quilez's polynomial smooth minimum), so two drops pull into one the way water
does. Pours carry the family's contrast. Interpret finds the outline at Light and at Black,
pairs the points round each outline so extremes meet extremes, and fits both to the same
curves. Nothing in the existing glyphs changed. To undo: remove the Create entry from
`ROOMS` in `studio/studio.js`; the engine's "Water" section is only used by poured glyphs.

## 8 December 2026, morning — the figures, and everything visible

Fabio: "I think you haven't implemented the latest version nor the new glyphs." Right on both
counts. The 3, @, * and & were in the engine but hidden: like every glyph beyond the first
thirty, they only showed in the Studio once switched on by hand, and the s.alt never showed.
And the figures in the 3's manner were still only studies.

- **Shown from the start:** the figures 0–9, @, *, & and the s.alt are now in the Studio's
  grid, the Test room and every font build without switching anything on.
- **Figures 0 1 4 5 7 8 9** in the 3's manner, as last shown: 1, 5 and 7 simplified, the 9
  with its more curved tail. All 380 wide, like the 3. The 2 is unchanged. Switches `'0'`…`'9'`.
- **The 6 is provisional:** option A, the new 9 turned round, until Fabio picks. The other
  two: B, a straight stroke into the bowl; C, a full arch over the bowl.

Draft build 0.5: 178 glyphs, every glyph interpolates.

## 8 December 2026 — the first reshape (Fabio directing, Claude drawing)

**The principle, as Fabio put it:** water, not wobble. "It's not about being wobbly and wavy.
It's about the shape. Water behaves in a different way. The shape has to be rounder. The g
explains this: more amoeboid." And for the ampersand: "a modern glyph made by water", not
"a minhoca atropelada".

What that became in the drawings:

- Strokes run on a centreline with the family's contrast law: full weight standing up,
  thin lying down.
- Where a stroke starts free it swells a little into a round end; where it finishes free it
  thins into a tail. One round end, one thin end.
- Bowls are rounder and wider, after the g; the weight settles at the bottom.
- No points and no slabs. Where parts meet, they pinch like a waist.
- A letter with a bowl and a stem is the o with a stem.

**Fabio's verdicts on the lowercase (7 December):** good as they are: a b c d f g h i j l m
n o p r t u w x y. Not yet: e k q s v z, the capital B, the comma. Recorded in
`tools/hand.json`.

### Changed, approved by Fabio

| Glyph | Before | Now | Switch |
|---|---|---|---|
| s | one symmetrical s, two equal bowls | **two s that take turns.** The first has a round end at the top and thins at the bottom; the second (s.alt) is the other way round. Running text alternates them automatically (in the Studio and in the font, through the calt feature), so a double s never repeats. Rounder bowls, the lower one heavier, the waist pinched. | `RESHAPE.s` |
| d | squared bowl, slanted pointed top, slab foot | **the o with a stem.** The outside of the bowl is the o's own left half, the counter is the o's counter with its corners on the stem side tighter (half the o's radius at the bottom, four fifths at the top). The foot is one soft round turn. The top of the stem is a round drop. | `RESHAPE.d` |
| 3 | two tall ovals | **after the g.** A small round upper bowl, a pinched neck, a wide heavy lower bowl. Round start at the top, thin tail at the bottom. Wider than the other figures (380 against 330), by design. | `RESHAPE['3']` |
| @ | a bracket-like curve, as heavy as a stem | **the a inside one lighter stroke** that grows out of the a's stem, runs once round the outside and ends in a thin tail. | `RESHAPE['@']` |
| * | six straight bars | **five round drops on stalks**, from a soft centre, every arm its own angle and length (version A). | `RESHAPE['*']` |
| & | a loop over a loop, the arm knotted | **geometry, not wobble** (version B): a closed ring on top, one straight diagonal to the foot, one clean round bowl, a straight arm running through the diagonal. | `RESHAPE['&']` |

All six keep the same points at every weight, so the variable font blends them:
the draft build 0.4 (8 December) reports "every glyph interpolates".

### Explored and not yet decided (studies only, not in the font)

- **Stem tops everywhere** as round drops instead of the slanted pointed cut (b h k l i …).
  Done on the d; the rest waits for a decision: soft dome or full drop.
- **e k v z, the capitals, the signs** (€ £ $ ~ ^ { } and the accents): reviewed, to do.

### Tried and dropped

- A first wavy s (versions A–C, "settled / flowing / liquid"): too wobbly.
- An s and d with drop ends on both letters: kept only the s idea (two shapes in turn).
- The d with an ellipse counter: "lazy", replaced by the o's counter.
- Figures redrawn as marker strokes: "the previous glyphs were better", reverted.
- The 3 as an egg-shaped pour: "too cartoonish and oval"; then with square ends: "not working".
- Six ampersands; the third was chosen and rebuilt as geometry.


## 8 December 2026 — ç and Ç fill by winding

The cedilla hangs into the foot of the c and C, and the two overlap. With the even-odd fill the
overlap was cut out: a small white notch where the cedilla meets the letter, at every size and in
the font. Both now fill by winding (`mark === 'cedilla'` sets the nonzero flag in the COMPOSED
loop), like the figures. To undo: pass `false` there again.

Also found, not changed (they need a drawing decision): the B, @, { }, ﬁ and ﬂ change shape
between Light and Black on their own (a piece that joins, or a counter that closes, at one weight
only), and the 2 has a pinhole about 6 × 6 units at its foot at Regular.

## 8 December 2026 — Claude's drafts of the seven rejected glyphs

Fabio asked for the pending glyphs to be drafted by Claude as a type designer, beside the
current ones, so he can pick or redraw. `tools/drafts.mjs` builds twelve drafts for the seven
glyphs marked "not Aqua yet" (e k q v z B comma), constructed from the approved letters and the
kit, never traced, each checked to interpolate, cleaned to a 2-unit grid:

- k.draft1 / k.draft2: the l's stem with the x's right half (the x's stroke width, flat cuts
  and corners); the second opened wider and joined lower.
- v.draft1 / v.draft2: the x's strokes meeting in a soft round foot; the second nearly a point.
- z.draft1 / z.draft2: the x's diagonal between bars at the horizontal weight; the second with
  larger liquid joins.
- e.draft1 / e.draft2: the approved c's own outline closed by its right wall and a bar, the eye
  a small rounded counter; the second with the bar on the family's 0.34 slant.
- B.draft1 / B.draft2: the capital stem with two rounded-box bowls, the lower wider, the waist
  stepping in with two equal rounds; one point structure at every weight (the current B does
  not interpolate).
- comma.draft1: the right quote set on the baseline at the period's height.
- q.draft1: the d turned over, as the p is the b.

They live in `aqua/drafts.js`, merged into the built-in variations (`draft: true`, private use
U+EA00 on). A draft is archived until picked in In text, and stays out of the font build until
then. To undo: delete `aqua/drafts.js`.

## 8 December 2026 — Aqua as a system: first generation

To judge a parts-based direction before building it into the Studio, `tools/system.mjs` holds
one style sheet (lines, widths, the 0.72 horizontals, the 0.34 cut, corner sizes, the bowl and
counter shapes, the arch, the dot) measured from the approved letters, nine parts (stem with
its ends, bowl, arch, cup, tail, dot, diagonal, bar, and the c's ring for the e) and one join
rule (round parts unite plainly, so a foot beside a bowl leaves the family's small valley;
diagonals and bars melt with the 0.22 s fillet). Twenty-one letters come out of it
(o n h m u b d p q l i j y x v w z k e, a double g from parts and a g as the q with the y's
tail), each with one point structure at every weight. Measured fact used throughout: a
letter's silhouette does not move with the weight; the ink grows inward from its outside edge.
Proofs only; nothing in the engine draws from it yet. The engine change: a water shape may be
`hard` (united by plain min, no fillet).

## 8 December 2026 — an alternate g after the original

`g.draft1`: two oval bowls from the system (the upper one rounder, the lower one lying down)
and a liquid neck poured down the left, bulging out between them and melted into both, the
way the original g's neck is. Built in `tools/system.mjs` (`g.3`), stored in `aqua/drafts.js`,
archived until picked in In text. `tools/drafts.mjs` now keeps drafts it did not make.

## 8 December 2026 — the k with designed joins

`k.draft3`, from `tools/k.mjs`: one drawn outline, no melting. Rules taken from type-design
practice: the three strokes do not meet at one point (the arm meets the stem, the leg branches
off the arm, further out as the weight grows: 40 units + 1.55 stems, so the join never clogs);
the arm is drawn thinner than the leg (0.80 / 0.94 of a stem across); the crotch between them
keeps a small round; the two concave joins under the arm are soft blends (0.55 s, handles
lengthened so the curvature eases in); the ends are the x's flat cuts and corners; the stem is
the l's own. 24 points at every weight. The proof shows curvature combs on both k's. The combs
also show a jump at the l's top, inherited by every letter that uses that stem: one to smooth
in the l itself.

## 8 December 2026 — the capital M drawn with rules

`M.draft1`, from `tools/M.mjs`: one polygon outline with the capitals' corners (0.20 s top,
0.30 s feet), 26 points at every weight. The diagonals are drawn by their thickness across the
stroke, lighter than the capital stem and tapering toward a flat vertex raised 7% of the cap;
they give way as the weight grows (0.88 of the stem at Light, 0.54 at Black, 0.74 of that at
the vertex), because a Black M has no room and otherwise reads darker than the H. The three
pockets of white are balanced and every crotch keeps a small open round. Curvature combs in
the proof.

## 8 December 2026 — S and the figures 3 4 5 6 7 8, drafted in the approved s/3 manner

`tools/figures.mjs`: one small style sheet for the figures (width 380, cap 715, two shared
bowls: the upper one for the 3 and 8, the lower one for the 3, 5, 6 and 8; a swelling start
+0.16, a thinning tail −0.30, a neck pinch) and every figure as centreline strokes on true
ellipse arcs and straight lines, with the family contrast (full stem upright, 0.72 lying down)
and round ends. Strokes keep their overlaps (nonzero, as the engine's figures) and each is
fitted to one set of points at both weights. Joins are designed: the 3's neck and the 5's stem
on its bowl are two round ends meeting (a small round tongue), the 4 is one stroke turning
tightly from the diagonal into the bar, the 6's hook shares the ring's left side so the two
meet without a bump, the S's spine runs straight from one bowl's tangent into the other's.
Stored as `S.draft1`, `three.draft1` … `eight.draft1`, archived until picked.

## 8 December 2026 — the figures and S again, constructed (the stroke drafts withdrawn)

Fabio: the stroke figures read as handwriting. `tools/figures2.mjs` builds 0–9 and S the way
the letters are built: rounded-box bowls (full rounds outside, counters at 0.40 of their width),
openings cut like the c (the 0.34 slant, corners 0.26 s), flat bars at the horizontal weight
with ends on 0.30 of it, stems a full stem with the capitals' corners, junctions on 0.22 s, the
8's waist stepping in with two equal rounds as the B's does. Each figure is one polygon outline
with a true round at every vertex, plus its counters: no union, the same points at every
weight (12–36). The 9 is the 6 turned. They replace the stroke drafts as `<name>.draft1`.

## 8 December 2026 — the constructed figures, with the water in them (draft 2)

`FLUID=1 node tools/figures2.mjs`: the same construction as draft 1 with a fluid style sheet.
Every round is larger (joins 0.75 s, feet 0.45 s, tops 0.40 s, bar ends a full half-round,
counters at 0.48 of their width) and soft: its reach is 40% longer and its handles drawn out, so
the curvature eases in and out (close to G2) instead of jumping where a straight meets a round.
Openings end square to the wall and round right through (a drop's end) instead of on the 0.34
cut; the 6/9's opening sits lower so its round end clears the counter. Waists step in by 46
units. Same points at every weight. Stored as `<name>.draft2` beside draft 1.

## 8 December 2026 — the 3 and the 8 redrawn (Fabio: "off")

The waist was a horizontal step with two small rounds: a ledge on each side, and the upper bowl
read as a dome sitting on a box. Now each side of the 8 (and the right side of the 3) is one
continuous curve: up the lower bowl's wall, in to a pinch at the middle, out into the upper
bowl's wall, three vertices with large soft rounds (capped by their sides), so the waist flows
at Light as at Black. The 3 shares the 8's right side exactly. Both drafts updated.

## 8 December 2026 — a slicker 2

The 2 is one sweep now: the bowl's right wall rolls into the diagonal on a long soft curve
(no corner on that side), the counter's lower right follows on the same curve so the stroke
keeps its width through the turn, the diagonal lands on the left end of the base (a clean
corner, no bevel) with a liquid fillet on its right, and the base is a touch heavier (1.04 of a
horizontal) to carry it. Both drafts.

## 8 December 2026 — two more 2s (Fabio: the base works, the top is weird)

The first 2's top was a tall box with a vertical stub on the left. `two.draft3`: the top is a
true round hook, outside and counter (the rounds may now take up to 0.9 of a side, so they can
be whole), ending in a round end just below it. `two.draft4`: the same hook ending lower, its
end cut on a gentle slant. Same sweep and base as before.

## 8 December 2026 — the S takes the 2's round hook

`S.draft3`: both bowls end in the 2's round hook (whole rounds outside and in, the round beside
each opening allowed most of its side), the openings round just past the curve, the spine flat
between them. Built by `G.S(s, { hook: true })` in `tools/figures2.mjs`, fluid style.

## 8 December 2026 — a round e (Fabio: too squared, no techy-water feel)

`e.draft3`, in the 2 and S family (`G.e` in `tools/figures2.mjs`, fluid style): whole rounds top
and bottom at the o's width, a flat bar at 0.54 of the x-height, the eye round on top and meeting
the bar on small soft rounds, the lower stroke rolling round the bottom and ending in a round
end just past the curve. The round beside the opening and the eye's top rounds may take more of
their sides (0.55–0.9), so the curves are whole and the terminal joins without a notch.

## 8 December 2026 — B D G K N P Q R V W Z ? & £ + S 5 6 redrawn

`tools/caps.mjs` with the shared fluid kit `tools/fluid.mjs` (the soft-round polygon of the
figures): capital stems 1.20 s, walls 1.10 s, horizontals 0.74 s × contrast; bowls with whole
rounds on the open side and small rounds at the stem; openings ending round; diagonals lighter
than stems (the N's 0.86 → 0.70 of a stem from Light to Black); crotches open; joins soft;
B with the 8's pinched waist; G as the hook family's C with an inward bar; Q the O with a
crossing tail; R's leg rising from the bowl's underside; ? the 2's hook into a short stem and a
round dot; & a loop, a cup swinging to a round arm, and a crossing leg (strokes keep their own
directions, so overlaps are ink); £ a hook running down to a base with a bar; + two round-ended
bars with soft inside corners; S with whole rounds at the spine as well (S.draft4); 5 and 6 in
the hook language (draft3). `tools/plate.mjs` picks them up.

## 8 December 2026 — the ampersand after the classic form

References: the classic & (a loop over a bowl, the bowl opening into an arm, a diagonal leg
crossing it), the "Et" ligature it grew from, and the type designer's rule to thin strokes
toward the crossing so it does not clog. `ampersand.draft2` (`amp()` in `tools/caps.mjs`) builds
it on the 8: the left side runs up the round lower bowl, pinches at the waist and swells into a
smaller loop; the bowl opens at the upper right into an arm ending round just across the leg;
the leg leaves the loop's lower right, lighter than a stem, to a flat foot. `ampersand.draft3`:
the arm a flat bar right through the leg. Strokes keep their own directions (overlaps are ink).

## 8 December 2026 — the ampersand, industry-standard form (Fabio: the constructed ones were squared, bad shapes)

`ampersand.draft4` (`tools/amp.mjs`): the standard sans ampersand. One designed centreline,
smooth throughout: from a flat-cut foot at the lower right, a straight diagonal up to the loop,
round the loop (left, top, right), crossing back into a round lower bowl, round the bottom and
up into the arm, which crosses the diagonal and ends in a flat cut. Thickened by the family's
contrast (full stroke upright, 0.72 lying down), drawn as two simple strokes that overlap at the
loop, fitted to the same points at both weights. The stroke is a stem at Light and 0.85 of one
at Black, so the loop keeps its counter. Replaces the constructed drafts on the plate.

## 8 December 2026: the ampersand, polished (ampersand.draft4 redrawn)

Fabio: "the vector is dirty. not polished" (ticks at the bowl bottom at Black, at the loop entry
and the lower crossing at Light). What was dirty: the outline came from a water union fitted
after the fact, so every place two shapes met left a tick, and the fit found a different plan at
each weight. Now `tools/amp.mjs` draws it the way a type designer would: one centreline (ten
nodes, tangents set by hand, the bend node's tangent the bisector of its chords so the stroke
turns one way only into the loop), its true offset on each side (width by direction through an
eased n_x², which has no corner where the stroke lies flat), and one cubic fitted per centreline
curve (end points and end tangents from the true offset, handle lengths by least squares),
halved only where a fit misses by more than 0.8 at either weight. 34 curves at Light and Black,
the same structure, worst miss 0.73 unit; curvature combs run continuous round every outer edge.
Flat cut ends; the stroke overlaps itself at the crossing and fills by winding.
Same day, Fabio: "why did you keep these squared corners on both ends?" The flat cuts were the
old cut-end rule and do not belong to the water face. Both ends are now cut across with each
corner rounded at 0.48 of the stroke's width there (the fluid style's terminal, ST.term), so the
ends read nearly round; same commands at both weights (38 curves).

## 8 December 2026: the drafts become official

Fabio: "include these latest versions as an official variation of the glyphs… adapt to light
regular bold, and save everything." The 29 drawings on the plate (e k M, B D G K N P Q R V W Z
S, ? & £ +, 0–9) are now the glyphs' drawings in text and in the font (`OFFICIAL` in the
engine); each earlier drawing stays as an archived variation that In text can bring back.
Fixed on the way: the font build took the fill rule from the base glyph, so the Q's counter
filled in; the N's diagonal was measured along the cap line and with the drop under it came out
1.4 stems thick (now its thickness across the stroke, 0.86 of the stem at Light, 0.70 at Black);
Q and W tidied (moved at most 2 and 1.1 units) to clear the health gate's red. The Spacing room
froze when a letter was set in another drawing (its text matcher looked for the drawing's own
character); fixed. The font (Light 300, Regular 400, Black 900) builds with every glyph
interpolating; the gate stays closed on glyphs outside this set (comma, q, s, v, x/z water,
asterisk…), so it is a draft build.

## 10 December 2026: grid construction, a first proof (tools/grid.mjs)

Fabio: water drops that always fall on a construction grid, bigger circles for bigger corners,
smaller for smaller, lines at any angle, so nothing comes out wobbly. Proof on an n: a glyph is a
ring of circles (centres snapped to a 4-unit grid, radii from a set tied to the stem: foot 0.26 s,
crotch 0.25 s, head 0.6 s, shoulder 2 s, counter 0.48 of its width); outside corners and inside
corners (notches, crotches) are both circles; the outline is only straight tangents between
neighbouring circles and true arcs round them. 16 segments at every weight. Not yet in the Studio.
Same day: Fabio, on the n: the valley at the top-left where the arch leaves the stem (a big ink
trap that thins the arch) is the personality, and the grid must allow such exceptions, with a
circle smaller than the usual set. `nAqua(s, TRAP)` in tools/grid.mjs: the stems' edges are the
grid lines, one counter circle wall to wall, the shoulder 1.72 s, the top rolling off the flat on
a 1.0 s circle, the valley floor on a 0.08 s circle (the exception), the stem's head 0.32 s.
20 segments at every weight. `node tools/grid.mjs n` draws it beside today's n.

## 10 December 2026: grid test set (tools/gridset.mjs)

S H A W 7 @ % rebuilt on the circle grid beside today's drawings at Light, Regular, Black, same
widths and heights. Straight glyphs are polygons of edge lines with one radius per corner from
the set (XS 0.08 · S 0.22 · M 0.30 · L 0.60 stems; crotches 0.36): each corner's circle sits
inside the turn, so the lines stay put. The A's apex is one circle whose top sits on the cap;
its counter's apex and the W's notches use the exception sizes. The S is two rounds per bowl and
one per counter, point-symmetric, its shoulder found so the spine is 0.96 s across at every
weight. The @ is a closed ring with an a whose stem stands on it: the space between is one hole,
filleted where the stem meets ring and bowl. The % is two round rings and a capsule.
Not in the Studio or the font: a test to judge.
Same day: Fabio wants charm, not a generic grid: the @'s a should not drop a descender onto the
ring but end in a curved serif that sweeps into it, like a Q's tail; and an interpretation of the
g, the glyph with most personality. @: a closed ring, the a's stem ending in a tail whose two
sides run into the ring on fillets that touch the ring's inside (the space round the a is one
hole); the a sized from the ring's inside so it holds at Black. g: one round upper bowl with a
two-circle counter; at its lower left the valley (an exception circle touching both the bowl and
the swelling neck); the link leaves a slit open to the right under the bowl; a wide loop with a
rounded counter. `touching(A, B, r)` places a circle against two others. In grid.mjs an arc is
skipped where two circles only touch.
Same day: Fabio: the grid g lost the g's beauty ("slaves of the grid"); keep today's g and adapt
it so it is mathematically correct. tools/arcfit.mjs: any glyph's drawing rebuilt as a chain of
biarcs, each starting and ending on the drawing with the drawing's own tangents (so it never
drifts), pieces grown while they stay within 1 unit at Light, Regular and Black; the same
breakpoints at every weight, so the weights still interpolate. The g comes back as 33 biarcs (66
true arcs) within 1.3 / 1.6 / 1.7 units of today's drawing. `node tools/arcfit.mjs g [tol]`.
Same day: steps back toward simplicity, the g. Loosening the tolerance alone (66 → 42 → 32 → 28 arcs)
makes it lumpy fast: counters turn to potatoes. Simplifying by a rule works better: `arcFit(ch,
{ extremes: true, inflections: true })` puts the breaks only where the drawing runs level or
upright, where it changes its turn, and at corners (the type designer's points-on-extremes rule),
one biarc between each: 52 arcs, within 7.6 units, the same g, counters a little squarer and more
technical. `node tools/gladder.mjs` draws the ladder.
Same day: the rule over 15 key glyphs (a e g k n o s y R S G & @ 2 ?), `node tools/gridplate.mjs`.
Points only on extremes, turns and corners broke where a long stretch has none of them (the 2's
diagonal into its base, the k's junction, the &'s crossing, the a's spur: up to 46 units off), so
the rule keeps a safety net: a stretch splits in two only if it would stray more than 6 units.
With it every glyph holds within 1–7 units at all three weights; 28 arcs (o) to 94 (&).

## 10 December 2026: the first icon, the house (:home:)

Fabio: an icon in the font, Wingdings-style, reached by an ASCII shortcut: a house on the
construction grid that feels like water, to test whether the system can draw a picture. tools/icons.mjs:
a line drawing (stroke 1.05 s): the outside a pentagon with rounds from the set (floor 0.55 s, eaves
1.0 s, roof top 2.2 s), the inside the same lines moved in by the stroke; standing in it, a drop:
one round body and a point, meeting the floor on two small rounds (0.5 s) like water. A window-drop
in the gable was tried first and crowded the roof at Black; the drop moved to the floor. Typed
`:home:` (a liga rule; also at U+E100). Checked with HarfBuzz on the built font: "my :home: is aqua"
sets the house. Fixed on the way: the build oriented the icon as strokes (nonzero) and filled its
inside; icons now keep their directions as drawn.

## 10 December 2026: nine more icons, and the S smoothed

Icons (stress test of the grid): heart, search, mail, star, check, user, bell, pin, cloud, beside
the house; all line drawings at the letters' stroke, rounds from the set, the water in the details
(the bell's clapper and the pin are drops, the heart's point is rounded like one, the cloud's dips
are small inside rounds). Shortcuts :heart: :search: :mail: :star: :check: :user: :bell: :pin:
:cloud:. Every icon draws at the three weights with the same arcs; the font build interpolates and
HarfBuzz sets every shortcut. Fixed on the way: the tick's joint was filleted on the wrong side; the
pin's dot touched its inside at Black; the bell's flare left ticks inside at Black.

S (Fabio: thick and thin too far apart, sharp corners): S.draft5 is official. Curves 0.62 + 0.24·k
stems (heavier at Light: 42 against 28 units), the spine's corners softened (0.40) and a little
larger, and the bowl ends given room so the round ends no longer leave a point at Black.
(tools/caps.mjs G.S2.)

## 10 December 2026: $ on the grid (dollar.draft1, official)

The official S, and a bar that is not struck through it: it rises out of the S's top and drops out
of its foot. Each piece is a ring of circles: a round end (half the bar's 0.68 s width), two inside
rounds (0.42 s) where it leaves the S, touching the S's own surface (fitted as a circle, or as a
line where the top runs flat), and two tiny rounds just inside the surface so the fillets run on
along it with no step. The bar reaches 100 units past the cap and the baseline. tools/dollar.mjs.

## 2026-12-10 · The belt editor, seven letters

A glyph drawn as belts round circles: drag a circle and the outline follows, as a belt follows its
pulleys. Started as a test on the A, moved to the a, then to a n o e k s g, each fitted automatically to
today's drawing by `tools/beltfit.mjs`. Closest gap to today: a 1.7, n 0.4, o 1.9, e 6.8, k 1.2, s 4.7,
g 2.5 units. Tools: bow a run (diamond), add a circle to the belt (outside or inside), loose circles that
add or cut ink. Rules: centres on a 5-unit grid and sizes from the set (stem multiples) by default; Alt
breaks one once; circles off the set show dashed. What it taught: the fitted letters need many sizes off
the set (g 17 of 24): Aqua's curves are not built from a short list of radii, so the size set is a
guide, not a law. Nothing in the engine or the font changed.

## 2026-12-10 · Belt editor, finesse round

From Fabio's first session with it: sizes now grow on a ladder (named sizes with small steps between)
instead of jumping between named sizes; Add to belt snaps to the outline, previews where the circle goes,
and the bump or dent shows at once; dents into rounds and runs roll in on small lips instead of falling
back to a sharp-edged cut; Flip turns a bump into a dent in place. Add ink / Cut ink renamed Blob / Bite.
The fitter now snaps to the ladder and every letter fits within 2.3 units (a 1.9, n 1.4, o 0.9, e 2.3,
k 1.9, s 1.8, g 2.3). Not in the Studio yet, by decision: the system gets finessed here first.

## 2026-12-11 · The n editor, built from the spec

The first build against the interaction spec. The outline is the main handle (drag out: bump, drag in:
dent, Shift: move the edge); a refused drag stops at the wall instead of snapping back; every change is
checked at Light, Regular and Black. Found while building: a dent of fixed size meets the counter at
Light long before Regular (the hairline at the top of the arch is about 35 units at Light), so bumps
and dents now scale with the weight, shallower at Light, deeper at Black. The test's seven tasks are in
the page for Fabio to tick.

## 2026-12-11 · From belts to points

Fabio found the n belt editor stiff: most changes were refused, buttons seemed dead. The cause was the
model: every circle held up the outline, so the guard refused nearly everything. New prototype: the n
drawn with points on the outline and Hobby's curves through them (the Metafont method), freedom first,
construction circles as a guide and "Make it round" when asked. The belt editors stay as reference.
