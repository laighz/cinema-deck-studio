# chain

**Claim:** The road hung on a chain, and every link of it had two bars. One bar broke, and nothing was left to hold the rest.
**Style:** Painted, not photographed: soft warm light against blue and violet shade, clear shapes that are a little blocky, rich copies, haze that makes every layer paler than the one before it. The same hand as the scene with the two arches. Steel and snow close to the lens show brush strokes, not grain.
**Place:** A wide river at a bend, two bridges, a small town. Beats 1 and 2: December 15, 1967. The American Society of Civil Engineers gives 4:58 p.m. for the fall, the sun of that day set there at 5:07 p.m. (computed), so in beat 1 it stands a hand above the hills, in the southwest, and in beat 2 it goes. Snow lies on both banks. Beat 3: today, a bright soft morning in the green year, at the second bridge. River, banks, hills, town and both bridges stand in the scene from the first second and never change their places; only light, snow and leaves change.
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
| queue | 7.6, 22, -76 | 1.9 × 1.5 × 158 | 19 cars in the right lane from the lens to the town, 5.3 to 5.6 m long, uneven gaps; one on 6 of the 7 pieces of road (none on the piece of J1, which the lower edge of the picture cuts), 13 behind the tower |
| second bridge | -180, 18, -170 | 300 × 10 × 8 | from x = -330 to x = -30, without its piers; two trusses at z = -166 and z = -174, lower chord y 18, upper chord y 26, a post at x = -83 and every 4 m from there; road between them at y = 18, .4 m thick on cross beams; piers from the water up to y 18 at x = -31, -71, -119, -167, -215, -263, -311; at x = -27 it comes ashore on a wall of pale concrete, 16 m wide at the top, 34 m at the water |
| cars | -180, 18, -170 | 300 × 1.5 × 5 | 16 on the second bridge, in two lanes at z = -168.3 and z = -171.7, gaps of 8 to 60 m |
| plate | -83, 17.35, -166 | 1.56 × 1.12 × 0.07 | on the outer face of the front truss, its middle on the lower chord |
| tow | -60, 0, -118 | 9 × 9 × 56 | a tug of 19 m behind two barges of 18 m in a row, bows towards -z; in beat 3 a second one lies at -190, 0, -118 |
| street lamps | 14 to 170, 3, -170 to -112 | 6 | 46 lamp posts, 5 m high, along the quay and three lanes up the slope |
| gulls | -60 to -20, 5 to 14, -120 to -60 | 1.2 | 16 behind the tow |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| joint | solid | pin: a plain round bar of the kit. Both ends: `nut` of this deck (hex nut out of "Nuts And Bolts"), same paint as the bars | pin 26 cm thick, 1.2 m long, x -.6 to .6; nuts 45 cm wide, 16 cm thick, at x = -.5 and .5. On the pin from left to right: bar of the upper link at x -.35, of the lower link at -.18, a gap of 21 cm, lower link at .18, upper link at .35. In the gap a flat steel strap, 8 cm wide, lies round the pin and carries the hanger | The hero. Without the pin two bars are only two bars; with it one sees what they hang on. The low sun paints its left side gold, the snow on it is blue on the right | its halves leave the pin in beat 2 |
| front chain | solid | bars cut from plate with round eyes (`kit.extrude`), dull silver-grey paint over dark steel, rust that eats in from the edges, bare metal round the pin, painted in the shader | 8 links, each of two equal bars side by side. The links take turns: J0 to J1 bars at x = -.35 and .35, J-1 to J0 and J1 to J2 at -.18 and .18, and so on. Bar 8.3 m long, 7.45 m from pin to pin, head 85 cm high, shaft 50 cm high, 15 cm thick. A plain pin without nuts at every joint except J0 | Two rails that run up to the tower: the count of two is the whole message. Left faces gold, a clean blue shade between the two bars, snow along both upper edges | broken; 7 links hang from the tower, the lower one falls out of the picture |
| back chain | solid | the same bars | 7 links from J0 on | Shows that the road hangs on both sides. Without it the bridge looks like half of one | breaks too, 6 links hang from the tower |
| hangers | solid | `girders` of this deck, a thin one, stretched | 14: from J0 to J6 of both chains straight down to the ends of the cross beams, 12 cm thick. So every piece of road hangs on two: one at the front chain (x = 0), one at the back chain (x = 11) | Say that the road hangs on the chain. Without them the road floats | fall with the road |
| road | solid | slab of the kit with thin snow, two pairs of wheel tracks and the long shadows of the hangers; edge beams, cross beams and rails from `girders` | 7 pieces, 7 m long; edge beam 80 cm high; under every joint a cross beam 11.4 m long that sticks out on both sides to x = 0 and x = 11 | The weight on the chain, and what is lost | falls into the river |
| road lamps | light | `lamp` of this deck (street lamp), warm glow, a pool of light on the snow | two rows at x = 1.2 and x = 9.8, masts 8 m high, at z = 4, -11, -26, -41 and behind the tower at -58, -73, -88; 14 in all | The two rows of lights from the scene before live on. They come on one after the other in beat 1 and show the way of the road into the depth | the front eight go out and fall with the road, the six behind the tower stay on |
| tower | solid | `girders`: every leg four H beams with crossed L bars between them | 45 m high, grey-blue paint, a warm line on every edge that looks to the sun | What the chain hangs on. It says how high all this is | stays |
| road behind the tower | solid | as the road, one piece, with chains and hangers of its own, on two piers of concrete | 112 m | The bridge goes on. After the fall it shows where the road was cut | stays |
| queue | solid | library: "Chrysler Saratoga 1960", "1965 Chevrolet C10", "Old truck", tinted cream, turquoise, brick red, dark blue, mustard | 19 vehicles that wait for the lights of the town, red tail lamps, small clouds from the exhausts; the last 4 of them drive up and stop during beat 1, 3 come towards us and leave | It is the rush hour of a Friday, ten days before Christmas; the American Society of Civil Engineers calls the bridge packed. The 7 on the pieces go down with them and the water closes over them, no person is shown. 13 stand on behind the tear, their brake lamps burn | 7 fall with the road, 13 stay |
| second bridge | solid | `girders` near the plate, plain bars farther off; pale piers of stone, each a tapered wall with one arch through it, a coping and a base | two trusses 8 m high, from post to post one diagonal, leaning left and right in turn, 75 fields; chords 50 cm, posts 40 cm, diagonals 30 cm thick, all of H beams with rivets along their edges; 7 piers; on the road a lamp every 12 m, 10 m high, so that it rises 2 m above the upper chord. Paint: dull grey in 1967, fresh pale green-blue today | The bridge of beat 3. Planted from the first second as lace before the sun | stays |
| cars | solid | in 1967 the models of the queue, today "sedan", "van", "coach" and "lorry" as in the scene with the arches | 16, both directions, 9 m/s in winter, 13 m/s today, never in step | Traffic goes on over there while our road is gone; today it runs by behind the lattice, an arm's length from the plate | stays |
| plate | solid | a rolled sheet of the kit, 3 cm thick, a little bent, one corner pulled out, on a smaller packing plate, square below and tapered above, in the paint of the second bridge, worn to bare metal along its edges; bolt heads: the single rivet of `girders` (Rivet_low4) | 1.56 × 1.12 m, 44 heads of 5 cm in rows along the members. Five members meet on it: the chord from the left and from the right, the post from above, two diagonals from above at a slant. Rust only in the seams, a stroke of yellow chalk where the last visitor stopped | The opposite of the joint: here many ways carry the load. It hangs on the side of the truss that the sun does not reach, that is why somebody needs a flashlight by day | stays |
| river | solid | `kit.living.river`: level strokes, each one mirrors its own piece of sky, wakes, the mirror of banks and bridges | from bank to bank, 290 to 480 m, 5 m deep at the bridge | Depth under the road. It carries the sun as a broken road of gold, later the last light, later the morning | stays |
| tow | solid | library "tugBoat_wip" with "Simple Barge", barges filled with dark coal under snow | tug 19 m, barges 18 m, a wake of 120 m, smoke from the funnel, a lamp at the mast | Work goes on on the river. It gives the left half of the picture a scale and a direction, into the sun | stays |
| gulls | solid | `kit.living.flock` | 16, wing beats with pauses, behind the tow | They belong to the wake of the tow; without them the left half has only things that glide, nothing that turns | stay |
| far bank | solid | land of the kit: quay, steep head under both bridges, slope with gardens, wooded hills | shore through x, z: 760, -150 · 170, -108 · 90, -103 · 60, -100 · 10, -104 · -30, -172 · -62, -330 · -104, -600 · -176, -1000 · -330, -1600; from the shore up to 34 m at 100 m behind it, hills of 60 to 80 m farther back | The far side has weight and an end. Without it the bridge leads into fog | stays |
| left bank | solid | the same land | shore through x, z: -180, 40 · -260, -60 · -330, -170 · -420, -330 · -520, -600 · -660, -1000; meadows and fields in strips at the foot, hills 35 to 60 m high, 100 to 250 m behind it | Closes the picture in beat 3. Before that only its far end can be seen on the left | stays |
| hills | solid | land of the kit, three rows in the haze | crests at 1.5, 3 and 5.5 km, 60 to 420 m high, open towards the sun | Every row is paler than the one before it; without them the sun stands over nothing | stay |
| woods | solid | `kit.living.foliage` with real leaves, firs of the kit, plain puffs only beyond 900 m | 2,600 trees, 5 to 16 m: crowns in groups, firs between them, gaps. In winter the crowns are violet-brown twigs with snow on them, today full green leaves in five tones, a few in flower | The banks are alive. The user chose a picture for its trees | change with the year |
| town | solid | `kit.living.houses`: gabled houses, flat roofed shops of brick along the quay, two churches; lit windows | 150 houses, 6 to 13 m high, on the slope of the far bank, x 14 to 230, z -112 to -260: a row of shops at the quay, lanes above it, gardens and trees between, thinner towards the rim | People live here. In beat 2 nothing in it changes, that is what hurts | stays |
| street lamps | light | `kit.living.sparks` on thin posts | 46, warm, of different strength; 60 small coloured bulbs over the quay | It gets dark and somebody switches them on, one group after the other | stay |
| chimney smoke | air | `kit.living.smoke` | 14 chimneys, 12 to 20 m high, all leaning to the left with one wind | Stoves burn, supper is on: the town works with the windows and the lamps as one evening. Without it the roofs are a model railway | stays |
| village | solid | the houses of the town; a landing stage with library "rowboat" | 26 houses and a church at the foot of the left bank, x -330 to -270, z -130 to 30; one landing stage of 30 m, 6 boats | Somebody lives at the other end, too; in beat 3 it is the place the eye comes to rest at | stays |
| sails | solid | library "Sailboat 1" | 5, white, ochre and brick red, hulls 9 to 12 m long, between the village and the second bridge | A free morning on the same river | stay |
| sky | air | `kit.living.dome`: gradient, wide glow, heaps of cloud with a flat foot, thin streaks | whole width | Blue and calm above, where the words stand; the glow keeps to the lowest 14° | stays |
| sun | light | disc and glow of the dome, `kit.glare` | disc 1° wide, glow 14° wide; at 13° to the left of -z, 2° above the horizon; in beat 3 at 80° to the left of -z, 18° high | It says what hour it is, and one sees it go | sets in beat 2, rises for beat 3 |
| snow | air | `kit.flakes`, two sizes | 700 flakes, slow, slanting to the left, bright only against the sun; today the same grains are the wool of the poplars, a third as many, and rise a little | The same evening as in the scene before. Near flakes are large and soft and give air between the layers | keeps falling, turns into wool |
| flashlight | solid | `torch` of this deck, yellow plastic | 24 cm long, 4 cm thick, head 6 cm, a cord at its tail | The one thing that runs through the talk: somebody is here and looks. It is beside our eye, as if in our own hand | stays, its tail below the lower edge |
| light on the steel | light | a spot from the head of the torch, half angle 7° | round in the picture, because the torch is beside our eye; hot in the middle, soft at the rim, every rivet throws a short shadow away from it | Says "this close" and is the door to the next scene | grows into the next scene |

