# The model scene, pass by pass

The order: [handoff/MODEL-SCENE.md](handoff/MODEL-SCENE.md). The scene: `stopped` of the bridges deck, above all its last frame. After every pass two blind critics get three pictures in different order, without knowing which is which: the old scene, the new one, and the target `skill/cinema-deck/references/targets/futures-3.jpg`. They say which one looks cheapest and which one deserted. The user judges last.

| Pass | What was built | Cheapest, critic A / B | Most deserted, A / B | Place of the new frame, A / B (craft) |
|---|---|---|---|---|
| 1 | light and air on grey bodies | new / new | old / old | 3 / 3 |
| 2 | water, bank, sky | old / new, both slightly | old / old | 2 / 3 |
| 3 | density, things close to the lens | old slightly / old clearly | old / old | **1** / 2, slightly behind the target |
| 4 | life without people | old clearly / old clearly | old / old | **1** clearly / **1** slightly |
| 5 | taking away | old slightly / old slightly | old / old | **1** clearly / **1** slightly, but both prefer pass 4 as a whole |
| 5b | the warmth of 4 joined with the bridge of 5 | old clearly / old slightly | old / old | **1** slightly / **1** clearly; against pass 4: 4 better slightly / 4 better slightly, the bridge leads in 5b / in 5b |

## Numbers
| | old | 1 | 2 | 3 | 4 | 5b | target |
|---|---|---|---|---|---|---|---|
| copies | - | 13,346 | 171,600 | 98,572 | 90,952 | not counted | 152,380 |
| triangles, millions | - | 2.54 | 1.27 | 2.58 | 2.31 | 2.27 | 2.75 |
| fine detail, mean second difference | 9.6 | 11.8 | 26 | 26.9 | 26.5 | 23.5 | 23.6 |
| saturation | .25 | .26 | | .36 | .34 | .35 | .34 |
| darker than 25 | 0 % | 4.8 % | | 2.6 % | 3.2 % | 1.6 % | 4.8 % |
| lighter than 234 | .8 % | 3.6 % | | 2.9 % | 3.1 % | 2.7 % | 5.2 % |

The old scene is computed per pixel and has no copies to count. Speed is unmeasured, there is no graphics card here.

Triangles count the main picture. In 5b shadow and river mirror add .87 million, 3.14 million altogether in 127 draw calls.

![old, 1, 2, 3, 4, 5b](model-scene/passes.jpg)
![evening, old and new](model-scene/evening.jpg)

Code, models and notes of the last version: `evals/model-scene`. It is not in the bridges deck yet.

## What each pass taught
1. **Grey first works** [judged]. Without one colour of a thing the frame felt less deserted than the finished old scene. Depth came from three things: overlap, a pale step from layer to layer, and blue shade under warm light. Faults of construction were visible at once and both critics named the same ones: a jetty that touches no shore, a tree without a foot, boats at equal distances.
2. **Two bad things in front cost a good picture** [judged]. Water, sky and light stood beside the target, and one critic still called the frame the cheapest of the three: a boathouse of plain blocks and a tree like a pole with an umbrella. What stands closest to the lens has to be the best thing in the picture, or it goes.
3. **A real branch cut by the frame, a real cabin, a lawn that lies in the wind** [judged] moved the frame from third place to first and second. More copies were not the reason: the number went down, because 80,000 tufts of four blades replaced 160,000 single blades.
4. **Figures were called shop-window dummies** [judged], in ours, and "confetti" or "pegs" in the target. The user took the people out during pass 2.
5. **Life needs no figures** [judged]. Smoke, a steamer with its wake, traffic with uneven gaps, lit windows, washing, bicycles: one critic calls this frame the most alive of the three, the other puts it "very close" behind the target, whose people he calls "tiny coloured pegs, more symbolic than felt". Every trace belongs to a place, and one wind moves all of them.
6. **Single frames hide a beat without an event** [judged]. The evening looked finished as a picture. The film sheet showed nine seconds of the same picture: the camera move of the old scene had been lost while the world was rebuilt.
7. **Taking away can take the warmth** [judged]. Pass 5 made the hut grey, the town dull, the fields a lawn and the garden a rail. The critics got the frames of pass 4 and 5 side by side, unmarked: both say the bridge leads more clearly in 5, and both prefer 4. What helped the bridge was its dark lower edge, not the missing colour around it. Compare every pass with the pass before it, not only with the target.

## The verdict

The user, 26 December 2026: "The scene already looks very good." They took 5b over pass 4 "because the trees at the left in the background are better and more detailed". In pass 4 those woods were smooth lumps (`lump`), in 5b every crown has 88 leaves at its rim (`foliage`). No people, in the other scenes neither.
