# Notes: new parts of the kit (order docs/handoff/KIT-PARTS.md)

State of work: the private copy of the tools is `out/kit/fid/` (living.mjs, outdoor.mjs, runtime.mjs differ from skill/cinema-deck/assets/fidelity). It goes over to the real folder when a part is finished.
Switches: `out/kit/topic.json` → scenes.stopped.options.on, set with `python3 out/kit/set.py '{"air":true,"shade":true}'`. Picture: `out/kit/shot.sh name [scene] [size] [topic]` → `out/kit/pic/name.png`.
Default proof: model scene with the changed living.mjs, nothing switched on: picture identical byte for byte to the one before (base.png = base2.png).

## 1 and 2. Air that asks the sky, sun in rings: `weather(S, …)`
- What: one GLSL function for the sky (gradient of the kit + four rings, half gone at 24, 14, 7.5, 3 degrees). Every material of the scene, library bodies too, takes its air from it, 4 degrees above the horizon behind the thing. Clear up to 60 m, half of the air after 1300 m more.
- Measured (sky.py, saturation from the sun to the upper left corner). Target: .15 at 8 degrees, .38 at 14, .62 at 21, .69 from 23 on. Base: .06 at 7, .38 at 14, .57 at 20. First version: .02 at 7, .11 at 14, .29 at 20 and hue up to 253: grey violet. Now: .04 at 7, .35 at 14, .52 at 20, .60 at 24, .83 at the corner, hue 215 to 220.
- How strong: rings .03 / .07 / .86 / .80 (wide to narrow), fitted to that curve. Only the narrowest is cream, the others are pale blue: cream over deep blue turns grey violet. The two wide ones are almost nothing, the pale blue of the third does the work.
- The disc melts from .3 to 1.5 degrees into the first ring. Brightness across its edge: 245 at 1.1 degrees, 238 at 2.2 (3 %).
- Most air .5. A third, as the page says, left the hills at 3 to 7 km green cut-outs: the page's land ends at 150 m, ours at 7 km. Lens glow .07 → .012, bloom .34 → .2 above 1.3, exposure .90 → .95 (the lens glow had lit the meadow, without it the front got darker).
- Contrast (con.py, spread of brightness, base = 100): town 105, town above the road 123, woods below the bridge 118, near left bank 105.
- Cost: no triangles, no calls, software time 1662 ms against 1699 (within the noise).
- Better: yes. Clear front, hills behind keep form, blue corners, soft wide sun.

## 3. Shade of the whole land: `bake(S, …)`, `hold(S, …)`
- What: the land once from straight above (1536 dots a side), a walk towards the key light per dot, one texture that every material asks. Near the lens the live shadow map of kit.shadows stays.
- Better: yes. The feet of the woods stand on the ground, the trees throw shade on field and sand, the town gets depth. The town also got darker, part 5 takes that back.
- Baked shade for everything that stands still, no shadow map at all (p3all): not good near the lens. A picture from above knows lids, not rooms: the wall of the hut under its eaves is black, the meadow under the tree is one dark lake, path and flowers lose their light. On land from about 100 m on nobody sees a difference.
- What saves the same work with the same picture: `hold(S, …marks)`. The shadow map is drawn again only when the light has turned by a twentieth of a degree or a mark changes. Picture byte for byte the same (p1e = p3h), a standing frame saves 19 calls and 379 000 triangles in the 4096 map. While the hours run it draws every frame as before. Things that sway keep the shadow of the moment.
- Cost of a standing frame: base 148 calls, 3.14 M triangles in all passes; with air, shade and hold 129 calls, 2.76 M. Software time 1641 against 1699 ms.

## 4. Crowns of dabs: `crowns(S, …)`, `leaf(k, …)`
- What: a material for round bodies. Cell noise in the space of the crown (dab .066 to .12 of its height, never under three pixels), each dab tilts the surface, the rim is cut out between the dabs, foot at .35 of the light, blotches of 40 %. `leaf` gives one colour per tree: #26402a to #55622f, five to twelve in a hundred straw, two to three rust.
- First try too bright and too round (broccoli, half of the trees yellow): lit .62 → .36, dab .105 → .082, noise on the edge of the dabs, straw #7a7436 → #58562c.
- Better: yes for the woods on the left bank: single trees with their own colour instead of one dark mass. Equal on the far hills.
- Triangles: the 11-part crowns of the near half (`foliage` with 88 leaves) became `lump(3, 5)`.

## 5. Walls that stay cream: `walls(S, …)`
- What: houses() plus one weak warm light on every wall (.05 of the key) and one from the front right (.10), 30 % of the blue in the shade, windows under five pixels melt into their mean. `roofs: 0…1` turns the roofs off-white (0 in the model scene: the red roofs are its look).
- First try with light 1/.84/.62: walls the colour of peach. Now 1/.93/.80: cream.
- Better: yes. The town reads as houses, not as dark blocks between orange roofs. No triangles, no calls.

