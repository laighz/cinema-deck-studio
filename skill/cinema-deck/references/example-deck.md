# A whole deck, from the sentence to the picture

[`examples/bridges/`](../examples/bridges/) is a finished talk: "a 6-minute talk about bridges for nurses", seven scenes, nineteen beats, 22 sourced facts. Look at [its contact sheet](../examples/bridges/contact.jpg) first, then read this page, then open the scene that is closest to what you need. Build it with `node assets/fidelity/build.mjs examples/bridges/topic.json deck.html`.

Take the way of thinking and the technique. Leave the motifs: the build compares your scenes with these seven, too, and warns about copies.

## From the topic to one sentence

A bridge and a ward have nothing in common, so the first job was one sentence that needs both: *a small crack was seen, was even on film, and nothing happened until somebody said it out loud.* That is true of a bridge in Memphis and it is what a nurse does at handover. Every scene is a step of that sentence. Facts that were interesting and did not carry it (how long bridges are, how many there are) stayed out.

## Seven sentences, seven pictures

| Scene | The sentence | The picture everybody would make | The picture in the deck | Why it can be felt |
|---|---|---|---|---|
| `fog` | A bridge may move 27.7 feet to the side, and nothing is wrong. | A bridge with an arrow and a number. | From a walkway in dark fog, lamps still on, up through the clouds into the sun, then the camera falls back into the white and comes out above the lanes: the road slides away from a dashed line. | The way is drawn at the scale of the lanes, so everybody sees that it is two lanes wide. |
| `crack` (the peak) | A crack a tenth of an inch deep, in a place nobody could look into, killed 46 people. | A photo of a collapsed bridge. | The camera flies from an arm's length through the slit beside the pin and lands on the bare steel inside the joint: pits, a crust of rust, and a crack that runs through them like a ravine, with a human hair across it like a fallen tree. The flashlight runs along it and goes on. Then the camera drops into the crack and the walls part over a black river with 46 lights in two rows, where the two lanes of the road went down. | The audience stands in the one place where the inspector never was. The hair gives the scale; one small word names it, because not everybody listens at that moment. |
| `chain` | Every link was two bars. When one broke, the chain had nothing left. | A diagram of a suspension bridge with labels. | A flat print, five links wide, that leaves the frame on both sides. The second bar comes out from behind the first; one tears, the other only slips off, and the road falls into the river piece by piece. The rule that came of it is drawn in the same night, close to one bar. | The machine really does what the sentence says. |
| `film` | Five hours of film, less than one second shows the crack. | A bar for five hours and a thin line for one second. | One strip glows in the dark and is pulled on, picture by picture. Then the camera steps back into an aisle and the light goes through rank after rank: 375 strips of 48 pictures hang from the ceiling to the floor, one picture for every second, and somebody stands in front of the lamp at the far end and looks. All lights go out but one, fourteen metres away, and a magnifier slides in front of it. | The room was told to look for it and could not find it either. |
| `call` | "We need to get people off the bridge immediately." | The quote in quotation marks on a photo. | The words are black on black. Yellow light runs along the lines at the speed of the voice. Then one word on red from edge to edge, said again syllable by syllable, with its echo printed above and below. | One reads it exactly as fast as it was said. |
| `stopped` | They closed the bridge, and it is still standing. | A road closed sign. | Close behind the last cars when the brake lights go on; then the camera rises off the road until both arches and the empty lanes are in the frame. Then one night goes by while the camera flies down to the water, and the sun comes up between the arches. | After five scenes of parts the thing itself is there, and nothing falls. |
| `charts` | In 54 of 64 patients the warning was already in the chart. | Ten little figures, eight of them red. | One page by flashlight, then all 64 in rows on a wooden desk; 54 light up with a marked line. Then down to two empty lines of the first page, and the closing question is written there by hand. | A share made of the sheets this audience writes on. The number can be counted, and the talk ends on the line where the nurse would write. |

## What the seven have in common

