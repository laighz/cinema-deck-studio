# office

Script of a scene that exists, written from its film, its measurement and its code. For study, never for a deck. The words on screen are stand-ins of about the same length.

**Claim:** The most ordinary slide there is takes itself apart before the audience and builds itself anew: from here on every picture is allowed.
**Style:** First, for 13 s, an untouched office template: white, Arial, black and grey, one blue bar. Then ten posters in ten printing styles, one ground colour each, hard edges. At the end a quiet white chart with one red line.
**Place:** A flat sheet, 16:9, seen square from the front, as on a screen in a meeting room. No depth, except in word pictures 8 and 10, where the letters have a body and paper flies at the lens.
**Units:** Percent of the sheet, x from the left, y from the top. Letter sizes in px of a picture 1920 px wide.
## Plan
| Thing | Where | Size | Note |
|---|---|---|---|
| headline | beat 1: middle at x 50, y 42. Beat 2 and 3: left edge at x 7, middle at y 14 | 96 px, then 80 px | at the end 54 px at x 6, y 10 |
| bullets | x 8–38, y 29–72 | five lines, 46 px | 10 % from line to line |
| line chart | x 57–93, y 28–70 | 36 × 42 % | the line from 59, 62 to 92, 40 |
| template bar | x 0–100, y 97–100 | 22 px blue, over it 5 px light blue | page number at x 97, y 94 |
| data chart | x 6–95, y 20–98 | 89 × 78 % | the red line from 7, 93.5 to 51, 92 |
## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| headline | flat, type | `F.print`, for the typing `label.set` with more or fewer letters; cursor 4 × 76 px that blinks | 1 line, Arial, black; in beat 1 a second line under it, 44 px, grey #7f7f7f, that adds nothing | The hero, the only thing in all three beats. It is typed as if by a hand, so the audience believes that somebody works on this slide. It grows into the word pictures and ends as the heading of the chart | stays |
| sheet | flat, white field | `F.poster` with `field` | 1, the full picture | Everybody knows this emptiness. It is boring on purpose, and only against it ten colours have force | stays |
| bullets | flat, type | `F.print`, each line with its own x | 5 lines | Everybody has written them. They are deleted first, and the room is relieved | leave by action in beat 3 |
| line chart | flat, chart | `F.poster` with `line`, painted again while the line bends | 1 line of 5 px, 6 hairlines, a legend with its default name | A chart that says nothing. Its line survives the slide for 1.6 s and becomes the curve that the whole talk is about | leaves by action in beat 3 |
| template bar | flat, bar and page number | `F.poster` with `rect` | 2 stripes | The mark of the template. The number stays when the bar goes, and counts 4 to 13 in the word pictures as if each were a slide | leaves by the cut in beat 3 |
| selection frame | light, blue line | eight handles of 9 px and a knob, line 2.4 px, #2b5cff | 1; 24 px of air round the thing | The hand of the scene: it touches a thing and the thing changes. It is the only thing that survives all ten cuts and holds the eye | leaves by light in beat 3 |
| word pictures | flat, posters | template `montage`; `kit.type` with `each`, `fill`, `stepped`, `wall`, `rings`; number 8 and 9 computed per pixel with `F.shader` | 10, each the full picture, 1.05 to 2.6 s | Proof instead of promise: one word, ten worlds. They wake the room, and after them a white chart gets full attention | leave by the cut |
| paper bits | flat, paper | `kit.prints`; the places are drawn from the pixels of the word | 7,000, each 1/100 to 1/60 of the width of the word | The way out. A word made of sheets can burst, and one of the sheets can be the next slide: the loudest moment ends in the quietest picture | leave by action |
| data chart | flat, chart | `F.poster` with `line` and `dots`, words with `F.print` | 3 hairlines, 9 marks, a red line of 9 px, 4 dots | The first real information. The line lies on the floor of the sheet; the empty field above it is the question for the next scene | stays |
## Life

**Here:** Somebody works on this slide without being seen: the cursor types and deletes as by a hand, and the selection frame touches things.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| middle | word pictures | pixel letters hop 14 steps a second, blocks run along the edge, ten rings turn against each other | 3 |
| middle | headline | the cursor of 4 × 76 px blinks behind the typed letters | 3 |

Empty, beat 1: the template slide is boring on purpose: nothing happens and the lens does not even breathe.

Empty, beat 2: this is a screen with a finished office slide, and after the bullets all stands.

## Counts as a fault
- Beat 1, headline: it has a font, a colour or a shadow that the template does not have.
- Beat 2, bullets: one of them stands out of line, so that the eye stops there.
- Beat 3, word pictures: two that follow each other have the same colour and the same size of letters.
- Beat 3, data chart: a bar has no number, or its height does not fit the number.

