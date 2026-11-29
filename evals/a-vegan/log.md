# Log: cinema-deck eval a-vegan

Task folder: /Users/moritz/Documents/#code/cinema-deck/evals/a-vegan
Skill: /Users/moritz/Documents/#code/cinema-deck/skill/cinema-deck (read only, not modified)
Request: "Make me a cinematic talk that persuades first-semester university students to go vegan. 5 to 7 minutes."
Date: 2026-11-29

## Preparation

- Read `skill/cinema-deck/SKILL.md` (11-step workflow, rubric, rules).
- Read `references/research.md` (intake rules: at most three questions, each with a default; only ask what changes the deck; never ask about visual style).
- Read `references/storyline.md` (arc, length sizes: 5 min ~ 5-7 scenes ~ 15-20 beats).
- Commands: `ls -R` of the skill folder and `cat SKILL.md` (ok); `ls -la evals/a-vegan` (folder existed, empty); `cat references/research.md`, `cat references/storyline.md` (ok).

## Step 1: Intake

What the request already answers (so not asked):
- Audience: first-semester university students.
- Length: 5 to 7 minutes (plan for 6 minutes, ~6-7 scenes, ~18-22 beats).
- Thesis direction: persuade them to go vegan.

What it leaves open and would change the deck:
- Setting and current beliefs (tone, which facts are news, language).
- Size of the ask (permanent vegan vs. a time-boxed trial changes the turn and the act beats).
- Must-use or excluded material (sources, canteen, arguments).

Decision: ask these three in one message, each with a default, per research.md. Questions written to `questions.md`; turn ends here until the user answers.

### Intake answers (received 2026-11-29 via coordinator message)

1. Setting: default accepted. Orientation week, lecture hall, English; mostly meat-eaters, curious, allergic to preaching.
2. Ask: smaller. Try vegan for the next 30 days, starting with tomorrow's canteen lunch.
3. Material: nothing required. Keep to climate, land and animals; leave health claims out unless the source is very solid.
4. Benchmark (step 11): the user opens deck.html?bench on the presenting laptop after handover, so I skip running it.

Decision: no health claims at all (none needed for the argument; avoids weak-source risk). Tone: show, don't preach; the act is a 30-day trial.

## Step 1b: references read before research

- `references/recipes.md`, `custom-scenes.md`, `fidelity.md`, `writing.md`, `creative-direction.md`, `choreography.md`, `frames.jpg` (look target sheet).
- `assets/fidelity/example-new.json`, `example-qualitative.json`, `scenes/summit.js`, `scenes/valley.js`, `scenes/exhibit.js`, `kit.mjs` (whole file), `build.mjs`, `story.mjs`, `lint.mjs`, `custom.mjs`, `facts.mjs`, `review.mjs` (head), `new-scene.mjs`, `bookends.mjs` (grep for opening/closing fields).
- Commands: `node -v` → v26.13.1; `node -e "require('playwright')"` → ok (review/test can run).

## Step 2: Research

Plan before searching: one fact per arc step, only climate, land and animals (no health claims, per the user).
Raw downloads (CSV, PDF, XML) went to the scratch folder /private/tmp/claude-501/research (outside the task folder), read only as data.

Sources opened (all on 2026-11-29):

