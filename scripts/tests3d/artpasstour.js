// 🎨 ARTPASS TOUR (ci/artpass, 2026-12-05) — not a check: a brand-new player's first ~15 minutes, screenshotted at phone
// size so a person can judge the look. ARTPASS_VIEW=up (390×844, default) | side (844×390) | pad (844×390, a controller);
// ARTPASS_TAG=before|after → 3d/docs/qa/artpass-<tag>-<nn>-<what>-<up|side|pad>-2026-12-05.png. Skipped unless ARTPASS_TAG
// is set (it's long and only takes pictures).
const fs = require("fs");
const path = require("path");
const VIEW = process.env.ARTPASS_VIEW || "up";
const TAG = process.env.ARTPASS_TAG || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa");
const SIZE = VIEW === "up" ? { width: 390, height: 844 } : { width: 844, height: 390 };

module.exports = {
  name: "artpasstour",
  viewport: SIZE,
  deviceScaleFactor: 2,
  query: "&enable=all",
  hasTouch: VIEW !== "pad",
  save3d: { settings: { quality: "medium" } },
  async run(t) {
    if (!TAG) { t.check("artpasstour: pictures only (set ARTPASS_TAG)", true); return; }
    const g = t.game;
    let n = 0;
    const log = (...a) => console.log("   ·", ...a);
    const touch = () => VIEW === "pad"
      ? t.L(`(() => { const e = new Event("gamepadconnected"); e.gamepad = window.__pad; window.dispatchEvent(e); return 0; })()`)
      : t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    // hold GAS the way the player does (the touch pedal, or the pad's trigger)
    const gas = async (on) => {
      if (VIEW === "pad") return t.hold(7, on ? 1 : 0);
      await t.L(`(() => { const e = document.getElementById("tGas"); if (!e) return 0; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        e.dispatchEvent(new PointerEvent(${on ? '"pointerdown"' : '"pointerup"'}, { bubbles: true, pointerType: "touch", pointerId: 7, clientX: x, clientY: y })); return 1; })()`);
    };
    const shot = async (what) => {
      n++;
      const f = `artpass-${TAG}-${String(n).padStart(2, "0")}-${what}-${VIEW}-2026-12-05.png`;
      await t.L(`(window.__lulu3d && __lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {});
      await t.page.screenshot({ path: path.join(DIR, f) });
      const txt = await t.L(`(() => { const o = []; for (const sel of ["#hud", "#screen", "#dialog", "#phone", "#toasts", "#banterBubbles", "#tutCard", "#slot-center", "#objLine"]) { const e = document.querySelector(sel); if (e && e.offsetParent !== null) { const s = e.innerText.replace(/\\s+/g, " ").trim(); if (s) o.push(sel + ": " + s.slice(0, 240)); } } return o.join(" ‖ "); })()`).catch(() => "");
      const st = await t.L(`(() => { const L = window.__lulu3d, c = L && L.ctx; if (!c) return ""; const p = c.camera.position, q = c.car.pos; return c.state + " cam " + (c.cam && c.cam.mode) + " d=" + Math.hypot(p.x - q.x, p.z - q.z).toFixed(1) + " y=" + p.y.toFixed(1); })()`).catch(() => "");
      log(`[${n}] ${what} {${st}}: ${txt}`);
    };
    const step = async (name, fn) => { try { await fn(); } catch (e) { log(`step ${name} threw: ${String(e && e.message || e).slice(0, 200)}`); } };
    const st = () => g(`__lulu3d.state`);

    await t.frames(60);
    await touch();
    await t.frames(30);
    await shot("title");
    // ▶ PLAY
    await t.click(/PLAY/);
    await t.frames(12);
    await shot("play-intro");
    if (!await t.until(`/footRun|playing/.test(__lulu3d.state)`, "PLAY → in the game", 30000)) { await shot("stuck"); return; }
    log("after PLAY:", await st(), "foot:", await g(`!!ctx.foot.active`), "town:", await g(`ctx.town.active && ctx.town.def && ctx.town.def.id`));
    await touch();
    await t.frames(40);
    await shot("first-frame");
    if (await st() === "playing") {
      // a brand-new player's first PLAY is a drive (the first-drive tutorial)
      await gas(true);
      for (let i = 0; i < 6; i++) { await t.frames(120); await shot("first-drive-" + i); }
      await gas(false);
      await g(`(ctx.onegame.home(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "home on foot", 30000);
      await touch();
    }
    await t.frames(40);
    await shot("home-foot");
    await t.frames(150);
    await shot("home-foot-hints");
    // walk a little (the stick)
    await t.stick(0, -1); await t.frames(60); await t.stick(0, 0); await t.frames(6);
    await shot("walk");
    // to the car: stand by it, the ✋
    await step("car", async () => {
      await g(`(() => { const F = ctx.foot.debug.F, c = F.car.stub; F.pos.set(c.x + Math.cos(c.h) * 2.0, 0.05, c.z - Math.sin(c.h) * 2.0); return true; })()`);
      await t.frames(10);
      await shot("car-prompt");
      await t.tap(0); await t.frames(10);
      await shot("car-door");
      await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "in the car", 20000);
      await touch();
      await t.frames(20);
      await shot("in-car");
    });
    // drive the street (the first-drive tutorial)
    await step("drive", async () => {
      await gas(true); await t.frames(90);
      await shot("drive-street");
      await t.frames(120);
      await shot("drive-street-2");
      await gas(false);
    });
    // the highway
    await step("highway", async () => {
      if (await g(`ctx.town.active`)) { await g(`ctx.town.leave("quiet")`); await t.until(`!__lulu3d.ctx.town.active`, "on the highway", 30000); }
      await g(`(ctx.roadevents && (ctx.roadevents.autopilot = { d: 1.75, speed: 28 }), true)`);
      await t.frames(90);
      await shot("highway");
      await t.frames(240);
      await shot("highway-2");
    });
    // an exit sign → a town
    await step("exit", async () => {
      const ex = await g(`ctx.town.exitOf ? ctx.town.exitOf("lakewood") : null`);
      log("lakewood exit", ex);
      if (typeof ex === "number") {
        await g(`(() => { const s = ${ex} - 260, r = ctx.world.road, p = r.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vF = 24; ctx.car.vx = Math.sin(p.h) * 24; ctx.car.vz = Math.cos(p.h) * 24; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
        await t.frames(30);
        await shot("exit-sign");
      }
      await g(`(ctx.roadevents && (ctx.roadevents.autopilot = null), true)`);
      await g(`ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 })`);
      await t.until(`__lulu3d.ctx.town.active`, "in Lakewood", 30000);
      await t.frames(60);
      await shot("town-arrive");
    });
    // park, get out
    await step("getout", async () => {
      await g(`(ctx.foot.start("parked", {}), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "out on foot", 20000);
      await touch();
      await t.frames(30);
      await shot("town-foot");
    });
    // the makolet: the ✋, the card, buy
    await step("shop", async () => {
      const C = `__lulu3d.ctx.shops.debug.counter`;
      const warp = k => g(`(() => { const f = ${C}.COUNTERS.makolet.frame(); const F = ctx.foot.debug.F; F.pos.set(f.me.x + f.n[0] * ${k}, 0.05, f.me.z + f.n[1] * ${k}); F.phase = "walk"; ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      await warp(12); await t.until(`!!${C}.K.makolet`, "makolet keeper", 20000); await t.frames(10);
      await warp(0); await t.frames(20);
      await shot("shop-prompt");
      await t.tap(0); await t.frames(20);
      await shot("shop-card");
      await t.L(`(() => { const b = document.querySelector('#screenCard .dp-opt'); if (b) b.click(); return !!b; })()`); await t.frames(10);
      await shot("shop-ask");
      await t.L(`(() => { const b = document.querySelector('#screenCard .dp-opt.focus, #screenCard .dp-opt'); if (b) b.click(); return !!b; })()`); await t.frames(20);
      await shot("shop-bought");
      await t.tap(1); await t.frames(10);
    });
    // talk to a person: knock on a door
    await step("talk", async () => {
      const i = await g(`(() => { const H = ctx.homes.debug.HS.homes, F = ctx.foot.debug.F; let bi = -1, bd = 1e9; H.forEach((h, k) => { if (!h.ap) return; const dd = Math.hypot(h.ap.x - F.pos.x, h.ap.z - F.pos.z); if (dd < bd) { bd = dd; bi = k; } }); if (bi < 0) return -1; const h = H[bi]; F.pos.set(h.ap.x, 0.05, h.ap.z); ctx.cam.snap && ctx.cam.snap(); return bi; })()`);
      log("door", i);
      if (i < 0) return;
      await t.frames(20);
      await shot("door-prompt");
      await g(`ctx.homes.knock(${i})`);
      await t.tap(0); await t.frames(60);
      await shot("door-talk");
      await t.tap(0); await t.frames(40);
      await shot("door-talk-2");
      for (let i = 0; i < 12 && await t.L(`!!document.querySelector("#dialog.open")`); i++) {
        if (i === 2) await shot("door-choice");
        const clicked = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog button")].pop(); if (b) b.click(); return !!b; })()`);
        if (!clicked) await t.tap(0);
        await t.frames(20);
      }
      await touch();
    });
    // the phone
    await step("phone", async () => {
      await g(`ctx.phone.openPhone()`); await t.frames(30);
      await shot("phone-home");
      const apps = await g(`ctx.phone.apps().filter(id => { const a = ctx.phone._dbg.APPS.find(x => x.id === id); return a && a.render; })`);
      log("apps", apps.join());
      for (const id of apps) {
        await g(`ctx.phone._dbg.openApp(${JSON.stringify(id)})`); await t.frames(20);
        await shot("phone-" + id);
      }
      await g(`ctx.phone.closePhone()`); await t.frames(10);
    });
    // a rest area
    await step("rest", async () => {
      await g(`(ctx.foot.debug.getIn ? ctx.foot.debug.getIn() : ctx.foot.end("test"), true)`);
      await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "back in the car", 20000);
      if (await g(`ctx.town.active`)) { await g(`ctx.town.leave("quiet")`); await t.until(`!__lulu3d.ctx.town.active`, "highway again", 30000); }
      const RS = await g(`ctx.exits.debug.restAhead(500)`);
      log("rest at", RS);
      if (typeof RS !== "number") return;
      await t.until(`__lulu3d.ctx.exits.debug.modelsReady()`, "rest models", 60000);
      const place = (s, d, v) => g(`(() => { const r = ctx.world.road, p = r.point(${s}, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = ${d}; ctx.car.vx = Math.sin(p.h) * ${v}; ctx.car.vz = Math.cos(p.h) * ${v}; ctx.car.vF = ${v}; ctx.world.prebuild(${s}); ctx.cam.snap(); return true; })()`);
      await place(RS - 230, 5.25, 14); await t.frames(20);
      await shot("rest-sign");
      await place(RS + 120, 28, 0); await t.frames(30);
      await shot("rest-area");
      await g(`(ctx.foot.start("parked", {}), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot at the rest", 20000);
      await touch(); await t.frames(40);
      await shot("rest-foot");
    });
    // home + inside
    await step("home", async () => {
      await g(`(ctx.onegame.home(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "home", 30000);
      await touch(); await t.frames(60);
      await shot("home-again");
      const sp = await g(`(() => { const it = ctx.foot.debug.interactables(); return it ? it.label : ""; })()`);
      log("at home ✋", sp);
      await g(`(ctx.interiors && ctx.interiors.luluHome && ctx.interiors.luluHome.enter ? (ctx.interiors.luluHome.enter(), true) : false)`);
      await t.frames(90);
      await shot("home-inside");
    });
    // pause + ⚙️
    await step("pause", async () => {
      await t.tap(9); await t.frames(20);
      await shot("pause");
      const ok = await t.click(/Settings|⚙/);
      await t.frames(20);
      if (ok) await shot("settings");
      await t.tap(1); await t.frames(10); await t.tap(1); await t.frames(10);
    });
  },
};
