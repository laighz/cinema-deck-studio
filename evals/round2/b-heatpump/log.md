# Log: cinema-deck eval round2 / b-heatpump

Request: "I need a cinematic technical explainer: how does a heat pump work?"
Skill: /Users/moritz/Documents/#code/cinema-deck/skill/cinema-deck (SKILL.md entry point). Task folder: /Users/moritz/Documents/#code/cinema-deck/evals/round2/b-heatpump

## Setup (2026-11-29)

- Read SKILL.md (53 lines): 11-step workflow (intake, research, storyline, storyboard, scene design, captions, build, humanize, review, test, bench) and a 7-line rubric (pass = 12/14, no 0).
- Read references/research.md and references/storyline.md for step 1 rules.
- Commands:
  - `find . -type f` in skill folder: listed references, targets, assets/fidelity scripts and scenes. OK.
  - `mkdir -p .../evals/round2/b-heatpump`: OK, folder empty.
  - `node --version`: v26.13.1.

## Step 1: Intake

Decision: the request answers only the topic and genre ("technical explainer"). Audience, length and the one take-home idea are open and each changes the deck (how much thermodynamics to explain, number of scenes, which facts are the shock and turn). research.md says ask at most three questions with defaults, never about visual style. Asked three questions (audience/setting, length, take-home idea + must-use material folded into Q3) in questions.md. Stopping here until answers arrive.

### Answers received (via coordinator)

1. Audience: adults at a public evening talk run by a city energy agency; many are homeowners deciding about heating.
2. Length: 6 minutes.
3. Take-home: "A heat pump doesn't make heat, it moves it ... each unit of electricity delivers about three units of heat" accepted, with the condition that "about three" is sourced and the conditions under which it holds are stated. No must-use material, no brands.
4. Bench step: user opens deck.html?bench on the presenting laptop after handover; I skip running it.

Consequence: 6 min -> 5-7 scenes, 15-20 beats. The COP fact must carry scope (seasonal average, which climate / field trial, which flow temperature). Cold-weather performance is the audience's real worry, so it becomes the turn or an escalation step.

## Step 2: Research (2026-11-29)

Read before researching: SKILL.md, references/research.md, storyline.md, recipes.md, custom-scenes.md, writing.md, fidelity.md, choreography.md, creative-direction.md, frames.jpg, targets aim-1 and selectall-3; assets/fidelity example-new.json, scenes/exhibit.js, summit.js, valley.js, kit.mjs (whole), build.mjs, story.mjs, lint.mjs, facts.mjs.

Searches (WebSearch):
1. "Fraunhofer ISE heat pump field test existing buildings seasonal performance factor air-source results"
2. "IEA The Future of Heat Pumps Norway share of buildings heat pumps cold climate"
3. "heat pump efficiency lower flow temperature each degree increases efficiency percent source"
4. "Electrification of Heat demonstration project interim insights heat pump performance median SPF flow temperature Energy Systems Catapult"
5. "energy.gov energy saver heat pump refrigerator moves heat electric resistance heating 100% efficient"
6. "IEA heat pumps refrigerator how a heat pump works ..."
7. "propane boiling point -42 °C PubChem"
8. "NIST absolute zero −273.15 °C kelvin definition"
9. "electric resistance heating 100% efficient ... government"

