# Log: cinematic talk "how habits form"

Task folder: /Users/moritz/Documents/#code/cinema-deck/evals/round2/c-habits
Skill: /Users/moritz/Documents/#code/cinema-deck/skill/cinema-deck (SKILL.md read in full)

## Step 1 — Intake

- Read SKILL.md and references/research.md (intake section) and the length section of references/storyline.md.
- Command: `mkdir -p .../evals/round2/c-habits` (ok).
- Decision: the request only gives the topic. Audience, length and thesis/action all change the deck (tone, beat count, which facts matter), so I ask the three allowed questions, each with a default. Must-use material is not asked (three-question limit; default: none).
- Questions written to questions.md; turn ended waiting for answers.

### Answers received (from the user, via coordinator)

1. Audience: curious adults at a public evening talk, no psychology background (default accepted).
2. Length: about 6 minutes.
3. Thesis/action accepted, with the instruction: do not promise a fixed number of days; say what the research found, with the range.
4. No must-use material. Bench step: the user opens `deck.html?bench` on the presenting laptop after hand-over, so I skip it.

## Step 2 — Research

References read first: SKILL.md, research.md, storyline.md, writing.md, recipes.md, custom-scenes.md, fidelity.md, choreography.md, creative-direction.md, frames.jpg, targets/aim-1.jpg; the example topics example-new.json and example-qualitative.json; templates exhibit.js, summit.js, valley.js; parts of kit.mjs (palettes, materials, room, field, shots, captions, label, finish) and facts.mjs (ledger checks, `qualitative: true` allowed).

Searches (WebSearch): 
- "Lally 2010 how are habits formed … 66 days 18 to 254"
- "Wood Quinn Kashy 2002 habits in everyday life 43% …"
- "Lally van Jaarsveld Potts Wardle 2010 pdf median 95% of the asymptote"
- "Neal Wood Wu Kurlander 2011 pull of the past stale popcorn"
- "Singh 2024 systematic review time to form a habit …"

Sources opened (only these are cited):
| Source | URL | Result |
|---|---|---|
| Lally et al. 2010 abstract (Crossref record of EJSP 10.1002/ejsp.674) | https://api.crossref.org/works/10.1002/ejsp.674 (via curl) | Opened. 96 volunteers, same context e.g. "after breakfast", 12 weeks / 84 days, 82 analysed, 95 % of asymptote reached in 18–254 days, missing one opportunity did not materially affect formation. |
| Lally PDF on core.ac.uk | https://core.ac.uk/download/70653523.pdf | 403 (WebFetch and curl). Not cited. |
| Lally PDF on Wiley | https://onlinelibrary.wiley.com/doi/pdfdirect/10.1002/ejsp.674 | 403. Not cited. |
| UCL "science of habits" page | https://www.ucl.ac.uk/epidemiology-health-care/... | 403. Not cited. |
| UCL news 2009 | https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit | 403. Not cited. |
| Semantic Scholar API | api.semanticscholar.org | Abstract elided. Not cited. |
| Gardner, Lally & Wardle 2012, BJGP "Making health habitual" | https://pmc.ncbi.nlm.nih.gov/articles/PMC3505409/ | Opened. "plateaued on average around 66 days"; "initial acceleration that slowed to a plateau"; habits triggered by contextual cues; missing the occasional opportunity did not seriously impair; habits persist after motivation dissipates. |
| Ben Gardner 2012, UCL Health Chatter blog "Busting the 21 days habit formation myth" | https://blogs.ucl.ac.uk/bsh/2012/06/29/busting-the-21-days-habit-formation-myth/ (opened as the dated archive page https://blogs.ucl.ac.uk/bsh/2012/06/29) | Opened. "21 days is a myth"; origin plausibly adjustment to plastic surgery; 66 days best estimate, 18 to 254. |
| BPS Research Digest, Christian Jarrett, 6 Oct 2010, "How to form a habit" | https://bps.org.uk/research-digest/how-form-habit | Opened. Average 66 days; 18 to predicted 254; exercise ~1.5 times as long; about half not there after 84 days. |
| Wood, Quinn & Kashy 2002, JPSP, PDF on the Wood lab site | https://dornsife.usc.edu/wendy-wood/wp-content/uploads/sites/183/2023/10/Wood.Quinn_.Kashy_.2002_Habits_in_everyday_life.pdf | Opened (WebFetch saved the PDF; text extracted with a small zlib script in the scratchpad). "between a third and a half"; Study 2 43 %, Study 1 35 %; hourly reports. |
| USC News, 1 Sep 2011, "Habit makes bad food too easy to swallow" (Neal et al. 2011, PSPB) | https://today.usc.edu/habit-makes-bad-food-too-easy-to-swallow/ | Opened. Habitual cinema popcorn eaters ate the same amount of week-old popcorn as fresh; in a meeting room taste mattered; non-dominant hand disrupted the habit. |
| PubMed record of Neal et al. 2011 | https://pubmed.ncbi.nlm.nih.gov/21859902/ | Cookie wall, no content. Not cited. |
| Singh, Murphy, Maher & Smith 2024, Healthcare 12(23):2488 systematic review | https://pmc.ncbi.nlm.nih.gov/articles/PMC11641623/ | Opened. 20 studies, 2601 participants; medians 59–66 days, means 106–154 days, individual range 4–335 days. |

