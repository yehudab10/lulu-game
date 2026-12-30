#!/bin/bash
# ghtest.sh <worktree> <a,b,c>  — run these 3D test files on GitHub's machines for the worktree's committed HEAD, wait, print the result.
# Start it in the background. One run per branch at a time: a second one is refused, because GitHub would cancel the first.
set -u; W=$1; ONLY=$2; R=repos/yehudab10/lulu-game; cd "$W" || exit 2
B=$(git branch --show-current); case "$B" in ci/*) ;; *) echo "only from a ci/ branch, this is '$B'"; exit 2;; esac
[ -n "$ONLY" ] || { echo "no test files named"; exit 2; }
for t in ${ONLY//,/ }; do [ -f scripts/tests3d/$t.js ] || { echo "no such test: $t"; exit 2; }; done
[ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "uncommitted changes: commit first, GitHub tests the commit"; exit 2; }
for st in queued in_progress; do n=$(gh api -X GET $R/actions/workflows/smoke3d-full.yml/runs -f branch="$B" -f status=$st -f per_page=5 --jq '.workflow_runs|length'); [ "${n:-0}" = 0 ] || { echo "a run on $B is still going: wait for it"; exit 3; }; done
# (the site first: while a landing waits for a machine to be published, no new tests take one. At most ten minutes)
for i in $(seq 1 30); do n=$(gh api -X GET $R/actions/runs -f status=queued -f per_page=50 --jq '[.workflow_runs[]|select(.name=="pages build and deployment")]|length' 2>/dev/null); [ "${n:-0}" = 0 ] && break; [ $i = 1 ] && echo "waiting: the site is being published first"; sleep 20; done
git push -q -u origin "$B" || { echo "push failed"; exit 2; }
H=$(git rev-parse HEAD); T0=$(date -u +%Y-%m-%dT%H:%M:%SZ)
gh api -X POST $R/actions/workflows/smoke3d-full.yml/dispatches -f ref="$B" -f "inputs[only]=$ONLY" || exit 2
ID=; for i in $(seq 1 24); do sleep 5; ID=$(gh api -X GET $R/actions/workflows/smoke3d-full.yml/runs -f branch="$B" -f event=workflow_dispatch -f per_page=5 --jq "[.workflow_runs[]|select(.head_sha==\"$H\" and .created_at>=\"$T0\")][0].id // empty"); [ -n "$ID" ] && break; done
[ -n "$ID" ] || { echo "GitHub did not start a run"; exit 2; }
echo "run $ID · $B · ${H:0:9} · $ONLY"
s=; for i in $(seq 1 200); do s=$(gh api $R/actions/runs/$ID --jq '[.status,.conclusion//""]|join(" ")' 2>/dev/null); case "$s" in completed*) break;; esac; sleep 30; done
echo "result: $s"
gh api "$R/actions/runs/$ID/jobs?per_page=100" --jq '.jobs[]|[.id,.conclusion,.name]|@tsv' | while IFS=$'\t' read -r j c n; do echo "$c | $n"; gh api $R/actions/jobs/$j/logs 2>/dev/null | cut -c30- | grep -E "^ *(✗|smoke3d: )|smoke3d: (FAILED|OK|all)|passed" | sort -u | cut -c1-400 | head -40; done
[ "$s" = "completed success" ]
