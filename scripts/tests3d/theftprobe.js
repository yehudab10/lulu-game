// TEMP probe: a thief takes her parked car, she's indoors meanwhile — what happens to the car?
module.exports = {
  name: "theftprobe", viewport: { width: 844, height: 390 }, query: "&enable=town,law,atmos,casino,hotel,airport",
  save2d: { totalCoins: 2000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, HD = `ctx.heist.debug`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing"`, "playing", 60000);
    await t.frames(30);
    await g(`(ctx.law.clearHeat(), ctx.traffic.clear(), ctx.car.vx = ctx.car.vz = 0, true)`);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);
    await g(`(() => { const F = ctx.foot.debug.F, r = ctx.world.road, p = r.point(F.s + 32, 9.5, {}); F.pos.set(p.x, 0.05, p.z); F.phase = "walk"; return true; })()`);
    await t.frames(4);
    console.log("   interiors", JSON.stringify(await g(`Object.keys(ctx.interiors).filter(k => ctx.interiors[k] && ctx.interiors[k].enter).slice(0, 40)`)));
    const info = () => g(`(() => { const ev = ctx.heist.thief, F = ctx.foot.debug.F, c = F && F.car && F.car.stub; return { state: L3.state, ev: ev ? { phase: ev.phase, t: +ev.t.toFixed(1), s: Math.round(ev.s) } : null, stub: c ? { s: Math.round(c.s), d: +c.d.toFixed(1), inT: ctx.traffic.cars.includes(c), speed: +(c.speed || 0).toFixed(1) } : null, own: ctx.foot.ownCar, pc: !!ctx.foot.parkedCar, herS: Math.round(F.s || 0) }; })()`);
    let ok = false; for (let i = 0; i < 40 && !ok; i++) { ok = await g(`${HD}.carTheft()`); if (!ok) await t.frames(30); }
    t.check("theft starts", ok);
    const mode = process.env.PROBE || "drive";
    if (mode === "drive") await t.until(`__lulu3d.ctx.heist.thief && __lulu3d.ctx.heist.thief.phase === "drive"`, "drive", 8000);
    console.log("   before", JSON.stringify(await info()));
    const id = process.env.PROBE_ROOM || "casino";
    await g(`(ctx.interiors[${JSON.stringify(id)}].enter({ exit: () => L3.setState("footRun", { resume: "interior" }), from: "foot" }), true)`);
    await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "indoors", 60000);
    console.log("   indoors0", JSON.stringify(await info()));
    await t.frames(900);
    console.log("   indoors900", JSON.stringify(await info()));
    await g(`(window.__interiors.room.leave ? window.__interiors.room.leave() : window.__interiors.room.exit(), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "back out", 20000);
    console.log("   out0", JSON.stringify(await info()));
    await t.frames(600);
    console.log("   out600", JSON.stringify(await info()));
    await g(`(ctx.heist.thief && (ctx.heist.thief.t = 1e3), true)`); await t.frames(300);
    console.log("   end", JSON.stringify(await info()));
    const lb = await g(`(() => { const c = ctx.foot.parkedCar, F = ctx.foot.debug.F; if (!c) return "NO PARKED CAR"; F.pos.set(c.x + Math.cos(c.h) * 1.8, 0.05, c.z - Math.sin(c.h) * 1.8); return "moved"; })()`);
    await t.frames(30);
    console.log("   label", lb, JSON.stringify(await g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`)));
  },
};
