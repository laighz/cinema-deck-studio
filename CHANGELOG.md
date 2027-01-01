# Changelog

## v5 (handoff)
- Open-world kit blocks: sky, clouds, ocean, terrain with fields, scatter, light shafts, card portals; palettes sunset and gold.
- Templates exhibit, summit, valley; the box-grid template was removed.
- Caption lint, placeholder stop, writing guide, review contact sheets, all-new example with sourced numbers.
- Every example rewritten with concrete captions.

## M0 Repo
- Git repository, `package-lock.json`, scripts `build:examples`, `test`, `check` (rebuild and test every example) and `review`; `postinstall` fetches Playwright's Chromium.

## M1 Reference study
- `reference/timeline.json`: clustered cuts, 13 scenes with start, end, entry transition and beats (recording times plus nominal timing from source.html).
- `reference/targets/`: 47 look-target frames, 2–4 per scene, cropped to the deck area. `docs/look-targets.md`: one paragraph per scene on value structure, palette, light, materials, camera and type, plus their metrics.
- `metrics.mjs`: per-frame value range, dark anchor, highlights, haze, saturation; look rules calibrated on the targets (45 of 47 pass).
- `review.mjs --compare scene=glob`: side-by-side sheets against look targets; `metrics.json` and look warnings for every reviewed frame.

## M2 Storyline, facts, questions, humanize
- Facts ledger (`facts` in the topic JSON, `facts.mjs`): beats link facts with `fact`/`facts`; every number in captions, figures, units, labels and bookend text must match a linked fact (rounded or hedged), derived facts need `derivedFrom` and `formula`, sourced facts need `url` and `checked`, illustrations must say so on screen. Empty source lines are filled from the ledger; option values `@fact-id` are replaced by ledger values. Errors stop the build unless `--draft`.
- Story block (`story.mjs`): thesis, audience, minutes, action, arc roles and callback; checks callback order and placement and the talk length estimate.
- `script.mjs export/import/check`: all titles, captions and notes in one Markdown file for `/humanize`; import refuses changed numbers, sources, figures and fact links and warns about dropped names.
- References: `storyline.md` (arc, story block, storyboard table), `research.md` (intake questions, research rules, ledger fields), "Sound like a person" in `writing.md`. SKILL.md rewritten as an 11-step workflow with the rubric.
- All examples carry a ledger and a story. Numbers re-checked against the opened sources: the hybrid example's visible range is now 380–700 nm (NASA), the qualitative example cites Rowe 1987.
- `scripts/test-tools.mjs` unit checks, part of `npm test`.

## M3 Visual parity (first pass)
- Grade: every palette uses ACES with its own contrast, lift and gain; a new `hall` palette for warm interiors with HDR sunlight.
- Atmosphere: height fog (`fogFall`) coloured by the sky in the view direction (blue-violet away from the sun, warm toward it) instead of a flat beige fog; no double haze on terrain.
- Clouds: raymarched slab with self-shadow, powder and forward scattering; cloud shadows on terrain, water and all kit materials.
- Light: soft shadow maps (`kit.shadows`, 12-tap PCF), terrain self-shadows from a height map, window light with pane shadows in `room`, specular `gloss`, a reflection environment (`envC`) for shiny surfaces indoors and out.
- Materials: `kind` matte, paper (fibres, transmission), plaster, stone, metal, glass, wet; `roundedBox` for soft edges; tree, pine and rock shapes with trunk, ambient occlusion, backlit leaves and wind; colour variation in `scatter`.
- Land: meadow variation, rock strata, snow, farmland with a ragged edge, hedgerows and crop rows, wet shores.
- Water: foam on crests, cloud shadows dim the glitter.
- Camera: `shots` keys with spline paths (`via`), easing profiles, log-distance rides, holds, roll, focus and aperture; `kit.dof` depth of field.
- Templates `summit`, `valley`, `exhibit` updated (paper columns, side light, hall with plinth and DoF). `references/recipes.md`: eight recipes by claim type with world, change per beat, camera, sound, worked example or sketch, and look target. Look targets ship in `references/targets/`.
- `bench-run.mjs`: runs `?bench` in Chromium on this machine's GPU. Apple M4 (MacBook Air), 1080p, example-new: median 16.7 ms everywhere, worst beat p95 33.2 ms (above the cloud layer).

## M4 End-to-end evaluation
- Three briefs (vegan talk for first-semester students, heat pump explainer, how habits form) run by fresh agent sessions with only the skill; two rounds. Results, scores and bench in `evals/README.md`.
- Round-1 fixes: adaptive caption scrim and a `caption` readability check, `--compare all` picks the closest targets, no false name warnings on import, hazy gaps in cloud seas, better broadleaf crowns, `house` shape, terrain `farms: false` and `snow`, hero rule for landscape-wide changes.
- Round-2 bench fix: during cuts the kit halves cloud and shadow steps and freezes the shadow map and depth of field; lighter tree crowns. All round-2 decks: worst p95 33.4 ms at 1080p on a MacBook Air M4.

## M5 Package
- `npm run package` → `dist/cinema-deck.zip` with a smoke build from the unzipped copy.

## Known gaps, round 1
- Water: planar reflections of objects and land (`ocean({ reflect: true })`, oblique-clipped mirror camera at half resolution); underwater tint along the submerged part of every view ray, caustics on everything below the surface, the surface seen from below with Snell's window; `split(y)` for the half-under-water shot with a meniscus line. `summit` columns now stand in their reflection.
- `kit.ao` screen-space ambient occlusion (used in `exhibit`); `kit.lathe` and `kit.extrude` for heroes built from profiles.
- Review: `squint.png` (blurred grey thumbnails) for the hero test; beats can declare `look: dark|bright|even`. A numeric focus metric was tried and dropped: it scored hero-less forest frames above reference frames with a clear hero.
- Facts: `access` (`full`, `abstract`, `secondary`) and `primary` for sources read through a copy. Build output shows beats and estimated talk length.

