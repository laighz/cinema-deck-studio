# film: repair notes, last state

State after the judgement of round 2 (two blind critics, one stranger) and the last change, which touched beat 2 only:
- Beat 3, magnifier: confirmed, 2:0. Not touched since.
- Beat 1, rolls: 1:1. Stays.
- Beat 2: round 2 lost 0:2 because of the beam. The beam and all that belonged to it are out. **Nobody has seen the new beat 2 yet.**

`faults.jpg` shows round 2, its rows of beat 2 are no longer valid; `film-2.png` is the new picture. Round 2 is kept in `../hand-over-round2/`.

## 1. Rolls of film (beats 1 and 2): 1:1 with the critics in beat 1
- **Cause, old scene:** each roll was a closed disc with a painted spiral, half cream and half brown: a cinnamon roll. The loose end hung sideways and turned into a blue lump under the blur of beat 1.
- **Cause, round 1:** the real spirals were there, but pictures ran over all turns, the shade threw its blue on them and a gloss of sky lay on top: glassy blue-grey. Three rolls stood in front of each other.
- **Change:** two rolls in a basket instead of three. The big loose one shows its flat side: 2.5 wide turns of dark amber brown with a thin cream edge, between them the close turns as fine dark lines, one black hole in the middle. The tight one sits on a steel core with three spokes. Film takes 75 % warm light in every shade, the gloss of sky is gone. Only the loose end shows pictures, in honey and cream.
- **Tried and thrown out:** cream edges of 2 cm. They read as a cinnamon roll again; now 1.25 cm.
- **Still weak:** in beat 1 the holes on the loose end are only a darker edge. In beat 2 the big roll is 45 pixels wide and close to a drawing.

## 2. Left block, strips as film (beat 2): confirmed by both critics in round 1, not changed since
- **Cause:** 13 strips in every rank on one grid, almost all 36 or 42 pictures long and hung at one height, so tops and feet made two straight lines; behind every gap stood the next rank. From 12 metres on the holes were lost (the small sheet of pictures has 2 pixels for an edge), so only the bars between the pictures were left: a bead curtain.
- **Change:** a way 1.3 m wide runs through the block exactly along the look of beat 2, one sees boards, planters and garden through it; air beside the strip with the crack; three strips hang loose in front; lengths of 24 to 42 pictures, cords up to 2 m, more turns and twist. What hung in the way (50 strips) hangs behind the lens now, where no beat looks. All far strips, also on the right: a clear dark margin with holes drawn on the spot, two for a picture instead of four; pictures of different brightness from strip to strip and shot to shot, one strip in seven glows.
- **Still weak:** farther than about 35 m the holes melt into a lighter edge. Right of the gap, behind the ladder, the strips still stand fairly close.

## 3. The picture with the crack (beat 2): mark taken out
- **What was tried:** round 1 and 2 let a ray end on the picture, with a round light behind it, its strip darkened and, in round 2, the hall a tenth darker. Both critics: a pasted-on stripe, a searchlight, an orange spot and a dark pole like a defect.
- **Why it failed:** nothing in the picture cut the light to that shape, and the place where it ended was ten pixels wide. The light was there for the plot, not because of the hall.
- **Change:** ray, round light, darkened strip, darker hall and weaker sun are deleted from the code, not switched off. Light of beat 2 is the old one: right block +0.5 %, corner with the sun +0.7 %, floor +0.9 %, aisle +0.3 % against the old scene. The strip hangs in the tone of its neighbours. Finding the picture is the action of beat 3.
- **Ladder:** stays 30 cm farther left. The aisle is more open that way, and beat 1 shows the ladder too and had to stay the same.
- **Beats 1 and 3, last frames against round 2, pixel by pixel:** beat 1 identical. Beat 3 differs in 1.2 % of the pixels by 1 step of 255 (probably rounding in the shader of the ray, which lost one factor), not visible.
- **Open:** the flight of beat 3 (about 1 to 4 s) still has the ray of the old scene. It was there before the repair and its roof flap is hardly seen in the picture, so the new rule about beams may hit it as well. Not touched, because beat 3 was to stay.

## 4. The picture in the magnifier (beat 3): confirmed by both critics
- **Cause, old scene:** a drawing of its own, flat light grey with one airbrushed orange cloud. None of the other pictures is made like that.
- **Cause, round 1:** the steel was right (both critics), but its rust patches were as dark and as large as the crack and drew the eye away from it.
- **Change:** steel, rivets, seam and grain stay. The large patches are gone; pale rust only round some rivets, below them as thin runs, and in flakes along the crack. Rust covers 9 % of the girder instead of 29 %. The crack is one dark line, wide at the upper flange and narrow below, with one lit edge on its right side all the way down; one short fork instead of three.
- **Still weak:** the rings of rust round the rivets are a little regular. The blur behind the words is not pixel for pixel the old one, because the left block changed.

## 5. Headline of beat 2: better, not changed in round 2
- **Cause:** not the iron (that had been calmed before) but the thin pale bars of the glass, almost as light as the small lines of text.
- **Change:** behind the words they have 38 % of their strength, and come back with the iron when the words go.

## One general rule for the skill
**A thing in a pattern is recognised by its edge, and the edge is what distance takes first.** Ask of every thing that stands in rows what names it (film: holes along both sides; a book: the white block of pages; a ladder: the gap between the rungs). Draw exactly that on the spot, larger and fewer the farther away it is, and let the rest blur. Rows themselves get three lengths, three heights and one gap that runs along the look of the lens: a gap that only exists in the plan is closed by the next rank.

**About beams: a ray needs a thing in the same picture that cuts it out of the light** (a hole, a flap, a gap between two boards), large enough to be seen, and the ray starts there. If nobody can point at that thing, there is no ray; the light stays soft. What the eye has to find is found by the lens or by calm around it, never by an invented beam.

## Lines of the script that no longer fit
- Plan, film strips: 172 left is now 122 left, 50 behind the lens from z = 3.2 to 9.6; lengths 24, 30, 36 and 42; ranks at z = -12.8 and -14.4 at the far left.
- Things, baskets: two rolls in each, 33 and 47 cm across, the tight one on a steel core.
- Ladder: 30 cm farther left (x -2.5).

## Numbers
| | old | new |
|---|---|---|
| triangles in the picture, beat 1 / 2 / 3 | 625,831 / 679,126 / 573,490 | 628,303 / 681,598 / 574,258 (+0.4 % at most) |
| triangles, all passes | 1,085,254 / 1,139,501 / 1,026,787 | 1,090,198 / 1,144,445 / 1,029,043 (+0.5 % at most) |
| draw calls in the picture | 55 / 65 / 58 | 56 / 66 / 59 |

Motion: 3 beats, 0 without a main action, peak .41 / .61 / .77 (old .41 / .58 / .65), no flash or jump reported, every large movement has its sound.
