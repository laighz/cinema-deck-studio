# calendar

Script of a scene that exists, written from its film, its measurement and its code. For study and for the rebuild test, never for a deck. The words on screen are stand-ins with the length and the line breaks of the film.

**Claim:** A calendar gives every day the same square; drawn by what happens in them, the days of spring turn to lint and a single day in July does not fit on the wall any more.
**Style:** Photograph of printed matter: white paper, black type, one red. Raking light, real shadows, fine grain, no haze. Words are printed on the paper, never laid over it.
**Place:** A wall covered with red felt, a year planner of paper pinned to it, daylight from a tall window at the upper left, whose bars lie on the paper as soft shadows.
**Units:** 1 unit is about 3 cm, read from the staples and a sheet 60 cm wide (the code gives no metres). x to the right, y up, z towards the lens, 0, 0, 0 is the middle of the picture on the sheet.

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| sheet | 0, -5.5, 0 | 19.2 × 8.5 × 0.3 | in beat 1. Its lower corners stand off the wall, right 0.8, left 0.45. From beat 2 on it is many times larger than the picture |
| title strip | 0, 2.96, 0.07 | 19.2 × 2.44 × 0.05 | top strip of the planner, covers the upper edge of the sheet; from beat 2 on it stands 0.62 in front of the wall |
| big day | 0.2 to 5.75, 0.6 to -0.1, 0 to 0.5 | 0.65 × 0.53, then 4.0 × 2.5 | 1 July. First a square like all others, from second 6 of beat 2 at the second place, turned by -8° |
| small day | -3.7 to -6.55, -1.5 to -3.1, 0 | 0.65 × 0.53, then 0.73 × 0.54 | 12 April. It hardly changes its size, only its place, and turns by -39° |
| middle of the fan | -8.5 to -8.4, -0.75, 0.2 | 0.7 | the point around which the sheet is bent; the first of January lies 0.7 beside it |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| sheet | solid, thin paper that swells | mesh with its own vertex and pixel shader (`kit.shader`): places from a table, digits from a distance field, so they stay sharp at every size: a plain sans, medium weight, #121214; the year and the captions in the display face, light | 1; 27 columns of two weeks × 14 rows of weekdays, 365 days; hairlines between days, a thick stepped line between months; digits at the upper left, name of the month beside every "1"; Sundays red; every second month 5 % darker; a printer's colour bar and register marks at the foot | The hero, a thing everybody can read and whose rule everybody knows: all days are equal. Only because this rule stands first, its breaking is seen without an axis. The area of a day is its number, so the sheet is an honest chart | stays |
| title strip | flat, stiff strip of paper | `kit.print` on a grid of 60 × 6, a black cloth edge below, four staples with a highlight | 1; 19.2 × 2.44; year 176 px, caption 68 to 70 px of 1080 | Carries year and caption as print, so type, light and shadow belong together. It keeps its size while everything under it grows: the measure for the change. Its shadow on the sheet shows how far it stands off | leaves by action in beat 4: it flies up, towards the lens |
| wall | flat, felt | plane with a fibre texture (`kit.material` "fabric"), pure red | 1; 80 × 50 units, 0.2 behind the sheet, 1.9 behind it in beat 4 | The one colour. It is seen only where the sheet ends, so it shows its outline: a frame, a fan, four corners | stays |
| big day | solid, a cell of the sheet | part of the sheet, a mesh of 48 × 40 for this one cell; its 24 hours and their minutes appear in finer print as it grows | 1; 5 % of the width, then 23 %, then 85 % | The proof and the goal. Everybody finds it in beat 1 as one of 365, in beat 3 it is framed, in beat 4 it opens and becomes the ground for the last sentence | stays |
| small day | solid, a cell of the sheet | part of the sheet | 1; 4 to 5 % of the width | The first station of the reading in beat 3. Without it the big day has no neighbour to be compared with: same paper, same digits, one 25th of the area | leaves by action in beat 4: it is squeezed into the margin |
| window shadow | light | pattern of the light (`pattern: { kind: 'window' }`), bars at right angles, turned by 20° | a grid of 8.4 × 6.2 units, bars 0.5 wide with soft edges; takes 22 to 44 % of the light | Shows that the paper lies in a room and that its surface is bent: straight on the flat sheet, curved on the swollen day. Without it large white areas are empty | stays |
| selection frame | light | thin frame with eight round handles and a ninth on a stalk, drawn per pixel on the glass (`kit.shader`; `kit.frame` has crop marks only) | 1; line 3 px, handles 9 px in radius, blue on white | The finger that points. It jumps from the small to the big day and turns while it jumps, so the eye makes the comparison that the scene is about | leaves by light in beat 4 |
| label strips | flat, cut paper | `kit.note`: warm white strip with fibres and a hard and a soft shadow, 0.3 to 0.5° askew | 3; 78, 100 and 120 px high | Labels as things on the sheet. Dark type directly on the grid could not be read between digits and rules | leave by action in beat 4 |
| year prints | flat, ink on the paper of the big day | drawn by the shader of the sheet: whole planners of 365 dots in the cells of the hours | up to 17, each 0.5 to 2 years in one hour; a print runs from left to right in 3 s, then the next one over it | Show how much fits: whole years in an hour. Fine as they are, they are read as texture first and as calendars second, so they do not fight the caption | stays |

