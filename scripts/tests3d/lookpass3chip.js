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
        await g(`(window.__interiors.force && (window.__interiors.force.escape = false), __interiors.room.leave(), true)`);
        await t.until(`__lulu3d.state !== "interior"`, "out of the house", 30000);
        await g(`(ctx.law && ctx.law.debug && ctx.law.debug.clear ? ctx.law.debug.clear() : 0, true)`).catch(() => {});
        await W.reset(t);
      }
    }
  },
};
