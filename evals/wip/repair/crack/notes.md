# crack: what was repaired

Files: `crack.js` (the scene), `script.md` (the plan with the lines that changed), `faults.jpg` (old left, new right), `crack-1..3.png` (last frames), `count-lights.py` (counts the lights in a frame).
Camera, words, numbers, seconds, sounds and the lit spot on the steel are untouched. No new asset.

## 1. Hair (beat 2)
- **Cause:** `hair()` had a sine of 21 waves per hundredth of an inch on its radius: that was the thread of the rod. Its light came from `beam()`, which is zero outside of the crack, so the right half was black and only a rim light drew it.
- **Change:** one middle line (`line`), one radius (`thick`), one light (`thread`). Light goes in on top, is gathered and leaves below as a warm band, the rims are dark, one narrow white line runs along the top, and flat scales change only this line. Radius uneven by 8 %, right end cut at a slant, left end runs out into a tip, a soft wave. `shade()` works out the soft shadow on steel and rust from the same middle line. Thickness .003 in as the script says.
- **Still weak:** the scales are about two pixels wide and hardly seen at 1920. The shadow breaks up where the steel is rough.

## 2. Boot prints (beat 1)
- **Cause:** one outline pressed evenly into the height picture, with a gaussian bump all round it (the raised rim) and a sine of .1 as tread. 23 points per inch cannot hold a tread. The warm light knew no shadow, so the bottom was as warm as the top.
- **Change:** ball and heel apart, the waist hardly pressed; bars in a soft V with lugs on both sides, in the heel a horseshoe round short bars, every field of its own depth; steep edge with slabs broken in, a few lumps beside it, no rim. Every step has its weight (toe or heel), its damage and its turn (`GAIT`). Height picture 3,072 x 640 instead of 1,536 x 192, painted once at the start. The warm light from the joint is stopped by the edge (`pit`, seven reads of the same picture), so the inside is blue and the far wall warm.
- **Still weak:** the steep walls show faint upright grooves, because a height picture is stretched there.

## 3. Left and right edge (beat 3)
- **What they were:** the two faces of the broken bar. Steps of .016 in along the crack, seen at 3 to 10 degrees, hid each other and became black and blue ribs; and 75 hundredths down the light ended in black, so the wall had no edge.
- **Change:** large flat slabs as steel breaks (`slabs`), walls a little steeper (.86 instead of .95 sideways per depth), light from the river on the faces, a pale edge against the water, and the rust lip of beat 2 in dim light. The river is 3 to 4 % narrower on each side.
- **Still weak:** the slabs are a little large for steel; somebody who has not seen beat 2 may say rock.

## 4. 46 lights (beat 3)
- **Cause:** places from a dice that allowed .5 in both directions: the closest two stood 9 px apart, and glows of 1/r² filled the gaps.
- **Change:** 46 written places (`LIGHTS`, found with a search for the largest smallest distance, closest two 26 px at 1080), gaps and sideways steps all different, a glow that ends, a faint common glow. 
- **Proof:** see the last lines (count-lights.py).

## 5. Flashlight (beat 1)
- **Cause:** in the script a hand below the picture held it, and nobody can see that hand. The cone was sampled evenly over 45 inches, one or two of 18 samples met it.
- **Change:** it lies with its neck on a heap of snow with a pressed bed and a contact shade. It turns on that neck between 1.2 and 3 s (before: about its tail); the place and the direction at the end are the old ones. The cone is sampled by angle as the lamp sees it, starts as wide as the glass, ends at the steel, and flakes light up in it. It fades while the lens dives in. The old haze had a hard edge in the slit at 2.4 s of beat 2; that is gone as well.
- **Still weak:** the cone is only .1 to .2 of the picture wide before it meets the steel, so most of it is seen in front of the lit steel, where it is faint.

## Rules for the skill
1. **A thing that somebody off screen holds, hangs in the air.** Whatever reaches into the picture needs its support in the picture: it lies, leans or hangs on something that is seen, with a contact shade.
2. **Relief seen at a grazing angle turns into stripes.** Below 15 degrees only large tilted faces can be read; small steps hide each other. And a surface needs an edge: do not let light end in black where the thing ends.
3. **If a number is meant to be counted, count it.** Write the places down, take the smallest distance on the screen, count the bright spots in the last frame with a script.
4. **A sine is never a texture of something grown.** It reads as a thread, a bead or a grille.
5. **A print is a negative:** the gaps of the sole stand up, the edge is steep and broken, no even rim round it, and the light that reaches the bottom is another one than on top.
