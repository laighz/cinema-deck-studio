# chain

**Claim:** The road hung on a chain, and every link of it had two bars. One bar broke, and nothing was left to hold the rest.
**Style:** A picture of its own, not a photograph: a snowy evening in few colours, soft glow round every lamp, clear and slightly simplified shapes, air between the layers. It belongs to the scenes before (dark river, snow, cream paint over rust) and after.
**Place:** A wide river in December, shortly after sunset. A chain bridge crosses it, away from the lens. A second bridge, a steel truss, crosses the same river farther up and stands in the picture from the first second. Town and wooded hills on the far bank, thin snow on everything.
**Units:** 1 unit is 1 m. x to the right, y up, z towards the lens. Water at y = 0, road of the chain bridge at y = 22, road of the second bridge at y = 18. The proportions of the bars are drawn, thicker and shorter than the real ones, so that two can be counted from the last row.

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| joint | 0, 25.45, 0 | 1.3 × 1.0 × 0.9 | the pin lies level, across the chain, 1.2 m long; four heads on it |
| front chain | 0, 24.0, -20 | 0.8 × 21.6 × 56 | joints at y, z: 24.82, 7.36 · 25.95, 0 · 27.53, -7.28 · 29.54, -14.45 · 31.97, -21.5 · 34.76, -28.4 · 37.91, -35.16 · 41.37, -41.75 · 45.12, -48.19 (top of the tower) |
| back chain | 11, 24.0, -20 | 0.8 × 21.6 × 56 | the same chain on the other side of the road |
| road | 5.5, 21.2, -18 | 9 × 0.8 × 60 | x 1.2 to 9.8, from z = 12 to the tower; seven pieces of 8 m, cut at z = 10, 2, -6, -14, -22, -30, -38, -46 |
| tower | 5.5, 0, -48.2 | 12.4 × 45.6 × 2.4 | two lattice legs at x = 0 and x = 11, four fields of crossed braces between them above the road |
| road behind the tower | 5.5, 21.2, -77 | 9 × 0.8 × 56 | to the far bank, on its own two chains that run from the top of the tower down to the bank |
| second bridge | -180, 0, -170 | 300 × 26 × 8 | from x = -330 to x = -30; trusses 8 m high from y = 18 to 26, at z = -166 and z = -174; piers every 48 m, the first at x = -72 |
| plate | -83, 17.35, -166 | 1.5 × 1.3 × 0.08 | steel plate on the front truss of the second bridge where five members meet, upright, facing the lens side |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| joint | solid | library: hex nut (Objaverse ad975a4b143246919951f52dddbbd0ae) on both ends of a round pin; the pin is a plain kit cylinder | pin 26 cm thick, 1.2 m long; on it, from left to right: head of the upper link, head of the lower link, gap of 24 cm, lower link, upper link | The hero. Without the pin two bars are only two bars; with it one sees what they hang on | its halves leave the pin in beat 2 |
| front chain | solid | library: rod of a locomotive (Objaverse 59918a05848d485382c8f2d2942198d0, node Beam_2_2_TrainBody1_0), `kit.models` with `size` 8.3 and `stretch` [1, 1, .5]; paint and rust with `paint` | links of two bars side by side, 60 cm from bar to bar in the upper links and 30 cm in the lower ones, in turn; bar 8.3 m long, 7.45 m from pin to pin, head 85 cm high, shaft 50 cm high, 15 cm thick; 8 links | Two rails that run up to the tower: the count of two is the whole message. The gap between them shows the bright river | broken; the upper part hangs from the tower, the lower part falls out of the picture |
| back chain | solid | the same rods | 8 links | Shows that the road hangs on both sides. Without it the bridge looks like half of one | breaks too, hangs from the tower |
| hangers | solid | library girders (Objaverse 506c9743618f4d4aa28c24fbcf720036), thin | 1 from every joint straight down to the edge of the road, 12 cm thick; 14 | Say that the road hangs on the chain. Without them the road floats | fall with the road |
| road | solid | `kit.surface` asphalt with thin snow and two wheel tracks; edge beams, cross beams and rails from the girders | seven pieces of 8 m; edge beam 80 cm high | The weight on the chain, and what is lost | falls into the river |
| road lamps | light | library: lamp mast (Objaverse 9a09a3a47b03435f8d7d329d80e86516), warm glow and a pool of light on the snow | two rows, masts 8 m high at z = 4, -11, -26, -41 and behind the tower at -58, -73, -88 | The two rows of lights from the scene before live on. They light the hero and show the way of the road into the depth | the front eight go out and fall with the road, those behind the tower stay on |
| tower | solid | girders of the same kit: legs of four beams, crossed braces | 45 m high, legs 1.4 m wide | What the chain hangs on. It says how high all this is | stays |
| road behind the tower | solid | as the road, one piece | 56 m | The bridge goes on. After the fall it shows where the road was cut | stays |
| second bridge | solid | girders of the same kit; concrete piers (Objaverse 1fc9977759c245d0bc3af10ece4c6364) | two trusses with a zigzag of diagonals and a post every 6 m, 50 fields; 6 piers; a lamp every 24 m | The bridge of beat 3. Planted from the first second as a dark lace with a row of lamps | stays |
| plate | solid | a girder plate of the same kit with bolt heads of the kit | 1.5 × 1.3 m, 44 bolt heads of 5 cm in rows; five members leave it: left, right, up, and two at a slant | The opposite of the joint: here many ways carry the load | stays |
| river | solid | `kit.ocean`, amp .14, wind .5, grain .2, reflect | from bank to bank, 240 to 290 m | Depth under the road. It mirrors the last light, so the bars stand dark against it | stays |
| far bank | solid | `kit.terrain` with a plan; pines and bare shrubs from the library | shore through x, z: 60, -100 · 10, -104 · -30, -172 · -60, -330 · -200, -430; hills behind it 30 to 60 m high; 700 trees, 5 to 11 m | The far side has weight and an end. Without it the bridge leads into fog | stays |
| left bank | solid | the same terrain | shore through x, z: -180, 40 · -260, -60 · -330, -170 · -420, -330; hills 25 to 50 m | Closes the picture on the left | stays |
| town | solid | library house, lit windows | 46 houses, 6 to 9 m high, x 14 to 170, z -112 to -190, in rows up the slope; 12 more on the left bank | People live here. Small warm dots give the scale | stays |
| sky | air | `kit.sky` with a ceiling, cover .8, edge .1 | whole width | Dark, calm ground for the words; the bright strip below it lets every bar stand out | stays |
| snow | air | `kit.flakes`, three sizes | 2400 flakes, slow, slanting to the left | The same evening as before. Near flakes are large and soft and give air between the layers | keeps falling |
| flashlight | solid | the yellow library torch of the deck (`torch`) | 34 cm long, 6 cm thick | The one thing that runs through the talk: somebody is here and looks | stays, its tail cut by the lower edge |
| light on the steel | light | a cone and a round pool from the torch | pool 60 cm wide | Says "this close" and is the door to the next scene | grows into the next scene |

