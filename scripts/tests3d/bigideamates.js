// 🤝 TWO PLAYERS BEHIND ONE IDEA (features/bigidea/mates.js on server/ideas.mjs), two real pages on the LOCAL relay (never production):
//   • one freezes the rents; the other finds it, asks to go in on it; the owner's phone says who wants in; they shake on it
//   • both see it; the partner's part is paid once, on her own phone; the owner's coins don't move, not one goes across
//   • the partner answers somebody: it counts on the next beat, for both the same • a forged one found out: both of them to 2B
//   • called off: over for both • the switch off: nobody can ask • --shots
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js"), W = require("../lib/qawatch.js"), PORT = 28900 + (process.pid % 20000);
const Q = `&enable=works,town,atmos,foot,homes,cityhall,careers,interiors,clothes,phone,bigidea,multiplayer,together,openworld,accounts&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, S3 = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const E = "ctx.bigidea.debug.E", MT = "__lulu3d.ctx.bigidea.debug.MT", RL = "__lulu3d.ctx.bigidea.debug.RL", COINS = `import("./js/core/save.js").then(m => m.wallet.coins)`;
const run = async (t, guests) => {
  const A = hostPage(t), B = await guestPage(t, "B", { totalCoins: 9000, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, Q, { width: 390, height: 844 }, S3); A.label = "A"; guests.push(B);
  const both = fn => Promise.all([A, B].map(fn)), names = ["Zma" + (process.pid % 9000), "Zmb" + (process.pid % 9000)], shots = process.argv.includes("--shots");
  const tap = (P, sel) => P.game(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`), txt = P => P.game(`(document.querySelector(".bi-card") || {}).innerText || ""`);
  const pic = async (P, n) => { if (!shots) return; for (const [w, h] of [[390, 844], [844, 390]]) { await P.page.setViewportSize({ width: w, height: h }); await new Promise(f => setTimeout(f, 700)); await P.page.screenshot({ path: `smoke-shots/3d-bigideamates-${n}-${w}.png` }); } };
  if (!(await both(async (P, i) => {
    if (!await P.until(`window.__lulu3d && ["title", "playing"].includes(__lulu3d.state)`, "boots", 120000)) return false;
    await P.game(`ctx.accounts.hello(true)`); const nm = await P.game(`ctx.accounts.setName("${names[i]}")`); if (!nm.ok) t.check(P.label + ": a username", false, JSON.stringify(nm));
    await P.game(`L3.startRun({ mode: "cruise", quick: true })`); if (!await P.until(`["playing", "footRun"].includes(__lulu3d.state) && __lulu3d.ctx.mp.connected`, "online", 120000)) return false;
    await P.game(`(ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.town.load("midwood"), true)`); if (!await P.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 120000)) return false;
    await P.game(`(ctx.town.active && ctx.town.id === "midwood" || ctx.town.enter({ town: "midwood", speed: 0 }), ${E}.S.others = -1e9, true)`); await P.L(`${RL}.poll(true)`);
    return P.until(`__lulu3d.ctx.town.id === "midwood" && ${RL}.N.on`, "in Midwood, the registry answers", 60000);
  })).every(Boolean)) return;
  const begin = async i => { await A.game(`(() => { window.__r = ${E}.begin(ctx.bigidea.ideas.clean(${JSON.stringify(i)})); return !!window.__r; })()`); await A.until(`window.__r && window.__r.row === 1`, "enrolled", 20000); await B.L(`${RL}.poll(true)`); return A.game(`window.__r.id`); };
  const beat = async () => { const b = await A.game(`window.__r.b`); await A.game(`(window.__r.t = 0.1, true)`); return A.until(`window.__r.b > ${b}`, "a beat", 30000); };

  const hour = async n => { const r = await fetch(`http://127.0.0.1:${PORT}/ideas/_clock`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ offset: n * 3600000 }) }); return r.status; };      // (the relay counts beats no faster than time passes)
  // ── she asks, they shake on it ──
  const id = await begin({ do: "freeze", what: "rents", where: "midwood", how: "own", seed: 77 }), cA = await A.L(COINS), cB = await B.L(COINS);
  await B.game(`ctx.bigidea.open({ run: ${JSON.stringify(id)} })`); await pic(B, "ask"); const share = await B.game(`(r => ctx.bigidea.ideas.shareOf(r.idea, ${E}.worldOf(r)))(${E}.runOf(${JSON.stringify(id)}))`);
  t.check("somebody's idea offers going in on it, with what her part costs", /Go in on it together/.test(await txt(B)) && (await txt(B)).includes(String(share)), await txt(B));
  await tap(B, "#biMate"); t.check("she asked; nothing's paid yet", await B.until(`/thinking about it/.test((document.querySelector(".bi-card") || {}).innerText || "")`, "asked", 9000) && (await B.L(COINS)) === cB); await tap(B, "#biOk");
  await A.L(`${MT}.sync(true)`); t.check("the owner hears who wants in", await A.game(`${MT}.allWaiting() === 1`)); await A.game(`ctx.bigidea.open({ run: ${JSON.stringify(id)} })`); await pic(A, "wants");
  t.check("…by name, yes or no", (await txt(A)).includes(names[1] + " wants in"), await txt(A)); await tap(A, "#biY_0"); t.check("they shake on it", await A.until(`window.__r.m === "${names[1]}"`, "partners", 9000)); await pic(A, "owner"); await tap(A, "#biOk");
  await B.L(`${MT}.sync(true)`); t.check("hers now too: paid once, on her own phone", await B.game(`${E}.GUESTS.part.length === 1 && ${E}.GUESTS.list.length === 0 && ${E}.S.with[${JSON.stringify(id)}].paid === ${share}`) && (await B.L(COINS)) === cB - share); await B.L(`${MT}.sync(true)`); t.check("…not twice", (await B.L(COINS)) === cB - share);
  t.check("not one coin went across", (await A.L(COINS)) === cA, `${cA} → ${await A.L(COINS)}`);
  t.check("it isn't hers to fight alone: her own list stays empty, the owner's too", await B.game(`ctx.bigidea.going().length === 0 && ${E}.S.runs.length === 0`));

  // ── she helps ──
  t.check("an hour goes by", (await hour(1)) === 200); await beat(); await B.L(`${MT}.sync(true)`); const same = async () => { await B.L(`${MT}.sync(true)`); const [x, y] = [await A.game(`JSON.stringify([window.__r.b, window.__r.up, window.__r.st, window.__r.fights.map(f => f.left)])`), await B.game(`(r => JSON.stringify([r.b, r.up, r.st, r.fights.map(f => f.left)]))(${E}.GUESTS.part[0])`)]; return x === y ? true : x + " / " + y; };
  const s1 = await same(); t.check("both see the same argument, the two of them behind it", s1 === true && await A.game(`window.__r.j === 1`), String(s1));
  for (let k = 0; k < 3 && !(await B.game(`${E}.GUESTS.part[0].fights.some(f => f.on && f.left > 1)`)); k++) { await beat(); await B.L(`${MT}.sync(true)`); }
  await B.game(`ctx.bigidea.open({ run: ${JSON.stringify(id)} })`); await pic(B, "partner"); const pg = await txt(B); t.check("her page: you and them, the same fights, no judge and no changing the sentence", pg.includes("You and " + names[0]) && /We're going to freeze.*we'll pay the difference ourselves/.test(pg) && /Talk to them/.test(pg) && !/halfway|court/i.test(pg), pg);
  const who = await B.game(`(b => { const w = b.dataset.who; b.click(); return w; })(document.querySelector('[data-act="talk"]'))`); t.check("she talks to one of them: they'll think about it", await B.until(`/Let me think about it/.test((document.querySelector(".bi-card") || {}).innerText || "")`, "said", 9000)); await tap(B, "#biOk");
  await beat(); const s2 = await same(); t.check("it counted on the next beat, for both the same; the owner hears of it", s2 === true && await A.game(`window.__r.p.length === 1 && window.__r.p[0][1] === ${JSON.stringify(who)} && ${E}.S.news.some(n => n.t === "mate" && n.text.includes(${JSON.stringify(names[1])}))`), String(s2));

  // ── over ──
  await A.game(`(${E}.stop(window.__r), true)`); await new Promise(f => setTimeout(f, 900)); await B.L(`${MT}.sync(true)`); t.check("called off: over for both", await B.game(`${E}.GUESTS.part.length === 0 && Object.keys(${E}.S.with).length === 0`));

  // ── they signed for a mayor who hadn't heard: both answer for it ──
  const id2 = await begin({ do: "ban", what: "horns", where: "midwood", how: "order", seed: 21 }); await B.L(`${MT}.ask(${`__lulu3d.${E}`}.runOf(${JSON.stringify(id2)}))`); await A.L(`${MT}.sync(true)`); await A.L(`${MT}.decide(window.__r, ${JSON.stringify(names[1])}, true)`); await B.L(`${MT}.sync(true)`);
  await A.game(`(window.__r.up = 95, true)`); await B.game(`(() => { const r = ${E}.GUESTS.part[0]; r.had = ["forged"]; ctx.bigidea.debug.CT; return true; })()`); await B.L(`import("./js/core/ctx.js").then(m => (m.emit("bigidea:blame", { id: ${JSON.stringify(id2)} }), true))`);
  t.check("found out: her partner is in 2B's book as well", await B.game(`${E}.S.court.some(c => c.id === ${JSON.stringify(id2)})`)); await B.L(`${MT}.leave(${`__lulu3d.${E}`}.GUESTS.part[0])`); await A.L(`${MT}.sync(true)`); t.check("she can walk out of it; the owner goes on alone", await A.game(`!window.__r.m && window.__r.st === "on"`) && await B.game(`${E}.GUESTS.part.length === 0`));
  await B.game(`(${RL}.N.cfg.mates = 0, true)`.replace(/__lulu3d\./g, "")); await B.L(`${RL}.poll()`); t.check("the switch off: nobody can ask", await B.game(`(r => !ctx.bigidea.debug.MT.open(r))(${E}.GUESTS.list[0])`));
};
module.exports = {
  name: "bigideamates", viewport: { width: 844, height: 390 }, query: Q, save3d: S3, save2d: { totalCoins: 9000, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    process.env.IDEAS = "1"; process.env.IDEA_MATES = "1"; process.env.ACCT_FAST = "1"; process.env.IDEAS_CFG = '{"startGapMs":0}'; setWallCap(6 * 60000); const guests = [], relays = [await startRelay(PORT)];
    try { await run(t, guests); } catch (e) { t.check("bigideamates threw", false, String(e && e.stack || e).slice(0, 700)); }
    finally { for (const k of ["IDEAS", "IDEA_MATES", "ACCT_FAST", "IDEAS_CFG"]) delete process.env[k]; for (const p of guests) { t.check("B: no page errors", p.errors.filter(e => !/WebSocket|ERR_/.test(e)).length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300))); try { await p.close(); } catch (e) { /* gone */ } } for (const r of relays) try { r.kill(); } catch (e) { /* gone */ } W.dropRelayErrors(t); }
  },
};
