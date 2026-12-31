# Order: parts of the kit that the analysis asks for

The analysis of the reference (`skill/cinema-deck/references/built/*.md`) says for every technique whether our kit can do it. This order closes the gaps that decide most for landscapes. Style: soft sun with a wide glow, coloured soft shade, solarpunk, shapes a little blocky, not photorealistic. No people.

## Material
`skill/cinema-deck/references/built/futures.md` (all of it, above all "Surfaces", "Take away and look", "Techniques to take over", "What our kit does differently"), technique 1 to 3 of `lamp.md`, `skill/cinema-deck/references/built/futures-away.jpg`, `skill/cinema-deck/references/passes.md`, `skill/cinema-deck/assets/fidelity/living.mjs`, `kit.mjs`, `light.mjs`. **Do not open `source.html` or `out/source/`.** You write your own code from the words; that is what keeps the kit ours, and it tests the pages. Techniques may also be taken from open sources with a free licence (MIT and the like): then name source and licence in your report.

## Parts, in this order
1. **Air that asks the sky.** One function gives the colour of the sky for any direction; the air of every body takes the colour of the sky a hand above the horizon behind it; a clear zone round the stage; at most about a third at the farthest land. The river asks the same function.
2. **Sun as rings in the sky** (24° down to 3°) and in the air, disc of 1°, almost no glow of the lens.
3. **Shade of the whole land, baked once from above:** a coarse picture for the land, a fine one for the stage, asked by every body (hills, houses, woods, water, lawn). The light direction of the bodies is separate from the visible sun.
4. **Crowns:** dabs that tilt the surface, a rim cut out between the dabs, dark foot, one colour per tree over a wider range (olive to straw, few rust).
5. **Walls that stay cream in the shade:** two weak warm lights for walls only, off-white roofs as an option, windows that melt into their mean before they flicker.
6. **Water that tears a mirror:** shore, clouds and houses upside down in a small picture, torn by the slope of the waves, mostly up and down; own teal below; white strokes come from what is mirrored, not from drawing.
7. **Snow and rock:** snow line that drops on flat ground, tongues in the gullies; and a **rock wall as a mesh of its own** (upright, `kit.living.crag`): beds of uneven thickness that move the surface *and* the colour in one bent space, upright runnels, large joints, moss on ledges (`lamp.md`, technique 1).
8. **Mist that lies on the water** in banks, thicker in some places, the stage stays clear.
9. **Conifers from cards of branches** (a drawn branch, about 20 rings, shorter to the top), as a kind for `copies` with a cheap version for afar.

## Rules
- Everything in `living.mjs` (or a new module beside it that `kit.living` hands out). Injected with `toString()`: no imports, no closures over module scope. Names like the present ones, short.
- **New looks are switched on, defaults do not change:** the model scene (`evals/model-scene/scenes/stopped.js`) was approved by the user and has to render as before. Two other builders use `kit.living` right now.
- Cost: no more than 10 % of the frame time of the model scene on top, everything together. Baking happens once at the start. Count triangles and calls.
- Hands off everything else in the repository, no commits.

## Proof
Work in `out/kit/`. Copy `evals/model-scene` there (topic.json, scenes, models, sounds) and build the second beat with the new parts switched on, one part at a time. After every part one picture at 960x540 beside the last one: better, equal, worse? Keep a part only if the picture gets better; say so if it does not. For parts 7 to 9 build one small scene of your own, `out/kit/cove/`: a rocky bay with conifers and mist in the morning, one beat, no bridge, with a caption.
Wrap every tool that opens a browser in `flock /tmp/claude-0/s/735892552671/scratchpad/render2.lock`.

Hand over: `out/kit/notes.md` (after every part: what, how strong, cost, better or not), end frames at 1920x1080 of the model scene with all kept parts (`out/kit/new.png`) and of the cove (`out/kit/cove.png`), a table of the new calls for the guide (name, options, one line what for), and **what the pages did not tell you** (this list repairs the analysis). Report in fifteen lines at most.