## Known gaps, round 2
- User-supplied research file as the fact base: topic `research`, `research.mjs facts` imports a facts table, `from` facts must quote the file word for word (checked by the build), facts from elsewhere are flagged; template in `references/research-template.md`.
- `kit.grass`, the `oak` hero tree with a leafy, ragged crown, underwater light shafts, ridged peaks with eroded flanks (pure erosion noise was tried and rejected), valley cameras kept above the terrain.
- Eval round 3: a fresh session built a deck from an attached research file only; passes the rubric, worst p95 33.3 ms.

## Known gaps, round 3
- `kit.hero(S, object)`: scenes name their hero; the camera focuses on it and the review checks each beat's end frame (`hero` missing or off screen, `hero-small` under about 1 % of the frame, `hero-caption` when more than 30 % of it sits under the caption). All three templates declare theirs.
- Under-water frames (camera below the surface or in a split) are judged as even light automatically.
- The bench is optional in the workflow: only for another presenting machine.

## 2D kit
- `kit.flat`: flat poster scenes in the reference's print look. Canvas drawing API (fields, painted blocks, discs, rings, pies, fans, gears with outlines, dots, weaves, stripes, halftone, fanned cards, colour bar, type, rolling counters), four palettes (`bauhaus`, `swiss`, `editorial`, `night`) with the embedded fonts, a print shader (paper tooth, fibres, red-plate misregistration) and a nested zoom that flies from sheet to sheet with the child sheet at full resolution.
- Template `poster` (`new-scene.mjs <id> <folder> poster`), recipe 9 "the poster chain", hero rectangles for flat scenes, no caption scrim on posters.

## Round 4 fixes
- Source lines name each source once when a beat links a derived fact and its inputs; poster `counter` uses real glyph widths, takes a `prefix` and shrinks to stay on the sheet; `rect(…, null)` draws only the outline; flat frames skip the photographic look rules; sound names, four templates, poster rubric reading and the humanize output file documented.

## 3D models from Objaverse
- `models.mjs search/get/categories`: finds objects in Objaverse 1.0 (Allen Institute for AI, 800k+ Sketchfab models) by LVIS category, keeps CC0 / CC BY / CC BY-SA, ranks by usable detail, refuses Draco-compressed or >4 MB files, records the credit in `models/credits.json`.
- `kit.model`: a minimal GLB reader (node hierarchy, positions, normals, indices) that gives the shape kit materials, light and shadows; `.glb` scene assets; the build appends model credits to the scene notes and stops on a model without credit.

