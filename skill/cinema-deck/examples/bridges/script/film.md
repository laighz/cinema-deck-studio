# film

**Claim:** The crack was on film for two years and nobody knew: less than one second in five hours showed it.
**Style:** A picture of its own, not a photograph: glowing film in a black hall, few colours (cream, orange and brown in the pictures, a little sky blue, blue-black air). The pictures on the film are drawn on purpose: flat steel, rust, sky. Soft glow round everything that is lit, mist in the depth.
**Place:** A high dark hall where five hours of film hang like washing that dries: strip behind strip, 375 of them, with an aisle in the middle and one lamp at its far end. Somebody stands in the aisle, on the floor stand the five empty reels. All of it is there from the first second, most of it without light.
**Units:** 1 unit is 1 cm. x to the right, y up, z towards the lens. The floor lies at y = 0. The film is larger than real film, 13 units wide, so that one can see pictures from the last row. In this script "picture" is always one picture of the film; what the audience sees is "the screen".

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| film strips | -910 to 434, 36, -1700 to 0 | 346 | 375 pieces, each 13 wide, the pictures from y 36 to y 382, above them 10 units of black film up to the clip. To the right of the aisle twelve in a rank, x = 60, 94, 128 and so on to 434, twenty ranks, one every 85 from z = 0 to z = -1615. To the left of it 26 in a rank, x = -60, -94 and so on to -910, but only from z = -1275 to z = -1615, and five more at z = -1700, x = -910 to -774. Every strip up to 6 off its place in x, up to 15 in z, up to 7 in height. Two hang farther off: the strips next to the aisle at z = -1020 and z = -1105 at x = 80, so that the end of the source line in beat 2 has dark air behind it |
| first strip | 60, 36, 0 | 13 × 346 × 0.1 | the nearest one, exactly in its place, flat, its face towards +z |
| picture with the crack | -162, 151.9, -1275 | 9.8 × 6.6 × 0.1 | on the fourth strip left of the aisle, in the first rank there, the 32nd picture from the top; its middle is at -162, 155.2. This strip hangs exactly in its place too, straight and flat, not turned, not twisted |
| strip behind the words | -195, 36, -1262 | 13 × 346 × 0.1 | the fifth strip left of the aisle, turned by 21°, its left edge nearer to us |
| rails | -920 to 444, 392, -1700 to 0 | 2 | one thin black bar over every rank, on each side of the aisle its own, from 10 before the first strip to 10 behind the last; none crosses the aisle. Every strip hangs on it from a clip. A wire every 200 units holds it from the ceiling at y 900, which stays black |
| reels | -330 to -98, 0, -1040 to -560 | 60 | five, standing on their edge like wheels, a slanting row that leads to the person: x, z = -330, -560 · -255, -640 · -190, -745 · -138, -880 · -98, -1040. The disc faces the lens and is turned to the right about the vertical, towards the lit film, by 32, 25, 39, 29 and 36° in this order |
| person | -14, 0, -800 | 50 × 178 × 30 | in the aisle, seen from behind; seen from above turned 17° clockwise, so the face looks a little to the right, along the wall of film |
| lamp | -10, 160, -3000 | 30 | at the end of the aisle, its middle at y 175 |
| floor | -2000 to 2000, 0, -3200 to 400 | 0.1 | polished black slabs, 90 × 90 |
| magnifier | -159, 112, -1269 | 36 × 58 × 8 | its last place, 6 in front of the picture with the crack, level with the film; the middle of the glass is at -162, 155.2, exactly in front of the middle of the picture, radius 14, the ring 1.5 wide round it. The handle points down to the right, 45° on the screen, and is cut by the lower edge |
| light on the steel | 60, 202.3, 0.3 | 9.8 × 6.6 × 0.1 | exactly on the middle picture of the first strip, the 25th from the top |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| film strips | flat, real film | bent bands, one shader for all (`kit.shader`): it draws picture number n of the film on the spot, the holes, the base, and how much light comes through | 375 strips of 48 pictures, 18,000 in all, one for every second. Picture 9.8 × 6.6, one every 7.2; brown see-through base, four holes for every picture along both edges, .7 wide and 1 high, .4 from the edge. At the clip every strip is straight and level with its rank; within the first 70 units below it takes its own turn of up to 26° to either side, and the lower end twists up to 24° more, slowly at first; it sways by up to 1.5 from the straight line, and the lowest 30 units curl by up to 5 to the front or the back. What is on the pictures: the table below. In every picture thin white corner marks and in the upper left a red dot, .3 across: marks of a camera that records | The hero. Five hours of film as a wood of light: only this way one feels how much there was to look through | one strip in front of us, the others in the dark |
| first strip | flat, real film | the same shader | 1; cream sky, a grey beam with rivets and rust, a blue-grey brace, three thin cables. The band hangs still; pulled down are its pictures and its holes, a shift in the shader | One strip at reading distance explains all the others: these are pictures, one after the other | stays behind when the lens flies on |
| picture with the crack | flat, real film | the same shader, one picture of its own | 1; a light grey beam, half as high as the picture, that rises by 6° to the right, with two rows of rivets, across a khaki river seen from above, no sky, two thin dark cables near its left and right edge; right of its middle broken from the upper edge almost to the lower one: a black gap, .5 wide at the top, a hair at the foot, with rust 1.5 wide on both sides. It stands alone in the middle of an evening shot: the pictures above and below it are like all the others there | What everybody looks for. It hangs there from the first second, one of 18,000 | in the magnifier, the only lit picture |
| rails | solid | plain bars and clips of the kit, black | 26, twenty on the right and six on the left, 2 thick; a clip 3 wide on every strip | Film has to hang on something. Without them the strips float | stay in the dark |
| reels | solid | `reel` of this deck (`kit.model`, a scan from the library, taken out of its can) with a shader of turned steel | 5, one for every hour; 60 across, 9 thick, dull turned steel: two thin discs with six round holes, 6 across, half way out, a core 14 across between them, each rolled a bit further than the last. A wedge of shine runs across the disc through its middle | The empty reels of the film that hangs here. They stand on the floor, which is bare without them, say how large the hall is, and lead to the person | leave by camera in beat 3 |
| person | solid | `man` of this deck (`kit.model`), nearly black, #22262d | 178 high, dark suit, arms down, feet a little apart; stands still | Somebody has to look at all this. The only known size in the hall | leave by camera in beat 3, in the dark |
| lamp | light | glow computed in the air, a small white core | 1; a lamp 30 across in a white glare of 1 m, round it a soft glow of 2 m at a quarter of its strength, 4 m in full light | Draws the outline of the person, gives the aisle its depth and the floor its shine | nearly out in beat 3 |
| mist | air | the air of the hall, computed on a large sphere behind everything and mixed into the far strips | thicker with the distance: a tenth after 4 m, half after 14 m, two thirds after 18 m; dark towards the ceiling, half of it gone 8° above the lamp | Layers: every rank is paler than the one before | stays, dark |
| floor | solid | one shader: mirror of the mist, noise, joints; the strips, the reels and the person once more upside down below it, with a third of their light | 1; black, polished, a fine dark joint every 90 | Mirrors the light, so the hall gets twice as high | leaves by camera in beat 3, in the dark |
| magnifier | solid | `magnifier` of this deck (`kit.model`, a scan) with a round glass of its own that draws the same film 2.5 times as large, bent a little at the rim | 1; black ring, 31 across, with a round handle of 30. The glass shows the film round its own middle, larger; the enlarged picture is drawn on the glass itself, so it sits in the middle of the ring wherever the eye stands | The one tool the job needed. Without it the crack is half a per cent of the screen wide, and nobody in the last row sees it | stays over the picture |
| light on the steel | light | the last frame of the scene before, still alive, on a small plane (`kit.portal`); nothing to build | 1, as large as one picture of the first strip | What was a night on a bridge is now only one picture in a long film | pulled down with the film, faded at 3.2 s |

