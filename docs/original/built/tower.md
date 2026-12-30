# How tower is built

**The trick:** light that grazes the paper, and one number that rules the weather. The sun stands 72° off the face of the wall, so a lean of 5° changes its brightness by a quarter. Sky, light, haze and the bend of the earth are not timed: they follow the height of the lens, so no change is noticed as an effect.

Read in the code unless marked: the table near the end is rendered, *(suspected)* is a guess.

## Drawing order

| Step | What | Size | Hands on |
|---|---|---|---|
| once | cube of noise 96³, tile of noise 512² with four fields | – | clouds, ripples, patches, fibre |
| 1 | wall, line, person, birds upside down; only under 160 m | half | picture for the wet ground |
| 2 | clouds **behind** the plane of the wall, marched | half | colour and what shines through |
| 3 | clouds **in front of** that plane | half | the same, for step 6 |
| 4 | sky, hills, wet ground, three mist veils, clouds of step 2 | full | background |
| 5 | 47 sheets, letters, line, discs, ball, person, birds, streaks | full, 4 samples | picture with depth |
| 6 | blur along the lens's motion (11 samples), two veils in front, clouds of step 3 over everything | full | picture |
| 7 | glow .3 from 1.6, exposure .80 to .88, film curve, contrast 1.10 (day 1.05), corners .1, grain .022 | full | screen, then words |

## Surfaces

### Paper, 53 × 30 m a sheet (40 % of the picture in beat 1)

| Layer, coarse to fine | Size | Strength | Follows |
|---|---|---|---|
| bulge of the body | whole sheet, up to 1.1 m deep | three slow waves | number of the sheet; **zero at both folds**, so neighbours stay joined |
| gust | the same waves | 7 cm at rest, 34 cm in a gust every 8 s, 60 cm while a sheet opens | runs **down** the wall (the script says up; the code says down) |
| **shade bands**, in the normal only | 55 m, bent by a second wave, plus 23 m diagonal | lean of 4.9° and 2.9°, towards the sun only | other phase on every sheet, drifts once in 28 s; 45 % on the printed sheet |
| roll at the fold | 3.5 m on both sides | lean of 6°, opposite ways | distance to the fold: below darker, above lighter |
| fold | .8 m soft shade 10 %, line of 10 cm that halves the colour | | the same |
| tone, patches of light | a sheet; 114 m and 57 m | 5.5 %; 7 and 4 % | number; place and time |
| fibre | tiles of 4.8 and 32 m | ± 5 % | fades 10 to 160 m from the lens |

- **Print.** Ruled lines 4 cm wide every 7 m, every fourth 10 cm; blue-grey, because ink takes more red than blue. Thinner than a pixel, a line stays one pixel wide and gets paler by the same factor.
- **Light through** the sheet is 40 % of the sun when it hits the far side: grey and flat, print at 18 %.
- **Foot:** 16 % darker, gone at 8 m.
- **The red line on it.** No shadow map. A strip of 8,192 values tells every point of the paper where the line runs at its height. The distance to it gives a shadow away from the sun (85 %), 12 % contact dark on both sides, and a breath of red on the sunny side, gone after 1.3 m. The line is half a pipe, .36 as high as wide, never under 3 pixels.

### Wet ground (30 % of beat 1)
Ripples of 22 m (lean 1.7°) and 4.3 m (.9°). A mirror, 20 % from above, near 100 % grazing: computed sky and upside-down picture, shaken **4.5 times more upright than sideways**, averaged over five points one above the other, wider with distance. Under it dark teal or grey-brown, dry patches of 70 m. On top salt ridges: borders of irregular cells of 4.6 m, 5 to 20 cm wide, gone at 240 m.

### Cloud deck, 150 to 272 m (45 % of beat 3, 60 % of beat 4)

