// 🍲 DINNER AT IMA'S IS THE REAL ONE (ci/polish-connect: Ima's list is out for good, the owner 2026-12-23). What used to hang on "home for
// dinner" hangs on sitting down at her table (decor/hours.js › `decor:dinner { first }`): Fed, the neighbors' word for it, the first time's
// coins once ever, Ima's last word (drinks before errands) and, her first dinners, a place she has never been, on the Map. A save from the
// days of the list still loads.
module.exports = {
  name: "imadinner", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=world,town,foot,homes,interiors,decor,perks,earn,connect,talk,discover,react,memory,pins,phone,lanes,arcade,storefronts,shops,buzz,family,seasons&househours=1&seasonDate=2026-11-17T19:00&shabbosDate=2026-11-17T19:00&randomCalls=0",
  save2d: { totalCoins: 200, cruiseUnlocked: true, cruisePlayed: true },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, worldHome: { starts: 3, drives: 2, wayHint: 1 }, hudaway: { away: { day: { s: 20261116, t: 1 } } },
    day: { day: 20261116, list: ["glattmahal", "myShift", "go:lanes"], prog: { myShift: 1 }, paid: ["myShift"], home: false, days: 4, best: 0, no: -1 }, purposeWeek: { day: 20261113, bakery: true, flowers: false } } },
  async run(t) {
    const g = t.game, coins = () => g(`L3.wallet.coins`);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.pos && __lulu3d.ctx.town.active`, "a save from the days of the list starts at home", 60000)) return;
    t.check("nothing of the list is left: no service, no line, no light", await g(`!ctx.day && !document.querySelector(".day-chip") && !ctx.scene.getObjectByName("DayBeacon")`));
    await t.L(`import("./js/features/decor/hours.js").then(m => { m.HH.force = "dinner"; return 1; })`);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__ev = []; m.on("decor:dinner", e => __ev.push(e)); m.on("stat", e => { if (e.id === "homeDinners") __ev.push("stat"); }); return 1; })`);
    await g(`(ctx.interiors.luluHome.enter({ exit: () => { L3.setState("footRun"); } }), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === "luluHome"`, "in Ima's kitchen", 60000)) return;
    await t.frames(20);
    const sit = async () => { await t.L(`(() => { const R = window.__interiors.room; window.__done = false; window.__said = []; if (!R.__s) { R.__s = R.say.bind(R); R.say = (w, l) => { __said.push(w + ": " + l); return Promise.resolve(); }; } const h = R.hots.find(x => x.id === "dinner"); Promise.resolve(h.action(R, h)).then(() => { __done = true; }); return 1; })()`); await t.until(`window.__done`, "dinner's over", 20000); await t.frames(5); return t.L(`window.__said`); };
    const c0 = await coins(), s1 = await sit(), last = s1[s1.length - 1] || "";
    t.check("up from the table Ima sends her somewhere she has never been", /^Ima: You ate\? Good\. Now /.test(last), JSON.stringify(s1));
    t.check("…and the Map leads there", await g(`(() => { const p = ctx.pins.current, x = ctx.pins.get(p && p.id || p); return !!x && x.town === "midwood" && ctx.pins.shown(x); })()`));
    t.check("one event, the first of the day", await t.L(`JSON.stringify(__ev.map(e => e === "stat" ? "stat" : e.first)) === '["stat",true]'`), JSON.stringify(await t.L(`__ev`)));
    t.check("she is Fed", await g(`ctx.perks.has("fed")`));
    t.check("the neighbors can bring it up", await g(`!!ctx.talk.has("dayHome")`));
    const c1 = await coins(); t.check(`the first dinner at home pays once ever (+${c1 - c0})`, c1 - c0 === 60);
    const s2 = await sit();
    t.check("seconds: no coins, no second errand", (await coins()) === c1 && !s2.some(x => /You ate/.test(x)) && await t.L(`__ev.length === 2`), JSON.stringify(s2));
    // who has the last word: a worry before a place to go; a place is sent once
    const W = () => g(`(() => { for (const f of ctx.houseHours.words) { const w = f(); if (w) return w.line || w; } return ""; })()`);
    const w1 = await W(); t.check("another dinner, another place", /^You ate/.test(w1) && !last.endsWith(w1), w1);
    await g(`(ctx.buzz.give ? ctx.buzz.give("drunk") : ctx.perks.give("drunk"), true)`);
    const w2 = await W(); t.check("she comes to the table drunk: that is what Ima talks about", /bar|wet challah/i.test(w2) || !(await g(`ctx.perks.has("drunk")`)), w2);
  },
};
