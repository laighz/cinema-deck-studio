# How swarm is built

**The trick:** one rule says for every cell of a grid whether a sheet stands there, where, how it is turned, how bright it is and whether it is on. Sheets, points of light, mirror images, arcs, threads and the light on the water all ask the same rule, so a sheet can become a dot of light under the eyes of the audience and nothing jumps. And the air is lit by what stands in it.

Read in the code unless marked *(rendered)* (term switched off, same moment compared) or *(suspected)*.

## Drawing order

| Step | What | Size | Hands on |
|---|---|---|---|
| once | **map of the land** 2048² over 12.3 km (6 m a point): height, how densely it is settled, land or sea, how lively | – | everything below asks it |
| once | noise tile 256² with four fields and all its smaller copies; 16 pages on one sheet; a strip of 24 lines of type; **light pools**: a glow of up to 7 m round every sheet added up into a map of 704 × 896 m | – | |
| 1 | mirror world: far sheets as plain white cards, first sheet, slab, upside down; only while the lens is under 260 m | half | picture for the water |
| 2 | first sheet, sheets, slab, white sheet, then the ground with the mirror, the sky last | full, 4 samples | picture with depth |
| 3 | threads, three sets of arcs, three nets of points: light that adds up | full | the same |
| 4 | a dark veil behind the words | full | the same |
| 5 | glow .5 to .85 from a threshold of .6, warm halo .4, film curve, contrast 1.06, saturation 1.1, corners .3, grain .028, **black lifted into blue** | full | screen, veil in the corner, words |

## Surfaces

### Water and ground (50 to 65 % of every frame)
A disc of rings around the lens, the first ring at half the height of the lens, the last at 15 km, each wider than the one before by the same factor: fine near, coarse far, always the same 210,680 triangles. It takes its height from the map and drops away like a ball of 12 km radius **centred under the lens**.
1. Base: almost black (2 % white), no colour of its own.
2. Ripples from three noises (tiles of 13 × 8 m, 2.1 m and 48 m) that turn into their smaller copies with distance, so the far water does not glitter.
3. Mirror: the picture of step 1, shaken 1.4 % sideways and 2.6 % upright, averaged over **nine points one above the other**, up to 5 % of the picture height at a grazing angle. Strength 34 % from above, 100 % grazing; land takes 10 %.
4. Light pools of the sheets standing there, times the light waves that run through them.
5. A soft glow of the wider surroundings, from a blurred copy of the map.
6. From 220 m up a brighter warm sheen over dense places; on the sea five looks **behind** the point, 26 to 650 m away: what shines on the shore there draws a long track on the water.

### Sheets
Paper white, .9 at the edge and 1.04 in the middle, 1.6 × .9 m. Print: every point of a page carries the moment at which it gets written, so one rising number writes the page, in 9 to 18 s, then the page scrolls away. A cursor and a frame show only when a sheet is wider than about 80 pixels. The back is 36 % as bright and yellowish: light through paper.

### Haze (all of the middle distance)
See light and air.

### City of lights (65 % of beat 4)
Points, see below. The **map** makes the picture: cells of 640 m with bent borders; along a border a black strip of 10 to 20 m (river), beside it a bright band 34 m away; a bright heart in each cell, of its own strength; coarse blots; nothing on ridges, slopes over 56 to 95 m and water. Coast: land to the north, sea to the south, bays and one dark bay placed by hand where the counter stands.

### Sky
Near black, a little less so at the horizon. Four looks at the blurred map along the direction of the look, 120 m to 3 km, give the dome of light over the town. Few stars. In beat 4 three bands on the horizon, 4° cold, 1° warm (a seam), 13° faint, stronger towards one side.

## Bodies and copies

### How 82,000 sheets do not look like a pattern

| Level | Rule | Share |
|---|---|---|
| cell | 2.3 × 3.2 m; place off by ± 9 and ± 15 cm; turned ± 6°; leaning 6° ± 2°; bobs 5 cm | all |
| gap | a dice against the density of the map | few in the middle, most at the rim |
| block of 13 × 5 | one free column and row between blocks (lanes of 4.6 and 6.4 m) | – |
| | faces the lens / shows its back / stands sideways | 66 / 16 / 18 % |
| | **wall**: its five rows stacked into one, 5 m high | 20 % |
| | **stand**: rows rise by 75 cm | 16 % |
| | **few large ones**: one sheet for twelve, 3.2 times as wide | 8 % |
| avenue | three free columns every 193 m, two free rows every 154 m | – |
| all | the grid is bent by slow waves of 14 to 22 m, 550 to 1,500 m long | – |
| canal | seven free columns through the middle, bent with the grid | – |

