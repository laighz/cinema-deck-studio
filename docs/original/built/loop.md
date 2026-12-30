# How loop is built

Read in the code unless a line says seen (in the film) or measured. A sheet is 32 × 18 units; one unit is 60 pixels when the sheet fills a 1920 frame. Everything is one drawing per pixel, no pictures, no files.

**The trick:** the next sheet already lies in the present one, small, alive and complete. The lens only goes nearer. And every sheet is a machine that works, in ten flat inks, with edges that stay one pixel sharp from the size of a stamp to the size of the wall.

## Drawing order

| Step | What | Size of its picture | Hands on |
|---|---|---|---|
| 1 | the sheet one stands on, six inside it and the one just left; each is one flat piece with its own picture formula. The innermost is drawn first, and what it covers is not computed again | full, 4 samples, 8 bits per colour, with depth | the print |
| 2 | words of the sheets, drawn with the sheet's own place, size and turn | into the same picture, letters at 1.6 × | the print |
| 3 | blur along the way of the lens, only while something moves by more than .6 pixel; paper band and colour strip; selection frame | full | screen |
| 4 | words on the band, page number | full | – |

No glow, no curve, no corners, no grain in the film sense. `scheme.md` counts loop among the scenes with the common finish: wrong for this one.

## Surfaces

**Paper.** From coarse to fine: the flat ink; a wide cloudiness of ±1 % (about a third of the sheet); a tooth of ±1.75 %, multiplied, so dark inks show less of it. The tooth keeps its size *on the screen* while the lens goes nearer: two neighbouring sizes are blended all the time, so it neither grows into blotches nor disappears. Seen: at normal distance nobody notices it, but the yellow looks like something and not like a screen.

**The ten inks.** Red #ef4129, orange #ff7d21, yellow #ffc312, mint #94dbbd, green #0d785c, sky #1794de, ultramarine #292da3, pink #f9b9a7, cream #f4efe2, black #161412. All a step away from pure: the black is warm, the white is cream, no ink is a pure screen colour. One field ink per sheet, two or three others, black only as line and mass. Text in the second darkest ink of the sheet: ultramarine on pink, black on yellow.

**Painted block (sheet 1).** Red ground; strokes along one side in orange and in dark red, long and thin, made by stretching noise about 20 to 1; they turn with the block. The outline wobbles by two noises: .14 units long-wave and .05 short (8 and 3 pixels). The floor has the same ragged edge. Where the block will land, the yellow is a little darker: paler ghosts of the shape with thin seams between.

**The fan (sheet 2).** 26 blades in two blues that differ by less than a tenth in brightness, hairline seams, a yellow band near the edge, tips that wave after each other. The circle behind is only short dashes, slowly turning.

**Wheels (sheet 3).** Teeth 24 and 12, true flanks, pitch radius 7 and 3.5 units. Black outside, coloured core with a half disc in another ink, so that the turning can be seen. Crank, rod of fixed length, and a rail that really pushes the next sheet.

**The nine patterns.** Each full to the edge, each with a law of its own: arcs drawn by a two-link arm; weave with a shuttle; belt round rollers; four inks printed over each other, where overlap gives a fifth colour; quarter turns; contour lines round the next sheet; a tiling that never repeats, whose tiles flip like cards in a wave; stepping towers; discs in discs. When a pattern gets smaller than half a pixel it fades to its mean colour, so nothing flickers.

**The edge of the next sheet.** Cream margin of 10 pixels, then a hard shadow without any blur, 13 to 20 pixels to the right and down, in the darkest ink of the sheet it lies on (ultramarine on pink, black on mint, wine red, deep green: solid, never see-through grey). On sheet 1 and in the last four there is only the margin. This makes it a thing on paper.

## Bodies and copies

A shape is the distance to its edge, divided by the size of a pixel. That gives one soft pixel at every zoom. Repeats are cells: each cell draws a number by lot for turn, ink and delay. Twelve sheets exist; the first three are shown once, nine go round for ever. Number of the version in a tag of 2.5 units, corner by turns.

## Light and air

None. Depth comes from the shadow and from overlap alone.

## Lens and time

One number, the depth: 0 is sheet 1, 1 is sheet 2. A step takes 2.9 s from .1 s with a very soft start and stop (seventh degree); the next sheet is .25 to .27 of the present one, so a step is a zoom of about four. Later sheets are .36, tilted by up to 8°. The point that stays fixed is the one where both sheets agree, so the lens never slides beside its aim.

In the last beat the speed grows as e^(.3 per sheet) to .78 sheets a second and stays there. Place, turn and logarithm of the size run on one smooth curve through all sheets. It never stops at a sheet.

Blur: 22 readings along the true way (zoom and turn), as light; exposure 22 ms at first, 70 ms at full speed. The middle stays sharp because it hardly moves, the edge streaks.

Each sheet runs on a clock of its own and is running before anyone gets there. Headlines are printed on their sheet, letters rise when it has landed, and they leave with it.

In the ride a cream band pushes up from below to 70 % of the height, with a printer's strip of 46 pixels in the ten inks on its edge. The strip runs with the ride; the words on the band stand.

## Sound

