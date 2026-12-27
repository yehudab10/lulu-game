// 🛍️ LOOKPASS 4 › THE BUY CARD SHOWS THE THING (ci/lookpass4-cards, 2026-12-16 — golden rule 12): the shared buy card
// (features/shops/card.js — the car lot, the garage at home, the makolet, Bling Bay, Kumquat, the pet store, the clothes
// racks…) showed each thing as a 16 px glyph or a coloured dot in an empty tile. Now:
//   • the focused thing BIG beside its line (the hero), on a phone upright, sideways and the small 667×375;
//   • Refael's cars are her car model in each paint, drawn ONCE (core/thumbs.js) and cached — the second open draws nothing;
//   • the clothes racks: every piece drawn in its colour (features/clothes/art.js), not a dot;
//   • tile names ≥ 11 px and whole (no sideways cut), the card on screen, no sideways scroll;
//   • the cost: the pictures' draw time (once) and the frame time with the card open (it must not grow once they're drawn).
const { make, W } = require("../lib/sweepplaces.js");
module.exports = {
  name: "lookpass4cards",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  save2d: { totalCoins: 2400, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, S = make(t);
    await W.install(t);
    try {
      if (!await S.start()) return;
      await W.pause(t, false);
      await S.town("midwood"); await S.onFoot(); await t.frames(20);
      const fit = () => t.L(`(() => { const c = document.querySelector("#screenCard"); if (!c || !c.querySelector(".sp")) return null; const r = c.getBoundingClientRect(), W = innerWidth, H = innerHeight;
        const names = [...c.querySelectorAll(".dp-opt b")]; const small = names.map(e => parseFloat(getComputedStyle(e).fontSize)).reduce((a, b) => Math.min(a, b), 99);
        const cut = names.filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map(e => e.textContent);
        const dd = c.querySelector(".dp-desc"); if (dd && dd.offsetParent && (dd.scrollHeight > dd.clientHeight + 1 || dd.scrollWidth > dd.clientWidth + 1)) cut.push("line: " + dd.textContent.slice(0, 30));
        // every tile whole on screen (inside the card's visible box, the card not scrolling to reach it)
        const cb = c.getBoundingClientRect(), hidden = [...c.querySelectorAll(".dp-opt")].filter(b => { if (b.classList.contains("pg-off")) return false;          /* (on the next page: "More ›") */ const q = b.getBoundingClientRect(); return q.bottom > Math.min(cb.bottom, innerHeight) + 1 || q.top < cb.top - 1; }).map(b => b.textContent.slice(0, 14));
        if (hidden.length) cut.push("tiles off: " + hidden.join(","));
        const h = c.querySelector(".sp-hero"), hr = h && h.getBoundingClientRect(), pic = h && h.querySelector("img, svg");
        return { on: r.left >= -1 && r.top >= -1 && r.right <= W + 1 && r.bottom <= H + 1, over: c.scrollWidth - c.clientWidth, small, cut, hero: hr ? [Math.round(hr.width), Math.round(hr.height)] : null, heroPic: pic ? pic.tagName : null,
          imgs: c.querySelectorAll(".dp-opt i.sp-img img").length, tiles: names.length, garments: c.querySelectorAll(".dp-opt svg.ic-garment").length, dots: c.querySelectorAll(".dp-opt i.sp-dot").length }; })()`);
      // a frame's cost while the card is up (ms of wall time per game frame, over n frames)
      const frameMs = async n => { const a = Date.now(), f0 = await t.L(`__lulu3d.frames`); await t.frames(n); const f1 = await t.L(`__lulu3d.frames`); return +((Date.now() - a) / Math.max(1, f1 - f0)).toFixed(1); };
      const TS = () => t.L(`import("./js/core/thumbs.js").then(m => ({ ...m.TS }))`);
      const openLot = async () => {
        await g(`(() => { const sp = ctx.town.spot("lot_purple"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 0.6, 0.05, sp.z + sp.nz * 0.6); F.phase = "walk"; F.vel.set(0, 0, 0); ctx.cam.snap(); return true; })()`);
        await t.frames(8); await t.tap(0);
        return t.until(`!!document.querySelector("#screenCard .sp")`, "the lot's card opens", 8000);
      };
      const close = async () => { for (let k = 0; k < 6 && await t.L(`!!document.querySelector("#screenCard .sp")`); k++) { await t.tap(1); await t.frames(6); } };

      // ── 1. Refael's lot: the cars drawn, the focused one big ──
      const base = await frameMs(40);
      const ts0 = await TS();
      if (!await openLot()) return;
      const first = await frameMs(30);
      await t.until(`document.querySelectorAll("#screenCard .dp-opt i.sp-img img").length >= 7`, "every car on the lot gets its picture", 8000);
      const ts1 = await TS();
      const drawn = ts1.drawn - ts0.drawn, per = drawn ? +((ts1.ms - ts0.ms) / drawn).toFixed(1) : 0;
      const steady = await frameMs(40);
      const f = await fit();
      t.check(`the lot: every car is a picture of the car (${f && f.imgs}/${f && f.tiles})`, !!f && f.imgs === f.tiles && f.tiles >= 7);
      t.check(`…the focused car big beside its line (${JSON.stringify(f && [f.hero, f.heroPic])})`, !!f && f.heroPic === "IMG" && f.hero && f.hero[0] >= 64);
      // …and it's a real picture of a car: it fills a good part of its square, in that car's paint (a blank or a speck fails)
      const fill = await t.L(`new Promise(res => { const im = document.querySelector("#screenCard .sp-hero img"); if (!im) return res(null); const go = () => { const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext("2d"); x.drawImage(im, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data; let a = 0, x0 = 1e9, x1 = -1; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 10) { a++; const px = (i / 4) % c.width; x0 = Math.min(x0, px); x1 = Math.max(x1, px); } res({ fill: +(a / (d.length / 4)).toFixed(2), wide: +((x1 - x0) / c.width).toFixed(2) }); }; im.complete ? go() : (im.onload = go); })`);
      t.check(`…a real picture: the car fills its square (${JSON.stringify(fill)})`, !!fill && fill.fill > 0.15 && fill.wide > 0.6);
      t.check(`…drawn once: ${drawn} pictures, ${per} ms each (frames: ${base} ms before, ${first} ms while drawing, ${steady} ms after)`, drawn >= 7 && steady <= base * 1.35 + 4);
      await close();
      const ts2 = await TS();
      if (!await openLot()) return;
      await t.frames(20);
      const ts3 = await TS();
      t.check(`…and the second open draws nothing (${ts3.drawn - ts2.drawn} new)`, ts3.drawn === ts2.drawn && await t.L(`document.querySelectorAll("#screenCard .dp-opt i.sp-img img").length >= 7`));
      for (const [w, h] of [[390, 844], [844, 390], [667, 375]]) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(10);
        const q = await fit();
        t.check(`${w}×${h}: the lot's card fits — on screen, no sideways scroll, names ≥ 11 px and whole, the hero shown (${JSON.stringify(q)})`, !!q && q.on && q.over <= 1 && q.small >= 11 && !q.cut.length && !!q.hero && q.hero[0] >= 64);
        await t.shot(`lot-${w}x${h}`);
      }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);
      await close();

      // ── 1b. Refael's Bling Bay: 13 tiles, the busiest card — every tile whole in every shape ──
      {
        const ds0 = await S.findDoors(), bd = ds0.find(d => d.name === "bling");
        if (t.check("Bling Bay's counter", !!bd)) {
          await g(`(() => { const F = ctx.foot.debug.F, a = ${JSON.stringify(bd ? bd.at : {})}; F.peds.length = 0; F.pos.set(a.x + a.nx * 1.4, 0.05, a.z + a.nz * 1.4); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = Math.atan2(-a.nx, -a.nz); ctx.cam.snap(); return true; })()`);
          await t.frames(6); await t.tap(0);
          if (await t.until(`!!document.querySelector("#screenCard .sp")`, "Bling Bay's card", 8000)) {
            for (const [w, h] of [[390, 844], [844, 390], [667, 375]]) {
              await t.page.setViewportSize({ width: w, height: h }); await t.frames(10);
              const q = await fit();
              t.check(`${w}×${h}: Bling Bay — all ${q && q.tiles} tiles whole on screen, names + line whole (${JSON.stringify(q)})`, !!q && q.tiles >= 13 && q.on && q.over <= 1 && q.small >= 11 && !q.cut.length);
              await t.shot(`bling-${w}x${h}`);
            }
            await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);
            await close();
          }
        }
      }
      // ── 2. the clothes racks: drawn pieces ──
      const ds = await S.findDoors();
      const d = ds.find(d => d.name === "clothes");
      if (!t.check("Avenue J'adore's door", !!d)) return;
      const inside = await S.enter(d, "clothes");
      if (!t.check("into the clothes shop", inside === true)) return;
      await t.frames(30);
      const fl = await S.flood();
      const rack = await g(`__interiors.room.hots.findIndex(h => h.id === "rackA")`);
      await S.useHot(rack, fl[rack]);
      if (!await t.until(`!!document.querySelector("#screenCard .sp")`, "the rack's card", 8000)) return;
      for (const [w, h] of [[390, 844], [844, 390], [667, 375]]) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(10);
        const q = await fit();
        t.check(`${w}×${h}: the rack — every piece drawn (no dots), the focused one big, names ≥ 11 px (${JSON.stringify(q)})`, !!q && q.garments === q.tiles && q.dots === 0 && q.heroPic === "svg" && q.on && q.over <= 1 && q.small >= 11 && !q.cut.length);
        await t.shot(`rack-${w}x${h}`);
      }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);
      await close();
    } finally { W.dropRelayErrors(t); }
  },
};
