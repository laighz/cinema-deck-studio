# chain

**Claim:** The road hung on a chain, and every link of it had two bars. One bar broke, and nothing was left to hold the rest.
**Style:** A picture of its own, not a photograph: a snowy evening in few colours, soft glow round every lamp, clear and slightly simplified shapes, air between the layers. It belongs to the scenes before (dark river, snow, cream paint over rust) and after.
**Place:** A wide river in December, shortly after sunset. A chain bridge crosses it, away from the lens. A second bridge, a steel truss, crosses the same river farther up and stands in the picture from the first second. Town and wooded hills on the far bank, thin snow on everything.
**Units:** 1 unit is 1 m. x to the right, y up, z towards the lens. Water at y = 0, road of the chain bridge at y = 22, road of the second bridge at y = 18. The proportions of the bars are drawn, thicker and shorter than the real ones, so that two can be counted from the last row.

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| joint | 0, 25.5, 0 | 1.2 × 0.9 × 0.9 | the pin lies level, across the chain, its middle at y 25.95 |
| front chain | 0, 24.0, -20 | 0.8 × 21.6 × 56 | joints at y, z: J-1 24.82, 7.36 · J0 25.95, 0 (the joint) · J1 27.53, -7.28 · J2 29.54, -14.45 · J3 31.97, -21.5 · J4 34.76, -28.4 · J5 37.91, -35.16 · J6 41.37, -41.75 · J7 45.12, -48.19 (in the top beam of the tower) |
| back chain | 11, 25.5, -24 | 0.8 × 20.1 × 49 | the same chain on the other side of the road, from J0 on, same joints |
| road | 5.5, 21.2, -21 | 8.6 × 0.8 × 50 | x 1.2 to 9.8. Seven pieces, one under every joint J0 to J6, cut halfway between two joints at z = 3.6, -3.6, -10.9, -18, -25, -31.8, -38.5, -46. What lies nearer than z = 3.6 never comes into the picture and is not built |
| tower | 5.5, 0, -48.2 | 15.4 × 45.6 × 2.4 | two lattice legs, 1.4 m wide, at x = -1.5 and x = 12.5; a top beam from leg to leg at y 44.6 to 45.6, on which the chains lie at x = 0 and x = 11, 1.5 m inside the legs; from y = 29 upwards four fields of crossed braces between the legs |
| road behind the tower | 5.5, 21.2, -102 | 8.6 × 0.8 × 112 | begins at z = -46 between the legs, runs level to z = -158, where the slope of the far bank has risen to 22 m and takes it; piers under it at z = -108 and z = -134; two more chains run from the top beam down to its edges at z = -108, with a hanger every 7 m |
| second bridge | -180, 18, -170 | 300 × 10 × 8 | from x = -330 to x = -30, without its piers; two trusses at z = -166 and z = -174, lower chord y 18, upper chord y 26, a post at x = -83 and every 4 m from there; road between them at y = 18, .4 m thick on cross beams; piers from the water up to y 18 at x = -31, -71, -119, -167, -215, -263, -311; at x = -27 it comes ashore on a wall of pale concrete, 16 m wide at the top, 34 m at the water |
| plate | -83, 17.35, -166 | 1.5 × 1.3 × 0.08 | on the outer face of the front truss, its middle on the lower chord |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| joint | solid | round pin: a plain kit cylinder. Both ends: `nut` of this deck (hex nut out of "Nuts And Bolts"), same paint as the bars | pin 26 cm thick, 1.2 m long, x -.6 to .6; nuts 45 cm wide, 16 cm thick, at x = -.5 and .5. On the pin from left to right: bar of the upper link at x -.35, of the lower link at -.18, a gap of 21 cm, lower link at .18, upper link at .35. In the gap a flat steel strap, 8 cm wide, lies round the pin and carries the hanger | The hero. Without the pin two bars are only two bars; with it one sees what they hang on | its halves leave the pin in beat 2 |
| front chain | solid | `eyebar` of this deck (rod of a locomotive), `kit.models` with `size` 8.3 and `stretch` [1, 1, .5]; paint and rust with `paint` | 8 links, each of two equal bars side by side. The links take turns: J0 to J1 bars at x = -.35 and .35, J-1 to J0 and J1 to J2 at -.18 and .18, and so on. Bar 8.3 m long, 7.45 m from pin to pin, head 85 cm high, shaft 50 cm high, 15 cm thick. A plain pin without nuts at every joint except J0 | Two rails that run up to the tower: the count of two is the whole message. The gap between them shows the pale snow of the road and, higher up, the strip of light | broken; 7 links hang from the tower, the lower one falls out of the picture |
| back chain | solid | the same bars | 7 links from J0 on | Shows that the road hangs on both sides. Without it the bridge looks like half of one | breaks too, 6 links hang from the tower |
| hangers | solid | `girders` of this deck, a thin one, stretched | 14: from J0 to J6 of both chains straight down to the ends of the cross beams, 12 cm thick. So every piece of road hangs on two: one at the front chain (x = 0), one at the back chain (x = 11) | Say that the road hangs on the chain. Without them the road floats | fall with the road |
| road | solid | `kit.surface` asphalt with thin snow and two wheel tracks; edge beams, cross beams and rails from `girders` | 7 pieces, 7 m long; edge beam 80 cm high; under every joint a cross beam 11.4 m long that sticks out on both sides to x = 0 and x = 11 | The weight on the chain, and what is lost | falls into the river |
| road lamps | light | `lamp` of this deck (street lamp), warm glow and a pool of light on the snow | two rows at x = 1.2 and x = 9.8, masts 8 m high, at z = 4, -11, -26, -41 and behind the tower at -58, -73, -88; 14 in all | The two rows of lights from the scene before live on. They light the hero and show the way of the road into the depth | the front eight go out and fall with the road, the six behind the tower stay on |
| tower | solid | `girders`: every leg four H beams with crossed L bars between them | 45 m high | What the chain hangs on. It says how high all this is | stays |
| road behind the tower | solid | as the road, one piece, with chains and hangers of its own, on two `pier` | 112 m | The bridge goes on. After the fall it shows where the road was cut | stays |
| second bridge | solid | `girders` for chords, posts and diagonals; `pier` of this deck, stretched to 18 m | two trusses 8 m high, from post to post one diagonal, leaning left and right in turn, 75 fields; chords 50 cm, posts 40 cm, diagonals 30 cm thick, all of H beams with rivets along their edges; 6 piers; on the road a lamp every 12 m, 10 m high, so that it rises 2 m above the upper chord | The bridge of beat 3. Planted from the first second as a dark lace with a row of lamps | stays |
| plate | solid | a steel plate of the kit in the paint of the second bridge; bolt heads: the single rivet of `girders` (Rivet_low4) | 1.5 × 1.3 m, 44 heads of 5 cm in rows along the members. Five members meet on it: the chord from the left and from the right, the post from above, two diagonals from above at a slant | The opposite of the joint: here many ways carry the load | stays |
| river | solid | `kit.ocean`, amp .14, wind .5, grain .2, reflect | from bank to bank, 100 to 290 m, 5 m deep at the bridge | Depth under the road. It mirrors the last light, so the bars stand dark against it | stays |
| far bank | solid | `kit.terrain` with a plan; pines and bare shrubs from the library | shore through x, z: 60, -100 · 10, -104 · -30, -172 · -60, -330 · -200, -430 · -460, -560; from the shore up to 34 m at 90 m behind it, hills of 45 to 60 m farther back; 700 trees, 5 to 11 m | The far side has weight and an end. Without it the bridge leads into fog | stays |
| left bank | solid | the same terrain | shore through x, z: -180, 40 · -260, -60 · -330, -170 · -420, -330 · -600, -480; hills 25 to 50 m high, 60 m behind it | Closes the picture in beat 3. Before that it lies outside on the left | stays |
| town | solid | library house, lit windows | 46 houses, 6 to 9 m high, on the slope of the far bank, x 14 to 170, z -112 (4 m above the water) to -190 (34 m above it), in rows; 12 more at the foot of the left bank | People live here. Small warm dots give the scale | stays |
| sky | air | `kit.sky` with a ceiling, cover .8, edge .1; the last light lies on the horizon as a bright strip: brightest 2 to 4° above it, where it looks over the hills, and 20° to the left of -z, faded out 10° above it and 57° to both sides | whole width | Dark, calm ground for the words; the bright strip below it lets every bar stand out | stays |
| snow | air | `kit.flakes`, three sizes | 2400 flakes, slow, slanting to the left | The same evening as before. Near flakes are large and soft and give air between the layers | keeps falling |
| flashlight | solid | `torch` of this deck, yellow plastic | 24 cm long, 4 cm thick, head 6 cm, a cord at its tail | The one thing that runs through the talk: somebody is here and looks. It is beside our eye, as if in our own hand | stays, its tail below the lower edge |
| light on the steel | light | a spot from the head of the torch, half angle 7°, with a faint cone in the snow | round in the picture, because the torch is beside our eye | Says "this close" and is the door to the next scene | grows into the next scene |

