# Author a new scene

New scenes are the default. Each claim of the talk gets its own world, built in the reference renderer so it shares the post-processing, typography, cuts and sound of the reference. Begin with what the audience should see change at each advance. Then build that change with the scene kit, look at the frames, and revise until they hold up next to [the reference frames](frames.jpg). Those frames are a look target only: never reuse their words, numbers or subjects.

## What makes the reference look expensive

Study [frames.jpg](frames.jpg) before you design. Every frame follows the same rules.

1. **A world fills the frame.** Sky, sea, clouds, a lit room, a landscape to the horizon. Never an object floating on flat black or flat colour, and never a grid of boxes on a floor.
2. **One hero object, big.** A wall, a boat, a calendar, a sphere. It takes a third of the frame or more and sits right of centre or low, because the caption owns the top left.
3. **Light with a direction.** One warm key (often a low sun), a cool fill, atmospheric haze that lightens distant things, bloom only on real highlights.
4. **Few colours.** One palette per scene, one accent for the thing that matters. The accent appears when the claim lands.
5. **The camera moves with intent.** Each beat ends on a composed shot. The move between shots reveals something: scale, a hidden part, a second object.
6. **Type is large and short.** One statement in the display face, a small source line under it. A key number can be the hero: very large, unit underneath.
7. **The change is physical.** Things grow, tilt, rise, flood, split or light up. The audience can explain the claim from the motion alone.

## Avoid what makes scenes look cheap

- `MeshBasicMaterial` or `MeshNormalMaterial`, default Three.js lights, untextured primitives on black.
- A static camera, or one that orbits without purpose.
- Rainbow colours, many accents, saturated pure red/green/blue.
- Dozens of small objects of equal weight with no hero, or boxes standing in for land, people or money. Use `terrain`, `ocean`, `scatter` and real shapes instead.
- Heavy fog or bloom that turns the frame into a beige veil. Haze is for depth, not for hiding a weak picture.
- Text drawn with DOM elements, canvas `fillText` or sprites instead of `ctx.text`.
- Captions that describe a mood instead of the fact on screen (see [writing](writing.md)).
- Labels or objects under the caption block in the top left, and bright objects (a glowing radiator, the sun, white paper) behind light type. `review.mjs` flags a caption whose background is too bright (`caption`).
- A landscape-wide change with nothing to look at: a forest, a city or a field of lights still needs one hero in it (a single tree in a clearing, one lit house, the lake), framed right of centre.
- Skipping `ctx.gfx.post`: without it, nothing gets bloom, grain, vignette or halation.

## Start from a recipe

Pick the [scene recipe](recipes.md) for the claim type first. Three recipes come with a template:

## Templates

Run `node /path/to/assets/fidelity/new-scene.mjs <scene-id> <topic-folder> [exhibit|summit|valley|poster]`. It copies a template to `<topic-folder>/scenes/<scene-id>.js` and prints the JSON entry. All four templates already work in the reference look, with cuts, captions, labels, sound cues and audio parameters.

| Template | World | Built for | Options |
|---|---|---|---|
| [`exhibit`](../assets/fidelity/scenes/exhibit.js) | A dark room with a key-light pool, dust, a plinth and a wall screen | One comparison on a linear scale, an accumulation, a single symbolic object | `object` (`bars`, `stack`, `sphere`), `values`, `labels`, `valueLabels`, `highlight`, `palette`, `tilt` |
| [`summit`](../assets/fidelity/scenes/summit.js) | A sunset sea under a cloud ceiling, paper columns with a ruler line, light shafts | One number that dwarfs the others: the camera rides the tallest column up through the clouds, and above them only that one is left | `values`, `labels`, `valueLabels`, `highlight`, `cloud` (value at the cloud layer), `ground` (`sea`, `land`), `tickEvery`, `palette`, `tint`, `rays` |
| [`poster`](../assets/fidelity/scenes/poster.js) | Flat print graphics in signal colours: four sheets, each printed as a card in the previous one; the camera zooms from sheet to sheet | Shares (a fan of n blades), mechanisms and ratios (gears), rhythms and counts (dots, a rolling counter), anything iterative | `share`, `blades`, `ratio`, `steps`, `fields`, `labels`, `palette` (`bauhaus`, `swiss`, `editorial`, `night`) |
| [`valley`](../assets/fidelity/scenes/valley.js) | A mountain valley of patchwork fields at golden hour, a lake, forests in clumps, high clouds | Shares of land, area or resources: a share of all fields changes colour, then a smaller share lights up | `share`, `rise`, `shareTint`, `riseTint`, `labels`, `palette`, `seed` |

