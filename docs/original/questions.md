# questions

Script of a scene that exists, written from its film, its measurement and its code. For study and for the rebuild test, never for a deck. The words on screen are stand-ins with the length and the line breaks of the film.

**Claim:** The talk seems to be over, then the closing slide itself puts the question that matters, and it puts it to the room.
**Style:** The plainest office slide there is: white, black Arial, centred, a blue bar at the bottom. No paper, no grain, no light. Only the blue selection frame comes from the talk.
**Place:** A presentation program in full screen. All of it happens on one white slide, and at the very end one sees that something dark lies behind it.
**Units:** Percent of the frame, x from the left, y from the top; 1 percent is 19.2 px in x and 10.8 px in y.

## Plan
| Thing | x, y | Size | Note |
|---|---|---|---|
| slide | 50, 50 | 100 × 100, at the end 96.5 × 96.5 | then turned clockwise by 1° |
| title line | 50, 39 | 34 × 9 | middle of the line |
| typed line | 50, 55 | 14 × 6, then 27 × 6 | middle of the line |
| selection frame | 50, 55, at the end 50, 50 | 18 × 10, then 30 × 10, then 94 × 92 | |
| blue bar | 50, 99 | 100 × 2 | |
| page number | 96, 95 | 1 × 2 | |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| slide | flat, a page of a presentation program | `kit.flat`: a white `F.shader` sheet. For the end the finished picture goes through one more pass that turns and shrinks it, or a dark sheet carries it in a `slot` with `tilt` | 1; pure white; at the end a soft shadow, 3 % of the height wide | The hero, because it is the dullest picture of the talk. After twelve rich scenes nobody expects anything from it, and only so the typing is a surprise. The talk began on the same template, so it closes the ring | stays |
| title line | flat, type | `F.print`, Arial regular, black | 1 line, 96 px | The line that ends every talk. It sends the room into its routine. Without it the typed line answers nothing | stays |
| typed line | flat, type | `F.print` with `label.set()`, one letter more or less each time; Arial, regular, black | 60 px; 11 letters, then 17 | Somebody types, live, and nobody stands at a keyboard. 9 letters a second is a quick hand, not a machine. If the line fades in it is a subtitle and the scene is dead | stays |
| cursor | flat, a printed line | a black bar behind the last letter | 1; 3.5 × 62 px, 6 px behind the text; one blink a second, on for 0.6 s | It waits: 0.8 s before the first letter, 1.1 s between the two lines. These two pauses are the suspense of the scene. After the last word it says that the slide is still listening | stays |
| selection frame | light | drawn per pixel on top of everything (`kit.shader`; `kit.frame` has crop marks only) | 1; blue line 2.4 px, eight round white handles 9 px in radius, a ninth on a stalk; both 1.55 times thicker at the end | The tool with which the talk picked things in its pictures. Now it picks the slide, so the ground on which all took place is one more thing that can be moved. Without it the tilt looks like a fault of the projector | stays |
| blue bar | flat, a printed bar | a block of `F.poster` | 1; 22 px high, a pale line of 5 px above it | The sign of the template and the only colour. It runs along the edge of the frame, so it shows the one degree better than any word | stays |
| page number | flat, a number | `F.print`, grey Arial | 1; "1", 20 px | The last slide has the number of the first one. A small joke for whoever looks | stays |
| dark ground | flat, a colour field | a dark sheet below the slide | 1; seen as a strip of 0 to 3 % | It is seen for the last seconds only and turns the white of the frame into a page that lies there | stays |

## Life

**Here:** Somebody types on the slide and nobody stands at a keyboard; the cursor waits and says that the slide is still listening.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| middle | cursor | blinks once a second, on for 0.6 s | 2, 3 |
| front | selection frame | breathes by 4 px while the room talks | 3 |
| middle | slide | the angle breathes by 0.03° while the picture stands | 3 |

Empty, beat 1: the closing slide is the plainest there is, nothing happens and everybody takes it for the end.

## Counts as a fault
- Beat 1, slide: a colour, a picture or a font on it is better than the template.
- Beat 2, cursor: it stands still while the line is being typed, or it stands apart from the last letter.
- Beat 3, slide: it is turned so far that the turn reads as an effect and not as a slip.