Sources opened (every one used in the ledger was opened; quotes come from the opened text):
| Source | URL | Outcome |
|---|---|---|
| Fraunhofer ISE press release 03 Nov 2025 | https://www.ise.fraunhofer.de/en/press-media/press-releases/2025/fraunhofer-ise-research-project-completed-heat-pumps-provide-climate-friendly-heating-in-existing-buildings.html | Opened. 77 systems, air/water average SPF 3.4 (prev. project 3.1), range 2.6-4.9, buildings 1826-2001; heating rods 1.3 % of electricity, "comparatively mild weather". |
| Fraunhofer ISE project page WP-QS im Bestand | https://www.ise.fraunhofer.de/en/research-projects/wp-qs-im-bestand.html | Opened. "49 air-source heat pumps achieved seasonal performance factors (SPF) between 2.6 and 4.9, with an average of 3.4." Main year 2024. Used as fraunhofer-spf. |
| IEA, The Future of Heat Pumps (2022), executive summary | https://www.iea.org/reports/the-future-of-heat-pumps/executive-summary | Opened. Norway 60 % of buildings, Sweden and Finland over 40 %; 3-5x more efficient than gas boilers; ~10 % of global space heating 2021. |
| IEA, How a heat pump works | https://www.iea.org/reports/the-future-of-heat-pumps/how-a-heat-pump-works | Opened. "A heat pump uses technology similar to that found in a refrigerator or an air conditioner." No cycle steps. |
| CIBSE Journal Aug 2023 | https://www.cibsejournal.com/cibsejournal-magazine/202308/48/page.html | Opened. 1.5-3 % per K, but for large non-domestic buildings and no author: NOT used (scope mismatch). |
| Energy Systems Catapult news 16 Mar 2023 | https://es.catapult.org.uk/news/heat-pumps-shown-to-be-three-times-more-efficient-than-gas-boilers/ | Opened. Median ASHP SPF 2.80; "only a marginal decline in whole system performance" on coldest days; 742 heat pumps installed. |
| EoH Interim Heat Pump Performance Data Analysis Report (PDF) | https://es.catapult.org.uk/wp-content/uploads/2023/03/EoH-Interim-Heat-Pump-Performance-Data-Analysis-Report-1.pdf | WebFetch returned binary; text extracted locally with a small zlib/Tj script (scratchpad tools/pdftext.py, `python3 -I`). Table: ASHP SPF H4 n=291 median 2.80; coldest day median COP(H4) 2.44, n=484, mean external -0.4 °C; mean flow temperature 38.3 °C; "The observed SPF is higher for installations that have a lower mean operating flow temperature." |
| NY DPS white paper (PDF) | https://dps.ny.gov/system/files/documents/2025/05/white-paper_savings-calculations-for-residential-air-to-water-heat-pumps-for-space-heating.pdf | Binary only, not read: NOT used. |
| energy.gov Energy Saver pages (heat-pump-systems, air-source-heat-pumps, electric-resistance-heating) | several | All 404 via WebFetch and curl: NOT used. Consequence: no "1 kWh -> 1 kWh heater" comparison on screen. |
| UNT web archive copy of DOE page | https://webarchive.library.unt.edu/web/20161227065807/https://energy.gov/energysaver/electric-resistance-heating | Empty: NOT used. |
| Heat Pumping Technologies (IEA HPT TCP), How does a heat pump work? | https://heatpumpingtechnologies.org/articles/heat-pump-work/ | Opened. Evaporator, compressor ("not only the pressure but also the temperature ... will increase"), condenser, expansion valve. Page undated; related articles dated 10 Oct 2016, so year 2016 is recorded with that caveat. |
| NIST, SI Units - Temperature | https://www.nist.gov/pml/weights-and-measures/si-units-temperature | Opened. "0 K ... absolute zero"; "zero degrees Celsius is 273.15 K". Updated June 17, 2026. |
| NIST Chemistry WebBook, Propane phase change | https://webbook.nist.gov/cgi/cbook.cgi?ID=C74986&Mask=4 | Opened. Tboil 231.1 ± 0.2 K (average of 17 of 21 values). (c) 2026. |
| PubChem propane | https://pubchem.ncbi.nlm.nih.gov/compound/Propane | Served a bot-check (reCAPTCHA) page. Not bypassed, NOT used. |

Decisions:
- "About three" (user requirement): the two field trials disagree (UK median 2.80, German mean 3.4). Per research.md rule 7 both are in the ledger, "about 3" is a derived fact bracketed by them, and the conditions are stated on screen: year-round average, air-source, existing homes, measured in the field. The cold-day number (2.44 at -0.4 °C mean) shows where it drops.
- Why-beat uses 0 °C = 273.15 K (NIST) instead of an invented "-10 °C" example, so no illustration is needed.
- Propane boiling point is derived: 231.1 K - 273.15 = -42.05 °C, shown as -42 °C. EoH lists R290 (propane) as a refrigerant in the trial, which ties the number to real heat pumps.
- Flow temperature as the turn/act: EoH states SPF is higher at lower mean flow temperature and gives mean 38.3 °C. No per-degree percentage on screen (only source found was off-scope).
- Ledger check: shock (cop-about-3), why (from-air, zero-celsius), each escalation step (propane-boil, hpt-compress, eoh-flow-mean, hpt-valve), turn (eoh-cold, iea-norway) all have facts. PASS.

