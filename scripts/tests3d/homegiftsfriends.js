// HER SPOT, WITH A FRIEND IN TOWN (features/apartments/spot.js): the kerb is the same on both screens, or one drives into a car the other can't see. Two pages on the LOCAL relay, A has the spot, B hasn't:
// B by herself sees the town as it always was; together in Midwood the spot is empty for both and solid for neither, B sees no sign and has no place of her own; every other parked car is there for both.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 30000 + ((process.pid + 4211) % 20000), Q = `&enable=party,foot,town,openworld,friends,apartments,realestate,cityhall&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" } };
const save = (n, more) => Object.assign({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n }, more);
const TOWN = `(ctx.town.load("midwood").then(() => { ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 }); }), 1)`, IN = `ctx.town.active && ctx.town.id === "midwood" && !ctx.town.transitioning`;
module.exports = {
  name: "homegiftsfriends", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid", { storyBooked: { gifts: { spot: 5 } } }), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(6 * 60000); let B = null; const J = JSON.stringify;
    const LOOK = `(() => { const s = ctx.apartments.debug.SPOT.SPOT, L = ctx.town.debug.S.T.pcars, near = p => Math.hypot(p.hx - s.x, p.hz - s.z) <= s.clear; return { here: L.filter(near).length, gone: L.filter(p => near(p) && p.gone && p.cols.every(c => c.off)).length, others: L.filter(p => !near(p) && p.gone).length, all: L.length, sign: !!ctx.scene.getObjectByName("HerSpot") }; })()`;
    try {
      const A = hostPage(t); await A.game(`L3.startRun({ mode: "cruise", quick: true })`); await A.until(`["playing", "footRun"].includes(ctx.state)`, "her run"); if (!await A.game(`ctx.town.active`)) await A.game(TOWN); await A.until(IN, "Midwood", 90000);
      B = await guestPage(t, "B", save("Latke Legend"), Q, VP, LOW); await B.until(`window.__lulu3d && __lulu3d.state === "title"`, "B is there", 120000); await B.game(`L3.startRun({ mode: "cruise", quick: true })`); await B.until(`["playing", "footRun"].includes(ctx.state)`, "B's run"); if (!await B.game(`ctx.town.active`)) await B.game(TOWN); await B.until(IN, "B: Midwood", 90000); await B.frames(60);
      const alone = await B.game(LOOK); t.check("B by herself: the town's cars stand where they always do", alone.here > 0 && alone.gone === 0 && !alone.sign, J(alone)); await B.page.close(); B = null;
      await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "a group", 40000); const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`);
      B = await guestPage(t, "B", save("Latke Legend"), `${Q}&party=${code}&with=${ua}`, VP, LOW); await B.until(`ctx.party.connected && ctx.party.players.length === 2 && !ctx.party.joining && ["playing", "footRun"].includes(ctx.state)`, "together", 120000); for (const P of [A, B]) { if (!await P.game(IN)) await P.game(TOWN); await P.until(IN, `${P.label}: Midwood`, 90000); }
      await B.until(`(${LOOK}).gone > 0`, "B hears that it's empty", 30000); const [a, b] = await Promise.all([A, B].map(P => P.game(LOOK))); t.check("together: the spot is empty for both, and nobody can bump into anything there", a.gone === a.here && b.gone === b.here && a.here === b.here && a.here > 0, J([a, b])); t.check("…every other car stands on both screens", a.all === b.all && a.others === 0 && b.others === 0, J([a, b])); t.check("the sign is A's alone", a.sign && !b.sign, J([a.sign, b.sign])); t.check("and B hasn't got a spot by it", await B.game(`!ctx.apartments.debug.SPOT.spotHers()`));
    } catch (e) { t.check("homegiftsfriends threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => 0); } relay.kill(); }
  },
};
