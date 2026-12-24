# A whole deck, from the sentence to the picture

[`examples/bridges/`](../examples/bridges/) is a finished talk: "a 6-minute talk about bridges for nurses", seven scenes, nineteen beats, 22 sourced facts. Look at [its contact sheet](../examples/bridges/contact.jpg) first, then read this page, then open the scene that is closest to what you need. Build it with `node assets/fidelity/build.mjs examples/bridges/topic.json deck.html`.

Take the way of thinking and the technique. Leave the motifs: the build compares your scenes with these seven, too, and warns about copies.

## From the topic to one sentence

A bridge and a ward have nothing in common, so the first job was one sentence that needs both: *a small crack was seen, was even on film, and nothing happened until somebody said it out loud.* That is true of a bridge in Memphis and it is what a nurse does at handover. Every scene is a step of that sentence. Facts that were interesting and did not carry it (how long bridges are, how many there are) stayed out.

## Seven sentences, seven pictures

| Scene | The sentence | The picture everybody would make | The picture in the deck | Why it can be felt |
|---|---|---|---|---|
| `fog` | A bridge may move 27.7 feet to the side, and nothing is wrong. | A bridge with an arrow and a number. | From a walkway in dark fog, lamps still on, up through the clouds into the sun, then straight down on the lanes: the road slides away from a dashed line. | The way is drawn at the scale of the lanes, so everybody sees that it is two lanes wide. |
| `crack` (the peak) | A crack a tenth of an inch deep, in a place nobody could look into, killed 46 people. | A photo of a collapsed bridge. | The camera flies from an arm's length into the crack, stands on its floor as in a canyon, a human hair lies across the top like a tree trunk, the flashlight passes overhead and does not stop. Then the walls part over a black river with 46 lights. | The audience stands in the one place where the inspector never was. The hair gives the scale without a word. |
| `chain` | Every link was two bars. When one broke, the chain had nothing left. | A diagram of a suspension bridge with labels. | A flat print, five links wide, that leaves the frame on both sides. The second bar comes out from behind the first; one tears, the other only slips off, and the road falls into the river piece by piece. | The machine really does what the sentence says. |
| `film` | Five hours of film, less than one second shows the crack. | A bar for five hours and a thin line for one second. | Three strips under a magnifier, then the camera rises: 18,000 pictures, one for every second, glow on a table in a dark hall. All lights go out but one, and the magnifier slides over it. | The room was told to look for it and could not find it either. |
| `call` | "We need to get people off the bridge immediately." | The quote in quotation marks on a photo. | The words are black on black. Yellow light runs along the lines at the speed of the voice. Then one word on red, said again syllable by syllable, as large as the frame allows. | One reads it exactly as fast as it was said. |
| `stopped` | They closed the bridge, and it is still standing. | A road closed sign. | Close behind the last cars when the brake lights go on; then the camera rises off the road until both arches and the empty lanes are in the frame. Then the whole bridge at sunrise. | After five scenes of parts the thing itself is there, and nothing falls. |
| `charts` | In 54 of 64 patients the warning was already in the chart. | Ten little figures, eight of them red. | One page by flashlight, then all 64 on the desk; 54 light up with a marked line. Then down to two empty lines of the first page, and the closing question is written there by hand. | A share made of the sheets this audience writes on. The number can be counted, and the talk ends on the line where the nurse would write. |

## What the seven have in common

1. **The picture comes out of a property of the fact.** A length is drawn beside something whose size everybody knows (lanes, a hair). An amount is there in full (18,000 pictures, 64 pages, 46 lights). A quote takes its own time. No scene shows a number as the height of something.
2. **One object goes through the whole talk and changes its meaning.** The yellow flashlight is a scan in `crack`, a flat drawing in `chain`, only its light in `call`, a scan again in `charts`. In the first scene it passes the crack, in the last it stops at the line. Write that sentence down before you build anything (`story.callback`).
3. **No two neighbours are made the same way.** Dark fog, black steel, blue print, a table that glows in a dark hall, yellow type, red dusk, a dim desk. Three traced worlds, two flat scenes, two with library objects and paper.
4. **One thing happens per beat, and it is a verb:** slides, lights up, tears, goes out, stops. Then the picture stands and the presenter talks.
5. **The first beat of a scene is already an event.** The flashlight comes on, the second bar appears, the last sheet shrinks onto the table. A scene that starts with a finished picture feels like a slide.
6. **A scene changes its size.** Hand to hall, road to river, desk to one line of a page. Beats that show the same thing from the same distance were the weakest ones in the first version (see below).
7. **The last line stands in the picture, not over it.** The question of the talk is handwriting on the chart. If a sentence has a place in the world of the scene, put it there and leave the caption empty.
8. **The headline waits for the picture.** `say` holds it back until the camera has arrived (.38 to .72 in the big moves). While the camera flies, nothing is on screen that could be crossed.
9. **The cuts carry something:** the blue sheet folds up out of the dark river, the black sheet with the flashlight shrinks into one of the 18,000 pictures, the red of the word becomes the red of the brake lights.

