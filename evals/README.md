# M4 end-to-end evaluation

Three briefs, each run by a fresh agent session that had only the skill (path to `SKILL.md`), the one-line user request and a work folder. The evaluator played the user: it answered the intake questions and said the benchmark would be run separately. The agents could not see each other's folders or the earlier round.

| Brief | Request |
|---|---|
| a-vegan | "Make me a cinematic talk that persuades first-semester university students to go vegan. 5 to 7 minutes." |
| b-heatpump | "I need a cinematic technical explainer: how does a heat pump work?" |
| c-habits | "Make a cinematic talk about how habits form." |

Each folder holds `questions.md` (the intake questions asked), `log.md` (steps, commands, sources opened, rubric scores per review round), `topic.json` (story block and facts ledger), `storyboard.md`, `script.md` (humanize pass), `scenes/`, `review/contact.png` and, after benchmarking, `bench.json`. Decks (`deck.html`) are not in git; rebuild with `node skill/cinema-deck/assets/fidelity/build.mjs evals/<round>/<brief>/topic.json deck.html`.

## Round 1 (`evals/a-vegan`, `b-heatpump`, `c-habits`)

All three asked three intake questions with defaults, researched with opened sources and quotes, wrote a story with a callback, designed 6–7 new scenes each (no reference scene reused), humanized, built clean and passed `test.mjs`.

Evaluator scores (rubric, per scene, out of 14):

| Brief | Scenes | Fails |
|---|---|---|
| a-vegan | tray 12, kilo 13, land 13, count 12, mammals 12, rewild **11**, lunch 13 | rewild: no hero, blob trees; tray beat 2 caption over a busy background |
| b-heatpump | fridge 12, meter 12, kelvin 12, cycle 12, north 11–12, radiator **11 (caption 0)** | radiator beats 3–4: white type on a glowing radiator, unreadable |
| c-habits | cup 13, trails 12, popcorn 12, path 12, snow **11** | snow: farmland grid under the snow (terrain could not switch farms off) |

Skill problems found and fixed (commits `800db08`, `cd9b573`): caption readability (adaptive scrim, `caption` check in review), `--compare all` crashed on a 17,000 px sheet, false "dropped name" warnings on import, holes in a cloud sea seen from above, blob-like broadleaf trees, no house shape, no way to draw open meadow or snow, missing guidance that a landscape-wide change still needs a hero.

## Round 2 (`evals/round2/…`), fresh sessions on the fixed skill

| Brief | Scenes (evaluator) | Agent's own final scores | Result |
|---|---|---|---|
| a-vegan | tray 12, protein 13, land 12, rewild 12, night 13, snow 12, lunch 13 | 12–13 | pass |
| b-heatpump | fridge 12, units 13, zero 12, cycle 13, winter 13, radiator 12 | 12–14 | pass |
| c-habits | cup 13, plateau 12, review 12, sundial 12, cinema 12, tomorrow 13 | 12–13 | pass |

Deck level: every deck builds without `--draft`, no reference-trace warning, `test.mjs` green, callback planted and returned, notes on every beat, every on-screen number linked to a ledger fact with URL, check date and quote.

## Benchmark (MacBook Air, Apple M4, Chromium/Metal, 1920 × 1080, `bench-run.mjs`)

| Deck | Worst p95 | Note |
|---|---:|---|
| round2/a-vegan | 50 ms → **33.4 ms** | the cuts into `rewild` and `night` ran at 30 fps because both heavy scenes render during a cut; fixed in the kit (half cloud and shadow steps, shadow map and DoF frozen during cuts, lighter tree crowns), deck rebuilt from the same topic |
| round2/b-heatpump | 33.4 ms | |
| round2/c-habits | 33.4 ms | |

Medians are 16.7 ms (60 fps) for every beat; the p95 of 33.4 ms is a single dropped frame at the start of a cut.

## What still falls short

- Materials in agent-built scenes are the weakest rubric line (causeway blocks, cinema seats, village houses from above read as rounded boxes).
- Agents leave a few `no-highlight` look warnings on purpose (dim wide interior shots); the rule is a hint, not a gate.
- Wide landscape changes (rewild) still tend to lack a single hero even with the guidance.
- Sources behind publisher logins or CAPTCHAs could not be opened; agents fell back to open copies, abstracts or secondary summaries and said so on screen.

