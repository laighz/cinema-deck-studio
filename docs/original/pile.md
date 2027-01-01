# pile

Script of a scene that exists, written from its film, its measurement and its code. For study, never for a deck. The words on screen are stand-ins of about the same length.

**Claim:** Everything the talk has shown lies on one curve that doubles again and again, and whoever stands at its foot today takes the wall for a plain.
**Style:** Bright morning, thin air, paper. White strip with coloured pictures, peach haze below, blue sky above. The first calm and empty scene after eleven dense ones.
**Place:** A paper strip runs level over a plain of mist and then bends up into the sky like a ski jump. It is the only thing in the landscape.
**Units:** 1 unit is 1 m. x to the right along the strip, y up, z across the strip towards the lens. The strip is the curve y = e^(x/6): its height doubles every 4.2 m. The plain lies 1.2 m under it.

## Plan

| Thing | x, y, z | Size | Note |
|---|---|---|---|
| strip | -170 to 37, 0 to 476, -8.75 to 8.75 | 1 × 1 × 17.5 | y = e^(x/6), above x = 37 straight on for another 400 m. Steepness 1° at x -13, 28° at 7, 60° at 14, 83° at 23 |
| pictures | -13 to 26, 0 to 80, -8 to 8 | 9 × 1 × 16 | 11, one every 10.15 m of strip. Middles in x and y: (-13, .1), (-2.9, .6), (6.9, 3.2), (14, 10.3), (17.9, 19.6), (20.3, 29.5), (22, 39.4), (23.4, 49.5), (24.5, 59.6), (25.5, 69.7), (26.3, 79.8) |
| empty sheet | -23.1, .02, 0 | 9 × 0 × 16 | the field before the first picture |
| plain | -300 to 300, -1.2, -300 to 300 | 1 × 0 × 1 | level, goes on without an edge behind the haze |
| loose sheets | -70 to 60, 0 to 120, -65 to 65 | 1.2 × .7 × 0 | none closer than 9 m to the middle of the strip |

## Things

| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| strip | solid, paper | one ribbon of 1,400 pieces laid along the curve, its own shader: fine fibre, light from the left, mixed into the sky from 230 to 520 m of height | 17.5 m wide, white. Fields marked by a grey hairline: 14 empty ones before the pictures, 16 after them | The hero. It is a curve, a road and a film of the talk in one, so the last scene needs no new picture. The empty fields say that it began long ago and goes on | stays |
| pictures | flat, print | the last frame of every earlier scene, kept as a texture and laid on the strip (`kit.canvas` or `kit.photo`) | 11, 16 × 9 m, gap 1.15 m | The audience meets everything again in five seconds, in reverse order. They make the strip readable as "the talk" and give the ride its rhythm. They also give the empty sheet its meaning: it is the next one | stay |
| empty sheet | flat, blank field of the strip | hairline of 6 cm | 16 × 9 m, 10.15 m before the first picture | Today. The place where the audience stands, and the door to the next scene | stays |
| selection frame | light, blue line | eight handles and a rotation handle over the picture | 1; 8 px of air round the empty sheet | Points at "here" without an arrow. The tool has been in the talk from the first slide on | leaves by light in beat 2 |
| plain | solid, level, mist | computed per pixel: two layers of slow noise, a mirror of the sky that gets stronger towards the horizon, soft shadow of the strip | 1, for 300 m, then the haze has swallowed it; nobody sees a horizon | Something to stand on, and nothing else. Without the shadow the strip would hang in the sky | stays |
| sky | light | `kit.sky` or three colours by height, clouds from noise stretched towards the zenith | peach at the horizon, blue from 20° up, deep blue at the zenith | Warm where the strip is level, blue where it is steep: looking up changes the mood without a cut | stays |
| loose sheets | solid, thin | 260 rectangles in one mesh, each turning on its own (`kit.prints`) | .9 to 1.7 m wide, sink with 1.1 to 2.1 m/s | Air, depth and height: the small ones tell how far up the strip goes. The only movement in the standing picture | stay |

## Life

**Here:** Nobody is on the strip: the talk has left its eleven pictures on it, and 260 loose paper sheets still sink through the air.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | loose sheets | a large soft one sinks, with 1.1 to 2.1 m/s | all |
| middle | loose sheets | sink slowly through the mist, with 1.1 to 2.1 m/s | all |
| middle | plain | the mist creeps while the picture stands | 1 |
| back | plain | the mist creeps into the sky without a line between them | 1 |
| back | sky | the clouds pull while the picture stands | 2 |

## Counts as a fault
- Beat 1, pictures: two neighbours on the strip show the same picture.
- Beat 1, strip: the bend to the right is to be seen in the first picture already.
- Beat 2, empty sheet: it is grey like the others and does not catch the eye.
- Beat 2, loose sheets: one of them stands on its edge or sinks into the plain.