A template is a starting point, not the scene. Replace the object, the materials and the camera path with the picture your claim needs. Keep the kit calls that give you the look.

## The scene kit

Every custom scene receives `ctx.kit`. Compare your frames with the look targets in [targets/](targets/) (`review.mjs --compare`). It wraps the reference's look into a few calls, so a new scene starts at the right quality instead of at black.

| Call | Gives you |
|---|---|
| `stage({ palette, fov, fog, fogFall, haze, near, far, sun: [az°, el°], key: [az°, el°], msaa })` | Scene, camera, multisampled render target with depth, overlay and shared light uniforms. Palettes: `night`, `dusk`, `dawn`, `studio`, `hall` (warm interior, sunlight through a window), and for open worlds `sunset` and `gold`; each has an ACES grade with its own contrast. Use `far: 2600` for skies, seas and valleys. `fogFall` (.004–.02 outdoors) thins the haze with height; `haze: 'sky'` (default when `far > 1000`) colours it like the sky in that direction: blue-violet away from the sun, warm toward it. `sun` places the disc, `key` the light on objects. |
| `room(S, { pool, wall, floor, window })` | Interior: wood plank, stone or concrete floor and a plaster wall, sunlight falling through a window as a patch of panes centred on `pool` [x, z]. |
| `sky(S, { cirrus })` | A sky dome that follows the camera: palette gradient, sun disc and glow, thin high cirrus. |
| `clouds(S, { height, coverage, scale, thickness, wind, steps })` | A raymarched cloud slab with self-shadow, silver edges and forward scattering: a ceiling from below, a sea of clouds from above, fog from inside. Its shadows fall on terrain, water and every kit material. |
| `ocean(S, { level, amp, speed, deep, shallow, reflect, clear })` | Open water with sharp crests, foam, sky reflection, a sun glitter path and light through the waves. `reflect: true` mirrors objects and land in it. Below `level` everything is tinted by the water (visibility `clear`) and gets caustics; from below, the surface is a rippled ceiling with Snell's window. `split(y)` puts the camera half under water with the waterline at clip height y (the reference's split shot); `split(null)` ends it. `level` can rise for a flood. |
| `terrain(S, { valley, height, seed, fieldSize, lake, farms, snow, snowline, share, rise, shareTint, riseTint })` | A valley floor of patchwork fields (`farms: false` for open meadow, `snow: 1` for winter, eroded ridges by default) with hedgerows and a ragged edge, meadows, rock strata, snowy peaks and soft mountain shadows. `heightAt(x, z)` places things on it; `set('shareMix', k)` and `set('riseMix', k)` colour and light the fields. |
| `scatter(S, land, { count, area, where, shape, size, tint, sway })` | Instanced forests (`pine`, `tree`), `rock`s or other shapes on a terrain with colour variation and wind; `where(x, z, h)` decides each spot. |
| `grass(S, land, { center, radius, count, height, tint, dry, wind })` | Tens of thousands of curved blades around a point, denser near it, bending in the wind, glowing when backlit. For low shots and foregrounds. |
| `rays(S, { strength })` | Light shafts from the sun through gaps between clouds, columns and mountains. |
| `card(S, { at, size })` | A floating card for `portal-in` and `portal-out` when the scene has no screen. |
| `horizon(S, { ridges, ridgeHeight })` | A cheaper exterior: flat ridges and a plain ground. Prefer `sky` with `terrain` or `ocean`. |
| `material(S, { tint, glow, kind })` | A lit solid with shadows, rim and fog. `kind`: `matte`, `paper` (fibres, light through it), `plaster`, `stone`, `metal` (reflects sky or room), `glass` (transparent, fresnel), `wet`. `glow` lights it in its own colour as `light` rises. |
| `field(S, { layout, shape, size, tint, sway, ao })` | Many instanced objects; shapes `box` (rounded edges), `sphere`, `cylinder`, `cone`, `pine`, `tree`, `oak` (a detailed hero tree with a ragged, leafy crown for close shots), `rock`, `house` (gable roof in the `trunk` colour). `apply(i => ({ h, s, y, tint, glow }))` sets height, scale, lift, colour and glow per instance. `grid(cols, rows, spacing, origin)` makes a layout. `roundedBox(w, h, d, r)` gives a geometry with soft edges for single objects. |
| `dust(S, { count, area, tint })` | Floating particles that catch the light. |
| `line(S, points, { tint, width })` | A glowing line; `set(k)` reveals it from 0 to 1. |
| `screen(S, { at, turn, width, tilt })` | A wall screen that shows the previous slide, with `portal` and `anchor` ready for the cuts. |
| `shots(S, [{ pos, look, fov, via, ease, log, hold, roll, focus, aperture }, …])` | One camera key per beat. Beat i moves from key i-1 to key i: along a spline through `via` points, with an `ease` (`inOut`, `out`, `in`, `glide`, `expo`, `linear`), on a log distance scale with `log: true`, ending in a held frame (`hold`, default .15 of the beat). `focus` and `aperture` drive `dof`. |
| `hero(S, object)` | Names the one object the scene is about (a mesh, a group, or a function returning a `THREE.Box3`, e.g. one bar of a `field`). The camera focuses on it unless a key sets `focus`, and the review checks it at every beat's end: on screen, at least about 1 % of the frame (reference heroes fill a tenth to a third), not under the caption. Call it in every scene. |
| `shadows(S, { center, radius, soft })` | A soft shadow map over a circle around the hero; every kit surface receives it. Use it in every scene with objects on a ground. |
| `ao(S, { radius, strength })` | Screen-space ambient occlusion: contact darkening where objects stand on the ground and in creases. |
| `model(S, name, { height, at, rotY, kind, tint })` | A real 3D model as the hero. Find one with `node assets/fidelity/models.mjs search <noun>` (Objaverse 1.0, 800k objects; only CC0, CC BY and CC BY-SA are offered), download it with `models.mjs get <uid> <topic-folder> <name>`, list it in the scene's `assets` (`"boat": "models/boat.glb"`). Only the shape is used; the kit gives it material, light and shadows. The build writes the author credit into the scene's notes and stops if a model has no credit. Pick 5k–80k faces, under 4 MB, and look at the model's Sketchfab page before using it. |
| `lathe([[r, y], …])`, `extrude([[x, y], …], { depth, bevel })` | Geometry from a profile (cups, bottles, buoys, lamps, columns) or a 2D outline with rounded edges (signs, slabs, arrows, building fronts). Build heroes from these, not from boxes. |
| `dof(S, { aperture, maxBlur })` | Depth of field with bokeh on highlights; strength per shot via the keys' `aperture`. |
| `captions(S, spec.beats, { scrim })` | Reference caption grammar. Beats with `figure` and `unit` lead with a very large number. Labels avoid the visible caption block. Behind the text the picture is locally softened and darkened (lifted for dark type) only as far as needed (`scrim` 0–1, default 1). |
| `label(S, text, { size, tint, font })` | A label pinned to a 3D point; `place(at, show)`. |
| `cues()` | Sound effects that fire once while playing forward: `update(state, [[condition, 'plate', { gain, pitch, pan }], …])`. 85 names, listed in the [sound guide](sound.md#effects). Schemes, songs and places are set in the topic JSON, not in the scene. |
| `tick(S, state, light)` and `finish(S, target, state, post)` | Per-frame uniforms, then draw, post-processing with the palette's values, and overlay. |

`kit.THREE`, `kit.smooth`, `kit.clamp`, `kit.lerp`, `kit.EASE` and `kit.PALETTES` are there too. For a surface of your own, `kit.shader(S, fragment, uniforms)` returns a GLSL 3 material whose fragment receives `wp`, `wn` and `suv`, writes `o`, and can call `shade(base, normal, wp, glow)` (with shadows, cloud shadows and the key light), `fogged(colour, wp)`, `skyBase(dir)`, `envC(dir)` (what a shiny surface reflects), `shadowAt(wp, n)`, `cloudShadow(wp)`, `noise` and `fbm`. Set the globals `gloss` (specular, 0–1) and `occl` (extra key occlusion) before calling `shade`:

```js
const water = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o;
  void main(){ vec3 n = normalize(wn + vec3(fbm(wp.xz * 2. + seconds * .3) - .5, 0., 0.)); o = vec4(shade(vec3(.05, .12, .16), n, wp, 0.), 1.); }`);
