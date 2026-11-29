# Cinema-deck run log: "How does a heat pump work?"

Task folder: /Users/moritz/Documents/#code/cinema-deck/evals/b-heatpump
Skill: /Users/moritz/Documents/#code/cinema-deck/skill/cinema-deck (read-only)
Date: 2026-11-29

## Setup
- Read skill entry point `SKILL.md` (11-step workflow, rubric, rules).
- Read `references/research.md` (intake: at most three questions, each with a default; research and ledger rules).
- Read `references/storyline.md` (arc roles, length sizing: 5 min = 5-7 scenes = 15-20 beats).
- Commands: `ls -R` of skill folder (ok), `ls -la` of task folder (empty, ok), `cat SKILL.md`, `wc -l references/*.md`, `cat references/research.md`, `cat references/storyline.md` (all ok).

## Step 1 - Intake
Decision: the request names only the topic and the genre ("cinematic technical explainer"). It does not answer
audience/setting, length, or the take-home idea, and each of those changes the deck (how much physics to explain,
number of scenes, what the arc proves). So per research.md I ask three questions in one message, each with a default
(must-use material folded into question 3 to stay within three). No questions about visual style, per the reference.
Questions written to `questions.md`; turn ends here waiting for answers.

### Answers received (from coordinator, relaying the user)
1. Audience: adults at a public evening talk run by a city energy agency; many are homeowners deciding about heating.
2. Length: 6 minutes.
3. Take-home: "A heat pump doesn't make heat, it moves it: one unit of electricity carries about three units of heat in from the cold outside air." The "about three" must be sourced, with the conditions it holds for stated. No must-use material, no brands.
4. Bench step: the user opens deck.html?bench on the presenting laptop after hand-over; I skip it.

## Reading the rest of the skill (before research and design)
- Read `references/writing.md`, `references/recipes.md` (recipe 4 "the cutaway" is literally for "how a heat pump works"), `references/custom-scenes.md`, `references/fidelity.md`, `references/choreography.md`, `references/creative-direction.md`.
- Read code: `assets/fidelity/example-new.json`, `facts.mjs`, `story.mjs`, `lint.mjs`, `build.mjs`, `custom.mjs`, `new-scene.mjs`, `kit.mjs` (whole), templates `scenes/exhibit.js`, `summit.js`, `valley.js`, head of `refraction-lab.js`, headers of `review.mjs`, `test.mjs`, `script.mjs`.
- Commands: `node --version` -> v26.13.1. Playwright resolves from /Users/moritz/Documents/#code/cinema-deck/node_modules/playwright (ok, review/test can run).
- Notes from code: qualitative facts need `"qualitative": true` plus a `value`; negative numbers in captions ("−42 °C") are parsed and must match a fact; literal numbers in a fact's `claim` also count as matches (so "0 °C" in a claim covers "0 °C" on screen). Sound names used by templates: thud, shimmer, bell (recipes also name rise, whoosh).

## Step 2 - Research (all sources opened, checked 2026-11-29)
Searches (WebSearch): "Fraunhofer ISE field study heat pumps existing buildings seasonal performance factor ..."; "IEA The Future of Heat Pumps how a heat pump works ..."; "propane R290 refrigerant heat pumps share ..."; "heat pump efficiency lower flow temperature each degree percent ..."; "Nesta lower boiler flow temperature heat pump ready radiators 55°C guidance". Search snippets were NOT used as sources; every cited page was opened:

