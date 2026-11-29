# Log: vegan talk for first-semester students (cinema-deck)

Task folder: /Users/moritz/Documents/#code/cinema-deck/evals/round2/a-vegan
Skill: /Users/moritz/Documents/#code/cinema-deck/skill/cinema-deck (SKILL.md)

## Session 1 (2026-11-29)

### Setup
- Read `SKILL.md`, listed skill files (`find . -type f`).
- Read `references/research.md` and `references/storyline.md` (intake rules: at most three questions, each with a default, only those that change the deck).
- `mkdir -p .../evals/round2/a-vegan` -> ok, empty folder.

### Step 1: Intake
Request answers: audience (first-semester university students), length (5 to 7 minutes), broad thesis (go vegan).
Not answered, and each changes the deck:
- Setting and prior beliefs: changes tone, which facts are news, how hard to push.
- The concrete action: "go vegan" is too large for an `act` beat that must be doable this week; full switch vs. a trial changes the turn and the close.
- Must-use / must-avoid material: graphic imagery, health claims, local context (country, Mensa) change research scope.
Not asked (skill forbids): visual style, transitions, scene choice.
Decision: wrote three questions with defaults to `questions.md`, ending the turn to wait for answers.

### Step 1 answers (from user, via coordinator)
1. Setting: orientation week, lecture hall, English; mostly meat-eaters, curious, allergic to preaching.
2. Action: try vegan for the next 30 days, starting with tomorrow's canteen lunch.
3. Material: no graphic imagery; climate, land and animals only; health claims out unless the source is very solid (decision: leave health out entirely).
4. Bench: user opens deck.html?bench on the presenting laptop after handover; step 11 is not run by me.

### References read (before design)
- `references/writing.md`, `recipes.md`, `custom-scenes.md`, `fidelity.md`, `creative-direction.md`, `choreography.md`, `authoring.md`, `frames.jpg` (look target only).
- Skill code read: `assets/fidelity/example-new.json`, `scenes/exhibit.js`, `scenes/summit.js`, `scenes/valley.js`, `kit.mjs` (whole), `facts.mjs`, `story.mjs`, `lint.mjs`.
- Note: example-new.json is also about food emissions. Decision: I use my own claim set (per 100 g protein instead of per kg, plus transport, rewilding, animals, habits) and my own scenes; only the Poore & Nemecek data source overlaps, and every number was re-opened by me.

### Step 2: Research (all sources opened 2026-11-29)
| Source opened | How | What I took |
|---|---|---|
| https://ourworldindata.org/global-land-for-agriculture (Ritchie & Roser 2019) | WebFetch | "livestock accounts for 80% of agricultural land use."; "Meat, dairy, and farmed fish provide just 17% of the world's calories and 38% of its protein." |
| https://ourworldindata.org/food-choice-vs-eating-local (Ritchie 2020) | WebFetch | "In beef from beef herds, it's 0.5%." (transport share); "what you eat is far more important than where your food traveled from." |
| https://ourworldindata.org/land-use-diets (Ritchie 2021) | WebFetch | "shrink from 4.1 billion hectares to 1 billion hectares." "A reduction of 75%." "the size of North America and Brazil combined." |
| https://ourworldindata.org/grapher/ghg-per-protein-poore (+ .csv) | WebFetch (page), curl (CSV) -> ok | per 100 g protein: beef herd 49.889668, cheese 10.815217, poultry 5.698614, tofu 1.975, peas 0.4410441 |
| https://ourworldindata.org/grapher/ghg-per-kg-poore.csv | curl -> ok | per kg values (not used on screen; context only) |
| https://ourworldindata.org/grapher/animals-slaughtered-for-meat.csv (+ .metadata.json) | curl -> ok | World 2023 row: cattle 298177696, goat 565352512, chicken 76951160000, turkey 521829000, pig 1513463168, sheep 713905344, duck 4173312000; sum 84,737,199,720 (computed with awk). Citation: FAO (2025) via OWID. 2024 row also present (86.3 bn) but population only to 2023, so I use 2023 for both. |
| https://ourworldindata.org/grapher/population.csv | curl -> ok | World 2023: 8,091,734,933 |
| https://ourworldindata.org/food-ghg-emissions (Ritchie 2019) | WebFetch | "Food is responsible for approximately 26% of global GHG emissions." |
| Verplanken & Roy 2016, J. Environ. Psychol. 45: 127-134, https://pure.ulster.ac.uk/ws/files/112035328/1_s2.0_S0272494415300487_main.pdf | WebSearch to find, WebFetch saved the PDF, text extracted with a Swift/PDFKit script in the scratchpad (pypdf/pdftoppm not installed) | "the duration of the 'window of opportunity' was three months after relocation."; habits "usually at the same location and time"; 800 participants |
| Scarborough et al. 2023, Nature Food, https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:10.1038/s43016-023-00795-w&resultType=core&format=json | nature.com redirected to login, PMC showed a captcha (not bypassed); Europe PMC REST API returned the abstract (curl) | "Dietary impacts of vegans were 25.1% ... of high meat-eaters (>=100 g total meat consumed per day) for greenhouse gas emissions, 25.1% ... for land use"; 55,504 people |
| WebSearch "Verplanken Roy 2016 habit discontinuity..." | search only, used to locate the PDF | - |