## Step 3: Storyline

Wrote the `story` block in topic.json. Thesis (19 words): "A heat pump moves heat instead of making it, so each kWh of electricity delivers about three kWh of heat." Arc: hook fridge.1 -> shock units.2 -> why zero.1-3 -> escalation cycle.1-4 -> turn winter.1 -> act radiator.3. Callback: the warm coil on the back of the fridge, planted fridge.2 (beat 2 of 17, first third), returns radiator.2 (beat 16 of 17, last three). Decision: the escalation for a technical explainer is the four steps of the loop (each one adds a fact: boil at -42 °C, compress, condense at ~38 °C, expand); the turn is the cold-day number and the Nordic adoption, which answers the audience's main worry; the act is the two installer questions, which follow from the flow-temperature finding.

## Step 4: Storyboard

Wrote storyboard.md (17 rows). Check 1, end-frame column alone: fridge with cold light -> its warm back -> one cube -> three cubes -> ice column, tip above clouds -> loop through a wall, blue outside / orange inside -> one lit house in snow -> lit valley -> radiator glowing like the fridge coil. Tells the argument: PASS. Check 2: all captions are a fact, comparison or action, all <= 12 words except fridge.2 (10) - PASS. Check 3: units.1 is short but sets the unit for the shock; kept.

## Step 5: Scene design

Every scene is new (no reference scene fits a heat pump mechanism). Recipes used:
- fridge: recipe 8 (one everyday object) - steel fridge in a night kitchen, own spill-light shader for the cold interior and the warm coil (kit has one key light only).
- units: recipe 3 (exhibit) - stone plinth in the hall, custom "energy cube" glass shader, kit.line paths from the window for the outside-air share.
- zero: recipe 1 (summit), inverted to "the hidden part below": a ruled ice column from absolute zero through a cloud ceiling; terrain snow 1, dusk palette.
- cycle: recipe 4 (the cutaway) - snow left, house right, cut brick wall, copper pipes with glowing cores revealing per beat.
- winter: recipe 6 (night field) - snowed-in valley at night, one hero house then 360 houses lighting in bands.
- radiator: recipe 7/8 - living room, radiator with the same serpentine coil shader as the fridge (callback by shape and colour).

## Step 6: Captions and notes

Written in topic.json by writing.md rules: one fact per beat, under 12 words, figure beats for 3 kWh, 273 degrees, 2.44 and 60 %, notes for every beat (~45-55 words each for a 6-minute talk).

## Step 7: Build

- `node /Users/moritz/Documents/#code/cinema-deck/skill/cinema-deck/assets/fidelity/build.mjs _draft.json _draft.html --draft` (fridge-only draft to test the pipeline): OK, expected arc/fact warnings for missing scenes. Draft files deleted afterwards.
- `node .../review.mjs _draft.html <scratchpad>/rv-fridge`: 2 frames. Interior blown out, coil too bright, steel too dark -> tuned (interior x0.5, coil 2.6 -> 1.15, steel tint and env lift, camera pulled back).
- `node .../build.mjs topic.json deck.html --draft`: OK, 1 warning: cycle.beats[0].notes "42" not in ledger (notes say "minus 42"). Fixed with `display: ["minus 42 °C"]` on propane-boil.
- `node .../build.mjs topic.json deck.html` (no --draft): clean, no warnings, 1982359 bytes.

## Step 9: Review round 1

Command: `node .../review.mjs deck.html review/ --compare 'all=/Users/moritz/Documents/#code/cinema-deck/skill/cinema-deck/references/targets'` -> 22 frames, 6 compare sheets, no look warnings (flat/veil/no-darks/caption) in metrics.json.