## Beat 1 · 0.5 s · "The Feedback Garden"
### Says
The presenter reads the title in a flat voice and waits. The audience thinks: one of those talks.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| sheet | 0–100 | 0–97 | #ffffff #ffffff | |
| headline | 25–75 | 38–45 | #000000 | centred, the grey second line under it at y 53–57; in the film x 32–68, its words are shorter |
| template bar | 0–100 | 97–100 | #a9c0e2 #3f6fb5 | the number 1, grey, over its right end |
The eye finds the title, then nothing.
### Depth
None. Everything lies in one plane, like a file opened on a screen. That is the joke: ten pictures later there is a world behind this glass.
### Ground
Pure white to the edges. No grain, no shadow, no margin: this is a screen and not paper.
### Camera
Stands square before the sheet and does not move at all, not even breathe.
### Light and air
None. White is #ffffff, black is #000000, no shadow to the left or to the right.
### Seconds
| s | What happens |
|---|---|
| 0–.7 | The picture fades in |
| from .7 | Event: nothing happens. The slide stands for 4 s, or as long as the presenter can bear it |
### Things
- headline, sheet, template bar: stay
### Words and sound
Title x 25–75, y 38–45, second line y 53–57, both centred, Arial. No sound: the first one is kept for beat 3.
### Not like this
A title slide a little better than the template, with an own font or a photo: then nobody sees what is repaired. A parody with clip art: the audience has to recognise its own last slide.
### Hand-over
Sheet and bar stay, the words are exchanged square by square.
## Beat 2 · 4.2 s · "Agenda"
### Says
The presenter reads the bullets aloud, slowly, presses the button and stops talking.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| sheet | 0–100 | 0–97 | #ffffff #ffffff | |
| headline | 7–21 | 11–19 | #000000 | "Agenda" |
| bullets | 8–38 | 29–72 | #262626 | left, one line each |
| line chart | 57–93 | 28–70 | #cfcfcf #3f6fb5 | a straight line from the lower left to the upper right |
| template bar | 0–100 | 97–100 | #a9c0e2 #3f6fb5 | the number 2 |
First frame = last frame of beat 1. The eye reads from the upper left to the lower right and finds nothing larger than the rest.
### Depth
As beat 1.
### Ground
As beat 1.
### Camera
As beat 1.
### Light and air
As beat 1.
### Seconds
| s | What happens |
|---|---|
| 0–1.1 | Ten by six squares are filled with the new slide from left to right, first every other one, then the rest: the cheapest transition of all, as a joke |
| 1.3–4 | Event: the bullets fly in from the left edge, one every .55 s, each in .45 s |
| from 4 | All stands |
### Things
- headline: changes its words, loses the second line and moves to the upper left
- bullets: enter by action, fly in from the left
- line chart: enters by the cut, with the squares
- sheet, template bar: stay
### Words and sound
Headline x 7–21, y 11–19, 80 px. Bullets x 8–38, y 29–72, 46 px. No sound.
### Not like this
Good bullets and a chart with a message: the slide has to be empty of sense, or its end hurts. A soft fade of the bullets: flying in is what everybody has seen too often.
### Hand-over
The finished slide stands. Beat 3 begins with the tool that touches it.
## Beat 3 · 25.8 s · "Beds ready to plant, weeks 1 to 4"
### Says
Nobody touches anything and nobody talks. The slide deletes its heading, says what it thinks of itself, repairs itself. The presenter picks up again when the chart stands.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| sheet | 0–100 | 0–100 | #ffffff #ffffff | without the bar |
| headline | 6–69 | 7–12 | #15181d | the heading of the chart, under it a grey source line, x 6–31, y 14–18 |
| data chart | 6–95 | 20–98 | #dfe2e6 #d4331a | hairlines at y 23, 47 and 70, the axis at 93.5; red line x 7–51 with four black dots; one label over the last dot, x 31–52, y 85–90 |
First frame = last frame of beat 2. The eye reads the heading, falls through the empty chart and finds the red line on the floor.
### Depth
As beat 1. Only in word picture 10 there is depth: the word is 8 m wide, the lens 9 m before it, the sheet with the chart, 16 × 9 m, comes from 150 m away to 15.7 m.
### Ground
As beat 1. The word pictures bring their own ground, one flat colour each.
### Camera
As beat 1. In word picture 8 the lens goes round the letters by 27°, in number 10 it slides 3 m to the right.
### Light and air
As beat 1. Word pictures 8 to 10 have light, from the upper left; in number 8 the shadow is as long as the letters are high.
### Seconds
| s | What happens |
|---|---|
| .85–1.15 | The selection frame snaps round the headline: the first sign that somebody is there |
| 1.9–4.4 | The cursor deletes "Agenda", 12 letters a second, and types "This slide tells us very little.", 17 a second. The first laugh |
| 4.75–6 | The frame jumps round the bullets; its upper edge comes down and deletes line after line, .13 s apart |
| 5.6–7 | The frame flies to the end of the chart line and pulls it up out of the picture, from 92, 40 to 77, -18. The straight line bends: long flat, then steep |
| 6.9–7.35 | Axes and numbers fade, the bent line stays until 8.6 |
| 7.4–8.9 | The headline is deleted again, 34 letters a second, and typed new: "Start with bed 4." |
| 9.1–11 | Event: the tool takes the whole slide. Picture 1: white, a grey grid of 133 × 120 px drawn from the middle outwards, the sentence bold in 170 px at x 7–50, y 42–58. In by a diagonal wipe of .6 s |
| 11–12.35 | 2: light grey #f1f2f2, a red disc #e51e16 a third of the width at 72, 37, "Measure." in black, 400 px, letter by letter over it. In as a circle that grows from the place of the disc |
| 12.35–13.6 | 3: pale blue #cfe0ee, italic serif #0b2346, 560 px, between two double lines. In as nine blinds from the left |
| 13.6–14.7 | 4: yellow #ffd21f, black capitals from edge to edge whose widths swing by half, like a wave. In as nine stripes from above and below |
| 14.7–15.75 | 5: mint #8fe0b8, pixel letters that hop in 14 steps a second, blocks run along the lower edge. In as coarse pixels from the middle |
| 15.75–16.8 | 6: blue #2347d9, white typewriter letters in a wall of 19 lines of the same word. In as five turning rays. The selection frame is white here |
| 16.8–17.85 | 7: pink #ff9db8, ten rings of the word, neighbours turn against each other. In as a wave from the left |
| 17.85–19.1 | 8: orange #ff9d4a, thick block letters with a shadow. In as a hole in the middle of the rings |
| 19.1–20.6 | 9: liquid chrome letters, the ground blurred, blue #75a9d1 above, peach #d9a28d below. In as a circle from the upper right |
| 20.6–22.1 | 10: blue #b0c8e0, paper bits whirl in from all sides within 1.1 s and are the word |
| 22.1–23.6 | The word bursts towards the lens. From its middle one sheet comes, turns over and fills the picture: the data chart |
| from 23.6 | The picture stands, white and silent |
### Things
- headline: changes four times by typing, then grows into the word pictures and ends as the heading of the chart
- sheet: changes its colour with every word picture and is white again
- selection frame: enters by light, jumps to every new word in .34 s, leaves by light at 22 s
- bullets: leave by action, deleted
- line chart: leaves by action, pulled out of the picture
- template bar: leaves by the cut to word picture 1
- word pictures: enter by the cut at 9.1 s, leave by the cut
- paper bits: enter by action, leave by action past the lens
- data chart: enters by action, as one of the paper bits
### Words and sound
Heading of the chart x 6–69, y 7–12, 54 px. A click for every letter and every jump of the frame, a rising tone while the line bends, a pop for every word picture, each 5 % higher and louder, a boom from number 8 on, a shimmer when the chart stands.
### Not like this
Ten different words: a list. Cross-fades: every picture needs an edge that moves. Equal lengths: the rhythm goes from 1.9 down to 1.05 s and back up to 2.6 s. Posters without the frame: a screen saver. A presenter who talks over it.
### Hand-over
The white sheet with the red line on its floor, unchanged. The next scene takes hold of the end of this line.

