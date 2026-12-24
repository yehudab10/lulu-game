# 🎬 The thumbnail: one picture of the opening shot + the name. python3 scripts/trailer/still.py <out.png> [second into the take]
import os, sys, subprocess
from PIL import Image, ImageEnhance
W = os.environ.get("TRAILER_WORK", ".trailer-work"); t = sys.argv[2] if len(sys.argv) > 2 else "3.4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", t, "-i", f"{W}/wide-chopper.mp4", "-frames:v", "1", f"{W}/still0.png"], check=True)
im = ImageEnhance.Color(Image.open(f"{W}/still0.png").convert("RGB")).enhance(1.12).convert("RGBA")
logo = Image.open(f"{W}/titles-wide/logo/00009.png"); logo = logo.crop(logo.getbbox()); logo = logo.resize((int(logo.width * 0.72), int(logo.height * 0.72)), Image.LANCZOS)
im.alpha_composite(logo, (1920 - logo.width - 40, 40)); im.alpha_composite(Image.open(f"{W}/titles-wide/milk/00009.png")); im.convert("RGB").save(sys.argv[1], optimize=True)
