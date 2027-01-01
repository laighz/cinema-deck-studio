# tower

Script of a scene that exists, written from its film, its measurement and its code. For study, never for a deck. The words on screen are stand-ins of about the same length.

**Claim:** Something that keeps multiplying cannot be shown on a slide: at an honest scale the line leaves the sheet, the clouds and the sky.
**Style:** Light and air close to a photograph, and in it one impossible thing: office paper 53 m wide with visible folds. One saturated colour, the red of the line. Everything else is empty, soft and pale.
**Place:** A salt flat under a film of water, evening, low sun from the right, no wind on the ground. Above it, from the first second, a cloud deck between 150 and 272 m, blue day over it and black sky from 650 m. The lens sees none of that yet.
**Units:** 1 unit is 1 m. x to the right, y up, z towards the lens. The ground lies at y = 0. Seconds of beat 1 count from the cut, the cut itself takes 1.8 s.

## Plan

| Thing | x, y, z | Size | Note |
|---|---|---|---|
| paper wall | 0, 0, 0 | 53.3 × 1410 × 1 | 47 sheets of 53.3 × 30 m, one above the other, front side towards +z. In beat 1 only the lowest one stands, the others are folded away |
| red line | -11.4, 1.9, .3 | 23.4 × .5 × .3 | the piece of beat 1. It goes on through (x, y) = (15.5, 36), (16.9, 86), (17.8, 124), (20.2, 283), (24.9, 1405). A value v lies 1.94 m + 7.02 m · v above the ground |
| ground | -2000 to 2000, 0, -4000 to 120 | 1 × 0 × 1 | level to the horizon, 4 km away for a lens 5 m up |
| person | -31.5, 0, 9 | .8 × 1.85 × .4 | 5 m left of the wall, 9 m in front of it |
| birds | -60 to -43, 16 to 23, -52 to -31 | 1.2 × .5 × .5 | 22 in a loose flock at the end of beat 1, circling once in 52 s round (-40, 23, -20); 16 more above the clouds round (-34, 284, 26) |
| cloud deck | -3000 to 3000, 150, -5000 to 90 | 1 × 122 × 1 | 150 to 272 m, heaps of 200 to 1000 m with gaps |

## Things

| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| paper wall | solid | one mesh of 40 × 10 cells per sheet, bent and folded in the vertex shader; surface with `kit.shader`: fibre, folds, light that shines through | 47 sheets, 16:9, white. Each bulges by up to 1.1 m in its own way; dark fold line of 10 cm; a gust of 34 cm runs down every 8 s | The hero. It has the format of a slide, so the audience sees its own slide standing in a landscape. It grows sheet by sheet at the same scale: a new sheet instead of a new axis is the whole claim. The folds count the height, the low sun from the side makes every bulge a soft grey band | stays |
| red line | solid | tube along the curve, laid on the bent paper, own shadow to the left; ball at the tip, black discs on the points | 1; 25 cm thick on the first sheet, 95 cm from the fifth on, never under 3 px; ball of .4 to 1.3 m radius, half as thick as wide; from 283 m up dashes of 13.6 m with gaps of 8.4 m | The only strong colour, eye and lens follow its tip. Solid is measured, dashed is only continued: that is said without a legend. Without thickness and shadow it would be a line on a screen | stays |
| chart | flat, print | canvas of 2560 × 1440 as the face of the lowest sheet (`kit.canvas`) | title 1.5 m high, four pale lines, 9 years, 31 px type | Makes the wall a measurement. One line is 7 m, here and at the top. Without it the red line is decoration | stays |
| labels | flat, print | letters from one canvas on strips that bend with the paper: a plain sans, medium weight, dark brown for the names, pale grey for the numbers | a pale line every 7 m, every fourth 10 cm thick with a number 2.1 m high; six names beside points of the line, 1.3 to 3.1 m high, larger the higher; the last one stands at 283 m, the tip in beat 4 has no name | The floor numbers of the lift. They run past the lens and make speed and height readable. Without them the flight runs along a white wall | stay |
| ground | solid, level, mirrors | computed per pixel (`kit.world`): mirror with small ripples, salt ridges as cells 4.6 m wide, dry patches | to the horizon. Above 420 m it turns into land and shallow sea, and its radius shrinks from 1600 km to 28 km | Empty, so nothing competes with the sheet. The mirror doubles the sheet and proves that it stands there. The small radius bends the horizon at a height of only 1.4 km; the lens looks up while it changes | stays |
| person | flat silhouette, under 1 % | upright card turned to the lens, or a small library person in black | 1; 1.85 m, dark with a warm rim at the right | The only known size in beat 1. Without the person the sheet is a card on a table | leaves by camera in beat 2 |
| birds | flat silhouettes, under 1 % | two triangles for each bird, wings beat in the shader | 22 below, 16 above the clouds; 1.2 m from tip to tip | Second scale and the only movement on the still evening. The upper flock says that there is still air to breathe | leave by camera in beat 4 |
| hills | flat silhouette at the horizon | two noisy ridges painted into the sky | mostly 1 to 1.5° high, single peaks up to 3.5°, paler than the sky | They close the plain. Without them the horizon is a seam between two colours. Gone above 170 m | leave by camera in beat 2 |
| mist | air | five upright veils with moving noise | at z -420 (16 m high), -150 (9 m), -34 (5 m), 11 (3.4 m), 34 (2.4 m) | Puts air between lens, wall, plain and hills, and hides where the paper touches the water | leaves by camera in beat 2 |
| cloud deck | air | `kit.clouds`, or a density marched per pixel, once behind the wall and once in front of it | threshold of the noise .40, from beat 2 to 3 rising to .62. It is not the share of the sky that is covered: while the lens looks up in beat 2 the deep blue above it stays empty | The one obstacle on the way. Rose from below, blind grey inside, a white sea from above: the height is felt. Inside it the light changes from evening to day without anybody noticing | stays |
| sky | light | `kit.sky`, three skies mixed by the height of the lens | evening up to 110 m, day from 300 m, black from 420 to 1240 m | Tells the height at one glance: every beat ends under another sky. The sun is never in the picture, it stands at the right behind the lens | stays |
| streaks | light | 420 thin quads around the lens, stretched along its motion | 1 to 28 m away, 2 px wide, seen only while the lens is fast | Speed. In front of white paper nothing else tells that the lens flies | leave by action whenever the lens slows down |
| stars | light | two layers of points, computed in the sky | about 200 in the picture, a tenth of them warm | Says "this is no longer weather". They need the black and the bright paper beside them | stay |

## Life

**Here:** One person of 1.85 m stands before the sheet, and birds circle; above the clouds nobody is left, only the flock and the paper.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | ground | the mirror trembles on its small ripples | 1 |
| middle | paper wall | sways by 7 cm, a gust of 34 cm runs down every 8 s | all |
| middle | mist | drifts over the water in front of the wall | 1 |
| back | birds | 22 circle once in 52 s | 1, 2 |
| front | paper wall | the lower sheet sways in the gust that runs down every 8 s | 2 |
| middle | birds | the upper flock of 16 circles left of the wall | 3 |
| middle | cloud deck | the near cloud tops drift to the left at 7 m/s | 3 |
| back | cloud deck | the clouds drift to the left at 7 m/s as far as the horizon | 3 |
| back | cloud deck | the clouds far below drift while the picture stands | 4 |

Empty, beat 3, front: the lens hangs on the tip at the wall, with no foot and no top, nothing stands in front.

Empty, beat 4, front: the lens looks down from the top of the wall, with only clear air before the last sheet.

## Counts as a fault
- Beat 1, person: it floats above the ground or has no shadow.
- Beat 2, red line: it rises at the same angle from the first week on.
- Beat 3, mist: it covers the paper wall, so that wall and line are lost in white.
- Beat 4, hills: the coast or the fields repeat, recognisable as a pattern.

