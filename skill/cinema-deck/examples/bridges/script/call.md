# call

**Claim:** What saved the bridge was one sentence on the phone, and in that sentence one word.
**Style:** Pure type, flat because words are flat. Heavy narrow capitals like on an old warning sign, black, yellow, red and one warm white. No picture, no symbol, no frame. Soft light with a glow on a surface with fine grain, so that it looks lit and not coloured in.
**Place:** One dark sheet without edges, seen straight on. The whole sentence is printed on it from the first second, black on nearly black. Only light makes it readable. In beat 2 nothing new is brought in: the same light, the same last word and its echo.
**Units:** Everything in per cent of the picture, x from the left, y from the top. The picture is 1920 × 1080 px, so 1 % is 19.2 px across and 10.8 px down. In the plan x, y is the middle of a thing, z its order from back (0) to front (4).

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| sheet | 50, 50, 0 | 100 × 100 | runs past all four edges |
| light | 50, 3 to 94, 1 | 100 × 21.5 | four bands, one behind each line, at y 3.1–24.6, 26.1–47.6, 49.1–70.6 and 72–93.5; black gaps of 1.5 between them |
| upper lines | 50, 14 to 60, 2 | 94.2 × 17.8 | WE NEED TO at y 13.9, GET PEOPLE at 36.9, OFF THE BRIDGE at 59.8. In beat 2 they move out through the upper edge, see the table there |
| last word | 50, 82.8 to 47.4, 4 | 94.2 × 17.8, then 95.6 × 30 | IMMEDIATELY; in beat 1 the fourth line, in beat 2 in the middle |
| echo | 50, 16 to 79, 3 | 95.6 × 30 | hidden exactly behind the last word until 2.0 s of beat 2, then one print above it, one below |
| source line | 3 to 44, 97, 4 | 1.9 high | one line at the lower left. Beat 1: x 3, y 96–98. Beat 2: x 2, y 97–99, in line with the wider word and clear of the lower echo |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| last word | flat, type | `kit.type` font `anton`, letter by letter with `.each` (place, width, height and colour of every letter) | 1 line, 11 letters, normal spacing. Beat 1: the letters themselves are stretched until the line is 94.2 % wide and 17.8 % high, 1.65 times as wide as they are drawn in the font. Beat 2: 95.6 % wide, 30 % high, their natural shape | The hero. It is the word that closes the bridge. It starts as the last of four equal lines and ends as the whole picture | stays, white on red |
| upper lines | flat, type | `kit.type`, same font, normal spacing; in every line the letters themselves are stretched until it is as wide and as high as the others | 3 lines. Letters wider than in the font by the factor 1.95 (WE NEED TO), 2.0 (GET PEOPLE) and 1.48 (OFF THE BRIDGE). That the letters differ in width from line to line is wanted: four lines of one length make a wall | The rest of the sentence. All lines equally wide: a wall of words, no line more important than the other, until the light decides | leave through the upper edge, already dark |
| light | light | drawn per pixel on the sheet (`F.shader`, `F` is `kit.flat`; a capsule per line with a glow) | one yellow light. Its head is round, 6 % of the width in radius, 10 % brighter than the band it leaves behind; above and below it a faint glow, 8 % of the height | The one light that looks closely, as in the scenes before. It gives the speed of reading, which is the speed of the voice. In beat 2 it becomes the red | turns red and fills the sheet |
| sheet | flat, a printed board | `F.shader`, nearly black, fine grain | 1 | Dark ground, so that nothing competes with the words | becomes red |
| echo | flat, type | `kit.type`, same letters | 2 prints of the last word, upright, as wide and as high as the word, one even dark red #7d0a06 without a fade | The word keeps ringing after it is said. Without it the red field is empty above and below | stays |
| source line | flat, small type | `F.print`, font `text`, 26 px | 1 line per beat | Says that these words were really said | stays |

## Life

