#!/usr/bin/env node
// 🎬 Looking for the angle: one setup, many stills. node scripts/trailer/peek.js <shot> [wide|tall] [--t 0.5,2] [--q high] '<cams>' ['<js to run first>']
//   cams = "x,y,z>x,y,z,fov; …" measured from the shot's own origin (T.org, set by H.cam); "" = the shot's own camera at those times. → <work>/peek-<shot>.jpg
const path = require("path"), { execFileSync } = require("child_process"), fs = require("fs"), { open, ROOT } = require("./rig.js"), SHOTS = require("./shots-huge.js");
const A = process.argv.slice(2), opt = n => { const i = A.indexOf(n); if (i < 0) return null; return A.splice(i, 2)[1]; }, times = (opt("--t") || "0").split(",").map(Number), q = opt("--q") || "medium", out = opt("--out");
const id = A[0], tall = A.includes("tall"), rest = A.slice(1).filter(a => !["wide", "tall"].includes(a)), S = SHOTS[id], WORK = process.env.TRAILER_WORK || path.join(ROOT, ".trailer-work");
const cams = (rest[0] || "").split(";").filter(Boolean).map(c => { const [p, l] = c.split(">").map(x => x.split(",").map(Number)); return { t: 0, p, l: l.slice(0, 3), f: l[3] || 45 }; });
(async () => {
  const s = await open(Object.assign({ w: tall ? Math.round(1080 * (S.zoomTall || 0.4)) : Math.round(1920 * (S.zoom || 0.5)), h: tall ? Math.round(1920 * (S.zoomTall || 0.4)) : Math.round(1080 * (S.zoom || 0.5)), quality: q, bloom: q === "high", len: S.dur + 1 }, S.open || {})), dir = path.join(WORK, "peek-" + (out || id)); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  try {
    await S.setup(s); let n = 0; if (rest[1]) console.log(JSON.stringify(await s.g(rest[1])));
    await s.L(`(__T.t = -1/30, __T.on = true, 1)`);
    const snap = async () => { await s.L(`__lulu3d.realFrame()`); await s.page.screenshot({ type: "jpeg", quality: 88, path: path.join(dir, String(n++).padStart(3, "0") + ".jpg") }); await s.L(`__lulu3d.afterShot()`); };
    for (const t of times) { await s.L(`(async () => { while (__T.t < ${t}) await __T.frame(1, 1000 / 30, false); return 1; })()`); if (!cams.length) await snap(); for (const c of cams) { await s.g(`(T.cam = T.path([${JSON.stringify(c)}], T.org), true)`); await s.L(`__T.frame(1, 33, false)`); await snap(); } }
    const cols = tall ? Math.min(8, n) : Math.min(4, Math.ceil(Math.sqrt(n))); execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(dir, "%03d.jpg"), "-vf", `scale=${tall ? 240 : cols > 2 ? 480 : 720}:-1,tile=${cols}x${Math.ceil(n / cols)}`, "-frames:v", "1", dir + ".jpg"]); console.log("→", dir + ".jpg", n);
  } catch (e) { console.log("FAILED", String(e.message).slice(0, 500)); }
  if (s.errors.length) console.log(s.errors.slice(0, 3).join("|").slice(0, 600)); await s.close(); process.exit(0);
})();
