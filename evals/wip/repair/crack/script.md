# crack

**Claim:** A crack a tenth of an inch deep, hidden inside a joint, ended a bridge and forty-six lives. From outside there was nothing to see.
**Style:** A picture of its own, not a photograph: one warm light in a blue dusk with a cold rose strip at the horizon, few colours (cream paint, orange rust, night blue, old rose). Simple bodies, a disc, a cylinder, a bar, with rich skins. Inside the joint the steel is a landscape, soft in front and at the horizon. Every light has a glow.
**Place:** A joint in the chain that carries the Silver Bridge, high above the Ohio River, on a snowy evening in December 1967. Everything is there from the first second: both bars, the pin, the rail, the river, the town on the far bank, and inside the joint the crack with a hair across it.
**Units:** 1 unit is 1 inch (2.54 cm). x to the right, y up, z towards the lens. Zero is the lowest point of the hole, at the mouth of the crack. Everything is true to scale except the river: it lies 36 units below, and its waves and lights are drawn as if these were metres. The scene is one computed world (`kit.world`, a picture worked out per pixel), outside and inside in the same formula; only the flashlight is a model. Three things of beat 1 are painted once at the start and then only read: the valley behind the joint (1,600 × 488 points, by the direction of the view, already out of focus), the rail (1,708 × 124 points on a plane at z = -20) and the height of the snow on the ledge (1,536 × 192 points).

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| crack | 0, -0.1, 0 | 0.045 × 0.1 × 1 | in the floor of the hole of the front bar, along z from .5 to -.5, its mouth at y 0 |
| hair | 0, 0.005, -0.07 | 0.17 × 0.008 × 0.08 | across the crack, turned by 24°, its left end farther away; its middle .007 above the steel, touching it almost right of the crack, the right end .010, the left tip .016 |
| front bar | 53, -8, 0 | 133.5 × 27.5 × 2 | a round eye, its middle at 0, 5.75, radius 13.75, with a hole of radius 5.75. The bar runs out of it to the right as far as x = 120, from y -.25 to y 11.75; where eye and bar meet, the outline is a soft curve of radius 5 |
| back bar | -66, -0.25, -2.6 | 108 × 12 × 2 | the same piece turned round: its eye, with the same hole, lies exactly behind the first one and is hidden by it; these numbers are the bar, which runs to the left from x = -12 to x = -120 |
| pin | 0.2, 0.25, -0.9 | 11 × 11 × 6.2 | lies along z through both eyes, from z = -4 to z = 2.2, radius 5.5. It touches the hole on the right, so a slit stays open: .47 wide on the left, .25 at the bottom, nothing on the right |
| washer | 0.2, -2.2, -1.3 | 15.9 × 15.9 × 0.56 | a ring round the pin between the two bars, from radius 5.45 to 7.95; it closes the slit from behind |
| nut | 0.2, 2.45, 2.6 | 7.6 × 6.6 × 1.5 | on the front end of the pin, six sides, a flat side up; out of its middle the round end of the bolt, radius 1.25, up to z = 4.05 |
| flashlight | -14.5, -9.8, 13.9 | 8.1 × 6.3 × 6.9 | the box of the slanting body. Its axis runs from the tail at -17.8, -8.9, 16.4, below the picture, to the glass at -11.3, -4.4, 11.3 and on to the pin at 3.2, 5.6, 0. Its neck, at -13.4, -5.9, 13, lies on the heap |
| heap of snow | -14, -7.3, 13.2 | 7 × 2.6 × 6 | on the ledge under the flashlight, as high as its belly, with a bed pressed in by the body |
| ledge | 0, -9.1, 11 | 240 × 1 × 14 | a steel plate from z = 4 to z = 18, its top at y -8.6, on it a crust of frozen snow, .4 to .9 high; the lower edge of the picture cuts it at z = 15 |
| boot prints | -16, -8.2, 10 | 48 × 0.5 × 10 | in the snow of the ledge, each 9.8 long, 3.7 wide and .4 deep: four in a line from the left, at x -39, -30, -21 and -13, then two side by side at x -5.2 and .7, both toes towards the joint
| lattice rail | 0, -13.9, -20 | 240 × 7.4 × 1 | behind the bars, top edge at y -10.2, with up to .8 of snow on it |
| river | -600 to 600, -36, -160 to 100 | 0.3 | under everything, seen over and through the rail first, straight below in beat 3 |
| far bank | -600 to 600, -36, -900 to -160 | 30 | the shore lies 11° below eye level: the joint hides the true horizon, so the valley is drawn that much lower and shows under the bar. Behind the shore three rows of hills, one behind the other, each paler |
| town | -100 to 100, -36, -260 to -160 | 8 | on the far bank, in three rows, thick from x -100 to -5, five single houses on the right |
| road lamps | -115 to 100, -34, -900 to -160 | 5 | 30 on the left: seven along the shore, then in two bends up the first hill and over the second, closer and smaller with every step; 4 along the shore on the right |
| cars | -115 to -25, -36, -160 | 1.5 | five on the road along the shore |
| smoke | -90 to 85, -20, -190 | 12 | over four chimneys, at x -85, -52, -33 and 84 |
| 46 lights | -4 to 7, -36, -29 to -3 | 0.3 | on the water, dark until beat 3. Two rows of 23, 3.1 apart; in a row .9 to 1.9 from light to light, farther apart in the distance, each one up to .5 off its line. Left row from -3.5, -28.4 to 4.4, -2.7, right row from -.7, -29.7 to 6.8, -3.3 |
| snow | -60 to 60, -36 to 40, -60 to 40 | 0.1 | falls everywhere, down to the river |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| crack | solid | computed world (`kit.world`): cut out of the formula of the bar, fine shape switched on where it is larger than a pixel | 1. In the middle .1 deep and .045 wide at the mouth, closing to nothing at the bottom and at both ends. It winds: one slow wave .74 long, .01 to each side, on it small ones .27 long. Lips rounded, walls broken into small flat faces, each tilted its own way, with steps that run along the crack | The hero. The whole disaster fits into it. Close up it is a ravine, and the hair says how small it is | its walls stand apart, we look down between them |
| hair | solid | computed world, a bent cylinder | 1; .19 long (the box in the plan is shorter, because it lies turned), .003 thick and a little uneven, golden brown. A soft wave, the right end cut at a slant, the left one running out into a tip. Smooth and clear: light is gathered in it and leaves below as a warm band, the rims are dark, along the top runs one narrow white line, and only in this line flat scales show. On the steel its own soft shadow | The only thing whose size everybody knows. Without it nobody believes the number | leaves through the upper edge in beat 3 |
| bare steel | solid | computed world, skin `scaled` | the floor of the hole. Grey, not painted; pits .01 to .03 wide, some with a brown bottom; shiny where it mirrors the light. No brushed lines, no direction | The ground of beat 2, and the place no paint and no eye ever reached | leaves by camera in beat 3 |
| rust crust | solid | computed world, skin `rust` | 2 bands along the lips, the right one .06 wide, the left one .02 to .05, up to .005 high, lumpy, with torn edges; islands of it farther out | Orange on grey: the eye finds the crack from far away | leaves by camera in beat 3, a rest glows in the upper corners |
| front bar | solid | computed world, skin `flaked` for the paint, `rust` for the rust | 1; cream aluminium paint, a quarter of it gone to rust, most at the rims and under the hole | What an inspector saw: old, rusty, whole | broken |
| back bar | solid | the same | 1 | Says that this is a chain: here the next link begins. In the dark it is the calm ground for the words | leaves by camera in beat 2 |
| pin | solid | the same, more rust | 1 with its nut and the end of the bolt, edges cut off at a slant | Everybody sees at one glance how this holds. The slit under it is the way in, its underside is the ceiling inside | leaves by camera in beat 3 |
| washer | solid | computed world, dirty steel | 1, black-brown, no light ever reaches it | Without it the evening shines through the slit from behind, and the inside is no inside | leaves by camera in beat 3 |
| flashlight | solid | `torch` of this deck, `kit.model`, a scanned object in the computed picture | 1; 9.4 long, 1.7 thick, head 2.2; yellow plastic, a dark ring round the glass; its switch on the side turned from the light, its cord hangs behind it and is not seen | Somebody is here and looks. It lies with its neck on a heap of snow, so it does not float. Planted here for the next scenes | leaves by camera in beat 2, its light stays |
| light of the flashlight | light | the lamp of the world, a curve over the angle off its axis, and a visible cone in the cold air, with flakes that light up in it | 1; warm. Three parts: a hot core, down to a third at 9°, aimed 4° lower and to the left of the axis; a soft skirt, down to a third at 19°; a trace of spill as far as 50° and one faint ring at 25°. What the lit steel and the snow throw back is a light of its own, orange, a twentieth as strong | It decides what is seen. It passes over the crack, and outside nobody notices. With one brightness and a rim it was a disc glued on the steel | turned away in beat 3 |
| ledge | solid | computed world, its height read from a picture | 1 steel plate under a crust of frozen snow, soft lumps 2 to 10 wide, no pattern | Near ground at the lower edge. Without it the joint hangs in the air | leaves by camera in beat 2 |
| heap of snow | solid | part of the height of the ledge | 1; 7 long, 2.6 high, soft lumps, a bed pressed in by the flashlight | It says why the flashlight lies still and points at the joint | leaves by camera in beat 2 |
| boot prints | solid | pressed into the same height | 6, each with its own weight, turn and damage; a ball and a heel, between them the waist, hardly pressed. In the ball bars in a soft V with lugs along both sides, in the heel a horseshoe round short bars, every one of another depth. A steep crumbling edge, no rim; a few lumps of snow beside it. Blue inside, warm light on the wall towards the joint | The one who could have stood here has stood here: somebody came along the ledge from the left and stopped in front of the joint. No person, only the trace | leave by camera in beat 2 |
| lattice rail | solid | painted once from bodies, as a picture on the plane where it stands | 1; an angle iron on top, a flat bar below, between them crossed flat bars, .9 wide and .2 thick, a cross every 5.6, a rivet in every crossing, a post every 43. Snow on every upper edge, up to .8 high, with two gaps; a cold light line along the edges, a little rust | Says bridge, and that we stand high. A little out of focus | leaves by camera in beat 2 |
| river | solid | `kit.waves` in the world; in beat 1 it mirrors the painted valley | 1 sheet of dark water; ripples 1 to 3 units long and .2 wide, a calm patch here and there; under every lamp a broken column of light | The height in beat 1, the end of the story in beat 3 | stays |
| far bank | solid | painted once, then blurred like a lens does | 3 rows of hills: the nearest with rows of firs and snowy fields, #33456d to #7487b0, the second a line of woods, #5f6c96, the third only a shape, #8d88aa; mist at the foot of each | Depth: from the black joint to the glow it gets paler in five steps | leaves by camera in beat 2 |
| town | solid | painted with it | about 30 houses in three rows, no two alike: gable to us, long side running back, snow on roofs and gable edges, chimneys; four windows in ten are lit, #ffcf80; a church tower with a snowy spire; firs between them; a quay wall | Somebody lives here, and it is supper time. Without it the evening is deserted | leaves by camera in beat 2 |
| road lamps | light | painted with it: a hot dot, a glow, a warm patch on the snow | 34; each a soft disc 1 % wide | The road that comes off the bridge goes on, and leads the eye into the distance | leave by camera in beat 2 |
| cars | light | computed: two warm lamps with their light on the road, one red one | 5, three to the right and two to the left, with uneven gaps | The evening traffic of this road; planted here, the next beats and scenes speak of it | leave by camera in beat 2 |
| smoke | air | a soft shape painted with the town, inside it noise that rises | 4 plumes over chimneys, pale blue, violet against the glow, .3 % wide at the foot and 1.5 % at the top; they lean to the right | Fires are burning over there; it shows the wind | leaves by camera in beat 2 |
| dusk | air | painted sky | whole width; at the horizon old rose, lightest at the left, 6 % high, then lavender, then blue; thin long clouds, rose from below | Quiet dark ground for the words, and a glow that the town, the rail and the joint stand against | leaves by camera in beat 2 |
| snow | air | computed in layers | 4 layers outside, 5 over the river; flakes of 3 sizes | The evening and the cold. Over the river it shows how deep the fall is | keeps falling |
| 46 lights | light | computed: a hot core, a glow round it, a broken mirror image in the ripples | 46, warm | One light for every person, in two rows, where the two lanes of the road went down | stay |