1. **The picture comes out of a property of the fact.** A length is drawn beside something whose size everybody knows (lanes, a hair). An amount is there in full (18,000 pictures, 64 pages, 46 lights). A quote takes its own time. No scene shows a number as the height of something.
2. **One object goes through the whole talk and changes its meaning.** The yellow flashlight is a scan in `crack`, a flat drawing in `chain`, only its light in `call`, a scan again in `charts`. In the first scene it passes the crack, in the last it stops at the line. Write that sentence down before you build anything (`story.callback`).
3. **No two neighbours are made the same way.** Dark fog, black steel, blue print, a wood of glowing film, yellow type, red dusk, a dim desk. Three traced worlds, two flat scenes, two with library objects and paper.
4. **One thing happens per beat, and it is a verb:** slides, lights up, tears, goes out, stops. Then the picture stands and the presenter talks.
5. **The first beat of a scene is already an event.** The flashlight comes on, the second bar appears, the last sheet shrinks onto the table. A scene that starts with a finished picture feels like a slide.
6. **A scene changes its size.** A hand to a hall, a road to a river, desk to one line of a page. Beats that show the same thing from the same distance were the weakest ones in the first version (see below).
7. **The last line stands in the picture, not over it.** The question of the talk is handwriting on the chart. If a sentence has a place in the world of the scene, put it there and leave the caption empty.
8. **The headline waits for the picture.** `say` holds it back until the camera has arrived (.38 to .72 in the big moves). While the camera flies, nothing is on screen that could be crossed.
9. **The cuts carry something:** the blue sheet folds up out of the dark river, the black sheet with the flashlight shrinks into one of the 18,000 pictures, the red of the word becomes the red of the brake lights.

## How each one is built

| Scene | Technique | Where to look in the file |
|---|---|---|
| `fog` | `kit.world` in metres, with three scanned skins. Fog with a surface: thick below, thin above, lit from the sun's side; cables and hangers as exact lines that keep a minimum width in pixels, so they do not flicker far away. | `map`, `cableY`, the fog in `light` |
| `crack` | One `kit.world` with two sizes: outside in decimetres, inside in hundredths. `uGap` opens the walls. The cut between the sizes sits in the moment when the picture is all steel. The skin of the steel has no direction: `pits` are cells pushed around by noise, with dirt inside, and `crust` is rust with a height of its own that thins out away from the crack. | `pits`, `crust`, `beam`, `uMacro` |
| `chain` | `F.shader`: the links are distance fields, both halves turn about their own anchor and fall with gravity; the road hangs from them. | `bar`, `OFF`, `update` |
| `film` | All strips are one geometry with the number of the strip in its `uv`, each one turned and twisted a little. One `kit.shader` draws every picture from its number (`shot(uv, f)`), so 18,000 cost as much as one; far pictures fade into their average colour (`wash`), or they flicker. `mist(direction)` is the lamp and the air it lights; the hall, the holes in the film and the distance all ask it, so they belong together. The same geometry upside down is the mirror image in the floor. One clock (`uOn`) lights the ranks. The lens is a disc that draws the same strip larger, inside a scanned ring; the person is a scan, nearly black against the lamp. | `mist`, `film`, `uOn`, `lens` |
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

## The third version

Three more critics, again without knowing what it was, and again they agreed on the frames:

| Second version | What a stranger saw | Why | Now |
|---|---|---|---|
| The camera on the floor of the crack, walls left and right. | A rock canyon with boulders. | Broken steel, seen from inside, has nothing that only steel has. | First the face that says "machined metal" (grooves, a cut edge, rust that follows them), and the crack runs through it. **Show the surface that names the material before you go inside it.** (The grooves went again in the last version: four later critics took them for smeared pixels. The bare face, the cut edge and the rust stayed.) |
| 18,000 pictures from the ceiling. | A striped rug. | From above an amount is a pattern: everything has the same size and nothing is near. | Low over the table, from recognisable pictures at the feet to the far wall. **An amount becomes a place when you stand in it.** (Not enough yet, see below.) |
| IMMEDI / ATELY in two lines. | A layout error. | A word broken by the frame is read as a fault, not as force. | One line, edge to edge, and the free space carries its echo. **Never break a word for its size.** |
| The rule drawn on a new black sheet. | Another, poorer drawing. | The scene had a world, and its last beat left it. | The same night, the same line width, the same snow, five times closer. **The last beat of a flat scene stays in its world.** |
| 64 pages floating on black. | Cards in a void. | No desk, no light, so the pages lay nowhere. | A wooden desk under a warm lamp; the ten dull pages can be counted. |
| The far end of the bridge dissolved into a pink cloud. | A toy with a bug. | The haze took the colour of the sky at full strength, on dark steel at dusk. | A third of the haze at dusk, the other bank gets it too, street lamps lead on to it. |
| White foam all over the sea. | A stamped texture. | Foam everywhere is a pattern. | Foam only where gusts cross, long swell in the dark between, and the strip the road has left is hatched. |

