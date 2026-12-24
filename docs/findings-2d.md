# Findings: everything flat in the reference

For Claude Code. Save as `docs/findings-2d.md`. Companion to `findings.md`, which covers the 3D side.
Status: 23 Dec 2026, checked against `077e505` plus `worlds.patch`.

**What I read:** the type engine, the four flat scenes `loop`, `office`, `pile` and `questions`, and the flat parts of the nine 3D scenes, straight from the code in `source.html`. I rendered 40 moments of the flat scenes and every beat of the 3D scenes twice (62 frames), and compared our `poster` template in motion.

**Marks:** [code] read in the source, [measured] rendered and measured, [judged] my opinion, [open] untested.

**Limits:** everything ran in software rendering. I have no frame rates. Sound was not analysed.

## 1. The short version

1. **The flat scenes are not simple slides.** `loop` is twelve moving posters, each its own shader, nested without end. Its quality comes from mechanisms that really work.
2. **Type belongs to the picture.** Every letter can move on its own, and in `loop` the headline is printed on the sheet and flies away with it. Ours is pinned to the screen.
3. **Flat colour stays untouched.** `loop` runs through no film look at all. Ours darkens the colours, mostly by 5 to 12 %.
4. **Flat scenes are placed for contrast.** One opens the talk, one sits between the sea and a black night scene, one closes it.
5. **Flat layers also live inside every 3D scene.** They name, measure or select, and they take part in the world's motion.
6. **Our `kit.flat` has the right idea and the wrong motion.** Section 5 lists nine concrete gaps. Fix those before you design new posters.

## 2. How the four scenes work

### loop: nested posters

| Part | How it is done | Mark |
|---|---|---|
| Drawing | Each poster is one distance-field shader on a 32 × 18 sheet. Edges are antialiased with the size of one screen pixel in sheet units, so they are sharp at every zoom. No canvas upload per frame | [code], [measured] |
| Nesting | Up to eight levels are drawn, each inside a slot of the one before: 25 to 36 % wide, tilted 0 or 8 degrees. Tilts add up, so the flight slowly turns | [code] |
| Flight | A smooth curve through position, **log** of scale, and rotation. Neighbouring sheets share their speed, so nothing jolts at a sheet border | [code] |
| Tempo | The first three flights ease and stop. In the last beat the speed grows exponentially for about 7 s, then settles at a steady 0.78 sheets per second and runs until the presenter moves on | [code] |
| Motion blur | 22 samples along the zoom and the rotation, only when the picture moves faster than 0.6 px | [code] |
| Paper | Grain is fixed to the sheet and blends between octaves while zooming, so it keeps its size on screen and never slides. It is centred on zero: about ±2 % | [code] |
| Small sheets | A sheet fades to its average colour before its details get smaller than a pixel. Tags vanish under 30 px | [code] |
| Colour | Ten fixed colours for all posters. One field colour per sheet, two to four on top | [code] |
| Look | No tone curve, bloom, vignette or grade | [code] |

**The mechanisms are correct.** [code]
- Two wheels with 24 and 12 teeth mesh, and the small one turns exactly twice.
- A crank pushes a rod of fixed length in a straight line.
- A two-part arm reaches its target by calculation and follows a moving ring.
- The loom weaves over and under in a real pattern while the shuttle flies.
- Turning tiles always reconnect their lines. Cubes hide each other correctly. The band carries its icons along its length.

**The data is in the geometry.** [code] One blade of the fan is exactly 1 % of a full circle. The dashed ring behind it has 50 dashes. 26 blades therefore show 26 % without a legend. The sliver beside it is one blade.

**The next sheet waits in its start position.** [measured] In the small card the fan is still closed. It opens after the camera has landed. Every arrival has something left to do.

### office: type as the actor

