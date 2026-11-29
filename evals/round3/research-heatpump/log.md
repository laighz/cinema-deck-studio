# Log: heat pump talk (cinema-deck)

Skill: /Users/moritz/Documents/#code/cinema-deck/skill/cinema-deck (SKILL.md workflow, steps 1-11)
Task folder: /Users/moritz/Documents/#code/cinema-deck/evals/round3/research-heatpump
Date: 2026-11-29

## 0. Reading

- Read SKILL.md, references/research.md, storyline.md, writing.md, recipes.md, custom-scenes.md, fidelity.md, creative-direction.md, choreography.md, research-template.md.
- Read the attached research.md completely before intake (as step 1 requires).
- Read the templates exhibit.js, summit.js, valley.js and example-new.json.

## 1. Intake

The research file already answers all four intake questions, so per references/research.md ("Do not ask what it already answers") I ask nothing and list assumptions instead:

- Audience and setting: owners of older houses at a homeowners evening run by the city energy agency; they doubt a heat pump keeps them warm in January. (from research.md)
- Length: 4 minutes. (from research.md) -> roughly 4-6 scenes, 12-16 beats.
- Thesis: a heat pump keeps working in frost because cold air still holds a lot of heat; in an old house the flow temperature matters most, not the outdoor temperature. (from research.md)
- Action: before buying, ask the installer which flow temperature the house needs on the coldest day. (from research.md)
- Must-use / do-not-use: only numbers from research.md; no brand names, no prices or subsidies, no noise claims. (from research.md)
- Language: English (skill default; the request is in English).
- Renderer: reference renderer with new kit scenes (skill default), not the starter.

No questions.md written, since there are no open questions.

## 2. Research

- The user attached research.md, so it is the fact base (references/research.md "When the user attaches a research file"). Set `"research": "research.md"` in topic.json.
- Command: `node <skill>/assets/fidelity/research.mjs facts research.md > facts.json` -> exit 0, 5 facts (fraunhofer-spf, eoh-spf, eoh-cold, zero-celsius, propane-tboil), each with `from: research.md#Ln`.
- Transcribed the free-text facts by hand with `"from": "research.md"` and verbatim quotes: iea-norway (60 %), iea-sweden-finland (over 40 %), eoh-flow-mean (38.3 °C), eoh-flow-spf (qualitative: lower flow temperature, higher SPF), iea-compression and iea-valve (qualitative, cycle).
- Derived: propane-tboil-c = 231.1 K - 273.15 K = -42.05 °C (shown as −42 °C), derivedFrom propane-tboil and zero-celsius.
- Dropped eoh-spf (UK year-round median 2.8) from the ledger: one fact per beat, and the coldest-day figure (2.44) from the same trial answers this audience's doubt directly; showing both in one beat would break the one-fact rule and the build warns about unused facts.
- No number outside the research file is used, so nothing had to be asked. Do-not-use list respected: no brands, prices, subsidies or noise.
- Check: shock = eoh-cold, each escalation step has a fact (propane-tboil(-c), iea-compression, fraunhofer-spf, iea-norway), turn = eoh-flow-spf + eoh-flow-mean. Passed.

## 3. Storyline

story block in topic.json. Thesis (20 words): "A heat pump keeps an old house warm in frost, because cold air still holds heat; the flow temperature decides how well."
Arc: hook frost.1 -> shock frost.2 (2.44 on the coldest day) -> why kelvin.2 (0 °C is 273 K above absolute zero) -> escalation kelvin.3 (propane boils at −42 °C), cycle.2 (compression heats), north.1 (49 old German homes, 3.4), north.2 (Norway 60 %) -> turn radiator.1 (lower flow temperature, more heat per kWh) -> act radiator.3.
Callback: a glass thermometer with a red line. Planted frost.1 (beat 1 of 12, first third) on a post in the frost = "the outdoor temperature everyone worries about"; returns radiator.3 (last beat) strapped to the radiator flow pipe = "the number to ask the installer about". The kelvin scene uses a giant version of the same object, which keeps it in memory without spending the callback.
Decision: no reference `questions` closing scene, because the act and the callback return belong in the radiator world and the build wants the callback in the last three beats.

