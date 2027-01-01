# cinema-deck-studio

This repo develops the **cinema-deck** agent skill (`skill/cinema-deck/`). The skill turns a topic into a cinematic, presenter-driven talk: one offline WebGL 2 HTML file with 3D scenes, cuts, procedural sound and speaker notes, in the look of a reference deck whose full source and a screen recording live in this repo.

Read `HANDOFF.md` first. It has the goal, the current state, known gaps and the milestone plan.

## Non-negotiable rules

1. **Nothing of the reference talk in a finished deck.** No caption, note, label, number, chart data or subject of the reference (a talk about AI progress) may appear in a deck built for another topic. The build scrubs all reference text; `reportTraces` warns if anything slips through. Treat any trace warning as a failing test.
2. **No credit, attribution or author mention** of the reference anywhere in a built deck or in its notes. Do not add one, not even as an HTML comment.
3. **Deck language is English** unless the user asks for another language.
4. **Facts only from sources.** Every real number on screen has a `source` line and an entry in the topic's facts ledger. Invented quantities are labelled as illustrations.
5. **Humanize every text.** Captions and speaker notes go through the `humanize` skill (`/humanize`) before the final build. Numbers, units, names and source lines stay unchanged.
6. **One offline file.** No network requests at runtime, CSP stays strict, all assets embedded.
7. **Do not edit `skill/cinema-deck/assets/fidelity/source.html`.** The build checks its sha256 fingerprint and patches it by exact string replacement. Change behaviour in the patch modules instead.
8. **Do not invent references.** Never cite a paper, dataset or URL you did not open and check.

## Layout

- `skill/cinema-deck/SKILL.md`: the skill entry point the agent reads.
- `skill/cinema-deck/references/`: guides the skill links to (storyboard, critic, recipes, custom scenes, flat, worlds, shaders, sound, writing, fidelity, frames.jpg). `techniques.md` leads from a complaint ("the hills look pasted on") to one of 96 ways of building; the pages behind it, `built/<scene>.md`, say how every surface of the thirteen reference scenes and the shared finish is made and what is lost without it. Technique yes, motif never.
- `skill/cinema-deck/assets/fidelity/`: the reference renderer. `build.mjs` (topic JSON → deck), `kit.mjs` (scene kit serialized into decks as `ctx.kit`, together with `light.mjs`, `library.mjs`, `sound.mjs`, `world.mjs`, `flat.mjs`, `type.mjs`, `marks.mjs` and `bodies.mjs`), `scenes/` (templates `still`, `place`, `fall`, `crowd`, `iceberg` and `bay` first, then `traced`, `valley`, and the flat ones `mechanism`, `poster`, `breakout`, `montage`, `sheet`), `scenes/worlds/` (eleven worlds computed per pixel), `models.mjs` (3D library), `board.mjs` (storyboard checks), `copied.mjs` (warns when a scene is still its template), `lint.mjs`, `facts.mjs` (ledger checks), `ideas.mjs` (ideas before tools: strangers and blind judges), `story.mjs` (storyline checks), `words.mjs` (text export/import), `script.mjs` (the script of a scene: reads, checks, briefs the builder, and runs it as a scene of grey boxes with `code`), `film.mjs` (a scene second by second as one sheet, single moments with `--at 1:0,2:3.5`, the middle of a cut with `--at cut:.5`), `xray.mjs` (takes a running scene apart: every part with its place, size, distance and number), `meadow.mjs` (grass where the lens looks), `living.mjs` (what fills a place outdoors and moves in it, as `ctx.kit.living`; guide `references/passes.md`), `outdoor.mjs` (more of `ctx.kit.living`: air, held shadows, crowns, rock), `load.mjs` (what one frame costs, counted), `cuts.mjs` (what every cut has to carry), `sources.mjs` (opens every source and finds the quote), `metrics.mjs` (frame look rules), `beside.mjs` (our picture beside a target: outlines, colour areas, greys, histogram, the largest difference in one sentence), `closeup.mjs` (can this library object stand large in the frame?), `motion.mjs` (what happens between the end frames), `listen.mjs` (what a stranger hears in a sound, makes better ones, blind listening page; needs the Python tool earshot, `ear.py` is its other half), `ownsound.mjs` (sound files of a talk, with their origin), `open.mjs` (opens a deck for the tools, stops at the first page error), `browser.mjs` (starts the browser for every tool and takes the Chromium that is there when the wanted build is missing), `review.mjs`, `pairs.mjs` (is the new version better? blind pairs), `test.mjs`, `bench.mjs`, `new-scene.mjs`, examples `example*.json`.
- `skill/cinema-deck/assets/starter/`: a simpler standalone engine. Low priority.
- `reference/`: frames from the screen recording of the reference deck every 4 s (`frames/tNNN.jpg`, t = 4·NNN − 4 seconds), `overview.jpg` (one frame per 10 s), `cuts.txt` (raw scene-change times in seconds; includes montage flashes, cluster before use). Put the recording itself at `reference/recording.mp4` (not in git, see `.gitignore`).
- `docs/findings.md`: what works and what fails, each marked as measured, judged or open. Read it before you change a scene, the kit or a rule in the skill.
- `docs/original-scenes.md`: what the thirteen scenes inside the renderer show and how they are bound. They stay out of finished decks (the build stops); only `example.json` and `example-qualitative.json` use them, to test the renderer.
- `docs/original/`: the thirteen scenes of the reference as scripts, `scheme.md` is their scheme on one page. Study material: scheme yes, code, texts, motifs and numbers no. How they are built stands in the skill (`references/built/`), the brief for such an analysis in `docs/handoff/ANALYSIS.md`.
- `docs/rebuild-test.md`: what strangers built from those scripts alone, compared picture by picture, and the rules that came out of it.
- `docs/reference-anatomy.md`: notes on how each reference scene is built (shaders, passes, camera, beats, sound).
- `scripts/`: helper scripts and the tests behind `npm test` (`test-tools.mjs` logic, `test-world.mjs` one pixel check, `test-prepare.mjs` everything is ready before the first picture, `test-examples.mjs` every built example).

