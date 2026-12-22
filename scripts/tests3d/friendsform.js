// 👯 A GROUP FORMS WHERE THE PLAYER IS (ci/friends-stage2, roadmap 25; the owner: "it seems to put them in the highway") —
// a group started from the TITLE (a friend's knock, a link) used to begin with a plain drive on the highway (a party
// switched the home start off: world/depart.js). Now: her own run starts at HOME, on foot, and the group forms around it.
// One page against the LOCAL relay (never production).
const { startRelay, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 36000 + (process.pid % 20000);
const URL = `ws://127.0.0.1:${PORT}`;

module.exports = {
  name: "friendsform",
  fast: "real",     // (two friends on the relay: core/testclock.js › REAL)
  viewport: { width: 960, height: 540 },
  query: `&enable=world,party,openworld,foot,town,phone,friends&mpurl=${encodeURIComponent(URL)}`,
  save2d: { totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(6 * 60000);
    try { await body(t); }
    catch (e) { t.check("friendsform threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { relay.kill(); }
  },
};

async function body(t) {
  const A = hostPage(t);
  // (the home start needs the home town's models — ▶ PLAY's own gate waits for the same)
  if (!await A.until(`ctx.playGateInfo && (ctx.playGateInfo().ready || !ctx.playGateInfo().applies) && ctx.home && ctx.town.loaded(ctx.town.home.town)`, "A: the home street is ready", 180000)) return;
  await A.game(`(window.__st = [], L3.ctx && true)`);
  await A.L(`import("./js/core/ctx.js").then(m => { m.on("state", e => window.__st.push(e.to)); return true; })`);
  await A.game(`(ctx.party.hostRoam(), true)`);
  if (!await A.until(`ctx.party.active && ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam"`, "A: the group is up", 120000)) return;
  const home = await A.until(`ctx.state === "footRun" && ctx.G.mode === "cruise" && ctx.party.ownRun`, "A: her own run, on foot", 120000);
  const r = await A.game(`({ st: ctx.state, mode: ctx.G.mode, town: ctx.town.id, home: ctx.town.home && ctx.town.home.town, why: ctx.foot.debug && ctx.foot.debug.F ? ctx.foot.debug.F.reason : "", s: Math.round(ctx.car.s), own: ctx.party.ownRun })`);
  t.check("a group started from the title begins at HOME on foot, on her own run (not a drive on the highway)", home && r.town === r.home && r.own, JSON.stringify(r));
  const st = await A.game(`window.__st.join(",")`);
  t.check("…no party run, no grid on the way", !/partyGrid|partyWait/.test(st), st);
  t.check("…and the group is roaming (games, friends) on it", await A.game(`ctx.group.roaming && ctx.group.active`));
  // 🕹️ ONE list of games wherever she opens it (coordinator, 2026-12-18): alone at the arcade / notice board too — all 8,
  //  the ones that need a friend greyed with a few words why (never silently missing)
  await A.game(`(ctx.group.leave(), true)`);
  await A.until(`!ctx.party.active && ctx.state === "footRun"`, "A: alone again, same run", 60000);
  const card = await A.L(`import("./js/features/openworld/spots.js").then(m => { const sp = m.spotsDebug.SP.list[0]; if (!sp) return null; m.spotsDebug.open(sp); return [...document.querySelectorAll("[id^=owSpot_]")].filter(b => b.id !== "owSpot_Back" && b.id !== "owSpotBack").map(b => ({ id: b.id.slice(7), off: b.classList.contains("ow-off"), txt: b.textContent })); })`);
  const off = (card || []).filter(b => b.off);
  t.check("alone, the game spot's card lists all 8 games", !!card && card.length === 8, JSON.stringify(card && card.map(b => b.id)));
  t.check("…the 6 that need a friend greyed, each saying why", off.length === 6 && off.every(b => /Needs a friend/.test(b.txt)), JSON.stringify(off.map(b => b.id + ": " + b.txt)));
  await A.L(`(document.getElementById("owSpotBack") && document.getElementById("owSpotBack").click(), true)`);
}
