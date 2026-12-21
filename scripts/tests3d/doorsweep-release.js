// 🚪 ci/doors, round 2 — LET OUT: the town jail (time served → out of the precinct's own door, on foot, Midwood), and the
// federal camp (time served → home, features/fedprison › release: "Home."; a reload inside → back inside, never a road).
const S = require("../lib/doorsweep.js");
const D = `ctx.law._dbg`, FD = `ctx.fedprison.debug`;
const IN = id => `L3.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "${id}"`;
module.exports = {
  name: "doorsweep-release",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=" + S.ENABLE + "&randomCalls=0",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 90000)) return;
    await g(S.CALM);
    const home = async () => { await g(`ctx.onegame.home({ via: "test" })`); return t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.town.id === "midwood"`, "home in Midwood", 60000); };
    if (!await home()) return;
    await g(S.CALM);
    const until = async (code, n = 300) => { for (let i = 0; i < n; i++) { if (await g(code)) return true; if (await g(`ctx.dialogOpen`)) await S.clearDialog(t, /plead|guilty|cry|good girl|ok/i, 3); else await t.tap(0); await t.frames(6); } return false; };
    const click = id => t.L(`(() => { const b = document.querySelector("${id}"); if (b) b.click(); return !!b; })()`);

    // ── the town jail: guilty → served → the precinct's door ──
    await g(`(ctx.law.hold(0), ${D}.FORCE.quietCourt = true, ${D}.FORCE.verdict = "jail", ctx.law.arrest(["GRAND THEFT MINIVAN"], { skipCinematic: true }), true)`);
    t.check("booked in Midwood: the cell", await until(`!!(${D}.jail() && ${D}.jail().phase === "cell" && document.querySelector("#lawCourtBtn"))`));
    await click("#lawCourtBtn");
    if (await until(`!!(${D}.jail() && ${D}.jail().phase === "serve" && ${D}.jail().serve)`)) {
      await g(`(${D}.jail().serve.serveDays = ${D}.jail().serve.total - 1, true)`);
      const free = await until(`L3.state === "footRun" && ctx.foot.phase === "walk"`);
      await t.frames(40); await S.countRescues(t);
      const at = await g(`(() => { const p = ctx.civic && ctx.civic.spot("precinct"); return p ? { x: p.x, z: p.z } : null; })()`);
      const { probs, dist } = await S.outProbs(t, { at, world: "midwood", near: 3.5, out: free });
      t.check(`the town jail: time served → out of the precinct's front door in Midwood (${dist.toFixed(1)} m)`, !!at && !probs.length, probs.join(", "));
    } else t.check("the town jail: serving", false, await g(`L3.state`));

    // ── the federal camp: a sentence → the bus → inside; a reload → still inside; served → home ──
    if (!await home()) return;
    await g(S.CALM);
    t.check("sent to federal time", await g(`ctx.fedprison.sentence(["SECURITIES FRAUD"]) !== false`));
    if (!await until(IN("fedprison"), 400)) return t.check("inside the camp", false, await g(`L3.state`));
    await until(`!ctx.dialogOpen && !__interiors.room.busy && !!(ctx.fedprison.term && ctx.fedprison.term.searched)`, 80);
    await t.page.reload();
    t.check("a reload inside the camp: back inside (no road out by a reload)", await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "fedprison"`, "back inside", 90000));
    await until(`!ctx.dialogOpen && !__interiors.room.busy`, 80);
    await g(`(() => { const T = ${FD}.S.term; T.served = T.total - T.good - T.cut; return true; })()`);
    await t.L(`(import("./js/features/fedprison/state.js").then(m => m.release(window.__interiors.room)), true)`);
    const out = await until(`!ctx.fedprison.serving && L3.state === "footRun" && ctx.foot.phase === "walk"`, 300);
    await t.frames(60); await S.countRescues(t);
    const at = await g(`(() => { const p = ctx.home.park; return { x: p.x, z: p.z }; })()`);
    const { probs, dist } = await S.outProbs(t, { at, world: "midwood", near: 30, out });
    t.check(`the federal camp: released → home in Midwood, on foot (${dist.toFixed(1)} m from her car)`, !probs.length, probs.join(", "));
  },
};