## Beat 1 · 4 s · "Beds ready to plant, weeks 1 to 4"
### Says
This is an ordinary chart, and nearly everything on it lies on the floor. The scale is honest, that is why it looks dull. The slide of the scene before turns out to be a sheet that stands in a landscape.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| paper wall, first | 0–100 | 0–100 | #ffffff #f1e7de | the sheet fills the picture exactly, it is the slide that was on screen |
| paper wall | 24–88 | 14–81 | #f3e8df #e1d0c7 | one sheet; upper edge from y 14 at the left to 19 at the right |
| chart | 28–86 | 18–80 | #f1e7de #2a2826 | title x 29–69, y 18–24; three pale lines, years at y 78 |
| red line | 29–58 | 74–77 | #e16042 #aa3224 | flat on the floor of the chart, lifts by 2 % at its end |
| labels | 45–59 | 70–74 | #e4ddd7 #5a504a | the first name, right-aligned above the tip |
| person | 15–16 | 78–83 | #aa8e85 #6e6066 | |
| birds | 4–16 | 42–52 | #7b7077 #5f5a66 | |
| hills | 0–24 | 66–70 | #bba1a0 #b69d9b | again right of the wall |
| ground | 0–100 | 70–100 | #d8bfb5 #9f949a | the sheet mirrored at x 24–89, y 81–100, its red line as a trembling strip at y 85–88 |
| sky | 0–100 | 0–66 | #c8b3ae #627a98 | blue-grey above, rose and dull at the horizon; two small flat clouds at x 15–25, y 28–33 and x 20–24, y 51–54 |
The eye goes to the title, then down to the red line, then to the small person.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 15 to 60 m | 83–100 | wet salt, white ridges in cells of 4.6 m, two thin veils of mist |
| Hero | 69 to 90 m | 14–83 | the person 9 m before the wall, the sheet, its foot in the water |
| Middle | 90 to 400 m | 71–81 | smooth water in the colour of the sky, two veils of mist |
| Horizon | 4 km | 66–70 | two pale ridges |
| Sky | – | 0–66 | grey blue above, rose below, five small clouds, the birds |
### Ground
Near the lens a net of white salt ridges, 5 to 20 cm wide, fading out until 240 m. Between them a mirror with ripples of a finger's height. Dry patches as large as a room. It ends in the ridge of hills, not in an edge.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 0, 15, 56 | 0, 15, 0 | 30° |
| 1.8 | -2.9, 11.4, 66 | -2.3, 14.5, 0 | 30.4° |
| 3.8 | -12.1, 7.1, 74.1 | -5.1, 14, 0 | 30.7° |
| 5.8 | -20, 4.9, 81.4 | -6.4, 13.8, 0 | 31° |
One move: back, to the left and down, until the lens stands at 5 m and the sheet towers over it. Then it only breathes: 90 cm to the side, 35 cm up and down, once in 30 s. All of it is sharp.
### Light and air
The sun stands 5° high at the right, a little behind the lens, 72° off the face of the wall. It grazes the paper, so every bulge gets a light and a grey side; shadows fall to the left. Fill from the blue sky, warm light back from the salt. Haze is thick only in the lowest 15 m.
Colours: lightest place paper #f3e8df, sky above #657c98, sky at the horizon #cbc3c3, right side #d7bda6, salt #b5a4a1; darkest place the title #2a2826.
### Seconds
| s | What happens |
|---|---|
| 0–1.8 | The cut: the slide on screen becomes the sheet, its edges come in from the sides, the landscape appears around it |
| 0–5.8 | Event: the lens backs away and sinks, and the slide stands as a wall 30 m high in a plain |
| always | Birds circle, mist drifts, the mirror trembles, the paper sways by 7 cm |
| from 5.8 | The picture stands |
### Things
- paper wall, chart, red line, labels: stay
- person, birds, hills, ground, mist, sky, cloud deck: stay, they are there from the first second
### Words and sound
No caption in the air. The words are the title on the sheet, x 29–69, y 18–24, dark on white, because the sheet itself is the slide. Sound: a light wind.
### Not like this
A chart that floats in front of a photo of a desert. A sheet without a person or a horizon. A line that already rises steeply. Sun glare in the picture.
### Hand-over
The whole picture. The lens goes on from where it stands.

