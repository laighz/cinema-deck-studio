# charts: what was repaired

**Needs one line in the topic:** `"stool": "models/stool.glb"` in the `assets` of the scene (library "Painted Wooden Stool", Poly Haven, CC0; file in `models/`). `topic.json` here has it, `script.md` here has the changed lines on corridor, opening and steam.

## 1. Beat 2: door and corridor as a tilted slab
- **Cause.** The corridor was a box turned by 20° whose straight front end stood in a hole of the wall. Its right corner came 24 cm out into the room, its left corner stayed 32 cm behind the wall: that gap was the dark wedge. Wall 10 cm, no frame, no threshold. The smear: the light of 16 lamps was pushed about by noise. And the sheet with the rain outside ran right through the corridor.
- **Change.** A wall of 26 cm with an opening in it, lining and frame of wood, a strip of brass. The corridor starts at the back of the wall, its floor is cut along the wall and has the height of the floor in front. Its two lamps lie on it as two soft ovals without noise. The first lamp now stands in the corridor and shines into the room through the opening only (the scene asks for every point whether the line to the lamp passes the opening). The rain sheet ends before the corridor.
- **Still weak.** The warm light on the blue floor turns rose, not gold.

## 2. Beats 1 and 3: the corridor as a flat picture of a tunnel
- **Cause.** The lens stood exactly on the middle line of the corridor, and everything in it came in pairs: that gives nested frames, whatever the light does.
- **Change.** Turned to 14°, so the right wall is seen along its length and the left one not at all. 7.8 m long instead of 23.5, then a bend to the right. Doors and lamps on the right only, windows on the left: at night blue, in the morning bars of sun on floor and wall. At its end a window, a stool and a plant. Its light falls on the floor before the door (beat 2) and on the far edge of the counter (beat 1).
- **Still weak.** In double size a thin dotted line can be seen at the edge of the second door. The bend shows as an edge and a strip of lit wall, not as a second corridor. The corridor takes a little less of the picture than before (x 72-94 instead of 72-100), because the right side of the frame has to be seen.

## 3. Beat 3: steam as a white column
- **Cause.** 40 round puffs that grow to three times their size on one spot: they melt into one cloud.
- **Change.** One sheet that turns to the lens and draws two thin ribbons. Each turns on its way, so it is thin and bright on edge and wide and pale when flat. Four eddies ride up with them and curl them. Gone after one and a half mug heights; phone and corridor can be read through it. Colour by the hour: grey-warm at night, warm white in the morning.
- **Still weak.** Now and then the two strands lie over each other for a second. In beat 2 the steam is only a few pixels high.

## Rules for the skill
- **A lens on the middle line of a corridor, a street or an avenue makes a tunnel of frames.** Stand beside the line or turn the corridor away from it (here 6° were enough), put the lamps on one side, and let something stand at the end.
- **Whoever turns a room behind a wall cuts it along the wall.** A turned box in a hole sticks out on one side and gapes on the other. An opening needs four things: thickness, frame, threshold, and a lamp behind it that shines through the opening only.
- **Steam over a cup is two ribbons, not puffs.** `smoke` of `kit.living` is for chimneys.

## Measured
- Triangles in the picture, beats 1 / 2 / 3: 294,632 / 280,246 / 294,878; today 291,291 / 281,312 / 291,537. At most 1.2 % more.
- Motion, peak of the beats: 0.386 / 0.524 / 0.841; today 0.403 / 0.536 / 0.811. No flash, no beat without its main action, over after 4.5 / 4.8 / 3.5 s as before.
- Left of x 50 the last frames differ from today's by 1 to 6 of 255 on average (rain, grain, leaves). Right of it, in beat 1, the wood and sheets round mug and telephone differ by up to 15: other steam, and the lamp now stands further back in the corridor.
- Built with --draft; the strict build and `npm test` were not run.
