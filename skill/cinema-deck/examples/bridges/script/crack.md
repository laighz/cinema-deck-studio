# crack

**Claim:** A crack a tenth of an inch deep, hidden inside a joint, ended a bridge and forty-six lives. From outside there was nothing to see.
**Style:** A picture of its own, not a photograph: one warm light in a blue dusk, few colours (cream paint, orange rust, night blue). Simple bodies, a disc, a cylinder, a bar, with rich skins. Inside the joint the steel is a landscape, soft in front and at the horizon. Every light has a glow.
**Place:** A joint in the chain that carries the Silver Bridge, high above the Ohio River, on a snowy evening in December 1967. Everything is there from the first second: both bars, the pin, the rail, the river below, and inside the joint the crack with a hair across it.
**Units:** 1 unit is 1 inch (2.54 cm). x to the right, y up, z towards the lens. Zero is the lowest point of the hole, at the mouth of the crack. Everything is true to scale except the river: it lies 36 units below, and its waves and lights are drawn as if these were metres. The scene is one computed world (`kit.world`, a picture worked out per pixel), outside and inside in the same formula; only the flashlight is a model.

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| crack | 0, -0.1, 0 | 0.045 × 0.1 × 1 | in the floor of the hole of the front bar, along z from .5 to -.5, its mouth at y 0 |
| hair | 0, 0.005, -0.07 | 0.17 × 0.008 × 0.08 | across the crack, turned by 24°, its left end farther away; its middle .005 above the steel, its ends .012 |
| front bar | 53, -8, 0 | 133.5 × 27.5 × 2 | a round eye, its middle at 0, 5.75, radius 13.75, with a hole of radius 5.75. The bar runs out of it to the right as far as x = 120, from y -.25 to y 11.75; where eye and bar meet, the outline is a soft curve of radius 5 |
| back bar | -66, -0.25, -2.6 | 108 × 12 × 2 | the same piece turned round: its eye, with the same hole, lies exactly behind the first one and is hidden by it; these numbers are the bar, which runs to the left from x = -12 to x = -120 |
| pin | 0.2, 0.25, -0.9 | 11 × 11 × 6.2 | lies along z through both eyes, from z = -4 to z = 2.2, radius 5.5. It touches the hole on the right, so a slit stays open: .47 wide on the left, .25 at the bottom, nothing on the right |
| washer | 0.2, -2.2, -1.3 | 15.9 × 15.9 × 0.56 | a ring round the pin between the two bars, from radius 5.45 to 7.95; it closes the slit from behind |
| nut | 0.2, 2.45, 2.6 | 7.6 × 6.6 × 1.5 | on the front end of the pin, six sides, a flat side up; out of its middle the round end of the bolt, radius 1.25, up to z = 4.05 |
| flashlight | -14.5, -9.8, 13.9 | 8.1 × 6.3 × 6.9 | the box of the slanting body. Its axis runs from the tail at -17.8, -8.9, 16.4 to the glass at -11.3, -4.4, 11.3 and on to the pin at 3.2, 5.6, 0 |
| ledge | 0, -9.6, 9 | 240 × 1 × 10 | from z = 4 to z = 14, its top at y -8.6; its front edge lies just below the picture |
| lattice rail | 0, -17.3, -20 | 240 × 13.3 × 1 | behind the bars, top edge at y -4 |
| river | -600 to 600, -36, -900 to 100 | 0.3 | under everything, seen through the rail first, straight below in beat 3 |
| far bank | -600 to 600, -36, -900 to -215 | 30 | low dark hills beyond the river with nine lights of a town at their foot |
| 46 lights | -4 to 7, -36, -29 to -3 | 0.3 | on the water, dark until beat 3. Two rows of 23, 3.1 apart; in a row 1.2 from light to light, each one up to .5 off its place. Left row from -3.8, -28.4 to 4.1, -2.7, right row from -.9, -29.3 to 7, -3.6 |
| snow | -60 to 60, -36 to 40, -60 to 40 | 0.1 | falls everywhere, down to the river |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| crack | solid | computed world (`kit.world`): cut out of the formula of the bar, fine shape switched on where it is larger than a pixel | 1. In the middle .1 deep and .045 wide at the mouth, closing to nothing at the bottom and at both ends. It winds: one slow wave .74 long, .01 to each side, on it small ones .27 long. Lips rounded, walls broken into small flat faces, each tilted its own way, with steps that run along the crack | The hero. The whole disaster fits into it. Close up it is a ravine, and the hair says how small it is | its walls stand apart, we look down between them |
| hair | solid | computed world, a bent cylinder | 1; .18 long (the box in the plan is shorter, because it lies turned), .003 thick, golden brown, bent up a little at both ends | The only thing whose size everybody knows. Without it nobody believes the number | leaves through the upper edge in beat 3 |
| bare steel | solid | computed world, skin `scaled` | the floor of the hole. Grey, not painted; pits .01 to .03 wide, some with a brown bottom; shiny where it mirrors the light. No brushed lines, no direction | The ground of beat 2, and the place no paint and no eye ever reached | leaves by camera in beat 3 |
| rust crust | solid | computed world, skin `rust` | 2 bands along the lips, the right one .06 wide, the left one .02 to .05, up to .005 high, lumpy, with torn edges; islands of it farther out | Orange on grey: the eye finds the crack from far away | leaves by camera in beat 3, a rest glows in the upper corners |
| front bar | solid | computed world, skin `flaked` for the paint, `rust` for the rust | 1; cream aluminium paint, a quarter of it gone to rust, most at the rims and under the hole | What an inspector saw: old, rusty, whole | broken |
| back bar | solid | the same | 1 | Says that this is a chain: here the next link begins. In the dark it is the calm ground for the words | leaves by camera in beat 2 |
| pin | solid | the same, more rust | 1 with its nut and the end of the bolt, edges cut off at a slant | Everybody sees at one glance how this holds. The slit under it is the way in, its underside is the ceiling inside | leaves by camera in beat 3 |
| washer | solid | computed world, dirty steel | 1, black-brown, no light ever reaches it | Without it the evening shines through the slit from behind, and the inside is no inside | leaves by camera in beat 3 |
| flashlight | solid | `torch` of this deck, `kit.model`, a scanned object in the computed picture | 1; 9.4 long, 1.7 thick, head 2.2; yellow plastic, a dark ring round the glass; its switch points away from us | Somebody is here and looks. We hold it: the hand is below the lower edge, so it does not float and its light may wander. Planted here for the next scenes | leaves by camera in beat 2, its light stays |
| light of the flashlight | light | the lamp of the world, a visible cone in the cold air | 1; warm, full strength up to 15° off its axis, gone at 37° | It decides what is seen. It passes over the crack, and outside nobody notices | turned away in beat 3 |
| ledge | solid | computed world, skins `flaked` and `rust` | 1 steel plate, frozen snow on it | Near ground at the lower edge. Without it the joint hangs in the air | leaves by camera in beat 2 |
| lattice rail | solid | computed world | 1; two bars and between them crossed flat bars, 1.8 thick, black, without rust. Drawn like a curtain round the lens, one cross every 10.4°; the frame table says where they meet | Says bridge, and that we stand high. Out of focus | leaves by camera in beat 2 |
| river | solid | `kit.waves` in the world | 1 sheet of dark water; ripples 1 to 3 units long and .2 wide, a calm patch here and there | The height in beat 1, the end of the story in beat 3 | stays |
| far bank | solid | computed world | 1, with 9 warm lights, each a soft disc because it is out of focus | Somebody lives here. Small and far, so that the joint is near | leaves by camera in beat 2 |
| dusk | air | computed sky | whole width; a little lighter low down | Quiet dark ground for the words, blue against the warm light | leaves by camera in beat 2 |
| snow | air | computed in layers | 4 layers outside, 5 over the river; flakes of 3 sizes | The evening and the cold. Over the river it shows how deep the fall is | keeps falling |
| 46 lights | light | computed: a hot core, a glow round it, a broken mirror image in the ripples | 46, warm | One light for every person, in two rows, where the two lanes of the road went down | stay |