| Source opened | Used for | Outcome |
|---|---|---|
| https://www.ise.fraunhofer.de/en/press-media/press-releases/2025/fraunhofer-ise-research-project-completed-heat-pumps-provide-climate-friendly-heating-in-existing-buildings.html (Fraunhofer ISE press release, 3 Nov 2025) | 77 heat pumps, buildings 1826-2001, no link between construction year and efficiency, air/water average 3.4 (previous project 3.1), radiators at low temps, heating rods 1.3 % of electricity, mild measurement period | opened, quotes taken |
| https://www.ise.fraunhofer.de/en/research-projects/wp-qs-im-bestand.html (project page) | "49 air-source heat pumps achieved SPF between 2.6 and 4.9, with an average of 3.4"; main evaluation year 2024 | opened, quote taken |
| https://www.iea.org/reports/the-future-of-heat-pumps/how-a-heat-pump-works (IEA 2022) | "technology similar to that found in a refrigerator"; "most of the heat is transferred rather than generated"; typical COP around four; 3-5x gas boilers | opened |
| https://www.iea.org/reports/the-future-of-heat-pumps/executive-summary (IEA 2022) | Norway 60 % of buildings, Sweden and Finland over 40 % (2021 data); 3-5x gas boilers | opened |
| https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/compound/6334/JSON?heading=Boiling+Point (PubChem propane) | boiling point -42.1 °C at 1 atm (HSDB citing Merck Index 13th ed., 2001) | opened |
| https://www.ise.fraunhofer.de/content/dam/ise/en/documents/press-releases/2024/2024_ISE_e_PI_Efficient%20Propane%20Heat%20Pump%20Replaces%20Gas%20and%20Oil%20Heating%20Systems.pdf (Fraunhofer ISE, 24 Sep 2024) | propane (R290) used as heat pump refrigerant; demonstrator 6 kW at source 0 °C, sink 55 °C | opened (PDF read in full) |
| https://www.nesta.org.uk/report/should-we-be-making-homes-heat-pump-ready/full/ (Nesta, 12 Feb 2026) | low-temperature systems = radiators and pipework suitable for 55 °C flow or below | opened |
| https://www.nist.gov/si-redefinition/kelvin-introduction (NIST) | 0 K = -273.15 °C; temperature = average kinetic energy of atoms | opened |
| https://publica.fraunhofer.de/handle/publica/416352 | wanted: SPF gain per kelvin of lower flow temp | FAILED (bot protection, "Access Denied") -> number dropped |
| https://build-up.ec.europa.eu/.../lower-temperatures-higher-efficiency-pivotal-role-heat-pumps | wanted the same per-kelvin figure | opened, figure not on the page -> dropped |

Decision on the take-home "about three": the strongest field evidence is Fraunhofer ISE's measurement of 49 air-source heat pumps in existing German 1-3 family homes (built 1826-2001) in 2024: average SPF 3.4, range 2.6-4.9; the previous project averaged 3.1. The figure on screen is 3.4 with the conditions in the caption; notes give the 3.1 of the earlier project and the mild-winter caveat (the source says the measurement period was comparatively mild), so "about three" is the conservative spoken version. The IEA's "typical COP around four" is a rated value, not a field measurement, so it stays out of captions.
Derived numbers: 3.4 - 1 = 2.4 kWh from outdoor air; kelvin values 273 / 293 / 328 for 0 / 20 / 55 °C from NIST's -273.15 °C; lift 328 - 273 = 55 K.
Check: ledger has facts for the shock (ise-air-spf), each escalation step (propane-bp, ise-r290-test, ise-rod, norway-hp) and the turn (ise-age).

## Step 3 - Storyline
`story` block written in topic.json. Thesis = the agreed take-home line (21 words). Arc: hook fridge.1 -> shock meter.2 (3.4 kWh out per 1 in) -> why kelvin.2 (0 °C air is 273 K above absolute zero) -> escalation cycle.1/2/3 (boil at -42 °C, squeeze, 55 °C water) and north.2 (scale up to a whole country: Norway 60 %) -> turn radiator.1 (house age made no difference; the radiators decide) -> act radiator.4 (set boiler flow to 55 °C on a cold day, note cold rooms).
Callback: the warm zigzag coil on the back of a fridge; planted fridge.2 (beat 2 of 18), returns radiator.3 (third-to-last) as the same amber zigzag across the radiator. Why this detail: it is the most familiar heat pump in every home and it makes the thesis ("moves heat, doesn't make it") tangible both times.
Why no reference `questions` closing scene: its fixed picture carries the reference's own one-degree-tilt callback; this deck's callback is the coil, so the close is a new scene that ends on the action.

## Step 4 - Storyboard
`storyboard.md` written: 18 beats, 6 scenes, with end frame / change / caption / facts / notes / camera / sound. End-frame column alone tells: fridge -> its glowing back -> 1 bar vs 3.4 -> columns from absolute zero nearly level -> the loop part by part -> one warm house, a valley of warm houses -> radiator grows, glows like the fridge coil -> valve at 55. Captions all under 12 words, each a fact/comparison/action.

