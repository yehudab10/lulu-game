import sys
from huggingface_hub import snapshot_download as d
for r in sys.argv[1:]: print(r,d(r),flush=True)
