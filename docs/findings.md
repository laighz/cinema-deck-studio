# Findings: what makes these decks work

For Claude Code. Save as `docs/findings.md`. Read it before you change a scene, the kit or a rule in the skill.
Status: 23 Dec 2026, after `worlds.patch`. Per-scene technique is in `docs/rendering-analysis.md`, the catalogue in `references/worlds.md`. This file holds the conclusions.

Each finding is marked: **[measured]** read from code or rendered, **[judged]** an opinion from looking at frames, **[open]** nobody has tested it.

## 1. Why the reference looks expensive

| Finding | Evidence | Do this |
|---|---|---|
| Every scene is its own program | About 600 KB of scene code, up to 86 KB for one scene [measured] | Write scene-specific code. Share the engine, never the look |
| Light carries the picture, not geometry | The hull in `boat` has 14 triangles; the water does the work [measured] | Fix light before you add detail to a model |
| One light source explains the whole room | In `aim`, floor, wall, dust and shafts use the same window function [measured] | Write one function for the key light and call it everywhere |
| Air creates scale | Haze and mist separate near from far in `lamp` [measured] | Add depth-coloured air to every large space |
| Detail fades before it is smaller than a pixel | Pixel size is passed into the shape functions [measured] | Fade every pattern with `px` |
| One expensive effect per scene, the rest is quiet | Seen in most of the 13 scenes [judged] | Name the effect in `render.effect`, simplify the rest |

## 2. Why early versions of the skill failed

1. **The agent started from the tool.** It had cubes, so it built cubes. The order is claim, then shot, then technique.
2. **Captions named moods.** Without a fact on screen a good picture still says nothing.
3. **Advice did not change behaviour.** "Make it cinematic" had no effect. A working example plus a check that stops the build did better.
4. **A bug in shared code made every scene worse.** `lit()` removed colour from the light. `light.mjs` replaced it. When several scenes look dull in the same way, suspect the kit first.
5. **Too few looks.** Most weak scenes were never compared with a target after the first render.
6. **The author graded the author.** A fresh author gave its scenes 12 to 13 of 14, an independent critic 8 to 11 with the same rubric [measured, one deck]. All passes in the older rounds were graded by people who knew the intention. `references/critic.md` now asks for a stranger.
7. **Everything was dark.** Ten of the thirteen reference scenes have a mean brightness of .4 or more, none of the five scenes of the sleep deck did (.14 to .29) [measured]. Two of our three first templates were dusk scenes, and authors copy the mood of an example.

## 3. What worked

1. **Claim, then shot, then technique.** Ask: "If I could film anything at any scale, what would make this claim physical?" Only then open `references/worlds.md`.
2. **One peak per deck, two at most.** It gets about a third of the build time.
3. **Rounds with your own eyes.** Render four moments, name the single biggest weakness, fix it, repeat. The iceberg went from a smooth block with black holes to one of the strongest scenes in four rounds.
4. **A shared engine.** With `kit.world`, a new world is a shape and a light. Camera, accumulation, lens and shafts are solved.
5. **Real sizes next to the hero.** A pine cone, a fence and a hut tell the scale faster than a number.
6. **Hero right or low.** The caption owns the top left. Four scenes had to be reframed because the hero stood behind the text. Block the caption in from the first render.
7. **Large steps [measured].** From beat to beat the composition of the reference changes by 0.25 of the full range (middle value of 34 steps in `reference/targets`, 48 x 27 pixels after a strong blur, caption corner left out); 4 of the 34 steps stay under 0.10. In three decks by fresh authors it was 0.11, 0.12 and 0.13, with 15 of 34 under 0.10. A critic who did not know which deck was which ranked them below the reference and gave this as the reason. The kit can do it (templates: 0.21 and 0.24); it has to be planned in the storyboard (`view`).

## 4. Technical traps

| Symptom | Cause | Fix |
|---|---|---|
| Black pixels | Negative base in `pow()` or a zero vector in `normalize` | `max(x, 0.)` |
| Black frame, caption visible | Shader did not compile; often `//` inside a one-line template | Use `/* */`, read the console |
| Empty or white frame, sometimes without any error | Shader too long, `map` inlined too often | Call `march`, `normal`, `shadow`, `occlusion` once each in the source |
| Pale discs around an object | Bounding volume returns too small a distance to shadow rays | Add the margin that is really there |
| Fins at cell borders | Neighbouring cell ignored | Minimum of own cell and border distance plus a margin |
| Washed-out water or room | Screen-space shafts on top of light in the volume | `shafts: 0` |
| Waterline jumps | Camera sway at a boundary | Lower `sway` |
| Traced worlds look soft next to the reference | Half resolution, gathered over time, never sharpened | Limited sharpening in the last pass: fine detail up by a quarter [measured], a finer pixel footprint while marching gave almost nothing |
| Caption hidden by things that fly past | Camera at eye level between tall objects | Fly just above their upper edge: they stay below the horizon |
| Half of a wall stays black with a hard edge | `aim` of a window pattern was computed from a vector that had already been overwritten | Fixed in `light.mjs`; when light lands beside its target, suspect the pattern first [measured] |
| Falling things shoot apart | They start inside each other, and the solver pushes them out in one step | `kit.tumble` caps the speed after a hit and lets poured things wait for room [measured] |
| Clear glass renders black (clock face, window, screen) | A string replacement in the glass shader looked for a variable that had been renamed, and nobody checks that a replacement hits | Fixed in `library.mjs` [measured]; when you patch code by string, stop if the string is not found |
| Sound check passes, build fails | A test handed the code over in the wrong form and never looked at it | Let a check fail once on purpose before you trust it |
| Blank cards in `recap` during tests | `test.seek` creates no snapshots | Visit scenes with `__deck.test.trans(id, .01)` first |