## Life

**Here:** The town comes home from work: cars queue for its lights, stoves are lit, somebody switches the lamps on, a tow goes up the river with coal. In beat 3 our own hand holds the flashlight to the steel, while the traffic of a morning passes behind it and the first sails are out.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | snow | large soft flakes drift past, slanting to the left, gold against the sun; in beat 3 wool of the poplars, slower, rising a little | all |
| middle | queue | cars pass at 11 m/s, join the end, brake lamps go on; then exhaust clouds rise in the cold | 1 |
| middle | tow | glides away at 1.6 m/s, its wake opens, gulls behind it | 1, 2 |
| middle | front chain | the hanging chain swings by 2° | 2 |
| back | chimney smoke | rises 15 m and leans to the left | 1, 2 |
| back | street lamps | come on group by group in beat 1, burn on in beat 2 | 1, 2 |
| back | cars | 16 of them run over the second bridge in both directions, 9 m/s, today 13 m/s | all |
| front | light on the steel | the pool trembles by 1 cm as in a hand | 3 |
| middle | cars | pass behind the lattice, 5 to 40 m away, 13 m/s | 3 |
| back | sails | glide with their wakes, 1.5 m/s, gulls over them | 3 |

## Beat 1 · 6 s · "Each link was two bars. / There was no third."

