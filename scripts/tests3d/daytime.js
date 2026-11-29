// ⏰ THE GAME DAY (ci/longday, core/daytime.js): ~30 real minutes, a long dusk, a short night — one curve, one hour.
//   SPLIT      day + dusk + night + dawn = DAY_MIN (30); the dark part (sky clock 0.515 → 0.884) is SPLIT.night minutes
//   CURVE      clockAt ∘ realFrac = identity; monotonic; the named times keep their sky (the keyframes are untouched)
//   PACE       offline: the clock moves along the curve (a minute of real driving in the day ≈ 1/10 of the day segment)
//   ONE HOUR   the 📱, the shop doors (storefronts worldNow), the households (homes gameHour) and the title read one hour
module.exports = {
  name: "daytime",
  query: "&enable=atmos,world,phone,storefronts,homes,town",
  async run(t) {
    const g = t.game;
    const D = await g(`({ info: ctx.daytime.info(), S: ctx.daytime.SPLIT, DAY_S: ctx.daytime.DAY_S })`);
    t.check("⏰ the day adds up: day + dusk + night + dawn = 30 real minutes", D.info.DAY_MIN === 30 && D.DAY_S === 1800, JSON.stringify(D));
    t.check("🌙 the dark part lasts SPLIT.night real minutes (8.5)", Math.abs(D.info.dark - D.S.night) < 0.01, String(D.info.dark));
    const inv = await g(`(() => { let worst = 0, mono = true, last = -1; for (let i = 0; i <= 400; i++) { const u = i / 400 * 0.9999, c = ctx.daytime.clockAt(u); worst = Math.max(worst, Math.abs(ctx.daytime.realFrac(c) - u)); if (c < last) mono = false; last = c; } return { worst, mono }; })()`);
    t.check("the curve: clockAt ∘ realFrac = identity, monotonic", inv.worst < 1e-9 && inv.mono, JSON.stringify(inv));
    const seg = await g(`({ day: ctx.daytime.realMinutes(0, 0.41), dusk: ctx.daytime.realMinutes(0.41, 0.515), dawn: ctx.daytime.realMinutes(0.884, 1) })`);
    t.check("🌇 golden hour → dusk gets 8 real minutes, the day 10, dawn 3.5", Math.abs(seg.day - 10) < 0.01 && Math.abs(seg.dusk - 8) < 0.01 && Math.abs(seg.dawn - 3.5) < 0.01, JSON.stringify(seg));
    // the shared sky: a world-clock minute in the day moves the clock by (0.41 / 10)
    const ws = await g(`(() => { const a = ctx.daytime.worldClockAt(0), b = ctx.daytime.worldClockAt(60000); return { a, b, d: b - a }; })()`);
    t.check("🌍 the shared sky walks the same curve (a minute in the day = 1/10 of the day segment)", Math.abs(ws.d - 0.041) < 1e-6, JSON.stringify(ws));
    // one hour everywhere: put the sky at 9:15 pm and ask the 📱, the shop doors, the households, the title
    const c = await g(`ctx.daytime.clockFor(21.25)`);
    await g(`(ctx.places && ctx.places.debug && ctx.places.debug.clock ? ctx.places.debug.clock(${c}) : ctx.atmos.debug.time(${c}), true)`);
    await t.frames(5);
    const H = await g(`({ title: ctx.daytime.hourOf(ctx.places.debug.localClock(new Date(2026, 10, 16, 21, 15))) })`);
    const homesH = await g(`import("./js/features/homes/life.js").then(m => (ctx.atmos.debug.time(${c}), m.gameHour()))`);
    t.check("🕘 one hour: the title's device-clock sky and the households' hour agree with the 📱 formula (9:15 pm)", Math.abs(H.title - 21.25) < 0.02 && Math.abs(homesH - 21.25) < 0.02, JSON.stringify({ title: H.title, homesH }));
    t.check("9:15 pm is dark (the night segment), not daylight", c > 0.515 && c < 0.884, String(c));
  },
};
