# loop

Script of a scene that exists, written from its film, its measurement and its code. For study and for the rebuild test, never for a deck. The words on screen are stand-ins with the length and the line breaks of the film.

**Claim:** Each step makes the next one possible, and every step takes less time than the one before.
**Style:** Swiss and Bauhaus posters, screen printed: flat colour fields, hard edges a little uneven, hard shadows without blur, paper tooth. Ten colours for the whole scene, two to four per sheet, large wide sans.
**Place:** Twelve posters. Each one contains the next one as a small card, so the way through the scene leads always deeper into the same picture.
**Units:** Percent of the sheet that fills the frame, x from the left, y from the top; 1 percent is 19.2 px in x and 10.8 px in y.

## Plan
| Thing | x, y | Size | Note |
|---|---|---|---|
| next sheet | sheet 1: 79, 70. Sheet 2: 85, 75. Sheet 3: 85, 66. From sheet 4 on 42 to 60, 44 to 57 | 27, then 25, then 36 % of the frame | middle of the card; upright on the first three sheets, then turned by 8° |
| red block | 12 to 55, 66 | 21 × 38 | tilts over three fields, standing on y 84 |
| fan | hub 46, 93 | radius 58 % of the height, opens by 94° | sheet 2 |
| single blade | tip 7.5, 93 | radius as the fan, 3.2° | sheet 2, left of the fan |
| wheel diagram | 22, 81 and 54, 66 | radius 39 and 19 % of the height | sheet 3; the teeth of both wheels meet at x 43, y 71 |
| rollers | 63 to 100, 87 | seven, 9 % high | sheet 3, under the next sheet |
| caption strip | 0 to 100, 71 to 100 | 29 % high | from second 5 of beat 4 on |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| next sheet | flat, a printed card with a cream edge of 10 px | `kit.flat`, one `F.shader` per sheet with a `slot`; `F.flight` goes from slot to slot, from beat 4 on `endless` | 12 sheets, 6 of them drawn at once inside each other; sheet 13 is sheet 4 again | The hero. The next picture is seen before it is entered, so there is no cut and no surprise, only a way. Without it the scene is four slides. That one sees through to the third and fourth card says the claim before the words do | stays |
| red block | flat, a painted square with the strokes of a wide brush | drawn per pixel, turned around its lower corner | 1; 408 px square, orange and dark red streaks | Works by itself, on and on, two fields forward, two back. Without it sheet 1 is a title. The three paler fields show where it will land, so one waits for the fall | leaves by camera in beat 2 |
| fan | flat, a chart | `F.shader` (or `fan` of `F.poster`) | 26 blades in two blues, each 3.6°, so that a full circle would be 100; yellow band near the edge; red hub with a turning half disc | The share as an area that opens. One blade is one percent, so the number can be counted in the drawing | leaves by camera in beat 3 |
| single blade | flat, a chart | the same function with one blade | 1; red, 630 px long, 36 px wide at the top, a small turning disc at its foot | The value before. Same radius and same angle as one blade of the fan: the comparison needs no axis | leaves by camera in beat 3 |
| card fan | flat, cut paper | `cards` of `F.poster` | 5 cards, red, yellow, blue, cream, red, 11° apart, fixed at the lower right corner of the next sheet | Points at the next sheet and says that more of them follow. Without it the card lies there unconnected | leaves by camera in beat 3 |
| wheel diagram | flat, a diagram | `F.mesh`: wheels whose teeth really fit, crank and rod of fixed length | 24 and 12 teeth; black wheel with a cream and red disc, blue wheel with a yellow and red one | The ratio two to one as a fact one can check. The half discs make the speed visible, on plain wheels nobody sees it. The crank pushes the rail on which the next sheet waits | leaves by camera in beat 4 |
| rollers | flat, a drawing | seven discs with a turning half | 7; 94 px across, 117 px apart | Carry the next sheet, so that it belongs to the machine | leave by camera in beat 4 |
| selection frame | light | drawn per pixel on top of everything (`kit.shader`; `kit.frame` has crop marks only) | 1; blue line 3 px, eight round white handles 10 px in radius, a ninth on a stalk; springs from 26 to 5 px around the picture of the card, so it runs on the cream edge | Says where it goes next, half a second before the lens leaves. In beat 4 it jumps to every new card and so gives the beat of the ride | stays |
| pattern sheets | flat, prints without words | nine `F.shader`, each with a movement of its own | 9: record player with arcs, loom, belt around wheels, turning scraps, green loops, tree rings, star tiling that flips over, cubes that rise, discs in discs | Nobody can read at this speed, so they are only recognised. Each fills its sheet to the edge and differs in colour and rhythm from the one before, otherwise the speed is not felt | stay |
| number tag | flat, a label in a corner | digits from an atlas, wide sans in bold, turned with its sheet | one per sheet from the fourth on: "v4", "v5" …, 150 px high on its own sheet, 38 px while the sheet is a card, upper right and upper left in turn | The only measure of how far it has gone | stays |
| caption strip | flat, a paper label across the frame | drawn over the flight, with a printer's colour bar of 46 px at its upper edge | 1; 318 px high; patches of 92 px, a register mark and a halftone wedge among them | The flight never ends, so the words need ground of their own. The colour bar runs to the left as fast as the flight goes: calm strip and wild picture belong together | stays |

