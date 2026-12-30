#!/bin/bash
# look.sh <worktree> <tag> <W> <H> <SC> — pictures of a scene (chapter:beat:seconds:every[,…]) into /home/user/w/scratch/look/<tag>, sheet beside it. Q=low|high, CODE, PRE, COLS, CW as in zzlook.js
cd "$1" || exit 2; export TAG=$2 W_=$3 H_=$4 SC=$5 NODE_PATH=/opt/node-tools/node_modules SMOKE3D_ONLY=zzlook; D=/home/user/w/scratch/look; mkdir -p $D/$TAG; rm -f $D/$TAG/*.png
T=$(date +%s); bash scripts/testslot.sh timeout -k 5 ${LIM:-280} node scripts/smoke3d.js > $D/$TAG.log 2>&1; cd $D; python3 /home/user/w/pages/../trail/3d/docs/next/five/look/sheet.py $TAG.jpg ${COLS:-6} ${CW:-300} $(ls $TAG/*.png | sort) && echo "$TAG: $(ls $TAG | wc -l) pictures, $(( $(date +%s) - T )) s"; grep -E '✗|Error|error' $TAG.log | cut -c1-300 | head -5
