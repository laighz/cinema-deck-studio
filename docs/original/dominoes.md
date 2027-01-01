# dominoes

Script of a scene that exists, written from its film, its measurement and its code. For study, never for a deck. The words on screen are stand-ins of about the same length.

**Claim:** A steady factor feels like nothing for a long time and then like a catastrophe: the same push, the same ratio, thirty times, from 1 cm to 1.28 km.
**Style:** An architect's model under a real sun. White card, cream, grey, one red (#c4523a), dull green for trees. Photographed close: the blur of a macro lens at the start, the haze of a landscape at the end.
**Place:** A wooden floor with things from a desk, in a room, behind it a garden, a street, a city, hills 4 to 17 km away. All of it stands there from the start, at its true size, and shrinks past the lens.
**Units:** 1 unit is the height of the domino that is being hit: 1 cm in beat 1, 1.28 km at the end of beat 2 and in beat 3. In these units dominoes and lens stay where they are and the world is scaled by 1/unit. x to the right along the row, y up, z towards the lens. The ground lies at y = 0. Seconds of beat 1 count from the cut, the cut itself takes 1.4 s.

## Plan

| Thing | x, y, z | Size | Note |
|---|---|---|---|
| dominoes | 1.31, 0, 0 | .125 × 1 × .56 | the one being hit. The next one stands at x 1.97 and is 1.5 high, then 2.95 and 2.25, then 4.43 and 3.38: place and size times 1.5 each. The gap is half the height |
| small things | -14 to 78, 0, -50 to 42 | 1 × 1 × 1 | scale of beat 1, 1 unit = 1 cm. Pencil behind domino 1 from x 1 to 17, shavings between -2 and 5, ruler at z -4, eraser at (6, 4), books 9 cm high at (16, -22) |
| room | -320 to 500, 0, -266 to 320 | 1 × 278 × 1 | scale of beat 1. Window wall at z -266, open at the right and at the front |
| town | -2 to 4, 0, -2.6 to 2.2 | 1 × .1 × 1 | scale of beat 3, 1 unit = 1.28 km. A wedge along the row stays free of houses: to each side 7 m plus .4 of the distance from x = 0. Tallest tower, 828 m, at (1.68, -.83) |
| hills | -12 to 14.5, 0, -13.3 to 13.3 | 1 × 1.2 × 1 | scale of beat 3. A ring from 4.3 to 17 km round x = 1.17, higher on the far side |

## Things

| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| dominoes | solid | one box with rounded edges (1 %), 30 instances; the angle of each follows from the contact with the next one, solved from the front of the row backwards, no simulation. `kit.tumble` with `stand: true` does it for dominoes of one size | height .01 m × 1.5^(n-1): 1 cm, 1.5, 2.3, 3.4, 5 cm ... 38 cm (10), 22 m (20), 1.28 km (30). Thickness 1/8, width 9/16 of the height: the format of a slide stood on its end. Number printed on both broad faces in the display face of the captions, light, thin lines, brown #5e514b, never bold; .11 high, at 58 % of the height. From 15 on seams and weather appear | The hero. A domino is known to everybody, its push needs no word, and it can fall only once. The printed number is the counter: nobody has to read a scale. Card turns into building slabs, so the big ones are big and not near | stay |
| selection frame | light, blue line | eight handles and a rotation handle, laid over the picture | 1; 2.8 px line, handles 10 px, 16 px of air round domino 1 | The hand that starts it. It is the tool of a slide editor: the talk itself tips the first one | leaves by action in beat 2 |
| small things | solid | `kit.models` or lathes and boxes: pencil, 9 shavings, 70 crumbs of graphite, ruler, eraser, sharpener, 2 paper clips, 5 books, mug, 7 sheets, cup with 3 pencils | true size: eraser 3.8 × .9 cm, ruler 30 cm with a line for every millimetre, books 20 to 25 cm | Give 1 cm its size before anybody reads "1 cm". Without the crumbs domino 1 could be a house | leave by camera in beat 2, they shrink to dots |
| room | solid | boxes: wall with three windows, red door, 3 chairs, table, shelf with books, plant, floor light, 5 people without faces, one of them a child, all of the same white-grey card as the dominoes | wall 2.78 m high, chairs 45 cm at the seat, people 1.75 m | The scale everybody knows by heart. Dominoes 10 to 15 grow through it: knee, table, ceiling | leaves by camera in beat 2 |
| town | solid | 5 houses, 5 cars, 380 trees, 2 bicycles, benches by hand; then 6,953 boxes on a grid of 26 m and 70 m with windows from the shader, 3 cranes, 2 lattice towers, 1 tower of 828 m, 855 trees | houses 8.5 m with the roof, blocks 7 to 60 m, two groups of high-rises up to 400 m | Takes over the measuring where the room ends. Its height is limited near the row, so no house ever hides a domino. One box in 50 is red: the eye keeps a unit of the size of a house | stays |
| hills | solid | ring of 46 × 260 points, ridge noise | up to about 1.5 km high, a dark line every 95 m of height, white above 1300 m | They close the horizon and are the last thing that is larger than domino 30. The lines count their height like the floors of the model | stay |
| ground | solid, level | computed per pixel from the place in metres | boards of 13.5 cm, stone path of 1.2 m, lawn, streets of 26 and 70 m, square with slabs of 18 m, fields | Goes on without a seam while the unit grows 128,000 times. Every kind of floor has a joint of known width | stays |
| dust | air | soft round sprites that know the depth behind them | 24 puffs for every hit, 90 bright motes in the sun of beat 1, a standing cloud at the foot of 30, 46 shreds of cloud round its top | Weight. A big thing without dust is a small thing. It gets stronger from domino 2 to 20 | stays |
| sky | light | `kit.sky` or two gradients: a pale room, then blue with clouds | 1; clouds from domino 12 on | Comes in only when the room is gone: a deep breath in the middle of the flight | stays |
| birds | flat silhouettes, under 1 % | three triangles each, wings beat | 70 on three circles round domino 30, dark, 5 m wide and so larger than true | Dots that move: they say a kilometre. At true size nobody would see them | stay |
| chips | solid, under 1 % | small angular sprites in two tones | 120, .1 to .5 % of the domino's height, that is 1 to 5 m | Hang under the falling face and hardly sink: time has slowed down | stay |

## Life

**Here:** Somebody has left a desk with pencil, shavings, ruler and mug behind, and the selection frame, their tool, tips the first domino.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | ground | leaf shadows wander over the wooden boards | 1 |
| middle | dust | 90 bright motes float in the sun | 1 |
| middle | dust | the clouds of dust go on moving while the picture stands | 2 |
| middle | dominoes | the last one sways by .5° | 2 |
| middle | birds | 70 circle round domino 30, their wings beating | 2, 3 |
| back | sky | the clouds move while the picture stands | 2 |
| middle | chips | 120 hang under the falling face and hardly sink | 3 |
| middle | dust | rolls out from under the falling domino | 3 |

Empty, beat 1, back: the back is books, chair and window wall of the room, blurred to patches by the macro lens.

Empty, beat 2, front: the front is roofs, streets and floors, which only shrink past as the unit grows.

Empty, beat 3, front and back: the nearest roofs and the hills in haze stand still, only the face of the domino falls.

## Counts as a fault
- Beat 1, small things: nothing beside the first domino says how small it is.
- Beat 2, dominoes: one of them falls before the one behind it touches it.
- Beat 2, town: the houses stand in one plane with the edge of the table, without haze between them.
- Beat 3, dust: it starts at the last domino before the domino has touched the ground.