## Life

**Here:** The flashlight lies on a heap of snow that somebody pushed together for it; the prints in the snow are those of somebody who stood here before us. Across the river people have come home: stoves and lamps burn, the last cars drive along the shore.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | snow | falls past us, 15 % of the height of the picture a second, and flashes in the light | 1 |
| middle | light of the flashlight | the pool trembles by .3 % of the width, about once a second, as the whole bridge does under its traffic | 1 |
| back | smoke | rises from four chimneys, 1 m a second, and leans to the right | 1 |
| back | cars | five drive along the far shore, 2.5 to 3.5 % of the width a second, three to the right, two to the left | 1 |
| back | river | the mirrored lamps break and close again in ripples, once in 1 to 2 s | 1 |
| middle | light of the flashlight | fine dust drifts through the light, .001 units a second | 2 |
| front | snow | large soft flakes fall past us into the gap, each 22 s from the lens to the water | 3 |
| middle | 46 lights | tremble by 15 %, each in its own time, once in 4 to 9 s | 3 |
| back | river | ripples 1 to 3 units long run over the dark water, 1.5 to 3 units a second | 3 |

Empty, beat 2, front and back: we are inside the joint, .47 of an inch of air between pin and hole, and the washer closes it from behind. No wind, no snow and no evening come in; from outside nobody can look in here. That it is still in here is what the beat says; only the light and the dust in it move.

