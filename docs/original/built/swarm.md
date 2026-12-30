# How swarm is built

**The trick:** one rule says for every cell of a grid whether a sheet stands there, where, how it is turned, how bright it is and whether it is on. Sheets, points of light, mirror images, arcs, threads and the light on the water all ask the same rule, so a sheet can become a dot of light and nothing jumps.

Read in the code; the table near the end is rendered, *(suspected)* is a guess.

## Drawing order

| Step | What | Size | Hands on |
|---|---|---|---|
| once | **map of the land** 2048² over 12.3 km: height, how densely it is settled, land or sea | – | everything below asks it |
| once | noise tile; 16 pages; 24 lines of type; **light pools**: a glow of up to 7 m round every sheet, added up into a map of 704 × 896 m | – | |
| 1 | upside down: far sheets as plain cards, first sheet, slab; only under 260 m | half | picture for the water |
| 2 | first sheet, sheets, slab, white sheet, ground with the mirror, the sky last | full, 4 samples | picture with depth |
| 3 | threads, three sets of arcs, three nets of points, added as light | full | the same |
| 4 | glow .5 to .85 from .6, warm halo .4, film curve, contrast 1.06, corners .3, grain .028, **black lifted into blue** | full | screen, then words |

## Surfaces

### Water and ground (50 to 65 % of every frame)
Rings around the lens, from half its height to 15 km, each wider by the same factor: always 210,680 triangles. The ground drops away like a ball of 12 km radius **centred under the lens**.
1. Almost black (2 % white). Ripples of 13 × 8, 2.1 and 48 m, averaged with distance, so far water does not glitter.
2. Mirror, shaken 1.4 % sideways and 2.6 % upright, averaged over **nine points one above the other**, up to 5 % of the picture height. 34 % from above, 100 % grazing.
3. The light pools, and a soft glow from a blurred copy of the map.
4. From 220 m up a warm sheen over dense places; on the sea five looks **behind** the point, 26 to 650 m: what shines on the shore draws a long track.

### Sheets
1.6 × .9 m, glowing by themselves (no lamp-lit desk, there the anatomy is wrong), .9 bright at the edge, 1.04 in the middle. Every point of a page carries the moment at which it is written, so one rising number writes it in 9 to 18 s. The back is 36 % as bright and yellowish: light through paper.

### Streams of text
One strip of 24 lines serves canal, sheets and white sheet. On the canal 20 rows, 14.4 m wide, 700 m to both sides, laid into the **bent** coordinates of the grid, so they follow every curve; each row has its own line, start and speed (10 to 20 m/s), soft at the sides, brighter pulses running along. Through all sheets it runs as if they were windows on one text.

### Slab
Black lacquer: 5 % mirror from the front, and only one low band of lamplight to mirror. Light grows along the cracks from the point of the blow, then stands behind the pieces.

### City of lights (65 % of beat 4)
The **map** makes the picture: cells of 640 m with bent borders; along a border a black strip of 10 to 20 m, beside it a bright band; a bright heart in each cell; coarse blots; nothing on ridges, steep slopes and water. Bays placed by hand. Above it a sky near black with three bands on the horizon: 4° cold, 1° warm (a seam), 13° faint.

## Bodies and copies

### How 82,000 sheets do not look like a pattern

| Level | Rule | Share |
|---|---|---|
| cell | 2.3 × 3.2 m; place off by ± 9 and ± 15 cm; turned ± 6°; leaning 6° ± 2° | all |
| gap | a dice against the density of the map | few in the middle, most at the rim |
| block of 13 × 5 | a free column and row between blocks (4.6 and 6.4 m) | – |
| | faces the lens / shows its back / stands sideways | 66 / 16 / 18 % |
| | **wall**: five rows stacked into one, 5 m high | 20 % |
| | **stand**: rows rise by 75 cm | 16 % |
| | **few large ones**: one sheet for twelve, 3.2 times as wide | 8 % |
| avenue | three free columns every 193 m, two free rows every 154 m, seven for the canal | – |
| all | the grid bent by slow waves of 14 to 22 m, 550 to 1,500 m long | – |

**Light:** three dice multiplied. Each sheet × .45 to 1.2, each block × .40 to 1.45 with the dice squared (most dim, few bright), each region × .6 to 1.4; 3.5 % nearly out. **Colour:** warm or cold by a noise of 240 m and 2.3 km, 2.2 % ochre anywhere.

### What replaces a sheet far away
Between 7 and 3.2 pixels of width a point fades in **on top** of the sheet; under 1.1 pixels the sheet goes. The point stays between 2 and 6 pixels, its light is the area of the sheet divided by its own, it knows how far the sheet is turned, and 1.5 % are up to four times as bright. Three nets: every cell near, every second further out, every sixth to the horizon.

Slab: 65 pieces from 17 rays and 5 bent rings. Threads: 700 ribbons, arcs: 260, 520 and 900.

## Light and air

No sun, no fill light. In order: first sheet, neighbours, all, crack, dawn.

**Light waves.** Three fronts, bent by noise: 1,660 m apart at 140 m/s, 260 m at 41, 49 m at 17. Sheets, points, pools and haze follow the same value.

**Haze.** Thins with height, ± 28 % by noise of 300 m, and with the climb of the lens (.02 per metre at the start, .0021 from above). Colour: near black, plus warm lamplight × how dense the map is at the point looked at, at 55 % and at 22 % of the way.

**Lamp in haze.** Round the first sheet and the crack the light scattered along the look is one sum, no marching, broken by two crossed noises.

