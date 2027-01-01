# swarm

Script of a scene that exists, written from its film, its measurement and its code. For study, never for a deck. The words on screen are stand-ins of about the same length.

**Claim:** The crowd is as large as a country, and the audience can feel it because it has first stood in front of one single member of it.
**Style:** Night photograph. Everything that is bright is a page at work, everything else is black water, black hills and warm light in the air. Paper white, warm black, one page in 45 ochre.
**Place:** A flooded valley at night without a moon. A canal 16 m wide leads through it, bent like a river, to a point 145 m away. Hills on both sides, behind them more land and a dark sea, 12 km across.
**Units:** 1 unit is 1 m. x to the right, y up, z towards the lens. Water lies at y = 0. Seconds of beat 1 count from the cut, the cut itself takes 1.6 s. The land bends down like a planet with a radius of 12 km: 2.6 m at 250 m, 260 m at 2.5 km.

## Plan

| Thing | x, y, z | Size | Note |
|---|---|---|---|
| panels | 0, .21, 0 | 1.6 × .9 × 0 | the first one, alone in the middle of the canal. All others: a grid of 2.3 m across and 3.2 m in depth, x from -345 to 345, z from -582 to 288, bent sideways by up to 36 m, lower edge 16 cm over the water |
| water | -6000 to 6000, 0, -6000 to 6000 | 1 × 0 × 1 | the canal is the strip of 7 empty columns: its middle runs through (0, 0), (-6, -48), (-13, -96), (-19, -144), (-17, -290), (-10, -386) in x and z |
| hills | -1000 to 1000, 0, -1200 to 800 | 1 × 74 × 1 | begin 120 m beside the canal, 74 m high at 420 m; ridges of 78 m from 360 m on |
| slab | -18.7, 4.4, -143.9 | 28.8 × 16.2 × .7 | hangs 4.4 m over the canal, face towards the lens. Until beat 3 it lies 24 m deeper |
| white sheet | -18.7, 6, -145.2 | 23 × 13 × 0 | inside the slab, seen only when the slab is open |
| stream | -26 to -11, .1, -700 to -60 | 14.4 × 0 × 1 | lies on the canal, starts under the slab, runs off in both directions |

## Things

| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| panels | light, a glowing page without thickness | `kit.pages` or one instanced rectangle; place, turn, tint and brightness computed from the cell number in the vertex shader. In beat 4 a point of light takes over from every page under 7 px wide, in three nets with every, every 2nd and every 6th cell | 300 × 272 cells, about 50,000 filled, then 1.8 million cells as points. Blocks of 13 × 5 with lanes of 4.6 and 6.4 m. Of the blocks 66 % face the lens, 16 % show the back, 18 % stand sideways, each page 6° off. One block in 5 is a wall of 5 pages, 5 m high; one in 6 a stand with 5 steps of 75 cm; one in 12 holds pages of 5.1 × 2.9 m. 16 pages: code, list, curve, flow chart, table, formula, figure, net, text; each writes itself in 9 to 18 s | The hero. First one, large enough to read, then the same thing until it is a grain of light. They have the format of a slide and they work, so nobody needs a symbol for "worker". The turned blocks, the walls and the 2.2 % ochre keep the grid from looking like wallpaper | stay |
| water | solid, level, mirrors | a disc to 15 km, black; the scene rendered a second time upside down, broken by ripples of 1.4 % and smeared upright (`kit.world` can mirror) | to the horizon; mirror only while the lens is under 260 m | Doubles every light and makes the black half of the picture work. The dark canal is the road of the lens and the line that leads to the hero of beat 3 | stays |
| hills | solid, black | height map of 2048² over 12 km, noise ridges | 74 to 104 m high, no panels above 56 to 95 m | Black shapes that hold the light. In beat 1 they say "land" before there is light on it, in beat 4 they cut the sea of lights into regions | stay |
| haze | air | fog with two sources of light in it, computed per pixel; it takes its colour from the panels under it | density .02 to .002 per m, 6 m deep in beat 1, 34 m later | Light you can see between the things. Without it the panels are white stickers on black | stays |
| light waves | light | a factor on the brightness of every panel: three moving fronts, up in 3 to 12 % of their cycle, then slowly down | 49, 260 and 1660 m apart, 17, 41 and 140 m/s fast | The crowd thinks: attention runs through it. The only movement in the standing picture that is as large as the picture | stay |
| arcs | light | thin quads along a parabola, bright head, tail of 42 % of the way | 260 within 70 m (about 9 m long, 1.8 s), 520 within 300 m (46 m, 2.6 s), 900 within 2.6 km (460 m, 4.6 s) | They say that the pages talk to each other. One size for each height of the lens, so they never vanish | stay |
| slab | solid, black lacquer | one mesh cut by 17 rays and 5 rings round a point 2.2 m right of the middle and .8 m under it; pieces fly in the vertex shader | 65 pieces, 28 of them larger than 5 m², up to 51 m² | The hard problem: the only thing that gives no light. It has the format of a slide too, as if the pages stood before a closed one | leaves by camera in beat 4 |
| white sheet | light | rectangle with 19 rows of black type that run to the left | 23 × 13 m, cream white, at first 2.8 times as bright as at the end | The answer that was inside. Lightest and calmest area of beat 3: the eye rests on it while everything round it is torn | leaves by camera in beat 4 |
| threads | light | 700 quads from a panel to the slab, never under 1.1 px, pulses run along them | start 34 to 183 m from the slab, bulge upwards by 1.5 to 6.5 % of their length | Show that all of them work on one thing. They draw the perspective: the eye cannot miss the point where they meet | leave by light in beat 4 |
| stream | light, print | rows of type scrolled over the water | 14.4 m wide, 20 rows, 10 to 20 m/s, 700 m to each side | The length of the answer, longer than the picture. In beat 4 it is the thread by which the eye finds the place again | stays |
| sky | light | computed, stars in it | near black; from beat 4 on a cold band over the horizon with a warm seam | Holds the captions. The dawn at the end is the only thing in the scene that no panel has lit | stays |
| counter | light, type | digits in the display face of the captions, light, #fbf6ec, that roll like a mechanical counter | digits 210 px of 1080 high, one decimal, 1.6 per second | Runs while the presenter talks: the crowd works on during the sentence | stays |

## Life

**Here:** Every bright thing is a page at work: they write by themselves, send arcs to each other, and the counter runs on.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | water | the mirrored page trembles on ripples of 2 cm | 1 |
| middle | panels | the first page writes a new line every 11 s and sways by 1.7° and 3 cm | 1 |
| middle | haze | slow wisps drift in it | 1 |
| front | panels | single pages go on writing, each in 9 to 18 s | 2 |
| middle | arcs | jump from page to page, 1.8 to 4.6 s each | 2 |
| back | light waves | brightness runs into the depth, 17 to 140 m/s | 2 |
| front | stream | rows of type run over the water, 10 to 20 m/s | 3, 4 |
| middle | slab | the 65 pieces hang in the air and sway | 3 |
| middle | threads | pulses run along them | 3 |
| back | panels | one and the same text runs through them in rows | 3 |
| front | counter | the digits roll without a stop, 1.6 per second | 4 |
| middle | light waves | run over the cells, up to three times stronger with the height | 4 |
| back | arcs | hairs of light jump, the brightest on the horizon | 4 |

Empty, beat 1, back: the back is black hills, hardly seen in a night without moon, where only the page gives light.

## Counts as a fault
- Beat 1, water: the lit panel has no reflection in it, or the reflection stands beside the panel instead of under it.
- Beat 2, panels: the far ones are as large and as bright as the near ones, so that the field reads as a flat pattern.
- Beat 3, slab: the white sheet inside it is darker than the panels around it, and the eye stays with the panels.
- Beat 4, hills: they show up as grey bodies with a light side, although no light falls on them.

