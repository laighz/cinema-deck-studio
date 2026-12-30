# How aim is built

Read in the code unless marked **measured** (frames, renders with a term switched off) or **suspected**.

**The trick:** in the hall one formula answers "does the sun reach this point?" for walls, floor, dust, haze and arrow. In the ride the unit of length is the gap between the two lines where the lens is: the lines stand still in the picture and the world shrinks through fifteen powers of ten.

## Drawing order

| Step | What | Size | Hands on |
|---|---|---|---|
| at load | Moon: height 2,048², then normals and hollows; Earth: land, cloud | own | read in the ride |
| hall 1 | room, sheet, bow, arrow, motes; four samples per pixel | full | picture, depth |
| hall 2 | haze, 16 steps along the ray, blurred, added | half | |
| ride 1 | sky and land; or stars, streaks, Earth, Moon, planets | full | depth cleared between |
| 3 | paper veil or cloud veil | full | |
| 4 | the two lines, the fan between them, glowing points | full | |
| 5 | smear from the vanishing point, 15 samples, only at speed | full | |
| 6 | glow, grade, words | six halvings | |

## Surfaces

### The light in the hall
Each point looks along the sun to the plane of the windows and asks for four things: arch (1.28 m wide, one every 2.3 m), bar (1.2 cm, every 52 cm), leaves (two drifting noises, 74 and 30 cm, leaving 22 to 100 %) and distance: the edge is 6 mm soft plus 8 mm per metre. Sun orange (1 : .74 : .45, strength 11), 18° high.
Shade has three colours with a direction: blue from the windows, cream from the paper wall, orange from the floor. Corners darken by half over 70 to 90 cm.

### Left wall (43 % of the first end frame)
Plaster: warm grey, two cloudy noises (60 and 11 cm, ±10 %), normal flat. Dark panels below 83 cm. The light makes the wall.

### Floor (29 %)
| Layer | Size | Strength |
|---|---|---|
| boards, rows shifted by chance | 12.5 cm × 2.4 m | tone .72 to 1.22 each |
| grain | 60 × 3 cm, then 11 cm × 7 mm | dark to light 1 : 2.2 |
| joint | 3 mm | minus 75 %, fades below a third of a pixel |
| tilt per board | a quarter of a degree | plus soft waves |
| mirror | | 4.5 % from above, two thirds at a flat angle |

**The mirror is no second picture.** The mirrored ray is cut with the box of the hall, and a cheap version of what hangs there is worked out: windows, sun arches, paper wall, sheet; edges soften 9 cm per metre. Tilted boards make the mirrored field step at each joint. (`rebuild-test.md` calls that ragged pale patch a fault. It is not.)

### Paper wall (8 %) and sheet (38 % at the end of beat 2)
Wall: own light 1.9, crossed fibres (4 × 11, 14 × 2.5 cm) ±18 %, brightest behind the sheet, moving shadows of branches, two lattices. Sheet: 64 × 36 mesh, thin rings, **always filled with its own soft light**. Hole 2 cm, torn, brown hem. A ring wave of 2 cm runs out at 1.1 m/s and dies within a second or two.

### Land at dawn
Mesh as a fan: 250 rings, each 4 to 5 % farther than the last, out to 340 km, 300 spokes over 190°.
- **Height:** twelve noises from 7.6 km down, each half as wide and .47 as high; the first five folded to crests, two more by half. Each is damped where the slope is already steep. Higher at the sides: a valley that leads the eye.
- **Normal:** the sum worked out again per pixel with its slope, not taken from the mesh.
- **Colour:** grass, rock from 6 to 30 % slope, woods, snow by height where it is not steep. Hardly any hue.
- **Light:** sun ahead at the right, 9° high; slopes lie in blue-grey shade, crests burn. Shadow: four looks towards the sun.
- **Air, twice:** haze in exactly the colour of the sky behind it (half at 35 km), and mist in the valley, 2.7 times thinner every 105 m, never above 94 %.

### Earth, Moon, sky
Moon: craters in seven sizes (each about half the last) with bowl and rim; dark plains with few. Shaded like dust: rim as bright as the middle. A trace of grey light at night, so the hit has a ground. Earth: baked map, live noise at coasts and clouds. Sky: a broad and a narrow star band with dark lanes; 11,000 points, half near the band.

## Bodies and copies
Bow: tube, 120 × 14, dark lacquer, light edges, wound grip. Arrow: 80 cm, 7 mm thick, bends 2 cm in flight. 1,500 motes of 1.6 to 4 mm. 520 streaks. Nine frames of posts and beams.

## Light and air
Haze steps crowd near the lens, each asks the window formula; brighter towards the sun. Motes ask it too: 3 % light in the shade, a flare in a beam; out of focus larger and paler, sharp at 3.6 m. Grade: film curve, contrast 1.1 (land 1.26), grain .035, corners .42 in the hall, .25 in space, glow .55.

