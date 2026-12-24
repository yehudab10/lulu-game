// 🙌 THREE PLAYERS, ONE VAN (features/hands; the owner 2026-12-24: "everything kind of has to sync up"): three pages on the LOCAL relay, no group, nobody invited anybody. A starts, B and C
// walk up and help: every screen agrees who is on it, how far it is, and draws the others at their own corner · two who want one corner get two · C's line dies in the middle: what C did stays,
// it goes on · D-in-spirit: somebody who does nothing hardly slows it · it ends once, everywhere, with everybody's name · no message of its own while they work, one at the end.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js"), K = require("../lib/hands.js"), H = K.H;
const PORT = 26000 + (process.pid % 20000), Q = K.Q(`&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`);
module.exports = {
  name: "handsmp", fast: "real", viewport: { width: 390, height: 640 }, query: Q, save2d: K.SAVE("Kugel Kid"), save3d: K.SAVE3D,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); const G = [];
    try {
      const A = hostPage(t); A.label = "A"; const vp = { width: 390, height: 640 };
      const [B, C] = await Promise.all([guestPage(t, "B", K.SAVE("Latke Legend", { selectedSkin: "blue" }), Q, vp, K.SAVE3D), guestPage(t, "C", K.SAVE("Cholent Boy"), Q, vp, K.SAVE3D)]); G.push(B, C); const all = [A, B, C];
      await Promise.all(all.map(P => K.town(P))); const at = await Promise.all(all.map(P => K.force(P, "pothole", 40, 1, 60))); t.check("the same van at the same kerb on all three", at.every(a => a && a[0] === at[0][0] && a[1] === at[0][1]), JSON.stringify(at));
      await Promise.all([K.stand(A, 0, -3.3), K.stand(B, -1.6, -3.3), K.stand(C, 1.6, -3.3)]); if (!(await Promise.all(all.map(K.up))).every(Boolean)) return; const id = await A.game(`[...${H}.THINGS.keys()][0]`), h = `ctx.hands.get("${id}")`;
      await Promise.all(all.map(P => P.until(`Object.values(ctx.mp._debug.peers).filter(p => p.onScreen).length >= 2`, "sees the other two", 60000))); await Promise.all(all.map(P => K.play(P, 0)));
      await Promise.all([A, B].map(P => P.L(`import("./js/core/ctx.js").then(m => { window.__d = []; window.__b = {}; for (const k of ["hands:five", "hands:picture", "hands:paid"]) m.on(k, e => { __b[k] = e; }); m.on("hands:moment", e => __d.push({ mine: e.mine, n: e.n, names: e.people.map(p => p.me ? "me" : p.name), late: e.late })); return true; })`)));
      const sent0 = await Promise.all(all.map(P => P.game(`${H}.N.sent`)));
      await A.game(`${h}.join(0)`); await A.frames(5); await B.game(`${h}.join(1)`); await C.game(`${h}.join(1)`);           // (B and C want the same corner)
      const three = await Promise.all(all.map(P => P.until(`${h}.n === 3 && new Set(${h}.hands().map(x => x.grip)).size === 3`, "three at it, three corners", 40000))); await Promise.all(all.map(P => P.frames(40)));
      const who = await Promise.all(all.map(P => P.game(`${h}._T.hands.map(x => x.uid + x.grip).sort().join()`))); t.check("everybody agrees who is where", three.every(Boolean) && who[0] === who[1] && who[1] === who[2], JSON.stringify(who));
      const drawn = P => P.game(`(() => { const T = ${h}._T, q = T.pose; return T.hands.filter(x => !x.me).map(x => { const f = ${h}.figures().find(p => p[0] === x.uid); if (!f) return null; const e = f[1].obj.matrixWorld.elements, g = T.grips[x.grip], c = Math.cos(q.h), s = Math.sin(q.h); f[1].obj.updateWorldMatrix(true, false); return [+Math.hypot(e[12] - (q.x + g.x * c + g.z * s), e[14] - (q.z - g.x * s + g.z * c)).toFixed(2), f[1].acting]; }); })()`);
      const dr = await Promise.all(all.map(drawn)); t.check("each sees the other two with their hands on it, at their corners", dr.every(d => d.length === 2 && d.every(x => x && x[0] < 0.15 && x[1] === "hands")), JSON.stringify(dr));
      // B lets go and walks off: on the others' screens she isn't held to her corner
      await B.game(`(ctx.hands.let(), 1)`); await A.until(`${h}.n === 2`, "A: B's hands are off it at once", 6000); await C.until(`${h}.n === 2`, "C: B's hands are off it at once", 6000); await B.game(`(${h}.join(), 1)`); await Promise.all(all.map(P => P.until(`${h}.n === 3`, "and on again", 30000)));
      // they work; C's line dies
      const t0 = Date.now(); await K.play(A, 3); await K.play(C, 3); await Promise.all(all.map(P => P.until(`${h}.p > 0.12`, "it moves on every screen", 60000)));
      if (t.shots !== false) for (const P of all) await P.page.screenshot({ path: require("path").join(__dirname, "../../smoke-shots", `3d-handsmp-${P.label}.png`) }).catch(() => {});
      const ps = await Promise.all(all.map(P => P.game(`${h}.p`))); t.check("as far on every screen", Math.max(...ps) - Math.min(...ps) < 0.16, JSON.stringify(ps)); await Promise.all(all.map(P => K.play(P, 0))); await Promise.all(all.map(P => P.frames(30)));
      const cu = await C.game(`${H}.ME`), before = await A.game(`${h}.p`); await C.page.evaluate(() => { window.__lulu3d.ctx.mp.setOnline(false); });
      const cw = await C.game(`${h}._T.tally.of(${H}.ME)`); await A.until(`${h}.n === 2`, "A: C is gone from it", 40000); await B.until(`${h}.n === 2`, "B: C is gone from it", 40000); const kept = await Promise.all([A, B].map(P => P.game(`[${h}._T.tally.of("${cu}"), ${h}.p]`))); t.check("what C did stays in it", cw > 0.5 && kept.every(k => Math.abs(k[0] - cw) < 1.2 && k[1] >= before), JSON.stringify([cw, kept, before]));
      // somebody comes late and never met C: the ones who are there say it for her
      const wire = await A.game(`ctx.hands.wire()`); t.check("and is told to whoever comes later", Array.isArray(wire) && wire.length === 6 && wire[5].includes(cu) && JSON.stringify(wire).length < 60, JSON.stringify(wire));
      t.check("no message of its own while they work", (await Promise.all([A, B].map(P => P.game(`${H}.N.sent`)))).every((n, i) => n === sent0[i]));
      await Promise.all([K.play(A, 3), K.play(B, 3)]); await Promise.all([A, B].map(P => P.until(`window.__d.length > 0`, "it's out", 120000))); await Promise.all([A, B].map(P => P.frames(60))); const d = await Promise.all([A, B].map(P => P.game(`window.__d`)));
      t.check("it ends once on each screen, both helped, with names", d.every(x => x.length === 1 && x[0].mine && x[0].n === 3 && x[0].names.includes("me") && x[0].names.every(n => n && n !== "Somebody")), JSON.stringify(d)); t.log && t.log(`${((Date.now() - t0) / 1000).toFixed(0)} s real`);
      const sent = await Promise.all([A, B].map(P => P.game(`${H}.N.sent`))); t.check("one small message for the end", sent[0] + sent[1] >= 1 && sent[0] + sent[1] <= 2, JSON.stringify(sent)); await A.page.screenshot({ path: require("path").join(__dirname, "../../smoke-shots", "3d-handsmp-end.png") }).catch(() => {});
      await Promise.all([A, B].map(P => P.until(`!!__b["hands:picture"]`, "somebody takes a picture", 40000))); const bo = await Promise.all([A, B].map(P => P.game(`({ five: !!__b["hands:five"], pic: __b["hands:picture"], paid: __b["hands:paid"], head: ${H}.headline(), size: (${H}.S.best && ${H}.S.best.pic || "").length })`)));
      t.check("together: they slap hands, one picture of all of them, the paper has it, the same small share for each", bo.every(b => b.five && b.pic.ok && b.size > 3000 && b.size < 60000 && b.paid.pay === bo[0].paid.pay && b.paid.pay <= 30 && /^THREE WOMEN AND A MINIVAN/.test(b.head)), JSON.stringify(bo));
      const pic = await A.game(`${H}.S.best.pic`); require("fs").writeFileSync(require("path").join(__dirname, "../../smoke-shots/hands-paper.jpg"), Buffer.from(pic.split(",")[1], "base64"));
      // C comes back: it's done there too
      await C.game(`(ctx.mp.setOnline(true), 1)`); await C.until(`[...${H}.MO.up.values()].some(M => M.done)`, "C is back: it's out on her screen too", 90000);
    } finally { for (const P of G) { t.check(`${P.label}: no page errors`, P.errors.length === 0, P.errors.slice(0, 2).join(" | ").slice(0, 400)); try { await P.page.close(); } catch (e) { /* gone */ } } relay.kill(); }
  },
};
