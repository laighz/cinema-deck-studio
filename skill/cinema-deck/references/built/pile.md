# How pile is built

Read in the code unless a line says seen (in the film) or measured. Units are metres.

**The trick:** a white road with the pictures of the evening on it runs flat, then curves up into the sky. The lens rides along so close and so square to it that nobody knows its shape; only when it stops and steps aside does one see where the road goes. Sky, ground and paper are almost the same light tones, so the pictures are the only strong colours.

## Drawing order

| Step | What | Size of its picture | Hands on |
|---|---|---|---|
| 1 | sky, clouds and ground in one formula per pixel | full, 4 samples, half-float light | background |
| 2 | road: one ribbon of 1,400 pieces | same, with depth | |
| 3 | pictures on the road, 3 cm above it; empty frames as thin lines | same | |
| 4 | 260 floating papers | same | light picture |
| 5 | glow, weak: .16, only above .9 | ½ to 1/64 | |
| 6 | last pass: no tone curve, contrast 1.08, saturation 1.12, no corners, no grain | full | |
| 7 | selection frame, words, page number | full | screen |

Measured: 18 drawing steps and about 6,600 triangles, by far the cheapest scene with a place in it.

## Surfaces

**Sky (a third of the frame in the ride, two thirds at the end).**

1. Three colours by height: peach (.86, .72, .62) at the horizon, mid blue (.42, .60, .86) at about 21°, deep blue (.07, .18, .50) overhead. The peach takes only the lowest fifth.
2. Sun 29° high, left behind the lens's right shoulder at first. No disc. Two glows on top of each other: a wide one (.22) that warms a quarter of the sky, and a tight one (.35). Colour (1, .78, .5).
3. Clouds on a flat ceiling: the direction of view is divided by its height above the horizon, so clouds overhead are large and those far off flat and dense. That perspective is what makes them a sky and not a wallpaper.
4. Their shape: noise of five octaves whose place is shifted by a second one, by up to one wave in both directions. One wave of the first is .65 of the ceiling's height, of the second .45. This gives torn, combed streaks (seen: like high ice clouds). Soft threshold from .52 to .86 of a noise that averages about .5, so about a quarter of the sky is covered (seen) and most of the edge is thin veil.
5. Faded out below 13°, strength at most .75, white a trace warm, drift .012 a second: seen only by somebody who waits.

**Ground (the lower half in beat 1).** 1.2 m under the road, so the road floats.

1. Two blue-greys (.36, .40, .48) and (.50, .53, .58) in patches of about 29 m, pushed out of shape by a noise of 9 m.
2. 5 % fine mottle of about 1 m.
3. A soft shadow centred under the road, 55 % deep at its edge and gone after about 3 m, fading along the road from 10 m before the bend to 20 m behind it. It helps to lift the road, but less than expected (see below).
4. A mirror of the sky: .12 when looking down, rising to .62 at a flat angle, bent by a 3 % ripple. The peach of the horizon lies in the distance of the ground.
5. Haze of .42 % per metre into the colour that the sky has *in this very direction* just above the horizon. At 300 m it is seven tenths, at 700 m all of the colour: there is no horizon line, and no place where the world ends.

Seen: it could be wet concrete, ice or fog. That it is not decided helps; nobody asks where this is.

**Road.** Paper white at .93, never 1. Fibre noise at two sizes (11 cm and 3 cm, ±2.5 %). Light: warm sun (1.02, .88, .70) × .92 by the angle, plus light from the sky × .72, blue on what lies (.50, .60, .76), half of that on what stands, nearly grey (.46, .45, .47) from below. So the flat part is a cool white and the upright part turns to cream, and the curve is modelled without a single shadow on it. A trace of gloss (5 %). Haze .21 % per metre, at most 92 %, into the sky behind; above 230 to 520 m the road dissolves completely. It has no end.

**Pictures on the road.** 16 × 9 m, one each 10.15 m, on a road of 17.5 m: a margin of .75 m at the sides and 1.15 m between. They are the last frames of the earlier scenes, kept at 640 × 360. They take light and haze like the paper does.

**Empty frames.** 14 before and 16 after the pictures. One line, never under a pixel, 28 % strong, paler by distance. They say "more to come" and "it began before us" without a word.

## Bodies and copies

The curve of the road: height = e^(length / 6 m). Flat at the near end, 1 m high at the bend, 10 m high 14 m later, then as good as straight up. One formula carries the shape, the place of each picture, the papers' clearance and the lens.

260 papers, 1.6 × .9 m × .55 to 1.05, the format of the pictures. They **sink** at 1.1 to 2.1 m a second in a column of 120 m that wraps round, sway by 2 m, tumble on two axes. Each stays at least 9 m from the middle of the road, so none ever covers a picture. Lit by how flat they stand to the sun: some flash white, some are grey. Haze .6 % per metre into light blue (.78, .86, .95).

## Light and air

One warm sun, one blue sky, no thrown shadows except the soft one under the road. Shade is the same white, only bluer. Three hazes with three rates: papers .6, ground .42, road .21 % per metre. The road goes farthest, so the eye follows it.

## Lens and time

38°. Beat 1 (12 s): one value runs from the last picture to the first, from 1.6 to 10.6 s, slow, fast, slow. The lens looks square at the road with "up" along the road, so the pictures pass from bottom to top like a film. Distance: picture fills the frame, 21 m, 17 m, plus 8 m in the fastest part. From 8.6 to 12 s it leaves the axis and lands low beside the road; in the same 3.4 s "up" turns back from the road to the real up. **That is the reveal.** Beat 2 (.2 to 6 s): it looks up along the road and opens to 50°.

