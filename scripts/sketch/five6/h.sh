#!/bin/bash
D=/tmp/claude-0/s/809401167616/scratchpad/people/b6; cd /home/user/space-test; NODE_PATH=/opt/node-tools/node_modules nice -n 5 scripts/testslot.sh node $D/shot.mjs $D/$1.mjs $D/$1.jpg 2>&1 | grep -v "GL Driver"