## Life

**Here:** Nobody is shown, but the machine somebody built still works: the block tilts, the wheels turn and the sheets go on for ever.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| middle | red block | tilts from field to field, one fall every 1.55 s, for ever | 1 |
| middle | next sheet | lies small at the right and is already moving inside | 1 |
| middle | fan | the blades ripple and the dashes creep | 2 |
| middle | card fan | the 5 cards sway | 2 |
| middle | wheel diagram | the large wheel turns once in 11.4 s, the small one in 5.7 s | 3 |
| middle | rollers | 7 discs with a turning half carry the next sheet | 3 |
| middle | pattern sheets | each of the 9 has a movement of its own | 4 |
| front | caption strip | the colour bar runs to the left as fast as the flight goes | 4 |

## Counts as a fault
- Beat 1, red block: it comes to rest with an edge inside the sheet or above it.
- Beat 2, fan: the number of its dark blades is not 26.
- Beat 3, rollers: two that touch turn in the same direction.
- Beat 4, pattern sheets: the same pattern comes twice within two seconds.

## Beat 1 · 4 s · "Rain now fills the tank."
### Says
One short sentence and one shape that works without anybody pushing it. At the right lies, small and already moving, what comes next.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| field | 0–100 | 0–100 | #fdc212 | yellow; three landing fields #ffb008 at x 2–65, y 47–84 |
| red block | 23–57 | 32–84 | #f04129 #c4301c | in the middle of a tilt; at rest 21 % wide |
| next sheet | 66–93 | 57–84 | #fabaa8 #ffffff | the pink sheet 2, its bottom on the ground |
| selection frame | 65–94 | 52–85 | #2b5cff #ffffff | |
| caption | 6–82 | 9–18 | #151412 | one line; below it a small line at y 24 |
The ground is black #161412 from y 84 on. First frame: the same without words and selection frame. The eye sits on the red block, then jumps to the blue frame round the next sheet.

### Depth
None, and nothing pretends to be deep. The order of the layers: field, landing fields, block, black ground, card with its white edge, selection frame, type. Only cards lie above the paper and throw a hard shadow.
### Ground
A black band from y 84 down, its upper edge torn by hand. Block and next sheet stand on it, so both obey the same weight.
### Camera
Stands still. The frame shows sheet 1 exactly from edge to edge; the block does all the moving.
### Light and air
No light, no air: ink on paper. Paper tooth, brush strokes on the block and a wobble at the painted edges (block, landing fields, ground) are all the texture there is; cards, wheels and prints have exact edges. Shadows are flat shapes, moved to the lower right by 13 to 20 px, in a dark colour of the sheet and not in grey; this sheet has none. Lightest #f5f0e3 (cream), darkest #161412 (black), yellow #fdc212.
### Seconds
| s | What happens |
|---|---|
| 0–0.8 | The cut ends: water runs down the print, the last drops dry |
| 0–4 | Event: the block falls from field to field over its lower edge, two to the right, two back, one fall every 1.55 s: 0.2 s rest, 0.9 s fall, 0.4 s tremble |
| 0.1–1.5 | The caption drops in letter by letter from the upper right, each one turned, and settles; the small line follows until 2.1 |
| 2.5–3.2 | The selection frame closes around the next sheet and springs |
| from 3.2 | The picture stands; the block goes on for ever |
### Things
- next sheet, red block: stay
- selection frame: enters by light
### Words and sound
Caption at x 6–82, y 9–18, 112 px. Small line 32 px: "Most of the water came from the roof. Garden log, fictional." Printed on the sheet, they fly away with it. One marimba plays a short figure, 112 beats a minute. 2.5 s: a click with the frame.
### Not like this
An icon of a robot arm. A block that slides: only the fall over the edge has weight. A next sheet that comes in at the end: it has to lie there from the first second.
### Hand-over
The framed next sheet. It becomes the frame.

