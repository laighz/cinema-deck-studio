# Log: cinematic talk "how habits form" (cinema-deck skill)

## Step 0: Setup
- Read skill entry point `/Users/moritz/Documents/#code/cinema-deck/skill/cinema-deck/SKILL.md` and listed skill files.
- Command: `ls -R` in skill folder + `cat SKILL.md` -> ok. Task folder `evals/c-habits` was empty.
- Read `references/research.md` (intake rules) and the Length section of `references/storyline.md`.

## Step 1: Intake
- Request "Make a cinematic talk about how habits form." answers none of audience, length, thesis. No must-use material mentioned.
- Decision: ask three questions (audience/setting, length, thesis/action), each with a default, per research.md. Skipped "must-use material" (limit of three; less likely to change the deck).
- Wrote `questions.md`. Waiting for user answers before research.

## Step 1 (cont.): Intake answers
- Audience: curious adults at a public evening talk, no psychology background (default accepted).
- Length: about 6 minutes.
- Thesis/action: habits form through repetition in a stable context, not willpower; pick one tiny action, tie it to the same cue daily. Do NOT promise "two months": state what research found, with the range.
- No must-use material. Bench step: user will open `deck.html?bench` themselves after handover; skip running it.

## Step 1b: Reading the skill references (before research/design)
- Read: references/storyline.md, recipes.md, custom-scenes.md, fidelity.md, writing.md, creative-direction.md, choreography.md, frames.jpg (look target).
- Read code: assets/fidelity/example-new.json, example-qualitative.json, scenes/exhibit.js, summit.js, valley.js, kit.mjs (whole), build.mjs, custom.mjs, facts.mjs, story.mjs, lint.mjs, runtime.mjs (sound bed part).

## Step 2: Research (all checked 2026-11-29)
Searches (WebSearch): Lally 2010 habit formation 66 days; Neal et al. 2011 popcorn; Wood, Quinn & Kashy 2002 diary; Singh et al. 2024 review; Verplanken & Roy 2016; Gollwitzer & Sheeran 2006.

Sources opened:
1. https://dornsife.usc.edu/wendy-wood/wp-content/uploads/sites/183/2023/10/Wood.Quinn_.Kashy_.2002_Habits_in_everyday_life.pdf
   - WebFetch returned raw PDF bytes (saved to tool-results). No pdftotext/pypdf installed, so I wrote a small zlib/Tj text extractor in the scratchpad (`tools/pdftext.py`, run with `python3 -I`) and searched the extracted text.
   - Found: "between a third and a half of all behaviors listed were classified as habits ... This estimate was greater in Study 2 (43%) than in Study 1 (35%)"; "participants' thoughts wandered from their behavior during habit performance about 50%-60% of the time"; method: watch alarm each hour.
2. https://dornsife.usc.edu/wendy-wood/wp-content/uploads/sites/183/2023/10/neal.wood_.wu_.kurlander.2011.the_pull_of_the_past.pdf (same extraction route)
   - Abstract: habitual popcorn eaters at a cinema "ate equal amounts of stale and fresh popcorn"; only "when currently in the context associated with past performance (i.e., a cinema; Study 1)". Stale = "popped 7 days before the session". Cinema n=98, meeting room n=60 (music videos).
3. https://core.ac.uk/download/70653523.pdf (Lally 2010 full text) -> HTTP 403. https://onlinelibrary.wiley.com/doi/10.1002/ejsp.674 -> 403. https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit -> 403. https://openresearch.surrey.ac.uk/esploro/outputs/99783513802346 -> opened, metadata only, no abstract. Europe PMC REST search for the DOI -> no record. bjgp.org Gardner 2012 -> no body text; PMC3505409 -> browser check page; Europe PMC fullTextXML -> HTTP 500.
   - Decision: cite Lally's numbers through two sources I could open: Singh et al. 2024 (systematic review, PMC) and the BPS Research Digest summary.
4. https://pmc.ncbi.nlm.nih.gov/articles/PMC11641623/ (Singh, Murphy, Maher & Smith 2024, Healthcare): "the median time to reach 95% automaticity was 66 days (range: 18 to 254 days)"; abstract "59-66 days (median) and 106-154 days (means), with substantial individual variability (4-335 days)".
5. https://bps.org.uk/research-digest/how-form-habit (Jarrett, 2010): 96 undergrads, 84 days; "a single missed day had little impact on later automaticity gains"; about half had not reached habit level after 84 days. Note: BPS calls 66 days the "average"; the review says median. I use "median" (review quotes the paper).
6. https://pure.ulster.ac.uk/en/publications/empowering-interventions-to-promote-sustainable-lifestyles-testin/ (Verplanken & Roy 2016): 800 participants; "the intervention was more effective among recently relocated participants"; window of opportunity "three months after relocation".
7. https://kops.uni-konstanz.de/entities/publication/2e749bfb-8533-437c-8203-7e788c910c5f (Gollwitzer & Sheeran 2006): "Findings from 94 independent tests ... medium-to-large magnitude (d= .65) on goal attainment."
- User constraint honoured: no "two months" promise; the deck shows median 66 days with the 18-254 range, and the review's 4-335.

## Step 3: Storyline
- Wrote the `story` block in topic.json: thesis (habits form when one small action repeats in the same place until the place starts it), audience, 6 min, action, arc (hook cup.1, shock trails.2, why trails.3, escalation popcorn.2/popcorn.3/path.2/path.3, turn snow.2, act table.3), callback = the coffee ring (plant cup.2, return table.3).
- Decision: visual unit across the deck = "a track worn by repetition" (ring, light routes, footpath, footprints).

## Step 4: Storyboard
- Wrote storyboard.md (17 beats, 6 scenes) with the three checks at the bottom.

