// 🕯️ NOBODY SENDS HER TO WORK ON SHABBOS (ci/polish-connect part 9): Ima says Good Shabbos, the shops' boards offer no shift, the paper
// wants no photos; on a weekday it's all there again.
module.exports = {
  name: "restday", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=earn,talk,connect,world,town,homes,foot,phone,useit,seasons,storefronts,market,purpose,shops&shabbosDate=2026-11-21T11:00&seasonDate=2026-11-21T11:00&randomCalls=0",
  save2d: { totalCoins: 900, cruiseUnlocked: true, cruisePlayed: true }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, worldHome: { starts: 25, drives: 9, wayHint: 1 } } },
  async run(t) {
    const g = t.game;
    const start = async () => { await t.click(/PLAY/); return t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.pos && __lulu3d.ctx.town.active`, "on foot at home", 60000); };
    const jobs = async () => { await g(`(ctx.phone.openPhone("jobs"), 1)`); await t.frames(5); const s = await t.L(`document.querySelector("#lpApp").innerText`); await g(`(ctx.phone.closePhone(), 1)`); return s; };
    if (!await start()) return; await t.frames(40);
    const door = async () => { for (let i = 0; i < 40 && !(await g(`ctx.places.home.depart().line`)); i++) await t.frames(10); return g(`ctx.places.home.depart().line`); };
    const s = await door(); t.check("Shabbos: Ima says Good Shabbos and sends nobody anywhere", await g(`ctx.seasons.day().shabbos`) && /Good Shabbos/.test(s), s);
    const j = await jobs(); t.check("no shift in a shut shop, no photos", /shops are shut/.test(j) && !(await t.L(`!!document.querySelector(".lp-shift")`)) && !/wants photos/.test(j), j.slice(0, 200));

    if (!await t.boot(module.exports.query.replace(/2026-11-21/g, "2026-11-23")) || !await start()) return; await t.frames(40);
    const m = await door(); t.check("Monday: an ordinary goodbye", !!m && !/Good Shabbos|Yom Tov/.test(m), m);
    t.check("…and the shifts are back", await jobs().then(x => !/shops are shut/.test(x)));
  },
};
