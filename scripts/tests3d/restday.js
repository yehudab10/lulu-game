// 🕯️ NOBODY SENDS HER TO WORK ON SHABBOS (ci/polish-connect part 9): Ima has no list, the shops' boards offer no shift, the paper wants no
// photos; on a weekday it's all there again, and Ima's fun thing goes round the whole pool before it comes back.
module.exports = {
  name: "restday", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=day,earn,talk,connect,world,town,homes,foot,phone,useit,seasons,storefronts,market,purpose,shops&shabbosDate=2026-11-21T11:00&seasonDate=2026-11-21T11:00&randomCalls=0",
  save2d: { totalCoins: 900, cruiseUnlocked: true, cruisePlayed: true }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, worldHome: { starts: 25, drives: 9, wayHint: 1 } } },
  async run(t) {
    const g = t.game;
    const start = async () => { await t.click(/PLAY/); return t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.pos && __lulu3d.ctx.town.active`, "on foot at home", 60000); };
    const jobs = async () => { await g(`(ctx.phone.openPhone("jobs"), 1)`); await t.frames(5); const s = await t.L(`document.querySelector("#lpApp").innerText`); await g(`(ctx.phone.closePhone(), 1)`); return s; };
    if (!await start()) return; await t.frames(40);
    const s = await g(`({ holy: ctx.seasons.day().shabbos, on: ctx.day.active, list: ctx.day.list().length, ima: ctx.day.imaLine() })`);
    t.check("Shabbos: Ima has no list, and says so", s.holy && !s.on && s.list === 0 && /Good Shabbos/.test(s.ima), JSON.stringify(s));
    const j = await jobs(); t.check("no shift in a shut shop, no photos", /shops are shut/.test(j) && !(await t.L(`!!document.querySelector(".lp-shift")`)) && !/wants photos/.test(j) && await g(`ctx.earnShifts.nearest() === null`), j.slice(0, 200));

    if (!await t.boot(module.exports.query.replace(/2026-11-21/g, "2026-11-23")) || !await start()) return; await t.frames(40);
    const m = await g(`({ on: ctx.day.active, list: ctx.day.list().length, ima: ctx.day.imaLine() })`);
    t.check("Monday: three things again", m.on && m.list === 3 && !/Good Shabbos/.test(m.ima), JSON.stringify(m));
    t.check("…and the shifts", await jobs().then(x => !/shops are shut/.test(x)));
    const fun = await g(`(() => { const Y = ctx.day.debug, o = []; Y.DAY.days = 30; for (let i = 0; i < 36; i++) { const d = new Date(2026, 10, 1 + i); Y.date(d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()); o.push(Y.DAY.list[2]); } Y.date(null); return o; })()`);
    t.check("five weeks of fun things: never the same two days running, eight kinds or more", fun.every((x, i) => !i || x !== fun[i - 1]) && new Set(fun).size >= 8, fun.join(" "));
    const go = fun.filter(x => /^go:/.test(x)); t.check("a new place now and then, not one of them for a month", go.length < 3 || new Set(go).size > 1, go.join(" "));
  },
};
