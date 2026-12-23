# Scene recipes

A recipe is a method for turning one kind of claim into one world. It is not a template to fill: pick the recipe for the claim type, then decide the world, the hero, the change per beat and the camera for *your* claim. Five recipes have a working template (`new-scene.mjs <id> <folder> exhibit|summit|valley|poster|traced`); the others are built from kit calls (see [author a new scene](custom-scenes.md)). Every recipe below names its look target in `targets/` — compare against it with `review.mjs --compare 'scene=<skill>/references/targets/<name>-*.jpg'`.

General rules for every recipe:

- **One hero, one change per beat.** Declare it with `kit.hero(S, object)`; the review measures it. When the hero is a real thing (a boat, a chair, a car, an animal), use a downloaded model (`kit.model`) instead of building it from boxes. Write the change as a verb: rises, floods, splits, lights up, multiplies, tilts, opens.
- **Light first.** Choose the palette and the sun/key direction before the objects. Side or back light (key 60–120° from the view direction) models shapes; light from behind the camera flattens them.
- **The camera reveals.** Beat 1 establishes, each later beat moves to show something that was hidden (scale, a second object, the other side). Use `via` for curved moves, `log: true` for scale rides, `hold` for the composed end frame, `aperture` for depth of field on close shots.
- **Accent arrives with the claim.** Keep the hero neutral (paper, stone, metal) until the beat that states the claim; then glow, colour or light it.
- **Sound follows motion**: `thud` when something lands, `rise`/`whoosh` for rides, `shimmer`/`bell` when the accent arrives, `wind`/`water`/`hum` as beds.

## 1. One number dwarfs the others: *summit*

- **Claim type:** a ranking where one item is many times larger (emissions per food, cost per option, deaths per cause).
- **World:** a sunset sea (or land) under a cloud layer; paper columns with a ruler line. Template `summit`.
- **Change per beat:** columns rise to their values (linear scale, ruler every round step) → the camera rides the tallest column up into the cloud layer → above the clouds only the tallest stands in the sun.
- **Camera:** low wide shot with the sun glitter behind the columns; ride up the hero (`fov` wider under the ceiling); arc above the clouds with `via` and `ease: 'glide'`.
- **Sound:** `thud` as columns land, `shimmer` in the clouds, `bell` above them; `wind` rises with the ride.
- **Worked example:** `kilo` in [example-new.json](../assets/fidelity/example-new.json) (values as `@fact` references, cloud height as a derived fact).
- **Look target:** `tower-*`, `boat-3`.

## 2. A share of a whole: *valley*

- **Claim type:** land, area, budget or population shares (80 % of farmland, a third of a city).
- **World:** a mountain valley of fields at golden hour, forests, a lake, snowy peaks; terrain self-shadows. Template `valley`.
- **Change per beat:** the valley as the whole → a share of fields changes colour → a smaller share lights up.
- **Camera:** high aerial view, descend to a low glide over the fields toward the light.
- **Sound:** `shimmer` when the share turns, `bell` when the rise lights, `wind` bed.
- **Worked example:** `land` in [example-new.json](../assets/fidelity/example-new.json).
- **Look target:** `lamp-3`, `futures-3`, `aim-3`.

## 3. A comparison, an accumulation or one symbolic object: *exhibit*

- **Claim type:** a few values on a linear scale, a stack that grows, one object that stands for the claim (a metal sphere, a paper sheet, a glass of water).
- **World:** a warm hall: wood floor, plaster wall, sun through a window falling in a pattern of panes, a stone plinth, real shadows, depth of field. Template `exhibit` (palette `hall`).
- **Change per beat:** objects grow → the hero takes the accent → the camera closes in on the hero with shallow focus.
- **Camera:** three-quarter view from the right (captions top left), curved push-in (`via`), last key with `aperture: .9`.
- **Materials:** `stone` plinth, `paper` sheets, `metal` or `glass` for a single object.
- **Look target:** `aim-1`, `dominoes-1`, `aim-2`.

## 4. How something works: *the cutaway*

- **Claim type:** a mechanism or process (a heat pump, a vaccine, a supply chain), where the audience must see parts and flows.
- **World:** a hall or a dark studio (`hall` or `night`), the machine as a few large parts (`kit.roundedBox`, cylinders, spheres) in `metal`, `glass` and `plaster`, connected by pipes or paths drawn with `kit.line`.
- **Change per beat:** show the parts and name them with `kit.label` → a flow starts (`line.set(k)` reveals a glowing path; colour it warm or cold for heat) → the number that matters appears as a `figure` beat while the flow keeps moving → the camera pulls back to the whole building or landscape the machine serves.
- **Camera:** start close on the part where the flow enters (`aperture` .6), track along the flow with `via` points placed along the pipe, end wide (`log: true` if the scale changes a lot).
- **Sketch:**

```js
const pump = kit.material(S, { tint: '#c9ccd0', kind: 'metal' }), glass = kit.material(S, { tint: '#9fc6d8', kind: 'glass' });
const add = (g, m, at) => { const x = new THREE.Mesh(g, m); x.position.set(...at); S.world.add(x); return x; };
add(kit.roundedBox(1.6, 2.2, 1.2, .12), pump, [-2, 1.1, 0]);                 // compressor
add(new THREE.CylinderGeometry(.5, .5, 2.4, 48), glass, [1.5, 1.2, 0]);       // heat exchanger
const hot = kit.line(S, [[-2, 2.3, 0], [-.4, 2.6, .2], [1.5, 2.5, 0]], { tint: '#ff9a4a', width: .05 });
const cold = kit.line(S, [[1.5, .1, 0], [-.4, -.1, .2], [-2, .1, 0]], { tint: '#6fb6ff', width: .05 });
// update: hot.set(kit.smooth(state.p[1])); cold.set(kit.smooth(state.p[1] - .3));
```

