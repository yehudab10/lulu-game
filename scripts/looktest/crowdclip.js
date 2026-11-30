// The townspeople's before / after clip for the owner (ci/animate): a Midwood crossing in the afternoon, the same lineup
// of townspeople posed by the crowd's own code (lineup.js) on today's rig, then on the skinned one (knees, elbows, a
// body that bends) — side by side → 3d/docs/qa/crowd-skin.mp4 + close stills of the sitting man and the stroller push
// → 3d/docs/qa/crowd-skin-stills.jpg. The wind is stilled (no leaves / flyers blowing through the shot).
//   NODE_PATH=/opt/node-tools/node_modules node scripts/looktest/crowdclip.js
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const L = require("./lib.js");
const { LINEUP } = require("./lineup.js");

const FPS = 15, SEC = +(process.env.LOOK_SEC || 9);
async function film(skin, dir, label) {
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const s = await L.open({ viewport: { width: 960, height: 540 }, scale: 1 });
  await L.toMidwood(s, ["Avenue J", 150, 1.75]);
  await L.timeOfDay(s, process.env.LOOK_TIME || "afternoon");
  await s.L(`import("/3d/js/features/life/wind.js").then(W => { Object.assign(W.WIND, { gap: [1e6, 1e6], gapAutumn: [1e6, 1e6], drift: 0, flyerChance: 0, leaves: { autumn: 0, spring: 0, summer: 0, winter: 0 } }); W.WS.gustT = 1e9; return true; }).catch(() => false)`);
  await s.g(`(ctx.atmos.debug.clearLife && ctx.atmos.debug.clearLife(), true)`);
  await s.g(`ctx.foot.start("droveOff")`);
  await s.until(`__lulu3d.state === "footRun"`, "on foot");
  await s.frames(60);
  await L.clean(s);
  await s.g(`(() => { const F = ctx.foot.debug.F, o = F.car && F.car.stub && F.car.stub.obj; if (o) o.visible = false; return true; })()`);
  // the nearest crossing (no parked cars in its box): she stands 7.5 m back from its middle, facing in — the lineup fills it
  await s.L(`import("/3d/js/features/town/plan.js").then(P => { const F = __lulu3d.ctx.foot.debug.F; let best = null, bd = 1e9;
    for (const n of P.PL.NODES) { if (n.circle) continue; const w = P.toWorld(n.x, n.z, {}), d = Math.hypot(w.x - F.pos.x, w.z - F.pos.z); if (d < bd) { bd = d; best = w; } }
    const ax = P.PL.SIN, az = P.PL.COS;      // (back along the town's own axis)
    const x = best.x - ax * 7.5, z = best.z - az * 7.5;
    F.pos.set(x, 0.05, z); F.vel && F.vel.set(0, 0, 0); F.lulu.obj.position.set(x, 0.05, z); F.lulu.obj.rotation.y = Math.atan2(best.x - x, best.z - z); return bd; })`);
  await s.frames(20);
  console.log(label, JSON.stringify(await s.L(LINEUP({ skin, spread: 0.55 }))));
  const cam = process.env.LOOK_CAM ? JSON.parse(process.env.LOOK_CAM) : { pos: [0.3, 1.2, 0.9], look: [0, 0.85, 7], fov: 50 };
  await L.pinCamera(s, Object.assign(cam, { follow: "foot", hideCar: true }));
  await s.frames(30);
  let n = 0;
  await s.g(`(ctx.hold = true, true)`);
  for (let i = 0; i < SEC * FPS; i++) {
    await s.g(`(ctx.hold = false, true)`); await s.frames(2); await s.g(`(ctx.hold = true, true)`);
    await s.page.screenshot({ path: path.join(dir, `f${String(n++).padStart(4, "0")}.png`) });
  }
  // close stills: the man sitting (8) and the stroller push (4), from the side
  for (const [i, nm] of [[8, "sit"], [4, "push"]]) {
    const at = await s.L(`(() => { const p = __lineup.people[${i}], F = __lineup.frame; return { pos: [p.wx + F.rx * 2.0 - F.fx * 1.4, 1.05, p.wz + F.rz * 2.0 - F.fz * 1.4], look: [p.wx, 0.75, p.wz] }; })()`);
    await s.L(`(__lineup.only = ${i}, true)`);
    await s.g(`(ctx.hold = false, true)`);          // (pinCamera waits for frames: never while held)
    await L.pinCamera(s, { pos: at.pos, look: at.look, fov: 42, world: true, hideCar: true });
    await s.frames(2); await s.g(`(ctx.hold = true, true)`);
    await s.page.screenshot({ path: path.join(dir, `still-${nm}.png`) });
  }
  console.log(label, "errors:", JSON.stringify(s.errors.slice(0, 2)));
  await s.close();
}
(async () => {
  const tmp = process.env.LOOK_TMP || "/tmp/looktest-crowdclip", out = path.join(L.ROOT, "3d", "docs", "qa");
  await film(false, path.join(tmp, "before"), "today");
  await film(true, path.join(tmp, "after"), "new");
  const font = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf";
  const enc = (d, f) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(d, "f%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24", f]);
  enc(path.join(tmp, "before"), path.join(tmp, "before.mp4")); enc(path.join(tmp, "after"), path.join(tmp, "after.mp4"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(tmp, "before.mp4"), "-i", path.join(tmp, "after.mp4"), "-filter_complex",
    `[0:v]drawtext=fontfile=${font}:text='TODAY':x=20:y=20:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.55[a];` +
    `[1:v]drawtext=fontfile=${font}:text='NEW':x=20:y=20:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.55[b];[a][b]hstack=inputs=2[v]`,
    "-map", "[v]", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24", "-movflags", "+faststart", path.join(out, "crowd-skin.mp4")]);
  const st = n => ["-i", path.join(tmp, "before", `still-${n}.png`), "-i", path.join(tmp, "after", `still-${n}.png`)];
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...st("sit"), ...st("push"), "-filter_complex",
    `[0:v]drawtext=fontfile=${font}:text='TODAY':x=20:y=20:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.55[a];` +
    `[1:v]drawtext=fontfile=${font}:text='NEW':x=20:y=20:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.55[b];` +
    `[2:v]drawtext=fontfile=${font}:text='TODAY':x=20:y=20:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.55[c];` +
    `[3:v]drawtext=fontfile=${font}:text='NEW':x=20:y=20:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.55[d];` +
    `[a][b][c][d]xstack=inputs=4:layout=0_0|w0_0|0_h0|w0_h0[v]`, "-map", "[v]", "-frames:v", "1", "-q:v", "3", path.join(out, "crowd-skin-stills.jpg")]);
  console.log("→ 3d/docs/qa/crowd-skin.mp4 + crowd-skin-stills.jpg");
})().catch(e => { console.error(e); process.exit(1); });
