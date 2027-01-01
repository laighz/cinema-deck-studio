# Five passes: how a place stops looking empty

A scene can have its hero, its light and its caption and still look left behind: smooth ground, a few objects, nothing that moves. Eyes call it empty and cheap, whatever the model quality. What is missing is almost never another kind of object. It is copies, life and light, in this order of work: light first.

Measured on the example deck: its scene `chain` had 39 parts and 3,306 copies, the picture it was held against 35 parts and 152,380 copies. Then one scene, [`stopped`](example-deck.md), was built again in these passes. Two blind critics who saw the old version, the new one and the target without names found the old one the most deserted and the new one the best made of the three.

Work on **one end frame at a time**. Render after every round, enlarge the part you worked on, lay it beside the target ([targets](targets/)), then go on. Take the style from a target, never its motif.

| Pass | What you build | Done when |
|---|---|---|
| 1. Light and colour | Only grey bodies. One warm light, blue or violet shade, the sky with its glow, haze: every layer paler than the one before it | the grey frame has depth and a mood without a single colour of a thing; mean 115 to 140 for a day, shade is never grey |
| 2. Large areas | The three areas that fill most of the frame (often water, ground, sky). At least three rounds each, enlarged beside the target | no area is one tone or one texture from edge to edge; no repetition can be found at double size |
| 3. Density | Thousands of copies of few kinds, in front, middle and back: three sizes, groups, gaps, own turn and colour. Something cut by the frame, close to the lens | fine detail comes near the target ([measure](#measure)); the front can be looked at in full size |
| 4. Life | What the script says under `## Life`: something moves by itself in front, middle and back, all in one wind | a film of three seconds of the standing picture shows movement in three layers, and nobody can point at a lone prop |
| 5. Taking away | Everything that competes with the hero, reads as a pattern or was put there to fill. Calm ground behind the words | squint: the hero is the first shape. The frame has not lost its warmth |

After every pass, or at least after 3 and 5, let two agents who know nothing look: three frames without names (old, new, target), a different order for each. **Which one looks cheapest? Which one looks deserted? Why?** Ask for the thing and the place in the picture, not for grades. Compare the new version with the pass before it, too.

## What each pass taught

**Light.** Faults of construction show best in grey: a jetty that touches no shore, a tree without a foot, boats at equal distances. Repair them now.

**Large areas.** One bad thing in the front makes a good picture cheap: a hut of plain blocks was enough to lose against the old scene. What stands closest to the lens is the best thing in the picture, or it goes.

**Density.** More is not the reason, variety is. 80,000 tufts of four bent blades looked fuller than 160,000 single blades and cost less.
- **Woods have leaves as far as the eye can tell a tree from the next one.** Smooth lumps look like broccoli in the middle distance. A crown of six puffs with 88 leaves round them (`foliage`) reads as a tree at 300 m; plain lumps (`lump`) are for the last ridge, in the haze. The user chose one version over another for the trees in the background alone.
- Roofs, fields and walls need separate tones that keep their warmth in the haze, or they turn into speckle.

**Life.** Figures are not needed, and small ones look like pegs or shop-window dummies. Traces are stronger: smoke, a lamp somebody lit, washing, a boat with its wake, traffic with uneven gaps, a gate left open, a trodden way. Each belongs to a place (washing at the hut, wake behind a boat). One wind for smoke, sails, grass and cloth. If your user wants people, build groups that do something together, never single ones.

**Taking away.** Take away the competition, not the colour. In the test scene this pass made the hut grey, the roofs dull, the fields a lawn: the hero became clearer, and both critics preferred the pass before. What had helped the hero was a dark lower edge on the bridge. Then the colour came back and the edge stayed.

**Every beat has its event.** A finished end frame hides a beat in which nothing happens. Look at the film of the whole beat (`film.mjs`) after passes 3 and 5.

## Places that are not a landscape

The passes are the same, only the words change. Large areas of a hall: floor, the thing that hangs or stands in rows, the dark. Of a desk: wood, paper, the pool of light. Density: strips, shelves, cables, sheets, rivets, grains, each in three sizes. Life: dust in the beam, a strip that swings, steam from a mug, a clock hand, light that passes a window, rain on the pane. A macro view has snow, rust flakes, a drop that runs. An empty place is a decision and needs a reason that the audience can see ([the field Life](script.md#life)).

## The parts

`kit.living` ([living.mjs](../assets/fidelity/living.mjs)) has what fills a place outdoors. Every function has its parameters in the comment above it. All of them read one light, one haze, one sky.

```js
const { air, hours, dome, solid, copies, foliage, leafage, houses, lawn, river, smoke, flock, cloths, sparks } = kit.living;
const S = kit.stage({ painted: true, /* … */ });
air(S, { cool: '#8399b5', warm: '#dccfbe', sky: { top: '#1c58a8', glow: '#f7eee0' } });   // first: everything below reads it
kit.name('sky', dome(S, { heaps: [[20, 3.6, 15, 4.6, 3.3]] }));
kit.name('woods', copies(S, foliage(11, { puffs: 6, leaves: 88, leaf: .138, limbs: 0 }), places, leafage(S, { dab: .7, thin: .16 })));
```

| For | Functions |
|---|---|
| air, sky, hours of the day | `air`, `dome`, `hours` (evening, night and morning as weights over the same world) |
| copies | `copies` with a material from `solid` (painted body), `leafage` (crowns), `built` (steel, stone), `houses` (walls with windows); `bars` for posts, planks, rails |
| bodies from the kit for what grows and for plain building | `foliage`, `lump`, `puff`, `tuft`, `plumes`, `gable`, `box`, `join`, `part`. Things people know (a boat, a car, a cabin) come from the 3D library |
| ground and water | `lawn`, `river` (wakes, shallow water, shade under decks, lamps in it), `shore` |
| what moves | `smoke`, `flock`, `cloths`, `sparks` (lamps far away) |
| numbers that look thrown | `wild`, `wave2`, `hills2`, `pick` |

A whole scene built with them: [stopped](../examples/bridges/scenes/stopped.js).

## The wide land

For a place that reaches to the horizon the kit has a second set of parts ([outdoor.mjs](../assets/fidelity/outdoor.mjs)). Each one is switched on by its own call; what it answers and what it costs stands in [techniques](techniques.md#places-outdoors-ready-in-the-kit). Every call has its options in the comment above it. The template `bay` uses all of them in this order:

```js
const K = kit.living, LENS = { at: [0, 4, 0], to: [0, 6, -60], fov: 40 }, END = K.eyes(() => LENS, [0, 0]);
K.air(S, {});
const sky = kit.name('sky', K.masses(S, { list: [[-24, 6.8, 17, 2.7, 3.3], [19, 8, 13, 4, 5.1]], veils: [[4, 16.5, 9, .9, .5, 8, 1]] }));   // 1. two masses, not five heaps
kit.name('mountains', K.ranges(S, { at: [0, 0], from: -44, to: 44, rows: [{ far: 1700, tall: 230, wide: 760, seed: 2, rock: .3, trees: 230 }, { far: 6300, tall: 960, wide: 2500, seed: 9, pale: .22, snow: 400 }] }));   // 2. the distance, before the air
// 3. the land (one grid, one function for its height), then everything that stands on it
const [low, mid, high] = K.byHeight(trees, [25, 42], END);          // what is never seen is not planted
kit.name('woods far', K.copies(S, K.lump(2, 3, .47), low, K.crowns(S, { dab: .12 })));
kit.name('woods', K.copies(S, K.lump(3, 5, .46), [...mid, ...high], K.crowns(S)));
const W = K.drifts({ lens: LENS, ground: heightAt, free: mayGrow, calm: [[.25, .8, .2, .1]] }), look = K.stalks(S, {});   // 4. the meadow: groups, and one place that stays quiet
kit.name('tall grass', K.copies(S, K.culms(3), W.tall, look)); kit.name('wild flowers', K.copies(S, K.blooms(4), W.flowers, look));
kit.name('river', K.torn(S, { sky, bed, ahead: [0, -1] }));         // 5. water, after everything it mirrors
K.weather(S, { half: 700, most: .56, lift: 9 });                    // 6. the air over everything, in the colour of the hour
K.bake(S, { land: { at: [0, -200], size: 520 }, low: -4, top: 150 });   // 7. one shade for the whole land
K.glance(S);                                                       //    light in the depths, after bake: before it, land, rock and trees would miss that shade
K.overcast(S, { at: [0, 0] });                                     // 8. the shade of the clouds, last of all; then hours(), if the day changes
// in update(): K.hold(S, mark): the shadow map is drawn again only when the light or the mark changes
```

- **What comes too early is not met.** `glance`, `weather`, `bake` and `overcast` go through the scene as it stands and change every material they find. A thing added after them stands in another light.
- **Quiet is planned, not left over.** `calm` keeps the ground behind words and round the one thing to look at free of tall grass. Without it a critic found the prettiest meadow in front of the garden gate.
- **Haze has the colour of its hour.** It is no colour of its own, it is the sky behind it: old rose at sunset, navy at night, mauve at dawn, blue in the morning. `weather` looks it up in the painted sky, `lift` degrees above the horizon. That height belongs to the hour too. With a low sun in the picture 4 degrees hit the white of the glow, and strangers called the result a fogged lens; 9 degrees with `half: 700, most: .56` gave them layers of blue. At a sunset the colour lies low: 12 degrees turned the shore violet under a rose sky, 7 degrees fit, 4 drowned everything in red. When the day changes, give `hours` a row for it, one entry per hour: `[S.ask, new THREE.Vector4(60, .00075, .58, .12), …]` (clear, .693 / half, most, tangent of the lift). Then hold the far shore beside the sky right above it: same family of colour, or one of the two is from another hour.
- **Every colour that is not a lamp has an hour.** Sky and key light change first, and what has a colour of its own stays behind: haze, the depth of the water, far rows, the shade of the lawn. A river kept the teal of noon, only darker; "like algae" said a critic under the moon, "a tropical sea pasted under the sunset" another. Give each of them its row in `hours`. For water: `[river.uDeep, indigo, night blue], [river.uMid, old rose, moon blue]` with `river` the uniforms of the material. Deep and middle stay two colours, or the strokes near the lens go.
- **The distance follows the hour.** At noon the last row stands at .5 in the air, in the evening and at night at .8, or it looks cut out (the first value of `uTone` of `ranges`, per row).
- **A blur near the lens is small.** `kit.foreground` with 4 to 5 pixels for leaves. A circle above a third of what it blurs makes fog of it.
- **Count after every part.** Trees that stay under 42 pixels on the whole way of the lens lose nothing as `lump` with `crowns`.

### Steps: the same wood with fewer triangles

Where a wood is over the budget, give its copies steps before you plant fewer of them:

```js
const OAK = { puffs: 13, leaves: 460, leaf: .07, limbs: 4, trunk: .03 };
K.steps(S, kit.name('trees', K.copies(S, K.foliage(6, OAK), places, K.leafage(S, {}))), [[60, K.foliage(6, K.fewer(OAK, .36))], [32, K.foliage(6, K.fewer(OAK, .14))]]);
K.steps(S, woods, [[34, K.lump(3, 5, .46, .06, -1)]]);       // crowns of dabs: the leaves come from the material, so the body may lose faces (-1: eight for a puff)
K.steps(S, farWoods, [[9, K.puff(6, -1, 0, .46, 0, .5, 1)]]);  // a crown of one single puff: eight faces only under 9 pixels. On a ridge before the sky they show as flat tops or spikes long before that
K.steps(S, reeds, [[46, K.plumes(8, 4, true)]]);
```

- A copy lower than 60 pixels (of 1080) is drawn with the second body, lower than 32 with the third: same place, same colours, same material. `fewer` takes the first leaves of the same skeleton and makes them larger, so that they cover the same area. The idea of fewer and larger leaves comes from [ez-tree](https://github.com/dgreenheck/ez-tree) (MIT, Daniel Greenheck), the code is our own.
- **The same seed and the same numbers in every step**, or it is another tree and it jumps.
- **Keep the limbs.** The first version left them out and the crowns hung in the air above their trunks. The mean difference of the whole picture was 1.2 of 255 and said nothing. Look at a cut-out at full size, at trees that stand alone.
- A step that saves fewer than 14,000 triangles is not drawn: a draw call costs more.
- For things that move and share their places (`kit.models`) there are no steps. Swap the bodies yourself where the scene moves them far away: `K.coarse(geometry, .034)`. `K.fuse(object)` makes one mesh of the plain-coloured parts of a library object.
- **Nobody sees it, so leave it out:** `load.mjs deck.html <scene> --idle` takes one large thing after the other out of the shadow map and out of the mirror, compares the picture at six moments of every beat and prints the list for `K.idle(S, …)`. In `chain` a second bridge of 54,000 triangles stood in a shadow map it never reached. Run it again when the camera or the light has changed.

## Measure

- `metrics.mjs frame.png` for the range of values. Day scenes that held beside a target: mean 125 to 131, 1.5 to 5 % darker than 25, 2.5 to 5 % lighter than 234, saturation .34 to .36.
- Fine detail (mean second difference of the brightness, 1920 × 1080): the empty version 9.6, the target 23.6, the final version 23.5. A frame below 12 is smooth ground. Far above 28 is noise.
- Always at 1920 × 1080. Small frames give wrong tones.
- Cost: `node assets/fidelity/load.mjs deck.html <scene> --at 2:8` counts triangles, draw calls and corners of one frame and names the things that carry them, without a graphics card. Budget: 1.2 million triangles in the picture, 1.6 million with all passes, 90 draw calls in the picture. The shadow pass and the mirror of the water draw everything again (2.27 million triangles in the picture were 3.14 million altogether). Save far away, never in front. The kit does two things by itself: copies made with `copies` or `bars` that lens, mirror and shadow map cannot meet are left out, and equal corners are stored once. You add `hold(S, …marks)` in `update` when sun and casters stand still, and steps for woods and reeds (above). Leave out of the mirror and the shadow map what is smaller than 6 pixels there: `mesh.userData.noReflect`, `noCast`.
