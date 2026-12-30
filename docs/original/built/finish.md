# How the finish is built

The machinery that all thirteen scenes share. Read in the code unless a line says measured, seen or suspected. Sizes in units of a 1920 × 1080 frame or in % of the picture height.

**The trick:** the picture is handled as light until the very last step, and everything that makes it look like film (glow, corners, grain) is small. What carries is the order of the steps and numbers of its own for each scene. Eight scenes run the full film finish, two a reduced one, three none: print has no lens.

## Drawing order

| Step | What | Size of its picture | Hands on |
|---|---|---|---|
| 1 | bodies and ground of the scene, 4 samples per pixel at edges, half-float light, depth kept | full (screen pixels × 1–2, never above 2560 × 1600) | light, open-ended |
| 1b | what is computed per pixel over the whole frame (planets, sky worlds) | full, 1 sample, edges softened by formula | light |
| 1c | expensive soft things: mirrors, clouds, contact shade, blur, light beams | ½, some .42 or ¼ | mixed back into 1 |
| 2 | glow: six pictures down, each half of the one before | ½ to 1/64 | – |
| 3 | five steps up, the small one spread and added to the next larger | 1/32 to ½ | one glow picture |
| 4 | the grade: a single pass | full | display values |
| 5 | words and labels, drawn sharp on top | full | – |
| 6 | page number | full | – |
| 7 | last copy to the screen, with dither of ±1 step of 255 | screen | – |

During a cut two scenes run at once, each with steps 1–6. Scenes further away shrink their pictures to 2 × 2 pixels, so the memory holds two or three scenes, not thirteen.

## Surfaces

The finish has one surface: the frame. From coarse to fine:

**Glow.** The step down reads 13 points per pixel (middle, four near, eight farther), so nothing flickers. Only the first step has a threshold. It is soft and keeps the hue. Very bright pixels count less there (each reading divided by 1 + .12 × its brightness), so a single hot one cannot fire. The step up is a 3 × 3 tent, .85 as wide as the grid. Six sizes add up to a tight core with a wide skirt. On screen the table's glow value counts × .27. Halo: red up, blue down by 35 % of its value, so the skirt turns warm and the core stays white.

**Exposure and tone curve.** After the glow is added. Two curves: one with firm blacks and quick saturation (tower, swarm, lamp, selectall, futures: "firm"), one that lets very bright colours go pale (boat, dominoes, aim, "soft"). The soft curve comes out flat, so it always goes with more contrast (1.1–1.36).

**Contrast, saturation, tint.** On display values, around the middle grey, then around the brightness. Gain (warm, 2–4 % less blue) and lift (blacks raised by .3–1.8 of 100, mostly to blue) last.

**Dark corners.** A smooth ramp from a quarter of the height out to the corner. The side edges get nearly the full value, the middle of the upper edge a third. .16 is not seen as an effect, .34 frames.

**Grain.** New for every pixel and frame, in display values, full in the middle tones, half in black and white. .02–.03 means ±2.5 to 4 steps of 255. Words have none.

**Fringe.** Only in boat: red inward, blue outward, growing with the cube of the distance from the middle, .4 % at the corner.

**Edges.** 4 samples for bodies. Drawn shapes fade over exactly one pixel at any zoom. Lines never get thinner than 1–1.4 pixels; they get paler instead.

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

**Words.** Every block draws its letters once at the real pixel size of the screen. Then each letter is a small quad with its own shift, stretch, turn, slant, opacity, blur and colour. Kerning is kept, line distance is 1.12. No shadow, no box.

- *In:* letters rise by 1.15 of their size out of an invisible line, fast then slow, one after the other. Each needs half of the total time, so half of them move at once. *Out:* upward through the same line, slow then fast. Other ways: out of a blur, typed, scattered, dropped with overshoot.
- *In the picture:* on top of the grade, in a place the scene keeps calm. Words that belong to a thing (sheet, calendar leaf) are drawn into the scene with its depth and light and go through the grade.

**Page number.** 22 units, 60 from the right, 54 from the bottom, 75 % opaque. Face and colour are chosen per scene and per state. It changes letter by letter and switches in the middle of a cut. **Mouse pointer:** gone after 2.2 s. Its position still moves the lens a hand's width, smoothed.

## Light and air

Exposure, threshold, contrast and corners are fed by the value that drives the scene (height above the clouds, scale, sunrise), never by a clock of their own.

## Lens and time

**A beat** is 0 to 1 over its length. If the speaker goes on early, the rest runs at three times the speed; backwards 2.4 times.