## Beat 1 · 6 s · "Each link was two bars. There was no third."

### Says
Look at what held the road: two bars on a pin, and again two, all the way up. The eye runs along them and counts.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| joint, at 0 s | 52–77 | 38–80 | #c9bda6 #3a2f28 | large, lit from the upper right by a road lamp outside the picture |
| joint | 61–77 | 62–87 | #c9bda6 #3a2f28 | |
| front chain | 50–100 | 2–100 | #a9a79f #2b2f36 | from the lower right up to the tower: two bars side by side, 9 % of the width apart at the joint, 3 % at the next one, one line at the top |
| back chain | 64–100 | 2–40 | #6d7178 #23282f | thinner, darker, runs into the right edge |
| road | 53–100 | 55–100 | #77808c #262c35 | seen from above, snow with two dark tracks |
| road lamps | 51–100 | 28–50 | #ffe2b0 | two rows that meet at the tower, soft halo 3 % wide on the near ones |
| tower | 49–67 | 1–100 | #59616d #1d232b | cut by nothing at the top; its feet stand in the water behind the road |
| second bridge | 0–39 | 44–62 | #4a525d #1a2029 | dark lace with eight warm dots |
| bright strip | 0–60 | 34–45 | #e0b48c #8a7a78 | the last light, brightest at x 18, gone at the right edge |
| far bank | 0–100 | 33–52 | #67738a #222a37 | two ranges, the farther one paler |
| town | 60–100 | 42–54 | #ffcf8f #2a313c | windows |
| river | 0–60 | 50–100 | #97877c #18222d | bright under the strip, dark in front |
| sky | 0–100 | 0–34 | #3c4a5e #161f2c | |
| caption | 6–48 | 9–24 | #eef0f0 | two lines on the dark cloud |

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Air | 0.5 to 3 m | 0–100 | 12 to 20 large soft flakes |
| Hero | 2 to 5 m | 62–100 | Joint and the first bars; paint, rust, snow on every upper edge |
| Middle | 10 to 52 m | 2–80 | The bars run up to the tower; road, hangers, lamps |
| Water | 40 to 400 m | 50–100 | River, 27 m below the lens |
| Back | 110 to 330 m | 38–62 | Second bridge, shore, town |
| Hills | 400 to 600 m | 33–46 | Two wooded ranges in blue air |
| Sky | far | 0–45 | Bright strip, above it a closed dark ceiling of snow cloud |