```

## Flat 2D scenes

`kit.flat(S, { palette })` replaces the 3D world with posters: `bauhaus` (signal red, ultramarine, chrome yellow, mint, pink on paper), `swiss`, `editorial`, `night`. `F.poster((d, t) => { … })` adds a sheet drawn in a 1920 × 1080 frame; `F.zoom` (0 … sheets − 1, fractional) flies into each sheet's slot on a log scale while the next sheet stays sharp. The print shader adds paper tooth, fibres and a slight misregistration of the red plate. Captions, sound, cuts and the hero check work as in 3D; declare the hero as a rectangle in sheet units, `kit.hero(S, () => ({ x, y, w, h }))`.

| Drawing call | Draws |
|---|---|
| `field(c)` | The sheet's colour. Colours are palette names (`red`, `blue`, `yellow`, `mint`, `pink`, `sky`, `orange`, `green`, `white`, `ink`, `paper`, `grey`) or hex. |
| `rect(x, y, w, h, c, { r, rot, outline })` (`c: null` draws the outline only), `block(x, y, w, h, c)` | A flat shape; a painted block with dry-brush strokes and ragged edges. |
| `circle(x, y, r, c, { stroke })`, `ring(x, y, r0, r1, c, { from, to })`, `pie(x, y, r, share, c, { base })` | Discs, rings, shares of a disc from 12 o'clock. |
| `fan(x, y, r, { n, lit, spread, open })` | n blades, `lit` of them in the accent: a share out of n at a glance. |
| `gear(x, y, r, c, { teeth, rot, hole, outline })` | A gear; two gears with teeth in a ratio and rotations in the inverse ratio show a mechanism. |
| `dots(x, y, n, gap, r, { share, phase })`, `weave(…)`, `stripes(…)`, `halftone(…)`, `cards(…)` | Rhythms, patterns, fanned paper cards. |
| `line(…, { dash })`, `arc(…, { dash })` | Strokes and dashed guides. |
| `text(str, x, y, { size, font, c, align })`, `counter(value, x, y, { size, prefix, suffix })` (shrinks to stay on the sheet) | Type as an image element (fonts `display`, `displayBold`, `text`, `textMed`, `mono`, `anton`, `serif`); a number whose digits roll like a mechanical counter. |
| `colorBar(y)` | The printer's colour bar with registration marks. |
| `slot(x, y, w, h, { tilt })` | Where the next sheet is printed as a card; the zoom flies into it. Keep it 16:9. |

Rules that keep posters at reference quality: one field colour per sheet, one hero shape that fills a third of the sheet, two or three palette colours plus ink, outlines on mechanical shapes, the caption on a calm area of the field (a paper band if the picture is busy), the next sheet as a small card on the right.

## Put it in the sequence

For a new deck, keep the topic JSON and scene files together in the task workspace. Give the scene a unique lowercase ID with optional internal hyphens, such as `signal-room`, without a digits-only last segment. Add the ID to `sequence` and give it an entry in `scenes`:

```json
{
  "title": "Land for livestock",
  "module": "./scenes/land.js",
  "transition": "portal-out",
  "sound": { "scheme": "climb", "place": "field" },
  "options": { "count": 100, "share": "@livestock-land/100", "rise": "@animal-calories/100", "labels": ["Livestock: 80 % of farmland", "17 % of calories"] },
  "beats": [
    { "caption": "100 plots: all the farmland on Earth.", "notes": "Each plot is one percent.", "seconds": 4.5 },
    { "figure": "80 %", "unit": "of farmland feeds livestock", "fact": "livestock-land", "notes": "Eighty plots change colour." }
  ]
}
```

Each beat accepts `look` (`dark`, `bright` or `even`: a deliberate exposure the review should not flag), `caption`, `figure`, `unit`, `source`, `fact` or `facts` (ids from the [facts ledger](research.md#the-facts-ledger); an empty `source` is filled from them), `illustration`, `notes`, `seconds` (default `4`), `delay` (default `0`), `hold` (default `3`), `page`, `music` and `room`. `sound` names what the scene sounds like: a scheme or a song, and a place ([sound guide](sound.md)). The older field `soundBed` (a reference scene ID) still works. `assets` maps names to local PNG, JPEG or WebP files; `ctx.cinema.asset(name)` returns the embedded data URL. The [all-new example](../assets/fidelity/example-new.json) runs `summit` and `valley` into the closing questions: the cloud sea of the first scene dissolves into the valley of the second. The [hybrid example](../assets/fidelity/example-hybrid.json) puts a hand-built [prism scene](../assets/fidelity/scenes/refraction-lab.js) between two reference scenes.

## The factory contract

Write the module as one synchronous `(ctx, spec) => { … }` factory expression. An `export default` prefix is optional. Define helpers inside the factory and use the bundled `ctx.THREE` (r187). Return `update(state)` and `render(target, state)`, plus any of `resize`, `enter`, `exit`, `dispose`, `portal` and `anchor`. Allocate render targets during factory creation. Derive everything from `state.beat`, `state.p[i]` (progress of beat i, 0 to 1), `state.t`, `state.dt`, `state.dir`, `state.enter` and `state.exit`, so a shot can be reached directly or stepped backward. Gate one-time sounds to forward playback (`kit.cues` does this).

Without the kit, use `ctx.gfx.draw(scene, camera, frame)`, then `ctx.gfx.post(frame, target, { exposure, bloom, threshold, radius, vignette, grain, halation })`, `ctx.overlay()` and `ctx.text()` for type, `ctx.sfx(name, { gain, pitch, pan })` and `ctx.audio.param(name, value)` for sound.

## Join the shots

Set the transition on the destination. A `portal-in` uses the destination's `portal.in(state)`, a `portal-out` the source's `portal.out(state)`. `kit.screen` provides both. For your own surface, `ctx.cinema.projectQuad(mesh, camera, width, height)` returns its clip-space corners and `ctx.cinema.portalQuad(corners, weight)` interpolates from full frame to that surface; return `{ c, a, shade }`. A `fold` can use `anchor(state)` with the screen position, size and angle of a shared motif. `ctx.cinema.previousFrame()` returns the previous scene's image for a surface, or `null` on a cold direct link; design a fallback for that case.

## Review it like a director

1. Build, then fix every caption warning.
2. Run `node /path/to/assets/fidelity/review.mjs deck.html review/`. It saves the end frame of every beat, the midpoint of every cut and `review/contact.png`.
3. Look at `contact.png` next to [frames.jpg](frames.jpg). For each frame ask: does a world fill the frame, is there one hero, does the light have a direction, is the caption free and readable, does the frame say the claim without the caption?
4. Fix the weakest frame first, rebuild and look again. Two rounds are normal.
5. Play the deck once in a browser with sound, forward and backward over every cut, and open each new scene directly with `deck.html#scene-id`.