**While the speaker talks** nothing stands. Two or three slow sines with unrelated periods (30 to 60 s) move the lens: turn .3°, shift .1 m near and up to 1.6 m in a wide view. Drawn sheets breathe too: 1 to 4 units, .03°. Grass, water and paper have clocks of their own.

**The cuts.** Both scenes stay alive and know how far they have come in or gone. Mixing is done in linear light; the first and last frame are exact copies. Pressing again runs the cut 3.5 times faster.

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

**Slow machines.** Above 21 ms per frame for 1.2 s the picture drops to 84, 70, 58 % of its pixels; below 18.5 ms for 5 s it goes back up, at most three failed tries per step, never during a cut. Scenes thin themselves with the same number: fewer blades, fewer cloud steps. Before the talk every scene is drawn at the middle and end of each beat and every cut at .2, .5 and .8, so nothing is compiled in front of the audience.

## Sound

All computed, no recordings. **Sources:** about 28 hits in up to seven variants, never the same twice in a row. Whatever has a pitch sits on one natural scale above one low root (36.7 Hz), so a click in one scene fits the chord of the next. Beds are loops of 8.2 s (strings, choir, air, iron, mains hum, murmurs), in mono below 170 Hz. **Room:** a hall of 4.6 s and a small room of .55 s, sent per sound. Then compressor (5 : 1 above −15 dB) and a soft limit.

**Never silent.** Each scene has one bed whose level swells ±22 % on two slow sines. **Tied to the picture:** the scene hands over five values between 0 and 1 (wind, water, hum, tension, speed) with each frame. They drive level and filter together, up in .12 s, down in .4 s. Hits fire when a picture value passes a mark going forward, never on a jump or backwards. Cut sounds sit on fractions of the cut (hit at 28.5 %, tear at 56 %, each crease). In the hit the old bed is cut within .12 s, and that hole makes the blow.

## What it costs, and how it stays cheap

All glow pictures together hold a third of the pixels of the frame. Soft things run at half size or less and only in the beats that show them. The grade is one pass. Weak point: the quality steps shrink the words too, so on a slow machine type gets soft (read, not seen; our `sharp.mjs` cures it).

## Take away and look

One moment of boat (beat 3, 5.9 s) with single steps off, and two scenes with the grade of the other. Frames in `out/built/finish/`, the untouched tower and swarm in `out/built/tower/base` and `out/built/swarm/base`.

| Switched off or swapped | What happened | Carries? |
|---|---|---|
| contrast and saturation back to 1 | a grey postcard: the darkest cloud goes from 48/50/61 to 60/61/67, the sun's sky from 255/235/183 to 233/208/177. The sun is a paper disc | yes, most of all |
| firm curve instead of the soft one | half of the sky burns to 255/255/219, a yellow-white blot with a hard rim; the clouds get heavier | yes |
| corners, grain, halo, fringe, tint all off | the edges come up by a quarter (173/128/84 → 218/162/106). Still a film picture, but the eye wanders instead of going to sun and boat | half |
| glow off | hardly anything: the sun gets a clean edge, the glitter stays. At six measured places nothing moves by more than 8 of 255 | little here |
| night grade on the day scene (tower with the values of swarm) | the white sheets burn out, their joints vanish, the red line fades to pink, milk lies over the clouds | yes |
| day grade on the night scene (swarm with the values of tower) | the opposite of a disaster: more detail, crisper. But each light is now a chip of paper, nothing shines and there is no air | half |

So in this scene the shine is painted into the sky by its own formula. The last pass only binds it.

## Techniques to take over

**1. The grade follows the event.**

- *When:* "The night was lovely, then the sun came up and everything went milky."
- *How:* 1. Name the value that drives the scene (height, scale, time of day). 2. Set two grades, one for each end. 3. Blend exposure, glow, threshold, contrast and corners with that same value. 4. Direction towards day: exposure down by a fifth, threshold doubled, glow halved, contrast up by .1 to .15, corners down by a third. 5. Check both ends and the middle.
- *Without it:* either the night has no lamps or the day has no whites.
- *Kit:* half of it: the palette gives one fixed grade per scene. Moving values have to be handed to `finish` or `present` with every frame; only the template `traced` does that.

**2. Threshold by brightness of the place, not by taste.**

