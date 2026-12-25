# call

**Claim:** What saved the bridge was one sentence on the phone, and in that sentence one word.
**Style:** Pure type, flat because words are flat. Heavy narrow capitals like on an old warning sign, black, yellow, red and one warm white. No picture, no symbol, no frame. Soft light with a glow on a surface with fine grain, so that it looks lit and not coloured in.
**Place:** One dark sheet without edges, seen straight on. The whole sentence is printed on it from the first second, black on nearly black. Only light makes it readable. In beat 2 nothing new is brought in: the same light, the same last word.
**Units:** Everything in per cent of the picture, x from the left, y from the top. The picture is 1920 × 1080 px, so 1 % is 19.2 px across and 10.8 px down. In the plan x, y is the middle of a thing, z its order from back (0) to front (4).

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| sheet | 50, 50, 0 | 100 × 100 | runs past all four edges |
| light | 50, 3 to 94, 1 | 100 × 21.5 | four bands, one behind each line, at y 3.1–24.6, 26.1–47.6, 49.1–70.6 and 72–93.5; black gaps of 1.5 between them |
| upper lines | 50, 14 to 60, 2 | 94.2 × 17.8 | WE NEED TO at y 13.9, GET PEOPLE at 36.9, OFF THE BRIDGE at 59.8 |
| last word | 50, 82.8 to 47.4, 4 | 94.2 × 17.8, then 95.6 × 30 | IMMEDIATELY; in beat 1 the fourth line, in beat 2 in the middle |
| echo | 50, 16 to 79, 3 | 95.6 × 30 | hidden exactly behind the last word until 2.0 s of beat 2, then one print above it, one below |
| source line | 3 to 44, 97, 4 | 1.9 high | one line at the lower left |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| last word | flat, type | `kit.type` font `anton`, letter by letter with `.each` (place, width, height and colour of every letter) | 1 line, 11 letters. Beat 1: pulled to 94.2 % of the width and 17.8 % of the height, so the letters are wide and low. Beat 2: 95.6 % wide, 30 % high, their natural shape | The hero. It is the word that closes the bridge. It starts as the last of four equal lines and ends as the whole picture | stays, white on red |
| upper lines | flat, type | `kit.type`, same font, each line pulled to the same width and height | 3 lines | The rest of the sentence. All lines equally wide: a wall of words, no line more important than the other, until the light decides | leave through the upper edge, already dark |
| light | light | drawn per pixel on the sheet (`F.shader`, a capsule per line with a glow) | one yellow light. Its head is round, 6 % of the width in radius, 10 % brighter than the band it leaves behind; around it a glow that ends after 8 % | The one light that looks closely, as in the scenes before. It gives the speed of reading, which is the speed of the voice. In beat 2 it becomes the red | turns red and fills the sheet |
| sheet | flat, a printed board | `F.shader`, nearly black, fine grain | 1 | Dark ground, so that nothing competes with the words | becomes red |
| echo | flat, type | `kit.type`, same letters, dark red | 2 prints of the last word | The word keeps ringing after it is said. Without it the red field is empty above and below | stays |
| source line | flat, small type | `F.print`, font `text`, 26 px | 1 line per beat | Says that these words were really said | stays |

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
| upper lines | 3–97 | 5–69 | #0a090a #090809 | at y 5–22.8, 27.8–46.1, 51.1–68.9 |
| last word | 3–97 | 74–92 | #0a090a #090809 | |
| sheet | 0–100 | 0–100 | #030203 | only in the gaps and in the strip at the foot |
| source line | 3–44 | 96–98 | #e8e2d4 | |
The eye reads from the upper left to the lower right and stays on the last line, because it came last.

### Depth
No depth, this is a sheet. From back to front: the sheet, the light on it, the letters. The letters are print: the light lies behind them and never on them, so they stay fully black with sharp edges while everything round them glows. The strip under the last line, y 94 to 100, stays dark and belongs to the source line.

### Ground
The sheet runs past all four edges. Grain as fine as a photo print, 2 % strong, also in the lit bands, so that the yellow is light on a surface and not a filled box.

### Camera
Straight on, still. The sheet fills the picture exactly. Nothing moves but the light.

### Light and air
One yellow light. It comes in through the left edge and runs along one line at a time, from left to right. In front of its head everything is dark, behind it the band stays lit. The head is #ffcb27, 30 % of the width behind it the band is down to #eda80c. Glow above and below the head: #141005, no more, or the next line can be read too early. Lightest #ffcb27, darkest #020203.

### Seconds
| s | What happens |
|---|---|
| 0–.5 | Dark. The four lines can only be guessed |
| .5–1.5 | The light runs along WE NEED TO, a little slower at the start |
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
The sentence is the picture: four lines, letters 192 px high, x 3–97, y 5–92, black on yellow. No other caption. Source line x 3, y 96–98, 26 px, warm white on the dark strip. Sound: a switch clicks at .5, 1.75 and 2.95 s, each time a little higher; at 5.3 s a tone rises instead of the fourth click. Nothing in the pause.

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
| light | 0–100 | 0–100 | #e41b0b #770b06 | red over the whole sheet: brightest in the gaps right above and below the word, half as bright at the upper and lower edge |
| echo | 2–98 | 1–94 | #7d0a06 #7c0905 | one print at y 1–31, one at y 64–94; clear near the word, melting into the dark red at the outer edges |
| sheet | 0–100 | 0–100 | #d3150b #800c07 | |
| source line | 2–12 | 97–99 | #fff6e6 | |
First frame = last frame of beat 1. The eye stays on the white word; the echo is felt, not read.

