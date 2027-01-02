// 🧹 TOWN ↔ HIGHWAY, OVER AND OVER, and a long drive round Midwood: nothing piles up (ci/leak — see leaks.js). On main before
// it, every town she entered left its near cars, the parking course, a clip, a stroller + ~14 materials behind for good.
const holders = require("../lib/holders.js"), probe = require("../lib/leakprobe.js"), { LEAK, wheel, cruise, drive, enterTown, streets, leaveTown } = require("../lib/leaktrips.js");
const LOOPS = +(process.env.LEAKS_LOOPS || 4), MIN = +(process.env.LEAKS_TOWN_MIN || 2);
module.exports = Object.assign({ name: "leakstown", async run(t) {
  const P = await probe(t);
  await wheel(t);
  if (!await cruise(t)) return;
  let first = null, last = null;
  for (let i = 1; i <= LOOPS; i++) {
    if (!await enterTown(t, i % 2 ? "midwood" : "lakewood")) return;
    await streets(t, i, 1);
    await leaveTown(t);
    await t.game(`(window.__pd = 34, true)`);
    await drive(t, 10);
    last = await P.snap(); if (i === 2) first = last;          // (each town seen once: from here on nothing is new)
    console.log(`   trip ${i}: ` + P.line(last));
  }
  probe.judge(t, last, `after ${LOOPS} towns`);
  probe.flat(t, first, last, `trips 2 → ${LOOPS}`, { geo: 15, tex: 15 });
  if (!await enterTown(t, "midwood")) return;
  await streets(t, 0, 3);
  const a = await P.snap(); console.log("   Midwood, 36 s: " + P.line(a));
  await streets(t, 3, Math.round(MIN * 5));
  const b = await P.snap(); console.log(`   Midwood, + ${MIN} min: ` + P.line(b));
  probe.judge(t, b, "Midwood");
  probe.flat(t, a, b, "round Midwood");
  // home is built again wherever her Midwood stands now: nobody of the old one stays among the living (each kept a Lulu whose bones were worked out every frame, and her house)
  const alive = () => t.L(`import("./js/features/world/home.js").then(() => __lulu3d.ctx.lulu.info().alive)`), n0 = await alive();
  // (and she has been seen in each: whoever was drawn once has a small picture of her bones on the card, and it goes with her)
  for (let i = 0; i < 3; i++) { await t.L(`import("./js/features/world/home.js").then(H => { H.relocate(true); const L = H.home.people.lulu.obj; for (let o = L; o; o = o.parent) o.visible = true; L.traverse(o => { o.frustumCulled = false; }); __lulu3d.renderer.render(__lulu3d.ctx.scene, __lulu3d.ctx.camera); L.traverse(o => { if (o.isSkinnedMesh && o.skeleton.boneTexture) window.__bones = (window.__bones || 0) + 1; }); })`); await t.frames(6); }
  await t.L(`import("./js/features/world/home.js").then(H => { H.relocate(true); })`); await t.frames(6); { const c = await P.snap(); t.check("…and what she was drawn with went with her, each time", c.tex.lost <= b.tex.lost && await t.L("window.__bones >= 3"), `${b.tex.lost} → ${c.tex.lost} pictures nobody has; drawn with bones ${await t.L("window.__bones")}×`); }
  const n1 = await alive(); t.check("home built three times over: no Lulu more among the living", n1 <= n0, `${n0} → ${n1}`);
  // (somebody of the town has the last word as she leaves: a bubble that is over must not hold on to who said it, and so to the whole town)
  await t.L(`Promise.all([import("./js/features/banter/bubbles.js")]).then(([B]) => { const T = __lulu3d.ctx.town.debug.S.T, o = new __lulu3d.ctx.THREE.Object3D(); T.root.add(o); for (let i = 0; i < 5; i++) { const q = o.clone(); T.root.add(q); B.npcBubble("Nu?", q, { dur: 0.3, own: true }); } return true; })`); await t.frames(20);
  // the town itself, once she's out: nobody holds it (ci/polish-engine: a jam's lamp posts and the town's own road chunk kept all of Midwood, ~40 MB)
  await t.game(`(window.__was = new WeakRef(ctx.town.debug.S.T.root), ctx.town.debug.S.T.root.name = "DEADTOWN", ctx.foot.active && ctx.foot.end("car"), ctx.town.leave("reset"), true)`);
  await t.until(`!__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "out of Midwood", 30000); await t.frames(30); await P.snap(); await t.frames(5); await P.snap();
  const gone = await t.L(`!window.__was.deref()`); await t.frames(3);
  t.check("the town she left is let go", gone, gone ? "" : "held by: " + (await holders(t, "DEADTOWN")).join("  ;;  "));
} }, LEAK);