- **Contrast first.** A deliberately dull slide in Arial comes first: bullets fly in, a straight chart line. Then the title is deleted and retyped, letter by letter. [measured]
- **A chart breaks its frame.** The chart is drawn on a canvas that is taller than the visible chart. The line bends from straight to exponential, runs through its own title and leaves the slide. Axis and labels fade afterwards. [code]
- **Ten looks for one word**, each with its own field colour, typeface, layout and motion. [code]

| Principle behind the look | What to learn |
|---|---|
| Construction grid, word placed on it | show the system behind the type |
| Huge word, one circle cropping it | two shapes, strong overlap |
| Large italic between double rules, letters swing in | editorial calm |
| Letters fill the whole frame and trade width with each other | total width stays constant while each letter breathes |
| Pixel type that moves only 14 times per second | stepped motion is part of the style |
| A wall of small lines behind one big word | wave through scale and opacity, a clear hole around the hero |
| Letters on ten turning rings, alternate directions | pattern from type, no image needed |
| Extruded letters with a long shadow | flat field, one traced object |
| Polished metal on a soft field | painted surroundings are enough for a reflection |
| 7,000 paper sheets form the word and burst | type can be made of many small things |

- **Rhythm.** The looks last 1.9, 1.35, 1.25, 1.1, 1.05, 1.05, 1.05, 1.25, 1.5 and 2.6 s: faster to the middle, slower at the end. [code]
- **One element survives every change.** The selection frame moves from word to word with a small overshoot. The eye keeps hold of it, so ten different looks read as one sequence. [code]

### pile: pictures as material

- The earlier slides are live pictures on a curved white strip, with even white margins. They take light, fibre and haze like paper, but keep 97 % of their own colour. [code]
- The ride is one long move with a single speed-up and slow-down. The headline only appears after the camera has stopped. [code]
- **The meaning lies in the shape.** The strip is an exponential curve, and the audience stands on its flat part. [judged]

### questions: the quiet ending

- It returns to the dull slide from the start, so the talk closes a circle. [measured]
- Letters are typed at 9 to 11 per second and deleted at 22. The rhythm feels human. [code]
- At the very end the finished slide shrinks to 96.5 % and tilts by one degree. A dark ground with a soft shadow shows behind it. One small change is enough because everything else stands still. [code]

## 3. Rules shared by all flat parts

### Type

- **Every letter is its own object** with position, size, width, height, rotation, slant, blur, clipping, opacity and colour. Kerning survives because widths are measured on whole strings. [code]
- **Type is rasterised for the real screen size** and again after a resize. Nothing is scaled up. [code]
- **Large jumps in size.** Headlines are mostly 72 to 128 units on a 1920 wide frame, second lines 26 to 36. Almost nothing lies between. Single words go up to 980. [code]
- **One quiet default motion.** Most texts rise word by word out of a clipping line. Blur comes second, special motions are rare. The loud motions belong to `office`. [code]
- **Picture first, then text.** Most headlines start 0.5 to 3.5 s after the beat begins, in the longest beats after 7 s or more. Old text leaves within about the first second of the next beat. [code]

### When flat instead of 3D [judged]

Use flat when the claim is about a **mechanism, a ratio, a rule or a word**. Use it to rest the eye between two heavy 3D scenes, and to open or close quietly. Use 3D when the audience should feel size, material or place.

## 4. Seven ways flat things live inside the 3D scenes

