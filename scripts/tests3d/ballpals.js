// 🏀👭 ONE BALL, TWO FRIENDS (features/ball/wire.js): two real pages in a group on the LOCAL relay, both at Lakewood's court.
//   A has the ball → on B's screen it's in A's hands, beside A · A shoots → B's screen flies the same ball in · B picks it up → A sees it in B's hands ·
//   21: A starts, B joins at the chalk, the score and the turn are the same on both · one-on-one: B sees the local where A has her and scores for A's side
const { startRelay, guestPage, hostPage, setWallCap, clockSettled } = require("../lib/party3d.js"), { G, D, GM, QUERY, SAVES, hands } = require("../lib/ball.js");
let relay = null; const PORT = 23100 + (process.pid % 20000), Q = `${QUERY},multiplayer,party,together,openworld&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
module.exports = Object.assign({
  name: "ballpals", viewport: { width: 640, height: 360 }, query: Q,
  async run(t) {
    relay = await startRelay(PORT); setWallCap(8 * 60000); const guests = [];
    try { await body(t, guests); } catch (e) { t.check("ballpals threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { for (const b of guests) { t.check("B: no page errors", b.errors.length === 0, b.errors.slice(0, 3).join(" | ").slice(0, 500)); try { await b.page.close(); } catch (e) { /* */ } } relay.kill(); }
  },
}, SAVES);
async function body(t, guests) {
  const A = hostPage(t), a = hands(A, k => t.key(k)); A.label = "A";
  await A.game(`L3.startRun({ mode: "cruise", quick: true })`); if (!await a.U(`ctx.state === "playing"`, "A: a run", 120000)) return;
  await A.game(`(ctx.party.hostRoam(), true)`); if (!await a.U(`ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "Free Roam", 120000)) return;
  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, Q + `&party=${await A.game(`ctx.party.code`)}&with=${await A.game(`ctx.party.uid`)}`, { width: 568, height: 320 }, SAVES.save3d); guests.push(B);
  const b = hands(B, async k => { await B.page.keyboard.press(k); await B.frames(2); });
  if (!await b.U(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "B joins", 240000)) return;
  const [la, lb] = [await a.lakewood(true), await b.lakewood(true)]; if (!la || !lb) return;
  await clockSettled(A.page); await clockSettled(B.page); if (!await a.at() || !await b.at()) return;
  await a.put(1.4, 4.4, 1.4, 3.2); await b.put(-3, 7); await A.frames(10);
  // ── A has the ball ──
  await t.key("e"); const ua = await A.game(`ctx.party.uid`), ub = await B.game(`ctx.party.uid`);
  t.check("A picks the ball up: on B's screen it's in A's hands", await b.U(`${G}.mode === "held" && ${G}.by === "${ua}"`, "B sees A has it", 20000)); await B.frames(20);
  const off = await B.game(`(() => { const rc = ctx.party.remoteCar("${ua}"), v = ${G}.T.ball.getWorldPosition(new ctx.camera.position.constructor()); return rc ? Math.hypot(v.x - rc.x, v.z - rc.z) : 99; })()`); t.check(`…and drawn beside her (${off.toFixed(2)} m)`, off < 0.9);
  await b.put(1.4, 7, 1.4, 4.4); await B.frames(10); if (process.argv.includes("--shots")) await B.page.screenshot({ path: "smoke-shots/3d-ballpals-B-held.png" });
  // ── A shoots: the same ball ──
  const s = await a.shoot(0, 5.6, 0); t.check("A's shot goes in", s.made); t.check("…and on B's screen the same six numbers fly in", await b.U(`${G}.l && ${G}.fl && ${G}.fl.made`, "B sees it go in", 15000) && JSON.stringify(await A.game(`${G}.l`)) === JSON.stringify(await B.game(`${G}.l`)));
  // ── B takes it ──
  await A.game(`(${G}.played = -99, true)`); await a.put(-4, 9); await b.U(`${G}.mode === "rest" || (${G}.fl && ${G}.fl.landed)`, "it's down", 20000);
  const at = await B.game(`[${G}.T.ball.position.x, ${G}.T.ball.position.z]`); await b.put(at[0], at[1] + 1, at[0], at[1]); await B.game(`(${G}.played = ctx.time, true)`); await b.U(`ctx.ball.holding`, "B gets it", 20000);
  t.check("B gets the ball: A sees it in B's hands", await a.U(`${G}.mode === "held" && ${G}.by === "${ub}"`, "A sees B has it", 20000)); await B.game(`(${GM}.letGo(), true)`); await A.frames(20);
  // ── 21, the two of them ──
  await a.put(-4.4, 7.6, -4.4, 6.8); await A.frames(8); await t.key("e"); await a.U(`${G}.g && ${G}.g.k === 21`, "A starts 21", 8000);
  await b.put(-3.9, 7.4, -4.4, 6.8); const join = await b.U(`(() => { const p = ctx.foot.debug.interactables(); return p && /JOIN .*21/.test(p.label); })()`, "JOIN …'S 21", 20000); t.check("B at the chalk: JOIN A'S 21", join); await B.page.keyboard.press("e"); await B.frames(3);
  await a.U(`${G}.g && ${G}.g.p.length === 2`, "A sees B in the game", 20000);
  const g2 = P => P.game(`JSON.stringify(${G}.g && [${G}.g.p, ${G}.g.s, ${G}.g.i, ${G}.g.ph])`), same = async w => t.check(w, await b.U(`JSON.stringify([${G}.g.p, ${G}.g.s, ${G}.g.i, ${G}.g.ph]) === ${JSON.stringify(await g2(A))}`, w, 20000), `${await g2(A)} ${await g2(B)}`);
  await a.shoot(0, 5.7, 0); await same("A scores 2: the same score on both"); await a.shoot(0, 5.7, -6); await same("A misses the put-back: B's turn on both"); t.check("…it is B's turn", (await A.game(`${G}.g.p[${G}.g.i]`)) === ub);
  await b.shoot(0, 5.7, 0); await a.U(`${G}.g && ${G}.g.s[1] === 2`, "B's basket counts on A's screen", 20000); t.check("B's basket counts on A's screen", (await A.game(`${G}.g.s[1]`)) === 2);
  // ── one-on-one, B helps ──
  await A.game(`(${GM}.setGame(null), ${G}.gq += 5, ${G}.gAuthor = ctx.party.uid, true)`); await b.U(`!${G}.g`, "that game is put away", 15000);
  for (const P of [A, B]) await P.game(`(${G}.force.hour = null, ${G}.force.who = "gittel", ${G}.askT = 0, true)`); await a.U(`!!${G}.npc`, "A: Bubby Gittel", 30000); await b.U(`!!${G}.npc`, "B: Bubby Gittel", 30000);
  await A.game(`(${GM}.start1(), true)`); await b.U(`${G}.g && ${G}.g.k === 1`, "B: the game's on", 15000); await a.put(2, 6); await b.put(0, 4.4); await A.frames(60);
  const w = P => P.game(`(() => { const p = ${G}.npc.p.obj.position; return [p.x, p.z]; })()`), [na, nb] = [await w(A), await w(B)]; t.check(`the local stands in the same place on both (${Math.hypot(na[0] - nb[0], na[1] - nb[1]).toFixed(2)} m apart)`, Math.hypot(na[0] - nb[0], na[1] - nb[1]) < 1.2);
  await B.game(`(${GM}.take(${GM}.ME()), ${G}.g.c = 1, true)`); await b.shoot(0, 3.2, 0); t.check("B's basket is one for A's side, on both", await a.U(`${G}.g && ${G}.g.s[0] === 1`, "A sees 1 : 0", 20000) && await b.U(`${G}.g && ${G}.g.s[0] === 1`, "B sees 1 : 0", 5000));
}
