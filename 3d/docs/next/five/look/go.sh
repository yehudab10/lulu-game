#!/bin/bash
# go.sh TAG SC  (env passes) → log + sheets
cd /home/user/story-people; export TAG=$1 SC=$2; D=/tmp/claude-0/s/809401167616/scratchpad/look; rm -rf $D/$TAG; $D/run.sh > $D/$TAG.log 2>&1; cd $D; python3 sheet.py $TAG.jpg ${COLS:-6} ${CW:-420} $(ls $TAG/*.png | sort -t- -k1,1 -k2,2) ; grep -v '^[a-z0-9]*-[0-9.]*png' $TAG.log | cut -c1-300 | tail -${TL:-25}
