#!/bin/bash
# one.sh <dir> <cmd…>: one classifier at a time, one thread
cd "$1"; shift; export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 MKL_NUM_THREADS=1; exec 9>/tmp/claude-0/s/809401167616/scratchpad/one.lock; flock 9; exec nice -n 15 "$@"
