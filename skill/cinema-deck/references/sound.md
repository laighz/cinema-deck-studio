# Sound

The sound of a deck comes from a book of fixed parts, not from the scenes. A scene names a scheme, a place and its effects; the renderer calculates everything in the browser. Only a sound the book does not have comes as a file (see below). That keeps every talk in the sound world of the reference: same tuning, same rooms, same loudness.

Listen first: `node assets/fidelity/sounds.mjs` writes `out/soundboard.html`, a page with every part on it. `--list` prints the names.

## What a scene says

```json
"sound": { "scheme": "climb", "place": "city" }
"sound": { "song": "stroll", "place": "canteen", "placeLevel": 0.8 }
"sound": { "scheme": "work", "place": "kitchen", "tools": ["chop", "clink", "stamp"] }
```

- `scheme` or `song`, never both. A scheme is the normal case. A song belongs to scenes where the picture stands still and the presenter talks, and to the one tune that returns at the end.
- `place` is the room. Neighbouring scenes in the same room keep the same place.
- A beat may set `music` (`hint`, `build`, `full`, `hush`, `drop`, `slow`, `rush` or 0 to 1) and `room` (0 to 1, how loud the place is). Without them the first beat hints, the middle builds, the last one plays in full.
- Effects are fired by the scene module at the moment something lands, opens or breaks: `cues.update(state, [[p > .3, 'plate', { gain: .8, pan: -.2 }]])`. Take the effect that names the real thing: `register` for a till, `snowstep` for a step in snow.
- The deck may set `"sound": { "theme": [8, 0, 12, 9] }`. Without it the tune is drawn from the title, so two talks never share one.

The build stops on unknown names and on scenes that make their own sound. It warns when a scene has no sound, when neighbours use the same scheme, and when a talk uses more than four songs.

## Choosing a scheme

Ask what the claim does, not what it is about. A cost that never stops rising is `climb`, whether it is rent or CO₂.

| Scheme | It says | From beat to beat | Fits | Place | Reference |
|---|---|---|---|---|---|
| `figure` | Something is put together piece by piece. | First beat: only the place. Every further beat, and every effect the scene plays, adds a note to a small figure. | opening, building an idea | `office` | `office` |
| `climb` | It keeps growing and there is no top. | An endless rise, faster with every beat. Last beat: everything falls away to a thin line. | growth, cost, scale | `city` | `tower` |
| `trial` | Something strains, and then it holds. | Two notes rub against each other, louder with every beat. Last beat: one hit, then a wide open chord. | conflict and relief | `storm` | `boat` |
| `echo` | The same thing happens at every size. | One tune, joined by itself at half and double speed. Last beat: an endless fall through all speeds. | patterns, feedback, self-reference | any | `loop` |
| `gather` | One becomes many. | Single voices, then dozens, talking in the notes of the theme. | crowds, adoption, networks | any | `swarm` |
| `dread` | A small thing has started something big. | A quiet room with little knocks. Seven seconds into the second beat a low chord is there that was not there before. | risk, chain reactions | `library` | `dominoes` |
| `deadline` | Time is running out. | The clock slows down while everything between its ticks gets faster. | pressure, schedules, limits | `office` | `calendar` |
| `dawn` | After a long dark there is light. | A few glass notes. Last beat: a sunrise of sixteen voices over nine seconds. | discovery, solution, hope | `night` | `lamp` |
| `flood` | It gets so much that it turns into one thing. | A breathing chord, twice as fast every few seconds, until it stands still as one tone. | overload, mass, saturation | any | `selectall` |
| `miss` | A small error grows with the distance. | One steady tone, a second one drifts away and beats against it. Last beat: nearly silent. | precision, error, misunderstanding | any | `aim` |
| `fork` | There are two ways this can go. | A machine in the left ear, a garden in the right. The last beat (or ctx.audio.param('mix', 0…1)) decides. | choice, comparison of futures | any | `futures` |
| `rewind` | Look at what it was before. | The theme backwards, slower and slower. | memory, consequence, cleaning up | `library` | `pile` |
| `open` | Your turn. | The place alone. After five quiet seconds one soft unfinished tone. | questions, last slide | `office` | `questions` |
| `reveal` | And there it is. | One held note, brighter with every beat. Last beat: a hit, then the theme in full. | result, product, name | any | new |
| `work` | This is how it is made. | The scene's own noises (`tools`) fall into step, one more with every beat, the theme walks in the bass. | process, production, routine | `machine` | new |

The last column names the scene of the reference whose sound does the same job. What the reference does there, and what the scheme keeps:

