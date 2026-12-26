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
| next sheet | flat, a printed card with a white edge of 5 px | `kit.flat`, one `F.shader` per sheet with a `slot`; `F.flight` goes from slot to slot, from beat 4 on `endless` | 12 sheets, 6 of them drawn at once inside each other; sheet 13 is sheet 4 again | The hero. The next picture is seen before it is entered, so there is no cut and no surprise, only a way. Without it the scene is four slides. That one sees through to the third and fourth card says the claim before the words do | stays |
| red block | flat, a cut of paper with the grain of wood | drawn per pixel, turned around its lower corner | 1; 408 px square, orange and dark red streaks | Works by itself, on and on, two fields forward, two back. Without it sheet 1 is a title. The three paler fields show where it will land, so one waits for the fall | leaves by camera in beat 2 |
| fan | flat, a chart | `F.shader` (or `fan` of `F.poster`) | 26 blades in two blues, each 3.6°, so that a full circle would be 100; yellow band near the edge; red hub with a turning half disc | The share as an area that opens. One blade is one percent, so the number can be counted in the drawing | leaves by camera in beat 3 |
| single blade | flat, a chart | the same function with one blade | 1; red, 630 px long, 36 px wide at the top, a small turning disc at its foot | The value before. Same radius and same angle as one blade of the fan: the comparison needs no axis | leaves by camera in beat 3 |
| card fan | flat, cut paper | `cards` of `F.poster` | 5 cards, red, yellow, blue, cream, red, 11° apart, fixed at the lower right corner of the next sheet | Points at the next sheet and says that more of them follow. Without it the card lies there unconnected | leaves by camera in beat 3 |
| wheel diagram | flat, a diagram | `F.mesh`: wheels whose teeth really fit, crank and rod of fixed length | 24 and 12 teeth; black wheel with a cream and red disc, blue wheel with a yellow and red one | The ratio two to one as a fact one can check. The half discs make the speed visible, on plain wheels nobody sees it. The crank pushes the rail on which the next sheet waits | leaves by camera in beat 4 |
| rollers | flat, a drawing | seven discs with a turning half | 7; 94 px across, 117 px apart | Carry the next sheet, so that it belongs to the machine | leave by camera in beat 4 |
| selection frame | light | drawn per pixel on top of everything (`kit.shader`; `kit.frame` has crop marks only) | 1; blue line 2.4 px, eight round white handles 9 px in radius, a ninth on a stalk; springs from 26 to 5 px around the card | Says where it goes next, half a second before the lens leaves. In beat 4 it jumps to every new card and so gives the beat of the ride | stays |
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
No light, no air: ink on paper. Paper tooth and a wobble of 2 to 3 px at every edge are all the texture there is. Shadows are flat shapes, moved to the lower right by 13 to 20 px, in a dark colour of the sheet and not in grey. Lightest #f5f0e3 (cream), darkest #161412 (black), yellow #fdc212.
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