## Lens and time
- **One curve drives the ride:** the logarithm of the distance, 16 keys in 14 s, at rest at Moon and star. Height, side, turn and angle (31 to 55°) have curves of their own.
- Streaks move by the logarithm, not by time: they stop when the lens rests. Their length, the smear and the wind follow its speed.
- The lens is the zero point, the bow always 57.3 gaps behind it, so no large number makes the picture tremble.
- Arrow: a tenth of the way in a rush, the rest nearly even, 10 m in 3 s.
- Two veils (paper .7 s, cloud 1 s) hide the change of worlds.
- Never still: lens, leaves, motes.

## Sound
Creak, a tone that rises with the pull and is gone with the shot; snap, whoosh, thud. Paper tears just before the wall. Wind follows the ride's speed.

## What it costs, and how it stays cheap
No shadow map, no second picture for the mirror: formulas of a box room. Haze at half size, one world at a time, craters baked.

## Take away and look

| Switched off | What happened | Carries? |
|---|---|---|
| *Hall:* haze in the beams | black corners, hard edges, a bare render | most |
| mirror of the floor | right half dead brown, hall loses its depth | yes |
| tilt per board | mirror edge ruler-straight: glass on wood | yes |
| leaves in the light | window patches even and sterile | a little |
| three-coloured shade; corner darkening; glow | slightly browner; the haze covers the rest | hardly |
| *Sheet:* its own light | grey-violet, the event has no stage | yes |
| *Land:* mist | a brown heap of earth, size gone | most |
| haze in sky colour | far ridge black against the sky | yes |
| shadow of the sun | dark band under the crest gone, busy wires | yes |
| damping on steep slopes; normals coarsened to 1 % of the distance | other mountains, not worse; nothing | not here |
| *Earth:* air at the rim | cut out with scissors | yes |
| fine noise in clouds | out of focus | yes |
| *Moon:* normals | a soft ball | yes |
| four finest crater sizes | nothing at 26 % of the width | no |
| its night light | a hole in the sky | yes |
| *Lines:* fan between them | two loose strokes, no angle | most |
| star band | black; half of all light gone | yes |
| least width in pixels | thin line dies towards its end | yes |

## Techniques to take over

**1. One question about the sun.**
*When:* "The sun patches look like stickers, the beams do not fit them."
*How:* 1. Describe the window as a formula: opening, bars, leaves. 2. From any point go along the sun to that wall and ask. 3. Edge softer by 8 mm per metre. 4. Ask it for walls, floor, things, dust. 5. March the air at half size, 16 steps, same question. 6. Let the haze lift the shade.
*Without it:* a clean, bare render.
*Kit:* `kit.stage({ pattern: [window, leaves] })` with `kit.beams` and `kit.dust` does it; an arch needs a formula of its own, motes out of focus are missing.

**2. A mirror that breaks at every joint.**
*When:* "The floor looks like glass or like plastic."
*How:* 1. Mirror 4 % from above, two thirds at a flat angle. 2. Tilt each board by a quarter of a degree. 3. Soften the mirrored edge with the length of the ray. 4. Less mirror in joints.
*Without it:* dead brown; without the tilt, a sheet of glass.
*Kit:* half: `kit.mirror` renders the picture and softens it with distance; its boards have no tilt of their own.

**3. Mist takes the ground, the crest keeps the sun.**
*When:* "My mountains look like a heap of earth."
*How:* 1. Sun ahead, 9° high. 2. Mist by height, half gone every 70 m, up to 94 %. 3. Far haze in the colour of the sky in the same direction. 4. Slopes dark, crest burning.
*Without it:* brown, near and small.
*Kit:* half: `kit.stage` has fog that thins with height and takes the sky's colour, but only one; a dense valley mist beside a thin far haze is missing.

**4. Ride by factors.**
*When:* "The way from the room to the stars is a blur."
*How:* 1. Pick a length that grows with the way and make it the unit. 2. Lens at zero, divide everything by it. 3. Move the logarithm, two rests. 4. Hang streaks, smear and wind on its speed. 5. Hide each change of world behind something you fly through, about 1 s.
*Without it:* **suspected:** trembling, and a zoom that crawls.
*Kit:* missing.

**5. A line that lives at every scale.**
*When:* "The line is a beam near by and gone far off."
*How:* 1. Work out its true width in pixels. 2. Hold it between 1.5 and 14. 3. Below that, paler instead of thinner. 4. Two glows counted in pixels.
*Without it:* it dies before its end.
*Kit:* missing; `kit.line` is a tube in metres.

**6. Fill the angle.**
*When:* "Two lines, and nobody sees the gap."
*How:* 1. One triangle from the common point. 2. Streaks by angle, all from that point. 3. 6 to 16 % bright, more at the edges. 4. Something faint behind it, never pure black.
*Without it:* two loose strokes.
*Kit:* missing.

**7. A moon of stone.**
*When:* "It is a grey ball."
*How:* 1. Craters in sizes that halve; three sizes do up to a quarter of the picture's width. 2. Old and shallow, few young and sharp. 3. Bake normals. 4. Rim as bright as the middle. 5. Light from the side, a trace at night.
*Without it:* a soft ball, or a hole in the sky.
*Kit:* missing.