## 6. Water that tears a mirror: `torn(S, …)`
- What: river() with the same ships, shade, bed and bridge, but without the drawn pale strokes. The slope of the waves (four sizes of stroke, each at least a few pixels long) decides three things: which piece of the mirrored bank one sees, how much mirror and how much own teal, and whether the sun shines back. White comes only from there.
- The mirrored picture is smaller (.4 instead of .5 of the frame) and now holds the painted sky with its clouds. The sky counts half in its alpha, so the water can tell cloud from bank.
- How strong: slope about .15, .25 in gusts, a third of it near the shore; pull .16 of the picture's height up and down, 1/1.7 of that sideways; most mirror .8; white where the mirrored ray passes the sun within 5 degrees.
- Failures on the way: first version tore too far and too finely (town = orange grit), second one was milky blue (too much sky near the lens). Fewer small strokes with hard edges, pull .30 → .16, the body from deep #14505f to teal #3c9a98 instead of an even middle.
- Rays that leave the picture at the side are folded back into it. Before that they saw the sky: at dusk two red stripes stood at the right edge.
- Better: yes. Fields, houses and clouds lie upside down in it, teal like the target. Lost: the long, calm colour streaks under the town, and a little of the hard sparkle in the lane of the sun.
- Found on the way: `river` without `over` did not compile, because its default had no `glow()`. Fixed in living.mjs.

## Taken over from the chain builder: `eyes`, `tallest`, `byHeight`, `coarse`
- `tallest(place, …eyes)` as in chain.js. The list of lens places was built by hand there, now `eyes(lens, [from, to], step)` makes it from any function t → { at, to, fov }.
- New on top: `byHeight(places, [25, 42], …eyes)` sorts places into one list per size and drops what is never seen.
- `coarse(thing, cell)` as in chain.js, but it also takes a bare geometry, a mesh or a group, not only a set of kit.models.

## 7a. Rock wall: `crag(S, …)`
- What: a mesh of its own along a line of points. The relief (beds, two sizes of joints, upright runnels, blocks) is painted once at the start into a 2048 picture with mips: shape, bed, crease and block number come from the same bent space. The corners of the mesh read it once from the card, the material reads it for normal and colour. 170 × 63 corners, 21 000 triangles, one call.
- How strong, as parts of the height of the wall: big bays .34, beds 3.6 % thick and up to 6 % deep, large joints every 18 %, small ones every 8 %, runnels 1 %. Colours by bed: brown, ochre, pale, with violet-grey stains; moss only where a ledge looks up, in patches.
- Failures on the way: with 8.5 % deep beds everywhere it was a pile of pancakes. Half of the wall now has hardly any beds. Shade in the creases was black: normals are held back (slope / (1 + .26 slope)) and a weak warm light fills the shade, as on the walls of part 5. Runnels at the strength of the page (3.5 % wide, all five sizes) look like folds of cloth, 1 % is enough.
- Better: yes, against a slope of the land mesh, which can only smear upright rock. Weak: closer than about 40 m it is soft sandstone, not sharp rock. Where the line bends tighter than about 30 m the bays run into each other and leave dark holes.

## 7b. Snow and rock on the land: `BARE`, `bareTones(S, …)`
- What: GLSL for the material of a land. `rough()` breaks the face, `bare()` puts rock in level beds where it is steeper than about 50 degrees, and snow above a line that hangs lower on flat ground and runs down the gullies. The gully (0 to 1) comes from the shape: sum of the four neighbours minus four times the height.
- The coordinates have to lie on the face (x + .55 z, 1.4 y + …). With x and z alone every steep slope gets upright streaks.
- Better: yes (cv-nosnow.png beside cv-all.png). Ridges need two octaves and a warp of the ground plan, else one sees the grid of the noise as straight upright edges.

## 8. Mist on the water: `weather(S, { mist: { … } })`
- What: a layer in the air itself, so every body goes into it softly. Banks from two noises, sampled at four places of the ray, begins at 78 m, full at 210 m, height 13 m, .022 per metre, 85 % at most.
- The height has to be summed exactly. Sampled in steps it lay on the water as lines, with a dither it was grain in the trees.
- Better: yes (cv-nomist.png beside cv-all.png): the far bank steps back, the wall gets a foot. Without the option the shader has not one line more.

## 9. Conifers: `conifer(seed, …)`, `needles(S, …)`
- What: whorls of drawn branches (stem, twigs that point forward, needles), lower ones hang, upper ones rise, a dark core. One material for all three sizes: near 374 triangles, middle 96 (`rings: 11, cards: 5, bend: false`), far 32 (`far: true`, four skirts with a torn rim).
- Chosen by height in the picture with `byHeight(places, [45, 170], …eyes)`.
- Better: yes, the wood reads as firs at every distance and the border between the three sizes is not seen in the still picture. Not looked at in motion.

## The evening
- The new air asks the sky, and the sky of the evening is red at the horizon: hills and town turned dark red (e1.png). It has to look higher then. Row for `hours()`: `[S.ask, W4(60, .00075, .58, .21), W4(60, .00053, .42, .25)]` (clear, share per metre, most, sine of the height it looks at). With it the dusk is as violet as before (e1c.png beside b1.png), the night is equal.

