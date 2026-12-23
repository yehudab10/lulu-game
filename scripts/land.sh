#!/usr/bin/env bash
# 🛬 LAND ON MAIN — the one safe way to push finished work (AGENTS.md › golden rule 2).
#
#   scripts/land.sh "what changed"        # commits anything uncommitted with that message, then lands
#   scripts/land.sh                       # everything already committed: just lands
#
# It merges the newest main, runs every check and pushes HEAD to main — and STOPS at the first thing that fails,
# so a broken merge can never reach the live site. (Three landings in one hour pushed git conflict markers to main
# because the guard's failure was hidden: `node scripts/guard.js | tail -1 && …` and `guard ; push` both carry on
# after a red guard. Never pipe the guard, never chain a push with `;`.)
#
# A merge with conflicts stops here: resolve them, `git add` + `git commit`, then run this again.
# Run your tests BEFORE this (AGENTS.md §4) — this script only makes the landing itself safe.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
msg="${1:-}"

say() { printf '\n🛬 land: %s\n' "$*"; }
die() { printf '\n🛑 land: %s\n' "$*" >&2; exit 1; }

[ -z "$(git diff --name-only --diff-filter=U)" ] || die "unresolved merge conflicts — fix the files, git add + git commit, then run this again"

if [ -n "$(git status --porcelain)" ]; then
  [ -n "$msg" ] || die "there are uncommitted changes — pass a commit message: scripts/land.sh \"what changed\""
  LULU_PACK_LATER=1 node scripts/guard.js || die "the guard failed on your own changes — nothing was committed or pushed"
  git add -A
  git commit -q -m "$msg"
  say "committed: $(git log --oneline -1 | cut -c1-90)"
fi

for attempt in 1 2 3; do
  git fetch -q origin main
  if ! git merge --no-edit origin/main; then
    # (two landings built the pack at once: only that is settled by itself; it's built again below)
    { node scripts/pack.js --settle && git commit -q --no-edit; } || die "merging main has CONFLICTS — resolve them (keep BOTH sides in notes.js / AGENTS.md tables), git add + git commit, then run this again"
  fi
  # 📦 what players load is packed from 3d/js (3d/play/ + a line in 3d/index.html): always from the merged tree
  node scripts/pack.js --check 2>/dev/null || node scripts/pack.js || die "the pack didn't build — NOT pushed (node scripts/pack.js says why; it needs npm once per machine)"
  node scripts/guard.js       || die "the guard failed after merging main — NOT pushed. Fix what it lists, commit, run this again"
  node build.js --check       || die "game.js is out of sync with src/ — NOT pushed (node build.js, commit both)"
  node scripts/copy-web.js    || die "the iOS bundle would miss a file — NOT pushed"
  node scripts/sw-version.js  || die "sw-version failed — NOT pushed"
  if [ -n "$(git status --porcelain)" ]; then
    git add -A
    git commit -q -m "land: generated files (the pack, sw.json) for $(git rev-parse --short HEAD)"
  fi
  node scripts/guard.js       || die "the guard failed on the final tree — NOT pushed"
  if git push origin HEAD:main; then
    say "LANDED on main: $(git rev-parse --short HEAD)"
    exit 0
  fi
  say "main moved while landing (attempt $attempt) — merging again"
  sleep $((attempt * 3))
done
die "could not push after 3 tries — nothing is broken; run this again"