## Counts as a fault
- Beat 1, light of the flashlight: it ends in a hard circle, or the steel inside it is a white area without rust and scratches.
- Beat 1, boot prints: they look like trays with a raised rim instead of soles pressed into snow.
- Beat 1, town: it is brighter than the pin, so that the eye goes there first.
- Beat 2, crack: it looks like a drawn line, without a lit wall and a dark one.
- Beat 3, 46 lights: they stand in an even grid, or one light lies exactly behind another and the eye counts fewer.

## Beat 1 · 6 s · "You could have stood here with a flashlight in 1967."

### Says
We stand in front of the joint, the flashlight points at it, and we do everything right. The light shows all there is to see: old paint, rust, a pin. Nothing else. Behind the joint an ordinary evening goes on: a town with lit windows, smoke, cars on the road along the shore. That is what hangs on this steel.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| front bar, first | 45–100 | 2–84 | #0d1930 #000000 | dark, only its outline stands against the sky, the glow and the town |
| front bar | 45–100 | 2–84 | #d9c9b1 #1e273a | the eye fills x 45 to 92, its middle at 68, 43; on the right the bar goes on from y 25 to 61. From the pool outwards the paint gets darker without an edge: #c0af95 at 60, 65, #373233 on the rim at the left, #1e273a at the upper right |
| crack | 67.8–68.2 | 59.8–60.4 | #000000 | not to be seen: inside the slit under the pin, less than a pixel. The light in there is hidden behind the edge of the bar. Here the next beat goes in |
| pin | 59–79 | 25–60 | #eee3d1 #754422 | half cream, half rust; nut at x 64 to 76, y 32 to 53, end of the bolt at 70, 42; the slit is a dark line round its left and lower side |
| light of the flashlight | 47–92 | 22–83 | #f1eadb #887157 | a pool without a rim: brightest low on the pin at 66, 51 and on the plate under it at 63, 63, half as bright 12 % further out, a last warm trace on the back bar as far as x 32. Behind the end of the caption the steel is not lighter than #3c3a3e. Inside it the shadows of pin and nut, two dark crescents to the upper right, up to 82, 25 |
| flashlight | 34–51 | 78–100 | #dea915 #825717 | comes from the lower edge at a slant, its dark ring at 49, 81; its switch on the upper left side at 41, 87. Under its neck the heap of snow, x 41 to 53, y 90 to 100, warm on the right, blue below |
| back bar | 0–47 | 26–61 | #232431 #0a101d | dark blue with black patches of rust, towards the eye the rust turns red-brown, #342f35 |
| lattice rail | 0–100 | 76–87 | #7e89af #192036 | on top a soft line of snow, 2 % high, bare between x 48 and 62; under it the crossed bars, one crossing every 6.5 %, a post at x 13; a light line along every upper edge |
| far bank | 0–100 | 64–72 | #9888a0 #4d5b84 | under the bar, left and right of the eye: the third hill violet, #82768c, the second blue-violet, #71728f, the first blue with firs, #65749e; all of it soft, a small light is a disc 1 % wide |
| town | 0–44 | 67–75 | #f8eacf #5f515b | snowy roofs, dark walls, warm windows; the church tower at 14.7, 67; more single houses at x 85 to 100 |
| road lamps | 0–42 | 65–74 | #fff0cf #a18f93 | along the shore at y 72, then in two bends from 40, 71 up to 35, 65; three more at x 87 to 99 |
| cars | 3–42 | 73–75 | #ffe2b0 #b33a2a | small pairs of light at the foot of the houses |
| smoke | 5–93 | 65–70 | #a3a6c6 #8a85aa | thin, leaning to the right, at x 6, 23, 33 and 92 |
| river | 0–100 | 75–87 | #b09889 #333850 | over the rail and between its bars; dark blue, a little rose in it, with broken warm columns under the lamps |
| ledge | 0–100 | 86–100 | #b6a8a1 #24335a | frozen snow, blue at the left and the right, warm between x 40 and 70, where the light of the flashlight falls back on it |
| boot prints | 1–80 | 87–99 | #8c8795 #24335a | the pair at x 58 to 67 and 69 to 80, toes away from us; the line of steps behind the flashlight at the left |
| dusk | 0–100 | 0–65 | #af898a #172239 | above the bar dark blue, #172239 at the upper edge, #23314e at y 25; under the bar, y 61 to 65, the glow, old rose, at the right half as light |
| caption | 5–66 | 10–31 | #f1f1ec | on dusk and on the dark rim of the eye |
First frame: the same picture without the flashlight's light, the joint dark blue, the flashlight itself a dull yellow, #a87e0c; the town and the glow are already there. The eye goes from the yellow flashlight along the light to the pin. The town could catch it: therefore it is out of focus, small, and lies in one strip under the joint, not lighter than half the pool on average.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Air | 8 to 31 units | 0–100 | Flakes, .4 to 1 % wide, the near ones soft; in the cone of light they flash |
| Front | 26 to 32 units | 78–100 | Flashlight; ledge with its crust of snow and the boot prints |
| Hero | 39 to 44 units | 2–84 | The joint: nut, pin, front bar, one behind the other, each with its shadow on the next |
| Middle | 45 to 64 units | 25–87 | Back bar in the dark, then the rail with its snow |
| Back | 120 to 200 units | 75–87 | River with the mirrored lamps |
| Horizon | 200 to 900 units | 61–75 | Quay with cars, three rows of houses, lamps that climb, three rows of hills, each paler; the glow |