## Life

**Here:** People live across the river and their windows and lamps burn; later our own hand holds the flashlight to the steel.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | snow | large soft flakes fall slowly past, slanting to the left | all |
| back | river | the water moves, 27 m below the lens | 1 |
| middle | front chain | the hanging chain swings by 2° | 2 |
| middle | back chain | the hanging chain swings by 2° | 2 |
| middle | light on the steel | the pool trembles by 1 cm as in a hand | 3 |

## Beat 1 · 6 s · "Each link was two bars. / There was no third."

### Says
Look at what held the road: two bars on a pin, and again two, all the way up. The eye runs along them and counts.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| joint, first | 48–81 | 38–80 | #c9bda6 #3a2f28 | large, lit from above by a road lamp outside the picture |
| joint | 59–78 | 63–87 | #c9bda6 #3a2f28 | the pin level across it, four heads on the pin, side by side |
| front chain | 50–83 | 2–100 | #a9a79f #2b2f36 | leaves through the lower edge at x 74 to 83; from the joint up to the tower: two bars side by side, 10 % of the width apart at the joint, 4 % at J1 (57, 39), one line from J3 on (53, 21) |
| back chain | 65–100 | 2–31 | #6d7178 #23282f | thinner, darker, runs into the right edge |
| road | 53–100 | 55–100 | #77808c #262c35 | seen from above, snow with two dark tracks; its left edge from 65, 100 to 53, 56 |
| road lamps | 51–98 | 21–42 | #ffe2b0 | the heads: left row 60, 21 · 55, 32 · 53, 36; right row 98, 21 · 74, 32 · 66, 36; both rows meet at the tower. Halo 3 % wide on the near ones |
| tower | 48–68 | 1–100 | #59616d #1d232b | its feet stand in the water behind the road |
| second bridge | 0–39 | 43–50 | #4a525d #1a2029 | chords at y 44 and 50, nine warm dots just above the upper one; two piers under it down to y 62 |
| bright strip | 0–100 | 28–44 | #e0b48c #8a7a78 | the last light, brightest at x 26 on the horizon (y 44), fades upwards until y 28 and to the right, weak from x 80 on |
| far bank | 0–100 | 36–73 | #67738a #222a37 | two ranges, the farther one paler; the shore a pale line of snow from 100, 73 over 39, 62 to 0, 51 |
| town | 55–100 | 39–67 | #ffcf8f #2a313c | windows, partly behind the road |
| river | 0–75 | 51–100 | #97877c #18222d | bright under the strip, dark in front |
| sky | 0–100 | 0–30 | #3c4a5e #161f2c | |
| caption | 6–46 | 9–26 | #eef0f0 | two lines and the source on the dark cloud |