## Life

**Here:** We hold the flashlight ourselves, our hand below the edge trembles a little, and somewhere across the river the lights of a town burn.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | snow | flakes fall past the near edge and flash in the light | 1 |
| middle | light of the flashlight | the pool trembles by .3 % as a hand does | 1 |
| back | snow | falls over the river, in 5 layers | 1 |
| middle | light of the flashlight | fine dust drifts through the light | 2 |
| front | snow | large soft flakes fall past us into the gap | 3 |
| middle | 46 lights | tremble by 15 %, each in its own time | 3 |
| back | river | the ripples move on the dark water | 3 |

## Beat 1 · 6 s · "You could have stood here with a flashlight in 1967."

### Says
We stand in front of the joint, a flashlight in the hand, and do everything right. The light shows all there is to see: old paint, rust, a pin. Nothing else.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| front bar, first | 45–100 | 2–84 | #081326 #000000 | dark, only its outline stands against the sky |
| front bar | 45–100 | 2–84 | #dad2bf #48352a | the eye fills x 45 to 92, its middle at 68, 43; on the right the bar goes on from y 25 to 61. The left and the upper rim stay dark, #14203a |
| crack | 67.8–68.2 | 59.8–60.4 | #000000 | not to be seen: inside the slit under the pin, less than a pixel. The light in there is hidden behind the edge of the bar. Here the next beat goes in |
| pin | 58–79 | 24–60 | #d6c3a7 #3c2212 | half cream, half rust; nut at x 64 to 76, y 32 to 53, end of the bolt at 70, 42; the slit is a dark line round its left and lower side |
| light of the flashlight | 53–95 | 8–82 | #f5f0e5 #bb8b5c | a round pool on the eye, hottest at 62, 62, soft rim; its left rim runs from x 53 at y 60 to x 63 at y 22, so the last word of the caption, which ends at x 61, still lies on the dark; inside it the shadows of pin and nut, two dark crescents to the upper right, up to 82, 25 |
| flashlight | 32–51 | 75–100 | #dea915 #825717 | comes from the lower edge at a slant, its dark ring at 49, 80 |
| back bar | 0–47 | 25–61 | #14203a #040d1a | dark blue with black patches of rust |
| lattice rail | 0–100 | 65–89 | #0e1d34 #000007 | flat bars crossed like a garden fence: they meet at the top edge at x 17, 32, 46 and 92, and just above the ledge at x 7, 25, 40, 53, 67 and 82; between x 50 and 85 the eye hides most of it |
| far bank | 0–100 | 61–70 | #16243c #0a1424 | a strip between bar and rail and in the upper corners of the crosses; four of the lights can be seen, at 13, 69 · 30, 68 · 41, 63 · 92, 69, discs 2 % wide, #b89468, partly behind the rail |
| river | 0–100 | 70–89 | #08162a #051022 | between the bars of the rail |
| ledge | 0–100 | 89–100 | #33445a #0a0f1c | thin frozen snow, brown rust in between |
| dusk | 0–100 | 0–25 | #36455f #172640 | lighter just above the bar |
| caption | 5–66 | 10–31 | #f1f1ec | on dusk and on the dark rim of the eye |
First frame: the same picture without the flashlight's light, everything dark blue, the flashlight itself a dull yellow, #a87e0c. The eye goes from the yellow flashlight along the cone of light to the pin.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Air | 8 to 31 units | 0–100 | Flakes, .4 to 1 % wide, the near ones soft; in the cone of light they flash |
| Front | 26 to 32 units | 75–100 | Flashlight; ledge with snow and rust |
| Hero | 39 to 44 units | 2–84 | The joint: nut, pin, front bar, one behind the other, each with its shadow on the next |
| Middle | 45 to 64 units | 25–89 | Back bar in the dark, then the rail |
| Back | 130 to 260 units | 70–89 | River |
| Horizon | 260 to 900 units | 61–70 | Far bank and the lights of the town |

