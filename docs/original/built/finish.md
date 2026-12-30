# How the finish is built

The machinery that all thirteen scenes share. Read in the code unless a line says measured, seen or suspected. Sizes in units of a 1920 × 1080 frame or in % of the picture height.

**The trick:** the picture is handled as light until the very last step, and everything that makes it look like film (glow, corners, grain) is small. What carries is the order of the steps and that each scene gets its own numbers. Eight of thirteen scenes run the full film finish, two a reduced one, three none at all, because print has no lens.

## Drawing order

| Step | What | Size of its picture | Hands on |
|---|---|---|---|
| 1 | bodies and ground of the scene, 4 samples per pixel at edges, half-float light, depth kept | full (screen pixels × 1–2, never above 2560 × 1600) | light, open-ended |
| 1b | what is computed per pixel over the whole frame (planets, sky worlds) | full, 1 sample, edges softened by formula | light |
| 1c | expensive soft things: mirrors, clouds, contact shade, blur, light beams | ½, some .42 or ¼ | mixed back into 1 |
| 2 | glow going down: six pictures, each half of the one before | ½ to 1/64 | – |
| 3 | glow coming up: five steps, small one spread and added to the next larger | 1/32 to ½ | one glow picture |
| 4 | the grade: a single pass | full | display values |
| 5 | words and labels, drawn sharp on top | full | – |
| 6 | page number | full | – |
| 7 | last copy to the screen, with dither of ±1 step of 255 | screen | – |

During a cut two scenes run at once, each with steps 1–6. Scenes further away shrink their pictures to 2 × 2 pixels, so the memory holds two or three scenes, not thirteen.

## Surfaces

The finish has one surface: the frame. From coarse to fine:

**Glow.** The step down reads 13 points per pixel (middle, four near, eight farther), so nothing flickers when a bright dot crosses a pixel edge. Only the first step has a threshold. It is soft and keeps the hue. Very bright pixels count less there (each reading divided by 1 + .12 × its brightness), so a single hot one cannot fire. The step up is a 3 × 3 tent, .85 as wide as the grid. All six sizes add up to one shape: tight core, wide skirt. Strength on screen is the scene's glow value × .27. Halo colour: red up, blue down by 35 % of the scene's halo value, so the skirt turns warm while the core stays white.

**Exposure and tone curve.** After the glow is added, not before. Two curves in use: one with firm blacks and quick saturation (tower, swarm, lamp, selectall, futures: "firm"), one that lets very bright colours go pale (boat, dominoes, aim, "soft"). The soft curve is always paired with more contrast (1.1–1.36) and often more saturation, because it comes out flat.

**Contrast, saturation, tint.** On display values, around the middle grey, then around the brightness. Gain (warm, 2–4 % less blue) and lift (blacks raised by .3–1.8 of 100, mostly to blue) last.

**Dark corners.** A smooth ramp from a quarter of the height out to the corner. The middle of the upper edge loses a third of the value, the side edges nearly all of it. .16 is not seen as an effect, .34 frames.

**Grain.** New for every pixel and frame, in display values, full in the middle tones, half in black and white. .02–.03 means ±2.5 to 4 steps of 255. Words have none.

**Fringe.** Only in boat: red inward, blue outward, growing with the cube of the distance from the middle, .4 % at the corner.

**Edge smoothing where it counts.** 4 samples for bodies. Drawn sheets need none: each edge knows its distance to the pixel and fades over one pixel at any zoom. Thin lines never get thinner than 1–1.4 pixels; they lose opacity instead.

### The grade of all thirteen

