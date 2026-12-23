// (a camera for looking at the bunker's places, not a check. BUNKER_LOOK="x,z,heading;…" (the lot: its own metres · inside: the room's) · BUNKER_IN=show|new|used ·
//  BUNKER_PARTS=scope,kugel,… · BUNKER_TIME=noon|night · BUNKER_UP=1 upright · BUNKER_Q=low|medium|high · BUNKER_JS="…" run before the pictures)
const E = process.env, UP = !!E.BUNKER_UP, IN = E.BUNKER_IN || "", AT = (E.BUNKER_LOOK || (IN ? "0,-10,0;0,-6.6,0;0,-3.4,0;0,3,3.1" : "0,15,3.14;-8,15,2.9")).split(";").map(q => q.split(",").map(Number)), TAG = (IN || "lot") + (UP ? "-up" : "") + (E.BUNKER_TAG || "");
module.exports = {
  name: "bunkerlook", fast: false, viewport: UP ? { width: 390, height: 844 } : { width: 1280, height: 720 }, query: "&enable=town,atmos,world,foot,interiors,decor,clothes,homes,realestate,bunker,perks",
  save2d: { totalCoins: 60000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: E.BUNKER_Q || "medium" } },
  async run(t) {
    const g = t.game, D = "ctx.bunker.debug"; await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`__lulu3d.state === "playing"`, "cruise starts");
    await g(`(ctx.G.invT = 9999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos.debug.time("${E.BUNKER_TIME || "noon"}"), ctx.atmos.debug.freeze(true), ${D}.F.holy = false, true)`);
    await g(`(() => { const S = ${D}.SV; S.own = "${IN === "used" ? "used" : IN === "new" ? "new" : E.BUNKER_OWN || ""}"; S.plot = S.own === "used" ? 3 : S.own ? 4 : 0; S.drip = S.own === "used"; S.pf = S.own === "used" ? "in" : ""; S.parts = "${E.BUNKER_PARTS || ""}".split(",").filter(Boolean); return 1; })()`);
    const js = async () => { if (E.BUNKER_JS) { console.log(JSON.stringify(await g(E.BUNKER_JS))); await t.frames(+E.BUNKER_WAIT || 30); } };
    if (IN) {
      await g(`(${D}.Room.dress({ show: ${IN === "show"}, n: 4 }), ctx.interiors.bunker.enter({ exit() {} }), true)`); if (!await t.until(`window.__interiors.room && window.__interiors.room.ready`, "inside", 60000)) return; await t.frames(20); await js();
      let i = 0; for (const [x, z, h] of AT) { if (!isNaN(x)) await g(`(() => { const r = __interiors.room, o = r.lulu.obj; o.position.set(${x}, 0, ${z}); o.rotation.y = ${h}; r.vel.set(0, 0, 0); ctx.cam.free.yaw = ${h}; return 1; })()`); await t.frames(22); await t.shot(TAG + i++); }
      console.log(await g(`JSON.stringify({ calls: ctx.renderer.info.render.calls, tris: ctx.renderer.info.render.triangles, bounds: __interiors.room.bounds, hots: __interiors.room.hots.map(h => h.id) })`)); return;
    }
    await g(`(ctx.town.load("lakewood"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "the town loads", 120000)) return; await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`); await t.until(`__lulu3d.ctx.town.active`, "in town", 30000);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); if (!await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000)) return; await g(`(ctx.foot.debug.F.phase = "walk", true)`); if (!await t.until(`!!${D}.S.group`.replace("ctx", "__lulu3d.ctx"), "the lot stands", 20000)) { console.log(await g(`String(${D}.S.err)`)); return; }
    let i = 0; for (const [x, z, h] of AT) { await g(`(() => { const F = ctx.foot.debug.F, G = ${D}.S.group, w = G.position.clone().set(${x}, 0, ${z}).applyMatrix4(G.matrixWorld), a = G.rotation.y + ${h}; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.h = a; F.lulu.obj.rotation.y = a; ctx.cam.free.yaw = a; return 1; })()`); await t.frames(24); if (!i) await js(); await t.shot(TAG + i++); }
    console.log(await g(`JSON.stringify([String(${D}.S.err || ""), ctx.renderer.info.render.calls, ctx.renderer.info.render.triangles])`));
  },
};