Scores (world, hero, light, palette, materials, camera, caption):
| Scene | Scores | Total | Pass | Main problem |
|---|---|---|---|---|
| fridge | 2 2 2 2 1 2 1 | 12 | yes (barely) | steel reads navy plastic; beat 2 caption runs to 3 lines |
| units | 2 2 2 2 2 2 1 | 13 | yes | source lines duplicated and long (derived fact expands to both sources twice) |
| zero | 2 1 1 2 0 1 2 | 9 | NO | column renders as a featureless white glow, ruler and amber tip missing. Cause: tapered CylinderGeometry scaled 150x in y, so side normals become vertical (side mask = 0, lit like a top face) |
| cycle | 1 1 2 2 1 1 2 | 10 | NO | beat 2 cut wall blurs the foreground; tank is an opaque beige tube hiding the coil; beat 3 too tight |
| winter | 2 1 1 2 1 2 2 | 11 | NO | hero house reads as a crate; beat 2 hazy (haze 0.66), windows too small to read as a lit valley |
| radiator | 2 1 2 2 1 1 2 | 11 | NO | coil sits inside the radiator's rear panel (no gap), so beat 2 shows only a blurred white panel |

Fixes for round 2 (lowest first): zero normals; cycle camera, transparent water; winter hero house, window glow sprites, less haze; radiator gap + camera; fridge steel and caption; explicit short source lines for units/zero.1.

## Fixes after round 1 (between reviews)

- zero: CylinderGeometry(R, R) instead of a taper (normals fixed), ice tint bluer, ruler lines thicker, fresnel sky reflection, beat-2 ride beside the column, beat-3 camera closer, base label visible at the end of beat 1.
- cycle: tank water now transparent and fills with warm colour from the top so the glowing condenser helix shows; beat-2 camera moved to the outside half (no blurred wall in the foreground); beat-3 camera pulled back; valve label moved.
- winter: hand-built hero house (plaster walls, snowy gable roof, chimney, lit windows); village window sprites (additive points, min 3 px); moonlight key at 50 % and cool tint; fog .0011 -> .0006; aerial end shot moved inside the valley rim (was behind a hill); exposure .92.
- radiator: radiator pulled 0.36 m off the wall so the coil has a gap; coil glow 1.15 -> 1.9; radiator shaded from direct sun (occl .28) and warmer amber in beat 2; beat-2 camera from above the left end.
- fridge: brighter steel with a soft vertical reflection gradient.
- Captions shortened to two lines: fridge.2 "Its back is warm: heat pulled out of your food.", cycle.2 "The compressor squeezes the gas, and it heats up.", radiator.1 "Cooler heating water, higher yearly SPF.", radiator.3 "Ask your installer: which flow temperature? Which yearly SPF?"
- units/zero.1: explicit short source lines ("Field trials: Fraunhofer ISE 2025 · Energy Systems Catapult 2023"; "Energy balance of the field-trial average: 3 kWh out, 1 kWh in").
- Partial reviews to scratchpad (rv2: winter+radiator, rv3: winter, rv4: radiator+winter) to check each fix. Commands: `node .../review.mjs deck.html <scratchpad>/rvN <scene ...>`.

## Step 8: Humanize

- `node .../script.mjs export topic.json script.md` -> 1323 words.
- Ran the `humanize` skill (refactor mode) on script.md. Scanner (`python3 -I .../humanize/scripts/scan_text.py script.md`): pattern tier low, 0 strong/0 weak, stylometry low (0.122). Edits by reading, not by score:
  - contrast formulas removed: fridge.2 "isn't made by the fridge, it's ..."; units.2 "That's not a lab value ... It's ...".
  - meta phrase "And here's the odd part:" removed (units.3); rhetorical "So how does it lift the heat?" removed (cycle.1).
  - invented claim removed: units.1 "would warm your living room for maybe an hour" -> 1 kW heater for one hour = 1 kWh (definition, no new number).
  - overclaim removed: fridge.1 "works exactly like" -> "works like" (IEA says "similar"); winter.2 dropped "the countries with the most of them in the world" (not in the ledger).
  - SPF introduced in units.2 notes so the radiator captions' "yearly SPF" is a term the audience has heard.
  - "That's the whole machine." flagged by the rescan as a closer; removed. Rescan: 0 findings.
  - caption fridge.1 word order: "Your fridge is already a heat pump."