**Here:** The inspector on the 911 line is not seen: their sentence stands there, and one yellow light reads it at the speed of their voice.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| middle | light | runs along four lines one after the other, from left to right, each in .9 to 1.4 s, the speed of the voice | 1 |
| back | sheet | the brightness of the red sheet goes up and down by 3 %, once in four seconds | 2 |

## Counts as a fault
- Beat 1, upper lines: one line is narrower or taller than the others without a reason in the text.
- Beat 1, light: it lies on the letters as a brown or grey area, so that the words are harder to read than without it.
- Beat 2, last word: a letter touches the edge of the picture or is cut off.
- Beat 2, echo: its lines run through the white word.

## Beat 1 · 9 s · "We need to get people off the bridge immediately."

### Says
These are the words of the inspector, in their order. The audience reads them at the speed at which they were spoken: three short parts, a pause, and then the word that counts.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| sheet, first | 0–100 | 0–100 | #030203 #020203 | |
| upper lines, first | 3–97 | 5–69 | #0a090a #090809 | just to be guessed, black on black |
| last word, first | 3–97 | 74–92 | #0a090a #090809 | the same |
| light | 0–100 | 3–94 | #efaa0d #eba70d | four full bands from edge to edge, even yellow |
| upper lines | 3–97 | 5–69 | #0a090a #090809 | at y 5–22.8, 28–45.7, 50.9–68.7 |
| last word | 3–97 | 74–92 | #0a090a #090809 | |
| sheet | 0–100 | 0–100 | #030203 | only in the gaps and in the strip at the foot |
| source line | 3–44 | 96–98 | #e8e2d4 | "Inspector on the 911 line, May 11, 2021. Recording: WREG Memphis" |
The eye reads from the upper left to the lower right and stays on the last line, because it came last.

### Depth
No depth, this is a sheet. From back to front: the sheet, the light on it, the letters. The letters are print: the light lies behind them and never on them, so they stay fully black with sharp edges while everything round them glows. The strip under the last line, y 94 to 100, stays dark and belongs to the source line.

### Ground
The sheet runs past all four edges. Grain as fine as a photo print, 2 % strong, also in the lit bands, so that the yellow is light on a surface and not a filled box.

### Camera
Straight on, still. The sheet fills the picture exactly. Nothing moves but the light.

### Light and air
One yellow light. It comes in through the left edge and runs along one line at a time, from left to right. In front of its head everything is dark, behind it the band stays lit. All four runs have the same form: the middle of the head starts outside at x -7 and ends outside at x 115, nearly even in speed, at both ends two thirds as fast as in the middle of the run. It does not wait for the syllables. So the last letter of a line is lit after 80 % of its time, and the head never stands still at the end of a line, it leaves the picture. The head is #ffcb27, 40 % of the width behind it the band is down to #eda80c; .3 s after the run the whole band has this even yellow. Glow above and below the head: #141005, no more. For a moment the next line shows in it as a black shape, but it cannot be read yet; the glow goes with the head. Lightest #ffcb27, darkest #020203.

### Seconds
| s | What happens |
|---|---|
| 0–.5 | Dark. The four lines can only be guessed |
| .5–1.5 | The light runs along WE NEED TO |
| 1.75–2.75 | GET PEOPLE |
| 2.95–4.35 | OFF THE BRIDGE, the longest run |
| 4.35–5.3 | Nothing. Three lines lit, the fourth dark: the pause of the voice |
| 5.3–6.2 | Event: the light runs along IMMEDIATELY, faster than before. The sentence is complete |
| 6.6–7.2 | The source line comes up |
| from 7.2 | The picture stands, perfectly still |

### Things
- upper lines, last word, sheet: stay
- light: enters by action through the left edge at .5 s, line after line
- source line: enters by light at 6.6 s