### Ground
Under the lens there is only air and the river 27 m below: dark, small waves, long broken mirrors of the bright strip and of the lamps on the second bridge. The road is the nearest ground: thin snow, two dark wheel tracks, a rail along both edges. The river ends at the far bank in a pale line of snow.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -0.75, 26.35, 2.3 | -0.15, 25.8, -4 | 46° |
| 2.6 | -1.2, 27, 4.1 | -1.15, 26.5, -6 | 46° |
| 6 | -1.25, 27.1, 4.3 | -1.2, 26.55, -6 | 46° |
Draws back from the joint, fast at first, soft at the end. The lens stands beside the chain and a little above it and looks along it. Sharp from the joint to the tower, the far bank a little soft.

### Light and air
Key: a road lamp above the upper right corner, outside the picture, 5 m from the joint, warm #ffd9a0. It lights the upper edges and the right faces of the bars and leaves their left faces in shade. Rim: the last light from ahead on the left, #e0b48c, a thin line along the left edges. Fill: dull blue from the snow clouds. Haze blue-grey, begins at 60 m, half at 400 m. Lamps have a soft glow. Lightest: the halos and the snow on the pin. Darkest #161f2c in the cloud and under the road.

### Seconds
| s | What happens |
|---|---|
| 0–2.6 | Event: the lens draws back from the one joint, and the chain behind it runs up to the tower |
| .4–1.4 | The caption rises, line by line |
| from 2.6 | The picture stands. Snow falls, the water moves, the lens creeps back by 20 cm |

### Things
- joint: enters by the cut, large and in the middle
- front chain, back chain, hangers, road, road lamps, tower, road behind the tower, second bridge, plate, river, far bank, left bank, town, sky, snow: enter by the cut, all of it is there at second 0

### Words and sound
Caption x 6, y 9–24, 66 px, two lines: "Each link was two bars." and "There was no third.", white, on the dark cloud left of the tower. Sound: wind over water, a slow creak of steel at 1.0 s.

### Not like this
The chain from the side, so that the back bar hides behind the front one. A chain of rings. Bars in the empty air without road and river. Everything grey in grey. A label with an arrow.

### Hand-over
The joint and the lens. The next beat breaks exactly the bar that is nearest to us.

## Beat 2 · 7 s · "One broke, and the chain had nothing left."

### Says
The left bar tears, the right one slips off the pin. The chain is open, and the chain was the bridge. The damage runs from one spot to the whole, and the lens gives way with it.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| tower | 47–60 | 6–73 | #59616d #1d232b | stands, bare; the only upright thing |
| front chain | 47–50 | 6–70 | #a9a79f #2b2f36 | hangs straight down from the top of the tower, the last link in the water |
| back chain | 55–59 | 6–66 | #6d7178 #23282f | the same on the other side |
| road behind the tower | 44–57 | 37–44 | #77808c #262c35 | ends at the tower in a torn edge with bent rails |
| road | 50–68 | 72–92 | #6b7480 #1b222b | three pieces stick out of the water at a slant, 2 to 3 m high |
| second bridge | 0–29 | 33–51 | #4a525d #1a2029 | whole, lamps on |
| bright strip | 0–70 | 24–33 | #e0b48c #8a7a78 | |
| far bank | 0–100 | 22–42 | #67738a #222a37 | |
| town | 57–100 | 32–44 | #ffcf8f #2a313c | now to be seen where the road was |
| river | 0–100 | 40–100 | #8f8078 #18222d | wide and dark, rings spread from the pieces |
| sky | 0–100 | 0–24 | #3c4a5e #161f2c | |
| caption | 6–44 | 8–22 | #eef0f0 | two lines |
First frame = last frame of beat 1.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Air | 0.5 to 6 m | 0–100 | Flakes; from 1 s to 3 s also rust and snow that fell off the steel |
| Front | 40 to 60 m | 75–100 | Dark water with rings, the nearest piece of road |
| Hero | 70 to 82 m | 6–73 | Tower with two hanging chains, the empty place beside it |
| Middle | 80 to 130 m | 37–60 | The rest of the road, the near shore line of the far bank |
| Back | 150 to 330 m | 30–51 | Second bridge, town |
| Sky | far | 0–33 | As in beat 1 |