Decisions:
- Lally 2010 reports a *median* of 66 days in the paper body (which I could not open); the sources I opened (Gardner et al. 2012, BPS, UCL blog) say "on average". The caption says "on average", matching what I opened. The review's 59–66 day median range is shown as the second, conservative statement and the notes mention both.
- 254 days was a model forecast, not observed: caption says "forecast".
- The 21-day figure is entered as the popular claim that the researchers call a myth, never as a finding.
- Wood et al.: I use the Study 2 figure 43 % and say in the notes that Study 1 found 35 % ("between a third and a half"). The share is of behaviours students logged, not of time.
- Every number went into the ledger with url, checked date 2026-11-29 and quote. Derived "day 21 on the curve" is an illustration (modelled), with its own entry.
- Ledger check: shock = plateau-66; escalation = lally-min/lally-max, review-min/max + review-median-low/high, wood-habit-share; turn = popcorn-cinema / popcorn-meeting; act/callback = lally-missed, gardner-cue. Pass.

## Step 3 — Storyline

Wrote the `story` block in topic.json. Thesis (25 words): "Habits form through slow repetition in one fixed context: about two months on average, with a wide range, and a missed day does not reset them." Arc: hook cup.1 → shock plateau.2 (66 days) → why plateau.3 (day 21 still on the slope) → escalation plateau.4 (18–254 days, one study), review.2 (59–66 median, 4–335 range, 20 studies), sundial.2 (43 % of logged actions are habits) → turn cinema.2 (the meeting room: the habit lives in the place) → act tomorrow.3 (question). Callback: the ring the morning cup leaves on the counter; planted cup.1, returns tomorrow.2. Decision: the user asked for the range rather than a promised number, so the range gets two beats of escalation (one study, then the review) and the closing notes say "about two months, not three weeks".

## Step 4 — Storyboard

storyboard.md written, 15 beats in 6 scenes (≈6 min by notes). End-frame column check: cup + ring → 21 cups → rising-then-flat causeway → day 66 lit → day 21 on the slope → three causeways → one light among thousands → bright band with long tail → sundial → 43 % arc → empty popcorn bucket in the dark → full bucket under house lights → ring without cup → cup back + glass → held two-shot. Reads as the argument. Captions all under 12 words.

## Step 5 — Scene design

Recipe choices (references/recipes.md):
- cup / tomorrow (kitchen.js, one module, two modes): recipe 8 "one object, repeated" — a ceramic cup on a wooden counter in window light (hall palette, kit.room gobo); copies accumulate one per morning; the ring stain is the callback.
- plateau (plateau.js): recipe 5 "small steps that compound", inverted — one stone block per day whose height follows the saturating curve; then the same world at larger scale with the fastest and slowest causeways. Gold palette meadow valley (terrain farms:false, scatter, clouds, rays).
- review (review.js): recipe 6 "one versus many / night field" — 2,601 lights over a dark plain, positions an illustration, median band in accent.
- sundial (sundial.js): recipe 2 "share of a whole" built as an object — a stone sundial in a paved courtyard (pergola shadows via the room gobo); moving key light sweeps the gnomon shadow; 43 % arc inlay lights.
- cinema (cinema.js): recipe 7 "the same place, twice" — a dark cinema lit by the screen, projector beam, popcorn bucket hero; house lights flip it to a flat, plain room.
No reference scene reused: none of their fixed pictures says these claims.

