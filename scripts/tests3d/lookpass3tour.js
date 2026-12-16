// 🔎 LOOKPASS 3 TOUR (ci/lookpass3, 2026-12-16) — not a check: pictures of the INSIDES, at phone size, for a harsh look
// pass. Every place is walked into the way a player does (the real ✋ at its door where there is one), then shot as she
// arrives and after a few steps in, upright 390×844 and sideways 844×390.
//   LOOKPASS3_TAG=before|after (skipped without it) · LOOKPASS3_PART=midwood,lakewood,hotel (default all)
//   LOOKPASS3_ONLY=<regex of place names> · LOOKPASS3_Q=low|medium|high
//   → 3d/docs/qa/lookpass3-raw/lp3-<tag>-<nn>-<place>-<what>-<up|side>.png (+ a log line per picture)
const fs = require("fs");
const path = require("path");
const { make, W } = require("../lib/sweepplaces.js");
const TAG = process.env.LOOKPASS3_TAG || "";
const Q = process.env.LOOKPASS3_Q || "medium";
const PART = (process.env.LOOKPASS3_PART || "midwood,lakewood,hotel").split(",");
const ONLY = process.env.LOOKPASS3_ONLY ? new RegExp(process.env.LOOKPASS3_ONLY, "i") : null;
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass3-raw");
const UP = [390, 844], SIDE = [844, 390];

