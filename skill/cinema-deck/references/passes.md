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

## Measure

- `metrics.mjs frame.png` for the range of values. Day scenes that held beside a target: mean 125 to 131, 1.5 to 5 % darker than 25, 2.5 to 5 % lighter than 234, saturation .34 to .36.
- Fine detail (mean second difference of the brightness, 1920 × 1080): the empty version 9.6, the target 23.6, the final version 23.5. A frame below 12 is smooth ground. Far above 28 is noise.
- Always at 1920 × 1080. Small frames give wrong tones.
- Cost: `node assets/fidelity/load.mjs deck.html <scene> --at 2:8` counts triangles, draw calls and corners of one frame and names the things that carry them, without a graphics card. Budget: 1.2 million triangles in the picture, 1.6 million with all passes, 90 draw calls in the picture. The shadow pass and the mirror of the water draw everything again (2.27 million triangles in the picture were 3.14 million altogether). Save far away, never in front. The kit does two things by itself: copies made with `copies` or `bars` that lens, mirror and shadow map cannot meet are left out, and equal corners are stored once. You add `hold(S, …marks)` in `update` when sun and casters stand still. Leave out of the mirror and the shadow map what is smaller than 6 pixels there: `mesh.userData.noReflect`, `noCast`.
