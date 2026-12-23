// 🦺 COMMUNITY SERVICE, the work: Mrs. Wasserman's table by the courthouse → the vest → litter with ✋ (a paper that runs, gum, a pigeon's bagel,
// a wallet) → a break → signed, her own clothes back, and nothing paid out.
const kit = require("../lib/richcrime.js");
module.exports = {
  name: "richcrimevest", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,react,power,scandal,community,richcrime,pins,pets,banter,atmos,shabbos,seasons",
  save2d: { totalCoins: 900, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const K = kit(t), { g, D, step, toOpts, pick, drain, said, pic, stand } = K; if (!await K.midwood()) return;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), P = () => g(`(() => { const W = ${D}.W; return W.g && W.place ? { x: W.place.x, z: W.place.z, h: W.place.h, boss: !!W.boss, front: W.dir(0, 1.3) } : null; })()`);
    await g(`(${D}.reset(), ${D}.FORCE.holy = false, true)`); await K.hour(11);

    await step("the table", async () => {
      if (!await g(`!!ctx.richcrime.service`)) await g(`(${D}.give(120, ["RECKLESS DRIVING"]), true)`);
      const c = await g(`(() => { const s = ctx.civic.spot("court"); return s ? { x: s.x, z: s.z } : null; })()`); t.check("⚖️ the town has a courthouse", !!c); await stand(c.x, c.z);
      await t.until(`(() => { const W = __lulu3d.ctx.richcrime.debug.W; return !!(W.g && W.boss); })()`, "Mrs. Wasserman's table", 20000); const p = await P(); t.check("🦺 she sits at her table by the courthouse", !!p && Math.hypot(p.x - c.x, p.z - c.z) < 22, JSON.stringify(p));
      await stand(p.front.x, p.front.z, p.x, p.z); await t.frames(30); await pic("richcrime-table", 50);
      await K.act(); const o = await toOpts(); await pic("richcrime-ask", 30);
      t.check(`🦺 rule 13: she asks (${JSON.stringify(o)})`, !!o && o.some(x => /Put on the vest/.test(x)) && o.some(x => /Pay the fine after all/.test(x)) && o.some(x => /Not now/.test(x)));
      await pick(/Put on the vest/); await drain(); await t.frames(20); t.check("🦺 the vest is on", await g(`ctx.clothes.current().acc === "rc_vest" && ctx.richcrime.service.on`));
      await t.until(`__lulu3d.ctx.richcrime.debug.W.bits.length >= 5`, "litter on the pavement", 20000); await t.frames(20); await pic("richcrime-vest", 40);
    });
    await step("never at a door", async () => { const r = await g(`(() => { const S = ${D}.site; let near = 0, n = 0; for (let i = 0; i < 300; i++) { const p = S.litterPlace(); if (!p) continue; n++; if (S.byDoor(p.x, p.z, 3.5)) near++; } return { n, near, court: S.byDoor(${D}.W.sp.x, ${D}.W.sp.z, 4) }; })()`); t.check(`🚪 nothing to pick up lies in front of a door she would walk into (${JSON.stringify(r)})`, r.n > 100 && r.near === 0 && r.court); });
    await step("bending", async () => {
      const go = async kind => { const b = await g(`(() => { const W = ${D}.W, p = ctx.foot.pos; while (W.bits.length) { const q = W.bits.pop(); q.o.removeFromParent(); if (q.bird) q.bird.dispose(); } W.force.kind = "chips"; const sp = W.sp; let q = null; for (const a of [16, 18, 20, -16, 22, -20]) { q = ${D}.site.litterPlace(); if (q) break; } if (!q) return null; const b = ${D}.addBit(${JSON.stringify(kind)}, q); return { x: b.x, z: b.z, nx: sp.nx, nz: sp.nz }; })()`); return b; };
      const n = () => g(`ctx.richcrime.service.done`);
      let b = await go("cup"), n0 = await n(); await stand(b.x - b.nx * 0.9, b.z - b.nz * 0.9, b.x, b.z); await t.frames(12); await pic("richcrime-cup", 20); await K.act(); await t.until(`__lulu3d.ctx.richcrime.service.done > ${n0}`, "the cup is an hour", 8000);
      t.check("🥤 a cup = one hour", await n() === n0 + 1);
      // (a door right beside her the whole chase: the press that finds the paper gone must not open it — it used to)
      await g(`(window.__decoy = { on: true, n: 0, seen: 0 }, ctx.foot.addSpot({ r: 4, short: "DECOY", door: true, pos: () => { const D = window.__decoy, p = ctx.foot.pos; if (!D.on || !p) return null; D.seen++; return { x: p.x, z: p.z + 0.3 }; }, label: () => "A door", act: () => { window.__decoy.n++; } }), true)`);
      b = await go("paper"); n0 = await n(); await stand(b.x - b.nx, b.z - b.nz, b.x, b.z); await t.frames(16); const far = await g(`(() => { const b = ${D}.W.bits.find(b => b.kind === "paper"); return b ? Math.hypot(b.x - ctx.foot.pos.x, b.z - ctx.foot.pos.z) : 0; })()`); t.check(`📰 the paper runs from her (${far.toFixed(1)} m)`, far > 1.6);
      for (let i = 0; i < 6 && await n() === n0; i++) { await t.frames(34); const q = await g(`(() => { const b = ${D}.W.bits.find(b => b.kind === "paper"); return b ? { x: b.x, z: b.z } : null; })()`); if (!q) break; await stand(q.x - b.nx * 0.8, q.z - b.nz * 0.8, q.x, q.z); await t.frames(3); await K.act(); await t.frames(5); await K.act(); await t.frames(26); } { const left = await g(`${D}.W.bits.filter(b => b.kind === "paper").map(b => [b.runs, !!b.slide, !!b.fly, +Math.hypot(b.x - ctx.foot.pos.x, b.z - ctx.foot.pos.z).toFixed(1)])`), k = await n(); t.check(`📰 …and is caught (${n0} → ${k}, ${JSON.stringify(left)}, ${await g(`ctx.state`)})`, k > n0 && !left.length); } { const y = await g(`(window.__decoy.on = false, window.__decoy)`); t.check(`🚪 …and no press in the chase opened the door beside her (${JSON.stringify(y)})`, y.seen > 0 && y.n === 0); }
      b = await go("gum"); n0 = await n(); await stand(b.x - b.nx * 0.8, b.z - b.nz * 0.8, b.x, b.z); await t.frames(8); for (let i = 0; i < 2; i++) { await K.act(); await t.frames(24); } t.check("🍬 gum doesn't come up in two", await n() === n0); await K.act(); await t.frames(40); t.check("🍬 …the third time it does", await n() === n0 + 1);
      b = await go("bagel"); n0 = await n(); await stand(b.x - b.nx * 1.1, b.z - b.nz * 1.1, b.x, b.z); await t.until(`(() => { const b = __lulu3d.ctx.richcrime.debug.W.bits.find(b => b.kind === "bagel"); return b && b.bird; })()`, "a pigeon on it", 15000); await t.frames(20); await pic("richcrime-bagel", 20); await K.act(); await t.frames(24); t.check("🐦 he does not move", await n() === n0); await K.act(); await t.until(`__lulu3d.ctx.richcrime.service.done > ${n0}`, "the bagel", 8000);
      b = await go("wallet"); n0 = await n(); await stand(b.x - b.nx * 0.8, b.z - b.nz * 0.8, b.x, b.z); await t.frames(8); await K.act(); const o = await toOpts(); t.check(`👛 a wallet: hers to decide (${JSON.stringify(o)})`, !!o && /Mrs. Wasserman/.test(o[0])); await pick(/Mrs. Wasserman/); await t.frames(50); t.check("👛 …handed in: an hour off on top", await n() === n0 + 2);
    });
    await step("a break, and signed", async () => {
      const p = await P(); await stand(p.front.x, p.front.z, p.x, p.z); await t.frames(10); await K.act(); await pick(/Take a break/); await drain(); t.check("🦺 a break: the vest is off, the hours are kept", await g(`!ctx.clothes.current().acc && ctx.richcrime.service.done >= 5 && !ctx.richcrime.service.on`));
      await K.act(); await pick(/Put on the vest/); await drain(); await g(`(${D}.S.svc.done = ${D}.S.svc.hours - 1, true)`); await g(`(${D}.W.force.kind = "chips", true)`);
      const b = await g(`(() => { const W = ${D}.W; while (W.bits.length) { const q = W.bits.pop(); q.o.removeFromParent(); } const b = ${D}.addBit("cup"); return { x: b.x, z: b.z, nx: W.sp.nx, nz: W.sp.nz }; })()`); await stand(b.x - b.nx * 0.9, b.z - b.nz * 0.9, b.x, b.z); await t.frames(8); await K.act(); await t.frames(50);
      t.check("🦺 the last one: back to the table", /Back to Mrs. Wasserman/.test(await t.L(`(document.querySelector(".rc-chip") || {}).textContent || ""`))); await stand(p.front.x, p.front.z, p.x, p.z); await t.frames(10); await K.act(); await t.frames(40); await pic("richcrime-done", 20); await drain();
      t.check("🦺 signed: no hours, no vest, her own clothes", await g(`!ctx.richcrime.service && !ctx.clothes.current().acc && ${D}.S.sheet.done === 1`)); t.check("🦺 the table doesn't vanish in front of her", await g(`!!${D}.W.g`)); t.check("🦺 nothing was ever paid out", await coins() <= 900, String(await coins()));
    });
    t.check("no errors at the site", !await g(`${D}.W.err`), await g(`${D}.W.err || ""`));
  },
};