### Ground
There is no floor, we stand in front of a wall of steel at the height of our chest. Along the lower edge runs the ledge, a plate under a crust of frozen snow: soft lumps, no speckle, blue in the dusk and warm where the light falls back on it. In it the prints of two boots, side by side, toes to the joint, and the steps that led there from the left. No rust shows here: a bare place in the crust read as a hole. Behind it the rail with snow on its upper edges, and over it and through its crosses one looks down on the river and across to the town. No gap stays empty: behind every opening there is water, bank or sky.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -11.5, 3.2, 43 | -10.8, 3.4, 0 | 43° |
| 6 | -11.5, 3.2, 43 | -10.8, 3.4, 0 | 43° |
Nearly still, 43 units from the joint, a long arm. It sways by .1, as somebody breathes. Sharp: the front bar and the pin. The flashlight is a little soft, so is the rail; the town is out of focus, a lamp in it is a disc 1 % wide, but a house stays a house.

### Light and air
Three lights. The dusk is blue, comes from everywhere and most from above, and shows the dark parts just enough, #1e273a. The glow, old rose #af898a, stands low behind the valley, strongest at the left, x 10 to 40; it lights nothing near, only the upper edges of the rail take a light line from it. The flashlight comes from the lower left, warm #ffd494; it is strongest where the steel is nearest to it, low on the pin and left of it, #f1eadb, and falls off without a rim in every direction, to #343233 at the upper right. What it throws back is orange: it warms the snow in front of the joint, the left rim of the eye and the end of the back bar. Shadows fall to the upper right. In the cold air the cone can be seen from the glass at 51, 80 to the lit spot at 62, 62, faint, with a soft rim and a few bright flakes in it. Each layer behind the joint is paler than the one before it: rail #192036, first hill #65749e, second #71728f, third #82768c, glow #af898a. Behind the words nothing is brighter than the middle of the ground by more than .07 of the range, and from darkest to lightest it spreads over .11 to .18: sky #23314e, rim of the eye #272932. Darkest: the rust on the back bar and the slit, #000000.