## Beat 1 · 0.6 s · "Your questions?"
### Says
It is over: this is the slide on which every talk ends. The room lets go, and that is exactly what the scene wants.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| slide | 0–100 | 0–100 | #ffffff | first and last frame are the same |
| title line | 33–67 | 35–44 | #000000 | |
| blue bar | 0–100 | 98–100 | #3f6fb5 #a9c0e2 | |
| page number | 96–97 | 94–96 | #7f7f7f | |
The title stands above the middle, 56 % of the frame below it stay empty. That is where the next beat happens. The eye reads one line, there is nothing else.

### Depth
None, on purpose: no shadow, no grain, no darker corners, nothing that reminds of the scenes before. The eye finds one line of type and nothing else to look at.
### Ground
The blue bar at the lower edge, y 98 to 100. The page ends there and nothing stands on it.
### Camera
Stands still. The slide has grown out of a small page in the last picture before (2.8 s) and fills the frame from edge to edge.
### Light and air
No light in the picture. Pure white #ffffff lies over the whole frame, black type #000000 on it, so after the dark scenes the light comes from the wall itself and the room sees its own faces.
### Seconds
| s | What happens |
|---|---|
| 0–0.6 | Event: nothing happens, and it lasts as long as the presenter wants. Everybody takes it for the end |
| from 0 | The picture stands |
### Things
- slide, title line, blue bar, page number: stay
### Words and sound
Title at x 33–67, y 35–44, Arial 96 px, black, centred. The music is gone. What remains is the noise of a room and a faint hum of 100 Hz like that of a projector.
### Not like this
A closing slide with thanks, a logo and an address. Or a well designed one: if it has style, nobody believes that it is over.
### Hand-over
The empty white below the title.

## Beat 2 · 4 s · "Here's one."
### Says
The slide has a question of its own. Somebody types on it, and it is not the person who speaks.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| slide | 0–100 | 0–100 | #ffffff | |
| title line | 33–67 | 35–44 | #000000 | |
| typed line | 43–57 | 52–58 | #000000 | 11 letters, the cursor behind the last one |
| selection frame | 41–59 | 49–60 | #2b5cff #ffffff | stalk up to y 46 |
| blue bar | 0–100 | 98–100 | #3f6fb5 #a9c0e2 | |

The eye follows the letters as they are typed.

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
| 0–0.5 | Nothing |
| 0.5–0.8 | The selection frame springs up below the title around nothing, 17 % wide |
| 0.8–1.6 | In the empty frame the cursor blinks |
| 1.6–2.7 | Event: the line is typed, 9 letters a second. With the last two letters the frame gets wider |
| from 2.7 | The picture stands, the cursor blinks |
### Things
- slide, title line, blue bar, page number: stay
- selection frame: enters by action, it springs open
- cursor, typed line: enter by action, typed by nobody
### Words and sound
Typed line at x 43–57, y 52–58, Arial 60 px, black, centred: it grows to both sides. 0.55 s: a click with the frame. From 1.6 s one key stroke per letter, otherwise the hum alone.
### Not like this
The line comes in as a whole, or in typewriter type, or somebody reads it out. The speaker is silent and looks at the screen like everybody else.
### Hand-over
The blinking cursor. It stays when the line goes.

## Beat 3 · 12 s · "Which bed is dry?"
### Says
The first line is taken back, the real question comes and goes to the room. Then the tool takes hold of the slide itself: not even this ground was fixed.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| dark ground | 0–100 | 0–100 | #1e1f23 #0f1011 | a strip of 0 to 3 % around the slide, darkest in the shadow at the lower edge |
| slide | 1–99 | 0–100 | #ffffff | upper left corner at 2.2, 0.3; upper right at 98.7, 3.3; lower left at 1.3, 96.7 |
| title line | 33–67 | 35–45 | #000000 | |
| typed line | 37–63 | 52–58 | #000000 | 17 letters |
| selection frame | 3–97 | 3–97 | #2b5cff #ffffff | 26 px inside the edge of the slide, no stalk |
| blue bar | 1–98 | 95–100 | #3f6fb5 #a9c0e2 | left end 3 % higher than the right one |

The eye goes to the typed line, then to the dark strip round the slide.