| Scene | Curve | Exposure | Glow / threshold / width | Contrast | Colour | Corners | Grain | Halo | Extra |
|---|---|---|---|---|---|---|---|---|---|
| office | none; one word firm | 1 (1.1) | 0; two words .25/1, .12/.95 | 1 (one 1.04) | 1 | 0 | 0 | 0 | exact sheet colours |
| tower | firm | .80 → .88 above the clouds | .3 / 1.6 / .85 | 1.1 → 1.05 | 1.08 | .10 | .022 | 0 | |
| boat | soft | 1.15 → 1.2 | .28 → .36 / 1.25 / .9 | 1.28 → 1.36 | 1.22 → 1.28 | .34 | .03 | .5 | fringe .004, cool blacks, warm whites |
| loop | none | – | 0 | 1 | 1 | 0 | own tooth | 0 | no last pass at all |
| swarm | firm | 1 | .5 → .85 / .6 / .9 | 1.06 | 1.1 | .30 | .028 | .4 | blacks to blue |
| dominoes | soft | .62 → .95 with the scale | .22 / 3 / .9 | 1.3 | 1.18 | .16 | .022 | 0 | warm whites |
| calendar | none | – | 0 | 1.06 | 1.05 → 1.15 | .16 → .03 | .022 | 0 | |
| lamp | firm | .95 → .78 | .75 → .42 / .55 → 1.2 / .85 | 1.06 → 1.22 | 1.16 → 1.2 | .35 → .22 | .028 | .6 | |
| selectall | firm | 1 | .75 → .2 → .8 / .7 → 1.15 / .85 | 1.07 | 1.08 | .22 | .03 | .5 | |
| aim | soft | 1 | .5 / 1 (hall) → .5 / 1.1 | 1.1, for a stretch 1.26 | 1.06 | hall .34, leaving it .42, space .3 → .25 | .035 | .6 | hall blacks +1.2 of 100 |
| futures | firm | .86 → .94 | .2 / 1.3 / .8 | 1.06 | 1.05 | .16 | .016 | 0 | |
| pile | none | – | .16 / .9 / .85 | 1.08 | 1.12 | 0 | 0 | 0 | |
| questions | none | – | 0 | 1 | 1 | 0 | 0 | 0 | paper is exact white |

**What the differences do.** Day scenes (tower, futures, dominoes): threshold 1.3–3, so only sun and glints glow and a white wall stays a wall; corners ≤ .16, no halo. Night scenes (swarm, lamp, selectall): threshold .55–.7, so every lamp has a skirt; corners .22–.35, halo .4–.6. Paper (calendar, pile): no curve, so white stays white. Inside a scene the values move with its light: lamp lowers the exposure and doubles the threshold as the sun comes up.

`scheme.md` point 5 says "the same finish for all". Right is: the same steps in the same order, but three scenes skip the last pass, calendar has no glow and no curve, pile no curve, corners or grain; the fringe is in one scene, the halo in five. `scheme.md` needs that correction.

## Bodies and copies

**Words.** Every block draws its letters once into a picture of its own, at the real pixel size of the screen (up to 6 ×), with .3 of the size as margin. Then each letter is a small quad with its own shift, stretch, turn, slant, opacity, blur and colour. Letter pairs keep their kerning. Line distance 1.12. No shadow, no box behind them.

- *In:* letters rise by 1.15 of their size out of an invisible line, fast then slow, one after the other. Each needs half of the total time, so half of them move at once. *Out:* upward through the same line, slow then fast. Others: from blur (.28 of the size, 6 % larger), typing, scatter, letter spacing closing, dropping with overshoot.
- *In the picture:* on top of the grade, in a place the scene keeps calm. Where words belong to a thing (sheet, calendar leaf, road sign) they are drawn into the scene with its depth and light and go through the grade with it.

**Page number.** 22 units, 60 from the right, 54 from the bottom, 75 % opaque. Face and colour are chosen per scene and per state. It changes letter by letter and switches in the middle of a cut. **Mouse pointer:** gone after 2.2 s. Its position still moves the lens a hand's width, smoothed.

## Light and air

Exposure, threshold, contrast and corners are fed by the value that drives the scene (height above the clouds, scale, sunrise), never by a clock of their own.

## Lens and time

**A beat** is 0 to 1 over its length. If the speaker goes on early, the rest runs at three times the speed; backwards 2.4 times.

**While the speaker talks** nothing stands. Two or three slow sines with unrelated periods (30 to 60 s) move the lens: turn .3°, shift .1 m near and up to 1.6 m in a wide view. Drawn sheets breathe too: 1 to 4 units, .03°. Grass, water and paper have clocks of their own.

**The cuts.** Both scenes stay alive, both pictures are mixed as linear light, and the first and last frame are exact copies. Each scene is told how far it has come in or gone, and uses it (the lens pulls back, the sound falls). Pressing again runs the cut 3.5 times faster.

