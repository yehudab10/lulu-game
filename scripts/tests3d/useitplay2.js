// 🛝 THE PLAY PROPS WITH TWO REAL PLAYERS (ci/useit) — two strangers online (the LOCAL relay, never production).
//   SWINGS      A on one swing, B on the other: each sees the other seated on that swing
//   SEE-SAW     A on one end, B on the other: no street kid on either screen, the beam goes
//   H-O-R-S-E   A opens at the court's scoreboard, B joins, A sets (a make), B misses the match → B has an H on BOTH screens;
//               A walks off the court → B's game ends quietly
//   HOPSCOTCH   A sets a court's best in Midwood → B's screen has the same best for that court
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 27000 + ((process.pid + 31) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,party,openworld,foot,town,homes,atmos,phone,useit&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`, PD = `ctx.useit.debug.play`, HD = `ctx.useit.debug.horse`;

module.exports = {
  name: "useitplay2",
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(8 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("useitplay2 threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const g of pages) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { } }
      relay.kill();
    }
  },
};

const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, true)`;
async function into(P, label, town) {
  await P.game(`(ctx.town.load("${town}"), true)`);
  if (!await P.until(`ctx.town.loaded("${town}")`, `${label}: ${town}'s models`, 120000)) return false;
  await P.game(`(ctx.foot.end && ctx.foot.end("test"), ctx.town.active ? ctx.town.leave("reset") : 0, L3.setState("playing"), ctx.town.enter({ town: "${town}", exitS: ctx.town.exitOf("${town}"), speed: 0 }), true)`);
  if (!await P.until(`ctx.town.active && ctx.town.id === "${town}"`, `${label}: in ${town}`, 60000)) return false;
  await P.game(`(ctx.foot.start("droveOff"), true)`);
  return P.until(`ctx.state === "footRun" && ctx.foot.debug.F && ctx.foot.debug.F.phase === "walk" && !!${PD}.P.group`, `${label}: on foot by the play props`, 30000);
}
/** put a page's Lulu at a yard / court frame point (lx, lz), facing (flx, flz) */
const put = (P, which, lx, lz, flx, flz) => P.game(`(() => { const D = ${PD}, F = ctx.foot.debug.F, Fr = ${which}; if (!Fr) return null; const a = D.at(Fr, ${lx}, ${lz}), f = D.at(Fr, ${flx}, ${flz});
    F.pos.set(a.x, 0, a.z); F.lulu.obj.position.set(a.x, 0, a.z); F.lulu.obj.rotation.y = Math.atan2(f.x - a.x, f.z - a.z); return true; })()`);
const label = P => P.game(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`);
const PQ = `import("./js/features/party/remote.js").then(m => Object.assign({}, m.POSE))`;

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`__lulu3d.state === "playing"`, "A: cruise starts")) return;
  await g(HOLD);
  if (!await A.until(`${S}.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "A: online", 90000)) return;
  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Latke Legend" }, Q(URL));
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await B.until(`__lulu3d.state === "playing"`, "B: cruise starts");
  await B.game(HOLD);
  await B.until(`${S}.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "B: online", 90000);
  if (!await into(A, "A", "lakewood") || !await into(B, "B", "lakewood")) return;
  const key = async (P, k) => { if (P === A) await t.key(k); else { await B.page.keyboard.press(k); await B.frames(2); } };

  // ── SWINGS: one each ──
  await put(A, `D.P.yardF`, -4.05, 1.0, -4.05, 0); await put(B, `D.P.yardF`, -1.95, 1.0, -1.95, 0);
  await A.frames(10); await B.frames(10);
  const a0 = await g(PQ), b0 = await B.game(PQ);
  await key(A, "e"); await key(B, "e");
  const both = await A.until(`ctx.useit.sitting && ctx.useit.sitting.kind === "swing"`, "A on a swing", 8000) && await B.until(`ctx.useit.sitting && ctx.useit.sitting.kind === "swing"`, "B on a swing", 8000);
  await A.frames(60); await B.frames(60);
  const a1 = await g(PQ), b1 = await B.game(PQ);
  t.check("🛝 two on the swings: each sees the other seated on that swing", both && a1.seats > a0.seats && b1.seats > b0.seats, JSON.stringify({ a0, a1, b0, b1 }));
  await t.shot("useit2-swings");
  await g(`ctx.useit.debug.standUp()`); await B.game(`ctx.useit.debug.standUp()`);
  await A.until(`!ctx.useit.sitting && ctx.foot.debug.F.phase === "walk"`, "A off", 15000); await B.until(`!ctx.useit.sitting && ctx.foot.debug.F.phase === "walk"`, "B off", 15000);

  // ── SEE-SAW: one on each end ──
  await put(A, `D.P.yardF`, 3.0 - 2.6, 0, 3.0 - 1.75, 0); await put(B, `D.P.yardF`, 3.0 + 2.6, 0, 3.0 + 1.75, 0);
  await A.frames(10); await B.frames(10);
  t.check("both at the see-saw's ends: ⚖️ SEE-SAW", (await label(A)) === "⚖️ SEE-SAW" && (await label(B)) === "⚖️ SEE-SAW", JSON.stringify([await label(A), await label(B)]));
  await key(A, "e"); await key(B, "e");
  await A.until(`ctx.useit.sitting && ctx.useit.sitting.kind === "seesaw"`, "A on the see-saw", 8000);
  await B.until(`ctx.useit.sitting && ctx.useit.sitting.kind === "seesaw"`, "B on the see-saw", 8000);
  await A.frames(150); await B.frames(60);
  const sa = await g(`({ kid: !!${PD}.P.kid, a: ${PD}.P.saw.a })`); await A.frames(20); const sa2 = await g(`${PD}.P.saw.a`);
  const sb = await B.game(`({ kid: !!${PD}.P.kid })`);
  t.check("⚖️ a player on each end: no street kid on either screen, and the beam goes", !sa.kid && !sb.kid && Math.abs(sa2 - sa.a) > 0.04, JSON.stringify({ sa, sa2, sb }));
  await t.shot("useit2-seesaw");
  await g(`ctx.useit.debug.standUp()`); await B.game(`ctx.useit.debug.standUp()`);
  await A.until(`!ctx.useit.sitting`, "A off", 15000); await B.until(`!ctx.useit.sitting`, "B off", 15000);

  // ── H-O-R-S-E ──
  await put(A, `D.P.court.F`, 5.2, -4.6, 5.2, -6.4); await put(B, `D.P.court.F`, 5.2 - 1.2, -4.4, 5.2, -6.4);
  await A.frames(10); await B.frames(10);
  t.check("A at the court's scoreboard: 🐴 PLAY H-O-R-S-E", (await label(A)) === "🐴 PLAY H-O-R-S-E", String(await label(A)));
  await key(A, "e");
  const joinLab = await B.until(`(() => { const pr = ctx.foot.debug.interactables(); return !!pr && /JOIN .*H-O-R-S-E/.test(pr.label); })()`, "B: the JOIN prompt", 15000);
  t.check("B by the scoreboard gets 🐴 JOIN …'S H-O-R-S-E", joinLab, String(await label(B)));
  await key(B, "e");
  const same = await A.until(`!!${HD}.HZ.g`, "A: the game starts", 15000) && await B.until(`!!${HD}.HZ.g`, "B: the game starts", 5000);
  const ga = await g(`${HD}.HZ.g && ${HD}.HZ.g.id`), gb = await B.game(`${HD}.HZ.g && ${HD}.HZ.g.id`);
  t.check("…the same game on both screens", same && ga && ga === gb, JSON.stringify({ ga, gb }));
  // A sets (forced make), B matches (forced miss) → B has an H
  await g(`(${HD}.HZ.force = [1], true)`);
  if (!await A.until(`(() => { const pr = ctx.foot.debug.interactables(); return !!pr && pr.label === "🏀 YOUR SHOT"; })()`, "A: YOUR SHOT", 10000)) return;
  await key(A, "e");
  await B.until(`${HD}.HZ.g && ${HD}.HZ.g.n === 1`, "B: A's shot arrives", 15000);
  await B.game(`(${HD}.HZ.force = [0], true)`);
  const bLab = await B.until(`(() => { const pr = ctx.foot.debug.interactables(); return !!pr && pr.label === "🏀 MATCH THE SHOT"; })()`, "B: MATCH THE SHOT", 10000);
  t.check("A made it → B must match it", bLab, String(await label(B)));
  await key(B, "e");
  await A.until(`${HD}.HZ.g && ${HD}.HZ.g.n === 2`, "A: B's shot arrives", 15000);
  const la = await g(`${HD}.HZ.g ? ${HD}.HZ.g.letters.slice() : null`), lb = await B.game(`${HD}.HZ.g ? ${HD}.HZ.g.letters.slice() : null`);
  t.check(`🐴 B missed the match → B has an H, the same on both screens (${JSON.stringify(la)})`, JSON.stringify(la) === JSON.stringify([0, 1]) && JSON.stringify(lb) === JSON.stringify([0, 1]), JSON.stringify({ la, lb }));
  await t.shot("useit2-horse");
  // A walks off → B's game ends quietly
  await g(`(() => { const F = ctx.foot.debug.F, D = ${PD}, a = D.at(D.P.court.F, 0, 30); F.pos.set(a.x, 0, a.z); F.lulu.obj.position.set(a.x, 0, a.z); return true; })()`);
  t.check("…A walks off the court → the game ends on B's screen too", await B.until(`!${HD}.HZ.g`, "B: the game over", 20000));

  // ── HOPSCOTCH: A sets a best in Midwood, B sees it ──
  if (!await into(A, "A", "midwood") || !await into(B, "B", "midwood")) return;
  await g(`(() => { const h = ${PD}.P.hops[0], F = ctx.foot.debug.F, x = h.x0 - h.ux * 0.7, z = h.z0 - h.uz * 0.7; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(h.ux, h.uz); return true; })()`);
  await A.frames(8);
  t.check("A at a chalk court: 🟨 HOPSCOTCH", (await label(A)) === "🟨 HOPSCOTCH", String(await label(A)));
  await t.key("e");
  if (await A.until(`!!ctx.useit.debug.U.busy`, "A hops", 8000)) {
    for (let k = 0; k < 14; k++) { await A.frames(9); await t.key("e"); }
    await A.until(`!ctx.useit.debug.U.busy`, "A's hops done", 15000);
    const room = await g(`${PD}.P.hops[0].room`);
    const ba = await g(`(ctx.roomMemory.recall(${JSON.stringify(room)}, "best") || {}).data || null`);
    const okB = await B.until(`(() => { const r = ctx.roomMemory.recall(${JSON.stringify(room)}, "best"); return !!(r && r.data); })()`, "B: the court's best arrives", 20000);
    const bb = await B.game(`(ctx.roomMemory.recall(${JSON.stringify(room)}, "best") || {}).data || null`);
    t.check(`🟨 the court's best (${ba && ba.n}) is shown to B too`, okB && ba && bb && ba.n === bb.n, JSON.stringify({ ba, bb }));
  }
}