## Beat 1 · 12 s · "Week 1 to today: / 212 entries."
### Says
The last slide was only one picture in a long strip. The lens rides down over all the earlier ones, back to the start, lifts its head and stands before an empty sheet: this is today.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| strip, first | 16–84 | 0–100 | #efe9e6 #e3dedb | at 1 s: upright band, square to the lens. At 0 s the last picture alone fills the frame |
| pictures, first | 19–81 | 19–81 | #3a4048 #6c8eac | the last picture; the one before it shows from y 89 on |
| strip | 7–86 | 0–100 | #ecedf2 #d8d9de | lies at the lower edge as wide as x 7–85, narrows, bends up at x 60–84 and leaves through the upper edge |
| pictures | 42–85 | 0–77 | #a6846b #575852 | 5 of them: the first flat at y 61–77, the third half upright at y 39–54, the fifth cut off by the edge |
| empty sheet | 28–82 | 70–99 | #e9e8ed #d8d9de | with the blue frame round it, #5b78d8 |
| plain | 0–100 | 34–100 | #cfcdd4 #b9c1ce | mist, its far edge dissolves in the sky at y 30–45 |
| sky | 0–100 | 0–40 | #e1e0e7 #fde2cb | |
| caption | 7–48 | 20–37 | #10182a | the date of today under it, x 7–24, y 39–42, set by the deck itself |
The eye reads the words, goes to the blue frame, then up along the strip.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 11 to 34 m | 70–100 | two empty fields, one of them the sheet of today; a loose sheet, large and soft |
| Hero | 29 to 66 m | 0–77 | pictures 1 to 5, the bend at 50 m |
| Middle | 60 to 140 m | 5–70 | loose sheets, mist |
| Back | from 300 m | 0–45 | mist and sky without a line between them |
### Ground
A plain of grey-blue mist, soft patches 10 to 30 m wide, a wide soft shadow under the strip. The strip itself is the road: white paper right up to the lens.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 13.2, 80.8, 0 | 26.3, 79.8, 0 | 38° |
| 1.6 | 5.3, 81.4, 0 | 26.3, 79.8, 0 | 38° |
| 4 | 4.8, 79.4, 0 | 26.1, 77.8, 0 | 38° |
| 5 | 3, 72.4, 0 | 25.5, 70.4, 0 | 38° |
| 5.5 | .3, 62, 0 | 24.5, 59.6, 0 | 38° |
| 6 | -3.9, 40.4, 0 | 21.5, 36.2, 0 | 38° |
| 6.5 | -6, 22.1, 0 | 11.8, 7.2, 0 | 38° |
| 7 | -3.9, 20.8, 0 | -1.2, .8, 0 | 38° |
| 8 | -11.7, 17.9, 0 | -11.3, .2, 0 | 38° |
| 9 | -13.8, 17.2, 0 | -13.4, .1, 0 | 38° |
| 10 | -22, 15.4, 1.8 | -14.3, -1.2, -1 | 38° |
| 11 | -46.1, 10, 7.5 | -8.6, 3.2, -7.6 | 38° |
| 12 | -48.1, 9.5, 8 | -7.1, 3.4, -8.5 | 38° |
The lens keeps 17 to 26 m off the strip and always looks square at it, its upper side points up the strip. So the wall of the start becomes a floor under the lens and nobody feels the turn of 85°. Only the last move, back and up to the horizon, shows where one is.
### Light and air
Sun from the left behind the lens, 29° high, warm. The strip is lit evenly, white #ecedf2, a little warmer where it stands upright, #f7e2d7. Haze .2 % per metre: the fifth picture is paler than the first. Colours: horizon #fde2cb, sky #d7ddeb, mist #b9c1ce, darkest place the words #10182a.
### Seconds
| s | What happens |
|---|---|
| 0–1.6 | The cut: the last slide fills the picture, the lens backs off from 13 to 21 m, and it is a picture on the strip |
| 1.6–10.6 | Event: the ride down. .1 picture in the first 2 s, then faster and faster, six pictures between 5.5 and 6.6 s, slowing down again from 7 s on |
| 6–7 | The strip bends from upright to level under the lens |
| 8.6–12 | The lens lifts off the first picture, draws back over the empty fields and raises its head |
| 10.6–11.9 | The caption rises word by word, 11.2–12 the date appears |
| 10.9–11.5 | The selection frame closes round the empty sheet |
| from 12 | The picture stands, sheets sink, mist creeps |
### Things
- strip, pictures, empty sheet, plain, sky, loose sheets: stay, all of them stand there from the first second
- selection frame: enters by light, a tool laid over the picture
### Words and sound
Caption x 7–48, y 20–37, 80 px, two lines, dark blue #10182a on the peach sky left of the strip, which begins at x 57. Sound: wind that gets louder with the speed of the ride, quiet at the end.
### Not like this
A grid of thumbnails, all visible at once. A list "what we have seen". A camera that flies along the strip and looks ahead: then the bend is visible from the start and there is nothing to discover. A strip with a chart axis.
### Hand-over
The whole picture. The strip leads the eye out through the upper edge: there beat 2 looks.

