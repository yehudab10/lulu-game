// 🧽 LOOKPASS 7 › THE CAR-CARE ROW'S CARDS (ci/lookpass7-carcare, 2026-12-17 — golden rule 12). Midwood's car-care row
// (features/carcare: the Minivan Wash, Bumper to Bumper, Tire-d of It, the Muffler shop, Gas & Gossip) had never been
// shot: its buy cards showed raw emoji (🧽 🪠 🤫, a steering wheel for a tire), a sentence for the car's state and
// paragraph-long tile lines. Now each card is the game's card: every tile + the big picture DRAWN (no emoji pictures),
// the car's state a drawn meter (dirt / dents / tread / sound), one short line, a clear price, whole in all three shapes
// (390×844 upright, 844×390 sideways, the small 667×375) — no tile off screen, nothing cut, no sideways scroll.
// Bracha's gossip (a speech bubble, not a card) is shot too: on screen, whole.
// `node scripts/smoke3d.js --shots` saves smoke-shots/3d-lookpass7carcare-<card>-<w>x<h>.png.
const W = require("../lib/qawatch.js");

module.exports = {
  name: "lookpass7carcare",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=carcare,cars,town,foot,world,phone,shops,garage,law,atmos,storefronts,pins,banter&randomCalls=0",
  save2d: { totalCoins: 500, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink", "purple"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game, D = "ctx.carcare.debug";
    const setDate = iso => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(iso)}), true))`);
    const card = () => t.L(`import("./js/features/shops/card.js").then(m => m.cardOpen())`);
    const closeCard = () => t.L(`import("./js/features/shops/card.js").then(m => (m.closeCard(true), true))`);
    const tick = () => g(`(${D}.S.t = 99, true)`).then(() => t.frames(3));
    const drive = async () => {
      if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(4); }
      if (await g(`L3.state !== "playing"`)) { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
    };
    const front = name => g(`(() => { const f = ${D}.frontsHere().find(f => f.st.named === ${JSON.stringify(name)}); return f ? { id: f.id, x: f.door.x, z: f.door.z, nx: f.nx, nz: f.nz, ux: f.ux, uz: f.uz } : null; })()`);
    const atShop = async (name, carToo = true) => {
      const f = await front(name);
      if (!f) return null;
      await drive();
      if (carToo) {
        await g(`(() => { const c = ctx.car, x = ${f.x + f.nx * 5}, z = ${f.z + f.nz * 5}; c.place(x, z, Math.atan2(${f.ux}, ${f.uz})); const n = ctx.world.road.nearest(x, z, c.s, {}); c.s = n.s; c.d = n.d; return true; })()`);
        await t.frames(3);
      }
      await g(`(ctx.foot.start("parked", { noIntro: true, drivable: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, `${name}: on foot`, 8000);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${f.x + f.nx * 1.2}, 0.05, ${f.z + f.nz * 1.2}); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = Math.atan2(${-f.nx}, ${-f.nz}); ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      await t.frames(4);
      await tick();
      return f;
    };
    // the card on screen: whole, nothing cut, no emoji used as a picture
    const fit = () => t.L(`(() => { const c = document.querySelector("#screenCard"); if (!c || !c.querySelector(".sp")) return null; const r = c.getBoundingClientRect(), W = innerWidth, H = innerHeight;
      const names = [...c.querySelectorAll(".dp-opt b")]; const small = names.map(e => parseFloat(getComputedStyle(e).fontSize)).reduce((a, b) => Math.min(a, b), 99);
      const cut = names.filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map(e => e.textContent);
      const dd = c.querySelector(".dp-desc"); if (dd && dd.offsetParent && (dd.scrollHeight > dd.clientHeight + 1 || dd.scrollWidth > dd.clientWidth + 1)) cut.push("line: " + dd.textContent.slice(0, 30));
      const cb = c.getBoundingClientRect(), hidden = [...c.querySelectorAll(".dp-opt, .menu .btn")].filter(b => b.offsetParent && (() => { const q = b.getBoundingClientRect(); return q.bottom > Math.min(cb.bottom, innerHeight) + 1 || q.top < Math.max(cb.top, 0) - 1; })()).map(b => b.textContent.slice(0, 14));
      if (hidden.length) cut.push("off: " + hidden.join(","));
      // an emoji showing as a picture: visible text with a pictograph (the drawn set keeps its emoji as hidden .vh text)
      const emo = []; const tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let n;
      while ((n = tw.nextNode())) { const p = n.parentElement; if (!p || p.closest(".vh, .ic-vh, svg") || !p.offsetParent) continue; const m = n.textContent.match(/\\p{Extended_Pictographic}/gu); if (m) emo.push(...m); }
      const h = c.querySelector(".sp-hero"), hr = h && h.getBoundingClientRect(), pic = h && h.querySelector("svg, img");
      const words = (c.querySelector(".sp-head") || {}).textContent || "";
      const tilesSvg = [...c.querySelectorAll(".dp-opt > i")].filter(i => i.querySelector("svg, img")).length;
      const tr = Math.max(...[...c.querySelectorAll(".dp-opt")].map(e => e.getBoundingClientRect().right)), slack = Math.round(r.right - tr);
      return { slack, cw: +(r.width / W).toFixed(2), on: r.left >= -1 && r.top >= -1 && r.right <= W + 1 && r.bottom <= H + 1, over: c.scrollWidth - c.clientWidth, small, cut, emo: [...new Set(emo)],
        hero: hr ? [Math.round(hr.width), Math.round(hr.height)] : null, heroPic: pic ? pic.tagName.toLowerCase() : null, tiles: names.length, tilesSvg,
        meter: !!c.querySelector(".cc-meter"), headWords: words.trim().split(/\\s+/).filter(Boolean).length,
        desc: dd ? dd.textContent.trim().split(/\\s+/).filter(Boolean).length : 0 }; })()`);
    const SIZES = [[390, 844], [844, 390], [667, 375]];
    const shootCard = async (label, open) => {
      for (const [w, h] of SIZES) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(4);
        if (!await card()) await open();
        await t.frames(10);
        const q = await fit();
        t.check(`${label} ${w}×${h}: on screen, no sideways scroll, names ≥ 11 px and whole (${JSON.stringify(q && { on: q.on, over: q.over, small: q.small, cut: q.cut })})`,
          !!q && q.on && q.over <= 1 && q.small >= 11 && !q.cut.length);
        t.check(`${label} ${w}×${h}: drawn, not emoji — every tile + the big picture drawn, no emoji showing (${JSON.stringify(q && { emo: q.emo, tilesSvg: q.tilesSvg, tiles: q.tiles, hero: q.heroPic })})`,
          !!q && !q.emo.length && q.tilesSvg === q.tiles && q.heroPic === "svg");
        t.check(`${label} ${w}×${h}: the car's state is a drawn meter + a few words, the line short (${JSON.stringify(q && { meter: q.meter, head: q.headWords, desc: q.desc })})`,
          !!q && q.meter && q.headWords <= 8 && q.desc <= 16);
        if (w > h) t.check(`${label} ${w}×${h}: sideways the card hugs its tiles — no wide empty box (${JSON.stringify(q && { slack: q.slack, cw: q.cw })})`, !!q && q.slack <= 48);
        await t.shot(`${label}-${w}x${h}`);
      }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
      await closeCard(); await t.frames(6);
    };
    const act = id => g(`ctx.storefronts.debug.act(${JSON.stringify(id)})`);

    await W.install(t);
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await setDate("2026-11-24T11:00");         // a Tuesday, 11 am: everything's open
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    await g(`(ctx.atmos.debug.time(0.15), ctx.atmos.debug.freeze(true), true)`);
    await g(`(ctx.cars.debug.S.migrated || ctx.cars.debug.migrate(), true)`);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 120000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.storefronts.fronts().length > 0`, "into Midwood", 30000)) return;
    await drive(); await tick();
    await W.reset(t);
    // a lived-in car: dusty, two dents, worn sport tires half way, a loud muffler — every meter shows something
    await g(`(Object.assign(ctx.carcare.cond("pink"), { dirt: 0.55, shine: 0, dents: 2, tire: "sport", tireAt: Date.now() - 1.4 * 864e5, muf: "stock" }), true)`);

    const CARDS = [["wash", "MIDWOOD MINIVAN WASH"], ["body", "BUMPER TO BUMPER BODY SHOP"], ["tires", "TIRE-D OF IT TIRES"], ["muffler", "CONEY ISLAND AVE MUFFLER"]];
    for (const [label, name] of CARDS) {
      const f = await atShop(name);
      if (!t.check(`${label}: at ${name} with her car`, !!f)) continue;
      const open = async () => { await act(f.id); await t.until(`!!document.querySelector("#screenCard .sp")`, `${label}: the card opens`, 6000); };
      await open();
      if (!t.check(`${label}: ✋ → its card`, await card())) continue;
      await shootCard(label, open);
    }
    // the wash bought: the card's line is the joke's first sentence (whole), the meter turns to sparkling — drawn
    {
      await g(`(Object.assign(ctx.carcare.cond("pink"), { dirt: 0.55, shine: 0 }), true)`);
      const f = await atShop("MIDWOOD MINIVAN WASH");
      if (f) {
        await act(f.id); await t.frames(8);
        await t.L(`import("./js/features/shops/card.js").then(m => { m.press("wash"); m.press("wash"); return true; })`); await t.frames(12);
        const q = await fit();
        t.check(`bought: sparkling on the meter, the line whole + short, nothing drawn as emoji (${JSON.stringify(q && { meter: q.meter, emo: q.emo, cut: q.cut, desc: q.desc })})`, !!q && q.meter && !q.emo.length && !q.cut.length && q.desc <= 16);
        await t.shot("wash-bought-390x844"); await closeCard(); await t.frames(4);
      }
    }
    // Bracha's gossip: a bubble over her, on screen and whole in every shape
    {
      const f = await atShop("24 HR GAS & GOSSIP", false);
      if (t.check("at Gas & Gossip", !!f)) {
        await t.frames(6);
        const pr = await t.L(`(() => { const p = document.querySelector("#hud .prompt"); if (!p) return null; let emo = []; const tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let n;
          while ((n = tw.nextNode())) { const e = n.parentElement; if (!e || e.closest(".vh, .ic-vh, svg")) continue; const m = n.textContent.match(/\\p{Extended_Pictographic}/gu); if (m) emo.push(...m); }
          return { pic: !!p.querySelector("svg.ic-gossip"), emo, text: p.textContent.trim().slice(0, 40) }; })()`);
        t.check(`gossip: the ✋ prompt shows the stand's drawn picture, no emoji (${JSON.stringify(pr)})`, !!pr && pr.pic && !pr.emo.filter(e => e !== "✋").length);
        await t.shot("gossip-prompt-390x844");
        for (const [w, h] of SIZES) {
          await t.page.setViewportSize({ width: w, height: h }); await t.frames(4);
          await g(`(${D}.SAVE.told = "", true)`);
          await t.tap(0); await t.frames(16);        // (a real ✋ press: the calm budget lets an answer to her press through)
          const b = await t.L(`(() => { const bs = [...document.querySelectorAll("#footBubbles .fbub:not(.calm-off), .bn-b:not(.hide)")].filter(e => e.offsetParent && e.textContent.trim().length > 10); if (!bs.length) return { none: [...document.querySelectorAll(".bn-b")].map(e => e.className + "|" + (e.offsetParent ? 1 : 0) + "|" + e.textContent.slice(0, 20)), banter: !!(__lulu3d.ctx.banter && __lulu3d.ctx.banter.bubble), log: __lulu3d.ctx.carcare.debug.S.log.slice(-2), staff: __lulu3d.ctx.carcare.debug.S.staff.size }; const r = bs[bs.length - 1].getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), W: innerWidth, H: innerHeight }; })()`);
          t.check(`gossip ${w}×${h}: Bracha's bubble on screen, whole (${JSON.stringify(b)})`, !!b && b.l >= 0 && b.t >= 0 && b.r <= b.W && b.b <= b.H);
          await t.shot(`gossip-${w}x${h}`);
        }
        await t.page.setViewportSize({ width: 390, height: 844 });
      }
    }
  },
};
