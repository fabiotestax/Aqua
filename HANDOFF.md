# Aqua — handoff for a new chat

Paste this whole file as the first message of a new chat. It tells that chat what Aqua is,
where everything lives, what has been built, what is still wrong, and what a chat can and
cannot do with it. Written 2026-12-07 at the end of the Claude Code session that built Aqua
Studio.

---

## 1. What Aqua is

Aqua is a variable typeface drawn from an existing logotype. Fabio is the designer. The
source brand is never named anywhere in the project, by decision, and must stay that way.

- **One weight axis.** Stem width 53 is the **Light**, 106 the **Black**. A **Regular** near
  78 is planned as its own master; until it is drawn it is a blend of the other two.
- **Metrics.** 1000 units to the em. Baseline 0, x-height 521 (round letters 528), capitals
  715, ascenders 751, descenders −230.
- **The set.** 30 characters at the core: a–z, the capital B, ! . , — plus 146 more that the
  engine can now build on request (capitals, digits, punctuation, accents, fi fl).
- **The character.** Watery, drawn, not geometric. Horizontals thin faster than verticals as
  the weight drops (the contrast law). Every cut terminal climbs 0.34 to the right. Feet are
  rounded squares, not semicircles. Joins are filleted, never mitred. Punctuation is drops.

### Rules that are not negotiable

These were each learned by breaking something.

- **Construct, never trace.** Points sit on extremes, tangents are horizontal or vertical,
  quarter-turn handles are 0.5523 of the radius.
- **Both weights of a drawn letter have the same points, in the same order, with the same
  start point per contour.** The blend pairs points by index; a mismatch produces garbage.
- **Anything describing where two strokes meet is a function of stroke width.** Fixed points
  cross moving ones at the Light end and the outline crosses itself.
- **Thickening is anisotropic** (horizontals and verticals thicken differently, k = 0.50).
  A uniform offset kills the contrast.
- **Terminals are built caps, not flat cuts with corner radii.**

---

## 2. Where everything is

| What | Where |
|---|---|
| The repository | https://github.com/fabiotestax/Aqua (public) |
| The working branch | `claude/aqua-kit-setup-stage-1-26lpix` — all of this work is here, not on `main` |
| Aqua Studio, live | https://fabiotestax.github.io/Aqua/studio/ |
| The old proof page | https://fabiotestax.github.io/Aqua/aqua/Aqua.dc.html |
| Browse the branch | https://github.com/fabiotestax/Aqua/tree/claude/aqua-kit-setup-stage-1-26lpix |
| Download it all | https://github.com/fabiotestax/Aqua/archive/refs/heads/claude/aqua-kit-setup-stage-1-26lpix.zip |
| Read one file raw | `https://raw.githubusercontent.com/fabiotestax/Aqua/claude/aqua-kit-setup-stage-1-26lpix/<path>` |

The live Studio is served by GitHub Pages from that branch. Every push to the branch updates
it within a minute or two. When the branch is merged into `main`, switch Pages to `main` in
the repository's Settings, Pages.

### The files that matter

```
CLAUDE.md            how to work in the repo; the most complete technical description
AQUA-STATUS.md       the project's state: metrics, the weight law, every glyph, open questions
HANDOFF.md           this file
aqua/engine.js       THE TYPEFACE. Every glyph, the rules, the blend, export, import
aqua/Aqua.dc.html    the original proof page (loads engine.js)
studio/              Aqua Studio, the app
  index.html           loads the engine and the modules below
  studio.js            the rooms, the top bar, shortcuts
  editor.js            editing a letter's outline
  newglyph.js          letters made of drops, the new-letter dialog
  doc.js               your edits, autosave, undo, save/open
  health.js            the health score
  audit.js             the six optical checks
  skeletons.js         the rough drop structures library
  GUIDE.md             the user manual (first tab of the Guide room)
  SPEC.md              the original spec of the Studio
  shots/               screenshots of every room
  fonts/               the last built font (WOFF2) and its build report
tools/               build the font, run the tests, take screenshots
refs/fabio-files/    Fabio's working files (screenshots, exported sheets)
archive/             retired earlier attempts, kept as history
```

---

## 3. What a chat can and cannot do

A regular chat can **talk, look at images, read files you give it, and write text, code or a
page**. It cannot run the Studio, run the tests, build the font or push to GitHub by itself.

What works well in a chat:

- **Design decisions.** Send screenshots of glyphs (from the Studio or the shots folder) and
  discuss what is wrong. Decide proportions, weights, terminals.
- **Reading the code.** Attach `aqua/engine.js` or any file, or paste a raw link if the chat
  can open web pages. The engine is plain JavaScript with comments in plain language.
- **Writing changes.** A chat can write a new version of a builder function. Someone (you, or a
  Claude Code session) then has to put it in the repo and check it.

What needs Claude Code (or you, by hand):

- Changing files in the repository and pushing them (which also updates the live Studio).
- Running the Studio's 90 automated checks, the screenshots, and the font build.