## Step 5: Scene design (custom scenes with ctx.kit)
- Recipes used: 8 (one object repeated) for cup/table; 6 (one vs many, night field) adapted for trails; 3/4 (exhibit/cutaway hall) adapted for the cinema; 5 + 7 (ride along a chain / same place twice) for path + snow.
- Modules: scenes/cup.js (modes first/return), scenes/trails.js, scenes/popcorn.js, scenes/path.js (modes grass/snow). No reference scene's fixed picture says these claims, so none reused.
- Iterated with temporary dev topics (_dev.json, _dev2.json, _dev3.json in the task folder, removed at the end) and `node <skill>/assets/fidelity/build.mjs _devN.json _devN.html --draft` + `node <skill>/assets/fidelity/review.mjs _devN.html <scratchpad>/revN` -> all builds OK.
  - cup: first render was washed out (window light covered the whole table) and the rings were an orange disc. Fixes: smaller window panes, light from behind-right, darker outside the light patch, thin ring lines with almost no fill, glass with depth write and a custom water shader, handle turned to profile.
  - trails: camera started inside a forest and ended above the clouds; reframed, clouds raised to 720.
  - popcorn: screen behind the caption and overexposed; boxes moved to the left seat block, screen dimmed, beam brighter, lit room fog darker.
  - path: ribbon invisible -> it was back-face culled (winding); fixed with DoubleSide and lifted .32 above the terrain. Grass tufts (cones) looked like tiny pine trees -> removed. Sun moved to the side for modelling. Snow: brown plots came from hard-coded crop colour -> used terrain share=1 with a snow share tint so all fields are snow.
- Session was interrupted by a usage limit here; resumed.
- Snow footprints invisible: debugged with a solid-red shader; the camera was 0.5 m above the terrain (absolute y). Fix: camera heights relative to `land.heightAt`, bigger prints, steeper look so the dark-ink caption sits on snow.

## Step 6: Captions and notes
- Captions written by writing.md rules in topic.json (one fact per beat, figure beats for 43 %, 7 days, 66 days, 3 months, 94 tests; illustration beats say so in the source line).

## Step 7: Build
- `node <skill>/assets/fidelity/build.mjs topic.json deck.html` -> OK, two warnings: facts wood-s1 and lally-example only in notes.
- Decision: show both in source lines (trails.2 "Study 1: 35 %", path.1 "e.g. 50 sit-ups after morning coffee", which also echoes the cup). Rebuilt -> clean, no warnings (6 scenes, 1,996,170 bytes).
- Removed temporary _dev*.json/_dev*.html files.

## Step 8: Humanize
- `node <skill>/assets/fidelity/script.mjs export topic.json script.md` -> OK.
- Ran the `humanize` skill (refactor mode) on script.md: `scan_text.py script.md` -> density low (3 weak triads). Point edits only: cut an announcement phrase ("Here's the part that..."), a not-X-but-Y pair ("The habit wasn't in their heads. It was in the cinema"), a pseudo-cleft ("What wears it in is..."), an empty weight opener ("One more finding that matters in real life"), and an invented quantity ("new footprints count double", not sourced). Result in script.humanized.md; rescan -> 0 findings.
- `script.mjs import script.humanized.md topic.json` -> "Imported 6 changed text field(s)" (backup topic.json.bak). Re-exported script.md so it matches topic.json. Rebuilt deck.html -> clean.

## Step 9: Review
- Command as written in SKILL.md: `node <skill>/assets/fidelity/review.mjs deck.html review/ --compare 'all=<skill>/references/targets'` -> frames rendered, then crashed in the compare sheet: `page.screenshot: Protocol error (Page.captureScreenshot): Unable to capture screenshot`. Cause: the targets folder holds 48 images, so the "all" sheet is about 48 rows (~18,000 px) per scene, too tall for a full-page capture. Did not modify the skill.
- Workaround: per-scene compares with the look targets that recipes.md names for each recipe:
  `review.mjs deck.html review/ --compare "cup=<T>/aim-*.jpg" --compare "table=<T>/aim-*.jpg" --compare "trails=<T>/swarm-*.jpg" --compare "popcorn=<T>/selectall-*.jpg" --compare "path=<T>/futures-*.jpg" --compare "snow=<T>/lamp-*.jpg"` -> OK, 22 frames.
- Round 1 scores (rubric lines 1-7): cup 13, trails 12, popcorn 12, path 11, snow 9 (dark-ink caption over dark trees, footprints barely visible, veil), table 13.
- Fixes, lowest first: snow switched to the gold palette with greyer snow, higher key, contrast; bigger footprints; camera set so the caption sits over the tree line. Path: key raised to 22 deg, post contrast 1.2. Popcorn beat 3 reframed so both boxes and both labels are in frame.
- Round 2 scores: cup 13 (1/2/2/2/2/2/2), trails 12 (2/2/1/2/1/2/2), popcorn 13 (2/2/2/2/2/2/1), path 12 (2/2/1/2/1/2/2), snow 12 (2/1/2/2/1/2/2), table 13 (2/2/2/2/2/2/1). All pass (>=12, no 0).
- Look warning kept: path beat 3 "flat / no-highlight" (high aerial over mid-tone meadow at midday light). Kept on purpose: the frame's job is to show the whole path with its three posts, and pushing exposure washes out the labels; the dark pines give the darks.

## Step 10: Test
- `node <skill>/assets/fidelity/test.mjs deck.html` -> passed: every scene and beat, all cuts, "Offline scene links, overview, notes, stepping and mute passed." No console errors, no network requests.

## Step 11: Bench
- Skipped by the user's instruction: the user will open deck.html?bench on the presenting laptop after handover.

## Cleanup
- Removed topic.json.bak (backup written by script import). Kept script.md (current export) and script.humanized.md (humanize output that was imported).
