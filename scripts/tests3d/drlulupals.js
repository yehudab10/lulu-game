// 🩺👯 DR. LULU WITH A FRIEND (features/drlulu/net.js + pal.js): two real pages. The same clinic door for both; the faces she made walk on the friend's screen too; the friend is asked, sits down, picks a
// picture, sneezes, sees her own face change under the doctor's hands; it washes off; nobody is paid; somebody who leaves in the middle leaves the other a way to finish.
const { pair, query, at, through } = require("../lib/drlulupair.js"), Q = query();
module.exports = {
  name: "drlulupals", viewport: { width: 640, height: 360 }, query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    await pair(t, Q, async (A, B) => {
      const D = "ctx.drlulu.debug", F = "ctx.evil.debug.front", X = "__interiors.room.data.clay";
      const fa = await A.game(`${F}.fixed("faces").id`), fb = await B.game(`${F}.fixed("faces").id`); t.check(`the clinic is the same door for both (${fa})`, fa === fb);
      await B.until(`!!ctx.scene.getObjectByName("EvilSign")`, "its sign stands without a key", 30000); await at(B, 0, 1.4); t.check("…and it's locked for whoever has none", await B.game(`(${F}.F.claimed.length > 0 && !ctx.evil.running().length)`));
      await A.game(`(ctx.evil.open("faces", "x"), 1)`); t.check("her key opens that very door", await A.game(`ctx.evil.debug.S.runs.faces.front === ${F}.fixed("faces").id`));
      // the faces
      await A.game(`(() => { const c = ${D}.R, C = ${D}.C, r = ${D}.guest(4242); ${D}.keep(r, C.make({ chin: [0.8, -0.9], ears: [1, 0.5] }), 3, 2, 0.95); ${D}.walkers.W.force = 1; return 1; })()`); await at(A, 0, 3); await at(B, 2.5, 3.2);
      await A.until(`${D}.walkers.W.list.length > 0`, "somebody with her face is out there", 60000); await A.game(`(() => { const w = ${D}.walkers.W.list[0], p = ctx.foot.pos; w.stop = 99; w.said = 1; w.p.obj.position.set(p.x + 2, 0.02, p.z + 1); return 1; })()`);
      t.check("the friend sees that face too, bent the same way", await B.until(`[...${D}.net.pups.values()].some(p => p.F.rows === 3 && p.F.f[1] < -0.8 && p.F.f[2] > 0.9)`, "seen", 30000)); await B.page.screenshot({ path: "smoke-shots/3d-drlulupals-face.png" }).catch(() => 0);
      await A.game(`(${D}.walkers.W.force = null, 1)`); t.check("junk from outside is nobody", await B.game(`!ctx.drlulu.wireOk(["x", 1, 2, 3]) && !ctx.drlulu.wireOk([1]) && !ctx.drlulu.wireOk(null) && !ctx.drlulu.wireOk(["10zzzz" + "0".repeat(20), 9999, 0, 0])`));
      // asking
      const ca = await A.game(`L3.wallet.coins`), cb = await B.game(`L3.wallet.coins`), till = await A.game(`ctx.evil.debug.S.runs.faces.till`);
      const why = await A.game(`ctx.group.offer("drlulu.chair")`); t.check(`she asks (${why || "ok"})`, !why); await B.until(`!!ctx.group.offerNow()`, "the question arrives", 30000); await B.game(`ctx.group.joinOffer()`); await B.until(`${D}.pal.J.by === ${JSON.stringify(A.uid)}`, "yes", 40000); await A.until(`${D}.pal.J.friend === ${JSON.stringify(B.uid)}`, "she knows who's coming", 20000);
      const IN = `ctx.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "evilroom"`; await at(A, 0, 1.4); await A.game(`(${F}.enter("faces"), 1)`); await at(B, 0, 1.4); await B.game(`(${D}.FACES.knock(), 1)`); await A.until(IN, "the doctor's in", 60000); await B.until(IN, "the friend's in", 60000);
      t.check("a friend's shop has no till, no dial, no trouble for her", (h => { return h.split(",").filter(q => /evil/.test(q)).length === 0 && /palChair/.test(h); })(await B.game(`__interiors.room.hots.map(h => h.id).join()`))); await A.frames(20); await B.frames(20);
      const sit = B.game(`(${D}.pal.sit(__interiors.room, ${JSON.stringify(A.uid)}), 1)`); await sit; await B.frames(6); await through(B, `!!(${D}.pal.J.sit)`); await A.until(`${D}.pal.waiting() === ${JSON.stringify(B.uid)}`, "she's in the chair, with a picture", 30000);
      await A.game(`(${D}.pal.doctor(__interiors.room), 1)`); await through(A, `!!(${X} && __interiors.room.mode)`); await A.frames(20);
      // the hands of a test: a third of the way, and the friend sees it
      const pull = k => A.game(`(() => { const s = ${X}; for (let i = 0; i < 20; i++) s.f[i] += (s.want[i] - s.f[i]) * ${k}; s.pulls = 3; s.dirty = true; return 1; })()`); await pull(0.5); await A.frames(10);
      t.check("her own face changes on the friend's screen, under those hands", await B.until(`(() => { const q = ${D}.pal.J.sit; return !!q && q.clay.f.reduce((n, v) => n + Math.abs(v), 0) > 0.8; })()`, "seen", 30000)); await A.page.screenshot({ path: "smoke-shots/3d-drlulupals-doctor.png" }).catch(() => 0); await B.page.screenshot({ path: "smoke-shots/3d-drlulupals-patient.png" }).catch(() => 0);
      const press = P => P.L(`(() => { for (const n of ["keydown", "keyup"]) setTimeout(() => dispatchEvent(new KeyboardEvent(n, { key: "e", code: "KeyE", bubbles: true })), n === "keyup" ? 160 : 0); return true; })()`);
      await press(B); t.check("she sneezes, and the doctor feels it", await A.until(`${X} && (${X}.ah > 0 || ${X}.hit || ${X}.sneeze === 0.01)`, "ah", 20000));
      await A.frames(60); await pull(1); await A.frames(6); await A.game(`(${X}.finish = true, 1)`); t.check("done: both hear how it came out", await B.until(`!${D}.pal.J.sit`, "up again", 40000)); await A.until(`!${D}.pal.J.busy`, "washed", 40000);
      t.check("it washed off, nobody was paid, and nobody of hers is on the list", await A.game(`L3.wallet.coins`) === ca && await B.game(`L3.wallet.coins`) === cb && await A.game(`ctx.evil.debug.S.runs.faces.till`) === till && await A.game(`${D}.S.faces.length`) === 1 && await B.game(`${D}.S.faces.length`) === 0);
      // the friend's gone in the middle
      await B.game(`(${D}.pal.sit(__interiors.room, ${JSON.stringify(A.uid)}), 1)`); await B.frames(6); await through(B, `!!(${D}.pal.J.sit)`); await A.until(`${D}.pal.waiting() === ${JSON.stringify(B.uid)}`, "again", 30000); await A.game(`(${X} = null, ${D}.pal.doctor(__interiors.room), 1)`); await through(A, `!!(${X} && __interiors.room.mode)`); await pull(0.4); await A.frames(6); await B.page.close();
      await A.frames(320); await pull(1); await A.game(`(${X}.finish = true, 1)`); t.check("a friend who's gone leaves the doctor her clay, and a way out", await A.until(`!${D}.pal.J.busy && !__interiors.room.mode && !__interiors.room.lock`, "finished alone", 40000));
    });
  },
};