- *When:* "Everything glows a bit, it looks like a cheap filter."
- *How:* 1. Read the light of the brightest thing that is not a lamp (white wall, paper, cloud). 2. Put the threshold above it: 1.3 to 3 by day, .55 to .7 at night. 3. Soft, by the brightest channel, hue kept. 4. Glow .2 to .3 by day, .5 to .85 at night. 5. Halo warm only at night or against the sun. 6. Paint the shine around a sun into the sky itself; the pass alone does not make it.
- *Without it:* white things get a grey skirt and the frame loses its blacks.
- *Kit:* half of it: thresholds of the palettes lie between .9 and 1.2, for day and night alike. Bright days need 1.3 and more, lamps in the dark .6.

**3. Flatter curve, harder contrast.**

- *When:* "The sunset turned into a yellow blot" or "it looks like a computer game".
- *How:* 1. Against the light, take the soft curve. 2. Contrast 1.28 to 1.36, saturation 1.18 to 1.28. 3. Blacks half a hundredth to blue, whites 2 to 4 % less blue. 4. Look at the brightest square: it must go pale, not solid yellow.
- *Without it:* the sky burns to one yellow, or without the contrast everything is a grey postcard. Of all steps this pair changes the picture most.
- *Kit:* missing in the palettes: all use the firm curve. The renderer has the soft one, but the kit's way back from a screen colour to light does not know it.

**4. Words after the film.**

- *When:* "The type looks fuzzy and a little dirty."
- *How:* 1. Grade first, then type, at real screen pixels. 2. No glow, no grain, no corners on it. 3. Only what is printed on a thing goes through the grade with that thing. 4. Contrast comes from a calm place in the picture. 5. Half of the letters move at once, out of an invisible line, never by fading as a block.
- *Without it:* a caption glows where it is white and sinks in the corner.
- *Kit:* `kit.stage` and `finish` do it. Captions also get a shade that darkens the picture as far as needed; the reference has none and picks calm places.

**5. The cut is a thing of the next scene.**

- *When:* "It cuts like slides."
- *How:* 1. Ask what the next scene is made of (paper, plates, water, a line, light). 2. Let the old picture become that material. 3. Keep both scenes moving. 4. Put the exchange where nobody can read either picture: under water, in the blur, edge-on, behind the hit. 5. Give the cut one cause and one sound on its exact fraction. 6. 2.4 to 3.4 s; a hit 1.9 s. 7. Never the same one twice in a talk.
- *Without it:* two readable pictures lie on each other.
- *Kit:* half of it: the cuts are there by name (the fold was taken out), `carry` keeps a thing across the cut, the plain one is a pull of focus. Each scene has to ask, and name the place the picture lands on. Missing: a cut made from the scene's own material.

**6. Two shadows, blue-grey, never black.**

- *When:* "The paper looks like a sticker."
- *How:* 1. One shadow near and sharp (blur about 1 % of the height). 2. One far and wide (4 to 8 %). 3. Both to the same side. 4. Tint: the shade keeps more blue than red (about .36 / .40 / .48). 5. Offset and width grow with the height above the ground. 6. Together at most .6 deep.
- *Without it:* one even grey edge as in office software.
- *Kit:* half of it: bodies get a cast and a contact shadow; flat sheets one drawn shadow.

**7. Picture values play the sound.**

- *When:* "The sound runs beside the picture."
- *How:* 1. Take the value that already moves the picture. 2. Send it as 0 to 1 with each frame. 3. Let it drive loudness and brightness of the tone together. 4. Up in .1 s, down in .4 s. 5. One-off sounds fire when the value crosses a mark. 6. Below it all a bed that swells ±20 % and never stops.
- *Without it:* loops that could belong to any scene.
- *Kit:* `ctx.audio.param` does it, the scene has to call it.

## What our scenes get free, and what they have to ask for

Our finished decks run in the same renderer, so the steps 1 to 7 are the same.

| Free, every scene | Free with `kit.stage` and `finish` | Has to be asked for |
|---|---|---|
| half-float light, the size limit, glow and grade pass, dither, page number, pointer | 4 samples per pixel, one grade per palette, lens that breathes, shade behind captions, check that the hero is in the frame | contact shade, beams, lamps with cones, mirror, blur, glare |
| quality steps, gentler than the original (92, 86, 80 %, own step per scene, sharpened when stretched) | cheaper frames during cuts | a grade that moves, the soft curve, fringe |
| next two scenes prepared while somebody speaks (the original did all before the start) | | any cut but the plain one, and a landing place for the old picture |
| the end picture of each scene kept, four times the pixels of the original | | sound values, hits, a bed that fits |
| compressor, limiter, hall, natural scale | | type as picture (`kit.type`, `kit.flat`) |
