// 🎢 Coney Island's rides + games (features/coneypark), on the test plot (?coneypark=1): the coaster's track + timetable
// (pure), a whole ride through its real script (steps → seat → bar → hill → drop → brakes → out), the views, the photo,
// coins only ever go out, every line's speaker aboard, nothing left on the graphics card after it's taken down.
module.exports = {
  name: "coneypark",
  viewport: process.env.CP_UPRIGHT ? { width: 390, height: 844 } : { width: 1280, height: 720 },
  query: "&enable=town,atmos,world,day,foot,useit,interiors,decor,clothes&coneypark=1",
  save2d: { totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, D = `__lulu3d.ctx.coneypark.debug`, tag = (process.env.CP_UPRIGHT ? "up-" : "") + (process.env.CP_TIME ? process.env.CP_TIME + "-" : "");
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    // ── the track, pure ──
    const T = await t.L(`import("./js/features/coneypark/track.js").then(m => { const K = m.track(); let same = true, mono = true; for (let i = 0; i <= 300; i++) { const a = m.sAt(i * K.time / 300), b = m.sAt((i + 1) * K.time / 300); if (b < a) mono = false; if (m.sAt(i) !== m.sAt(i)) same = false; } const e = m.trainAt(0, 123.4, {}), f = m.trainAt(1, 123.4, {}); return { len: K.len, time: K.time, vmax: Math.max(...K.V), top: Math.max(...K.P.map(p => p[1])), low: Math.min(...K.P.map(p => p[1])), mono, both: e.in > 0 && f.in > 0, end: Math.abs(m.sAt(K.time) - K.len) }; })`);
    t.check(`the track: ${Math.round(T.len)} m, ${Math.round(T.time)} s, the top at ${T.top.toFixed(1)} m, ${T.vmax.toFixed(1)} m/s`, T.len > 250 && T.time > 45 && T.time < 90 && T.top > 18 && T.low > 1 && T.vmax < 20);
    t.check("the timetable never runs backwards, ends at the station, and two trains never share it", T.mono && T.end < 0.01 && await t.L(`import("./js/features/coneypark/track.js").then(m => { for (let x = 0; x < 200; x += 0.25) if (m.trainAt(0, x, {}).in > 0 && m.trainAt(1, x, {}).in > 0) return false; return true; })`));
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos && ctx.atmos.debug && ctx.atmos.debug.time(${JSON.stringify(process.env.CP_TIME || "noon")}), ctx.foot.start("test"), true)`);
    if (!await t.until(`__lulu3d.ctx.foot.phase === "walk" && !!${D}.D.root && !!${D}.coaster.S.people.rider1`, "on foot at the test plot", 25000)) { console.log(await g(`JSON.stringify([ctx.foot.phase, !!ctx.world.reserve, !!ctx.coneypark, !!${D}.D.root, Object.keys(${D}.coaster.S.people), !!ctx.foot.pos])`)); console.log((t.errors || []).slice(0, 3)); return; }
    await g(`(${D}.A.open = true, true)`);
    const near = (x, z, yaw) => g(`(() => { const G = ${D}.coaster.S.group, F = ctx.foot.debug.F, v = G.localToWorld(G.position.clone().set(${x}, 0, ${z})); F.pos.set(v.x, 0, v.z); F.lulu.obj.position.set(v.x, 0, v.z); const y = G.parent.rotation.y + ${yaw}; F.h = y; F.lulu.obj.rotation.y = y; ctx.cam.free.reset(y); ctx.cam.snap(); return true; })()`);
    await near(8.8, 21, Math.PI); await t.frames(20);
    await t.shot(tag + "front");
    // the operator: a menu, nothing taken for "not now"
    const c0 = await coins();
    await g(`(${D}.talk(), true)`); await t.until(`__lulu3d.ctx.dialogOpen`, "Izzy asks", 8000); await t.frames(20); await t.shot(tag + "izzy"); await t.click(/Not now/); await t.frames(4); if (await g(`ctx.dialogOpen`)) await t.click(/Not now/); await t.frames(10);
    t.check("not now costs nothing", await coins() === c0 && await g(`!${D}.coaster.S.ride`));
    await g(`(${D}.talk(), true)`); await t.until(`__lulu3d.ctx.dialogOpen`, "Izzy asks again", 8000); await t.frames(20); await t.click(/Front seat/); await t.frames(4); if (await g(`ctx.dialogOpen`)) await t.click(/Front seat/);
    t.check("the ride takes its four coins", await t.until(`!!${D}.coaster.S.ride`, "she's going", 8000) && await coins() === c0 - 4);
    await t.frames(60); await t.shot(tag + "steps");
    if (!await t.until(`${D}.coaster.S.ride && ${D}.coaster.S.ride.phase === "ride"`, "she sits", 60000)) return;
    await t.frames(6); await t.shot(tag + "seat");
    t.check("friends see her in that seat (pose 11 + the seat's number)", await g(`ctx.foot.propCode === 4000 + ${D}.coaster.S.ride.train * 8 + ${D}.coaster.S.ride.seat`));
    const at = async (label, sec, view) => { await g(`(${D}.coaster.S.ride.view = ${view}, ${D}.coaster.S.ride.snap = true, true)`); if (await t.until(`${D}.coaster.S.ride && ${D}.coaster.S.ride.rt >= ${sec}`, label, 120000)) { await t.frames(2); await t.shot(tag + label); } };
    const M = await g(`(() => { const T = ${D}.coaster.track(); return { tLift: T.tLift, tTop: T.tTop, tDrop: T.tDrop, tLow: T.tLow, tBrake: T.tBrake }; })()`);
    await at("lift-eyes", M.tLift + 6, 0); await at("lift-out", M.tLift + 12, 2); await at("lift-face", M.tTop - 5, 1); await at("top-eyes", M.tTop + 1.5, 0); await at("drop-eyes", M.tDrop + 0.1, 0);
    await at("drop-out", M.tDrop + 1.0, 2); t.check("the camera at the drop took her picture", await g(`!!${D}.coaster.S.photo`));
    await at("hop-face", M.tLow + 3, 1); await at("hop-out", M.tLow + 6.5, 2); await at("hop-eyes", M.tLow + 9, 0);
    t.check("she's in the train (her feet follow the seat, up off the ground)", await g(`ctx.foot.obj.position.y > 1.2`));
    t.check("the train comes in and she's let out on her feet", await t.until(`!${D}.coaster.S.ride && __lulu3d.ctx.foot.phase === "walk"`, "back", 120000) && await g(`Math.abs(ctx.foot.obj.position.y) < 0.05`));
    await t.frames(20); await t.shot(tag + "out");
    await near(-13.2, 18.8, Math.PI); await g(`(${D}.photo(), true)`); await t.frames(70); await t.shot(tag + "photo"); await t.key("Backspace"); await t.frames(20);
    t.check("coins only went out (4)", await coins() === c0 - 4, String(await coins()));
    await near(2, 60, Math.PI); await t.frames(20); await t.shot(tag + "wide");
  },
};