| # | Way | Example | How | Mark |
|---|---|---|---|---|
| 1 | **Print on an object** | scale marks and labels on the paper tower | Text sits in sheet coordinates and bends with the paper. A label fades in when the red line passes it | [code] |
| 2 | **Print with endless detail** | wall calendar | Numbers come from one distance-field atlas. Closer views print hours, then minutes, then whole years inside one hour. Lines never get thinner than a pixel | [code] |
| 3 | **A page that writes itself** | glowing pages | 16 drawn pages in one texture. Red is ink, green is the moment it appears, blue the accent. A small table holds the cursor path. Thousands of pages write at once without a redraw | [code] |
| 4 | **Interface on the world** | selection frame around Earth and Sun, context menu in space, divider between two worlds | Drawn flat, sized from the projected outline of the 3D object | [code] |
| 5 | **Measuring lines** | "10 metres: 17 cm" on the target, the gap at the Moon | Two 3D points are projected, a line grows between them, the label takes its angle | [code] |
| 6 | **Type that turns into scenery** | step numbers in the domino scene | The number starts as a 236-unit headline, then shrinks at the camera's own rate and flies to its domino | [code] |
| 7 | **Notes on paper strips** | labels on the calendar | A strip rolls out with its own soft shadow, then the text rises on it. The page number gets one too | [code] |

Shared rules:
- **Flat layers keep their job.** They name, measure or select. None is decoration. [judged]
- **Flat layers take part in the world's motion.** They are bent, lit, projected or clipped by it. In the split scene each headline is cut at the divider. [code]
- **Each scene has its own final look.** `calendar` and `pile` skip the film curve so print stays print, `loop` skips the whole grade. [code]
- **The order alternates.** White slide, pink dusk, dark sea, yellow poster, black night, warm toys, red and white print, dark field, space, warm room, two worlds, blue sky, white slide. Neighbours differ in brightness, colour and dimension. [measured]

**One drawing function serves two scenes.** The chart at the end of `office` and the first sheet of `tower` are painted by the same function. [code]

Kit parts we lack, in order of value: `kit.measure(a, b, text)`, `kit.note(text, point)` as a paper strip, `kit.frame(object)` in our own design, `kit.pages(draws)` with reveal time in a colour channel, `kit.fly(text, point)` for numbers that become scenery.

## 5. Where our `kit.flat` falls short

Checked in `kit.mjs` and `scenes/poster.js`, with frames at 1920 × 1080. See `2d-comparison.jpg`.

| # | Gap | Evidence | Fix |
|---|---|---|---|
| 1 | The caption is pinned to the screen. During the flight the red block runs into it | [measured] | Print headlines on the sheet: `F.caption(sheet, …)`. They leave with the old sheet, the new one appears after landing |
| 2 | The card shows the finished picture | [measured] the fan is already open and lit in the card | Each sheet gets its own clock that starts at landing. The card shows time 0 |
| 3 | Colours are too dark. Yellow should be 249/196/26, we get 237/186/12 and 219/171/11 in the corner. The reference keeps 254/194/18 everywhere | [measured] | Skip `gfx.post` for flat sheets. Make the paper grain centre on zero instead of only darkening |
| 4 | The grain sticks to the screen while the sheet moves | [code] it uses `gl_FragCoord` | Compute it in sheet coordinates and blend octaves by zoom |
| 5 | No motion blur | [measured] | Radial blur along the zoom, only while moving |
| 6 | No flight across several sheets at growing speed | [code] position moves linearly from slot to slot, only the scale is logarithmic, and each beat stops | One spline through all sheets plus a speed curve |
| 7 | Up to four canvases are repainted per frame and two uploaded, about 4 million pixels every frame | [code], [measured] | Repaint only what changes. Draw moving sheets in a shader |
| 8 | Sheets are fixed at 1920 × 1080 and get soft when enlarged up to 3.2 times in flight | [code] | Shader sheets, or repaint at the size needed |
| 9 | The gears in the template do not mesh. Their centres are 551 apart, the outer radii add up to 531 | [code] | A helper that places and turns the second wheel, see below |

Also: `kit.captions` offers only `rise` and `fade`, always in the same place. The engine behind it can move every letter, but no guide shows how.

**Two errors in our own docs.** `docs/rendering-analysis.md`, section 2, point 7 says `loop` uses the AgX curve. It uses none. The part on `loop` in section 3 is right but too short: replace it with a link to this file.

## 6. Building blocks

My own formulas, not copied code.