## One frame, four attempts

The second beat of `film` ("five hours of film, one picture per second") was the weakest frame of the deck for every critic, through three versions. It is worth a look, because an amount is what most talks have to show:

| Attempt | What the critics called it | What was missing |
|---|---|---|
| A slab of pictures from above | a striped rug | a place |
| Low over an endless light table | a carpet that flickers, no hero | an end, and anything that is not film |
| Eighteen steel desks with a glowing plate on each | "rows of boxes", "a game asset test", the lowest grade of all four | the desks were the picture, and the film was a pattern on them |
| Film hanging in a dark hall, one person in the aisle | 8 points became 11 with the blind critics; "the figure is a blank mannequin" | the first beat before it was still mostly black: it now shows one strip over half the frame, with the corners and the red dot of a recording camera |

Three things made the difference, and none of them is a matter of detail. **The amount is made of the thing itself**, not of furniture that carries it. **One figure stands in it**, so everybody knows how much it is without a number. **One lamp can be named**, and everything is lit by it or stands dark against it. The third attempt was built with more care than the fourth and got the worst grade: when two critics who do not know each other call a frame a pattern, change the picture and not the parts.

## The last version: material

By now the ideas held, and critics still wrote "a scale model" and "plastic". All surfaces were noise on smooth shapes. Road, walkway, railing and the steel eye got scanned skins ([how](worlds.md#skins-what-people-built-needs-a-scan)), the far bank a town. Two critics compared old and new as blind pairs:

| Frame | Both chose | Why |
|---|---|---|
| walkway and railing in the fog | new | "grit and slab joints, worn uneven paint" against "a blurry grey smear" |
| the crack | new | rust between brown, ochre and yellow instead of one orange |
| the far bank at dusk | new | "a third layer of depth" against "a black band with two stray blocks" |
| the road from above | old | mended patches with straight edges "read as texture errors". Taken out. |
| the steel eye | old | the scan's own stains, stretched over a metre, were soft blots; the computed ones had hard flakes. Now the shape is computed and the grain is scanned. |
| the sea from above, three attempts | first old and new by turns, then new | paint scraps, then a stamp in one direction ("birds", "confetti"), then breakers of three sizes, each with its own age, and old foam in streaks |

None of this showed in the grades, 11.0 against 10.7 on the contact sheet. It shows on the wall.

## What had to be repaired, and what found it

| Fault | Found by |
|---|---|
| The pickups drove backwards, the far tower went on below the water, the bridge ended in mid-air before the bank, hangers were cut off half way up. | Looking at one frame of every beat at 1920 × 1080. At the size of the contact sheet nobody saw it, neither did two critics. |
| Two hard cuts inside a scene (from above the clouds to the lanes, from dusk to sunrise). | Measuring a tenth of a second after every click, here and in the reference, which has none. Both are camera moves now, with half a second of white or of night that hides the change. |
| Bands in the clouds. | The same. The steps of the fog grew with the distance and the dice only covered the first one: `x = X + step * j; X += step`. |
| The light washed out the one line on the page that the scene is about. | The same. |
| The steel around the crack had the marks of the lathe, as such a hole has. | Four critics in a row: "stretched, streaked texture". True to life and wrong in the picture: lines in one direction, seen low, look like smeared pixels. Now pits and a crust of rust. |
| Some of the 46 lights stood outside the frame, and 53 pages were lit instead of 54. | Counting. If the number is the claim, count it in the finished frame. |
| Long zooms lost their target on the way. | `--strips`: at 45 % of the beat the picture was an empty field. `kit.shots` with `log: true` now keeps it in the frame. |
| The pin above the crack was a white wall for about a second in the middle of the dive. | A frame at 36 % of the beat. No end frame had it. `exp(-depth)` with a negative depth; `motion.mjs` now reports a `flash`. |
| Headlines started while bright things still flew past behind them. | `--strips`, and `say` later. |
| A repair in beat 1 switched off the 46 lights in beat 3 (a `//` comment in the middle of a long line). | The contact sheet, by luck. `review.mjs` now names every beat that looks different from the last review and shows both in `before.png`. |
| "Two were cheaper than four", "as wide as your forearm": written from memory, in no source. | Reading every sentence of the notes against the opened pages. Notes state facts too. |
