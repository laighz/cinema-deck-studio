# Notes on `chain`

- Start: `asphalt-n.jpg`, `flaked-n.jpg`, `rust-n.jpg` were missing in `models/`, copied from `skill/cinema-deck/examples/bridges/models/`. Old frames: `work/old/`.

## Script (first)

- New script: golden evening, blue hour, morning of today; no people; `## Life` with 10 rows. `script.mjs check`: 0 errors, 1 warning (nobody has read it with fresh eyes yet).
- `work/proj.py`: place in metres → percent of the picture for the three end lenses.

## Pass 1 and 2 (written in one go, since plan and mechanics existed)

- `scenes/chain.js` new: `kit.living` for air, sky, hours, houses, woods, river, smoke, lamps; old mechanics (chains, fall of the road, splashes, plate, torch, words) kept. Bars are now an own plate with a rounded rim (`halfGeo`), no photo textures any more: assets eyebar, flaked, rust, asphalt, pier are out.
- `work/go.sh dir beat:second …` builds and renders moments (SIZE=1920x1080 for full size).
- First frames: all three beats run on one world; 1.39 M triangles, 98 draw calls (too many) in beat 1.

## Pass 2 and 3, first round (after the coordinator's notes)

- `shore()` of `kit.living` can turn its sign over at a corner of its curve (three dark wedges stood in the river). `farOf` in the scene checks its neighbours; the kit itself is unchanged.
- Beat 1: key light from az -33 (nearly where the sun stands) instead of -64, fill `#7c93ea` 1.12: snow and roofs in blue shade, warm only on edges and left walls. Bars in silver paint (the bridge had aluminium paint), rust from the edges, bare ring round the pin.
- Rush hour: 20 cars queue in the right lane from the lens to the bank, seven of them on the seven pieces of road, four arrive during the beat. In beat 2 they go down with their piece (`onPiece`) and the water closes over them; nobody is shown. Behind the tower the queue stands. A second street with eleven cars runs along the quay and goes on after the fall.
- Beat 3: hills of the left bank lower (12 + 27 l instead of 30 + 52 l), lens aimed 0.22 m higher per 10 m, words end at y 44 instead of 49, clouds below the source line; village visible; plate with own rust; torch pool with a clear edge.

## Pass 3, second round

- `kit.living` lump stands above its own zero (stones floated): boulders are now a jittered icosahedron. The kit's models remember a tint by its colour OBJECT: changing the object later does nothing, so lamps and torch use a fixed list of colours (`STEP`, `litAt`). The lamp file has its own emission (`mEmiC` set to 0).
- `fuse(set)`: the plain-coloured parts of a library object as one mesh, colour in the corners. Pickup 22 meshes to 2, tug 19 to 2: about 40 draw calls less. Reusable.
- Ground bounce of the day was meadow green and made the undersides of the truss lime; now `#7c8f98` (water below).
- Bars: striped paint under orange light looked like wood. Now metallic grey paint (metal .62, mirrors the sky), key light less orange (`#ffb67e` 4.0).
- Snow that lay on the road floats round the wreck (98 crusts), gulls circle low in front of the tug and rise after the blow.

## Pass 4, first of the two last rounds