## Cost (standing frame, end of beat 2, 960x540, software renderer)
| | calls | triangles, all passes | main picture | mirror | shadow map |
|---|---|---|---|---|---|
| model scene as approved | 148 | 3 135 674 | 2 267 033 | 489 358 | 379 026 |
| with parts 1 to 6 | 130 | 2 400 360 | 1 908 537 | 491 566 | 0 (hold) |
| cove | 50 | 685 689 | 344 386 | 341 186 | 0 (hold) |
- 359 000 triangles less in the main picture: crowns on `lump(3, 5)` instead of `foliage` with 88 leaves for the near half of the woods.
- Time in software, medians in turns: approved 2307, 2284, 2329 ms; all parts 1956, 2246, 2791 ms. The machine was shared, so this says no more than "no large difference". The 10 % limit is not proven: that needs `?bench` on a graphics card. The new parts save triangles and add work per pixel (sky in the air, cell noise in the crowns, clouds in the mirror).
- 1.9 million in the main picture is still above the budget of 1.2.
- While the hours run, `hold` draws the shadow map in every frame, as before.

## Cheaper `copies` and `foliage` (not changed, numbers from the end of beat 2, heights for 1080 lines)
| thing | triangles | what to do | saves in the main picture |
|---|---|---|---|
| trees on the west bank | 129 × 1376 = 177 504 | 87 of the 110 in view are under 42 px: `lump(3, 5)` with `crowns`, 100 triangles | 111 000 |
| bushes | 299 × 510 = 152 490 | 205 of the 243 in view are under 42 px: the same | 84 000 |
| all copies outside the frame | | cull by cell or by copy | 176 000 (far woods 79 000, bushes 29 000, west bank 26 000, cars 20 000) |
| land | 154 000 | the fan is 172 degrees wide, the lens sees 63: cells that three can cull | about 90 000 (estimate) |
| leaves in `foliage` | two per leaf, 6 corners each | indexed: 4 corners instead of 6; one long triangle per leaf under 80 px: half of the leaf triangles | corners −33 % |
The rows overlap: a tree outside the frame saves only once.

## New calls, for references/passes.md
| call | options | what for |
|---|---|---|
| `weather(S, …)` | `clear, half, most, lift, rings, width, disc, mist` | air that asks the sky, sun in rings, banks of mist; last call of a scene, after `air()` and everything built |
| `bake(S, …)` | `land, stage, low, top, skip, px, wide, steps, key` | one shade for the whole land, computed once; after `weather` |
| `hold(S, …marks)` | marks: values that change when a thing comes or goes | every `update()`: shadow map only when the light has turned |
| `crowns(S, …)` | `dab, tilt, cut, mixed, patch, foot, lit, sky, thin` | material for `lump` and `puff`: leaves without leaf triangles |
| `leaf(k, …)` | `dry, rust, dark, pale` | one colour per tree |
| `walls(S, …)` | those of `houses`, `warm, side, cool, roofs, white` | cream walls in the shade |
| `torn(S, …)` | those of `river`, `sky, slope, pull, most, tint, sharp, glint` | water that tears a mirror |
| `crag(S, …)` | `path, top, foot, lean, lip, size, bed, depth, seed, tones, moss, turf, wet, cells, dots` | upright rock wall |
| `BARE`, `bareTones(S, …)` | `rock, snow` | GLSL for a land: rock on steep ground, snow line with tongues |
| `conifer(seed, …)`, `needles(S, …)` | `rings, cards, bend, far, wide, foot, trunk`; `twigs, foot, lit, sky, thin, tip` | firs for `copies`, 374, 96 or 32 triangles |
| `eyes`, `tallest`, `byHeight`, `coarse` | see part "Taken over" | what to plant and how rich |

## What the pages did not say
- Colour and strength of the four rings. The wide ones have to be pale blue and almost nothing; cream in them turns the blue grey violet.
- How the air grows for a land of kilometres: a third at the end is right for 150 m, for 7 km it needs half, reached after 1300 m.
- That the air has to look higher at dusk, or the land takes the red of the horizon.
- That the lens glow had lit the front: without it the exposure goes up by a twentieth.
- Which things must stay out of the picture from above: bridges, eaves, whatever moves. It knows lids, not rooms.
- How far the mirror is torn in shares of the picture, how large the strokes have to be in pixels, and that rays leaving the picture at the side need an answer.
- How the relief of the rock keeps its shade coloured: normals held back, a warm light in the creases.
- That the height of a mist layer has to be summed exactly.
- How a branch card is drawn, how the whorls hang, where to change to the cheaper tree.

## State of the files
- In the real kit: new `outdoor.mjs`; `living.mjs` (hands it out, `noBake` marks, `COPIES` given out, default `glow()` for `river`); `runtime.mjs` (import and one constant).
- Proof: model scene with the real tools before and after the move, moments 1:9, 2:3.6 and 2:8: byte for byte the same.
- `scripts/test-tools.mjs`: 90 checks pass with these files on a clean copy of the last commit, with one check skipped that fails without them too (examples/bridges/script/chain.md, line "Life").
