# lamp

Script of a scene that exists, written from its film, its code and its measurement. For study and for the rebuild test, never for a deck. The words on screen are stand-ins of about the same length.

**Claim:** One lantern shows one bed, a second one shows another. All 52,000 together show a plain, and only daylight shows that the plain is a speck on the doorstep of a far larger world.
**Style:** The garden is close to a photograph: one flame, real shadows, black where its light ends. The valley looks painted: large soft shapes, ultramarine shade against burnt orange edges, much haze, a glow around everything bright, fine grain. One flight leads from the first into the second, without a cut.
**Place:** A wild garden on a moonless, nearly windless night, frost on the stones. It lies on a plain with 52,000 lanterns. The plain lies on the snow floor of a valley more than 600 km long, between two mountain walls, under natural arches of red rock that get larger and larger towards the lens. All of it is there from the first second, only the light is missing.
**Units:** 1 unit is 1 m. x to the right, y up, z towards the lens, the ground under the lantern lies at y = 0. The code builds the garden in metres, the plain and the valley in kilometres; here everything is in metres, read 1000 as 1 km. Seconds of beat 1 count from the cut, the cut itself takes 2.8 s.

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| lantern | 0, .95, 0 | .16 × .31 × .16 | hangs free on its hook, its foot 95 cm above the ground, its flame at 1.05 m |
| pole | -.14, .04, -.06 | .33 × 1.45 × .13 | stands in the ground at (-.3, .04, -.12), bends over to the right, its hook ends at (0, 1.35, 0) |
| second lantern | -2.61, -.03, -3.22 | .4 × 1.45 × .21 | with its pole; the lantern itself hangs at (-2.49, .98, -3.2), 4.06 m from the first |
| sheet | .39, .05, -.26 | 1.03 × .11 × .77 | 98 × 55 cm, turned 13°, the right end farther from the lens |
| boulder 1 | 1.16, -.03, -.72 | .69 × .36 × .73 | right, behind the end of the sheet |
| boulder 2 | -.86, .02, -.05 | .56 × .23 × .52 | left of the lantern, in front of boulder 3 |
| boulder 3 | -1.35, .01, -1.15 | .83 × .44 × .89 | the largest |
| boulder 4 | .55, .06, -1.9 | .38 × .24 × .47 | back right |
| boulder 5 | -1.55, -.01, -3.9 | .6 × .34 × .63 | right of the second lantern, dark until that one burns |
| boulder 6 | -3.5, -.04, -2.9 | .62 × .28 × .63 | left of the second lantern, dark until that one burns |
| boulder 7 | 2.6, .02, .2 | .63 × .27 × .64 | right of the picture until 2.6 s of beat 2 |
| moths | -.5 to .5, .75 to 1.4, -.5 to .5 | .04 | 7 |
| grass | -8 to 8, 0, -8 to 8 | .3 | a circle of 8 m round the lantern; a second one of 5.5 m round the second lantern |
| ground | -22 to 22, -.09, -22 to 22 | 1 × .18 × 1 | earth of the garden, 44 × 44 m |
| field of lights | -12500 to 12400, 4 to 760, -36200 to 6200 | 7 | the lantern is one of them |
| river | -2700 to 2600, 30 to 490, -36000 to 6000 | 300 × 1 × 1 | its line stands in the table of things |
| first arch | -1100, 0, -10000 | 41000 × 30700 × 3100 | the plain with all its lights lies at its feet and in its opening |
| back arch | 3000, 0, -41100 | 57000 × 43000 × 4600 | seen through the first one |
| second arch | -2200, -8100, 35300 | 106000 × 80000 × 8000 | the lens passes through it at 4.1 s of beat 3 |
| third arch | 13500, -29300, 153700 | 257000 × 194000 × 21000 | passed at 8.2 s, frames the last picture |
| fourth arch | -20400, -84700, 462900 | 730000 × 547000 × 54000 | passed at 12.5 s, in the hold |
| first gate | 3900, -2400, 3200 | 148000 × 99000 × 11000 | 2 km in front of the lens when beat 3 begins |
| second gate | -16700, -45400, 243500 | 1011000 × 674000 × 74000 | passed at 9.8 s |
| great gate | 16900, -6500, 26500 | 508000 × 370000 × 20000 | passed at 3.6 s |
| far gate | 3500, 0, -199800 | 953000 × 693000 × 37000 | behind everything |
| mountain wall | -360000 to -27000, -62000 to 0, -10000 to 338000 | 1000 × 190000 × 1000 | its foot runs away from the middle: x -27000 at the first arch, -70000 at the second, -184000 at the third |
| right ridge | 31000 to 410000, -62000 to 0, -10000 to 338000 | 1000 × 46000 × 1000 | x 31000 at the first arch, 80000 at the second, 209000 at the third |
| valley floor | -400000 to 400000, -62000 to 0, -200000 to 338000 | 1000 × 1000 × 1000 | level behind the lantern, falls towards the lens in steps |
| cloud falls | -300000 to -60000, -40000 to 0, 40000 to 240000 | 25000 × 110000 × 25000 | one beside every arch, on the left wall |

**The measure of the valley.** Everything in the valley grows towards the lens. Its measure is the height of an arch that would stand at that place, called "arch height" from here on: 30.7 km at the first arch, 1.09 km more for every km towards the lens; behind it the same down to z -20000, from there on .75 km more for every km away. Every arch leaves this measure by up to 7 % so that no two are alike: the third is 194 km high where the measure gives 209. The plan counts. Walls, steps, relief, snow, mist and falls are all counted in it. So the lens can fly back for ever, and the rock beside it shows the same fineness at every second.

**The shape of an arch**, in parts of its height: 1.33 wide at the feet (a gate: 1.5), the opening .95 wide at its widest place (a gate: 1.07) and .87 high. The legs go straight up to .18, above that two arcs lean against each other and meet in a blunt point, like a church window, not like a half circle. The band of rock is .13 thick at the top and .22 at the feet, .1 deep at the top and .17 at the feet. A small pointed side opening, .11 high and .07 wide (a gate: .15 high), goes through each foot. No straight edge anywhere: the whole shape is bent by slow waves of 2 %. The feet flow into the snow.