### Seconds
| s | What happens |
|---|---|
| 0–.85 | The cut (fade): the old picture, the red bridge over teal water, goes out of focus, and out of the blur comes the dusk. Quiet on purpose: nobody heard this either, and the one hard sound belongs to beat 3. The clock of this scene starts with the cut |
| .5–1 | Dusk, snow and the lights of the town; the joint is only a shape in front of them |
| 1–3 | Event: a click, the flashlight comes on: weak at 1 s, nearly out at 1.1 s, full from 1.2 s on. Its pool first lies low on the left of the eye, its middle at 58, 62, then the flashlight comes to rest on its heap, the tail sinks below the picture, and the light climbs until it lies on the pin at 3 s, its middle at 66, 51. Out of the blue come paint, rust and the way this joint holds; the snow in front of it turns warm |
| 1.6–3.8 | The caption rises, word by word |
| from 3.8 | The picture stands. Snow falls through the light, the pool trembles by .3 %; over there smoke rises, five cars drive, the mirrored lamps break and close |

### Things
- crack, hair, bare steel, rust crust: stay, inside the joint where nobody sees them
- front bar, back bar, pin: stay
- washer: stays, hidden between the two bars
- heap of snow: stays
- flashlight: stays, comes on at 1 s and turns by 10° about its neck, where it lies on the heap, until 3 s; the place in the plan is the last one
- light of the flashlight: enters by action at 1 s, with the click
- ledge, boot prints, lattice rail, river, far bank, town, road lamps, dusk: stay
- 46 lights: stay dark on the water, hidden behind the ledge
- cars: move along the shore, they come and go behind the houses
- smoke: stays, keeps rising
- snow: stays, keeps falling

### Words and sound
Caption x 5, y 10–26, 76 px, two lines up to 61 % wide, "You could have stood here" and "with a flashlight in 1967."; under it the source line "Federal Highway Administration, 2017", 28 px, y 27–31. White, on dusk, the dark back bar and the dark rim of the eye; no strut and no lamp behind it. Sound: a low wind; `switch` at 1.0 s, the click of the flashlight; a very low hum under everything.

### Not like this
A disc of light with a hard rim. A black strip with five dots as a town. A string of lamps without houses and without a road. Snow like sand or clay. Boot prints like trenches. A sign with a name. A drawing of the joint with labels. A clean new part from a catalogue. A flashlight that hangs whole in the middle of the picture. A red circle or an arrow: nobody knows yet where to look. An even lit picture without a dark half. A crack that one can already see from outside.

### Hand-over
The pool of light on the pin and the slit under it. The lens goes there.

## Beat 2 · 11 s · "0.1 in deep, on the inside of the joint"

