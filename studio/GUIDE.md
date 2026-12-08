# Aqua Studio — how to use it

Aqua Studio is the workbench around the Aqua typeface. It runs in your browser, needs no
account and no internet, and every change you make is yours until you decide it is final.
Press **?** anywhere for the cheat sheet of shortcuts.

## The rooms

**Glyphs** is where you work on a letter. Pick one in the grid on the left. The colour bar
under each letter is its health: green looks good, amber needs a look, red is not Aqua yet.
The big letter in the middle sits on its guides: Tall letters, Capitals, Small letters, the
Middle, the Baseline and the Tails. The dotted lines either side are the letter's box, the
room it takes in a word. The grey letters either side are its neighbours (n and o unless you
type others under "On the canvas"), and the line under the canvas is the whole set at this
weight: the letter has to belong to it.

- Click a point to select it. Shift-click adds or removes points. Drag on empty canvas to
  select everything inside the rectangle (Shift adds). Cmd/Ctrl+A takes every point.
- Drag any selected point and the whole selection moves. It snaps to the guides and to other
  points; hold Shift to move it freely. Arrows nudge one unit, Shift for ten. Tab picks the
  next point. Esc lets go. Backspace removes the selected points (the curve is joined across
  the gap, in both weights).
- With several points selected, the inspector offers Rotate, Scale and Flip about their
  centre, and a Roundness slider for all of them.
- **Handles.** A selected point shows its handles as small squares on thin lines. Drag a
  square to shape the curve on that side. A smooth point stays smooth (the other handle
  turns with it); hold Alt to pull one handle alone, Shift to keep it level or upright.
  Nothing is overwritten: the pull is kept as an edit on top of the drawing, Cmd/Ctrl+Z takes
  it back, and "reset" in the inspector returns the handles to how they were drawn.
- **Preview** (the button at the top right of the canvas, or P) shows the letter big and
  solid, with no points, guides or neighbours. Press P again to go back to editing.
- The tools under the canvas: **Select** is the normal mode. **Add point** puts a point on
  the outline where you click. **Move** drags the whole letter. **Nudge** shows arrow
  buttons. **Measure** draws a ruler between two places. **Compare** draws the letter before
  your changes in red. V · A · M · N · R · C on the keyboard.
- Hold **Space** and drag to look around. Scroll, + and − zoom; 0 or a double-click fits the
  letter again.
- Amber haloes on the canvas mark the points the health score complains about: two points
  on top of each other, or a bump where two pieces meet. Red haloes mark a join that goes
  dark. Click a halo to select that point. Tick them off under "On the canvas".
- "Aqua's rules at this weight" in the inspector lists the numbers every letter is built
  from at the current weight: the stem, the horizontals, the cut, the foot, the shoulder,
  the overshoot, the room. They are what make the letters a set.
- **You edit the weight on screen**, as in a font editor with three masters. Pick Light,
  Regular or Black (1 · 2 · 3) and drag: only that drawing changes, and every thickness in
  between is blended from the three. Regular follows Light and Black until you move one of
  its points; from then on that point is Regular's own. At a thickness between the three, or
  with "Move all weights together" ticked (L), a move goes to every weight.
  "Apply to all weights" copies the weight on screen onto the others.
- The amber rings are notes from the health check (two points on top of each other, a bump),
  not anchors. Hover one to read it.
- **Redraw with fewer points** appears on a letter made of hundreds of tiny pieces (the s by
  rules has 354). It redraws the letter with a point at every corner and every extreme and
  one curve between them, the same in both weights, so you can edit it by hand. "Forget the
  redraw" brings the old drawing back.
- "Save as a variation" keeps a copy of the letter as it is now, under a name, so you can try
  something else. The one marked "in text" is what the Test room and the export use.
- "Start this letter over" clears every change to it. Every letter has a category (Letters,
  Capitals, Numbers, Punctuation, Diacritics, Ligatures, Pictos, Other, or ones you add in
  the Health room).

**A new letter.** The + tile in the grid, or Cmd/Ctrl+N, opens the new-letter dialog:

- *Typed as*: the key that shows it when you type. One character, or a code like U+2764.
  The keys not yet in the set are laid out to pick from; the underlined ones Aqua can build
  itself. Every accented letter and most signs can be typed straight in.