### Depth
No depth. From back to front: sheet, light, echo, last word, source line. The white word always stands in front of the echo, also while the echo slides out from behind it. All edges stay sharp, only the light has soft ones.

### Ground
As beat 1. When the red fills the sheet, the grain stays visible in it. No even red: a slow fall from the word to the upper and lower edge keeps it a light.

### Camera
Straight on. The lens goes in on the last line in one move from .2 to 1.7 s, slow at both ends: the line comes up to the middle and its letters stand up to their natural height. The upper lines keep their distance to it and are pushed out through the upper edge.

| s | Last word, letters y | Lit band y | Middle of the three upper lines y |
|---|---|---|---|
| 0 | 73.9–91.7 | 72–93.5 | 13.9, 36.9, 59.8 |
| .5 | 71.5–90 | 69.7–91.8 | 9.7, 33.4, 57.1 |
| .8 | 60.7–82.4 | 59–84.1 | outside, 18, 44.8 |
| 1 | 50.6–75.2 | 49–76.8 | outside, 3.4, 33.1 |
| 1.2 | 41.1–68.5 | 39.6–70 | outside, outside, 22.3 |
| 1.4 | 34.8–64.1 | 33.4–65.5 | outside, outside, 15.1 |
| 1.7 | 32.4–62.4 | 31–63.8 | outside; the last one is dark in the dark at 12.4 and is covered by the red |

Its width grows from 2.9–97.1 to 2.2–97.8 at the same time. From 1.7 s on the lens stands.

### Light and air
The way of the light, exactly:
- 0 to .7 s: it leaves the upper lines from the top down, like a blind that is let down. Its upper edge sinks from y 3 over 13 (.2 s), 37 (.35 s) and 60 (.5 s) to 63 (.7 s), where the last line stands by then. The edge is soft, 6 % high. What it leaves goes back to black on black.
- What the upper lines lose the last line gets: its yellow climbs from #eda80c to #ffd53e in the same .7 s. This is the brightest yellow of the scene.
- .8 to 1.75 s: under the voice the light changes its colour from left to right. The front stands at x 20 at 1.0 s, 44 at 1.2 s, 69 at 1.4 s, 94 at 1.6 s. It is 20 % wide: yellow #ffd53e, orange #fe6e14, red #cc130b. The red begins to glow over the edges of its band, 6 % far, #4c0906.
- 1.6 to 2.6 s: the red runs out of the band, up and down at the same time, with a soft edge of 8 %. At 2.0 s it reaches y 9 and 86, at 2.2 s both edges of the picture. Then it settles: #e41b0b beside the word, #800c07 at the edges.

Lightest #fff6e6 in the word, darkest #770b06 at the lower edge.

### Seconds
| s | What happens |
|---|---|
| 0–.4 | The old source line fades |
| 0–.7 | The light leaves the upper lines and gathers on the last word |
| .2–1.7 | The lens goes in on the word |
| .8–2.6 | Event: the word is said and the light turns red. IM at .8 s, ME at 1.0, DI at 1.2, ATE at 1.4, LY at 1.6. With each syllable its letters go from black over glowing orange-red #ff5a1e to white in .16 s and swell by 10 % for a moment. Then the red fills the sheet |
| 2–2.5 | The echo slides out from behind the word, one print up, one down, fast and then braking |
| 2.6–3 | The new source line comes up |
| from 3 | The picture stands. Only the red breathes, 3 % up and down, once in four seconds |

### Things
- last word: moves to the middle, grows, turns from black to white
- light: changes; gathers, turns red, fills the sheet
- upper lines: leave by camera through the upper edge, after their light has gone
- sheet: changes, it is red now
- echo: enters by action from behind the last word at 2.0 s
- source line: changes to the second source, .4 s dark in between

### Words and sound
The word is the picture: x 2–98, y 32–62, letters 324 px high. The second source line "WREG Memphis" x 2, y 97–99, 26 px, warm white on dark red. Sound: a soft falling whoosh from 0 to .7 s while the light sinks; five deep thuds at .8, 1.0, 1.2, 1.4 and 1.6 s, the first the loudest, each a little higher; then silence. The speaker says the word with the thuds and waits.

### Not like this
A hard cut to a red sheet. A cross-fade. A red box that wipes over the picture. Letters that turn grey on their way from black to white. An echo that slides over the white word. A word so large that its ends are cut off. Shaking, flashing, a siren.

### Hand-over
Red light in the dark. The dark red under the word stands where in the next picture the road is, x 17–54, y 57–95: out of the blur its red shrinks to the brake lights of the cars in front of us.