**The steps.** The floor falls by 179 m per km towards the lens, but as a staircase: level snow, then one dark edge of bare rock from wall to wall, wavy by 2 % of the arch height. The edges lie at z 5800, 32900, 76700, 147400 and 261700 and are 3.1, 5, 8.1, 13.1 and 21.2 km high. One lies under the feet of every arch like a threshold, one halfway between two arches.

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| lantern | solid | library lantern (`Lantern_01`) with `kit.lamps({ in: model })`, or own turned parts | 1; 16 cm wide, 31 cm high. From below: round foot 14 cm wide and 2 cm high; four rods 6 mm thick and 18 cm long; between them a glass cylinder 10 cm wide and 14.5 cm high with a thin ring round its middle; a cone as roof, 15.6 cm wide at its edge, 5.5 cm high; a cap; a ring of 5 cm. A candle with one pointed flame, white-yellow core, orange rim, blue foot, with its shine 5 cm wide and 12 cm high | The hero and the only light of beat 1. It hangs free: swings 5° to both sides in 2.7 s, turns 20° to both sides in 17 s, and every shadow of the garden moves with it. Without rods, foot and roof it throws no bars of shadow and is a bulb | stays; from 4.8 s of beat 2 one point among 52,000, to the end the middle of the brightest small spot |
| pole | solid | own tube along a curve, `kit.material` metal (the library has no garden hook) | 1; iron, 17 mm thick, 1.3 m straight up, then a half circle 30 cm wide to the right, highest at 1.49 m; its end points down at (0, 1.35, 0) and carries the lantern | Its lit edge is the only tall line in the picture and says how high the light hangs. Without it the lantern floats | leaves by camera in beat 2 |
| second lantern | solid | the same lantern on the same pole, a copy | 1; 4.06 m from the first, 3.2 m farther from the lens, 1.18 times as strong | The second view. It hangs there from the first second, unlit, so beat 2 only has to light it. Without it beat 2 would have to bring in a new thing | stays, like the first one |
| sheet | flat, paper | `kit.print` with `bend`, left blank, or `kit.material` paper | 1; 98 × 55 cm, the format of a slide, cream, blank. Lies level, only the far left corner is lifted by 10 cm and flutters. No blade grows through it | The largest bright surface: it shows what the light is good for and that a person was here. One tuft stands before it and cuts it into stripes. Without it the lower right is only grass | leaves by camera in beat 2 |
| boulders | solid | library boulders (`boulder_01`, `namaqualand_boulder_02` to `06`), stretched flat | 7, places and sizes in the plan; half as high as wide, one side cut flat, grey, yellow patches of lichen, frost on the upper side | They catch the light in three distances and prove where it comes from: bright towards the lantern, black on the other side. Without them it falls on grass only and nobody reads its direction | leave by camera in beat 2 |
| grass | solid | `kit.grass`, `wild` 1, no flowers, with own places for the tufts (`where`), or own bent blades | 102,000 blades, 5 to 9 mm wide at the root, arching outwards. 76,000 within 8 m of the lantern: 42,000 of them in 260 tufts 12 to 44 cm across, blades 7 to 49 cm high, half of them under 20 cm, the longest 85 cm; 34,000 loose ones of 4 to 20 cm between them, 300 to the square metre near the lantern, 160 beyond 3 m. 26,000 more round the second lantern. Tufts cover 8 % of the ground. Root olive-brown, tip straw with frost | The fans of lit blades are what the eye takes for real: light shines through them, their shadows prove the flame. An even lawn kills the picture; bare earth has to show between the tufts | leaves by camera in beat 2 |
| ground | solid | `kit.surface` soil | 44 × 44 m, bumps of 9 cm, dark brown earth, patches of frost as wide as a hand, tiny glints of frost within 7 m | Swallows the light so that the blades stand out. A pale or green ground turns the night into dusk and shows an edge | leaves by camera in beat 2 |
| moths | solid, tiny | library "Fairy Moth" with `kit.models`, or two bent wings each | 7; 2.6 to 4.2 cm from tip to tip, circling 16 to 50 cm round the flame, 6 to 7 wing beats a second | The only living things. They give the lantern its size and make the air around it a space. Wider than .8 % of the picture they become birds | leave by camera in beat 2 |
| glow | air | `halo` in `kit.world` (the exact brightness of a lamp in haze along a ray) | a soft brown ball round each lantern, wide and dim: above the flame #69370a at 20 cm, #4b2303 at 30, #331600 at 45, #291101 at 60, #1f0b01 at 80 cm, #110300 still at 1.1 m, black at about 2 m; with slowly moving thinner places | Night air, warm and wide: it is most of the colour in the upper half. Without it the lantern is cut out of black paper; twice as strong and the black is gone | leaves by light in beat 3 |
| field of lights | light | world `lanterns` comes closest; own points of light on the ground of the plain | 52,000 lamps, 4 to 7 m above the ground. Apart from the second lantern none stands closer than 14 m to the first one; each other they may come as close as they like. 1500 within 500 m of the lantern, a loose cloud that gets denser towards the middle (67 within 20 m, 271 within 50 m, 483 within 100 m); 25,400 in 65 towns with a radius of 100 to 650 m, six in ten of these along streets 75 m apart; 13,200 on slightly bent roads between the towns; 7900 on the river; 4000 scattered, thinner away from the river. One in ten is bright, half of them burn at a fifth to a third of that. Amber: red 1, green .4 to .62, blue .1 to .28. A lamp is a soft round point, never smaller than 1.4 px of 1080, never larger than 5.5; far ones do not vanish, they crowd together. The nearest 5200, within 2.6 km, also light a round pool of 14 m on the ground. Largest towns as (x, z; radius) in km: (-.4, -.5; .5) round the lantern, (-1.6, .1; .55), (1.4, .1; .35), (-1, -5.9; .63), (-4.2, -5.3; .5), (.5, -12.1; .61), (2.1, -20; .52), (-1.2, -24.7; .51), (.1, -26.3; .57), (-3.5, -31.6; .57) | The second hero. Towns, roads and river make it a country; an even carpet of dots makes it a starry sky | stays, shrinks to 2.5 % of the width |
| river | light | part of the field of lights: two rows of lamps and nothing between them | 7900 lamps in two rows, 100 to 200 m to both sides of the middle line, none within 70 m of it. Middle line (x, z) in km: (2, 6) (.9, 3) (-2.1, 0) (-2.2, -3) (-.9, -6) (-1.3, -9) (-.4, -12) (2.4, -15) (2.6, -18) (.6, -21) (.4, -24) (-.1, -27) (-2.5, -30) (-2.7, -33) (-.2, -36) | The only long line of beat 2. It leads from the lower edge to the horizon and shows how far the plain goes. No water is ever seen, the black between the rows is the river | stays, cannot be told apart from 3 s of beat 3 on |
| valley floor | solid | computed per pixel, `kit.world` | 1; the plain at the lantern, 5 to 22 m high 1 km away, up to 560 m at 5 km, up to 760 m at its sides; farther out snow with soft swells of half a percent of the arch height, level between the steps | By night the black that carries the lights, by day the blue and rose snow that carries the arches. One ground for both, or the plain and the valley are two places | stays |
| first arch | solid | computed per pixel, `kit.world`, the way of the world `traced` | 1; 30.7 km high | The door behind the garden: all lights lie in it, from 2.5 s of beat 3 on it stands black round them. Without it the last picture has no smallest door | stays |
| back arch | solid | the same | 1; 43 km high | The first shape of the day: at 2 s of beat 3 a black ring against dark red sky, seen through the first arch. At the end the ring round the first arch: says that it goes on behind the plain too | stays |
| second arch | solid | the same | 1; 80 km high | Comes in from both sides from 5.3 s of beat 3 on and turns the first arch into a toy: the first proof of the rule | stays |
| third arch | solid | the same, the only one that is seen large at the end | 1; 194 km high. Beds 3 to 4 % of its height thick, wavy, red-brown, ochre, cream and blue-violet by turns; fine layers of .8 and .4 % in them; upright flutes 3.5 % wide and two finer sizes; the relief is 1 to 2 % deep. Beds and flutes are form before they are colour: every bed stands out or lies back, its upper edge catches the light and is worn round, the colours run into each other; hard stripes on a smooth bow are painted cardboard. Thin lines of snow on every ledge | Second proof, and the frame of the last picture. Its left leg separates the blue half from the golden half | stays |
| fourth arch | solid | the same | 1; 547 km high | Only in the hold: the lens passes it at 12.5 s, at 19 s it frames everything. Without it the flight has an end | stays |
| first gate | solid | the same shape, wider | 1; 99 km high | Beat 3 begins right in front of it. Its left leg with the burning inner edge comes in from 4 s on and is the largest thing at 5 s; from 8 s on it stands right behind the second arch and makes a double ring with it | stays |
| second gate | solid | the same shape, wider | 1; 674 km high | Only in the hold, its left leg at the upper left. Fills the edge while the third arch gets small | stays |
| great gate | solid | the same shape, wider | 1; 370 km high | Two pale legs behind the third arch that leave the picture at the top: the last thing one understands, and the largest | stays |
| far gate | solid | the same shape, wider | 1; 693 km high | One leg, hardly lighter than the sky. Says that behind all this there is more | stays |
| mountain wall | solid | computed per pixel, `kit.world`, the same rock | 1, over the whole left side. Foot .88 arch heights left of the middle, leans back by 27° from upright, crest .6 to .9 arch heights high in soft peaks a quarter to half an arch height apart; from it a spur runs down to the foot of every arch and comes a quarter of an arch height closer to the middle | Closes the picture on the left, carries the blue half and the burning streaks. Without it the arches stand in a desert | stays |
| right ridge | solid | the same rock | 1, over the whole right side. Foot 1 arch height right of the middle, leans back by 35° from upright, crest only .12 to .22 arch heights high | Low on purpose: it lets the sun in. As high as the left wall it would put everything into shade | stays |
| cloud falls | air | streaks of noise running down a soft-edged shape on the wall, in `kit.world` | 1 on the lens side of every spur; comes out from under a ledge half an arch height above the floor, .06 arch heights wide there, .19 at the floor; upright streaks that need 24 s to the bottom | The slowest movement of the picture, it says how large the wall is. Fast or white it is a waterfall in a park | stay |
| mist | air | density marched per pixel, 12 steps, in `kit.world` | a torn layer on the floor, 3 % of the arch height thick, that pours over the steps; two level banks with holes at a quarter and at six tenths of the arch height; a thin high deck above. In the clear air between them a third of a thing is gone after 1 arch height, half after 1.6, nine tenths after 5.5; in the thick of a bank half after .1 and nine tenths after .3; along the floor half after .2 and nine tenths after .6. Right in front of the lens, up to a tenth of an arch height, the air is clear | Sets arch from arch and hides where the legs meet the snow | stay |
| sky | light | computed in `kit.world`; `kit.sky({ real: true })` comes close | black for two beats, then four colours by direction | The change of the scene. Black without stars, or the lamps have a rival | stays |
| sun | light | the sun of `kit.world` with `kit.rays` | 1 disc 4° wide with a soft edge, halo and rays | It stands behind the arches, so they turn their dark side to us and only their edges burn. A sun behind the lens gives nine flat red arches | stays |
| birds | solid, tiny | library "Sea Gull" (104 faces) with `kit.models`, or two triangles each | 130, nearly black-blue: 78 near ones, span .6 to .9 % of the picture, crossing it from right to left in 64 s; 52 far ones, .3 to .4 %, from left to right in 95 s; one wing beat a second with pauses. They keep their size in the picture and fly with the lens | The only thing whose size everybody believes to know. Without them the arches are 5 m high | stay |

