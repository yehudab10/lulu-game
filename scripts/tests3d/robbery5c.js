// 🦹 ROBBERY, LANDING 5c, played (features/robbery — ci/robbery, roadmap 73). In Midwood:
//   • 📰 the Shmooze's blotter (news.js): her big job is in the paper — the pizza man / the desk say it (react's world rows)
//   • 👮 the cop's cases: a robbed till + the money truck in careers' cop call table; while her job is news, the victim
//     describes her
//   • 🔦 a ring robs back (rings.js): she took a ring's stash (secrets:robbed) → later the cousin walks up: give it back
//     (her hot purse first) · run · the Shmooze bluff; the ring knows her (secrets.remember)
// Pictures (ROBBERY_PICS=1): 3d/docs/qa/robbery-l5c-<what>-<side>.png at 844×390 + 390×844.
const path = require("path");
const W = require("../lib/qawatch.js");
const PICS = process.env.ROBBERY_PICS === "1";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa");
module.exports = {
  name: "robbery5c",
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: PICS ? 2 : 1,
  fast: !PICS,
  query: "&enable=town,law,atmos,world,day,perks,seasons,react,connect,underworld,homes,storefronts,careers,secrets,robbery",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game, RB = `ctx.rob.debug`, N = `ctx.rob.debug.news`, RG = `ctx.rob.debug.rings`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const pic = async what => {
      if (!PICS) return;
      for (const [w, h, side] of [[390, 844, "up"], [844, 390, "side"]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(8); await t.page.screenshot({ path: path.join(DIR, `robbery-l5c-${what}-${side}.png`) }); console.log("   · shot", what, side); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    await W.install(t);
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-24T11:00"), true))`);
    t.check("🦹 live", await g(`!!ctx.rob && ctx.rob.live`));
    // ── 📰 the blotter ──
    t.check("📰 nothing in the paper yet", await g(`(${RB}.S.news = null, !${N}.news())`));
    await g(`(${RB}.record({ place: "bank@midwood", way: "truck", take: 300, till: true, seen: false, x: 0, z: 0 }), true)`);
    const j = await g(`${N}.news()`), h = await g(`${N}.head(${N}.news())`);
    t.check(`📰 the money truck job is news: "${h}"`, !!j && j.way === "truck" && /TRUCK|SCHLEP/.test(h));
    const rows = await g(`(ctx.connect.ROWS || []).filter(r => /^robBlotter/.test(r.id)).map(r => ({ id: r.id, when: !!r.when(), line: r.line() }))`);
    t.check(`📰 the pizza man reads it out of the paper (react's world row): "${(rows.find(r => r.id === "robBlotter") || {}).line}"`, rows.some(r => r.id === "robBlotter" && r.when && /Shmooze/.test(r.line)));
    t.check("📰 …the desk sergeant only once she's wanted (status ≥ 3)", rows.some(r => r.id === "robBlotterDesk") && (await g(`ctx.rob.status()`) >= 3) === rows.find(r => r.id === "robBlotterDesk").when);
    t.check("📰 …a small seen-nothing job isn't news", await g(`(${RB}.S.news = null, ${RB}.record({ place: "car@midwood", way: "car", take: 8, seen: false }), !${N}.news())`));
    // ── 👮 the cases ──
    await g(`(${RB}.record({ place: "pizza@midwood", way: "stickup", take: 40, till: true, seen: true }), true)`);
    await t.until(`!!__lulu3d.ctx.rob.debug.news.CASES.till.row`, "the cop's cases", 10000);
    const ask = await t.L(`import("./js/features/careers/roles/index.js").then(m => { const c = m.ROLES.cop.calls; return { till: c.find(x => x.id === "robTill").ask, truck: c.find(x => x.id === "robTruck").min }; })`);
    t.check(`👮 a robbed till in the cop's calls — the victim describes HER: "${ask.till}"`, /pink/.test(ask.till) && /your/.test(ask.till));
    t.check("🕵️ the money truck case is a detective's (rank 4)", ask.truck === 4);
    await g(`(${RB}.S.news = null, true)`);
    t.check("👮 …no job of hers in the news: an NPC's robbery", await t.L(`import("./js/features/careers/roles/index.js").then(m => !/your/.test(m.ROLES.cop.calls.find(x => x.id === "robTill").ask))`));

    // ── 🔦 the ring robs back ──
    await W.pause(t, false);
    await g(`(L3.setState("playing"), true)`); await t.frames(3);
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 120000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active`, "into Midwood", 10000);
    await t.frames(20);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000);
    await g(`(window.__near1 = ctx.homes.near, ctx.homes.near = () => [], ${RB}.RB.force.ringAfter = 999, true)`);
    await t.L(`import("./js/core/ctx.js").then(m => (m.emit("secrets:robbed", { key: "midwood:3:4@2026-11", kind: "cash", coins: 40, seen: false }), true))`);
    const gr = await g(`${RB}.S.grudge`);
    t.check("🔦 she helped herself to a ring's stash → the ring holds a grudge", !!gr && gr.coins === 40 && gr.town === "midwood");
    await g(`(${RB}.S.hot = 30, ${RB}.RB.force.menu = 0, ${RB}.RB.force.linger = ${PICS ? 6 : 1}, ${RB}.RB.force.ringAfter = 0, true)`);
    t.check("🔦 later, on foot in that town: the cousin falls into step beside her", await t.until(`!!__lulu3d.ctx.rob.debug.rings.RG.man`, "the cousin", 20000));
    const c0 = await coins();
    await t.until(`__lulu3d.ctx.rob.debug.RB.log.some(l => l.ev === "ringBack") || (__lulu3d.ctx.rob.debug.rings.RG.man && !__lulu3d.ctx.rob.debug.rings.RG.man.walk)`, "he's beside her", 20000);
    await t.frames(PICS ? 30 : 4); await pic("ring");
    await t.until(`__lulu3d.ctx.rob.debug.RB.log.some(l => l.ev === "ringBack")`, "the ring's business", 20000);
    const out = await g(`${RB}.RB.log.filter(l => l.ev === "ringBack").pop().out`);
    t.check(`💸 give it back — with a little on top: her hot purse first (${await g(`${RB}.S.hot`)} hot left), then ${c0 - (await coins())} from her wallet`, out === "paid" && await g(`${RB}.S.hot`) === 0 && c0 - (await coins()) === 48 - 30);
    t.check("🔦 the grudge is settled (no counter: the ring knows her now)", await g(`!${RB}.S.grudge`));
    await g(`(${RB}.RB.force.menu = null, ${RB}.RB.force.linger = null, ${RB}.RB.force.ringAfter = null, ctx.homes.near = window.__near1, true)`);
  },
};
