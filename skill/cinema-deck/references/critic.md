# The critic

Whoever built a scene sees what it was meant to be. Measured on a finished deck: its author gave the five scenes 12 to 13 of 14 points, a stranger with the same rubric gave 8 to 11 and failed every one. So the grades that count come from somebody who did not build the deck.

**When you can start another agent,** give it exactly this and nothing about the topic, the storyboard or your intentions:

> You are a strict art critic for presentation films. You know nothing about how the pictures were made and you do not look for it. You may open only these files: `<review folder>/contact.png`, the pictures in `<skill>/references/targets/` (the level the work is measured against) and the section "Quality rubric" of `<skill>/SKILL.md`. Look at at least twelve target pictures of different scenes first: 2 points on a line means "holds next to the targets", 1 "acceptable but visibly weaker", 0 "fails". Then enlarge the contact sheet by cropping where you cannot see enough. Give every scene seven grades, the sum and pass or fail (12 or more and no 0). Name for every scene the one biggest weakness: what, where in the frame, in which beat, and what would fix it. Then say which scene is strongest and which weakest, whether bright and dark, flat and deep pictures take turns, which picture you will remember tomorrow, and how far the whole is from the targets. Do not be polite, do not inflate.

Three things critics asked about: a 0 is allowed and useful, it means the line fails. Flat scenes are held against the flat targets (`loop-1` to `loop-4`), not against landscapes. When every scene stays below 12, that is the result: report it, do not grade on a curve.

**When you cannot** (many hosts do not let an agent start another one), do it yourself with two rules against your own eye:

1. Every line starts at 1. A 2 needs the name of the target picture it holds next to, on that line. The motif does not matter (the targets show other subjects), the craft does: is the light as directed, the material as real, the space as deep, the hero as large? Graded like this, few scenes reach 12. That is intended: the grades tell you what to repair first, they are no licence to deliver and no ban.
2. Look at the contact sheet from the bottom to the top, captions covered with your hand in mind, and write the weakness of every scene down before its grades.

Write the grades and the weaknesses into `review/scores.md`, one round under the other. Fix the lowest scene first, then the weakness that several scenes share. After two rounds stop polishing a scene that still fails: its idea is the problem, not its light. Go back to the storyboard and give the claim another picture: a new hero, not a new light. Do this for at least the lowest scene and for a peak below 12 before you hand over; a new still costs little, a peak that nobody remembers costs the talk. That is one round for two scenes, then stop, whatever the grades say: no fresh author has reached 12 on average so far. Only then deliver, and say which scenes stay below 12.

