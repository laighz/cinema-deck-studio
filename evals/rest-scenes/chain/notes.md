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
