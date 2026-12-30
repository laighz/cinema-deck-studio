# The rebuild test

Question: does a script hold everything a picture needs? An observer writes down a scene of the reference. A builder who has never seen the reference, its source or our analyses gets only that text and the skill. Then both films are laid side by side. Whatever differs is either missing in the text, ignored by the builder, or impossible with the kit.

The builder is the smaller model on purpose. A stronger one fills gaps by itself and hides them. Every round starts with a new builder. The rebuilds are test material, they stay in `out/rebuild/` and never go into a deck.

## Rounds

| Round | Scene | Result |
|---|---|---|
| 1 | boat, futures | Right things in the right order. Hull brown instead of white, chain three times too thick, flat sea, the bare tree a stump with five arms, ceiling a white grid behind the words |
| 2 | boat, futures | Sizes and lens right. Tree lost before a bright background, mountains as cones, houses as a carpet, sea green like bottle glass |
| 3 | boat, futures | Composition, timing, both halves of the split world and the underwater picture stand. Left over: see below |
| 5 | futures, the stronger model | The text of round 3 word for word, one builder, one attempt. Two new critics: in all three moments the **original** looks cheaper, slightly. See below |
| 4 | lamp, never used before | First attempt, one builder, thirteen minutes: lantern, stones, sheet, labels, the rise over 52,000 lamps and the morning in the valley stand where the reference has them, at the same second |

## The proof: a scene nobody had used before

The script of `lamp` was written last, after the rules were fixed. One builder, the smaller model, got the text and the skill, built once and was not corrected.

![original and rebuild, six moments](rebuild/night.jpg)

Which rules helped here, and which did not:

- **Two colours for every thing (1), numbers that fit the lens (2), a picture filled by its rows (3): yes.** Beats 1 and 2 lie almost congruent on the original, and nothing was guessed about what stands behind the lantern.
- **A crest as a line (4): yes.** Walls, ridge and four arches one behind the other stand at the right places. What the line does not carry is the surface: the rock came out striped and hard.
- **Many of one kind need four things (5): half.** Towns, river and roads are there. But the text called the lamps "never closer than 14 m to each other" and at the same time "67 within 20 m". The builder believed the first number and left the cloud round the lantern out. It was a reading mistake of the observer: the 14 m belong to the lantern.
- **Look at a model alone (6): not needed**, the text named the library models. **The line break (7): yes**, no caption broke in another place.

Two faults were faults of the text, and both had passed the checker: an amount that contradicts itself in words, and a glow whose reach was understated by half ("for 60 cm" instead of a curve down to black at 2 m). Rule 8 comes from the second one.

## What two strangers say

Two critics, the smaller model, each saw nine pairs: the same second of the original and of the rebuild, sides mixed by a coin, for the second critic swapped. They did not know what the pictures were or that one side was built from a text. The question was: which side looks cheaper, and what decides it?

![above the original, below the rebuild, nine moments](rebuild/verdict.jpg)

| Moment | Critic 1 | Critic 2 | What decided it |
|---|---|---|---|
| boat, beat 1 | cannot tell | **the original** looks cheaper, slightly | better water there, better paper here: "clearly paper", the original's hull "like thin plastic" |
| boat, beat 2 | rebuild, clearly | rebuild, clearly | the weed "flat black blades", the anchor "a flat black stick figure", the waterline a drawn double stripe |
| boat, beat 3 | rebuild, clearly | rebuild, clearly | "one brown sheet": no swell, no second colour in the water |
| futures, beat 1 | rebuild, clearly | rebuild, clearly | houses "like stickers" on a smooth hill, pale mountains |
| futures, beat 2 | rebuild, clearly | rebuild, clearly | thin tree without a trunk base; the same hill |
| futures, beat 3 | rebuild, by far | rebuild, by far | round crowns "like lollipops", glare that bleaches sky and mountains |
| lamp, beat 1 | **the original**, slightly | **the original**, slightly | the rebuild has the better lantern and the sharper stones, the original the better haze |
| lamp, beat 2 | rebuild, slightly | cannot tell | atmosphere there, clear drawing here |
| lamp, beat 3 | rebuild, clearly | rebuild, clearly | striped bands with hard edges instead of worn rock |