- *Name*, *Category* and *Height* (guessed from the key; change them if you like).
- *Start from*: **Aqua's construction**, offered first whenever Aqua can build the character.
  Aqua knows its own parts — the stem with the family foot and cut, the bar on its own
  radius, the arch, the bowl, the ring, the diagonal joined with a true fillet, the
  centreline stroke under the contrast law — and builds capitals, punctuation, signs,
  accents and the composed letters from them, at every weight, the way the thirty are built.
  The dialog says what it will make ("two stems and a bar") and the letter comes in drawn,
  ready to edit point by point, with its health score. The alternatives are an empty grid
  of drops, a rough structure from the drops library (it knows the usual shape of a
  character, not other fonts), or a traced image.

The Health room's "The set" panel lists everything Aqua can build, grouped (Capitals,
Numbers, Punctuation, Diacritics, Ligatures), one click each or "add all" for a group. A
letter brought in this way can be taken out again from its inspector.

A letter from drops is made on a tile grid with the **Blob** tool: tap a tile and a round
blob appears; tap next to a stroke and the blob joins it; tap between two strokes and it
bridges them into one; tap beside the middle of a stroke and a branch starts there. Blobs
that touch merge like water, and where strokes meet, **the joins flow like water**: a
stroke that ends on another is stretched into it, and every corner between two strokes is
webbed, like the meniscus water makes in a corner. The webs grow with the weight. The
**Stroke** tool (S) is for drawing a stroke tap by tap however far apart the drops are.
The engine draws each stroke with Aqua's own thickness and contrast at every weight and
polishes it into clean curves. Untick "Joins flow like water" for plain overlapping
strokes; "Add to Aqua" puts the letter in the set.

**Copy and paste.** In a letter, Cmd/Ctrl+C copies the contours under the selected points
(all of them with nothing selected), at both weights; Cmd/Ctrl+V pastes them into any other
letter, selected and ready to move. In a drops letter the same keys copy and paste strokes.

**Smart guides.** While you drag a point, a guide appears when it lines up with a guide
line or with another point's x or y, and a dashed ray with its angle when it sits at 45° to
its neighbours or to where the drag started; the point follows the angle. Hold Shift to move
it freely.

**Points and Water** are two ways into the same letter, both in the Glyphs room: the switch
at the left of the tool bar, or W. **Water** takes the letter on screen *as it stands* (every
weight, every point edit) into the water canvas. Add a drop to round a tail, pour a stroke,
erase a notch: then Interpret and **Put it back into q**. Only the stretch of outline the water
touched is redrawn; everything else keeps exactly its own points and handles, at Light,
Regular and Black, so the letter goes on interpolating. Back in Points it is a drawn letter
("reshaped in water") ready for more point work; "Forget the water reshape" undoes it, and the
History keeps every step. Go back and forth as often as you like: each trip starts from the
letter as it is now.

**Smooth** (S, in Points) works like Illustrator's Simplify. A bar opens over the canvas: drag the
slider from "closer to the drawing" (more points) to "smoother" (fewer), or press the lightning
button for the smoothest outline that stays within about 4 units of the drawing. The canvas
shows the result live, the old outline in red behind it, and the bar counts the points. Every
point lands on the grid you pick (2 units by default; 1, 5, 10 or off), every corner and every
extreme keeps its point, an extreme's handles lie level or upright, and straight sides stay
exactly straight. Keep (Enter) makes it the letter's drawing at every weight; Cancel (Esc) lets it
go; Undo or "Forget the smoothing" brings the old drawing back.

The **Grow / shrink** brush (B, in Points) is the quick way to fatten or thin one place, such
as an oversized tip of the s: click or drag over the outline to push it out, hold Alt to pull it
in, double-click for a stronger push. Size and push are in the inspector; with "Every weight"
on (the default) Light, Regular and Black each move in proportion to their own thickness.

