#!/bin/bash
# The voices' workshop on an empty machine: about 3 minutes, 11 GB, no graphics card, no key, no account.   bash setup.sh /path/to/a/working/folder
# Everything heavy stays in that folder, never in the repo. Run every script FROM that folder: they look for hf/ and takes/ there.
set -e; W=${1:?which folder}; H=$(cd "$(dirname "$0")" && pwd); mkdir -p "$W"; cd "$W"; export UV_CACHE_DIR=$PWD/uvcache HF_HOME=$PWD/hf
uv venv -q -p 3.12 venv
uv pip install -q -p venv/bin/python --index-url https://download.pytorch.org/whl/cpu torch torchaudio
uv pip install -q -p venv/bin/python qwen-tts==0.1.1 faster-whisper librosa soundfile pyworld speechmos onnxruntime pyloudnorm scipy speechbrain
venv/bin/python - <<'P'
from huggingface_hub import snapshot_download as d
for r in ('Qwen/Qwen3-TTS-12Hz-1.7B-Base','Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign','Systran/faster-whisper-small.en','speechbrain/spkrec-ecapa-voxceleb','MIT/ast-finetuned-audioset-10-10-0.4593'): print(d(r))
P
# the kept takes (20 MB) stay on ci/story-sound; the scripts want them as wav under these names
T=$(mktemp -d); git -C "$H" fetch -q origin ci/story-sound || true; git -C "$(git -C "$H" rev-parse --show-toplevel)" archive origin/ci/story-sound 3d/docs/story/sound/make/takes | tar x -C "$T"; T=$T/3d/docs/story/sound/make/takes
put(){ mkdir -p takes/$2; for f in "$T"/$1/*.flac; do ffmpeg -loglevel error -y -i "$f" takes/$2/$(basename "${f%.flac}").wav; done; cp "$T"/$1/*.json takes/$2/ 2>/dev/null || true; }
put jerusalem je; put v2 v2; put moods v2m; put egypt e2; put family fa; put walla walla
mkdir -p takes/fun; for f in "$H"/takes-fun/*.flac; do [ -e "$f" ] && ffmpeg -loglevel error -y -i "$f" takes/fun/$(basename "${f%.flac}").wav; done; cp "$H"/takes-fun/*.json takes/fun/ 2>/dev/null || true
echo 'cd '"$PWD"'; export HF_HOME=$PWD/hf HF_HUB_OFFLINE=1 OMP_NUM_THREADS=2 PYTHONDONTWRITEBYTECODE=1; exec nice -n 10 venv/bin/python '"$H"'/"$@"' > run.sh; chmod +x run.sh
echo "ready: $PWD/run.sh fun-say.py lines jobs.json out/lines"