## Beat 1 · 4 s · "Domino 1: one mulched bed."
### Says
A row of white dominoes on a desk, each one and a half times the last. It looks harmless. The first one is as high as a fingernail is wide.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| dominoes | 40–45 | 44–82 | #fef4d8 #cbb4a2 | number 1, round it the selection frame at x 39–47, y 39–84, #5e61a2 with white handles. Then 2 at x 50–60, y 26–81; 3 at x 62–80, y 1–81; 4 from x 77 on, cut off by the edge |
| small things | 0–100 | 45–94 | #b8381e #57371d | red pencil across behind 1 to 3 at y 58–71, its black tip at x 17–25; shavings at the lower edge, sharp and blurred |
| ground | 0–100 | 57–100 | #e5b378 #7f5936 | boards, the grain runs to the right |
| room | 0–100 | 0–60 | #d1b99a #ac9f8e | blurred to patches: a stack of books at x 25–60, y 14–60, windows, the legs of a red chair |
| caption | 6–69 | 11–17 | #2a221a | small source line at x 6–36, y 93–96 |
The eye goes to the blue frame, then up the row and out of the picture at the right.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 2.3 to 4 units (cm) | 70–100 | boards, crumbs and shavings, blurred |
| Hero | 4.1 to 5.7 units | 0–82 | dominoes 1 to 3, sharp only in a slice of 1 unit |
| Middle | 6 to 12 units | 57–72 | pencil, ruler, sharpener, soft |
| Back | 25 to 500 units | 0–60 | books, chair, window wall, patches of light |
### Ground
Wooden boards with grain and joints, warm. Leaf shadows wander over it. Its far edge is lost in the blur at y 57.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -.13, .78, 4.6 | 1.72, .86, 0 | 36° |
| 2.4 | .01, .7, 4.38 | 1.72, .86, 0 | 36° |
| 3.4 | .09, .66, 4.28 | 1.72, .86, 0 | 36° |
| 5.4 | .13, .64, 4.25 | 1.72, .86, 0 | 36° |
It settles by 40 % of a domino's height, then breathes. Lens height 6.4 mm: a thing of 1 cm is seen from the front like a wall. Focus on the row, aperture 3 % of a unit, which gives the blur of a macro photograph.
### Light and air
Low sun from the left and behind, 26° high, through leaves: warm patches #fef4d8 on the broad faces, the narrow faces in shade #cbb4a2, every domino throws its shadow onto the next one. Wood gives red-brown light back. Motes float in the sun. The picture is bright from corner to corner, the darkest place is the tip of the pencil #32281b.
### Seconds
| s | What happens |
|---|---|
| 0–1.4 | The cut: the scene before breaks into flaps that turn over |
| 1.4–4 | The lens settles |
| 1.4–3.3 | The caption rises word by word |
| 3.1–3.7 | Event: the selection frame closes round domino 1 |
| always | Leaf shadows wander, motes float |
| from 3.7 | The picture stands |
### Things
- dominoes, small things, ground, room, dust: stay
- town, hills: stay, they stand behind the window from the first second, the blur hides them
- selection frame: enters by light, it is a tool laid over the picture
### Words and sound
Caption x 6–69, y 11–17, 76 px, dark brown #2a221a on the pale blur. Sound: a room with a faint wind outside, no music.
### Not like this
Thirty dominoes in one wide shot: number 1 is then smaller than a pixel. A row of equal dominoes with labels. A diagram of the curve beside it. A clean white studio, in which nothing tells the size.
### Hand-over
The whole picture. The frame round domino 1 is what moves next.