## Commands

Run from the repo root. Node 20+ and Playwright with Chromium are needed for tests.

```bash
npm install                      # playwright (dev)
npm run build:examples           # builds every skill/cinema-deck/assets/fidelity/example*.json into out/
npm test                         # test.mjs on every built example (software WebGL)
npm run review -- out/example-traced.html out/review-traced   # beat end frames, cut midpoints, contact.png
node skill/cinema-deck/assets/fidelity/build.mjs topic.json deck.html [--draft]
node skill/cinema-deck/assets/fidelity/words.mjs export topic.json words.md    # all text for /humanize; import checks numbers
node skill/cinema-deck/assets/fidelity/script.mjs check topic.json             # the script of every scene: gaps, things that vanish, bodies planned flat
node skill/cinema-deck/assets/fidelity/script.mjs fill topic.json scene        # x and y of the frame tables from plan and camera
node skill/cinema-deck/assets/fidelity/script.mjs code topic.json scene        # the script as a running scene: camera, places, colours and words from its numbers, grey boxes for the things
node skill/cinema-deck/assets/fidelity/xray.mjs deck.html xray/ [scene]         # what a running scene is made of, measured
node skill/cinema-deck/assets/fidelity/metrics.mjs frame.png                   # value range, haze, look rules
node skill/cinema-deck/assets/fidelity/motion.mjs deck.html                    # what moves in every beat, also with the lens stopped, flashes and black holes between the end frames, sound that misses the picture
node skill/cinema-deck/assets/fidelity/load.mjs deck.html [scene] [--idle]     # triangles and draw calls of every beat against the budget, and what carries them; --idle: what can leave the shadow map and the mirror unseen
node scripts/test-tools.mjs                      # unit checks of facts, story, script, metrics
```

In containers or as root, Chromium runs without its sandbox automatically. Headless tests use SwiftShader: they catch errors and blank frames, not frame rates. Real performance needs `deck.html?bench` on a real GPU.

## Working style

- Look at what you build. After every visual change run `review.mjs` and read `contact.png` next to the matching frames in `reference/frames/`. Describe the gap in concrete terms (light direction, haze, material, framing, motion) and fix the largest one first.
- Keep scenes deterministic: everything derives from `state.p[i]`, `state.t`, `state.beat`, so beats can be opened directly and stepped backward.
- Keep the kit serializable: `kit.mjs` is injected with `Function.prototype.toString()`, so no imports, no closures over module scope.
- GLSL 3 (`THREE.GLSL3`); `flat`, `smooth`, `sample` and similar are reserved words.
- Commit in small steps with a message that says what changed and why.