## Life

**Here:** Somebody who lit the lantern and left the sheet lying is not seen; moths circle the flame, and 52,000 lanterns burn on the plain.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | grass | a slow gust goes through the blades | 1 |
| middle | lantern | swings 5° to both sides in 2.7 s, the flame flickers by 5 % | 1 |
| middle | moths | 7 circle 16 to 50 cm round the flame, 6 to 7 wing beats a second | 1 |
| middle | sheet | the lifted corner flutters | 1 |
| front | field of lights | every lamp twinkles by a fifth at its own pace | 2 |
| middle | field of lights | the lamps of the towns twinkle by a fifth, each at its own pace | 2 |
| back | field of lights | the far lamps twinkle by a fifth, each at its own pace | 2 |
| front | birds | 78 near ones cross from right to left in 64 s, one wing beat a second | 3 |
| middle | cloud falls | streaks run down the wall and need 24 s to the bottom | 3 |
| middle | mist | a torn layer on the floor pours over the steps and moves all the time | 3 |
| back | birds | 52 far ones fly from left to right in 95 s | 3 |
| back | field of lights | the lamps move all the time, the brightest small thing | 3 |

Empty, beat 1, back: the back is thin brown strokes and an unlit lantern, behind them black where the light ends.

## Counts as a fault
- Beat 1, glow: a second part of the picture is as bright as the light of the lantern.
- Beat 2, field of lights: the lamps stand in a grid, or the far ones are as large as the near ones.
- Beat 3, second arch: the same arch stands twice, recognisable by the same crack or edge.
- Beat 3, sun: its glow lies in front of the arches instead of being cut by them.

## Beat 1 · 4.5 s · "One gardener sees one bed."

