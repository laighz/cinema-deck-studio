# How questions is built

Read in the code unless a line says seen (in the film) or measured. Units: 1920 × 1080.

**The trick:** the plainest slide of the evening, drawn with total discipline, and one single wrong thing at the end: the whole slide tilts by one degree and shows that it was an object all along. The rest is timing: who types, how fast, and how long nothing happens.

## Drawing order

| Step | What | Size of its picture | Hands on |
|---|---|---|---|
| 1 | white sheet with the two bars at the bottom | full, straight to the screen while it stands upright | – |
| 2 | title, typed line, cursor, page number | on top | – |
| 3 | from the tilt on: 1 and 2 go into a picture of their own first | full | a sheet |
| 4 | this sheet, turned and shrunk, over a dark ground with a soft shadow | full | screen |
| 5 | selection frame, on top of everything, turned with the sheet | full | screen |

No glow, curve, corners or grain. The white is exactly #ffffff; the last copy leaves pure white alone, so not even its dither touches it.

## Surfaces

**The sheet.** White, 100 % of the frame until the tilt. System sans, black, 96 units, middle of the line at 39 % of the height. A second line of 60 at 55 %. Below: 56 % of nothing. Bar of 22 in a tired blue, 3 of gap, a pale line of 5. Page number 20 in grey, "1": the last slide has the number of the first.

**The dark ground.** Blue-black (.12, .125, .14), not black. Seen as a wedge of 0 to 3 % at the edges. Its only job is to turn white into paper.

**The edge between them.** One pixel, covered by share, so the slight slope has no steps. That matters more here than anywhere else: a line one degree off horizontal is the hardest test for smoothing. The turned sheet is read once per pixel from a picture of the same size, so its letters get a trace softer (suspected); a rebuild avoided that with a picture of double size and four readings per pixel. The shadow lies 8 units to the right and down, 35 wide, and takes at most 60 % of the ground's brightness: 56 % beside the right and lower edge, 21 % beside the left and upper one.

**The selection frame.** Blue, 2.4 thick, eight white handles of 9 radius, a ninth on a stalk. At the end 1.55 times thicker and without the stalk: at that size the thin line would look lost.

## Bodies and copies

None. One sheet, two lines of type, one tool.

## Light and air

None until the tilt, then the one shadow. The scene before was all sky and distance; this contrast does half of the work.

## Lens and time

No lens. A table of moments:

| Beat | Seconds | What |
|---|---|---|
| 1 | whole | nothing. It stands until the speaker goes on |
| 2 | .5–.8 | the frame appears around *nothing* (at least 320 × 112). The box has its full size at once; line and handles grow, 13 % too far |
| 2 | .8–1.5 | the cursor blinks in the empty frame: somebody hesitates |
| 2 | 1.5–2.7 | 9 letters a second, the first at 1.6 |
| 3 | 0–.5 | deleted, 22 a second |
| 3 | .5–1.5 | blinks. The longest pause of the scene |
| 3 | 1.5–3.05 | 11 letters a second, a little more certain |
| 3 | 3.05–4.05 | nothing |
| 3 | 4.05–6.45 | the frame lets go of the line and opens to 26 inside the edge of the slide, stalk gone at once. Fourth power in and out: seen from 4.6 s on, fastest at 5.25 |
| 3 | 7.25–9.45 | the slide turns by 1° and shrinks by 3.5 %, on the same curve; seen from 7.7 s on |
| 3 | then | breathing: frame 4 units, angle ±.03° |

The cursor is a bar of 3.5 × 62, 6 behind the last letter, hard on and off, on for 60 % of a second. It runs on the clock of the scene and does not care about the keys. The frame keeps 30 free at each side of the text and jumps with every letter; the cursor stands inside these 30. The line stays centred while it is typed, so it grows to both sides; that is what a real program does.

The frame is ahead of the event each time: it shows where something will happen, waits, and then it happens.

## Sound

