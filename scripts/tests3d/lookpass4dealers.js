// 🏎️ LOOKPASS 4 › THE DEALERS SHOW THE CAR (ci/lookpass4-dealers, 2026-12-16 — golden rule 12): Mazelati's card was stat
// bars + lines of text with no car, and on a phone on its side "Talk to Sal" sat below the fold; Tushla's configurator a
// white list of chips. Now, at 390×844 / 844×390 / 667×375:
//   • Mazelati: the car itself on a lit stand (her car model in that marque's paint + kit, drawn once — core/thumbs.js),
//     the black-and-gold look kept; the main button on screen without scrolling;
//   • Tushla: the car being built on its stand — a paint pick shows the new paint (a new picture, drawn once); Order on screen.
module.exports = {
  name: "lookpass4dealers",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "",
  save2d: { totalCoins: 20000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "a run starts", 60000)) return;
    if (!await g(`ctx.foot.active`)) { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000); }
    // the stand's picture: drawn, and a real car (it fills a good part of its square)
    const stage = sel => t.L(`new Promise(res => { const im = document.querySelector("#screenCard ${sel} img"); if (!im) return res(null); const go = () => { const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext("2d"); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height).data; let a = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 10) a++; const r = im.getBoundingClientRect(); res({ fill: +(a / (d.length / 4)).toFixed(2), w: Math.round(r.width), h: Math.round(r.height), src: im.src.length }); }; im.complete ? go() : (im.onload = go); })`);
    const btnOn = id => t.L(`(() => { const b = document.getElementById(${JSON.stringify(id)}); if (!b) return null; const r = b.getBoundingClientRect(); const c = document.getElementById("screenCard").getBoundingClientRect(); return { on: r.top >= 0 && r.bottom <= innerHeight + 1 && r.bottom <= c.bottom + 1 && r.top >= c.top - 1, top: Math.round(r.top), bottom: Math.round(r.bottom), H: innerHeight }; })()`);
    // nothing runs under the button bar: the scrolling part's box ends above it
    const clear = sel => t.L(`(() => { const c = document.getElementById("screenCard"), body = c.querySelector(${JSON.stringify(sel)}), m = c.querySelector(":scope > .menu"); if (!body || !m) return null;
      const a = body.getBoundingClientRect(), b = m.getBoundingClientRect(); return { bodyBottom: Math.round(a.bottom), barTop: Math.round(b.top), ok: a.bottom <= b.top + 1, scrolls: body.scrollHeight > body.clientHeight + 2 }; })()`);
    for (const [w, h] of [[390, 844], [844, 390], [667, 375]]) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(6);
      await g(`(ctx.dealers.open("kvetchtoria"), true)`);
      await t.until(`!!document.querySelector("#screenCard .lux-stage img")`, "the Mazelati's car on its stand", 4000);
      await t.frames(4);
      const s = await stage(".lux-stage"), b = await btnOn("luxAct");
      const gold = await t.L(`getComputedStyle(document.getElementById("screenCard")).backgroundImage.includes("radial-gradient")`);
      t.check(`${w}×${h}: Mazelati — the car on its stand (${JSON.stringify(s)}), "Talk to Sal" on screen without scrolling (${JSON.stringify(b)}), the dark showroom look kept`, !!s && s.fill > 0.12 && s.w >= 100 && !!b && b.on && gold);
      const cl = await clear(".lux");
      t.check(`${w}×${h}: Mazelati — the numbers end above the button bar, nothing under it (${JSON.stringify(cl)})`, !!cl && cl.ok);
      await t.shot(`lux-${w}x${h}`);
      await g(`(ctx.dealers.debug.lux.close(), true)`); await t.frames(3);
      await g(`(ctx.dealers.tablet("tushla_shh"), true)`);
      await t.until(`!!document.querySelector("#screenCard .tsl-stage img")`, "the Tushla on its stand", 4000);
      await t.frames(4);
      const s2 = await stage(".tsl-stage"), b2 = await btnOn("tslOrder");
      t.check(`${w}×${h}: Tushla — the car being built on its stand (${JSON.stringify(s2)}), Order on screen without scrolling (${JSON.stringify(b2)})`, !!s2 && s2.fill > 0.12 && !!b2 && b2.on);
      const cl2 = await clear(".tsl");
      t.check(`${w}×${h}: Tushla — the options end above the button bar, nothing under it (${JSON.stringify(cl2)})`, !!cl2 && cl2.ok);
      if (h < 500) { const mh = await t.L(`Math.round(document.querySelector("#screenCard.tsl-card > .menu").getBoundingClientRect().height)`);
        t.check(`${w}×${h}: Tushla's pinned buttons are one row (${mh} px), not a stack over the card`, mh <= 60); }
      if (w === 390) {
        const src0 = s2.src;
        await t.L(`document.querySelector('#screenCard [data-tg="paint"][data-to="pepper"]').click()`);
        await t.until(`!!document.querySelector("#screenCard .tsl-stage img")`, "the new paint drawn", 4000);
        await t.frames(4);
        const s3 = await stage(".tsl-stage");
        t.check(`a paint pick → the car on the stand in the new paint (a new picture: ${src0} → ${s3 && s3.src} bytes)`, !!s3 && s3.src !== src0 && s3.fill > 0.12);
      }
      await t.shot(`tushla-${w}x${h}`);
      await g(`(ctx.dealers.debug.ev.config.close(), true)`); await t.frames(3);
    }
  },
};