| Cut | Into | Seconds | What it does with the two pictures | Why no fade |
|---|---|---|---|---|
| ground of the next world | tower, swarm, pile | 3.2 | the old picture lies on a thing of the new world (its four corners come from the scene) and shrinks into it | the old slide was a sheet all along |
| out of a thing | lamp, questions | 2.8 | the reverse: the new picture grows out of a thing of the old world | the viewer goes in |
| fold | boat | 3.4 | the old picture is printed on paper, creased eight times, and becomes the first body of the next scene | the picture turns into the hero |
| wash | loop | 2.6 | a wave pushes in, the pictures change under murky water at 36–44 %, it drains and leaves rivulets | the change is hidden |
| board of flaps | dominoes | 2.6 | 12 × 21 flaps in a diagonal wave, two or three turns each, showing shuffled pieces between | rhythm, and a next scene made of plates |
| hit | calendar | 1.9 | zoom blur for .54 s, the hit, shake dying at 6.5 per second, ink pressing into paper, one ring of dust | cause and effect |
| daybreak | selectall | 3.4 | lights go out of focus into discs, shrink to stars, the new picture sharpens out of the blur | no readable picture on another |
| line | aim | 2.4 | each column of pixels collapses to its mean colour on one vibrating thread, the new picture opens from it | the thread is the next scene's hero |
| tear | futures | 2.8 | torn top to bottom with jerks, white fibre edge on one half, two shadows, halves pulled away | the next scene is one half against another |
| plain | jumps only | .7 | mix in display values | – |

Common to the ones with a paper: a shadow made of two blurs (near and sharp, far and wide), moved right and down, tinted blue-grey, never black.

**Slow machines.** The frame time is smoothed (6 % new). Above 21 ms for 1.2 s the picture drops to 84, 70, 58 % of its pixels; below 18.5 ms for 5 s it goes back up, at most three failed tries per step, never during a cut. Scenes thin themselves with the same number: fewer blades, fewer cloud steps. Before the talk every scene is drawn at the middle and end of each beat and every cut at .2, .5 and .8, so nothing is compiled in front of the audience.

## Sound

All computed, no recordings. **Sources:** about 28 hits, each in up to seven variants, never the same twice in a row, pitch ±0–12 %. Whatever has a pitch is snapped to one natural scale above one low root (36.7 Hz), so a click in one scene fits the chord of the next. Beds are loops of 8.2 s made from spectra with random phases (strings, choir, air, iron, mains hum, murmurs of up to 1,300 voices), in mono below 170 Hz. **Room:** a hall of 4.6 s and a small room of .55 s, sent per sound. Then compressor (5 : 1 above −15 dB) and a soft limit.

**Never silent.** Each scene has one bed whose level swells ±22 % on two slow sines. **Tied to the picture:** the scene hands over five values between 0 and 1 (wind, water, hum, tension, speed) with each frame. They drive level and filter together, up in .12 s, down in .4 s. Hits fire when a picture value passes a mark going forward, never on a jump or backwards. Cut sounds sit on fractions of the cut (hit at 28.5 %, tear at 56 %, each crease). In the hit the old bed is gone within a tenth of a second, and that hole makes the blow.

## What it costs, and how it stays cheap

All glow pictures together hold a third of the pixels of the frame. Soft things run at half size or less and only in the beats that show them. The grade is one pass. Weak point: the quality steps shrink the words too, so on a slow machine type gets soft (read, not seen; our `sharp.mjs` cures it).

## Take away and look

Not yet rendered (see below).

## Techniques to take over

**1. The grade follows the event.**
*When:* "The night was lovely, then the sun came up and everything went milky."
*How:* 1. Name the value that drives the scene (height, scale, time of day). 2. Set two grades, one for each end. 3. Blend exposure, glow, threshold, contrast and corners with that same value. 4. Direction towards day: exposure down by a fifth, threshold doubled, glow halved, contrast up by .1 to .15, corners down by a third. 5. Check both ends and the middle.
*Without it:* either the night has no lamps or the day has no whites.
*Kit:* half of it: the palette gives one fixed grade per scene. Moving values have to be handed to `finish` or `present` with every frame, and no template does that.

**2. Threshold by brightness of the place, not by taste.**
*When:* "Everything glows a bit, it looks like a cheap filter."
*How:* 1. Read the light of the brightest thing that is not a lamp (white wall, paper, cloud). 2. Put the threshold above it: 1.3 to 3 by day, .55 to .7 at night. 3. Soft, by the brightest channel, hue kept. 4. Glow .2 to .3 by day, .5 to .85 at night. 5. Halo warm only at night or against the sun.
*Without it:* white things get a grey skirt and the frame loses its blacks.
*Kit:* half of it: thresholds of the palettes lie between .9 and 1.2, for day and night alike. Bright days need 1.3 and more, lamps in the dark .6.