| Part of the shape | Size | What it does |
|---|---|---|
| map of regions | 3.4 km | where the deck closes; how high its tops go, 34 to 100 % |
| profile | over the height | thickens within the lowest 16 %, thins from 35 % up: flat floor, soft heads |
| lumps | 980 × 620 m | round cells, cut off by a threshold |
| bites | 210 and 64 m | eaten out of the **thin** places only |
| tatters | 96 and 37 m | only within 170 m of the lens, density × .1 to × 3 |

- **Light in it.** Every step looks three times towards the sun, 11, 38 and 110 m away. What lies there darkens at a fast rate (85 %) and a slow one (15 %): dark bellies, never black. Fill from the sky .45 at the floor, 1.15 at the top.
- **Placed by hand.** Around the wall the cover is raised (190 m) while the lens passes, and lowered later so that its foot shows from above.
- In beat 3 the deck fades between 2.3 and 5.2 km; the 16 km of the script hold for beat 4 only.

### Sky
Three colours by height: horizon (falls off within 6°), middle (18°), zenith; the lower two once towards the sun, once away from it. Three sets: evening up to 110 m (dull rose, orange four times as bright), day from 300 m, space from 420 to 1,240 m (black but for a band of 1°).

## Bodies and copies
47 times one sheet of 40 × 10 cells, folded like a map (88°), each beginning where the one below ends. Opening is driven by **the tip of the line**, not the clock: 3 to 5 sheets ahead of it, overshooting by 8 %. 

## Light and air

| | Under the deck | Inside | Above |
|---|---|---|---|
| sun on the paper | warm (2.8 : 1.6 : .9) | 12 % of it | whiter, stronger (3.9 : 3.3 : 2.7) |
| fill from above | grey-blue | one pale grey from **all** sides | blue, later dark blue |
| fill from below | neutral grey | the same | light grey: clouds shine back |

The sun on things falls between 120 and 162 m and returns between 246 and 278 m; the sky changes from 110 to 300 m, while grey stands before it.

**Haze:** a thick part that halves every 10 m of height, a thin even one (1 / e after 18 km). Its colour is the sky at the horizon in the direction of the look. Five upright veils of moving noise stand between the depths.

**The earth.** All heights are measured above a bowl whose radius shrinks from 1,600 km (lens at 260 m) to 28 km (at 1,260 m), evenly in the logarithm, while the lens looks up. The horizon then lies 18° lower. With the sun 6.6° high the border of night runs through the picture and makes the dark half for the words.

## Lens and time
- One clock of 21 s through beats 2 to 4 moves the tip; the lens hangs on the tip's height of .22 s ago; its height sets the weather; the tip opens the sheets.
- 13 stations, resting only at the ends of beats. Angle 31° → 66° → 45° → 76°. Beat 1 backs off evenly in the logarithm.
- Shutter .55 of a frame; slow waves of 23 to 50 s on the lens.

## Sound
Wind of three bands of filtered noise, brighter with height, thin in space; a rush follows the speed of the lens; under it ten string voices that seem to rise for ever. A rustle for every second sheet, a rising tone just before the clouds end. All hang on the height of the tip.

## What it costs, and how it stays cheap
Clouds at half size, 30 steps a pixel below, 46 above, longer with distance, ending at 1 % of light left. No real shadows. The mirror only while one can see it. 61,712 triangles at most.

## Take away and look
Seven renders, 960 × 540. Share = pixels changed by more than 12 of 255, highest moment, for both terms of a render together.