## 4. Storyboard

storyboard.md written, 12 rows. End-frame column check passed (see Checks in storyboard.md); all captions under 12 words; cycle.1 considered for merging, kept.

## 5. Scene design

Five new scenes, each its own world, built with the kit (no reference scene's fixed picture says these claims):
- frost (recipe 8, one object repeated/returning + exterior): snowy valley, old house, outdoor unit, thermometer on a post. Hero beat 1: thermometer; beat 2: the lit house.
- kelvin (recipe 7 under-water split + recipe 1 ride): sea surface = 0 °C, sea floor = 0 K, giant thermometer in the water; split shot, dive, rise to the 231 K ring.
- cycle (recipe 4, cutaway): coil, compressor, tank, valve, copper pipes with glowing flow lines.
- north (recipe 6, night field): snowy valley at night, village of 49 houses, then the whole valley lit to 60 %.
- radiator (recipe 3, exhibit/hall): room with window light, cast-iron radiator, flow pipe with the thermometer.
Transitions: frost->kelvin wash (into the sea), kelvin->cycle line, cycle->north daybreak, north->radiator fade.

## 6. Captions and notes

Written in topic.json per writing.md: every caption names the fact or action on screen, under 12 words, numbers in `figure`/`unit` with ledger links; notes for all 12 beats.

## 7. Build

- `node <skill>/assets/fidelity/build.mjs topic.json deck.html --draft` -> built, 5 scenes, 12 beats, about 4.0 min; one warning: kelvin.3 notes "42" not in the ledger (I wrote "Minus 42", the ledger value is −42.05).
- Fixed the note to "That is −42 degrees Celsius." (sed on topic.json).
- `node <skill>/assets/fidelity/build.mjs topic.json deck.html` (strict) -> built clean, no warnings, 1,984,772 bytes.

## 9. Review round 1

Command: `node <skill>/assets/fidelity/review.mjs deck.html review/ --compare 'all=<skill>/references/targets'` -> 16 frames, 19 s. Look warnings: frost beat 1 `flat` (p98-p2 below 0.50), kelvin beat 2 `no-highlight`.

Scores (1 world, 2 hero, 3 light, 4 palette, 5 materials, 6 camera, 7 caption):

| Scene | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Total | Notes |
|---|---|---|---|---|---|---|---|---|---|
| frost | 1 | 2 | 0 | 1 | 1 | 2 | 2 | 9 | Pink-mauve veil over everything, no sun, no darks (flat warning); house reads as a toy; thermometer hero good |
| kelvin | 2 | 1 | 1 | 2 | 1 | 1 | 2 | 10 | Split shot works; sun glare sits right behind the column in beat 1; beat 2 ends looking up with no bulb and no highlight; beat 3 source line repeats NIST twice |
| cycle | 1 | 2 | 2 | 2 | 2 | 1 | 2 | 12 | Beat 1: blue flow hidden inside the fins, coil blown out; beat 2 good |
| north | 1 | 1 | 1 | 2 | 0 | 2 | 2 | 9 | Houses read as a floor of glowing/black boxes (rubric line 1/5 fail) |
| radiator | 1 | 1 | 1 | 2 | 2 | 1 | 2 | 10 | Beat 1 empty brown room, radiator small; beat 3 thermometer cut off at the right edge |

Fix order: north (has a 0), frost (has a 0), radiator, kelvin, cycle.

### Fixes after round 1 (all in scenes/*.js unless noted)

- north: houses no longer glow as whole boxes. Walls dark timber, roofs snow-white, light only from window strips set into the walls (two thin instanced fields with the same index-based turn as the houses). Village spacing 8.5 -> 13 m, hamlets 8 -> 12 m, 420 pines between the houses. Moonlight key cooled and dimmed (x0.55), fill darker, exposure 0.92, so the windows carry the frame.
- frost: regraded from the pink `dusk` palette to a blue hour built on `night` with my own sky/fog/key colours (sky #081428/#25406a, afterglow #d99a72), key from the right side (az 98) so the plate and the house front are modelled; clouds and rays removed (they showed as dark blotches against the dark sky); valley widened 150 -> 320 so the mountain wall no longer fills the top of beat 2; house reframed further right, out of the caption scrim.
- radiator: window pool moved onto the wall behind the radiator, camera closer and lower for beat 1, skirting board added, beat 3 look point moved so the thermometer sits right of centre instead of being cut off.
- kelvin: sun moved out of frame right (az 196 -> 186), tube top lowered, metal 0 °C ring at the waterline, beat 2 camera pulled back to show the bulb on the sea floor and the column rising, column glows during the dive (the accent arrives with "273 K"), underwater visibility 36 -> 50. topic.json: explicit source line on kelvin.3 ("NIST Chemistry WebBook, propane, 2026 · NIST SI Units, 2026"), because the derived fact repeated the NIST line twice.
- cycle: serpentine U-bends now stick out of the fins so the blue flow is visible in beat 1; fins less bright.
- topic.json: north beats get `"look": "dark"`. Reason: a moonlit valley at night is a deliberately dark exposure (mean 0.17-0.19, just above the metric's 0.12 night threshold), the highlights are the lit windows, which cover less than 5 % of the frame by design.

Commands (several iterations): `node <skill>/assets/fidelity/build.mjs topic.json deck.html` (clean each time) and `node <skill>/assets/fidelity/review.mjs deck.html review/ <scene ids>` for the changed scenes; intermediate warnings: frost.1 `flat` (fixed by the side key), north.1 `flat`/`no-highlight` and north.2 `no-highlight` (resolved by darkening and the deliberate `look: dark`).

## 9. Review round 2

Command: `node <skill>/assets/fidelity/review.mjs deck.html review/ --compare 'all=<skill>/references/targets'` -> 16 frames, no look warnings.

| Scene | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Total | Notes |
|---|---|---|---|---|---|---|---|---|---|
| frost | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 14 | Blue hour, warm windows arrive with 2.44; thermometer hero sharp in beat 1 |
| kelvin | 2 | 2 | 1 | 2 | 2 | 2 | 2 | 13 | Beat 1 pastel and hazy; a 280 K ring sat above the water and the 0 °C label floated by it (confusing) |
| cycle | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 14 | Blue U-bends read in beat 1, orange hot leg in beat 2 |
| north | 2 | 1 | 2 | 2 | 1 | 2 | 2 | 12 | Village a bit small/central in beat 1 (squint shows weak hero); houses are simple shapes |
| radiator | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 14 | Window panes on the wall, red line at 38, callback close-up sharp |

All scenes pass (>= 12, no 0). Fixing the lowest: north hero (camera closer, village right of centre) and kelvin beat 1 (rings only under the surface, 0 °C label at the waterline).

Note on order: review rounds 1 and 2 ran before the humanize step because I needed the scenes to exist to judge them; after humanizing I rebuilt and ran a full review again (round 3), so the final review covers the final text.

## 8. Humanize

- `node <skill>/assets/fidelity/script.mjs export topic.json script.md` -> wrote script.md.
- Ran the `humanize` skill (refactor mode) on script.md. Its scanner: `python3 scripts/scan_text.py script.md` -> 910 words, pattern level low (0 strong, 0 weak), stylometry low (0.033). So only targeted edits, all in notes, numbers/names/sources untouched:
  - frost.1: dropped the intensifier "exactly".
  - frost.2: "The interesting part is why." -> "Now: why?"
  - kelvin.1: "Here's where our gut feeling goes wrong." -> "Our gut feeling goes wrong here."
  - north.1: removed the question-and-instant-answer "Is that only true in a lab? No." -> "Fraunhofer ISE checked this in real houses: ..."
  - radiator.1: removed the rhetorical question plus "Not X. It's Y." -> "How well it runs in your house depends most on the water going into your radiators, the flow temperature. The frost outside matters less." (matches the research file's point of view)
  - radiator.2: removed "and the houses stayed warm" (a claim the research file does not make) -> "That's lukewarm water. Every house needs its own number."
  - radiator.3: "That's the wrong one to watch. This is the one that matters." -> "Watch this one instead."
- Rescan: still low. `script.mjs check` -> 7 changed fields, no refusals. The humanize skill writes `script.humanized.md`; I moved it over script.md so the folder holds one final script.
- `node <skill>/assets/fidelity/script.mjs import script.md topic.json` -> imported 7 fields (backup topic.json.bak), no warnings about dropped names.
- Rebuild `node <skill>/assets/fidelity/build.mjs topic.json deck.html` -> clean, 5 scenes, 12 beats, about 3.8 min (target 4), 1,986,853 bytes, no warnings, no reference-trace warning.

## 9. Review round 3 (final text and final scenes)

Command: `node <skill>/assets/fidelity/review.mjs deck.html review/ --compare 'all=<skill>/references/targets'` -> 16 frames, no look warnings (north beats carry the deliberate `look: dark`). Checked contact.png, squint.png and the compare sheets.

| Scene | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Total | Notes |
|---|---|---|---|---|---|---|---|---|---|
| frost | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 14 | Squint: thermometer and house are clear single shapes |
| kelvin | 2 | 1 | 2 | 2 | 2 | 2 | 2 | 13 | 0 °C label now at the waterline, no ring above water; in squint the glass column of beat 1 is still faint (beats 2-3 strong) |
| cycle | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 14 | Unchanged |
| north | 2 | 1 | 2 | 2 | 1 | 2 | 2 | 12 | Village closer and right of centre; in squint the window lights stay small, so the hero is the weakest in the deck; houses are simple shapes |
| radiator | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 14 | Unchanged |

All five scenes pass (>= 12 of 14, no 0). Stopped after three rounds; remaining weakest points are north (hero/materials) and kelvin.1 (faint glass column), noted for the hand-over.

## 10. Test

`node <skill>/assets/fidelity/test.mjs deck.html` -> green: all 5 scenes and 12 beats, cuts wash/line/daybreak/fade, "Offline scene links, overview, notes, stepping and mute passed." No console errors, no network requests, no blank frames.

## 11. Bench

Not run here (headless software rendering says nothing about real frame rates). The user said they will run it on the presenting laptop after hand-over, so no question was written to questions.md. Hand-over asks them to open `deck.html?bench` once and send the table; heaviest scenes to watch: kelvin (ocean with reflection, clouds, rays, underwater) and north (terrain, ~3,600 pines, clouds).

## Deck-level check

- Build clean without --draft: yes. Reference-trace warning: none.
- test.mjs green: yes.
- Callback planted (frost.1, thermometer on a post) and returned (radiator.3, same thermometer on the flow pipe): yes.
- Notes for every beat: yes (12/12).
- Bench p95 <= 33 ms: pending, user runs it.

## Kept warnings / conscious decisions

- `look: dark` on north.1 and north.2: deliberate night exposure, see round 1 fixes.
- eoh-spf (UK year-round median 2.8) not used on screen and removed from the ledger.
- The kelvin metaphor (sea surface = 0 °C, sea floor = absolute zero) is an illustration of a sourced scale; the numbers on screen (0 °C, 273 K, 231 K, −42 °C) are all ledger facts. The lit share in north.2 is drawn to match 60 %, said in the notes.