## Beat 2 · 7 s · "Next reading: / Saturday, 10 a.m."
### Says
Look up. All we have talked about is that wall, and it begins a few steps in front of us. From here the ground still looks flat.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| strip | 55–80 | 0–100 | #e6e8f0 #d4d3dd | a tower that narrows upwards, 25 % wide below, 9 % above, leaning to the left |
| pictures | 56–79 | 15–100 | #797674 #333e53 | 7 of them from y 15 to 100, each a third smaller than the one two steps below, the upper ones bluish; above them blank fields |
| sky | 0–100 | 0–100 | #749ddd #d8dfef | clouds that run together at the top; before them the loose sheets as white specks over the whole picture, the nearest 3 % of the width |
| caption | 7–49 | 23–40 | #ffffff | |
First frame = last frame of beat 1. The eye climbs the strip and jumps to the words on its left.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 19 to 45 m | 0–100 | single loose sheets |
| Hero | 45 to 98 m | 15–100 | pictures 5 to 11 |
| Middle | 94 to 300 m | 0–19 | empty fields, paler and paler, no upper end |
| Back | – | 0–100 | sky |
### Ground
Out of the picture from 3.5 s on. The plain lies 76 % of a picture's height under the lower edge; it is missed, and that makes the wall high.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -48.1, 9.5, 8 | -7.1, 3.4, -8.5 | 38° |
| 2 | -47.3, 9.2, 7.7 | -7.8, 5.6, -8 | 38.9° |
| 3 | -43.1, 7.6, 6.4 | -2.8, 16.2, -9.2 | 43.2° |
| 4 | -37.9, 5.7, 4.6 | 10.3, 36.6, -13.2 | 48.6° |
| 5 | -36.7, 5.2, 4.2 | 20.4, 49.3, -16.9 | 49.9° |
| 7 | -36.8, 5.2, 4.2 | 20.9, 50, -17 | 50° |
One move: 11 m forward, 4 m down, head up by 43°, angle from 38° to 50°. Then it breathes: 80 cm along the strip, once in 48 s.
### Light and air
As beat 1. The lens now sees the blue half of the sky: #608bd2 at the top, #d8dfef at the lower edge. The strip gets paler with the height until it is as blue as the sky.
### Seconds
| s | What happens |
|---|---|
| 0–.9 | Selection frame, caption and date leave |
| .2–6 | Event: the lens raises its head, and the road turns out to be a wall |
| 2.5–3.5 | The horizon leaves through the lower edge, peach turns into blue |
| 3.2–5.2 | The caption rises word by word |
| from 6 | The picture stands. Sheets sink out of the blue, clouds pull |
### Things
- strip, pictures, plain, sky, loose sheets: stay
- empty sheet: stays, now under the lower edge, for the next scene
- selection frame: leaves by light, together with the words
### Words and sound
Caption x 7–49, y 23–40, two lines, 80 px, white on blue, in the left half that has been empty since beat 1. Sound: the wind only.
### Not like this
A new slide "Thank you". A strip with an end or with an arrow. A cut from below to above: the turn of the head is the point. A caption beside a wall that is seen from the side as a chart.
### Hand-over
The lens dives onto the empty sheet until it fills the picture, and the next scene begins on it.

## Single values

From the code, for this one picture. How it is built stands in the skill (`references/built/pile.md`). The bend of the road is zero: height = e^(x / 6), in metres.

| Moment | The lens stands at x, y, z | looks at |
|---|---|---|
| end of beat 1 | 25 before the last sheet, 9.5 high, 8 aside | 16 behind it, 3.4 high, 8.5 to the other side |
| end of beat 2 | 14 before it, 5.2 high, 4.2 aside, sways by .8 | 44 behind it, 50 high, 17 to the other side |

- **Papers.** 130 × 130 m around the bend, none nearer than 9 m to the middle of the road; so the nearest one in the end frame of beat 1 can be a few metres from the lens.
- **Sky.** Mid blue from 21°, deep blue from 17° upwards and complete only overhead. Nobody shifted the clouds for the words: they stand on whatever is there.
- **Pictures.** In the order of the talk. Nobody sorted them by brightness.
- **Selection frame.** 8 px outside the sheet, appears at 10.9 s, gone .6 s after the next beat begins.
