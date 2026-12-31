# Brief: how was this scene built?

We have the scripts of the thirteen scenes (`docs/original/<scene>.md`: what one sees) and their measurement (`scheme.md`, `out/xray/<scene>.md`: how many parts, copies, steps). What nobody has written down is **how every surface comes to look the way it does**. Rebuilds from the scripts lost on exactly that: places and seconds were right, the hill, the sea, the rock looked cheap. You close this gap for your scenes. Whoever reads your page has to be able to make a surface of that quality in a scene about something else.

## Material
- `out/source/<scene>.txt`: the scene's code, wrapped for reading (minified names). A file starts and ends in the middle of a scene: look into the neighbours when something is missing. `engine.txt`, `engine-2.txt`: library and shared machinery. `tail.txt`: words, cuts, player. The original is `skill/cinema-deck/assets/fidelity/source.html` (never change it).
- `docs/original/<scene>.md`, `out/xray/<scene>.md`, `out/xray/<scene>-<beat>.png`, `out/film-original/<scene>.png` (second by second), `docs/reference-anatomy.md` (rough notes), `docs/rebuild-test.md` (where our rebuild lost and why, in the words of the critics), `skill/cinema-deck/assets/fidelity/kit.mjs`, `living.mjs`, `world.mjs`, `light.mjs` (what our kit has already).

## Way of work
1. Read the code of the scene completely, every shader line by line. No skimming: the parts that decide are small terms at the end of a colour line.
2. Look at the frames large (crop and enlarge what fills the picture).
3. **Take away and look.** For the three to five terms you think carry a surface, switch one off in a copy of the running deck and render the same moment. Only this shows what really matters; you will be wrong about some. Copy `out/orig/deck.html` to `out/built/<scene>/`, replace the text of the term in the copy, then
   `source /tmp/claude-0/s/735892552671/scratchpad/env.sh; flock /tmp/claude-0/s/735892552671/scratchpad/render.lock node skill/cinema-deck/assets/fidelity/film.mjs out/built/<scene>/deck-x.html out/built/<scene>/x <scene> --at 1:4,2:3 --size 960x540`
   The lock is a must: the machine has four cores, no graphics card, and other builders are rendering. At most eight renders per scene, one at a time. Delete the copies of the deck when you are done, keep the frames.
4. Write the page while you read, section by section, so that nothing is lost if you are interrupted.

## The page: `skill/cinema-deck/references/built/<scene>.md` (English, 900 to 1,800 words, tables where they help)

```
# How <scene> is built
**The trick:** one or two sentences: what carries this scene.
## Drawing order        table: step, what is drawn, size of its picture (full, half, quarter), what it hands to the next step
## Surfaces             one part per surface that fills more than about 5 % of any end frame
## Bodies and copies    how shapes are made, how copies differ (size, turn, colour, gaps, groups), what replaces them far away
## Light and air        sun or lamp, shade (colour!), shadows, haze by distance and by height, glow, last grade: with values
## Lens and time        what single value drives a beat, which curve, what follows late, what never stops moving
## Sound                sources, filters, when, how it is tied to the picture
## What it costs, and how it stays cheap
## Take away and look   table: term switched off | what happened to the picture | does it carry?
## Techniques to take over   three to eight, the heart of the page
```

A **surface** is described from coarse to fine: base shape; then every layer that changes its colour or its normal, in order, with its size (in metres and in percent of the picture), its strength and what it follows (slope, height, distance, a second noise, a mask); light on it (facing the sun, turned away, against the light, wet, thin); its edge against the next surface; how repetition is broken; how it changes with distance.

A **technique** has: a name that says the effect; **when** (the complaint it cures, in the words of somebody who sees a cheap picture); **how** in three to seven steps in your own words with sizes as ratios or metres; **without it** what one sees; **kit**: `kit.x does it`, `kit.x does half of it: …`, or `missing`. It must make sense to somebody who will never see this scene.

## Rules
- Craft values yes: sizes, angles, strengths, seconds, colours, counts of copies. **No code line, no shader text, no caption or note, no name, no figure or fact from the talk.** Describe formulas in words. Call things by what they are (hill, sheet, lamp).
- No mention of an author or of where the reference comes from.
- Say what you measured, what you read in the code and what you only suspect.
- If the page contradicts `scheme.md`, the script or `reference-anatomy.md`, check it and say which is right.
- Write only in `skill/cinema-deck/references/built/<your scenes>.md` and `out/built/<your scenes>/`. No commits, no agents, no network, nothing else changed.

Report back in at most fifteen lines: the three techniques per scene that decide most, what surprised you when you took something away, and what our kit cannot do yet.
