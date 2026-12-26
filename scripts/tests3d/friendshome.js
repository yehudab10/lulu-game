// 🏠 HOME, WITH A FRIEND IN THE GROUP (ci/bugs-together, 2026-12-26). Everything that ends at home (out of prison, Shabbos starting on the road, "I'm stuck", a sweet too many)
// calls ctx.onegame.home(). In a group it put her in her car on the highway's first metre: a run with a group on never began at home, a rule from the old party
// games. Now she's on her porch, on foot, still in the group, and her friend's run goes on.
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 24000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,clothes,together,world,onegame,phone,hustle&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n }), OUT = `["playing","footRun"].includes(ctx.state)`;
module.exports = {
  name: "friendshome", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(2 * 60000); let B = null; const A = hostPage(t);
    try {
      B = await guestPage(t, "B", save("Babka Baron"), Q, VP, LOW); await B.until(`ctx.state === "title"`, "the title", 90000);
      for (const P of [A, B]) { await P.game(`(L3.startRun({ mode: "cruise", quick: true }), 1)`); await P.until(OUT, "her run", 60000); }
      await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "a group", 40000); const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`);
      await B.game(`(ctx.party.join("${code}", { with: "${ua}" }), 1)`); await A.until(`ctx.party.players.length === 2`, "a friend", 40000); await sleep(1500); await A.game(`(ctx.car.s = 5000, 1)`); const b0 = await B.game(`Math.round(ctx.car.s)`);
      const HOME = `(() => { const h = ctx.town.home, sp = ctx.town.active && ctx.town.spot("luluHome"), p = ctx.foot.active && ctx.foot.pos; return { st: ctx.state, town: ctx.town.active ? ctx.town.id : "", want: h && h.town, far: sp && p ? Math.round(Math.hypot(sp.x - p.x, sp.z - p.z)) : -1, group: !!ctx.party.connected && ctx.party.players.length }; })()`;
      await A.game(`(ctx.onegame.home({ via: "fedprison" }), 1)`); const ok = await A.until(`(q => q.st === "footRun" && q.town === q.want && q.far >= 0 && q.far < 25)(${HOME})`, "on her porch", 60000), q = await A.game(HOME);
      t.check("home is home with a friend in the group too: on foot by her door", ok, JSON.stringify(q)); t.check("…and she is still in the group", q.group === 2, JSON.stringify(q));
      // (in town, a friend in the group: the phone has everything it has alone. Jobs, with the shifts of the town, was missing)
      t.check("Jobs is on her phone in town, friend or not", (await A.game(`ctx.phone.apps()`)).includes("jobs"), JSON.stringify(await A.game(`[ctx.phone.apps(), ctx.town.active, ctx.party.active]`)));
      t.check("her friend's own run goes on where it was", await B.game(`${OUT} && ctx.party.connected && ctx.party.players.length === 2 && Math.abs(ctx.car.s - ${b0}) < 400`), JSON.stringify(await B.game(`[ctx.state, Math.round(ctx.car.s), ${b0}]`)));
    } catch (e) { t.check("friendshome threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => 0); } relay.kill(); }
  },
};
