#!/usr/bin/env bash
# Run a local test command in one of a few TEST SLOTS, so several agents on one machine test at the same time
# instead of queueing behind one lock:
#
#   NODE_PATH=/opt/node-tools/node_modules SMOKE3D_ONLY=core,law scripts/testslot.sh node scripts/smoke3d.js
#
# One smoke3d run uses about one CPU core (the software-WebGL browser) and under 1 GB; its web server and the local
# relay pick their own ports, so runs don't collide. Slots = LULU_TEST_SLOTS, default cores − 1 (at least 1, at most 3).
# All slots busy → it waits for the first free one. (The old single lock, `flock /tmp/lulu3d-browser.lock`, still
# works; it just makes every agent wait for every other.)
set -u
cores=$(nproc 2>/dev/null || echo 2)
def=$(( cores - 1 )); [ "$def" -lt 1 ] && def=1; [ "$def" -gt 3 ] && def=3
N=${LULU_TEST_SLOTS:-$def}
while :; do
  for i in $(seq 1 "$N"); do
    exec {fd}>"/tmp/lulu3d-slot.$i.lock" || exit 1
    if flock -n "$fd"; then "$@"; exit $?; fi
    exec {fd}>&-
  done
  sleep 3
done