## Single values

Read from the code. px of a picture 1920 px wide, y from the top, seconds of beat 3 unless a row says "since its start". The word has six letters and a full stop.

### The ten word pictures
| No. | Face, weight | Size, spacing | Place | Ground, letters, second colour | What moves, how fast |
|---|---|---|---|---|---|
| 1 | Geist 650 | 170, −.035 em | left edge 160, middle y 540 | #ffffff, #101216, grid #dfe3ea | 13 upright lines at x 160 + 133.3 · n grow from y 540 up and down, then 8 lying ones at y 120 + 120 · n from x 960 to both sides; .7 s each, .02 s apart. The sentence rises word by word out of an invisible line, .9 s |
| 2 | Geist 650 | 400, −.055 em | left edge 150, baseline 800 | #f1f2f2, #0c0d0f, disc #e51e16 | disc from beyond the upper right corner to 1390, 400 in .8 s; radius 310 ± 26 in 2.9 s, floats 14 up and down in 2.1 s; letters rise one by one in .8 s, in front of the disc |
| 3 | Newsreader italic 400 | 560, −.03 em | middle 960, 560 | #cfe0ee, #0b2346 for letters and lines | four lines x 120 to 1800 at y 130, 142, 946, 950, 8, 2, 2 and 8 high, drawn from the left in .6 s; letters swing up from 160 below, slanted, .06 s apart; then the slant sways by .06 in 2.1 s |
| 4 | Anton, capitals | 980, 0 | x 40 to 1880, middle 560 | #ffd21f, #15110a | letters are stretched, not set anew: width × (1 ± .55), then all fitted to 1840; one wave over 6 letters, .83 rounds a second; they come in turns from above and below in .5 s |
| 5 | a pixel face | 210 | middle 960, 540 | #8fe0b8, #0d3b2a, blocks #f6ffe8 | clock of 14 steps a second; a letter hops in four steps of 26 up to 104, 1.6 hops a second, each .12 of a hop after its neighbour. 60 blocks of 60 × 30 in rows at y 860 (pale), 920, 980 (dark), all to the right, 300, 600, 900 a second in jumps of 30 |
| 6 | JetBrains Mono 700 | wall 46 on lines of 59; word 330, −.04 em | middle 960, 540 | #2347d9, wall #9db4ff, word #ffffff | lines slide 160 a second, neighbours against each other, and jump back by 80 every half second; size ± 35 % and paleness .35 to .75 in a wave from the middle outwards, 810 long, 1,030 a second; hole of 110 above and below the middle, up to 640 at each side, soft over 60 |
| 7 | Unbounded 800 | 58 | rings round 960, 540 | #ff9db8, #6b0f2b and #fafaf0 ring by ring | radii 90, 185, 285, 390, 500, 612, 730, 850, 975, 1100 with 6, 15, 24, 33, 42, 52, 62, 72, 82, 92 letters, so one every 75; 1.5 rad/s inside to .42 outside, neighbours against each other; radius breathes by 5 % |
| 8 | Unbounded 800 | word 7.0 units wide, its capital 1.17 high | on the ground, middle of the frame | #ff9d49, tops #fffff8 to #e1d1ba, sides #772610 | see below |
| 9 | Unbounded 800 | the same word, 1 unit = 208 px, so 1,460 wide | middle 960, 540 | blurred sky, #7baed4 above, #dba48e below | see below |
| 10 | Unbounded 800 | the same word, 1 unit about 196 px | middle | #7395c4 below to #bfd7f1 above, a quarter less light in the corners | see below |