### Depth
One layer more than before: behind the slide a dark ground, on it a soft shadow, moved by 0.4 % to the right and 0.7 % down. This strip is all the depth of the scene, and it is enough to make a thing out of the frame.
### Ground
None any more. The blue bar no longer runs along the edge of the frame, and there one reads the one degree.
### Camera
Stands still. Not the lens turns but the slide, around the middle of the frame: 1° clockwise, 3.5 % smaller.
### Light and air
As beat 1.
### Seconds
| s | What happens |
|---|---|
| 0–0.5 | The line is deleted, 22 letters a second, more than twice as fast as it was written |
| 0.5–1.6 | The empty frame, the cursor blinks |
| 1.6–3 | The question is typed, 11 letters a second, the frame grows with it from 17 to 30 % |
| 3–4.6 | Nothing moves, everybody reads |
| 4.6–6.2 | Event: the selection frame lets go of the line and opens to the edge of the slide, fastest at 5.3 s. The stalk goes, line and handles get thicker |
| 7.7–9 | The slide tilts by 1° and gets smaller, the selection frame with it. For the first time something is seen behind it |
| from 9 | The picture stands as long as the room talks. The cursor blinks, the selection frame breathes by 4 px, the angle by 0.03° |
### Things
- slide, title line, page number, cursor: stay
- typed line: changes, deleted and typed anew
- selection frame: moves from the line to the edge of the slide
- blue bar: moves, it tilts with the slide
- dark ground: enters by action, the tilt lays it open
### Words and sound
Typed line at x 37–63, y 52–58, Arial 60 px, black. A key stroke for every letter, deleted or typed. 4.7 s: the click of the frame, an octave lower. 5.6 s: a deep thud when it arrives. 7.7 s: a creak with the tilt. From 5 s on a very quiet chord of glass comes up and the hum goes down.
### Not like this
The question alone and large with music. The slide flies away in 3D or falls over: one degree is enough, because the talk has shown before what one degree does, and more would be a joke. The tilt without the selection frame.
### Hand-over
Nothing follows. The picture stays until the last person has gone.

## Single values

Read from the code. px of a picture 1920 px wide.

| Thing | Value |
|---|---|
| title line | Arial 96, middle at 960, 420 |
| typed line | Arial 60, middle at 960, 590, stays centred while it grows |
| page number | grey #7f7f7f at 90 %, right end at 1860, middle at y 1026; printed by the deck on the finished picture, so it does **not** tilt with the slide |
| blue bar | 22 high at the lower edge, 3 of white above it, then the pale line of 5 |
| cursor, place | 3.5 × 62, from y 560; 6 behind the last letter, alone it stands in the middle |
| cursor, blink | runs on the clock of the scene, one round in 1.01 s, on for .6 s, hard; it does **not** start anew after a key and also blinks while typing |
| typing | the count starts at 1.5 s: the first letter stands at 1.61 (beat 2) and 1.59 s (beat 3), the last at 2.72 and 3.05 s |
| selection frame, size | text plus 30 at each side, at least 320 wide; always 112 high, y 534 to 646. The cursor stands inside the 30 |
| selection frame, opening | the box has its full size from the first moment. Its line and handles grow from nothing within .3 s (.5 to .8 s) and overshoot by 13 %; visible after .1 s |
| selection frame, following | jumps with every letter, without a glide, once the line is wider than 260 |
| selection frame, to the edge | 4.05 to 6.45 s, place, size, line and handles together, line and handles 1.55 times as thick at the end; the stalk goes at the first movement, at once |
| tilt and shrinking | 7.25 to 9.45 s, both on one curve, clockwise 1°, 96.5 % |
| curve of both | fourth power in and out: 8x⁴ up to the middle, then mirrored. The first and the last fifth of the time move by less than 2 %; the film therefore shows them from about 4.6 and 7.7 s on |
| breathing | frame 4 at each side in 7 s; angle 3 % of the degree in 9 s |
| dark ground | #1f2024 |
| shadow | shape of the slide, moved 8 to the right and 8 down; 35 wide, from 13 inside its edge to 22 outside, soft at both ends. It takes up to 60 % of the ground's brightness: beside the right and the lower edge 56 % is gone, beside the left and the upper one 21 % |
| edge of the slide | one px, covered by its share |

| Sound | When | Level |
|---|---|---|
| key, for every letter typed or deleted | with the letter | .8 |
| two short notes | .55 s in beat 2; 4.7 s in beat 3, an octave lower | 1 |
| very low pulse | 5.6 s, when the frame has nearly reached the edge | .5 |
| creak | 7.7 s, when the tilt becomes visible | .5 |
| glass chord comes, hum goes down to under half | from 5 s in beat 3, over about 2 to 4 s | quiet |