- The opening has only room tone. The first musical note comes when the first thing is selected, so the audience hears the talk being built.
- The endless climb uses a rise that never arrives anywhere. At the last beat it drops 15 dB to a thin line, and the number on screen gets the silence.
- The storm rubs a semitone until everybody waits for it to stop. The release is a wide chord with one low hit under it.
- The dread chord starts seven seconds after the beat, while the presenter is speaking. Nobody hears it begin.
- The clock slows down while the noises between its ticks speed up. Two opposite movements read as pressure.
- The sunrise needs nine seconds. The scene leaves it that time.
- The questions slide is nearly silent. After five seconds without a word a soft note keeps the room from feeling broken.

## Songs

| Song | Sounds like, fits |
|---|---|
| `stroll` | Marimba and bass out for a walk. Everyday life, light humour. |
| `clockwork` | Ticks, glass and plucks. Systems, plans, numbers that add up. |
| `pulse` | Bass and strings with a kick. Progress, technology, momentum. |
| `drift` | Slow chords, single glass notes. Space, nature, thinking. |
| `nocturne` | Felt piano. A personal story, loss, honesty. |
| `elegy` | Strings and one singing line. Damage, farewell, respect. |
| `march` | Drums, low strings, horns. Power, effort, a fight. |
| `chase` | Short bows, always a step higher. Competition, urgency. |
| `lullaby` | A music box. Childhood, animals, irony. |
| `anthem` | Organ, strings and horns. The high point, the call to act. |
| `groove` | Bass riff and claps. Money, food, attitude. |
| `weave` | Two marimbas drift apart and meet again. Patterns, variation. |
| `suspense` | A heartbeat and a semitone. Danger, waiting. |

Pick one main song for the talk and bring it back at the end. In the first third of a talk a song plays only the first half of the tune; the second half is there when the talk returns to its opening picture. If two scenes in a row use the same song, it runs on without a gap.

## Places

| Place | What you hear |
|---|---|
| `canteen` | Many people eating: voices, cutlery, a chair, far away the till. |
| `kitchen` | Extractor hood, a knife on a board, something in the pan. |
| `office` | Air conditioning, keyboards, a printer now and then. |
| `library` | A clock, pages, a pencil, somebody coughs. |
| `lab` | Freezer hum, a slow beep, bubbles in glass. |
| `crowd` | A full hall before it starts. |
| `street` | Cars passing, footsteps, a horn. |
| `city` | The town from high up: a low roar, sirens far away. |
| `train` | Rolling, a joint in the rail every second. |
| `machine` | A hall with a press, a robot arm and steam. |
| `servers` | Fans and relays. |
| `field` | Wind over grass, birds, bees, cattle far off. |
| `forest` | Leaves, birds, a woodpecker, a trunk creaks. |
| `snow` | Almost nothing, gusts, ice settling. |
| `night` | Crickets on both sides, an owl. |
| `rain` | Rain on leaves and on a roof, thunder far away. |
| `storm` | Gusts, thunder, wood under load. |
| `shore` | Waves every six seconds, gulls. |
| `underwater` | Pressure, bubbles, a whale. |
| `cave` | Drops with a long tail. |
| `fire` | Crackling, embers. |
| `space` | A low station hum, a ping. |

## Effects

- From the reference: `tick` `click` `type` `select` `delete` `whoosh` `thud` `snap` `riser` `boom` `shimmer` `pop` `drip` `creak` `wave` `paper` `slam` `domino` `bell` `sub` `rise` `splash`
- Animals: `cluck` `moo` `bark` `chirp` `gull` `owl` `buzz`
- Shop and table: `register` `coin` `print` `drawer` `clink` `plate` `tray`
- Room: `chair` `door` `knock` `switch`
- Paper and hand: `stamp` `write` `scissors` `rip` `page` `tap` `match`
- Kitchen: `crackle` `sizzle` `chop` `pour` `bubble`
- Outside: `step` `snowstep` `gravel` `rustle` `rocks` `ice` `gust` `thunder`
- Machines: `gear` `servo` `engine` `horn` `pass` `beep` `alarm` `shutter` `spark` `steam` `press`
- Body: `heart` `breath` `applause`
- Signals: `chime` `ping` `gong` `swell` `fall` `tada` `wrong` `count` `glitch` `spring` `bounce`

Four to eight effects per scene are enough. Repeat one effect with rising `pitch` for a row of things that land. Movement that lasts goes to `ctx.audio.param(name, 0…1)` every frame: `wind`, `water`, `hum`, `tension`, `speed`, and `mix` for the scheme `fork`.

## A sound the book does not have

The book is good at beats, music and rooms and weak at everyday things. A listening model (below) was asked about its 78 effects that name a real thing: it named 12 at once. When a scene hangs on a sound, give the talk its own:

```json
"sound": { "own": {
  "creak": { "file": "sounds/creak.wav", "hear": "steel creaking under heavy load", "from": "made with earshot, door/creak" },
  "crackle-ice": { "file": ["sounds/ice1.wav", "sounds/ice2.wav"], "hear": "ice cracking on a lake",
                   "from": { "name": "Lake ice", "author": "…", "licence": "CC BY 4.0", "url": "https://…" } }
} }
```

- The block stands at the top of `topic.json`. Scenes play the name like any other effect. A name from the book replaces that effect in this talk only.
- `file` is a WAV of at most 8 s beside the topic file, or up to six takes that alternate. The build embeds it in mono, sets its loudness and sends it through the same rooms as the rest. About 65 KB per second in the deck.
- `seconds` cuts it. Whatever lasts in the picture (a pen, a saw, a tap) must sound as long as it is seen, not longer.
- `hear` is one sentence: what a stranger should hear. `from` is where it comes from, and the build stops without it. A recording needs name, author, licence and url. CC0 and CC BY pass, NC and ND do not. The credit of a CC BY sound goes into the speaker notes by itself.
- **Listen to every recording before you embed it, and open its licence page.** A search result is not a licence.

`listen.mjs` makes such sounds and tells you what can be heard in them:

```bash
node assets/fidelity/listen.mjs --topic topic.json                                    # every effect and place this talk plays
node assets/fidelity/listen.mjs --make "steel creaking under heavy load" sounds/creak.wav \
     --ask "metal creaking" --ask "a heavy door creaks"                               # takes compete, the best one stays
node assets/fidelity/listen.mjs --pick "a heavy metal bar snaps" a.wav b.wav          # which of these files is it?
node assets/fidelity/listen.mjs --page listen.html old/ new/                          # a blind page for people: which of the two?
```

It works with [earshot](https://github.com/Leonxlnx/earshot) (MIT), which draws sounds with code and listens with two public models. It is not part of the skill; the first call prints how to install it (Python, about 3 GB). Without it everything else works as before.

What the ear is good for, and what not:

- It answers one question: does this sound like the thing it is named after? `clear` means both models put the right sentence first among 70 or more. It has no taste and does not know whether a sound is beautiful, too long or wrong for the moment.
- Deep and abstract sounds (`boom`, `sub`, `thud`) confuse it. `unclear` is a reason to listen yourself.
- Judge a sound at the pitch the scene plays it at. A bright creak at `pitch: .5` is another sound.
- A person decides. `--page` shows pairs without saying which side is new.

## Sound on the picture

`motion.mjs` writes down every effect with its second and holds it against the picture. It reports a large movement without an effect within .6 s, and a loud blow (`gain` .5 or more) while the picture stands still. A flight that swells with `audio.param("wind", …)` has its sound; the check cannot see that one. Otherwise repair the cue in the scene, not the number in the check. `sounds.mjs --deck topic.json talk.wav --cues out/deck-motion.json` then writes the whole soundtrack with all effects at their seconds.

## Why it sounds like one piece

These rules come from measuring the reference. `sounds.mjs --check` tests them for every part.

1. **One root.** Every pitched sound is a whole-number multiple of 36.708 Hz, the overtone row of a low D: 8 9 10 11 12 13.5 15 and their octaves. Effects with a pitch snap to that row. In the reference 64 to 100 % of all tones lie on it; new parts need 60 %.
2. **One tune.** Songs and schemes play the theme of the deck.
3. **One loudness.** Music sits at −24.5 LUFS, rooms between −45 and −24, quiet scenes of the reference at -44.1 and -46.3. The trims are in `sound.levels.json`.
4. **Dark, never sharp.** Energy above 4 kHz stays 14 dB below the rest.
5. **The same rooms.** Everything goes through the reference's small room and hall.
6. **Silence is a part.** After 24 seconds music steps back for the voice. `hush` and `drop` leave the room alone.

## Adding a part

Add it to `assets/fidelity/sound.mjs` with the building blocks at the top of the file (`tone`, `sweep`, `noise`, `struck`, `throat`, `grains`, `brass`), and describe it in `soundbook.mjs`. A place is made of `p.air` (never stops), `p.every` (happens now and then) and `p.clock` (regular). A scheme answers `beat({ x, end, first })` and `step(t, until)`. Then run:

```bash
node assets/fidelity/sounds.mjs --calibrate <name>   # sets its loudness
node assets/fidelity/sounds.mjs --check              # all parts against the reference
node assets/fidelity/sounds.mjs --schema             # sound.schema.json for editors and agents
node assets/fidelity/sounds.mjs --deck topic.json soundtrack.wav   # the whole talk as one file
```

The check measures, it does not listen. Play a new part on the sound board before a talk depends on it.