The simplest way back: start a new Claude Code session on the repository
`fabiotestax/Aqua`, branch `claude/aqua-kit-setup-stage-1-26lpix`, and paste what the chat
decided. That session reads `CLAUDE.md` and picks up from there.

---

## 4. Access, explained

### GitHub

- The repository is **public**: anyone can read it, only you can change it. You made it public
  so GitHub Pages works on a free plan.
- A Claude Code session reaches it through the Claude GitHub app. If access ever fails,
  reconnect GitHub at https://claude.ai/connect-github, or install the app on the repository at
  https://github.com/apps/claude/installations/select_target.
- **The history was rewritten on 2026-09-20** at your request. The brand's files are gone from
  every commit on every branch, your working folder is now `refs/fabio-files/`, and the name is
  replaced in every file and commit message. Copies anyone downloaded before that date still
  have the old history. GitHub may keep old commits reachable by their direct address for a
  while; their support can purge them if that matters.
- There are three branches: `main` (the old state), the working branch above, and
  `claude/physics-hoc-refactor-mihpy8` (unrelated earlier work).

### Folder access on your computer

A cloud Claude Code session does not see your computer. It works on its own copy of the
repository. To let a session use a folder on your Mac, you share it through **Remote Control**
in the Claude desktop app (Settings, Claude Code, Remote Control). Not every folder can be
shared, and the session asks before connecting. For Aqua you do not need this: everything is
on GitHub.

### Running the Studio on your own computer

You do not need to: the live link works. If you want it offline:

1. Download the ZIP above and unzip it.
2. In Terminal, go into the unzipped folder and run `python3 -m http.server 8000`.
3. Open http://localhost:8000/studio/ in a browser.

### Your edits in the Studio

Edits live **in your browser** until you save them. The Save button (or Cmd+S) downloads
`aqua-studio-edits.json`. That file is how changes travel: send it to a Claude Code session and
it runs `tools/bake_edits.mjs` to make them permanent in the engine. A chat can read the file
too, but cannot bake it.

---

## 5. What Aqua Studio does today

Eight rooms: **Glyphs, Weights, Spacing, Test, Import, Export, Guide, Health**. Light and dark.

- **Glyphs.** The letter grid coloured by health; a canvas at any weight. Click, Shift-click
  or drag a rectangle to select points; drag to move them; arrows nudge; Backspace removes;
  add points on the outline; rotate, scale, flip; measure; Space-drag to pan. Smart guides snap
  to other points and to 45° rays. Copy and paste contours between letters (Cmd+C / Cmd+V).
  Haloes mark bumps and overlapping points. Neighbour letters show either side. Light and
  Black edit together or apart. Variations per letter. "Redraw with fewer points" for traced
  outlines.
- **New letters.** Cmd+N or the + tile. Start from **Aqua's construction** (146 glyphs the
  engine can build), from drops on a tile grid (the Blob tool: blobs that touch merge like
  water, joins are webbed), from a rough drop structure, or from a traced image.
- **Weights.** Scrub Light to Black; see which letters blend.
- **Spacing.** On hold by decision, but live to try: room from ink, edge classes, kern pairs.
- **Test.** Type anything; negative, squint, flip, mirror, darkness map; the built font.
- **Import / Export.** The Illustrator round trip: export a sheet, move points (never add or
  delete), import it back.
- **Health.** A score per letter, the build gate, the six optical checks (overshoot, weight
  illusion, gravity, irradiation, crowding at joins, rhythm), the set counted by category.
- **The font build.** Three masters to a variable TTF and WOFF2, plus a `.glyphs` file.
  The last draft (0.3) built 178 glyphs and every glyph interpolates.

Shortcuts: press `?` in the Studio.

---

## 6. Honest state, and what is next

### The generated glyphs are starts, not finished letters

Fabio's verdict on 2026-09-21: **"the starts are not good enough."** The 146 constructed
glyphs follow the family's rules mechanically but lack the designer's judgement. Known weak
spots: R, &, @, S, M, the size of the accents, and every stroke-built sign at Black (tight
inner turns, slight bumps where fitted curves meet). The capitals' proportions are first
guesses derived from the single capital B.

What would improve them fastest: Fabio names which glyphs bother him and why (too heavy, wrong
proportion, wrong personality, joins, terminals). Three concrete examples are enough to
recalibrate the rules for a whole group.

### Known debt, older

- The capital B does not interpolate (its two weights have different point counts).
- Advance widths are a hardcoded table; they should be measured from the ink.
- The kern table (~150 pairs) is fitted to the current outlines and will need redoing.
- The planned order: reshape the letters, redraw B, reimport, measure advances from ink,
  then re-kern. Spacing stays on hold until the reshape lands.

### Decided

- Descender −230. Three weights: Light 53, Regular ~78, Black 106.
- Every glyph carries a health score; red glyphs block a real (non-draft) font build.
- No brand name anywhere; history rewritten.
- Booleans and a freehand pencil are not offered: both break the blend between weights.

---

## 7. How to talk about it

Fabio does not read code. Explain in plain language, show pictures, avoid type-design jargon
unless it is explained. Screenshots of the Studio are the main way work is shown.
