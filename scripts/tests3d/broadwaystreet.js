// 🪧 THE CORNER (ci/broadway): the ✋ by the theater's door, the radiator, then the hat; people gather when it goes well and it pays a little; nothing stays behind.
const tsq = require("../lib/tsq.js"), q0 = tsq({}), path = require("path"), SHOTS = !!process.env.BWS_SHOTS, UP = !!process.env.BW_UPRIGHT, OUT = process.env.BW_OUT || path.join(__dirname, "..", "..", "3d", "docs", "qa");
module.exports = {
  name: "broadwaystreet", viewport: UP ? { width: 390, height: 844 } : { width: 844, height: 390 }, fast: !SHOTS, query: q0.Q + ",broadway",
  async run(t) {
    const g = t.game, B = "ctx.broadway.debug", snap = async n => { if (SHOTS) await t.page.screenshot({ type: "jpeg", quality: 80, path: path.join(OUT, `bws-street-${n}-${UP ? "up" : "side"}.jpg`) }); };
    const q = tsq(t); if (!await q.there() || !await q.foot(-109.5, 211, 0)) return; await t.frames(60);
    for (const kind of ["corner", "hat"]) {
      await g(`(async () => { const P = await import("./js/features/broadway/play.js"); P.auto.on = true; P.auto.speed = ${SHOTS ? 1 : 4}; window.__r = undefined; ${B}.Street.D.seed = 5; ${B}.Street.perform("${kind}", true).then(r => window.__r = r); return true; })()`); await t.until(`__lulu3d.ctx.broadway.debug.Street.D.on || window.__r !== undefined`, "dancing", 20000); await t.frames(10);
      const a = await g(`(() => { const D = ${B}.Street.D.on; let n = 0; ctx.foot.debug.F.lulu.obj.traverse(q => { if (q.userData.costume) n++; }); return { on: !!D, n, phase: ctx.foot.phase, bar: document.getElementById("bwPlay").classList.contains("on") }; })()`); t.check(`${kind}: dressed, dancing`, a.on && a.n > 0 && a.phase === "script" && a.bar, JSON.stringify(a));
      if (kind === "corner") {      // (a phone: nothing under the three steps, and STOP can be seen and pressed)
        const m = await t.L(`import("./js/input.js").then(m => (m.input.device = "touch", m.input.onDeviceChange && m.input.onDeviceChange("touch"), document.body.classList.add("touch"), true))`); await t.frames(10);
        const v = await t.L(`(() => { const R = e => { const r = e.getBoundingClientRect(); return r.width && getComputedStyle(e).visibility !== "hidden" ? [e.id || e.dataset.lane, r.left, r.top, r.right, r.bottom] : null; }, F = [...document.querySelectorAll("#tRoll, #tJump, #tx_bwStop")].map(R).filter(Boolean), K = [...document.querySelectorAll("#bwKeys button, #bwTrack")].map(R).filter(Boolean); return { stop: F.some(f => f[0] === "tx_bwStop"), on: F.filter(f => K.some(k => Math.min(f[3], k[3]) - Math.max(f[1], k[1]) > 2 && Math.min(f[4], k[4]) - Math.max(f[2], k[2]) > 2)).map(f => f[0]) }; })()`);
        t.check("corner, on a phone: STOP is there, and no button under the steps or the track", m && v.stop && !v.on.length, JSON.stringify(v));
      }
      if (SHOTS) for (const s of [5, 22, 30, 42]) { await t.until(`!__lulu3d.ctx.broadway.debug.Street.D.on || __lulu3d.ctx.broadway.debug.Street.D.on.t > ${s}`, "s", 90000); await snap(kind + s); }
      else { await t.until(`!__lulu3d.ctx.broadway.debug.Street.D.on || __lulu3d.ctx.broadway.debug.Street.D.on.t > 40`, "near the end", 90000); t.check(`${kind}: a crowd stands round her`, await g(`(() => { const D = ${B}.Street.D.on; return !!D && D.crowd.filter(q => q.k > 0.9).length >= 5; })()`), await g(`JSON.stringify(${B}.Street.D.on && { m: ${B}.Street.D.on.play.mood, k: ${B}.Street.D.on.crowd.map(q => +q.k.toFixed(2)) })`)); }
      await t.until(`window.__r !== undefined`, "over", 90000); await t.frames(6); const b = await g(`(() => { let n = 0; ctx.foot.debug.F.lulu.obj.traverse(q => { if (q.userData.costume) n++; }); return { r: window.__r, n, phase: ctx.foot.phase, rung: ctx.broadway.rung, fame: ctx.broadway.fame(), bar: document.getElementById("bwPlay").classList.contains("on") }; })()`); t.check(`${kind}: it paid, it's known, it's off again`, b.r && b.r.pay > 0 && b.r.pay < 60 && !b.n && b.phase === "walk" && b.rung === 1 && b.fame > 0 && !b.bar, JSON.stringify(b));
    }
  },
};
