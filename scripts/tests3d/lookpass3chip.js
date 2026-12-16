// 🔎 lookpass3 — A ROOM'S STATUS CHIP KEEPS OFF THE PICTURE AND THE HUD (ci/lookpass3-bubbles). "A GUEST of the Levys" /
// the sneak meter sat top-centre — on the room and on her head — and a phone turned after she walked in kept it there;
// sideways it sat in the left column with the room's buttons. It docks top-RIGHT under the 📱 now. Here: a house walked
// into as a guest and sneaked into, on a phone upright, sideways and the small 667×375, entered in one shape and turned
// to the others — the chip is on screen, right of the middle, and never on the hearts / coins, the 📱 / ❚❚, the stick, or
// a button.
const { make, W } = require("../lib/sweepplaces.js");
const SHAPES = [[390, 844, "upright"], [844, 390, "sideways"], [667, 375, "small sideways"]];

module.exports = {
  name: "lookpass3chip",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const S = make(t), g = t.game;
    await W.install(t);
    if (!await S.start()) return;
    if (!await S.town("midwood")) return;
    await S.onFoot(); await t.frames(20);
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    const fit = () => t.L(`(() => {
      const c = document.querySelector(".int-chip .int-meter"); if (!c) return { none: true };
      const r = c.getBoundingClientRect(), W = innerWidth, H = innerHeight, hit = [];
      for (const sel of ["#hud .hud-tl .pill", "#phoneBtn", "#pauseBtn", "#touch .tbtn", "#touch #stickBase", "#touchExtra button", "#banner:not(.hidden)"]) for (const e of document.querySelectorAll(sel)) {
        const q = e.getBoundingClientRect(); if (!q.width || !q.height || e.offsetParent === null) continue;
        const cs = getComputedStyle(e); if (cs.visibility === "hidden" || +cs.opacity < 0.05) continue;
        if (q.left < r.right - 1 && q.right > r.left + 1 && q.top < r.bottom - 1 && q.bottom > r.top + 1) hit.push(sel + " " + (e.id || e.textContent.trim().slice(0, 12)));
      }
      return { box: [r.left, r.top, r.right, r.bottom].map(Math.round), on: r.left >= 0 && r.top >= 0 && r.right <= W && r.bottom <= H, right: (r.left + r.right) / 2 > W / 2, hit, text: c.textContent.slice(0, 40) };
    })()`);
    const k = await g(`(() => { const H = ctx.homes.homes(), F = ctx.foot.debug.F; let best = -1, bd = 1e9; H.forEach((h, i) => { const d = h.door || h; if (d.x == null) return; const dd = Math.hypot(d.x - F.pos.x, d.z - F.pos.z); if (dd > 25 && dd < bd) { bd = dd; best = i; } }); return best; })()`);
    for (const mode of ["guest", "sneak"]) {
      for (const [w0, h0, first] of [SHAPES[0], SHAPES[1]]) {
        await t.page.setViewportSize({ width: w0, height: h0 });
        await t.frames(10);
        await S.onFoot();
        if (!await g(`ctx.homes.enter(${k}, ${JSON.stringify(mode)}, "door")`)) { t.check(`${mode}: into the house`, false); continue; }
        if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`, `${mode}: inside`, 60000)) continue;
        await t.frames(40);
        for (const [w, h, shape] of [[w0, h0, first], ...SHAPES.filter(s => s[0] !== w0)]) {
          await t.page.setViewportSize({ width: w, height: h });
          await t.frames(20);
          const f = await fit();
          t.check(`${mode}, walked in ${first}, now ${shape}: the chip «${f.text}» is on screen, right of the middle, on no HUD piece (${JSON.stringify(f.box)})`, !f.none && f.on && f.right && !f.hit.length, JSON.stringify(f));
        }
        // the "!" alert over a resident who spots her (sneaked in): a resident stood near the lens — its ring stays small and
        // off the 📱, the chip, the hearts / coins, in every shape (it covered the phone + the chip at 667×375)
        if (mode === "sneak") for (const [w, h, shape] of SHAPES) {
          await t.page.setViewportSize({ width: w, height: h });
          await t.frames(10);
          const who = await g(`(() => { const D = ctx.homes.debug, c = D.VISIT.cur; if (!c) return null; const r = c.V.res.find(q => !q.K.animal && q.kind !== "baby") || c.V.res[0]; if (!r) return null;
            const cam = c.rt.set.camera.position, L = c.rt.lulu.obj.position, o = r.p.obj; o.position.x = cam.x + (L.x - cam.x) * 0.45 + 0.35; o.position.z = cam.z + (L.z - cam.z) * 0.45; D.notice(r.kind); return r.kind; })()`);
          await t.frames(20);
          const a = await t.L(`(() => { const c = __lulu3d.ctx.homes.debug.VISIT.cur, cam = c.rt.set.camera; let S = null; for (const r of c.V.res) if (r.ind && r.ind.sp.visible && r.ind.sp.material.opacity > 0.5) { S = r.ind.sp; break; } if (!S) return { none: true };
            cam.updateMatrixWorld(); const p = S.position.clone().project(cam); if (p.z > 1) return { behind: true };
            const d = cam.position.distanceTo(S.position), hh = d * Math.tan(cam.fov * Math.PI / 360), ry = (S.scale.y / 2) / hh, rx = ry / cam.aspect, W = innerWidth, H = innerHeight;
            const R = { l: (p.x - rx + 1) / 2 * W, r: (p.x + rx + 1) / 2 * W, t: (1 - (p.y + ry)) / 2 * H, b: (1 - (p.y - ry)) / 2 * H }, hit = [];
            for (const sel of ["#phoneBtn", "#pauseBtn", ".int-chip .int-meter", "#hud .hud-tl .pill"]) for (const e of document.querySelectorAll(sel)) { const q = e.getBoundingClientRect(); if (!q.width || e.offsetParent === null) continue; if (q.left < R.r && q.right > R.l && q.top < R.b && q.bottom > R.t) hit.push(sel); }
            return { box: [R.l, R.t, R.r, R.b].map(Math.round), share: +((R.r - R.l) / W).toFixed(2), hit }; })()`);
          // (shown and clear, or not drawn that frame because no clear spot exists — never on the HUD)
          t.check(`sneak, ${shape}: the "!" over ${who} near the lens keeps off the 📱, the chip and the pills (${JSON.stringify(a)})`, !!who && (a.none || a.behind || a.hit.length === 0), JSON.stringify(a));
        }
        await g(`(window.__interiors.force && (window.__interiors.force.escape = false), __interiors.room.leave(), true)`);
        await t.until(`__lulu3d.state !== "interior"`, "out of the house", 30000);
        await g(`(ctx.law && ctx.law.debug && ctx.law.debug.clear ? ctx.law.debug.clear() : 0, true)`).catch(() => {});
        await W.reset(t);
      }
    }
  },
};