What is on the pictures. The strips are counted rank by rank from the front, in every rank from left to right.

| What | Rule | Values |
|---|---|---|
| Shot | 31 pictures that look alike, then a new one, across the ends of the strips; from picture to picture the steel moves on in one direction, by up to 3 % of the width and of the height | 580 shots |
| Beam | one in every shot, grey steel with brown rust, across the whole width through the middle third | 20 to 34 % of the height of the picture, any slant between 29° down and 29° up to the right, a row of rivets along both edges |
| Brace | one, thinner, darker, a light line along its upper edge, behind the beam | 11 to 19 % of the height, 50 to 110° steeper than the beam |
| Cables | three thin dark lines from the upper to the lower edge | at 15, 43 and 71 % of the width, up to 7 to either side, at most 7° from upright |
| Horizon | sky above, river below; in every shot at another height | in one shot of three it lies outside the picture: only sky, or only river |
| Sky, evening | orange at the top, cream at the horizon, river orange-brown | #c78339 #edd48b #9e6f45 |
| Sky, blue | blue above, pale blue at the horizon, river grey-brown | #72bfe3 #c1dae6 #806556 |
| Sky, green | dull blue above, grey-blue at the horizon, river olive | #7dbfd3 #a7cbd6 #a0924d |
| Sky, grey | pale grey, river grey-brown | #bfc6c4 |
| Order of the skies | each for seven strips in a row | 1–14 evening, 15–21 blue, 22–28 evening, 29–36 blue, 37–43 evening, 44–50 green, 51–71 blue, then the four mixed, no block longer than four times seven. Beside the aisle that makes evening in the first four ranks, green, blue, evening, blue, green, grey. In the front rank left of the aisle the outer twelve are blue, the fourteen towards the aisle evening, with the crack among them; between them the rank behind shows blue |