## Step 5 - Scene design (all new scenes; no reference scene's fixed picture says these claims)
| Scene | Recipe | World / hero / change | File |
|---|---|---|---|
| fridge | 3 exhibit-style single object, hand-built | evening kitchen (hall palette, window gobo), white enamel fridge; camera arcs to the back, zigzag condenser coil lights amber | scenes/fridge.js |
| meter | 3 exhibit (comparison on a linear scale), rewritten from the template | stone plinth, two paper bars ruled per kWh; heat bar splits: bottom kWh blue like the input, top 2.4 amber | scenes/meter.js |
| kelvin | 1 summit template (`new-scene.mjs kelvin . summit`) + added `band` glow | paper columns 273/293/328 K from a sunset sea through clouds; above the clouds only the top 55 K slice glows | scenes/kelvin.js |
| cycle | 4 the cutaway (the recipe written for a heat pump) | house wall cut open: outdoor coil + fan on snow, compressor, glass tank with helix coil, brass valve; 120 refrigerant beads run the loop, each beat wakes one stretch | scenes/cycle.js |
| north | 6 night field | snowy valley at night (terrain with snow tints, pines), one hero house with outdoor unit, then 320 instanced houses light up to the 60 % share during a log pull-back | scenes/north.js |
| radiator | 3/8 one object in the hall | living room with sash window; light turns dawn -> morning (turn), radiator grows fin by fin, amber zigzag returns, close on the valve | scenes/radiator.js |
Transitions: fade, portal-in (fridge frame lands on the hall's wall screen), daybreak, line (bright line -> pipe world), fade, fade. Sound beds are reference IDs (swarm, lamp, tower, loop).
Command: `node .../new-scene.mjs kelvin . summit` -> created scenes/kelvin.js (ok).

## Step 6 - Captions and notes
Written in topic.json per writing.md: one fact per beat, all captions <= 11 words, figure beats for 3.4 kWh, -42 °C, 55 °C (lab), 60 %, 55 °C (action). Conditions for "about three" are on screen (49 air-source pumps, older German homes, 2024) and in the notes (range 2.6-4.9, earlier study 3.1, mild winter).

## Step 7 - Build
- `node .../build.mjs topic.json deck.html --draft` -> built; warnings: cycle.1 notes "42" not in ledger (I had written "minus 42"; the parser read +42) and fact ise-air-prev unused on screen. Fixed: notes now say "−42 °C"; ise-air-prev linked on meter.2 (it is what the notes cite).
- `node .../build.mjs topic.json deck.html` (no --draft) -> clean: 6 scenes, 1,976,691 bytes, no warnings (no caption, fact or story warnings; length estimate within 30 % of 6 min).
- Early look: `node .../review.mjs deck.html review/` -> 23 frames, metrics.json with no look misses. Seen problems (to fix in review): fridge.2 too close (half the frame black void, fridge cut off); meter.3 air label cut at the right edge and the split not in frame; kelvin.2/3 value labels overlap; cycle.2 house wall blocks the left half; north.1 blurred neighbour roofs crowd the hero house; radiator.3/4 radiator overexposed so the amber zigzag reads as white stripes, valve out of focus.

## Step 8 - Humanize
- `node .../script.mjs export topic.json script.md` -> wrote script.md (138 lines).
- Ran the `humanize` skill (refactor mode, file). Its scanner (`scan_text.py script.md`, `--stylometry`): pattern level low (1 strong hit: "the real question"), stylometry low 0.033, no unicode issues. Read the whole script and fixed only real findings, numbers/sources untouched: removed the "So the real question is:" set-up; three "not X, but Y" contrasts in notes ("measured, not a brochure figure", "not into making heat, into squeezing", "the question isn't your house. It's your radiators."); a pseudo-cleft ("What does make a difference is..."); two "So here's ..." announcements; filler "Energy doesn't appear from nowhere"; an awkward double "molecule". Also removed unsourced claims spotted while reading: "Most outdoor units have a heating rod" -> "A heat pump can have...", "Their winters are longer and colder than ours" (audience location unknown) -> "Winters there are long and cold"; replaced an unsourced fan-heater runtime with the physics (a plain electric heater turns 1 kWh into 1 kWh of heat). Rescan of the result: 0 hits.
- Output written as script.humanized.md (humanize skill convention), then `node .../script.mjs import script.humanized.md topic.json` -> "Imported 11 changed text field(s)", backup topic.json.bak; name warnings "This" and "So" are sentence-initial words, not dropped names -> ignored consciously.
- Rebuild `node .../build.mjs topic.json deck.html` -> clean, no warnings. At the end script.md was re-exported (`script.mjs export`) so it matches the final topic.json.

## Step 9 - Review (3 rounds)
Command as written in SKILL.md: `node .../review.mjs deck.html review/ --compare 'all=<skill>/references/targets'` -> FAILED twice: "page.screenshot: Protocol error (Page.captureScreenshot): Unable to capture screenshot" while rendering compare-fridge.html. Cause: `all=` pairs each scene with all 47 target images, so the full-page compare sheet is ~17,000 px tall and Chromium refuses the capture. Skill issue, not fixed (skill folder read-only for this run). Workaround with the documented `scene=glob` form and each recipe's named look target: `--compare fridge=targets/aim-*.jpg --compare meter=targets/dominoes-*.jpg --compare kelvin=targets/tower-*.jpg --compare cycle=targets/selectall-*.jpg --compare north=targets/swarm-*.jpg --compare radiator=targets/lamp-*.jpg` -> all six compare sheets render (review/compare-*.png).
Look warnings (metrics.json `misses`): none in any round (no flat / veil / no-darks).
- Round 1 fixes: fridge turned to 1.5 rad and both camera keys moved so the back shot looks toward the wall (the room has only a back wall; the earlier shot looked into void) and the fridge sits right of the caption; meter.3 pulled back, air label moved between the bars; kelvin columns spaced 34 instead of 21 (value labels overlapped); kelvin source lines set explicitly (derived facts chained a duplicated source line); cycle.2 camera moved outside the wall; cycle labels raised; north: no neighbour houses within 34 units of the hero house; radiator glow lowered, valve refocused.
- Round 2 fixes: fridge.2 recomposed again (fridge right, coil readable); kelvin.3 camera frontal and closer so 293/328 labels separate and the glowing 55 K slice reads; radiator zigzag thinner, fins darker; valve shot lower.
- Round 3 fixes: cycle labels only on non-figure beats (on figure beats the kit pushed them below the big caption block onto the coil); cycle.2 camera lowered; radiator fins darker again.
Rubric (0-2 per line: world, hero, light, palette, materials, camera, caption), final round:
| Scene | W | H | L | P | M | C | Cap | Total |
|---|---|---|---|---|---|---|---|---|
| fridge | 1 | 2 | 2 | 2 | 2 | 2 | 2 | 13 |
| meter | 2 | 2 | 2 | 2 | 2 | 1 | 2 | 13 |
| kelvin | 2 | 1 | 2 | 2 | 2 | 2 | 2 | 13 |
| cycle | 1 | 2 | 1 | 2 | 2 | 2 | 2 | 12 |
| north | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 13 |
| radiator | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 13 |
All pass (>= 12, no 0). Remaining weak spots kept consciously: kitchen is sparse; cycle is lit mostly by its own glows and in cycle.2 a few beads pass behind the caption's last line; radiator.3/4 blooms (the amber zigzag still reads); north's houses are simple instanced blocks with snowy roofs.
Length: story.mjs estimate 5.3 min for a 6 min slot (within the 30 % band, no warning); presenter pauses fill the rest.

## Step 10 - Test
`node .../test.mjs deck.html` -> green: 6 scenes / 18 beats, cuts portal-in, daybreak, line, fade, fade; "Offline scene links, overview, notes, stepping and mute passed." No console errors, network requests or blank frames.

## Step 11 - Bench
Skipped by instruction: the user opens deck.html?bench on the presenting laptop after hand-over. Heaviest scenes to watch: kelvin (raymarched clouds over ocean) and north (terrain, 2,400 pines, 320 houses).

## Deck-level check
Build clean without --draft; no "reference text still in the file" warning; test.mjs green; callback planted fridge.2 and returned radiator.3; notes on all 18 beats; bench pending (user).