**Three of nine moments are on a par or better, six are not.** No critic complained about a wrong thing, a wrong place or a wrong moment: what a script can say with numbers arrived. All six complaints are about **the surface of things that fill a large area** (rock, hill, sea, wood). A script names their size, place and two colours. How such a surface breaks the light is work with the running picture.

The first idea was "too little detail", and it was wrong. Measured in the boxes of the frame tables (small, middle and coarse contrast against the mean of the neighbourhood, original = 1):

| Surface | Small | Middle | Coarse | Critics |
|---|---|---|---|---|
| crown, lawn, lake (futures, beat 3) | .50, .53, .54 | .63, .58, .62 | .78, .60, .68 | rebuild cheaper, by far |
| sea bed (boat, beat 2) | 1.02 | .93 | .88 | rebuild cheaper, clearly |
| third arch, great gate (lamp, beat 3) | 1.39, 1.42 | 1.22, 1.33 | 1.22, 1.27 | rebuild cheaper, clearly |
| ground with grass (lamp, beat 1) | 1.23 | 1.13 | 1.25 | rebuild better, slightly |

Half as much, as much and more: all three can look cheap. So there is no check for the amount of detail in the build, it would have praised the striped rock. What the complaints share is order: the same house in rows, balls of one size, stripes with an edge, one double line along the shore. Two things in the valley were faults of the kit and not of the text, and they are repaired:

- **The lawn was bare in front.** `kit.grass` looked for the nearest ground in the middle of the picture only. The hill rises to the left, so the ground in the left corner was nearer than that, and the blades began a metre too late. Every scene with grass on a slope had this strip.

![left the bare corner, right the same second after the repair](rebuild/lawn.jpg)

- **The sky was bleached.** A painted world got a glare of .42 on top of a sky that already glows round the sun. Measured along a line from the sun to the edge, the sky alone is as bright as the target; the default is .15 now.

## The same text, the stronger model

The smaller model had failed at the valley three times, always at the large surfaces. So the stronger model got the same script, word for word, and no hint about what had gone wrong with the places or the sizes. It was told which surfaces to look at enlarged.

![left the original, middle the stronger model, right the smaller model](rebuild/valley.jpg)

| Moment | Critic 3 | Critic 4 | What decided it |
|---|---|---|---|
| futures, beat 1 | **the original**, slightly | **the original**, slightly | the town of the original is "plain whitish cubes", here it has roofs and colours; its tree has "thin uniform line branches", here bark and twigs |
| futures, beat 2 | **the original**, slightly | **the original**, slightly | the same, and "a perspective grid with a light well that frames the headline" |
| futures, beat 3 | **the original**, slightly | **the original**, slightly | the crown of the original is "an even spray of small dots", here "leaf masses, depth and a golden backlit edge" |

Both named the same weakness of the rebuild in every pair: **mountains and clouds are clearly better in the original**, the rebuilt snow walls look "like dripping icicles". The observer sees it the same way, and would still choose the original: its town is calmer, its water deeper, its light softer and more of one piece. (The critics saw the state twelve minutes before the hand-over; the last touches changed the frames by 0.5 to 3 of 255 levels on average.) "Slightly" from two critics is no proof that the rebuild is better. It does prove what the test asked: nobody can tell it any more by its being cheaper.

What follows:

- **The script was enough, the hand was not.** From one text came a scene that lost "by far" and one that did not lose. Scenes go to the stronger model; the smaller one stays the test for the text, because it shows every gap.
- **The strong builder still found faults in the text.** Its list names twelve places where plan, box and words do not fit, most of them by 5 to 9 % of the picture. The checker lets up to 12 % pass. When two numbers disagree, the box in the frame table wins; that is a rule now.
- **What the kit could not do** and what became of it: 14,000 slabs from `kit.field` (6 million triangles; large fields take a slim box now), a path of 30 cm (its rim frayed by 29 cm, repaired), leaves near the lens (`kit.crown`), banks of cloud at given places (`kit.sky` takes `banks` now, and its clouds have a dark side), terraces finer than 60 cm in a terrain (open).