## Beat 1 · 4 s · "One gardener, one notebook."
### Says
This is one of them, working alone. The slide of the scene before shrinks onto a page that stands in black water, and that page goes on writing.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| panels, first | 0–100 | 0–100 | #ffffff #e2dfe2 | the first page fills the picture exactly, the slide of the scene before lies on it |
| panels | 53–85 | 30–67 | #eeedea #bfbebd | the first one alone, its right side 80 cm nearer than its left |
| water | 0–100 | 32–100 | #131210 #050505 | the page mirrored at x 53–84, y 73–100, pale grey, trembling |
| hills | 0–52 | 7–31 | #0e1116 #030406 | one line falling to the right, hardly seen |
| sky | 0–100 | 0–30 | #181b1c #020305 | |
| caption | 6–50 | 47–52 | #fbf6ec | |
The eye goes to the page, then to the words on its left.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 2.6 to 3.9 m | 67–100 | black water with the mirrored page |
| Hero | 3.9 to 4.9 m | 30–67 | the page, turned by 23° |
| Middle | 5 to 120 m | 32–60 | black water and warm haze; the other panels lie flat and unlit, nobody sees them |
| Back | 120 to 580 m | 7–31 | the hills |
### Ground
Black water up to the hills, ripples of 2 cm. It begins under the lens and has no edge. No floor, no shore, no stand under the page: the mirror tells how high it hangs, 21 cm.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 0, .66, 1.47 | 0, .66, 0 | 34° |
| 1.6 | 1.15, .86, 3.72 | -.82, .56, .25 | 34° |
| 5.6 | 1.8, 1.05, 4.12 | -.79, .56, .33 | 34° |
Backs off from the page and walks 23° round it. It looks 80 cm left of the page, so the page stands right of the middle and the words get the left half.
### Light and air
The page is the only source of light: warm white #eeedea, light falls to the left and to the front onto the water. Haze 6 m deep with slow wisps. Shadow and sky #080c0f, a bluish black against the warm #46433c round the page.
### Seconds
| s | What happens |
|---|---|
| 0–.6 | The cut: the old slide shrinks from the full picture onto the page |
| 0–1.6 | Event: the lens backs off, and the slide turns out to be a page standing in the night |
| .9–1.6 | The old picture fades into the page's own text |
| 2.1–3.8 | The caption rises |
| always | The page writes line after line, a new one every 11 s, a blue frame with handles marks the place at work. It sways by 1.7° and 3 cm |
| from 5.6 | The picture stands, only the page writes |
### Things
- panels: stay, one is lit, all others lie flat and dark on the water
- water, hills, haze, sky: stay, they are there from the first second
### Words and sound
Caption x 6–50, y 47–52, 51 px, one line, cream white on the black left half. Sound: a hum so low that one only notices it when it grows.
### Not like this
A monitor on a desk, or a person at a laptop. A page with a frame and a stand. A page with real text one starts to read. A second light for the hills.
### Hand-over
The whole picture. The first page goes on writing and stays where it is.