The eye lands on the joint, the largest and best lit thing, and runs up the two bars to the tower. The road lamps could catch it: they are bright, but small, and they lead to the same tower.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Air | 0.5 to 3 m | 0–100 | 12 to 20 large soft flakes |
| Hero | 2 to 5 m | 62–100 | Joint and the first bars; paint, rust, snow on every upper edge |
| Middle | 10 to 52 m | 2–80 | The bars run up to the tower; road, hangers, lamps |
| Water | 40 to 400 m | 51–100 | River, 27 m below the lens |
| Back | 110 to 330 m | 38–73 | Second bridge, shore, town |
| Hills | 300 to 600 m | 36–46 | Two wooded ranges in blue air |
| Sky | far | 0–44 | Bright strip, above it a closed dark ceiling of snow cloud |

### Ground
Under the lens there is only air and the river 27 m below: dark, waves of 15 cm, long broken mirrors of the bright strip and of the lamps on the second bridge. The road is the nearest ground: thin snow, two dark wheel tracks, a rail along both edges. The river ends at the far bank in a pale line of snow.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -0.75, 26.35, 2.3 | -0.15, 25.8, -4 | 46° |
| 2.6 | -1.2, 27, 4.1 | -1.15, 26.5, -6 | 46° |
| 6 | -1.25, 27.1, 4.3 | -1.2, 26.55, -6 | 46° |
Draws back from the joint, fast at first, soft at the end. The lens stands beside the chain and a little above it and looks along it, so the bars are seen almost from their narrow side. Sharp from the joint to the tower, the far bank a little soft.

