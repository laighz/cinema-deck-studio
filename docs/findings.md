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
7. **Everything was dark.** Ten of the thirteen reference scenes have a mean brightness of .4 or more, none of the five scenes of the sleep deck did (.14 to .29) [measured]. **We drew the wrong conclusion from it:** the rule "most scenes are bright" sent the next four authors into daylight, where this kit is weakest (section 5 item 1). Two of our three first templates were dusk scenes, and authors copy the mood of an example.

## 3. What worked

1. **Claim, then shot, then technique.** Ask: "If I could film anything at any scale, what would make this claim physical?" Only then open `references/worlds.md`.
2. **One peak per deck, two at most.** It gets about a third of the build time.
3. **Rounds with your own eyes.** Render four moments, name the single biggest weakness, fix it, repeat. The iceberg went from a smooth block with black holes to one of the strongest scenes in four rounds.
4. **A shared engine.** With `kit.world`, a new world is a shape and a light. Camera, accumulation, lens and shafts are solved.
5. **Real sizes next to the hero.** A pine cone, a fence and a hut tell the scale faster than a number.
6. **Hero right or low.** The caption owns the top left. Four scenes had to be reframed because the hero stood behind the text. Block the caption in from the first render.
7. **Large steps [measured].** From beat to beat the composition of the reference changes by 0.25 of the full range (middle value of 34 steps in `reference/targets`, 48 x 27 pixels after a strong blur, caption corner left out); 4 of the 34 steps stay under 0.10. In three decks by fresh authors it was 0.11, 0.12 and 0.13, with 15 of 34 under 0.10. A critic who did not know which deck was which ranked them below the reference and gave this as the reason. **Corrected later:** over both blind comparisons the size of the step has no connection with the grade of a scene (rank correlation 0.04, section 5 item 1). Critics grade stills. Large steps keep a talk alive, that is a reason of its own, but they do not explain the grades. The kit can do it (templates: 0.21 and 0.24); it has to be planned in the storyboard (`view`).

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

- **Water that crackles is not too rough, it is read too sharply** [measured]. On the new iceberg 3.2 % of the pixels in the worst field jumped back and forth. A calmer sea (wind .6 instead of 1.1) did not help: 3.0 %. The normals were smooth, the mirrored sky was not: from one pixel to the next the mirrored ray skipped several points of the sky picture. Reading a coarser copy where the slope changes fast gives .6 to .7 % and the same edges. The way there: put out each term of the colour on its own before you repair anything. Two repairs made from guesses (a softer fold at the horizon, stronger filtered ripples) had missed it.

## 4b. Tried and dropped

- **A measured rule "these two scenes look alike".** Compared end frames as a coarse grid of colours, on the reference and on a deck whose scenes a critic called the same tabletop five times. The reference scenes are as close to each other as those of the weak deck (least distance .10 to .12 against .12 to .13) [measured]. Sameness is in the place and the kind of picture, not in colour and layout. The board therefore reads the words of the storyboard (table, desk, shelf) instead.
- **One template per idea is a style guide.** For a long time the only template with a library object was a thing on a table by a window. A fresh author then set three of six scenes on a table [measured]. Agents copy the place of an example, not only its code, so every way of rendering needs an example in a different place.
- **"The sun behind the camera is what makes our daylight flat."** Nearly all daylight scenes of fresh authors have it there, because the default and the templates do. Nine pictures were rendered with the sun in front, at the side and behind, and a critic ranked them without knowing the difference: the sun behind the camera won six rows, against the light two, from the side one [judged]. The default stays. The test found a real fault, though: the rim that lifts things off their background also lay on every ground as a grey veil when the camera looked towards the sun. It is gone.

## 5. Open questions, most important first