### Says
Look at what held the road: two bars on a pin, and again two, all the way up. The eye runs along them and counts. Round them an ordinary evening.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| joint, first | 48–81 | 38–80 | #e8c48c #3c3a55 | large, its left side in the last sun |
| joint | 59–78 | 63–87 | #e8c48c #3c3a55 | the pin level across it, four heads on the pin, side by side |
| front chain | 50–83 | 2–100 | #e3bd88 #45435f | leaves through the lower edge at x 74 to 83; from the joint up to the tower: two bars side by side, 10 % of the width apart at the joint, 4 % at J1 (57, 39), one line from J3 on (53, 21) |
| back chain | 65–100 | 2–31 | #a98d7e #3a3c58 | thinner, darker, runs into the right edge |
| road | 53–100 | 55–100 | #8d93b0 #4a4c62 | seen from above, blue snow with dark tracks, gold strokes between the shadows of the rail; its left edge from 65, 100 to 53, 56 |
| road lamps | 51–98 | 21–42 | #ffe2b0 | the heads: left row 60, 21 · 55, 32 · 53, 36; right row 98, 21 · 74, 32 · 66, 36; both rows meet at the tower. Just lit, small halos |
| tower | 48–68 | 1–100 | #8d7f86 #3a3f5a | its feet stand in the water behind the road; gold lines on the left edges |
| queue | 57–100 | 44–96 | #a8544a #2f3148 | turquoise and grey-brown cars near us, then smaller and smaller to the tower and behind it, red lamps and pale clouds |
| second bridge | 0–39 | 43–50 | #6b5a62 #3b3a52 | dark lace before the glow, chords at y 44 and 50, cars with lamps on it; two piers under it down to y 62 |
| sun | 32–36 | 37–42 | #fff6e0 | disc just above the farthest hills; glow #f6b874 out to 9 % round it, #c98a8c at 20 % |
| tow | 18–33 | 60–78 | #5c4a50 #2c2b40 | dark in the gold water, bow to the upper right, wake opens to the lower left |
| hills | 0–60 | 37–46 | #a98a9c #7d7494 | three rows, the farthest nearly the colour of the glow, open under the sun |
| left bank | 0–12 | 41–47 | #7e7391 #544f70 | far end of the bank, in haze, before the hills |
| far bank | 38–100 | 32–75 | #a7a5c4 #4b4a68 | steep head under both bridges, slope of the town, shore a pale line of snow |
| woods | 38–100 | 30–50 | #8b7590 #3f3c56 | crest of the slope, violet crowns with snow, firs between them |
| town | 58–100 | 38–70 | #e0b590 #4c4a6a | seen between the hangers and through the rail: snow on every roof, gold on the left walls, first windows lit |
| street lamps | 60–100 | 45–70 | #ffc880 | come on from 2.6 s, quay first |
| chimney smoke | 62–100 | 32–55 | #d9c0c0 | leans to the left, pale before the woods |
| river | 0–75 | 46–100 | #d99a78 #4a5578 | a road of gold strokes at x 26 to 44, slate blue and violet beside it |
| sky | 0–100 | 0–44 | #3a4a80 #e2a988 | deep blue above, rose at y 30, the glow below; thin streaks lit from beneath |
| snow | 0–100 | 0–100 | #ffe2b8 | few, bright near the sun |
| caption | 6–46 | 9–26 | #fbf7ef | two lines and the source on the calm blue |

