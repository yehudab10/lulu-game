// 🎞️ Props that move (features/props + ctx.anim, ci/animate — 3d/docs/qa/animate-audit.md › "Still static after
// ci/roomuse + ci/useit"): things that used to pop or stand still get a short motion.
//   • toll arms: an OPEN lane's arm is down until she drives up, then lifts (mid-way after a few frames, all the way
//     after 0.5 s); a CLOSED lane's stays down (it's smashed, as ever); a toll far ahead keeps its arms down
module.exports = {
  name: "props",
  query: "&enable=roadevents,atmos",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { best: 1000, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "drives")) return;
    await t.frames(20);
    await g(`(ctx.car.vx = ctx.car.vz = ctx.car.vF = 0, true)`);
    // a toll well ahead: every arm down
    const s0 = await g(`ctx.car.s`);
    await g(`ctx.roadevents.spawn("toll", { s: ${s0 + 260}, open: [0, 1] }).then(T => (window.__far = T, true))`);
    await t.until(`!!window.__far`, "a far toll", 10000);
    await t.frames(10);
    const far = await g(`__far.booths.map(b => +b.arm.rotation.z.toFixed(2))`);
    t.check("a toll far ahead: every arm down", far.every(z => Math.abs(z) < 0.01), JSON.stringify(far));
    // a toll right ahead: the open lanes' arms lift (animated), the closed one stays down
    await g(`ctx.roadevents.spawn("toll", { s: ${s0 + 40}, open: [0, 1] }).then(T => (window.__near = T, true))`);
    await t.until(`!!window.__near`, "a near toll", 10000);
    await t.frames(4);
    const mid = await g(`__near.booths.map(b => +b.arm.rotation.z.toFixed(2))`);
    await t.frames(30);
    const end = await g(`__near.booths.map(b => +b.arm.rotation.z.toFixed(2))`);
    t.check("driving up: an open lane's arm is on its way up (animated, not popped)", mid[0] < -0.05 && mid[0] > -1.3, JSON.stringify({ mid, end }));
    t.check("…then all the way up; the closed lane's arm stays down", Math.abs(end[0] + 1.35) < 0.02 && Math.abs(end[1] + 1.35) < 0.02 && Math.abs(end[2]) < 0.01, JSON.stringify({ mid, end }));
    t.check("ctx.anim.door exists (the wall-door overlay — off in features/props until the town kit keeps real doors)", await g(`typeof ctx.anim.door === "function" && ctx.props && ctx.props.doorSwing === false`));
  },
};