### Ground
There is no floor, we stand in front of a wall of steel at the height of our chest. Along the lower edge runs the ledge, a plate with a crust of frozen snow, white-blue in the dusk, with brown rust where the snow has gone. Behind it the lattice rail, and through its crosses one looks down on the river. No gap stays empty: behind every opening there is water, bank or sky.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -11.5, 3.2, 43 | -10.8, 3.4, 0 | 43° |
| 6 | -11.5, 3.2, 43 | -10.8, 3.4, 0 | 43° |
Nearly still, 43 units from the joint, a long arm. It sways by .1, as somebody breathes. Sharp: the front bar and the pin. The flashlight is a little soft, rail, river and town are far out of focus.

### Light and air
Two lights. The dusk is blue, comes from everywhere and most from above, and shows the dark parts just enough, #14203a. The flashlight comes from the lower left, warm #ffd494; it is strongest where the steel is nearest to it, left of and below the pin, #f5f0e5, and weaker towards the upper right, #8f867a. Shadows fall to the upper right. In the cold air the cone can be seen, pale #595551, from 50, 78 to 58, 66. The dark rim of the eye behind the last words is not lighter than #56534f. Darkest: the rust on the back bar and the slit, #000000.

### Seconds
| s | What happens |
|---|---|
| 0–.85 | The cut (fade): the old picture, the red bridge over teal water, goes out of focus, and out of the blur comes the dusk. Quiet on purpose: nobody heard this either, and the one hard sound belongs to beat 3. The clock of this scene starts with the cut |
| .5–1 | Dusk and snow, the joint is only a shape |
| 1–3 | Event: a click, the flashlight comes on: weak at 1 s, nearly out at 1.1 s, full from 1.2 s on. Its pool first lies low on the left of the eye, its middle at 60, 60, then the hand lifts it until it lies on the pin at 3 s, its middle at 73, 44. Out of the blue come paint, rust and the way this joint holds |
| 1.6–3.8 | The caption rises, word by word |
| from 3.8 | The picture stands. Snow falls through the light, the pool trembles by .3 % as a hand does |

