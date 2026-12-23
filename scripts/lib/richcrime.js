// scripts/lib/richcrime.js — what every richcrime test shares: into Midwood on foot, a finger on the dialog, on the ✋, pictures in both shapes.
module.exports = function kit(t, { shots = process.argv.includes("--shots") } = {}) {
  const g = c => t.game(c), D = "ctx.richcrime.debug", step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String((e && e.stack) || e).slice(0, 500)); } };
  const dlg = () => t.L(`(() => { const d = document.querySelector("#dialog"); if (!d || !d.classList.contains("open")) return { closed: true }; const o = [...d.querySelectorAll(".opt")]; return { opts: o.length ? o.map(b => b.textContent.trim()) : null, text: (d.querySelector(".text") || {}).textContent || "", name: (d.querySelector(".name") || {}).textContent || "" }; })()`);
  const said = [];
  const next = async () => { let d = await dlg(); if (d.closed || d.opts) return d; const early = d.name + ": " + d.text; await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); d = await dlg(); if (d.closed || d.opts) { said.push(early); return d; } said.push(d.name + ": " + d.text); await t.L(`import("./js/core/dialog.js").then(m => { m.dialogFastForward(); if (m.isOpen() && !m.isChoiceOpen()) m.closeDialog(); return true; })`); await t.frames(5); return { said: d.text }; };
  /** Read on until there is something to choose (→ the options) or it's over (→ null). */
  const toOpts = async (max = 60) => { let shut = 0; for (let i = 0; i < max; i++) { const d = await next(); if (d.opts) { await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3); return d.opts; } if (d.closed) { if (++shut > 6) return null; await t.frames(5); } else shut = 0; } return null; };
  const pick = async re => { const o = await toOpts(); if (!o) return null; const s = o.find(x => re.test(x)); if (!s) return null; await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => b.textContent.trim() === ${JSON.stringify(s)}); b.click(); b.click(); return true; })()`); await t.frames(6); return s; };
  const drain = async (max = 40) => { let shut = 0; for (let i = 0; i < max && shut < 5; i++) { const d = await next(); if (d.opts) return d.opts; if (d.closed) { shut++; await t.frames(4); } else shut = 0; } return null; };
  /** The game's hour, held there (pictures by day). */
  const hour = h => g(`(() => { try { ctx.atmos.debug.freeze(true); ctx.atmos.debug.weather("clear"); ctx.atmos.debug.time(ctx.daytime.clockFor(${h})); } catch (e) { return String(e); } return true; })()`);
  const pic = async (name, frames = 12) => { if (!shots) return; const v = t.page.viewportSize(); for (const [w, h, s] of [[390, 844, "up"], [844, 390, "side"]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(Math.min(frames, 14)); await t.shot(`${name}-${s}`); } await t.page.setViewportSize(v); await t.frames(6); };
  const midwood = async () => {
    await t.until(`__lulu3d.state === "title"`, "title", 90000); await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await t.until(`/playing|footRun/.test(__lulu3d.state)`, "a run", 60000);
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) { if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); } await g(`(ctx.town.load("midwood"), true)`); await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 120000); await g(`ctx.town.enter({ town: "midwood", speed: 0 })`); if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return false; }
    if (await g(`ctx.state`) !== "footRun") { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000); } return true;
  };
  /** Put her at (x, z), facing (fx, fz). */
  const stand = (x, z, fx = null, fz = null) => g(`(() => { const F = ctx.foot.debug.F, n = ctx.world.road.nearest(${x}, ${z}, ctx.car.s, {}); F.pos.x = ${x}; F.pos.z = ${z}; F.s = n.s; F.d = n.d; ${fx == null ? "" : `F.h = F.yaw = Math.atan2(${fx} - ${x}, ${fz} - ${z}); if (F.lulu) F.lulu.obj.rotation.y = F.h; if (ctx.cam.free) ctx.cam.free.yaw = F.h;`} return true; })()`);
  /** ✋ (the controller's own button). */
  const act = async () => { await t.tap(0); await t.frames(2); };
  /** Read on until `cond` (a page expression) is true. */
  const until = async (cond, what, max = 40) => { for (let i = 0; i < max; i++) { if (await t.L(cond)) return true; await next(); await t.frames(8); } t.check(what, false, JSON.stringify(await dlg())); return false; };
  return { until, hour, act, g, D, step, dlg, next, toOpts, pick, drain, said, pic, midwood, stand, shots };
};
