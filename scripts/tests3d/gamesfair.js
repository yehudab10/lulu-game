// 🚓 GAMES WITH FRIENDS END FAIRLY (ci/bugs-together, 2026-12-25). Two pages on the LOCAL relay. Cop tag called off early: whoever was the cop the whole time
// isn't "the cop the least" (it was: 0 s for everybody, and the cop won) · a line that blinks for a second doesn't end anybody's game, nor drop her from one
// that is just starting · a friend who really leaves in the middle: it's over soon, the one who stays isn't told to bump somebody for two minutes.
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 26000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,clothes,together,phone&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n }), GAME = `ctx.openworld.game`;
module.exports = {
  name: "gamesfair", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); let B = null; const A = hostPage(t);
    try {
      const OUT = `["playing","footRun"].includes(ctx.state)`; await A.game(`L3.startRun({ mode: "cruise", quick: true })`); await A.until(OUT, "her run"); await A.game(`(ctx.party.hostRoam(), ctx.law && ctx.law.hold && ctx.law.hold(9999), 1)`); await A.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "the group", 60000); const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`);
      B = await guestPage(t, "B", save("Babka Baron"), `${Q}&party=${code}&with=${ua}`, VP, LOW); await B.until(`ctx.party.connected && ${OUT} && !ctx.party.joining`, "in the group", 120000); const ub = await B.game(`ctx.party.uid`); await sleep(800);
      const wheel = P => P.game(`(() => { if (ctx.phone && ctx.phone.isOpen) ctx.phone.closePhone(); if (ctx.foot.active) { const p = ctx.foot.pos; ctx.foot.drive({ own: true, x: p.x, z: p.z, h: 0 }); } return 1; })()`);
      const play = async (k, blink = false) => {
        await Promise.all([A, B].map(wheel)); await sleep(500); const why = await A.game(`ctx.openworld.start("${k}")`); await B.until(`${GAME} && ${GAME}.k === "${k}" && ${GAME}.ph === "in"`, "the invitation", 20000); await B.game(`ctx.openworld.join()`); await A.until(`${GAME}.ph === "go" || ${GAME}.ps.length === 2`, "B is in", 20000);
        if (blink) await B.game(`(ctx.party._debug.blink(), 1)`); await A.game(`(${GAME}.ph === "in" && ctx.openworld.debug.claim("owgo", ${GAME}.n), 1)`); return why === "" && await A.until(`${GAME}.ph === "go" && ctx.party.clock() > ${GAME}.t0 + 2500`, "it's on", 30000);
      };
      t.check("a yes to an invitation that isn't there any more: nothing happens", await B.game(`ctx.openworld.join()`) === false);
      // ── called off early ──
      t.check("cop tag is on", await play("tag")); t.check("no job from Dvorah in the middle of a game (Ima's calls and texts ask the same)", await A.game(`ctx.multiplayer.inRace`) === true && await B.game(`ctx.multiplayer.inRace`) === true); const cop = await A.game(`${GAME}.it`); const W0 = await Promise.all([A, B].map(P => P.game(`L3.wallet.coins`))); await A.game(`ctx.openworld.end()`); await A.until(`${GAME}.ph === "done"`, "over"); const end = await A.L(`import("./js/features/openworld/games.js").then(m => { const g = __lulu3d.ctx.openworld.game; return { held: g.held, win: m.winners(g) }; })`);
      await sleep(1500); t.check("…and nobody is paid for a game that was called off (20 coins a tap, as often as she liked)", JSON.stringify(await Promise.all([A, B].map(P => P.game(`L3.wallet.coins`)))) === JSON.stringify(W0), JSON.stringify(W0));
      t.check("…and after it they may come again", await A.game(`ctx.multiplayer.inRace`) === false); t.check("called off: the cop has her seconds, and the other one wins", end.held[cop] > 2000 && end.win[0] === (cop === ua ? ub : ua), JSON.stringify([cop, end]));
      // ── her line blinks, just as it starts and in the middle ──
      const CUT = `(() => { const P = ctx.party.peer("${ub}"); return { ps: ${GAME}.ps, ph: ${GAME}.ph }; })()`; t.check("cops and robbers starts while B's line blinks", await play("cnr", true)); t.check("…with both of them in it", (await A.game(CUT)).ps.length === 2, JSON.stringify(await A.game(CUT)));
      await B.game(`(ctx.party._debug.blink(), 1)`); await sleep(3500); t.check("a blink in the middle: the game goes on", (await A.game(CUT)).ph === "go", JSON.stringify(await A.game(GAME))); await A.game(`ctx.openworld.end()`); await A.until(`${GAME}.ph === "done"`, "over");
      // ── "tap to join" on the invitation itself (a tap put it away instead: hud.js › the goal line) ──
      await Promise.all([A, B].map(wheel)); await sleep(500); await A.game(`ctx.openworld.start("pin")`); await B.until(`(ctx.phone.isOpen && ctx.phone.closePhone() /* (the last game's scoreboard opens by itself) */, 1) && ${GAME} && ${GAME}.k === "pin" && ${GAME}.ph === "in" && (e => !!e && e.classList.contains("tap") && e.getBoundingClientRect().width > 40)(document.getElementById("owChip"))`, "the invitation on her screen", 20000); await sleep(500);
      const at = await B.page.evaluate(() => { const r = document.getElementById("owChip").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await B.page.mouse.click(at[0], at[1]);
      t.check("a tap on the invitation says yes", await A.until(`${GAME}.ps.length === 2`, "B is in", 8000), JSON.stringify(await A.game(GAME))); await A.game(`(${GAME}.ph === "in" && ctx.openworld.debug.claim("owgo", ${GAME}.n), 1)`); await A.until(`${GAME}.ph === "go"`, "it's on", 15000); await A.game(`ctx.openworld.end()`); await A.until(`${GAME}.ph === "done"`, "over"); await sleep(800);
      // ── she leaves ──
      t.check("hot kugel is on", await play("kugel")); await A.game(`(() => { const g = ${GAME}; g.it = "${ua}"; ctx.party.setA(Object.assign({}, ctx.party.activity, { g })); return 1; })()`).catch(() => 0); await B.game(`(ctx.group.leave(), 1)`);
      t.check("B leaves: A's game is over within seconds", await A.until(`!ctx.party.active || !${GAME} || ${GAME}.ph === "done"`, "over", 15000), JSON.stringify(await A.game(GAME)));
    } catch (e) { t.check("gamesfair threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => 0); } relay.kill(); }
  },
};
