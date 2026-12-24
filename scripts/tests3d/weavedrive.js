// 🕸️ "DRIVER. MUST NOT ASK." (features/weave → features/hustle + underworld): she wrote back to the ad at a computer; the answer waits in the save; on the highway a phone rings by the road, she drives
// into the glow, and it is one of the Fixer's jobs. If something else is already standing there, he waits; one answer is one phone.
module.exports = {
  name: "weavedrive", minutes: 4, query: "&enable=weave,underworld,hustle,computer,apps,phonestore,phone,community,connect&randomCalls=0",
  save2d: { totalCoins: 600, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = "ctx.weave.debug", road = async () => { await g(`(L3.setState("title"), L3.startRun({ mode: "cruise", quick: true }), true)`); const ok = await t.until(`__lulu3d.state === "playing"`, "on the highway", 90000); await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.banter.autopilot = { d: 1.75, speed: 24 }, ctx.hustle.hold(9999), ${D}.F.holy = false, true)`); return ok; };
    t.check("he answers her", /phone will ring/.test(await g(`${D}.pages.write("driver")`))); await t.L(`import("./js/core/save.js").then(m => { m.saveNow(); return 1; })`);
    await t.page.reload(); await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "title", 60000); t.check("she closed the game first: it still counts", await g(`${D}.S.drive`) === 1);
    if (!await road()) return; t.check("a phone stands up the road", await t.until(`(m => m && m.pad)(__lulu3d.ctx.hustle.marker)`, "the phone", 30000)); const m = await g(`ctx.hustle.marker`); await t.frames(6); t.check("one of the Fixer's jobs", m && /^uw_(package|tail)$/.test(m.jobId) && m.kind === "payphone", JSON.stringify(m)); t.check("and only this once", await g(`${D}.S.drive`) === 0);
    await g(`(() => { const r = ctx.world.road, s = ctx.hustle.marker.s - 95, p = r.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = Math.sin(p.h) * 14; ctx.car.vz = Math.cos(p.h) * 14; return 1; })()`); await t.frames(20); await t.shot("rings");
    await g(`(() => { const r = ctx.world.road, k = ctx.hustle.marker, s = k.s - 9, d = r.project ? 0 : 0, q = r.point(s, 1.75, {}), h = Math.atan2(k.pad.x - q.x, k.pad.z - q.z); ctx.banter.autopilot = null; ctx.car.place(q.x, q.z, h); ctx.car.s = s; ctx.car.vx = Math.sin(h) * 9; ctx.car.vz = Math.cos(h) * 9; return 1; })()`);
    t.check("into the glow: the job", await t.until(`__lulu3d.ctx.hustle.job && /^uw_/.test(__lulu3d.ctx.hustle.job.id)`, "the job", 15000)); await t.frames(20); await t.shot("job");
    await g(`(ctx.hustle.end("quit"), ${D}.S.drive = 1, ctx.hustle.offer("cab", "marker"), true)`); await t.until(`__lulu3d.ctx.hustle.marker`, "a cab fare first", 15000); await g(`(${D}.tick(3), true)`); await t.frames(10); t.check("something else is standing there: he waits", await g(`${D}.S.drive`) === 1 && await g(`ctx.hustle.marker.jobId`) === "cab");
    t.check("nothing threw", !(await g(`${D}.LOG.filter(l => l.ev === "oops")`)).length);
  },
};
