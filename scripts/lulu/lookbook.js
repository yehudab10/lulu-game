// A SHOP'S CONTACT SHEET: every look from the front, the side, the back, sitting and running.   NODE_PATH=… node scripts/lulu/lookbook.js <out.jpg> <title> <outfit,…> [near=0]
// (outfits.js has the looks; the picture is made by stage.js and labelled here)
const { execFileSync } = require("child_process"), fs = require("fs"), path = require("path"), os = require("os");
const [, , out, title, list, lod = "0"] = process.argv, looks = list.split(","), OUT = require("./outfits.js"), W = 250, H = 350;
const V = [{ yaw: 0 }, { yaw: 90 }, { yaw: 180 }, { yaw: 35, act: { sit: true }, y: 0.72 }, { yaw: 60, act: { walk: 7.6 }, frames: 55 }], PER = 3;
const png = path.join(os.tmpdir(), "lookbook" + process.pid + ".png"), cfg = png.replace(".png", ".json"), shots = looks.flatMap(o => V.map(v => ({ who: "new", o, lod: +lod, zoom: 2.02, ...v })));
fs.writeFileSync(cfg, JSON.stringify({ w: W, h: H, cols: V.length * (looks.length > PER ? 2 : 1), bg: "#dfe9f0", floor: "#c9d6de", shots })); execFileSync("node", [path.join(__dirname, "stage.js"), cfg, png], { stdio: "inherit" });
const py = `import sys, json
from PIL import Image, ImageDraw, ImageFont
im = Image.open(sys.argv[1]).convert("RGB"); names = json.loads(sys.argv[3]); W, H, n, k = ${W}, ${H}, ${V.length}, ${looks.length > PER ? 2 : 1}; o = Image.new("RGB", (im.width, im.height + 56), "#2b1b2e"); o.paste(im, (0, 56)); d = ImageDraw.Draw(o); f = lambda z: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", z)
d.text((18, 12), sys.argv[4], font=f(26), fill="#ffffff")
for i, t in enumerate(names): x, y = (i % k) * n * W, 56 + (i // k) * H; d.text((x + 8, y + H - 19), t, font=f(12), fill="#2b1b2e"); d.line([(x, y), (x + n * W, y)], fill="#9fb0ba"); d.line([(x, y), (x, y + H)], fill="#9fb0ba")
o.save(sys.argv[2], quality=86)`;
const names = fs.readFileSync(path.join(__dirname, "../../3d/js/features/clothes/newcuts.js"), "utf8") + fs.readFileSync(path.join(__dirname, "../../3d/js/features/clothes/data.js"), "utf8"), nameOf = id => (names.match(new RegExp(`id: "${id}"[^\\n]*?name: "([^"]+)"`)) || [0, id])[1];
execFileSync("python3", ["-c", py, png, out, JSON.stringify(looks.map(l => Object.values(OUT[l]).map(nameOf).join(" · "))), title]); fs.unlinkSync(png); fs.unlinkSync(cfg);