## Beat 1 · 6 s · "In May 2019 a drone filmed a bridge in Memphis."

### Says
The last frame of the scene before, a round light on dark steel, shrinks into a small picture on a strip of film. A drone has filmed a bridge, very close, one picture for every second. Steel, rust, sky: nothing strange in it.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| light on the steel, first | 0–100 | 0–100 | #fff0c8 #4a4038 | the last frame of the scene before: a warm round light on a steel plate, still as large as the screen |
| mist | 0–31 | 0–78 | #1c2128 #000000 | behind everything. Black up to the ceiling that nobody sees, the calm ground for the words; from y 35 down a breath of blue, lighter towards the lamp. The same black right of the first strip, x 98 to 100 |
| first strip | 56–98 | 0–100 | #f7dfb7 #352620 | lit from behind. Its middle picture fills x 61.5 to 93.5, y 20 to 62; the one above is cut by the upper edge, the one below begins at y 65. In every picture: cream sky, a grey beam at y 38 to 51 that rises to the right, #cdd4d8 with rust #825037, a blue-grey brace #88888c, white corners, a red dot at 65.5, 27 and 66, 73, #f57955. Beside the pictures the brown base with dull holes |
| film strips, unlit | 31–56 | 0–100 | #44260f #0d1f35 | six strips of the next ranks, out of focus: x 31 to 33 blue, 33 to 43.5 orange-brown, the nearest, its pictures can still be read, 44 to 46 orange, 46 to 48 blue-green, 48 to 51 blue, 52 to 56 orange. Through the holes at x 34 the lamp shines white, y 60 to 85 |
| film strips, far left | 0–25 | 43–92 | #2c1a11 #1a2430 | the front rank left of the aisle, 12 m away, orange-brown, and between its strips the blue-grey ones of the rank behind, ragged at both ends, just to be seen against the mist |
| person | 19–25 | 75–100 | #15171b #060709 | a dark soft shape in front of the far strips, from the head to the thighs, cut by the lower edge |
| glow of the lamp | 25–31 | 45–78 | #dfddd9 #363a40 | a small soft light, its core at 28, 71; a pale column of mist above it |
| floor | 0–31 | 73–100 | #222427 #020408 | the shine of the lamp in the gap at x 24 to 31; black below the far strips; at the lower edge, x 13 to 18, the dark rim of the last reel |
| caption | 5–49 | 10–39 | #fcf8f0 | on the black upper left; the last words over unlit strips |
First frame = last frame of the scene before. The eye goes to the lit strip and waits for what comes down.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 24 to 29 cm | 0–100 | The first strip, every grain of the film to be seen |
| Middle | 1.2 to 5 m | 0–100 | Six dark strips and the edges of those behind them, soft |
| Back | 7.8 to 17 m | 43–100 | The person, behind them the far strips |
| End | 29 m | 45–78 | The lamp in its mist |

