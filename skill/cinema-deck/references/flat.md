# Flat scenes and flat marks

Contents: [When flat](#when-flat) · [Which template](#which-template) · [Sheets](#sheets) · [The flight](#the-flight) · [Words as pictures](#words-as-pictures) · [Marks in a 3D scene](#marks-in-a-3d-scene) · [One drawing, two scenes](#one-drawing-two-scenes) · [Rules](#rules) · [Look at it in motion](#look-at-it-in-motion)

## When flat

**Flat is only what is flat in reality.** Ask what the thing is, not what the claim is.

| Flat | A body, so the scene has depth |
|---|---|
| paper: a letter, a form, a ticket, a page of a manual | a house, a bridge, a street |
| a map, a plan, a satellite picture | a tool, a machine, a wheel, a chain |
| a poster, a sign, a stamp | a person, an animal, a plant |
| a word, a number, a sentence | water, ice, rock, food |
| a chart | anything that falls, tears, bends or breaks |

A mechanism, a ratio or a rule is no reason for a drawing. In one deck a chain of steel bars was drawn as blue lines on a dark sheet. Critics gave it 12 of 14 points, and the person the deck was made for still found it bad: a thing with a body looks cheap when it is drawn, whatever the line quality. Build the real thing and let light, place and scale do the explaining: go close to the joint, cut the bar, look from below.

Variety between scenes comes from light, place and scale. Rest for the eye comes from an empty sea, a wide sky or a dark room. `board.mjs` stops the build when the hero of a flat scene has a body, and `script.mjs check` finds every other solid thing that is planned flat. A deck has at most one or two flat scenes, never three in a row, and often none.

## Which template

`node assets/fidelity/new-scene.mjs <id> <folder> <template>`; `example-flat.json` shows all of them running.

| Claim | Template | What happens |
|---|---|---|
| three to five small claims that lead into each other (share, ratio, count, years) | [`poster`](../assets/fidelity/scenes/poster.js) | sheets inside sheets, one flight per beat; the headline is printed and leaves with its sheet |
| a value so high that the chart cannot hold it | [`breakout`](../assets/fidelity/scenes/breakout.js) | the line runs over the edge of the printed page and up the wall, at the same scale |
| a word is the claim | [`montage`](../assets/fidelity/scenes/montage.js) | one word, two to five looks in hard cuts, faster in the middle; one line survives every cut |
| a rule as it stands on paper: a plan, a form, a patent, a manual | [`sheet`](../assets/fidelity/scenes/sheet.js) | the drawing hangs on a wall as paper, then the same drawing fills the frame and runs |

[`mechanism`](../assets/fidelity/scenes/mechanism.js) shows how moving geometry is written (wheels that mesh, rods that keep their length). Take its functions for a drawing on a patent sheet or a dial, never as the picture of a machine.

The motifs in the templates (sewing machine, orange, matches, tree rings, pendulum, rope) belong to the templates. Keep the engine and the timing, bring your topic's own machine. `breakout` takes its motif from your numbers and `montage` from your word, but give `montage` looks that say something about that word.

## Sheets

```js
const S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'bauhaus' });   // 'swiss' | 'editorial' | 'night' | { red: '#…', … }
const a = F.shader(`vec3 sheet(vec2 p){ vec3 c=BLUE; put(c,ink(cog(p-vec2(960.,600.),24.,220.,uTurn*TAU)),YELLOW); return c; }`, { uniforms: { uTurn: 0 }, slot: { x: 1200, y: 300, w: 560, h: 315, tilt: -.06 } });
const b = F.poster((d, t) => { d.field('paper'); d.circle(960, 600, 200 * d.k(.2, 1), 'red'); });
F.print(a, 'one turn', { x: 200, y: 700, size: 36 });
```

A sheet is 1920 × 1080 units, y points down. `slot` is where the next sheet waits as a card (16:9). Every sheet has its own clock: `t` and `T` are seconds since the camera landed on it, 0 before, so nothing happens while nobody looks.

**`F.shader(glsl, { slot, uniforms })`** computes the sheet per pixel. It is sharp at every distance and costs no upload when it moves, so everything that moves for longer than two seconds belongs here. Uniforms are declared for you; set them with `sheet.u.uName.value`. Plain values are enough (`uniforms: { uOn: 0 }`). The sheet itself uses `uRect uShade uEdge uDark uU uT uGrain uSeed uAll uBorder uTiny`; the build stops if you take one of these names. Available: the palette in capitals (`RED BLUE YELLOW INK WHITE PAPER MINT PINK SKY ORANGE GREEN GREY`), `U` (one screen pixel in sheet units), `T`, `TAU`, `PI`; shapes that return a distance: `circle(p,r)`, `rect(p,halfsize,radius)`, `seg(p,a,b,halfwidth)`, `ngon(p,corners,r)` (a corner points up; `r` to the corner), `sector(p,a0,a1)` (the wedge between two angles, 0 is right, positive is down; cut it with a `circle`), `cog(p,teeth,r,rot)`; `ink(distance)` = coverage, `line(distance,width)` = outline, `dash(x,step,share)`, `put(c, coverage, colour)`; motion: `ease(x)`, `ease(a,b,x)`, `turn(p,angle)`, `meshed(rot,n1,n2,direction)` for the second of two wheels, `crank(angle,radius,rod)`, `elbow(a,b,l1,l2)` (the joint of an arm between two points); `h1(float)`, `h2(vec2)`, `noise(vec2)`, each 0 to 1. Colours are in capitals only inside GLSL; `F.print` and `F.poster` want them small (`'ink'`), and stop at a name they do not know.

**`F.poster(draw, { slot })`** paints with a small canvas API. It is painted again only while the picture changes. Good for shapes that pop in and then stand.

| Call | Draws |
|---|---|
| `field(c)` `rect(x,y,w,h,c,{r,rot,outline})` `block(x,y,w,h,c)` | the ground; a shape; a painted block with dry-brush strokes |
| `circle(x,y,r,c,{stroke})` `ring(x,y,r0,r1,c,{from,to})` `pie(x,y,r,share,c,{base})` `fan(x,y,r,{n,lit,spread,open})` | discs, rings, shares |
| `gear(x,y,r,c,{teeth,rot})` `wheel(one,c)` with `F.mesh(one, teeth, direction)` | wheels whose teeth really fit |
| `line(…,{dash})` `arc(…,{dash})` `dots` `stripes` `weave` `halftone` `cards` | strokes, rhythms, patterns |
| `text(str,x,y,{size,font,c,align,base,mark,swipe})` `counter(value,x,y,{size,prefix,suffix})` | type inside the drawing; digits that roll. **`y` is the baseline here**, the letters stand above it (`base: 'top'` hangs them below, as in `F.print`). `mark: 'yellow', swipe: d.k(1, 2)` runs a highlighter over exactly these words |
| `k(from, to)` | eased progress between two moments of the sheet's clock |

**`F.print(sheet, text, { x, y, size, font, c, align })`** lays real type on a sheet. `y` is the top of the text, not its baseline. It flies with the sheet and stays sharp. Use it for every word that is not drawn as a shape. It returns the text: `label.show(p, { style: 'fade' })` brings it in with its beat (0 hides it), `label.set('…')` changes it.

## Leave the sheet

A flat scene that keeps one sheet for all its beats is a still with changing words. In the reference every beat of the flat scene fills the frame with another picture (the composition changes by 0.39 to 0.58 of the full range); in the first decks written with this skill it was 0.03 to 0.06, because all beats stood on `sheets: [0, 0, 0]`.

- A machine, a dial or a cell gets **one** beat. The next beat is another sheet: the trace it leaves, seen from close (`mechanism`: machine, then the cloth), the same thing opened, the consequence.
- Or the sheet is larger than the frame and the camera goes to another part of it (`views`, `camera`; `breakout` follows its line up the wall).
- Or the shape itself takes the sheet over: the slice grows until the field has its colour and the next headline stands in it.

## One statement per sheet

A diagram becomes a dashboard when every beat adds an arc and no beat takes one away.

- One statement per beat, at most three colours besides ink and paper. When the next statement needs the same shape, the last one turns grey or leaves.
- The shape is larger than you think: it may leave the frame on two sides. A dial in the middle of an empty field is a widget.
- Words stand beside shapes, never across an edge (`review.mjs` reports `label-cross`). Each word sits next to the thing it names, so there is no legend.
- The field is a colour. A black sheet only between two bright scenes.

## The flight

```js
const flight = F.flight(spec.beats, { sheets: [0, 1, 2, 3], fly: 1.9 });   // which sheet each beat stands on
flight.update(state);                       // zoom, clocks and headlines, once per frame
const t = flight.clock(state, 2);           // seconds since beat 3 landed
```

The path is one smooth curve through all sheets with motion blur, so nothing jolts at a sheet. The headline of a beat is printed on its sheet and appears after the landing. Do not use `kit.captions` next to it.

- `endless: { beat, speed, ramp }`: from that beat on the flight speeds up and never stops; the sheets repeat. Only for a claim about something that feeds itself. The last sheet needs a `slot` for the first one.
- `views: [{ x, y, k }]`, one per beat, moves the frame inside a sheet that is larger than the frame: middle of the view and how many frames wide it is. `{ x: 960, y: 540, k: 1 }` is the whole sheet, `k: .5` shows half of its width, `k: 2` twice its width; with `F.shader` the drawing goes on beyond 0–1920 and 0–1080, with `F.poster` it ends there. The headline always stands at the top left of the frame, not of the sheet. `camera(state, back)` replaces the plain move, for example to follow a tip (see `breakout`).

## Words as pictures

`const T = kit.type(S, 'TIDES', { size: 520, font: 'anton', color, x, y, on: sheet })` gives access to the letters. Call one recipe per frame. `x, y` is the **centre of the ink** of the word, not its baseline: a word 300 high at `y: 930` stands from 780 to 1080 and is cut by the frame. `T.box` says where it stands.

| Recipe | The word | Says |
|---|---|---|
| `T.fill({ progress, width, height, lead })` | fills the frame from edge to edge, letter `lead` takes more room | too big, too much, takes over |
| `T.rings({ progress, time, words })` | runs round in circles | again and again, no way out |
| `T.stepped({ time, wave })` | jumps in twelve pictures a second, on a pixel grid | machine, game, not smooth |
| `T.wall({ progress, time, words })` | stands in a wall of its small words | made of many, one among all |
| `T.each((letter, i, n) => ({ dx, dy, rot, scale, alpha, blur }))` | whatever you write | your own |

`factors: [..]` in `fill` gives every letter its own width, so the word can carry data. Take `anton` for tall fills. Repeated words in `rings` stay under fifteen letters.

`kit.captions(S, beats, { style: 'blur' | 'track' | 'fade', delay: .6 })` changes how a headline comes in; per beat `entry` and `wait` (seconds). `blur` is for quiet scenes: night, water, memory. One style per deck, one exception.

## Marks in a 3D scene

Flat layers in a world with depth **name, measure or select**. None is decoration. They move with the world, and they give way to the headline, so call them after `rig.pose` and `captions.update`.

```js
const m = kit.measure(S, { from: [0, 0, 0], to: () => [0, top(), 0], text: d => (d * 10).toFixed(0) + ' cm', offset: 34 });   m.update(state, progress, leave);
```

| Mark | Does |
|---|---|
| `kit.measure(S, { from, to, text, offset, ends: 'tick' \| 'arrow' })` | a dimension line that grows between two points; the label takes its angle. If the headline is the same number, leave the words out (`text: ''`): the arrow is enough |
| `kit.note(S, text, { at, side, rise, pin })` | a paper strip on a thread, for one remark about one place |
| `kit.frame(S, object, { text })` | printer's crop marks that close in on a thing: "this one" |
| `kit.fly(S, text, { from, to, height })` | a number leaves the headline and lands at its thing in the world |
| `kit.pages(S, draws, { places })` | hundreds of pages that write themselves; `write(k)` |
| `kit.label(S, text)` | a plain word at a point |

A measured number on such a mark is a number on screen: it needs a ledger fact or the word "illustration". Two marks at once are enough.

## One drawing, two scenes

`kit.drawing(draw, { palette, t })` turns the `draw(d, t)` of a poster into a drawing for paper: `kit.print(S, { size: [16, 9] }, kit.drawing(draw))` hangs it in a room, `F.poster(draw)` lets it run. Put both scenes into one file, branch on `options.part` and let the camera fill the frame with the paper before a `fade`. That cut carries more than any transition: the plan on the wall starts to move.

## Rules

- **It has to work.** Wheels mesh, rods keep their length, the count on screen is the count of the things drawn. Someone could build it.
- **Leave a trace.** A mechanism that only turns is decoration. Let it leave something that can be counted: stitches, slices, burnt matches.
- **One field colour per sheet**, one hero shape that fills a third of it, two or three colours and ink. The next sheet has another field.
- **A chart line is data or it says that it is not.** Every point is a ledger value (`"@id"` in the options); otherwise set `illustration: true`.
- **No app interface.** Rounded boxes with a label left and a value right look like software. Print has a ground, shapes and type.
- **Nothing pretends to be print over 3D.** No poster filter, no outline shader over a rendered scene.
- **The waiting card belongs to the picture.** It is the label on the jar, the field between the fields, the window of the house: the same tilt, size and place as the thing it replaces. A white card laid over the drawing is a leftover to everybody in the room. When no place offers itself, leave the `slot` away.
- **One thing through all sheets.** Three beats with three new drawings (fields, a disc, two tanks) are three slides. Let the first drawing become the second: the round field is the disc, the slice that leaves it fills the tank.
- **The waiting card shows a shape, not text.** A word smaller than 20 units on the card is left out until the sheet has landed. Plan the next sheet so that its big shape can be recognised at a quarter of its size.
- **Icons in rows are a bar chart.** Twelve suitcases in a column next to three in another is a diagram with decoration. Show what the number does: something overflows, jams, does not fit through. See [amounts](#amounts).
- **Labels keep away from each other and from the edge.** Leave 60 units to every edge and the lower right corner (x > 1780, y > 980) free: the page number stands there. `review.mjs` reports `label-overlap` and `label-cut`.
- **All of them first, then the few.** For a share, fill the sheet with the whole, let it stand for a moment, then take the few away or turn them. Growing only the share leaves nobody a feeling for the whole.
- **Without a `slot` there is no flight:** the next sheet follows with a hard cut. That is right for a contradiction and wrong for a chain of steps.
- **Headline ink is chosen for you** (dark or light, whichever reads on the field, on painted and on shader sheets). A field that changes its colour while the scene runs is read as it starts: there, set `"ink": "light"` or `"dark"` on the beat.
- **Free paper for the headline.** Keep x 80 to 1100, y 80 to 420 clear of shapes; a headline with `figure`, `unit`, caption and source line needs it down to y 560. A `figure` holds about nine characters in one line (seven with `maxWidth: 900`): write "2" and put "weeks" into `unit`, or it breaks and pushes the source line into your drawing. `headline-cross` in `review.mjs` names the line that is hit.
- **One world to the end.** The last beat of a flat scene is the place where a second, simpler drawing slips in (a rule on a plain sheet, two boxes with a sign between them). Stay in the drawing of the beats before and go closer: same background, same line width, same objects.
- **Words keep together.** A word that is too long for the size gets smaller or gets the whole frame for itself; it is never broken into two lines. Fill the rest with its echo, not with a hyphen.
- **Own motifs.** No icons with arrows between them, no light bulbs, no gears that drive nothing.

## Amounts

A hundred small heads of which 36 are red is the first idea for every share, and it does not work: from the back row 24 and 36 look the same, and nobody counts. Two such sheets in one talk are the same slide twice. The build warns about them. Look for **one** thing that the share does something to:

| The claim | One thing | The share is |
|---|---|---|
| a part of a whole | a loaf, a log, a sheet of paper, a school day drawn as a strip | the piece that is cut off, seen beside the rest |
| it grew from 24 to 36 percent | a jar, a bath, a thermometer, a shadow on a wall | the level, with the old one still marked |
| so many fail, leave, are lost | a rope, a bridge, a sentence | the strands, planks or words that are missing |
| two groups differ | the same object twice, large, side by side | the one property that differs (length, fill, light) |
| one in five | five things, each a fifth of the sheet | the one that is turned, broken or empty |
| a count of known things (37 of 50 states) | all of them for one moment, then the 37 leave the sheet | the 13 that stay, now large enough to be named |

Five large things can be seen at a glance. Up to about seven works; from ten on it is a texture. If the number itself is the shock, set the number (`type`). If the audience should stand among all of them, use depth and the template `crowd`.

## Look at it in motion

End frames of flat scenes look fine even when the motion is broken. Run `review.mjs deck.html review/ <scene> --strips` and look at the moments inside a flight: is the card already the finished picture of the next sheet, does the headline leave with its sheet, does everything on the new sheet wait until the camera has landed?
