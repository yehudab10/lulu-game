// The trip to the moon for the tests: her way there, a real page reload, ▶ PLAY, her eyes open again (scripts/tests3d/moon*.js). On top of ridelib.js.
const LIB = require("./ridelib.js");
module.exports = t => {
  const g = t.game, K = LIB(t), on = K.on, B = "ctx.space.debug.Ways.debug", MW = "ctx.space.debug.Moon.debug.Ways.MW", EN = `import("./js/features/careers/engine.js")`;
  const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
  const M = {
    K, on, B, MW, coins,
    /** On her feet by the tower, the mark written, nobody watching the clock */
    async wire({ rank = 0 } = {}) {
      await K.stand(); await t.until(`!!window.__lulu3d.${B}.LD.m`, "the scenes", 90000); await g(`(ctx.space.ways.near = () => [], ctx.space.debug.Ways.debug.X.quick = true, ctx.space.debug.clock.force.rest = false, ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`); await K.pad(); if (rank) await t.L(`${EN}.then(E => { E.S().roles.space || E.hire("space"); E.S().roles.space.rank = ${rank}; return true; })`);
      if (await g(`!!ctx.pickup`)) await g(`(ctx.pickup.debug.P.used = 0, ctx.pickup.debug.mark(), true)`); await t.L(`(window.__clk = () => { const C = window.__lulu3d.ctx.space.debug.clock; window.__spT = (window.__spT || 900000) + 4000; C.force.t = () => window.__spT; window.__spStick = [0, 0]; window.__spHold = false; window.__spFps = 30; return true; }, window.__clk())`);
    },
    /** Up she goes, by a way of hers. code → the promise */
    async up(code) { await g(`ctx.space.ride.warm()`); await g(`(window.__spDone = undefined, window.__err = null, (${code}).then(r => { window.__spDone = r === undefined ? null : r; }, e => { window.__spDone = null; window.__err = String(e && e.stack || e); }), true)`); await t.until(`!!__lulu3d.${on} || window.__spDone === null`, "the ride", 90000); if (!(await g(`!!${on}`))) throw new Error("no ride: " + await t.L(`window.__err`)); await t.frames(3); },
    way: { own: `(${B}.Rich, ctx.space.debug.Moon.debug.Ways.fly({ way: "own", role: "owner" }))`, cheese: `(${B}.S.sewn = 3, ctx.space.debug.Moon.debug.Ways.fly({ way: "crooked", role: "stow", trick: "cheese" }))`, job: `ctx.space.debug.Moon.debug.Ways.captain()` },
    /** At the window: go further */
    async further() { await K.until(`r.phase === "window" && r.t > 8 || /^m_/.test(r.phase)`, "the window"); for (let i = 0; i < 200; i++) { if (await g(`/^m_/.test(${on}.phase)`)) return; await K.step(0.3, undefined, i % 20 === 0); await t.frames(2); } throw new Error("never further"); },
    async at(phase, sec = 1.5) { if (!(await g(`/^m_/.test(${on}.phase)`))) await M.further(); await K.until(`r.phase === "${phase}" && r.t > ${sec}`, phase); },
    /** On the ground without the flight: from any part of the ride, as soon as it is made */
    async drop() { await K.until(`r.T > 3`, "off the ground"); for (let i = 0; i < 400 && !(await g(`${on}.ready >= 2 && !!${on}.suit`)); i++) { await K.step(0.1); await t.frames(2); } await t.L(`(async () => { const c = window.__lulu3d.ctx, m = await c.space.moon.load(); if (!(m.Far && m.Far.land && m.Far.land(window.__lulu3d.${on}) && m.Ground.begin(window.__lulu3d.${on}))) m.Ground.drop(window.__lulu3d.${on}); window.__There = m.There; return true; })()`); await K.step(0.2, undefined, false); },
    there: () => t.L(`window.__lulu3d.ctx.space.moon.load().then(m => { window.__There = m.There; return true; })`),
    /** What is hers now */
    see: () => t.L(`(async () => { const c = window.__lulu3d.ctx, s = c.space.debug.Moon.debug.S, r = window.__lulu3d.${on}, m = r && r.moon && r.moon.on ? r.moon : null, W = m && m.W, sv = await import("./js/core/save.js"), T = (window.__There || (c.space.debug.Moon.debug.M && c.space.debug.Moon.debug.M.There) || { thereDebug: {} }).thereDebug.T; return { st: c.state, phase: r && r.phase, coins: sv.wallet.coins, on: !!m, x: W ? +W.x.toFixed(1) : null, z: W ? +W.z.toFixed(1) : null, prints: m ? m.G.prints.n : 0, now: s.now ? JSON.parse(JSON.stringify(s.now)) : null, tk: s.w.tk ? JSON.parse(JSON.stringify(s.w.tk)) : null, n: s.n, ways: s.w.ways, flag: s.w.flag, ate: !!s.ate, met: !!s.met, been: s.w.been, sewn: window.__lulu3d.${B}.S.sewn, up: window.__lulu3d.${B}.S.up, shift: !!(await ${EN}).S().shift, things: m && T && T.r ? { cloth: !!T.cloth, food: (T.food || []).length, pole: !!T.pole && !T.pole.held, box: !!T.box && T.box.held, hen: !!T.hen } : null, lids: !!document.querySelector("#moonLids:not(.open)") }; })()`),
    /** The page again. age: the mark is that old · used: the last return was that long ago (ms) · setup: what the title page is told before PLAY */
    async reload(n, { age = 0, used = 0, setup = "", query = "", home = false } = {}) {
      const mark = await t.L(`JSON.parse(localStorage.getItem("lulu3dPickup") || "null")`); if (age || used) await t.page.evaluate(([a, u]) => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === "lulu3dPickup") try { const o = JSON.parse(v); o.t -= a; o.up = u ? o.t - u : 0; v = JSON.stringify(o); } catch (e) { /* no mark */ } return set.call(this, k, v); }; }, [age, used]);
      if (query) { const u = new URL(t.page.url()); for (const [k, v] of new URLSearchParams(query)) u.searchParams.set(k, v); await t.page.goto(u.href); } else await t.page.reload(); await t.until(`window.__lulu3d && window.__lulu3d.state === "title"`, `${n}: the title`, 180000); if (setup) await g(`(${setup}, true)`); await t.frames(20);
      const sub = await t.L(`(document.querySelector("#screenCard #play .t-s") || {}).textContent || ""`); await t.L(`(() => { const w = window.__seen = { tower: 0, frames: 0, said: [] }, c = window.__lulu3d.ctx, f = () => { if (window.__lulu3d.state !== "title") { w.frames++; const lids = document.querySelector("#moonLids"); if (!lids && !(c.view && c.view.space)) w.tower++; if (lids && !lids.classList.contains("open")) for (const e of document.querySelectorAll(".bubble, .say, [class*=bubble]")) if (e.textContent && !w.said.includes(e.textContent)) w.said.push(e.textContent); } if (!w.end) requestAnimationFrame(f); }; f(); return true; })()`);
      await (home ? t.L(`(document.querySelector("#screenCard #playHome").click(), true)`) : g(`(ctx.resumeUpdatedPlay(), true)`)); await t.until(`["footRun","playing"].includes(window.__lulu3d.state)`, `${n}: PLAY`, 120000); return { sub, mark };
    },
    /** Her eyes open up there */
    async awake(n) { const t0 = Date.now(); await t.until(`(r => !!(r && r.moon && r.moon.on) && !document.querySelector("#moonLids:not(.open)"))(window.__lulu3d.${on})`, `${n}: awake on the moon`, 150000); await M.there(); const seen = await t.L(`(window.__seen.end = 1, window.__seen)`); return Object.assign(seen, { ms: Date.now() - t0 }); },
    /** The hands: everything she can do up there, played. what: "picnic" | "flag" | "chicken" | "stone" */
    async play(what) {
      const T = `window.__There.thereDebug.T`; const spot = { picnic: `[9, 18, 0]`, flag: `[16, 24, 0.5]`, chicken: `[(${T}.hen.x) - 1, (${T}.hen.z) - 1, 0.78]`, stone: `[-4.5, 32.6, 0]` }[what]; await t.L(`(() => { const r = window.__lulu3d.${on}, p = ${spot}; ${T}.bot = 1; ${what === "chicken" ? `${T}.hen.hops = 4;` : ""} r.moon.W.place(...p); ${T}.do = null; return true; })()`); await K.step(0.1, undefined, false);
      for (let i = 0; i < 80; i++) { const ring = await t.L(`${T}.call && ${T}.call.st === "ring"`); if (!ring && await t.L(`!!${T}.do`)) break; await K.step(0.25, undefined, ring && i % 2 === 0); if (ring) await t.L(`(${T}.do = null, true)`); } if (!(await t.L(`!!${T}.do`))) throw new Error("no word for " + what); await K.step(0.05, undefined, true);
    },
    async finish(what) { for (let i = 0; i < 400; i++) { if (await t.L(`!window.__There.thereDebug.T.act`)) return true; await K.step(0.5, undefined, false); } throw new Error("never ended: " + what); },
    /** Home, quickly: from wherever she is → the grass */
    async home(n) { await K.step(0.2, undefined, false); await g(`(${on}.leave = true)`); await K.until("false", n + ": down", "auto", 420); await t.until(`window.__spDone !== undefined || !window.__lulu3d.${on}`, `${n}: home`, 90000); await t.frames(12); },
  }; return M;
};