### Light and air
Key: the lamp of the left row at z = 4, its head at 1.6, 29.8, 3.6, above the picture and 5.4 m from the joint, warm #ffd9a0. It lights the upper edges, the edges that face us and the pin, and leaves the left faces of the bars in shade. Rim: the last light from ahead on the left, #e0b48c, a thin line along the left edges. Fill: dull blue from the snow clouds. Haze blue-grey, begins at 60 m, half at 400 m. Lamps have a soft glow. Lightest: the halos and the snow on the pin. Darkest #161f2c in the cloud and under the road.

### Seconds
| s | What happens |
|---|---|
| 0–2.6 | Event: the lens draws back from the one joint, and the chain behind it runs up to the tower |
| .4–1.4 | The caption rises, line by line |
| 2.6–6 | The picture stands. Snow falls, the water moves, the lens creeps back by 20 cm |

### Things
- joint: enters by the cut, large and in the middle
- front chain, back chain, hangers, road, road lamps, tower, road behind the tower, second bridge, plate, river, far bank, left bank, town, sky, snow: enter by the cut, all of it is there at second 0

### Words and sound
Caption x 6, y 9–22, 56 px, two lines: "Each link was two bars." and "There was no third.", white, on the dark cloud left of the tower; under it from 1.2 s on the source line "Wikipedia, Silver Bridge, 2026", y 23–26, 24 px. Sound: place `snow` (almost nothing, gusts), one low `creak` at 1.0 s.

### Not like this
The chain from the side, so that the back bar hides behind the front one. A chain of rings. Bars in the empty air without road and river. Everything grey in grey. A label with an arrow.

### Hand-over
The joint and the lens. The next beat breaks exactly the bar that is nearest to us.

## Beat 2 · 7 s · "One broke, and the chain / had nothing left."

