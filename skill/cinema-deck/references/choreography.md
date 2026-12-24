# Cuts and rhythm

What a cut does to the argument, and how long things take. How to set a cut in code: [custom scenes](custom-scenes.md).

## Beats

- A beat ends where the presenter would breathe. One idea, one action, then the picture stands.
- Use a second beat when the speaker needs control over the moment the next idea arrives. Long camera moves can happen inside a beat.
- Give a beat 5 to 9 seconds. The largest reveal may run 8 to 14 seconds by itself, without a click.
- **A light goes on last.** Let the day end first, then switch on the one window, screen or lamp the claim is about: from the last sun to the blue hour is one move and everybody knows what it means.
- **No cut inside a scene.** In the reference no step changes the place at the click: the camera flies, falls or turns there, and the first frame after the click is the last one before it. If a beat needs another place, move the camera to it, or make it a scene of its own and give it a cut that means something. Three ways to get somewhere else in one move, all with one moment that hides the change: fall into something (the camera drops into a cloud, everything goes white, the cloud opens over the next picture: [`fog.js`](../examples/bridges/scenes/fog.js), `uVeil`), let time pass (the evening goes black, the sun comes up at the other place: [`stopped.js`](../examples/bridges/scenes/stopped.js), `uNight`), go through something (a door, a gap, a lens). Hide the change for half a second, no longer. `motion.mjs` says `the picture jumps at the click`. A flat scene may hit: a new sheet that slams in on the word is a style, as long as a sound hits with it.
- To compare two states, hold camera and place still. Only the thing you talk about changes.
- After every beat the picture has to be readable without sound, and the caption without the picture moving behind it.

## One event per scene

A talk is remembered for what happened in it. Measured with `motion.mjs` (change of the whole picture per second, at the fastest moment of a beat):

| | Middle of the largest events | Scenes without an event (below .25) | First beat of a scene, middle |
|---|---:|---:|---:|
| Reference | .64 | 1 of 13, the dull slide at the end | .08 |
| The example deck (bridges) | .64 | none of 7 | .18 |
| Two decks by fresh authors | .21 and .39 | 4 of 5 and 1 of 6, there the peak itself | .03 and .14 |

So the reference is not busy. A scene opens almost still, and then **one** thing happens that nobody can miss: the anchor chain lets go, one lit desk becomes a city, an arrow leaves the hall for the stars. After about six seconds it is over, and the picture stands while the presenter talks.

- Write the event of every scene into the storyboard, as `change` of one beat, with a verb that has a before and an after: breaks, falls, opens, floods, lights up rank after rank, is pulled away, shrinks to a point. "The light gets warmer", "a second card appears", "the camera moves closer" are no events.
- Take it from the claim. In the example deck: a chain snaps, film goes on rank after rank, the camera falls into a crack and its walls part, 54 of 64 pages light up.
- Let the event use the whole frame. A number that counts up in a corner moves nothing for the back row.
- The peak of the talk has the largest event. `motion.mjs` says `tame peak` when more happens in half of the other scenes: the peak is in the wrong place, or its event is too small.
- Do not repair a quiet scene with more small motion (drifting dust, a swaying camera). That raises what is left at the end, not the event.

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
