// 🩺👀 A FRIEND IN THE CLINIC SEES WHO ELSE IS THERE (features/drlulu/bench.js): two real pages. The doctor's bench on the friend's screen, the customer in the chair whose face changes under the doctor's hands, and who
// walks out with it; the friend can't sit down on top of them; what isn't a waiting room isn't one.
const { pair, query, at, through } = require("../lib/drlulupair.js"), Q = query();
module.exports = {
  name: "drlulubench", viewport: { width: 640, height: 360 }, query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    await pair(t, Q, async (A, B) => {
      const D = "ctx.drlulu.debug", F = "ctx.evil.debug.front", R = "__interiors.room", X = `${R}.data.clay`, IN = `ctx.state === "interior" && window.__interiors && ${R} && ${R}.ready && ${R}.def.id === "evilroom"`;
      await A.game(`(ctx.evil.open("faces", "x"), ctx.evil.debug.S.runs.faces.wait = [4242, 777], 1)`); await at(A, 0, 1.4); await A.game(`(${F}.enter("faces"), 1)`); await B.game(`(Object.assign(${D}.pal.J, { by: ${JSON.stringify(A.uid)}, role: "chair", until: Date.now() + 9e5 }), 1)`); await at(B, 0, 1.4);
      await A.until(IN, "the doctor's in", 60000); await B.until(`(() => { const p = ctx.party.peer(${JSON.stringify(A.uid)}); return !!(p && p.x && p.x.in); })()`, "seen", 30000); await B.game(`(${D}.FACES.knock(), 1)`); await B.until(IN, "the friend's in", 60000);
      const who = P => P.game(`${R}.data.bench.map(b => b.c.name).sort().join()`), a = await who(A); t.check("the same people on the bench", await B.until(`${R}.data.bench.length === 2`, "bench", 30000) && a.length > 5 && await who(B) === a, `${a} | ${await who(B)}`); await B.page.screenshot({ path: "smoke-shots/3d-drlulubench-bench.png" }).catch(() => 0);
      await A.game(`(() => { const r = ${R}, h = r.hots.find(q => q.id === "evilWork"); r.lulu.obj.position.set(h.x, 0, h.z); r.use(h); return 1; })()`); await through(A, `!!(${X} && ${R}.mode)`);
      t.check("somebody in the chair, on both screens", await B.until(`!!(${R}.data.seen && ${R}.data.seen.q) && ${R}.data.bench.length === 1`, "sat down", 30000)); t.check("…and the chair is taken", await B.game(`!${R}.hots.find(h => h.id === "palChair").enabled()`));
      await A.game(`(() => { const s = ${X}; for (let i = 0; i < 20; i++) s.f[i] = s.want[i]; s.pulls = 5; s.dirty = true; return 1; })()`); const want = await A.game(`${X}.want.slice()`);
      t.check("the face changes under the doctor's hands, over there too", await B.until(`${JSON.stringify(want)}.every((v, i) => Math.abs(v - ${R}.data.seen.f[i]) < 0.12)`, "the same face", 30000)); await B.page.screenshot({ path: "smoke-shots/3d-drlulubench-chair.png" }).catch(() => 0);
      await A.game(`(${X}.finish = true, 1)`); await through(A, `!${R}.busy && !${R}.data.busy`); t.check("up, and out of the door with it", await B.until(`!${R}.data.seen.q && ${R}.data.off.length === 0`, "gone", 40000));
      t.check("junk is no waiting room", await B.game(`["x", null, [], [[1, 2, 3, 4], -1, "0".repeat(20), 1], [[1], -1, "<b>", 1], [["a"], -1, "0".repeat(20), 1], [[1], -1, "0".repeat(20), 9]].every(q => !${D}.SEEN.read(q))`)); await A.game(`(${R}.leave(), 1)`); t.check("nothing is sent once she's out", await B.until(`(p => !!p && !!p.x && !p.x.dlb)(ctx.party.peer(${JSON.stringify(A.uid)}))`, "quiet", 20000));
    });
  },
};
