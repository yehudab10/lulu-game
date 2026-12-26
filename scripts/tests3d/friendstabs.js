// 🗂️👯 A SECOND TAB, WITH FRIENDS (ci/bugs-together, 2026-12-26). An invitation's link opens a new tab. The one she was in falls asleep ("Lulu is driving in
// another tab") and leaves the group with it: it stayed, so her friends saw her twice, and a group she had started was led by a sleeping tab. LOCAL relay.
//   she starts a group in one tab, a friend joins · she opens the friend's link in a second tab → the friend sees her once, and the group goes on
//   "Play here instead" in the first tab → she is back in the group from there, and still once
const { startRelay, guestPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 26000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,clothes,together,phone,friends,multiplayer&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n }), OUT = `["playing","footRun"].includes(ctx.state)`;
module.exports = {
  name: "friendstabs", fast: "real", viewport: VP, query: Q, save2d: save("Nobody"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); const errors = []; let c = null, B = null;
    try {
      c = await t.page.context().browser().newContext({ viewport: VP });      // (one browser, one save: two tabs of it)
      await c.addInitScript(x => { if (!localStorage.getItem("luluSaveV2")) { localStorage.setItem("luluSaveV2", JSON.stringify(x[0])); localStorage.setItem("lulu3dSave", JSON.stringify(x[1])); } }, [save("Kugel Kid"), LOW]);
      const base = new URL(t.page.url()).origin, open = async q => { const p = await c.newPage(); p.on("pageerror", e => errors.push(String(e).slice(0, 200))); await p.route(/fonts\.(googleapis|gstatic)\.com|workers\.dev/, r => r.abort()); await p.goto(`${base}/3d/?test&nogate${Q}${q}`); return p; };
      const at = (p, x) => p.evaluate(x => { const L3 = window.__lulu3d, ctx = L3.ctx; return (0, eval)("(L3, ctx) => (" + x + ")")(L3, ctx); }, x), until = async (p, x, what, ms = 90000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await at(p, x).catch(() => 0)) return true; await sleep(200); } return t.check(what, false, "timed out"); };
      const one = await open(""); await until(one, `ctx.state === "title"`, "the first tab is up"); await at(one, `(L3.startRun({ mode: "cruise", quick: true }), 1)`); await until(one, OUT, "her run"); await at(one, `(ctx.party.hostRoam(), 1)`); await until(one, `ctx.party.connected && ctx.party.activity.k === "roam"`, "her group");
      const [code, ua] = await at(one, `[ctx.party.code, ctx.party.uid]`); B = await guestPage(t, "B", save("Babka Baron"), `${Q}&party=${code}&with=${ua}`, VP, LOW); await B.until(`ctx.party.connected && ${OUT} && !ctx.party.joining`, "in the group", 120000); const ub = await B.game(`ctx.party.uid`);
      const seen = () => B.game(`ctx.party.players.filter(p => !p.me).map(p => p.uid)`);
      const two = await open(`&party=${code}&with=${ub}`); await until(two, `ctx.party.connected && ${OUT} && !ctx.party.joining`, "the second tab is in the group"); const u2 = await at(two, `ctx.party.uid`);
      t.check("the first tab says the game is open in another one", !!await one.$("#elsewhere")); await sleep(6000);
      const s = await seen(); t.check("her friend sees her once, the one who plays", s.length === 1 && s[0] === u2, JSON.stringify([s, ua, u2])); t.check("…and nobody who sleeps leads the group", [ub, u2].includes(await B.game(`ctx.party.host`)));
      await one.evaluate(() => document.querySelector("#elsewhere button").click()); await until(one, `ctx.party.connected && ${OUT} && !ctx.party.joining`, "\"Play here instead\": back in the group from the first tab", 150000); await sleep(6000);
      const e = await seen(); t.check("…and still once", e.length === 1 && e[0] === await at(one, `ctx.party.uid`), JSON.stringify([e, ua, u2])); t.check("her pages: no errors", !errors.length, errors.slice(0, 2).join(" | "));
    } catch (e) { t.check("friendstabs threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => 0); } if (c) await c.close().catch(() => 0); relay.kill(); }
  },
};
