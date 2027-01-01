#!/bin/bash
# tool.sh build <scene>             builds out/repair/<scene>/deck.html (about 10 s), prints errors
# tool.sh shot <scene> 1:6,2:7 name [1920x1080]   pictures of these moments (beat:second) into out/repair/<scene>/pic/<name>/
# tool.sh motion|load|metrics|test ...  passes the rest to the tool of that name
source /tmp/claude-0/s/735892552671/scratchpad/env.sh; cd /home/user/cinema-deck-studio; F=skill/cinema-deck/assets/fidelity; L=/tmp/claude-0/s/735892552671/scratchpad; D=out/repair/$2
case $1 in
  build) node $F/build.mjs $D/topic.json $D/deck.html --draft > $D/build.log 2>&1 && echo built || { grep -v "UNDICI\|trace-w" $D/build.log | tail -8 | cut -c1-400; exit 1; };;
  shot) for k in 1 2 3 4 5 6 7 8 9 10; do for l in render.lock render2.lock; do flock -n -E 99 $L/$l node $F/film.mjs $D/deck.html $D/pic/$4 $2 --at $3 --size ${5:-1920x1080} > $D/shot.log 2>&1; r=$?; [ $r = 99 ] || { tail -1 $D/shot.log | cut -c1-300; exit $r; }; done; sleep 6; done; echo "both render places are busy, try again";;
  *) t=$1; shift; flock $L/render2.lock node $F/$t.mjs "$@" 2>&1 | grep -v "UNDICI\|trace-w" | tail -25 | cut -c1-300;;
esac
