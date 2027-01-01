# Storyboard: a picture that only works for this slide

This is the step that decides whether a deck feels made for its topic. A good renderer cannot rescue a generic idea. Do it on paper, before any scene code, and put the result in the topic JSON as the `board` block. `board.mjs` checks it during the build.

## The one test

Take the picture of a slide and swap the topic. A globe with glowing lines works for shipping, for epidemics and for a phone company, so it says nothing. A till receipt that runs out of the shop and down the street because it prints kilograms instead of euros works for one talk only. **If the picture survives the swap, throw it away.**

## 1. Write the chain of questions first

A talk is a row of questions the audience has *because of the slide before*. Write one line per slide:

> I show … → now they ask …

The next slide answers exactly that question and causes the next one. Then join the claims with one word each. Allowed: **but**, **so**, **therefore**, **because**. If only "and then" or "next" fits, the two slides are a list: merge them, cut one, or find the real reason.

The doubt or insight that changes the meaning of the facts comes late, around two thirds in, and is a *but* that applies to everything before it.

<a id="ideas-before-tools"></a>
## 1b. Ideas before tools

Write `claim` and `fact` for every scene into the board, nothing else, and stop. The idea for the picture comes now, before you have looked at a template, a world, a recipe or the library.

**Why this is a step of its own** [measured]. The claims of 24 scenes from seven decks were given to somebody who had never seen this skill: one page, "write the best scene you can think of". Two blind judges compared those shots with the ones the authors had built. For the 14 weakest scenes the author's shot came last in 25 of 28 judgements. For the 10 strongest the stranger still won 13 of 20; the author clearly won only where the deck had its peak, the one place where this guide asks for a shot nobody could film. The author was the same model as the stranger. It had only read what the tools can do, and from then on it built props: posts of water, dots on a school yard, figures in two groups that change colour.

1. **Your own shots first.** Every claim gets one shot in `board.<scene>.shot`: 35 to 45 words, present tense, only what is seen. The first picture, what happens, where it ends. Ask of every scene what the peak is asked: *if I could film anything at any scale, what would make this physical?*
2. **A stranger's shots.** `node assets/fidelity/ideas.mjs brief topic.json ideas/` writes the claims, the audience and the task on one page. Give the file to an agent without any context (say: read only this file, write `ideas/strangers.md`). One is enough, it takes a minute.
3. **Two judges who do not know.** `ideas.mjs mix topic.json ideas/` writes two sheets with the same pairs, sides swapped. Each judge reads one sheet and writes its JSON. `ideas.mjs count` says which shot both chose. Where they differ, take the one that needs no explanation.
4. **Write down the loser.** `over`: which idea lost, and why, in one sentence. A shot without a rival is the first idea.

No other agents? Then write three shots per claim yourself, now, before you open anything else: `node assets/fidelity/ideas.mjs form topic.json ideas/` writes the form, `ideas/own.md`. (An example, no proof: two fresh authors got the same request. One wrote three shots per claim first and showed the energy of a magnitude 7 as a flight of a thousand front steps up to the moon. The other read the example deck and the recipes first, wrote one shot per claim, and drew the number as a wave on paper. They were two different models, so the difference may come from the model and not from the step.) The three sides: *the force of the claim acts on one familiar thing until something gives way* · *a place no camera reaches: inside it, under it, a year in one breath, the whole real amount in one real place* · *the second in which it happens to somebody like the listener, seen through the thing they touch*. Strike every one whose objects only stand for numbers (columns, dots to count, rows laid out, a list that writes itself), every one that would work for another topic, and every one that is a thing on display. Take the one a stranger could retell tomorrow.

**From here on the shot is fixed and the technique bends.** If the kit cannot do it as written, change the smallest part: a hand instead of a person, a shadow instead of a face, the moment after instead of the moment itself. Do not fall back to the prop. The shot says what the scene has to deliver; `beats[].frame` spells it out, and the checker compares the words.

## 2. Let the claim choose the object

If you are still looking for a shot, or a judge says "I would not have guessed the claim":