### Ground
The river takes the lower half: dark, with rings of 3 to 12 m round every place where a piece went in, broken by the mirror of the bright strip. It ends at the snow line of the far bank.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -1.25, 27.1, 4.3 | -1.2, 26.55, -6 | 46° |
| 1.7 | -1.35, 27.15, 4.6 | -1.2, 26.5, -6 | 46° |
| 2.6 | -6.5, 27.8, 11.5 | -2.6, 24, -14 | 48° |
| 3.8 | -16.5, 28.8, 21.5 | -4.2, 20.6, -25 | 50° |
| 4.6 | -19, 29, 24 | -4.5, 20, -26 | 50° |
| 7 | -19.3, 29, 24.3 | -4.5, 20, -26 | 50° |
Holds its breath beside the joint until both bars are gone, then flies backwards and to the left, away from the falling road, and stops.

### Light and air
As in beat 1. When a piece of road goes, its two lamps flicker and die, so the picture gets darker from the front to the back; from 5 s on it lives from the bright strip, its mirror in the river, and the far lamps. The torn faces of the steel are bright and bare, #d9d4c8, for the first second.

### Seconds
| s | What happens |
|---|---|
| 0–.7 | The old caption leaves upwards. A groan |
| .9 | Bang. The left bar of the link above the joint tears where the shaft meets its lower head; the head stays on the pin, bright at the break; a puff of rust and snow, 1.5 m wide |
| .9–2.0 | That bar springs up by 25°, turns about its upper pin and swings down |
| 1.2–1.8 | The pin tips by 25°, its right end down. The right bar slides to that end and off it |
| 1.8–2.4 | Event: the chain is open. The lower links drop out of the picture, the upper ones whip up and towards the tower |
| 2.0–3.7 | The road goes: first the piece at the joint, then its neighbours, the next one .22 s later each. Every piece tips to our side by 35°, hangs for .3 s on the back hangers, tears off and falls 21 m, turning slowly |
| 2.4–5.2 | The front chain swings out and comes to rest along the tower |
| 2.9–5.2 | The back chain parts at z = -14, swings to the tower and comes to rest there |
| 3.0–4.2 | The caption rises, in the calm upper left |
| 3.3–5.6 | Each piece hits the river: splash 6 to 9 m high, then rings |
| from 5.6 | The picture stands. Rings spread, the chains move by 2°, snow falls as before |

### Things
- joint: leaves by action: breaks at .9 s, pin and heads fall with the lower links
- front chain: changes: the upper six links hang from the tower at the end, the lower two fall out of the picture
- back chain: changes: parts at 2.9 s, six links hang from the tower at the end
- hangers: leave by action, they fall with the road
- road: changes: seven pieces fall by action, three of them stick out of the river at the end
- road lamps: change: the front eight die and fall with the road, those behind the tower stay on
- tower, road behind the tower, second bridge, plate, river, far bank, left bank, town, sky, snow: stay

### Words and sound
Caption x 6, y 8–22, 66 px, two lines, white, on the dark cloud. Sound: groan at .3 s, one hard bang at .9 s, then half a second of nothing; steel on steel at 1.8 s; a deep rumble from 2.2 to 5 s with a dull hit for every piece; at the end only wind and water.

### Not like this
An explosion with fire. Cars or people in the fall. The whole bridge sinking as one piece. Pieces that fade out. Everything breaking at the same moment, so that nobody sees that it began with one bar. A red crack drawn on the steel.

### Hand-over
The second bridge, far left, is the only whole thing with lamps on. The next beat flies there, through the gap where the road was.

## Beat 3 · 8 s · "24 months at most, as a rule. Since then someone has to come this close."

