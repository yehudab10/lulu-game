// 🕯️🔁 ISRAEL TOGETHER, by the REAL calendar and through a REAL reload: on a weekday City Hall, the desert stop, the taxi, the Dead Sea, the beach job, the building, the station and
// the shuk are all at work; on Shabbos all of them rest, and on Yom Tov too (half of them only knew Shabbos). Then each has something of hers, and the page is loaded again.
const { kit, base } = require("../lib/iltrouble.js"), { kit: round } = require("../lib/rounds.js");
const IDS = ["misrad", "guys", "iltrouble", "ilbeach", "onpaper", "rental"], B = base("telaviv");
module.exports = Object.assign(B, { name: "ilround", minutes: 5, query: B.query.replace("enable=", "enable=misrad,guys,km101,sherut,deadsea,rental,onpaper,dinner,ilstreet,seasons,shabbos,"),
  async run(t) {
    const g = t.game, K = kit(t, "telaviv"), R = round(t, IDS), noon = () => g(`(ctx.atmos.debug.freeze(true), ctx.atmos.debug.time("noon"), true)`);
    const REST = { misrad: `ctx.misrad.hours() === "holy"`, km101: "km101/index.js#shut", sherut: `ctx.sherut.rest()`, deadsea: "deadsea/index.js#shut", ilbeach: "ilbeach/state.js#holy", onpaper: "onpaper/index.js#shut", iltrouble: "iltrouble/state.js#shabbos", dinner: "dinner/index.js#shut", shuk: `ctx.il.shukState() === "shabbos"` };
    const boot = async () => { await K.boot(); await noon(); await R.date("2026-11-17T05:00"); await t.frames(20); };
    await boot(); const all = (o, v) => Object.values(o).every(x => x === v), wd = await R.ask(REST); t.check("Tuesday noon in Israel: everybody works", all(wd, false), JSON.stringify(wd));
    const c0 = await g(`L3.wallet.coins`); await R.date("2026-11-21T04:00"); const sh = await R.ask(REST); t.check("Shabbos: everybody rests", all(sh, true), JSON.stringify(sh));
    await R.date("2027-04-22T04:00"); const yt = await R.ask(REST); t.check("Pesach, a Thursday: everybody rests too", all(yt, true), JSON.stringify(yt)); await t.frames(120); t.check("and no coin moved", await g(`L3.wallet.coins`) === c0);
    const sign = () => t.L(`import("./js/features/jerusalem/clock.js").then(m => m.shukSign())`), s1 = await sign(); await R.date("2027-10-11T04:00"); const s2 = await sign();
    t.check("a shut stall wishes the right thing: chag sameach on Pesach, never on Yom Kippur", /CHAG SAMEACH/.test(s1) && /CHATIMA TOVA/.test(s2), s1 + " · " + s2); 
    const kip = []; for (const d of ["2027-04-22T04:00", "2027-10-11T04:00"]) { await R.date(d); kip.push(await g(`[ctx.il.kippurIL(), ctx.telaviv ? ctx.telaviv.debug.night.nightState() : "day"].join()`)); } t.check("Yom Kippur: even Tel Aviv is quiet (no full beach, no dancing)", kip[1] === "true,day" && /^false/.test(kip[0]), String(kip));
    // Israel's own days and hours: ONE day of Yom Tov (America's second day of Pesach found every van and stall there shut), in by their candles (ten in the morning in New York), out by their stars
    const isYt = async iso => { await R.date(iso); return g(`ctx.il.yomTovIL()`); }, yts = []; for (const d of ["2027-04-21T08:00", "2027-04-21T13:00", "2027-04-22T04:00", "2027-04-22T15:00", "2027-04-23T04:00", "2027-04-28T04:00", "2027-04-29T04:00"]) yts.push(await isYt(d));
    t.check("Pesach by Israel's calendar: in at their candles, out at their stars, one day", String(yts) === "false,true,true,false,false,true,false", String(yts));
    const said = iso => R.date(iso).then(() => t.L(`import("./js/features/iltrouble/data.js").then(m => m.HELLO.shabbos.map(__lulu3d.ctx.il.restSay).join(" "))`)), w1 = await said("2027-04-22T04:00"), w2 = await said("2027-10-11T04:00"), w3 = await said("2026-11-21T04:00");
    t.check("the sergeant knows which day it is: no Shabbos on Pesach, nobody told to eat on Yom Kippur", !/Shab/.test(w1) && /Yom Tov/.test(w1) && !/Shab|[Ee]at /.test(w2) && /It's Shabbos/.test(w3), w1 + " · " + w2);
    await R.date("2026-11-17T05:00"); await t.frames(20);
    // something of hers with each of them
    await g(`(ctx.misrad.want("stand", "the falafel man"), ctx.misrad.debug.S.file = { paper: "chair", two: 1, four: 0, fake: 0, q: 1, extra: "", ok: 1, no2: 1, no4: 1, how: "", t: 0 }, ctx.guys.owe("zvika"), ctx.iltrouble.debug.S.vn.nachum = 1, Object.assign(ctx.ilbeach.debug.S, { own: 6, umb: 2, met: 1 }), true)`);
    await g(`(() => { const D = ctx.onpaper.debug; D.S.p = null; const p = D.hole(); Object.assign(p, { mine: true, price: 3000, f: 2 }); ctx.rental.S.out = { s: 4300, dir: 1, gas: 0.6, hits: 1, cam: 0, ins: false, dep: 40, photos: [], crates: 0, bags: 0, cold: 0, mirror: 0, at: "lot", gone: false }; return true; })()`);
    await t.L(`import("./js/core/save.js").then(m => { m.saveSoon && m.saveSoon(); return true; })`); await R.reload(boot);
  } });
