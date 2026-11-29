# Choreography and implementation

The reference presentation used 13 named sections and 43 addressable beats. The opening montage and the long camera journeys contained further visual cuts inside individual beats. Let a beat end at a natural pause. Use a second beat when the speaker needs control over when a distinct idea arrives.

## Choosing mechanics

- A fixed anchor, a feedback loop, and a line of progressively larger objects illustrate three different relationships. The anchor shows a constraint, the recursion shows a process returning to its own input, and the dominoes show a fixed ratio repeated over many steps.
- For growth or scale, try moving from one object to a neighborhood or field of objects. Keep the caption specific about what that increase represents. Mark simulated counts as illustrations. A chart card and a signed, linearly scaled wall can share the same data.
- To compare alternatives, hold the camera and terrain stable on both sides of the divider. Give the presenter time to inspect the split. Use the last beat for the reveal or the decision question.
- The recap captures the current frame as scenes are visited. A projected card can preserve the connection across a cut. The final question works best when its visual frame or gesture recalls the start.

## Transitions

| Kind | Duration | Use |
|---|---:|---|
| `fade` | 0.7 s | A quiet editorial move or a jump between unrelated ideas. |
| `portal-in` | 3.2 s | Put the previous image on a surface inside the next scene. Tower, swarm and pile supply physical targets. |
| `portal-out` | 2.8 s | Grow the next scene from a surface. Calendar and pile supply projected exit quads. |
| `fold` | 3.4 s | Shrink, crease, and angle the outgoing image into a sheet. A destination can supply an anchor. |
| `wash` | 2.6 s | Pull a foamy, refracting wave past the picture. |
| `flaps` | 2.6 s | Turn a grid along a staggered set of hinges. |
| `slam` | 1.9 s | Land the next sheet with an impact and a pressure front. |
| `daybreak` | 3.4 s | Let highlights become soft discs as the next image appears. |
| `line` | 2.4 s | Narrow the outgoing image into a bright line before opening the next. |
| `tear` | 2.8 s | Open a ragged gap with curling edges and reveal the image behind it. |

The opener's typography changes use their own nine masks and a separate card handoff. The new templates recreate the mechanics through original procedural visuals. They use layered canvas art, projected geometry, and modular shader passes so that colors, text, data, and choices can change for another topic.

## Scene and audio hooks

Read the adjacent scene modules before creating a custom mechanic. A scene gets `create(ctx)` and returns `update(state)`, `render(target, state)`, and optional `enter`, `exit`, `resize`, `pointer`, `key`, `anchor`, or `portal` hooks. The beat fractions are `state.p`. `state.at(beat)` returns progress in seconds within an enabled beat, and `state.since[beat]` also advances during its hold. Use absolute state for visual progress so seeking and going back produce stable frames.

A portal hook returns four clip-space corners in top-left, top-right, bottom-right, bottom-left order, plus opacity and optional shade. `ctx.previousSnapshot()` exposes the incoming frame as a texture. `ctx.snapshots` holds recent captures by scene ID. Snapshot surfaces are display-referred textures. Project their corners after updating the camera, and cap the number of recap cards to keep memory bounded.

Use `ctx.audio.param` for independent 0–1 controls named `wind`, `water`, `speed`, `hum`, `tension`, and `mix`. The mixer routes the active scene's controls to smoothed gain and frequency changes. Two-part bed specs use `mix` for an equal-power stereo crossfade. The split scene sets this value continuously with the divider. Use `oneShots(ctx)` for forward-only events such as an impact or release, and reset its event state on entry. Follow the scene's movement with sound, and leave space for speech.

Render color into the target using the same display-referred convention as the existing passes. Keep costly procedural transitions at reduced resolution and inspect their endpoints as well as the midpoint. Check that a scene remains readable without sound. Aim for a clear visual state after each beat, including at the aspect ratio the presenter will use.