The eye lands on the joint, the largest and best lit thing, and runs up the two bars to the tower. The sun could catch it: it stands on the other side of the picture, small, and its gold comes back on the left faces of the bars.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Air | 0.5 to 3 m | 0–100 | large soft flakes |
| Hero | 2 to 5 m | 62–100 | Joint and the first bars; paint, rust, snow on every upper edge |
| Middle | 10 to 52 m | 2–80 | The bars run up to the tower; road, hangers, lamps |
| Water | 40 to 1600 m | 46–100 | River, 27 m below the lens, tow in the gold |
| Back | 110 to 330 m | 38–73 | Second bridge, shore, town, woods |
| Hills | 600 to 5500 m | 37–46 | Far ends of both banks, three rows of hills in violet air |
| Sky | far | 0–44 | Glow, streaks, above them calm blue |

### Ground
Under the lens there is only air and the river 27 m below, slate blue, in level strokes; from x 26 to 44 they are gold. The road is the nearest ground: thin blue snow, dark wheel tracks, the shadows of rail and hangers in long stripes. The river ends at the far bank in a quay with a pale edge, at the left it runs out between the hills towards the sun.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -0.75, 26.35, 2.3 | -0.15, 25.8, -4 | 46° |
| 2.6 | -1.2, 27, 4.1 | -1.15, 26.5, -6 | 46° |
| 6 | -1.25, 27.1, 4.3 | -1.2, 26.55, -6 | 46° |
Draws back from the joint, fast at first, soft at the end. The lens stands beside the chain and a little above it and looks along it, so the bars are seen almost from their narrow side. Sharp from the joint to the hills.

