# The model scene: `stopped`

You build one scene of a cinematic WebGL deck, in five passes, until it stands beside `target/target.png` without looking cheap or empty. It becomes the measure for every other scene of the deck.

**What is wrong today** (`target/old-1.png`, `target/old-2.png`): the scene feels empty and abandoned. One brown middle grey, no tone darker than 61 of 255, water like a plastic sheet, banks like cut paper, nobody there. What is missing is copies, life and light, not more kinds of things.

**The style, from the user** (binding): soft sun with a wide glow, soft light, solarpunk, slightly blocky shapes, not photorealistic, "a painted model". Take the style of `target/target.png`, never its motif: no single tree on a hill as the hero, no hairpin path, no towers in the sky, no paper boats, no paper planes, no kites, no waterfall, no arched stone bridge, no wooded islet. No words, numbers or code of it either.

## The scene
Two beats, 9 s and 8 s, captions stay word for word (`topic.json`).
1. "They closed it the same day." Evening. The queue of brake lights stops, the road behind the gate is empty.
2. "The bridge is still standing." One night runs by, the sun comes up between the two arches, and the river wakes: boats leave, chimneys smoke, the bridge works again. **This last frame is the most important picture. Build it first, beat 1 afterwards in the same world.**

`script/old.md` is the old script: real sizes of the bridge (two steel arches side by side, 274 m wide each, together a wide M; road at 32 m; piers), queue, timing, sound. Keep its facts and the order of events. Its look, its world and its camera for beat 2 are free now. `scenes/old.js` is the old scene, computed per pixel; take from it what is about time and cars, not the picture.