**First the points the script fears itself.** Before grades, `script.mjs faults topic.json <scene>` asks a stranger three to five questions about this one scene, with yes or no and the place in the picture. Grades tell how good a frame is, these answers tell whether the thing it was built for went wrong ([counts as a fault](script.md#counts-as-a-fault)).

The sentence a critic writes is the way to the repair: look it up in [techniques](techniques.md), which is sorted by such sentences.

## Better, or only different?

Grades swing by one to three points from critic to critic, so a repair that lifts a frame a little does not show in them. A pair does. Keep the old review folder, build the new version, and let two strangers choose:

```
node assets/fidelity/pairs.mjs review-old review pairs            # or only some frames: ... pairs gate-1 gate-2
```

It writes every frame that changed as a pair into `pairs/a`, the same pairs with the sides swapped into `pairs/b`, and which side is new into `pairs/key.txt`. Each critic gets one folder and this:

> You are a strict art director. Look only at the files in `<folder>`. Each shows two versions of the same frame, L and R. You do not know which one is older. For every pair: describe L in one sentence, then R in one sentence; which one would you put into an expensive film (L, R, no difference), how strong is the difference (0 none to 3 night and day), one concrete sentence why, and what is still weak in the better one.

Ask them to describe L and R before they choose, or a small difference is decided by habit: in our second test both critics took the right side both times, whatever stood there. That is what the swapped sides are for.

A change stays when both choose it. When both choose the old frame, take the change back, however much work it was. When they choose different versions, the change does not matter: spend the time elsewhere, but read what both name as still weak. In the first test two critics agreed on eight of eight pairs: six repairs stayed, two went. The same change was invisible in the grades (11.0 against 10.7).

## What critics found most often

| What they say | What to change |
|---|---|
| "one dim room after another" | One bright picture between them: coloured paper, snow, a window wide open (`dark deck`). |
| "washed-out daylight", "toy trees", "a paper model" | The hero is as bright as the place around it (`lost heroes`). Shade behind it, a darker ground, a lower sun, or move the claim to a place with a lamp or a window. |
| "a thing in front of a wall", "a toy box on a flat disc", "a model on a table" | Something behind the hero and something in front of it: a street outside the window, a row of the same things, weather, a hand's breadth of foreground. A house needs its street: the neighbour's lit window, a fence and grass at the lens, trees, a hill, haze between them. The review counts the distances things stand in (`shallow deck`). |
| "the house breaks into slabs, a geometry bug" | A model was cut apart to show it fail. Library houses are hollow shells: move them whole, or compute the part that fails in a world of its own. |
| "a dashboard widget dropped into a film" | One statement per beat, three colours, the shape so large that it leaves the frame, a coloured field instead of black. |
| "the hero is a soft lump" | The model is good from afar only. `closeup.mjs` tells before you build; take another one. |
| "endless blank floor" | `kit.ground` with stains, puddles and lines, or a lower camera that shows less of it. |
| "beat three looks like beat two" | Nothing in the picture changed, only the caption. Give the beat a change you could describe without words. |
| "the evidence cannot be read" | Fewer and larger pieces. Words on things count only from 28 units upward; otherwise leave the things blank and let the number count. |
| "black boxes with yellow squares" | Neighbours need what the hero has: depth, edges, windows with reveals, haze between the rows. If that costs too much, hide them in the dark or in fog. |
| "the ending gets smaller" | The last frame stays on the wall while people ask. End close. |
| "a toy bar chart", "anonymous pegs" | A height or a count drawn as posts, tubes or blocks. Show the amount where it is: the water missing in the shaft, the old line on the wall, the heap of the thing itself. |
| "stickers on the ground" | A share marked with rings or discs. Colour, light or topple the things themselves. |
| "a glued-on disc of light" | The pool of a lamp with one brightness and a hard rim. Give it a hot core, a wide soft skirt and one faint ring, let a third of it stay white on coloured paint, and let every raised thing in it (rivets, edges, gravel) throw a short shadow away from the lamp. |
| "a flat octagonal plate", "a cut-out" | A thing drawn as an outline. It needs a visible thickness, a face that is not quite flat, one bent corner, a bright worn edge and a gap of shade behind it. Then the outline may be as simple as before. |
| "glowing plastic" (a pier, a post, a wall) | One colour over the whole body, and a shade as strong in colour as the light. Give it joints or courses, stains that follow gravity, a dark wet foot, and a shade with about half the colour of the lit side. |
| "a placeholder" (a cart, a basket, a crate) | A thing made of a few bars in one colour stands among real ones. Take it from the library, or give it what its neighbours have: two materials, a grain, contents that hang out, a load. What cannot carry that goes into the blur or out of the picture. |
| "bleached boards", "a white floor" | Sun on a pale floor runs over the top of the scale and takes the grain with it. Sunlit ground stays at .60 to .75 on the screen, so that joints, knots and the colour of the wood remain; the sun shows itself by the shade beside it. |
| "the headline runs over struts" | Words on a pattern of light and dark lines. First move the lens or the words until sky, wall or water is behind them. If the lines have to stay, bring them within a tenth of the brightness of what is behind them, on every side of the bar. |
| "neon game texture" | A pure hue at full brightness in a shader of your own. Real water, stone and leaves lie between .05 and .4 and lose colour with depth. |
| "rows of boxes", "a game asset test" | The amount lies on furniture (desks, shelves, crates), and the furniture is what one sees. Let the thing itself make the amount: hang it, heap it, let it fill the room from the floor to the ceiling, with one person in it and one lamp ([one frame, four attempts](example-deck.md#one-frame-four-attempts)). |
| "a smeared, stretched texture" | A surface of your own with one direction: lathe marks, brush strokes, wood grain, strata. Seen low and close, lines that run the same way look like pixels pulled apart, even when the real thing has them. Pits, grain, crust and stains without a direction, and the lines only as a hint in some places. |
| "the line in the lamplight washes out" | The lit paper is brighter than the threshold of the glare, so its glow lies over the ink, and black ink turns brown. Only lamps, sun and sparks go over the threshold (`palette.post.threshold` above the brightest sheet, 1.9 in the scene where we found it); give the lamps a halo of their own. Measure it: the ink in the light is as dark as the ink in the shade. |
| "the mountains look pasted on" | Far rows with the same contrast in the evening and at night as at noon. Let them sink into the air with the hour (in `kit.living.ranges` the first value of `uTone`, .5 at noon, .8 in the dark). |
| "a stray rod", "an unidentifiable glow" | The thing that gives the scale is not known to somebody who does not hear the notes. One word beside it (`kit.label`: "a hair"). |
| "a cluster of dots" | An amount scattered at random. Let the order say what it was: 46 lights in two lanes, where the road went down. |
| "a floating key" | A thing that touches something in the story does not touch it in the picture. The contact is the picture: put the key into the lock up to its shoulder, show the lock around it, give the pair a shadow, and turn the camera until both read. |
| "a bullet slide in a lit room" | A list on a sheet, a board or a wall. Let every point happen to a thing the audience knows by now, one after another. |
| "the cards hide the loaf" | Numbers on cards, tags or plates in front of the hero. The hero is what the frame is for: put the number where the thing carries it anyway (a price rail, a stamp, the edge of the plate), beside it or behind it, never across it. |
| "clip art", "a children's worksheet" | Flat drawings with one line and one fill each. Give them what a print has: a second plate that is a hair off, halftone in the shadow, weight in the lines, things cut by the edge of the sheet. |
| "I cannot read what is written on the water" | Labels lying on a floor, a road or a sea are squashed by the low camera and broken by waves. The line may lie there; its words stand upright beside it and face the camera (`kit.label`). |
| "the ending is the opening again" | Coming back to the first place is right, coming back to its picture is not. Something in it has changed, or the camera shows the side nobody saw. |
| "three unrelated layouts" | Every beat has its own drawing. One thing has to turn into the next. |
| "the card is cut off, right through the line that matters" | A sheet, a phone or a card may leave the frame, its words may not. Turn or lift it until the sentence the beat is about stands inside, or crop the other side. |
| "I had to search for the marked one" | One of forty lockers, windows or shirts glows a little more. Give the marked one a third of the frame: go close to it and let its neighbours run out of the picture, or take the light off all the others. |
| "the second picture is the first one from further away" | The camera pulls back and the hero gets small, and nothing new comes in. Pull back only to show something that was hidden; otherwise go closer, or let something happen to the thing. |
| "four things in a row, like icons" | Equal things, equal distance, seen from the front. Let one stand in front, large and cut by the frame, the rest behind it in depth and out of focus. |
| "what is the football doing there?" | A prop that names the place and tells nothing. If it does not touch the hero or the story, it goes. |
| "the lamps light nothing" | A lamp that can be seen has to throw light on something in the frame: the ground under it, one side of the hero, the mist. Otherwise leave it out of the picture. |
| "toy plastic", "smooth like clay" | Noise on a smooth box. A scanned skin and an edge that is worn ([skins](worlds.md#skins-what-people-built-needs-a-scan)). |
| "pixelated speckle", "grainy sparkle" on water | One scattered ray per pixel. Mark those pixels, the engine averages them ([water](worlds.md#water)). |
| "paint scraps on the water" | Foam made of large noise. Whitecaps are two to eight metres long, sharp in front, a veil behind ([water](worlds.md#water)). |
| "it says 27.7 ft twice" | The headline is the number, and the dimension line says it again. Leave the words off the line. |
| "two headlines on top of each other" | Every cut dissolves. Let something in the picture make the cut ([choreography](choreography.md)). |