### Says
We go in where nobody could look: through the slit under the pin, on to the bare steel, and there it is. The light runs over it. Nobody outside notices.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| crack | 38–65 | 22–100 | #4c4538 #0b0701 | the gap, from lip to lip: x 40 to 50 at the lower edge, 45 to 53 at y 84, 49 to 59 at y 68, 53 to 60 at y 52, 56 to 61 at y 36, 60 to 64 at the horizon. Most of it is the left wall, lit at a slant, grey-brown, #877c68 near the hair and darker down to the lower edge, broken into small flat faces; only a strip along the right lip, 3 % wide, is black. The left lip is one bright cream line. Much darker than the steel and the rust beside it |
| rust crust | 24–76 | 23–100 | #d59953 #885125 | left of the crack 4 to 10 % wide, right of it 8 % at y 45 and 22 % at the lower edge; islands at x 17 to 37, y 42 to 57, and in the lower left corner, #4a3226 |
| hair | 46–79 | 28–38 | #d9b87c #412d16 | from 46, 29 over the crack at 58, 34 to 79, 37.5; its upper side lit, the right half dark against bright steel; 1 to 1.5 % thick |
| bare steel | 0–100 | 22–100 | #c8c6bf #535353 | brightest at x 62 to 92, y 30 to 55; the left half stays in half shade, #5a544c behind the words; pits at x 66 to 82, y 67 to 90 |
| underside of the pin | 0–100 | 0–22 | #010104 #000002 | without light, black; a soft dark edge to the steel at y 21 to 23 |
| caption | 5–36 | 10–44 | #eef2f4 | the number on black, its lowest quarter and the small lines on shaded steel |
| label | 81–87 | 36–39 | #17120d | "a hair", dark ink on bright steel, right of the end of the hair |
First frame = last frame of beat 1. The eye goes from the lower edge along the crack up to the hair and from there to the number.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 0.07 to 0.1 units | 70–100 | Lumps of rust, the left lip and the left wall of the crack, every grain to be seen, the lowest strip soft |
| Hero | 0.1 to 0.25 units | 35–70 | The crack at its widest, pits right of it |
| Middle | 0.2 to 0.3 units | 28–38 | The hair, across everything |
| Back | 0.3 to 1 units | 22–28 | The far end of the crack, steel out of focus |
| Horizon | 1 to 1.2 units | 20–22 | The steel sinks into the dark under the pin |

### Ground
The floor of the hole, bare steel, seen from the height of a blade of grass: .058 above it, less than two millimetres. Near the lens lumps of rust with their own shadows, a plain of grey steel with pits, flakes and dull shiny spots, no straight line anywhere. Towards the horizon it gets smoother and darker, and after 1.2 units it is gone in the dark; there the washer closes the slit, no light comes in from behind.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -11.5, 3.2, 43 | -10.8, 3.4, 0 | 43° |
| 1 | -11.33, 3.14, 35.8 | -10.6, 3.35, 0 | 43° |
| 1.5 | -8.74, 2.28, 25.2 | -7.59, 2.58, 0 | 43° |
| 2 | -4.9, 1, 14.4 | -3.14, 1.3, 0 | 43° |
| 2.5 | -2.53, 0.315, 7.02 | -0.75, 0.455, 0 | 43° |
| 3 | -0.48, 0.13, 3.09 | -0.104, 0.141, 0 | 43° |
| 3.4 | -0.044, 0.103, 1.58 | -0.01, 0.073, 0 | 43° |
| 3.7 | 0, 0.1, 0.98 | 0, 0.06, 0 | 43° |
| 4 | 0.012, 0.085, 0.628 | -0.011, 0.028, -0.011 | 49.7° |
| 4.5 | 0.031, 0.061, 0.34 | -0.028, -0.023, -0.028 | 60.4° |
| 5 | 0.034, 0.058, 0.223 | -0.03, -0.03, -0.03 | 62° |
| 6.2 | 0.034, 0.058, 0.17 | -0.03, -0.03, -0.03 | 62° |
| 11 | 0.034, 0.058, 0.17 | -0.03, -0.03, -0.03 | 62° |
One dive without a cut, from an arm's length to a hair's breadth: 43 units to .17. The distance shrinks by the same factor in the same time, with one soft start and one soft end, so it never seems to stop. In the slit the lens has .1 below and .15 above it. Outside and inside are one picture: floor, crack, ceiling and light stand there from the first second, nothing is switched on when we go in. From the hole on it sinks a little and tips its nose down. Focus follows the crack; inside it lies .13 in front of the lens and falls off softly to both sides.