- Result written to script.humanized.md (skill convention) and copied to script.md.
- `node .../script.mjs import script.md topic.json`: imported 15 changed fields, no refusals (backup topic.json.bak).
- Rebuild `node .../build.mjs topic.json deck.html`: clean, no warnings.

## Step 9: Review round 2 (after humanize rebuild)

Command: `node .../review.mjs deck.html review/ --compare 'all=/Users/moritz/Documents/#code/cinema-deck/skill/cinema-deck/references/targets'` -> 22 frames, no look warnings.

| Scene | Scores (world, hero, light, palette, materials, camera, caption) | Total | Pass |
|---|---|---|---|
| fridge | 2 2 2 2 1 2 2 | 13 | yes |
| units | 2 2 2 2 2 2 2 | 14 | yes |
| zero | 2 2 1 2 1 2 2 | 12 | yes (beat 1 light still flat pink; ice reads a little plastic) |
| cycle | 1 2 2 2 2 2 2 | 13 | yes (studio corner is still darkish backdrop) |
| winter | 2 2 2 2 1 2 2 | 13 | yes (village houses are dark blocks; roofs not visibly snowy) |
| radiator | 2 1 2 1 1 2 1 | 10 | NO: whole room warm beige so the amber accent does not stand out; radiator small next to a big armchair; beat-2 coil hidden behind an over-bright radiator face; radiator.3 caption 3 lines |

Fixes: radiator room key light set to cool daylight (#dfe6f2) and cool fill, radiator 2.3 x 0.72 m, armchair moved back, beat 1/3 cameras closer; the serpentine (same tube shader and amber as the fridge coil) moved onto the radiator front so the callback reads at a glance, face glow reduced; caption radiator.3 -> "Ask your installer: flow temperature? Yearly SPF?". Partial reviews rv5, rv6 (scratchpad) to check.

## Step 9: Review round 3

Same command -> 22 frames, metrics misses: none.

| Scene | Scores | Total | Pass |
|---|---|---|---|
| fridge | 2 2 2 2 1 2 2 | 13 | yes |
| units | 2 2 2 2 2 2 2 | 14 | yes |
| zero | 2 2 1 2 1 2 2 | 12 | yes |
| cycle | 1 2 2 2 2 2 2 | 13 | yes |
| winter | 2 2 2 2 1 2 2 | 13 | yes |
| radiator | 2 2 1 2 1 2 2 | 12 | yes (beat 1 still greyish, haze 0.53, under the warning threshold) |

All scenes pass (>= 12, no 0). Stopped after three rounds; remaining weakest points recorded above (zero beat-1 light, radiator beat-1 haze, plain materials in fridge/zero/winter/radiator).

## Step 10: Test

`node /Users/moritz/Documents/#code/cinema-deck/skill/cinema-deck/assets/fidelity/test.mjs deck.html` -> all 6 scenes, all 5 cuts (fade, fold, line, daybreak, fade); "Offline scene links, overview, notes, stepping and mute passed." GREEN.

## Step 11: Bench

Skipped per user instruction: the user opens deck.html?bench on the presenting laptop after handover. Bench p95 <= 33 ms is therefore NOT verified yet.

## Deck-level check

- Build without --draft: clean, no warnings, no "reference text still in the file".
- test.mjs green; callback planted fridge.2, returned radiator.2; notes for all 17 beats; story minutes check passed (no warning, so within ±30 % of 6 min).
- Kept warnings: none.
- Extra files in the folder: topic.json.bak (written by script.mjs import), script.humanized.md (humanize skill output, identical to script.md).

## Resume check

Coordinator reported a usage-limit interruption at step 8. Checked the state: steps 8-10 were already done (see above). Rebuilt topic.json to a scratchpad file and compared byte for byte with deck.html: identical, so deck.html matches the current topic and scenes. Storyboard captions synced to the final captions. Ordering note: a first review round ran before the humanize step (while iterating on scenes); the two scored rounds after humanize are on the final text, as the workflow requires.