## 4b. Tried and dropped

- **A measured rule "these two scenes look alike".** Compared end frames as a coarse grid of colours, on the reference and on a deck whose scenes a critic called the same tabletop five times. The reference scenes are as close to each other as those of the weak deck (least distance .10 to .12 against .12 to .13) [measured]. Sameness is in the place and the kind of picture, not in colour and layout. The board therefore reads the words of the storyboard (table, desk, shelf) instead.
- **One template per idea is a style guide.** For a long time the only template with a library object was a thing on a table by a window. A fresh author then set three of six scenes on a table [measured]. Agents copy the place of an example, not only its code, so every way of rendering needs an example in a different place.

## 5. Open questions, most important first

1. **Does a fresh agent find strong shots alone? [tested four times: partly]** Four sessions with the skill folder and one sentence each (`evals/round6`). They chose their peak themselves (a hundred windows at night, 240 suitcases against an airliner, a field of hair cells, a classroom in the light of the playground), picked the way of rendering from the claim, copied no template and invented no number: all quotes were found on their pages. The pictures stay below the reference: a blind critic gave the reference 11.9 of 14 (without its two slides that are boring on purpose) and the decks 10.4, 9.2 and 7.8; 8 of its 12 scenes reached 12 points, 2 of our 17. Repairs between the first and the third deck did not raise the grade. The fourth deck (critic 10.6, two of seven scenes pass, no blind comparison) took the large steps the third one lacked: 0.21 instead of 0.11 to 0.13. The grade hardly moved [measured], so the step is necessary and not sufficient. What pulled it down: a bare lawn, two grids of icons, and a peak that a camera could have taken. All three are checked by the build now; no fresh author has worked with those checks yet [open].
2. **Does it run fast enough? [measured once, one part open]** Chrome 159 on an Apple M4, 1854 × 1118, median frames a second for beats 1 / 2 / 3:

   | World | fps | World | fps |
   |---|---|---|---|
   | rock (traced) | 60 / 60 / **3** | planet | 60 / **31** / 57 |
   | iceberg | **4** / **3** / 60 | valleys | 56 / 60 / 60 |
   | scales | 58 / 30 / 30 | sheet | 60 / 60 / 60 |
   | snowball | 30 / 30 / 60 | word | 60 / 60 / 60 |
   | coins | 60 / 60 / 60 | recap | 60 / 60 / 60 |
   | stamps | 60 / 60 / 60 | page | 60 / 60 / 60 |
   | lanterns (old version) | 60 / 60 / 60 | | |

   Software rendering does not predict this: `rock` costs 417 ms there and runs at 60, `planet` costs 144 ms and falls to 31. The three beats at 3 to 4 are one stretch of about 18 seconds across two scenes. In software the same beats cost no more than their neighbours. That points to the preparation of later scenes in the background (compiling shaders, first pictures), not to the scenes. **[open]** The preparation has been rebuilt since; whether that removes the stretch has to be measured again on the same machine.
3. **Will the agent copy worlds instead of adapting them? [open, but now checked]** `copied.mjs` compares every scene with the templates, without numbers, colours and labels, and the build warns. Thresholds were set on the scenes of rounds 1 to 5 [measured]: scenes with a new motif keep 10 to 55 % of a template, scenes that only moved values 74 to 92 %. In rounds 1 and 2 four of 32 scenes were such copies, and nobody had noticed.
4. **Motion, cuts and sound [open]** were not compared with the reference beyond the step from beat to beat (section 3, item 7). Single stills come close to it, whole scenes do not yet [judged blind, item 1].

## 6. How to use this

- The bottleneck is now the idea per scene, more than the graphics [judged]. Put effort into storyboard, peak and motif.
- Turn every failure of a fresh agent into a rule with a check, or into a better example. Do not repair the deck by hand and call it done.
- If a finding here turns out wrong, correct it and write down what showed it.
- `source.html` stays untouched. Learn from it; take no code, text, numbers or motifs into a deck.
