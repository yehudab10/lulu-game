// 🐌 A FRIEND ON A BAD LINE (features/hands): two pages on the LOCAL relay, wide; everything B sends and hears goes through a line that is 0.5 to 1.1 s late, and once dies for 6 s in the middle without closing.
// A plays with the controller. The two screens stay close, B's dead line takes her hands off it on A's screen and nothing she did is lost, it comes back by itself, it ends once on both.
const net = require("net"), { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js"), K = require("../lib/hands.js"), H = K.H;
const PORT = 20000 + (process.pid % 9000), SLOW = PORT + 9500, Q = p => K.Q(`&mpurl=${encodeURIComponent(`ws://127.0.0.1:${p}`)}`), LINE = { dead: false };
/** Bytes in order, each held back; while the line is dead they wait. */
function line() {
  const pipe = (a, b) => { const q = []; let last = 0; a.on("data", d => { last = Math.max(last, Date.now() + 500 + Math.random() * 600); q.push([last, d]); }); const it = setInterval(() => { while (q.length && !LINE.dead && q[0][0] <= Date.now()) { const [, d] = q.shift(); if (!b.destroyed) b.write(d); } }, 20); a.on("close", () => { clearInterval(it); b.destroy(); }); a.on("error", () => {}); };
  const s = net.createServer(c => { const r = net.connect(PORT, "127.0.0.1"); pipe(c, r); pipe(r, c); }); return new Promise(ok => s.listen(SLOW, "127.0.0.1", () => ok(s)));
}
module.exports = {
  name: "handsslow", fast: "real", viewport: { width: 960, height: 540 }, query: Q(PORT), save2d: K.SAVE("Kugel Kid"), save3d: K.SAVE3D,
  async run(t) {
    const relay = await startRelay(PORT), slow = await line(); setWallCap(3 * 60000); let B = null;
    try {
      const A = hostPage(t); A.label = "A"; B = await guestPage(t, "B", K.SAVE("Snail Mail", { selectedSkin: "blue" }), Q(SLOW), { width: 960, height: 540 }, K.SAVE3D); const both = f => Promise.all([A, B].map(f));
      await both(P => K.town(P)); await both(P => K.force(P, "pothole", 40, 1, 60)); await K.stand(A, 0, -3.3); await K.stand(B, -1.4, -3.3); await both(K.up); const id = await A.game(`[...${H}.THINGS.keys()][0]`), h = `ctx.hands.get("${id}")`;
      await both(P => P.until(`Object.values(ctx.mp._debug.peers).some(p => p.onScreen)`, "sees the other", 60000)); await both(P => P.L(`import("./js/core/ctx.js").then(m => { window.__d = []; m.on("hands:moment", e => __d.push([e.mine, e.n, !!e.late])); return true; })`));
      await A.game(`${h}.join(0)`); await B.game(`${h}.join(1)`); await both(P => P.until(`${h}.n === 2`, "two at it", 60000)); await K.padPlay(A); await K.play(B, 3); await both(P => P.until(`${h}.p > 0.15`, "it moves", 60000));
      let worst = 0; for (let i = 0; i < 6; i++) { await new Promise(r => setTimeout(r, 400)); const [a, b] = await both(P => P.game(`${h}.p`)); worst = Math.max(worst, Math.abs(a - b)); } t.check(`about a second late, the screens are ${(worst * 100).toFixed(0)} % apart at most`, worst < 0.12); await t.shot("both"); await B.page.screenshot({ path: require("path").join(__dirname, "../../smoke-shots/3d-handsslow-B.png") }).catch(() => {});
      await K.play(B, 0); await K.padOff(A); await new Promise(r => setTimeout(r, 1500)); const uid = await B.game(`${H}.ME`), had = await A.game(`${h}._T.tally.of("${uid}")`); LINE.dead = true; const t0 = Date.now(); await A.until(`${h}.n === 1`, "A: B's hands are off it", 30000); t.check(`B's line dies: her hands are off it after ${((Date.now() - t0) / 1000).toFixed(1)} s, what she did stays (${had.toFixed(1)})`, had > 1 && await A.game(`${h}._T.tally.of("${uid}")`) >= had);
      await new Promise(r => setTimeout(r, Math.max(0, 6000 - (Date.now() - t0)))); LINE.dead = false; t.check("it comes back by itself", await A.until(`${h}.n === 2`, "A: B is back at it", 60000)); await K.padPlay(A); await K.play(B, 3);
      await both(P => P.until(`__d.length > 0`, "it's out", 120000)); await both(P => P.frames(40)); const d = await both(P => P.game(`__d`)); t.check("it ends once on each, both helped", d.every(x => x.length === 1 && x[0][0] && x[0][1] === 2 && !x[0][2]), JSON.stringify(d));
    } finally { if (B) { t.check("B: no page errors", B.errors.length === 0, B.errors.slice(0, 2).join(" | ").slice(0, 300)); try { await B.page.close(); } catch (e) { /* gone */ } } slow.close(); relay.kill(); }
  },
};
