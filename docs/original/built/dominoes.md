# How dominoes is built

**The trick:** the falling piece keeps its place and height in the picture, and the world shrinks round it. Blur, haze, shade, sun and details of the card follow the true size of that piece and say "small" or "huge".

*Computed* = from numbers in the code, *measured* = on frames or by x-ray, unmarked = read. HH = height of the piece before the lens.

## Drawing order

| Step | What | Size | Hands on |
|---|---|---|---|
| 1 | Depth seen from the sun, box about 10 HH wide, bodies only | 2048² | shadow picture |
| 2 | Bodies, then ground, sky last; edges smoothed 4 times | full | colour, depth |
| 3 | Contact shade from depth, 11 samples, then smoothed 4 × 4 | half | grey |
| 4 | Dust, soft where it touches a body | half | colour, cover |
| 5 | Joining: contact shade as a tint, dust over it | full | colour, blur radius |
| 6 | Lens blur: 10 tries for blurred things in front, 46 samples in a spiral | half, full | picture |
| 7 | Glow, 6 steps down, 5 up | from half | glow |
| 8 | Grade, then words | full | screen |

Measured: 21 to 24 steps.

## Surfaces

**Ground.** One disc, computed per pixel in metres, a floor for every size:

| Floor | Coarse to fine |
|---|---|
| Boards | 13.5 cm × 1.7 m, two browns per board; grain in 6 layers, each 3.1 times finer, stretched 1 : 11, 62 % together; joints 1.3 mm, 62 % dark |
| Lawn, path | four noises from 3 m to 1 cm; slabs 1.2 m, tone ± 6 %, joints 28 % |
| Streets | grid 26 m within 430 m, then 70 m; road 22 % of the cell; lane dashes |
| Fields | from about 3.3 to 4.6 km, border frayed |

Each layer fades to its mean when thinner than a pixel, so nothing flickers over five powers of ten.

**Pieces.** Card, almost white (.93, .925, .91), edges rounded by 1 % of the height, fine grain 2.5 % only on small ones. From the 15th to the 23rd copy card turns into building: panel seams at 1/16 of the height, 5.5 % dark, finer ones when near, streaks of rain up to 16 % towards the foot.

**Hills.** A ring of 46 × 260 points from 4.3 to 17 km, ridge noise in 6 layers. Green to stone from 250 to 900 m, white from about 1,250 m with a noisy limit, contour line every 95 m, 28 % dark, each step its own tone (± 4 %), as if cut from card.

**Sky.** Warm at the horizon (1.10, .86, .62), blue at 10° (.52, .70, .90), deep above (.13, .31, .66). Clouds are noise bent by noise; the same noise shifted towards the sun gives their bright and dark side.

## Bodies and copies

Thirty copies of one box, 1/8 as thick and 9/16 as wide as high, each half again as large as the one before; gaps grow in the same ratio. Copies are turned by ± 1.4° and shifted by ± 1.5 %; first and last stand exact.

| Kind | Count and variation |
|---|---|
| On the table | 9 shavings with scalloped rim, 70 crumbs of .16 to .6 mm, books, mug |
| Houses | 6,953 boxes, 8 warm whites, 2 to 5 % red, 10 % of the plots empty; two clusters of towers; low near the row |
| Windows | per pixel: cells 3.2 to 4.8 m × 3.5 m, 52 % dark, none at the foot or roof edge; their mean tone when smaller than a pixel |
| Trees | about 1,200 balls with wobbly normals, 3 dull greens |

**What stands when** hangs on the size of the hero: small things leave above .9 m, books 8 m, room 40 m, garden 260 m; town enters at 35 cm, hills at 1.2 m, behind walls, haze or blur. So script and `scheme.md` are wrong that everything stands from second 0 (x-ray of beat 1: table, room, garden).

## Light and air

- **Sun** (5.6, 4, 2.35), 26° high. It walks 100° round between the 16th and the 28th piece, which gives the last ones a blazing edge.
- **Shade has two colours.** From below warm, (.40, .31, .24) to (.46, .42, .38); from above (.50, .50, .56) in the room, (.34, .48, .80) outside. Measured on card: lit #fef5d9, in shade #cab4a2 on the table, #b6aaa9 outside.
- **Light through card:** 11 % on faces turned away, tinted (1, .8, .55).
- **Shadows:** as soft as 3.5 % of the distance to the caster; 7 samples search, 15 draw.
- **Haze** takes the colour of the sky behind the thing. Density per HH rises from .010 to .036, so half haze lies at .7 m on the table and at 26 km at the end (computed). The script's "3.6 times" is right per HH only.
- **Grade:** film curve, contrast 1.3, saturation 1.18, rim 16 % darker, grain 2.2 %, glow 22 % above brightness 3. Exposure climbs from .62 to .95 under the last piece.