### Light and air
Key: the last sun, warm #ffb06a, from the left and a little ahead, 14° high, on the left faces of the bars, the left walls of the town, the edges of the tower; what it does not reach is blue-violet #4a4c78, never grey, never black. The disc itself stands farther to the right in the picture, 13° left of the road, and draws a glowing line along every edge before it. Haze violet #8d7fa8 away from the sun, rose gold towards it, half at 900 m. The lamps are lit and still weaker than the sky. Lightest: the disc and its strokes on the water. Darkest #2c2b40 under the road.

### Seconds
| s | What happens |
|---|---|
| 0–2.6 | Event: the lens draws back from the one joint, and the chain behind it runs up to the tower |
| 0–5 | Four cars pass us and join the queue on the road before us, three come the other way and leave past the lens |
| .4–1.4 | The caption rises, line by line |
| 2.6–5.4 | The lamps come on: the road from the front to the back, then the quay, then the lanes |
| 2.6–6 | The picture stands. Snow drifts, the tow glides, smoke rises, the lens creeps back by 20 cm |

### Things
- joint: enters by the cut, large and in the middle
- front chain, back chain, hangers, road, road lamps, tower, road behind the tower, queue, second bridge, cars, plate, river, tow, gulls, far bank, left bank, hills, woods, town, street lamps, chimney smoke, village, sails, sky, sun, snow: enter by the cut, all of it is there at second 0; the sails lie furled at the landing stage of the left bank

### Words and sound
Caption x 6, y 9–22, 56 px, two lines: "Each link was two bars." and "There was no third.", white, on the calm blue left of the tower; under it from 1.2 s on the source line "Wikipedia, Silver Bridge, 2026", y 23–26, 24 px. Sound: place `snow` (almost nothing, gusts), a car passes at .5 s, 1.9 s and 3.4 s, one low `creak` at 1.0 s, a far `horn` of the tow at 4.6 s, soft.

### Not like this
The chain from the side, so that the back bar hides behind the front one. A chain of rings. Bars in the empty air without road and river. Everything grey in grey. A town of equal boxes on bare snow. A label with an arrow.

### Hand-over
The joint and the lens. The next beat breaks exactly the bar that is nearest to us. Six cars stand on the road that hangs on it.

## Beat 2 · 7 s · "One broke, and the chain / had nothing left."

