// 🪑 TWO FRIENDS, ONE BENCH (ci/bugs-together, 2026-12-26). Two real pages on the local relay, in Midwood: one sits down on a bench, the other on the same bench, and on
// both screens they sit side by side (each seat had one spot, so the second sat inside the first). Both at the same moment: one of them moves over. The same on a
// couch in a room; an armchair somebody sits in is taken.
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 22000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,clothes,together,interiors,homes,useit,usables,places&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}&shabbosDate=2026-11-16T15:00`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n }), OUT = `["playing","footRun"].includes(ctx.state)`;
module.exports = {
  name: "friendssit", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(2 * 60000); let B = null; const A = hostPage(t);
    try {
      B = await guestPage(t, "B", save("Babka Baron"), Q, VP, LOW); await B.until(`ctx.state === "title"`, "the title", 90000); const all = [A, B], both = f => Promise.all(all.map(f));
      await both(async P => { await P.game(`(ctx.state === "title" && L3.startRun({ mode: "cruise", quick: true }), 1)`); await P.until(OUT, "her run", 60000); await P.L(`__lulu3d.ctx.town.load("midwood").then(() => 1)`); });
      await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "a group", 40000); const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`), ub = await B.game(`ctx.party.uid`);
      await B.game(`(ctx.party.join("${code}", { with: "${ua}" }), 1)`); await B.until(`ctx.party.connected && ctx.party.players.length === 2 && ctx.party.activity.k === "roam"`, "in the group", 40000); await sleep(1500);
      await both(P => P.game(`(() => { if (ctx.foot.active) ctx.foot.end("test"); if (ctx.town.active) ctx.town.leave("reset"); ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood", 1000), speed: 0 }); L3.setState("playing"); ctx.foot.start("droveOff", { noIntro: true }); return 1; })()`));
      await both(P => P.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "on foot", 30000));
      // her stand point a little to this side of the bench's middle; then she sits
      const at = (P, k, side) => P.game(`(() => { const w = ctx.town.debug.S.T.benches[${k}], F = ctx.foot.debug.F, D = ctx.useit.debug, l = D.seatsNear(ctx.foot.pos.x, ctx.foot.pos.z, 900).find(b => b.id === 1000 + ${k}); if (!w || !l) return 0; F.pos.set(l.x + Math.sin(l.rot) * 0.75 + Math.cos(l.rot) * ${side}, 0, l.z + Math.cos(l.rot) * 0.75 - Math.sin(l.rot) * ${side}); F.lulu.obj.position.copy(F.pos); window.__b = l; return 1; })()`);
      const sit = P => P.game(`(() => { const l = window.__b; return ctx.useit.debug.sit(Object.assign({}, l, { sx: l.x + Math.sin(l.rot) * 0.6, sz: l.z + Math.cos(l.rot) * 0.6 })); })()`), up = P => P.game(`(ctx.useit.debug.standUp(), 1)`), seated = P => P.until(`!!ctx.useit.sitting && ctx.foot.debug.F.phaseT > 2.4`, "sits", 30000);
      // how far apart the two are on this screen, the other one's code, and whether both are still on the bench
      const see = (P, u) => P.game(`(() => { const o = ctx.foot.debug.F.lulu.obj, rc = ctx.party.remoteCar("${u}"), w = rc && rc.walker && rc.walker.obj, l = window.__b; if (!w) return null; w.updateWorldMatrix(true, false); const e = w.matrixWorld.elements, al = (x, z) => (x - l.x) * Math.cos(l.rot) - (z - l.z) * Math.sin(l.rot); return { d: +Math.hypot(e[12] - o.position.x, e[14] - o.position.z).toFixed(2), code: rc.anim, me: +al(o.position.x, o.position.z).toFixed(2), her: +al(e[12], e[14]).toFixed(2) }; })()`);
      const ok = q => q && q.code === 11 && q.d > 0.5 && q.d < 1.3 && Math.abs(q.me) < 0.8 && Math.abs(q.her) < 0.8; const look = async (P, u) => { let q = null; for (let k = 0; k < 60; k++) { q = await see(P, u); if (ok(q)) return [true, q]; await sleep(200); } return [false, q]; };
      t.check("the bench is there on both screens", (await both(P => at(P, 0, 0.2))).every(Boolean)); await sleep(800);
      await sit(A); await seated(A); await sleep(600); await sit(B); await seated(B); let a = await look(A, ub), b = await look(B, ua);
      t.check("one after the other: side by side on the bench, on both screens", a[0] && b[0], JSON.stringify([a[1], b[1]]));
      await both(up); await both(P => P.until(`!ctx.useit.sitting && ctx.foot.phase === "walk"`, "up again", 30000)); await both(P => at(P, 0, 0)); await sleep(800);
      await both(sit); await both(seated); a = await look(A, ub); b = await look(B, ua); t.check("both at the same moment: one moves over", a[0] && b[0], JSON.stringify([a[1], b[1]]));
      await both(up); await both(P => P.until(`!ctx.useit.sitting && ctx.foot.phase === "walk"`, "up again", 30000));
      // indoors: the lobby of City Hall has two spots on its bench, the house a couch and an armchair: here one seat of each kind put into the bar
      const door = P => P.game(`(() => { const sp = ctx.town.spot("luluHome"), F = ctx.foot.debug.F; F.pos.set(sp.x, 0, sp.z); F.lulu.obj.position.copy(F.pos); return 1; })()`); await both(door); await sleep(400);
      for (const P of all) { await P.game(`(ctx.interiors.bar.enter({ exit: () => { L3.setState("playing"); } }), 1)`); await P.until(`ctx.state === "interior" && window.__interiors.room && window.__interiors.room.hots.length > 2`, "inside", 60000); await P.game(`(() => { const rt = __interiors.room; window.__c = ctx.usables.attach(rt, { id: "tc", kind: "sit", what: "couch", x: 0, z: 1, r: 0.6, seat: { x: 0, z: 0.4, ry: 0 } }); window.__a = ctx.usables.attach(rt, { id: "ta", kind: "sit", what: "armchair", x: 2, z: 1, r: 0.6, seat: { x: 2, z: 0.4, ry: 0 } }); return 1; })()`); }
      await both(P => P.until(`(ctx.together.mates() || []).length === 1`, "sees her", 20000)); const use = (P, w) => P.game(`(ctx.usables.use(__interiors.room, window.${w}), 1)`), gap = P => P.game(`(() => { const m = ctx.together.mates()[0], o = __interiors.room.lulu.obj.position; return { d: +Math.hypot(m.x - o.x, m.z - o.z).toFixed(2), sit: m.sit, me: !!__interiors.room.data.sitting }; })()`);
      await use(A, "__c"); await B.until(`ctx.together.mates()[0].sit`, "A sits", 15000); await use(B, "__c"); await sleep(2500); const g = await both(gap); t.check("on a couch: beside each other", g.every(q => q.sit && q.me && q.d > 0.45), JSON.stringify(g));
      await use(A, "__c"); await use(B, "__c"); await sleep(1200); await use(A, "__a"); await B.until(`ctx.together.mates()[0].sit`, "A in the armchair", 15000); await use(B, "__a"); await sleep(1500); const h = await both(gap); t.check("an armchair with somebody in it is taken", h[0].me && !h[1].me, JSON.stringify(h));
      await use(A, "__a"); await sleep(1500); await use(B, "__a"); await sleep(1200); t.check("…and free again once she is up", (await gap(B)).me === true);
    } catch (e) { t.check("friendssit threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => 0); } relay.kill(); }
  },
};
