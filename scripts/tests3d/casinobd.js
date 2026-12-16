// 🥯 Bagel Drop (features/casino/bagel.js — roadmap 48's parody games) + Lenny's comped night at the REAL hotel.
//   • a real house edge: the exact return of the pay row < 1 (92.2 %), the bins come up as honest left / right bounces,
//     every path ends in the bin that was drawn
//   • a drop: the bet leaves the wallet BEFORE the bagel moves; the corner pays 20 ×, THE HOLE pays nothing, a ½ bin half
//   • leaving mid-drop: the outcome stands and is paid; never below 0
//   • 🤵 Lenny's invitation with the real ctx.hotel: the comp is in the hotel's save, its desk books it free; with the hotel
//     switched off he only promises
module.exports = {
  name: "casinobd",
  viewport: { width: 1280, height: 720 },
  query: "&enable=foot,atmos",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const D = `ctx.casino.debug`, DB = `ctx.casino.debug.bagel`, DDB = "__lulu3d.ctx.casino.debug.bagel";
    // ── the maths ──
    const pure = await t.L(`Promise.all([import("./js/features/casino/odds.js"), import("./js/features/casino/data.js")]).then(([O, Dd]) => {
      const B = Dd.BAGEL, N = 40000, seen = new Array(B.rows + 1).fill(0);
      let net = 0, pathsOK = true;
      for (let i = 0; i < N; i++) { const k = O.dropBin(B.rows); seen[k]++; net += B.pay[k] - 1; }
      for (let k = 0; k <= B.rows; k++) for (let j = 0; j < 20; j++) { const p = O.dropPath(B.rows, k); if (p.length !== B.rows || p.filter(x => x > 0).length !== k) pathsOK = false; }
      const whole = B.bets.every(b => B.pay.every(x => Number.isInteger(b * x)));
      return { rtp: O.dropRtp(B), sim: 1 + net / N, mid: seen[B.rows / 2] / N, edge: seen[0] / N, pathsOK, whole };
    })`);
    t.check(`a real house edge: Bagel Drop returns ${(pure.rtp * 100).toFixed(1)} % (40,000 drops: ${(pure.sim * 100).toFixed(1)} %)`, pure.rtp < 0.95 && pure.rtp > 0.85 && Math.abs(pure.sim - pure.rtp) < 0.05);
    t.check(`honest bounces: the middle bin ${(pure.mid * 100).toFixed(1)} % (27.3), a corner ${(pure.edge * 100).toFixed(2)} % (0.39); every path ends in its bin; every bet pays whole coins`, Math.abs(pure.mid - 0.273) < 0.02 && pure.edge < 0.01 && pure.pathsOK && pure.whole);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "out on foot", 30000)) return;
    await g(`ctx.interiors.casino.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "casino"`, "inside the casino", 60000)) return;
    await t.frames(10);
    t.check("two Bagel Drop cabinets stand in the back-right corner", await g(`__interiors.room.set.scene.children.filter(o => o.name === "casino_bagelBoard").length === 2`));
    const lands = await g(`(() => { const O = ${DB}; let ok = true; for (let k = 0; k <= 8; k++) for (let j = 0; j < 6; j++) { const p = Array.from({ length: 8 }, (_, i) => (i < k ? 1 : -1)).sort(() => Math.random() - 0.5), b = O.ballAt(p, 99); if (!b.done || Math.abs(b.x - (256 + (k - 4) * 50)) > 0.01) ok = false; } return ok; })()`);
    t.check("the bagel drawn on its way down ends in the middle of the bin that was drawn", lands);
    await g(`(() => { const o = __interiors.room.lulu.obj; o.position.set(6.6, 0, -6.6); o.rotation.y = 2.2; return true; })()`);
    await t.frames(40);
    await t.shot("bagel-corner");
    // ── play ──
    await t.L(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "bagel"); h.action(r, h); return true; })()`);
    if (!await t.until(`!!document.querySelector("#screenCard .cz-bagel") && !document.getElementById("screen").classList.contains("hidden") && !!${DDB}.BD.cur`, "at the Bagel Drop", 20000)) return;
    await t.frames(30);
    await t.shot("bagel-board");
    let c0 = await coins();
    await g(`(${DB}.BD.cur.bet = 10, ${DB}.BD.force = 0, true)`);
    await t.L(`document.querySelector("#czDrop").click()`);
    await t.frames(2);
    const mid = await t.L(`(() => { const S = JSON.parse(localStorage.getItem("lulu3dSave")).f.casino; return { pending: S.pending, saved: JSON.parse(localStorage.getItem("luluSaveV2")).totalCoins, flying: !!__lulu3d.ctx.casino.debug.bagel.BD.cur.r }; })()`);
    t.check(`DROP: the bet left the wallet before the bagel moved (saved ${mid.saved} = ${c0} − 10; the win waits in the save: ${mid.pending})`, mid.saved === c0 - 10 && mid.pending === 200 && mid.flying, JSON.stringify(mid));
    await t.frames(20);
    await t.shot("bagel-flight");
    if (!await t.until(`!${DDB}.BD.cur.r`, "the bagel lands", 20000)) return;
    t.check(`the corner: 20 × → +200 (${c0} → ${await coins()})`, await coins() === c0 - 10 + 200);
    await t.frames(10);
    await t.shot("bagel-win");
    c0 = await coins();
    await g(`(${DB}.BD.force = 4, true)`);
    await t.L(`document.querySelector("#czDrop").click()`);
    await t.until(`!${DDB}.BD.cur.r`, "the bagel lands (the hole)", 20000);
    t.check("THE HOLE: the bet is gone, nothing back", await coins() === c0 - 10);
    c0 = await coins();
    await g(`(${DB}.BD.force = 5, true)`);
    await t.L(`document.querySelector("#czDrop").click()`);
    await t.until(`!${DDB}.BD.cur.r`, "the bagel lands (½)", 20000);
    t.check("a ½ bin: half the bet back (−5)", await coins() === c0 - 5);
    // ── never below 0 ──
    await t.L(`import("./js/core/save.js").then(m => { m.wallet.spend(m.wallet.coins - 15); m.flushShared(); })`);
    await g(`(${DB}.BD.cur.bet = 20, true)`);
    t.check(`a 20 bet with 15 coins: no drop, nothing taken`, await g(`${DB}.doDrop() === null`) && await coins() === 15);
    // ── phones ──
    await t.L(`import("./js/core/save.js").then(m => { m.wallet.add(485); m.flushShared(); })`);
    await g(`(${DB}.BD.cur.bet = 10, true)`);
    for (const [w, h, n] of [[844, 390, "bagel-phone"], [390, 844, "bagel-up"]]) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(20);
      const fit = await t.L(`(() => { const r = document.querySelector("#screenCard").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width) }; })()`);
      t.check(`${w}×${h}: the strip fits at the bottom (${fit.top}…${fit.bottom}, ${fit.w} wide)`, fit.bottom <= h && fit.w <= w && fit.top > h * 0.55);
      await t.shot(n);
    }
    await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(6);
    // ── leaving mid-drop: the outcome stands and is paid ──
    c0 = await coins();
    await g(`(${DB}.BD.force = 0, true)`);
    await t.L(`document.querySelector("#czDrop").click()`);
    await t.frames(3);
    await g(`(${DB}.BD.cur.done = true, true)`);
    await t.until(`!${DDB}.BD.cur`, "up from the cabinet", 20000);
    t.check(`got up mid-drop: the win is paid all the same (${c0} → ${await coins()})`, await coins() === c0 - 10 + 200 && await g(`${D}.S.pending === 0`));
    await g(`(${DB}.BD.force = null, true)`);

    // ── 🤵 Lenny + the REAL hotel (ci/hotel's ctx.hotel.comp): a Silver Shmear's invitation becomes a free night at its desk ──
    const H0 = await g(`(() => { const S = ctx.hotel.debug.SAVE; S.comps.length = 0; S.stay = null; return { open: ctx.hotel.open, name: ctx.hotel.name }; })()`);
    t.check(`the hotel takes comps (${H0.name}, open: ${H0.open})`, H0.open === true && /TKA/.test(H0.name || ""));
    const closeDlg = async () => { for (let i = 0; i < 8 && await g(`ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(12); } };
    const talk = () => t.L(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "host"); h.action(r, h); return true; })()`);
    await g(`(${D}.S.bet = 7000, ${D}.S.tier = 2, ${D}.S.invited = -99, ${D}.S.promise = false, ${D}.host.HV.wave = true, true)`);
    await talk();
    if (!await t.until(`[...document.querySelectorAll("#dialog button")].some(b => /Accept/.test(b.textContent) && b.style.visibility !== "hidden")`, "Lenny's invitation (naming the hotel)", 30000)) return;
    t.check("he names the hotel next door", await t.L(`/TKA/.test(document.querySelector("#dialog").textContent)`));
    await t.click(/Accept/);
    await t.until(`__lulu3d.ctx.hotel.comps().length === 1`, "the comp is in the hotel's save", 20000);
    t.check("the hotel holds the comp: one night, a room, from the casino", await g(`JSON.stringify(ctx.hotel.comps().map(c => [c.nights, c.suite, c.from]))`) === JSON.stringify([[1, false, "casino"]]));
    await closeDlg();
    c0 = await coins();
    const stay = await g(`(() => { const r = ctx.hotel.debug.stays.checkIn({ comp: true }); return { ok: r.ok, from: r.stay && r.stay.from, left: ctx.hotel.comps().length }; })()`);
    t.check(`…and its front desk books it FREE (${JSON.stringify(stay)}, coins ${c0} → ${await coins()})`, stay.ok && stay.from === "casino" && stay.left === 0 && await coins() === c0);
    await g(`(ctx.hotel.debug.stays.checkOut("test"), true)`);
    // the hotel switched off (?hotel=0): he promises instead of handing out a stay nobody could use
    await g(`(ctx.hotel.debug.OPEN.on = false, ${D}.S.invited = -99, ${D}.host.HV.wave = true, true)`);
    await talk();
    await t.until(`__lulu3d.ctx.dialogOpen`, "Lenny talks", 20000);
    await closeDlg();
    t.check("the hotel switched off: Lenny only promises (no comp given)", await g(`${D}.S.promise === true && ctx.hotel.comps().length === 0`));
    await g(`(ctx.hotel.debug.OPEN.on = true, true)`);
  },
};