## Decisions already made
- **Real bodies and copies, no `kit.world`.** Ground, water and sky from the kit or your own shader; everything else drawn as many copies of few kinds. Aim for 100,000 to 170,000 copies (blades, leaves, trees, houses, boats, birds), at most 45 parts and 2.8 million triangles in the last frame. For comparison: the target draws 152,380 copies in 35 parts.
- **The bridge stays the hero**: true proportions, pale painted steel, hundreds of bars from one formula, copies again. It must be recognised at one glance, also against the sun.
- **The sun stands in the gap between the two arches, above the road**, 7 to 10° high, white-warm with a wide soft glow, sky deep blue at the top. Evening and night of the same world lead there.
- **No people** (the user's decision, 26 December). Life shows in traces only, and nothing may look as if its person had vanished.
- **The lens stands on the near bank**, 8 to 16 m above the water, 36 to 40° angle. Something cropped stands close to it.
- The place: a wide calm river in flat green country with a town on a low bluff on one side and fields and woods on the other. Low wooded hills far behind, no mountains. An optimistic version of it: gardens, green roofs, boats, no concrete wasteland.
- The caption stands at the upper left, x 6–68, y 10–24: calm sky there.
- 1 unit = 1 m, x to the right along the bridge, y up, z towards the lens, water at y = 0.

## Numbers of the target, measured at 1920 x 1080
| Area | dark | middle | light |
|---|---|---|---|
| sky at the top | #426ea4 | #6480aa | #788fb5 |
| sky at half height | #85a3c2 | #9eb3cb | #bfc6d5 |
| glow round the sun | #e6e1df | #f5f0eb | #fefcf9 |
| water, right | #305b6b | #51818c | #b0b3b2 |
| water under the sun | #4e5751 | #77929b | #c6c6c4 |
| grass in the light | #556216 | #827e2b | #a59b40 |
| grass in shade | #071404 | #11210c | #233119 |
| wooded slope, left | #364551 | #4c585a | #7c8267 |
| wooded slope, right | #3e4d5a | #48575f | #5c6969 |
| mountains behind | #6d7c8e | #8c99ad | #dad8d6 |
Whole frame: mean 131, 5 % darker than 25, 5 % lighter than 234, saturation .34. Fine detail (mean of the second difference) 23.6 against 9.6 in the old scene, and it is not spread evenly: calm sky 5, middle 50 to 60, foreground 30 to 43. `node`-free check: write yourself a small Python script for these numbers and run it after every pass.

## The five passes
Work on beat 2's last frame first. **Finish one pass, look at it, hand it over, stop.** The next order comes with the verdict of two blind critics.

**1. Light and colour, grey shapes only.** Everything that will fill the picture stands there as a plain neutral grey body: ground, banks, hills, blocks for houses, lumps for trees, the bridge. No textures, no colours of things. Depth and mood come from light alone: warm key light, blue shade, glow, air; every layer paler and bluer than the one before it. Render three compositions of it: (a) the M from the front, (b) the lens moved along the bank so that the two arches take about 63 : 37 of the width, (c) about 72 : 28. Say which one you would take and why.
**2. Large areas.** The three areas that fill most of the picture: water, near bank, sky. At least three rounds for each one, enlarged, next to the same kind of area in the target. No repeat may be seen, no stripe, no plastic.
**3. Density.** Foreground, middle and distance filled with many copies of few kinds: three sizes, groups, gaps, different turns and colours. Something cropped close to the lens.
**4. Life.** Traces of people, no people: boats under way with a wake, a steamer or ferry, smoke, light in windows, traffic on the bridge, birds, washing in the wind, bicycles at the jetty, moored boats that rock. Something moves quietly on at least three layers. Life belongs to the place; nothing stands around as a decoration.
**5. Taking away.** Whatever draws the eye from the bridge or looks like a pattern goes. The place for the words is calm.

## Rules
- Things come from the 3D library through `models.mjs` (search, look at the sheet, `get` into this folder). No modelling by hand. Ground, grass, water, sky, light, the steel of the bridge and plain blocks for far houses may be made in place: end their line with `// kit-made: <why>`.
- Nothing disappears without a reason: action, lens, light or cut.
- The scene is deterministic: all from `state.p[i]`, `state.t`, `state.beat`. Beats can be opened directly.
- Speed matters: the goal is 60 pictures a second at 1920 x 1080 on a laptop with an M4 chip, 30 at least. Copies are cheap, overdraw and long shaders are not. Say after every pass how many parts, copies and triangles are drawn (`xray.mjs`).
- Parts that other scenes could use (water, bank, wake, smoke, birds) are separate functions at the top of the scene, without closures over scene variables, so that they can move into the kit later.

## What you may open
Skill: `/home/user/cinema-deck-studio/skill/cinema-deck` (read-only for you; start with `SKILL.md` step 7 onwards, `references/custom-scenes.md`, `references/shaders.md`, `assets/fidelity/kit.mjs` where you need it). `docs/findings.md`, `docs/original/futures.md` (how the target is made, as a description: scheme yes; texts, motifs, numbers of its subject no). `target/`. Not `source.html`, not `out/rebuild`. Free shaders from the web may be used with a licence that allows it; note them in `notes.md`.

## Technical
- Load the environment first (Playwright, Chromium).
- Build: `node skill/cinema-deck/assets/fidelity/build.mjs out/model/stopped/topic.json out/model/stopped/deck.html --draft`. The scene file is `scenes/stopped.js`.
- Pictures: `film.mjs deck.html film stopped --at 2:8 --size 640x360` while you work, 960x540 for a close look, 1920x1080 for the hand-over only. No graphics card here: one browser at a time, anything longer than a minute in the background with `timeout 300`.
- Write only inside `out/model/stopped`. No commit, no push, no install, no further agents, stop only your own processes.

## Hand-over after every pass
- `pass<N>/beat2.png` (2:8) and, from pass 3 on, `pass<N>/beat1.png` (1:9), 1920x1080. In pass 1: `pass1/a.png`, `b.png`, `c.png`.
- `pass<N>/zoom-*.png`: your enlarged comparisons with the target.
- `notes.md`, one section per pass: what you tried, what did not work, numbers against the table, what the kit could not do.
- Last message: ten lines at most. Be hard on yourself: name the weakest spot of the picture.
