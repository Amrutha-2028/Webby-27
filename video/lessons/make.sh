#!/bin/bash
# make.sh N : time -> pieces -> sound -> frames -> video
cd "$(dirname "$0")"; n=$1; PY=../vid/cb/bin/python
if [ "$2" != render ]; then $PY lesson.py $n time && node assets.js $n && $PY pieces.py && $PY lesson.py $n sound; fi
if [ "$2" != prep ]; then N=$($PY -c "
import json;print(int(json.loads(open('out/L$n.js').read()[8:-1])['dur']*12))"); OUT=out/s$n-f node shot.js $n all 0 $N ${W:-3}
ffmpeg -v error -y -framerate 12 -i out/s$n-f/f%04d.jpg -i out/a$n.wav -vf fps=24,format=yuv420p -af loudnorm=I=-16:TP=-1.5:LRA=11 -c:v libx264 -preset fast -crf 27 -tune film -maxrate 9M -bufsize 14M -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest out/lesson-$n.mp4; ls -la out/lesson-$n.mp4; fi