### Says
The left bar tears, the right one slips off the pin. The chain is open, and the chain was the bridge. The damage runs from one spot to the whole, and the lens gives way with it.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| tower | 46–59 | 6–72 | #59616d #1d232b | stands, bare; the only upright thing |
| front chain | 48–50 | 7–72 | #c9b8a0 #2b2f36 | hangs straight down from the top beam, beside the left leg with a gap of sky between them, the last link in the water; the strip of light draws a thin bright line on it |
| back chain | 56–58 | 8–71 | #8d8f92 #23282f | the same beside the right leg, ends just above the water |
| road behind the tower | 39–57 | 35–44 | #77808c #262c35 | ends between the legs in a torn edge with bent rails; its six lamps burn |
| road | 52–66 | 70–92 | #6b7480 #1b222b | three pieces stick out of the water at a slant, 2 to 3 m high: those from J3 (62, 88), J4 (59, 82) and J6 (54, 74) |
| second bridge | 0–29 | 32–40 | #4a525d #1a2029 | whole, lamps on; piers down to y 51 |
| bright strip | 0–90 | 16–32 | #e0b48c #8a7a78 | brightest at x 6 on the horizon (y 32), weak from x 60 on |
| far bank | 0–100 | 25–55 | #67738a #222a37 | shore from 67, 53 over 46, 55 and 29, 48 to 0, 40 |
| town | 42–97 | 29–51 | #ffcf8f #2a313c | now to be seen where the road was |
| river | 0–100 | 40–100 | #8f8078 #18222d | wide and dark, rings spread from the pieces |
| sky | 0–100 | 0–25 | #3c4a5e #161f2c | |
| caption | 6–44 | 8–24 | #eef0f0 | two lines and the source |
First frame = last frame of beat 1. The place where the joint was is at 74, 43: open air. The eye goes to the bare tower, down the chain that hangs from it, to the pieces in the water. The windows of the town could catch it: they stay small points, and nothing there moves.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Air | 0.5 to 6 m | 0–100 | Flakes; from .6 s to 2.5 s also rust and snow that fell off the steel |
| Front | 40 to 60 m | 75–100 | Dark water with rings, the nearest piece of road |
| Hero | 70 to 82 m | 6–73 | Tower with two hanging chains, the empty place beside it |
| Middle | 80 to 145 m | 37–60 | The rest of the road, the shore of the far bank |
| Back | 150 to 330 m | 29–51 | Second bridge, town |
| Sky | far | 0–32 | As in beat 1 |

### Ground
The river takes the lower half: dark, with rings of 3 to 12 m round every place where a piece went in, broken by the mirror of the bright strip. It ends at the snow line of the far bank.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -1.25, 27.1, 4.3 | -1.2, 26.55, -6 | 46° |
| 1.4 | -1.35, 27.15, 4.6 | -1.2, 26.5, -6 | 46° |
| 2.3 | -6.5, 27.8, 11.5 | -2.6, 24, -14 | 48° |
| 3.5 | -16.5, 28.8, 21.5 | -4.2, 20.6, -25 | 50° |
| 4.3 | -19, 29, 24 | -4.5, 20, -26 | 50° |
| 7 | -19.3, 29, 24.3 | -4.5, 20, -26 | 50° |
Holds its breath beside the joint until both bars are gone, then flies backwards and to the left, away from the falling road, and stops.

### Light and air
As in beat 1, from the same side. When a piece of road goes, the lamps on it flicker for .2 s and die, so the picture gets darker from the front to the back; from 5 s on it lives from the bright strip, its mirror in the river, and the far lamps. The torn faces of the steel are bright and bare, #d9d4c8, for the first second. Darkest #161f2c under the cloud.