1. **Does a fresh agent find strong shots alone? [tested seven times: partly]** The first five sessions with the skill folder and one sentence each (`evals/round6`). They chose their peak themselves (a hundred windows at night, 240 suitcases against an airliner, a field of hair cells, a classroom in the light of the playground, the ground under a well cut open), picked the way of rendering from the claim, copied no template and invented no number: all 84 quotes were found on their pages. The pictures stay below the reference. Two blind comparisons, each with the same twelve reference scenes [judged]:

   | | First critic (sees targets) | Blind 1 | Blind 2 | Step from beat to beat |
   |---|---:|---:|---:|---:|
   | sleep | 10.2 | 10.4 | 11.4 | 0.11 |
   | luggage | 10.6 | 7.8 | | 0.12 |
   | hearing | 9.8 | 9.2 | | 0.13 |
   | myopia | 10.6 | | 10.2 | 0.21 |
   | groundwater | 9.0 | | 8.8 | 0.26 |
   | reference, without its two slides that are boring on purpose | | 11.9 | 11.9 | 0.25 |

   The same sheet of `sleep` got 10.4 and 11.4, so differences of a point between two decks mean nothing. What does mean something: **four rounds of repairs did not raise the grade.** Each repair removed its fault (the counted icons, the filmable peak and the small steps are gone in the fifth deck), and the next author made another one. Checks take faults out, they do not put an idea in.

   Then we asked which measurable property goes with the blind grades, over all 19 scenes with depth from the five decks [measured, small sample, one critic per sheet]:

   | Property of the end frames | Rank correlation with the grade |
   |---|---:|
   | mean brightness | -0.75 (chance of this by accident about 1 in 1000; -0.63 without `sleep`) |
   | darkest 5 percent | -0.77 |
   | how far the hero stands off from its surroundings | +0.55 |
   | amount of fine edges | -0.48 |
   | step from beat to beat | +0.04 |

   Our dark scenes (mean under .45) got 11.3, our bright ones 8.5. The reference got 12.3 and 12.1. **The distance to the reference is in the bright scenes.** And after the first deck, which was all dark and is still the best, this skill had told its authors to make most scenes bright. That rule is gone. What replaced it: a light source that can be named, a hero lighter or darker than what is behind it (`lost heroes` in `review.mjs`). Whether this helps a fresh author is [open].

   **A sixth fresh author** (`evals/round6/inflation`), the first with the worked example and the rules about light: 10.3, blind 9.0 to 10.8 from five critics. That is the same range as before [judged]. So a good example does not carry over by itself either.

   **A seventh fresh author** (`evals/round6/passwords`), the first with the rule "one event per scene": 9.2 with targets, 10.7 blind, second of five sheets behind the bridges deck [judged, one critic each]. Its events are twice as large as in the first deck measured (item 4). Two critics, 1.5 points apart, name the same faults: every scene with depth is a room, the key floats beside its lock, the end is a list.

   **Another author, tried once.** The lead session, a stronger model that knew the kit, built `evals/round6/bridges` over six rounds with critics: 10.3 to 12.0 with targets, 11.1 to 12.3 blind, and first in the last five blind comparisons [judged]. Two things changed at once, the author and the number of rounds, so this does not say which of them did it **[open]**. What it does say: the kit carries pictures of that level, the missing part is judgement about them.

   **The same fresh author, one round later.** The seventh author got the critics' notes and nothing else (`evals/round6/passwords/round2`). With targets 9.2 became 8.8; the two blind critics who saw both rounds beside each other gave 9.5 and 9.0, 10.7 and 10.7 [judged]. The largest events went from .50 to .64 in the middle, exactly the reference [measured]. So rounds alone do not lift the pictures of this author; they lift what a tool can measure. That leaves the author (its model, or what it knows of the kit) as the likelier half of the difference to the bridges deck. A fresh session of a stronger model would settle it **[open]**.

   **An eighth fresh author** (`evals/round6/quakes`), the first with skins, foam, the pair comparison and the bridges deck as example: 8.1 with targets, 7.4 blind, the lowest of the eight; in the same comparison the bridges deck got 11.0 and the two halves of the reference 10.0 and 9.7 [judged, one critic each]. The skins arrived without help, the pair comparison was not used. Both critics name the same fault first: one thing at one distance, a house on an empty plain, a tank before a wall. That can be measured. Count the places where something near covers something far, sorted by the distance of the near thing in steps of a factor of two [measured, end frames, 160 x 90]:

   | | distances with at least eight such edges, best beat of every scene with depth |
   |---|---|
   | bridges | fog 9, crack 7, film 6, stopped 3, charts 1 |
   | earthquakes | house 4, under 2, braced 2, heater 1, look 0 |
   | passwords | gate 4, tonight 3, lockers 2, keys 0 |

   A close-up needs only one, so the check (`shallow deck` in `review.mjs`) looks at the whole deck: at least two scenes with four or more. The limit was set on these decks and has not been tried on a new one **[open]**.

   **Material was missing in the kit, not in the author.** Computed worlds had one light formula and no surface, so every author painted noise on smooth boxes. With scanned skins, a highlight and mirrored surroundings (`skin`, `shine`, `gloss`) the same frames were shown to two critics as pairs, without saying which is new and with the sides swapped. Both agreed on all eight pairs: six for the new frame (wooden gate twice, walkway and railing, rusted crack, far shore with a town, second row of hills), two for the old one (straight-edged patches in the asphalt; the scan's own stains on the steel eye). Those two were taken back [judged, two critics]. On the contact sheet the same change is worth 11.0 against 10.7, which is noise. **Pairs tell more than grades**, so the skill has `pairs.mjs` now. They have a trap: in a second test with two smaller changes both critics took the right side both times, so they contradicted each other on every pair. Only the swapped sides show that. A third test, water with averaged mirrors against the old speckle: both chose the new arch bridge and the new far lights, the lanterns nearby were a draw and got finer waves [judged, two critics].

   Limits of all these grades: critics differ by a point or more on the same sheet (the desk version of the bridges deck got 10.3 and 11.1 in the same hour, an unchanged scene 12 and 9); they see stills, and the reference is best in motion; the rubric is ours; and at least one "blind" critic could tell the reference from its topic, which the project instructions name.
   **The tools eat the idea** [measured, two blind judges per set, texts only]. Three explanations for the grades had been tested (rules, an example, more rounds) and none moved them. So we looked one step earlier, at the idea before any picture exists. The claims of 24 scenes from seven fresh decks went to a stranger, the same model as the authors, with one page: who listens, what the talk wants, the claim, the fact, "write the best scene you can think of". Judges saw the stranger's shot and the author's shot, both retold in about forty words, sides swapped between them.

   | | author's shot wins | stranger's shot wins |
   |---|---:|---:|
   | the 14 weakest scenes (three shots per claim, two of them by strangers) | 2 of 28 first places, 25 of 28 last places | 26 of 28 first places |
   | the 10 strongest scenes (pairs) | 7 of 20 | 13 of 20 |

   The author won clearly with a block of a hundred windows, a heap of suitcases before an airliner and an endless corridor of lockers. Those are the peaks of their decks, the one place where the guide asks for a shot nobody could film. Everywhere else the author had read what the kit can do and built things that stand for numbers: posts of water, dots on a school yard, wooden figures in two groups. A longer recipe for the stranger (find the verb, three shots from three sides, strike, choose) was not better than the plain question, 11 first places against 15. So the skill now asks for the shots before the tools (`ideas.mjs`, `board.<scene>.shot`). Limits: texts, not pictures; the lead wrote the forty words for the authors' scenes from their storyboards; a stranger may dream of things the kit cannot do. Whether better shots become better pictures is what the next proof has to show **[open]**.

2. **Does it run fast enough? [measured once, one part open]** Chrome 159 on an Apple M4, 1854 × 1118, median frames a second for beats 1 / 2 / 3:

   | World | fps | World | fps |
   |---|---|---|---|
   | rock (traced) | 60 / 60 / **3** | planet | 60 / **31** / 57 |
   | iceberg (old, traced) | **4** / **3** / 60 | valleys | 56 / 60 / 60 |
   | scales | 58 / 30 / 30 | sheet | 60 / 60 / 60 |
   | snowball | 30 / 30 / 60 | word | 60 / 60 / 60 |
   | coins | 60 / 60 / 60 | recap | 60 / 60 / 60 |
   | stamps | 60 / 60 / 60 | page | 60 / 60 / 60 |
   | lanterns (old version) | 60 / 60 / 60 | | |

   Software rendering does not predict this: `rock` costs 417 ms there and runs at 60, `planet` costs 144 ms and falls to 31. The three beats at 3 to 4 are one stretch of about 18 seconds across two scenes. In software the same beats cost no more than their neighbours. That points to the preparation of later scenes in the background (compiling shaders, first pictures), not to the scenes. **[open]** The preparation has been rebuilt since; whether that removes the stretch has to be measured again on the same machine. While looking for it we found a fault that made such stretches last: both pace controls ignored frames over 200 ms, so at three frames a second nothing was ever turned down. Repaired and seen working in software rendering [measured]; not yet measured on the M4 **[open]**.
   **Second run on the same M4 [measured], and what the presenter saw [reported with five screenshots].** Every world at 60 except `iceberg` (15 / 15 / 20). But the table also showed the price: rock with a quarter, `scales` and `snowball` with a third to two fifths of the rays per axis, and every scene after `iceberg` at 80 % of the frame's pixels. The presenter called it "mies blurry". Four separate causes, all found in code and repaired:

   | What was seen | Cause | Repair |
   |---|---|---|
   | black water, ground, half a sky | `pow()` of a negative number: a value in software, "not a number" on Apple's cards | every shader of a deck gets a safe `pow`; tests play Apple's rule (`metal.mjs`). With the rule and without the repair the old iceberg turns exactly as black as in the screenshot |
   | a soft world although the card is fast | a few long frames at the start of a scene threw the rays down to a quarter, and they came back too slowly | long frames count less, rays come back after 2.5 s, a unit test runs made-up machines |
   | every scene soft after a heavy one | the resolution of the frame was kept for the whole talk | every scene has its own step |
   | blocks of 4 × 4 pixels in water | the filter that turns few rays into a full picture decided yes or no per ray | all weights fall off smoothly, the last frame is read with an edge-keeping filter |

   The names in the table were shifted by three beats from `stamps` on: a click during the run had moved the deck. The run now ignores input and asks the deck for the name. **[open]** Whether the repairs hold on the M4 has to be measured again; here there is no graphics card.

   **A scan beats rays where the thing has one shape [judged, own eyes].** The iceberg as a scanned boulder painted as ice, in the kit's sea, costs about a fortieth of the traced one in software and is sharper. Rays stay worth it for what has no mesh: endless rows, clouds, one thing turning into another.
3. **Will the agent copy worlds instead of adapting them? [open, but now checked]** `copied.mjs` compares every scene with the templates, without numbers, colours and labels, and the build warns. Thresholds were set on the scenes of rounds 1 to 5 [measured]: scenes with a new motif keep 10 to 55 % of a template, scenes that only moved values 74 to 92 %. In rounds 1 and 2 four of 32 scenes were such copies, and nobody had noticed.
4. **Motion [measured once], cuts and sound [open].** `motion.mjs` compares the picture every quarter second. Quarter, middle and three quarters over all beats:

   | | Reference, 43 beats | Bridges, 19 beats | Inflation (fresh author), 19 beats |
   |---|---|---|---|
   | peak, change per second | .10 / .39 / .63 | .19 / .42 / .67 | .15 / .18 / .31 |
   | what is left at the end | .022 / .035 / .068 | .014 / .029 / .043 | .016 / .020 / .026 |
   | main action over after | 4.0 / 5.8 / 7.7 s | 2.5 / 5.0 / 5.8 s | 3.0 / 5.8 / 6.5 s |
   | share of the beat in motion | 31 / 43 / 69 % | 24 / 35 / 51 % | 21 / 46 / 54 % |
   | beats without a main action | 5 | 1 | 0 |

   So the pattern is the same: one clear action, then the picture stands. The reference takes a little longer and leaves a little more life at the end. The check for flashes finds one in the reference (`pile`, beat 1, a flash of light that is meant) and none in the finished bridges deck. **The fresh author's deck moves less than half as much** as the reference, although its end frames differ from each other as much (0.23 against 0.25). No critic could see that, they get stills. The largest event of a scene reaches .64 in the middle scene of the reference and of the bridges deck, .39 in the inflation deck and .21 in the sleep deck. In the inflation deck the scene meant as the peak is the quietest of all (`tide`, .17). `motion.mjs` now names scenes with `no event`, and the storyboard asks for one per scene. The next fresh author had that rule and got .50 in the middle, no scene without an event and the largest one in the peak (`evals/round6/passwords`) [measured, one deck]. The template a fresh author copies first, `still`, was tame itself (.31, copies that grew out of the table); they now fall rank after rank (.53). All this says how much moves, not how well.

   **The reference never cuts inside a scene** [measured]. A tenth of a second after the click the picture differs from the last frame by at most .06, in 30 steps. Our decks had real jumps there: four of twelve steps in bridges, four of fifteen in the earthquakes, up to .46. The other half of the fault sat in the kit: the shade behind the type left together with the letters, so the picture became 10 to 32 % brighter at a click, and the old line vanished in one frame where the reference takes .5 to 1.1 s. Nobody had seen it, because critics and lead looked at end frames. `motion.mjs` now looks at the moment after the click, `scripts/test-world.mjs` keeps the kit from doing it again.

   **Daylight outdoors was the weakest thing we ship** [judged from the frames of all templates], and one line was the reason [measured]: under a real sky the sun could move, but the light on things kept the direction it had at the start. Every evening was therefore noon in yellow: a mustard lawn, a shadow on the wrong side. Below the horizon the exposure stopped opening, so land went black at three degrees. Both are repaired and checked by pixels (`test-world.mjs`). A third fault showed up only against the light: lawns mirrored the sky like concrete, because grass was lit as a rough floor. Now it swallows the mirror light and glows from behind. What helped most was no texture: the sun half behind the subject instead of behind the camera.

   **A still hides flicker, and our motion tool hid it too** [measured]. The new world `homes` looked finished in every end frame, and a blind critic placed it second of seven pictures, above three of four reference scenes (10 of 14 by the rubric, one of those three was the scene that is meant to look dull). On stage its horizon would have crackled: in the band of the distant lights 2.6 % of the pixels jumped from one frame to the next, the sky above had none. The first trace was the number `rest` of `motion.mjs`, .10 instead of .035, and it was a wrong witness: after the repair it was still .10, because that tool steps by a quarter second and every step starts the averaging of the pixels anew. So there is a second measurement now, `--flicker`, in sixtieths of a second. Over all fourteen worlds and the bridges deck it found, besides `homes` (1.45 to .48 %), three faults nobody had seen in the stills:

   | Place | Before | After | Cause |
   |---|---|---|---|
   | grass at the shore, `lanterns` | 7.1 % | 1.2 % | the photo of the grass: half covered pixels at the edge of a blade still hold the white paper. A zip of dots along every blade seen from near; the crowns of trees were only a little paler |
   | windows of the town, bridges `stopped` | 1.09 % | .68 %, and the worst field is now elsewhere, at the cars | a window was 1.4 pixels wide |
   | a black weight, `scales` | 1.23 % | 1.07 % | the reflection of the window was thrown by dice, once per frame, without being flagged. The comb at the edge of the light is gone; a line along the rim of the bowl is left |

   The grass is the largest of them: it stood in every scene with grass near the camera. The repair is thirty lines in `library.mjs` (`spread`): what is not clearly leaf takes the colour of the nearest leaf.

   Cuts and sound were not compared. Single stills come close to it, whole scenes do not yet [judged blind, item 1].

## 5b. What a script before the scene changes (v15)

The user's verdict on the bridges deck was: the start is very good, then things vanish and the drawings make no sense. The cause was not the builder. The storyboard had no field for ground, distance, camera path, seconds or the fate of a thing, and two of our own rules pushed towards flat scenes and praised things that go away. The proof is in [rebuild-test.md](rebuild-test.md); the conclusions:

1. **What a text says with numbers arrives** [measured, blind]. In nine pairs of original and rebuild two critics found no wrong thing, no wrong place and no wrong moment. In three of nine the rebuild was on a par or ahead.
2. **What a text says with an adjective does not arrive** [measured, blind]. In the other six the difference was always the same: the surface of something that fills a large area (rock, hill, sea, wood). "Red-brown beds" became painted stripes, "round crowns" became balls. Such a surface needs rounds in front of the running picture. The amount of detail does not decide it: measured, the cheap surfaces had half as much contrast as the original, as much, or more. What they share is order: one house in rows, balls of one size, stripes with an edge.
3. **Look at the thing from the original by machine, not by eye** [measured]. Reading the running scene (`xray.mjs`) gives places, sizes, numbers and colours of every part in a minute.
4. **Numbers in a script have to be checked against each other** [measured]. Place, size, lens and box in the picture were written separately and contradicted each other; every builder believed another one of them. `script.mjs check` now projects the plan through the lens.
5. **A stranger finds the gaps, the author does not** [measured]. Each of the seven scripts of the bridges deck got 14 to 18 questions from a reader who only had the text, 1 to 7 of them large, although the author thought it was complete and the checker was green.
6. **The scene can be wrong and the script right.** `crack` jumped from a black slit into a lit plain at 3.7 s, two worlds behind a black moment. Nobody had reported it. It showed when a reader asked how the light gets in, and the text had promised one flight.
7. **Same text, two models** [measured, blind]. `chain` was built twice from one script. Two critics chose the version of the stronger model in 8 and 9 of 9 pairs, mostly "clearly". A script narrows the gap between models in places and times, not in surfaces and light.
8. **Light in the air is a curve** [measured]. One width ("a soft glow, 60 cm") is built as a small ball in a black room. Three to five colours with distances carry it over.
9. **A blank cut is a promise.** The slam into `crack` threw a white sheet at the picture; nothing in either scene falls or breaks at that moment, and it used up the hard sound that belongs to the third beat of the scene. It is a quiet fade now.
10. **Bare ground can be a fault of the kit** [measured]. `kit.grass` found the nearest ground only in the middle of the picture, in steps of 16 %. On a slope the front corner stayed bare, in every scene that used it, and no check said so. Two strangers named houses and hills, not the lawn; it showed when the frame was enlarged. Look at the corners.
11. **What eight strangers chose** [measured, blind, four rounds of two]. Ten frames of the old bridges deck against the new one. In seven both chose the new frame, in one (`call`) they saw no difference, two stayed split (the night of `stopped`, the field of 64 in `charts`). In the first round three frames of the new deck had lost, although every one had a longer script and more in it. The reasons, and each came back in the next round until it was gone:
    - *A second thing beside the one that counts.* Empty film reels on the floor ("steel washers"), a buoy in the sunrise ("a stray cone"), a stethoscope and a lit chair beside "54 of 64". All of them stood in the script with a good reason. A purpose in the text is not enough; ask what the eye does with the thing in the frame.
    - *A pattern that is too regular.* The mirror image of forty hangers ("a barcode", "a fence"), one star per cell ("sprinkled dust"), dashes for turning stars ("rain", "scratches").
    - *Two dark things of one colour.* A blue bridge in a blue night was gone. A bright strip behind it and nearly black steel brought it back.
    - *A far bank without an edge.* Flat haze over a hill is a yellow cut-out. Dark flanks, a gold edge towards the sun and mist on the water made it wood.
12. **What it costs** [measured]. A gap test by the smaller model: about 110,000 tokens. Two blind critics with nine pairs: 170,000. One scene by the stronger model from a finished script: 40 to 60 minutes.
13. **Leaves on cards end at about 15 m** [judged, same tree and light, side by side]. The library tree with its photographed leaves is a dark lump against the sun, and from five metres every card shows. The same wood with 60,000 small leaves of its own (`kit.crown`) glows at the rim and is dark inside. Leaves shaded with the normal of their puff look painted, but a normal that points away from the lens mirrors the whole sky and turns the leaf beige: it has to be turned back.
14. **Flat faces show every shortcut** [measured]. The rounded box of the kit was a pillow, because its grid spread the rounding over the whole face. The soft shade in corners read place and depth from different pixels at half size and drew stripes on every slanted plain face (59 to 76 on one face, now 73 to 78). Both were invisible on textured things and plain on a lit block.
15. **Look behind the camera** [judged]. The painted sky jumped where its angle starts again, so a cloud ended at a straight vertical line. No scene had looked that way yet. A new thing in the kit is filmed from four sides before it is called done.
16. **Clouds need a dark side** [judged]. The old ones were one soft white area, stretched by noise: "smeared fingers". Noise that is larger than the thing it frays turns a cloud into a dragon. Balls on a flat foot, each lit by itself, and an edge frayed by less than a tenth of the width gave a cloud.
17. **Places arrive, colours do not** [measured]. Four scenes whose builders typed the numbers of the script into their code were held against it: 0 to 3 things per scene stand in a wrong place, 7 to 26 have a wrong colour. So a script that runs as code (`script.mjs code`) cannot repair what is weakest. It saves the first hours and keeps names and places right; light and surface stay work for the eye.
18. **A colour measured in a small frame can be wrong** [measured]. The mesh of 200,000 sheets is nearly black at 1920 px and brown at 640 px. The script took the brown, the builder built a brown disc, and both critics called it a sticker.
19. **Critics reward contrast, the user wants soft light** [judged]. In the archery hall both critics called the original cheaper because of its "milky grey veil". This veil is the airy light the user asks for. Two strangers decide which side is cheaper, not which side is ours.
20. **Compare the same moment** [measured]. In an untouched deck the seconds of a first beat start with the cut, in a rebuilt single scene with the picture. A frame at second 6 showed the reference before its event, and the verdict on that pair was worthless.
21. **A place looks left behind when nothing in it moves by itself** [measured, judged]. The user called our scenes empty and liminal although every one had a hero, a light and an event. Counted on the scripts: in 12 of 19 beats of the bridges deck fewer than three layers move by themselves, in thirteen reference scenes in 16 of 43. The model scene moves in all three, and blind critics no longer call it deserted. The script now has to answer for it (`## Life`).
22. **The far layer decides, too** [judged]. The user had two versions of the model scene, one with more colour and a larger hut in front, one calmer. Both critics slightly preferred the first. The user took the second, because its trees in the background have leaves; in the other one they are smooth lumps. Critics look at the front, the user at the whole picture.
23. **The reference prepares, it does not play a film** [read in the code, measured]. Behind its bar it draws two pictures of every beat and three of every cut. That builds the shaders and loads the pictures; afterwards everything is drawn live, with four steps of resolution (1, .84, .7, .58) as a safety net. Our build had switched this off. With it: 18 shaders before the first picture of a small deck, none after it. It cures stumbling, not a scene that is too heavy.
24. **A look from a reel is often not live** [read]. The public prompt "realistic-3d-prompt" (krisuuu2, MIT, github.com/krisuuu2/realistic-3d-prompt) says so itself: its frames "were rendered slowly, not live". Of its ten steps our kit has seven or so (ground with ridges, layered textures, copies, soft shadows, light through leaves, mirror, ripples, glow). Missing: a rock wall as a mesh of its own (a height map cannot stand upright), conifers from cards of branches, mist that lies on the water in banks. Its look is photorealistic; ours is not.
25. **The model scene runs at 30 fps on the M4** [measured by the user, 30 December 2026, 1853 × 1119 pixels, Chrome 159]. Preparation 3.3 s; one frame of the end of beat 1 takes 19 ms, of beat 2 25.5 ms. A screen of 60 Hz turns everything between 16.7 and 33.3 ms into 33.3, so 19 ms looks exactly like 30. At 80 % resolution the median stays 33.3 ms: pixels are not what it waits for. The page itself takes 10 to 14 ms per frame, for about 100 draw calls and 1.5 to 2 million triangles in the main picture. What costs how much: `--cost` (see `bench.mjs`), **[open]** until the table from the M4 is in. Budget for every scene from now on: 14 ms on this machine, measured by the preparation. Saved since then with the same picture to the last pixel [measured in software]: copies that lens, mirror and shadow map cannot meet are left out (beat 1 and the flight of beat 2: 37 to 56 % fewer triangles), equal corners are stored once (5.9 to 3.6 million corners), the shadow map is held while sun and casters stand (3.06 to 2.67 million triangles in the last frame of beat 2). That frame stays 1.1 million over the budget. **Leaving out costs time itself** [measured]: choosing among 18,228 copies was the most expensive function of the page in the first version, 6.3 of 31 ms per frame here. The lens flies at 75 m/s in beat 2, so the rule "sort again after one metre" sorted in every frame and sent 1 MB to the card each time. Now the room round the picture grows with the speed of the lens (half a metre standing, four metres in a flight): 1.6 ms, for 10 % more triangles during the flight. Check any saving in the profile of a moving picture, too.
26. **The five passes carry over to other scenes, not every beat** [judged blind, two strangers, 30 December 2026, one picture per beat]. `chain`, built again by the passes: all six votes against the old version, five of them "clearly" or stronger. `film`, moved from a black hall into a bright glass hall: both votes in beat 2, one each in beats 1 and 3. Light alone does not win: the bright hall lost where the headline ran over struts and strips and where blur left a weave. Asked which picture looks abandoned, both named the old one in five of six pairs. What both strangers named as cheap in the new pictures: a round light spot like a pasted white disc, a plate that is a flat extruded octagon, a pier that glows like plastic, a cart and a basket that look like placeholders, bleached floor boards. ![old left, new right](model-scene/chain-film.jpg)
27. **Five gaps to the target, built one after the other** [measured, judged blind, two strangers, 1 January 2027]. Shade with a colour of its own, soft leaves at the lens, a meadow in groups, two masses of cloud, three rows of mountains ([list and results](quality/gaps.md)). In 10 of 13 pairs both strangers chose the new picture, in none both the old one. What lost votes each time was the new thing at the wrong hour or in the wrong place: mountains as crisp at night as at noon, the prettiest meadow in front of the garden gate. Every part was also tried in a scene that has nothing to do with bridges; there `glance` was too strong with the values of the model scene and the blur at the lens turned thin stems into fog. Values belong to a scene, the way belongs to the kit.
28. **Right and invisible** [measured]. The shade of the clouds stands where the clouds stand, drifts with them, and darkens 1.4 % of the lower picture by a tenth. Nobody will notice it. Before building an effect, estimate how many pixels it changes, and by how much.
29. **Haze has the colour of its hour** [judged blind and by the user, 1 January 2027]. Critics missed "a luminous haze round bridge and town" in the morning. More of the haze we had won one vote of four: near a low sun it has the colour of the glow, and it was called a fogged lens. The same amount in the colour of the sky 9 to 14 degrees above the horizon won four of four, by a small margin; the second question named the blue layers of the target, so it leaned that way. I wrote the rule down as "blue", and the user corrected it: the colour belongs to the time of day. Measured at five moments, shore against the sky above it: night, dawn and morning were at most 5 degrees of hue apart, but at sunset the right shore was violet (hue 253) under a rose sky (hue 1). Looked up 7 instead of 12 degrees above the horizon it is rose too (347), and both critics chose it, clearly; at 4 degrees both refused it as dust or wildfire smoke. What the rounds still miss: one large calm shape in front with a clear shade, a blue violet shade on the meadow.
30. **The fault question finds what praise hides** [two strangers, 19 end frames, 1 January 2027]. The list "Counts as a fault" from each script, asked without a word about the plan, gave the same eight points from both, and their free first look gave the same ten places: the hair in `crack` is a threaded rod, the corridor in `charts` ends in the middle of the room, the steam wipes out the telephone, the chain shines like toy plastic, the picture with the crack is not to be found. Scenes that had won their blind pairs had these faults all the same: a pair says which is better, not what is wrong.
31. **Water has an hour too** [judged blind, 1 January 2027]. One of those points, the flat dark water in beat 1 of `stopped`, came from a depth that stayed teal at sunset and at night. Indigo under rose, blue under the moon: four of four votes, all "clear". What it costs, by both: some contrast of cool against warm.
32. **A ray without a cause is a mistake, also a pretty one** [user and blind votes, 1 January 2027]. Three times the same answer. A fan of rays in the clear sunset of `chain`: "unnatural" (user). A ray that leads to one picture in the hall of `film`: zero of two, "a pasted-on stripe with no visible opening". Rays past a crag that showed only on the mountain behind it: zero of four, "starts in open sky". The same rays drawn from the firs on: four of four, strength 1 to 2. In `stopped` the sun stands free and in `chain` a near truss cuts it: both got worse, so both stay without. Rule and call: "Rays" in custom-scenes.md, test 9 in `test-world.mjs`.
33. **An effect that shows nothing may not run at all** [measured, 1 January 2027]. For an hour I read "hardly visible" as a weak setting. The mask was black in every scene: the kit overwrites alpha with the share of ambient light. And `kit.beams` drew nothing where `living.hold` rests the shadow map. First compare the frame with and without the effect in numbers, then look at every step as a picture, only then turn a knob.
34. **A glass roof is a cause too, and its iron belongs in the ray** [user, 1 January 2027]. The ray in the flight of `film` fell through a flap nobody saw. The user does not want it out: "godrays can come through glass roofs, and the metal rails between the panes can throw tiny shadows into them" (translated). The bands now start at the glass and ask the grid of the panes for every point. The first try was too strong for the user (.95, 30 cm wide); .15 and 76 cm stayed.
35. **Faults that two strangers name by themselves are worth a repair** [judged blind, 1 January 2027]. The places the fault question gave (finding 30) were rebuilt in `charts`, `crack`, `chain` and `film`. New against old, two votes a pair: `charts` 6:0, `crack` 6:0, `chain` 6:0 (beat 2 lost 0:2 at first and won 2:0 on the third way), `film` 2:0, 1:1 and, for beat 2, the user's own yes. The rules are eleven rows at the end of critic.md.
36. **The skill alone carries a fresh agent to a finished deck** [judged, 1 January 2027]. One agent of the stronger model, nothing but the skill and an order of one page: 4 scenes, 9 beats, strict build, own test passed, all quotes found, 38 minutes, 111 tool calls. Two strangers understood at once what the talk wants and graded the nine last frames 6.8 and 6.6 of 12 on average (best 9 and 8, worst 5 and 5). One sample, and the grades are not comparable with earlier rounds, which had another question. **What held:** one thing (a red chair) through all scenes, the look, sources, sound, no thing that vanishes. **What did not:** walls and ground near the lens stay empty, the last frame of "34 % gone" shows only living trees, the hero is a speck in two frames although `review.mjs` said so. **What cost the time:** the numbers of the frame tables (now `script.mjs fill`), a grey sky without an error, a browser that did not start, `spec.script` before its script. Open: a house front with depth for the near ground; the kit has none.
37. **Fewer and larger leaves from the same skeleton are enough for the distance** [counted and judged blind, 1 January 2027]. Triangles in the picture: `stopped` beat 2 from 1,599,688 to 1,195,160, with shadows and mirror from 1,976,819 to 1,505,855; `chain` beat 1 and 2 with all passes from 2.27 and 2.36 million to 1.60 and 1.58 million. Both are inside the budget of triangles; `chain` stays four and five draw calls over (94 and 95 of 90). Two strangers with swapped sides compared six moments: three looked the same to both, two new ones were a little better, one was worse (small bushes with the outline of a diamond; repaired, the repair was not judged again). In four seconds of the flight no tile of 16 by 16 pixels moved visibly more than with every tree in full. So pictures rendered beforehand (the second way) were not built. Three things to know: **the wood was not the largest item**, the lawn was, and cars; **an average says nothing**: with a mean difference of 1.2 of 255 the crowns hung in the air; **a part of the work was for nobody**, a bridge in a shadow map it never reached. Milliseconds on the M4 are not measured.

## 5c. Can you hear what it is? (v15)

The sound book was measured for loudness, tuning and brightness, never for the question whether a door sounds like a door. A listening model (earshot, two public models, MIT) got the 78 effects that name a real thing and for each the 78 sentences to choose from. The sentences were written before any result was known.

| | right at once | among the first three | among the first ten | middle place |
|---|---|---|---|---|
| our effects | 12 of 78 | 30 | 55 | 5 |
| the same sentences, made by earshot | 37 of 78 | 55 | 67 | 2 |

- **The ear works, our everyday sounds are the weak part [measured].** The control on the second line rules out that the model simply cannot tell such sounds apart. Clearest gaps: ice, typing, page, drawer, scissors, paper, pen, door, coin, match, engine, animals.
- **It is no reason to swap the book [measured].** Ours are better at cluck, press, domino, tray and crackle. The reference's own click, typing and paper score low too, and nobody calls that deck cheap. So: own sounds per talk where a scene hangs on them, a person decides about the book.
- **The control has an advantage [open]:** earshot was tuned with the same models it listens with.
- **Wording matters more than takes [measured once].** For breaking steel five takes of one sentence gave nothing above place 49, "metal crack" gave place 1. So `--make` lets several wordings compete.
- **Listen at the pitch you play [measured once].** A steel creak stays first at `pitch: .42`; between .55 and .85 the models hear wood.
- **In the bridges deck [measured]:** of 19 sounds that name a real thing 5 were clear and 12 unclear; with eight sounds of its own 8 are clear and 4 unclear (`tick`, `tap`, `pass`, `office`; new ones for `tap` and `pass` were no clearer than the book).
- **A pen must stop when the ink does [seen].** The new pen ran 3 s, a line of ink takes 1.2 s. `seconds` cuts a sound to what is seen; no check finds this, look at the seconds in the script.
- **Nobody has listened with ears yet [open].** The blind page is `listen.mjs --page`.

## 6. How to use this

- The bottleneck is now the idea per scene, more than the graphics [judged]. Put effort into storyboard, peak and motif.
- Turn every failure of a fresh agent into a rule with a check, or into a better example. Do not repair the deck by hand and call it done.
- If a finding here turns out wrong, correct it and write down what showed it.
- `source.html` stays untouched. Learn from it; take no code, text, numbers or motifs into a deck.