- Beat 1: bars in dark steel (base .065 to .315, metal .38), sun line with a limit and weaker beyond 12 m, so the chain at the upper right is no longer white; hangers and road beams in lighter paint; woods on the far hill at the left; boulders with corners.
- Beat 2: broad strokes of afterglow on the river (`uAfterK`, `uAfter`, `uBlue`, put into the river's shader in the scene), light of the road lamps on everything low near the tear, the last piece of road (index 6) swings down and stays hanging from the tear with its wheel tracks, pieces 5, 4 and 3 lie below it in a line.
- Beat 3: pier as a tapered wall with an arch, coping and base instead of an H.

## Pass 4 and 5, last round

- Beat 1 and 2: the snow on a bar belongs to its own upper edge (it filled the whole side when the torn bar turned over); the torn bar is dull (`rough .86, metal 0`, sun line .22), so it no longer flares white at .8 s.
- Beat 2: snow slides off the pieces of road that stand steep; asphalt with a yellow centre line, pale edge lines and joints shows, so the wreck and the hanging piece read as road. Lamp glow only near the tear (z > -75), so the boulders of the bank stay in the shade.
- Beat 3: the tow is 10 m farther left, the lens flies past the tug instead of through its mast. The masthead light of the tug hung in the air (its pole is thinner than a pixel): its corners are moved into the hull. The lorry has a painted band instead of a blank white side.
- The change of the year goes by light during the flight (.6 to 2.6 s of beat 3), no cut, no black.

### Fewer triangles

| | picture | shadow | mirror | sum | draw calls in the picture |
|---|---|---|---|---|---|
| before, beat 1 | 1,604,000 | 502,000 | 1,411,000 | 3,517,000 | 64 |
| beat 1 | 1,116,000 | 346,000 | 785,000 | 2,248,000 | 72 |
| beat 2 | 1,170,000 | 346,000 | 837,000 | 2,354,000 | 73 |
| beat 3 | 691,000 | 48,000 | 554,000 | 1,293,000 | 53 |

Measured with `work/passes.mjs` (counts the draw calls of one frame). Between the end frames before and after, .1 to .6 % of the pixels differ by more than 40 of 255.

- `tallest(thing, ...eyes)`: how high a copy stands at most in a picture of 1080 lines while the lens goes its way (sampled every .1 s, windows up to 2:1). 0: never seen, not planted. Under 25 pixels: `lump` (60 triangles). Up to 42: the small crown (372). Only above that the rich one (1,296).
- The right bank is planted twice: for the evening (its trees are small there) and for the flight from 1.3 s of beat 3 on, which comes close to them. Only one of the two is drawn. Copies are sorted by the beat that needs them first, `count` follows the beat.
- `coarse(set, cell)`: a library object with fewer faces: corners in one cell become one, folded and double faces go. For the 35 cars on the second bridge and on the quay, which stand 15 pixels high.
- Cars and road lamps are left out of the mirror; far cars cast no shadow.

### A trap in the kit

`kit.living.copies` writes the colours of the copies into the geometry it is given. Two sets with the same geometry overwrite each other: the woods of the right bank had read the colours of the left one, and past their end. Give every set `geometry.clone()`. The kit itself is unchanged; other scenes may have the same fault.
- `kit.living.houses` picks light and colour of a window with a hash of the interpolated normal `ln`. It wobbles in its last digits, so single windows fall into dots and crackle. The scene rounds `ln` in its copy of the shader; the kit has the fault still.

## Last round (two blind critics)

Backup of the state before it: `work/chain-before-13.js`; edits: `work/patch13.py`, `work/patch14.py`.

- Beat 3, light: the pool is no disc any more but a curve over the angle (`torchOn`, `uKeyK` = strength, width of the core, width of the skirt, spill): hot gauss core, soft skirt, a faint ring of the reflector. A third of it is white, so blue paint does not turn it cyan. Every rivet throws a short shadow away from the torch (`rivD`, distance to the nearest rivet, asked three times along the light).
- Beat 3, plate: `sheet(NI, NJ)` is a rolled sheet 3 cm thick on a smaller packing plate, square below, tapered above, dished, one corner bent out (`bendAt`; the rivets follow it). Worn bright edge, rust in flakes, streaks, scratches. The 107 far plates use the same shape with a 4 × 4 grid.
- Beat 3, pier: `stoned(material)` puts courses of stone (92 cm, unequal lengths), streaks under the coping, a dark wet foot and shade under the arch into the kit's material by exact replacement; it throws when the kit's shader changes. Rim light .55 to .14, that was the glow.
- Beat 3, the blue thing at the edge was a lorry in the lane beside the lens. Lorries now drive in the far lane only.
- Beat 3, words: block 12 to 20 px higher, source line in white and medium weight, scrim 1 instead of .3 in this beat. Price: the sky at the upper left is a deeper blue, the mean of the picture fell from .509 to .450.
- Beat 2: edges of the pieces more ragged, broken concrete with an asphalt layer on top, cracks, some snow left, 117 steel bars (`wires`, `pull(t)`), straight and hidden until their piece breaks off, then bent. Floes are bodies with a dark wet rim, a step and snow on top (`floeGeo`).
- Beat 1: the cut-off pickup is gone (its piece lies half below the picture, there is no place where it stands whole). 19 cars queue, 6 fall. Houses: window frames, crossbars, sills with snow, shade under the eaves, corner boards, warm light of the lane at the foot of the walls.

## The five heaviest parts (triangles in the picture, end of the beat, `work/weigh.mjs`)

| beat 1 | | beat 2 | | beat 3 | |
|---|---|---|---|---|---|
| woods | 458,532 | woods | 508,808 | woods | 355,084 |
| queue | 171,581 | queue | 171,581 | hills | 54,017 |
| front chain with its snow | 108,032 | front chain with its snow | 108,032 | second bridge | 52,928 |
| hills | 54,017 | hills | 54,017 | cars | 50,572 |
| second bridge | 52,928 | second bridge | 52,928 | tow | 35,852 |
| **all, picture / shadow / mirror** | 1,130,879 / 362,865 / 741,574 | | 1,193,013 / 362,865 / 802,168 | | 643,292 / 58,800 / 505,600 |

The frame rate on a real graphics card is not measured; the machine here has none.

Draw calls in the picture (`work/passes.mjs`): 73 / 74 / 52.

## Checks of the state handed over (output in `work/check/`)

- `script.mjs check`: 0 errors, 1 warning (nobody has read the script with fresh eyes; the gap test needs somebody else).
- `test.mjs`: passed. `motion.mjs`: peaks .458 / .648 / .786, rest .024 / .024 / .031, main action over after 2.5 / 4.3 / 3.8 s, 30 effects, every large movement has its sound. `--flicker`: nothing crackles (1.15, .24, 1.05 %); the two spots it names are glitter and wake on the water, looked at in full size.
- `metrics.mjs`: no misses; mean .452 / .227 / .450.
- `script.mjs compare`: 79 differences. Most are colours and names that cover more than planned (village and left bank run under other names). "beat 3, cars not seen": the traffic runs by its own clock, a car passes behind the lattice at 5 to 5.5 s, the end frame falls into a gap. The dark block at the right edge at 3.0 s is the pier the lens flies past.

## Weak spots, worst first

1. Beat 3: between two cars the bridge stands empty, also in the end frame. The lens is lower than the road, so only what is near or tall shows above the chord.
2. Beat 3: the sky at the upper left is a deep blue since the scrim holds the source line; brighter would be softer, but costs contrast.
3. Beat 2, 1.1 to 1.7 s: the torn ends of the bar pass close to the lens and look brown and plain, a little like wood.
4. Beat 3: the rowing boats at the landing are thin blue-white stripes from this distance.
5. Beat 2: the cracks in the road are drawn lines, the last piece hangs as a dark board in the end frame.
6. Frame rate on a real graphics card: not measured.

## Decided or guessed here

- Cars fall with the road (6), nobody is shown. The old script had forbidden it.
- Proportions and paint of the bars, places of town, tow and second bridge are guessed, not taken from a plan of the real bridge.