## Beat 2 · 5 s · "Week 1: 3 beds ready."
### Says
The line wakes up, bends upwards and leaves the slide through its upper edge. A new sheet unfolds to catch it.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| paper wall | 46–85 | 7–100 | #f5ebe2 #d8cbc5 | narrows upwards; folds at y 64–72 and y 36–46; the top sheet, x 46–66, y 7–28, is half open and leans back |
| red line | 71–76 | 64–100 | #d75537 #cd3316 | tip at x 72, y 64, just above the first fold |
| labels | 62–72 | 60–64 | #e8ddd6 #5a504a | name of the second point, left of the tip |
| chart | 50–70 | 66–73 | #e8ddd6 #4a4440 | its title is now a small line under the fold |
| birds | 16–28 | 72–86 | #6e7488 #5f5a66 | small, far below |
| sky | 0–100 | 0–100 | #dcc2a0 #194f89 | fills the whole picture: deep blue in the upper middle, paler to the sides, rose at the lower edge, straw at the lower right corner; three flat clouds at x 13–34, y 77–94 |
| caption | 5–37 | 29–46 | #d5dde3 | |
First frame = last frame of beat 1. The eye climbs along the red line to its tip and jumps to the words.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 49 m | 80–100 | the lower sheet with the red line, large |
| Hero | 60 to 122 m | 7–80 | the wall in strong perspective from below |
| Back | 200 to 1500 m | 72–86 | birds, then two rose clouds, their undersides grey |
| Sky | – | 0–100 | deep blue in the upper left, yellow in the lower right |
### Ground
Out of the picture from 3 s on, the horizon lies under the lower edge. Until then as in beat 1. Nothing replaces it: the empty sky at the foot of the wall is what makes it high.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -20.4, 4.8, 82.1 | -6.4, 13.9, 0 | 31° |
| 1.5 | -23.6, 4.5, 70.2 | -6.5, 16.3, 0 | 38.7° |
| 3 | -31, 4.5, 58.8 | -12.3, 26.2, 0 | 51.2° |
| 4.5 | -40.7, 5.2, 52.8 | -23, 41.8, 0 | 64.6° |
| 5 | -42.2, 5.3, 52 | -24.1, 43.4, 0 | 66° |
It walks to the left foot of the wall and looks up, while the angle doubles from 31° to 66°. The wall gets narrow at the top, that is the height. Motion blur while it moves.
### Light and air
As beat 1, the lens now sees another part of the sky: at the upper left, away from the sun, #1c518a, at the lower right, towards it, #ddc39f. Paper #f2e8de, the leaning top sheet darker, #ccc5c3, because light shines through it. The shadow of the line falls to its left.
### Seconds
| s | What happens |
|---|---|
| 0–4.5 | The red line grows, flat until 1.2 s, then steeply upwards |
| 2.0–4.5 | Three sheets unfold like a paper map, always two at once, the lower one leaning away from the lens and the upper one back again. Each overshoots by 8 % and swings out |
| 3.0 | Event: the tip crosses the upper edge of the slide |
| 3.1–4.9 | The caption rises word by word |
| from 4.9 | The picture stands, the paper sways |
### Things
- paper wall: changes, grows from one sheet to three that stand, the fourth leans back by about 25°, the fifth is half open behind it
- red line: moves upwards
- chart, labels, birds, sky, cloud deck: stay
- person, hills, ground, mist: leave by camera, which looks up
### Words and sound
Caption x 5–37, y 29–46, 80 px of 1080, white, on the empty deep blue left of the wall. Sound: a rustle of paper with every pair of sheets, a whoosh at 3.0 s, a small pop when a name appears.
### Not like this
An axis that is rescaled. The line growing on a finished tower. Sheets that slide in from above. A lens that stays in front.
### Hand-over
The tip of the line. The lens now follows it.

