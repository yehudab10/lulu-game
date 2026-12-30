#!/bin/bash
# landwhen.sh <log of ghtest.sh> <branch in space-b>  — wait for the run; everything green (but fivemem's "no more shapes") → land, wait for the site
S=/tmp/claude-0/s/809401167616/scratchpad; L=$S/$1.log; B=$2
for i in $(seq 1 400); do grep -q "^result:" $L && [ "$(gh api repos/yehudab10/lulu-game/actions/runs/$(grep -oE '^run [0-9]+' $L | cut -c5-) --jq .status)" = completed ] && break; sleep 15; done; sleep 25
grep -E "^result|✗|^failure|^cancelled|^timed_out" $L | cut -c1-240
grep -q "^result: completed" $L || { echo "no result"; exit 1; }
n=$(grep -E "✗" $L | grep -vc "no more shapes than once"); m=$(grep -E "^(failure|cancelled|timed_out)" $L | grep -vc fivemem); [ "$n" = 0 ] && [ "$m" = 0 ] || { echo "not landed: $n, $m"; exit 1; }
cd /home/user/space-b; [ "$(git branch --show-current)" = "$B" ] || { echo "other branch"; exit 1; }; [ "$(git log origin/main..HEAD --oneline | wc -l)" -gt 0 ] || { echo "nothing to land"; exit 1; }
P=$(git rev-parse origin/main); NODE_PATH=/opt/node-tools/node_modules bash scripts/land.sh > $S/land-$1.log 2>&1; echo "land exit $?"; tail -1 $S/land-$1.log; git fetch -q origin; K=$(git show origin/main:3d/play/story/build.json | grep '"key"')
F=$(git diff --name-only --diff-filter=AM $P origin/main -- 3d/assets | head -6)          # (the pack's key says nothing about models and sounds)
for i in $(seq 1 150); do ok=1; curl -s "https://lulu.boats/3d/play/story/build.json?x=$RANDOM" | grep -qF "$K" || ok=0
  for f in $F; do [ $ok = 1 ] && { curl -s "https://lulu.boats/$f?x=$RANDOM" | cmp -s - <(git show "origin/main:$f") || ok=0; }; done
  [ $ok = 1 ] && { echo "the site has it $(date -u +%H:%M)"; exit 0; }; sleep 10; done; echo "the site doesn't have it yet"
