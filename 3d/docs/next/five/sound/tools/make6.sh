# make.sh name… : renders chapter 5 into hall/snd, with stand-in voices while the dry ones aren't there
H=/tmp/claude-0/s/809401167616/scratchpad/hall; export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 CC0=/tmp/claude-0/s/809401167616/scratchpad/seasound/src  STAND=$H/dry PYTHONDONTWRITEBYTECODE=1
cd /home/user/story-snd5/3d/docs/next/five/sound; nice -n 10 /tmp/claude-0/s/809401167616/scratchpad/voice/venv/bin/python -W ignore water.py $H/snd6 "$@" 2>&1 | grep -v "^Warn\|warn"