![the same tree and light: with the photographed leaves of the file (left) and with kit.crown (right)](rebuild/crown.jpg)

## Every scene, by the stronger model

The user asked for all thirteen. Each builder got one script, a copy of the skill without any picture of the reference, and the lesson of the valley and the sea: spend the rounds on the large surfaces. Two strangers judge each pair with the sides swapped.

| Scene | State | Cheaper side, critic 1 and 2 |
|---|---|---|
| futures | judged | the original in all three beats, slightly |
| boat | judged | the original in beats 1 and 2, the rebuild in beat 3 |
| lamp | judged | the original in all three beats: beat 1 slightly, beat 2 slightly and clearly, beat 3 clearly |
| tower | judged | the rebuild in all four beats: beat 1, 2 and 4 slightly, beat 3 clearly and slightly |
| dominoes | judged | beat 1 one vote each, slightly; beat 2 at second 7 the rebuild (clearly, slightly), at second 14 the original (slightly, clearly); beat 3 the original, clearly |
| swarm | judged | the original in beat 1 (slightly) and beat 3 (slightly and clearly), beats 2 and 4 one vote each, slightly |
| aim | judged | the original in all four beats: beats 1 and 2 clearly, beats 3 and 4 slightly |
| selectall | judged | the rebuild in beats 2 and 3, clearly; beat 1 was compared at the wrong moment and has no verdict (see below) |
| loop, calendar | stopped half way | |
| pile, office, questions | not started | |

The user stopped the test here (25 December 2026): eight of thirteen scenes are enough to know what a script carries and what it does not. The work goes on with one model scene of our own, [handoff/MODEL-SCENE.md](handoff/MODEL-SCENE.md).

**Two mistakes in the comparison, found on the way.** (1) The reference draws its rock with a fine dither. In a frame of 960 x 540 that became a coarse weave, and both critics called it a fault; it does not show in the recording from real hardware. Since then both sides are rendered at 1920 x 1080 and made smaller. The verdict on that beat stayed the same (painted stripes against beds that stand out). (2) With placeholder words the reference looked worse than it is: a caption ran across the paper, a chart had two lines, a label stuck in the corner. Those verdicts were thrown away. Since then the reference is shown untouched, with its own words, and the critics are told not to judge words.

### The tower

![left the original, right the rebuild](rebuild/tower.jpg)

What decided it, in the words of the critics: "the hard drop shadow on the headline looks like a default text effect" (both critics, beats 2 and 3), "a blurry, mushy noise field" for the clouds where the original has "distinct cloud shapes over blue ground", an Earth that is "darker and patchier", numbers without units. The first point is not the builder's: **the build itself gave every light caption a black rim.** It sat in all our decks. See `captionShadow` in the changelog.

### The dominoes

![left the original, right the rebuild](rebuild/dominoes.jpg)

The critics liked the detail of the rebuild: "panel seams and weathering, and dust at its base", "pitched roofs, tree clusters and varied tones" against "one repeated white box". They held the green balls of trees, the men in red suits and a label lost behind a chair against it.

My own eye disagrees with the critics here, and that is worth more than the count. The original is an architect's model: white card, thin numbers, one red, soft shade. The rebuild is a realistic scene with white blocks in it: concrete with stains, numbers as on a parking lot, trees like broccoli, men in coloured suits. Each part has more detail and the whole has no hand any more. The script says "an architect's model, white card" once, in its head, and then names materials and people row by row without it. **The style has to stand in the rows, not only in the head.** Two gaps in the text, both closed now: the typeface of the printed numbers (the checker asks for it), and what the people are made of.

### The swarm

![left the original, right the rebuild](rebuild/swarm.jpg)