## Step 6 — Captions and notes
Written in topic.json by writing.md rules (one fact per beat, source lines, notes for every beat, <12 words).

## Step 7 — Build (iterations)

- `node …/build.mjs topic.json deck.html --draft` → "would fail: plateau.beats[1]: an illustration must say so on screen". Cause: scene-level `facts` containing illustration entries make every beat of the scene an illustration. Fix: moved the illustration facts (causeway-curve, review-lights, dial-share) to the beats that show them. Rebuild draft: clean.
- Scratch look check (not a rubric round): `node …/review.mjs deck.html <scratchpad>/rev0` (30 s). Findings: kit.shots key 0 is the static frame of beat 1, so beat 1 had no camera move (fixed by prepending an entry key and shifting state.p by one in the scenes that need a beat-1 move); cinema camera sat behind a seat back; kitchen row showed black void at the side (row now runs into depth toward the wall); cup handles faced the camera; plateau blocks read as fence slats (gaps closed); sundial props looked like toys (removed), floor too bright next to the dial; several look warnings (flat, no-highlight).
- More scratch iterations (scratchpad folders c-habits-s2…s5; I switched to uniquely named scratch folders after noticing the shared scratch folder `rev1` also held frames from an unrelated deck, which I ignored): counter replaced by an own oak shader with the room's window gobo (the room floor was too coarse at cup scale), sun moved front-left for side light on the cup, cinema camera moved to the aisle end of row 4 with the bucket on the end armrest (seat backs hid it twice), side walls and sconces added, review lights got ground pools and moonlight, sundial floor darkened and toy props removed.

## Step 9 — Review round 1 (official)

Command: `node …/review.mjs deck.html review/ --compare 'all=/Users/moritz/Documents/#code/cinema-deck/skill/cinema-deck/references/targets'` → 20 frames; look warnings: cinema·2 no-highlight, tomorrow·1 flat. Looked at contact.png and all six compare-*.png.

Scores (lines 1–7: world, hero, light, palette/accent, materials, camera, caption):
| Scene | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Total | Notes |
|---|---|---|---|---|---|---|---|---|---|
| cup | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 13 | glaze reads like matte plaster |
| plateau | 2 | 1 | 1 | 2 | 1 | 2 | 2 | 11 FAIL | causeway reads as fence slats; flat-ish light; stone looks like card |
| review | 1 | 1 | 1 | 2 | 1 | 2 | 2 | 10 FAIL | mostly black world, no light direction, no single hero |
| sundial | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 13 | dial plate like a plaster table |
| cinema | 2 | 2 | 1 | 2 | 1 | 2 | 2 | 12 | beat 2 has no highlight; seats are plain boxes |
| tomorrow | 2 | 2 | 1 | 2 | 1 | 2 | 2 | 12 | beat 1 flat (all inside the sun patch) |

Fixes, lowest first: review — moonlight key and fill, dusk glow behind the far end of the plain (sun below horizon at az 184), additive light pools on the ground under each lamp so the dense band glows, beat-2 camera moved to the other side so the tail runs to the right. plateau — tried backlight (sun az 150): faces went dark and two frames lost highlights, so reverted to side light; kept per-block tone variation and a little stone gloss. cinema — step lights at the aisle, sconces brighten with the house lights, less fog under house lights. tomorrow — weaker bounce light, camera aimed so dark wood surrounds the sun patch. kitchen glaze — stronger fresnel and a tight specular.

## Step 9 — Review round 2 (official)

Same command into review/ (20 frames). Look warning left: cinema·2 no-highlight. Then a scratch check of review/cinema/cup (scratch c-habits-s6) after fixing the review scene further: sun (dusk glow) at az 190 behind the tail of the spread, brighter moonlight, stronger ground pools, beat 1 and 2 cameras on the +x side so the near end sits low left, the amber median band right of centre and the 335-day tail runs to the top right; a window streak reflected in the cup glaze; brighter house lights in cinema·2.