| Switched off | What happened | Carries? |
|---|---|---|
| Shade bands | sheets are flat white cut-outs, no size, no material; only 6 % of the pixels changed | **yes, the paper hangs on it** |
| Bulge of the body | straight outline, dead straight line; still paper | outline only |
| Fibre, patches, tone per sheet | not seen at this size (0 to 1 %) | no |
| Three looks to the sun in the cloud | one beige from below, flat jigsaw pieces from above (25 %) | **yes** |
| Bites in the cloud | from above nearly the same, rims a little rounder | little |
| Clouds in front of the wall | hard cut along the wall, blue sky beside grey paper: the change of light stands naked (49 %) | **yes** |
| Raised cover round the wall | the lens flies through a gap, no cloud at all (55 %) | **yes** |
| Tatters, uneven tops | an even grey wall inside; above, one milky mass without islands (45 %) | **yes** |
| Light on the paper fixed to evening | cream wall inside grey cloud and in space, pasted in (62 %) | **yes** |
| Shrinking earth | no horizon, no night, an ordinary aerial view (60 %) | **yes** |
| Night side | left half as bright as the right, no ground for words (48 %) | yes |
| Ground haze by height | nothing (1 %): the veils do it | no |
| Mist veils | the person jumps forward as a black cut-out, the ground is crisp to its foot (3 %) | for depth |
| Salt ridges | foreground a smooth mirror without size (1 %) | for size |

## Techniques to take over

**1. Raking light makes the material.**
*When:* "A white rectangle, not paper."
*How:* 1. Put the sun 70° or more off the face. 2. Tilt the normal, not the body, in slow waves: one per sheet, a second 2.3 times as narrow, diagonal. 3. Lean 3 to 5°, towards the sun only. 4. New phase on every piece. 5. Let them drift, once in half a minute. 6. A counter-lean at both sides of each fold. Fibre comes last, for close views.
*Without it:* flat cut-outs, however fine the grain.
*Kit:* missing: `kind: 'paper'` has fibre and light through it, `kit.prints` a curl, neither has slow bands. `kit.shader` can carry them.

**2. Hide the change of light in something that stands there.**
*When:* "Suddenly it is day."
*How:* 1. Make sun, fill, sky and haze functions of the place of the lens. 2. Put their change into a stretch where cloud, smoke or a tunnel covers the view. 3. Inside, one grey light from all sides. 4. Draw the cover twice, behind and in front of the hero. 5. Thicken it by hand where the lens passes.
*Without it:* two skies in one picture.
*Kit:* missing. `kit.clouds` can be flown through, but no cloud ever stands before the hero, and light by height you write yourself.

**3. Clouds with floor, islands and bellies.**
*When:* "Cotton wool", "grey soup".
*How:* 1. A coarse map says where the deck closes and how high its tops go. 2. Flat floor, soft heads. 3. Bite only into thin places. 4. Look three times to the sun, at 1/10, 1/3 and all of the thickness, with a fast and a slow darkening. 5. Within 1.5 thicknesses of the lens multiply by tatters.
*Without it:* a jigsaw from above, an even wall inside.
*Kit:* `kit.clouds` does half of it: floor, bites, two looks to the sun; own top heights and tatters at the lens missing.

**4. A small planet.**
*When:* "High up, but it looks like a map."
*How:* 1. Measure all heights above a ball. 2. Shrink its radius some fifty times, in the logarithm. 3. Do it while the lens looks up or into cloud. 4. Keep the sun 5 to 8° high: night comes into the picture by itself. 5. Put the words there.
*Without it:* endless plain, bright ground under the words.
*Kit:* the world `planet` does half of it: a computed globe. A ground of bodies or `kit.clouds` that bends is missing.

**5. A shadow from a formula.**
*When:* "The line floats on the paper."
*How:* 1. Store where the thing runs. 2. Every point of the ground asks for its distance to it. 3. Shadow on the far side of the sun, sharp near, soft away. 4. Narrow contact dark on both sides. 5. A breath of its colour on the lit side.
*Without it (suspected):* a sticker on the sheet.
*Kit:* `kit.shadows` and `kit.ao` do half of it: colour thrown back missing.

**6. Wet ground.**
*When:* "Black glass."
*How:* 1. Mirror the scene at half size. 2. Shake it 4 to 5 times more upright than sideways. 3. Average points one above the other, more with distance. 4. Break it by dry patches and ridges of a known size. 5. Mist veils between the depths.
*Without it:* no size in the foreground, people like stickers.
*Kit:* `kit.mirror` with `kit.waves` does half of it: ridges and veils missing.