Even. What the critics hold against the original is its glow: "bloom blows the middle distance into white mush". What they hold against the rebuild is order ("blocks repeat on a rigid grid with identical brightness") and one careless place: behind the counter the ground is switched off, with a straight edge at the right, "a hard-edged black box". The script asks for a calm place behind the words, and the builder cut one out. **A calm place is a thing of the picture (a valley in the shade, a dark sky, mist), never a mask.**

The haze over the field, lit by the sheets below it, is missing in the rebuild. The critics do not miss it. I do: it is the softness the user asked for.

### The aim

![left the original, right the rebuild](rebuild/aim.jpg)

Both critics call the original the cheaper side in all four beats: a "milky grey veil", a floor with "a ragged-edged pale patch which reads as a bug", thin pale rings. The patch is no fault of our software rendering, the recording from real hardware shows it too.

Read this with care. The user wants soft light and an airy room, and that is what the original has and the rebuild has not: measured, half of the original's frame is darker than #7a6c58, the rebuild's middle grey is a third darker. Critics reward contrast. The strokes of the rings are the builder's guess (10.5 mm, black) because the script did not say; the original has thin grey ones. Now it says so.

### The globe

![left the original, right the rebuild](rebuild/selectall.jpg)

The clearest defeat, and the scene with the best Earth: the builder took the public night map of NASA and solved the turn of the globe from three towns. Beat 1 does not count: the reference was filmed too early. In the untouched deck the seconds of the first beat run from the start of the cut, 3 s before the picture stands, so the white fields were not there yet, and the critics called them "decals pasted on the continents" in the rebuild. The recording shows the same fields.

Beats 2 and 3 count. The rebuild lost on two surfaces, and both stood wrong or half in the script:

| Critics | The script said | Measured in the original | Now it says |
|---|---|---|---|
| "a flat brown disc", "like a sticker" | a dark red ball, #6a3622 on the dark side, and #34140a in another place | dark: #6a4633 near the glare, #35180d, #1e0b07, at the rim #0d0502. The script's colour came from a small frame, 640 px wide, in which the fine mesh of the sheets had run into brown | the tone at four distances, and the share of lit gaps at each |
| "one regular white grid wrapped on a ball", "a UV texture" | four fifths of the disc, two colours | 64 % of the disc, neighbouring blocks from #8a9195 to #d6dadb | the share, and the spread between neighbours |

## Rules that came out of it

Rules 1 to 7 were a visible fault in one round and are gone in a later one. The pictures show the original, the rebuild before the rule and the rebuild after it. Rules 8 and 9 came out of the last rounds: the pictures above show the fault, the repair has not been built again.

**Rules 10 to 12 are new, from the swarm, the aim and the globe. No rebuild has tested them yet.**

**10. A thing lit from inside, or dark towards its edge, gets its tone at three or four distances.** Two colours make a disc of it. Measure them in a frame of full size: fine grids turn into another colour in a small one.

**11. Many equal things get the spread between neighbours and the share of holes.** "White sheets, four fifths" became graph paper on a ball. "From #8a9195 to #d6dadb, dark ones beside light ones, a third open" cannot.

**12. The calm place behind the words is a thing of the picture.** Name what makes it calm. A mask with an edge is a black box.

**1. Colours belong to a thing, one for the light side and one for the shade.** "White paper" was built as brown paper in the shade. Now every row of the frame table has two colours, and `script.mjs compare` measures them in the running scene.

![original, before, after](rebuild/colours.jpg)

**2. The numbers are checked against each other.** Lens, place, size and box in the picture were written by eye and did not fit together, so every builder believed another one of them. Now `script.mjs check` projects the plan through the lens and names every thing that would not stand where the frame table has it.

![original, before, after](rebuild/sums.jpg)

**3. Say what stands directly behind the hero, and in which colour.** The script described the tree and the glass case, not the dark wall behind them. The builder put the tree before bright haze and it was gone. Now the rows have to fill the whole picture, and the checker warns when the hero has the colour of its ground.

![original, before, after](rebuild/behind-the-hero.jpg)

**4. A crest is a line.** "Snow mountains, 7 to 24 m high" became a row of cones. Four to six points of the ridge became a mountain range.

![original, before, after](rebuild/crest.jpg)