Do not ask "what does this topic look like?". Ask "**which real thing already behaves like this claim?**" Look for the verb in the claim and find something that does that verb physically:

| The claim says | Look for something that | Examples to think with, not to copy |
|---|---|---|
| it is far more than you think | outgrows the thing it is normally printed on or kept in | a receipt, a measuring tape, a thermometer, a shelf, a parking space |
| your intuition is stuck | is tied down and cannot follow | a leash, a parked car in rising water, a clock that stopped |
| it feeds itself | contains the next one, or drives it | a drawing of itself, nested dolls, a wheel that winds its own spring |
| many small ones add up | is the same thing again and again until it is a landscape | one lit window, one cup, one shoe |
| small steps end in a jump | hands on a push | falling pieces, a snowball, a rumour passed down a row |
| a share of the whole | can be cut, folded, poured or counted | a loaf, a row of seats, a field seen from the air, a deck of cards |
| two things trade off | is connected, so one goes up when the other goes down | a see-saw, two water tanks, a blanket that is too short |
| a slight error matters later | starts almost parallel | two rails, a crooked shelf, a ship's course |
| it depends on you | waits for a hand | a switch, a pen above a form, an empty chair |

Rules for the object:

- **It obeys the numbers.** Build the value into the thing: 17 of 100 plots, a gear that turns exactly twice, a receipt whose length is the value at one centimetre per gram. Someone could count or measure it with the caption covered.
- **It is from the listener's life or from the topic's own places**, not from the world of presentations. Bars, columns, pie charts, arrows, floating cubes, plinths with icons and glowing networks are from the world of presentations.
- **It does something.** An object that only stands there and is looked at from three sides is an illustration.
- **It is not the first idea.** Write three objects per slide and take the one that needs the fewest words of explanation. The first one is usually everybody's.

One chart per deck is fine when the chart itself is the event: when it breaks, burns, tips over or turns out to be the wrong size. If a slide truly needs a chart to be read (exact values, several series), and a `dataviz` skill is available, run its checks on the chart (form, direct labels, colours that work for colour-blind viewers). It is a proofreader here and never decides the picture.

## 3. One change of state per beat

Every click changes the *state of the world*, not only the camera: something opens, drains, is cut off, wakes up, is handed over. Write the change as a sentence with a subject and a verb: "the chain goes taut and pulls the bow under". If the sentence starts with "the camera", there is no change yet. The camera then follows the change.

**One of these changes is the event of the scene.** The first beat opens almost still, then one thing happens that nobody can miss, in the whole frame: a chain snaps, a city lights up, the walls part. Measured, decks by fresh authors had less than half of the reference's motion there, and nobody noticed on stills ([one event per scene](choreography.md#one-event-per-scene)).

<a id="one-place-without-walls"></a>**One place without walls.** Nine of the thirteen reference scenes look into the distance: a sea, a night city, a desert, the stars. Three of seven decks by fresh authors had none, every scene with depth was a room, and a critic saw "one wall after another". Take at least one claim outdoors, or so far into the thing that the walls are gone. The place comes from the topic: a talk about passwords can leave the clubhouse for the pitch at night, seen from the floodlight.