## Beat 2 · 6 s · "14 gardeners, one shared sheet."
### Says
And now all of them at the same time. The neighbours stand up out of the dark, the lens backs away, and the lights do not end.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| panels | 0–100 | 30–100 | #fefcf0 #27221b | in blocks, 4 to 14 px wide; the first page is a dot at x 47.7, y 60.7 |
| water | 36–50 | 38–100 | #4a4237 #393126 | the canal: black strip from x 36–44 at the lower edge to x 47–50 at y 40 |
| hills | 0–100 | 14–31 | #191814 #020001 | closed line across the picture |
| sky | 0–100 | 0–20 | #232323 #0d0e10 | |
| caption | 6–93 | 9–18 | #fbf6ec | small source line at x 6–31, y 21–25 |
First frame = last frame of beat 1. The eye looks for the first page again and finds a dot.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 135 to 200 m | 80–100 | single pages with their mirror images, one ochre |
| Hero | 200 to 515 m | 33–80 | blocks, lanes and walls, warm at the right, cold at the left |
| Back | 500 to 1250 m | 14–33 | haze, then the hills |
| Sky | – | 0–20 | near black |
### Ground
The same water. Between the panels it takes their light and turns dark brown, in the canal it stays black. The mirror images hang under every row, so the blocks look twice as high.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 1.8, 1.05, 4.12 | -.79, .56, .33 | 34° |
| 2 | 3.24, 1.14, 7.64 | -4.56, 0, -8.8 | 34.4° |
| 3 | 9.42, 9.34, 33.3 | -1.11, 0, -19.2 | 35.5° |
| 4 | 20.3, 51.4, 141 | -.3, 0, -55.3 | 36.6° |
| 5.6 | 32.4, 93.5, 259 | 0, 0, -77.7 | 37° |
| 6 | 32.7, 94, 261 | 0, 0, -78 | 37° |
It waits for .8 s, creeps back over the water, then flies up. Its distance grows from 4.5 to 279 m; the ease runs in the logarithm of the distance, so the pages shrink evenly and do not all vanish at the end.
### Light and air
The panels are the light. Lit circle first, lens second: every new row is lit before the lens sees it. Haze gets thinner, from .02 to .0034 per metre, and deeper, 34 m. The two large light waves run into the depth, the small one towards the lens. White #fefcf0, cold patches #bab7b0, ochre #cea65b, gaps #27221b.
### Seconds
| s | What happens |
|---|---|
| 0–1.1 | Event: the neighbours, until now flat on the water, fold up and light up, 3 to 15 m around the first page |
| .8–2 | The lens creeps back, rows of pages come in from the left and the right |
| 1.2–2.4 | Lit up to 55 m, 2.4–3.7 up to 140 m, 3.6–5.6 up to 300 m, one and a half times as far into the depth as to the sides |
| 2–5.6 | The lens rises from 1.1 to 94 m |
| 2.6–4.4 | The caption rises, 3.8–5.2 the source line appears |
| from 5.6 | The picture stands, brightness runs through it, arcs jump |
### Things
- panels: change, from one to a city
- light waves, arcs: enter by light, together with the panels they run on
- water, hills, haze, sky: stay
### Words and sound
Caption x 6–93, y 9–18, one line, 90 px, on the sky; a dark veil of 45 % lies between it and the hills. Sound: a riser in the first second, the hum rises to three times its value.
### Not like this
A grid of equal rectangles, all facing the lens. All lights on at once. A cut from the one page to the city: then nobody knows that it is the same page. A number that counts up instead of the lights.
### Hand-over
The whole picture. The canal in its middle is the road into beat 3.

