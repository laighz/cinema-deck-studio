# Reverse-engineering the creative brief

The author's published brief set the topic, took an ambitious view of the subject, and gave the model broad freedom in graphics and transitions. The author reports a single prompt and roughly 40 minutes. The output's scene grammar, shader stack, callbacks, and interaction are observations from the supplied HTML and recording. [Prompt reply](https://x.com/fluxxrider/status/2125701190872915996) · [Timing reply](https://x.com/fluxxrider/status/2125656743493726322)

## How the reference was made: what is known and what is not

Collected on 25 December 2026. X refused to serve the author's posts, so his words are taken from articles that quote them. The first one quotes the prompt in full: [teardown](https://ai.satyajit.si/articles/the-last-boring-slide), [report](https://mactokyo.com/journal/last-boring-slide-claude-opus-5-6/).

| | Status |
|---|---|
| One prompt of six sentences: the topic, "no anchor bias", the most elaborate presentation ever, all sorts of graphics and transitions, "you have taste and you have the ability" | said by the author, quoted second hand |
| No creative direction beyond it: no style guide, no reference pictures, no script | said by the author, quoted second hand |
| One agent, very high effort (`xhigh`), about 40 minutes, one shot | said by the author, quoted second hand |
| About 90 dollars at API prices | said by the author, quoted second hand |
| The model could look at its own frames: the file has a `headless` switch and `__deck.test` with `seek`, `draw` and `perf`, which open any beat at any second | read in the source; that it was used this way is a guess |
| How many tries came before, chat or Claude Code, which tools, the order of the steps | unknown, only the author's session log would show it |

What follows for this repo: the reference had no script. Its quality came from a strong model with much effort and a free hand. The rebuilds show that a script can carry a picture from one agent to another. They do not show that a script or this skill makes a better deck than a free hand. **No run in `evals/` is a control without the skill** [open].

## Make the motion explain something

1. Give the deck a point of view in one sentence. Choose a physical relationship for each main insight. For a bottleneck, accumulating objects can show why extra input stops helping. For feedback, a second pass through the same space can show what changed.
2. Pick one visual unit the audience will recognize again. The reference uses a selection outline, a page, and a slight angular error. For a different topic, choose an object or motion tied to its argument. Send the object through a visible transformation when it moves between scenes.
3. Plan the closing callback in two beats. Name the small, topic-specific detail, what it means when it first appears, and what it will mean when it returns at the end. Preserve a recognizable property such as its angle, direction, shape, or rhythm. In the reference, a one-degree aiming error becomes a one-degree tilt of the entire closing slide. [Author's callback note](https://x.com/fluxxrider/status/2125821381275451426)
4. Write beats the presenter can advance and let short cuts happen inside them. Keep each finished viewing state clear. Decide where a caption needs room, where a camera move changes what can be seen, and where a sound confirms contact or movement.
5. Compare corresponding moments in motion. Inspect the start, middle, and end of each important cut, including the render on both sides. Check whether a viewer can explain the visual relationship before adding another effect.

The supplied HTML implements this with Three.js and WebGL 2, custom GLSL materials and transition passes, a scene state determined by beat and time, and procedural sound. In the reference renderer, keep the native camera, render passes, and sound for a matching scene. Bind the scene to the topic through authored captions, sources, labels, and notes. When the subject calls for a new visual, design its geometry, motion, and timing against the same comparison standard.

## Reusable brief for a new topic

> Create a cinematic interactive presentation about [topic] for [audience] in [duration]. By the end, the audience should understand [one central insight]. Make the argument visible through physical changes. Decide which worlds, materials, and camera moves fit the subject. Plant one small, topic-specific visual detail early. Bring that detail back in the final beat with a new meaning that clarifies the central insight. Use transitions that connect the outgoing and incoming images, and sound cues where they clarify motion. Deliver one offline HTML file with click- and keyboard-driven beats and speaker notes. Give the presenter pauses and label illustrative quantities. Compare the rendered beats and cuts with the requested visual reference, then revise the parts that fall short.
