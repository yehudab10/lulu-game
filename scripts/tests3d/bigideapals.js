// 🌐 ONE WORLD FOR LAWS (features/bigidea/relay.js on server/ideas.mjs), two real pages on the LOCAL relay (never production):
//   • one player freezes the rents in Midwood → the other one's Midwood has the board, her name on it, and people round it
//   • she says no to it, once; it counts on the next beat, for both the same
//   • it stands: the other one's shop would cost less too, but what her own TENANTS pay isn't touched
//   • called off: gone for both · the relay goes down: the law goes on in her own town
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js"), W = require("../lib/qawatch.js"), PORT = 28900 + (process.pid % 20000);
const Q = `&enable=works,town,atmos,foot,homes,cityhall,careers,interiors,clothes,bigidea,multiplayer,together,openworld,accounts,playershops,realestate&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, S3 = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const B_ = "__lulu3d.ctx.bigidea.debug", RL = B_ + ".RL";
const run = async (t, guests, relays) => {
  const A = hostPage(t), B = await guestPage(t, "B", { totalCoins: 9000, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, Q, { width: 390, height: 844 }, S3); A.label = "A"; guests.push(B);
  const both = fn => Promise.all([A, B].map(fn)), names = ["Zqa" + (process.pid % 9000), "Zqb" + (process.pid % 9000)];
  if (!(await both(async (P, i) => {
    if (!await P.until(`window.__lulu3d && ["title", "playing"].includes(__lulu3d.state)`, "boots", 120000)) return false;
    await P.game(`ctx.accounts.hello(true)`); const nm = await P.game(`ctx.accounts.setName("${names[i]}")`); if (!nm.ok) t.check(P.label + ": a username", false, JSON.stringify(nm));
    await P.game(`L3.startRun({ mode: "cruise", quick: true })`); if (!await P.until(`["playing", "footRun"].includes(__lulu3d.state) && __lulu3d.ctx.mp.connected`, "online", 120000)) return false;
    await P.game(`(ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.town.load("midwood"), true)`); if (!await P.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 120000)) return false;
    await P.game(`(ctx.town.active && ctx.town.id === "midwood" || ctx.town.enter({ town: "midwood", speed: 0 }), ctx.bigidea.debug.S.others = -1e9, true)`); await P.L(`${RL}.poll(true)`);
    return P.until(`__lulu3d.ctx.town.id === "midwood" && ${RL}.N.on`, "in Midwood, the registry answers", 60000);
  })).every(Boolean)) return;

  // ── one freezes the rents ──
  await A.game(`(() => { const I = ctx.bigidea.ideas, i = I.clean({ do: "freeze", what: "rents", where: "midwood", how: "own", seed: 77 }); window.__r = ctx.bigidea.debug.E.begin(i); return !!window.__r; })()`);
  t.check("her law is in the one book, under the book's own id", await A.until(`window.__r && window.__r.row === 1 && /^i[a-z0-9]{6,}$/.test(window.__r.id)`, "enrolled", 20000), await A.game(`JSON.stringify([window.__r && window.__r.id, ${RL}.N.on, ${RL}.N.named])`));
  await B.L(`${RL}.poll(true)`); const g = await B.game(`JSON.stringify(ctx.bigidea.debug.E.GUESTS.list.map(r => [r.id, r.name, r.idea.do, r.idea.what, r.st, r.up]))`);
  t.check("the other player's Midwood has it, with her name", g.includes(names[0]) && g.includes("freeze"), g);
  t.check("…it isn't HER idea: nothing to pay, nothing to answer for", await B.game(`ctx.bigidea.going().length === 0 && ctx.bigidea.debug.E.needsHer() === 0 && ctx.bigidea.debug.S.runs.length === 0`));
  t.check("the same argument, the same numbers", Math.abs(await A.game(`window.__r.up`) - JSON.parse(g)[0][5]) < 0.01);
  t.check("the board stands on both screens, her name on the other one", await B.until(`${B_}.SG.sites.length > 0 && ${B_}.SG.sites[0].lines[1].includes(${JSON.stringify(names[0].toUpperCase())})`, "her board on his street", 15000) && await A.until(`${B_}.SG.sites.length > 0`, "her own board", 15000));
  t.check("in the same places", await A.game(`JSON.stringify(ctx.bigidea.debug.SG.sites.map(s => s.street))`) === await B.game(`JSON.stringify(ctx.bigidea.debug.SG.sites.map(s => s.street))`));

  // ── the other one says no, once ──
  const v = await B.L(`(async () => { const m = await import("./js/features/bigidea/relay.js"), r = ${B_}.E.GUESTS.list[0]; const a = await m.vote(r, false), b = await m.vote(r, false); return [a.ok, b.ok, r.no]; })()`);
  t.check("no: it counts, once", v[0] === true && v[1] === false && v[2] === 1, JSON.stringify(v));
  const id = await A.game(`window.__r.id`); await A.game(`(window.__r.t = 0.1, true)`); await A.until(`window.__r.b === 1`, "the next beat", 30000);
  t.check("her no is in the next beat", await A.game(`JSON.stringify(window.__r.c)`) === "[[1,0,1]]", await A.game(`JSON.stringify([window.__r.c, window.__r.b])`)); await B.L(`${RL}.poll(true)`);
  t.check("both still have the same argument", Math.abs(await A.game(`window.__r.up`) - await B.game(`ctx.bigidea.debug.E.GUESTS.list[0].up`)) < 0.01, [await A.game(`window.__r.up`), await B.game(`ctx.bigidea.debug.E.GUESTS.list[0].up`)]);

  // ── it stands: everybody lives with it ──
  await B.game(`(ctx.bigidea.debug.E.GUESTS.list[0].st = "stands", true)`);
  t.check("the other one's shop would cost less; what HER tenants pay is as always", await B.game(`ctx.bigidea.till(60, "rent", "midwood").n === 54 && ctx.bigidea.price("rent", "midwood", true).x === 1`));

  // ── called off ──
  await A.game(`(ctx.bigidea.debug.E.stop(window.__r), true)`); await new Promise(f => setTimeout(f, 1200)); await B.L(`${RL}.poll(true)`);
  t.check("she calls it off: gone for everybody", await B.game(`ctx.bigidea.debug.E.GUESTS.list.length === 0`) && await B.until(`${B_}.SG.sites.length === 0`, "no board", 8000));

  // ── a relay with other rules says it fell; on her phone it hasn't ──
  await new Promise(f => setTimeout(f, 8500)); await A.game(`(() => { const I = ctx.bigidea.ideas; window.__r = ctx.bigidea.debug.E.begin(I.clean({ do: "ban", what: "pigeons", where: "midwood", how: "own", seed: 3 })); return true; })()`); await A.until(`window.__r.row === 1`, "in the book", 20000);
  await A.game(`(() => { const f = window.fetch; window.__fetch = f; window.fetch = (u, o) => /ideas\\/beat/.test(String(u)) ? Promise.resolve(new Response(JSON.stringify({ ok: true, st: "fell" }), { status: 200, headers: { "Content-Type": "application/json" } })) : f(u, o); window.__r.up = 80; window.__r.t = 0.1; return true; })()`);
  t.check("the relay says it fell, her phone says it didn't: it goes on in her own town", await A.until(`window.__r.b >= 1 && !window.__r.row`, "her own", 20000) && await A.game(`window.__r.st !== "fell" && window.__r.st !== "over"`), await A.game(`window.__r.st`)); await A.game(`(window.fetch = window.__fetch, ctx.bigidea.debug.E.stop(window.__r), true)`);

  // ── the relay goes down ──
  await new Promise(f => setTimeout(f, 8500)); await A.game(`(() => { const I = ctx.bigidea.ideas; window.__r = ctx.bigidea.debug.E.begin(I.clean({ do: "ban", what: "horns", where: "midwood", how: "own", seed: 9 })); return true; })()`); await A.until(`window.__r.row === 1`, "another one in the book", 20000);
  relays.pop().kill(); await new Promise(f => setTimeout(f, 300)); await A.game(`(window.__r.miss = 5, window.__r.t = 0.1, true)`);
  t.check("no relay: it goes on in her own town", await A.until(`window.__r.b >= 1 && !window.__r.row`, "her own town's now", 60000), await A.game(`JSON.stringify([window.__r.b, window.__r.row, window.__r.miss])`));
};
module.exports = {
  name: "bigideapals", viewport: { width: 844, height: 390 }, query: Q, save3d: S3, save2d: { totalCoins: 9000, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    process.env.IDEAS = "1"; process.env.ACCT_FAST = "1"; setWallCap(6 * 60000); const guests = [], relays = [await startRelay(PORT)];
    try { await run(t, guests, relays); } catch (e) { t.check("bigideapals threw", false, String(e && e.stack || e).slice(0, 700)); }
    finally { delete process.env.IDEAS; delete process.env.ACCT_FAST; for (const p of guests) { t.check("B: no page errors", p.errors.filter(e => !/WebSocket|ERR_/.test(e)).length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300))); try { await p.close(); } catch (e) { /* gone */ } } for (const r of relays) try { r.kill(); } catch (e) { /* gone */ } W.dropRelayErrors(t); }
  },
};