## Beat 2 · 4 s · "And it waters 26 of 100 beds."
### Says
Then one blade, now a fan. The share is so large that it is a surface, and one can count it.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| field | 0–100 | 0–100 | #fabaa8 | pink; a dashed half circle, x 13–79, shows how far the fan could still open |
| fan | 22–70 | 34–100 | #2c34af #282ca2 | in the middle the number of its blades with a percent sign, 190 px, cream, at x 35–57, y 45–59 |
| single blade | 6–9 | 34–97 | #ee4129 | its label at the right of it, x 10–24, y 35–44 |
| card fan | 75–100 | 36–64 | #ef4129 #fdc212 | behind the next sheet |
| next sheet | 72–97 | 62–87 | #94dcbd #ffffff | mint, shadow in blue |
| selection frame | 71–98 | 58–88 | #2b5cff #ffffff | |
| caption | 6–87 | 10–18 | #282ca2 | |
The eye goes from the blade to the fan, then along the cards to the right.
### Depth
As beat 1.
### Ground
None, a pink field up to all edges. The hubs of fan and blade stand on one height, y 93, and take over the line of the ground.
### Camera
Flies 2.8 s into the framed sheet, 3.7 times closer, slow, fast at 1.5 s, slow, and lands exactly on its edges. While it is fast, the picture is smeared outwards from the target.
### Light and air
As beat 1.
### Seconds
| s | What happens |
|---|---|
| 0.1–2.9 | Event: the flight into the next sheet; at 1.5 s its card is half as wide as the frame |
| 1.6–3.7 | The fan opens from one blade to 26 |
| 1.9–3.6 | The caption rises letter by letter, then the small line; label at the single blade |
| 2.7–3.8 | The number rises inside the fan |
| 3.3–4 | The selection frame closes around the next sheet |
| from 4 | The picture stands; the blades ripple, the dashes creep, the cards sway |
### Things
- red block: leaves by camera, it flies out at the lower left
- fan, single blade, card fan: enter by camera, they were in the small card before
- next sheet: moves, sheet 3 now lies where it waits
- selection frame: moves to the new card
### Words and sound
Caption at x 6–87, y 10–18, 88 px, blue. Small line 32 px: "Fictional garden log: beds that needed no hose, counted on Saturdays." At the blade "1 of 100", 50 px, red, and below it "Start of spring", 28 px; below the number of the fan "End of summer", 30 px. A second marimba joins with the same figure at half the speed. 1 s: a whoosh. 2.9 s: a pop at the landing. 3.3 s: a click.
### Not like this
A pie chart with a legend. A fan with any number of blades: whoever counts must be right. A headline that floats in front of the flight: it is printed and stays behind.
### Hand-over
The framed mint sheet with the wheels already turning.

## Beat 3 · 4 s · "So the small tap runs / at double speed."
### Says
The ratio as a drive. For each turn of the large wheel the small one turns twice, and it pushes the next sheet.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| field | 0–100 | 0–100 | #93dabc | mint |
| wheel diagram | 0–66 | 40–100 | #161412 #292ca2 | large wheel cut off at the left and below; discs cream #f5f0e3, red #f04229, yellow #fdc212 |
| rollers | 60–100 | 81–91 | #161412 #fdc212 | |
| next sheet | 72–97 | 53–79 | #1694de #ffffff | record player with arcs, tag "v4" in its corner |
| selection frame | 71–98 | 49–80 | #2b5cff #ffffff | |
| caption | 6–78 | 9–31 | #151412 | two lines, small line at y 36 |
The eye follows the drive from the left to the right and ends at the next sheet.
### Depth
As beat 1.
### Ground
The rail at y 81 and the rollers below it carry the next sheet; the large wheel stands on nothing, it is cut by the edge.
### Camera
Flies 2.8 s into the framed sheet, 4 times closer, the same curve as before. Same ride, same length: the next one will be different.
### Light and air
As beat 1.
### Seconds
| s | What happens |
|---|---|
| 0.1–2.9 | Event: the flight into the next sheet, past the fan |
| 2–3.4 | The caption: the letters of the first line come 0.046 s apart, those of the second 0.023 s, so it is written twice as fast |
| 3–3.9 | The small line |
| 3.3–4 | The selection frame closes around the next sheet |
| from 4 | The picture stands; the large wheel turns once in 11.4 s, the small one in 5.7 s |
### Things
- fan, single blade, card fan: leave by camera
- wheel diagram, rollers: enter by camera, they were in the small card before
- next sheet, selection frame: move to the new card
- number tag: enters by camera on sheet 4
### Words and sound
Caption at x 6–78, y 9–31, 108 px, two lines. Small line 32 px: "Measured at the garden tap in June: two cans in the time of one, fictional." The same figure now in four speeds at once: quarter, half, single, double. 1 s: a whoosh. 2.9 s: a pop. 3.3 s: a click.
### Not like this
Three wheels as a symbol for teamwork, with teeth that do not fit. Wheels in one colour, on which no turn can be seen. The ratio as a large number instead of a drive.
### Hand-over
The framed record player with the loom in it, and the belt in the loom.

