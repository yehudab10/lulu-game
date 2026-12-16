// 👗 LOOKPASS 4 › THE RACK, NOT THE DOLLHOUSE (ci/lookpass4-rackcam, 2026-12-16): with a clothes rack's card up, the room's
// camera pulled out to a doll's-house view of the whole shop (upright: a tiny box over an empty beige half-screen). Now it
// frames HER at the rack (clothes/shop.js: the room's own focus + a closer framing while the card is up, back after):
//   no sky-blue band over the shop (the old pulled-out camera showed the backdrop above the room at 667×375 — look pass 4 item I);
//   at 390×844 / 844×390 / 667×375 — her whole, mid-picture (not cut by a screen edge), her head well above the card's top edge, at least ~half of her above it (a small
//   phone on its side gives the card ¾ of the screen: there her head + shoulders above it), and she stands ≥ 12 % of the screen's height (it was 4 % upright); after Done the room's camera is the usual one again.
const { make, W } = require("../lib/sweepplaces.js");
module.exports = {
  name: "lookpass4rackcam",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  save2d: { totalCoins: 2400, cruiseUnlocked: true, cruisePlayed: true },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, S = make(t);
    await W.install(t);
    try {
      if (!await S.start()) return;
      await W.pause(t, false);
      await S.town("midwood"); await S.onFoot(); await t.frames(20);
      const d = (await S.findDoors()).find(d => d.name === "clothes");
      if (!t.check("Avenue J'adore's door", !!d)) return;
      if (!t.check("into the clothes shop", await S.enter(d, "clothes") === true)) return;
      await t.frames(30);
      const fl = await S.flood();
      const frame = () => t.L(`import("three").then(T => { const r = window.__interiors.room, cam = r.set.camera, o = r.lulu.obj.position, H = innerHeight, Wd = innerWidth;
        const p = (y) => { const v = new T.Vector3(o.x, o.y + y, o.z).project(cam); return { x: (v.x + 1) / 2 * Wd, y: (1 - v.y) / 2 * H }; };
        const head = p(1.55), feet = p(0), c = document.querySelector("#screenCard"), top = c ? c.getBoundingClientRect().top : H;
        return { head: Math.round(head.y), feet: Math.round(feet.y), cardTop: Math.round(top), tall: +((feet.y - head.y) / H).toFixed(3), x: Math.round(head.x), W: Wd, cam: r.def.cam && r.def.cam.dist }; })`);
      for (const hot of ["rackA", "mannequin"]) {
        for (const [w, h] of [[390, 844], [844, 390], [667, 375]]) {
          await t.page.setViewportSize({ width: w, height: h }); await t.frames(8);
          const i = await g(`__interiors.room.hots.findIndex(h => h.id === ${JSON.stringify(hot)})`);
          await S.useHot(i, fl[i]);
          if (!await t.until(`(() => { const c = document.querySelector("#screenCard"); return !!(c && c.querySelector(".sp") && c.offsetParent !== null && c.getBoundingClientRect().height > 40); })()`, `${hot}: its card`, 8000)) continue;
          await t.frames(60);
          const f = await frame();
          t.check(`${w}×${h} ${hot}: she's framed above the card, not a dollhouse (${JSON.stringify(f)})`, f.head > 0 && f.tall >= 0.12 && f.x > f.W * 0.15 && f.x < f.W * 0.85 && f.head < f.cardTop - 10 && (f.cardTop - f.head) / Math.max(1, f.feet - f.head) >= (f.cardTop < h / 3 ? 0.2 : 0.45));
          await t.shot(`${hot}-${w}x${h}`);
          // no empty sky band over the shop (the old pulled-out camera showed the sky-blue backdrop above the room at 667×375)
          const b64 = (await t.page.screenshot()).toString("base64");
          const sky = await t.L(`new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d"); x.drawImage(im, 0, 0);
            const top = Math.round(im.height * 0.3), d = x.getImageData(0, 0, im.width, top).data; let n = 0; for (let i = 0; i < d.length; i += 16) { const r = d[i], g = d[i + 1], b = d[i + 2]; if (b > 215 && b - r > 50 && g > 165) n++; } res(+(n / (d.length / 16)).toFixed(3)); }; im.src = "data:image/png;base64,${b64}"; })`);
          t.check(`${w}×${h} ${hot}: no sky-blue band over the shop (${sky} of the top third)`, sky < 0.05);
          if (hot === "rackA" && w === 390) {
            // nobody's chatter bubble over the room while she browses (the clerk's patter waits) — 16 s of browsing
            let most = 0, said = new Set(); for (let k = 0; k < 16; k++) { await t.frames(30); if (k < 3) continue; const L = await g(`(__interiors.room.bubbles ? __interiors.room.bubbles.list.filter(b => b.shown).map(b => String(b.text || b.shown).slice(0, 40)) : [])`); L.forEach(x => said.add(x)); most = Math.max(most, L.length); }
            t.check(`${w}×${h} ${hot}: no chatter bubble pops over the room while the card is up (most at once: ${most} ${JSON.stringify([...said])})`, most === 0);
          }
          for (let k = 0; k < 6 && await t.L(`(() => { const c = document.querySelector("#screenCard"); return !!(c && c.querySelector(".sp") && c.offsetParent !== null); })()`); k++) { await t.tap(1); await t.frames(6); }
          await t.until(`!(window.__interiors.room.mode)`, "the browse is over", 4000);
          await t.frames(20);
        }
      }
      t.check("after Done: the room's usual camera again", await g(`__interiors.room.def.cam.dist === 7.6 && !__interiors.room.focusAt`));
    } finally { W.dropRelayErrors(t); }
  },
};