A canon of 16 steps at 112 beats a minute. Each deeper sheet adds the same figure an octave up and twice as fast, up to five. In the ride the pulse speeds up without end: one layer fades at the top while another enters below. Thud for the falling block, tick per tooth, paper for each sheet that passes.

## What it costs, and how it stays cheap

Drawn from the inside out, no pixel is computed for a sheet that is hidden there, so eight sheets cost hardly more than two. Pattern sheets are only drawn in full while large, else as mean colour. Blur is skipped when nothing moves. No picture is stored, so nothing has to be loaded.

## Take away and look

Frames in `out/built/loop/`: beat 1 at 5 s, beat 2 at 5 s, beat 4 at 8 s.

| Switched off | What happened | Carries? |
|---|---|---|
| the ten mixed inks, pure screen colours instead | same drawing, and it is a children's program: red, yellow and blue fight, the white burns, black digs holes | yes, most of all |
| the solid ink shadow, a soft see-through black one instead | in one step a card in an app. The shadow turns brown on pink and dirty on red: it brings an eleventh, unprinted colour | yes |
| shadow and margin both | the card sinks into the sheet and mixes with the coloured cards behind it. Still readable, because its field has another colour | yes |
| ragged edges and strokes in sheet 1 (the paper tooth was left on) | a red square. Nothing says why it is there; the floor turns into a black bar of a web page | yes |
| blur of the ride | the single frame gets *better*: every sheet is sharp and even the tag can be read. In motion such a zoom flickers (suspected; the frames alone do not prove it) | in motion only |

## Techniques to take over

**1. Edges that know the pixel.**

- *When:* "Fuzzy when it comes close, flickering when it is far."
- *How:* 1. Describe a shape by the distance to its edge. 2. Divide by the size of a pixel at this moment. 3. Fade over exactly one pixel. 4. Lines never under one pixel, make them paler instead. 5. Patterns finer than half a pixel become their mean colour, over a zoom of about 3.
- *Without it:* the zoom shows its pixels.
- *Kit:* `kit.flat` does it for shader sheets; painted sheets come from a stored picture. The mean colour is taken from a small copy.

**2. A hard shadow in the ground's own ink.**

- *When:* "It looks like cards in an app."
- *How:* 1. No blur. 2. Offset 13 to 20 pixels, right and down, the same on all sheets. 3. Colour: the darkest ink on this sheet. 4. A cream margin of 10 pixels between picture and shadow. 5. The offset turns with the sheet, if it is tilted.
- *Without it:* the small sheet is a hole in the big one.
- *Kit:* half of it: `slot` has a margin and a shadow, but a soft one, see-through and always in black ink.

**3. Ten inks, none of them pure.**

- *When:* "Colourful, but like a web palette."
- *How:* 1. Black warm (#161412), white cream (#f4efe2). 2. Red to orange, blue once light and once deep. 3. One field ink per sheet, two or three more, black under a fifth of the area. 4. Text in the deep blue or black, by field. 5. Two inks that nearly match (two blues, two reds) for structure inside one shape.
- *Without it:* full screen colours shout, and one flat red looks empty.
- *Kit:* `kit.flat` has such a palette. Pairs of near inks have to be mixed by hand.

**4. Small wrongs in big shapes.**

- *When:* "Clean, but like clip art."
- *How:* 1. Edge wobble in two sizes: a long one of 1/50 of the shape, a short one of 1/150. 2. Strokes in two neighbouring inks along one direction. 3. Paper tooth of ±2 % at a constant size on the screen. 4. Cloudiness of ±1 % across the sheet. 5. Leave wheels and rods exact: only paint is ragged, never the machine.
- *Without it:* large flat fields look like missing pictures.
- *Kit:* `F.poster` paints ragged blocks and all sheets have the tooth; the wide cloudiness is missing.

**5. Machines that could be built.**

- *When:* "It moves, but means nothing."
- *How:* 1. Teeth count sets the turning ratio. 2. Rods keep their length; compute the joint. 3. Mark a half of each disc, or nobody sees it turn. 4. The last part must push something that matters: the next sheet. 5. It runs before the lens comes and after it goes.
- *Without it:* icons that rotate.
- *Kit:* `F.mesh` does wheels and rods.

**6. The next picture is in the picture.**

- *When:* "Next slide, next slide."
- *How:* 1. Put the next sheet in at a quarter of the width, lower right, live. 2. Give it a reason to lie there (on the floor, on the rail, as the label). 3. Mark it half a second before leaving. 4. Zoom about four times in 2.9 s, soft at both ends, about the one point both share. 5. For a rush: constant path, no stops, speed growing by a third per sheet. 6. Blur along the true way, 20 readings, only when it moves.
- *Without it:* a cut.
- *Kit:* `F.flight` and `endless` do it, blur included (18 readings, fixed 22 ms; it does not open further at full speed).

**7. Calm band, wild picture.**

- *When:* "One cannot read it, there is too much going on."
- *How:* 1. Cream band over the lower 30 %, hard edge. 2. On its edge a thin strip that moves with the picture (a printer's colour bar). 3. Move the picture up by an eighth so its middle stays the middle. 4. Words stand still on the band.
- *Without it:* type on a moving pattern with a grey box behind it.
- *Kit:* missing: `kit.flat` prints the headline on the sheet that flies; a band that stands over the ride has to be drawn by hand.
