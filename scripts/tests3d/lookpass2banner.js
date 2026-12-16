// 🏙️ LOOKPASS2 ITEM 7 (ci/lookpass2-banner, 2026-12-16) — THE WELCOME BANNER DOESN'T HIDE THE TOWN'S OWN WELCOME SIGN.
// Arriving in Lakewood, the "WELCOME TO LAKEWOOD" card sat right over the town's 3D welcome sign on a sideways / small
// phone. Placement only (hud.js): the card keeps clear of it, and of the speech bubbles.
//   • the card (the banner, or the road sign at the top) covers ≤ 10% of the 3D welcome sign while it's on screen
//   • the card and Lulu's speech bubble don't overlap
//   • (ci/polish6-nitro) no touch button — NITRO / HONK / CAM, the pedals — over the sign (≤ 3 %) or the card
//   LP2B_TOWN=lakewood|midwood · LP2B_MORE=1: 5 more samples as she rolls up to the sign
//   LP2B_VIEW=up|side|small  LP2B_PICS=before|after → 3d/docs/qa/lookpass2-raw/banner-<tag>-<view>-<n>.png
const fs = require("fs"), path = require("path");
const VIEW = process.env.LP2B_VIEW || "side";
const TOWN = process.env.LP2B_TOWN || "lakewood";
const PICS = process.env.LP2B_PICS || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass2-raw");
const SIZE = { up: { width: 390, height: 844 }, side: { width: 844, height: 390 }, small: { width: 667, height: 375 } }[VIEW];

module.exports = {
  name: "lookpass2banner",
  viewport: SIZE,
  deviceScaleFactor: 1,
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await t.frames(30);
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await t.click(/PLAY/);
    if (!await t.until(`/footRun|playing/.test(__lulu3d.state)`, "PLAY → in the game", 60000)) return;
    if (await g(`__lulu3d.state`) === "footRun") { await g(`ctx.foot.debug.getIn()`); await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "in her car", 30000); }
    await g(`(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), true)`);
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`ctx.town.leave("highway")`);
    if (!await t.until(`!__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "on the highway", 30000)) return;
    await t.frames(150);      // (the highway's own banner gone)
    await g(`ctx.town.load("${TOWN}")`);
    await t.until(`__lulu3d.ctx.town.loaded("${TOWN}")`, "the town's models", 60000);
    await g(`ctx.town.enter({ town: "${TOWN}", exitS: ctx.town.exitOf("${TOWN}", ctx.town.home ? ctx.town.home.exitS + 100 : 4000), speed: 8 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${TOWN}"`, "in " + TOWN, 60000)) return;
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    // the card on screen, the 3D sign's box on screen, and Lulu's bubble
    const look = () => t.L(`(() => { const L = __lulu3d, c = L.ctx, cam = c.camera, W = innerWidth, H = innerHeight; if (L.realFrame) L.realFrame();
      const R = e => { if (!e || e.offsetParent === null || e.classList.contains("hidden") || e.classList.contains("held")) return null; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 ? { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom } : null; };
      const card = R(document.getElementById("banner")), signTop = document.querySelector("#tripLabel.place") ? R(document.getElementById("tripLabel")) : null;
      const sp = c.town.spot("welcome"); let sign = null;
      if (sp) { const V3 = cam.position.constructor, ux = Math.cos(sp.rot), uz = -Math.sin(sp.rot), pts = [];
        for (const a of [-2.6, 2.6]) for (const y of [0.9, 3.4]) { const v = new V3(sp.x + ux * a, y, sp.z + uz * a).project(cam); if (v.z < 1) pts.push({ x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }); }
        if (pts.length === 4) { sign = { x0: Math.min(...pts.map(p => p.x)), x1: Math.max(...pts.map(p => p.x)), y0: Math.min(...pts.map(p => p.y)), y1: Math.max(...pts.map(p => p.y)) };
          sign = { x0: Math.max(0, sign.x0), x1: Math.min(W, sign.x1), y0: Math.max(0, sign.y0), y1: Math.min(H, sign.y1) }; if (sign.x1 - sign.x0 < 8 || sign.y1 - sign.y0 < 4) sign = null; } }
      const ov = (a, b) => a && b ? Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)) : 0;
      const area = a => a ? (a.x1 - a.x0) * (a.y1 - a.y0) : 1;
      const bub = [...document.querySelectorAll("#banterBubbles .bubble, .lulu-bubble, .bbl")].map(R).filter(Boolean);
      const cover = sign ? +(Math.max(ov(card, sign), ov(signTop, sign)) / area(sign)).toFixed(2) : null;
      // (ci/polish6-nitro: the touch buttons — NITRO / HONK / CAM + the pedals — over the sign / the card)
      const btns = [...document.querySelectorAll("#touch .pedals .tbtn")].map(e => [e.id, R(e)]).filter(b => b[1]);
      const bSign = sign ? +(btns.reduce((a, b) => a + ov(b[1], sign), 0) / area(sign)).toFixed(2) : null;
      const bCard = btns.filter(b => ov(b[1], card) > 4 || ov(b[1], signTop) > 4).map(b => b[0]);
      return { card: card && Object.values(card).map(Math.round), signTop: !!signTop, sign: sign && Object.values(sign).map(Math.round), cover, bubHit: bub.some(b => ov(b, card) > 4), bSign, bCard, by: sign ? btns.filter(b => ov(b[1], sign) > 4).map(b => b[0]) : [] }; })()`);
    const out = [];
    for (const [n, f] of [[1, 6], [2, 30], [3, 40]].concat(process.env.LP2B_MORE ? [[4, 12], [5, 12], [6, 12], [7, 12], [8, 12]] : [])) {
      await t.frames(f);
      out.push(await look());
      if (PICS) { fs.mkdirSync(DIR, { recursive: true }); await t.page.screenshot({ path: path.join(DIR, `banner-${PICS}-${TOWN === "lakewood" ? "" : TOWN + "-"}${VIEW}-${n}.png`) }); }
    }
    console.log("   BANNER " + JSON.stringify(out));
    t.check(`arriving in ${TOWN}: the welcome card covers ≤ 10% of the town's own welcome sign`, out.every(o => o.cover == null || o.cover <= 0.1), JSON.stringify(out));
    t.check("…and the card and Lulu's speech bubble don't overlap", out.every(o => !o.bubHit), JSON.stringify(out));
    // (ci/polish6-nitro: sideways the NITRO / HONK / CAM column stood over the sign as she drove in — up to 44 %)
    t.check("…and no touch button (NITRO / HONK / CAM, the pedals) covers > 3% of the sign, or sits on the card", out.every(o => !(o.bSign > 0.03) && !o.bCard.length), JSON.stringify(out.map(o => [o.bSign, o.by, o.bCard])));
  },
};