Scores round 2 (after those fixes):
| Scene | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Total | Notes |
|---|---|---|---|---|---|---|---|---|---|
| cup | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 13 | glaze better, still slightly matte |
| plateau | 2 | 1 | 2 | 2 | 1 | 2 | 2 | 12 | side light gives shadows; blocks still read a bit like slats |
| review | 2 | 2 | 1 | 2 | 1 | 2 | 2 | 12 | moonlit sky and hills now fill the frame; band is the hero |
| sundial | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 13 | |
| cinema | 2 | 2 | 1 | 2 | 1 | 2 | 2 | 12 | beat 2 is flat on purpose (house lights = the plain room) |
| tomorrow | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 13 | dark wood now surrounds the sun patch |
All scenes pass (≥12, no 0). Kept warning: cinema·2 "no-highlight" — the beat is the house lights coming up, flat light is the claim; step lights and sconces give small highlights. Decided consciously.

(Session note: a usage limit interrupted the work after the round-2 scratch check; resumed from this log as the coordinator asked.)

## Step 7 — Final build
`node …/build.mjs topic.json deck.html` (no --draft) → clean: no fact, story or caption warnings, no reference-trace warning. 6 scenes, ≈1.99 MB.

## Step 8 — Humanize
- `node …/script.mjs export topic.json script.md` → script.md.
- Ran the `humanize` skill (refactor mode). Its scanner (`scan_text.py`): 0 strong / 0 weak patterns, tier "low", so only targeted edits: removed a "not X" contrast in cup.2, split a long sentence in plateau.1, replaced "One study is not enough" in review.1, removed the "Here is the move" announcement in tomorrow.2, and rewrote the cinema.2 notes ("Willpower didn't do that. The cue did." poster line). While checking facts against the sources I also removed "Same people" (the opened source does not say the meeting-room eaters were the same people) and "In a second study" (only in a search summary, not in a page I opened).
- Wrote the result to script.humanized.md (the skill's convention), `node …/script.mjs import script.humanized.md topic.json` → "Imported 5 changed text field(s)", no refusals. Then fixed cinema.2 notes directly in topic.json (the two unsourced details), re-exported script.md so it matches the final deck, deleted script.humanized.md and topic.json.bak. Rebuilt without --draft: clean.

## Step 9 — Review round 3 (final)
Same review command → 20 frames; one look warning: cinema·2 no-highlight (kept, see round 2). Contact sheet and compare sheets checked.
| Scene | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Total |
|---|---|---|---|---|---|---|---|---|
| cup | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 13 |
| plateau | 2 | 1 | 2 | 2 | 1 | 2 | 2 | 12 |
| review | 2 | 2 | 1 | 2 | 1 | 2 | 2 | 12 |
| sundial | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 13 |
| cinema | 2 | 2 | 1 | 2 | 1 | 2 | 2 | 12 |
| tomorrow | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 13 |
All pass (≥12/14, no 0). Remaining weaknesses: materials (line 5) are the soft spot everywhere — causeway blocks still read a little like slats, the sundial plate like plaster, cinema seats are rounded boxes; review lights have little directional light.

## Step 10 — Test
`node …/test.mjs deck.html` → all 6 scenes and 15 beats stepped, 5 transitions rendered, "Offline scene links, overview, notes, stepping and mute passed." Green: no console errors, no blank frames, no network requests.

## Step 11 — Bench
Skipped by instruction: the user opens `deck.html?bench` on the presenting laptop after hand-over and fixes/report slow rows then. Bench p95 ≤ 33 ms is therefore not yet verified. Heaviest scenes to watch: plateau (terrain + clouds + 3 causeways, 422 blocks) and review (2,601 lights + 2,601 additive pools).

## Hand-over
Deliverables in this folder: deck.html, topic.json (facts ledger = source list), storyboard.md, script.md, scenes/ (kitchen.js used twice, plateau.js, review.js, sundial.js, cinema.js), review/ (contact.png, compare-*.png, metrics.json).
Kept warning: cinema·2 "no-highlight" (intentional flat house light for the turn beat).