## Life

**Here:** A printer and a gardener have left their traces: the pinned year planner, printed with 365 days, still sways in the daylight from a window.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | sheet | the lower corners sway by 0.1 units | 1 |
| middle | window shadow | wanders over the paper while the picture stands | 1 |
| middle | sheet | the cushions breathe by a third in 3.7 s and slits open in the perforation | 2 |
| front | selection frame | breathes by 2 px while the picture stands | 3 |
| middle | year prints | run from left to right in 3 s, one over the other, for ever | 4 |
| middle | window shadow | wanders faster than before, like a day that passes | 4 |

Empty, beat 1, back: the back is the red felt wall, seen only as a border around the sheet.

Empty, beat 2, front and back: in front is the stiff printed title strip, behind the sheet only the flat felt wall.

Empty, beat 3, middle and back: the printed sheet and the felt wall stand, the frame breathes so the picture does not freeze.

Empty, beat 4, front and back: the day is a stage seen straight, nothing stands before it, behind it only felt wall.

## Counts as a fault
- Beat 1, big day: it is marked or larger than its neighbours in the first picture.
- Beat 2, sheet: two days overlap, or a gap opens between them while they grow.
- Beat 3, label strips: a strip runs over the edge of its day or covers another one.
- All beats, window shadow: it stays as sharp and as large as before when the lens comes near.

