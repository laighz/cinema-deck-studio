# Worlds: fourteen techniques, ready to start from

A world is a scene computed per pixel (`iceberg` is the exception: it says the same kind of thing and is built from library objects, because that was sharper and forty times cheaper): no meshes, and no images except the scanned [skins](#skins-what-people-built-needs-a-scan). Each file in [`scenes/worlds/`](../assets/fidelity/scenes/worlds) shows one technique at full quality with a motif of its own. `new-scene.mjs <id> <folder> <world>` copies it into your topic, where you change it.

1. [Which world for which claim](#which-world-for-which-claim)
2. [Use it as it is, or change the motif](#use-it-as-it-is-or-change-the-motif)
3. [What each technique does](#what-each-technique-does)
4. [The engine: kit.world](#the-engine-kitworld)
5. [Traps](#traps)
6. [Speed](#speed)

## Which world for which claim

Start from the claim, never from the list. Say the claim in one sentence, find the row that means the same, then ask whether the motif belongs to your topic.

| The claim says | World | Its three beats |
|---|---|---|
| it is older or deeper than a life | `traced` ([guide](traced-worlds.md)) | a lantern on rock, sunrise shows the height, the thin top layer |
| what you see is the small part | `iceberg` (a kit scene, does not count as a world) | the tip against the sun, the lens sinks until the water cuts the picture, down and round the body while a ship passes over it |
| the sum is out of proportion | `coins` | the foot of a pile, it enters the clouds, its top above them |
| this weighs more than that | `scales` | one side loaded, the second weight tips the beam, the heavy pan |
| it starts small and feeds itself | `snowball` | 8 cm beside a pine cone, 2 m through a fence, 18 m above a hut |
| it is spread unevenly over parts | `stamps` | one stamp, the whole sheet, every stamp swells by its value |
| one of them is a person, all of them are a number | `lanterns` | one light at the shore and what it reaches, a few hundred on the lake, lights to the horizon; a share goes out |
| it happens at home, in one house in five or in all of them at once | `homes` | a dark house on a wet street, a light goes on; the camera rises and a town lights up to the horizon; a share of the homes changes, or the dark comes over the hills row by row |
| it concerns everyone, or a thin limit | `planet` | low over a coast, sunrise through the line of air, the whole globe |
| the same place has two futures | `valleys` | today, a line brings in the other world, the line moves |
| everything hangs on one word or figure | `word` | plaster, then metal, then ice |
| look back at the way we came | `recap` | the talk's own pictures on stones in a lake, a flight along them, the whole row |
| now it is your turn | `page` | the question printed on a sheet, its corner lifts, the last picture lies below |

At most two or three worlds of this kind per deck; at the fourth the build stops. Next to them put scanned objects, a landscape, water or a crowd, so that every scene looks like its own place.

## Use it as it is, or change the motif

Copy a world unchanged only when its motif **is** the claim: a sum of money as coins, a comparison of weights as scales. Otherwise keep the technique and change the thing. The distance function `map` holds the shape, `world` holds the light, and you rarely need to touch both.

The build compares your file with the templates, without numbers, colours and labels, and warns when little else has changed. If the template's thing really is your claim, write the reason into the board: `"render": { "unchanged": "the claim is a debt, and coins are the debt" }`. `word`, `recap` and `page` take their motif from your text and your slides and are never reported. `node assets/fidelity/copied.mjs scenes/*.js` prints how much of a template is left.

| World | Same technique, other motif |
|---|---|
| `iceberg` | a reef under a boat, a mangrove and its roots, an oil rig, a seed under soil |
| `coins` | plates, tyres, books, parcels, phones: anything flat that piles up |
| `scales` | any still life in window light: a desk after closing time, an empty workshop, a kitchen at six |
| `snowball` | a dust devil, a wave, a spark that becomes a fire, a rumour as a ball of paper |
| `stamps` | seed bags, tiles, chocolate, a calendar, keys of a keyboard |
| `lanterns` | windows of a city, glowing plankton, phone screens in a stadium, candles |
| `homes` | a camp site, a harbour of containers, a street of shops, wards of a hospital, tents after a quake: one lot, repeated |
| `planet` | an orange, a cell, an eye, a drop of water: spheres with a thin skin |
| `valleys` | a street, a reef, a field, a room with and without the thing you talk about |
| `word` | a logo you may use, a date, a chemical formula, a sign |

Then make it yours: the topic's own place, one detail only this talk could have, your light. Two decks must not share a frame. Name the shot in the board (`unfilmable`), write the world's name into `render.world`, and put numbers into options with `"@fact-id"`.

If the picture shows a quantity, it must be right or say that it is not. The volume of the irons in `scales` follows the values; the height of a stamp follows its value. The homes that change in `homes` are the share you give, but the town is invented. The share of ice above the water in `iceberg` is computed from the volume of the body (`kit.waterline`). The pile in `coins` and the thickness of the air in `planet` are drawn, not measured: do not let a caption read them as a measurement, or set the dimensions in the code from your facts.

## What each technique does

| World | How the picture is made |
|---|---|
| `iceberg` | Not computed ray by ray. A scanned boulder is painted as ice (`paint`), floats at the height its own volume asks for (`kit.waterline`), and stands in the kit's sea with the split view (`sea.split`), the sun behind it. The traced version of the same picture ran at 4 to 20 frames a second on an M4 and was soft; this one is drawn like any other object. **Before you compute a world, ask whether a scan with another skin says it.** |
| `coins` | The cloud is a density, sampled 44 times along the ray, with four samples towards the sun at each step. The pile's shadow inside the cloud is one formula, not a march. The milled edge fades out before it gets smaller than a pixel. |
| `scales` | One function `win(p)` answers "how much window light arrives here?": panes, bars, softer with distance. Walls, brass, beams and dust all ask it. The window's sky and the lit floor are two area lights without shadows. Brass mirrors one real second hit. |
| `snowball` | The ball keeps its size and the world shrinks around the tip of its track. Snow detail is a set of octaves that hand over to each other, so every scale looks equally fine. Things have real sizes in metres. `radius` takes your three sizes (last one 3 to 12 m); cone, fence and hut find their place by themselves. |
| `stamps` | The canvas stores tone, not colour, and the shader engraves lines whose width carries the tone. They stay sharp at any distance. Figures stand at the head of a level face, because print on a swollen shoulder cannot be read; keep them to six characters. The perforation is a 2D distance function. |
| `lanterns` | The ray walks from cell to cell and models a lantern only where it passes one. Rows are shifted at random so no grid shows, and a current decides which cells are taken, so the crowd has a shape and stragglers. Where a lantern is smaller than a pixel, its average light takes over. The water repeats the same walk with the mirrored ray. The bank with grass and stones is made of library objects that stand in the traced picture. |
| `homes` | One lot (house, hedge, tree, lamp) repeats without end; a number per lot decides size, roof, paint, garden and which windows are lit. A window is not a bright rectangle: the ray goes on into a room with a lamp, a picture, a curtain, sometimes a person. Behind 640 metres every home is one dot of light, in cells that grow with the distance. The road reflects once. `kind`: `colour`, `dark` or `blackout`. |
| `planet` | A sphere is solved exactly. One function gives sunlight after its way through the air. Ground, clouds and an 18-step integral of the air all use it, so the blue rim and the red dawn come from the same lines. |
| `valleys` | One terrain, and one switch per pixel that says which climate the ray sees. Ridges, trees and bridge therefore line up across the divider. Trees stand in cells; the dry world shows the same trees, dead. |
| `word` | Canvas text becomes a distance field in JS, is extruded and traced. A noisy front carries one material into the next, and ground, sky and sun go with it. Ice bends the ray on the way in and on the way out. |
| `recap` | Pictures of earlier scenes (`ctx.snapshots`) lie in one atlas. Panels and stones are hit exactly, also in the reflection. |
| `page` | The sheet is one exact bend: flat, roll, straight. Print, light and shadow follow it. |

Options are in the first comment of every file.

## The engine: kit.world

`world.mjs` does what all of them share, so a new world is a shape and a light.

```js
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ palette: 'dusk' }), caps = kit.captions(S, spec.beats);
  const W = kit.world(S, { dof: true, uniforms: { uOpen: 0 }, glsl: {
    map: `uniform float uOpen; float gM;
      float map(vec3 p, float px, bool fine){ float d=p.y; gM=0.; float b=length(p-vec3(0.,1.,0.))-1.; if(b<d){ d=b; gM=1.; } return d; }`,
    world: `vec4 world(vec3 ro, vec3 rd, float px, float j){ float t=march(ro,rd,.1,80.,px,96,.9); if(t>80.) return vec4(.2,.3,.5,80.);
      vec3 p=ro+rd*t, n=normal(p,max(px*t,.002)); map(p,px*t,true); float m=gM;
      float s=shadow(p+n*.02,uSun,.05,30.,12.,j)*max(dot(n,uSun),0.); return vec4((m>.5?vec3(.7,.2,.1):vec3(.5))*(s*vec3(6.,4.5,3.)+occlusion(p,n,.5)*vec3(.2,.3,.45)),t); }` } });
  W.sun(40, 20); W.lens.aperture = .03;
  return { resize() { W.reset(); },
    update(state) { W.shots(state, [{ pos: [0, 2, 9], look: [0, 1, 0], fov: 45 }, { pos: [3, 1, 4], look: [0, 1, 0], fov: 50 }]); caps.update(state); },
    render(target, state) { W.render(target, state, { shafts: .1, post: { exposure: 1 } }); } };
}
```

- **You write** `float map(vec3 p, float px, bool fine)` (leave it out when `world` finds its surfaces by formula, without marching): the distance to the nearest surface. `px` is the size of a pixel at that point: fade out every detail smaller than it. `fine` is false for shadow and occlusion rays: skip small detail there. And `vec4 world(vec3 ro, vec3 rd, float px, float j)`: the colour of one ray and the distance it went. `j` is a random number per pixel and frame: use it to shift volume steps.
- **You get in GLSL** `nz` (four smooth noises), `fbm`, `h1`, `h2`, `smin`, `smax`, `rot`, `box`, `box2`, `rod`, `disc`, `toLin`, `fresnel`, `halo` (exact glow of a lamp along a ray), `sat`, `shine` and `gloss` (light on a real material, see below); with `skins` also `skin`; after `map` also `march`, `normal`, `occlusion`, `edge`, `shadow`, and `spent` (true when the last `march` ran out of steps in the open air: that is no hit, whatever distance it gives); uniforms `uSun`, `uT` (seconds), `uP` (progress of the first four beats), `uRo`, `uX`, `uY`, `uZ` (camera). `box(p, halfSize, radius)` and `disc(p, radius, halfHeight)` take their sizes as halves.
- **Colours of a script are colours on the screen.** Write `SEEN(#73430e)` in the GLSL and you get the light that the grade of this world turns into that colour. Without it a value read off a picture comes out brighter or darker, and you spend your rounds on correcting it. It is for what you return as finished light: sky, haze, a lamp, a wall that is painted as it looks. The colour of a surface that you still light yourself is a different thing: `toLin`. If you change the grade, hand it to `kit.world(S, { post: { exposure: 1.1 }, … })`, not only to `render`, so that `SEEN` knows it. Bloom, vignette and grain come on top.
- **You get in JS** `W.sun(azimuth, elevation)` (0 is straight ahead, so the picture is against the light, and 180 behind the camera; the `sun` of `kit.stage` counts the other way round, from behind the camera. With things from the library in the picture call `W.sun()` without numbers: it takes the sun of the stage, and both halves agree), (Sides: a camera that looks along +z has +x on its **left**, one that looks along -z has it on its right, as in every right-handed scene. Put the camera at positive z and look towards the origin, and right is right.) `W.shots(state, keys, { sway, log })` with one key per beat (`log: true` for rides through scales; a key takes `pos`, `look`, `fov` and `from`, `to`, the share of the beat in which it moves; `ease`, `start`, `hold` and `via` belong to `kit.shots`), `W.camera(pos, look, fov, roll)`, `W.lens = { focus, aperture, max }` with `dof: true`, `W.u` (your uniforms: set `W.u.uOpen.value`), `W.reset()`, `W.render(target, state, { shafts, post })`. `kit.label` works with the camera of the world. `kit.canvas(w, h, draw).t` is a texture painted on a canvas.
- **Sharpness** `quality` is the share of the full resolution, .5 by default. A quiet wall seen from close up gets the warning `soft`: give it finer detail first, then raise `quality` towards .8 and look at the frame rate again.
- **It does for you** half resolution with a grid shifted every frame, the previous frame reprojected and blended in, depth of field, light shafts, grade and overlay. After a jump it renders `warm` frames at once, so stills are clean.

### Things from the library in a world

Whatever stands in `S.world` (`kit.model`, `kit.models`, `kit.grass`, your own mesh with `kit.surface`) is drawn as well and put in front of or behind what the rays hit, by distance. Use it for the foreground: grass, stones, a railing, a table edge. A traced world without a foreground looks like a model railway. **Never paint a lawn in the shader and leave it at that**: a pattern of noise is flat from close up. Lay blades over it, `const g = kit.grass(S, 0, { height: .1 })` for level ground or `(x, z) => y` with the height of your own ground, and `g.hug([x, z, radius])` round the things that stand on it; the blades take their colour and light from the picture below them. Light the things with `kit.lamps` or the sun of the stage so that both halves agree. The lens blurs them by distance like everything else: a small thing near the camera is only sharp when `W.lens.focus` lies on it, so set the focus in every beat that shows one. Meshes under a traced water surface have to end at the water.

### Skins: what people built needs a scan

Noise makes rock, snow, cloud and sand. It never makes a board, a road or a painted beam: coloured noise on a smooth box is the "toy plastic" every critic names first. Give those shapes a scanned surface. The shape stays computed, the skin comes from the library:

```
node assets/fidelity/models.mjs surfaces rough wood --sheet sheet.png      # look at the sheet, then
node assets/fidelity/models.mjs get-surface rough_wood <task folder> timber
```

List it in the scene (`"assets": { "timber": "models/timber.jpg" }`, the slope picture comes along) and in the world. This is the whole material of a gate post in the sun:

```js
const W = kit.world(S, { skins: ['timber', 'concrete'], glsl: { map: `…`, world: `
  vec3 mySky(vec3 d){ … }
  vec4 world(vec3 ro, vec3 rd, float px, float j){ …                              /* hit at t: p, n = normal(…), ao = occlusion(…) */
    vec3 face = n;                                                                /* the plain normal, for the shadow ray */
    Skin s = skin(0, p + vec3(id*2.7, id*.5, 0.), n, rd, px*t, .5, 1.);           /* which skin, point, normal, ray, pixel width, metres per tile, relief */
    vec3 col = s.col * 2.2; float rough = .72 - .3*s.h; n = s.n;                  /* true colour of the scan, height -.5 to .5 */
    col = mix(col, vec3(.40,.33,.25), .4*edge(p, face, .012));                    /* worn along the edges */
    float sun = shadow(p + face*.01, uSun, .02, 12., 14., j);
    vec3 c = shine(col, rough, 0., n, -rd, uSun) * SUNC * sun                     /* matt part and highlight */
           + col * mySky(n) * ao                                                  /* light of the sky */
           + gloss(col, rough, 0., n, -rd) * mySky(reflect(rd, n)) * ao;          /* what the surface mirrors */
    … } ` } });
```

- **Every piece gets its own cut.** Shift the point by something that differs per board, slab or beam (`id*2.7`), and vary the brightness a little (`.85 + .3*h1(id)`). Count `h1` in whole numbers or in odd steps (`h1(i)`, `h1(i*7.3+1.7)`): in steps of 9.7 it is no longer random, and a whole shore stood without lamps because of it. The same stain on every board gives the trick away.
- **Turn the point, not the picture.** The scan runs along x and y of the point you pass. For a post or a slanted brace swap or rotate `p`, `n` and `rd` together, and turn `s.n` back the same way: `Skin s = skin(0, p.yxz, n.yxz, rd.yxz, …); n = s.n.yxz;`
- **Another colour of the same stuff:** `s.col / sMean[0]` is the scan without its colour. Multiply it with the paint you want: `vec3(.56,.06,.03) * clamp(s.col/sMean[0], .4, 1.8)`.
- **You compute the shape, the scan brings the structure.** Where the rust is, where paint has come off: a mask of your own with a hard edge (`smoothstep(.35,.65, m + s.h*.5)`, the height of the scan frays it). Inside it the scan gives colour and grain. The stains of the scan itself, stretched over metres, are soft blots: two critics out of two chose the older picture without them.
- **Traces of use are the picture:** joints every few metres, lines worn away where wheels run (`1. - .75*smoothstep(.3, .6, noise - s.h)`), rust that starts at `edge()` and runs down. No mended patches with straight edges: both critics took them for a broken texture.
- **`metal`** (third number of `shine` and `gloss`) is 1 for bare metal: then its colour tints the highlight and there is no matt part, so it lives from what it mirrors. Painted steel is 0.
- `size` is the real width of the scan, `get-surface` prints it. Half of it is fine for a thin board, ten times is a smeared poster.
- Rock, ice and ground may take one too (`rock`, `soil`, `snow`, `concrete` lie in the library), mixed with your own large shapes.

Two critics saw eight pairs of frames, before and after, without knowing which was which and with the sides swapped between them. They agreed on every pair: wood, walkway, railing and far shore won, the two that lost became the rules on stains and on patches above. On a contact sheet nobody sees the difference (11.0 against 10.7), so judge material at full size.

The example deck uses it for a road, a railing and a rusted steel eye ([bridges](example-deck.md)).

### Water

Water is a mirror with a grain. Three rules, taken from pictures that hold up:

1. **Give it something to mirror.** A bright strip at the horizon under dark cloud, or lamps. Then every wave has a light and a dark flank. Under an even sky the best waves are a grey sheet. In a kit scene: `kit.sky(S, { ceiling: { cover: .86, edge: .15 } })`, and `kit.ocean` mirrors it by itself.
2. **Never shake the slope with noise per pixel.** That turns every edge into crumbs. `kit.waves` computes two tiles of moving waves once per frame; the graphics card filters them, so edges are clean near the lens and calm far away.
3. **Show the ground where it is shallow.** Pebbles lit through the surface near the shore, nothing but dark further out. Red goes first with depth.

```js
const sea = kit.waves({ size: [13, 2.3], slope: [.05, .075], dir: 1.9, spread: 1.1 });   // tiles in metres, steepness, wind direction, how mixed the directions are
const W = kit.world(S, { waves: sea, glsl: { … } });
// in world(): e = normalize(rd.xz), fx = px * t is the width of the pixel on the water
// float v; vec2 s = ripple(p.xz, vec2(-e.y, e.x) * fx, e * fx / max(-rd.y, .015), v); vec3 n = normalize(vec3(-s.x, 1., -s.y));
```

Foam painted from noise becomes paint scraps thirty metres long. With `waves` you also have `whitecaps` for water seen from above: breakers of three sizes, each with its own direction and age, gathered where the gust is strong, a sharp edge in front, a veil behind, and old foam in streaks along the wind. (The first version had one size and one direction; two critics saw "a stamp", "birds", "confetti".)

```glsl
vec2 fo = whitecaps(p.xz, fx, 1.);                      /* metres, pixel width, wind 0 to 1 */
c = mix(c, vec3(.055,.235,.235), fo.y*.62);             /* bubbles make the water turquoise */
c = mix(c, vec3(.80,.86,.86), fo.x*.85);                /* foam is matt: no mirror in it */
```

`v` is the spread of slopes inside one pixel: scatter the mirrored ray by `sqrt(v)`, and far lights stretch into columns the way they do on a real lake. One scattered ray per pixel is a throw of dice, and it stays visible as hard crumbs ("pixelated speckle", said three critics). Tell the engine which pixels throw dice by returning their distance with a minus sign; it averages those over more neighbours of their kind, sideways as waves lie, and over more frames:

```glsl
vec2 rough = (h2(gl_FragCoord.xy+uFr*7.) + h2(gl_FragCoord.yx+uFr*11.) - 1.) * sqrt(v) * 1.6;      /* added to the slope before reflect() */
if (sqrt(v) > px*1.5) dice = -1.;                                                                  /* wider than a pixel or two */
… return vec4(c, dice * t);
```

The same works for any rough mirror and for light that is scattered at random. Do not mark pixels whose detail is meant: dots, foam, stones. In the slope, ask `ripple` for a little less width than the pixel has (`fx*.6` across, `fx*.4` along the view), or the water turns into watercolour. Multiply `s` with a slow, wide noise: smooth and ruffled patches side by side make it a lake and not a pattern.

Build order: silhouette in grey, then light, then material, then air. Look at a still after each step. The order and the reasons are in [traced worlds](traced-worlds.md#build-order-for-a-new-traced-scene).

## Traps

- **Black pixels:** `normalize` of a zero vector, a square root of a negative number. `pow()` of a negative number was the third one: software and most cards return a value, Apple's return none, and a third of a night sky was black on a MacBook. The deck now repairs `pow` in every shader by itself, and the tests play Apple's rule.
- **A white wall in the middle of a ride:** `exp(-depth)` with a depth that turns negative above the surface explodes. Write `exp(-max(depth, 0.))`. End frames do not show it, `motion.mjs` does (`flash`).
- **The whole picture is black but the caption is there:** the shader did not compile. A `//` comment inside a template line swallows the rest of that line: use `/* */`. The browser console names the line.
- **The picture stays empty without any error, or turns white:** the shader is too long for the driver. `map` is copied into every place that calls it. Call `march`, `normal`, `shadow` and `occlusion` once each in the source, choose the ray first, and share the result between branches.
- **Pale discs or dark halos around an object:** a bounding volume that returns a small distance to shadow rays. Return the distance plus the margin that is really there.
- **Fins at cell borders:** take the minimum of the own cell and the distance to the cell border plus a small margin.
- **Tall ghosts behind a field of small things:** a map that shortens every step at the border of its cells can run out of steps near the horizon, and the last point is then shaded as if it were a hit. Ask `t<far&&!spent`. Start the march at a plane just above the tallest thing, and treat a ray as sky when its distance at the end is still larger than a few pixels.
- **Wood, steel or a road like a toy:** noise with a colour, lit by one `dot(n, uSun)`. Take a scanned skin and `shine` with `gloss` ([skins](#skins-what-people-built-needs-a-scan)).
- **Hundreds of the same, and nobody to look at:** a field of equal things (cells, stalks, windows) needs one that is different: nearest, lit from the side against a dark part of the picture, and the one that breaks, opens or goes out. The others are its echo.
- **Swimming detail far away:** something smaller than a pixel. Fade it with `px`.
- **Lights on the horizon that crackle:** a pixel on flat ground covers a metre across and a hundred metres along the line of sight. A dot must be at least one pixel large in both, and the long side follows the sight, not the z axis: in the middle of the picture you do not see the difference, at the edge the dots become strokes that jump. Lay them in rings around the camera path (`distant` in `homes`). No still shows this fault, and samples a quarter second apart do not either. `motion.mjs deck.html --flicker` runs the end of every beat in sixtieths of a second and names the place. The same goes for the windows of a distant town: a cell of at least four pixels, a lit pane of three, soft edges.
- **Beams wash out a picture under water or in a room:** set `shafts` to 0 there and compute the light in the volume.
- **A camera at a boundary** (waterline, cloud edge): lower `sway`, a hand's breadth decides what is seen.

## Speed

Measured on an Apple M4 at two megapixels, second run: every world held 60 frames a second except the old traced `iceberg` (15 to 20, since replaced), but the traced rock, `scales` and `snowball` held it with a quarter to a third of the rays, and that is visible as blur. `homes` is among the fluent ones. The cost in software rendering says nothing about the graphics card.

When a frame takes too long, the engine first computes the world with fewer rays and leaves type and objects sharp; only then the picture of that scene loses resolution, and the next scene starts afresh. The first two steps (to about a third of the pixels per axis) are taken to reach 60 frames a second, the last two only below 36. After two and a half smooth seconds the rays come back. To see what a slow computer will see, open `deck.html?trace=.25`; a scene that falls apart there needs larger shapes and fewer lines thinner than four pixels. Open `deck.html?bench` on the machine that will present, or build with `--bench` for a file that starts the run by itself. The table names for every beat the time on the processor (`cpu`), on the graphics card (`gpu`), the resolution (`res`) and the share of rays (`trace`), and under it stands what was loaded when. If a world stays slow, set `quality` in `kit.world` to .4, then lower the step count of `march`, then the volume steps.
