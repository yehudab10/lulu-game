// 🌐 ONE WORLD FOR LAWS (features/bigidea/relay.js on server/ideas.mjs), two real pages on the LOCAL relay (never production):
//   • one player freezes the rents in Midwood → the other one's Midwood has the board, her name on it, and people round it
//   • she says no to it, once; it counts on the next beat, for both the same
//   • it stands: the other one's shop would cost less too, but what her own TENANTS pay isn't touched
//   • called off: gone for both · the relay goes down: the law goes on in her own town
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js"), W = require("../lib/qawatch.js"), PORT = 28900 + (process.pid % 20000);
const Q = `&enable=works,town,atmos,foot,homes,cityhall,careers,interiors,clothes,bigidea,multiplayer,together,openworld,accounts,playershops,realestate&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, S3 = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const B_ = "__lulu3d.ctx.bigidea.debug", RL = B_ + ".RL";
/** --shots: a screen upright, sideways and on a TV. */
const pic = async (P, name) => { if (!process.argv.includes("--shots")) return; const v = P.page.viewportSize(); for (const [w, h] of [[390, 844], [844, 390], [1920, 1080]]) { await P.page.setViewportSize({ width: w, height: h }); await P.game(`(document.body.classList.toggle("tv", ${w} > 1500), true)`); await new Promise(f => setTimeout(f, 500)); await P.page.screenshot({ path: `smoke-shots/3d-bigideapals-${name}-${w}.png` }); } await P.game(`(document.body.classList.remove("tv"), true)`); await P.page.setViewportSize(v); };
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

  // ── going in on it together (he said no to this one, so another one) ──
  t.check("he said no: he can't go in on it", (await B.L(`import("./js/features/bigidea/relay.js").then(m => m.join(${B_}.E.GUESTS.list[0]))`)).ok === false);
  await new Promise(f => setTimeout(f, 8300)); await A.game(`(() => { const I = ctx.bigidea.ideas; for (let k = 0; k < 400; k++) { const i = I.clean({ do: "raise", what: "slice", where: "midwood", how: "own", seed: 500 + k }); window.__q = ctx.bigidea.debug.E.begin(i); break; } return !!window.__q; })()`); await A.until(`window.__q.row === 1`, "the second one in the book", 20000);
  await B.L(`${RL}.poll(true)`); const G2 = `${B_}.E.GUESTS.list.find(r => r.idea.do === "raise")`;
  await B.game(`(ctx.bigidea.open({ run: ${G2.replace("__lulu3d.ctx", "ctx")}.id }), true)`); await new Promise(f => setTimeout(f, 500)); await pic(B, "pals-ask");
  t.check("on his phone: in on it together, or an idea against it", await B.L(`["biA_join", "biA_vs", "biA_yes", "biA_no"].every(x => !!document.getElementById(x))`)); await B.L(`(document.getElementById("biA_join").click(), true)`); await B.until(`${G2}.asked === 1`, "asked", 8000); await B.L(`(document.getElementById("biOk").click(), true)`);
  await A.L(`${RL}.poll(true)`); t.check("she hears who's asking: one letter, one row", await A.until(`window.__q.ask === ${JSON.stringify(names[1])}`, "asked", 15000) && await A.game(`ctx.bigidea.debug.E.needsHer() >= 1`));
  await A.game(`(ctx.bigidea.open({ run: window.__q.id }), true)`); await new Promise(f => setTimeout(f, 500)); await pic(A, "pals-asked"); await A.L(`(document.getElementById("biMate1").click(), true)`); t.check("yes: his name's on her board", await A.until(`window.__q.pn === ${JSON.stringify(names[1])} && !window.__q.ask`, "partners", 8000) && await A.L(`(document.getElementById("biOk").click(), true)`) && await A.until(`${B_}.SG.sites.some(s => s.lines[1].includes(${JSON.stringify(names[1].toUpperCase())}))`, "both names", 9000));
  await new Promise(f => setTimeout(f, 800)); await A.game(`(window.__q.t = 0.1, true)`); await A.until(`window.__q.b === 1`, "a beat", 30000); await B.L(`${RL}.poll(true)`); t.check("the same numbers with the second name in it", await B.game(`${G2.replace("__lulu3d.ctx", "ctx")}.part === 1`) && Math.abs(await A.game(`window.__q.up`) - await B.game(`${G2.replace("__lulu3d.ctx", "ctx")}.up`)) < 0.01, [await A.game(`window.__q.up`), await B.game(`${G2.replace("__lulu3d.ctx", "ctx")}.up`)]);
  await B.game(`(ctx.bigidea.open({ run: ${G2.replace("__lulu3d.ctx", "ctx")}.id }), true)`); await new Promise(f => setTimeout(f, 600)); await pic(B, "pals-partner"); const c0 = await B.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), act = await B.L(`(() => { const b = document.querySelector('[data-act="pay"]') || document.querySelector("[data-act]"); if (!b) return ""; b.click(); return b.dataset.act; })()`);
  t.check("he answers one of them, with his own coins", !!act && await B.until(`${G2}.sent.length === 1`, "sent", 8000) && (act !== "pay" || await B.L(`import("./js/core/save.js").then(m => m.wallet.coins)`) < c0), act); await B.L(`(document.getElementById("biOk").click(), true)`);
  const hers = await A.L(`import("./js/core/save.js").then(m => m.wallet.coins)`); await new Promise(f => setTimeout(f, 800)); await fetch(`http://127.0.0.1:${PORT}/ideas/_clock`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ offset: 300000 }) }); await A.game(`(window.__q.t = 0.1, true)`); await A.until(`window.__q.b === 2`, "the next beat", 30000); await B.L(`${RL}.poll(true)`);
  t.check("it's in the next beat, the same for both, and none of it is her coins", await A.game(`window.__q.p.some(x => x[0] === 2 && x[2] === ${JSON.stringify(act)}) && ctx.bigidea.debug.S.news.some(n => n.id === window.__q.id && n.t === "help")`) && await A.L(`import("./js/core/save.js").then(m => m.wallet.coins)`) === hers, await A.game(`JSON.stringify([window.__q.p, window.__q.st, window.__q.up])`));

  // ── an idea against it ──
  await B.game(`(() => { const g = ctx.bigidea.debug.E.GUESTS.list.find(r => r.idea.do === "freeze"), L = ctx.bigidea.debug.E.countersOf(g); window.__v = L[0] && ctx.bigidea.debug.E.begin(L[0]); return !!window.__v; })()`);
  t.check("he starts the opposite: it counts against hers as more than a no", await B.until(`window.__v && window.__v.row === 1`, "his own in the book", 20000) && await B.until(`(${B_}.E.GUESTS.list.find(r => r.idea.do === "freeze") || {}).no === 3`, "three noes", 10000), await B.game(`JSON.stringify([window.__v && window.__v.idea, ctx.bigidea.debug.E.GUESTS.list.map(r => [r.idea.do, r.no])])`));
  await B.game(`(window.__v && ctx.bigidea.debug.E.stop(window.__v), true)`); await A.game(`(ctx.bigidea.debug.E.stop(window.__q), true)`); await new Promise(f => setTimeout(f, 1000)); await B.L(`${RL}.poll(true)`);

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
