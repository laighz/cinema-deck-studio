# selectall

Script of a scene that exists, written from its film and its code; the measurement knows only its words, because everything is computed per pixel by rays. For study and for the rebuild test, never for a deck. The words on screen are stand-ins with the length and the line breaks of the film.

**Claim:** What copies itself needs only a few doublings to cover a globe, and next to the source that feeds it even a globe full of light is a dot.
**Style:** Photograph from space: black, one light at a time, real coast lines, film glow and grain. The new thing is white, straight and rectangular, everything that was there before is amber or blue and grown.
**Place:** 3,600 km above the night side of the Earth, over the Red Sea; then 29,000 km away, the globe whole; then in front of the Sun, the globe a dot on its disc.
**Units:** Until second 2.2 of beat 3 1 unit is the radius of the Earth, 6,371 km, and 0, 0, 0 the middle of the Earth. After that 1 unit is the radius of the Sun and 0, 0, 0 the middle of the Sun. x to the right, y up, z towards the lens. The distance between the two is not to scale, their sizes at second 4.5 of beat 3 nearly are (94 to 1 instead of 109 to 1).

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| Earth | 0, 0, -1 to 1 | radius 1 | ball at 0, 0, 0. The point below the lens: about 40° east, 5° north in beat 1 (found from the three towns of the frame table; when in doubt the towns decide), 17° north from beat 2 on; it turns by 34° in 110 s |
| light sheets | flat on the ground, height 0; in beat 3 on three shells around the Sun, radii 1.62 / 1.86 / 2.16 | one sheet 0.0036 × 0.002; in beat 3 0.024 to 0.032 wide | 66 starting points on land. The first six: 20° N 50° E, 26° N 28° E, 19° N 27° E, 27° N 71° E, 32° N 55° E, 6° N 45° E, 0 to 2 doublings apart |
| air rim | 0, 0, -1 to 1 | radius 1 to 1.05 | the air gets three times thinner every 0.0026 |
| starry sky | without end | points of 1 to 3 px | 130 in the picture, a faint band behind them |
| Sun | 0, -1, 0 | 2 × 2 × 2 | in its own unit |
| light slit | a plane through the middle of the Sun, falling by 7° to the right | 0.04 wide at the outer shell | open from second 10.4 of beat 3 on |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| light sheets | light on the ground; in beat 3 flat sheets, blazing on the side of the Sun, dark red on the other | on the Earth in its pixel shader: every field a grid in the tangent plane of its starting point, halves are added in turn right, above, left, below. Around the Sun: point sprites that a shader turns into tilted 16:9 sheets, one draw per shell (`kit.prints` holds up to 100,000) | 66 fields of up to 65,536 panes; a wider gap after every 8 and every 32 panes. Then 203,000 sheets in 3 shells, 6 × 4 px each | The hero, one thing in two places. All have the format of the screen the audience looks at, so they read as copies of one another and not as towns. The doubling can be counted as long as a field is small; later nobody counts, one only sees the ground disappear | stays |
| Earth | solid | sphere per pixel, as in the world `planet`: real map of land and towns 4,096 px wide, clouds with a computed swirl, relief by moonlight | 1; radius 1,730 px in beat 1, 370 px in beat 2, 3.5 px in beat 3 | The measure everybody carries in the head. It has to be the real map: only the known coast (Nile, Red Sea, Gulf, India) tells that a field is as large as a country | leaves by camera in beat 3 |
| city lights | light | the map of the towns, broken into single points and streets when the lens is close | amber, branching, some 100 towns | The light that was there before, grown and irregular. It fades by half while the white spreads. Without it white rectangles would be decoration, with it they are something new | leaves by light in beat 3 |
| air rim | light | single scattering, 15 steps along the ray, as in `planet` | 1; 1 % of the picture thick, blue, white where the Sun is near, red at its end | Cuts the black globe from the black sky. It says where the Sun stands, behind the Earth at the right, and so prepares beat 3 from the first second on | leaves by light in beat 3 |
| rocket trails | light | 40 ribbons along computed curves, 1.5 px wide, bright at the head | up to 32 at a time, each climbs 0.12 above the ground in 9 to 20 s | The first thing that leaves the ground. Without it the step from the Earth to the Sun comes from nowhere | leave by light in beat 3 |
| starry sky | light | points with a random brightness, two sizes (`kit.sky`) | 130, faint | Black gets depth, and the ride back can be felt | stays |
| selection frame | light | drawn per pixel on the glass (`kit.shader`; `kit.frame` has crop marks only): thin blue frame, eight round white handles, a ninth on a stalk | 1; line 2.6 px, handles 10 px in radius, 23 px at the Sun | Turns the largest things there are into objects that can be picked up. It carries the subject: first around the Earth, then the same tool around the Sun. It turns the globe with it, as one turns a picture in a drawing program | leaves by light in beat 3 |
| Sun | solid | disc per pixel with grain in three sizes, spots in pairs, dark edge, flames on the rim | 1; radius 81, then 330, then 222 px | The source. Its size against the Earth is the number of the scene, so both have to stand in one picture at one moment | hidden behind the light sheets at the end, stays |
| corona | light | noise along the radius, falls off over three radii; later 14 blurred copies towards the middle as rays | 1 | Announces the Sun before it is seen: the globe becomes an eclipse. At the end it is the only light that gets out | stays |
| light slit | light | gap in all three shells, sheets in it turn edge on; `kit.beams` through the gap | 1 line from edge to edge, 2 % of the height thick, eight broad rays around it | The end: of the Sun nothing is left but a line. It is also the cut, the next scene begins with a line of light | leaves by the cut |

