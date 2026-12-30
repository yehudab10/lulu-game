#!/bin/bash
# ghstate.sh <run id> — one look at a GitHub run: which groups aren't green yet, and what failed in the red ones
R=repos/yehudab10/lulu-game; gh api $R/actions/runs/$1 --jq '[.status,.conclusion]|@tsv'
gh api "$R/actions/runs/$1/jobs?per_page=100" --jq '.jobs[]|select(.conclusion!="success")|[.id,(.conclusion//.status),.name[0:60]]|@tsv' | while IFS=$'\t' read -r j c n; do echo "$c | $n"; [ "$c" = failure ] && gh api $R/actions/jobs/$j/logs 2>/dev/null | cut -c30- | grep -E '^ *✗' | cut -c1-300; done