The page number has the colour of the letters. Nothing stands in the middle of the rings of number 7: the innermost one is 180 across, and the selection frame (1260 × 960) holds the four inner rings and cuts the others.

### Changes between them
Lengths of the change: .62, .62, .58, .51, .48, .48, .48, .58, .62, .62 s, slow at both ends (third power). p is the way from 0 to 1.

| To | Edge | Order |
|---|---|---|
| 1 | one straight edge, 32° off the upright, its top leaning to the left | from the lower left to the upper right |
| 2 | circle round 1382, 410 | grows to beyond all corners |
| 3 | nine lying strips of 120, each opens from its own middle line | the left end begins, the right end follows when p is .38: nine long points run to the right |
| 4 | nine upright strips of 213 | first, third … from below, the others from above; each starts .05 of the way after its left neighbour |
| 5 | squares of 60, hard, 32 × 18 | by distance from the middle plus a lot of up to a quarter of the height |
| 6 | five rays from the middle, 72° apart | each opens like a fan while all turn 29° |
| 7 | upright edge with two waves, 96 deep and 1.4 per height, 58 deep and 3.7 per height, sliding against each other | from the left |
| 8 | hole in the middle | grows; for a moment, at a quarter of the way, a ring of 85 runs 50 ahead of it |
| 9 | as 2 | |
| 10 | as 1 | |
| squares in beat 2 | ten by six, 192 × 180, each filled from left to right by an upright edge; nothing turns and nothing is behind them | 0–.55 s every other one, .55–1.1 s the rest |

### Number 8, letters with a body
| What | Value |
|---|---|
| height | .4 to 1.8 units in a wave that runs along the word, 7 long, once in 2.1 s; the tops slope with it, so every letter seems to stand at its own angle. They grow out of the ground in .55 s and overshoot by 9 % |
| lens | 32° high, from the lower left, always upright; it goes round by .38 rad/s and from 60 to 73° above the ground, 10.3 to 9.3 units away |
| sun | from the upper left, 43° above the ground, so a shadow is 1.1 times as long as the block is high |
| colours on the screen (measured) | ground #ff9d49, shadow #954e20, near the foot #7d4119, at its far end #ac5d29, sides #772610, lit tops #fffff8, tops that slope away #e1d1ba |