### Says
What one sees depends on where one's light stands. Five metres of garden are as clear as day, everything else is black: not dark blue, black. That there is more is not even hinted at.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| lantern | 70.7–73.9 | 34–46 | #f7f2dd #68380b | glass x 70.9–73.5, y 40–45.5 #f7edc4 #d8ad53; flame x 71.8–72.8, y 40–44.5 #fbfbf5; roof #d4a54a #b07627 |
| pole | 65–72.6 | 25.6–72 | #e4c166 #260d00 | highest point of the bow at (70, 26); bright on the side of the lantern; its foot is hidden by grass |
| glow | 60–85 | 20–55 | #5e320a #200c00 | a ball without an edge; right of the lantern mean #321701, left of it #3e1f07 |
| moths | 66–83 | 33–51 | #fbf4ce #623407 | seven flecks of .5 to .8 %, at (67, 34.5) (72, 34.5) (74.5, 41) (79.7, 36.7) (82.4, 46.3) (79, 48) (69.6, 50) |
| label | 84–90.6 | 40.5–44 | #fff6ea | "Bed 4", without a line to the lantern; written from 4.7 s on, while the beat waits for the click |
| sheet | 68.6–90.5 | 72–80 | #e5d49c #331200 | lifted corner x 68.6–71, y 72–75 #f3e6b7, the right end runs out in a point |
| boulder 1 | 86–98 | 65–80 | #ac9050 #0a0100 | lit from the left |
| boulder 2 | 49–60 | 69–79 | #f1d17d #090000 | the brightest stone, lit from the right |
| boulder 3 | 43–56 | 57–72 | #e0b359 #090000 | right half lit, left half striped with shadows |
| boulder 4 | 76–82 | 59–67 | #b58535 #260e00 | |
| grass, tufts at the pole | 60–75.5 | 55–72 | #e2b654 #140300 | two fans of single blades, the brightest grass |
| grass, front | 44–100 | 76–100 | #bb812a #010000 | brightest at x 47–63, y 77–88; lower right #794f1a #000000 |
| grass, left | 0–40 | 57–100 | #7a470e #000000 | single brown strokes on black, mean #1d0c01 |
| grass, last blades | 75–100 | 47–60 | #63370d #090000 | |
| ground | 0–100 | 60–100 | #5c2f05 #000000 | clods with a lit edge, half of it black |
| dark band | 0–60 | 40–60 | #2f1300 #000000 | behind the lit circle: mean #090200, the last blades end in it. Boulders 5 and 6 stand here unseen |
| second lantern | 39.5–43 | 31–59 | #120300 #0b0000 | unlit; only to be found when the picture is made brighter |
| sky | 0–100 | 0–47 | #0d0a09 #000000 | black on the left up to x 28. From there on the brown haze of the lantern, half the picture wide: mean #2d1606 between x 60 and 95, #0d0200 still at the right edge |
| caption | 6.6–72.5 | 15–23.3 | #fff3e2 | on black |
| lantern, first | 70.6–74 | 35–46.8 | #cd9943 #110200 | burns at a fifth |
| sheet, first | 68.9–90.6 | 73–80.6 | #a57028 #000000 | |
| boulder 2, first | 51–60 | 69.5–78 | #8c5316 #000000 | |
| left half, first | 0–40 | 50–100 | #150500 #000000 | nothing to be seen |
The eye goes to the flame, along the sheet and over the lit stones to the left, where it finds nothing.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 3.2 to 4 m | 80–100 | bare earth and single tufts; the lower edge of the picture meets the ground 2.9 m before our feet |
| Hero | 4.1 to 4.8 m | 25–80 | lantern, pole, moths, sheet, boulder 2 |
| Middle | 5 to 6.5 m | 55–80 | boulders 3, 1 and 4, the two bright tufts at the pole |
| Back | 6.5 to 12 m | 47–60 | the last blades as thin brown strokes; boulders 5 and 6 and the second lantern, unlit |
| Behind | without end | 0–47 | nothing: no horizon, no trees, no star |

### Ground
Dark earth with clods and frost, blades from the feet of the lens to the last light. It does not end, its light ends: 6 m from the lantern everything is black. The tufts that make the picture, as (x, z) and height: (-.36, -1.04) 42 cm at the foot of the pole, x 60–70, y 55–70; (0, -.81) 26 cm, x 67–75, y 58–72; (.1, .46) 30 cm before the sheet, x 65–83, y 76–88; (.72, 1.23) 35 cm, x 84–100, y 82–100; (-2.08, 1.08) 49 cm, x 9–33, y 66–88; (-1.44, 1.42) 20 cm, x 26–38, y 84–97; (-2, 1.7) 20 cm, x 8–20, y 88–100; (-2.03, -.58) 34 cm, x 30–43, y 60–72; (-2.7, .2) 25 cm, x 14–26, y 68–77; (-3.17, .35) 30 cm, x 4–16, y 66–78; (-2.88, 1.14) 31 cm, x 0–10, y 73–87; (1.38, -1.34) 22 cm, x 89–99, y 64–73; (-.73, -2.3) 34 cm, x 57–65, y 53–63; three small ones of 9 to 16 cm at (-.8, .59) (-.88, .47) (-.5, .57), x 47–63, y 77–88. The strip x 33–47, y 72–95 is bare.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 0, 1.27, 4.28 | -0.93, 0.81, 0 | 36° |
| 1.6 | -0.07, 1.31, 4.28 | -1, 0.84, 0 | 36° |
| 3.4 | -0.13, 1.32, 4.28 | -1.06, 0.86, 0 | 36° |
| 6.1 | -0.15, 1.3, 4.28 | -1.08, 0.83, 0 | 36° |
The beat is 4.5 s long; the last row is for the time the speaker lets it stand. The eyes of a person who stands 4.3 m before the lantern: sways by 5 cm, does not walk. Looks 12° to the left of straight ahead, past the lantern, and 6° down, so the lantern hangs right of the middle and the black left half is half of the picture. Everything is sharp.

### Light and air
One flame, 1.05 m above the ground, red 1, green .5, blue .18, no second light, no moon, no fill. It falls with the square of the distance: at 90 cm a stone is #f1d17d, at 1.8 m #e0b359, a tuft at 2.3 m #73430e, blades at 5 m #2f1300, then nothing. It flickers by 5 %. The foot of the lantern makes a dark spot right below, much smaller than its 14 cm would throw (the sheet and boulder 2 stay in full light), the roof cuts the light off above 45°, so the bow of the pole is dull; the four rods throw broad dark bars that turn over the ground. Every blade, stone and pole throws its shadow away from the lantern: behind boulder 3 a black wedge at x 25–44, y 50–62. Blades between lantern and lens are lit from behind and shine. Half of the picture is darker than 5 of 255, three quarters darker than 20. Lightest #fbfbf5 in the flame, darkest #000000 in the whole upper left.

