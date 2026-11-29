#!/bin/sh
# Re-extract reference frames from the recording: ./scripts/extract-frames.sh [seconds-per-frame] [width]
set -e
STEP=${1:-4}; W=${2:-960}
mkdir -p reference/frames
ffmpeg -v error -i reference/recording.mp4 -vf "fps=1/$STEP,scale=$W:-2" -q:v 4 reference/frames/t%03d.jpg
