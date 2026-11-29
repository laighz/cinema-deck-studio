# Build the storyline

A cinematic deck is an argument, not a sequence of pretty worlds. Write the argument first, in the topic JSON's `story` block and a storyboard table, before any scene code. The build checks the block (`story.mjs`): it fails without a thesis, audience, length, action or callback, and warns when the arc runs out of order, the callback is planted too late or the beats do not fit the talk length.

## The arc

Strong talks of this kind follow one shape. Each role is one or more beats; map them in `story.arc`.

| Role | Job | What it looks like on screen |
|---|---|---|
| `hook` | Break the format the audience expects, so they look up. | A familiar, dull object that turns out to be something else; a plain slide that edits itself; a world they did not expect from this topic. |
| `shock` | One concrete number at a scale that does not fit everyday intuition. | One hero object grows, rises or multiplies until it leaves the frame. One big `figure` with a unit. |
| `why` | Why intuition gets this wrong. | The same object seen from where we usually stand: the part we see is small, the rest is hidden below, behind or far away. |
| `escalation` | 3–5 physical metaphors, each a step up from the last. Every step adds one fact. | A new world per step, or the same world at a larger scale. The camera reveals more each time. |
| `turn` | The insight that changes what the facts mean. | The picture flips: what looked like a cost becomes a choice, what looked fixed starts to move. |
| `act` | What the audience can do or should think now. Concrete, doable this week. | One small action in the world, or a question left on screen. |
| callback | A detail planted early returns in the last beats with a new meaning. | The same object, angle, colour or gesture, recognisable at a glance. |

Rules that make the arc work:

- **One thesis.** One sentence of about 20 words that the whole deck proves. Every beat either proves it, raises the stakes or tells the audience what to do. Cut the beats that do none of these.
- **Escalate by scale, not by volume.** Each metaphor goes one step further than the last: a desk, a room, a town, a continent. Do not repeat the same size of claim in a new costume.
- **The turn needs its own beat.** Give it room: a pause, a hold, a change of light.
- **Plant the callback in the first third**, so the audience has time to forget it. Bring it back in the last three beats. Write down what it means both times (`callback.first`, `callback.last`). A callback is a topic-specific detail (a plate, a bed number, a 1-degree tilt), never the title.
- **End on the action or a question, not on a summary.**

## Length

`story.minutes` is the planned length. The build estimates the deck from each beat's on-screen time (`delay + seconds + hold`) or its notes at 140 spoken words a minute, whichever is longer, and warns when it is off by more than 30 %. Rough sizes: 5 minutes ≈ 5–7 scenes ≈ 15–20 beats; 10 minutes ≈ 8–11 scenes ≈ 30–40 beats.

## The story block

```json
"story": {
  "thesis": "Which kilo you put on your plate matters more for emissions and farmland than any other food choice.",
  "audience": "Adults at a public evening lecture, no background in agriculture.",
  "minutes": 6,
  "action": "Swap one kilo of beef for a kilo of beans, tofu or peas this week.",
  "arc": { "hook": "plate.1", "shock": "kilo.2", "why": "kilo.3", "escalation": ["land.1", "land.2", "water.1"], "turn": "land.3", "act": "close.3" },
  "callback": { "detail": "one white plate", "plant": "plate.1", "return": "close.3",
                "first": "an ordinary dinner", "last": "the one decision each listener makes tonight" }
}
```

Beat addresses are `scene-id.n`, counted from 1, as in the deck's `#scene-id-n` links.

## Storyboard table

Write this table in the task workspace (`storyboard.md`) before building scenes. One row per beat. The "end frame" column is what a viewer sees when the beat stops: write it as a picture, not as an idea. The "change" column is the physical change during the beat.

| Beat | Role | End frame (picture) | Change (what moves) | Caption | Fact ids | Notes (what the presenter says) | Camera | Sound |
|---|---|---|---|---|---|---|---|---|
| plate.1 | hook | One white plate on a dark table, low raking light | A steak slides onto the plate | One kilo on one plate. | – | Ask who ate meat today. | Slow push-in, low angle | Cutlery clink |
| kilo.2 | shock | A beef column through the clouds, the others tiny below | Column rises, camera rides up | 99.5 kg CO₂e | beef-ghg | Let it climb before you say the number. | Ride up the column, hold above the clouds | Wind rises |
| … | | | | | | | | |

Check the table against three questions before you design scenes:

1. Read only the "end frame" column: does the sequence of pictures alone tell the argument?
2. Read only the captions: is every one a fact, a comparison or an action, under 12 words?
3. Is there a beat that a viewer would forget a minute later? Merge it or cut it.

Then design one world per scene (see [scene recipes](recipes.md)) and build.
