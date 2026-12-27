// 👯 SHE GOES INTO THE STORY OUT OF A GROUP (features/story/door.js; two pages on a local relay): her friend sees her go, as with a shut tab, stays where they are, hears nothing of her while she's in there; and she can come back to them after.
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 30000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,friends&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" } }, save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n });
module.exports = {
  name: "storygroup", fast: "real", viewport: VP, query: Q + "&story=1", save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); const A = hostPage(t); let B = null;
    try {
      await A.until(`ctx.state === "title"`, "the title", 60000); await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ["playing", "footRun"].includes(ctx.state)`, "out in the world", 40000);
      const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`); B = await guestPage(t, "the friend", save("Latke Legend"), `${Q}&party=${code}&with=${ua}`, VP, LOW); await Promise.all([A, B].map(P => P.until(`ctx.party && ctx.party.players.length === 2 && ["playing", "footRun"].includes(ctx.state)`, "together", 60000)));
      await A.game(`(L3.endRun("quit"), L3.setState("title"), 1)`); await A.until(`ctx.state === "title" && L3.titleLabels().some(i => i.id === "story")`, "her title, with the door", 30000); await sleep(800);
      await Promise.all([t.page.waitForURL(/story\.html/, { timeout: 30000 }), t.L(`setTimeout(() => [...document.querySelectorAll("#screenCard button")].find(b => /Story Mode/.test(b.textContent)).click(), 0)`)]); await t.page.waitForFunction(() => window.__story, null, { timeout: 30000 });
      t.check("her friend sees her go, and plays on", await B.until(`ctx.party.players.length === 1 && ["playing", "footRun"].includes(ctx.state)`, "alone in the group", 60000)); t.check("the group is still a group", await B.game(`ctx.party.active && ctx.party.code`) === code); const s = await t.L(`performance.getEntriesByType("resource").filter(r => /^wss?:|mpurl|\\/party|\\/friends/.test(r.name)).length`); t.check("the story's address names no group, and nothing is open to it", s === 0 && !/party=|with=/.test(t.page.url()), t.page.url().replace(/mpurl=[^&]*/, ""));
      await sleep(1500); t.check("…she's not half there", await B.game(`ctx.party.players.length`) === 1); await Promise.all([t.page.waitForURL(/\/3d\/\?/, { timeout: 30000 }), t.L(`setTimeout(() => __story.leave(), 0)`)]); await t.page.waitForFunction(() => window.__lulu3d && __lulu3d.state === "title", null, { timeout: 90000 }); await sleep(500); t.check("back at her title, in no group by herself", !(await t.L(`!!__lulu3d.ctx.party.active`)));
      await A.game(`(ctx.party.join("${code}"), 1)`); t.check("and she can go back to her friend", await B.until(`ctx.party.players.length === 2`, "together again", 60000));
    } catch (e) { t.check("storygroup threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { if (B) { t.check("no page errors on the friend's page", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => { }); } relay.kill(); }
  },
};