## Beat 4 · 10 s · "Every good autumn pays / the coming spring."
### Says
The step becomes a flow. Nothing is explained any more, every sheet carries the next one, and the time between them gets shorter.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| pattern sheets | 0–100 | 0–71 | #292ca2 #fd7d21 | at the end the cubes, white, yellow and mint tops |
| next sheet | 17–72 | 3–65 | #fabaa8 #1694de | discs in discs, turned by 8°; in it the record player again |
| selection frame | 16–73 | 1–66 | #2b5cff #ffffff | |
| number tag | 60–71 | 5–14 | #fdc212 #292ca2 | "v12" |
| caption strip | 0–100 | 71–100 | #eee9dc #161412 | colour bar at y 71–75 |
| caption | 6–68 | 79–96 | #151412 | two lines |
The eye is pulled into the middle, comes back to the strip, reads, and is pulled in again.
### Depth
As beat 1.
### Ground
The caption strip. It is the only thing that stands, and it stands at the lower edge like a table in front of a window.
### Camera
Flies through one card after the other and never lands: 0.16 sheets a second at 1 s, 0.4 at 3 s, 1 at 6 s, 1.5 at 7.5 s, then calmer, 0.78 from 10.6 s on without end. Every sheet is 2.8 times larger than the one before and turned by 8°, so the picture also rolls. Its middle moves up by 13 % when the strip comes.
### Light and air
As beat 1.
### Seconds
| s | What happens |
|---|---|
| 0–3.8 | The flight starts, slower than the two before, and does not stop at sheet 4 |
| 3.8–10.6 | Event: the sheets fill the frame faster and faster: the 5th at 5.3 s, 6th 6.4, 7th 7.2, 8th 7.8, 9th 8.5, then every 0.9 to 1.3 s |
| 5–6.6 | The caption strip slides up from below |
| 5.6–7.4 | The caption rises letter by letter |
| from 10.6 | The picture stands in its own way: the words are still, above them the flight goes on evenly for as long as somebody speaks |
### Things
- wheel diagram, rollers: leave by camera
- pattern sheets: enter by camera, one inside the other
- caption strip: enters by action from below
- next sheet, selection frame, number tag: move from card to card
### Words and sound
Caption at x 6–68, y 79–96, 81 px, two lines, on the strip. 0.3 s: a tone begins to rise. A click for each card, a pop for each sheet passed, both a little higher every time and quieter than before. A wind gets louder and brighter with the speed. The five voices of the music all get faster and double their speed every 7.5 s; the fastest fades out, a slow one fades in below, so it always speeds up and never arrives.
### Not like this
A tunnel of the same picture: after two seconds everybody knows it. A flight that gets faster without end: at 1.5 sheets a second it has to calm down, or it is only noise. Words across the patterns.
### Hand-over
The flight itself. The frame shrinks to a small screen in the next scene, on which it goes on.

## Single values

Read from the code. px are pixels of the sheet's own 1920 × 1080, so on a card they shrink with it. "Turn" is counter-clockwise.

**Inks:** red #ef4129, orange #ff7d21, yellow #ffc312, mint #94dbbd, green #0d785c, sky #1794de, ultramarine #292da3, pink #f9b9a7, cream #f4efe2, black #161412. **Type:** headlines Unbounded 300, small lines Geist 500, number of the fan and tags Unbounded 800.