**And make the step large.** Write for every beat where its end frame is seen from (`view`): "low, a hand away", "from above, the whole field", "a new sheet". Two neighbouring beats with the same view are the most common fault of decks built with this skill. Measured on the pictures in `reference/targets`: from beat to beat the composition changes by 0.25 of the full range (middle value), and only 4 of 34 steps stay under 0.10. In the first three decks written with this skill it was 0.11 to 0.13, with 15 of 34 under 0.10. A large step does not make a picture good: over two blind comparisons it has no connection with the grade. It keeps the audience from seeing the same frame twice, no more. The grade follows the light and the idea ([section 7](#7-decide-how-it-is-rendered-and-find-the-shot-nobody-could-film)). Trembling grass, a sway and a slow push do not count. What counts: from wide to close, from above to the ground, to the other side of the thing, into it, out to a landscape, day to night, or a new sheet. `review.mjs` measures it (`small-step`, `standing deck`).

Put the largest reveal inside a beat that runs by itself for 8 to 14 seconds, with no click. Let the picture finish before the caption names it.

## 4. Carry something across every cut

No scene starts from nothing. Choose what is handed over: an object, a shape, a line of light, a surface, a sound. The last frame of a slide contains the thing, the first frame of the next one uses it for something new. Then choose the transition that this object needs (`carry` for a thing that stays while the world around it changes, `portal-in` for a screen, window or plate that becomes the frame, `line` for a horizon, `wash` for water; the whole table is in [choreography](choreography.md#which-cut-for-which-hand-over)). A transition picked for its looks is a screen saver.

Besides the carried objects, the deck has **one running thing** that appears in at least three scenes, grows with the argument and means something else at the end. It can be a tool, a tray, a stamp, a hand, a sound. It carries the callback. Name it in two or three words in `board.running` ("orange earplugs"; without that field the checker takes `story.callback.detail`) and use the same words in the frames, because the checker compares words. Whenever it is in the picture it is whole and lit: a thing cut by the edge of the frame is not planted. And its colour is no colour of the light: orange earplugs on an orange evening table are gone.

## 5. Neighbours never look alike

Vary four things between neighbouring slides: **medium** (a landscape, a room, a thing from close, a night with lights, a printed sheet), **light**, **scale** (hand, room, street, country, sky) and **mood**. Two scenes in a row with the same sky are one scene. After two heavy or dark scenes give the audience light or a joke.

## 6. Spend surprise in two or three places

A deck needs at least two moments nobody expects: the page that talks back, a thing at an absurd size, a familiar object returning in the wrong place, a rule the audience believes in that is broken on screen. Mark them in `board.<scene>.surprise`. If all of them are visual effects, look again: the strong ones change what something *means*.

## 7. Decide how it is rendered, and find the shot nobody could film

Do this when the chain of questions and the objects stand, and before any code. For every scene ask: **"If I could film anything at any scale, in any light, what would make this claim physical?"** Write that shot down first. Then choose the technique that can deliver it. `how` describes the hero, not the place: a scanned padlock in front of a computed field is `scanned`. Never start from the technique you used last.

| What the claim does | `render.how` | Why this one |
|---|---|---|
| it is older, deeper, larger or longer than a life; it grew, eroded, froze or flows; it crosses a border (water, cloud, scale, future) in one move | `traced` | shape, light and air are computed per pixel, so the camera can go from a hand to a horizon without a seam |
| it happens to a thing the audience knows | `scanned` | only a scanned model has the dents and wear people recognise |
| it is a share of land, sea or sky | `landscape` | plots, forests and water can be counted from the air |
| something falls, hangs, pours, tears or breaks | `simulated` | the motion is the argument, so it must be physics and not keyframes |
| it is an amount of the same thing | `crowd` | thousands of instances, each one still readable when the camera is close |
| it was written, promised, printed or signed | `paper` | folds, light through the sheet and ink carry it |
| it stands on paper: a map, a form, a chart, a poster | `print` | the sheet itself is the thing the audience knows |
| it is a word or a sentence that should hurt | `type` | nothing else on screen |

**Flat or deep?** Ask what the thing is in reality. Paper, a map, a poster, type, a chart: flat (`print`, `type`). A bridge, a house, a tool, a machine, a person, an animal: it has a body, so the scene has depth, also when the claim is a mechanism or a ratio. A real wheel that turns another one explains more than the drawing of two circles, and a drawn one looks cheap beside every scene with light in it. Rest for the eye comes from an empty sea, a wide sky or a dark room, not from a drawing. The build stops when a flat scene has a hero with a body. [Flat scenes](flat.md#when-flat) has the templates.

**Look at the deck as one row of pictures.** This is where decks fail even if every scene is fine:

- *Cover the caption.* Would a stranger guess the claim from the end frame alone? "Sleep keeps more words" is not visible as 24 small cards of which some are missing. It is visible as one full and one half-empty box. A comparison has to differ at a glance, by size, height or light, and the difference in the picture has to be the difference in the data.
- *Leave the table.* The first idea is nearly always a thing on a table by a window. One such scene is good, three are one picture. Hang the thing up, sink it, blow it up until it fills the frame, stand it where it is used, or go where its claim happens.
- *Give the light a source.* Two blind critics graded 19 scenes with depth from five decks made with this skill: those with a dark or half-dark place and a visible source (a lamp, a window, a glow, lit windows at night) got 11.3 of 14 on average, the ones in even daylight 8.5. The reference holds 12 in both. So a lamp, a window or a low sun is the safe choice here, and daylight has to be earned: the hero clearly lighter or darker than what is behind it (a white wall before dark trees, a dark tree before the sky), a shadow that falls on something, two colours and one accent, no small thing on a wide lawn at noon. Between the dark scenes put at least one bright picture; coloured paper does it. `review.mjs` reports `lost heroes` and `dark deck`.
- *Change the scale.* At least one scene goes out (a landscape, the sea, a planet) or in (a grain, a cell). The jump is what people remember the next day.
- *A new claim needs a new picture.* If the caption says something else and the picture stays, the audience reads a slide. Either the beat goes into the notes, or something in the world changes with it.
- *Fewer, larger.* If the hero is a group, the group fills a third of the frame. Take away every prop that does not carry the claim.

Then pick **the peak**: one scene, two at most, usually at the shock or at the turn. It gets `"peak": true`, `unfilmable` (the shot in one sentence) and `render.effect` (one expensive effect written only for this scene). Spend about a third of the build time there. The scenes around it stay quieter, so it can be loud. When the deck stands, lay the peak next to the scene before it: if a stranger would call the other one the better picture, the peak is not finished.

**Unfilmable means unfilmable.** The same yard at another exposure, a time-lapse, a shot from a drone or through a macro lens can be filmed, so they are no peak. These cannot: standing inside a thing that has no room for you, a year in one breath, an amount that never lay in one place, the same spot at two times at once, a cut through something that is alive.

Three questions find the peak:

1. Which claim do people nod at but not feel? Usually a quantity of time, size or number.
2. At which scale does it become visible? Go there: into the grain, or so far out that the start is a dot.
3. What is hidden at the start and has been there all along? Light it last. Night to sunrise, fog to clear air and near to far are the same move: the world does not change, the audience sees more of it.

If a scene is `traced`, look first at [worlds](worlds.md#which-world-for-which-claim): fourteen techniques sorted by what the claim says, from an iceberg to a planet. Take the technique, change the motif to your topic, and write the world's name into `render.world`. For a world you write yourself leave `render.world` out and say in `render.why` what it does. For rock, layers and mist read [traced worlds](traced-worlds.md) and start from `new-scene.mjs <id> <folder> traced`. [example-traced.json](../assets/fidelity/example-traced.json) shows the whole way from claim to shot: Earth's age, a column of rock, and a layer too thin to see.

## 8. Take the models from the library

Objects come from the 3D library, never from boxes and lathe shapes. Search before you commit to an object, because a great model of the second-best object beats a poor one of the best:

```bash
node assets/fidelity/models.mjs search "till receipt printer" --sheet sheet.png   # look at the sheet
node assets/fidelity/models.mjs get <id> <task folder> printer --faces 30000
```

The kit makes only what is not an object: terrain, water, sky, clouds, floors and walls, sheets of paper, lines, light and type. Write the model in `board.<scene>.hero.model` by the file name the scene loads (`clock` for `models/clock.glb`), not by its name in the library; for something the kit makes, write `"made": "paper"` (or `terrain`, `water`, `sky`, `light`, `type`, `print`).

## The board block

One entry per scene, in deck order:

```json
"board": {
  "receipt": {
    "claim": "The price on the menu leaves out most of what lunch costs.",
    "shot": "A till in a dark canteen prints one short line beside a tray. Then it does not stop. The receipt runs over the edge of the counter, falls on the tiles and piles up in loose heaps until the counter stands knee-deep in paper.",
    "over": "It won against two receipts of different length side by side: a comparison is read, a printer that does not stop is watched.",
    "asks": "If it is so much, why did nobody tell me?",
    "hero": { "what": "a till receipt that prints kilograms", "made": "paper",
              "why": "a receipt is where a cost is supposed to be written down, and it runs off the counter because the real cost does" },
    "world": "a canteen till before opening, steel counter, strip light, rain on the window",
    "medium": "rendered room", "light": "cold strip light", "scale": "hand",
    "render": { "how": "simulated", "why": "the audience has to watch the paper fall and pile up to feel the length",
                "effect": "a paper strip with its own weight, curl and light shining through the overlaps" },
    "peak": true, "unfilmable": "a till prints one receipt 113 times as long as the last without the paper ever tearing",
    "link": { "word": "but", "carries": "the tray", "line": "The tray looks harmless, but someone kept the receipt.",
              "why": "The tray stays where it is and the till grows around it, because the cost was beside it all the time." },
    "beats": [
      { "frame": "A white receipt the length of a finger hangs from the printer next to the tray", "view": "eye level, an arm away", "change": "the printer prints one short line" },
      { "frame": "The receipt hangs over the counter edge and coils on the tiles in loose heaps", "view": "from the floor, looking up at the counter", "change": "the paper keeps coming and falls to the floor", "fact": "beef-protein" }
    ],
    "onlyHere": "The receipt is 113 times as long as the one beside it, because that is the ratio.", "fact": "beef-vs-peas",
    "surprise": "The printer does not stop when the presenter thinks it will."
  }
}
```

`onlyHere` is one sentence with the detail that would be wrong in any other talk, usually the fact seen as a picture ("one show is six weeks of the allowance"). It needs at least four words that carry meaning, and `fact` names the ledger entry behind it.

`hero.many`: the number of them when the scene shows a dozen or more small ones (51 figures on a field); the checker then does not ask for a file that survives a close-up.

`link.carries` must be visible in both scenes; the checker compares words, so name the thing with the same noun in `carries`, in a frame of the previous scene and in a frame of this one. The words are only the claim. The proof is `cut-<scene>.png` in the review folder: point at the thing in both halves. If you cannot, change a picture, not the word. `link.word` is one of *but, so, therefore, because*. The first scene has no link.

`link.why` is the reason for the cut, in one sentence you could say aloud: why the picture changes here, and why with this cut. It names what `carries` names and says what becomes of it on the other side. "A smooth transition" fits every cut, so it is no reason, and the build stops. If you find no reason, change the cut.

**Neighbours stand on different ground.** Two deep scenes in a row on the same concrete, sand or table read as one scene, whatever happens on them. Change ground, height of the camera and time of day together.

The build prints what the checker finds:

- **Errors:** a scene without an entry, a scene without a `shot` of at least twenty words or without the idea it won against (`over`), a beat without a frame and a change, a missing link, a carried object that appears in only one of the two scenes, a hero without a library model or `made`, a scene without `render.how` and `render.why`, a `why` (hero or render) with fewer than four words that carry meaning, a deck with four or more own scenes and no peak, a peak without `unfilmable` or `render.effect`, `onlyHere` without a ledger fact in a deck with facts, a flat scene whose hero has a body, more than three traced worlds, and every fault in the [script](script.md) of a scene.
- **Warnings:** frames that hardly mention what the shot describes, beats without a `view` or a scene that keeps one view, words from the world of presentations (bars, chart, cube, plinth, network, glowing, icon), a change that is only a camera move, two worlds that read alike, neighbours with the same medium, light or scale, the same link word three times in a row, no surprise in the deck, no running thing in three scenes, a scene file that is still its template, more than two flat scenes in a row, few kinds of light or of scale in the whole deck, more than a third of the scenes on a table, no scene outside the range from a hand to a house.

## Before you write the script

Read the frames aloud in order, without captions, to someone or to yourself. They should be able to retell the argument. Then cover the frames and read only the `link.line` sentences: they should read as one paragraph. If either fails, the fix is here and not in the scene code.

Then every scene gets its [script](script.md). The storyboard says what the picture is, the script says what stands in it, down to the grass at the feet of the lens and the place where every thing ends.