## Lens and time
- One value from 0 to 5 over all beats. In beats 1, 2 and 4 it moves the lens evenly **in the logarithm of the distance** (3.9 to 4.5 m, 4.5 to 279 m, 109 m to 3.15 km); the aim stays on the first sheet until late.
- The light front runs ahead in the same way (3, 15, 55, 140, 300 m, later 13 km), bent by noise, 1.6 times further into the depth. A sheet lies flat until it arrives, then stands up while it brightens.
- Beat 3: ten stations along the canal, 2.3 m over the water, 55°, roll 5°.

**Three scales without a cut.** Every change hangs on size in pixels or height of the lens: writing gone under 80 pixels, sheet to point at 7 to 3, arcs of 9, 46 and 460 m one after the other, sheen in from 220 m, mirror out at 260 m.

## Sound
A murmur of three layers of voices and a choir of five notes grow with the crowd; single short voices on random notes of one chord, 1.4 a second at first, 8, 14 and 20 later. Below it a hum, .15 to .85, a rising tone at the first neighbours.

## What it costs, and how it stays cheap
The rule runs in the vertex step: an empty cell costs four corners and no pixel. 81,600 cells as sheets, 1.79 million as points. No shadow, no list of lamps: 50,000 lamps are one picture of the ground and one blurred map.

## Take away and look
Seven renders, 960 × 540. Share = pixels changed by more than 12 of 255, highest moment, all terms of a render together.

| Switched off | What happened | Carries? |
|---|---|---|
| All rules for blocks | a net thrown over the ground, one even glare (50 %); from 3 km up the same | **yes, the crowd hangs on it** |
| Dice of light | near by a glowing carpet, no dark sheet, no depth (38 %); far away little | near by |
| Light of a point by area | the horizon melts into one white blaze, black ridges drown (62 %) | **yes** |
| Bent grid | canal and stream drawn with a ruler, a planned estate | from above |
| Warm and cold; density of the map | grey ash from above (37 %); even density is hardly missed | colour **yes** |
| Smear of the mirror | print readable upside down, reflections torn scraps, the field confetti (46 %) | **yes** |
| Light pools | black gaps between sheets, clearer air | a little |
| Ball under the lens | no horizon, no sky, words on glitter (65 %) | **yes** |
| Light waves | near by only other places are bright (27 %); from above an even glitter | from above |
| Lamp in haze | a white sign cut out of black, hill gone (54 %) | beat 1 **yes** |
| Lamplight in the haze | the field stays (no stickers, as the script fears), the hills behind sink into black; from above nothing | behind the field |

## Techniques to take over

**1. One rule, many bodies.**
*When:* "When it zooms out, everything is swapped."
*How:* 1. One rule: cell number in; there or not, place, turn, size, light, on or off out. 2. Things, dots, reflections and light on the ground all ask it. 3. Lay the dot over the thing between 7 and 3 pixels, then drop the thing. 4. Light of the dot = area of the thing by area of the dot. 5. Hang every change on pixels or height, never on a second.
*Without it:* the far field burns white.
*Kit:* the worlds `lanterns` and `homes` do it for computed things; `kit.models` does half of it: far copies become pictures; dots by area are missing.

**2. Order in levels.**
*When:* "Copy and paste."
*How:* 1. Shift and turn each piece a little. 2. Blocks of about 13 × 5 with lanes. 3. A dice for each **block**: two thirds face the lens, the rest show back or side; a fifth stacked to walls, a sixth in steps, a twelfth few and large. 4. A wide avenue every sixth block. 5. Bend the whole grid slowly. 6. More gaps to the rim.
*Without it:* a net; jitter per piece does not help.
*Kit:* `vary` of `kit.models` does the first step; blocks are missing.

**3. Multiply the dice of light.**
*When:* "All equally white."
*How:* 1. One dice per piece, block and region. 2. Square that of the block: most dim, few bright. 3. 3 % nearly out. 4. Warm and cold in large regions, 2 % of a third colour. 5. Give far dots three times the colour, small bright ones bleach.
*Without it:* glare near by, ash from above.
*Kit:* `shade` of `kit.prints` takes a value per piece; the levels are missing.

**4. Water that pulls lights long.**
*When:* "Scraps of paper on black glass."
*How:* 1. Mirror at half size. 2. Shake it twice as much upright as sideways. 3. Average nine points one above the other, further apart the flatter the look. 4. Ground nearly black.
*Without it:* confetti.
*Kit:* `kit.waves` does half of it: slope and scatter; the upright average is missing.

**5. The lamp makes the first air.**
*When:* "A white rectangle on black."
*How:* 1. Add the light scattered along the look as one sum. 2. Bright within a lamp's width, then a long tail. 3. Break it by two crossed noises. 4. Let a hill show in it.
*Without it:* a sign without a place.
*Kit:* `air` of `kit.lamps` does it for lamps; a glowing sheet as source is missing.

**6. The light arrives before you do.**
*When:* "The lamps just fade in."
*How:* 1. A front runs ahead of the lens, both by equal factors in equal times. 2. Bend it by noise, let single ones come early or late. 3. A piece rises while it brightens. 4. Then slow waves of three lengths run through all.
*Without it (waves):* an even glitter.
*Kit:* `wave` of `kit.lamps` does it for rows of lamps; a front over a crowd is missing.

**7. Text that runs along a curve.**
*When:* "A texture is sliding."
*How:* 1. One strip with many lines. 2. Lay it into the bent coordinates of the ground. 3. Own line, start and speed for each row. 4. Pulses along the row, soft sides. 5. Take the pixel size before the coordinates wrap.
*Without it (suspected):* one stiff band with seams.
*Kit:* `kit.tape` does half of it: one strip on a path; rows of their own are missing.