### Number 9, liquid metal
| Height the mirror looks at (−1 down, 1 up) | Sky in the mirror |
|---|---|
| below −.6 | peach #f7b39b |
| .1 | cream #fdefda |
| from .5 | light blue #9bc4eb |
| 1 | night blue #384b81 |
| .12, waving by .08 | one bright line, .04 thick in all |

Colours before the film curve (firm, exposure 1.1, glow .25 from 1). Between the rows they blend softly; slow clouds change the brightness by ± 25 %.

| What | Value |
|---|---|
| roundness | rises within 75 px of the outline like a quarter circle, flat after that |
| unrest | the outline wanders by up to 8 px (30 while it arrives, .9 s), the surface by about 5 |
| edge | the outermost 10 px are half see-through |
| dark behind it | the ground falls to about half right at the outline, with no gap, and is back after 100 px; the dark shape is moved 21 to the right, 29 down |

### Number 10, sheets
| What | Value |
|---|---|
| place | by lot over the area of the letters, right up to the outline; .5 units deep |
| size | 16 × 9 to 27 × 15 px |
| at rest | turned by up to 26° round each of its three axes, plus a swing of 29° to both sides round the upright one in 3.1 s; no dark sheets are chosen, the light makes them |
| light | sun from the upper left in front, warm white; shade blue, full from above, a tenth from below |
| lens | 32° high, 9.6 units away, comes 1.3 nearer |
| arriving, since its start | 0–1.1 s, from up to 20 units behind the word, on spirals of half a turn to a full one |
| bursting, since its start | first sheet leaves at 1.51, last one at 1.87, all are past the lens at 2.6 s; slow start (third power); they grow to three times their size |

| s since its start | Distance of the page with the chart | Height in the frame | Still to turn, three axes |
|---|---|---|---|
| 1.45 | 150 | 10 % | 126°, 298°, 138° |
| 1.9 | 120 | 13 % | 112°, 266°, 123° |
| 2.05 | 86 | 18 % | 94°, 222°, 102° |
| 2.2 | 45 | 35 % | 63°, 149°, 69° |
| 2.35 | 22 | 70 % | 32°, 76°, 35° |
| 2.5 | 16.7 | 94 % | 14°, 32°, 15° |
| 2.65 | 15.8 | 100 % | 4°, 10°, 4° |

### The selection frame
| When | Box: x, y, width, height |
|---|---|
| headline | text plus 24 at both sides, y 92 to 208 |
| bullets | 126, 272, 660, 548; while deleting, the upper edge comes down |
| end of the line | 68 × 68 round it |
| pictures 1 to 5 | 136, 436, 830, 206 · 128, 500, 1190, 330 · 230, 290, 1460, 560 · 40, 130, 1840, 850 · 200, 400, 1520, 290 |
| pictures 6 to 10 | 330, 360, 1260, 330 · 330, 60, 1260, 960 · 200, 200, 1520, 680 · 220, 330, 1480, 420 · 260, 340, 1400, 400 |

The boxes of the pictures are set by hand for this word, not measured. From box to box .34 s with 5 % too far; breathing 3 px to each side, once in .9 s. When it appears, the box has its full size and only line and handles grow, 13 % too far. It fades in number 10 from 1.17 to 1.56 s after its start.

### Typing, line, charts
| What | Value |
|---|---|
| typing in the original | deleted 1.9–2.4, typed 2.5–3.55, deleted 7.4–7.95, typed 8–8.65 s; 6, 18, 18 and 13 letters. With longer words keep the seconds |
| cursor | 4 × 76 from y 112, 5 behind the text; stands until 4 s, then blinks, .7 s a round, on for 63 % |
| bending line | 6.15 to 7 s, slow at both ends: a blend from the straight line to one that grows as e^(6x), while its right end goes from 1760, 430 to 1480, −190 |
| dull chart | hairlines #cfcfcf from x 1140 to 1760, every 66; 0 to 100 at their left, six years under them, 20 px, #595959; title 30 px, #404040; legend at the lower middle |
| last chart | hairlines #dfe2e6, 1.5 high, y 253, 505, 758; axis #b4bac2, 2 high, y 1010, ticks 9. The scale stands left on the hairlines, 13 above them, 31 px; years centred under the ticks, 28 px, both #7d848e. Heading Unbounded 300, 54 px, #15181d. Source line 33 px. One label 48 px, ends 14 right of the last dot, 36 above it |