## Beat 2 · 14 s · "30"
### Says
Each one knocks over the next, and the lens stays with the one that is being hit. So the domino on screen is always the same, and the world behind it shrinks: pencil, chair, house, city, hills.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| dominoes | 52–69 | 9–77 | #fef9e0 #b5abac | number 30: narrow lit face at x 52–56, broad face with the number in shade. The fallen ones lean on it as a fan at x 38–55, y 37–76 |
| town | 0–100 | 58–100 | #fdf0d4 #5f5e66 | roofs from above, high-rises at x 72–100 up to y 52, the tower at x 85–87, y 39–76; one red block at x 50–54, y 88–94 |
| hills | 0–100 | 51–74 | #f8e4cb #9b8d7b | pale, the lower third in haze |
| sky | 0–100 | 0–66 | #94a5b5 #dbd1c8 | clouds from the left to the right |
| dust | 36–54 | 62–76 | #e9d2b6 #bca68f | cloud at the foot |
| caption | 7–26 | 11–28 | #2a221a | the number of the domino, below it its height at x 7–20, y 33–39: "1.3 km" |
First frame = last frame of beat 1. The eye stays on the domino in the middle and reads its size from what passes behind it; at the end from the birds, dots round its upper half.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | .3 to .9 units (400 to 1100 m) | 78–100 | roofs, streets, trees, slightly soft |
| Hero | 1.8 to 2.9 units | 9–77 | 30 and the fallen ones |
| Middle | 1 to 3 units | 39–76 | city, high-rises, haze between them |
| Back | 5 to 10 units (6 to 12 km) | 51–74 | hills |
| Sky | – | 0–66 | |
### Ground
Boards until 7 s, then path and lawn, from 8.5 s streets and the free square under the row, at the end nothing but town. It always lies at the feet of the dominoes, so the row stands on every floor in turn.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | .14, .64, 4.25 | 1.72, .86, 0 | 36° |
| 2.5 | .12, .68, 4.04 | 1.79, .87, 0 | 35.9° |
| 4 | -.13, 1.09, 3.76 | 1.81, .77, 0 | 37.4° |
| 5.5 | -.71, 1.71, 3.65 | 1.76, .66, 0 | 39.7° |
| 7 | .15, .93, 4.2 | 1.85, .87, 0 | 39° |
| 8.5 | -.83, .61, 3.76 | 1.85, .97, 0 | 41° |
| 9.5 | -1.05, 1.5, 3.74 | 1.85, .81, 0 | 42° |
| 10.5 | .04, 1.07, 4.25 | 1.85, .85, 0 | 39.4° |
| 11.5 | 1.87, .28, 3.46 | 1.88, .67, 0 | 38.8° |
| 12.5 | 2.56, .09, 1.84 | .97, .5, 0 | 40.7° |
| 14 | 2.66, .07, 1.65 | .86, .47, 0 | 41° |
In units it only rocks: down to the floor for the room and the street, up to look over the desk and the city. The flight is made by the world, which shrinks 1.5 times with every hit. After domino 27 the lens walks round the last one to the right side and down to 90 m over the roofs. Every hit shakes it, .02° at the start, 1.3° at the end.
### Light and air
Three changes, all hidden by the flight. 2.5–4.5 s: the leaf shadows go. 5–7.5 s: the pale room becomes blue sky, light from above turns cold. 8–11.5 s: the sun walks from behind the row round the left side to the front, 100°, so that the last domino has a blazing edge #fefce5 and a grey face #b5abac. Blur fades from 3 % to .1 % of a unit, haze grows to 3.6 times: that is how the eye tells 1 cm from 1 km. Shade in the town #5f5e66.
### Seconds
| s | What happens |
|---|---|
| .1–.6 | The selection frame draws back by 14 px and pushes |
| .5–1.9 | Event: domino 1 tips, slowly, the frame turns with it and goes out |
| .6–1.5 | "1" and "1 cm" rise. From 2.3 s on they shrink with the world and stay at their domino until nobody can read them. The same with "10, 38 cm" from 4.8, "20, 22 m" from 8.4 s |
| 1.9–11.7 | 29 hits. From one to the next .47 s at first, 2.3 % less each time, .25 s at the end. 5.4 s domino 10, 7.2 s domino 15, 8.9 s domino 20, 10.4 s domino 25 |
| 6–9 | The room shrinks to a toy at the foot of domino 17, garden and red roof stand there |
| 10.5–13 | The lens sweeps round to the right side |
| 11.7 | Domino 30 is hit, leans by 1°, swings to 2° and back and holds |
| 11.8–12.7 | "30" and "1.3 km" rise |
| from 13.5 | The picture stands: dust, clouds, birds, the domino sways by .5° |
### Things
- dominoes: move, one after the other, the fallen ones stay as a fan
- selection frame: leaves by action, it tips domino 1
- small things, room: leave by camera, they shrink to a dot
- town, hills: stay, they come out of the blur
- sky, birds: enter by camera, when the room has shrunk away
- ground, dust: stay
### Words and sound
No sentence, only the four numbers with their heights, x 7–26, y 11–39: number 236 px, height 72 px, dark brown. Sound: a click for every hit, each a step lower on a scale of five notes; from 15 on a thud, from 25 a boom, from 1 to 30 rising tension; a creak when 30 holds.
### Not like this
A lens that flies along a row: speed says far, not large. Cuts between desk, room and city: the claim is that nothing changes between the steps. A physics simulation, which at 30 sizes explodes or falls asleep. A blue sky from the start.
### Hand-over
The whole picture. Domino 30 has been hit and still stands: that is the question for beat 3.