## Life

**Here:** People are seen only by what they made: amber towns, rockets climbing from the edge and white sheets that go on copying themselves.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | Earth | lightning flickers in the swirl of cloud as the globe turns | 1 |
| middle | light sheets | the fields pulse and go on doubling, once in 10 s | 1 |
| back | rocket trails | climb from the edge, each 0.12 above the ground in 9 to 20 s | 1, 2 |
| middle | light sheets | the panes glimmer in blocks | 2 |
| middle | Earth | the globe turns by 34° in 110 s | 2 |
| front | corona | the rays wander through the dust in front of the ball | 3 |
| middle | light sheets | the shells turn against each other, 1 to 2° per second, gaps open and close | 3 |
| back | light sheets | the far side of the shells turns, 1 to 2° per second | 3 |

Empty, beat 2, front: the globe hangs free in black, seen from far away, with nothing in front of it.

## Counts as a fault
- Beat 1, light sheets: single panes are not to be told apart at the lower edge of the picture.
- Beat 2, city lights: they lie on the sea, or they are spread evenly over land.
- Beat 2, selection frame: it does not touch the edge of the thing it has chosen.
- Beat 3, light slit: the ball is lit from outside as well, so that the slit is no event.

## Beat 1 · 6 s · "The first bed needed a whole winter of planning. / The next, five days."
### Says
Night over a country everybody knows from the map. Between the old amber lights appear new ones, white and rectangular, and each of them copies itself: one, two, four, eight.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| light sheets | 10–68 | 51–85 | #fdfcfa #86817b | five fields of 2 to 6 blocks; the largest at x 50–68, y 68–77, 230 × 60 px |
| Earth | 0–100 | 37–100 | #24201b #05080f | top of the arc at (44, 37), left edge at y 67, right edge at y 93; a swirl of cloud at x 65–82, y 78–100 |
| city lights | 5–97 | 43–95 | #fcf7e2 #846139 | large towns at (27, 56), (44, 63), (57, 63), a chain along the right edge |
| air rim | 20–100 | 36–93 | #4e69a3 #3c4c75 | brightest at x 60–95 |
| rocket trails | 34–98 | 35–90 | #f9f0ce | six thin arcs above the edge |
| starry sky | 0–100 | 0–90 | #000000 #8a8f99 | |
The first frame is the same without the light sheets and the trails. The eye goes along the bright edge, finds the amber towns and then the first white field.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 0.59 to 0.75 units | 75–100 | sea and swirl of cloud in moonlight, dark land at the left |
| Hero | 0.69 to 0.85 units | 51–85 | light sheets, city lights; a pane is 8 px wide in front, 5 px at the back |
| Horizon | 1.2 units | 37–93 | air rim |
| Back | without end | 0–90 | starry sky |
### Ground
The globe itself: brown-black land with relief, blue-black sea, grey cloud, all just bright enough to see the coast. It falls away to all sides, so there is no level line in the picture.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 0.12, 0.91, 1.23 | 0.12, 0.91, -0.3 | 43.6° |
| 6 | 0.12, 0.89, 1.28 | 0.12, 0.89, -0.29 | 43.6° |
The lens stands low over the globe and looks past it, so the edge runs through the picture as a large arc. It drifts back by 4 %, the globe turns below it.
### Light and air
Night. The Sun stands behind the Earth at the upper right and lights only the thin air at the edge: #4e69a3, nearly white in the middle, a trace of orange inside. Moonlight from the upper left, very weak and blue: cloud #3b424c, land #24201b. All other light is made on the ground: amber #fcf7e2 with a halo of #846139, white panes #fdfcfa. Clouds dim the lights below them and glow. Lightest #fdfcfa, darkest #000000.
### Seconds
| s | What happens |
|---|---|
| 0–0.3 | The cut ends: large blurred discs of light have shrunk to points, the points are towns |
| 0.1–1.3 | The first caption rises word by word: "Then the seeds fly." |
| 0.1–6 | Event: the light sheets start one after the other and double nine times, each time in 0.4 to 0.8 s, right, above, left, below. From 4 s on they can be seen as fields |
| 2.5–6 | More and more trails climb from the edge |
| 3.5–4.2 | The first caption leaves |
| 4–5.6 | The second caption rises in two lines |
| from 6 | The picture stands; the globe turns, the fields pulse and go on doubling, once in 10 s, lightning in the swirl of cloud |
### Things
- Earth, city lights, air rim, starry sky: stay
- light sheets, rocket trails: enter by action
### Words and sound
First caption 100 px, one line of 19 letters, at x 6–63, y 10–18, on the black sky. Then the main caption, 58 px, two lines, at x 6–95, y 7–20. Wide sans, white. Every doubling a glassy shimmer, a little higher and louder than the one before, each from another side. 2.4 s: a rising tone.
### Not like this
A globe in the middle of the picture, turning, with glowing arcs between cities. Points that become more: a point is a town, a pane in the format of the screen is a copy. A counter with the number of doublings.
### Hand-over
Everything. The globe only gets smaller.