### Seconds
| s | What happens |
|---|---|
| 0–2.8 | The cut: the opened day of the calendar is a window whose four edges run to the corners. The garden stands behind them from the first second, moths and lantern move, the light burns at a fifth |
| 1.6–3.4 | Event: the lantern flares up from a fifth to its full light, everything it hits gets five times as bright |
| 1.8–3.8 | The caption comes word by word out of blur |
| 4.7–5.8 | The label "Bed 4" is written letter by letter right of the lantern |
| from 5.8 | The picture stands: flame, moths, swinging lantern, a slow gust in the blades, the fluttering corner of the sheet |

### Things
- lantern: stays where it hangs, its light grows
- pole, sheet, boulders, grass, ground, moths: stay, they come with the cut, complete
- glow: changes, it grows with the light
- second lantern: stays, unlit, hidden by the dark
- field of lights, river, valley floor, first arch, back arch, second arch, third arch, fourth arch, first gate, second gate, great gate, far gate, mountain wall, right ridge, cloud falls, mist: stay, unlit, hidden by the night
- sky: stays, black

### Words and sound
Caption x 7, y 15–23, 78 px, one line, 66 % wide, cream, left-aligned on the black sky. Label "Bed 4", 46 px, white, its left edge 225 px right of the flame and 8 px above it. Sound: single glass notes, one every 2 s, over a thin glass chord and the tone of an empty room; 1.8 s a soft shimmer; 4.7 s a bell from the right.

### Not like this
An evenly lit garden at dusk. Blue moonlight that makes the dark readable. The lantern in the middle. A street lamp over a lawn. A horizon, a tree line or stars in the black. A second light on the left so that the picture is balanced. A lit second lantern.

### Hand-over
The burning lantern and the place where the second one hangs in the dark. The lens stays with them.

## Beat 2 · 7 s · "Bed 4 dry, bed 5 wet: same rain."

### Says
Four metres farther on somebody else reads another bed. Both are right, each as far as their own light reaches. Then we rise and see how many such small circles there are, and that between them it is dark.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| lantern | 51–52.4 | 72–74.2 | #fffcdd #793f0f | one point, hidden in the brightest core of its town; the second one is in the same point |
| field of lights | 0–100 | 39–100 | #fdeebb #000000 | 44,500 of the 52,000 lamps are in the picture, nine in ten of them at x 34–62, y 40–75; at the edges single points with 1 to 3 % between them |
| field of lights, town of the lantern | 47–56 | 68–77 | #efcf85 #060000 | dense round core, thinning out to all sides |
| field of lights, second town | 33–41 | 70–84 | #d9ae5f #000000 | loose, with a brown shine on the ground |
| field of lights, right town | 58–69 | 71–78 | #be8b42 #000000 | |
| field of lights, left towns | 0–19 | 66–71 | #986e33 #000000 | two: x 13–19, and x 0–2 cut by the edge |
| field of lights, far end | 44–65 | 39.5–43.5 | #fff6d2 #63411e | towns pressed to level dashes, one golden band |
| river | 33–58 | 39–97 | #fdeebb #0c0000 | two parallel lines of points round a black band: (55, 97) (46, 86) (38, 79) (34, 70) (34.5, 62.7) (39.3, 57.6) (44.6, 54.8) (47.5, 51.6) (47.5, 47.5) (53.7, 45.8) (57.5, 44.3) (54, 43.3) (51.5, 41.9) (47.1, 40.9) (50.8, 39.5). The band is 2.2 % wide at y 85, 1.3 at y 63, .6 at y 47, .25 at y 40 |
| glow, over the far end | 43–58 | 34–39 | #3e1600 #000000 | dark red-brown, the only thing above the horizon |
| valley floor | 0–100 | 43–100 | #28150a #000000 | black; brown clouds of light only at x 35–50, y 66–84 and, much weaker, at x 50–85, y 78–95 |
| sky | 0–100 | 0–39 | #010101 #000000 | black with grain, no star |
| caption | 6.6–89.1 | 14.4–23.9 | #dbd5cc | on black |
First frame = last frame of beat 1. The eye falls on the core of the town, finds the river and runs along it to the golden band.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 3.8 to 4.8 km | 84–100 | nearly black ground, single lamps 2 to 4 % apart, dull brown shine |
| Hero | 5.4 to 6.5 km | 68–77 | the town with the lantern in it, 5.9 km away; the second town left, the right town right |
| Middle | 6.5 to 15 km | 50–68 | the great bend of the river, loose towns, roads as thin chains of points |
| Back | 15 to 40 km | 41–50 | the upper loops of the river, towns pressed flat |
| Horizon | 41 km | 39.5–41 | the golden band; the field ends in the black without an edge |
| Sky | without end | 0–39 | nothing |

### Ground
Three grounds in one flight. Until 4.5 s the garden, as in beat 1. From 3.7 to 4.8 s black earth with round pools of light, 14 m in radius, that lie flat as ellipses and overlap in the town. From 4.8 s on the plain: low hills up to 760 m that are only seen where the shine of a town runs over their slopes, as brown streaks lying on their side. The garden hands over to the plain between 4.3 and 4.95 s, while the lens climbs from 18 to 150 m: relief and towns of the plain fade in until 4.9 s, grass, boulders, sheet and poles fade out from 4.6 to 4.95 s; a pole is 14 px high at the start of that, 4 px at its end (of 1080). The horizon is no line, it is the place where the lamps end.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -0.13, 1.26, 4.28 | -1.06, 0.8, 0 | 36° |
| 1 | -0.1, 1.24, 4.65 | -1.04, 0.74, 0 | 36° |
| 2 | -0.07, 1.22, 5.9 | -0.98, 0.59, 0 | 36° |
| 2.6 | -0.05, 1.21, 5.99 | -0.95, 0.57, 0 | 36° |
| 3 | -0.04, 1.35, 6.12 | -0.96, 0.71, 0 | 36° |
| 3.5 | -0.08, 2.4, 7.36 | -1.02, 1.64, 0 | 37° |
| 3.75 | -0.15, 3.97, 9.83 | -0.98, 2.07, 0 | 39° |
| 4 | -0.29, 7.43, 16.3 | -1.04, 2.95, 0 | 42.5° |
| 4.25 | -0.6, 15.4, 32.5 | -1.08, 4.94, 0 | 47.5° |
| 4.5 | -1.35, 34.4, 71.7 | -1.1, 9.59, 0 | 53.2° |
| 4.75 | -3.08, 78.7, 164 | -1.12, 20.5, 0 | 58.3° |
| 5 | -6.93, 177, 368 | -1.12, 44.6, 0 | 61.4° |
| 5.5 | -27.9, 718, 1495 | -30.4, 323, 0 | 62° |
| 6 | -68.1, 1766, 3690 | -134, 1079, 0 | 62° |
| 6.5 | -94.4, 2480, 5180 | -198, 1562, 0 | 62° |
| 7 | -94.7, 2530, 5300 | -201, 1594, 0 | 62° |
First one step back by 1.7 m, then a rise backwards. Height and distance are multiplied, not added: at its fastest, from 4 to 5.5 s, the lens is four to five times higher every half second, slow at both ends. It looks past the lantern the whole time: 6° down until 3.5 s, 15° at 4 s, 20° at 5 s, 10° at the end. Steps between the rows have to follow this multiplication, a straight line between them jerks. Everything is sharp.