### Words and sound
The sentence is the picture: four lines, letters 192 px high, x 3–97, y 5–92, black on yellow. No other caption. Source line "Inspector on the 911 line, May 11, 2021. Recording: WREG Memphis", x 3–44, y 96–98, 26 px, warm white on the dark strip. Sound: a switch clicks at .5, 1.75 and 2.95 s, each time a little higher; at 5.3 s a tone rises instead of the fourth click. Nothing in the pause.

### Not like this
A telephone. Quotation marks. Letters that are typed or fly in. Yellow boxes that pop up. Lines of different size. Light that lies on the letters and turns them brown.

### Hand-over
The light on the last word. It is all that the next beat needs.

## Beat 2 · 5 s · "Immediately."

### Says
Only this word is left. The light lets go of the rest, gathers on it, and while it is said once more, syllable by syllable, the yellow turns into the red of danger and of brake lights.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| last word | 2–98 | 32–62 | #fff6e6 #fef5e5 | white with a trace of warmth, sharp edges |
| light | 0–100 | 0–100 | #e41c0b #770b06 | red over the whole sheet: brightest in the gaps right above and below the word, half as bright at the upper and lower edge |
| echo | 2–98 | 1–94 | #7d0a06 #7c0905 | one print at y 1–31, one at y 64–94; clear before the bright red near the word, melting at the outer edges, because there the sheet is as dark as the print |
| sheet | 0–100 | 0–100 | #e41c0b #770b06 | seen between the letters of the echo and in the gaps of 1.4 % above and below the word |
| source line | 2–12 | 97–99 | #fff6e6 | "WREG Memphis" |
First frame = last frame of beat 1. The eye stays on the white word; the echo is felt, not read.

### Depth
No depth. From back to front: sheet, light, echo, last word, source line. The white word always stands in front of the echo, also while the echo slides out from behind it: what the white letters cover is covered, nothing is cut. All edges stay sharp, only the light has soft ones.

### Ground
As beat 1. When the red fills the sheet, the grain stays visible in it. No even red: a slow fall from the word to the upper and lower edge keeps it a light.

### Camera
Straight on and still. The lens does not move, the type does: the letters grow by 69 % in height and by 1.5 % in width, no lens can do that. In one move from .2 to 1.7 s, slow at both ends, the last line comes up to the middle and its letters stand up to their natural height. The three lines above it get higher in the same measure and move apart at the same time, from 23 to 70 % from line to line. So each of them leaves through the upper edge, in the dark, OFF THE BRIDGE as the last at 1.33 s; the red comes there at 2.1 s and finds no letters.

Upper and lower edge of the letters, y:

| s | IMMEDIATELY | OFF THE BRIDGE | GET PEOPLE | WE NEED TO | Lit band of the last line |
|---|---|---|---|---|---|
| 0–.2 | 73.9–91.7 | 50.9–68.7 | 28–45.7 | 5–22.8 | 72–93.5 |
| .4 | 73.1–91.1 | 49.2–67.2 | 25.4–43.4 | 1.5–19.5 | 71.2–92.9 |
| .6 | 68.8–88.1 | 40.1–59.4 | 11.4–30.7 | -17.3–2 | 67–89.9 |
| .8 | 60.7–82.4 | 22.8–44.5 | -15.1–6.6 | outside | 59–84.1 |
| 1 | 50.6–75.2 | 1.2–25.8 | outside | outside | 49–76.8 |
| 1.2 | 41.1–68.5 | -19–8.4 | outside | outside | 39.6–70 |
| 1.4 | 34.8–64.1 | outside | outside | outside | 33.4–65.5 |
| from 1.7 | 32.4–62.4 | outside | outside | outside | 31–63.8 |

All lines have the same width at every moment, x 2.9–97.1 at 0 s and 2.2–97.8 at 1.7 s. From then on everything stands.