**Light:** three dice multiplied. Each sheet ×.45 to 1.2, each block ×.40 to 1.45 with the dice squared (most blocks dim, few bright), each region ×.6 to 1.4; 3.5 % of the sheets nearly out. **Colour:** warm or cold by a noise of 240 m and 2.3 km, neutral at the border between them, 2.2 % ochre anywhere. Points get the colour three times over, because small bright dots bleach.

### What replaces a sheet far away
Sheets under 1.1 pixels are not drawn, up to 2.2 they grow in. Between 7 and 3.2 pixels of width a point fades in **on top**. Its size stays between 2 and 6 pixels, its light is the area of the sheet divided by the area of the point, so the sum of light stays. It still knows how far the sheet is turned (.3 to 1), and 1.5 % are up to four times as bright. Three nets: every cell near, every second further out, every sixth to the horizon; the wide nets leave a hole for the finer one and their points shine for the cells left out.

### The rest
First sheet: a body of its own with a cursor and a frame. Slab: 65 pieces from 17 cracked rays and 5 bent rings, each edge knows whether it is outer rim, ray or ring; pieces near the crack start first. Threads: 700 ribbons, arcs: 260, 520 and 900, each kept at least one pixel wide and paler instead.

## Light and air

**Light waves.** Three fronts, bent by noise: 1,660 m apart at 140 m/s, 260 m at 41 m/s, 49 m at 17 m/s. Up within 3 to 12 % of the cycle, then fading. Sheets, points, pools **and haze** follow the same value.

**Haze.** Amount: thins with height (depth 6 m in beat 1, 34 m later; .02 per metre, then .0034, .0046 in the dive, .0021 from above), ± 28 % by slow noise of 300 m. Colour: a cold near-black, plus warm lamplight × how dense the map is at the point looked at (42 %, with waves), at 55 % of the way (36 %) and at 22 % (22 %), each read from copies blurred to 130 to 200 m. So the air glows over a lit quarter and stays black over the canal and before the hills.

**Lamp in haze.** Round the first sheet and the crack the light scattered along the look is added in one sum (no marching): bright near the lamp, long tail; broken by two crossed noises, that gives wisps.

**Sources in order:** first sheet, neighbours, all, crack (outshines all for a second), dawn. No sun, no fill light.

## Lens and time
- One value from 0 to 5 over all beats. In beats 1, 2 and 4 it moves the lens evenly **in the logarithm of the distance** (3.9 to 4.5 m, 4.5 to 279 m, 109 m to 3.15 km), eased at both ends; height angle and aim follow with their own delays: the aim stays on the first sheet until late (power 2.2).
- The light front goes before the lens in the same way: 3 → 15 → 55 → 140 → 300 m, later 900 m, 2.6 and 13 km. It is bent by noise, 1.6 times further into the depth, and reaches single sheets early or late by 13 % of its radius. A sheet lies flat until the front arrives, then stands up while it brightens.
- Beat 3: ten stations along the canal, 2.3 m over the water, 55°, roll 5°.
- Never still: 1° of swaying round the aim, sheets bob, pages write, waves run, arcs jump.

**Three scales without a cut.** Nothing is exchanged at a moment. Every change hangs on size in pixels or height of the lens: writing gone under 80 pixels, sheet to point at 7 to 3, arcs of 9, 46 and 460 m fade in one after the other (50 to 170 m, 400 to 900 m, last), mirror out at 260 m, sheen in from 220 m, haze thinner by the logarithm.

## Sound
One hum, .15 at the first sheet, .45 with all, .85 from above. A rising tone at the first neighbours, a whoosh with the dive, a second rise at the climb.

## What it costs, and how it stays cheap
The rule runs in the vertex step: a cell without a sheet costs four corners and no pixel. 81,600 cells as sheets, 1.79 million as points. No shadow, no list of lamps: 50,000 lamps are one picture of the ground and one blurred map. Seven to nine drawing steps before the glow.

## Take away and look
(in work)

## Techniques to take over
(in work)
