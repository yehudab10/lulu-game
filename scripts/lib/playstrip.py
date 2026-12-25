# python3 scripts/lib/playstrip.py <dir>/<test> [from] [count] [cols] -> strip.png in that folder: the visit's pictures in order, what's said under each
import sys, json, os, textwrap
from PIL import Image, ImageDraw
D = sys.argv[1]; a = int(sys.argv[2]) if len(sys.argv) > 2 else 0; n = int(sys.argv[3]) if len(sys.argv) > 3 else 80; cols = int(sys.argv[4]) if len(sys.argv) > 4 else 10
C = [json.loads(l) for l in open(os.path.join(D, "cells.jsonl"))][a:a + n]; W = 190; ims = []
if C and (lambda i: i.height > i.width)(Image.open(os.path.join(D, C[0]['i']))): W = 130
for k, c in enumerate(C):
    im = Image.open(os.path.join(D, c["i"])).convert("RGB"); h = int(im.height * W / im.width); T = Image.new("RGB", (W, h + 40), (0, 0, 0)); T.paste(im.resize((W, h)), (0, 0)); d = ImageDraw.Draw(T)
    d.text((2, h + 1), f"{a + k} {c['prompt'][:24]}", fill=(255, 210, 60))
    for j, l in enumerate(textwrap.wrap(c["say"].encode("latin-1", "ignore").decode("latin-1"), W // 6)[:2]): d.text((2, h + 13 + j * 12), l, fill=(255, 255, 255))
    ims.append(T)
if ims:
    H = max(i.height for i in ims); S = Image.new("RGB", (cols * (W + 3), ((len(ims) + cols - 1) // cols) * (H + 3)), (90, 90, 90))
    for k, i in enumerate(ims): S.paste(i, ((k % cols) * (W + 3), (k // cols) * (H + 3)))
    S.save(os.path.join(D, "strip.png")); print(len(ims), S.size)