### Says
The left bar tears, the right one slips off the pin. The chain is open, and the chain was the bridge. The damage runs from one spot to the whole, and the lens gives way with it. Behind it smoke rises and windows burn as before.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| tower | 46–59 | 6–72 | #6f7793 #262b47 | stands, bare; the only upright thing |
| front chain | 48–50 | 7–72 | #a99fae #2f3350 | hangs straight down from the top beam, beside the left leg with a gap of sky between them, the last link in the water |
| back chain | 56–58 | 8–71 | #7f7f98 #282c48 | the same beside the right leg, ends just above the water |
| road behind the tower | 39–57 | 35–44 | #7d86ac #2c3150 | ends between the legs in a torn edge with bent rails; its six lamps burn |
| queue | 45–55 | 33–38 | #d8523c #2a2d48 | stands at the edge, two rows of red lamps, exhaust clouds |
| road | 52–66 | 70–92 | #6c78a0 #1f2542 | the last piece (J6) hangs down from the tear between the legs, snow and wheel tracks still on it; before it three pieces stick out of the water at a slant, 2 to 3 m high, in one line with it: those from J5, J4 and J3 (62, 88); their edges are broken, with bent steel bars sticking out; floes with a dark wet rim and snow on top drift round them |
| second bridge | 0–29 | 32–40 | #4b5276 #20253f | whole, lamps on, cars run on it; piers down to y 51 |
| hills | 0–40 | 24–34 | #7f7397 #46466e | before the last light |
| left bank | 0–6 | 27–36 | #4c4d74 #33365a | far end |
| tow | 13–22 | 45–62 | #3a3b58 #1c1f36 | goes on, a white lamp at its mast, lit windows |
| far bank | 24–100 | 20–60 | #7f8ab8 #2c3154 | shore from 97, 49 over 47, 55 to 24, 41 |
| woods | 24–100 | 18–34 | #6b6a92 #262a48 | crest above the town |
| town | 47–100 | 26–54 | #ffbf78 #353a60 | now to be seen where the road was: roofs blue, windows warm, 150 houses |
| street lamps | 47–100 | 30–54 | #ffd08c | all lit, their strokes in the water |
| chimney smoke | 48–100 | 18–40 | #8f93b8 | rises as before, leans to the left |
| river | 0–100 | 34–100 | #8f7f9c #232c50 | wide, deep blue, last rose under the sunset, warm strokes under the town, rings from the pieces |
| sky | 0–100 | 0–32 | #2a3a74 #b98a96 | deep blue, a band of rose and pale gold where the sun went down, at x 6 to 30; one star |
| snow | 0–100 | 0–100 | #c8d2ee | falls as before |
| caption | 6–44 | 8–24 | #fbf7ef | two lines and the source |
First frame = last frame of beat 1. The place where the joint was is at 74, 43: open air. The eye goes to the bare tower, down the chain that hangs from it, to the pieces in the water. The windows of the town could catch it: they are 400 and small, and nothing there moves but smoke.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Air | 0.5 to 6 m | 0–100 | Flakes; from .6 s to 2.5 s also rust and snow that fell off the steel |
| Front | 40 to 60 m | 75–100 | Dark water with rings, the nearest piece of road |
| Hero | 70 to 82 m | 6–73 | Tower with two hanging chains, the empty place beside it |
| Middle | 80 to 145 m | 37–60 | The rest of the road with the queue, tow, quay |
| Back | 150 to 330 m | 20–54 | Second bridge, town, woods |
| Hills | 600 to 5500 m | 24–34 | Three rows before the afterglow |
| Sky | far | 0–32 | Blue hour |

### Ground
The river takes the lower half: deep blue strokes, rings of 3 to 12 m round every place where a piece went in, warm strokes under the lamps of the quay, a rose field where the sun went down. It ends at the quay and at the snow of the far bank.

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
The sun touches the hills when the bar tears and is gone at 3.5 s; gold turns to rose, rose to deep blue #2a3a74, softly and in one go until 5 s. From then on the picture lives from the band of afterglow, its mirror in the river, and from the lamps and windows of the town, which grow stronger as the light goes. When a piece of road goes, the lamps on it flicker for .2 s and die. The torn faces of the steel are bright and bare, #f0dcc0, for the first second. Darkest #1c1f36 under the road; no black.

### Seconds
| s | What happens |
|---|---|
| 0–.5 | The old caption leaves upwards. A groan |
| .6 | Bang. The left bar of the link J0 to J1 tears where its shaft meets the lower head; that head stays on the pin, bright at the break; a puff of rust and snow, 1.5 m wide |
| .6–1.6 | The torn bar springs up by 25°, turns about J1 and swings down. The sun begins to sink behind the hills, it is gone at 3.5 s |
| .9–1.3 | The pin tips by 25°, its right end down. The right bar slides to that end, pushes the nut off and is free |
| 1.3–1.9 | Event: the chain is open. The lower link and the pin drop out of the picture, the 7 links above whip up and swing towards the tower |
| 1.5–2.8 | The road goes: at 1.5 s the piece under the joint then its neighbours towards the tower, the next one .22 s later each (J6 at 2.8 s). Until its turn comes a piece is held by its neighbour towards the tower. Then its front hanger is loose, it turns .7 s long about its back edge, held by the back hanger, until its front edge hangs 35° lower; the back hanger tears and it falls 21 m in 2.0 s, turning slowly. Its two hangers and its car fall with it. The last piece, at the tower, does not tear off: it swings down on its back edge and stays hanging |
| 1.6–2.4 | The brake lamps of the queue flare up, from the edge backwards |
| 2.0 | The back chain parts at J1, its 6 upper links swing to the tower |
| 3.0–4.2 | The caption rises, in the calm upper left |
| 4.2–5.5 | Each piece hits the river, one after the other: splash 6 to 9 m high, then rings |
| 5.5–6.3 | The last spray falls back, both chains come to rest |
| 6.3–7 | The picture stands, and goes on standing while the presenter speaks. The chains swing by 2°, rings spread, smoke rises, the tow glides on, snow falls as before |