## How each one is built

| Scene | Technique | Where to look in the file |
|---|---|---|
| `fog` | `kit.world` in metres. Fog with a surface: thick below, thin above, lit from the sun's side; cables and hangers as exact lines that keep a minimum width in pixels, so they do not flicker far away. | `map`, `cableY`, the fog in `light` |
| `crack` | One `kit.world` with two sizes: outside in decimetres, inside in hundredths. `uGap` opens the walls. The cut between the sizes sits in the moment when the picture is all steel. The light that falls into the crack is one function; the walls, the dust and the splinters in the air all call it. | `beam`, `uMacro`, `update` |
| `chain` | `F.shader`: the links are distance fields, both halves turn about their own anchor and fall with gravity; the road hangs from them. | `bar`, `OFF`, `update` |
| `film` | One plane with `kit.shader`. Every picture is drawn from its number (`shot(uv, f)`), so 18,000 cost as much as one. The lens is in the shader; the ring and the handle are a scanned magnifier. The table glows by itself: outside its edge the same shader draws the floor of the hall and the light that spills on it. | `shot`, `uLens`, `uHall` |
| `call` | `kit.type` in black on `F.shader` in black; only the light moves. | `uHead`, `LINES` |
| `stopped` | `kit.world` for the bridge, the river, both banks and the sky, library cars on the road; every pair of brake lights also lights the asphalt. | `uCars`, the block `if(uDawn<.5)` |
| `charts` | `kit.prints` for the pages, `kit.lamps` for the light of the scanned flashlight, `apply` marks 54 pages. The page is drawn with real entries, and the light stays so weak that they can be read. The question is two strips of the same paper whose geometry is drawn from left to right. | `page`, `sheets.apply`, `asks` |

## The second version

Two critics graded the first version without knowing what it was. Both named the same seven frames, and every one was weak for a reason that comes back in other decks:

| First version | Why it was weak | Now |
|---|---|---|
| White fog, dark letters, a cable through the last word. | Fog that is white everywhere has no light in it, and nothing to break through. | Dark fog with lamps, the bright sky is saved for the next beat, the camera turned until the cables left the headline. |
| The walls of the crack looked like sandstone. | Matte and warm: steel was only a word in the storyboard. | Bare metal hardly scatters light. A face is bright where it mirrors the opening and nearly black beside it; rust stays at the lips. |
| The chain hung at the lower edge, the rest was empty blue. | The event had left the frame. | The gap stands in the middle, the road falls and stays lying in the river; moon, hills and water are printed in dots and lines. |
| 18,000 pictures as a striped slab on grey. | No place, no light, no size. | The table is the only light in a dark hall. |
| One word pulled wide to fit the frame. | Stretched letters look like a mistake. | The word is broken into two lines in its own proportions. |
| Brake lights far away, then another bridge. | Beat 1 showed half of what beat 2 is about. | It starts close to the cars and ends on the whole bridge. |
| Page, 64 pages, the same page again. | Beats 1 and 3 were the same picture. | Beat 3 goes four times closer, onto the empty lines. |

## What had to be repaired, and what found it

| Fault | Found by |
|---|---|
| The pickups drove backwards, the far tower went on below the water, the bridge ended in mid-air before the bank, hangers were cut off half way up. | Looking at one frame of every beat at 1920 × 1080. At the size of the contact sheet nobody saw it, neither did two critics. |
| Bands in the clouds. | The same. The steps of the fog grew with the distance and the dice only covered the first one: `x = X + step * j; X += step`. |
| The light washed out the one line on the page that the scene is about. | The same. |
| Some of the 46 lights stood outside the frame, and 53 pages were lit instead of 54. | Counting. If the number is the claim, count it in the finished frame. |
| Long zooms lost their target on the way. | `--strips`: at 45 % of the beat the picture was an empty field. `kit.shots` with `log: true` now keeps it in the frame. |
| Headlines started while bright things still flew past behind them. | `--strips`, and `say` later. |
| A repair in beat 1 switched off the 46 lights in beat 3 (a `//` comment in the middle of a long line). | The contact sheet, by luck. `review.mjs` now names every beat that looks different from the last review and shows both in `before.png`. |
| "Two were cheaper than four", "as wide as your forearm": written from memory, in no source. | Reading every sentence of the notes against the opened pages. Notes state facts too. |
