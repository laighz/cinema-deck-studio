# How calendar is built

**The trick:** one single sheet of paper whose cells share every edge. One value lets the cells grow and bends the sheet; every growing cell swells, and a raking lamp turns the swelling into light and shade.

*Computed* = from numbers in the code, *measured* = on frames or by x-ray, unmarked = read. A unit is about 3 cm of paper.

## Drawing order

| Step | What | Size | Hands on |
|---|---|---|---|
| 1 | Depth of sheet and head strip seen from the lamp | 2048 × 1448 over 26 × 18 units | shadow picture |
| 2 | Strip, sheet, wall, printed type; edges smoothed 4 times | full | picture |
| 3 | Grade, without glow and without a film curve | full | picture |
| 4 | Labels, frame, words | full | screen |

Measured: 6 to 7 steps.

## Surfaces

**Sheet** (fills most of every end frame). From coarse to fine:

1. *Shape.* A flat sheet has long waves of .03 to .1 units; the lower corners lift .8 and .45. Cells under .75 units are crumpled, under .12 completely: two slow waves in paper coordinates, .1 and .07 units high, one every three rows and one every two columns. Waves, not noise, so the small end folds in rings and never looks like foil. A cell larger than one unit swells like a pillow, .2 of its side, .27 in the last beat, capped at 1.3 units. Its section is (1 − x²)(1 − y²) to the power .6: steep at the seam, broad on top. In the last beat the power goes and the pillow gets flat shoulders.
2. *Seam.* Puckers run away from the edge: 7 on a long side, 6 on a short one, down to a third after 8 % of the side, none at the corners. Every seam has its own start, the same for both neighbours. They live in the light only (a slope, no height), so the outline stays clean; higher or more of them and the paper turns into burlap or fur. The valley is dark (.42 at the seam, .72 in the last beat, full light 20 % into the cell).
3. *Slits.* When a cell is 130 to 380 pixels high, two thirds of the edges tear open along 25 to 85 % of their length, up to 1.7 % wide, with a frayed border, a pale lip and a dark gap.
4. *Fibre.* A picture of 1024² with 5,200 short curved strokes, 8 to 68 pixels long, and two fine noises, stored with its slopes. One tile is about 15 cm. Tone ± 10 %. The slope is weak: 1.6 times the step between two neighbouring pixels of that picture, times .42. As a cell grows, the next finer tile blends in, so grain is never enlarged.
5. *Tone.* (.905, .895, .868), cloudy by 2.5 %; every other month 5 % darker.
6. *Print,* multiplied into the paper: black (.028, .028, .031), red (.80, .045, .035). Its cover follows the fibre by about a third.

**Print that sets itself anew.** The digit takes 56 % of a small cell, then 36, 25 and 12.5 % as the cell grows. The name of the month shrinks from 4.5 to .8 % and moves beside it, then hours appear (when one is 34 to 78 pixels wide), then their numbers, then minutes. A line never gets thinner than a pixel, it pales instead.

**Wall.** Red felt (.56, .03, .022): the same fibre picture at two sizes (3.2 and 10.8 units) with steeper slopes than the paper (.8, .6). It hangs .16 behind the sheet, so shadows stay tight; in the last beat it moves back by 1.75.

**Head strip.** Paper 19.2 × 2.44 units, edge of woven black cloth, 4 staples with their own small shadow and highlight. It comes forward from .07 to .62, and its shadow shows how far.

## Bodies and copies

No copies. The sheet is one mesh of 27 × 14 cells, 8 cuts per cell, 48 × 40 for the large one, 88,320 triangles. Every point knows its place on the paper; its place in space comes from a table of 512 values of the growth curve.

- **Area equals number.** Not the width.
- **No gaps.** Rows spread into rays 11.45° apart, columns into rings. The radius comes from the area: add up the growth along the days, L; then radius = √(1 + 2 · turn · L) / turn. If the growth is exponential, the height of a cell (radius × angle) and its width grow by the same share, here a fourth to a third per column, so cells keep their proportion and neighbours one common edge.
- **From flat to fan.** The one value multiplies the *logarithm* of the growth and the turn per row. At 0 the radius is endless and the sheet flat; nothing is blended in space, so nothing folds. Size is blended in the logarithm too.
- **Last beat.** A second value (e-shaped, 4.6 s) blends into a lens-like map: the large cell straight up to 86 % of the width, the others pressed into the margin by 1 − 1 / (1 + ½ · number of cells away), so the first neighbours keep most of the room and the hundredth still has a line. The margin falls back by 1.15 and loses light with that same number, .93 to .70; the large cell keeps a dark rim of .66.

## Light and air

- **Lamp** from the upper left, 28° above the paper, later 22°. Brightness is divided by that of a flat sheet: flat is exactly 1, and every slope shows as lighter or darker. So a raking lamp does not darken the page.
- Key (1, .972, .925) × .8, sky (.90, .955, 1.04) × .31, a warm rest (.085, .07, .055). Contact shade acts on sky and rest. In the last beat key (1.06, .985, .87) × .8 and a *warm* sky (.99, .965, .935) × .36, or the shade turns grey.
- **Shoulder instead of exposure.** The lights add up to 1.19 on flat paper. Everything above .72 is pressed softly, so the sheet ends at .9 and slopes towards the lamp still have room.
- The turn into shade is softened: four fifths of the key follow a wrapped light.
- **Cast shadow:** 6 samples, constant softness of about .17 units, asked from a point .02 above the paper; without that lift a flat sheet under so low a lamp greys itself with a woven pattern.
- **Window bars:** a grid of 8.4 × 6.2 units turned by about 20°, edges .5 soft, strength 29, 22, then 44 %. Thrown along the light, they bend over every pillow; they wander.
- **Grade:** no haze, no glow; contrast 1.06, saturation 1.05 to 1.15, rim from 16 down to 3 % darker, grain 2.2 %.