### Ground
We stand between hanging film; in front of us film from the upper to the lower edge. The floor shows only at the lower left: black below the far strips, shining in the gap at x 24 to 31, where the light of the lamp lies on it. The upper left is black air under the ceiling and keeps still for the words.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 46, 201, 25 | 51.4, 204, 0 | 34° |
| 5.1 | 46.6, 201, 24 | 51.8, 204, 0 | 34° |
| 6 | 46.6, 201, 24 | 51.8, 204, 0 | 34° |
Two hands from the strip, turned 12° to the right, so the strip stands in the right half. It creeps 1 cm nearer. Sharp: the first strip; everything behind it melts.

### Light and air
Light comes through the first strip from behind, warm white, and nowhere else: its pictures shine like a window at sunset, #f7dfb7 at the top and #d3c9b2 at the foot of each, and throw a soft glow on the brown base. All other strips keep a fifteenth of their light, brown and blue, not lighter than #44260f behind the words. Far back the lamp burns at a quarter of its strength. Lightest #fae3bc, darkest #000000 in the upper left.

### Seconds
| s | What happens |
|---|---|
| 0–2.6 | The cut (portal-in): the last frame of the scene before shrinks onto the middle picture of the first strip, corner on corner, nothing cut off (it gets a little narrower on the way), round it the hall appears |
| 2–3.2 | It pales, and the picture of the drone comes up in its place |
| 2.5–4.9 | Event: the film is pulled down by four pictures, jerk by jerk: each one moves for .3 s, then stands for .4 s, with a tick in the middle of the move. The light on the steel goes down with the first pull like any other picture, while it pales |
| 2.7–4.9 | The caption rises, word by word |
| from 5.1 | Everything stands. Only the mist in front of the lamp drifts |

### Things
- film strips: stay, without light, all but the first
- first strip: moves, four pictures down
- picture with the crack: stays, one of the dark ones far left
- person, lamp, mist, floor, rails: stay
- reels: stay, without light; only the upper rim of the last one is on the screen
- light on the steel: leaves by the cut, faded into the film at 3.2 s

### Words and sound
Caption x 5, y 10–33, 76 px, three lines up to 44 % wide, "In May 2019 a", "drone filmed a", "bridge in Memphis."; under it the source line "Arkansas Department of Transportation, 2021", 28 px, y 36–39. White. Sound: a clockwork music, quiet, begins with the cut; one `tick` with every picture, at 2.7, 3.4, 4 and 4.7 s.

### Not like this
A drone in the sky. A projector with a beam. A strip of film that waves like a ribbon. White empty frames. The crack in one of the near pictures. Strips in the back as light as the first one. An old picture that stands still while the film moves under it.

### Hand-over
The first strip. The lens goes back from it, and it becomes one of 375.

## Beat 2 · 8 s · "5 hours of film, one picture per second"