## Beat 2 · 7 s · "Then a big field. / Then a whole hill."
### Says
The lens goes back until the globe is a thing in front of black. A selection frame closes around it. The white fields meet, fill the land, then the sea.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| light sheets | 54–91 | 17–83 | #e8e8e6 #b1b3b2 | two thirds of the disc, in blocks with dark joints #0e1015. Every block has its own tone, from #8a9195 over #aab5bd to #d6dadb, dark ones beside light ones, with faint pictures of the sky in it; in the holes lies the Earth with its amber towns |
| Earth | 53–91 | 16–84 | #242220 #05080f | radius 370 px; land and sea only in the gaps |
| selection frame | 48–100 | 4–95 | #2b5cff #ffffff | turned by 17° to the left, 20 px outside the globe |
| air rim | 53–92 | 15–85 | #d3d0cd #7b504d | a sickle at the upper right, white, red at its outer end |
| starry sky | 0–100 | 0–100 | #000000 #8a8f99 | |
The eye is taken along to the globe, then reads the two lines at the left, then sees how full the globe has become.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Hero | 4.5 to 5.4 units | 16–84 | light sheets on the Earth |
| Rim | 5.4 units | 15–85 | air rim |
| Back | without end | 0–100 | starry sky, the black left half for the words |
### Ground
None any more. The globe hangs free in black; its own curve and the tilted frame are all there is of up and down.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 0.12, 0.89, 1.28 | 0.12, 0.89, -0.29 | 43.6° |
| 1 | 0.13, 1.02, 1.58 | 0.1, 1.02, -0.31 | 42° |
| 1.5 | 0.12, 0.88, 2.8 | -0.27, 0.88, -0.14 | 37° |
| 2 | 0.02, 0.16, 4.58 | -0.96, 0.16, 0 | 32° |
| 3 | 0, 0, 5.53 | -1.17, 0, 0 | 30° |
| 7 | 0, 0, 5.53 | -1.17, 0, 0 | 30° |
One pull back from 0.6 to 4.5 radii above the ground, slow, fast at 1.5 s, slow. The angle closes at the same time, so the globe loses its fish-eye. The code does not turn the lens to put the globe at x 72, it shifts the picture; so the globe stays a true circle.
### Light and air
The Sun has moved farther behind the Earth, a sickle of light runs around the upper right edge: white, then red, #7b504d outside. Amber fades to 45 %. The panes are now the brightest thing, #e8e8e6, cool white, and light nothing but themselves. Moonlight from the upper left. No haze. Darkest #000000.
### Seconds
| s | What happens |
|---|---|
| 0–0.6 | The caption leaves |
| 0–3 | The lens goes back, the globe slides to the right half |
| 1.3–2.3 | First line of the caption |
| 2.5–3.1 | The selection frame closes around the globe |
| 3–6.8 | Event: from 11 to 17.6 doublings. At 4 s a fifth of the disc is white, at 5 s the fields touch and it is a third, at 6 s half, at the end two thirds |
| 3.7–5.6 | The frame turns by 17° and the globe with it |
| 4.4–6.2 | Second line of the caption, then the small line below it |
| from 6.8 | The picture stands; the panes glimmer in blocks |
### Things
- Earth: moves to the right half and becomes a whole ball
- light sheets: change from fields to a cover
- city lights, air rim: change, amber fades, blue turns red
- selection frame: enters by light
- rocket trails, starry sky: stay
### Words and sound
Caption at x 6–48, y 42–58, 76 px, two lines that come 3 s apart, white on black. Below it "illustration", 28 px, grey, y 63. 2.5 s: a click. 3.7 s: a rising tone. The shimmers go on, higher and closer together.
### Not like this
Cuts between three sizes of the globe. White continents without panes: then it is a map. A frame that only surrounds and does nothing: the turn by 17° proves that it holds the thing.
### Hand-over
The globe with its frame, and the red sickle that says where the Sun is.