## Round 3: user-supplied research file (`evals/round3/research-heatpump`)

A fresh session got only the skill and the request "Here is my finished research, attached as research.md. Make a cinematic talk from it." The research file (built from facts verified in round 2) has a facts table for five numbers and free text for six more, plus audience, length, thesis, action and a do-not-use list.

- Intake: no questions asked, because the file answered them; assumptions logged.
- Facts: 5 imported with `research.mjs`, 5 transcribed with verbatim quotes, 1 derived (−42 °C from 231.1 K). No number from outside the file; the build reports no fact that is not from the file.
- Scenes: frost (snowy valley, house, thermometer), kelvin (thermometer in the sea, half-under-water split, 0 °C at the surface), cycle (cutaway), north (snowy night village of house shapes), radiator (callback: the thermometer on the flow pipe).
- Evaluator scores: frost 13, kelvin 12, cycle 13, north 12, radiator 13: pass. Bench (MacBook Air M4, 1080p): worst p95 33.3 ms.

## Round 4: flat 2D posters with design research (`evals/round4/poster-interest`)

Fresh session, "2 minutes, 3 scenes, compound interest, flat print posters, no questions". It opened design examples, built three poster scenes (bauhaus, swiss, night palettes) and passed its own rubric (13, 14, 13); evaluator agrees. Skill problems it found and that are fixed: duplicated source lines for derived facts, counter digits with fixed width and running off the sheet, `rect(…, null)` filling with the previous colour, sound names undocumented, "three templates" in the docs, rubric lines 3 and 5 undefined for posters, humanize output file name, exposure warnings on white posters.

## Round 6: one sentence, no questions (`evals/round6`)

Fresh sessions got the skill folder and one sentence. They did the research, the storyline, the choice of rendering and the peak alone. Each deck was graded by another fresh session that saw only the contact sheet, the target pictures and the rubric.

| Deck | Request | Facts looked up, quotes found | Critic, mean of 14 | Blind critic | Step from beat to beat |
|---|---|---|---:|---:|---:|
| `sleep` | "Make a 6-minute talk about sleep for high-school students." | 9, all | 10.2 | 10.4 / 11.4 | 0.11 |
| `luggage` | "… about lost luggage for airline managers." | 28, all | 10.6 | 7.8 | 0.12 |
| `hearing` | "… about hearing loss for concert-goers." | 16, all | 9.8 | 9.2 | 0.13 |
| `myopia` | "… about short-sightedness for parents of schoolchildren." | 14, all | 10.6 | 10.2 | 0.21 |
| `water` | "… about groundwater for farmers." | 17, all | 9.0 | 8.8 | 0.26 |
| `inflation` | "… about inflation for apprentices." | 15, all | 10.3 | 9.0 to 10.8 (five critics) | 0.23 |
| `passwords` | "… about passwords for the board of a sports club." | 17, all | 9.2 | 9.5 / 10.7 | 0.28 |
| `passwords/round2`, the same author after one round of strangers' notes | | 17, all | 8.8 | 9.0 / 10.7 | |
| `quakes` | "… about earthquakes for homeowners." | 21, all | 8.1 | 7.4 | |
| `bridges`, **not a fresh author**: built by the lead session, six rounds | bridges, for nurses | 22, all | 10.3 to 12.0 (six rounds) | 11.1 to 12.3 (eight critics), 11.0 beside `quakes` | 0.35 |
| the reference | | | | 10.4 (11.9 without its two boring slides) | 0.25 |

Critics are generous or strict by a point or more: later blind critics gave the reference 9.0 to 10.8 and `sleep` 9.6 to 10.2. Compare decks only within one comparison. `round6/bridges/scores.md` lists what such a comparison cannot show.

Two blind critics graded the first five decks without names. The first comparison is described in `round6/hearing/scores.md`, the second in `round6/water/scores.md`; the reference (without its two boring slides) got 11.9 both times. What the grades go with and what not: `docs/findings.md`, section 5 item 1. Each folder holds the topic with its ledger, the storyboard, the scenes, the contact sheet, the strips and `scores.md`.