It never stands: turn ±.34° and ±.27° with periods of 30 and 37 s, mouse up to 2°.

## Sound

The riff of an earlier scene, slow and backwards. During the ride a flutter of paper, 4 to 28 flaps a second, its rate and its brightness on the speed of the ride. Wind at the end when the lens looks up.

## What it costs, and how it stays cheap

One formula for sky and ground, one ribbon, one kind of paper. No shadow map, no mirror picture, no second lens. The mirror in the ground is the sky formula asked again in the mirrored direction.

## Take away and look

End frames of both beats. The pictures on the road are blank tiles there, because no scene had been visited.

| Switched off | What happened | Carries? |
|---|---|---|
| haze by direction, one fixed blue-grey instead | a ruler line across the whole frame, 250/228/211 above it and 212/219/232 below. The ground becomes a sea with an end | yes, more than anything else |
| ceiling for the clouds, noise straight on the dome | streaks run steeply up like curtains, nothing gets smaller towards the horizon | yes |
| mirror and patches of the ground | a grey-violet studio backdrop: no wetness, no size, the road hangs before a wall | yes |
| the second noise in the clouds, and the sun's glow | round cotton wool, softer and more ordinary. Still a sky | half |
| two-coloured light on the paper | measured: lying 233/233/237 and standing 241/237/236 become 227/226/225 and 235/235/236. Little on paper, but the road looks like yellowed plastic beside the bluish ground | half |
| shade beside the road | the ground there goes from 172/178/190 to 198/205/217. The road still floats, by colour and overlap | little |

## Techniques to take over

**1. No horizon line.**

- *When:* "The ground ends like a table" or "a hard line runs behind everything".
- *How:* 1. Compute the sky as a formula of direction. 2. For each point of the ground ask that formula for the direction to it, lifted 1 to 2° above the horizon. 3. Fade the ground into this answer: about .4 % per metre, done at 700 m. 4. Never one fixed fog colour: towards the sun it must be warm, away from it blue. 5. Do the same for every body, with a smaller rate for the hero.
- *Without it:* two halves of a picture, glued.
- *Kit:* `kit.stage` does it with `haze: 'sky'`, which is on by itself only where the view goes beyond 1,000 m. Smaller places get one flat fog colour.

**2. Sky ceiling.**

- *When:* "The clouds look like smoke on glass."
- *How:* 1. Think of a flat ceiling and find where the look meets it. 2. Put the noise there, not on the dome. 3. Shift the noise by a second one. 4. A wide soft threshold (a third of the range), so 60 % of a cloud is veil. 5. Fade out below 13°. 6. Strength .75, never pure white. 7. One slow drift.
- *Without it:* blotches of one size everywhere.
- *Kit:* `kit.sky` does it with `cirrus`; its default (.35, in some palettes .25) is paler than this sky.

**3. Cool where it lies, cream where it stands.**

- *When:* "White things look like plastic."
- *How:* 1. White at .93. 2. Sun warm, by angle. 3. Sky light: blue from above, nearly grey from the side, added everywhere at three quarters. 4. So each turn of the paper changes its hue before its brightness: a few steps of 255 are enough. 5. Fibre ±2.5 % in two sizes. 6. Gloss under 5 %.
- *Without it:* a curve one cannot read.
- *Kit:* `kit.surface` does it, the paper needs a strength of detail this low.

**4. A ground that has seen the sky.**

- *When:* "The floor is a grey plate."
- *How:* 1. Two near tones of blue-grey in patches about twice as wide as the hero, their outline bent by a noise a third of that size, 5 % mottle on top. 2. Ask the sky formula in the mirrored direction: 12 % when looking down, 60 % at a flat angle. 3. Ripple of 3 %, slowly moving. 4. A soft shade beside the hero, half as deep as a cast shadow. 5. Fade into the sky as in 1.
- *Without it:* a studio backdrop.
- *Kit:* half of it: smooth surfaces mirror the picture the stage takes of its surroundings, `kit.mirror` mirrors bodies; the wide patches have to be asked for.

**5. The room's shape is kept for the end.**

- *When:* "One sees everything at once and then nothing happens."
- *How:* 1. Ride square to the surface and near it, so it fills two thirds of the frame. 2. "Up" is the direction of the ride. 3. Farther away in the fastest part, nearer at stops. 4. Slow, fast, slow over 9 s. 5. Before the ride ends, leave the axis and go low to the side. 6. Then the shape is the picture.
- *Without it:* a gallery wall.
- *Kit:* `kit.shots` and `kit.track` can do it, no template shows it. The `recap` world does something else: pictures on stones, seen from the side.

**6. Paper in the air with rules.**

- *When:* "Random confetti."
- *How:* 1. The papers have the format of the hero's parts. 2. They sink slowly, about 1.5 m a second, sway more than they fall. 3. A corridor stays free: nothing in front of the hero or the words. 4. Light by angle to the sun, so a few flash. 5. Three sizes of distance: some large and near, most small. 6. Haze stronger than on the hero.
- *Without it:* the sky is a backdrop.
- *Kit:* `kit.prints` and `kit.flakes` do half of it; the free corridor has to be set by hand.

**7. Few strong colours, all of them in the hero.**

- *When:* "Everything is pretty and nothing is important."
- *How:* 1. Measure the saturation of the place: here under .25 on the ground. 2. Give the strong colours to the things that carry the story. 3. White margin round each. 4. No tone curve, or the pictures turn into other pictures.
- *Without it:* the pictures fight the sky.
- *Kit:* missing as a check; `metrics.mjs` measures the frame as a whole.
