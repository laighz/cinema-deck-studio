# How office is built

Read in the code unless a line says seen (in the film) or measured. Units: 1920 × 1080.

**The trick:** thirteen seconds of real ugliness, exact down to the default grey, and then one word in ten printing styles that share nothing except a blue selection frame. The frame never rests and never leaves, so ten cuts read as one hand at work.

## Drawing order

| Step | What | Size of its picture | Hands on |
|---|---|---|---|
| 1 | the sheet: white, checkerboard change, bar, page number | full, straight to the screen | – |
| 2 | dull chart, drawn once on a canvas of double resolution | own picture, 2 × | lies on 1, cut at the same checkerboard |
| 3 | bent line while it is pulled | full, edge by distance | on 2 |
| 4 | from 9.1 s: the current word picture | full; the two with bodies at ¾ | A |
| 5 | during a change: the next one too | same | B |
| 6 | both through a moving mask | full | screen |
| 7 | word picture 10: 7,000 sheets, 4 samples per pixel, half-float light, a little glow | full | screen |
| 8 | words, cursor, selection frame | full, on top | – |

No grade except in the word pictures 8 to 10: elsewhere a colour in the plan is the colour on the screen. No grain, no corners.

## Surfaces

**The template sheet.** Pure white. System sans in black, 96 then 80, a second line in 44 grey. Bullets 46 in a black that is not quite black, 108 apart. Lower bar: 22 of a tired blue, 3 of nothing, a line of 5 in a paler blue. Nothing is centred well, nothing is wrong either. That accuracy is the joke.

**The dull chart.** Every default left in: hairlines in light grey, labels of 20 (too small for a room), title of 30, a legend with the default name of a data row, a line of 5 with round caps. Drawn at double size and shrunk: this alone makes it look like a real program and not like a sketch.

**Ground of the ten word pictures.** One flat colour each, chosen so neighbours clash in temperature: white, cold light grey, pale blue, full yellow, mint, ultramarine, pink, orange, blurred pastel sky, dusk blue. No two in a row share brightness and hue. Text in a dark tone of the same family (navy on pale blue, black-green on mint, wine on pink), rarely black.

**Bodies out of type (number 8).** The word is turned into an exact picture of distances to its edge, 768 × 192 dots. A ray walks through a block of that shape in at most 90 steps. It lies on the ground like a town, seen through a long lens (32°) from 60° above and from the lower left. The height runs along the word in a slow wave, from a third to one and a half times the height of a capital; the tops slope with it. That is why every letter seems to stand at its own angle, though none is turned. Tops cream, sides deep orange-red, ground orange, a warm sun 43° high, a soft shadow as long as the block is high, tinted red-brown, not grey.

**Liquid metal (number 9).** Height from the same distances: it rises like a quarter circle over the outer 75 units and is flat behind them, disturbed by slow noise of 5 to 8 units. It mirrors an invented sky of soft bands (peach, cream, blue, night blue) plus one thin bright line. The ground is a blurred sky of the same hues. It is darkest, about half as bright, exactly where it touches the letter, and recovers over 100 units, more to the lower right. The letter's outermost 10 units are half see-through, so this dark shows as a seam. A rebuild had no weight until it drew such a seam itself (6 units, half as bright). What says "metal" is that blue and peach change sides wherever a stroke turns.

**The sheets (number 10).** White paper, lit warm on one side and blue in the shade, in front of a plain blue ramp. At rest a sheet is turned by up to 26° round each axis and swings by 29° round the upright one. Single sheets go nearly black-blue when turned away (seen), which gives a word made of paper its sparkle: nobody picks them, the light does.

**The final chart.** White to the edges, three hairlines in a cold very light grey, one axis a step darker, labels 28 to 31 in a middle grey, heading 54 in a light wide face, letter spacing −.6, in a blue-black. One red line of 9 and four dots of 19. The name stands at its dot, no legend, no box. More than half of the sheet is empty.

## Bodies and copies