## Beat 1 · 3.5 s · "One square for each day."
### Says
This is the year as everybody knows it. 365 squares, all of one size, a printer has made it so. Nothing is claimed yet, the audience only recognises the thing.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| sheet | 1–99 | 23–99 | #ece7e2 #d3d1ce | slightly wider at the foot, the camera looks up a little; digits 1.4 % high |
| title strip | 3–97 | 3–25 | #dddbd7 #67635f | year at x 7–34, y 5–18; cloth edge #1a1919 at y 24 |
| wall | 0–100 | 0–100 | #c54039 #7c1611 | only a border of 2 to 4 % is seen |
| big day | 49–53 | 42–47 | #ece7e2 | the middle of the picture, not marked |
| window shadow | 0–100 | 0–100 | #bbb6b2 | three soft bars from the upper left to the lower right |
The first frame is the same picture without the caption. The eye reads the year, then the sentence, then looks for a day of its own.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 24.1 units | 90–99 | the lower right corner of the sheet, it stands off the wall |
| Hero | 24.8 units | 3–99 | title strip, 0.07 in front of the sheet; sheet |
| Back | 25.1 units | 0–100 | wall |
The whole scene is 1 unit deep. The depth comes from the light: shadow under the corners, under the title strip, in the fibres.
### Ground
There is none, the wall is the ground: red felt with fibres 0.1 to 0.5 units long, cloudy in larger patches, darker at the edges of the picture.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -1.4, -0.97, 24.9 | 0, 0, 0 | 26° |
| 3.5 | -1.07, -0.96, 24.9 | 0, 0, 0 | 26° |
A long lens straight in front of the sheet, a little from the lower left. It only drifts: half a unit in 7 s.
### Light and air
One light, daylight from the upper left, 28° above the plane of the paper: it rakes, so every fibre, fold and corner throws a shadow to the lower right. Fill: cool white from everywhere, 40 % as strong. No air, no glow. Lightest #f0efeb (sheet), darkest #0a0909 (year). Paper #ece7e2, wall #c54039, red digits #d2645a. Colours stay as they are, no film curve, contrast 1.06, grain 0.022, corners 16 % darker.
### Seconds
| s | What happens |
|---|---|
| 0–1 | Event: the paper has just hit the wall. The print spreads from the middle outwards, a ring of dust runs off, the sheet shakes and comes to rest |
| 0.5–2.1 | The caption rises word by word out of the line, like print |
| from 2.1 | The picture stands; the lower corners sway by 0.1 units, the window shadow wanders |
### Things
- sheet, title strip, wall, big day, small day, window shadow: stay
### Words and sound
Year "2026" and caption on the title strip: year 176 px at x 7–34, caption 70 px, one line, at x 35–83, y 7–15, both in a wide sans, ink #121214. At the lower right a running number in typewriter type, x 86–98. 0 s: the slap of paper on a wall.
### Not like this
A calendar as an app window with rounded cells. A page that flips. The big day marked from the start: the audience must not know yet which one it will be.
### Hand-over
The whole sheet. Only the sentence changes.

## Beat 2 · 6 s · "Give each day room / for all the work it brings."
### Says
Now every day gets the area it needs. The sheet stays one piece, no day is lost and none is torn out: January to March shrink to lint, June swells, July does not fit into the picture.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| sheet | 0–100 | 13–100 | #f6f5f1 #72716f | a fan: rows are rays, months are rings around (4, 58) |
| title strip | 0–99 | 0–22 | #dcdad7 #5c5a59 | as before, 2 % larger |
| wall | 0–22 | 13–67 | #bb261e #70110d | a triangle at the upper left |
| big day | 68–90 | 32–62 | #f1efec #8d8b88 | 391 × 238 px of 1080, "1" 65 px high |
| small day | 14–19 | 74–83 | #e3e1db | 71 × 52 px |
The eye follows the rings from the crumpled point at the left to the big squares at the right.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 23.4 units | 0–22 | title strip, now 0.62 in front of the wall, its shadow falls 0.6 units deep onto the sheet |
| Hero | 23.6 to 24.2 units | 13–100 | sheet: large days are cushions up to 0.5 high, with dark valleys between them; around the middle of the fan the paper is crumpled by 0.2 |
| Back | 24.4 units | 13–67 | wall |
### Ground
As beat 1.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -1.01, -0.99, 24.9 | 0, 0, 0 | 26° |
| 3 | -0.94, -0.95, 24.6 | 0, 0, 0 | 26° |
| 6 | -0.85, -0.64, 24.2 | 0, 0, 0 | 26° |
It goes 3 % closer, no more. The sheet moves, the lens does not.
### Light and air
As beat 1.
### Seconds
| s | What happens |
|---|---|
| 0–0.8 | The old caption leaves word by word |
| 0.3–6 | Event: the days take their new size, slowly at first (5 % at 1.5 s), half at 3.7 s, all of it at 6 s. The sheet slides out to the right under the title strip, its rows spread into rays 11.6° apart, the red wall opens at the upper left |
| 0.7–2.4 | The new caption rises in two lines, the year stays |
| 1–6 | The title strip comes forward by 0.55 units and the sheet passes below it; cells larger than one unit swell |
| from 6 | The picture stands; the cushions breathe by a third in 3.7 s, slits open in the perforation between the large days |
### Things
- sheet: changes, every day gets the area of its number: 1 January 12 × 12 px, 12 April 71 × 52, 1 June 206 × 130, 1 July 391 × 238
- title strip: moves towards the lens
- big day: changes, it grows to 37 times its area
- small day: moves to the lower left and turns
- wall, window shadow: stay
### Words and sound
Caption on the title strip, 68 px, two lines, at x 35–84, y 2–17. The running number gets a paper strip of its own, x 86–98, y 93–98. 0.3 s: paper rustles. 2.7 s: a creak, as if something was stretched. A low tone rises with the change.
### Not like this
Bars over the months. Cells that are scaled one by one, so that they overlap or leave gaps: the sheet has to stay one sheet, every edge shared by two days. A lens that flies into the calendar: then the days are not larger, only nearer.
### Hand-over
Everything. The caption stays through beat 3.