- **Look target:** `aim-1`, `selectall-3` (glow against dark), `dominoes-1`.

## 5. Small steps that compound: *the ride*

- **Claim type:** growth, compounding, doubling, a chain of causes, "each step is only a bit bigger".
- **World:** a line of objects that grow by the same ratio (dominoes, stacked sheets, steps of a stair) on a desk that becomes a landscape: start in `exhibit`'s room, end over `terrain` or `ocean`.
- **Change per beat:** the first object at hand scale → the chain runs and the camera rides along it while the objects grow past furniture, trees, buildings → the last object dwarfs the horizon.
- **Camera:** `log: true` on the ride key so the distance to the subject grows on a log scale; `ease: 'expo'` makes the ride accelerate; keep the next object always entering frame right.
- **Kit:** `kit.field({ shape: 'box', layout })` with `apply(i => ({ h: ratio ** i, s: ratio ** i }))`.
- **Look target:** `dominoes-*`.

## 6. One versus many: *the night field*

- **Claim type:** one person versus a population, adoption, collective effect, "multiply this by everyone".
- **World:** night (`night` palette), one warm light at the hero (a desk, a lantern, a window), then thousands of the same light over a dark landscape (`kit.field` with `glow`, or `scatter` on `terrain`).
- **Change per beat:** one light → the camera pulls back and up while lights switch on in bands (log-scaled count) → the whole landscape glows; the counter or figure lands.
- **Camera:** start close with shallow focus on the single light, pull back with `log: true` to an aerial view; hold.
- **Look target:** `swarm-1`, `swarm-2`, `lamp-1`, `lamp-2`.

## 7. Two outcomes: *the same place, twice*

- **Claim type:** a choice, before/after, with and without.
- **World:** one terrain or room rendered in two states: dry and green fields (`terrain` tints), low and high water (`ocean.level`), lit and dark windows. Either change it in time (beat 2 floods the valley) or show both halves with two scenes and a `tear` or `line` transition.
- **Change per beat:** the familiar state → the change happens physically (water rises, fields brown, lights go out) → the camera holds on the consequence.
- **Hero:** the change spreads over the whole world, so give it one object to look at: a single tree where the first field was, the one house that stays lit, the lake that fills. The camera ends on it.
- **Under water:** for anything that floods, sinks or lies below a surface, use `ocean({ reflect: true })` and `split(-.05)` for the half-under-water shot: the surface above the line, caustics and the hidden part below it.
- **Look target:** `futures-*`, `boat-2`.

## 8. A habit or a qualitative idea: *one object, repeated*

- **Claim type:** behaviour, habits, attention, a principle without big numbers.
- **World:** a single everyday object in the `hall` (a cup, a phone, a door, a key) and its repetition: identical copies accumulate (`kit.field`, one per day or per repetition), or the same object returns in a new light.
- **Change per beat:** the object in a quiet frame → the cue/action/reward or the repetition becomes visible (copies stack, a path wears into the floor, a light turns on at the same moment each time) → the camera finds the pattern from above.
- **Facts:** qualitative talks still need sourced claims (a study's finding, a duration, a share); put them in `figure` beats.
- **Look target:** `aim-1`, `calendar-1`, `pile-2`.

## 9. Flat graphics: *the poster chain*

- **Claim type:** a share out of n, a ratio or mechanism, a rhythm or count, a version that builds the next, a process in steps; also any talk or section that should feel like print rather than film.
- **World:** flat posters in signal colours on paper (`kit.flat`), template `poster`. Each sheet holds the next one as a card.
- **Change per beat:** the hero shape appears or fills (a block grows, blades light up, gears turn at their ratio, digits roll) → the camera flies into the card on the right → the next sheet carries the next fact. Speed the flights up beat by beat when the point is acceleration.
- **Camera:** none; `F.zoom` with `kit.EASE.glide` per beat, holding each sheet before the next flight.
- **Sound:** `thud` when a block lands, `whoosh` on each flight, `tick` sounds for counters.
- **Look target:** `loop-*`, `office-3`.

## 10. Deeper than a life: *the traced world*

- **Claim type:** time, depth, age, scale, or knowledge of which we see only a part. Also anything that grew, eroded, froze or flows.
- **World:** computed per pixel from one distance formula. Choose what the topic itself is made of: rock, ice, a cave, tissue, bread crumb, soil. Template `traced`.
- **Change per beat:** a small light shows a little → the sun or a clearing mist shows that far more was there all along → the camera goes to the one place where the claim can be measured.
- **Camera:** starts at arm's length, ends at a horizon or at a grain. One continuous move, no cut.
- **Build the number in:** a height, a layer thickness, a count of rings. In the example the column is 21 m high and stands for 4.54 billion years.
- **Other traced techniques** (water, cloud, room light, growth, crowds of lights, planet, two futures, solid type): [worlds](worlds.md).
- **Method:** [traced worlds](traced-worlds.md). **Worked example:** [example-traced.json](../assets/fidelity/example-traced.json). **Look target:** `lamp-3`, `lamp-4`.

## Picking a world when none of these fits

Ask what the claim would look like if it were a physical event: what would rise, flood, split, multiply, tilt or light up, and where would a camera stand to see it change? Build that world from the kit blocks (`sky`, `clouds`, `ocean`, `terrain`, `room`, `field`, `scatter`, `line`, `material` kinds), keep one hero, and review it against the closest look target.