1. OWID grapher "Greenhouse gas emissions per kilogram of food product" (Poore & Nemecek 2018), CSV download `https://ourworldindata.org/grapher/ghg-per-kg-poore.csv` via curl → rows Beef (beef herd) 99.48, Lamb & Mutton 39.72, Cheese 23.88, Pig Meat 12.31, Poultry Meat 9.87, Tofu 3.16, Peas 0.98.
2. OWID grapher "ghg-per-protein-poore" CSV → Beef 49.89, Tofu 1.975, Peas 0.441 per 100 g protein (kept for notes only, ended up unused).
3. OWID grapher "food-emissions-supply-chain" CSV → Beef (beef herd) transport 0.494 of 99.48 total (0.5 %).
4. OWID article https://ourworldindata.org/food-choice-vs-eating-local (Ritchie 2020): "In beef from beef herds, it's 0.5%." and "For most food products, it accounts for less than 10%".
5. OWID article https://ourworldindata.org/food-ghg-emissions (Ritchie 2019): "Food is responsible for approximately 26% of global GHG emissions."
6. OWID article https://ourworldindata.org/global-land-for-agriculture (Ritchie & Roser 2019): "livestock accounts for 80% of agricultural land use." and "Meat, dairy, and farmed fish provide just 17% of the world's calories and 38% of its protein."
7. OWID article https://ourworldindata.org/land-use-diets (Ritchie 2021): land use "would shrink from 4.1 billion hectares to 1 billion hectares", "A reduction of 75%.", "an area the size of North America and Brazil combined."
8. OWID article https://ourworldindata.org/wild-mammals-birds-biomass (Ritchie & Spooner 2025, based on Greenspoon et al. 2023 PNAS): livestock and pets 59 %, humans 36 % (chart description), wild mammals 5 %. Opened twice (second time for the human share).
9. OWID grapher "animals-slaughtered-for-meat" CSV + metadata JSON (FAO 2025, processed by OWID): World 2024 row: cattle 304,744,672; goat 563,722,560; chicken 78,533,920,000; turkey 504,128,000; pig 1,493,796,992; sheep 703,861,376; duck 4,227,882,000.
10. Scarborough et al. 2023, Nature Food, "Vegans, vegetarians, fish-eaters and meat-eaters in the UK show discrepant environmental impacts". nature.com redirected to a login (WebFetch failed, PDF downloaded but no PDF text tool on this machine), so I read the open-access full text from Europe PMC (PMC10365988) via the REST API: abstract (55,504 people; vegans 25.1 % of high meat-eaters' GHG) and Table 3 (GWP100 kg CO2e per day: vegans 2.47, medium meat-eaters 7.04, high 10.24; medium = 50-99 g meat per day).
11. WebSearch "Scarborough 2023 Nature Food vegans ... PMC" to locate item 10 (search results only used to find the paper, nothing cited from snippets).

Derived numbers (node one-liner): beef/peas = 101.5 (shown "about 100 times"); transport share 0.494/99.48 = 0.50 %; slaughter total 2024 = 86,332,055,600 (seven species); per second = 2,738 (365-day year); 30 days x (7.04 - 2.47) = 137.1 kg CO2e; one light = 10 million animals → 8,633 lights.

Decisions:
- Per kilo instead of per protein for the column scene, because the supply-chain split (transport 0.5 %) is per kilo and the same column carries both beats. Per-protein numbers stay out to keep one unit across the scene.
- Mammal shares use the newer Greenspoon 2023 numbers (59/36/5) instead of the older Bar-On 2018 (60/36/4): newer, and more conservative for the argument.
- Slaughter count: the FAO dataset covers seven land species and excludes fish; captions say "land animals".
- Personal saving uses medium meat-eaters (50-99 g meat a day), not high meat-eaters: more conservative and closer to a typical student.

## Step 3: Storyline

Story block written into `topic.json`. Thesis (20 words): "Your daily plate is your biggest lever on climate, land and animals, and a vegan plate is the lightest one."
Arc: hook tray.1 → shock kilo.2 → why kilo.3 (transport is 0.5 % of beef) → escalation land.2, land.3, count.2, mammals.3 → turn rewild.1 (75 % less farmland) → act lunch.3.
Callback: the canteen tray with an empty white plate, planted in tray.1 (an ordinary lunch), returned in lunch.3 from the identical camera key (day one of 30 vegan days). Escalation by scale: one kilo → all farmland → all slaughtered animals in a year → all mammals on Earth.
Why an empty plate: the deck never says what to put on it (audience allergic to preaching); the choice stays with the student.

## Step 4: Storyboard

`storyboard.md`: 19 beats in 7 scenes, end-frame column read alone: tray → hall of trays → columns in a sea → beef above the clouds with a lit tip → valley → red fields → a few lit fields → one light at night → plain of lights → monoliths → tiny wild block → valley turning to forest → treetops → tray with receipts → thirty trays → first tray lit. Check passed.

## Step 5: Scene design

Five scene modules (seven scenes; two modules serve two scenes each so the callback and the "same valley, twice" are literally the same world):
- `scenes/canteen.js` (new, recipe 8 "one object, repeated" + callback): hall palette, oak table, lathe-turned plate, sage tray, glass, metal cutlery, dust, window gobo, DOF. Modes open/close.
- `scenes/columns.js` (summit template adapted, recipe 1): seven foods instead of five, ruled every 20 kg, new beat-3 mechanic: the top 0.5 % of the beef column glows (transport band), tighter end shot on the band.
- `scenes/valley-land.js` (valley template adapted, recipes 2 and 7): mode farm (80 % red, 17 % lit) and mode rewild (same seed and camera start, red fields turn to forest, 5,200 instanced trees grow back on 75 % of spots).
- `scenes/night-count.js` (new, recipe 6 night field): moonlit plain, stars, a lantern with a ground pool, 8,633 point lights (1 per 10 million animals) switched on by distance, a once-a-second pulse in beat 3.
- `scenes/monoliths.js` (new, recipe 3 adapted outdoors): three plaster monoliths 59/36/5 on a misty dawn meadow, shadows, the small one glows in the accent with shallow focus.
Original reference scenes: none used (no fixed picture says these claims). Transitions: fade, wash, daybreak, line, tear, daybreak, fade.

## Step 6: Captions and notes

Written in `topic.json` by writing.md: one fact per beat, numbers in figure/unit, notes for all 19 beats, numbers in notes spelled as words where unsourced. No health claims.

## Step 7: Build

- `node <skill>/assets/fidelity/build.mjs topic.json deck.html --draft` → ok, 7 scenes, 1,988,401 bytes, no warnings.
- `node <skill>/assets/fidelity/build.mjs topic.json deck.html` (strict) → ok, no caption, fact or story warnings (length estimate within ±30 % of 6 min).
- A node one-liner to print the length estimate failed (ERR_UNSUPPORTED_DIR_IMPORT: the "#" in the path breaks a dynamic import URL); not needed since the build's own length check passed.

## Step 9: Review (rounds 1-2, before humanize)

- Round 1: `node <skill>/assets/fidelity/review.mjs deck.html review/` → 25 frames, one look warning (rewild beat 1 no-highlight). Contact sheet findings: kilo.3 transport band invisible (accent tone-mapped to white, read as a pale top); lunch.2 looked into a black void past the room; source lines of derived facts repeated "FAO ... · FAO ..."; monolith blocks overlapping; slips left standing in lunch.2/3; oak too orange.
- Fixes: saturated amber band plus a 3D label "Transport 0.5 %" and a level camera on the band; an end wall in the canteen; explicit source lines for beats with derived facts; spread monoliths and frontal camera; slips sink away in lunch.2; wood tint; rewild beat 1 looks up toward the sunlit ridges; smaller regrown trees.
- `review.mjs ... --compare 'all=<skill>/references/targets'` (the command in SKILL.md) crashed twice: `page.screenshot: Protocol error (Page.captureScreenshot): Unable to capture screenshot` while drawing compare-tray (the "all" sheet has 47 target rows, too tall for one screenshot). Workaround: per-scene comparisons with the look targets that recipes.md names: tray/lunch=aim-*, kilo=tower-*, land=lamp-*, count=swarm-*, mammals=dominoes-*, rewild=futures-*. That run passed: 25 frames, one look warning (kilo beat 2 no-highlight: camera sat in the cloud ceiling).
- Round 2: kilo ride camera lowered and pulled back, cloud cover back to .82; monoliths spread further; dropped the "Day 30" label (it slid under the caption). Review of kilo+mammals: no look warnings. Monoliths showed a dark cloud-shadow stripe across the blocks → cloud shadows switched off in that scene.

## Step 8: Humanize

- `node <skill>/assets/fidelity/script.mjs export topic.json script.md` → ok.
- Ran the `humanize` skill (refactor mode) on script.md: `python3 <humanize>/scripts/scan_text.py script.md` → pattern level low (0 strong, 6 weak: five real lists flagged as triads, one run of three sentences starting with "A"); stylometry low (0.033).
- Edits (prose only, numbers/sources untouched): cut an unsourced claim in kilo.2 notes ("even the best beef farms stay far above the worst pea fields"), replaced a closing moral in kilo.3, cut an unsourced soy remark in land.2, cut an invented "surprised me" in land.3, fixed a wrong time claim in count.3 ("while I've been on this slide ... a few hundred thousand" → "since I started talking ... several hundred thousand", 2,738/s over ~3 min), toned down an overclaim in rewild.2 ("the most powerful lever"), varied the three "A ..." openings in lunch.1, fixed lunch.2 ("changing lunch and dinner" → "changing what they eat", since the study figure is the whole diet).
- Result written to `script.humanized.md` (humanize convention), rescan: 0 strong, 5 weak (the real lists, kept), then copied over `script.md` for import.
- `node <skill>/assets/fidelity/script.mjs import script.md topic.json` → 9 fields imported, backup topic.json.bak; warning "count.3.notes: name(s) no longer there: I've" is a contraction, not a name, so ignored on purpose.
- Rebuild (strict) → ok, no warnings.

## Step 9: Review (round 3, after humanize)

- `node <skill>/assets/fidelity/review.mjs deck.html review/ --compare tray=<targets>/aim-*.jpg --compare kilo=<targets>/tower-*.jpg --compare land=<targets>/lamp-*.jpg --compare count=<targets>/swarm-*.jpg --compare mammals=<targets>/dominoes-*.jpg --compare rewild=<targets>/futures-*.jpg --compare lunch=<targets>/aim-*.jpg` → 25 frames, no look warnings. Looked at review/contact.png, compare-kilo.png and compare-mammals.png.

Rubric scores (world / hero / light / palette / materials / camera / caption, 0-2 each, pass = 12 of 14 with no 0):

| Scene | Scores | Total | Note |
|---|---|---|---|
| tray | 2 2 1 2 2 2 1 | 12 | warm but soft light; tray.2 small print over the busy rows of trays is the weakest caption |
| kilo | 2 2 2 2 2 2 2 | 14 | transport band reads as a lit amber top with its label |
| land | 2 2 2 2 1 2 2 | 13 | fields stylised |
| count | 2 2 2 2 1 2 2 | 13 | lights are point sprites |
| mammals | 2 2 1 2 2 2 2 | 13 | backlit blocks show their grey shadow side to the camera |
| rewild | 2 1 2 2 1 2 2 | 12 | the forest is a carpet without a single hero object |
| lunch | 2 2 1 2 2 2 2 | 13 | callback frame matches tray.1 |

All scenes pass. Lowest: tray and rewild at 12 (kept; next improvement would be a stronger key-light pool on the hero tray and a single landmark tree in rewild.2).

## Step 10: Test

- `node <skill>/assets/fidelity/test.mjs deck.html` → green: all 7 scenes and 19 beats, all 6 transitions, offline scene links, overview, notes, stepping and mute passed; no console errors, no network requests, no blank frames reported.
- Final strict build `node <skill>/assets/fidelity/build.mjs topic.json deck.html` → 1,988,917 bytes, no warnings, no "reference text still in the file".

## Step 11: Bench

Skipped on the user's instruction: the user opens `deck.html?bench` on the presenting laptop after handover. Any row marked slow → candidates: night-count (8,633 point lights + clouds), rewild (5,200 instanced trees + terrain + clouds).

## Handover

Deck: deck.html. Storyboard: storyboard.md. Facts ledger: topic.json "facts" (29 entries: 22 sourced, 6 derived, 1 illustration). Review sheet: review/contact.png and review/compare-*.png plus the rubric table above. Script after humanize: script.md (and script.humanized.md). Kept warnings: none from the build; the import's "I've" name warning is a false positive.