**Built or Free.** Water starts **Built**: it works on a construction grid, the way the
references are drawn, so what you add is made of true circles and straight lines.
- A drop snaps to the letter: onto a stem's axis or either edge, onto its end, onto the font's
  lines (centred on one, or touching it from above or below), and otherwise to a grid a quarter
  of a stem wide (the faint squares; the dashed lines are the stems' axes). Hold Alt to put one
  down freely.
- Sizes are parts of the stem: ½, ¾, Stem, 1¼, 1½, 2×. Two drops of one size are the same
  circle, at every weight. Scroll over a drop to step it up or down.
- A drop snapped onto the end of a stem **becomes that end**: the old end is trimmed under it.
  A Stem drop gives a round end; a 1½ drop a ball. It stays centred on the stem at Light and
  Regular, because it is tied to the stem, not to a spot on the page.
- Shapes meet in a clean round neck (the Neck slider sets its radius as a part of the stem);
  beyond the neck every edge stays exactly as drawn.

Switch to **Free** for the exceptions: drops go where you put them and melt in the old long,
soft way. The choice is kept with the letter, and nothing already in Aqua is ever snapped: the
grid only shapes what you add.

**The eraser** works as in a drawing program: it takes away what is there now, and anything you
draw afterwards (a drop, a pour, a rectangle) goes on top, whole. To cut into something new,
erase after drawing it.

**Water on an empty canvas** pours a new glyph from nothing. Type what you are making
on the left (a character, or U+ and its code). If Aqua already has it, the canvas says so and
asks whether this is **a variation** (kept beside the original, as at.alt1 for the @, and
offered in the font as a stylistic alternate) or a **replacement**. Either way a dim copy of it
sits behind as a guide to size; for a glyph Aqua does not have yet, the guide is the system's
own drawing of it.

- **The tools** sit in one bar under the canvas, as in a font editor: **Select** (V),
  **Points** (A), **Pen** (P), **Pour** (F), **Drop** (D), **Rectangle** (U), **Ellipse** (O),
  **Bend** (B), **Refine** (R), **Erase** (E), **Hand** (H), **Zoom** (Z), **Measure** (M). Hover
  over one for its name and how it works.
- **Rectangle** and **Ellipse**: drag to draw (Shift for a square or a circle, Alt from the
  centre; a click gives one the size of a stem). A rectangle with soft corners is the "straight
  drop". Shapes are water too: they melt into drops and pours they touch, and they gain weight
  from Light to Black like a stroke. In the inspector: position, size, turn, how round the
  corners are, and **Weight**, how much the edge follows the weight (0 keeps it the same size).
- **Pen**: click for a corner, drag for a curve with handles. Click the first point to close
  the path into a filled shape; press Enter or Esc (or double-click) to leave it open, and it
  becomes a stroke along the curve. **Points** (A) moves a path's points and handles later.
- **Select**: click a shape, pour or drop to hold it. Drag it, pull a corner to scale it
  (Shift keeps proportions), the round handle above to turn it (Shift: 15° steps). Arrows nudge,
  Delete removes, Cmd/Ctrl+D duplicates.
- **Hand** pans (Space does it with any tool), **Zoom** zooms in where you click (Alt: out),
  **Measure** draws a ruler with its length, angle and the distance across and up.
- **Drop** (D): tap to let a drop fall. Drops that come close melt into one, like water. Drag
  a drop to move it and watch it pull away or merge. Pick the size under Drop size, or press
  [ and ]. Scroll over any drop or pour to grow or shrink it.
- **Pour** (F): drag to pour a stream. Start it on a drop and the drop stretches out. A pour
  is as wide as the drop it leaves and thins to a tail, and it follows the family's
  contrast: full where it stands up, thinner where it lies down. End it back where it began
  and it closes into a ring.
- **Points** (A) is for exact work. Every pour is kept as a few nodes with a smooth curve
  through them; Edit shows them. Click a node to hold it (Shift-click or drag a box for more),
  drag it, or nudge it with the arrows, one unit at a time (Shift: ten). Dragged nodes snap
  to the guides and to other nodes, with a dashed line to show it; Alt drags freely. The
  inspector shows the node's X, Y and width to type exact numbers. Scroll over a node to make
  the water there thicker or thinner. Double-click a pour to add a node; Delete removes.
- **Bend** (B): drag a pour to pull it softly, like a finger through a stream.
- **Erase** (E) is a round brush that wipes water away exactly where it passes: it cuts a pour
  in two, and takes its path out of any shape or drop it crosses. Set its size on the
  right.
- **Clean up** (right-hand side), three ways to take out the imperfections:
  **Calm** is a slider for the whole glyph, from "as poured" to "very calm": drag it and the
  wobble, the lumps and the extra points melt away live; let go when it looks right.
  **Flaws** are marked on the canvas in red: a lump or a pinch in the thickness, a wobble in
  the line, two pours meeting end to end. Click a mark to fix that spot, or **Fix all**; Hide
  takes the marks away. **This stroke is…**: with Edit (A), click a node of a stroke and say
  what it is (straight, a ring, a smooth curve, even in thickness, or let Aqua decide).
- **Refine** (R) is a brush for calming water by hand. Brush over a wobbly part: each pass
  smooths the line, evens the width and drops the points it no longer needs, so a run gets
  straighter and a curve rounder. Go over it again to calm it more; the size is on the right.
- **Shape up** (button on the right) reads the whole glyph for what you meant: a pour that
  closes becomes a true ellipse with an even wall, a stroke that is nearly straight becomes a
  straight line (settled level, upright or at 45° when it is close), any other stroke keeps
  its course with fewer points; rings of nearly the same size are made the same, strokes that
  continue one another become one, and every free end stays round. Undo brings back what was
  there.
- **Zoom** with Cmd/Ctrl + scroll (or pinch), the − / + buttons, or the + and − keys; 0 fits.
  Scroll or Space-drag pans. Zoomed in, a fine grid shows every 10 units (5 closer still),
  and the cursor's position is shown in font units at the bottom left.
- **Surface tension** sets how far apart two drops can be and still pull into one.
- Sizes follow the weight, so the canvas shows the water at whatever weight you pick. Two
  drops that melt at Black stay tied by a thin neck at Light, so the glyph never falls apart.
- **Interpret** (I) reads the water as a spine with flesh on it and draws it at Light and at
  Black with the same points: on every outermost edge, at every corner, and wherever one
  curve could not follow the water. If the water changes shape between the weights (a
  counter that closes up at Black, say) it tells you what to move. Tick "Show the spine and
  the points" to see the spine and the points it found.
- **Points** (faithful to neat) sets how the outline is drawn: more points that follow
  every ripple, or fewer, calmer ones. **Tidy up** (T) tries every setting and keeps the
  calmest drawing that stays within a few units of the water. Either way every outer edge
  carries a point with its handles exactly level or upright, crowded points are merged, and
  Light and Black keep the same points.
- **Add to Aqua** puts it in the set: every room, the Test room, the font build. Your
  creations are listed on the left to open again. Cmd/Ctrl+Z undoes on this canvas.
- A variation lives inside the glyph it varies: in the Glyphs room it is listed under
  **Variations of** that glyph, and the glyph's tile shows a small count. Click it to edit its
  points like any other letter. From any letter, **+ Pour a variation in Water** starts one.
- **In text.** Under Variations, a glyph with variations has an **In text** switch: **As
  drawn** (the original in text; variations go into the font as alternates you can switch
  on), **Anchor one** (pick the drawing used everywhere, in the Test room and in the font; the
  others stay listed, marked archived, to bring back any time) or **Take turns** (tick the
  drawings that take turns through a line, in order; a new word starts again from the first,
  and the font does exactly the same). Built-in variations such as the water k, v, x, z and
  e work the same way.
- **Claude's drafts.** The letters you marked "not Aqua yet" (e k q v z B and the comma) each
  have one or two drafts under Variations, named like `k.draft1` and marked **draft**. Hover
  one for the idea behind it, click it to see and edit it. A draft stays archived, out of the
  text and the font, until you pick it with **Anchor one** or **Take turns**. Don't like one?
  Redraw it, pour your own, or ignore it.
- **Ligatures.** Type two to four characters (fi, say) and you are pouring a ligature: the
  characters sit dim behind, side by side, and once added, typing them together sets this
  one glyph instead. **Always** is a ligature every text uses, like the classic fi;
  **When asked** is a conceptual one, off until a text switches it on (the Test room has the
  switch). In the font they are standard and discretionary ligatures.

**Weights** scrubs the whole alphabet from Light to Black and shows whether every letter
blends cleanly between the two drawn weights.

**Spacing by eye** is the quickest way to space: at the top of the Spacing room, type any
words and they are set large. Click **between two letters** and pull just that pair closer or
push it apart (−5, −1, +1, +5, the arrow keys with Shift for 5, or the slider, which moves
the pair live as you drag); the change applies wherever that pair appears. Below, the pair
is shown large and in company: between two n, between two o, doubled, and in its word, so
you judge the gap against the rhythm around it, not as a number. Click **a letter** and give it more or less room on its left or right,
everywhere it appears (the arrows change the right side, Alt + arrows the left). The small
numbers under the line are the gaps between the letters, in font units. Every step is saved
and can be undone.

**Spacing** is the room each letter keeps on its left and right and the pairs that pull
closer. It is on hold until the letters are reshaped, but it is live to try: "Room from ink"
takes each letter's box from where its ink actually is; the edges and the pairs can be
changed in the tables.

**Test** lets you type anything and see it at five sizes, in negative, squinted, upside down,
mirrored, or as a darkness map that shows where the ink piles up. "Show the built font"
switches to the real font file from the last build.

**Import** takes a sheet back from Illustrator. Drop the file on the page: the Studio lists
every letter, shows which ones you changed and by how much, and refuses a drawing where
points were added or removed. Tick the ones to bring in.

**Export** downloads a sheet for Illustrator at Black, Light or the current weight, with all
your changes in it, and the last built font.

**Health** is the report card for the whole set: the score of every letter, the six optical
checks, and whether the gate to a font build is open. "The set" counts the glyphs Aqua has
and where they come from, counts them by category (add or remove categories there), and
offers the characters Aqua's rules can draw but that are not in the set yet: one click
brings a digit in, and the × takes it out again.

**Guide** is this page and the project's own notes.

## Keeping your work

Everything autosaves in the browser as you go. When something has changed that is not yet
in a file, the Save button in the top bar turns blue and the inspector says so. The download
arrow (or Cmd/Ctrl+S) saves a file called `aqua-studio-edits.json`; the upload arrow (or
Cmd/Ctrl+O) opens one. Send that file over when you want changes made permanent in the
typeface. Undo is Cmd/Ctrl+Z, redo is Shift+Cmd/Ctrl+Z.


**Saved automatically, with history.** Every change is saved in this browser as you make it,
and a few seconds after each one a version is kept in the **History** (the clock in the top
bar): the whole document and the Create canvas, labelled with what changed. Restore any
version; restoring is itself a change, so it can be undone. Name a moment with **Save
checkpoint** (checkpoints are never thinned out; the 400 most recent versions are kept).
Versions live in this browser, so to keep your work elsewhere or send it, use **Save**
(Cmd/Ctrl+S) or a version's ↓, which download it as a file.
## What the Studio does not offer, and why

- **Boolean operations** (union, subtract, intersect) on an outline. They change the number
  of points, and the number can differ between Light and Black, which breaks the blend
  between weights. A drops letter keeps its strokes overlapping instead, and the font build
  keeps the overlaps; the webs of the water joins are small extra pieces with the same count
  at every weight.
- **A pencil** for drawing outlines freehand. Aqua is constructed, not traced: points sit on
  extremes and corners, handles are axis-aligned. Draw a stroke with drops instead, or trace
  an image and then edit the drops.

## The round trip with Illustrator

1. In Export, download the Black sheet and the Light sheet.
2. Open a sheet in Illustrator. Move points. Never add or delete a point, and keep each
   letter in its own cell. Ignore the guides layer.
3. Save as plain SVG.
4. Drop the file on the Import room and tick the letters to bring in.

Bring in both weights if you want a change to hold across the whole range. Bring in one and
the other weight stays as it is.

## The six optical checks

The Health room and the inspector run six checks that a trained eye would make:

1. **Overshoot** — round and pointed shapes must go past the line to look level with flat ones.
2. **Weight illusion** — a horizontal as thick as a vertical looks heavier, so horizontals
   are drawn thinner.
3. **Gravity** — the upper part of a two-storey letter must be smaller than the lower.
4. **Irradiation** — white on black spreads; holes must stay open at small sizes.
5. **Crowding at joins** — where strokes meet, ink piles up; joins are thinned on purpose.
6. **Rhythm** — the gaps between letters should feel even, in the 70–85 band.

They never change a drawing. They say where to look.
