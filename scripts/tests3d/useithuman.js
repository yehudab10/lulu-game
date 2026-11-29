// ✋ OUTDOOR USES at HUMAN pace on a phone-sized touch screen (844×390; the coordinator's check, 2026-11-29): into Lakewood,
// a few seconds pass (the welcome banner long gone), walk up to the gold minivan → ONE ✋ prompt (RUB FOR LUCK), tap → her
// line; then the bank's ATM → one prompt, tap → her line. At each line: her bubble isn't covered by the street-name chip /
// the town banner / any HUD piece, at most one bubble of hers, and only one ✋ prompt on screen. Saves smoke-shots/useit-human-*.png.
const fs = require("fs"), path = require("path");
module.exports = {
  name: "useithuman",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: `&enable=useit,town,law,foot,atmos,phone,heist,cityhall`,
  save2d: { totalCoins: 300, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`ctx.town.load("lakewood")`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood models", 90000)) return;
    await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active`, "in Lakewood", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
    await t.frames(30 * 6);       // (a human looks around first: the welcome banner goes)

    const prompts = () => t.L(`[...document.querySelectorAll(".prompt")].filter(e => e.offsetParent !== null && getComputedStyle(e).opacity !== "0" && e.textContent.trim()).map(e => e.textContent.trim())`);
    // her bubbles (shown — not held back by the pop-up budget) vs every HUD piece on screen
    const covered = () => t.L(`(() => {
      const vis = e => e.offsetParent !== null && getComputedStyle(e).opacity !== "0" && getComputedStyle(e).visibility !== "hidden";
      const bubs = [...document.querySelectorAll(".fbub:not(.calm-off)")].filter(vis).map(e => e.getBoundingClientRect()).filter(r => r.width > 4);
      const hud = [...new Set(document.querySelectorAll("#banner, #hud .hud-top, #hud .hud-tl .pill, #objLine:not(.empty), .hud-slot > *, #toasts > *, #pauseBtn, #phoneBtn"))].filter(vis)
        .map(e => ({ id: (e.id || e.className || e.tagName).toString().slice(0, 30), r: e.getBoundingClientRect() })).filter(x => x.r.width > 4 && x.r.height > 4);
      const out = [];
      for (const b of bubs) for (const h of hud) { const a = h.r; if (a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2) out.push(h.id); }
      return { n: bubs.length, out };
    })()`);
    const bannerUp = () => t.L(`(() => { const b = document.getElementById("banner"); return !!b && !b.classList.contains("hidden") && b.offsetParent !== null && getComputedStyle(b).opacity !== "0"; })()`);
    fs.mkdirSync(path.join(process.cwd(), "smoke-shots"), { recursive: true });

    const walkUp = async (name, where, lab, shot) => {
      const at = await t.L(`Promise.all([import("./js/features/useit/town.js"), import("./js/features/town/plan.js")]).then(([T, P]) => { const c = __lulu3d.ctx, F = c.foot.debug.F;
          const w = (${where})(T.townDebug, P, c); if (!w) return null; const dx = w.x - w.px, dz = w.z - w.pz, d = Math.hypot(dx, dz) || 1;
          // (six metres back, facing it — then she walks the last bit herself)
          const x = w.x + dx / d * 6, z = w.z + dz / d * 6; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(-dx, -dz); if (c.cam && c.cam.snap) c.cam.snap(); return w; })`);
      if (!t.check(`${name}: there is one`, !!at)) return;
      await t.frames(30 * 2);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${at.x}, 0, ${at.z}); F.lulu.obj.position.set(${at.x}, 0, ${at.z}); return true; })()`);
      await t.frames(20);
      const p = await prompts();
      t.check(`${name}: ONE ✋ prompt, and it's ${lab}`, p.length === 1 && p[0].includes(lab.replace(/^\S+ /, "")), JSON.stringify(p));
      await t.tap(0);
      await t.until(`!!__lulu3d.ctx.useit.debug.U.busy`, `using ${name}`, 8000);
      // her line comes during / at the end of the animation: look a few times
      let worst = { n: 0, out: [] }, seen = 0;
      for (let k = 0; k < 12; k++) { await t.frames(12); const c = await covered(); if (c.n) seen++; if (c.out.length > worst.out.length || c.n > worst.n) worst = c; if (k === 4) await t.page.screenshot({ path: `smoke-shots/useit-human-${shot}.png` }); }
      t.check(`…${name}: her bubble isn't covered by the street chip / a banner / any HUD piece at 844×390`, worst.out.length === 0, JSON.stringify(worst));
      t.check(`…at most one bubble of hers at a time`, worst.n <= 1, String(worst.n));
      t.check(`…no town banner up while she uses it`, !(await bannerUp()));
      await t.until(`!__lulu3d.ctx.useit.debug.U.busy && __lulu3d.ctx.foot.phase === "walk"`, `done with ${name}`, 15000);
      return seen;
    };
    await walkUp("the gold minivan", `(T, P, c) => { const C = P.PL.circle; if (!C || !C.statue) return null; const a = P.toWorld(C.x, C.z, {}), w = P.toWorld(C.x, C.z - C.r - 0.5, {}); return { x: w.x, z: w.z, px: a.x, pz: a.z }; }`, "🚐 RUB FOR LUCK", "luck");
    await walkUp("the bank's ATM", `(T, P, c) => { const sp = c.town.spot("bank"); if (!sp || sp.cx == null) return null; const a = T.modelPt(sp, T.ATM.x, T.ATM.z), w = T.modelPt(sp, T.ATM.x, T.ATM.stand); return { x: w.x, z: w.z, px: a.x, pz: a.z }; }`, "🏧 CHECK BALANCE", "atm");
  },
};