### Says
We step back, and the light goes on behind one rank after the other. All of this is the film. One person stands in front of it. The speaker lets the audience look for the crack.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| mist | 0–57 | 0–76 | #28303b #000000 | behind everything. Black in the upper left, the ground for the words; dark blue from y 20 down, lightest round the lamp |
| film strips on the right | 54–100 | 0–100 | #f4e2a6 #30211a | a wall that runs away to the aisle. Near ones 4 to 6 % wide, cream and orange, taller than the screen; at x 60 to 62 and 57 to 58 the first blue ones, #7fb1ca; far ones .6 to 1 % wide, blue, green, grey and orange. Their upper ends step down from 61, 5 to 54, 47, their lower ends up from 62, 96 to 54, 74 |
| first strip | 81–88 | 0–100 | #d6c7a2 #583927 | now one of them |
| film strips on the left | 3–49 | 42–76 | #bdb7a9 #343336 | 26 side by side, each .7 % wide, one every 1.8 %; the ranks behind fill the gaps. Light and warm at the aisle, greyer to the left, #7d8684 |
| person | 48–53.5 | 60–87 | #191714 #050504 | black against the lamp, a soft bright rim 1 to 2 px wide on hair, shoulders and arms, dull at the feet |
| glow of the lamp | 47–56 | 40–76 | #ffffff #636d7b | behind head and shoulders of the person, core at 51, 64 |
| reels | 14–48 | 75–94 | #9a958a #14161a | five discs, from 14 to 20 at y 82 to 94 up to 44 to 47.5 at y 75 to 82; bright rims on the side of the lamp |
| rails | 3–100 | 2–47 | #11151c #06080b | thin level lines, hardly lighter than the air: over the left strips at y 42 to 47; on the right only in the gaps between the upper ends of the strips, x 54 to 65, at y 2, 11, 17, 22, 26 and closer and closer down to 46 |
| floor | 0–65 | 76–100 | #1f252d #010204 | black, with dim mirror images of the strips, #312321 and #18242e, on the left from y 79 on, on the right at x 54 to 65, and of the person at x 48 to 53, y 87 to 100 |
| caption | 5–56 | 10–41 | #fcf8f0 | on the black air above the left strips |
First frame = last frame of beat 1. The eye goes from the person along the strips to the number.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 1.7 to 4.3 m | 0–100 | The first four ranks on the right, taller than the screen, their pictures can be read |
| Hero | 4 to 18 m | 0–100 | The other ranks on the right, closer and closer |
| Middle | 7 to 12 m | 60–95 | The row of reels, the person |
| Left | 14 to 19 m | 42–76 | The left block, a wall of small light pieces |
| End | 32 m | 40–76 | The lamp, the mist, the floor runs into it |

### Ground
A polished black floor. It comes into view 6 m in front of us and runs to the lamp. On its left half stand the five empty reels in a slanting row, each with its mirror image; behind them the mirror images of the strips, long and dim. Near the lens on the right the strips reach below the lower edge. The end of the floor is hidden by the mist.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 46.6, 201, 24 | 51.8, 204, 0 | 34° |
| 1 | 43.9, 198.8, 30.3 | 48.5, 205.8, -30.8 | 34.3° |
| 2 | 31.2, 188.4, 60.5 | 32.6, 214.3, -177.4 | 35.5° |
| 3 | 11.1, 172.1, 107.9 | 7.7, 227.8, -408.1 | 37.4° |
| 4 | -6.9, 157.4, 150.6 | -14.7, 239.9, -615.8 | 39.1° |
| 5.6 | -16, 150, 172 | -26, 246, -720 | 40° |
| 8 | -16, 150, 172 | -26, 246, -720 | 40° |
One step back into the aisle, 1.7 m, and down to 1.5 m above the floor, looking up by 6°, so the strips tower. Soft start, soft end. In the end everything is sharp.

### Light and air
A light behind every rank goes on, warm white. Its lamps are never seen, only what comes through the film. Every strip flickers: half on, off, nearly on, half off, then it stays; all that within .2 s. No two of a rank do it at the same moment, they start up to .15 s apart. The nearest are cream and orange, #f4e2a6 and #c49054; with the distance they lose colour to the grey-blue mist, #bdb7a9 at 14 m. The lamp at the end grows from a quarter to its full light between 2.7 and 6 s: a white core, a glow as wide as the aisle, blue-grey mist above it. It stands behind the person, so their front is black and their edge bright. It gives the reels a rim on the right side and the floor a long shine. The upper left stays black, not lighter than #28303b behind the words. Lightest #ffffff, darkest #000000 under the ceiling.