### Light and air
The flashlight stays where it is, and its beam comes from below. It hits the underside of the pin and is thrown down on the steel: a warm pool #ffe1a8, a soft oval with its middle at x .03, z .34. A third of its light is left .09 to the left of the middle, .15 to the right of it and .1 in front of and behind it. The ceiling right above it glows orange-brown, #73441e. The rest of the floor has only the blue of the evening that comes in from outside, #192941 on the steel, #1a0702 on the rust.
From outside one sees of all this first a blue line along the lower edge of the slit, from 3 s on in the dark behind it a thin warm line, 5 % wide, orange in its middle where the crack begins. It leads the lens in and grows into the plain. At no moment is more than half of the picture black.
From 4.2 to 4.6 s we cross the pool. What lies ahead is dim, blue on the steel, #3c4453, brown on the rust, #1e0d07: horizon, crack and hair can be made out.
From 5.5 s on the pool wanders after us, from z = .34 to z = -.07 at 11 s, and widens to .13 in front and behind; its start is so soft that one notices it at 6.5 s. Its light falls steeply from above, a little from the right (.13 across for 1 down), at first from the front, in the end from behind. That is a liberty: the pin is a ceiling, no flashlight outside could do this. But the pin left the picture at 4.3 s, and nobody misses it. The left wall of the crack is lit halfway down, the right one stays dark, every lump of rust has a shadow. Fine dust hangs in it. Lightest #efd895 on the left lip and #dbd9d3 on the steel at 88, 48, darkest #0b0701 in the crack.

### Seconds
| s | What happens |
|---|---|
| 0–.7 | The old caption leaves upwards |
| 0–6.2 | The dive |
| 1–2.2 | Flashlight, ledge, rail, river, town and snow leave through the lower and the left edge. At 2 s only eye and pin fill the picture, with the slit as a dark curve |
| 2.4–3.6 | The slit opens like an eyelid: at 2.7 s a black curve under the pin, 5 % high, at 3.1 s 15 % high, at 3.5 s it reaches from y 15 to y 93. Along its lower edge the floor of the hole comes up, blue, from a line at 2.7 s to a third of the picture at 3.5 s, with the warm line at its far end. The painted edge of the bar leaves through the lower edge at 3.55 s, the front of the pin through the upper edge at 3.6 s |
| 3.6–4.3 | Inside. The pin is a rusty ceiling above us, y 0 to 23, and leaves through the upper edge at 4.3 s; below lies the plain, y 57 to 100, blue in front, lit at the back. The near end of the crack comes towards us and passes under us at 4.2 s |
| 4.6–6.5 | Out of the light into the dim. The crack is black and runs to the horizon, a hair lies across it |
| 6.5–9.5 | Event: the light comes after us from behind and runs over the plain: first the rust in front, then lip after lip of the crack, then the hair. The crack is suddenly a ravine |
| 7.3–9.5 | The number and its lines rise |
| 8.1–10 | The label comes up |
| from 10 | The picture stands. Dust drifts through the light |

### Things
- crack, hair, bare steel, rust crust: stay, now seen
- front bar, pin: stay, we are inside them
- light of the flashlight: moves over the crack as far as the hair
- flashlight, ledge, boot prints, lattice rail, river, far bank, town, road lamps, cars, smoke, dusk, snow: leave by camera between 1 and 2.5 s
- back bar: leaves by camera at 2 s
- heap of snow: leaves by camera at 2 s
- washer: stays, hidden in the dark behind the crack
- 46 lights: stay dark on the water, far below

### Words and sound
Figure "0.1 in" 210 px at x 6, y 10–27, on black; under it "deep, on the inside of the joint", 38 px, y 31–35; then the source line "Wikipedia, Silver Bridge, 2026 · NTSB finding, quoted in Structure Magazine, 2026", 28 px, two lines, y 37–43. White, up to 30 % wide; the steel behind the small lines is not lighter than #746e64. Label "a hair", 38 px, at x 81, y 36–39, dark. Sound: `whoosh` at .7 s, the wind dies away in the slit, a deep `creak` at 5.7 s; inside only the hum.

### Not like this
A black moment at the entrance. Light that is switched on when we go in. A second picture behind the black that begins somewhere else. A cross-section with a crack drawn in red. A crack like a lightning bolt. Brushed lines on the steel. A hair as thick as a rope or as thin as a line that nobody sees. A light that stops over the crack and points at it.

### Hand-over
The crack with its lit left wall. The lens tips into it.

## Beat 3 · 8 s · "46 people died that evening"

