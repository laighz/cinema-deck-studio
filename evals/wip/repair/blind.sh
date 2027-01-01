#!/bin/bash
# blind.sh <scene>: blind pairs old (today's deck) against new (hand-over) into out/repair/blind/<scene>/a and b
source /tmp/claude-0/s/735892552671/scratchpad/env.sh; cd /home/user/cinema-deck-studio; s=$1; D=out/repair/blind/$s; mkdir -p $D/{old,new,a,b}
cp out/strangers/$s-?.png $D/old/; cp out/repair/$s/hand-over/$s-?.png $D/new/
# page numbers in the corner differ between a whole deck and a deck of one scene and would tell the version: cover them on both sides
python3 - $D/old $D/new <<'PY'
import sys,glob
from PIL import Image
for d in sys.argv[1:]:
    for f in glob.glob(d+'/*.png'):
        i=Image.open(f).convert('RGB'); w,h=i.size; b=(int(w*.945),int(h*.925),int(w*.985),int(h*.975)); i.paste(i.crop((b[0]-(b[2]-b[0]),b[1],b[0],b[3])),(b[0],b[1])); i.save(f)
PY
node skill/cinema-deck/assets/fidelity/pairs.mjs $D/old $D/new $D/pairs 2>&1 | tail -1; cat $D/pairs/key.txt; cp $D/pairs/a/* $D/a/; cp $D/pairs/b/* $D/b/; ls $D/a
