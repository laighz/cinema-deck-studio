# How lamp is built

**The trick:** light decides, not objects. One small lamp makes mostly shadows; 52,000 points draw a land that is never shown; then the sun reaches worn rock through coloured air, while the shade stays blue.

*(m)* measured or computed, *(c)* read in the code, *(s)* suspected.

## Drawing order *(c)*

| Step | What | Size | Hands on |
|---|---|---|---|
| 1 | per lantern one round picture of distances, everything below the lamp in it | 1536², 1024² | shadows |
| 2 | garden: ground, 102,000 blades, stones, sheet, pole, moths | full, edges 4× | colour, distance |
| 3 | glow in the air | full | picture |
| 4 | valley: rock, floor, air, sky in one march, up to 116 steps | 40 % of width and height | step 5 |
| 5 | collecting over 16 slightly shifted frames, new share 2.5 to 16 % | full | picture |
| 6 | shafts: 24 steps toward the sun, blurred | quarter, added at 27 % | picture |
| 7 | 5,200 pools and 52,000 points, added, hidden by the distance picture | full | picture |
| 8 | 130 birds; glow, grade, words | full | screen |

A machine counts 46 to 50 steps in beats 2 and 3: most are repeats of steps 4 and 5 after a jump; live it is one per frame.

Garden (metres) and valley (kilometres) are two worlds. The valley fades in between 20 and 120 m of lens height, the garden out between 50 and 150 m.

## Surfaces

### Ground round the lamp (45 % of beat 1)
A plate of 44 m, ± 9 cm; dark earth (.030, .022, .014) to (.085, .066, .040) in clods of 6 cm, bump 3 cm; frost in patches of 33 cm, pale at half cover; glints of 2.4 mm. Nearly all of it lies in the shadow of the grass: half of the lower picture is below 5 % brightness *(m)*.

### Grass (35 % of beat 1)
- 76,000 + 26,000 blades of 10 triangles. **55 % of the first stand in 260 tufts** (spread 6 to 22 cm, leaning outward up to 40°), the rest loose, denser near the lamp.
- 4 to 9 mm wide, 12 to 38 cm high times a factor per tuft, tips bent 14 to 80°.
- Root dark olive (.13, .11, .05) × .45, tip straw or green × 1.25, frosted.
- Normal rounded across the blade, .55 of the light shines through. None grows in stones or sheet.

### Stones, sheet
Seven balls with lumps of 16, 10, 3.5 and 1.2 % of the radius, one side cut flat, × .72 in height, sunk; two greys (.045 to .135), lichen patches, frost on top, bump .7. Sheet 98 × 55 cm, white .8, .45 through, one corner up.

### Land at night (all of beat 2)

| Distance | Light on the ground |
|---|---|
| to 2.6 km | a pool of 14 m per lamp, with clods and soft shadow |
| beyond | a map of 128 × 256: density of the lamps, blurred over .2 and 1 km, and when their light arrives |
| on it | the *slope of this map* is the light direction over relief of 500, 160, 48 and 14 m: brown streaks |

About 1 % of blue lies on it.

### Rock (50 % of beat 3) *(c, in percent of an arch's height)*

| Layer | Size | What it does |
|---|---|---|
| 1 bent space | 2 % and .4 % | everything after it runs in soft waves |
| 2 base | fin with pointed opening, thick feet, round edges | no box, no ring |
| 3 joints | 18 % and 8 % | V creases between round bulges |
| 4 beds | 3.3 % thick, *noise pressed flat*, soft step | hard ones stand out |
| 5 flutes | noise stretched 10 : 1 upright, 3.5 % wide, four finer sizes at half strength each | runnels, **half as deep on soft beds** |
| 6 finest beds | .4 % | grain |
| 7 colour | same bent space, coarse noise as thick as the beds, fine one below | wide ramps: red-brown (.30, .125, .105), ochre (.72, .42, .27), cream (.86, .74, .60), violet-grey by a third noise |
| 8 snow | flatter than about 45° ± noise | lines on ledges |

Each size fades before it is smaller than a pixel. Our first rebuild had even stripes, hard edges, no relief.

**Light on it:** sun (1, .47, .20) × 11.5 with soft shadow. Shade blue from above (.06, .15, .43), blue-green from the far side, red-brown from below; at the border of light and shade an extra red (.9, .16, .10).

### Floor and sky (20 to 25 % each)
Snow in soft swells, steps with bare rock edges, the front out of the sun for the words. The sky is only air.

## Bodies and copies *(c)*
**52,000 lamps:** 46 % in 65 towns (radius .1 to .65 km, six in ten on a 75 m street grid); 24 % on slightly bent roads, 18 m scatter; 14 % in two rows along the river, none within 70 m of its line; 1,500 round the lantern; the rest thin. Few bright, many dim (power 3.2). 1.35 to 5.5 pixels; far ones lose at most 75 % and crowd into streets. Colour (1, .40, .10) to (1, .62, .28).

**Arches** repeat in the logarithm of distance: behind each stands a larger one, without end. **130 birds**, two triangles each, near-black, wing beat with pauses.

## Light and air
Lantern (1, .50, .175), flame 1.05 m up, fall-off with the square, end at 14 m, flicker 5 + 3.5 + 3 %. Its four rods take 72 % of the light, the foot leaves a dark spot, the roof cuts it above; all of it swings along. Glow = exact sum of 1 / distance² along the look × slow noise.