### Light and air
Only lamps, all of them below us. Until 3 s two flames as in beat 1, the second one 1.18 times as strong, behind and left of the first; between the two circles a dark gap remains. Then 52,000 ambers. Their light goes to the ground and into a thin haze, never into the sky: above the horizon there is only the red-brown breath #3e1600 over the far end. Lamps lose no more than three quarters of their light with the distance, so the far end is the brightest strip although its lamps are the smallest. Four fifths of the last picture are darker than 5 of 255. Lightest #fffcdd in the core of the town, darkest #000000 in the whole sky and in the left third of the ground.

### Seconds
| s | What happens |
|---|---|
| 0–.9 | The first caption leaves word by word from the left |
| 0–2.6 | The lens steps back by 1.7 m |
| .35–1.5 | The second lantern catches fire, flickers twice and burns: x 40–41.4, y 34–39.4. Its circle comes out of the black with boulder 5 (x 47.6–53, y 47.8–53), boulder 6 (x 28–33.5, y 50–55.5) and grass around it |
| .9–1.9 | The label "Bed 5" is written beside it |
| 2.3–2.9 | Both labels leave |
| 2.5–6.8 | Event: the lens rises from 1.2 m to 2.5 km, and lamp after lamp the plain lights up under it |
| 3.2–6.5 | The lamps light up as a wave that runs outwards from the lantern: 94 m far at 3.5 s, 1.1 km at 4, 3.7 km at 4.5, 8.4 km at 5, 15 km at 5.5, 25 km at 6. Each one flashes at three times its light, then calms down |
| 3.3 | Both lanterns stand lower, y 45–56 |
| 3.6 | The first points float in the black above them |
| 3.8 | A band of points at y 10–21, under it flat round pools of light at y 25–50 |
| 4 | Hundreds of points; the circle of our two lanterns fills x 27–72, y 52–90 |
| 4.2 | It fills x 37–67, y 54–80 and is one of a dozen |
| 4.5 | It fills x 45–55, y 57–64 and is one of hundreds; about 1000 points |
| 4.8 | The town is a dense core at (50, 56), the far lamps are a rim of light at y 12–16 |
| 5 | Core at (51, 58), a golden ribbon at x 32–58, y 16–19, warm streaks on the ground |
| 5–6.6 | The second caption is written letter by letter; the ribbon sinks out of its place in the first half second |
| 5.3 | Horizon at y 23.5–29, about 2000 points over the whole width |
| 5.6 | Horizon at y 33–41, the river is a double line from (46, 33) to (0, 62) |
| 6 | Horizon at y 39–41, the river is an S: (57, 41) (47, 44) (46, 49) (30, 56) (25.5, 64) (28, 75) (32, 87) |
| from 6.8 | The picture stands. Every lamp twinkles by a fifth at its own pace, the lens comes to rest over its last 50 m |

### Things
- lantern: stays where it hangs, seen from 2.5 km it is one point
- second lantern: changes, it is lit, then it is one point with the first
- pole, sheet, boulders, grass, ground, moths: leave by camera; at 4.6 s the lens is 48 m up, they are 3 to 14 px high and fade until 4.95 s
- glow: changes, it shrinks with the lanterns; over the far end of the field a red-brown breath stays
- field of lights, river: change, they light up from the lantern outwards
- valley floor: stays, seen where lamps light it
- first arch, back arch, second arch, third arch, fourth arch, first gate, second gate, great gate, far gate, mountain wall, right ridge, cloud falls, mist: stay, unlit, hidden by the night. Nothing of them may show, not even an outline against the sky
- sky: stays, black

### Words and sound
Caption x 7, y 14–24, 86 px, one line, 83 % wide, cream, left-aligned, on the black sky; it comes when the far lights have sunk below it. Below it nothing; a small line, 24 px, x 6–26, y 93–96: "Fictional garden log, illustration". Label "Bed 5", 46 px, 120 px right of its flame, x 47–53.4, y 35–39; label "Bed 4" has moved to x 73.6–80, y 36–40 by then. Sound: .35 s a bell from the left, higher than the first, with a shimmer; 2.6 s a tone that rises with the lens; from 3 s the murmur of a distant crowd and a soft choir, growing over 4 s; 4.2 s a lower shimmer; wind grows with the height.

### Not like this
A cut to a satellite picture. A flight up into a starry sky: these lights lie on the ground, follow a river and end at a horizon. An even carpet of dots. A chessboard city. All lamps on at once. White or coloured lamps. A plain that one can see. A rise at constant speed: it stands still at first and then races.

### Hand-over
The field of lights with the lantern in it, the black around it. The next beat lights the black.

## Beat 3 · 11 s · "14 notebooks map the whole garden."