### Light and air
The way of the light, exactly:
- 0 to .5 s: it leaves the upper lines from the top down, like a blind that is let down. Its upper edge sinks from y 3 over 18 (.2 s), 37 (.3 s) and 57 (.4 s) to the band of the last line (.5 s). The edge is soft, 6 % high. What it leaves goes back to black on black.
- What the upper lines lose the last line gets: its yellow climbs from #eda80c to #ffd53e in the same .5 s. This is the brightest yellow of the scene.
- .45 to 1.55 s: the light changes its colour from left to right, in even speed. It runs a little ahead of the voice, so that a syllable already stands on red when it turns white; white on yellow could not be read. The front is 20 % wide: yellow #ffd53e, orange #fe6e14, red #cc130b. Its left end, from where on all is red, stands at x 0 at .63 s, 18 at .8 s, 40 at 1.0 s, 62 at 1.2 s, 84 at 1.4 s, and has left the picture at 1.55 s. The red glows over the edges of its band, 6 % far, #4c0906.
- 1.6 to 2.6 s: the red runs out of the band, up and down at the same time, with a soft edge of 8 %. At 2.0 s it reaches y 9 and 86, at 2.1 s both edges of the picture, and at 2.2 s they are fully red. Then the sheet stays like this: #e41c0b right above and below the word (y 31 and 63), #a7120a at y 16 and 79, #770b06 at the upper and lower edge; between the white letters #d2150b.

Lightest #fff6e6 in the word, darkest #770b06 at the upper and lower edge.

### Seconds
| s | What happens |
|---|---|
| 0–.4 | The old source line fades |
| 0–.5 | The light leaves the upper lines and gathers on the last word |
| .2–1.7 | The word comes up to the middle and grows; the three upper lines go out through the upper edge, the last one at 1.33 s |
| .8–2.6 | Event: the word is said and the light turns red. IM at .8 s, ME at 1.0, DI at 1.2, ATE at 1.4, LY at 1.6. With each syllable its letters turn from black to glowing orange-red #ff5a1e in .04 s and on to white in .12 s. The syllable swells as one group about its own middle, 5 % in width and height, up in .08 s, back in .17 s; with more it would touch its neighbours. Then the red fills the sheet |
| 2–2.5 | The echo slides out from behind the word: both prints start exactly under it, one goes up by 31.4 %, one down. Fast and then braking: half of the way after .1 s, 78 % after .2 s, 94 % after .3 s. The red is always ahead of them |
| 2.6–3 | The new source line comes up |
| from 3 | The picture stands. Only the brightness of the red sheet goes up and down by 3 %, once in four seconds; word and echo keep their colour |

### Things
- last word: moves to the middle, gets higher, turns from black to white
- light: changes; gathers, turns red, fills the sheet
- upper lines: leave by action through the upper edge, after their light has gone, all out at 1.33 s
- sheet: changes, it is red now
- echo: enters by action from behind the last word at 2.0 s
- source line: changes; the first one is gone at .4 s, the second one comes at 2.6 s

### Words and sound
The word is the picture: x 2–98, y 32–62, letters 324 px high. The second source line "WREG Memphis" x 2, y 97–99, 26 px, warm white on dark red. Sound: a soft falling whoosh from 0 to .5 s while the light sinks; five deep thuds at .8, 1.0, 1.2, 1.4 and 1.6 s, the first the loudest, each a little higher; then silence. The speaker says the word with the thuds and waits.

### Not like this
A hard cut to a red sheet. A cross-fade. A red box that wipes over the picture. White letters on yellow. Upper lines that are still there when the red comes. Letters that turn grey on their way from black to white. An echo that slides over the white word. A word so large that its ends are cut off. Shaking, flashing, a siren.

### Hand-over
Red light in the dark. This scene only holds its last frame. The cut to the next one, `daybreak`, is made by the deck: in 3.4 s it takes the picture out of focus, the white and the bright red open into soft discs, and out of them comes a dark road with red brake lights at x 17–54, y 57–95, where the lower echo stands now.
