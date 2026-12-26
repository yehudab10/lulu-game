// 🌅 A day that starts at the TKA Hotel (features/hotel/wake.js): after a night in her room (a stay with `slept`), the
// next run from the title begins IN her room in the morning (sunrise, Manny with breakfast); out of the lobby she's on
// foot on the red carpet at JFK with her car at the kerb. Once a stay — the run after that starts at home as usual.
const W = require("../lib/qawatch.js");
module.exports = {
  name: "hotelwake",
  viewport: { width: 844, height: 390 },
  query: "&enable=airport,foot,world",
  async run(t) {
    const g = t.game;
    if (!await t.until(`__lulu3d.state === "title"`, "the title", 60000)) return;
    await g(`(ctx.hotel.debug.SAVE.stay = { day: "x", until: Date.now() + 6 * 3600000, suite: false, from: "paid", room: 307, robe: false, rs: 0, slept: 1, wake: 1 }, true)`);
    await g(`L3.startRun({ mode: "cruise" })`);
    const inn = await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "hotelLobby"`, "she wakes up in the hotel", 90000);
    t.check(`the run starts at the hotel (${await g(`ctx.hotel.debug.WAKE.last`)})`, inn);
    if (!inn) return;
    await t.frames(30);
    const r = await g(`(() => { const r = __interiors.room; return { inRoom: !!r.data.inRoom, morning: !!r.data.morning, woke: ctx.hotel.stay().woke }; })()`);
    t.check("…in her room, in the morning (once a stay)", r.inRoom && r.morning && r.woke === true, JSON.stringify(r));
    // ⏰ the concierge's wake-up call (ci/hotel2): she wakes Rested, with coffee
    const wc = await g(`(() => { const L = ctx.perks && ctx.perks.list ? ctx.perks.list() : []; const r = L.find(b => b.id === "rested"), c = L.find(b => b.id === "coffee"); return { rested: r ? r.from : null, coffee: c ? c.from : null }; })()`);
    t.check("⏰ …the wake-up call: Rested + coffee from the hotel", wc.rested === "hotel" && wc.coffee === "hotel", JSON.stringify(wc));
    await t.until(`!!(__interiors.room.data.manny && __interiors.room.data.manny.p.obj.visible)`, "Manny brings breakfast", 20000);
    await t.frames(20);
    await t.shot("wake-room");
    await g(`(__interiors.room.leave(), true)`);
    const out = await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "out on the red carpet", 30000);
    t.check("…out of the lobby: on foot", out);
    await t.frames(20);
    const o = await g(`(() => { const p = ctx.foot.pos, d = ctx.hotel.debug.H.door, F = ctx.foot.debug.F, c = F.car && F.car.stub ? F.car.stub.obj.position : { x: 1e9, z: 1e9 }; return { door: +Math.hypot(p.x - d.x, p.z - d.z).toFixed(1), car: +Math.hypot(c.x - p.x, c.z - p.z).toFixed(1), inside: ctx.airport.inside, hearts: ctx.G.hearts }; })()`);
    t.check(`…on the red carpet (${o.door} m from the doors), her car at the kerb (${o.car} m), at JFK`, o.door < 3 && o.car > 1 && o.car < 30 && o.inside && o.hearts > 0, JSON.stringify(o));
    const wall = await require("../lib/doorsweep.js").unseen(t); t.check("…and she is in the picture: no wall between the lens and her", !wall, wall);
    const lens = await g(`(() => { const L = ctx.hotel.debug.local, c = ctx.camera.position, q = L(c.x, c.z), p = ctx.foot.pos, v = c.clone().set(p.x, 1.1, p.z).project(ctx.camera); return { x: +q.x.toFixed(2), z: +q.z.toFixed(2), glass: +(-10.5 - 1.2 * (1 - (q.x / 18) ** 2) - 2.2 * c.y / 7 - 0.12).toFixed(2), at: [+v.x.toFixed(2), +v.y.toFixed(2)] }; })()`);
    t.check("…and the lens stands in front of the hotel's glass, not behind it (a flat grey screen)", lens.z < lens.glass - 0.05 && Math.abs(lens.at[0]) < 0.95 && Math.abs(lens.at[1]) < 1, JSON.stringify(lens));
    await t.shot("wake-out");
    // the next run from the title starts at home again (once a stay)
    await g(`(ctx.foot.end && ctx.foot.end("test"), L3.setState ? L3.setState("title") : null, true)`);
  },
};