## Beat 3 · 7 s · "Beds by the wall dried first."
### Says
All of them on one problem. Threads run from thousands of pages to a black slab, it cracks, and what was inside is longer than the picture. A first caption, "212 entries by August.", names the effort, the second one the result.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| white sheet | 54–68 | 43–61 | #f7f5f1 #dddad5 | calm and flat in the middle of the pieces |
| slab | 42–87 | 26–70 | #7e766b #2b2721 | its pieces hang round the sheet, the largest at x 84–87, y 40–47 |
| panels | 0–100 | 33–100 | #fffffc #23211d | behind the sheet a white sea, near the lens single pages from the side |
| stream | 26–63 | 62–100 | #e3dfd8 #504c42 | from the sheet to the lower edge, there x 26–44 |
| threads | 0–100 | 39–62 | #554f48 #2b2721 | only a shimmer now |
| hills | 0–100 | 19–35 | #0b0a08 #000000 | |
| sky | 0–100 | 0–28 | #151716 #0b0c0e | |
| caption | 6–73 | 9–17 | #fbf6ec | small label at x 6–15, y 28–32 |
First frame = last frame of beat 2. The eye goes to the sheet, along the stream to the lens, up to the words.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 50 to 80 m | 75–100 | pages from the side on the left, the wide end of the stream |
| Hero | 88 to 122 m | 26–70 | pieces of the slab, white sheet 1.3 m behind them |
| Middle | 120 to 350 m | 33–62 | the field, overexposed |
| Back | 350 to 860 m | 19–35 | hills |
### Ground
Black water. The canal carries the stream; left and right of it the pages mirror themselves. At 3.5 s the crack lies in the water too, as a trembling star.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 32.7, 94, 261 | 0, 0, -78 | 37° |
| 1 | 5.5, 44.1, 151 | -4.4, 0, -46 | 42.8° |
| 2 | 8.7, 5.4, 47.7 | -5.8, 4.9, -51 | 52.9° |
| 2.5 | 4.9, 3, -.1 | -11.7, 5.8, -98.6 | 55.2° |
| 3 | -1.4, 3, -40.9 | -18.8, 8.9, -139 | 51.6° |
| 4 | -4.7, 6.8, -74.7 | -24, 10.8, -142 | 45° |
| 5 | 7.8, 15.5, -68.2 | -30.7, 11.1, -144 | 44.1° |
| 7 | 27.9, 28.8, -46.8 | -38.2, 11.9, -144 | 43° |
A dive: down to the canal, 2.3 m over the water at 90 m/s and with the angle opened to 55°, banked by 5°. It brakes 70 m before the slab, sees it break, then backs off to the right and upwards. At the end it looks 20 m past the slab, so the sheet stands right of the middle.
### Light and air
Until 2.7 s light comes only from the panels at the left and the right. Then from the crack at x 55, y 48: warm white #f2eee4, it lights the pieces from inside and burns out the middle of the picture for a second. Afterwards the sheet is dimmed to #efece7 and can be read as paper. Haze .0046 per metre while the lens dives, .0036 at the end.
### Seconds
| s | What happens |
|---|---|
| .1–2.2 | The slab rises out of the canal, a black rectangle under the horizon |
| .2–3.6 | Starting at the slab all panels within 187 m turn their faces to it |
| .5–3.3 | The lens dives, passes the first page at 2.5 s, 5 m to its right |
| .9–2.5 | The first caption rises. .9–3.4: the threads reach the slab |
| 2.7–3.9 | Cracks of light spread from one point |
| 3.5–6 | Event: the slab breaks, its 65 pieces, the inner ones first, fly 6 to 20 m outwards, turn by 20 to 105° and stop in the air |
| 3.7–4.4 | The first caption leaves, 4.5–6.1 the second one rises |
| 4–7 | The stream runs out of the opening. From the slab outwards all panels stop writing their own pages: one and the same text runs through them in rows |
| from 7 | The picture stands, the pieces sway, the text runs |
### Things
- slab: enters by action, it rises out of the water and breaks
- threads: enter by light, reach the slab, fade to a third when it is open
- white sheet: enters by action, the slab opens in front of it
- stream: enters by light, from the slab towards the lens
- panels: change, turn to the slab; the lens passes the first page and never sees it again
- water, hills, haze, sky, light waves, arcs: stay
### Words and sound
First caption about x 6–62, y 9–17, the second one x 6–73 in the same place, 82 px, on a veil of 72 % so that the threads do not cut through the letters. Sound: a whoosh with the dive at .9 s, the hum goes on. The break itself has no bang of its own.
### Not like this
A glowing brain or a globe as the problem. A slab that explodes with fire and smoke. Threads as a thick bundle of cables. Pieces that fall down: they hang, because the moment is the point. A stream of zeros and ones.
### Hand-over
The whole picture. The stream stays as a line to the depth.

