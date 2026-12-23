// (a camera for looking at the bunker's places: BUNKER_LOOK="x,z,heading;…" local metres of Lakewood; nothing is checked but that she gets there)
const UP = !!process.env.BUNKER_UP, AT = (process.env.BUNKER_LOOK || "6,-70,3.1;0,-30,3.1;-10,-60,-1.6;10,-60,1.6").split(";").map(q => q.split(",").map(Number));
module.exports = {
  name: "bunkerlook", fast: false, viewport: UP ? { width: 390, height: 844 } : { width: 1280, height: 720 }, query: "&enable=town,atmos,world,foot,interiors,decor,clothes,homes,realestate,bunker,works,bigidea,coney",
  save2d: { totalCoins: 60000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.BUNKER_Q || "medium" } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`__lulu3d.state === "playing"`, "cruise starts");
    await g(`(ctx.G.invT = 9999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos && ctx.atmos.debug && ctx.atmos.debug.setHour && ctx.atmos.debug.setHour(13), ctx.town.load("lakewood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "the town loads", 120000)) return; await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`); await t.until(`__lulu3d.ctx.town.active`, "in town", 30000);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); if (!await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000)) return; await g(`(ctx.foot.debug.F.phase = "walk", true)`);
    let i = 0; for (const [x, z, h, dist = 0, pitch = 0] of AT) {
      const hit = await g(`(() => { const F = ctx.foot.debug.F, w = ctx.town.debug.world(${x}, ${z}), w2 = ctx.town.debug.world(${x} + Math.sin(${h}), ${z} + Math.cos(${h})), a = Math.atan2(w2.x - w.x, w2.z - w.z); F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.h = a; F.lulu.obj.rotation.y = a; ctx.cam.free.yaw = a; ctx.cam.free.release && ctx.cam.free.release(); return 1; })()`);
      await t.frames(50); console.log(await g(`JSON.stringify([ctx.town.debug.local(ctx.foot.pos.x, ctx.foot.pos.z), ctx.state])`)); await t.shot((UP ? "up" : "") + "at" + i++);
    }
  },
};