### Cards
| Sheet | Next card, middle x, y | Width, turn | Shadow | Tag |
|---|---|---|---|---|
| 1 | 79.4, 70.1 | 27 %, 0° | none | none |
| 2 | 84.5, 74.7 | 25 %, 0° | 13 px ultramarine | none |
| 3 | 85, 66.1 | 25 %, 0° | 16 px black | none |
| 4 | 57.5, 47.2 | 36 %, 8° | 18 px ultramarine | right, yellow on black |
| 5 | 42.2, 56.7 | 36 %, 8° | 20 px wine #4d121a | left, red on yellow |
| 6 | 60, 51.7 | 36 %, 8° | 20 px black | right, cream on red |
| 7 | 42.8, 45 | 36 %, 8° | 20 px violet #332966 | left, yellow on ultramarine |
| 8 | 56.9, 43.9 | 36 %, 8° | 20 px dark green #053d33 | right, green on cream |
| 9 | 45, 52.8 | 36 %, 8° | none | left, pink on black |
| 10 | 58.1, 54.4 | 36 %, 8° | none | right, cream on ultramarine |
| 11 | 41.9, 46.7 | 36 %, 8° | none | left, yellow on red |
| 12 | 55.9, 47.8 | 36 %, 8° | none | right, ultramarine on yellow |

Every card has the cream edge of 10 px. The shadow has the size of card and edge and is moved by the same number to the right and down, along the edges of the sheet it lies on. A tag is 150 px high and sits in its corner without a gap.

### Inks and movement of the pattern sheets
| Sheet | Inks | Measures | Movement |
|---|---|---|---|
| 4 arcs | field sky; arcs cream, yellow, ultramarine, red, cream in turn; tracks and heads black | circles round the next card, first radius 453, then every 77; arcs 55 wide, 60° to 340° long; heads 34 in radius with a cream eye | every arc runs by itself, .32 to .43 rad/s, neighbours against each other; its length breathes |
| 4 arm | black outline 13, inside red, then yellow; pivot 126 with a cream half | one arm, pivot at x 8.8, y 88.3; two links of 732 | its tip follows the head of the third arc (radius 607); it draws nothing and nothing fades |
| 5 loom | warp by twelve: 3 cream, ultramarine, 3 yellow, ultramarine, 3 pink, ultramarine. Weft by ten: 4 red, cream, 2 ultramarine, 2 red, yellow. Gaps wine, field above red | threads every 48, 44 wide; twill, two over, two under, its slope turns over every twelve rows; cloth from y 26 down | cloth sinks 57 a second, so a row takes .84 s; the shuttle (390 × 120, black, yellow inside) crosses once per row; the reed bar lifts by 30 and knocks back on every row |
| 6 belt | field yellow, halves pink and orange in turn; wheels black with sky, red, ultramarine; belt cream, edge black | wheels every 540, radius 192; belt 134 wide on radius 270, over one wheel, under the next; pictures 139 × 79 every 170: disc on red, half disc on sky, square on yellow, ring on ultramarine | belt 156 a second; behind it discs of 240 in radius, .4 rad/s |
| 7 scraps | field #f7d1c1; four see-through inks #ffcc1a, #fa5c4d, #4db8f2, #8f85e6, each multiplied over the last | four grids of 312, 258, 258 and 552, each turned 9° more; shapes .67 to .97 of a cell by lot: half disc, ring with one quarter filled, ring, wheel with eleven teeth, disc with a slit, flower of seven discs; the last grid is 45 % empty | each turns .4 to 1.2 rad/s, a grid drifts 13 a second |
| 8 loops | field green; tiles mint and cream like a chessboard; arcs red, black, orange; corners yellow | tiles 192; arcs round two opposite corners, radii 47, 96, 145, 32 wide; discs of 37 on the other two corners | every tile turns 90° each 2.5 s (1.75 s turning, .75 s rest), chess neighbours the other way; the wave leaves the middle, .43 s per tile; half-way a tile is 71 % as large |
| 9 rings | red, cream, ultramarine, pink, red, yellow | bands 65 wide round the outline of the card; a line of 8 in the middle of each; near the card its rounded shape, from 300 away on five and nine soft lobes | outwards, 55 a second |
| 10 tiling | light side: thin tiles cream or pink, thick ones yellow, orange, pink. Dark side: thin ultramarine or sky, thick red, #d12924, orange. Seams ultramarine 7 | Penrose, two rhombs, side 79; a ring and a dot on the thick ones, a bar on the thin ones | each tile flips round the line between its two pointed or blunt ends (the long one on thin tiles, the short one on thick): 1 s turning, 2.1 s dark, 1 s turning, 2.1 s light; wave outwards 185 a second |
| 11 cubes | tops yellow, cream, mint by height, every second with a disc; left walls sky, red, orange per step; right walls ultramarine; seams black | tops 138 × 80; steps of 57, heights 0 to 3 | a step takes .2 to .5 s; waves leave the middle every 5.5 s |
| 12 discs | field pink; teeth, ring and half disc from the row red, cream, ultramarine, yellow, sky, pink, further along on every level | discs of 428 in radius, set like coins, 888 apart; seven of .318 of the size inside each, four levels; 42, 24, 14, 14 teeth | .22, .38, .54, .70 rad/s, each level against the one before |