| Air of the valley | toward the sun | away |
|---|---|---|
| near | ultramarine (.02, .06, .20) | same |
| middle | rose (.43, .19, .28) | blue |
| far | apricot (.66, .31, .20) | blue-green (.205, .375, .395) |

Torn mist on the floor (3 % thick), banks at 1/4 and 6/10 of the height, nothing right before the lens. ACES; with the sun exposure goes .95 to .78, glow .75 to .42, contrast 1.06 to 1.22, vignette .35 to .22.

## Lens and time
- Beat 2 *multiplies* the height, 1.25 m to 2.5 km. The lamps come on as a wave by distance, flash at 3.2 times and settle.
- Beat 3: disc .2 to 3.2 s; the edge of sunlight sinks from the tops to the floor .4 to 7.6 s; sky and shade later, squared, .4 to 8 s; last quarter of the sun 5 to 11 s. The flight only slows.

## Sound
A glass note about every 2 s; murmur and soft choir with the lamps; wind rises with the height. Dawn: 16 voices from low to high over 8.6 s while a filter opens from 420 to 9,400 Hz, one bell; after 13.5 s down to 27 %.

## What it costs, and how it stays cheap
The valley is marched on 16 % of the pixels and collected over time; relief is computed only close to a surface.

## Take away and look
Rendered at 960 × 540.

| Switched off | What happened | Carries? |
|---|---|---|
| lantern shadows | black foreground turns into a lit brown carpet; middle brightness of the ground .05 to .24 | yes, most of beat 1 |
| tufts (all blades loose) | a mown lawn, empty foreground | yes |
| glow in the air | lamp cut out of black paper, far stones gone | half |
| colours of all things (one dark grey) | only the white sheet and the pale tips are missed | half |
| light through the blades | tufts a little darker (−9 %) | hardly |
| light of the lamps on the ground | end frame almost the same; near the lens the points float | early beat 2 only |
| relief of the rock | same colours on a smooth pipe | yes, most of beat 3 |
| coloured shade (grey instead) | blue 48 to 25 % of the lower picture; snow like wet cement | yes |
| three colours of air (one instead) | turquoise gone; sky, mist and far rock one sand colour | yes |
| bent space | far arches look machine-made, the near one hardly changes | half |
| mist and banks | crisp rock, arches close together like a model | half |
| bands of colour, relief kept | still worn rock, a little plainer | hardly |
| snow on ledges, red seam | the same picture | no |

## Techniques to take over
**1. Worn, not striped.** *When:* "striped cake", "built from blocks". *How:* (1) bend the space by 2 % of the height and compute everything in there. (2) Relief carries, colour comes last: the test is a rock in one colour. (3) Beds from noise pressed flat, 3 to 4 % thick, no two alike, soft steps: hard ones out, soft ones in. (4) Joints as creases between round bulges, 8 and 18 %. (5) Upright runnels, stretched 10 : 1, four sizes, half as deep in soft beds. (6) Colour in wide ramps, bands as thick as the beds. (7) Drop each size before it is smaller than a pixel. *Without:* wallpaper on a pipe. *Kit:* the template `traced` does it, for walls and towers; arches are missing.

**2. A lamp is made of shadows.** *When:* "the night is evenly brown". *How:* (1) one lamp about 1 m above the ground, no other light. (2) Everything casts, every blade and stone, and the lamp's own rods, foot and roof. (3) Fall-off with the square, end after about 14 times its height. (4) Check: half of the ground in the picture stays below 5 % brightness. *Without:* a lit carpet. *Kit:* `traced` does it for computed ground; for bodies `kit.lamps` does half: no shadows.

**3. Coloured shade.** *When:* "the dark side is dead". *How:* no grey fill: blue from above, a second cool colour from the side away from the sun, red-brown from below. *Without:* cement. *Kit:* `traced` does it.

**4. Air that changes colour on the way.** *When:* "fog". *How:* three colours by distance (deep blue, rose, apricot), each with a cool twin away from the sun; torn mist on the floor and in two banks sets things apart; nothing before the lens. *Without:* one sand colour. *Kit:* `traced` does it.

**5. Grass in tufts.** *When:* "a carpet". *How:* half of the blades in tufts a hand wide, leaning outward; half loose; height per tuft; dark root, pale tip; none inside bodies. *Without:* a mown lawn. *Kit:* `kit.grass` does half: patches through `where`, no leaning tufts.

**6. A land drawn by lamps.** *When:* "glitter on black". *How:* (1) towns, half of them on a street grid, roads, two rows along a dark river, few strays. (2) Brightness by a steep power: few bright. (3) Never below 1.3 pixels, dim instead. (4) For the moments near the ground, a blurred map of the lamps lights it, its slope as light direction. *Kit:* missing.

**7. Dawn in the right order.** *When:* "somebody turned the brightness up". *How:* disc, then tops, then the edge of light sinking for 7 s, sky and shade last, grade along with it *(effect suspected)*. *Kit:* missing as a helper.

**8. Multiply the height.** *When:* "the climb is a lift". *How:* equal factors in equal times from 1 m to kilometres, one world handed to the next in the dark. *Kit:* missing as a helper.