## Beat 4 · 8 s · "Every bed has a reading now."
### Says
And if there were as many as in a whole country? The lens rises until the valley is a cell among cells, morning comes, and a counter runs on while the presenter talks.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| panels | 0–100 | 31–100 | #d6cebb #211d19 | grains of light, in cells of about 640 m with black seams, warm and cold regions |
| hills | 0–100 | 32–62 | #1f1f1d #000000 | black ridges, the longest at x 5–60, y 36–45 |
| water | 0–45 | 60–100 | #030303 #000000 | a black bay in the lower left, empty for the counter |
| sky | 0–100 | 0–45 | #253034 #11181e | the horizon is an arc: y 31 at x 50, y 43 at both edges, with a warm seam #bab5ab |
| stream | 45–48 | 44–80 | #848079 #211d19 | a hair line |
| arcs | 0–96 | 30–88 | #fffaf0 #afa9a0 | hairs of light, the brightest on the horizon |
| counter | 6–47 | 66–93 | #fffaf0 | |
| caption | 6–75 | 8–16 | #fbf6ec | |
First frame = last frame of beat 3. The eye goes to the counter, because it moves, then to the horizon.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 2.1 to 2.6 km | 65–100 | black bay, cells of light at the right |
| Hero | 2.6 to 4 km | 38–65 | the valley of beat 2, 700 m wide, now a fifth of the picture's width |
| Back | 4 to 6 km | 31–38 | cells, ridges, then the bend of the land |
| Sky | – | 0–45 | dawn |
### Ground
Land to the north, sea to the south, with bays and lakes. Lights follow the shape of the land: dense in the middle of a cell and along its rivers, none on the ridges. The mirror is gone above 260 m, a long soft track of light on the sea replaces it.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 27.9, 28.8, -46.8 | -38.2, 11.9, -144 | 43° |
| 2 | 33.4, 35.8, -23.9 | -38.4, 12, -144 | 42.6° |
| 3 | 47.3, 67.6, 53 | -56, 0, -185 | 41.5° |
| 4 | 49.8, 276, 352 | -26.4, 0, -141 | 39.5° |
| 5 | -49, 824, 1145 | 24, 0, -64 | 37.5° |
| 6 | -165, 1378, 1989 | 67, 0, 4 | 36.4° |
| 8 | -225, 1706, 2498 | 90, 0, 39 | 36° |
One move, from 109 m to 3.1 km from the slab, eased in the logarithm again. It stays turned to the slab and lets the horizon rise from y 25 to y 31 as an arc.
### Light and air
The panels again, now points of 2 to 6 px; they are drawn brighter than they are, or the land would be grey. The light waves get up to three times stronger with the height, so there are lit and dark regions. From 3 s on a dawn: above #11181e, over the horizon #37464b, a thin warm seam, brighter at the right. The land bends away with a radius of 12 km. Haze is thinnest here, .0021 per metre.
### Seconds
| s | What happens |
|---|---|
| .2–2.8 | Lit up to 900 m, 2.4–5 up to 2.6 km, 4.2–7.8 up to 13 km: the light always runs ahead of the lens |
| .5–3 | The threads go out |
| 1–2.6 | The counter comes in, its digits roll from now on without a stop |
| 1.5–7.5 | Event: the lens rises from 29 to 1700 m, and valley after valley lights up |
| 3–8 | Dawn |
| 4.9–6.9 | The caption rises, 6.4–7.6 a small label under the counter says that this number is made up |
| from 7.8 | The picture stands. Light waves, arcs and counter run on for as long as the presenter talks |
### Things
- panels: change, from pages to grains of light
- counter: enters by action, its digits roll in from below
- threads: leave by light, they fade
- slab, white sheet: leave by camera, they shrink to a dot
- sky: changes, dawn
- water, hills, haze, light waves, arcs, stream: stay
### Words and sound
Caption x 6–75, y 8–16, 78 px, on the dark top of the sky. Counter x 6–47, y 66–93: above it a line of 36 px, "Water saved while we talk", then the number with one decimal, beside it the unit in 75 px, "litres". Veil of 74 % in the lower left corner. Sound: a rising sound at the start, the hum at its loudest.
### Not like this
A globe with network lines. A world map with dots. A fade to a photo of a city at night. A number of the size of the crowd: the counter shows what the crowd has done since the slide opened, so it changes in front of the audience.
### Hand-over
The next scene cuts the whole picture into flaps that turn over. Nothing is carried on.
