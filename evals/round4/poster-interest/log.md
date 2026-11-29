# Log: compound interest poster deck

Skill: /Users/moritz/Documents/#code/cinema-deck/skill/cinema-deck (SKILL.md workflow, steps 1-10; bench skipped as instructed)

## Step 0: read the skill
Read SKILL.md, references/research.md, storyline.md, inspiration.md, recipes.md, custom-scenes.md, writing.md, fidelity.md, creative-direction.md, choreography.md, assets/fidelity/scenes/poster.js, example-new.json, the `flat` section of kit.mjs.
- Doc note: recipes.md and custom-scenes.md say "Three recipes have a working template (exhibit|summit|valley)", but `new-scene.mjs` also offers `poster`, and the template table lists four.

## Step 1: intake (no questions, user asked for none)
Assumptions:
- Audience: first-semester university students, lecture hall, no finance background; they know percentages.
- Length: about 2 minutes, 3 scenes, 3 beats each (9 beats).
- Thesis / idea to repeat: compound interest pays interest on earlier interest, so time matters more than the amount; the same mechanism works against you on debt.
- Action: divide 72 by any rate you see (savings account, card, loan) to get the years it takes to double.
- Look: flat print posters (kit.flat, recipe 9 "poster chain"), no 3D.
- Language: English. Example rate 7 % a year is an illustration, not a forecast or advice.

## Step 2: research (web, every source opened)
- WebSearch "investor.gov rule of 72 compound interest": investor.gov glossary and calculator pages returned HTTP 403 on WebFetch, so not cited.
- OPENED https://makecentsmakesense.nebraska.gov/node/806 (Nebraska Department of Banking and Finance, 2025): "Take 72 and divide it by the annual interest rate (or return) you expect on your investment." -> fact `rule-72`.
- OPENED https://www.consumerfinance.gov/ask-cfpb/what-is-compound-interest-en-1683/ (CFPB): "Compound interest is when you earn interest on the money you've saved and on the interest you earn along the way." -> fact `compound-def` (qualitative).
- OPENED https://www.federalreserve.gov/releases/g19/current/ (Federal Reserve G.19, release 6 Nov 2026): Terms of credit, Credit card plans, All accounts: 2025 = 21.22 % (2026 Q3p 21.19). Used the full-year 2025 value -> fact `card-rate`. Scope: US commercial banks, stated APR averaged across all accounts.
- Derived/illustration (computed in node): 100 * 1.07^40 = 1497.45; 1.07^30 * 100 = 761.23; simple interest 40 * 7 = 280; interest on interest 1497.45 - 380 = 1117.45; last 10 years add 736.22, first 30 add 661.23; 72/7 = 10.3; 72/21.22 = 3.39.
- Check: shock (€1,497, illustration), escalation (rule of 72, last-10-years, late start), turn (card rate 21.2 %) all have ledger entries.