## Beat 3 · 6 s
### Says
Two dates to hold on to. On a small day something begins, on the big day it is all there. Between them lie 80 days and twenty-five times the area.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| sheet | 0–100 | 13–100 | #faf9f5 #858484 | as before |
| title strip | 0–100 | 0–22 | #dcdad7 #585755 | |
| wall | 0–22 | 13–63 | #c02c24 #71120e | |
| small day | 13–18 | 74–84 | #e3e1db | framed from 0.7 to 2.6 s |
| big day | 68–91 | 32–63 | #fefefb #8d8c89 | |
| selection frame | 68–94 | 29–69 | #2b5cff #ffffff | 10 px outside the day, turned by -8° |
| label strips | 3–94 | 67–97 | #f8f7f2 #cccac7 | three: x 20–76, y 78–85; x 55–94, y 67–76; x 3–50, y 87–97 |
The eye goes to the small day, reads right, is pulled up to the big day, reads below it.
### Depth
As beat 2.
### Ground
As beat 1.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -0.96, -0.68, 24.3 | 0, 0, 0 | 26° |
| 6 | -1.29, -0.78, 23.7 | 0, 0, 0 | 26° |
A creep of 0.5 units. Nobody sees it, the picture only does not freeze.
### Light and air
As beat 1.
### Seconds
| s | What happens |
|---|---|
| 0.2–0.7 | The selection frame closes around the small day, turned as the day is |
| 0.6–2 | A strip slides out of it to the right, its words rise one by one |
| 2.6–3.2 | Event: the frame jumps to the big day, turns and grows five times as large, goes a little too far and springs back |
| 3–4.2 | The second strip slides out below the frame, larger type |
| 4–5.2 | The third strip with the source slides out at the lower left |
| from 5.2 | The picture stands; the frame breathes by 2 px |
### Things
- selection frame: enters by light at the small day, moves to the big day
- label strips: enter by action, each slides out from its left end
- sheet, title strip, wall, small day, big day, window shadow: stay
### Words and sound
Label "12 April: the first warm night, all beans go outside", 44 px. Label "1 July: harvest of a year", 60 px, right-aligned to the frame. Source, 34 px, two lines: "One example year, fictional garden log, March 2026. / Other years start up to a month later." All on strips, ink #121214, between x 3–94, y 67–97. 0.2 s: a click. 2.8 s: a snap.
### Not like this
Arrows and callouts with thin leader lines. Both days framed at once: then nothing happens. Labels without paper below them.
### Hand-over
The big day. Its frame goes, its print stays.

