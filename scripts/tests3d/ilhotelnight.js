// 🌙 A NIGHT AT THE KING DOVID (ci/polish-away, step 15): the lobby's hour is the street's hour; "Sleep till morning" and it IS morning (window + sky);
// she comes out in front of the portico, not inside its stone. SHOT=1 → a picture to os.tmpdir().
const path = require("path"), os = require("os");
module.exports = {
  name: "ilhotelnight", viewport: { width: 390, height: 844 },
  query: "&enable=town,foot,abroad,jerusalem,ilhotel,hotel,interiors,atmos,alive,arrivals&abroad=il&town=jerusalem",
  save2d: { totalCoins: 2000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, R = "window.__interiors.room"; await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "in Jerusalem", 60000)) return;
    await g(`(ctx.atmos.debug.time(${(22 - 7.3) / 24}), true)`); await t.frames(20);
    t.check("ten at night in the street, ten at night at the desk", await g(`Math.abs(ctx.ilhotel.debug.ST.ilHour() - 22) < 0.6 && ctx.ilhotel.debug.ST.isNight()`), await g(`ctx.ilhotel.debug.ST.ilHour()`));
    const P = `ctx.ilhotel.debug.place("jerusalem:kingdovid")`;
    await g(`(ctx.ilhotel.debug.ST.book(${P}, "room"), ctx.ilhotel.debug.enter(${P}), true)`); if (!await t.until(`${R} && ${R}.ready && ${R}.def.id === "ilLobby"`, "in the lobby", 60000)) return;
    await t.frames(20); await g(`(${R}.hots.find(h => h.id === "ilLift").action(${R}), true)`); if (!await t.until(`${R}.def.id === "ilRoom" && ${R}.ready`, "up to her room", 60000)) return; await t.frames(20);
    t.check("night in the window", await g(`${R}.data.view.phase === "night"`));
    await g(`(${R}.hots.find(h => h.id === "ilBed").action(${R}), true)`); await t.until(`${R}.data.morning === true`, "she sleeps", 20000); await t.frames(220);
    const m = await g(`({ phase: ${R}.data.view.phase, hour: ctx.ilhotel.debug.ST.ilHour(), night: ctx.atmos.night })`);
    t.check("morning in the window, and it stays morning; the sky's hour too", m.phase === "day" && m.hour > 7 && m.hour < 9, JSON.stringify(m));
    await g(`(${R}.hots.find(h => h.id === "ilRoomDoor").action(${R}), true)`); if (!await t.until(`${R}.def.id === "ilLobby" && ${R}.ready`, "down to the lobby", 60000)) return; await t.frames(20);
    await g(`(${R}.leave(), true)`); if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on the street", 30000)) return; await t.frames(60);
    const o = await g(`(() => { const P = ${P}, d = P.world, F = ctx.foot.debug.F.pos, c = ctx.camera.position, h = P.out.h, n = q => (q.x - d.x) * Math.sin(h) + (q.z - d.z) * Math.cos(h); return { her: +n(F).toFixed(1), lens: +n(c).toFixed(1), night: ctx.atmos.night }; })()`);
    if (process.env.SHOT) await t.page.screenshot({ type: "jpeg", quality: 75, path: path.join(os.tmpdir(), "ilhotelnight.jpg") });
    t.check("she stands in front of the portico, the lens out of the stone", o.her > 5.5 && o.lens > 1.7, JSON.stringify(o));
    t.check("daylight outside", o.night < 0.4, String(o.night));
  },
};