## Step 5 (done early, before scene design): design research for flat posters
1. https://en.wikipedia.org/wiki/Isotype_(picture_language) - Neurath/Isotype: larger quantities shown by "a greater number of the same-sized pictogram", flat, no perspective. Rule taken: money is counted in same-size €100 units (coins / squares), never one scaled-up shape; doublings are shown as 1, 2, 4, 8, 16 identical coins.
2. https://news.abstractfonts.com/fontsinuse/der-film-exhibition-poster-and-catalog - Müller-Brockmann "Der Film" (1960): one typographic band repeated at several positions/sharpness suggests motion on a strict grid. Rule taken: time is a repeated row on a grid (40 year ticks, 4 brackets of 10), motion is suggested by repetition, not by perspective.
3. https://www.bauhaus.de/en/discover/article/statement-with-a-message-part-4 - Bauhaus museum posters (Bayer 1968, Allner 1979, L2M3 2014): basic shapes and few colours, the central exhibit dominates, information sits on a neutral area. Rule taken: one hero shape per sheet, two or three palette colours plus ink, caption on a calm field area, red is reserved for "your €100" (the callback coin) and later for debt.
(Also tried https://www.bauhaus.de/en/beitraege/poster: 404; eguide.ch redirected to the guide home page, not used.)

## Steps 3-6: storyline, storyboard, scenes, captions
- `story` block written in topic.json (thesis, audience, 2 min, action, arc hook seed.1 → shock seed.2 → why seed.3 → escalation doubling.1-3 → turn debt.1 → act debt.3; callback = one red €100 coin, planted seed.1, returns debt.3).
- storyboard.md written; end-frame column read alone tells the argument (checked).
- Recipe 9 (poster chain, kit.flat). Three new scene modules written from scratch on the poster grammar: scenes/seed.js (bauhaus), scenes/doubling.js (swiss), scenes/debt.js (night). Each: 3 sheets, sheet n+1 printed as a card in sheet n, F.zoom flies in per beat; hero rectangles declared with kit.hero; heroes kept below/right of the top-left caption block.
- Captions: 9 beats, each under 12 words, one fact each, all with notes. Illustration beats say "Illustration" in the source line.
- Found while writing: `d.rect(..., null, { outline })` would fill with the previous fillStyle (fill(null) keeps the old colour), so outline-only rects need a fill colour. Not documented.
- Sound names are not listed in any reference; found them by grepping source.html (click, creak, delete, domino, drip, paper, pop, select, snap, splash, thud, tick, type, whoosh; templates also use bell, shimmer, rise).

## Step 7: build
- `node .../assets/fidelity/build.mjs topic.json deck.html` → "deck.html (3 scenes, 9 beats, about 2.0 min, 1982737 bytes)". No warnings, no errors, first try.

## Step 8: humanize
- `script.mjs export topic.json script.md` → wrote script.md.
- Ran the humanize skill (refactor mode): `scan_text.py script.md` → "Muster: stark 0, schwach 0, Dichte 0.00 ... Stufe: niedrig". Light touch: 4 note edits (removed "never" absolute, a poster-like closing line, "You don't need a calculator for this", "Nobody paid anything in"). Output script.humanized.md (humanize writes NAME.humanized.EXT by default; cinema-deck docs assume script.md is edited in place).
- `script.mjs import script.humanized.md topic.json` → "Imported 4 changed text field(s) ... (previous version: topic.json.bak)".
- Rebuild → "deck.html (3 scenes, 9 beats, about 2.1 min, 1982755 bytes)", no warnings.

## Step 9: review (3 rounds)
Command each round: `node .../review.mjs deck.html review/ --compare 'all=<skill>/references/targets'` (~8 s). Rubric lines 3 (light direction) and 5 (materials) are written for 3D; for posters I scored 3 as "real darks next to highlights" and 5 as "print/paper texture, brush, outlines".

Round 1 (output: "look: doubling · beat 1: exposure: mean luminance outside 0.03-0.85")
| Scene | World | Hero | Light/darks | Palette | Materials | Camera | Caption | Total |
|---|---|---|---|---|---|---|---|---|
| seed | 2 | 1 (counter "€1 ,497" clipped at right edge, odd gap from tabular digits) | 1 | 2 | 2 | 2 | 2 | 12 |
| doubling | 2 | 2 | 1 (exposure warning, all-white sheet) | 2 | 2 | 2 | 2 | 13 |
| debt | 2 | 1 (debt.2 stacks small in squint) | 2 | 2 | 1 | 2 | 1 (debt.2 auto-filled source line repeats both sources twice; "÷" touches the answer box) | 11 |
Fixes: counter smaller and set as static text at the end; ink ground band under the doubling timeline; bigger debt stacks; explicit source line on debt.2; moved the "your rate" box; seed.1 sparse next to loop-* targets → added a ring of 40 year marks around the coin and fanned cards behind the slot.

Round 2: no look warnings. New problem: the year ring on seed.1 overlapped the source line. Fixed by smaller coin/ring; "your rate" box too dim in the end frame (blink) → raised its minimum.
| Scene | W | H | L | P | M | C | Cap | Total |
|---|---|---|---|---|---|---|---|---|
| seed | 2 | 2 | 1 | 2 | 2 | 2 | 1 (ring over source line) | 12 |
| doubling | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 14 |
| debt | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 13 |

Round 3 (final): no look warnings; card preview on seed.1 showed "€1 OO" (counter at 0) → static "100" text.
| Scene | W | H | L | P | M | C | Cap | Total |
|---|---|---|---|---|---|---|---|---|
| seed | 2 | 2 | 1 (pink/mint sheets have no real darks) | 2 | 2 | 2 | 2 | 13 |
| doubling | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 14 |
| debt | 2 | 2 | 2 | 2 | 1 (dark sheets are flat colour, little paper texture visible) | 2 | 2 | 13 |
All scenes pass (≥12, no 0).

## Step 10: test
`node .../test.mjs deck.html` → per-scene beats, "slam into doubling", "line into debt", "Offline scene links, overview, notes, stepping and mute passed." Green.

## Step 11: bench skipped (as instructed).

## Deck-level check
Build clean without --draft (no warnings at all), no reference-trace warning, test green, callback planted seed.1 / returned debt.3, notes on all 9 beats, ~2.1 min.