**Meshing wheels.** For wheel 1 with `n1` teeth at angle `a1`, and wheel 2 with `n2` teeth in direction `d` from it:

```js
const r2 = r1 * n2 / n1, dist = r1 + r2;              // r: middle of the tooth height
const a2 = d + Math.PI + Math.PI / n2 - (n1 / n2) * (a1 - d);   // a gap meets every tooth
```

**Flight through sheets.** Keep position, `Math.log(scale)` and rotation per sheet. Interpolate each with a cubic curve whose slope at a sheet is the mean of both neighbours. Drive it with one number `z(t)`: eased steps for single beats, the integral of a speed curve for the endless part.

**Grain that stays on the paper.** `u` is the size of one screen pixel in sheet units:

```glsl
float l=log2(u*1.7), i=floor(l), s=exp2(-i);
float g=mix(noise(p*s), noise(p*s*.5), l-i)-.5;   // centred on zero
c*=1.+.035*g;
```

**Letters that share a fixed width.** Give every letter a factor, divide by the sum, multiply by the full width, then place them one after the other. The word always fills the frame.

**Rhythm of a word montage.** Durations as an array. Shorten towards the middle and let the last one breathe.

## 7. Styles are drawn, not filtered

I tried eight print and paint filters over stills of our 3D worlds (dots, engraving, cut paper, blueprint, brush and others). **The user rejected them: they look cheap.** Do not build them, and do not add a "look" switch to the kit.

Why they fail: [judged]
- A filter knows brightness, not things. It puts lines and dots where the light changes, not where a draughtsman would.
- It keeps the 3D composition, with its many small tones. Flat styles live from few shapes, large areas and hard decisions.
- It says nothing about the claim. The picture was finished before.

What the reference does instead: [code]
- Every flat style is **built from its own shapes**. The poster knows that it draws a wheel, so the teeth mesh. The pixel type is a pixel typeface with stepped motion, not a pixelated photo.
- **Shape, colour, type and motion are decided together** for one claim.

So for any new flat style: draw one real frame first, with the final shapes and the final words. Compare it with a printed example of that style. Only then animate it. If the frame needs a filter to look like the style, the drawing is wrong.

## 8. What to do, in this order

1. **Repair `kit.flat`**: gaps 1 to 5 and 9. Correct the two doc errors from section 5. Done when the poster template flies through three sheets, no text crosses a shape, the caption leaves with its sheet, and flat colours match the palette within 2 steps out of 255 before grain.
2. **Shader sheets**: `F.shader(glsl)` next to `F.poster(draw)`, same sheet units, helpers for shapes, antialiasing, grain and gears. Done when a moving sheet causes no canvas upload.
3. **Endless flight**: spline path, speed curve, motion blur. Done when a cycle of four sheets runs 20 s without a visible jolt.
4. **`kit.type`**: letter access with four recipes: fill the width, rings, stepped motion, wall of lines. Add blur and a delay to `kit.captions`.
5. **Two templates**: `mechanism` (a machine that proves a ratio) and `montage` (one word, five looks, a faster middle, one element that survives). Use own looks and an own surviving element.
6. **Chart that leaves its frame**: line on an oversized canvas, title included. Every value comes from the facts ledger. Say so on the slide when a line is not data.
7. **Flat layers for 3D scenes**: `kit.measure` and `kit.note` first, then the rest from section 4. Let two scenes share one drawing function.
8. **Rules into the skill**: "when flat" into `storyboard.md`, step 7. Then checks: warn when a flat scene has no mechanism, no ratio and no word as its hero.

Compare each step with the old version in motion: at least four frames inside a flight. Stills of the end state hide gaps 1, 4, 5 and 6.

## 9. Do not copy

The twelve poster motifs, the ten word looks as a set, the word itself, the blue selection frame, the version tags, the growing page numbers, the edit menu in space, the dull office slide as opening and ending, the one-degree tilt. These are the author's signature. Take the principle and find a motif in your topic.