### Things
- crack, hair, bare steel, rust crust: stay, inside the joint where nobody sees them
- front bar, back bar, pin: stay
- washer: stays, hidden between the two bars
- flashlight: stays, comes on at 1 s and turns by 12° about its tail until 3 s; the place in the plan is the last one
- light of the flashlight: enters by action at 1 s, with the click
- ledge, lattice rail, river, far bank, dusk: stay
- 46 lights: stay dark on the water, hidden behind the ledge
- snow: stays, keeps falling

### Words and sound
Caption x 5, y 10–26, 76 px, two lines up to 61 % wide, "You could have stood here" and "with a flashlight in 1967."; under it the source line "Federal Highway Administration, 2017", 28 px, y 27–31. White, on dusk and the dark back bar. Sound: a low wind; `switch` at 1.0 s, the click of the flashlight; a very low hum under everything.

### Not like this
A drawing of the joint with labels. A clean new part from a catalogue. A flashlight that hangs whole in the middle of the picture. A red circle or an arrow: nobody knows yet where to look. An even lit picture without a dark half. A crack that one can already see from outside.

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
| 1–2 | Flashlight, ledge, rail, river and snow leave through the lower and the left edge. At 2 s only eye and pin fill the picture, with the slit as a dark curve |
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
- flashlight, ledge, lattice rail, river, far bank, dusk, snow: leave by camera between 1 and 2.5 s
- back bar: leaves by camera at 2 s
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
| 46 lights | 46–62 | 32–94 | #f9f0de #b0946e | two rows, each light a dot .8 % wide. Left row from 46.5, 33.5 to 56.5, 93, right row from 50, 32.5 to 61, 89. One common glow round both, 6 % wide, #44382f |
| river | 5–95 | 0–100 | #26394e #010812 | narrow ripples, blue on their edges, most at x 55 to 85, y 0 to 55; the rest nearly black |
| left wall of the crack | 0–21 | 0–85 | #32414f #000000 | its lower edge runs from 21, 0 to 0, 85; ridges along it like the pages of a thick book, blue on their lower sides; outside of them black, a last bit of rust at 13, 4 |
| right wall of the crack | 80–100 | 0–85 | #273f56 #000000 | the same mirrored, from 80, 0 to 100, 85; rust #282009 at 98, 7 |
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
The river fills everything between the walls: dark water with narrow ripples that run from the upper right to the lower left, a blue shine on their edges, calmer and darker in the left half. No bank, no wreck, no car. The break goes through the whole bar, along all of the hole, and each wall leans back by 43° as deep as one can see. From .14 below the lips on it gets darker, at .75 a tenth of the light is left, so nobody sees where steel ends and air begins. Of the back bar, the pin and the washer nothing is left behind the break: the chain has parted, all that hung on it has gone down.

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
The flashlight's light goes away between 1.4 and 3.7 s, evenly, as if somebody outside had turned round. By then the cold light of the river is there: from below, blue #1d2e40, it draws the ridges of both walls. Then the lights on the water: warm #ffc685, each with a hot core #f9f0de; between the rows the water glows brown, #977c5b. Nothing else is warm. Darkest: outside of the walls, #000000. The snow is blue-grey, over the lights a little warmer.

### Seconds
| s | What happens |
|---|---|
| 0–.7 | Number, lines and label leave upwards |
| 0–4 | The lens sinks and tips into the crack. The hair leaves through the upper edge at 2 s |
| 1.7 | The steel snaps. The picture trembles |
| 1.8–4.5 | Event: the walls break apart, from .045 to .11 at the lips and, because each leans back by 43°, nearly ten times as far half a unit below. Between them, first as a dark blue strip at x 38 to 65, the river opens with snow falling into it |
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