**5. Many of one kind need four things:** the size of one, how they group, what stands between them, how much stays free. "390 houses on the slope" became a carpet. It is better now, not good: the groups are too regular and the wood between them too thin.

![original, before, after](rebuild/many.jpg)

**6. Name what a model must have, and look at it alone.** "A library tree without leaves" became a trunk with five fat arms. "It needs twigs; look at the wood alone in close-up" became a tree.

![original, before, after](rebuild/model.jpg)

**7. A wanted line break belongs to the caption.** Three builders out of three broke "Same beds, same / rain, half the water." The checker now knows the width of every letter, and ` / ` marks the break. Four sizes in our own scripts were wrong by a fifth to a half.

**8. Light in the air needs a curve, not a width.** Three to five colours with their distances from the lamp. "A soft glow, 60 cm" became a small ball in a black room, where the original is brown over half the picture.

**9. Say how far the detail goes.** The script said "rows of dots for windows", the original has plain blocks there, and two builders drew two different towns. Either is fine; the text has to decide it. The critics liked the painted houses with roofs better than the blocks.

## What the kit could not do

| Missing | Now |
|---|---|
| The camera table could only be built with one key per beat, so every builder wrote a camera of their own | `kit.track` takes the table row for row |
| A sea with a long swell, a trough in front of the lens, haze over far water | `swell`, `trough`, `mist` |
| Looking into the water from above: the sea under dark clouds was a black sheet | `through: true` shows bed, rocks and chain bent by the waves, the water shines in its own colour |
| Glitter was always a narrow column | `glitter`, `sparks` |
| A crown against the sun turned black | `airy` |
| The sun was a disc in the sky and lit nothing around it | `kit.glare`, on by default in painted worlds |

![the sea: original, rebuild of round 3, the same scene with the new water](rebuild/water.jpg)

![the tree: original, rebuild of round 3 with glare and airy crown](rebuild/tree.jpg)

### The sea, the same way

The sea was the other scene the smaller model had lost twice "clearly". The stronger model got today's script (its places are those of round 3, its wording is sharper) and the kit of the day, which draws water better than the kit of round 3 did. So this is not a clean comparison of two models: text, kit and hand all changed.

![left the original, middle the stronger model, right the smaller model](rebuild/boat-three.jpg)

| Moment | Critic 5 | Critic 6 | What decided it |
|---|---|---|---|
| boat, beat 1 | **the original**, slightly | **the original**, slightly | the hull of the original "like a plastic cutout", here "warm translucency, fold layers and lit edges"; the original has the better water and sky |
| boat, beat 2 | **the original**, clearly | **the original**, slightly | the sea bed of the original "murky, noisy", here "modelled, lit rocks, leafy plants, fine caustics" |
| boat, beat 3 | rebuild, slightly | rebuild, slightly | "a flat plane with a repeating ripple texture" and "monochrome sepia, like a filter"; the original "real swell with depth" |

Two things speak against reading too much into it. In beats 1 and 2 the frame of the original catches its headline half uncovered, and both critics held that against it. And six votes of one kind of critic are six votes.

Beat 3 lost for the reason it always lost: **a big swell and a second colour in the water**. The sum that remains over both large scenes: of twelve votes on the stronger model's frames ten call the original the cheaper one, two the rebuild. `lamp` was not given to the stronger model, so its third beat (the striped rock) stands as it was.

What the builder reported: the script says a tilt of 40° where its boxes give 27°; two horizons differ by 2.5 to 4 % of the height from what the camera gives; a caption ends .4 s after its beat. All of it lies under the tolerance of the checker. One fault of its own cost it 15 minutes: a patch on a shader searched for text the kit renames, the page threw at load, and `film.mjs` waited for a deck that would never be ready. The tools stop at the first page error now.

### With the page on how it is built (30 December 2026)

From here on a builder gets two texts: the script (what one sees) and the page how the scene is built (`skill/cinema-deck/references/built/`). First result: the posters of `loop`.

![left the original, right the rebuild: block, fan, ride](rebuild/loop.jpg)