A room with a mains hum, as at the start of the talk. A key per letter, never the same twice. The frame's two notes an octave lower than before. When the frame has nearly reached the edge a very low pulse, and as soon as the tilt can be seen the creak of a board. From second 5 of the beat on quiet glass tones, and the hum sinks to under half. So the last thing one hears is the talk's own sound returning, not silence.

## What it costs, and how it stays cheap

Two flat rectangles and four words. The extra picture exists only from the tilt on.

## Take away and look

Beat 3 at 13 s.

| Switched off | What happened | Carries? |
|---|---|---|
| the shrinking by 3.5 % | the sheet fills the frame, only two thin dark slivers are left above and at the side. It reads as a badly hung projector | yes, most of all |
| one degree, five instead | corners and bar leave the frame, the type looks like a stunt | yes: the small number is the idea |
| the blue-black ground, pure black instead | the sheet is cut out of nothing, as if the beamer had no picture there. With .12 there is a place behind it | yes |
| the shadow | hardly seen at full size, only a trace of air at the right edge is gone | little |
| handles and thickness of the frame (a hairline was left) | a border, no longer a tool that holds the slide | half |

Seen on the way: the page number does not turn with the sheet, and the frame runs through it. Nobody in a room will notice, but a rebuild should put the number on the sheet.

## Techniques to take over

**1. One wrong degree.**

- *When:* "The end just stops" or "the closing slide needs an effect".
- *How:* 1. Keep everything upright and exact for the whole scene. 2. At the end turn the entire picture by one degree. 3. Shrink it by 3.5 %, so its corners come into view. 4. A dark, not black, ground behind. 5. A thin shadow to the lower right. 6. 2.2 s, fourth power in and out, then stop. 7. Something straight along the edge (bar, frame) shows the angle.
- *Without it:* a white slide. With five degrees: a joke.
- *Kit:* half of it: `kit.flat` can lay a sheet tilted in a darker one, but this has to be the finished frame including the words. The world `page` ends with a bent paper sheet, a richer and louder end.

**2. Pauses are the script.**

- *When:* "The typing effect looks like a typing effect."
- *How:* 1. Cursor first, alone, for .7 s. 2. 9 to 11 letters a second; deleting twice as fast. 3. After a deletion a whole second of nothing. 4. The second line a little faster than the first. 5. A second of nothing after the last letter. 6. One key sound per letter, each different.
- *Without it:* text that appears.
- *Kit:* `label.set()` types; the table of pauses is missing.

**3. The tool goes first.**

- *When:* "Things change and I do not see it in time."
- *How:* 1. Mark the place .3 to 1 s before anything happens there. 2. The mark may stand around an empty place. 3. It grows with the content, letter by letter and without a glide, with fixed air (24 to 30 at the sides). 4. To make the ground itself the subject, let the mark open from the word to the whole slide in 2.4 s. 5. Scale line and handles with it by half.
- *Without it:* the tilt looks like a fault of the projector.
- *Kit:* `kit.frame` marks a thing in a 3D world; around flat type and around the whole slide: missing.

**4. Real white.**

- *When:* "The white slide looks grey and dirty after the film scenes."
- *How:* 1. Skip the whole grade: no curve, no corners, no grain. 2. Check a pixel: 255, 255, 255. 3. Let a single tired colour mark the edge. 4. Put the brightest scene right after the deepest one.
- *Without it:* a bright grey that looks like bad paper.
- *Kit:* `kit.flat` keeps its colours, but has paper tooth by default: set `paper` to 0, and take pure white as the field.

**5. Plain, but set.**

- *When:* "A plain slide looks unfinished."
- *How:* 1. Two sizes only, 1.6 to 1 (96 and 60). 2. Title above the middle, at 39 %. 3. 16 % of the height between the lines' middles. 4. More than half stays empty *below*, where the event comes. 5. One colour, one bar, one number.
- *Without it:* centred text in the centre: a notice.
- *Kit:* `F.print` does it; nothing asks for the empty half.