## Traced worlds and the peak scene
- The storyboard now decides how every scene is rendered (`render.how`, `render.why`) from what its claim does, and which scene is the peak (`peak`, `unfilmable`, `render.effect`). `board.mjs` stops a deck of four or more own scenes without a peak and warns when fewer than three ways of rendering are used.
- `references/traced-worlds.md`: how a rock world with volumetric mist is computed per pixel. Template `traced`, recipe "Deeper than a life", example `example-traced.json` (Earth's age as a column of rock, sourced numbers).
- `docs/rendering-analysis.md`: how the reference lights and renders each scene. Its section 1 describes the kit before the physically based light module.

## Worlds
- `kit.world` (`world.mjs`): engine for scenes computed per pixel. Camera, noise, marching helpers, accumulation, depth of field, light shafts, grade.
- Eleven worlds in `scenes/worlds`, one technique each with a motif of its own: iceberg, coins, scales, snowball, stamps, lanterns, planet, valleys, word, recap, page.
- `references/worlds.md`: which claim leads to which world, how to change the motif, how each picture is made, traps.
- `new-scene.mjs` copies every world; the board knows `render.world` and warns when a world repeats or traced scenes take over the deck.

## Worlds repaired and guarded
- `copied.mjs`: every scene is compared with the templates, without numbers, colours and labels. The build warns when only values were changed; `render.unchanged` with a reason silences it.
- The board warns from the fourth traced world on.
- Scenes of the reference talk no longer reach a finished deck: the build stops when `sequence` names one. `rendererDemo: true` is for the two decks that test the renderer. The worked example closes with the `page` world; the tables about the original scenes moved to `docs/original-scenes.md`.
- Worlds: `recap` flies above the pictures, so none passes behind the caption. `snowball` places cone, fence and hut from the `radius` option. `stamps` has figures on a level face, a shadow behind the first caption and one material on the sides. `word` has white plaster, deeper ice and snow without a dot grid. `valleys` has dead trees with crowns, dry ground with stones and cracks, mountains without needles; the dragged line was tested with a mouse and glides on from where it was left. `traced` keeps the sun clear of the last caption.
- `sources.mjs`: opens the page of every fact and looks for its quote, also in PDFs and in the tables behind Our World in Data charts. It found a dead address in the worked example.
- Sharpness: `kit.world` and the `traced` template sharpen the gathered picture, limited by the neighbouring pixels. The review has a new look rule `soft` (nothing in the frame is sharp), set on the reference frames: 46 of 47 pass.
- Bench: names the graphics card, always draws 1920 × 1080 pixels, shows fps and the resolution step, copies its table. `build.mjs … --bench` writes a file that starts by itself.
- Removed: the templates `summit`, `exhibit` and `refraction-lab` (bars and hand-built objects) and the examples `example-new.json` and `example-hybrid.json`. Added the gallery `example-templates.json`.
- Guides: `shaders.md` (new, formulas with opened sources), `recipes.md` sorted by way of rendering, `choreography.md` about cuts, `storyline.md` points to the storyboard.
- Fixes: `snowball` fired a sound that does not exist, which broke every deck with that world, and the test that should have caught it checked nothing. The model search survives `| head`. The closing question no longer asks for a number.

## Flat scenes and flat marks
- Shader sheets for `kit.flat` (`F.shader`): exact shapes with one pixel of coverage, wheels that mesh, no upload while they move. Endless flight for a claim that feeds itself. The camera can stand on a part of a sheet (`views`) or follow a point (`camera`).
- `kit.type` (`type.mjs`): a word that fills the frame, runs in rings, jumps in twelve pictures a second or stands in a wall of small words. `kit.captions` takes `style`, `delay`, and `entry` and `wait` per beat.
- Marks for 3D scenes (`marks.mjs`): `kit.measure`, `kit.note`, `kit.frame`, `kit.fly`, `kit.pages`. `kit.drawing` lets a printed sheet and a flat scene share one drawing function.
- Templates `mechanism`, `breakout`, `montage` and `sheet` next to `poster`, sorted by claim in the new guide `references/flat.md`. Gallery `example-flat.json`.
- Board: a flat scene names what it proves (`render.proves`: mechanism, ratio, rule, word). Warnings for more than three deep or two flat scenes in a row, for more than a third of the scenes on a table and for a deck that never leaves the range from a hand to a house.
- Review: `label-small` (a word in the picture under 28 units). `kit.hero` is checked in `kit.world` scenes too. The page number takes the ink of its sheet. A page gets 300 seconds to start, `CINEMA_TEST_PATIENCE` changes that.
- `test.mjs` renders in software unless `CINEMA_TEST_WEBGL=gpu` is set, as `review.mjs` does.
- Fix: `aim` of a window pattern was computed from a vector that had already been overwritten, so the light landed beside its target and half of a wall could stay black. The `still` template and every scene with `aim` are lit differently now.
- Fix: glass, window and lens materials of library models no longer render black. `hide` drops parts of a model by name.
- `kit.shots` and `W.shots` take one key more than beats: the first is the entry shot.

## Things that fall, and a crowd
- `kit.tumble` (`bodies.mjs`): library objects as rigid bodies with friction, spin and weight. Computed once with fixed steps, read out per beat, the same in every showing. Walls, slopes, running belts, stacks that wait for a push.
- Templates `fall` (stones come down onto a house) and `crowd` (one tree, five thousand trees, a share of them turns). Until now the only template with library objects was a thing on a table by a window, and fresh authors built table after table.
- `valley` has a computed sky and a higher sun.
- Fix: a scene with `kit.scatter` and a surface called `rock` got the boulder model in place of the surface and did not start.
- Single tints on trees colour the leaves, no longer the bark. `kit.models(…).apply` takes a turn as `quat`.

## What a fresh author and a critic found
A session without context made a deck from one sentence and graded itself 12 to 13 of 14. A second session that saw only the contact sheet and the targets gave 8 to 11. Every point became a helper, a check, an example or a guide:
- Lamps: `kit.lamps({ in: model })` puts the light into the bulb of the lamp (`g.bulb`), lights the shade from inside and turns the lamp to what it lights. The lint warns when a lamp is in the picture and its light is placed by hand.
- Fix: clear glass of library models rendered black (clock faces, windows, screens).
- `g.hinge` for parts that turn: clock hands, lids, doors.
- Portal cuts through any flat thing: `kit.portal(S, mesh)`. In a fade the outgoing headline leaves first, so two headlines never stand on top of each other.
- Headlines break into even lines. `F.print` words come and go with their beat.
- Storyboard checks: more than half of the scenes in the dark; cuts that only dissolve; the table rule counts what stands in the frame, not every mention of a desk.
- Review checks for the whole deck: `dark deck` (fewer than a third of the scenes are bright) and `ending` (the last hero is small). For words in the picture: `label-cross` (a shape runs through a word).
- `--compare all=` picks targets that were rendered the same way, not only the ones with similar colours.
- `sources.mjs text <url> <word>` prints the passages of a page as the check reads them. Facts may be `qualitative` or `spoken`.
- `references/critic.md`: a brief for an independent critic, rules for grading alone, and what critics found most often.
- Templates `still`, `fall` and `crowd` are set in daylight. Authors copy the mood of an example, and two of the three were dusk.
- `S.present` is the last step of every frame. The shade behind the caption now also works in the worlds and in `traced`; before, white type stood on bright clouds there. The shade deepens a colour instead of greying it. Bright worlds use dark type (`kit.captions(S, beats, { ink: 'dark' })`).

## What the second author found
A second session without context made a talk about lost luggage from one sentence: seven scenes, 28 sourced facts, 28 quotes found. The critic gave 9 to 12 of 14 (`evals/round6/`). What the skill learned:
- `closeup.mjs`: tells before the build whether a library object can stand large in the frame, and what it lacks (picture size, relief, gloss map, faces). `build.mjs` and `models.mjs get` use it. The hero suitcase of that deck was soft because nothing said so.
- `kit.ground`: a floor that is not one flat colour (scanned surface, stains, puddles that mirror, painted lines). An endless clean floor was the most common fault of its wide shots.
- The board warns when `lift` makes an object nearly black. The author read it as "a little brighter".
- Flat sheets: words on the waiting card that would be too small to read are left out until the sheet has landed; the headline picks dark or light ink by itself and waits for the cut.
- Ledger: "39 of 100" needs no fact for the 100 when the beat links a share. A number read in a chart gets `access: "figure"` and `where`. A quote has to contain the number it is quoted for.
- `review.mjs` stops at the first error instead of taking pictures of a broken deck; `--plain` leaves out the checks.
- Guides: neighbours stand on different ground, icons in rows are a bar chart, all of them first and then the few.

## Water and lanterns
- `kit.waves`: a field of moving waves in two tiles, computed once per frame and filtered by the graphics card. Edges of reflections are clean near the lens and calm far away. Before, noise per pixel turned them into crumbs.
- `kit.ocean` rebuilt on it: swell and ripples filtered per pixel, gusts, light through the flanks that lean towards the lens, a sun path that breaks into flakes, a mirrored sky with clouds in it. `shore` lets a lake turn light where it is shallow. Seen from below, the surface fades into the colour of the water; the hard line at the horizon is gone.
- Under water rebuilt: light loses red first, a net of light lies on floors and stones, shafts without grain, one colour for floor, water and surface in the distance, a wavy line in the half-under-water shot. Before, stones looked like milk and the floor was blown out.
- `kit.sky({ ceiling })`: a closed layer of cloud with a bright strip under it. Water needs something to mirror.
- `lanterns` rebuilt: a bank with grass and stones from the library, lit by the lantern, a pebble bed under the shallow water, a crowd that drifts as a stream.
- Library objects can stand inside a traced world (`S.world`), sorted by distance.
- `iceberg` uses the wave field: the horizon shows, the reflection of the ice breaks cleanly. Fixed: a bright patch at the waterline (a sky lookup with a vector that was not normalized).
- The build warns when shader code stands behind a `//` on the same line. Such code is switched off without any error; that is how the iceberg lost its reflection while it was being changed.

## Measured on a graphics card, and gentler loading
- First run of the worlds on an Apple M4 (numbers in `docs/findings.md`): 31 of 39 beats at 56 to 60 frames a second, five at 30, three at 3 to 4 while the next scenes were being prepared.
- Scenes are prepared in the background one picture at a time, never during a cut, and shaders compile without blocking.
- A slow world first gets fewer rays; only then the whole picture loses resolution.
- `?bench` shows the time on the processor and on the graphics card, and what was loaded when.

## What the third author found
A third session without context, on the skill as repaired after the first two, made a talk about hearing loss from one sentence (`evals/round6/hearing`). The critic gave 7 to 11: no better than before. A blind comparison of the three decks with the reference named the reason, and it could be measured: **our pictures change half as much from click to click** (0.11 to 0.13 of the full range, the reference 0.25).
- Storyboard: every beat says in `view` from where and how near its end frame is seen. The board warns when a scene keeps one view.
- `review.mjs` measures the step on the composition alone (`small-step` per beat, `standing deck` for the talk). The old check `same` counted grass that slides past as change.
- Templates: `mechanism` flies from the machine down to the cloth, where the stitches fill the frame; `breakout` lays page upon page until the line has paper behind it; `crowd` comes back to the ground and stands under the first one that changed. All three had kept one view, and the author copied that.
- `models.mjs get` poses figures from the animation in their file and offers other moments (`--pose .6`). Before, 51 festival visitors stood with their arms stretched out, the rest pose of 3D software. `closeup.mjs` and the build recognise that pose.
- `headline-cross` and `headline-busy`: the review looks at every line of the headline, also the source line, and names the shape that runs into it. A figure with a word in it ("2 weeks") is reported when it breaks into two lines.
- A model that a scene uses but does not list stops the build. Before, the review died in the browser.
- `sources.mjs` lists calculated facts as calculated; "12h 30 mins" states 12.5 hours and 750 minutes. `hero.many` tells the board that a hero is small on purpose.
- **No more milky veil behind dark type.** The shade behind the headline mixed up to 62 % white into the top left of bright pictures; three critics had blamed the light of the scenes for it. Now the picture is lifted along a curve that keeps its colour, and only until the type can be read. White type had the opposite fault, a grey cloud that followed the objects around the headline: the strength is now one value for the whole block. Small type on bright pictures is darker.
- Guides: leave the sheet, free paper for the headline, people in a crowd, one that is different among hundreds, the running thing whole and in a colour the light does not have, repair scene by scene and run the full review once.

## What the fourth author found
A fourth session made a talk about short-sight in children (`evals/round6/myopia`). The rule about large steps worked: 0.21 of the full range from beat to beat instead of 0.11 to 0.13 (the reference 0.25). The critic's mean was 10.6 with two scenes that pass, so large steps alone do not carry a deck. Its faults, and what they turned into:
- **Outdoors.** In three of four decks the scene on a bare plane under a sky was the weakest or close to it. `kit.outside(S)` builds the whole place in one call (level lawn, grass at the feet, trees in groups, hills), the template `place` shows it, `terrain` takes a level `pad`, and the build warns when a scene has a sky and nothing between the ground and the horizon.
- **Plants.** Three faults in the shipped files and the shader: grass and the large tree had been photographed on black without an outline and turned black from a few metres away; leaves were three times as bright as leaves are and looked like paper in the sun; the meadow showed pale blue patches where its photo has gravel. `models.mjs get` now cuts plants off a black ground and sets their brightness. White and black dots on trees came from a value that ran past the edge of thin triangles.
- **Counted icons.** The guide forbade them, two of three flat scenes had them. Now the build finds them and names alternatives (`references/flat.md`, "Amounts").
- **A peak a camera could take** (another exposure, a time-lapse, a drone) is reported.
- **Cuts.** Two critics called the plain cut a muddy double exposure. It is now a pull of focus: the picture blurs, changes while nothing can be read, and the next one gets sharp.
- `review.mjs`: `hero-dark` (the hero is much darker than the picture around it), `label-overlap` (words touch each other or the page number), `label-cut`, and `label-cross` for large labels too.
- Smaller: "red" and "ring" were the same word for the storyboard check, "(< 0.1%)" in a page was read as a tag and swallowed the text after it, `kit.hero` takes a box, messages say which words count or are missing, `models.mjs get` says when a file holds several objects, `closeup.mjs` no longer recommends things that are mostly see-through.

## What the fifth author found
A fifth session made a talk about groundwater for farmers (`evals/round6/water`), the first one with the checks from the fourth. The composition changes by 0.26 from beat to beat (the reference 0.25), the peak stands where no camera gets, there are no counted icons. Still the lowest grade: 9.0 from the critic, 8.8 blind, no scene passes.
- **A bar chart under another name.** The author drew the fall of the water table as "a post of water" beside a house. The storyboard check knew "column", not "post", and a remark in the code silenced the other one. Both are closed: posts, pegs and pillars "of something" are reported, and so is every box or cylinder that is stretched in height.
- **A cut without its subject.** The wave with foam stood between a meadow and a field of wells, and in the luggage deck between a hangar and a poster. The build now asks for a sea, a flood or something forgotten.
- **Outdoors, second round.** `kit.outside`: calmer green, no snow and no bare rock on summer hills, grass that thins out towards its rim instead of ending in a circle. No grey veil on the ground when the camera looks towards the sun.
- **What goes with a good grade, measured.** Over 19 scenes from five decks the blind grade follows the light, not the size of the step: dark scenes with a visible source 11.3, bright ones 8.5, the reference 12.3 and 12.1. The rule "most scenes are bright" is gone, `dark deck` warns only when nothing is bright, and `lost heroes` reports a deck whose main things are as bright as what surrounds them. Numbers and limits: `docs/findings.md`, section 5 item 1.
- **Template `place`, first step towards daylight that holds.** The white house stands before a dark wood instead of an empty lawn, the second shot looks past a tree out of focus. The camera no longer flies to an overview where the house is a toy.
- **Plants, found while looking at every option of the template.** A model named only in the `options` of a scene (`kind: 'pine'`) was not embedded and the deck stopped there. `variants: true` took the trunk of the pine for a second tree and planted bare poles between the crowns, in every scene with `kit.outside({ kind: 'pine' })`. Shrubs grew nine metres high. All three are repaired; the gallery has a winter scene, so every test run goes this way too.
- **Slow computers get a smaller picture.** Both pace controls ignored every frame over 200 ms as a hitch, so a computer at three frames a second kept the full resolution for ever. Long frames for most of a second now count (four seconds while the next scenes load). In software rendering `iceberg` goes from about 1500 ms a frame to 500 within ten seconds.
- **The test plays every scene live.** It used to run in the test mode only, where pace control and background loading are switched off; a mistake there would have reached the stage.
- Tools: `review.mjs` rejects a scene name that does not exist and takes a list with commas; `sources.mjs text` says where else to look when a page is closed; "once" and "a fifth" are numbers.
- Guides: stills of all scenes before anything moves, a new picture for the lowest scene before handing over, things in a crowd change themselves instead of getting rings, `camPos`, `kit.label` and `views` explained, the authoring guide says that it is only for the standalone starter.

## The example deck, and what the sixth author found
**A worked example ships with the skill.** `examples/bridges` is a finished talk for nurses, seven scenes, 22 sourced facts; `references/example-deck.md` says for every scene why this picture, how it is built and what was wrong before. The lead session built it over six rounds with critics (`evals/round6/bridges`): 10.3 to 12.0 from the critics with targets, 11.1 to 12.3 blind. The build compares every new deck with it, so nobody hands it in again under another topic.

**A sixth fresh author** made a talk about inflation for apprentices (`evals/round6/inflation`): 10.3, blind 9.0 to 10.8, no scene passes. The example and the rules about light did not raise the grade of a fresh author.
- **A frame that holds a source line and no sentence** is reported by the build. Where the sentence is part of the picture on purpose, the beat says `written`.
- **Headline ink reads shader sheets.** The kit took a printed sheet of its own shader for a dark picture and set white type on it. It now looks at the picture behind the words.
- **Line breaks no longer depend on chance.** The width of a headline was measured before the font had arrived in some runs, so the same deck broke its lines in two ways.
- **`closeup.mjs` rejects scans under 2,500 faces** as a hero, however good their texture is.
- **Posed figures were far too large.** They kept the keys of their animation: one was 2.9 MB instead of 0.12. The same leftovers sat in the shipped `wheat.glb` (571 KB, now 49). A unit test looks for them.
- **`motion.mjs`, new:** compares the picture every quarter second, says per beat how much moves, when it comes to rest, and names a `flash` or a `black` hole in the middle of a ride. It came out of a real one: in the peak of the example a wall was pure white for about a second, and no end frame had shown it.
- **One event per scene.** Measured with it: in the reference something large happens in twelve of thirteen scenes, in decks by fresh authors far less, once even the peak was the quietest scene. The storyboard now asks for the event, `motion.mjs` names scenes without one and a tame peak, and the template `still` got one (its copies fall rank after rank).
- **Things from the library in a computed world were see-through in lamplight.** They wrote into alpha how much of their light comes from the surroundings, and the world read it as coverage: the more lamp, the less thing. Found by the seventh author, repaired in `kit.mjs`; `scripts/test-world.mjs` checks the pixels and is part of `npm test`.
- **A seventh fresh author** (passwords, for the board of a sports club, `evals/round6/passwords`): 9.2, blind 10.7. The rule about events worked (.50 in the middle scene, before .21 and .39).
- New storyboard checks: every scene with depth is a room (nine of thirteen reference scenes look into the distance, three of seven fresh decks never do), and a list as a picture. A talk may run 15 % over its time before the build says so, not 30.
- Words on a sheet stopped the deck when the window changed its size. Repaired; the test resizes every scene twice.
- `review.mjs` names every beat that changed since the last run and shows both states in `before.png`.
- Critic guide: cards in front of the hero, clip art, words lying on water, rows of boxes, smeared textures (any surface with one direction, seen low), a scale nobody can name, dots without an order.
- Guides: how to set up a fresh machine, `exp(-depth)` above the surface, an amount needs height, an end and a person in it.
- **Scanned skins for computed worlds.** `kit.world(S, { skins: [...] })` with `skin`, `shine`, `gloss` and `edge`: boards, roads, walls and painted steel get a real surface instead of coloured noise. The bridges example uses five of them, `scripts/test-world.mjs` checks the pixels, the build warns when a world of built things has none.
- **`pairs.mjs`, new:** the frames of two versions as blind pairs, once more with the sides swapped. Two critics agreed on eight of eight pairs; the grades of the same change were noise. Two repairs that lost were taken back.
- **`whitecaps`** for water seen from above: three sizes, own direction and age, sharp in front with a veil behind, old foam in streaks. Two critics had called the old foam "paint scraps" and "stickers".
- `review.mjs` reports a number that stands in the headline and once more in the picture.
- **The storyboard is checked before any scene exists:** `build.mjs topic.json --draft --board`.
- **The seventh fresh author, second round** (`evals/round6/passwords/round2`): strangers' notes did not lift the grades (9.2 to 8.8, blind unchanged), and lifted the motion to the reference (.64 in the middle scene).
- Critic guide: cards cut through their sentence, one marked thing in an equal field, a second beat that only moves away, four equal things in a row, props that tell nothing, lamps that light nothing.
- **Rough mirrors no longer crumble.** Water with one scattered ray per pixel stood in the picture as hard speckle; three critics named it. A world now returns a negative distance where a pixel throws dice, and the engine averages those pixels sideways and over more frames. Used by `lanterns` and the arch bridge; pixel test in `scripts/test-world.mjs`.
- `lanterns`: single lights up to the horizon. Their mean had looked like a sheet of ice, lilac where two colours mix.
- The check for code behind a `//` in the middle of a line reads the kit, too, and finds `x*=…` now. It had just cost a black scene.
- The small source line in dark scenes is brighter. Its grey stood at 2 : 1 on lit wood and pale siding; the eighth fresh author got the warning six times and left it. Now 3.4 to 3.6 : 1 in the same frames.
- **Nothing jumps at a click any more.** Measured: the reference changes the picture by at most .06 in the first tenth of a second after a click, our decks by up to .46. The old caption now leaves upwards within .7 s while the picture already moves, the shade behind the type stands from the first frame of a scene and slides to the next block just before the new line comes (tied to the letters it made the picture 10 to 32 % brighter at every click). `motion.mjs` names `the picture jumps at the click`; a pixel test in `scripts/test-world.mjs`.
- **The bridges example has no hard cut inside a scene.** `fog` falls back into the cloud and comes out above the lanes; in `stopped` one night goes by while the camera flies down to the water and the sun rises between the arches.
- **An eighth fresh author** (earthquakes, for homeowners, `evals/round6/quakes`): 8.1, blind 7.4, the weakest so far. Reason named by both critics: one thing at one distance. `review.mjs` now measures it (`shallow deck`) from the depth of the end frames.
- Reported by that author and fixed: colour names in `kit.flat` in any case, unknown names stop with the list instead of turning black; hidden words no longer count as overlaps; page errors stand in red on top of the contact sheet; the build prints which credits it put into the notes; `no hero` says how to declare one on a sheet; signatures of `ngon`, `sector`, `elbow`; which side of a world is +x; how long every tool takes.
- Critic guide: a model on a table, a house that breaks into slabs.
- **New world `homes`:** a house on a wet street in which a light goes on, then the whole town up to the horizon, then a share of the homes changes (`colour`, `dark` or `blackout`). One lot repeats, every window has a room behind it. For everything that happens where people live.
- **Light and shadow follow the sun.** Under a real sky they used to keep the direction they had at the start; every evening was noon in yellow. The exposure goes on opening after sunset, so there is a blue hour instead of black land. `scripts/test-world.mjs` checks both.
- **`kit.panes`:** light in the painted windows of a library house, with a room behind the glass.
- **Grass is no floor any more:** it swallows mirror light and glows against the sun. `place` ends with a sunset behind the wood and a light in the house, `crowd` stands half against the light.
- **`motion.mjs --flicker`:** does anything crackle on stage? The end of every beat in sixtieths of a second, with the place in the frame. Stills cannot show it.
- **Plants have clean edges.** The photos of grass and leaves carried white paper at the cut edge, a zip of light dots along every blade. `library.mjs` spreads the colour of the leaf over it. Grass also moves less by default.
- **Distant lights stand still:** the horizon of `homes`, the windows of the town in the bridges example, the reflection on the weight in `scales`.
- **Ideas before tools (`ideas.mjs`).** The shot of every scene is written before the author opens templates, worlds or the library, a stranger who knows only the claims writes a second one, and two judges choose without knowing whose is whose. The storyboard needs `shot` and `over` now, and warns when the frames no longer show the shot. Reason: blind judges preferred the stranger's shot in 25 of 28 judgements on the weakest scenes of seven decks and in 13 of 20 on the strongest.
- **Template `valley` rebuilt:** low sun, long shadows, woods in clumps, a hamlet, trees a tenth of a field wide. The share ripens plot after plot instead of being painted orange, the second one comes into flower. `kit.terrain` has `reach`, `from` and `riseGlow`.

## Round 7: what a real graphics card showed
- **No more black areas on Apple's graphics cards.** `pow()` of a negative number is "not a number" there. The build now gives every shader of a deck a safe `pow`, and `metal.mjs` makes the software renderer follow Apple's rule in `test.mjs` and `test-world.mjs`.
- **Template `iceberg` rebuilt** the way a sea is drawn, without traced rays: a scanned boulder as ice, the low sun in the frame, a split view, the dive round the body. It moved from `scenes/worlds/` to `scenes/` and does not count as a computed world any more. New in the library: `berg.glb`, `trawler.glb`.
- New in the kit: `paint` (a scan in another substance), `closed` (no back faces, no dashed outline against the light), `kit.waterline` (float at the height the volume asks for), `body` of `kit.ocean` (the colour of deep water).
- **Under water:** light shafts are broad beams with thin ones inside and stay straight at the edge of the frame, the net of sunlight never gets finer than a pixel, wet stone and ice mirror less, the edge of the bright window above is soft.
- **Worlds stay sharp.** A rough start of a scene no longer leaves it with a quarter of the rays, the rays come back after 2.5 smooth seconds, and the softest steps are only taken below 36 frames a second. One heavy scene no longer lowers the resolution of all later ones.
- **No blocks in the water** when a world runs with few rays: new filter in `world.mjs`. `deck.html?trace=.25` shows what a slow computer will see.
- `bench`: clicks and keys during the run are ignored, every line carries the name the deck itself gives.
- **The sea no longer crackles.** The mirrored sky and the mirrored things are read as coarsely as the ray swings from one pixel to the next (worst field of the iceberg 3.2 % flickering pixels before, .7 % now, at the same sharpness). Foam is a net with holes instead of a haze that looked out of focus, and flanks that lean away keep their ripples.
- **Words painted on a poster are checked** by the review like printed ones (contrast, a line through a word, words on words). `d.text` takes `mark` and `swipe`, a highlighter that fits its line. `flat.md` now says that `y` is the baseline there and the top in `F.print`.
- From the report of a fresh author: `ideas.mjs form` (three shots per claim for an author who works alone), "tenfold" counts as ten, unknown transitions are answered with the list, palette keys in any case, the comparison with the last review survives full-size pictures, `motion.mjs deck.html <scene>` works like `review.mjs`.

## Round 8: a script before every scene
- **New stage: idea, storyboard, script, scene.** `references/script.md` is the format, taken backwards from the reference: plan in numbers, every element with its technique and its reason, frame tables in percent, depth, ground, camera, light with colours, seconds, the fate of every thing, words and sound, forbidden cheap ways, hand-over. `script.mjs` writes the form (`new`), checks (`check`), draws the plan through the lens (`draw`), briefs a stranger who looks for gaps (`gaps`) and the builder (`brief`), and compares the running scene with the text (`compare`).
- **The build stops** when a scene has no complete script, when a thing leaves without a reason, when a thing with volume is planned flat, and while the list of gaps is open. The rules that asked for a flat scene after three spatial ones, and that praised things which go away, are out of `board.mjs`, `storyboard.md` and `flat.md`.
- **The reference as scripts:** thirteen scenes in `docs/original/`, their scheme on one page. `xray.mjs` takes a running scene apart by machine.
- **Proof by rebuilding:** strangers built three scenes from the text alone, up to three rounds. Rules, pictures and what is still weaker: `docs/rebuild-test.md`.
- **Grass where the lens looks.** `meadow.mjs` plants for every beat, also in computed worlds, up to the corners of the frame; bare ground in front and senseless `grass` values are reported.
- **Cuts carry something.** `fold` is refused in decks of our own, `carry` took its place, and every cut names what lives on in the next scene.
- **A painted look:** `kit.stage({ painted: true })`, a soft sun that glows over crowns and ridges, crowns that let light through, milder glare.
- **Water:** long swell, teal depth, light through the waves, glitter, a look through the surface from above. Two worlds in one picture (`kit.split`), land from a plan, `kit.table` for every table with seconds, `kit.shade`, a flag for rays that ran out of steps.
- **Shadows of thin things** no longer have bright dots in them: the search for the caster looks straight up first, then up to sixteen times around.
- `kit.stage({ still: true })` stops the breathing of the lens. `hide` says when it hides nothing. `film.mjs --at cut:.5` films the middle of a cut.
- **The bridges deck, built from its scripts:** `chain` (a place at night instead of drawings), `stopped` (one night over one bridge without a cut) and `charts` (one desk for all three beats) are new, `film`, `call` and `crack` repaired, `fog` stays. Eight strangers compared ten frames blind: seven times both chose the new one, once they saw no difference, twice they were split.
- **Clouds with a body:** every painted cloud is a heap of balls with a light and a dark side on a flat foot. `kit.sky(S, { banks })` puts up to eight of them at a place of your own.
- `kit.crown`: real small leaves on the wood of a library tree, for a tree nearer than about 15 m.
- Kit repairs seen on lit plain things: flat faces on rounded boxes, no stripes from the soft corner shade, slim boxes for fields of thousands, narrow paths keep their width, no cut clouds behind the camera and opposite the sun.
- **Sounds of its own:** a talk may bring WAV files (`sound.own`), each with one sentence what is heard and its origin; the build stops without them, refuses NC and ND licences and writes the credit of CC BY sounds into the notes.
- **An ear (`listen.mjs`):** what does a stranger hear in an effect? It names 12 of the 78 book effects at once, 37 of 78 made by the tool earshot. It makes new sounds from a sentence and builds a blind listening page for people.
- **Sound on the picture:** `motion.mjs` notes every effect with its second and reports large movements without a sound and blows that hit nothing. `sounds.mjs --deck --cues` writes the soundtrack with all effects.
- The bridges deck plays eight sounds of its own (steel under load, breaking metal, splash, switch, pen, paper, gust, crash).
- The tools stop at the first page error instead of waiting for a deck that will never be ready (`open.mjs`).

## Round 9: every scene of the reference rebuilt from its script
- **No dark rim round light type any more.** The build gave every light caption a hard shadow. Two strangers called it "a default text effect". The kit already darkens the picture behind the words, so the rim is off (`captionShadow`, default 0).
- **The shade goes with the words.** Where no line stands for more than a second the picture behind it is as bright as it was. `until` lets a caption leave inside its beat.
- **Colours by their look on the screen:** `S.seen('#rrggbb')`, `S.seen.glsl()` and `SEEN(#rrggbb)` in worlds give the light that the grade turns into this colour.
- **The script checker asks for the typeface** of everything that carries type, counts how many lines the box of a caption holds, and reads the caption box from the frame table (it never did before).
- `references/script.md`: the style of a scene stands in every row of its things, not only in the head.
- **The script runs.** `script.mjs code topic.json <scene>` writes a scene of grey boxes in which every number is the script's: camera, places, sizes, colours, words. The build hands the numbers to every scene that reads `spec.script`, so nobody types them off any more.

## Five passes and life
- `references/passes.md`: how a place stops looking empty, in five passes (light on grey, large areas, density, life, taking away), with the measures of the model scene.
- **Required section `## Life` in every script:** who is here, what moves by itself in front, in the middle and at the back, or why the place is empty. The build stops without it. The thirteen scripts in `docs/original` have it.
- **`kit.living`** (`living.mjs`): the parts of the model scene for every scene: painted sky and haze, hours of the day, copies, woods with leaves, houses, lawn, river with wakes, smoke, gulls, cloth, far lamps. Moved out of the scene without changing a pixel.
- The rubric has a line for life (14 of 16 points to pass).

## How the reference is built, in the skill
- **`references/techniques.md`:** 96 ways of building, sorted by the sentence somebody says about a weak frame ("the hills look pasted on", "copy and paste", "black glass"). Each leads to a page with the steps, what is missing without it and what the kit does.
- **`references/built/`:** fourteen pages, one for each of the thirteen reference scenes and one for the shared finish: surfaces, bodies, light, air, lens, time, sound, cost. For every scene three to five parts were switched off and the same moment rendered again, so the pages say what carries a picture and what nobody misses.
- Corrected in our older notes: the finish is not the same for all scenes, the swell of the sea, the gust on the paper wall, staples, falling dominoes, sinking papers.
- `?cost` and `build.mjs --cost`: the benchmark switches off one part of the picture after the other and writes what each one costs on this graphics card.

## Ready before the first picture
- **A deck prepares itself before the talk:** behind a bar with its title it draws every scene, beat and cut once. After that no shader is compiled and nothing is loaded (test: `scripts/test-prepare.mjs`). The reference has always done this; our build had made it an option (`?prewarm`), which is gone.
- **Every beat is timed first** (`window.__deck.pace`, also in the output of `?bench`). A scene over 20 ms starts with the resolution this computer can hold, not with a visible drop in front of the audience, and keeps its pixels where fewer of them do not help.
- Enter, Space, Escape or → end the preparation early; `?quick` or a scene link skips it.

## The wide land, and what counts as a fault
- **New parts in `kit.living`, each switched on by the scene:** air that asks the sky with a sun in rings (`weather`), one shade for the whole land (`bake`, `hold`), crowns of dabs (`crowns`, `leaf`), cream walls (`walls`), water that tears a mirror (`torn`), coloured depths (`glance`), a meadow in groups (`drifts`, `culms`, `umbels`, `blooms`, `stalks`), masses of cloud and their shade (`masses`, `overcast`), mountains (`ranges`, `tame`), rock (`cliff`, `rubble`), conifers and mist. `kit.foreground` melts what hangs near the lens. Order, example and traps: `references/passes.md`; complaint, call and cost: `references/techniques.md`.
- The model scene `stopped` uses them; the user chose this version on 1 January 2027. All seven scenes of the bridges deck are built again by the five passes, without people; `chain`, `film`, `stopped` and `charts` each have a picture in full daylight.
- **Required section `## Counts as a fault` in every script:** three to five points that somebody who sees only the finished picture can answer with yes or no. The checker wants a thing of the table and a beat that exists, and refuses verdicts ("looks unrealistic"). `script.mjs faults topic.json <scene>` turns them into the question for a stranger.
- Critic rules from our own faults: `references/critic.md`, among them "the line in the lamplight washes out" and "the mountains look pasted on".

## Rays with a cause
- **`kit.godrays`:** sun rays past the edge of trees, rock, houses and the clouds that are already in the sky, switched on by the scene. A sun that stands free makes none. The idea of the sky mask and of sparing the foreground comes from MengTo/Skills, `3d-sky-rays` (MIT, Copyright (c) 2026 Meng To); the blur towards the sun is described in GPU Gems 3, chapter 13. The code is our own.
- `kit.beams` also works where `living.hold` rests the shadow map; before, it drew nothing there without saying so.
- Approved scenes are unchanged: eight frames of the bridges deck, one or two per scene, are the same byte for byte with the old and the new kit.
- Rays through a glass roof: in `film` the bands of light start at the glass and carry the fine shadows of the iron between the panes. `film` and `charts` of the bridges deck are exchanged for the repaired versions (the user saw both side by side).
- **Template `bay`:** a wide place at the water, with every part of the wide land in its order: a wall of rock that stands out of pillars, ledges and beds (`cliff`), two hours with their own colours, the light that comes down the wall, rays past the firs on its crest. 348,000 triangles, 29 draw calls in the picture. `stopped` 2:8 is byte for byte the same with the new `outdoor.mjs`.

## What a fresh agent stumbled over
- **One starter for the browser** (`browser.mjs`): twelve tools and four tests started it each in its own way, and some of them ignored `CHROMIUM_PATH`. When the build Playwright wants is missing, the Chromium that is there does it, and the tool says so.
- `kit.living.dome` refuses `streaks` that are not one band of four numbers. Before, a list of bands made the whole sky grey without an error.
- `"pages": "none"`: no number in the corner, for blind pairs of pictures from two decks.
- Guides: an abstract as a source, a script before `spec.script`, page numbers in blind pairs, eleven rows of faults from the repair of four scenes.
- **`script.mjs fill`** works out x and y of the frame tables from plan and camera, keeps what an author wrote, and names what stands in the picture and not in the table.

## The same wood with fewer triangles
- **`kit.living.steps`:** copies that stand small are drawn with a coarser body at the same place, in the same colours; `fewer` makes that body from the same skeleton with fewer, larger leaves. The idea comes from ez-tree (MIT, Copyright (c) 2024 Daniel Greenheck), the code is our own. `scripts/test-spare.mjs` proves that no copy is lost or drawn twice.
- **`load.mjs --idle`** finds what stands in the shadow map or the mirror without being seen; `kit.living.idle` takes it out, beat by beat. `kit.living.fuse` makes one mesh of the plain parts of a library object.
- `load.mjs` counts what is really drawn: copies left out and copies in a coarser body.
- `stopped` has the switch `steps` in its options; it is off in the bridges deck until the user has compared. Without it the three checked frames are the same byte for byte.
- The eight-sided body of a far crown is tilted by its own angle: on its tip it looked like a diamond, on a face like a table. A crown of one puff keeps twenty faces down to 9 pixels.

## Our picture beside the target
- **`beside.mjs ours.png target.jpg sheet.png`:** both pictures as outlines, coarse colour areas, greys and histogram, and the largest difference in one sentence. Colours and brightness count only at a similar hour. Outlines only by amount and spread, and by how much of them the busiest tenth of the picture holds; the widths come from the 47 targets.

## Three rules after Cinecode
Ideas from Cinecode (MIT, Copyright (c) 2026 Sarp Yıldız, github.com/sarpstar/cinecode, `references/craft.md` and `references/jury.md`), no code taken.
- **A camera move alone is no event.** `motion.mjs` stops the lens and measures every beat a second time, without the caption. It names the beats in which almost nothing is left. If the move is what the beat says, the script says why: `Camera alone, beat 1: …`.
- **Every cut has a reason** you could say aloud: `link.why` in the storyboard, one sentence that names what the cut carries. The build stops when it is missing or when it is only a look ("a smooth transition").
- **A short jury for the whole deck:** four questions, at most three improvements (`references/critic.md`). It gets the film, not the last frames: in the test two of three complaints from last frames were wrong.