### Seconds
| s | What happens |
|---|---|
| 0–.5 | The old caption leaves upwards. A groan |
| .6 | Bang. The left bar of the link J0 to J1 tears where its shaft meets the lower head; that head stays on the pin, bright at the break; a puff of rust and snow, 1.5 m wide |
| .6–1.6 | The torn bar springs up by 25°, turns about J1 and swings down |
| .9–1.3 | The pin tips by 25°, its right end down. The right bar slides to that end, pushes the nut off and is free |
| 1.3–1.9 | Event: the chain is open. The lower link and the pin drop out of the picture, the 7 links above whip up and swing towards the tower |
| 1.5–2.8 | The road goes: at 1.5 s the piece under the joint then its neighbours towards the tower, the next one .22 s later each (J6 at 2.8 s). Until its turn comes a piece is held by its neighbour towards the tower. Then its front hanger is loose, it turns .7 s long about its back edge, held by the back hanger, until its front edge hangs 35° lower; the back hanger tears and it falls 21 m in 2.0 s, turning slowly. Its two hangers fall with it |
| 2.0 | The back chain parts at J1, its 6 upper links swing to the tower |
| 3.0–4.2 | The caption rises, in the calm upper left |
| 4.2–5.5 | Each piece hits the river, one after the other: splash 6 to 9 m high, then rings |
| 5.5–6.3 | The last spray falls back, both chains come to rest |
| 6.3–7 | The picture stands, and goes on standing while the presenter speaks. The chains swing by 2°, rings spread, snow falls as before |

### Things
- joint: leaves by action: breaks at .6 s, pin and heads fall with the lower link
- front chain: changes: 7 links hang from the tower at the end, the lower one falls out of the picture
- back chain: changes: parts at 2.0 s, 6 links hang from the tower at the end
- hangers: leave by action, they fall with the road
- road: changes: seven pieces fall by action, three of them stick out of the river at the end
- road lamps: change: the front eight die and fall with the road, the six behind the tower stay on
- tower, road behind the tower, second bridge, plate, river, far bank, left bank, town, sky, snow: stay

### Words and sound
Caption x 6, y 8–20, 52 px (at 56 the first line touches the tower), two lines, white, on the dark cloud; under it from 4 s on the source line "American Society of Civil Engineers, 2026", y 21–24, 24 px. Sound: `creak`, low, at .2 s; `slam` and `snap` together at .6 s, then half a second of nothing; `thud` at 1.3 s when the chain opens; `param('water')` rises from 1.6 s and falls after 5.5 s; one `splash` with a `thud` under it for every piece that hits the river, each a little lower; at the end only the place.

### Not like this
An explosion with fire. Cars or people in the fall. The whole bridge sinking as one piece. Pieces that fade out. Everything breaking at the same moment, so that nobody sees that it began with one bar. A red crack drawn on the steel.

### Hand-over
The second bridge, far left, is the only whole thing with lamps on. The next beat flies there.

## Beat 3 · 8 s · "24 months at most, as a rule. Since then someone has to come this close."

### Says
After that evening there is a rule: somebody comes, and comes so close that a hand torch reaches every bolt. The same view as in beat 1, along the steel into the depth, but here many members meet, and a light is on.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| plate | 72–89 | 17–72 | #e9d3a4 #4a4038 | seen at a slant, its near edge on the right; lit by the torch, rows of bolt heads, paint flaking at its edges |
| light on the steel | 72–86 | 35–59 | #fff0c8 #c79a5a | round, 24 % of the picture high, bright even core, soft edge |
| flashlight | 69–78 | 76–100 | #f0b51e #7a5207 | comes from the lower edge and points away from us, up to the plate; we see its back and the rim of its head |
| second bridge | 46–100 | 0–58 | #6f7681 #12171e | the front truss runs from the right edge into the depth and ends at 46, 57; posts at x 79, 61, 55, 53, then lace; the lower chord a line from the plate to 46, 57, below it open air; between the trusses a row of road lamps from 58, 5 to 47, 54 |
| bright strip | 70–100 | 40–57 | #d9a883 #7d6f70 | seen through the lattice, brighter to the right |
| left bank | 0–100 | 47–69 | #56627a #1c2431 | hills up to y 47, shore from 4, 69 to 76, 63; at its foot the windows of twelve houses at x 8 to 40 |
| river | 0–100 | 63–100 | #56606c #121a24 | 18 m below |
| sky | 0–47 | 0–47 | #35435a #141c28 | calm |
| caption | 6–42 | 8–42 | #eef0f0 | figure, two lines and the source |
First frame = last frame of beat 2. The eye goes along the flashlight to the round light on the plate and to the bolt heads in it. The flashlight has the strongest colour in the picture: it is cut by the lower edge and points at the plate, so it sends the eye on.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Torch | 0.3 to 0.6 m | 76–100 | The front half of the flashlight, a little out of focus |
| Air | 0.5 to 3 m | 0–100 | Flakes; those in the cone of the torch glitter |
| Hero | 2.8 to 4.3 m | 0–72 | Plate with its bolts, the five members that meet there |
| Middle | 7 to 60 m | 0–57 | Field after field of the front truss; behind it the road with its lamps and the back truss |
| Back | 60 to 350 m | 47–69 | Piers, left bank with houses |
| Sky | far | 0–57 | Dark ceiling at the left, the bright strip behind the lattice at the right |

