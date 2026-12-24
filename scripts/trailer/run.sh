#!/bin/sh
# several shots at once: run.sh <jobs> "<film.js options>" shot shot …   (logs beside the takes; done = work/<shot>.done)
J=$1; O=$2; shift 2; cd "$(dirname "$0")/../.."; W=${TRAILER_WORK:-.trailer-work}; mkdir -p "$W"
printf '%s\n' "$@" | xargs -P "$J" -I{} sh -c "rm -f '$W/{}.done'; timeout 3000 node scripts/trailer/film.js {} $O > '$W/{}.log' 2>&1; echo \$? > '$W/{}.done'"