## Beat 3 · 7 s · "Week 4: 7 beds ready."
### Says
It goes on at the same scale: up the wall, into the clouds, blind for two seconds, and out above them into another weather.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| paper wall | 59–84 | 0–100 | #eee7e2 #c5bbba | enters below, leaves above; folds at y 10–17, 43 and 73–76 |
| red line | 81–83 | 61–100 | #c97669 #aa3224 | tip at y 61, close to the right edge of the wall |
| labels | 62–81 | 28–64 | #e4ddd7 #82776f | name at the tip x 67–81; pale number at x 62–67, y 30 |
| cloud deck | 0–100 | 56–100 | #ede6e0 #9fa7b3 | a white sea to the horizon, a third of it open |
| ground | 0–58 | 60–100 | #7f9cba #52718e | only blue in the gaps |
| sky | 0–100 | 0–56 | #bec8d2 #336faa | clear, deep above, pale at the edge of the clouds |
| caption | 5–44 | 13–34 | #e6ecef | |
First frame = last frame of beat 2. The eye reads the words, goes along the horizon to the wall and down the line.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Hero | 107 to 130 m | 0–100 | the wall, 97 m of it, no foot and no top |
| Middle | 80 to 600 m | 63–100 | birds, tops of the clouds with grey valleys, blurred by their own softness |
| Horizon | 5 to 16 km | 54–57 | clouds melt into a white line |
| Sky | – | 0–54 | clean blue, darker upwards |
### Ground
The cloud deck takes its place: tops as large as hills, close ones 200 m wide, flat strips far away. The real ground is only a blue in the gaps. The deck ends at 5.2 km, beyond it only haze.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -42.4, 5.4, 51.9 | -24.1, 43.4, 0 | 66° |
| 1.5 | -39, 34, 30.4 | -7.1, 63.3, 0 | 62.2° |
| 3 | -12.2, 96.8, 30.7 | .6, 108.2, 0 | 61.7° |
| 4 | 2.7, 146, 15.2 | 11.2, 168, 0 | 69.3° |
| 5 | -5.2, 224, 25.2 | 9, 244, 0 | 66.6° |
| 6 | -47.8, 275, 60.9 | -18.8, 285, 0 | 54.8° |
| 7 | -86.4, 290, 90.8 | -44.7, 293, 0 | 45° |
From 2.5 s on it hangs on the tip, .2 s late: 8 to 14 m under it, 15 to 30 m from the paper, crossing from left to right and back, rolling by 3°. After the clouds it swings 100 m away and stands level. Motion blur, except in the last second.
### Light and air
Below the deck the evening: paper #f2e8de, sky #407cb6 to yellow. Inside it no direction, grey #aea5aa on all sides, the red pales to #d18f7d. Above it the sun, still from the right, 9° high and whiter: paper #ece5e2, sky #3672a8, darkest place the cloud valleys #52718e. The wall throws a shadow to the left over the clouds.
### Seconds
| s | What happens |
|---|---|
| 0–.8 | The caption leaves upwards |
| .2–6.3 | The tip climbs from 36 to 283 m, ten sheets unfold ahead of it; names pop up at 2.0, 3.3 and 6.3 s |
| 3.5–5.5 | Event: the lens goes through the cloud, blind and grey, and comes out in blue day |
| 5.7–7 | The new caption rises word by word, its source line comes out of a blur |
| from 7 | The picture stands, clouds drift to the left at 7 m/s |
### Things
- paper wall: changes, grows from four sheets to thirteen
- red line: moves upwards
- labels: stay, new ones come into view
- chart: leaves by camera, it is far below
- birds: change, the lower flock stays behind, the upper one circles left of the wall
- cloud deck: stays, the lens goes through it
- sky: changes from evening to day inside the cloud
- ground: enters by camera, as the blue under the clouds
- streaks: enter by action at 1 s, and leave by action at 6.5 s when the lens slows down
### Words and sound
Caption x 5–44, y 13–34, 100 px, white on blue, source line x 6–13, y 37–40, 28 px. The cloud horizon runs under it, not through it. Sound: wind that gets louder with the height, dull inside the cloud, a rising tone before the exit at 5 s, paper with every pair of sheets.
### Not like this
A cut from below to above the clouds. White fog over the whole picture without the wall in it: paper and line stay visible. A second line or a second tower.
### Hand-over
Wall, tip and clouds. The next beat starts slowly from this rest.