### Ground
18 m of air, then the river: dark, waves of a hand's height, three broken mirrors of the lamps. The pier at x = -119 goes down through the lower edge at x 55, the next one stands in the water at x 49, y 56 to 81. The river ends at the left bank under a row of small lights.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -19.3, 29, 24.3 | -4.5, 20, -26 | 50° |
| 1.2 | -24, 15, -30 | -50, 12, -130 | 52° |
| 2.2 | -46, 9, -104 | -82, 17, -166 | 52° |
| 3 | -68, 15, -152 | -86, 18, -167 | 48° |
| 3.6 | -79.6, 17.7, -164.2 | -89.6, 18.3, -164.955 | 46° |
| 8 | -79.75, 17.7, -164.25 | -89.75, 18.3, -165.005 | 46° |
One flight in one breath: down on the left of the bare tower, which leaves the picture on the right within the first second, 9 m above the water towards the lamps of the second bridge, up to it, a turn to the left along its steel. Soft start, soft end. From 3.6 s it only creeps. Sharp on the plate, the depth a little soft.

### Light and air
The bright strip now stands to the right behind the lattice, so the truss is dark against it. The torch is the only strong light: warm #ffe0a0, from beside our eye, 3.1 m from the plate; around its pool everything falls back into blue. Because the light comes from where we look, the bolt heads throw no long shadows: each is a bright dot with a thin dark rim, and the paint shines a little in the middle of the pool. Lightest: the core of the pool. Darkest #12171e in the members beside it.

### Seconds
| s | What happens |
|---|---|
| 0–.6 | The old caption leaves |
| 0–3.6 | The flight |
| 3.4–4.2 | The torch rises into the picture from the lower edge, dark |
| 4.3 | Event: click. The light is on, the pool stands on the plate, the bolt heads shine |
| 4.3–5 | The pool moves 30 cm along the bolts and comes to rest |
| 4.4–5.8 | The figure and its lines rise |
| 5.8–8 | The picture stands. Snow in the cone, the pool trembles by 1 cm as in a hand |

### Things
- second bridge, plate: stay, now near
- flashlight: enters by action from the lower edge, in a hand below the picture
- light on the steel: enters by action, the click
- river, left bank, sky, snow: stay
- tower, front chain, back chain, road, road lamps, road behind the tower, far bank, town: leave by camera, they lie behind the lens

### Words and sound
Figure "24" 210 px at x 6, y 8–24; under it "months at most, as a rule", 44 px; then "Since then someone has to come this close.", 60 px, up to 36 % wide; then the source line "Code of Federal Regulations, 23 CFR 650.305 and 650.311", 24 px. White, on the dark sky. Sound: `param('wind')` swells with the flight and is gone at 3.6 s; `switch` at 4.3 s, the click of the torch; then only the place.

### Not like this
A new sheet with a new drawing. A black moment between the bridges. A person as a stiff figure. The torch floating in the middle of the picture, or whole. A plate without neighbours. The number across the lattice.

### Hand-over
The round light on the steel. The next scene opens out of it.