### Says
After that evening there is a rule: somebody comes, and comes so close that the hand could touch the steel. The same view as in beat 1, along the steel into the depth, but here many members meet, and a light is on.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| plate | 72–89 | 25–70 | #e9d3a4 #4a4038 | lit by the torch, rows of bolts, paint flaking a little |
| light on the steel | 72–86 | 32–62 | #fff0c8 #c79a5a | an oval, because the plate is seen at a slant; a hard bright core, a soft edge |
| flashlight | 62–74 | 52–100 | #f0b51e #7a5207 | comes from the lower edge, points up to the right |
| second bridge | 46–100 | 0–100 | #6f7681 #12171e | a wall of steel that runs from the right edge into the depth and meets the horizon at x 46; seven fields can be counted, then it is lace |
| bright strip | 50–100 | 40–58 | #d9a883 #7d6f70 | seen through the lattice |
| river | 0–60 | 58–100 | #56606c #121a24 | 18 m below |
| left bank | 0–46 | 45–60 | #56627a #1c2431 | hills, at their foot the lamps of twelve houses |
| sky | 0–47 | 0–46 | #35435a #141c28 | calm |
| caption | 6–42 | 8–42 | #eef0f0 | figure and two lines |
First frame = last frame of beat 2.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Air | 0.5 to 3 m | 0–100 | Flakes; those in the cone of the torch glitter |
| Hero | 2 to 4.3 m | 25–100 | Torch, cone, plate with its bolts, the five members that meet there |
| Middle | 9 to 60 m | 0–60 | Field after field of the front truss; behind it the back truss and the lamps on the road |
| Back | 60 to 330 m | 45–62 | Piers, left bank with houses |
| Sky | far | 0–57 | Dark ceiling at the left, the bright strip behind the lattice at the right |

### Ground
18 m of air, then the river: dark, waves of a hand's height, three broken mirrors of the lamps. A pier stands in it at x 54, y 60 to 100. The river ends at the left bank under a row of small lights.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -19.3, 29, 24.3 | -4.5, 20, -26 | 50° |
| 1.2 | -24, 15, -30 | -50, 12, -130 | 52° |
| 2.2 | -46, 9, -104 | -82, 17, -166 | 52° |
| 3 | -68, 15, -152 | -86, 18, -167 | 48° |
| 3.6 | -79.6, 17.7, -164.2 | -89.6, 18.3, -164.955 | 46° |
| 8 | -79.75, 17.7, -164.25 | -89.75, 18.3, -165.005 | 46° |
One flight in one breath: down past the bare tower, 9 m above the water, up to the second bridge, a turn to the left along its steel. Soft start, soft end. From 3.6 s it only creeps. Sharp on the plate, the depth a little soft.

### Light and air
The bright strip now stands behind the lattice, so the truss is dark against it. The torch is the only strong light: warm #ffe0a0, from the lower left on the plate, 70 cm away; behind the plate everything falls back into blue. Every bolt throws a short shadow away from the torch. Lightest: the core of the pool. Darkest #12171e in the members beside it.

### Seconds
| s | What happens |
|---|---|
| 0–.6 | The old caption leaves |
| 0–3.6 | The flight |
| 3.4–4.2 | The torch rises into the picture from the lower edge, dark |
| 4.3 | Event: click. The light is on, the pool stands on the plate, the bolts throw shadows |
| 4.3–5 | The pool moves 30 cm along the bolts and comes to rest |
| 4.4–5.8 | The figure and its lines rise |
| from 5.8 | The picture stands. Snow in the cone, the pool trembles by 1 cm as in a hand |

### Things
- second bridge, plate: stay, now near
- flashlight: enters by action from the lower edge, in somebody's hand outside the picture
- light on the steel: enters by action, the click
- river, left bank, sky, snow: stay
- tower, front chain, back chain, road, road lamps, road behind the tower, far bank, town: leave by camera, they lie behind the lens

### Words and sound
Figure "24" 210 px at x 6, y 8–24, below it "months at most, as a rule" and "Since then someone has to come this close.", 44 to 60 px, up to 36 % wide, white, on the dark sky; the source line under them, small. Sound: wind that swells with the flight and drops at 3.6 s, the click of the torch at 4.3 s, then a low steady hum.

### Not like this
A new sheet with a new drawing. A black moment between the bridges. A person as a stiff figure. The torch floating in the middle of the picture. A plate without neighbours. The number across the lattice.

### Hand-over
The round light on the steel. The next scene opens out of it.