| Moment | Critic 7 | Critic 8 | What decided it |
|---|---|---|---|
| block | **the original**, slightly | **the original**, slightly | the block stands upright there and "reads as a placeholder tile", here it is rolling |
| fan | **the original**, clearly | **the original**, clearly | no numbers on the fan |
| ride | **the original**, clearly | **the original**, night and day | "smeared mud", here every nested sheet reads |

Read it with care, all three pairs are tilted in favour of the rebuild: another moment of the roll in the first, a test deck without the labels in the second, a longer shutter in the third, which looks worse in a still and probably better in motion. What it does show: script and page together are enough for this scene, and nobody saw which one was the copy. Its builder still had to guess the inks of nine patterns, the size of their cells and which sheet throws which shadow. Such lists of single values belong into the script, not on the page of techniques.

![left the original, right the rebuild: flat poster, metal letters, chart, closing slide](rebuild/office-questions.jpg)

`office` and `questions` were only looked at by us, no blind critic saw them. The first row shows two different posters of the same series, the third two different charts, so they compare the hand and not the picture.

- **questions:** hardly to be told apart: one degree of tilt, dark ground, frame and shadow are the same. Its builder called the page "enough to build the scene in one go".
- **office:** type, frame, page numbers and quiet chart sit. The metal letters have a harder mirror and a dark seam, there they are satin and take their dark edge from the ground that shows through the outer 10 px. The clouds behind them are smoother than there.

What the three builders had to guess now stands as "Single values" at the end of `docs/original/loop.md`, `office.md` and `questions.md`. Answering their questions from the code also found mistakes in our own pages, the largest one: the ride through the posters peaks at 1.56 sheets a second, not at .78.

![left the original in a test deck, right the rebuild: calendar fan and last page, sky road twice](rebuild/calendar-pile.jpg)

`calendar` and `pile`, also looked at by us only. The test deck of the original shows its road without pictures, so a blind pair would have been tilted; the rebuild has pictures from our own example worlds on it.

- **calendar:** the fan stood at the first render, from the page and one map that keeps the angles: rays 11.6° apart, a column .248 larger than the one before. Months, frame, prints of whole years and the thick pile of pages at the end are there. Not as good: the puckers at the seams are long and furry, in the original they are short dents; the small end of the fan is crumpled like foil, there it folds in rings.
- **pile:** three rounds. One sky formula gives haze and mirror as well, so there is no line at the horizon, and the road runs out of the picture the same way. Its clouds are more streaked, its words smaller.

With these two all thirteen scenes have been rebuilt by somebody who had never seen them.

Their gap lists were answered from the code, the answers stand on the two pages and as "Single values" at the end of the two scripts. What explains the visible differences: the puckers are 6 or 7 per seam, 8 % long and a slope only (the rebuild had 15, as real height), and the crumpled end consists of two slow waves in paper coordinates, not of noise. One number in our script was wrong: 1 July has 25 times the area of 12 April, not 17.

## Open deviations

- **Boat.** In the stronger model's version: beat 3 has no real swell and one brown for sky and water, the strip of sea hides the hull in beat 2. In the smaller model's: the great wave behind the boat at second 3 of the last beat; a fountain of spray around the hull instead of a sheet to one side; no calm water and no bright edge where the hull meets the sea.
- **Lamp.** Stones with hard edges instead of round boulders; nothing out of focus; the cloud of lamps round the lantern too thin on the way up and the roads too even; rock striped instead of worn; the source line comes 5 s too late; after second 11 the flight stops, where the original flies on for ever.
- **Futures.** Snow walls like paper fins instead of a worn range; clouds without body; the houses stand too close and too even, where the original thins them out towards the right; the light is a little harder than in the original.

What the builder of `lamp` reported about the kit: `kit.lamps` throws no shadows, `kit.grass` cannot take places of its own together with lamps, `kit.world` draws no 52,000 points (they were a mesh of its own), falling cloud can only be painted, and `script.mjs compare` measures points of light that add up far too dark and calls moths of 4 cm missing.