## Lens and time

One value drives all: the number of the falling piece. Twelve camera keys hang on it, not on seconds, and lead by a quarter of a piece.

- **Fall.** No physics (`reference-anatomy.md` is wrong). Only the foremost piece has a curve (a third even, two thirds to the power of 2.3) until it touches the next at 30°. Each one behind is solved by geometry from the one it leans on: 30, 54, 67, 72, 73, 74° (computed).
- **Rhythm.** First piece 1.4 s, the next .47 s later, every interval 2.3 % shorter, .25 s at the end.
- **Last piece.** Leans 1°, swings, falls with the power of 3.3, brakes before the lens and never stops.
- **Blur** falls from 3 % of the picture height at 1 cm to .08 % at more than a kilometre, about with the cube root of the size (computed). A real lens would lose it far faster.
- **Always moving:** motes, dust, sway of the lens, birds (they circle, they do not scatter).

## Sound

Every hit is a click of five damped tones (236 to 3,620 Hz) with 5 ms of noise, each one step lower on a five-note scale, gain .35 to .9. Thud from the 15th, boom from the 25th. Wind and tension follow the same number.

## What it costs, and how it stays cheap

One disc for all floors, one mesh per kind, no picture files, a shadow box only round the hero. Contact shade, dust and blur run at half size; blur stops below .16 % of the height. Speed on real hardware: not measured.

## Take away and look

One render each, 960 × 540, five moments. Share = pixels changed by more than 12 of 255 (highest moment, measured).

| Switched off | What happened | Share | Carries? |
|---|---|---|---|
| Contact shade | almost nothing; the cast shadow, sharp at the foot, already binds things | 3 % | no |
| Haze from 10 cm up | room: door and chair jump forward. End: hills slightly harder | 19 % | room yes, landscape little |
| Soft shadow edges | window light like cut paper, saw teeth. End: no change | 18 % | room yes |
| Two-coloured shade, one grey instead | town dirty beige, the last piece turns brown | 81 % | yes, most outside |
| Blur by size, swapped | table: a plain computer room. End: the city is a toy | 24 % | yes, strongest |
| Grain, windows, contour lines, seams, foot dust | grain not missed; houses are sugar cubes, the big piece a near slab | 36 % | windows, seams yes |
| Walk of the sun, light through small card | last piece grey, melts into the sky | 46 % | yes |

## Techniques to take over

**1. The hero stays, the world shrinks.**
*When:* "It zooms, but nothing gets bigger."
*How:* 1. Copies and gaps grow by one ratio. 2. Find the point round which the row maps onto itself. 3. Scale the world round it by 1 / hero height. 4. Hang the camera on the number of the piece. 5. Swap surroundings behind walls and blur.
*Without it:* big things look like small ones seen closely.
*Kit:* missing; `kit.track` does the camera keys.

**2. Blur by true size.**
*When:* "The city looks like a toy."
*How:* 1. Write a table from true size to blur: 3 % of the picture height at 1 cm, 1.1 % at .7 m, .4 % at 20 m, .1 % at 1 km. 2. Focus on the middle of the hero. 3. Blend by the logarithm of the size.
*Without it:* every size looks like the same model.
*Kit:* `kit.dof` does half of it: the table by size is missing.

**3. Shade in two colours.**
*When:* "The shadows look dirty."
*How:* 1. One colour from above, one from below. 2. Mix by how far a face looks up. 3. Both near grey in a room, the upper one blue outside.
*Without it:* khaki houses, brown card.
*Kit:* `cool` and `bounce` of the palette do half of it: change with size missing.

**4. One floor for all sizes.**
*When:* "Mush near by, flicker far away."
*How:* 1. Work in metres. 2. Lay floors into each other with frayed borders. 3. Compare every layer with the ground one pixel covers. 4. Fade it to its mean before it gets thinner.
*Without it:* repetition or emptiness.
*Kit:* missing.

**5. Details that name the size.**
*When:* "White boxes, no idea how big."
*How:* 1. Draw windows by the metre, foot and roof edge free. 2. Turn them into their mean when too small. 3. Give large bodies seams and streaks. 4. Blend these in over several copies.
*Without it:* sugar cubes.
*Kit:* `houses` of `kit.living` does half of it: card turning into building is missing.

**6. A chain solved from the front.**
*When:* "They fall through each other."
*How:* 1. Animate only the foremost piece. 2. At contact start the next. 3. Solve each one behind so that its edge touches the back in front. 4. Shrink intervals by 2 to 3 %.
*Without it:* gaps, overlaps, no beat opens directly.
*Kit:* missing; `kit.tumble` does equal bodies by physics.