### Says
Put all the small lights together and you still see only lamps. Then it gets day, and what was black all the time turns out to be a world: the plain lies in the door of an arch, that arch in the door of a larger one, and so on. The lamps go on burning, they are the smallest bright spot of the picture.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| lantern | 56.9–57.5 | 60.5–61.1 | #fffffe | one point, hidden in the bright spot |
| field of lights | 56–58.5 | 59–61.2 | #fffffe #d3a7b1 | level broken dashes of light in the opening of the first arch, the brightest small thing |
| third arch | 33–99.6 | .7–85 | #aa93a1 #3c2e4d | outer line (33, 82) (33.5, 65) (34.4, 53) (37.5, 40) (42.5, 27) (48.5, 15) (55, 5.5) (62, .7) (68, 2.8) (75, 7) (81, 12) (87, 22) (90.6, 40) (95, 53) (97, 65) (99.6, 81); opening (42.6, 85) (42, 67) (41.8, 55.5) (43.8, 44.5) (50, 32.6) (54.7, 25) (62, 19) (70.3, 23.6) (77, 32) (79.7, 40) (81.3, 48.6) (81.6, 60) (80.5, 76). Top #e0b9a5 #683544; left leg #9f8297 #5d3f59; right leg #b08183 #5e3b51; left foot dark, y 76–84 #30263d; the inner edge of the left leg burns: x 41–43, y 45–84, #ffd2a3 to #cb8a7d |
| second arch | 50.2–65.2 | 43.6–64 | #fdceae #c07d77 | opening x 52.3–62.5, its tip at y 47.7 |
| first gate | 50–68 | 37.8–59.4 | #ffe2bf #c88e8d | right behind the second arch, a double ring with it |
| first arch | 54.7–59.7 | 53.3–60 | #f8cfbe #c28584 | opening x 55.5–58.6, its tip at y 54.7 |
| back arch | 54.2–60.9 | 50–59 | #f8cfbe #c28584 | the ring round the first arch, although it stands behind it |
| great gate | 27–98 | 0–60 | #cb9b83 #73768b | only its two legs are seen, the rest is above the picture and hidden. Left leg x 27–44.5, y 0–42, blue-grey #91a0ab #73768b, its right edge burns #eabaa8; right leg x 80.5–98, y 0–60, rose-brown #cb9b83 #8a5159 |
| far gate | 22–27.5 | 0–35 | #8ea0ab #7a97a3 | one pale leg, the rest is hidden by haze |
| mountain wall | 0–50 | 20–85 | #a7a3a7 #273354 | crest (0, 20.5) (4, 22) (9, 25.5) (14, 30) (17.5, 35) (20, 36) (24, 38) (28, 41) (33, 43.5), behind the leg on to (43, 44) (47, 48) (49, 50). Mean #4d5d81. Burning streaks #c9a3a5 at x 14–33, y 38–70; blue snow on the ledges; pale dashes of snow of a farther mountain in the sky at x 14–19, y 26–33 |
| cloud falls | 3–23 | 55–83 | #6f7b9d #1a284d | pale violet-grey, from the upper left to the lower right, wider at the foot; a small one at x 43–50, y 50–65 |
| right ridge | 67–81 | 48–62 | #f9c9ae #ad736e | crest (67.5, 53) (70, 49) (74, 48) (80, 50), sunlit snow in short level dashes |
| sun | 66.6–70.8 | 21.5–28.5 | #ffffff #fff6e4 | its upper right is cut by the arch |
| sky, left | 0–34 | 0–43 | #899aa4 #5c8294 | blue-grey above, blue-green above the crest |
| sky, top middle | 42–58 | 0–15 | #deb7ab #b59ba6 | rose |
| sky, right | 80–100 | 0–55 | #b69386 #866163 | brown-rose |
| sky, in the opening | 44–81 | 19–58 | #ffe8c7 #d9a694 | cream round the sun, apricot below it, down to #d28e7a |
| mist | 44–52 | 55–66 | #d0afb3 #8a7791 | also across both legs of the third arch at y 55–66 |
| valley floor, middle | 44–80 | 61–76 | #bb9bb5 #5e65a0 | blue-violet snow with rose drifts 5 to 10 % wide; sunlit patches x 52–65, y 62–67 #fad7d1 #aa7986; three edges of steps as dark level lines at y 61–62, 63–64.5, 68–70 |
| valley floor, step between the feet | 43–80 | 76–84 | #867ab1 #302439 | a dark band of rock from foot to foot, wavy, with a thin bright blue upper edge |
| valley floor, front | 0–100 | 84–100 | #455584 #091027 | deep blue snow in the shade, darkened for the words: bottom #36376a #0e1b48 |
| birds | 47–100 | 13.5–41 | | nearly black-blue; near ones x 47–75, y 13.5–35, in front of the bright opening and the top of the arch; far ones x 76–100, y 28–41 |
| caption | 6.3–89.1 | 85.6–93 | #ffffff | on the blue shade |
First frame = last frame of beat 2. The eye goes through the third arch to the sun, then down through ring after ring to the bright spot.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 165 to 205 km | 84–100 | level snow in the shade of the third arch, blue; the lens flies 100 km above it |
| Hero | 185 to 210 km | .7–85 | the third arch, the dark step between its feet |
| Side | 150 to 330 km | 20–85 | the mountain wall with its cloud fall, left of the arch and again in its opening; the right ridge in its opening on the right |
| Middle | 230 to 345 km | 38–76 | floor in steps, second arch and first gate, great gate behind the top of the third arch |
| Light | 345 to 390 km | 50–61 | the plain with its lamps, first arch, back arch |
| Back | 540 km | 0–35 | the far gate |
| Sky | without end | 0–55 | sun, halo, four colours of air |

### Ground
Snow, level between the steps, with soft drifts. Every step seen from above is a thin bright edge, then a dark band of bare rock, then level snow again; the bands get closer and lower towards the plain. In sunlight the snow is rose, in the shade ultramarine, never white and never grey. The feet of the arches stand in it with a soft fillet, mist hides the seam. It ends at the walls left and right, and far behind in haze.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -86.7, 2510, 5260 | -192, 1578, 0 | 62° |
| 1 | -86.1, 2510, 6600 | -248, 1732, 0 | 62.2° |
| 2 | -170, 2620, 10940 | -572, 2640, 0 | 62.7° |
| 2.5 | -293, 2770, 14480 | -944, 3620, 0 | 63.1° |
| 3 | -504, 3050, 19160 | -1543, 4930, 0 | 63.5° |
| 3.5 | -830, 3570, 25200 | -2450, 6350, 0 | 63.9° |
| 4 | -1296, 4440, 33000 | -3760, 7960, 0 | 64.3° |
| 5 | -2630, 7770, 52100 | -7640, 12410, 0 | 65° |
| 6 | -4250, 13500, 76400 | -13080, 18180, 0 | 65.7° |
| 7 | -5460, 20600, 107200 | -19500, 23600, 0 | 66° |
| 8 | -6320, 29300, 146300 | -26800, 28400, 0 | 66° |
| 9 | -7220, 40600, 195800 | -34800, 33500, 0 | 66° |
| 10 | -8100, 54500, 258700 | -44500, 39300, 0 | 66° |
| 11 | -8890, 69800, 338400 | -56600, 46800, 0 | 66° |
Flies backwards without a stop, again by multiplication, and keeps the lights in the picture: 10° down at 0 s, level at 2 s, 6° up at 4 s, level again at 8 s, 4° down at 11 s. Its height over the floor grows from a ninth of the arch height at 0 s over a sixth at 4 s and a quarter at 6 s to a third at 11 s. It does not stop at 11 s, it only gets slower: z 420000 at 12 s, 558000 at 14 s, 701000 at 19 s. An arch cannot be seen before the lens has passed it, because it stands behind the lens; .6 to 1.2 s later it comes in at both edges of the picture, inner edge of the legs first. Everything is sharp, only haze takes the contrast.

