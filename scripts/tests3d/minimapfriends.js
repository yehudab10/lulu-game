// 🗺️ FRIENDS ON THE MINI-MAP (features/minimap) — two real pages in one party against the LOCAL relay: a friend in the same street is a dot in her colour
// with her name, where she really is; she goes and the dot goes with her; the group ends, so does the dot.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 27000 + (process.pid % 20000), Q0 = `&enable=party,foot,town,atmos,openworld,homes&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, D = "ctx.minimap.debug";
let relay = null;
module.exports = {
  name: "minimapfriends", fast: "real", viewport: { width: 1280, height: 720 }, query: Q0, save2d: { totalCoins: 500, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) { relay = await startRelay(PORT); setWallCap(6 * 60000); const guests = []; try { await body(t, guests); } catch (e) { t.check("threw", false, String(e && e.stack || e).slice(0, 500)); } finally { for (const g of guests) { t.check(`${g.label}: no page errors`, !g.errors.length, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { /* gone */ } } relay.kill(); } },
};
async function body(t, guests) {
  const g = t.game, H = hostPage(t);
  await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "her run starts", 120000); await g(`(ctx.party.hostRoam(), true)`);
  if (!await H.until(`ctx.party.activity && ctx.party.activity.k === "roam" && ["playing", "footRun"].includes(ctx.state)`, "Free Roam", 120000)) return;
  await g(`(ctx.law.hold(99999), true)`); const code = await g(`ctx.party.code`);
  const G = await guestPage(t, "guest", { totalCoins: 50, ownedSkins: ["pink", "gold"], selectedSkin: "gold", mpName: "Challah" }, `${Q0}&party=${code}&with=${await g(`ctx.party.uid`)}`); guests.push(G);
  if (!await H.until(`ctx.together.locateAll ? ctx.together.locateAll().length === 1 : ctx.party.members().length === 2`, "the friend is found", 120000)) return;
  const near = `(() => { const F = ${D}.seen.friends; if (!F.length) return null; const f = F[0], l = ctx.together.locate(f.uid); return { name: f.name, hex: f.hex, same: !!l && Math.hypot(l.x - f.x, l.z - f.z) < 25, drawn: ${D}.seen.drawn.friends, kind: f.kind }; })()`;
  t.check("the friend is on the map: her name, her colour, where she is", await H.until(`(q => q && q.drawn === 1 && q.same && q.name === __lulu3d.ctx.party.displayName(__lulu3d.ctx.party.members().find(u => u !== __lulu3d.ctx.party.uid)) && /^#/.test(q.hex))(${near})`, "a dot", 30000), JSON.stringify(await g(near))); await t.shot("friend");
  await g(`(ctx.party.leave ? ctx.party.leave() : 0, true)`); t.check("the group is over: no dot", await H.until(`!ctx.party.active && !${D}.seen.friends.length`, "gone", 30000));
}
