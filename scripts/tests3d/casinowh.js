// 🎡 The Wheel of Kugel (features/casino/wheel.js — roadmap 48's second parody game): a money wheel on the casino's wall.
//   • a real house edge on EVERY spot (its exact return < 1); the 54 stops are spread out (no two kugels side by side)
//   • a spin: the bet leaves the wallet BEFORE the wheel moves; the clapper stops ON the stop that was drawn; her spot pays
//     bet × (pay + 1), any other spot nothing; ◀ ▶ moves her chip on the board
//   • leaving mid-spin: the outcome stands and is paid; never below 0
module.exports = {
  name: "casinowh",
  viewport: { width: 1280, height: 720 },
  query: "&enable=foot,atmos",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const D = `ctx.casino.debug`, DW = `ctx.casino.debug.wheel`, DDW = "__lulu3d.ctx.casino.debug.wheel";
    const pure = await t.L(`Promise.all([import("./js/features/casino/odds.js"), import("./js/features/casino/data.js")]).then(([O, Dd]) => {
      const W = Dd.WHEEL, L = O.wheelLayout(W), rtp = W.spots.map((s, i) => +O.wheelRtp(W, i).toFixed(3));
      const counts = W.spots.map((s, i) => L.filter(x => x === i).length), ok = counts.every((n, i) => n === W.spots[i].n);
      let apart = true; for (let i = 0; i < L.length; i++) if (L[i] > 0 && L[i] === L[(i + 1) % L.length]) apart = false;
      return { n: L.length, rtp, ok, apart, pay: [O.wheelPay(W, 2, 2, 10), O.wheelPay(W, 2, 3, 10), O.wheelPay(W, 5, 5, 10)] };
    })`);
    t.check(`a real house edge on every spot: ${pure.rtp.map(r => (r * 100).toFixed(1) + " %").join(" · ")}`, pure.rtp.every(r => r < 0.95 && r > 0.7));
    t.check(`54 stops, each spot as often as the data says, no two of a rare spot side by side (${pure.n})`, pure.n === 54 && pure.ok && pure.apart);
    t.check(`pays: 5 on a 5 → 60 back on 10; a miss → 0; the kugel → 410 on 10 (${pure.pay})`, JSON.stringify(pure.pay) === "[60,0,410]");
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "out on foot", 30000)) return;
    await g(`ctx.interiors.casino.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "casino"`, "inside the casino", 60000)) return;
    await t.frames(10);
    t.check("the wheel stands on the wall, Yanky beside it", await g(`!!__interiors.room.set.scene.getObjectByName("casino_wheel") && !!__interiors.room.byId.wheel`));
    await g(`(() => { const o = __interiors.room.lulu.obj; o.position.set(-5.6, 0, -7.2); o.rotation.y = -2.3; return true; })()`);
    await t.frames(40);
    await t.shot("wheel-corner");
    await t.L(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "wheel"); h.action(r, h); return true; })()`);
    if (!await t.until(`!!document.querySelector("#screenCard .cz-wheel") && !document.getElementById("screen").classList.contains("hidden") && !!${DDW}.WH.cur`, "at the wheel", 20000)) return;
    await t.frames(30);
    await t.shot("wheel");
    // ◀ ▶ moves her chip: to the 5 (spot 2)
    await g(`(${DW}.WH.sel = 0, ${DW}.move(1), ${DW}.move(1), ${DW}.WH.cur.bet = 10, true)`);
    t.check("▶ ▶ puts her chip on the 5", await g(`${DW}.WH.sel === 2`));
    const stopOf = k => g(`${DW}.LAYOUT.indexOf(${k})`);
    let c0 = await coins();
    await g(`(${DW}.WH.force = ${await stopOf(2)}, true)`);
    await t.L(`document.querySelector("#czWheel").click()`);
    await t.frames(2);
    const mid = await t.L(`(() => { const S = JSON.parse(localStorage.getItem("lulu3dSave")).f.casino; return { pending: S.pending, saved: JSON.parse(localStorage.getItem("luluSaveV2")).totalCoins, spinning: !!__lulu3d.ctx.casino.debug.wheel.WH.cur.r }; })()`);
    t.check(`SPIN: the bet left the wallet before the wheel moved (saved ${mid.saved} = ${c0} − 10; the win waits: ${mid.pending})`, mid.saved === c0 - 10 && mid.pending === 60 && mid.spinning, JSON.stringify(mid));
    await t.frames(25);
    await t.shot("wheel-spin");
    if (!await t.until(`!${DDW}.WH.cur.r`, "the wheel stops", 30000)) return;
    t.check(`the clapper stops ON the stop that was drawn (${await g(`${DW}.stopUnder()`)})`, await g(`${DW}.stopUnder() === ${DW}.WH.cur.hit && ${DW}.LAYOUT[${DW}.WH.cur.hit] === 2`));
    t.check(`a 5 on the 5: +60 back on 10 (${c0} → ${await coins()})`, await coins() === c0 + 50);
    await t.frames(8);
    await t.shot("wheel-win");
    c0 = await coins();
    await g(`(${DW}.WH.force = ${await stopOf(0)}, true)`);
    await t.L(`document.querySelector("#czWheel").click()`);
    await t.until(`!${DDW}.WH.cur.r`, "the wheel stops (a miss)", 30000);
    t.check("a 1 when she's on the 5: the bet is gone", await coins() === c0 - 10 && await g(`${DW}.stopUnder() === ${DW}.WH.cur.hit`));
    // never below 0
    await t.L(`import("./js/core/save.js").then(m => { m.wallet.spend(m.wallet.coins - 20); m.flushShared(); })`);
    await g(`(${DW}.WH.cur.bet = 25, true)`);
    t.check("a 25 chip with 20 coins: no spin, nothing taken", await g(`${DW}.doSpin(__interiors.room) === null`) && await coins() === 20);
    await t.L(`import("./js/core/save.js").then(m => { m.wallet.add(480); m.flushShared(); })`);
    await g(`(${DW}.WH.cur.bet = 10, true)`);
    for (const [w, h, n] of [[844, 390, "wheel-phone"], [390, 844, "wheel-up"]]) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(20);
      const fit = await t.L(`(() => { const r = document.querySelector("#screenCard").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width) }; })()`);
      t.check(`${w}×${h}: the strip fits at the bottom (${fit.top}…${fit.bottom}, ${fit.w} wide)`, fit.bottom <= h && fit.w <= w && fit.top > h * 0.55);
      await t.shot(n);
    }
    await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(6);
    // leaving mid-spin: the outcome stands and is paid
    c0 = await coins();
    await g(`(${DW}.WH.sel = 5, ${DW}.WH.force = ${await stopOf(5)}, true)`);
    await t.L(`document.querySelector("#czWheel").click()`);
    await t.frames(3);
    await g(`(${DW}.WH.cur.done = true, true)`);
    await t.until(`!${DDW}.WH.cur`, "up from the wheel", 20000);
    t.check(`got up mid-spin on the kugel: paid all the same (${c0} → ${await coins()}), the wheel rests on it`, await coins() === c0 + 400 && await g(`${D}.S.pending === 0 && ${DW}.LAYOUT[${DW}.stopUnder()] === 5`));
    await g(`(${DW}.WH.force = null, true)`);
  },
};
