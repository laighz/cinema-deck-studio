# Cuts and rhythm

What a cut does to the argument, and how long things take. How to set a cut in code: [custom scenes](custom-scenes.md).

## Beats

- A beat ends where the presenter would breathe. One idea, one action, then the picture stands.
- Use a second beat when the speaker needs control over the moment the next idea arrives. Short cuts and long camera moves can happen inside a beat.
- Give a beat 5 to 9 seconds. The largest reveal may run 8 to 14 seconds by itself, without a click.
- To compare two states, hold camera and place still. Only the thing you talk about changes.
- After every beat the picture has to be readable without sound, and the caption without the picture moving behind it.

## Which cut for which hand-over

Pick the cut from what the storyboard carries over (`link.carries`), never from its looks. Give a physical cut time to finish before the next click.

| Kind | Seconds | What it does | Use it when |
|---|---:|---|---|
| `fade` | 0.7 | dissolves | nothing is handed over but the light; a quiet step |
| `portal-in` | 3.2 | the last picture shrinks onto a surface of the next scene | the last slide hangs, lies or shines in the next place: a screen, a poster, a phone |
| `portal-out` | 2.8 | the next scene grows out of a surface of this one | we enter something that is visible in the picture: a window, a page, a map |
| `fold` | 3.4 | the picture creases into a sheet | what we saw was a promise, a plan, a document |
| `wash` | 2.6 | a wave takes the picture away | water, time, forgetting |
| `flaps` | 2.6 | the picture turns over tile by tile | departures, prices, dates, anything that is updated |
| `slam` | 1.9 | the next sheet lands with a blow | a verdict, a bill, a contradiction |
| `daybreak` | 3.4 | bright places open into soft discs | from dark to light, from a doubt to a way out |
| `line` | 2.4 | the picture closes to a line of light and opens again | a horizon, a border, a pulse, a screen that is switched off |
| `tear` | 2.8 | the picture rips and the next one lies behind it | what we believed was only the surface |

One strong cut per third of the talk is enough. The others stay quiet. The build warns when every cut is a `fade`: the storyboard says what is handed over, and nobody in the room sees it.

## Coming back

- A recap uses the pictures of earlier scenes (`ctx.snapshots`), so the audience sees its own way, not a list.
- The last question works best when its frame or gesture is the one from the start, with one difference the audience now understands.
