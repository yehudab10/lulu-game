#!/bin/bash
cd /tmp/claude-0/s/809401167616/scratchpad/voice; export HF_HOME=$PWD/hf HF_HUB_OFFLINE=1 OMP_NUM_THREADS=${THREADS:-2} OMP_WAIT_POLICY=PASSIVE PYTHONDONTWRITEBYTECODE=1
exec nice -n 10 venv/bin/python /home/user/story-sound/3d/docs/story/sound/make/"$@"