### Things
- joint: leaves by action: breaks at .6 s, pin and heads fall with the lower link
- front chain: changes: 7 links hang from the tower at the end, the lower one falls out of the picture
- back chain: changes: parts at 2.0 s, 6 links hang from the tower at the end
- hangers: leave by action, they fall with the road
- road: changes: six pieces fall by action, three of them stick out of the river at the end, the seventh hangs from the tear
- road lamps: change: the front eight die and fall with the road, the six behind the tower stay on
- sun: leaves by light, it sets
- queue: changes: 6 cars fall with their pieces and sink, 13 stand behind the tear, their brake lamps flare up
- tow, gulls: move on
- tower, road behind the tower, second bridge, cars, plate, river, far bank, left bank, hills, woods, town, street lamps, chimney smoke, village, sails, sky, snow: stay

### Words and sound
Caption x 6, y 8–20, 52 px (at 56 the first line touches the tower), two lines, white, on the deep blue; under it from 4 s on the source line "American Society of Civil Engineers, 2026", y 21–24, 24 px. Sound: `creak`, low, at .2 s; `slam` and `snap` together at .6 s, then half a second of nothing; `thud` at 1.3 s when the chain opens; `gust` at 2.1 s under the flight of the lens; `param('water')` rises from 1.6 s and falls after 5.5 s; one `splash` with a `thud` under it for every piece that hits the river, each a little lower; a `gull` at 2.7 s, when the birds rise; at the end only the place.

### Not like this
An explosion with fire. People in the fall, or a car shown near while it falls. The whole bridge sinking as one piece. Pieces that fade out. Everything breaking at the same moment, so that nobody sees that it began with one bar. A red crack drawn on the steel. A town that goes dark.

### Hand-over
The second bridge, far left, is whole, with lamps on and cars on it. The next beat flies there.

## Beat 3 · 8 s · "24 months at most, as a rule. Since then someone has to come this close."

### Says
After that evening there is a rule: somebody comes, and comes so close that a hand torch reaches every bolt. The same view as in beat 1, along the steel into the depth, but here many members meet, and a light is on. And the river has a morning again.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| plate | 72–89 | 17–72 | #ffe0a8 #5f8c90 | seen at a slant, its near edge on the right; in the shade of the truss, lit by the torch, rows of bolt heads |
| light on the steel | 72–86 | 35–59 | #fff0c8 #e0b878 | round, 24 % of the picture high, bright even core, soft edge |
| flashlight | 69–78 | 76–100 | #f5bd2a #9a6a10 | comes from the lower edge and points away from us, up to the plate; we see its back and the rim of its head |
| second bridge | 46–100 | 0–58 | #a9cfc8 #4f7f88 | the front truss runs from the right edge into the depth and ends at 46, 57; posts at x 79, 61, 55, 53, then lace; pale green-blue paint, warm lines on the edges towards the sun; the lower chord a line from the plate to 46, 57, below it open air; piers of stone in courses, streaked under the coping, dark at the water, in shade under the arch at x 55 and 49 |
| cars | 46–100 | 2–57 | #c9543c #3f5f6c | red, white, blue and yellow, seen between the posts; far ones at y 50 to 57, one close behind the lattice reaches up to y 20 |
| sun | 55–59 | 17–23 | #ffffff | behind the lattice; glow #fff0cf out to 10 % round it |
| hills | 0–60 | 44–56 | #9db3c4 #7f97a8 | two rows, pale blue, warm under the sun |
| left bank | 0–55 | 44–69 | #9aa94e #4f6a48 | meadows and fields in strips, hills up to y 44 |
| woods | 0–60 | 42–66 | #8fae4c #2f5140 | crowns with leaves, light on their right sides, blue-green shade on the left |
| village | 4–44 | 58–68 | #e9d3ac #a4553a | pale walls, brick red and slate roofs, a church tower, gardens |
| sails | 6–46 | 66–86 | #f7efe0 #c0603c | five, different sizes, with wakes |
| tow | 10–30 | 70–84 | #6a5a52 #37424c | on its way as ever, white water behind it |
| river | 0–78 | 58–100 | #8fc3c4 #3f7f92 | turquoise strokes, white glitter under the sun at x 50 to 66 |
| gulls | 5–60 | 45–85 | #ffffff | in loose groups over the river |
| sky | 0–80 | 0–50 | #3f78bd #cfe0ea | clear blue behind the words, paler towards the hills, two heaps of cloud at y 36 to 46 |
| snow | 0–100 | 0–100 | #fff6de | wool of the poplars, bright near the sun |
| caption | 6–42 | 8–42 | #ffffff | figure, two lines and the source |
First frame = last frame of beat 2. The eye goes along the flashlight to the round light on the plate and to the bolt heads in it. The sun could catch it: posts and diagonals cut it into pieces, and the pool is the only warm spot on cool steel.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Torch | 0.3 to 0.6 m | 76–100 | The front half of the flashlight, a little out of focus |
| Air | 0.5 to 3 m | 0–100 | Wool of the poplars |
| Hero | 2.8 to 4.3 m | 0–72 | Plate with its bolts, the five members that meet there |
| Middle | 7 to 60 m | 0–62 | Field after field of the front truss; behind it the road with cars and the back truss |
| Water | 60 to 250 m | 63–100 | River with sails and tow, piers |
| Back | 200 to 600 m | 42–69 | Left bank: meadows, village, woods |
| Hills | 1500 to 5500 m | 44–56 | Two rows in the haze |
| Sky | far | 0–50 | Blue at the left, the sun and its glow behind the lattice at the right |

