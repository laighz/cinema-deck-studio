# Author a new scene

New scenes are the default. Each claim gets its own world, built in the reference renderer, so it shares post-processing, type, cuts and sound with every other deck. The [storyboard](storyboard.md) has already decided the hero, the world, the change per beat and how the scene is rendered. This guide turns that into a scene file.

[frames.jpg](frames.jpg) shows the look target. Never reuse the words, numbers or subjects in it.

1. [What makes a scene look expensive](#what-makes-a-scene-look-expensive)
2. [Work in this order](#work-in-this-order)
3. [Objects come from the 3D library](#objects-come-from-the-3d-library)
4. [Light](#light)
5. [Surfaces, print and paper](#surfaces-print-and-paper)
6. [Worlds](#worlds)
7. [Many of one thing](#many-of-one-thing)
8. [Camera, hero, type and sound cues](#camera-hero-type-and-sound-cues)
9. [Flat 2D posters](#flat-2d-posters)
10. [The scene in the topic JSON](#the-scene-in-the-topic-json)
11. [The factory contract and cuts](#the-factory-contract-and-cuts)
12. [Review it like a director](#review-it-like-a-director)
13. [Traps](#traps)

## What makes a scene look expensive

1. **One effect, made for this hero.** The reference spends its effort on one thing per scene: light through a wave, thousands of moving points, paper that folds. Pick the one that carries the claim (`render.effect` in the board) and give it most of the scene's time. Everything else stays quiet.
2. **One light that explains the picture.** One warm key with a direction, a cool sky, colour that comes back from the ground, real darks. A pattern (window bars, leaves, lamps) lies over floor, hero, dust and haze at the same time.
3. **Real things.** The hero is a scanned or well modelled object with its own textures. Nobody believes a cup turned from a profile.
4. **A world to the edge of the frame.** Sky, sea, a room, a landscape to the horizon. Never an object floating on flat colour, never boxes on a grid.
5. **One hero, big.** A third of the frame or more, right of centre or low, because the caption owns the top left.
6. **One clear action per beat, then stillness.** Something lands, tears, grows, floods or lights up. The camera makes one eased move and stops. The end frame stands for as long as the presenter talks.
7. **Few colours.** One palette per scene, one accent that arrives with the claim.

What makes a scene look cheap: bars, cubes, spheres and glowing lines standing in for the subject; a camera that orbits; a beige veil of fog or bloom; the same dark room for every claim; surfaces without grain in close-ups; a caption that names a mood; objects under the caption block.

## Work in this order

Look at a frame after every step. One step per look, because a wrong light hides behind a good texture.

1. **Find the objects** (`models.mjs search … --sheet`), look at the pictures, download the hero.
2. **Block the scene.** Stage, ground, hero, camera keys for all beats. Check the size of the hero and where the caption goes. Units: choose what one unit means (1 m, 10 cm) and write it into the first comment of the file.
3. **Light it.** Key direction, shadows, `ao`, then the pattern, then haze. Judge it on the plain blocking.
4. **Surfaces.** Ground, walls and print. Then `coat`, `soft`, `thin` where the material needs it.
5. **The change.** One action per beat, driven by `state.p[i]`.
6. **Type and sound.** Captions, cues, scheme and place.
7. **The expensive effect** gets the rest of the time.

Build a topic file that contains only this scene (`dev.json` with one id in `sequence`) with `--draft`. It builds in seconds and `review.mjs deck.html review/ scene-id` renders only its frames.

`node assets/fidelity/new-scene.mjs <scene-id> <topic-folder> [still|place|fall|crowd|iceberg|traced|<world>|valley|mechanism|poster|breakout|montage|sheet]` copies a working scene to start from:

| Template | What it shows |
|---|---|
| [`still`](../assets/fidelity/scenes/still.js) (default) | A real object on a surface beside a window: library model, window pattern, soft shadows, dust, reflections, one action per beat. The shortest complete example of this guide. |
| [`place`](../assets/fidelity/scenes/place.js) | A house on a meadow in front of a wood, near, from afar, and the same place as the day ends: a tree wipes through the picture, the sun sets behind the wood, the crowns turn black, and in the blue hour a light goes on in the house. The white thing stands before a dark wood of its own (`kit.models` in rows), and a tree out of focus frames the second shot: that is what keeps noon from looking flat. For everything that stands outdoors and for time that passes. |
| [`fall`](../assets/fidelity/scenes/fall.js) | A hundred and ninety stones come down a slope onto a house at dusk. Real rigid bodies (`kit.tumble`), a scanned slope, wide air. For anything that comes down and does not stop. |
| [`crowd`](../assets/fidelity/scenes/crowd.js) | One tree in a clearing, then five thousand to the horizon, then a share of them turns. For numbers of the same thing and for shares. |
| [`iceberg`](../assets/fidelity/scenes/iceberg.js) | What you see is the small part. A sea against the sun, the lens sinks until the water cuts the picture in two, then down and round the body. Shows how a scan becomes another substance (`paint`), how a body floats at the right height (`kit.waterline`), and the split view. |
| [`bay`](../assets/fidelity/scenes/bay.js) | A wide, quiet place at the water: a wall of rock, a wood, a hut, mist. Early it lies in the shade of the mountains, then the light comes down the wall until it reaches the meadow, and nobody does it. For "it was there all along" and "time does the work". Uses every part of [the wide land](passes.md#the-wide-land); every hour has its own row of colours, the water included. Boat and hut are fetched with `models.mjs get`, it runs without them. |
| [`traced`](../assets/fidelity/scenes/traced.js) | A world computed per pixel for the peak scene, see [traced worlds](traced-worlds.md). |
| `coins`, `scales`, `snowball`, `stamps`, `lanterns`, `planet`, `valleys`, `word`, `recap`, `page`, `homes` | One technique each, sorted by claim in [worlds](worlds.md). All use the engine `kit.world`. |
| [`valley`](../assets/fidelity/scenes/valley.js) | A valley of fields in low sun. Shares of land: `share` ripens plot after plot, `rise` comes into flower; `shareTint`, `riseTint`, `labels`. Its scale is the lesson: a tree is a tenth of a field wide and throws a long shadow, a hamlet stands in it. With trees a third as wide as a field the same land looked like a board game. |
| [`mechanism`](../assets/fidelity/scenes/mechanism.js), [`poster`](../assets/fidelity/scenes/poster.js), [`breakout`](../assets/fidelity/scenes/breakout.js), [`montage`](../assets/fidelity/scenes/montage.js), [`sheet`](../assets/fidelity/scenes/sheet.js) | Print, for things that are flat in reality: sheets inside sheets, a chart that leaves its page, one word in five looks, one plan for two scenes, moving geometry. When and which: [flat scenes](flat.md). |

A template teaches the calls. It is not the scene: the build compares your file with the templates and warns when little more than numbers and colours has changed.

## Objects come from the 3D library

Nothing is modelled by hand. Surfaces, terrain, water, sky, paper, wires and light come from the kit; every thing with a shape comes from the library. Walls, a window frame, a cord or a drop may be made in place: end their line with `// kit-made: <why>`, with no code behind it, and the build stays quiet. A box or a cylinder whose height is a number is a bar chart and is reported in any case.

Look at the thing without its name. A real hand pump on a mossy stone base reads as a stone post from ten metres, and a hundred of them as a graveyard. When a stranger would not name it, take another file or show the part everybody knows.

```bash
node assets/fidelity/models.mjs search old cash register --sheet /tmp/a.png   # candidates with pictures: look at the sheet, then choose
node assets/fidelity/models.mjs get <id> <topic-folder> register               # models/register.glb + the credit in models/credits.json
node assets/fidelity/models.mjs surfaces wet asphalt --sheet /tmp/b.png
node assets/fidelity/models.mjs get <id> <topic-folder> dancer-2 --pose .6      # another moment of the animation in the file, for figures and animals
node assets/fidelity/models.mjs get-surface <id> <topic-folder> asphalt        # models/asphalt.jpg and asphalt-n.jpg
```

**Is it good enough for a hero?** `node assets/fidelity/closeup.mjs models/case.glb --out look.png` shows the model large from both sides and says whether it carries a close-up: a scan needs about a million texture pixels, a slope or roughness map and 2,500 faces, a built model needs shape (9,000 faces) and several materials. The tool only counts; the picture decides, so open `look.png`. Everything else is good from afar only. `get` prints the same verdict and the build warns when such a model is the hero. Look at three candidates large before you build a scene around one: a soft hero cannot be saved by light.

Poly Haven (scanned, CC0) comes first, then Objaverse. The search works on nouns; try three or four words for the same thing. `node assets/fidelity/models.mjs index` once makes all of Objaverse searchable. `get` takes `--faces 60000`, `--tex 1024`, `--node part` (one object out of a file) and `--thin .3`. List every file in the scene's `assets`; a surface needs only its `.jpg`, the slope picture comes along. Already in the skill, by name and without listing them: the models `oak`, `tree`, `pine`, `shrub`, `grass`, `wheat`, `boulder`, `house` and the surfaces `floor` (wood), `wall`, `concrete`, `soil`, `sand`, `rock`, `meadow`, `pasture`, `crop`, `snow`.

```js
const till = kit.model(S, 'register', { height: 5.2, at: [4.4, 9, -2.6], rotY: -.12, split: true });
const drawer = till.part('drawer');            // one node of the file, moves on its own
```

| `kit.model(S, name, …)` | |
|---|---|
| `height` or `size` (longest side), `at`, `rotY`, `turn: [x, y, z]` | Size and place. `turn` first sets a file upright that lies down. |
| `part: 'regex'`, `split: true` + `.part('regex')` | Only some nodes of the file; or every node movable. `.names` lists them. |
| `tint`, `mix` 0–1, `sat`, `lift` | Recolour it. Without them it keeps its own textures, which is usually better. `lift` multiplies the brightness: 1 leaves it alone, 1.4 brightens, .5 is half as bright, .08 is black. Under .45 the build asks whether you mean it; for a silhouette you do. |
| `rough`, `metal`, `coat` 0–1 | Finish. `coat` is varnish, glaze, a wet film. |
| `stretch: [x, y, z]` | Factors along the axes of the file: a bar half as thick (`[1, 1, .5]`), a longer plank. Only for simple shapes, round parts turn into eggs. |
| `soft` 0–1, `softTint` | Light that sinks in and comes out again: bread, fruit, cheese, skin, wax, snow. |
| `paint: { glsl, head }` | The shape of the file in another substance: a boulder of ice, a car of chocolate. The GLSL runs after the photo was read and before the light falls on it. You may read `P` (place), `kP` (place in the file, already scaled to the size you asked for), `v`, `l` (brightness of the photo), `ao`, and set `base`, `rough`, `metal`, `n`, `soft`, `softC`, `coat` and `shine` (light of its own). `n=skin;` leaves out the relief of the file: some carry the maker's name in it, and a brighter material makes it readable. Worked example: `iceberg`. |
| `closed: true` | For a solid body without holes. Its back faces are not drawn; lit from behind they leave a dashed white line along the outline. |
| `kit.waterline(model, share)` | The height at which this share of the volume lies above. `model.position.y -= kit.waterline(model, .105)` lets ice float at sea level 0. |
| `hide: /regex/i` | Leaves out parts whose node or material name matches: a pane, a stand, dust. |
| `.hinge('regex', { at })` | A part that turns on its own axis (with `split: true`): a clock hand, a lid, a door. Returns a group with `.rotation`; `.point(degrees)` sets a hand clockwise from twelve. If the file stores no pivot, the error says so and gives the reach of the part: pass `at: [x, y, z]` in shares of the model's height. |
| `.bulb()` | Lamps: where the light sits and where the shade opens. `kit.lamps({ in: model })` uses it. |
| `thin` 0–1 | Light that comes through from behind: a paper bag, a sail, a lampshade. Leaves do it by themselves. |
| `airy` 0–1 | How easily light gets through a crown. 0 is a dense wood, dark against the sun. .8 is an open tree whose leaves glow in it: take it for a single tree that is the hero. |
| `kit.crown(S, tree, { … })` | A tree nearer than about 15 m. The leaves in the file are photographs on cards and look like cardboard there. Leave them out (`hide: /leaves/`) and let real leaves grow on the twigs: `const tree = kit.model(S, 'oak', { height: 4, hide: /leaves/i }); const crown = kit.crown(S, tree)`. 60,000 small leaves in soft puffs, lit through by the sun, dark inside, moving in the wind. `leaves`, `size` (length of a leaf as a share of the height of the tree, .012), `puffs` 60, `full` (.7 leaves gaps, 1.1 closes the crown), `from` (bare trunk below this share), `airy` 0–1, `tint: [shade, middle, light]`. `crown.set('grow', 0–1)` brings the leaves out. The tree needs real twigs: look at its wood alone first. One hero tree per scene; for a wood behind it take `kit.models`. |
| `detail` | What takes over in a close-up when the photo runs out of pixels: `wood`, `metal`, `fibre`, `weave`, `turf`, `mineral`. |
| `life: { face, hinge, legs, four }` → `.pose({ bow, stride })`, `.mouth()` | Animals and people peck, graze, nod and walk. `face` is where the file looks (`x`, `-x`, `z`, `-z`), `hinge` and `legs` are shares of the height, `four` for four legs. `.mouth()` is the tip of beak or muzzle in world space: whatever it holds follows. |
| `.set({ show, glow, tint, mix, lift, sat })`, `.box` | Change it per frame. `.box` is its size (`.x` width, `.y` height, `.z` depth) with `.min` and `.max` as seen from its foot. |

`kit.models(S, name, places, opts)` draws many copies in one go. `places` are `[x, y, z, rotY?, scale?]`, `vary` spreads size and turn, `variants: true` deals out the versions in one file, `apply(i => ({ s, h, y, at, rotY, lean, tint, glow }))` changes single ones (`s: 0` hides). More than 120 copies turn into pictures of themselves beyond `far` (default 7 heights), so a forest of ten thousand trees costs little. `kit.scatter(S, land, { count, area, where, model: 'pine' })` does the same on a terrain.

A model without a credit stops the build. CC BY credits go into the notes by themselves.

## Light

```js
const S = kit.stage({ fov: 34, near: .2, far: 260, fog: .0007, sun: [-58, 27],
  palette: { base: 'hall', key: '#ffe4c0', keyI: 2.7, fill: '#b9c8dc', fillI: .8, bounce: 1, post: { exposure: 1.12 } },
  pattern: { kind: 'window', at: [-34, 0, 0], facing: [1, 0, 0], aim: [0, 9, 0], size: [11, 17], bars: [2, 2], bar: .5, repeat: [10, 12.4] } });
kit.shadows(S, { center: [0, 6, -4], radius: 38, size: 4096, sun: .05 });
kit.ao(S, { radius: 1.6 });
kit.beams(S, { density: .0008 });
kit.dust(S, { count: 300, area: [-20, 20, 8, 20, -20, 10] });
```

**The sun.** `sun: [azimuth, elevation]` in degrees. Azimuth 0 is a sun behind the camera (flat front light), ±90 from the side, 180 from behind the scene. Good pictures sit between 60 and 160: shadows fall towards the viewer or across the frame, thin things glow. `key` is the light on objects if it should differ from the disc in the sky.

**The mood.** Palettes: `night`, `dusk`, `dawn`, `studio`, `hall` (warm interior), `sunset`, `gold` (open worlds). Give every scene its own on top of a base: `{ base, key, keyI, fill, fillI, bounce, cool, sky: [top, middle, horizon], ground, fog, ink, accent, post: { exposure, contrast, saturation, vignette } }`. `keyI` is the strength of the key, `fillI` the light from the sky, `bounce` what the ground sends back, `cool` how blue a white thing may turn in the shade. Check with a white object: it must look white in the shade, cooler than in the sun but not blue. `lightboard.mjs out/ --palette hall` renders a test table for one palette.

**One pattern for everything.** `pattern` answers "how much sun reaches this point?" for surfaces, dust, flakes, mist and shafts at once, so the bars on the floor line up with the bars in the air. Kinds: `window` (`at` is a point on the wall, `aim` the point its light must reach, usually the hero), `leaves` (`height`, `scale`, `density`, `sway`) or your own `glsl` (`code: 'float mine(vec3 p){ … }'`, `call: 'mine'`, `uniforms`). Edges get softer the farther the light travels.

**Shadows.** `kit.shadows(S, { center, radius, size, sun })` over a circle around the hero. They are sharp where a thing touches the ground and widen with distance; `sun` is the width of the light: .01 bare sun, .03 haze, .08 a window, .2 a softbox. Keep `radius` as small as the shot allows. `userData.noCast = true` keeps a mesh out (window walls, backdrops, lamp housings). Leaves let half of the light through, so the shade under a tree comes out grey: `kit.shade(S, { at, size: [w, h, d] })` puts a body into the crown that nobody sees and that throws the missing shadow, a little smaller than the crown.

**Contact and air.** `kit.ao(S, { radius })` darkens creases, `radius` in units of the hero's small parts. `kit.beams(S, { density, low, steps })` makes light visible in the air, `low` keeps mist near the ground. Interiors and everything smaller than about 30 units need almost no `fog` (0–.002): the default .02 is made for open land and lays a grey veil over a table. Outdoors `fog` .001–.004 with `fogFall` .01–.05.

**Rays.** A ray needs a thing in the same picture that cuts it out of the light: a crown, a ridge, a tower, a gap between boards, a cloud that is there anyway. If you cannot point at that thing there is no ray, and the light stays soft. Never invent a bundle, and never add a cloud for its sake. A ray put into a hall to lead the eye lost both blind votes ("a pasted-on stripe with no visible opening"), and a fan in an empty evening sky was called unnatural at first sight.
- **Indoors, through a window or a door:** `kit.beams`. It marches through the shadow map, so the ray hangs on the real opening. In open land the same call turns everything to milk.
- **Outdoors, past trees, rock and houses:** `kit.godrays(S)`. It compares every direction round the sun with the ones beside it: lighter where the light comes through, darker behind a thing. Put the sun **behind the edge** of something, with half of its disc hidden: `hours` or `sun` can move it there. A sun that stands free or deep behind a rock makes no rays; that is meant, it is so outdoors too. Clouds painted by `kit.sky`, `dome` and `masses` cut the light as well.
- **Through a glass roof:** glass lets the light in, and the iron between the panes cuts it. So the band starts at the glass, not somewhere in the air, and it carries fine dark lines: one for every bar, sharp under the roof, softer with every metre. Follow the light from a point in the band back to the roof and ask the same grid that draws the panes; then line and bar belong together ([film.js](../examples/bridges/scenes/film.js), `BARS`). Keep it pale: at .95 one narrow ray was a stick of light, at .15 and two and a half times as wide it is air. `kit.godrays` does nothing good in a hall: it took the blue out of the sky and drew no ray.
- **The ray begins at its cause.** In the first version it showed only on the mountain behind and not on the sky in front of the crag: zero of four blind votes, "starts in open sky with nothing that cuts it". With the way from the firs to the mountain in view it got four of four, by a small margin. So leave `sky` at .75, and when it looks like cirrus take `amount` down, not `sky`.
- **Where it does not fit:** a sun high over open water, a near truss (the gaps draw bars on the water like reflections), a headline in the way of the ray. Look at the frame with and without it (`G.amount = 0; G.shade = 0`) before you keep it.

**Lamps.** A lamp you can see lights from its own bulb: `kit.lamps(S, [{ in: lampModel, to: [x, y, z], power, reach }])` finds the bulb and the opening of the shade, turns the model until it faces `to`, and lets the bulb glow (`bulb: 'regex'` if the part has an odd name). `const L = kit.lamps(…)`, then `L.set(0, { power: on * 2.4 })` in `update` switches or dims the first one. A lamp outside the frame, or without a model, gets `at` instead: `kit.lamps(S, [{ at, to, color, power, reach, angle, size, range, air }], { air: .02 })` are real lamps: light falls with the square of the distance, shows in mirrors and stands in the haze as a cone. `power` is the light on a white wall `reach` units away. `repeat: { x: [count, step], z: [count, step] }` makes a street or a hall out of one entry; `wave(i, rows)` switches it on row by row, starting at row 0 (the row at `at`; a negative step runs away from there): give the entry `front: 0`, or all rows are on from the start, `lit(i, column, row)` tells the lamp model how bright to glow. Lamps cast no shadows by themselves: say what hangs in between with `lamps: 'name'` in a `glsl` pattern, `float name(vec3 p, vec3 lamp)`.

**Mirrors.** `kit.surface(S, name, { mirror: true, rough: .2 })` is a polished floor that shows the scene, clear at the foot of things. Shiny objects mirror their real surroundings by themselves; in a room pass `probe: { box: [[x0, y0, z0], [x1, y1, z1]] }` and `window: false`, so they mirror your walls.

**Clouds.** Bright palettes have white heaps of cloud with a flat foot and a dark side of their own (`puffs` 0–1). Put them where the picture needs them: `kit.sky(S, { puffs: 0, banks: [[8, 6, 22, 6], [-22, 8, 14, 5]] })`, up to eight as `[direction, foot, width, height]` in degrees; direction 0 is -z and positive to the right, the foot is counted from the horizon. In `kit.outside` they go into `sky: { … }`. A bank behind a crest makes the mountain near; a cloud before the sun or behind the words makes the picture restless. A picture of 34° is about 58° wide, so 14° of cloud are a quarter of it.

**A real sky.** `kit.sky(S, { real: true })` computes the air: the height of the sun decides every colour of sky, light and haze. Move `S.shared.sunDir.value` in `update` and a day passes: light, shadows and exposure follow (unless the stage has a `key` of its own). **The sun has to set in the picture.** Behind the camera an evening is only yellow light on grass; in front of it crowns turn black, shadows run towards the audience and the sky burns. From 24 degrees down to 2 the light gets warmer, at 0 the land glows red, from -1 to -4 it is the blue hour: that is when a lamp or a window is the brightest thing in the picture ([`place`](../assets/fidelity/scenes/place.js)). Outdoors, a sun half behind the things (`[-146, 17]` for a camera that looks north) gives trees an edge of light; the sun behind the camera makes them flat.

Formulas and sources: [shaders.md](shaders.md).

## Surfaces, print and paper

| Call | Gives you |
|---|---|
| `surface(S, name, { size, tint, mix, lift, rough, relief, turn, coat, mirror, level })` | A scanned ground or wall that stays sharp at every distance and never shows its repeat. `size`: units per tile. |
| `ground(S, name, { size, tint, mix, stain, relief, wet, pool, marks, paint, wear })` | A large floor outdoors: scanned surface plus stains, damp patches, puddles that mirror the scene (`wet` 0–1, `pool` = their size) and painted lines (`marks: [[x0, z0, x1, z1, width]]`). |
| `layers(S, [names], glsl, { glsl, values })` | Several scanned grounds mixed by your own rule, for example grass that wears to soil along a path. |
| `material(S, { kind, tint, glow })` | A plain solid with grain at every distance: `matte`, `paper` (`thin`: 0 to 1, how much light comes through from behind), `plaster`, `stone`, `concrete`, `metal`, `glass`, `wet`, `wood`, `fabric`, `ceramic`. For walls, slabs and backdrops, not for heroes. |
| `print(S, { size, px, at, rotY, tilt, bend }, (g, w, h, font) => { … })` | A printed sheet: ticket, page, map, receipt, label. You draw with Canvas 2D; `font(name, px)` returns the deck's fonts (`display`, `displayBold`, `text`, `textMed`, `textBold`, `mono`, `monoMed`, `anton`, `serif`, `serifIt` (the one that passes for a hand), `pixel`). `redraw()` takes no arguments and runs your drawing function again: let it read variables of the scene that you change before. |
| `prints(S, places, { size, kinds, sway, bend, gust, thin, late }, draw, back)` | Up to a hundred thousand sheets in one go: tickets, ballots, photos, letters. They sway, let light through, throw their real shadow. A place is `[x, y, z, rotY, kind]`: the fifth number picks one of the `kinds` you draw, it is not a scale. `turn(k)` turns them over one after the other, `apply(i => ({ s, at, rotY, lean, glow, kind }))` changes single ones. |
| `tape(S, path, { width, length, side, px }, draw)` | A printed strip along a path: receipt, measuring tape, film. `set(length, cut)` runs it out or tears a piece off, `at(length)` is a point on it. |
| `shader(S, fragment, uniforms)` | Your own surface. The fragment uses `wp`, `wn`, `suv` and writes `o` (all declared for you; your own uniforms you declare yourself and pass as plain values, `{ uLit: 0 }`; `sat(x)`, `h1(float)` and `noise(vec3)` are there when you use them) and calls `surf(base, rough, metal, n, wp, glow)` for the full light model, then `fogged(colour, wp)`. `base` is a linear `vec3` colour (`.8` is white paper, `.18` a middle grey), `rough` and `metal` 0–1, `n` the normal, `wp` the place, `glow` 0–1. Set `coat`, `soft`, `thin`, `occl` before it. `noise`, `fbm`, `shadowAt`, `skyBase` are there, and the uniforms `camPos` (not `cameraPosition`), `keyDir`, `keyC`, `sunDir`, `accent`, `waterLvl`. Water, pebbles and earth in a cut are dark and dull: a base above .5 with a pure hue looks like neon plastic. |

Numbers on real things beat labels in the air: a price on a till roll, a mark on a wall, a digit on a scale.

**An open floor is never one flat colour.** The most common fault of a wide shot is an endless, clean, evenly lit ground. It needs three things at different sizes: a scanned surface, stains or damp patches as large as the hero, and something that leads the eye (painted lines, tracks, a kerb, a puddle that mirrors the sky). `ground` does all three.

## Worlds

| Call | Gives you |
|---|---|
| `room(S, { pool, wall, floor, window })` | The quick interior: floor, back wall, a patch of window light. For a scene that matters, build the room from `surface` planes and a `window` pattern instead (see `still`). |
| `sky(S, { cirrus, ceiling: { cover, edge, scale, open }, real })`, `.set({ cover, edge, open })` | Dome, sun and cirrus. `ceiling` is a closed layer of cloud that ends above the horizon (`edge` .05–.3). The two upper colours of the sky are the dark and the light side of its clouds. `open` 0–1 tears it round the sun, with a bright edge: .3 a hole, .55 clouds only at the rim of the picture. Call `.set` in `update` for a sky that opens or closes. The sky for water, plains and anything serious. |
| `clouds(S, { height, coverage, thickness })` | A layer of cloud with its own shadow, from below, above and inside. |
| `ocean(S, { level, amp, wind, grain, swell, length, mist, reflect, through, glitter, sparks, clear, deep, shallow, body, shore: { land, at: [x, z], r } })` | `through: true`: the lens looks through the surface from above. Bed, rocks and chains show in front, and the whole sea shines in the colour `body`. Without it water under a dark sky is a black sheet. Give it a bed six times as wide as `clear`. `glitter` 1 is the narrow path of a calm evening, 2 to 3 a field of sparks, `sparks` their colour. Open water, half-under-water shots (`split(y)`), floods. `amp`: 1 is a wave of half a metre from trough to crest; `wind` how ruffled, `grain` .25 for waves of a hand's height near the lens. `swell`: the long waves of the open sea in metres from trough to crest (0 none, 4 a lively sea, 16 hills that hide the horizon), `length` 110 m; it can grow (`sea.swell = v`). `sea.trough(x, z, secondsLeft)` in every frame puts the lens into the trough at that moment, and the next crest stands in front of it as a hill: with a lens 1.6 m above the water `swell` 4.5 lifts the horizon by a twentieth of the picture. A low sun shines through the waves by itself. `mist`: how much the far water takes the colour of the horizon (.002; .004 for a warm evening). What floats rides on `sea.heightAt(x, z)`, leans by `sea.slopeAt(x, z)`, and so does a lens in a boat. `deep` and `shallow` colour the sea from above (dark, it lives from what it mirrors), `body` is the colour of the open water seen from below the surface, `clear` the distance in metres after which two thirds of a thing are gone in it. `shore` reads the depth over the bed of a `kit.terrain`, so a lake turns light where it is shallow. Water shows what is above it: give it a sky with a bright horizon and dark cloud (`kit.sky`), or lamps, otherwise it is a grey sheet. |
| `waves({ size, slope, dir, spread })` | The skin of water for your own shader or world: `ripple(p, dx, dy, v)` is its slope, filtered for the size of the pixel ([worlds](worlds.md#water)). |
| `outside(S, { room, hills, trees, kind, tall, grass, path, lake, autumn, open, sky })` | A place outdoors in one call: a level lawn at y = 0 (`room`: its radius in metres; larger than the distance of the farthest camera, or a tree hangs into the lens), real blades wherever the camera looks, woods in groups, young trees at their edge, hills on the horizon, the sky. Use it whenever a thing or a person stands outside. [All options](#grass). |
| `terrain(S, { valley, height, farms, snow, lake, pad, … })`, `heightAt(x, z)` | A valley with eroded mountains and scanned grounds. `pad: [x, z, radius]` is a level place in it at height 0. |
| `grass(S, land, { height, wild, flowers, … })`, `scatter(…)` | Blades on any ground, [see below](#grass); trees, rocks and houses on a terrain. |
| `panes(S, model, [{ at, size, face, bars, who }])`, `.set(0..1)` | Light in the windows of a library house whose windows are only painted: behind each pane lies a computed room with a lamp and curtains. `at` and `size` in shares of the height of the model. Put a `kit.lamps` in front of the glass for the light on the ground. |
| `splash(S, { at, size, height, lean })`, `.set(seconds)` | Water thrown up where something hits it or breaks out of it: drops on real curves with the sun in them. `size`: how wide the thing is, `height`: how high they fly, both in metres |
| `name('boat', mesh, …)` | Gives a part the name it has in the [script](script.md), so that `script.mjs compare` can measure whether it stands where it was planned. Parts without a name are called after the function that made them |
| `flakes(S, { count, area, fall, size, wind, follow })`, `dust(S, { count, area })` | Snow, rain, petals, dust. Both catch the pattern and the lamps. `wind: [x, z]` lets the flakes slant, `follow: true` moves their box along with the lens, for long rides. |
| `glare(S, { amount, size, tint })` | A soft sun: its light scatters and lies over everything near it, so crowns, ridges and houses melt into the glow. `amount` .4 is a strong evening, 1 a blinding one; `size` 1 is a third of the picture. A painted world (`painted: true`) has .15 by itself, and its sky glows round the sun without any: more than that bleaches the ridges and the clouds near the sun. It needs the sun in the picture or just outside of it. |
| `godrays(S, { amount, shade, size, air, reach, sky, tint })` | Sun rays past the edge of trees, rock, houses and clouds: see "Rays" under Light. The colour is that of the hour. |
| `rays(S)`, `line(S, points)`, `screen(S)`, `card(S)` | A blur of everything bright towards the sun (older, knows no cause; outdoors take `godrays`); a line that draws itself; a wall screen or a card that shows the previous slide for portal cuts. |

### The sea: three numbers decide how it looks

`amp` is the swell in metres, `wind` how steep the short waves are, `grain` how small. How broad the path of the sun is follows from `wind`: steep small waves throw it wide, a calm sea draws a thin line.

| You see | `amp` | `wind` | `grain` |
|---|---|---|---|
| a sheet of water at dawn, the sun as a thin line | .12 | .3 | .5 |
| an evening sea, the sun as a broad path of broken pieces | .3 | 1.1 | .25 |
| rough water, sparks up to the horizon | .35 | 1.8 | .25 |

Write the three numbers into the script. "A calm evening sea" was built as a mirror with a white stripe.

### Grass, woods, a path, a lake

<a id="grass"></a>**No ground is only a colour.** Within twenty metres of the lens a lawn is made of blades, and they are cheap to have: `kit.outside(S)` plants them, `kit.grass(S, land, {})` does it on a `kit.terrain`, on `null` (level ground at 0), on a height in metres, on `(x, z) => y` in a [computed world](worlds.md#things-from-the-library-in-a-world) and on your own mesh with `heightAt`. The blades follow the camera, so there is nothing to count and no edge to hide: thin ones at the feet, fewer and wider ones out to a hundred metres, then the scanned meadow takes over. `review.mjs` says `bare-ground` when more than half of the lower picture is a surface without anything on it.

| Option of `grass` | Says |
|---|---|
| `height: .11`, `wild: .5`, `dense: 1` | metres; 0 a mown lawn to 1 an uncut meadow with seed heads; how closely it stands |
| `flowers: 0`, `blooms: ['#…']` | share of flowers (.05 a few, .3 a flower meadow) and their colours |
| `tint`, `dry`, `wind: .5`, `toward` | the green, the dry tone of the patches, gusts and their direction |
| `where: (x, z) => 0…2.5` | density and height by place: 0 none, 1 as usual, 2 tall |

`const o = kit.outside(S, { grass: { flowers: .05 } }); o.grass.hug(house, stone)` lets taller blades stand at the foot of things and none inside them. That line of grass is what makes a house stand on the ground and not on a picture of it.

| Option of `outside` | Says |
|---|---|
| `path: { points: [[x, z], …], width: 1.4 }` | trodden earth, no blades on it. It leads the eye to the hero and gives the scale. Several paths: a list of lists |
| `lake: [x, z, radius]` | open water with bays, .7 m below the lawn, light where it is shallow |
| `trees`, `kind`, `tall`, `autumn: .05`, `open: [x, z]` | how many, `'tree'`, `'pine'` or `'shrub'`, metres, share of golden ones, the direction that stays free for the view |
| `hills`, `snow`, `farms`, … | any other option of `terrain` |

It returns `heightAt`, `trees`, `places`, `grass`, `water`, `path`.

**Land from a plan.** When the script says where the hills are, `kit.terrain` (and `kit.outside`) build exactly those: `plan: { base: -4, ridges: [{ line: [[-70, 10, 16], [-44, -30, 13]], foot: 26, top: 3 }], hills: [[14, -14, 1.4, 6]], rough: .4 }`. All numbers are metres. A ridge runs through its points `[x, z, height]`, `foot` is how far its slope reaches to each side, `top` half the width of its level crest; a hill is `[x, z, height, radius]`; `base` is the level between them (below the water for a bay), a height under it makes a hollow or a river bed; `rough` 0 is a smooth model, 1 weathered land; `at: (x, z, h) => h` has the last word for a cliff, a terrace or a cutting. Set `size` to the ground you need: one cell of the mesh is `size / segments`, so 260 m and 420 segments give 60 cm, fine enough for the hill the lens stands on. Without a plan you get a level valley ringed by hills.

**Two worlds in one picture.** Before and after, with and without, today and in ten years: build two stages from the same plan, copy the camera of the first to the second and end with `kit.split(A, B, target, state, { at: .5 })` instead of `kit.finish`. Left of the line stands A, right of it B, each one drawn only where it is seen; move `at` (0 to 1) and one world wipes out the other. It only works when every thing of the one has its counterpart at the same place in the other: a different picture on each side is a collage.

**The soft light.** `kit.stage({ palette: 'solar' })` is a warm low sun with a wide glow under a deep blue sky with painted clouds, blue shade, thin haze: a world that is well, in the look of a model and not of a photograph. Its sun, key light, fog and range are set; `kit.outside` belongs to it. It is the light for a way out, a beginning, a place worth keeping. Let the camera look roughly towards the sun (it stands behind the scene): the blades glow, the shadows come towards the lens. Keep shapes simple and a little blocky: round crowns, plain white houses, few colours.

**A painted model.** `kit.stage({ palette: 'solar', painted: true })` takes the photographs out of the ground: meadow, earth, rock and snow become flat dabs of lighter and darker colour, water is laid down in short strokes across the view. It is one style for the whole picture, so the things in it have to follow: library models with simple shapes and few colours (search for `low poly`, `stylized`, `toy`), never a scanned car on a painted meadow. Choose it for a scene, better for the whole deck; a photograph next to a painting makes both look wrong.

Use `far: 2600` for skies, seas and valleys. A landscape needs a hero in it: one tree in a clearing, one lit house, one animal. A plane with `sky` over it is not a landscape: the ground ends in a white line and the thing on it looks like a paper model. In three of four test decks such a scene was among the weakest; the build now warns about it.

## Things that fall

```js
const heap = kit.tumble(S, ['suitcase', 'bag'], { count: 140, height: [.7, .4], round: false, seconds: 10, friction: .5, bounce: .12,
  solids: [{ plane: [.5, .87, 0, -4] }, { box: [[6, 1, 0], [2, 1, 3]], rotY: .3 }, { box: [[0, .4, 0], [8, .1, 1]], belt: [1.2, 0, 0] }],
  start: (i, rnd) => ({ at: [rnd(-1, 1), 6, rnd(-1, 1)], v: [2, 0, 0], when: i * .05 }) });
heap.at(s.p[1] * heap.seconds);        // in update(): everything as it is at that second of the fall
```

Rigid bodies with weight, friction and spin, computed once while the scene is built and then only read out. So a beat can be opened directly, stepped backward and stopped, and the heap at the end is the same in every rehearsal.

- **Units are metres** for a believable fall: 1 unit = 1 m, or set `gravity` (9.81 × units per metre). The motion must fit its beat: give the beat about as many `seconds` as the fall needs.
- **What collides** is the box of the model, a little smaller than the model (`snug`). `round: true` makes balls of it, `round: ['apple']` only of some. The more a thing looks like a crate, a stone or a ball, the better it lies.
- **`start(i, rnd)`** gives `at` (the middle of the thing) and, if you like, `v`, `spin`, `turn: [x, y, z]`, `s` (scale) and `when` (second in which it comes in). `stand: true` shows everything from the start, waiting for a push: a row of dominoes, a stack that gives way.
- **`solids`** hold them up: `plane: [nx, ny, nz, distance]`, `box: [middle, half size]` with `rotY`; `from` and `until` take a wall away at a second, `belt` lets a surface run. The ground is `floor: 0`, `null` for none. Draw the same planes and boxes, or put library objects where they are.
- **`heap.landed(t)`** counts the hits for the sounds, `heap.where(i, t)` follows one of them, `heap.box(t)` is for `kit.hero`.
- Up to 250 bodies take about a second to compute. Beyond that let a crowd stand behind them.

## Many of one thing

A crowd shows a quantity only when one of it is readable first. Start on one, or ten, at a size where every detail counts. Then let the same objects continue behind it without a cut, in the same light, until they are too small to count. Say on screen what one of them stands for. Instances (`models`, `prints`) keep it at one draw call. Let single ones differ a little: turn, size, shade, timing.

## Camera, hero, type and sound cues

`kit.track(S, spec.beats, tables)` takes the camera tables of the [script](script.md) row for row, one table per beat. The lens is at every row at its second and passes it without a stop.

```js
const cam = kit.track(S, spec.beats, [
  [[0, [-1.6, 11.3, 6.4], [1, 10.3, -.7], 28], [6, [-1.2, 11, 6], [1, 10.3, -.7], 28]],              // second, lens at, looks at, angle
  [[0, [-1.2, 11, 6], [1, 10.3, -.7], 28], [1.4, [2, 9, 12], [3, 8, 0], 31], [4, [8, 6.2, 41], [7.6, 3.6, 5], 34, { aperture: .3 }], [8, [8, 6.2, 41], [7.6, 3.6, 5], 34, { aperture: .3 }]]]);
// in update: cam.pose(state). In a computed world: const c = cam.at(state); W.camera(c.pos, c.look, c.fov);
```

Every other table of the script that has seconds (height of the sun, share of a light, a level that sinks) goes through `kit.table`, with the same curve: `const sun = kit.table(spec.beats, [[[0, [74, 1.2]]], [[0, [74, 1.2]], [4.8, [1.3, .05]], [8, [0, 4.6]]]])`, then `const [az, el] = sun(state)` in update. Rows with one number give one number.

Two equal rows let it stand; it still breathes by a few millimetres per metre, like a camera on a shoulder, and `kit.stage({ still: true })` switches that off for the whole scene. The fifth place of a row takes `roll` (degrees), `focus` and `aperture`. The first row of a beat repeats the last one of the beat before, or the picture jumps.

`kit.shots(S, keys)` is for scenes without such a table. It takes one key per beat, plus an entry shot in front for scenes that open from elsewhere. Beat i moves from key i−1 to key i.

```js
const rig = kit.shots(S, [
  { pos: [-1.6, 11.3, 6.4], look: [1, 10.3, -.7], fov: 28 },
  { pos: [8, 6.2, 41], look: [7.6, 3.6, 5], fov: 34, ease: 'glide', start: .1, hold: .2, via: [[14, 9, 14]], aperture: .3 }]);
```

`ease`: `inOut`, `glide`, `out`, `in`, `expo`, `linear`. `start` and `hold` are shares of the beat before and after the move. `log: true` keeps a ride from 1 m to 1 km readable and holds the target in the frame all the way. `via` bends the path around things. `focus` and `aperture` drive `kit.dof(S, { aperture })`. Call `rig.pose(state)` in `update`. One key per beat: beat 1 stands on the first key, beat i moves from key i−1 to key i. With one key more than beats the first key is the entry shot, and beat 1 already moves.

`kit.hero(S, object | () => THREE.Box3)` names what the scene is about. In a `kit.world` scene give it a `THREE.Box3` around your thing; there it is checked only when you declare it. The camera focuses on it, and the review checks at every beat's end that it is on screen, big enough and clear of the caption. Return another box per beat if the hero changes.

`kit.captions(S, spec.beats)` sets the type and `captions.update(state)` shows it. `{ places: [null, { x: 115, y: 650, size: 82, maxWidth: 1250 }] }` puts the words of single beats somewhere else, for example into calm water when the sky gets bright. Beats with `figure` and `unit` lead with a very large number. The picture behind the text is darkened only as far as needed (`scrim`); that shade stands from the first frame of the scene, so do not light the picture brighter to make up for it. A beat may let its line start late (`wait`, seconds) and leave early (`until`, seconds): `kit.captions(S, spec.beats.map((b, i) => i === 1 ? { ...b, wait: 2, until: 7 } : b))`; where no word stands for more than a second, the shade goes too. At the next step the old caption leaves within .7 s and the new one waits for it, both without your help. A bright world wants dark type: `kit.captions(S, spec.beats, { ink: 'dark' })`. White type on a bright sky needs so much shade behind it that the sky turns to mud. A single beat can set `ink: 'dark' | 'light'` for type on a bright picture and `say: .5` to start the caption in the middle of the beat, after the thing has happened.

`kit.label(S, text, { size: 34, tint, font })` pins a short label to a 3D point: `label.place([x, y, z], show)`. It takes the muted colour of the palette; on a bright picture give it a dark `tint` (`'#10222e'`). The review reports `label` when it cannot be read. Dimension lines, notes on paper strips and crop marks: [marks](flat.md#marks-in-a-3d-scene).

`const cues = kit.cues(); cues.update(state, [[p1 > .3, 'thud', { gain: .8, pitch: 1.1, pan: -.2 }], …])` fires a sound once while playing forward, at the frame where the thing happens. Names, schemes and places: [sound guide](sound.md).

`kit.tick(S, state, light)` first and `kit.finish(S, target, state)` in `render`.

## Flat 2D posters

Print, mechanisms, charts that leave their page and words as pictures have their own guide: [flat scenes and flat marks](flat.md). It also has the marks for 3D scenes (`kit.measure`, `kit.note`, `kit.frame`, `kit.fly`).

## The scene in the topic JSON

Give the scene a lowercase id without a number at the end, add it to `sequence`, and give it an entry in `scenes`:

```json
{
  "title": "The other receipt",
  "module": "./scenes/receipt.js",
  "transition": "wash",
  "sound": { "scheme": "climb", "place": "canteen" },
  "assets": { "register": "models/register.glb", "tiles": "models/tiles.jpg" },
  "options": { "beef": "@beef-protein" },
  "beats": [
    { "caption": "…", "fact": "beef-protein", "notes": "…", "seconds": 5, "hold": 4 },
    { "figure": "113 ×", "unit": "as much", "fact": "beef-vs-peas", "ink": "light", "say": .4, "notes": "…" }
  ]
}
```

`say` is the share of the beat at which the caption starts to rise. It rises on a slow curve, so the first letters can be read about half a second later: for words that have to stand at 4.2 s of an 8 s beat, write `.46`.

Beat fields: `caption`, `figure`, `unit`, `source` (filled from the facts when empty), `fact` or `facts` ([ledger](research.md#the-facts-ledger)), `illustration`, `notes`, `seconds` (default 4), `delay`, `hold` (default 3), `ink`, `say`, `look` (`dark`, `bright`, `even`: a deliberate exposure the review should not flag), `written` (the sentence that stands in the picture instead of a caption, so the checks can read it), `music`, `room`. `"@id"` in `options` becomes the value of the fact, `"@id/100"` a hundredth of it, so the picture is computed from the ledger. `spec.options` and `spec.beats` arrive in the scene. One file can hold several scenes of the same place: branch on an option such as `part`.

Transitions: `fade`, `carry`, `portal-in`, `portal-out`, `daybreak`, `line`, `slam`, `tear`, `flaps`, `wash`. Set it on the scene that comes in, and choose the one that carries what the two scenes share ([which cut](choreography.md#which-cut-for-which-hand-over)).

## The factory contract and cuts

The module is one synchronous expression, `(ctx, spec) => { … }`. Return `update(state)` and `render(target, state)`, plus any of `resize`, `enter`, `exit`, `dispose`, `portal`, `carry`. Create everything while the factory runs. Derive every frame only from `state.beat`, `state.p[i]` (progress of beat i, 0 to 1), `state.t`, `state.dt`, `state.dir`, `state.enter` and `state.exit`, so any beat can be opened directly and stepped backward. No randomness without a seed, no memory between frames: a simulation is either computed in the factory for all times or written as a function of `p`.

`portal-in` uses the destination's `portal.in(state)`, `portal-out` the source's `portal.out(state)`; `kit.screen` and `kit.card` provide both, and `portal: kit.portal(S, mesh)` turns any flat mesh in the picture into one: a window, a poster, a page, a phone. That is the cheapest strong cut there is: the camera looks at the window, and the next scene grows out of it. For anything else, `ctx.cinema.projectQuad(mesh, camera, width, height)` returns its corners and `ctx.cinema.portalQuad(corners, weight)` interpolates from the full frame to it; return `{ c, a, shade }`. `carry: kit.carry(S, thing)` in both scenes lets one thing stand still while the next world grows around it. `ctx.cinema.previousFrame()` is the image of the previous scene, or `null` when the scene was opened directly.

A scene with a stage that computes its picture itself ends with `S.present(img, target, { exposure, contrast, …, time: state.t })`: grade, shade behind the caption, type. `kit.finish` and `kit.world` do this for you. `S.seen('#73430e')` is the light that the grade turns into this colour on the screen (`S.seen.glsl(…)` for a shader, `SEEN(#73430e)` inside `kit.world`): use it for sky, haze and lamps whose colour stands in a script. Without the kit: `ctx.gfx.draw(scene, camera, frame)`, `ctx.gfx.pass(fragment, uniforms)`, `ctx.gfx.post(frame, target, { exposure, bloom, … })`, `ctx.overlay()`, `ctx.text()`, `ctx.sfx(name, { gain, pitch, pan })`.

## Review it like a director

1. `review.mjs deck.html review/ scene-id` saves the end frame of every beat and the cut. Add `--strips` for a film strip of every beat, four frames each: it shows whether something happens, and whether the picture then stands.
2. Read each frame without its caption. Does it still say the claim? Is there one hero? Where does the light come from? Is anything milky, flat, grainy or cut off?
3. Zoom into the hero at 1920 × 1080 (`--size 1920x1080`). Look for soft textures, holes, floating feet, shadows without a caster.
4. Fix the weakest frame first and look again. Two or three rounds are normal; the peak scene takes more.
5. Play it with sound, forward and backward, and open each scene directly with `deck.html#scene-id`.

## Traps

- **Dark objects outdoors:** the sun stands behind them. Turn `sun` until the side the camera sees is lit, or go round to the lit side. `review.mjs` reports `hero-dark`.
- **Only a part of the picture should get dark:** do not lower `exposure`, it takes everything. Take the light away where it belongs: `window`, `pool`, a lamp's `gain`, or `wall.uniforms.liftK.value` of one `kit.surface`.
- **Milky interior:** `fog` too high for the size of the room. Divide it by ten before touching anything else.
- **Light looks dead:** the sun is in front (azimuth near 0). Turn it to the side or behind.
- **Nothing casts a shadow or everything does:** the hero is outside `shadows({ center, radius })`, or a backdrop or window wall casts (`noCast`).
- **The arm of a lamp glows, its shade is dark:** the light was placed by guess. Use `in: lampModel` instead of `at`.
- **A lamp stays dark:** its own housing stands in front of the bulb. Give the housing `noCast` and put `at` below it.
- **A white object is blue in the shade:** lower `cool` or `fillI`. Grey and lifeless: raise `bounce`.
- **Grain or stripes across a bent sheet:** the sheet shades itself; use `print`, `prints` or `tape`, which throw the shadow of their real shape.
- **A close-up looks soft:** the texture ran out. Pick the right `detail`, take a model with larger textures (`--tex 2048`), or move the camera back.
- **A model stands in the floor, lies on its side or is tiny:** use `turn`, `height`, and check `.box`; look at the credit's page for the real size.
- **Two objects from different files do not match:** give both the same `rough` and a touch of the same `tint` with `mix: .2`.
- **A car drives backwards:** files disagree about which side is the front. Render one still of everything that moves, and turn it by `Math.PI` where needed; lamps and wheels do not tell you, the cabin does.
- **Paint looks like coloured paper at dusk:** `tint` keeps the brightness of the texture, `lift` changes it. Dark cars need `lift: .1` to `.3`, not a darker `tint`.
- **The whole object is white, black or missing:** the shader did not compile. The console says so (`review.mjs` prints it); in `kit.shader` the usual reason is `cameraPosition`, which is not declared there: pass your own uniform (`uEye`).
- **Steel looks like stone:** show the face that only metal has (turned grooves, a cut edge, a stamped number) before a broken or rusty one. Bare metal hardly scatters light. Take most of the diffuse part away and let each face show what it mirrors: bright towards the opening, nearly black beside it.
- **Bands in fog or clouds of a `kit.world`:** the steps get longer and the random offset covers only the first one. Sample at `X + step * j` and add the whole step to `X`.
- **Something shows below the water or runs out into nothing:** in a traced picture the water, the sky and the far plane are drawn by your own code. A hit counts only if it is nearer than the water, and a road, a pier or a wall needs an end: a bank, a hill, fog.
- **Thin things break into pieces when the camera leaves:** the distance to them is only computed near them. Outside that range return the distance to the plane they stand in, so that no step jumps over it.
- **GLSL:** the code is GLSL 3. `flat`, `smooth`, `sample`, `filter`, `input` and `output` are reserved. A `//` comment inside a one-line string swallows the rest of the line.
