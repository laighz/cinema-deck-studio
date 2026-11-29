---
name: cinema-deck
description: Create or revise presenter-driven WebGL talks as single offline HTML files. Use for cinematic decks, animated visual metaphors, shader-based 3D scenes, and presentations in the style of The Last Boring Slide.
---

# Cinema Deck

A scene is one visual world. A beat is one presenter advance within that world. Cinematic cuts, camera moves and sound cues can run inside an individual beat. Decks are English unless the user asks for another language.

## 1. Find the facts, then the pictures

Use the requested topic, audience, language and duration. Write the talk's point of view in one sentence. Collect the facts that prove it, each with a source the audience could check. Then give every fact a physical picture: what grows, rises, tilts, floods, splits or lights up so that the audience sees the claim before reading it. [Creative direction](references/creative-direction.md) explains this way of thinking.

Write a storyboard before any code, one row per beat: what is on screen at the end of the beat, the caption, the source line, the speaker notes. Follow [writing captions](references/writing.md): a caption names the fact on screen, usually with a number, and never a mood that would fit any talk.

**Plan a closing visual callback.** Plant one small, topic-specific visual detail in an early beat. Bring the same recognizable detail back in the final beat so it takes on a new meaning tied to the central insight. Record both beats and what the detail means in each.

## 2. Build new scenes

New scenes are the default. Every claim gets its own world, built in the [reference renderer](references/fidelity.md) so it shares the reference's post-processing, typography, cuts and procedural sound.

- Create each scene with `node assets/fidelity/new-scene.mjs <id> <topic-folder> [exhibit|summit|valley]`, then turn the template into the picture from the storyboard with the scene kit. The kit has open-world building blocks (sky, cloud layer, ocean, terrain with fields, forests, light shafts), so a scene can be a sunset sea or a mountain valley instead of objects on a floor. [Author a new scene](references/custom-scenes.md) explains the kit, what makes the reference look expensive and what makes scenes look cheap. The [all-new example](assets/fidelity/example-new.json) shows two template scenes with sourced captions.
- Reuse an original scene only when its fixed picture says exactly your claim. Its imagery stays, only words and numbers change, so check the [scene picker](references/fidelity.md#pick-scenes-by-what-the-picture-says) and write in the notes why it fits. `office` (the hook), `pile` (the recap) and `questions` (the close) fit the most talks; they are still optional.
- Build with `node assets/fidelity/build.mjs topic.json deck.html` from the skill directory, or by absolute path. The output is one offline WebGL 2 HTML file. The build replaces every caption, note and label of the reference talk, also in scenes the deck does not use, so nothing of its subject stays in the file. It stops while a `<placeholder>` is left and prints warnings for vague, long or unsourced captions, missing notes and captions that will render too small. Resolve every warning before you review.
- Page numbers count the beats (`"pages": "count"`). `locale` also translates month names, the live date and the Edit menu.
- Use the [standalone starter](assets/starter/) and [authoring guide](references/authoring.md) only when the user explicitly wants an engine without the reference renderer. Its visuals are much simpler; say so before choosing it. [Choreography](references/choreography.md) covers its hooks and transitions.

## 3. Review the frames, then the motion

1. Run `node assets/fidelity/review.mjs deck.html review/` and look at `review/contact.png` next to [the reference frames](references/frames.jpg). The reference frames are a look target only; never reuse their words, numbers or subjects. For each frame ask: does a world fill the frame, is there one hero object, does the light have a direction, is the caption free and readable, does the picture say the claim without the caption? Fix the weakest frame first and look again. Two rounds are normal.
2. Run `node assets/fidelity/test.mjs deck.html` for blank frames, console errors and navigation.
3. Play the deck in Chromium or another WebGL 2 browser with sound. Step forward and backward over every cut, open each new scene directly with `deck.html#scene-id`, and check notes, overview and any presenter interaction the talk needs. Watch the callback from its first appearance to the final beat.
4. Ask the user to open `deck.html?bench` once on the presenting computer and fix any beat it marks slow.

Publish or upload only when the user requests it.

## Presenter controls

→, Space or click to advance, ← to go back, N for inline notes, P for a notes window, O for the overview, A for autoplay, M for mute, F for fullscreen, and . for blackout. Drag the divider in the split scene. Clicking or pressing a key starts browser audio. Scene URLs use `#scene`, `#scene-2`, and so on.