## Beat 3 · 12 s · "Sow it all."
### Says
Behind the globe stands what feeds it. The globe covers the Sun for a moment, then it is a dot on it. Then the sheets come back and take the whole source.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| light sheets | 45–96 | 5–95 | #e9e1d4 #35180d | a dark ball of three shells, warm only round the glare. Its tone from the glare to the rim: #6a4633 at 15 % of the height from the middle, #35180d at 25 %, #1e0b07 at 34 %, #0d0502 at the rim. Every sheet is a fine mesh, so what lies behind shines through. The share of lit gaps falls in the same steps: a third, a sixth, a tenth, a twentieth |
| light slit | 0–100 | 35–57 | #fffffe #bcb1a1 | from (0, 36) to (100, 56), widest and white at (70, 49) |
| Sun | 66–75 | 40–58 | #fffffe | not seen itself, only a white glare in the middle |
| corona | 0–100 | 0–100 | #99806a #000000 | eight broad rays from (70, 49) to the edges, black between them |
The first frame is the last one of beat 2. The eye falls on the glare, runs along the line to the left and arrives at the words below it.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 0.6 to 7 units | 0–100 | dust in the rays, as far in front of the ball as behind it |
| Hero | 7 to 9 units | 5–95 | outer shell, its gaps show the lit inner sides of the shells behind it |
| Middle | 8.1 units | 40–58 | Sun |
| Back | 11.3 units and without end | 0–100 | far side of the shells, starry sky at an eighth of its light |
### Ground
None. The left third stays nearly black, so that there is a floor for the words.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 0, 0, 5.53 | -1.17, 0, 0 | 30° |
| 1 | 0, 0, 13.2 | -2.8, 0, 0 | 30° |
| 2 | 0, 0, 25.2 | -5.4, 0, 0 | 30° |
| 2.5 | 13.03, 1.42, 20.43 | -4.3, 0, 2.74 | 30° |
| 3.5 | 5.63, 0.62, 8.78 | -1.74, 0, 1.12 | 30° |
| 4.5 | 3.35, 0.37, 5.19 | -1.01, 0, 0.65 | 30° |
| 6.5 | 3.68, 0.51, 5.66 | -1.1, 0, 0.72 | 30° |
| 8.5 | 4.79, 2.18, 7.31 | -1.47, 0, 0.96 | 30° |
| 12 | 4.8, 2.87, 7.22 | -1.48, 0, 0.98 | 30° |
The first three rows count from the Earth, the others from the Sun. Three moves: straight back from the globe until it is as large as the Sun behind it; towards the Sun while the globe shrinks from 80 to 3.5 px; back again by half and up to 18° above the equator while the shells close. The picture is tilted by 7°.
### Light and air
One lamp, the Sun, in the middle of the picture: everything between it and the lens is dark, everything behind it is lit. Corona #d9d5d5 to #4d443c, brown-black outside. Sun #f5d26c to #c64100, its edge darker. Sheets: white #fafafa towards the Sun, dark red #34140a on the outside, as if they were warm. When the shells close, the haze of dust gets rays from every gap. Lightest #fffffe, darkest #000000.
### Seconds
| s | What happens |
|---|---|
| 0–0.7 | The words leave |
| 0–1.75 | The globe shrinks from 370 to 86 px in its frame; behind it a corona opens |
| 1–2.3 | Its lights go out, the globe turns black and covers the Sun exactly: a ring of light, an eclipse |
| 2.3–4.5 | The globe becomes a dot and wanders to the lower left of the disc, (62, 60), its frame still around it. The Sun grows to 330 px. Caption in three lines, 2.3–3.5 |
| 4.7–10.8 | Event: the light sheets come back. Nine ribbons of three strands fly in from the left and from behind, half a turn on the way in, up to a full turn on the shell, and lie down as sheets, shell after shell. The disc is covered at 8.6 s |
| 4.8–5.9 | The frame leaves the dot, flies to the Sun and grows forty times as large; the caption goes |
| 5.9–6.8 | The last caption rises word by word |
| 8.2–9.6 | The frame fades |
| 10.4–12 | The last holes close, the light slit opens across the whole ball |
| from 12 | The picture stands; the shells turn against each other, 1 to 2° per second, gaps open and close, rays wander |
### Things
- Earth: leaves by camera, it shrinks to a dot in front of the Sun
- city lights, air rim, rocket trails: leave by light, they go out from 1 to 2.2 s
- light sheets: change, they go out on the globe and come back as sheets around the Sun
- Sun, corona: enter by camera, they stand behind the Earth
- selection frame: leaves by light at 9.6 s, after it has moved from the Earth to the Sun
- light slit: enters by action
- starry sky: stays
### Words and sound
First caption, 74 px, three lines at x 6–42, y 38–66: "One bed takes / a thousandth part / of the rain." Main caption at x 6–37, y 57–66, 112 px, white. Ribbons that would cross the words are dimmed to a seventh there. 0.2 s: a very deep tone. 1.8 s: a boom at the eclipse. 6 s: a click, lower than the first one. 7.2 s: a slow rising tone. 11.2 s: a second boom.
### Not like this
Sun and Earth side by side as two discs with a label. A cut from the globe to the Sun: the globe has to be seen getting small. Sheets that fade in on a finished ball. A ball that is lit from outside: only because it is dark, the slit is an event.
### Hand-over
The line of light. The picture is squeezed column by column to a glowing thread at half the height, from which the next scene unfolds.