## Beat 3 · 5 s · "Domino 30: 128,000 times the first."
### Says
The lens walks in front of the last one, and then it falls too. Towards us.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| dominoes | 0–100 | 0–98 | #faeee3 #c6b9ae | the broad face from below: a trapezium, full width at the upper edge, x 31–69 at y 98; its number at x 28–71, y 12–47, #564b43 |
| sky | 0–100 | 0–72 | #cdc3bb #8696a7 | two triangles left and right of the face |
| hills | 0–100 | 67–85 | #d8ccbb #9c9593 | |
| town | 0–100 | 76–100 | #dac1a6 #49484c | low strip, high-rises at the right |
First frame = last frame of beat 2. The eye reads "30", then finds dark chips hanging in front of the bright face, and has nowhere to go.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Hero | .2 to .7 units (250 to 900 m) | 0–98 | the face, its upper edge already behind the lens |
| Front | .3 to .6 units | 84–100 | the nearest roofs |
| Middle | .6 to 1.9 units | 76–90 | town |
| Back | 3.4 to 6.3 units (4 to 8 km) | 67–85 | hills in haze |
### Ground
As beat 2, seen from 130 m above it. It gets a narrow strip and stays in the picture: without it the face would be a slide again and not a wall that falls.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 2.65, .07, 1.64 | .86, .47, 0 | 41° |
| 1.5 | 2.57, .07, 1.35 | .11, .58, 0 | 42.8° |
| 2 | 2.46, .08, .97 | -.17, .66, 0 | 47.6° |
| 3 | 2.19, .09, .18 | .3, .76, .16 | 64.9° |
| 4 | 2.1, .1, 0 | .31, 1.17, 0 | 69° |
| 5 | 2.1, .1, 0 | .31, 1, 0 | 69° |
It walks 50° round to the front of the domino, .72 of its height away, and at the same time the lens opens from 41° to 69° and looks up. It arrives before the face does.
### Light and air
The face comes out of the shade while it falls: light from the town and the ground lifts it from #b5abac to #efe3d7, its foot stays darker. Exposure rises by half, so the last picture is nearly white. Sun from the left as before. Dust rolls out from under it.
### Seconds
| s | What happens |
|---|---|
| 0–.6 | "30" and "1.3 km" leave |
| 0–4.3 | Event: domino 30 falls: 6° at 2 s, 18° at 3 s, 45° at 4 s |
| .5–4.6 | The lens walks in front and looks up |
| .6–1.5 | The caption rises, 2.8–3.2 it leaves |
| 4.3–5 | At 56° it brakes and stops at 63°, as if time stood still |
| from 5 | The picture stands. It sinks on by 2° in half a minute, chips hang in the air |
### Things
- dominoes: move, number 30 falls towards the lens
- chips: enter by action, the fall shakes them off
- town, hills, ground, sky, dust, birds: stay
### Words and sound
Caption about x 6–80, y 12–21, 98 px, dark brown on the clouds left of the domino, gone before the face covers its place. Then only the printed "30". Sound: a creak at .8 s, a riser from 1.4 s, a deep sub note at 2.9 s. No crash: it comes with the cut.
### Not like this
A fall that ends with a bang and debris: then it is over, and the audience breathes out. A fall seen from the side. A black cut. A slogan on the face.
### Hand-over
The face falls the last 5° onto the lens and becomes the page of the next scene. White on white, that is the cut.