## Beat 4 · 9 s · "What changed in between?"
### Says
If it just goes on, it ends here. Look down: all we argued about at the beginning lies in one point at the bottom.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| paper wall | 44–99 | 8–98 | #f3efec #c8c3c2 | a white wedge: upper edge from x 44 to 99, foot a point at x 51, y 98 |
| red line | 52–94 | 17–98 | #c52d10 #990d04 | a diagonal: tip a ball at x 93, y 18, foot at x 52, y 98; dashes that shrink to dots |
| labels | 45–56 | 11–32 | #e8e4e1 #a5a19e | the last number at the upper left corner of the wall |
| ground | 0–100 | 8–100 | #707e95 #163c6a | blue sea and dark land with a curved edge from x 0, y 25 over x 45, y 7 to x 100, y 18 |
| cloud deck | 0–100 | 12–100 | #b8afad #3c3e49 | thousands of flakes, brown grey at the left, white at the right |
| stars | 0–100 | 0–10 | #64656f #000010 | |
| caption | 5–41 | 47–63 | #d5d7da | |
First frame = last frame of beat 3. The eye falls along the red dashes from the ball to the point at the bottom.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Hero, top | 34 to 60 m | 8–45 | last sheet, ball, last number |
| Hero, foot | 60 to 1145 m | 45–98 | 46 sheets in 40 % of the height, 100 m of them in the last 1 % |
| Back | 1.2 to 9 km | 12–100 | clouds and sea |
| Horizon | 9 km | 7–25 | bright blue rim, 2 % thin |
| Sky | – | 0–12 | black with stars |
### Ground
A globe with a radius of 28 km under the lens: shallow sea, sandbanks, the same clouds now as flakes. Its edge is a thin blue line of air. The hidden change happens between 1 and 5 s, while the lens looks up.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -86.5, 290, 90.8 | -44.7, 293, 0 | 45° |
| 2 | 27.7, 379, 25.6 | 14.6, 402, 0 | 62.5° |
| 4 | 13.5, 1036, 14.1 | 17.6, 1068, 0 | 71.8° |
| 6 | -7.3, 1403, 43.6 | -5.9, 1403, 0 | 66° |
| 8 | -16, 1428, 45.5 | -21.6, 1382, 0 | 73° |
| 9 | -15.8, 1424, 42.4 | -21.1, 1370, 0 | 76° |
Up along the paper, 12 to 16 m in front of it, up to 390 m per second, passing the last sheet at 5.5 s. From 6 s it hangs 20 m above the end of the line and tips forward until it looks 52° down. Slow at both ends.
### Light and air
Hard white sun from the right, 7° high; the near bulges of the paper cast soft grey bands. No haze in front of the wall. The left half of the globe is almost in the dark, so the words are readable. Lightest place paper #f8f4f1, darkest place sky #02081f; rim #0b3c84.
### Seconds
| s | What happens |
|---|---|
| 0–.8 | The caption leaves |
| .1–6.1 | The tip runs from 283 to 1405 m, slowly at first, 32 sheets unfold ahead of it; the line is dashed from here on |
| 1–5 | The sky turns from blue to black, the stars come out, the horizon bends |
| 5.5–8.5 | Event: the lens goes over the top and looks down, the whole wall shrinks to a wedge with one point |
| 6.4–8 | The caption rises word by word |
| 8.1–9 | A small line under it comes out of a blur |
| from 9 | The picture stands; clouds and lens drift |
### Things
- paper wall: changes, grows to 47 sheets
- red line: moves to its end
- labels: stay
- ground: changes from plain to globe
- cloud deck: stays, far below
- sky: changes from blue to black
- birds: leave by camera, they stay far below
- stars: enter by light between 3 and 5 s
- streaks: enter by action at 1 s and leave by action at 6 s
### Words and sound
Caption x 5–41, y 47–63, 80 px, small line at y 72, 34 px, white on the dark left half of the globe. Sound: the wind thins out and stops at 5 s; silence at the top, only paper.
### Not like this
A cut to a satellite photo. A globe with coasts that people know. A tower seen from outside like a skyscraper. A line that stays solid although it is only continued.
### Hand-over
The picture itself: it folds up like a sheet of paper, and the next scene starts with a thing folded from it, the boat.