## Lens and time

Lens of 26° at about 25 units, almost still: the paper acts, not the camera.

- **Growth:** one value from 0 to 1 in 5.7 s, 12 % even and 88 % eased with a slow start. It drives shape, print, shadow, sound and tension at once.
- **What follows late:** puckers, slits, then hours and minutes, because they hang on the size of the cell in pixels and not on time.
- **What never stops:** bars wander, pillows breathe (30, later 14 %), slow drift.
- **Labels** are strips of paper, .3 to .5° askew, with hard and soft shadow, sliding out from their left end. A frame of 8 handles jumps with overshoot.
- **Cut in,** 1.9 s: a white face of the scene before falls onto the lens, a sheet lands at 28.5 %; print then appears from the middle with uneven pressure, a ring of dust and a short shake.
- **Hand-over out,** 2.8 s: print fades (4 to 44 %), paper darkens to blue-black (5 to 45 %), the four corners of the large cell run to the corners of the picture (35 to 100 %), and the next scene fades in inside them (6 to 48 %).

## Sound

A clock ticks; per beat its intervals grow by 1.62 and its pitch falls to .8, while more and more small ticks and pages crowd in between. Growth begins with a rustle, creaks at 45 % and carries a rising tone. The cut has a rising noise, a slam at 28.5 % and twelve rustles.

## What it costs, and how it stays cheap

One mesh, a shadow of 6 samples, no blur, no glow. Print comes from an atlas of distances and stays sharp at any size. Speed on real hardware: not measured.

## Take away and look

One render each, 960 × 540, five moments. Share = pixels changed by more than 12 of 255 (highest moment, measured).

| Switched off | What happened | Share | Carries? |
|---|---|---|---|
| Swelling | a flat page with lines, close to a user interface; bars fall straight across it | 70 % | yes, most |
| Raking light in the shading, lamp from the front instead | cells look flat and dull, the bulge is almost gone; the first beat hardly changes | 55 % | yes, as soon as cells swell |
| Cast shadows | strip, sheet and wall stick together as one layer | 30 % | yes |
| Window bars and type set anew (one render, shares cannot be split) | digits run into the names of the months, the large cell is a giant numeral on an empty area; without bars the bulge is weaker | 21 % | type yes, bars half |
| Shade in the valleys | seams lighter, form stays | 14 % | half |
| Puckers and slits | clean folds as in blown-up plastic | 2 % | small area, large effect |
| Fibre of sheet, strip and wall | no visible change on paper; the wall loses a little life | 0 % | no at this size |

What looks like grain at this size is the pattern of the shadow samples: it vanishes with the shadows, not with the fibre. That fibre shows more at full size is suspected, not tested.

## Techniques to take over

**1. One sheet, shared edges.**
*When:* "It looks like tiles on a website."
*How:* 1. Build one fine mesh in paper coordinates. 2. Give each cell its area, not its width. 3. Turn rows into rays and columns into rings, so both sides grow together. 4. Put the growth into a table and read each point from it. 
*Without it:* gaps, overlaps, boxes that scale.
*Kit:* missing.

**2. Cells swell and pull at the seams.**
*When:* "Growing looks like a chart."
*How:* 1. Swell each cell by a fifth to a quarter of its side, with a cap. 2. Compute the slope per pixel, not from the mesh. 3. Add puckers at the seam that die out inwards. 4. Darken the valley to about .4, back to full a fifth into the cell. 5. Tear some edges when the cell is large.
*Without it:* flat fields with lines.
*Kit:* missing.

**3. Rake the lamp, keep flat at one.**
*When:* "The paper is just a flat beige area."
*How:* 1. Lamp 20 to 30° above the sheet. 2. Light the bend, not only the fibre. 3. Divide by the light on a flat sheet. 4. Soften the turn into shade.
*Without it:* dull, or the whole page too dark.
*Kit:* `sun` of `kit.stage` does half of it: the division by the flat sheet is missing.

**4. Type set anew at every size.**
*When:* "It just gets zoomed."
*How:* 1. Measure the cell in pixels. 2. Let the digit's share fall from about half to an eighth. 3. Move side text next to it. 4. Bring in the next finer division when it has room. 5. Pale lines instead of thinning them.
*Without it:* a giant numeral on an empty area.
*Kit:* missing.

**5. Shadow as a ruler between layers.**
*When:* "Everything is glued to the wall."
*How:* 1. Hang the sheet close to the wall, about a quarter of a small cell. 2. Bring the strip above it four times as far forward. 3. Keep one softness. 4. Change the distance during the beat, so the shadow moves.
*Without it:* one printed layer.
*Kit:* `kit.shadows` does it.

**6. Window bars draw the bulge.**
*When:* "I cannot see that it is curved."
*How:* 1. Throw bars through the lamp, not onto the page. 2. Make them wider than a small cell and soft. 3. Take away 20 to 45 % of the light. 4. Let them wander slowly.
*Without it:* the form is there, but the eye has no line that follows it.
*Kit:* `pattern` window of `kit.stage` does it.
