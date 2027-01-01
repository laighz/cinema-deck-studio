# The rock wall and the template `bay`

Everything here fits on HEAD 1ab6ada (`git apply --check` passes, `scripts/test-tools.mjs` passes on a copy with the patch). `copied.mjs` needed no change: it finds the template by itself and warns about a copy.

## Files

- `bay.patch`: outdoor.mjs, new-scene.mjs, scenes/bay.js, the line in custom-scenes.md. The three files lie beside it in full.
- `passes-order.patch`: one correction in passes.md, kept apart because you wrote that page (see "A trap" below).
- `wall-before.png`, `wall-after.png` (+ `-near`): the same scene, the same lens, old and new tools. `bay-1-early.png`, `bay-2-later.png`: both end frames of the template.

## The wall: what I tried

Old: blocks of one size in level courses, no large form. It looked laid by a mason.

1. Bodies with flat faces instead of blocks: a buttress is a tower, one or two shoulders and a foot; a gully is two walls that meet. Each body is cut again and again along beds and two joint directions. It read as grown rock at once. Too white, neon turf, dotted lines along the joints.
2. Darker, calmer beds. Failed: round edges on every piece looked like dry stone, thin crack lines like spider webs, turf plates hung in the air.
3. Round edges only where a piece really stands free, crack lines gone, firs and bushes on the ledges the wall reports. Clearly better than the old one. Still cream, near faces like plastic.
4. Darker tones, only six of ten pieces move at all. Left: a pattern like camouflage cloth on faces the light grazes.
5. Half of that relief taken out of the sunlight, every piece a tone of its own, more blue light in the shade. The pattern is gone.
6. The wall now begins and ends with a buttress (before, its ends were cut off like a slice), and the shade of bake() also turns the rock blue violet.

## What it costs

- Wall in the bay: 2,198 pieces, 20,383 triangles (limit 60,000), one draw call as before. In the old test scene 1,667 pieces, 16,895 triangles.
- Building it takes about 1 second of JavaScript on this machine, with four other builders on the same cores. I have no value from a normal computer.
- The whole template: COSTS
- One frame of `stopped` (bridges, 2:8, 1920 x 1080) is byte for byte the same with the old and the new tools.

## The template

Beat 1: early, all in the shade of the mountains, only the crest of the rock has light. Beat 2: the light comes down the wall, crosses the water and reaches the meadow, and the lens stands up with it. New for that: the option `climb` of `bake()`, an edge of shade that can sink. Without the option the shader text is the old one.

Every colour has its row in `hours()`, the water too (deep, middle, shallow, mirror, white). Before that the bay kept its noon teal under a rose sky. The shade on the meadow is blue violet; near the lens stand a low mossy rock and two round bushes.

Checks on a small topic with the two beats (software rendering, no frame rates):
CHECKS
Without boat and hut it runs too and the console says what is missing and where the command stands.

## A trap in the guide

`glance()` before `bake()` takes the baked shade away from land, rock, firs and crowns: `bake` looks for a line that `glance` has already changed, and nobody gets an error. passes.md lists them in that order, and the cove in evals/kit-parts calls them in that order. `stopped` has it right (weather, bake, glance, overcast). The template uses the right order; `passes-order.patch` corrects the page.

## What is still weak

- The wall is slightly blocky, as ordered, but at the top right some zones still look like stacked slabs.
- Near the lens the faces are soft. Grain is there, but no real cracks.
- The shadow of a buttress has a stepped edge at the right border of the picture.
- The largest buttress is cut by the upper edge of the picture.
- The firs on the left bank are dark against the light in beat 2.
- No blind vote yet, only my own eyes beside the target and the old wall.
- Real frame rates need a graphics card.
