# Handoff: cinema-deck-studio

## Goal

An agent that has only this skill must be able to take a topic and, on its own:

1. ask the user a few clarifying questions that change the result,
2. research the facts and data, each with a checked source,
3. write a storyline with a clear thesis, escalation and a closing callback,
4. design **new, bespoke scenes** for that storyline (not template fill-ins),
5. write captions and speaker notes, humanized with the `humanize` skill,
6. build one offline HTML deck whose scenes match the reference deck in visual and motion quality.

The reference is the deck in `skill/cinema-deck/assets/fidelity/source.html`; `reference/` holds frames of its screen recording. "Matches the reference" means: shown side by side with reference frames, a viewer cannot pick the new scenes out as cheaper (see the rubric below).

## Now: quality in all areas (since 30 December 2026)

The order is [docs/handoff/QUALITY.md](docs/handoff/QUALITY.md) (German, the user's own words). It replaces the order below; its rules on style, people and verdicts stay. No merge into `main`. Reports in German, ten sentences at most.

| Step | State (31 December) |
|---|---|
| 1 speed | The user has the measuring deck `out/abgabe/musterszene-kosten-2.html` (built with `--cost`), their table is missing. Saved since the 30 fps with the same picture to the last pixel: unseen copies, equal corners, the held shadow map (findings, point 25). `load.mjs` counts every beat against the budget. The last frame of `stopped` stays 1.1 million triangles over it |
| 2 gaps | [docs/quality/gaps.md](docs/quality/gaps.md): 21 rules from the sources, 7 there, 12 half, 2 missing. The top five are being built after [docs/quality/BUILD.md](docs/quality/BUILD.md): 1 soft depths, 2 leaves in front of the lens, 3 a living meadow in `out/near/`; 4 cloud masses, 5 mountains and rock in `out/far/`. Both hand over a patch against the kit as of commit f12dd28; everything they add has to be switched on by a scene |
| 3 cheap spots | Six rules in [critic.md](skill/cinema-deck/references/critic.md), last rows of the table. The spots themselves are repaired in `chain` and `film` |
| 4 checks | Open: two blind critics of the smaller model, old, new and target. Then show the user the three pictures side by side **and wait for the verdict** |
| 5 skill | Only after the verdict: techniques.md, the script field "What counts as a failure", a fresh agent's deck |

**State of 1 January 2027: step 5 is running.** The user has said yes to the new pictures: "Jap geht ja grad nur um die Qualität" (only quality counts for now, speed later). All five gaps are built and in the kit ([docs/quality/gaps.md](docs/quality/gaps.md), Results). Two blind critics: 10 of 13 pairs go to the new pictures, three are split.

- **Done:** the new model scene is in the bridges deck (`examples/bridges/scenes/stopped.js`, options in `topic.json`); `techniques.md`, `passes.md` ("The wide land") and `built/futures.md` carry the new calls; every script has `## Counts as a fault` with 3 to 5 points, `script.mjs check` asks for it, `script.mjs faults` turns it into a question for a stranger.
- **Haze follows the hour** (the user's wish, 1 January): rose at sunset, navy at night, mauve at dawn, blue in the morning. Every hour has its own row for `S.ask` in `hours()`. See findings, point 29.
- **Template `bay`:** in the kit since 1 January, with a rock wall that looks grown (`cliff`), two hours and the rays past the firs. Known: the meadow at the lens is a little too bright and green for the blue hour of beat 1.
- **Next:** the fault question for every end frame of the bridges deck to two strangers; then a fresh agent builds a short deck on a new topic with the skill alone (order: street trees against heat, three minutes, for a city council), and every place where it stumbles becomes a rule, a check or a better example.
- **After the fresh agent:** three additions, in this order: far trees in steps of detail, a tool that lays our frame and a target side by side, three rules from Cinecode. The order word for word: [docs/handoff/ADDITIONS.md](docs/handoff/ADDITIONS.md).
- **Repairs (1 January), saved in the middle:** two strangers found the same faults in `chain`, `charts`, `crack` and `film`. The repaired scenes, the template `bay` and the next step of each stand in [evals/wip/README.md](evals/wip/README.md): start there. These scenes are approved, so the user sees old and new side by side before anything is exchanged.
- **Rays (1 January):** the user wants god rays, in these words: "Bau auch noch godrays ein", "Godrays soll nur an Elementen oder Bäume oder Gebäude generiert werden", "Und an Wolken aber generiere nicht nur für godrays neue Wolken nutze bestehende". Built as `kit.godrays` (custom-scenes.md, "Rays"; findings 32 and 33), four of four blind votes in the bay with the sun behind the firs. Not in the bridges deck: in `stopped` the sun stands free, in `chain` it got worse. Its time on the M4 is not measured. Later the same day: "godrays können auch durch Glasdächer und so die metal rails zwischen den Gläsern können winzige Schatten in die godrays werfen", and "Beat 2 7s sieht gut aus danach ist der godray zu stark". Both are done in `film`.
- **Speed is open and waits.** Nothing is measured on the M4 since 30 December (19 and 25.5 ms for the old model scene, goal 14). By triangles two scenes are over the budget: `stopped` (1.60 million in the picture) and `chain` beats 1 and 2 (2.3 million with all passes, budget 1.6). Next for `chain`: `hold` for the shadow map, fewer casts under 6 pixels.
- **Known weak spots:** the shade of the clouds is hardly seen; the flashlight's cone in `crack` is faint; the model scene has no large calm shape near the lens, and the shade on its meadow is olive, not blue violet.
- **Order from here:** 1. (done) bay into the kit, 2. last votes for `crack` and `chain`, then the user decides (`charts` and `film` are in the deck, the user said yes), 3. the fresh agent, 4. the three additions, 5. `npm run check` (last complete run before the rays; since then `test-tools`, `test-world` and eight byte proofs), 6. report to the user, German, at most ten sentences.
- **The three additions are built (1 January, evening).** Findings 37, 38 and 39. *Far trees:* `kit.living.steps`; `stopped` and `chain` are inside the budget of triangles, `chain` is four and five draw calls over; a stranger sees no difference. The user has the sheet `out/abgabe/baeume-vorher-nachher.jpg` and the measuring file `baeume-messung.html`, their table is missing. *Target sheet:* `beside.mjs`. *Cinecode:* `motion.mjs` with the lens stopped and the short jury in `critic.md`; the reason for every cut found nothing new on the bridges deck and is out again, as the user ordered.
- **Waiting for the user's yes, nothing of it is in the bridges deck:** `crack` and `chain` (new pictures and steps), `stopped` with `steps` and `gate`, `charts` with `aloud` and `near`. The whole proposal is `evals/wip/repair/` (scenes, scripts, topic); after a yes copy it into `skill/cinema-deck/examples/bridges`, build without `--draft`, then test, motion, flicker, load.
- **For the far trees, read on 1 January:** ez-tree (MIT, Copyright (c) 2024 Daniel Greenheck) keeps every 2nd leaf and makes it 1.25 to 1.3 times as large, not 1.41, because a sparser crown with natural leaves looks better; rings every 3rd and 6th section, a hard switch with 5 % hysteresis. shader-skills (MIT, Copyright (c) 2026 gokayfem) uses 64 views in one 1024 atlas; its file is `skills/shader-art-coding/references/forest-lod-temporal.md` and says nothing about the cost per pixel.

## Before: the model scene (since 25 December 2026)

The order is [docs/handoff/MODEL-SCENE.md](docs/handoff/MODEL-SCENE.md) (German, the user's own words). The rebuild of the reference ([docs/rebuild-test.md](docs/rebuild-test.md)) goes on: the user corrected this on 26 December, see the next paragraph. One scene of our own, `stopped` of the bridges deck and above all its beat 2, is built in five passes (light in grey, large areas, density, life, taking away) until it stands beside `references/targets/futures-3.jpg`. After every pass two blind critics compare it with the old scene and with the target: which one looks cheaper, which one deserted, why. The log with all verdicts: [docs/model-scene.md](docs/model-scene.md). The last version is saved in `evals/model-scene` (builds with `--draft`, the script `script/stopped.md` still describes the old scene). No people in it, the user's decision.

**New order (26 December 2026, the user's words):** "Ich hab den Nachbau der Orginalszenen aber nicht gestoppt. Alle Maßstab Szene soll komplett analysiert werden und wie die gebaut wurden in den skill aufgenommen". So: (done on 30 December: analysed, each one rebuilt from the page alone, gaps answered from the code) (a) all thirteen reference scenes get a page on how every surface, light, lens, time and sound is made, `skill/cinema-deck/references/built/<scene>.md` after the brief there; (b) the techniques go into the skill in own words and own parts of the kit, tested on a scene they were not taken from; (c) the five scenes not rebuilt yet (office, loop, calendar, pile, questions) are rebuilt from script plus page, in `out/rebuild/r9/`. The bridges scenes go on beside it. `out/source/*.txt` is the reference source wrapped for reading (not in git; ranges in the git log).

**State (26 December 2026): the user has judged.** "The scene already looks very good." They took 5b, for the leafy woods in the background, and want no people in any scene. Order from here:

1. Done: the five passes ([passes.md](skill/cinema-deck/references/passes.md)), the required field Life ([script.md](skill/cinema-deck/references/script.md#life)) and the parts of the model scene as `kit.living` are in the skill, with tests.
2. Done: `stopped` is in `examples/bridges`.
3. Running: the other scenes after [docs/handoff/REST-SCENES.md](docs/handoff/REST-SCENES.md), each in its folder `out/model/<scene>/` (not in git, copies in `evals/rest-scenes/`). `chain`: two strangers, six of six votes against the old version, last checks. `film`: beat 2 won, beats 1 and 3 a draw, one more round. `charts`: being built. Then `crack` and `fog` (only quiet life), `call` stays.
4. **Until all scenes are in, the bridges deck does not build without `--draft`** and the test "the guide has a complete example" stops at `chain`: by the new rule 12 of its 19 beats are too still.
5. Measured by the user on 30 December: the model scene runs at 30 fps on their M4 (19 and 25.5 ms per frame, goal 14). Fewer pixels do not help. The table of costs (`build.mjs … --cost`, tested by `scripts/test-cost.mjs`) is with the user, their numbers are missing; then take the most expensive part down, then the same budget for the other scenes. See findings, point 25.
6. The way into the analysis is [techniques.md](skill/cinema-deck/references/techniques.md): sorted by complaint, every line leads to a page. A builder adds the missing parts to `kit.living` after [docs/handoff/KIT-PARTS.md](docs/handoff/KIT-PARTS.md).

A script also runs as code now: `script.mjs code topic.json <scene>` (grey boxes, camera, words).

## Current state (v15, a script before every scene)

**The order of work** is [docs/handoff/PROMPT.md](docs/handoff/PROMPT.md) (German, the user's own words), five steps. Later the user added two things: the look they want is the picture of the tree and the lake (`skill/cinema-deck/references/targets/futures-3.jpg`): soft sun with a glow, softer light, solarpunk, shapes a little blocky on purpose, not photorealism. And: take the **scheme** of the code out of the reference by machine, for every scene, instead of copying by eye. Scheme yes; code, texts, motifs and numbers of the reference no.

| Step | State |
|---|---|
| 1 grass and cuts | done. `meadow.mjs` plants where the lens looks in every beat, also in computed worlds; bare ground and senseless `grass` values are reported. `fold` is gone, `carry` took its place, every cut has to carry something (`cuts.mjs`) |
| 2 the reference as scripts | done. `xray.mjs` takes a running scene apart. [docs/original/scheme.md](docs/original/scheme.md) is the scheme of all thirteen scenes on one page, `docs/original/<scene>.md` the thirteen scripts |
| 3 rebuild from the text alone | `boat` and `futures` three rounds, `lamp` one round as the proof (a scene nobody had used, one builder, one attempt). The stronger model then built the valley from the same words: two new critics call the original the cheaper picture in all three moments, slightly. It built the sea too: the original looks cheaper in beats 1 and 2, the rebuild in beat 3 (no swell, one brown). Nine rules came out of it, and the verdicts of six blind critics: [docs/rebuild-test.md](docs/rebuild-test.md) |
| 4 the format in the skill | done. [references/script.md](skill/cinema-deck/references/script.md), `script.mjs` (`new`, `check`, `draw`, `gaps`, `brief`, `compare`), the build refuses a scene without a complete script and with open gaps. Rules that asked for flat scenes or praised things that vanish are out of `board.mjs`, `storyboard.md`, `flat.md`, `choreography.md` |
| 5 the bridges deck | done. Seven scripts, 0 errors, 0 warnings, each with its gap list. `chain`, `stopped` and `charts` are new, `film`, `call` and `crack` repaired, `fog` stays (its clouds now stream the right way). Ten frames, four rounds of two blind critics: both chose the new frame in seven, no difference in one, split in two (the night of `stopped`, the 64 charts). The reasons are in [docs/findings.md](docs/findings.md), section 5b |

**Open:**

1. **The pace is unmeasured.** There is no graphics card here. `node skill/cinema-deck/assets/fidelity/build.mjs skill/cinema-deck/examples/bridges/topic.json bench.html --bench` writes a file that measures itself on the user's M4. Watch `stopped` (two skies at once, the banks) and `chain`.
2. **No person has listened to the sound.** The cues stand where the scripts put them, `motion.mjs` holds them against the picture, and a listening model names what it hears (`listen.mjs`; findings 5c). Eight sounds of the bridges deck are new files. The user has a blind page with 19 pairs, old against new (`out/abgabe/klang-vergleich.html`, made with `listen.mjs --page`); eleven of them are book effects that change only if the user prefers the new ones. When the answer comes: put the chosen files into `sound.own` of a talk, or rebuild those effects in `sound.mjs`; do not embed files in the book, every deck would carry them. The soundtrack of the whole talk with all 69 effects: `sounds.mjs --deck … --cues …`.
3. **A fresh author on a new topic** has not used the script stage yet. All evidence so far comes from the bridges deck and from the rebuilds.
4. **Known limits of the kit**, reported by the builders and not repaired: the music follows beats only; dust has a glow of its own and cannot rise; `prints` always reserves a back side; the surroundings are photographed again whenever the sum of the lamps changes; the blur of the lens turns points under 6 px into combs; `kit.lamps` throws no shadows; `kit.captions` has no size of its own per line; a terrain has no detail finer than 60 cm on 260 m, so near terraces and snow walls need a mesh of their own.
5. **Mountains** are the weakest thing left in the rebuilt valley, both critics say so. Rock spurs of one size and one distance read as paper fins or icicles.
6. **Which model builds.** The stronger one, for every scene (`chain`: 9 of 9 pairs; the valley: from "by far cheaper" to no longer cheaper). The smaller one reads scripts for gaps and judges pairs.

## State v14, what had to change

- **The user's verdict on our decks:** things vanish between beats, solid objects are drawn flat and look cheap, the paper boat cut appears without water, lawns are bare. (Repaired in v15, see above.)
- **New way of working, asked for by the user (done in v15):** write the reference deck down backwards as a very detailed script, let a fresh agent rebuild a scene from the text alone, change the format until the picture comes out, then make every author write that script first.
- **New tool `film.mjs`:** a deck in steps of half a second, one sheet per scene. Its list "something happens" also counts snow, wind and water, so read the pictures and not the list.
- **Repaired and pushed since v13:** black areas on Apple graphics, blocky and crackling water, the iceberg, faults reported by the ninth fresh author. `npm run check` was green before `film.mjs` was added; `film.mjs` has run on two scenes but has no test.
- **Two fresh earthquake authors:** `evals/round6/quakes2` (the smaller model as before) got 9.7 of 14 from a critic with the targets, no scene passes. `evals/round6/quakes3` (a stronger model) was stopped before its report and has only its own grades, 10.6. The blind comparison of the three earthquake decks was not run, so nobody knows yet whether the stronger model helps.
- **Open with the user:** the frame rates of `worlds-bench-5.html` on the M4, the only real graphics card in the project.

## State v13, material

On top of v12 below:

- **Computed worlds have material.** `kit.world(S, { skins: ['timber'] })` puts scanned surfaces on computed shapes; `shine`, `gloss` and `edge` light them ([guide](skill/cinema-deck/references/worlds.md#skins-what-people-built-needs-a-scan)). The bridges example wears them. The build warns when a world of boards, doors or roads has none. Their price in frames a second is not measured on a real graphics card.
- **Nothing jumps at a click**: old captions leave, the shade behind the type stands still, `motion.mjs` measures the moment after the click. The bridges example has no hard cut inside a scene any more.
- **An eighth fresh author** (`evals/round6/quakes`): 8.1, blind 7.4, the weakest of the eight. Both critics name one thing at one distance; `review.mjs` now counts the distances (`shallow deck`). Nobody has tried the check on a new topic yet.
- **Outdoors by day and evening**: light and shadow follow a moving sun, there is a blue hour, grass glows against the light, `kit.panes` lights painted windows. New world `homes`: one window, then a town. `place` and `crowd` are rebuilt around it.
- **Ideas before tools**: `ideas.mjs` and the fields `shot` and `over` in the storyboard. Blind judges preferred the shot of a stranger to the author's in 25 of 28 judgements on weak scenes (`docs/findings.md`, section 5 item 1). The ninth fresh author tests it on the topic of the eighth.
- **`valley` rebuilt**: the last template with flat noon light.
- **`motion.mjs --flicker`** finds what crackles on stage and looks fine in stills. It found the horizon of `homes`, the town in bridges, and white edges on the grass of the library, all repaired. Older test decks (`evals/`) are not rebuilt.
- **`pairs.mjs`**: old and new frames as blind pairs with swapped sides. Two critics agreed on eight of eight, while their grades differ by one to three points. Use it for every question "is this better".
- **Rough mirrors are averaged**: a world returns a negative distance where a pixel throws dice ([water](skill/cinema-deck/references/worlds.md#water)). `lanterns` and the arch bridge use it.
- **`whitecaps`** in the water of computed worlds, a check for a number that stands twice in the picture, and the storyboard can be checked before any scene exists (`--draft --board`).
- **The seventh author after one round of strangers' notes**: grades did not rise (9.2 to 8.8 with targets), the motion reached the reference (.64).

## State v12, a worked example

On top of v11 below:

- **`skill/cinema-deck/examples/bridges`** is a finished deck with the reasons for every picture (`references/example-deck.md`). It got 10.3 to 12.3 of 14 in the last four rounds and was first in the last five blind comparisons. Read `evals/round6/bridges/scores.md` for what that does not show.
- **A sixth and a seventh fresh author** (`evals/round6/inflation`, 10.3; `evals/round6/passwords`, 9.2 and blind 10.7) were not better than the five before in the grades. The seventh had the rule "one event per scene", and its scenes have larger events (.50 in the middle, the two measured before .21 and .39, the reference .64). Rules, checks and an example take faults out; they do not replace judgement. The open question is whether a stronger author model or more rounds with a critic closes the gap: nobody has separated the two.
- **`npm test` has a pixel test** (`scripts/test-world.mjs`) for things that stand in a computed world: they were see-through in lamplight until the seventh author reported it.
- **`motion.mjs`** (in the skill) looks between the end frames. Run it on every deck before handing over.

## State v11, light instead of brightness

On top of v10 below:

- **A fifth proof** (`evals/round6/water`): the checks from the fourth removed their faults, the grade fell to 9.0. Rules take faults out, they do not put an idea in. Do not start a sixth round of the same kind.
- **Measured over five decks:** the blind grade follows the light (dark scenes with a visible source 11.3, bright ones 8.5; the reference 12.3 and 12.1), not the size of the step. The rule "most scenes are bright" is gone; `lost heroes` is new (`docs/findings.md`, section 5 item 1).
- **Next, in this order:** daylight scenes that hold beside the reference, as templates and not as rules (`place` is done: a white thing before shade, a tree out of focus in front; `still`, `crowd` and `sheet` are not); one proof with a stronger model as author; the second run of `worlds-bench.html` on the M4.

## State v10, outdoors, plants, cuts

On top of v9 below:

- **A fourth proof** (`evals/round6/myopia`): large steps work (0.21), the grade stays at 10.6. Outdoors, counted icons and a filmable peak pulled it down; all three have a check and a better way now. Nobody has tried them yet: the next proof with a new topic shows whether they help.
- **Outdoors in one call:** `kit.outside`, template `place`, plants with outline and real brightness.
- **The plain cut is a pull of focus** instead of a dissolve.

## State v9, water, figures, large steps

On top of v8 below:

- **Three proofs without context, now four** (`evals/round6`): one sentence in, a finished deck out. Research, storyline, choice of rendering and peak hold. The pictures do not yet reach the reference; the measured reason is the small step from beat to beat (`docs/findings.md`, section 3 item 7 and section 5 item 1).
- **Steps are planned and measured:** `view` per beat in the storyboard, `small-step` and `standing deck` in `review.mjs`.
- **Water** (`kit.waves`, `kit.ocean` with `shore`, under water) and `lanterns`, `iceberg`, `valley` rebuilt on it. `iceberg` is a kit scene since round 7: a scan painted as ice, no traced rays.
- **Objects:** `closeup.mjs` says whether a library object can stand large; `models.mjs get --pose` poses figures from the animation in their file.
- **Speed:** first run on an Apple M4: 31 of 39 beats of the worlds at 56 to 60 frames a second, five at 30, three at 3 to 4 while later scenes were prepared. That preparation was rebuilt; a second run on the same machine is still missing.

## State v8, flat scenes, simulation, crowds

On top of v6 below:

- **Ways of rendering.** The storyboard decides per scene how it is rendered (`render.how`: traced, scanned, landscape, simulated, crowd, paper, print, type) and which scene is the peak, the shot nobody could film. `board.mjs` checks it, and it looks at the deck as a row of pictures: flat and deep take turns, not everything stands on a table, one scene changes the scale.
- **A template for every way of rendering.** `still` (scanned object), `fall` (rigid bodies, `kit.tumble`), `crowd` (one, thousands, a share), `valley` (landscape), `iceberg` (split view, a scan as another substance), eleven computed worlds in `scenes/worlds/`, and the flat ones `mechanism`, `poster`, `breakout`, `montage`, `sheet` (`references/flat.md`). `copied.mjs` warns about copies.
- **Flat marks for 3D scenes** (`marks.mjs`): dimension lines, notes on paper strips, crop marks, numbers that land at their thing.
- **Own scenes only.** The build refuses the scenes of the reference talk; they stay in the renderer for its tests (`docs/original-scenes.md`).
- **Objects from the 3D library** (`models.mjs`), physically based light (`light.mjs`), a sound book (`soundbook.mjs`, `references/sound.md`).
- What is measured, judged and open is in `docs/findings.md`.

## State v6, after M0–M5

What works, in addition to v5:

- **Workflow in the skill.** SKILL.md is an 11-step workflow: intake (at most three questions with defaults) → research (open every source, ledger) → storyline (`story` block) → storyboard → scene design from recipes → captions → build → humanize (`words.mjs export`, `/humanize`, `words.mjs import`) → review → test → bench. References: `research.md`, `storyline.md`, `recipes.md` (eight claim types), `writing.md` ("Sound like a person").
- **Enforced facts and story.** `facts.mjs`: every number in captions, figures, units, labels and bookend text must match a linked ledger fact (rounding and hedges allowed), sourced facts need `url`, `checked`, `quote`; derived facts need `derivedFrom` and `formula`; illustrations must say so on screen. `story.mjs`: thesis, audience, minutes, action, arc order, callback plant/return, length estimate. Both stop the build unless `--draft`.
- **Kit look pass.** ACES grades per palette and a `hall` interior palette; height fog coloured by the sky; raymarched cloud slab with self-shadow and cloud shadows on the ground; shadow maps; terrain self-shadows; window light; material kinds (paper, plaster, stone, metal, glass, wet); tree, pine, rock, house shapes; terrain without farms and with snow; spline camera with easing, log rides, holds, focus; depth of field; adaptive caption scrim; cheaper rendering during cuts.
- **Review without vision.** `metrics.mjs` look rules calibrated on the reference targets (`flat`, `veil`, `no-darks`, `no-highlight`, `blown`, `exposure`) plus a `caption` readability check; `review.mjs --compare scene=glob|all=folder` side-by-side sheets with the closest targets; `bench-run.mjs` runs `?bench` on this machine's GPU.
- **Reference study.** `reference/timeline.json`, `reference/targets/` (47 cropped look targets), `docs/look-targets.md`.
- **Evaluation.** Three briefs run end to end by fresh agent sessions, two rounds; all pass the rubric in round 2 and hold p95 ≤ 33.4 ms at 1080p on a MacBook Air M4 (`evals/README.md`).
- **Package.** `npm run package` → `dist/cinema-deck.zip` (skill folder only) with a smoke build from the unzipped copy.

## Known gaps

Closed since v6: planar water reflections, the half-under-water split with meniscus, underwater tint, caustics and light shafts, SSAO, `lathe`/`extrude`, grass blades, a hero `oak`, eroded mountain flanks, look intent per beat, source access fields, a user-supplied research file as the fact base (`research`, `research.mjs`, verbatim quote check), the squint sheet.

1. **Exact pictures of the reference** exist only in `source.html` and are reused through scene binding; the kit reaches the reference's techniques, not its pictures, by design.
2. **Hero discipline** is now measured for scenes that declare `kit.hero` (on screen, size, clear of the caption); whether the declared object is the *right* hero is still judged by eye (`squint.png`).
3. **Bench depends on the machine.** Numbers are from one MacBook Air M4; the bench is optional in the skill and only needed for another presenting machine.

## Plan

Work in milestones. Finish each with a commit, a short note in `CHANGELOG.md` and the acceptance checks.

### M0 Repo
- `git init`, `.gitignore` (out/, node_modules/, reference/recording.mp4), `package.json` scripts (`build:examples`, `test`, `review`), a script that rebuilds and tests every example.
- Acceptance: `npm run build:examples && npm test` green from a clean clone.

### M1 Reference study
- Cluster `reference/cuts.txt` into scene and beat boundaries; write `reference/timeline.json` (scene id, start, end, beats with times, transition type).
- Pick 3–4 frames per reference scene as look targets (`reference/targets/<scene>-<n>.jpg`) and write one paragraph per scene on what makes it look the way it does (value structure, palette, light, materials, camera, motion speed, type placement). Use `docs/reference-anatomy.md` and the shader code in `source.html`.
- Add `review.mjs --compare <scene>=<target-glob>` that places new frames next to target frames in one sheet.

### M2 Storyline, facts, questions, humanize
- `references/storyline.md`: how to build the argument arc, in generic terms learned from the reference (hook that breaks the expected format → one concrete scale shock → why intuition fails → escalation through 3–5 physical metaphors → the turn → what to do → callback to a detail planted early). Include a storyboard table template.
- Intake: the skill asks at most three questions when the answer changes the deck (audience and setting, duration, thesis or desired action, must-use material). Otherwise it states its assumptions and proceeds.
- Facts ledger in the topic JSON: `facts: [{ id, claim, value, unit, source, year, url }]`; beats reference facts with `fact: "id"`. Lint: every number in a caption, figure or label must match a ledger fact or be marked as an illustration; every fact needs `source` and `url`.
- `words.mjs export topic.json words.md` / `words.mjs import words.md topic.json`: all captions and notes in one file for the humanize pass and for human editing; the import keeps facts, numbers and sources unchanged and fails if they changed.
- SKILL.md workflow: intake → research (web search, open the sources, fill the ledger) → storyline → storyboard → scene design → build → humanize (export, `/humanize`, import) → lint → review → test → bench.

### M3 Visual parity
For each world family, raise the kit to reference quality, one at a time, always with side-by-side review:
- **Sky and clouds:** layered or raymarched cloud volume with lit edges and self-shadow, cloud shadows on ground and sea, sun disc with proper bloom, horizon haze in the right hue (blue-violet at distance, warm near the sun).
- **Water:** planar or screen-space reflection of objects, foam, underwater split view with caustics (see boat).
- **Land:** raymarched or high-detail terrain with erosion-like ridges, real tree and grass instancing with wind, fields with crop rows at close range.
- **Interiors and objects:** shadow maps with soft PCF, SSAO, depth of field with focus pulls, paper / glass / metal / plaster materials.
- **Camera:** spline paths with eased velocity, holds, log-distance rides, focus and fov keyed per beat.
- **Grade:** per-palette tone curve and contrast so blacks are black and highlights bloom only where they should.
Then turn the templates into recipes: each recipe states the claim type it serves, the world, the physical change per beat, the camera path and the sound cues, plus a worked example.

### M4 End-to-end evaluation
- Three test briefs: (a) a persuasive talk on veganism for first-semester students, 5–7 minutes; (b) a technical explainer (e.g. how a heat pump works); (c) a qualitative topic (e.g. how habits form).
- For each, run the skill in a fresh session with no other context. Save the transcript, the questions asked, the facts ledger, the deck, the review sheet and the bench result.
- Score with the rubric; change SKILL.md and the references, not the test output, until every brief passes.

### M5 Package
- `npm run package` → `dist/cinema-deck.zip` with only the skill folder, ready to install.

## Quality rubric (per scene, 0–2 each, pass ≥ 12 of 14 and no 0)

1. A world fills the frame (no void, no floor-of-boxes).
2. One hero object, readable at a glance, framed away from the caption.
3. Light has a direction; value structure has real darks and controlled highlights.
4. Palette is restrained; the accent arrives with the claim.
5. Materials look like something (paper, water, stone, glass), not flat colour.
6. Camera motion reveals something per beat, eased, with a composed end frame.
7. Caption names a sourced fact or a concrete action, humanized, under ~12 words, readable over the image.

Deck level: lint clean, trace check clean, `test.mjs` green, callback planted and returned, notes for every beat, bench p95 ≤ 33 ms on the target laptop.

## Open questions for the user (answered by assumption, change if wrong)

- **Presenting machine:** assumed to be this MacBook Air (Apple M4); the bench target is measured there.
- **Reference scenes:** kept available for reuse when their fixed picture says exactly the claim, but the skill steers to new scenes; all six eval decks used new scenes only.
- **Starter engine:** kept in the package as an explicit opt-in (`assets/starter/`), untouched.