**3. Flatter curve, harder contrast.**
*When:* "The sunset turned into a yellow blot" or "it looks like a computer game".
*How:* 1. Against the light, take the soft curve. 2. Contrast 1.28 to 1.36, saturation 1.18 to 1.28. 3. Blacks half a hundredth to blue, whites 2 to 4 % less blue. 4. Look at the brightest square: it must go pale, not solid yellow.
*Without it:* colours clip in the sun, or the frame is dull.
*Kit:* missing in the palettes: all use the firm curve. The renderer has the soft one, but the kit's way back from a screen colour to light does not know it.

**4. Words after the film.**
*When:* "The type looks fuzzy and a little dirty."
*How:* 1. Grade first, then type, at real screen pixels. 2. No glow, no grain, no corners on it. 3. Only what is printed on a thing goes through the grade with that thing. 4. Contrast comes from a calm place in the picture. 5. Half of the letters move at once, out of an invisible line, never by fading as a block.
*Without it:* a caption glows where it is white and sinks in the corner.
*Kit:* `kit.stage` and `finish` do it. Captions also get a shade that darkens the picture as far as needed; the reference has none and picks calm places.

**5. The cut is a thing of the next scene.**
*When:* "It cuts like slides."
*How:* 1. Ask what the next scene is made of (paper, plates, water, a line, light). 2. Let the old picture become that material. 3. Keep both scenes moving. 4. Put the exchange where nobody can read either picture: under water, in the blur, edge-on, behind the hit. 5. Give the cut one cause and one sound on its exact fraction. 6. 2.4 to 3.4 s; a hit 1.9 s. 7. Never the same one twice in a talk.
*Without it:* two readable pictures lie on each other.
*Kit:* half of it: nine cuts are there by name, `carry` keeps a thing across the cut, the plain one is a pull of focus. Each scene has to ask for its cut and give the place the picture lands on. Missing: a cut made from the scene's own material.

**6. Two shadows, blue-grey, never black.**
*When:* "The paper looks like a sticker."
*How:* 1. One shadow near and sharp (blur about 1 % of the height). 2. One far and wide (4 to 8 %). 3. Both to the same side. 4. Tint: the shade keeps more blue than red (about .36 / .40 / .48). 5. Offset and width grow with the distance from the ground. 6. Together at most .6 deep.
*Without it:* one even grey edge as in office software.
*Kit:* half of it: bodies get a cast and a contact shadow; flat sheets one drawn shadow.

**7. Picture values play the sound.**
*When:* "The sound runs beside the picture."
*How:* 1. Take the value that already moves the picture. 2. Send it as 0 to 1 with each frame. 3. Let it drive loudness and brightness of the tone together. 4. Up in .1 s, down in .4 s. 5. One-off sounds fire when the value crosses a mark. 6. Below it all a bed that swells ±20 % and never stops.
*Without it:* loops that could belong to any scene.
*Kit:* `ctx.audio.param` does it, the scene has to call it.

**8. Nothing stands while somebody speaks.**
*When:* "It freezes and looks like a screenshot."
*How:* 1. Two or three slow sines on the lens, periods 30 to 60 s that share no multiple. 2. Turn a third of a degree, shift under 1 % of the distance. 3. One thing in the picture with its own clock. 4. Never on type.
*Without it:* the picture dies at the end of each beat.
*Kit:* `kit.shots` and `kit.track` do the lens (.8 % of the distance). The thing with its own clock has to be asked for.

## What our scenes get free, and what they have to ask for

| Free, every scene | Free with `kit.stage` and `finish` | Has to be asked for |
|---|---|---|
| half-float light, the size limit, glow and grade pass, dither, page number, pointer | 4 samples per pixel, one grade per palette, lens that breathes, shade behind captions, check that the hero is in the frame | contact shade, beams, lamps with cones, mirror, blur, glare |
| quality steps, gentler than the original (92, 86, 80 %, own step per scene, sharpened when stretched) | cheaper frames during cuts | a grade that moves, the soft curve, fringe |
| next two scenes prepared while somebody speaks (the original did all before the start) | | any cut but the plain one, and a landing place for the old picture |
| the end picture of each scene kept, four times the pixels of the original | | sound values, hits, a bed that fits |
| compressor, limiter, hall, natural scale | | type as picture (`kit.type`, `kit.flat`) |
