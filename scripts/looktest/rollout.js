// The animated Lulu's roll-out clip for the owner (ci/animate): the same routine filmed with today's Lulu (?look=0) and
// the new one — BIG & BOUNCY hair, the camel coat + the it-bag — standing, walking, running, stopping, turning, then
// walking up to her car and ✋ getting in. Side by side → 3d/docs/qa/lulu-rollout.mp4
//   NODE_PATH=/opt/node-tools/node_modules node scripts/looktest/rollout.js
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const L = require("./lib.js");

const FPS = 15;
const SCRIPT = [[1.4, [], "standing"], [2.2, ["KeyW"], "walking"], [2.0, ["KeyW", "ShiftLeft"], "running"], [1.2, [], "stopping"],
  [2.2, ["KeyW", "KeyD"], "turning"], [1.0, [], "stopping"]];
const SAVE2 = { luluHairStyle: "bouncy" };
const F3 = { clothes: { owned: ["mw_camel", "mw_itbag"], wear: { outer: "mw_camel", acc: "mw_itbag" }, saved: [], spent: 0, bought: 0, changes: 0 } };

async function film(query, dir, label) {
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const s = await L.open({ query, viewport: { width: 960, height: 540 }, scale: 1, save2: SAVE2, f: F3 });
  await L.toMidwood(s, ["Avenue J", 150, 1.75]);
  await L.timeOfDay(s, "noon");
  await s.g(`ctx.foot.start("droveOff")`);
  await s.until(`__lulu3d.state === "footRun"`, "on foot");
  await s.frames(90);
  await L.clean(s);
  await s.page.keyboard.down("KeyW"); await s.frames(36); await s.page.keyboard.up("KeyW"); await s.frames(30);
  await L.pinCamera(s, { pos: [-4.2, 1.9, 4.4], look: [0, 0.8, 0.6], fov: 40, follow: "foot" });
  let n = 0;
  const shot = async () => { await s.g(`(ctx.hold = false, true)`); await s.frames(2); await s.g(`(ctx.hold = true, true)`); await s.page.screenshot({ path: path.join(dir, `f${String(n++).padStart(4, "0")}.png`) }); };
  await s.g(`(ctx.hold = true, true)`);
  for (const [sec, keys] of SCRIPT) {
    for (const k of ["KeyW", "KeyA", "KeyD", "ShiftLeft"]) await s.page.keyboard.up(k);
    for (const k of keys) await s.page.keyboard.down(k);
    for (let i = 0; i < Math.round(sec * FPS); i++) await shot();
  }
  for (const k of ["KeyW", "KeyA", "KeyD", "ShiftLeft"]) await s.page.keyboard.up(k);
  await s.g(`(ctx.hold = false, true)`);
  // up to her parked car's driver side (the car she got out of: foot's stub) and ✋ in; the camera fixed on the car
  const at = await s.g(`(() => { const F = ctx.foot.debug.F, o = F.car && F.car.stub && F.car.stub.obj; if (!o) return null;
    const h = o.rotation.y, x = o.position.x + Math.cos(h) * 2.0, z = o.position.z - Math.sin(h) * 2.0;
    F.pos.set(x, 0.05, z); F.vel.set(0, 0, 0); F.lulu.obj.position.set(x, 0.05, z); F.lulu.obj.rotation.y = h - Math.PI / 2;
    const cx = o.position.x + Math.cos(h) * 5.5 + Math.sin(h) * 3.5, cz = o.position.z - Math.sin(h) * 5.5 + Math.cos(h) * 3.5;
    return { pos: [cx, 2.3, cz], look: [o.position.x, 0.8, o.position.z] }; })()`);
  if (at) await L.pinCamera(s, { pos: at.pos, look: at.look, fov: 46, world: true });
  await s.g(`(ctx.hold = true, true)`);
  for (let i = 0; i < 6; i++) await shot();
  await s.g(`(ctx.hold = false, true)`);
  await s.page.keyboard.press("KeyE");
  await s.g(`(ctx.hold = true, true)`);
  for (let i = 0; i < 26; i++) await shot();
  console.log(label, "state:", await s.g(`ctx.state`), "errors:", s.errors.slice(0, 2));
  await s.close();
}

(async () => {
  const tmp = process.env.LOOK_TMP || "/tmp/looktest-rollout", out = path.join(L.ROOT, "3d", "docs", "qa");
  fs.mkdirSync(out, { recursive: true });
  await film("&look=0", path.join(tmp, "before"), "today");
  await film("", path.join(tmp, "after"), "new");
  const font = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf";
  const enc = (d, f) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(d, "f%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24", f]);
  enc(path.join(tmp, "before"), path.join(tmp, "before.mp4")); enc(path.join(tmp, "after"), path.join(tmp, "after.mp4"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(tmp, "before.mp4"), "-i", path.join(tmp, "after.mp4"), "-filter_complex",
    `[0:v]drawtext=fontfile=${font}:text='TODAY':x=20:y=20:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.55[a];` +
    `[1:v]drawtext=fontfile=${font}:text='NEW':x=20:y=20:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.55[b];[a][b]hstack=inputs=2[v]`,
    "-map", "[v]", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24", "-movflags", "+faststart", path.join(out, "lulu-rollout.mp4")]);
  console.log("→ 3d/docs/qa/lulu-rollout.mp4");
})().catch(e => { console.error(e); process.exit(1); });