## Beat 4 · 6 s · "Then one day is a season."
### Says
The big day goes on growing until it is the picture. Inside it lie hours, inside the hours minutes, and then whole years are printed into single hours.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| big day | 7–93 | 9–91 | #fffffc #8e8b85 | a cushion, bright at the upper left; six by four hours in hairlines |
| sheet | 0–100 | 1–100 | #d5cec2 #8f857c | the other 364 days, pressed into a margin of 7 % like the edge of a pile |
| wall | 0–100 | 0–100 | #e0261a #991e17 | only the four corners |
| year prints | 8–91 | 17–90 | #cbbaae #eadbce | in the first, second and fourth row of the hours |
| window shadow | 0–100 | 0–100 | #c0b9ae | bars that bend over the cushion |
The eye sees the "1" at the upper left, then the sentence in the free third row, then finds the calendars in the hours.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Hero | 21.3 to 23.9 units | 9–91 | big day, its middle 2.4 higher than its edge |
| Middle | 23.9 to 25 units | 1–100 | the pressed days, falling back by 1.2 |
| Back | 25.8 units | 0–100 | wall |
### Ground
As beat 1.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -1.29, -0.77, 23.6 | 0, 0, 0 | 26° |
| 3 | -0.42, -0.25, 23.7 | 0, 0, 0 | 26° |
| 4.5 | 0, 0, 23.8 | 0, 0, 0 | 26° |
| 6 | 0, 0, 23.9 | 0, 0, 0 | 26° |
It slides 1.5 units to the exact middle: from now on the day is a stage, seen straight.
### Light and air
The same light from the upper left, a little flatter, and it turns warm: paper #fffffc at the upper left, #a49e95 at the lower edge. The window shadow doubles to 44 % and wanders faster, like a day that passes. Corners are no longer darkened. Lightest #fffffc, darkest #1c1a18 (valleys between the pressed days).
### Seconds
| s | What happens |
|---|---|
| 0–0.7 | Words leave, the strips slide back into their left ends, the selection frame fades |
| 0.2–3 | The title strip flies up and towards the lens |
| 1.2–4.3 | Event: the big day opens to 85 % of the width; its rows and columns grow first, so for a second it stands in a cross of stretched days; all others are pressed to the margin, fastest at 2.7 s |
| 2.6–6 | A first year is printed into the cell of ten o'clock, others follow, 1 to 6 s later |
| 3.2–4.4 | The lines of the third row of hours fade: an empty band for the words |
| 3.6–5.2 | The caption rises word by word, at 4.8 the small line below it |
| from 5.6 | The picture stands; prints go on for ever, the light wanders |
### Things
- big day: changes, it opens to the size of the picture
- sheet: changes, it is pressed into the margin
- small day: leaves by action, pressed into the margin
- title strip, label strips: leave by action
- selection frame: leaves by light, it fades
- wall: moves back by 1.75 units
- year prints: enter by action
- window shadow: stays
### Words and sound
Caption at x 20–81, y 56–64, 84 px, centred, ink #121214, printed on the paper of the big day. Below it "illustration", 28 px, at y 68. 0.5 s: a long rising tone. The low tone rises to its highest point.
### Not like this
A zoom of the lens into the cell, with the neighbours leaving the picture: they have to stay as a margin, otherwise it is any white page. A new white slide with the sentence. Years that count up as a number.
### Hand-over
The big day is a window: its print fades, its paper turns dark, and the next scene appears inside its four edges, which run to the corners of the picture in 2.8 s.

## Single values

From the code, for this one picture. How it is built stands in the skill (`references/built/calendar.md`).

**Growth.** The curve goes through these points (day of the year, area against the first day of the curve), smooth between them in the logarithm:

| Day | Date | Area | Growth per day |
|---|---|---|---|
| 0 | 1 January | 1.7 | 2.65 % |
| 45 | 15 February | 6 | 3.05 % |
| 101 | 12 April | 40 | 3.7 % |
| 181 | 1 July | 1,000 | 4.15 % |

So 1 July has 25 times the area of 12 April. Our measurement agrees (391 × 238 px against 71 × 52); "seventeen times" in the first version of this script was wrong.

**Sheet.** 27 columns of 14 days, a flat cell .653 × .53. The rows lean by one 14th of a column, so the last day of a column stands at the height of the first of the next: one long line of days. In the fan the big day lies 14.2 units from the centre, the centre at -8.5, .75.

**The big day in percent of its height (width = 1.23 × height when flat, 1.6 in the fan).** Digit: 12.5 high, 4.5 from the corner. Month: 3.4 high, right beside the digit. Hours: 6 × 4, their numbers 8.5 % of an hour high, set 8 % from its corner; the third row stays empty for the caption. Whole years: 90 × 74 % of an hour, 5 from the left, 20 from the top; the first at 2.6 s of beat 4 in the fifth hour of the second row, the others .9 to 6.1 s later, each new print 6.5 to 9 s after the last.

**Lamp.** Direction -.74, .56, .50, in the last beat .37 instead of .50; it wanders by .12 to the side in 23 s.
