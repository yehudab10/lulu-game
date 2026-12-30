# wait.sh minutes run…: until all are finished, or the time is up
m=$1; shift; for i in $(seq 1 $((m*2))); do o=1; for r in "$@"; do s=$(gh api repos/yehudab10/lulu-game/actions/runs/$r --jq .status); [ "$s" = completed ] || o=0; done; [ $o = 1 ] && break; sleep 30; done
date -u +%H:%M; for r in "$@"; do echo "== $r"; gh api "repos/yehudab10/lulu-game/actions/runs/$r/jobs" --jq '.jobs[]|[.name,.status,.conclusion,.started_at,.completed_at]|@tsv'; done