- *Construction lines* (picture 1): 13 upright, 8 lying, 1.5 thick, almost invisible grey; they grow from the middle outwards, .02 s apart. Two seconds before the first poster they say that somebody designs here.
- *Rings* (7): ten circles, 480 letters, neighbours against each other, two colours. The number per circle is chosen so that the letters always stand 75 apart; the word simply runs on into the next ring. The inner rings turn faster.
- *Wall of words* (6): 19 lines of 46, sliding against each other, size swinging by ±35 % in a wave from the middle, with a soft hole round the big word.
- *Blocks* (5): 60 in three rows of different speed; time cut to 14 steps a second, letters hop in steps of 26, each a little after its neighbour.
- *Paper*: 7,000 sheets. Each has a place on the word (drawn by lot from the letters' area), a start far away, its own spiral and delay. For the burst the same delays are used again: slow start, past the lens, three times as large. The page that comes out of the middle grows from 13 to 94 % of the frame in .6 s and takes another .4 s for the rest. Light alone makes some white and some dark.

## Light and air

None for 18 s, on purpose. Then two pictures with a sun from the upper left and one, the metal, with a sky. Shade is always coloured: red-brown on orange, violet-blue on the pastel, steel blue on the paper.

## Lens and time

One clock, 25.8 s, with a script of jumps. Lengths of the ten pictures: 1.9, 1.35, 1.25, 1.1, 1.05, 1.05, 1.05, 1.25, 1.5, 2.6 s. It gets faster, stays fast for three, then slows for the two with bodies.

Every change has a mask of its own: slanted edge, circle, nine lying strips that open from their middle and so run in as nine long points, nine upright strips from alternate sides, coarse pixels from the middle with a lot at the border, five rays, wavy edge, hole with a ring ahead of it, circle, slant. One formula each: a number per pixel says at which moment it changes. That number is a distance, an angle or a place in a strip. A change lasts .62 s at most, or 46 % of the picture, slow at both ends (third power). Both pictures keep running under it.

**Typing:** deletes 12 a second, types 17; the second time 34 and 20. Then .5 to 1.5 s of standing. Bullets vanish .13 s apart from the top.

**The selection frame** jumps to the box of the next word in .34 s and overshoots by a twentieth. While the word is there it breathes by 3 units, about once a second. For a line that is typed the box is the measured width plus 24; for the pictures it was set by hand. When it appears, the box is there at once and only line and handles grow, 13 % too far. On the blue picture it turns white. Line 2.4, eight round handles, one more on a stalk.

## Sound

A key click per letter, never the same twice. Deletions climb by 4 % per bullet. Frame jumps climb by 7 % per picture, so ten cuts make a scale. A pop per picture, from number 8 on a deep hit, a shimmer on the last sheet. Under it a dull room with mains hum. When the slide begins to act, the hum does not stop: it glides within about two seconds from 100 to 110 Hz, a note of the music's own scale, and gets louder, so the noise of the room becomes the first bass note. Each jump of the tool plays a plucked figure: two notes at the first, one more each time, up to sixteen, and faster.

## What it costs, and how it stays cheap

Two pictures at most are drawn at once, and only for .6 s. The marched letters run at ¾ of the size. The distance picture is made once. The rest are flat fields and letter quads.

## Take away and look

Beat 3 at 12.1, 18.9 and 20 s.

| Switched off | What happened | Carries? |
|---|---|---|
| the colour in the shade of the block letters, grey of the same darkness instead | the shadow comes loose from the orange and lies there like a second object; the letters look pasted on. At once clip art | yes, most of all |
| tight spacing of the 400-unit word, 0 instead of −.055 | the word gets a tenth longer and falls apart into seven letters; it touches the disc instead of sitting in it | yes |
| the thin bright line in the mirrored sky of the metal letters | almost nothing: a few glints on the edges go. The metal is made by blue and peach changing sides along each stroke, and by the soft dark halo behind the word | little |

A fourth test (darker hairlines in the final chart) had no effect in the test deck, which draws its own chart there. The statement about the chart is therefore only read and seen, not tested.

## Techniques to take over

**1. One constant through all cuts.**

- *When:* "A row of effects, like a screen saver."
- *How:* 1. Pick a small tool, not a decoration: selection frame, cursor, ruler, pin. 2. It must touch every picture at the word or number that counts. 3. It jumps there in about a third of a second, overshoots by a twentieth. 4. It arrives *before* the change is over. 5. Same line and colour throughout; turn it only where it would vanish. 6. It moves by 2 or 3 units while waiting. 7. Take it away one picture before the end.
- *Without it:* the pictures are strangers.
- *Kit:* half of it: the template `montage` keeps one drawn line through all looks, `kit.frame` marks a thing in a 3D place. A tool with handles that jumps to the next word is missing.

**2. A mask per change, made from the next picture.**

- *When:* "Every cut is the same swipe."
- *How:* 1. List what the next picture is made of: disc, lines, pixels, rays. 2. Use this as the edge: write one number per pixel (distance, angle, place in the strip) that says when it changes. 3. Hard edge, one pixel soft, no fade. 4. Under half of the shorter picture's length. 5. Both keep moving. 6. Never two alike in a row.
- *Without it:* rhythm without surprise.
- *Kit:* missing: `montage` changes its looks from one frame to the next, without a mask.

**3. Speed up, hold, brake.**

- *When:* "It drags" or "it is one long rattle."
- *How:* 1. First picture the longest, about 1.9 s. 2. Shorten each by 10 to 30 % down to about 1 s. 3. Stay there for three. 4. Then lengthen by a fifth each. 5. Last one 2.5 times the shortest. 6. Then a still sheet for as long as the speaker likes.
- *Without it:* equal lengths, and the audience counts.
- *Kit:* `montage` does it for up to five looks (1.15, .8, .8 s, the last one stands). A longer row needs lengths by hand.

**4. Set type as if each poster had its own printer.**

- *When:* "Ten colours, one font: a theme picker."
- *How:* 1. Change face, size, case, spacing and place together. 2. Heavy grotesque: letter spacing −.035 at 170, −.055 at 400. 3. Serif italic: with double rules, thick outside, thin inside. 4. Condensed capitals: fill the sheet edge to edge, letters trade widths. 5. Pixel letters: time in steps, places on the pixel grid. 6. Size between 170 and 980, never a middle size.
- *Without it:* big words with air between the letters, and they look typed instead of set.
- *Kit:* `kit.type` does it (`fill`, `stepped`, `wall`, `rings`). Tight spacing by size is not a default.

**5. Text in the darkest tone of its ground.**

- *When:* "Harsh, like a warning sign", or "flat, like a web page".
- *How:* 1. One full ground colour. 2. Text: same hue family, very dark, still coloured. 3. One strong shape at most in a second hue. 4. Neighbouring pictures differ in brightness *and* temperature. 5. No grey.
- *Without it:* black on everything: ten slides, not ten prints.
- *Kit:* half of it: `kit.flat` has palettes with one ink for all colours.

**6. Shade that keeps the colour of its ground.**

- *When:* "The 3D letters look like clip art."
- *How:* 1. Low sun from one corner. 2. Shadow about as long as the block is high. 3. Shadow = ground colour, darker and a step towards red or blue, never mixed with black. 4. Sides a deeper hue than the top. 5. Soften the shadow with distance from the foot.
- *Without it:* grey dirt on orange.
- *Kit:* bodies in a stage get coloured shade; for type with a body: missing.

**7. The quiet chart after the storm.**

- *When:* "The chart looks like the program's default."
- *How:* 1. Three hairlines, barely visible. 2. Labels 28 or more, middle grey. 3. One line in one colour, 9 thick, all else grey. 4. Names at the points, no legend. 5. Scale so that the emptiness says something. 6. No movement at all after it arrives.
- *Without it:* put the legend and the tick grey back and it is the dull chart of the start: compare the two in this very scene.
- *Kit:* `kit.flat` lines, dots and print do it; the choice of the scale is the author's.