Health: no source opened, no health claim in the deck (user: leave out unless very solid).
Derived: beef/peas per protein 49.89/0.441 = 113; animals per person 84.74e9 / 8.09e9 = 10.5 ("about 10"); chickens' share 76.95/84.74 = 91 %; 30-day trial vs 3-month window.
Check: shock (beef-protein, beef-vs-peas), each escalation step (livestock-land, animal-calories, plant-land-cut, animals-2023, animals-per-person) and the turn (habit-window) have ledger facts. Pass.

### Step 3: Storyline (topic.json `story`)
- Thesis: "What you put on your tray is the biggest food choice you control, and your first university weeks are the easiest time to change it."
- Arc: hook tray.1 -> shock protein.2 (beef 50 kg CO2e per 100 g protein, 113x peas) -> why protein.3 (transport 0.5 %: "local" is the sliver) -> escalation land.2, land.3, rewild.1, rewild.2, night.2, night.3 (one food -> all farmland -> the planet's land -> 85 bn animals) -> turn snow.2 (habit window 3 months after a move) -> act lunch.2 (30 days).
- Callback: the grey canteen tray at the same low three-quarter angle; plant tray.1 ("an ordinary empty tray"), return lunch.3 ("day one of thirty").
- Why this order: climate first because the audience is allergic to preaching (numbers about their own tray, not morals); animals come last in the escalation as the largest scale; the turn reframes the ask as a trial that fits the habit window rather than an identity.
- Health: left out entirely.

### Step 4: Storyboard
- Wrote storyboard.md (18 beats, 7 scenes). Checks: end-frame column tells the argument; captions are facts/comparisons/actions; land.1 and night.1 kept as unit set-ups.

### Step 5: Scene design (recipes)
| Scene | Recipe | World / hero / change |
|---|---|---|
| tray, lunch (same module, mode) | 3 exhibit / 8 one object repeated | canteen hall, window gobo light on oak tables; hero: one grey tray; slides in / rows revealed / bowls appear on 30 trays |
| protein | 1 summit (template, modified) | sunset sea, paper columns per 100 g protein; added a glowing transport band at the beef crown (exact 0.5 % of height), new close crown shot |
| land | 2 valley (template, camera changed) | golden valley, 80 % fields rust, 17 % glow |
| rewild | 7 same place twice | dawn basin, forest regrows over 75 % of the fields in a sweeping front, log pull-back to the horizon |
| night | 6 night field | one light by a house, 26k lights spread on a log radius, ten lights by the house brighten |
| snow | 8 habit (worn path) | sunrise snowfield, deep worn footprint trail to a far house; new glowing prints step off to the right |
Commands: `node .../assets/fidelity/new-scene.mjs protein . summit`, `... land . valley`, `... tray . exhibit` -> created scenes/*.js (tray.js then rewritten from scratch). rewild.js, night.js, snow.js written by hand with kit calls.

### Step 6: Captions and notes
- Written in topic.json by writing.md rules; one fact per beat; digits only where a ledger fact backs them (callback lines use words: "Day one of thirty").

### Step 7: Build
- `node .../build.mjs topic.json deck.html --draft` -> ok; one warning: fact cloud-line not used on screen (option @-refs resolve before the check). Decision: removed the cloud-line fact, cloud height set to 16 directly (geometry only, never shown).
- `node .../build.mjs topic.json deck.html` -> ok, no warnings (7 scenes, 1,983,252 bytes).
- Length estimate (own node one-liner using story.mjs formula; importing story.mjs failed because '#' in the path breaks ESM URL resolution): 18 beats, 4.6 min -> inside the 30 % band of 6 min, no build warning. Real delivery with pauses runs longer.

### Step 8: Humanize
- `node .../script.mjs export topic.json script.md` -> ok.
- Invoked the humanize skill (refactor mode). Wrote in place (cinema-deck import needs script.md); copy of the original at scratchpad/script.before.md.
- `scan_text.py script.md` -> patterns strong 0, weak 0, density low; stylometry low (0.033). Little to fix, so targeted edits only.
- Edits: removed unsourced claims from notes ("about what you'd need in a day", "no beef farm gets anywhere near peas", "methane ... that's the rest", "soy, maize, barley", "most of it isn't in the cooking or packaging", "eighteen years"), the announcement "Let me show you where it is", the summary "Most of the land, a small part of the food", absolute "You all just moved" -> "Most of you moved this month"; made the habit study description exact (intervention worked better on recent movers).
- First `script.mjs import` refused: numbers added in notes (100, 800). Removed them -> import ok (17 fields, backup topic.json.bak). Rebuild -> ok, no warnings.

### Step 9: Review round 1
- `node .../review.mjs deck.html review/ --compare 'all=<skill>/references/targets'` -> 24 frames, contact.png, compare-*.png, metrics.json (67 s).
- Look warnings: tray.1 flat + no-highlight, tray.2 no-highlight, rewild.2 flat + veil + no-darks, night.2 no-highlight, snow.1 flat + veil + no-darks, snow.2 no-darks, lunch.2 no-highlight. No caption warnings.
- Looked at contact.png and compare-tray.png (vs lamp-1, selectall-3/4, swarm-4).

Rubric round 1 (world, hero, light, palette, materials, camera, caption; 0-2 each):
| Scene | W | H | L | P | M | C | Cap | Sum | Pass? | Main problem |
|---|---|---|---|---|---|---|---|---|---|---|
| tray | 1 | 1 | 0 | 1 | 1 | 1 | 2 | 7 | no | window patch stretched over the whole table (panes too big at 24° sun), brown fog veil, no darks |
| protein | 2 | 2 | 2 | 2 | 1 | 1 | 2 | 12 | borderline | beat 3: crown and transport band out of frame; source lines duplicated |
| land | 2 | 1 | 2 | 2 | 2 | 2 | 2 | 13 | yes | beat 3 foreground trees too close, gold share pale |
| rewild | 1 | 0 | 0 | 1 | 1 | 1 | 1 | 5 | no | beat 2 camera above the cloud deck = white void; forest thinning random, no readable fields vs forest |
| night | 1 | 0 | 1 | 1 | 0 | 1 | 2 | 6 | no | warm key makes night olive-brown; kit house reads as a broken box filling the frame |
| snow | 2 | 1 | 0 | 2 | 1 | 1 | 2 | 9 | no | pale veil, no darks, trail too small |
| lunch | 1 | 1 | 0 | 1 | 1 | 2 | 2 | 8 | no | same light problem as tray; bowls small; accent weak |
Fix order: rewild, night, lunch/tray (shared module), snow, protein, land.

Round 1 fixes: rewild palette gold, forest clearings by 46-unit patches (share 0.75), beat-2 camera under the cloud deck; night: cold moonlight key/fill, new plaster cottage with slate roof and lit windows, ring of ten lights moved outside the house, far lights brighter; tray/lunch: smaller window panes (3x2 x 0.26) at 31° sun, fog .022, darker wall, tighter close shot; snow: sunset palette, darker larger prints, a dark pine stand near the trail, lower camera; protein: crown shot; land: last shot higher, stronger gold; explicit source lines on multi-fact beats (the auto line repeated "Poore & Nemecek ..." three times).
Build -> ok, no warnings. Review round 2 -> warnings: tray.1/2 no-highlight, protein.3 caption (bright sky behind the text), night.1/2 no-highlight, snow.1 flat, lunch.2 flat + no-highlight.

Rubric round 2:
| Scene | W | H | L | P | M | C | Cap | Sum | Pass? | Note |
|---|---|---|---|---|---|---|---|---|---|---|
| tray | 2 | 2 | 1 | 1 | 2 | 2 | 2 | 12 | yes (no 0) | window panes now fall across the hero tray; overall still dim, wall flat |
| protein | 2 | 2 | 2 | 2 | 1 | 1 | 1 | 11 | no | beat 3: band reads as a cap wider than the tapered crown; caption over bright sky |
| land | 2 | 1 | 2 | 2 | 2 | 2 | 2 | 13 | yes | |
| rewild | 2 | 1 | 1 | 2 | 1 | 1 | 2 | 10 | no | beat 1 reads (clearings vs forest); beat 2 dominated by snowy peaks in the foreground |
| night | 2 | 1 | 2 | 2 | 1 | 2 | 2 | 12 | yes | house too big in beat 1; lights could be brighter |
| snow | 2 | 2 | 1 | 2 | 1 | 2 | 2 | 12 | yes | still a pink veil over the snow |
| lunch | 2 | 2 | 1 | 2 | 2 | 2 | 2 | 13 | yes | beat 2 dim |
Fixes for round 3: protein band drawn in the column shader at its exact 0.5 % height, crown shot from the side away from the sun; rewild beat-2 camera closer and lower, snowline .9; night camera further from the house; tray/lunch post exposure 1.18, contrast 1.16; snow post exposure .9, contrast 1.24.

### Review round 3 (after round 2 fixes)
- Build ok; review -> warnings: tray.2, night.2, lunch.2 no-highlight; snow.1 flat + no-highlight; lunch.2 flat.
- protein.3: the transport band was still invisible. Cause found by a forced-uniform test (bandY=100, bandK=1 lit the whole crown, so the uniform worked): the template builds a unit-height rounded box and scales it 150x in y, so the 0.35 edge radius became a ~52-unit taper at the crown and the 0.75-unit band vanished in it. Fix: build every column at its full height (edges stay 0.35) and scale by the growth fraction; band colour toned down (it blew out to pale yellow); crown shot moved to just above eye level from the side away from the sun; label moved off the white column. Debug renders went to the scratchpad (`review.mjs deck.html <scratchpad>/rev-protein protein`), the forced test was reverted from a saved copy.
- snow: sun moved into frame (az 170), dark pine stand close to the trail -> flat warning gone.

Rubric round 3 (protein after band fix, others from the round-3 contact sheet):
| Scene | W | H | L | P | M | C | Cap | Sum | Pass? |
|---|---|---|---|---|---|---|---|---|---|
| tray | 2 | 2 | 2 | 1 | 2 | 2 | 2 | 13 | yes |
| protein | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 13 | yes |
| land | 2 | 1 | 2 | 2 | 2 | 2 | 2 | 13 | yes |
| rewild | 2 | 1 | 2 | 2 | 1 | 2 | 2 | 12 | yes |
| night | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 13 | yes |
| snow | 2 | 2 | 1 | 2 | 1 | 2 | 2 | 12 | yes |
| lunch | 1 | 2 | 1 | 2 | 2 | 1 | 2 | 11 | no (beat 2: black void at the far end of the hall, flat) |

### Review rounds 4-5
- tray/lunch: six window pools every 3.4 m instead of four; lunch.2 reframed down the row of lunches (low, shallow focus); an end wall at the far end of the hall (the void was beyond the 80 m back wall's end); curry bowls glow warmer while the thirty lunches appear. night: far lights 1.5 % larger per unit distance.
- Partial reviews to scratchpad (`review.mjs deck.html <scratchpad>/rev-hall tray lunch night`, then `... lunch`), then full `review.mjs deck.html review/ --compare 'all=<skill>/references/targets'`.
- Final look warnings: tray.2 no-highlight, lunch.2 no-highlight. No caption warnings, no flat/veil/no-darks left.

Rubric round 5 (final):
| Scene | W | H | L | P | M | C | Cap | Sum | Pass? |
|---|---|---|---|---|---|---|---|---|---|
| tray | 2 | 2 | 2 | 1 | 2 | 2 | 2 | 13 | yes |
| protein | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 13 | yes |
| land | 2 | 1 | 2 | 2 | 2 | 2 | 2 | 13 | yes |
| rewild | 2 | 1 | 2 | 2 | 1 | 2 | 2 | 12 | yes |
| night | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 13 | yes |
| snow | 2 | 2 | 1 | 2 | 1 | 2 | 2 | 12 | yes |
| lunch | 2 | 2 | 1 | 2 | 2 | 2 | 2 | 13 | yes |
Kept warnings: tray.2 and lunch.2 "no-highlight". Reason: both are dim interior wide shots of the hall; the brightest areas are the window patches and the warm bowls, which are small, so the top 5 % stays under 0.5. Each frame has real darks and a lit hero tray. Raising the exposure would flatten the window light that gives the hall its direction.
Remaining weak spots (scored 1): paper columns look soft; rewild and land have no single hero object; snow still has a pink cast; materials of trees/house are simple.

### Step 10: Test
- `node .../test.mjs deck.html` -> green: all 7 scenes and 18 beats render, all 6 cuts (wash, fade, daybreak, line, tear, slam) pass; offline scene links, overview, notes, stepping and mute passed; no console errors, no network requests, no blank frames.

### Final build
- `node .../script.mjs export topic.json script.md` (re-export so script.md matches the final topic.json, including the source lines set after the humanize import).
- `node .../build.mjs topic.json deck.html` -> ok, no warnings, no reference-trace warning (7 scenes, 1,986,067 bytes).
- Deck-level checklist: clean build without --draft yes; no reference-trace warning yes; test.mjs green yes; callback planted (tray.1) and returned (lunch.3) yes; notes for every beat yes (18/18); bench p95: not measured by me (see step 11).
- topic.json.bak is the backup that script.mjs import wrote (pre-humanize version); left in place.

### Step 11: Bench
- Not run, as agreed: the user opens deck.html?bench on the presenting laptop after handover and fixes any beat marked slow from that table. Heaviest beats to watch: night.2 (26,000 instanced lights + terrain), rewild.1-2 (5,200 trees + 2,600 pines + clouds), protein.2-3 (raymarched cloud layer).