module.exports = {
  name: "lookpass3tour",
  viewport: { width: UP[0], height: UP[1] },
  deviceScaleFactor: 1,
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: Q }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    if (!TAG) { t.check("lookpass3tour: pictures only (set LOOKPASS3_TAG)", true); return; }
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    fs.mkdirSync(DIR, { recursive: true });
    const S = make(t), g = t.game;
    let n = 0;
    const log = (...a) => console.log("   ·", ...a);
    const want = name => !ONLY || ONLY.test(name);
    const size = async ([w, h]) => { await t.page.setViewportSize({ width: w, height: h }); await t.frames(12); };
    const shot1 = async (place, what, view) => {
      n++;
      const f = `lp3-${TAG}-${String(n).padStart(2, "0")}-${place}-${what}-${view}.png`;
      await t.L(`(window.__lulu3d && __lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {});
      await t.page.screenshot({ path: path.join(DIR, f) });
      const st = await g(`(() => { const r = window.__interiors && __interiors.room; const c = ctx.camera.position; if (!r) return ctx.state; const L = r.lulu.obj.position; return r.def.id + " cam " + c.x.toFixed(1) + "," + c.y.toFixed(1) + "," + c.z.toFixed(1) + " her " + L.x.toFixed(1) + "," + L.z.toFixed(1) + " B " + [r.bounds.x0, r.bounds.x1, r.bounds.z0, r.bounds.z1].map(v => v.toFixed(1)).join("/") + " | " + (r.bubbles ? r.bubbles.list.map(b => b.shown).join(" ‖ ").slice(0, 160) : ""); })()`).catch(() => "");
      const ui = await t.L(`(() => { const o = []; for (const sel of ["#prompt", "#dialog", "#toasts", "#objLine"]) { const e = document.querySelector(sel); if (e && e.offsetParent !== null) { const s = e.innerText.replace(/\\s+/g, " ").trim(); if (s) o.push(sel + ": " + s.slice(0, 100)); } } return o.join(" ‖ "); })()`).catch(() => "");
      log(`[${f}] {${st}} ${ui}`);
    };
    // the same moment upright + sideways (the current shape first)
    const both = async (place, what) => {
      const cur = (await t.page.viewportSize()).width < 500 ? "up" : "side";
      await shot1(place, what, cur);
      await size(cur === "up" ? SIDE : UP);
      await t.frames(30);
      await shot1(place, what, cur === "up" ? "side" : "up");
    };
    const inRoom = id => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready${id ? ` && __interiors.room.def.id === ${JSON.stringify(id)}` : ""}`, `inside ${id || "a room"}`, 60000);
    const touch = () => t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    // a thumb on the WALK pad, like a phone player
    const walk = async (dx, dy, frames) => {
      await t.L(`(() => { const e = document.getElementById("stickZone"); if (!e) return 0; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        e.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch", pointerId: 5, clientX: x, clientY: y }));
        e.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerType: "touch", pointerId: 5, clientX: x + ${dx} * 50, clientY: y + ${dy} * 50 })); return 0; })()`);
      await t.frames(frames);
      await t.L(`(() => { const e = document.getElementById("stickZone"); if (!e) return 0; e.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "touch", pointerId: 5 })); window.dispatchEvent(new PointerEvent("pointerup", { pointerType: "touch", pointerId: 5 })); return 0; })()`);
      await t.frames(10);
    };
    const out = async () => {
      if (await g(`!!(window.__interiors && __interiors.room)`)) { await g(`(window.__interiors.force && (window.__interiors.force.escape = false), __interiors.room.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out of the room", 30000); }
      await size(UP);
      await S.onFoot();
      await t.frames(20);
    };
    // inside: as she arrives, a few steps in, then the far side looking back at the door
    const tourRoom = async (place, extra) => {
      await touch();
      await t.frames(70);
      await both(place, "arrive");
      await walk(0, -1, 70);
      await both(place, "steps");
      await g(`(() => { const r = __interiors.room, B = r.bounds, o = r.lulu.obj, sp = r.spots.lulu || r.spots.door || { x: (B.x0 + B.x1) / 2, z: B.z1 };
        const cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2; const p = { x: cx + (cx - sp.x) * 0.45, z: cz + (cz - sp.z) * 0.45 }; r.collide(p, 0.32); o.position.x = p.x; o.position.z = p.z;
        o.rotation.y = Math.atan2(sp.x - p.x, sp.z - p.z); if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = o.rotation.y; ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`).catch(() => {});
      await t.frames(40);
      await both(place, "lookback");
      if (extra) await extra();
    };
    const step = async (name, fn) => { if (!want(name)) return; try { await fn(); } catch (e) { log(`step ${name} threw: ${String(e && e.message || e).slice(0, 200)}`); } try { await out(); } catch (e) { log(`out after ${name} threw: ${String(e).slice(0, 120)}`); } };

    await W.install(t);
    if (!await S.start()) return;
    await W.pause(t, false);

    // every door ✋ near her in a town (town spots + any addSpot door: storefronts, the pet store, the Registrar…)
    const allDoors = () => g(`(() => { const F = ctx.foot.debug.F, out = [], seen = new Set();
      ctx.foot.spots().forEach((s, i) => { if (!s.door) return; let a = null; try { a = s.pos ? s.pos() : s; } catch (e) { return; } if (!a || a.x == null) return;
        let lb = ""; try { lb = typeof s.label === "function" ? s.label() : (s.label || ""); } catch (e) {}
        const k = Math.round(a.x) + ":" + Math.round(a.z); if (seen.has(k)) return; seen.add(k);
        out.push({ i, short: s.short || "", label: String(lb).slice(0, 50), at: { x: a.x, z: a.z, nx: a.nx == null ? 0 : a.nx, nz: a.nz == null ? 1 : a.nz } }); });
      return out; })()`);
    const viaDoor = async (place, re, id) => {
      const ds = await allDoors();
      const d = ds.find(d => re.test(d.label) || re.test(d.short));
      if (!d) { log(`${place}: no door matching ${re} among ${ds.map(d => d.short || d.label).join(", ").slice(0, 600)}`); return false; }
      log(`${place}: door «${d.label}»`);
      const ok = await S.enter({ name: place, i: d.i, at: d.at }, place);
      if (ok !== true) { log(`${place}: ✋ → ${ok}`); return false; }
      return inRoom(id);
    };
    const house = async (place, town, mode) => {
      const k = await g(`(() => { const H = ctx.homes.homes ? ctx.homes.homes() : []; const F = ctx.foot.debug.F; let best = -1, bd = 1e9; H.forEach((h, i) => { const d = h.door || h; if (d.x == null) return; const dd = Math.hypot(d.x - F.pos.x, d.z - F.pos.z); if (dd > 25 && dd < bd) { bd = dd; best = i; } }); return best; })()`);
      log(`${place}: house #${k}`);
      if (k < 0) return false;
      if (!await g(`ctx.homes.enter(${k}, ${JSON.stringify(mode)}, "door")`)) { log(`${place}: homes.enter said no`); return false; }
      return inRoom("home");
    };

    const spotDoor = async (place, re, town, id) => {
      await S.town(town); await S.onFoot(); await t.frames(10);
      const ds = await S.findDoors();
      const d = ds.find(d => re.test(d.name));
      if (!d) { log(`${place}: no town door matching ${re} among ${ds.map(d => d.name).join(", ")}`); return false; }
      log(`${place}: door ${d.name} «${d.label}»`);
      const ok = await S.enter(d, place);
      if (ok !== true) { log(`${place}: ✋ → ${ok}`); return false; }
      return inRoom(id);
    };
    const front = async (place, town, pick) => {
      await S.town(town); await S.onFoot(); await t.frames(10);
      const f = await g(`(() => { const L = ctx.storefronts.fronts(); const f = L.find(${pick}); if (!f) return null; const d = f.door || f; const F = ctx.foot.debug.F; F.pos.set(d.x, 0.05, d.z); F.vel.set(0, 0, 0); return { name: f.name || f.id, state: f.state }; })()`);
      log(`${place}: front ${JSON.stringify(f)}`);
      if (!f) return false;
      await t.frames(10);
      await g(`(() => { const f = ctx.storefronts.fronts().find(${pick}); return ctx.storefronts.enter(f); })()`);
      return inRoom();
    };

    if (PART.includes("midwood")) {
      await S.town("midwood"); await S.onFoot(); await t.frames(30);
      log("midwood town doors:", (await S.findDoors()).map(d => d.name).join(", "));
      log("midwood fronts:", await g(`ctx.storefronts.fronts().map(f => (f.name || f.id) + ":" + f.state + (f.landmark ? "/" + f.landmark : "")).join(", ")`));
      await step("mw-luluhome", async () => {
        await g(`(ctx.onegame.home(), true)`);
        await t.until(`__lulu3d.state === "footRun"`, "home", 30000);
        await t.until(`__lulu3d.ctx.interiors.luluHome && __lulu3d.ctx.interiors.luluHome.ready()`, "her house warmed", 60000);
        await g(`(ctx.interiors.luluHome.enter(), true)`);
        if (await inRoom("luluHome")) await tourRoom("mw-luluhome");
      });
      await step("mw-house-guest", async () => { await S.town("midwood"); await S.onFoot(); if (await house("mw-house-guest", "midwood", "guest")) await tourRoom("mw-house-guest"); });
      await step("mw-pizza", async () => { if (await spotDoor("mw-pizza", /pizza/i, "midwood")) await tourRoom("mw-pizza"); });
      await step("mw-bakery", async () => { if (await spotDoor("mw-bakery", /bakery/i, "midwood")) await tourRoom("mw-bakery"); });
      await step("mw-storefront", async () => { if (await front("mw-storefront", "midwood", `f => f.state === "open"`)) await tourRoom("mw-storefront"); });
      await step("mw-kollege", async () => {
        await S.town("midwood"); await S.onFoot();
        await g(`(ctx.careers.kollege.debug.claim && ctx.careers.kollege.debug.claim(), true)`).catch(() => {});
        await t.until(`!!(__lulu3d.ctx.interiors.kollege && __lulu3d.ctx.interiors.kollege.ready && (__lulu3d.ctx.interiors.kollege.warm && __lulu3d.ctx.interiors.kollege.warm(), __lulu3d.ctx.interiors.kollege.ready()))`, "the hall warmed", 60000);
        log("kollege enterNow:", await g(`ctx.careers.kollege.debug.enterNow()`).catch(e => String(e)));
        if (await inRoom("kollege")) await tourRoom("mw-kollege");
      });
      await step("mw-petstore", async () => {
        await S.town("midwood"); await S.onFoot();
        log("petstore live:", await g(`JSON.stringify({ live: ctx.petstore.debug.FS.live(), sw: ctx.petstore.debug.SWITCH, pets: ctx.pets && ctx.pets.on })`).catch(e => String(e)));
        await g(`(ctx.petstore.on_(true), ctx.petstore.debug.SWITCH.on = true, ctx.petstore.debug.claimTown(), true)`).catch(() => {});
        await t.until(`!!(__lulu3d.ctx.petstore && __lulu3d.ctx.petstore.debug.FS.f)`, "the pet store's front", 15000);
        const ok = await g(`(() => { const D = ctx.petstore && ctx.petstore.debug; if (!D) return "no petstore"; D.FS.force = true; const f = D.frontHere(); if (!f) return "no front " + JSON.stringify(Object.keys(D.FS)); const F = ctx.foot.debug.F; F.pos.set(f.facade.x + f.nx * 1.3, 0.05, f.facade.z + f.nz * 1.3); F.phase = "walk"; F.vel.set(0, 0, 0); return String(D.enter(f)); })()`);
        log("petstore:", ok);
        if (await inRoom("petstore")) await tourRoom("mw-petstore");
      });
      await step("mw-house-sneak", async () => { await S.town("midwood"); await S.onFoot(); if (await house("mw-house-sneak", "midwood", "sneak")) await tourRoom("mw-house-sneak"); await g(`(ctx.law && ctx.law.debug && ctx.law.debug.clear ? ctx.law.debug.clear() : 0, true)`).catch(() => {}); });
    }
    if (PART.includes("lakewood")) {
      await S.town("lakewood"); await S.onFoot(); await t.frames(30);
      log("lakewood doors:", (await allDoors()).map(d => d.short || d.label).join(", "));
      log("lakewood town doors:", (await S.findDoors()).map(d => d.name).join(", "));
      await step("lw-cityhall", async () => { if (await spotDoor("lw-cityhall", /cityhall/i, "lakewood", "cityhall")) await tourRoom("lw-cityhall"); });
      await step("lw-bank", async () => { if (await spotDoor("lw-bank", /bank/i, "lakewood")) await tourRoom("lw-bank"); });
      await step("lw-shul", async () => {
        await S.town("lakewood"); await S.onFoot();
        await g(`(() => { const sp = ctx.shul.spot(); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); F.phase = "walk"; F.lulu.obj.rotation.y = Math.atan2(-sp.nx, -sp.nz); return true; })()`);
        await t.until(`__lulu3d.ctx.interiors.shul.ready()`, "the shul warmed", 60000);
        await g(`ctx.shul.enter()`);
        if (await inRoom("shul")) await tourRoom("lw-shul");
      });
      await step("lw-pizza", async () => {
        if (!await spotDoor("lw-pizza", /pizza/i, "lakewood")) return;
        await tourRoom("lw-pizza", async () => {
          // the gumball machine + the line's long lines
          await g(`(() => { const r = __interiors.room, h = r.hots.find(h => /gumball/i.test(h.id)); if (!h) return false; r.lulu.obj.position.set(h.x, 0, h.z); r.lulu.obj.rotation.y = -Math.PI / 2; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
          await t.frames(30);
          await g(`(() => { const r = __interiors.room, q = r.people.find(p => /line/i.test(p.id)) || r.people[0]; if (q) r.bubble("Is this the line for the line? I think this is the line for the line.", q.p.obj, 5); return !!q; })()`);
          await t.frames(20);
          await both("lw-pizza", "gumball-longline");
        });
      });
      await step("lw-house-guest", async () => { await S.town("lakewood"); await S.onFoot(); if (await house("lw-house-guest", "lakewood", "guest")) await tourRoom("lw-house-guest"); });
    }
    if (PART.includes("hotel")) {
      await step("hotel-room", async () => {
        await S.playing();
        if (await g(`ctx.town.active`)) { await g(`(ctx.town.leave("reset"), true)`); await t.frames(10); await S.playing(); }
        log("airport:", await g(`JSON.stringify({ p: !!ctx.airport.planned, s: ctx.car.s, st: ctx.state, region: ctx.region && ctx.region.id })`).catch(e => String(e)));
        await g(`(ctx.airport.debug.enable(true), true)`);
        if (!await g(`!!ctx.airport.planned`)) await g(`(ctx.airport.debug.ahead(1700), true)`);
        if (!await t.until(`!!__lulu3d.ctx.airport.planned`, "the airport planned", 60000)) return;
        const E = await g(`ctx.airport.planned.s`);
        await g(`(() => { const s = ${E} - 250, p = ctx.world.highway.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
        await t.frames(10);
        await g(`ctx.airport.debug.buildNow()`);
        await t.frames(30);
        await g(`(ctx.hotel.debug.build(), true)`).catch(() => {});
        log("hotel:", await g(`JSON.stringify({ on: ctx.airport.on, ready: ctx.airport.ready, planned: ctx.airport.planned, at: !!ctx.airport.at(0, 200), open: ctx.hotel.debug.OPEN, hr: ctx.hotel.ready })`).catch(e => String(e)));
        if (!await t.until(`!!__lulu3d.ctx.airport.at(0, 200) && __lulu3d.ctx.hotel.ready`, "the hotel stands", 90000)) return;
        await g(`(() => { const p = ctx.airport.debug.world(-121, 193.5), h = ctx.airport.debug.G().F.yaw(1, 0); const n = ctx.world.highway.nearest(p.x, p.z, ctx.car.s, {}); ctx.car.place(p.x, p.z, h); ctx.car.s = n.s; ctx.car.d = n.d; ctx.cam.snap(); return true; })()`);
        await t.until(`__lulu3d.ctx.airport.inside`, "on the landside", 20000);
        await g(`ctx.foot.start("droveOff")`);
        await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot at the kerb", 30000);
        const door = await g(`ctx.hotel.debug.H.door`);
        await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${door.x}, 0.05, ${door.z}); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
        await t.frames(6); await t.tap(0);
        if (!await inRoom("hotelLobby")) return;
        await tourRoom("hotel-lobby");
        await g(`(ctx.hotel.debug.SAVE.stay = null, ctx.hotel.debug.wallet(1000), ctx.hotel.debug.stays.checkIn({ suite: false }), true)`);
        await g(`(() => { const r = __interiors.room; return r.data.goRoom(r); })()`);
        await t.until(`__interiors.room.data.inRoom`, "up the tube to her room", 20000);
        await t.frames(60);
        await both("hotel-room", "arrive");
        await walk(0, -1, 70);
        await both("hotel-room", "steps");
      });
    }
    log("errors:", JSON.stringify((t.errors || []).slice(0, 4)));
  },
};