### Seconds
| s | What happens |
|---|---|
| 0–.7 | The old caption leaves upwards |
| 0–5.6 | The step back |
| 1–3 | The first strip gets smaller and slides to the right; person and lamp come to the middle; the floor comes up from below with the reels, dark |
| 2–5.7 | Event: the light runs into the depth, rank after rank, one every .2 s, slower at the start and at the end: the second rank at 2.4 s, the sixth at 3.1 s, the eleventh at 3.8 s, the sixteenth at 4.5 s and with it the left block, the last at 5.4 s. Every strip left of the aisle belongs to the rank it hangs in. At 5.7 s the hall is full of light |
| 4–6.5 | The number and its lines rise |
| from 6.5 | Everything stands. Only the mist drifts slowly |

### Things
- film strips: stay, their light goes on
- first strip: stays, now one of 375
- picture with the crack: stays, at 43, 64, lit like all the others; nobody is told
- person, lamp, mist, floor, reels, rails: stay, now lit

### Words and sound
Figure "5 hours" 210 px at x 6, y 10–27, up to 48 % wide; under it "of film, one picture per second", 38 px, y 31–35; then the source line "NC State University, Supply Chain Resource Cooperative, 2021 · Illustration", 28 px, one line up to x 55.6, y 37–41. White. It ends just above the strips of the last ranks, which begin at y 42. Sound: `whoosh` at .5 s; `switch` seven times, from 2.1 s on every .5 s, each one softer and lower, as the light goes away from us; the clockwork music goes on.

### Not like this
Bare black floor. Strips that hang from nothing. Strips like bar codes, without pictures. A person who only appears now. A jagged white line round the person. All lights at once. An arrow to the right picture. Rows as straight as in a warehouse.

### Hand-over
The picture at 43, 64. It is the only one that keeps its light.

## Beat 3 · 7 s · "< 1 second shows the crack. Nobody noticed."

### Says
All light goes out but one: this picture, in the film for less than a second. We go there, and only with a magnifier it is plain: the beam is broken.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| magnifier | 54.5–96 | 10–100 | #5c5b57 #040201 | ring x 54.5 to 96, y 10 to 83, glass x 55.5 to 92.5, y 15.5 to 80.5; the handle goes from 82, 82 to the lower edge at 92, 100 |
| picture in the magnifier | 59–89 | 29–66 | #c6c9c9 #000000 | a light grey beam with two rows of rivets that rises a little, from y 43 to 60 at its left end to y 37 to 54 at its right end; above and below it khaki water, #b19f7a, and two dark cables at x 63.5 and 84.5; the crack at x 76 to 78, y 38 to 56, black, wide at the top, a hair at the bottom, rust on both sides, #a37451. White corners, red dot at 62, 36, white holes at both sides. Above it half of an orange picture, below it half of a cream one |
| film strips | 0–100 | 0–100 | #3d200e #000000 | dark, the nearer ones 8 % wide, the next ones 5 %, with black gaps; the strip of the lit picture goes on above and below the magnifier, x 65 to 80, a little lighter, #876138 |
| strip behind the words | 20.5–36.5 | 0–100 | #33220f #0c0503 | 15 to 19 % wide, darker than its neighbours, its pictures only to be guessed, because the words run across it |
| caption | 5–44 | 10–48 | #fcf8f0 | on the dark strips |
First frame = last frame of beat 2. The eye goes to the crack: the darkest thing in the lightest place.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 0.67 to 0.75 m | 0–100 | The magnifier on the right, the strip behind the words on the left |
| Hero | 0.8 m | 29–66 | The lit picture |
| Middle | 1.5 to 2.6 m | 0–100 | Thirteen dark strips of the next two ranks, soft |
| End | 3.2 m and more | 0–100 | The last ranks, nearly black, and between them, at 59, 76, just outside the ring, a last grey shine of the lamp |