### Sheets 1 to 3
| What | Value |
|---|---|
| landing fields | three squares of 396, #ffb008, middles at x 12.2, 33.4, 54.7, y 65.6 |
| block | square of 408. Orange strokes #fa6b29 cover about 7 %, dark red ones #cc2b1a about 5 %; most are 60 to 150 long, a few 300, up to 12 wide, hard at the sides and soft over 3 px at the ends; orange stays 15 inside the edge, dark red 6. They lie along the base when a fall begins and stand upright when it ends |
| painted edges | wobble from peak to peak 8 px over about 100 px, plus 3 px over about 20 px; the ground only the long one |
| fan | blades ultramarine and #3345cc in turn, seams pink 3.4; yellow band 19 wide, 18 inside the tips; tips wave by 8; hub red 93, cream half disc 63, blue dot 20 |
| dashed circle | whole circle on the hub, cut by the lower edge of the sheet; 100 dashes, one per percent, half dash, half gap, 6 wide; .05 rad/s |
| card fan | angles 11.5° times 1 to 5, each swings by 3.4° per place |
| wheels | pitch radius 420 and 210, teeth 46 high; crank pin 129 from the middle, rod 213 long and 36 wide; at its end a yellow block and a black plate of 12 × 180 that reaches the edge of the next card once per turn |

### Speed of the ride (beat 4)
| s | Sheets a second | Sheet in the frame | Shutter | Way at the left and right edge |
|---|---|---|---|---|
| 0 | 0 | 3.0 | shut | 0 px |
| 2 | .30 | 3.3 | 20 ms | 6 px |
| 4 | .55 | 4.1 | 22 ms | 12 px |
| 6 | 1.00 | 5.6 | 36 ms | 35 px |
| 7.5 | 1.56 (top) | 7.5 | 70 ms | 107 px |
| 8 | 1.50 | 8.3 | 68 ms | 99 px |
| 10 | .81 | 10.6 | 24 ms | 19 px |
| from 10.6 | .78 | +1 every 1.28 s | 22 ms | 17 px |

The way counts the zoom alone, 960 px from the still point. Up to 7.5 s the speed is .165 · e^(.3 · seconds), eased in over the first 1.6 s; from 7.2 to 10.6 s it is led down to .78. The flights of beat 2 and 3 have the same .78 as their top speed (at 1.5 s), so there the shutter never opens beyond 22 ms.

### Strip and paper
| What | Value |
|---|---|
| patches, 92 × 46 | red, yellow, sky, black, pink, ultramarine, mint, orange, register mark on cream, green, halftone wedge (one patch; dots every 11.5, radius 1 to 7) |
| way of the strip | 210 px per sheet and 14 px a second, to the left |
| paper of the caption strip | tooth of ±1 %, no clouds, so calmer than the sheets (tooth ±1.75 %, clouds ±1 % of about 50 to 100 px) |

### Cut into beat 1 (water, 2.6 s, begins 1.8 s before second 0)
| s of the cut | What |
|---|---|
| 0–.95 | a front runs from below to the top, slightly to the right, slow at first; torn by ±.1 of the height, foam on its lip |
| .5–1.7 | the water gets murky: dark teal, lighter sea green on the swells, covering up to 72 % of the picture |
| .94–1.14 | under it the pictures are exchanged |
| 1.04–2.24 | the water line falls again, uneven from column to column by ±.3 of the height |
| 1.1–2.5 | on the cleared picture: threads of water (7 and 13 per height), sliding drops with a trail (11), standing beads in three sizes (17, 38, 84); they dry one by one |

The film of water shifts the print by its slope and blurs it, by a third of the height at most; a drop shifts it by up to a fifth, so it shows the print upside down. Both numbers are limits in the code, not measured in the picture.

### Sound
| When | What | Level |
|---|---|---|
| frame closes | two short high notes | .8, in the ride .35 |
| flight at 15 % of the way | whoosh | .7 |
| a sheet fills the frame | pop, a little higher each time | .6, in the ride .3 |
| beat 4, .3 s | rising tone | .8 |

Block, wheels and paper make no sound of their own.