### Says
The walls break apart, and between them, far below, lies the river. One light for every person. Nothing else moves, and the speaker leaves this picture alone for a moment.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| 46 lights | 46–62 | 32–94 | #f9f0de #b0946e | two rows, each light a dot .6 % wide, no two closer than 2.4 % of the height, dark water between them. Left row from 47, 34 to 57, 91, right row from 50, 32.5 to 60.5, 89. One common glow round both, 6 % wide, faint |
| river | 5–95 | 0–100 | #26394e #010812 | narrow ripples, blue on their edges, most at x 55 to 85, y 0 to 55; the rest nearly black |
| left wall of the crack | 0–21 | 0–85 | #32414f #000000 | its lower edge runs from 24, 0 to 3, 100, a pale line against the water; large flat faces, as steel breaks, each tilted its own way, lit blue from below; along the lip the rust of beat 2, from 7, 3 to 0, 40 |
| right wall of the crack | 77–100 | 0–100 | #273f56 #000000 | the same mirrored, from 77, 0 to 98, 100; rust from 86, 0 to 100, 25 |
| snow | 0–100 | 0–100 | #a6b8cb #3e546b | flakes from .3 to 3 % wide, the largest soft, at 42, 10 and 56, 35 |
| caption | 5–31 | 10–41 | #eff3f5 | on the dark wall and dark water |
First frame = last frame of beat 2. The eye goes along the two rows, from far to near.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 0.05 to 0.3 units | 0–85 | Both walls, left and right; the lips have gone beyond the upper corners |
| Air | 1.2 to 30 units | 0–100 | Snow in five layers, large and soft near us, dust far below. It falls away from us |
| Hero | 36 to 47 units | 32–94 | The two rows of lights on the water |
| Ground | 36 to 67 units | 0–100 | The river, straight below us at the lower edge |

### Ground
The river fills everything between the walls: dark water with narrow ripples that run from the upper right to the lower left, a blue shine on their edges, calmer and darker in the left half. No bank, no wreck, no car. The break goes through the whole bar, along all of the hole, and each wall leans back by 41° as deep as one can see. From .08 below the lips on it gets darker, far down the light from the water draws its edge, so that one sees where steel ends and air begins. Of the back bar, the pin and the washer nothing is left behind the break: the chain has parted, all that hung on it has gone down.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 0.034, 0.058, 0.17 | -0.03, -0.03, -0.03 | 62° |
| 1 | 0.031, 0.054, 0.163 | -0.027, -0.048, -0.029 | 61.6° |
| 2 | 0.019, 0.039, 0.135 | -0.015, -0.115, -0.025 | 60° |
| 3 | 0.007, 0.024, 0.107 | -0.003, -0.182, -0.021 | 58.4° |
| 4 | 0.004, 0.02, 0.1 | 0, -0.2, -0.02 | 58° |
| 8 | 0.004, 0.02, 0.1 | 0, -0.2, -0.02 | 58° |
The lens sinks to .02 above the lips, comes to the middle of the crack and tips down until it looks into it, 61° below level. Soft start, soft end. From 1.6 to 4 s it trembles, at first by .5 % of the width, then less and less. From 3 s on the river is sharp.

### Light and air
The flashlight's light goes away between 1.4 and 3.7 s, evenly, as if somebody outside had turned round. By then the cold light of the river is there: from below, blue #1d2e40, it lies on the broken faces of both walls. Then the lights on the water: warm #ffc685, each with a hot core #f9f0de; between the rows the water glows brown, #977c5b. Nothing else is warm. Darkest: outside of the walls, #000000. The snow is blue-grey, over the lights a little warmer.

### Seconds
| s | What happens |
|---|---|
| 0–.7 | Number, lines and label leave upwards |
| 0–4 | The lens sinks and tips into the crack. The hair leaves through the upper edge at 2 s |
| 1.7 | The steel snaps. The picture trembles |
| 1.8–4.5 | Event: the walls break apart, from .045 to .11 at the lips and, because each leans back by 41°, nearly nine times as far half a unit below. Between them, first as a dark blue strip at x 38 to 65, the river opens with snow falling into it |
| 3.4–5.2 | The number and its lines rise |
| 3.6–6.4 | The 46 lights come up on the water, all together, slowly |
| from 6.4 | The picture stands. Ripples, snow, a trembling of the lights by 15 %, each in its own time |

### Things
- crack: changes, its walls part and stay apart
- front bar: changes, it is broken; its two faces are the walls
- hair: leaves by camera through the upper edge at 2 s
- bare steel, rust crust, pin, washer: leave by camera, above and behind us
- light of the flashlight: leaves by light, turned away until 3.7 s
- river: enters by action, the walls uncover it
- snow: enters by action, with the river
- 46 lights: change, they come up from 3.6 s on

### Words and sound
Figure "46" 210 px at x 6, y 10–27; under it "people died that evening", 38 px, y 31–35; then the source line "Federal Highway Administration, 2017", 28 px, y 37–40. White, up to 26 % wide, 15 % away from the nearest light. Sound: `snap` at 1.7 s, dry and loud, `boom` at 1.9 s, deep; then the wind rises with the gap, and only the wind stays.

### Not like this
Cars in the water, a wreck, people, crosses, candles. A number that counts up. Red light. Music. Lights in a neat grid or scattered like stars: they stand in two rows, as on a road. A cut from the crack to the river.

### Hand-over
The two rows of warm lights, the snow and the dark river. In the next scene the same evening goes on: the rows are the road lamps of a bridge, the river lies under it, and it snows.
