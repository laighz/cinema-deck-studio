# The other scenes of the bridges deck, by the measure of the model scene

The user has seen `stopped` and wants the rest built like it. Their words, translated: "The scene already looks very good." "The lower picture (the last version) looks better because the trees at the left in the background are better and more detailed." No people, in any scene. At least three of seven scenes are bright. From before: soft sun with glow, soft light, solarpunk, slightly blocky shapes "but not too much", no photorealism. "Our scenes look empty and liminal. We lack copies, life and light, not more kinds of assets."

## Every builder reads
1. `skill/cinema-deck/references/passes.md` (the five passes and `kit.living`), `references/script.md` (above all Life), `references/custom-scenes.md` for the kit
2. `evals/model-scene/notes.md`, sections Pass 3 to 5b, and `evals/model-scene/scenes/stopped.js` as a model for the code; the picture: `docs/model-scene/passes.jpg` (lower right is the accepted one)
3. the script, the scene and the board entry of its scene in `skill/cinema-deck/examples/bridges/`, and the scripts of the scene before and after it for the cuts

4. `references/techniques.md`, the way into the analysis of the reference. Before pass 1 choose the three techniques that will carry your scene and read their pages; when a frame looks wrong, look up the sentence you would say about it. For every technique you use, one line in `notes.md`: the complaint, the page, what you did, better, equal or worse, and **what the page did not tell you**. `charts` and `crack` are the test of this guide: a scene it was not taken from. Technique yes, motif never.

## Rules
- Work only in `out/model/<scene>/` (own topic.json with this one scene, script/, scenes/, models/, sounds/). Nothing else in the repo is changed. No commits, no agents, no network except `models.mjs`.
- **First the script** (`script/<scene>.md`): new light, new places, `## Life`, no people. `script.mjs check` has no error left. Then the five passes, one end frame at a time, each looked at in full size and enlarged. Every beat has one event; nothing vanishes; the last scene is as rich as the first.
- Texts, numbers, sources, seconds and notes of the beats stay as they are. `ink` may change. Counts that are facts stay exact (18,000 pictures, 64 charts, 54 marked, 46 lights).
- Same hand as the model scene: painted, soft, warm light against blue shade, real leaves on woods in the middle distance, words on calm ground.
- Solid things people know come from the 3D library (`models.mjs`, licence CC0 or CC BY, credit recorded). What grows, ground, water, sky, paper, light, type and plain building parts come from the kit. Nothing drawn flat that has a body.
- Nothing of the reference talk: no code, text, motif or number of it, no hint at its author. `source.html` stays untouched.
- Budget at 1920 × 1080 for the end frame of every beat: at most 1.2 million triangles and 90 draw calls in the picture, 1.6 million with shadows and mirror. Measured on the user's M4 (30 December): the model scene with 1.5 to 2 million takes 19 and 25.5 ms for a frame, the goal is 14, and fewer pixels did not help. Copies behind the lens or outside the picture are left out, a tree under 25 pixels gets the cheap crown.
- The machine has four cores and no graphics card, and two builders share it. Render single moments (`film.mjs deck.html dir scene --at 2:8`), at most two at a time; whole films only at the end of passes 3 and 5. A command that takes longer than a minute is split.
- `notes.md` is written while you work: one section per pass with numbers, weak spots, reusable functions.

## Hand-over
`scenes/<scene>.js`, `script/<scene>.md`, `topic.json`, `models/` with `credits.json`, `deck.html`, `end-1.png` to `end-3.png` (last frame of every beat, 1920 × 1080), `film.png` (film sheet), `notes.md`. Checks: `script.mjs check`, `script.mjs compare`, `test.mjs`, `motion.mjs` (and `--flicker`), all looked at. Report in at most twelve lines: what was built, numbers, weak spots worst first, what was guessed.

## Direction for each scene

**chain** (1 to 3). The evening of December 15, 1967. The American Society of Civil Engineers gives 4:58 p.m. for the collapse; the sun of that day set there at 5:07 p.m. (computed), so it stood on the horizon, in the southwest. Beat 1: low golden sun with a wide glow behind the bridge, snow on the banks in blue shade, a river town that lives (lamps being lit, smoke, windows, a barge with its wake, traffic in rush hour on the road), the two bars close to the lens as the best thing in the picture. Beat 2: the chain goes, the road falls; the sun has gone, blue hour; smoke and lamps of the town go on, that is what hurts. Beat 3: today, a bright soft day in the green year, the truss bridge from close by, the plate with the round light of the flashlight, river and wooded hills with real crowns behind it. The change from then to now goes by light, not by a cut. Bright in beat 3.

**film** (1 to 3). No dark hall and no figure any more: a tall glass hall on a bright morning, an old drying house of pale iron ribs and glass, 18,000 pictures on film hang from the roof like washing, the sun stands behind them and shines through, coloured light lies on the floor boards. Traces of somebody who works here: a flap in the roof is open, a ladder on wheels, a light table with a steaming mug, creepers on two ribs. Strips swing in the draught, in three layers. Beat 1: one strip close by fills the right half. Beat 2: the whole hall, hundreds of strips into the haze. Beat 3: a cloud goes before the sun, the hall steps back into soft shade (not black), one picture still has light, the magnifier hangs before it, the crack. Bright.

**charts** (1 to 3). The desk of a nurses' station. Beats 1 and 2 at night, painted, with depth: ward corridor with lamps, a window with rain and the lights of a town, steam from the mug, a monitor that breathes. Beat 3: the shift ends, morning light comes through the window over paper and wood, leaf shadows wander, the question stands on the page. Warm and bright at the end; this is the last picture of the talk and the best worked one.

**crack** (1 to 3). Dusk with depth instead of black: river valley in blue snow light, lamps of the town, traffic light that runs over the steel, snow in three layers. Beat 2 stays the peak, a landscape of rust and bare steel under a moving light, with thousands of flakes in three sizes. Beat 3 is empty on purpose: 46 lights on black water, nothing else shines, snow falls into it.

**fog** (1 to 3). The user likes it. Only quiet life where `script.mjs check` finds none: beat 1 in front, beat 3 in front and middle. The pictures stay as they are.

**call** stays.