### Ground
No floor any more: the lens is 1.4 m above it, between the strips, and looks up by 10°. They run from the upper to the lower edge and close the view on all sides, in the front sharp, behind it softer and darker until nothing is left.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -16, 150, 172 | -26, 246, -720 | 40° |
| 1.4 | -16, 150, 172 | -26, 246, -720 | 40° |
| 2 | -34.1, 145.5, 85.1 | -49.1, 293.5, -1274 | 39.8° |
| 2.5 | -92.1, 132.5, -216.3 | -102.7, 253.1, -1274.3 | 39.1° |
| 3 | -152.5, 123.2, -606.4 | -158, 205.6, -1274.6 | 37.9° |
| 3.5 | -181.8, 124.8, -907.2 | -184.1, 174.6, -1274.9 | 36.2° |
| 4 | -186.9, 131.5, -1076.3 | -187.6, 161, -1275 | 34.6° |
| 4.5 | -184.1, 137.3, -1155.5 | -184.3, 156.3, -1275 | 33.2° |
| 5.7 | -180.4, 141.4, -1196.6 | -180.4, 154.7, -1275 | 32° |
| 7 | -180.4, 141.4, -1196.6 | -180.4, 154.7, -1275 | 32° |
A flight of 14 m to the lit picture, over the reels and past the left side of the person. Soft start, soft end; in between every halving of the distance takes .6 s, so it never seems to stop. The lit picture never leaves the screen: 43, 64 at 1.4 s, 46, 63 at 2.5 s, 55, 58 at 3.5 s, 73, 49 from 5.7 s on. Sharp: the lit picture and what stands beside it.

### Light and air
Between .1 and .8 s the light goes out behind all pictures but one, and the lamp goes down to a last glimmer. It does not get black: every strip keeps a twentieth of its light, so the ranks can still be counted, orange-brown #3d200e on the near ones. The one picture burns brighter and brighter while the others go out, eight times as bright as before at .8 s, a plain white spot #fcfcfb: from 14 m away it is eight pixels high, and nobody has to see yet what is on it. It throws a warm light on its own strip and on the two beside it on each side, half as strong 25 units away. Between 3.3 and 4.2 s, while we come near, it falls back to its normal light, and the beam can be read. In the end it is the lamp of the scene: it lights the ring of the magnifier from behind and from the left. In the glass a soft reflection along the upper left rim. In the last frame lightest #d3d8dd on the beam, darkest #000000 in the crack.

### Seconds
| s | What happens |
|---|---|
| 0–.7 | The old number leaves upwards |
| .1–.8 | One heavy switch: all light goes out, only one picture keeps it |
| 1.4–5.7 | The flight. The reels go by below us and leave through the lower edge, the last one at 3.2 s; the person, a dark shape against the last glimmer of the lamp, grows, passes 1.5 m to our right and leaves through the right edge at 2.9 s |
| 4.4–6.4 | Event: the magnifier comes in from the lower right corner on a straight line in front of the film, from 52 to the right of and 42 below its last place, fast at first, then slower and slower, still at 6.4 s: the middle of its glass is at 109, 106 at 4.6 s, 101, 91 at 5 s, 86, 66 at 5.5 s, 77, 50 at 6 s. While it comes it swings by 9° in the hand. It enlarges 1.5 times at first, 2.5 times at the end. Through the glass run the holes of the edge, the picture below, the beam, then the crack |
| 5–7 | The number and its lines rise |
| from 7 | Everything stands, 4 s and longer (`hold` in the deck) |

### Things
- film strips: stay, dark
- picture with the crack: stays, the only one with light
- first strip, person, reels: leave by camera until 3.2 s
- floor, rails: leave by camera until 4.5 s, in the dark
- lamp: stays, nearly out
- mist: stays, dark
- magnifier: enters by action, held by a hand that stays outside the screen

### Words and sound
Figure "< 1" 210 px at x 6, y 10–27; "second", 47 px, y 29–33; "shows the crack. Nobody noticed.", 38 px, y 36–40; then the source line "NC State University, Supply Chain Resource Cooperative, 2021 · Arkansas Department of Transportation, 2021", 28 px, two lines, y 41–48. White, up to 39 % wide. Sound: one loud `switch` at .1 s; the music goes on, quiet; `tap` at 6.3 s, as the hand stops; the ring does not touch the film.

### Not like this
A black screen between the hall and the strip. A cut to the lit picture. A crack with a red circle. A magnifier that lies flat like a symbol, or a zoom without a tool. A photo of the real crack. Light pictures behind the words. A person who is gone when the light is gone.

### Hand-over
One light in the dark that looks closely. In the next scene there is only this: a dark sheet, and one light that runs along the words that were said on the phone.