### Light and air
The sun stands behind the arches, 34° right of straight ahead and 10.4° high at 0 s, 15° right and 13° high at 11 s. In the picture: (83.5, 38.5) at 3 s, (80.9, 36.9) at 5, (76.7, 32) at 7, (72, 27.1) at 9, (68.7, 24.9) at 11. Its light is orange, red 1, green .47, blue .2, and 40 times as strong as the fill, so what it hits burns: the inner side of every left leg, edges of ledges, streaks on the mountain wall. Everything else is shade, and we see the shaded side of all rock. The fill is blue from above, a weaker blue-green from the left behind the lens, red-brown from below, warm from the side of the sun; along the line between light and shade the rock glows red.
Sunlight comes down from the tops: its lower limit is 19 km high until 2.5 s, 12.7 km at 3.5 s, 4.8 km at 4 s, the floor from 4.5 s on. The blue light of the sky comes later than the sun: 7 % at 3 s, 20 % at 4, 41 % at 5, 65 % at 6, 86 % at 7, all at 8 s. Until 3 s the picture is black with burning pieces.
The air has a colour by distance and direction: ultramarine near, rose in the middle, apricot under the sun, blue-green away from it. It lifts the dark side of the rock from #3c2e4d at the third arch to #c07d77 at the second, #c28584 at the first and #7a97a3 at the far gate. Glow round the sun and the burning edges, weaker the brighter the day. The lower 40 % are darkened from 5.5 to 9.5 s for the words, by up to 72 % at the lower edge. Lightest #ffffff in the sun, darkest #01040a at the lower left; nothing is black any more.

### Seconds
| s | What happens |
|---|---|
| 0–1.1 | The second caption leaves from the left |
| .2–3.2 | The sun gets three quarters of its light, but only the tops get it |
| .4–8 | Event: it gets day while the lens flies back; out of the black come burning pieces of rock, then the sky inside an arch, then the mountains, the snow last |
| .4–1.8 | The small line "Illustration" is written |
| .6 | Two dull glows in the black: at the left the top of the mountain wall far behind the arches, a dark red sliver x 9–17, y 0–15; at the right the sun itself in a narrow gap between two rocks, still brown, x 84–87, y 12–21 |
| 1.1 | They get brighter: the wall x 12.7–19, y 4–21 #5d2306, the sun in its gap x 82.8–84.4, y 18–26 #a68457. The far edge of the lights is at y 45 |
| 1.6 | The piece of wall burns, x 17.8–27.5, y 12–36 #9c430d; the sky gets dark red inside the back arch, x 45–72, y 0–42 #230900, everything round it is black |
| 2 | The back arch can be read as a ring: opening x 40–71.5, y 1–50, red-brown cloud in it #361200, its legs black, the left one with a burning inner edge. Pieces of wall burn at x 0–7.6, y 0–13 #8b4515 and x 22–30, y 22–41 #903506. The lights at y 54–91 |
| 2.5 | The first arch stands black in front of it, its top above the picture; opening of the back arch x 41–70.5, y 7–54; sky #451b07 to #6d3614; the wall burns at x 2–17, y 0–26 #9f501c |
| 3 | The sun comes out right of the right leg of the first arch, x 84–86.5, y 34–41, and is free at 3.5 s. First arch x 20–89, its top at the upper edge, opening x 32–70, y 1.5–60, the back arch in it. Floor #000014, one black step at y 70–88 |
| 4 | First arch x 32.5–78, y 10–65. Mountain wall x 0–33, y 13–45, right ridge x 80–100, y 50–64. Floor #061749, sky #37393e left, #a46c46 right. Lights x 47–70, y 63–71.5. A burning leg of the first gate comes in at the upper left |
| 4.2–7.5 | The birds appear |
| 5 | First arch x 41–72, y 26.5–66. The leg of the first gate x 0–29, y 0–72, dark, with a burning inner edge #e8b976 at x 10–30. The front snow lies in the sun, y 73–98 #cba193, its hollows blue #213c79. Sky #696f77 left, #b48165 right |
| 5.5–6 | The second arch comes in from both sides: at 6 s legs at x 0–36 and 82–100, the side opening at x 0–7, y 80–97; first gate behind it x 27–93; first arch x 46–70, y 34.5–66.5 |
| 7 | Second arch x 27–100, y 0–88, opening x 39–82, y 11–79, the sun half behind its right side; cloud fall x 0–22, y 40–80 |
| 7–9.4 | The third caption is written letter by letter |
| 8 | Second arch x 38–83, y 18–77.5, the first gate right behind it: a double ring |
| 9 | The left leg of the third arch comes in, x 0–13, dark red #5d272f; beside it a leg of the great gate x 10–24, y 0–35. Double ring x 45–78, y 23.5–71.5 |
| 10 | Third arch: left leg and shoulder x 15–55, opening from x 33 to 97 at its widest, right leg from x 88 on. Double ring x 47.5–72, y 31.5–67.5 |
| from 11 | The picture does not stand, it goes on ever slower: the fourth arch passes the lens at 12.5 s, at 14 s the third arch is x 45–74, y 32.5–71, at 19 s the fourth frames everything with legs at x 0–21 and 88–100. Falls, mist, birds and lamps move all the time |

### Things
- lantern, second lantern: stay, hidden in the bright spot
- field of lights, river: stay, they shrink from the whole width to 2.5 %
- glow: leaves by light, the day outshines it
- valley floor, first arch, back arch, second arch, third arch, fourth arch, first gate, second gate, great gate, far gate, mountain wall, right ridge, cloud falls, mist: stay where they were all the time, now the sun shows them
- sky: changes, from black over dark red to rose, apricot and blue-green
- sun: enters by light, it stands behind the arches from the first second and gets bright
- birds: enter by light between 4.2 and 7.5 s

### Words and sound
Caption x 6, y 86–93, 74 px, one line, 83 % wide, white, left-aligned, on the blue shade of the front snow. Below it "Illustration", 24 px, x 6–13, y 93–96. Sound: .05 s a very deep tone; .6 s a low tone that rises; from 0 to 8.6 s one chord that gets its voices one by one from deep to high: low tone, warm tone, strings, organ, choir; 7 s a bell, an octave below the first, with a deep tone; 8.6 s the full chord with shimmer, a soft boom and a bell. The murmur of the crowd is gone at 12 s, the chord sinks to a quarter from 13.5 s on, the wind drops by a third.

### Not like this
A sunrise behind the plain, seen from where we stand. A day that comes up evenly, like a dimmer: first only edges burn. Arches that are built up, pushed in or faded in. A row of equal arches. Half circles on straight pillars. White snow and blue sky. Grey fog. A sun behind the lens. A lens that turns round or stops in front of an arch. Lamps that go out in the morning.

### Hand-over
The bright spot of lamps. In 3.4 s the picture falls out of focus into large soft discs of light, the discs shrink to points again, and the points are the city lights on the night side of the Earth (selectall).