### Ground
18 m of air, then the river: turquoise in level strokes, glitter under the sun. The pier at x = -119 goes down through the lower edge at x 55, the next one stands in the water at x 49, y 56 to 81. The river ends at the left bank: a narrow beach, a landing stage with boats, meadows, houses, woods up to the crest.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -19.3, 29, 24.3 | -4.5, 20, -26 | 50° |
| 1.2 | -24, 15, -30 | -50, 12, -130 | 52° |
| 2.2 | -46, 9, -104 | -82, 17, -166 | 52° |
| 3 | -68, 15, -152 | -86, 18, -167 | 48° |
| 3.6 | -79.6, 17.7, -164.2 | -89.6, 18.3, -164.955 | 46° |
| 8 | -79.75, 17.7, -164.25 | -89.75, 18.3, -165.005 | 46° |
One flight in one breath: down on the left of the bare tower, which leaves the picture on the right within the first second, 9 m above the water towards the second bridge, up to it, a turn to the left along its steel. Soft start, soft end. From 3.6 s it only creeps. Sharp on the plate, the depth a little soft.

### Light and air
The years go by as one dawn. From .6 to 2.6 s the blue hour turns into morning: first rose over the water, then the sun comes up behind the left bank; the snow goes from the banks, the crowns get their leaves, the grey paint of the second bridge turns fresh. No cut, no flash, no black. From 3.4 s on the light stands still: a soft morning, sun 18° high behind the lattice, a little to the right, warm edges on the steel, its near side in clear blue-green shade #5f8c90. That is why the torch shows: warm #ffe0a0, from beside our eye, 3.1 m from the plate. Lightest: the sun, the glitter, the core of the pool. Darkest #2c4650 on the under sides of the chord.

### Seconds
| s | What happens |
|---|---|
| 0–.6 | The old caption leaves |
| 0–3.6 | The flight |
| .6–2.6 | Dawn, and with it the green year |
| 3.4–4.2 | The torch rises into the picture from the lower edge, dark |
| 4.3 | Event: click. The light is on, the pool stands on the plate, the bolt heads shine |
| 4.3–5 | The pool moves 30 cm along the bolts and comes to rest |
| 4.4–5.8 | The figure and its lines rise |
| 5.8–8 | The picture stands. Cars pass, sails glide, wool drifts, the pool trembles by 1 cm as in a hand |

### Things
- second bridge, plate, cars: stay, now near
- flashlight: enters by action from the lower edge, in a hand below the picture
- light on the steel: enters by action, the click
- sun: enters by light, it rises
- woods: change, they get their leaves
- snow: changes into the wool of the poplars
- sails: move, they have put out
- tow, gulls: move on, now before the village
- river, left bank, hills, village, sky: stay
- tower, front chain, back chain, road, road lamps, road behind the tower, queue, far bank, town, street lamps, chimney smoke: leave by camera, they lie behind the lens

### Words and sound
Figure "24" 210 px at x 6, y 8–24; under it "months at most, as a rule", 44 px; then "Since then someone has to come this close.", 60 px, up to 36 % wide; then the source line "Code of Federal Regulations, 23 CFR 650.305 and 650.311", 24 px. White, on the clear blue. Sound: `param('wind')` swells with the flight and is gone at 3.6 s; `swell` at 1.0 s with the dawn; `gull` at 2.9 s; a car passes at 3.7 s; `switch` at 4.3 s, the click of the torch; a car at 6.2 s; then only the place.

### Not like this
A new sheet with a new drawing. A black moment between the bridges. A person as a stiff figure. The torch floating in the middle of the picture, or whole. A plate without neighbours. The number across the lattice. Snow in the last picture.

### Hand-over
The round light on the steel. The next scene opens out of it, into a bright morning.
