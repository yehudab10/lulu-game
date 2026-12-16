// 🔎 LOOKPASS 4 TOUR (ci/lookpass4, 2026-12-16) — not a check: pictures of THE SCREENS (+ three rooms) at phone size,
// for a harsh look pass. Upright 390×844, sideways 844×390 and (menus) the small 667×375, deviceScaleFactor 1.
//   LOOKPASS4_TAG=before|after (skipped without it) · LOOKPASS4_PART=title,menus,shops,rooms (default all)
//   LOOKPASS4_ONLY=<regex of shot names>
//   → 3d/docs/qa/lookpass4-raw/lp4-<tag>-<nn>-<name>-<up|side|small>.png (+ a log line per picture)
const fs = require("fs");
const path = require("path");
const TAG = process.env.LOOKPASS4_TAG || "";
const PART = (process.env.LOOKPASS4_PART || "title,menus,shops,rooms").split(",");
const ONLY = process.env.LOOKPASS4_ONLY ? new RegExp(process.env.LOOKPASS4_ONLY, "i") : null;
const DIR = process.env.LOOKPASS4_DIR || path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass4-raw");
const SIZES = { up: [390, 844], side: [844, 390], small: [667, 375] };

module.exports = {
  name: "lookpass4tour",
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  // LOOKPASS4_NEW=1: a brand-new player (no save at all — the title + the first minute); else a player a few days in
  save2d: process.env.LOOKPASS4_NEW ? null : { totalCoins: 2400, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink", "purple"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: process.env.LOOKPASS4_NEW ? null : { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    if (!TAG) { t.check("lookpass4tour: pictures only (set LOOKPASS4_TAG)", true); return; }
    fs.mkdirSync(DIR, { recursive: true });
    const g = t.game;
    let n = 0;
    const log = (...a) => console.log("   ·", ...a);
    const want = name => !ONLY || ONLY.test(name);
    const size = async v => { const [w, h] = SIZES[v]; await t.page.setViewportSize({ width: w, height: h }); await t.frames(14); };
    const touch = () => t.L(`(window.dispatchEvent(new Event("touchstart")), document.body.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true })), 0)`).catch(() => 0);
    const shot1 = async (name, view) => {
      n++;
      const f = `lp4-${TAG}-${name}-${view}.png`;
      await t.page.screenshot({ path: path.join(DIR, f) });
      const st = await g(`ctx.state + (ctx.paused ? " (paused)" : "")`).catch(() => "?");
      const ui = await t.L(`(() => { const e = document.querySelector("#screenCard"); const s = e && e.offsetParent !== null ? e.innerText.replace(/\\s+/g, " ").trim() : ""; return s.slice(0, 160); })()`).catch(() => "");
      log(`[${f}] {${st}} ${ui}`);
    };
    // the same moment in each shape (upright first, back to upright after)
    const shapes = async (name, views = ["up", "side", "small"]) => {
      if (!want(name)) return;
      for (const v of views) { await size(v); await touch(); await t.frames(16); await shot1(name, v); }
      await size("up");
    };
    const step = async (name, fn) => { try { await fn(); } catch (e) { log(`step ${name} threw: ${String(e && e.message || e).slice(0, 240)}`); } };
    const closeScreens = async () => { await g(`(ctx.H && ctx.H.hideScreen ? ctx.H.hideScreen() : 0, true)`).catch(() => 0); await t.frames(6); };

    await touch();
    await t.frames(30);

    if (PART.includes("title")) {
      await step("title", async () => {
        log("title items:", JSON.stringify(await g(`L3.titleLabels().map(i => i.id + ":" + i.group)`)));
        await shapes("title-home-new");
        for (const v of ["garage", "book", "more"]) {
          await g(`(L3.openView(${JSON.stringify(v)}), true)`); await t.frames(20);
          await shapes(`title-${v}`);
        }
        await g(`(L3.openView("home"), true)`); await t.frames(10);
        // settings + controls
        for (const id of ["settings", "controls"]) {
          const ok = await g(`(() => { try { return L3.openMenuItem("title", ${JSON.stringify(id)}) !== false; } catch (e) { return String(e); } })()`);
          log(`open ${id}:`, ok);
          await t.frames(20);
          await shapes(`title-${id}`);
          await g(`(L3.openView("home"), true)`); await t.frames(10);
        }
      });
    }
    // every other title item, one by one (the garage, the scrapbook's pages, More's pages)
    if (PART.includes("menus")) {
      await step("menus", async () => {
        const items = (await g(`L3.titleLabels().map(i => ({ id: i.id, group: i.group }))`)).sort((a, b) => (a.id === "playPhoto") - (b.id === "playPhoto"));
        for (const it of items) {
          if (/^(play|settings|controls|classic|dina|party|friends|twod|2d)$/i.test(it.id)) continue;
          const name = `item-${it.group}-${it.id}`;
          if (!want(name)) continue;
          await g(`(L3.openView("home"), true)`); await t.frames(6);
          const ok = await g(`(() => { try { return L3.openMenuItem("title", ${JSON.stringify(it.id)}); } catch (e) { return "threw " + e; } })()`);
          await t.frames(24);
          const st = await g(`ctx.state`);
          log(`open ${it.id} → ${ok} state ${st}`);
          if (st !== "title" && st !== "menu" && !/screen|garage|shop|book/i.test(st)) { log(`  (${it.id} left the title: ${st})`); }
          await shapes(name);
          // back to the title whatever it opened
          await closeScreens();
          if (await g(`ctx.state !== "title"`)) { await g(`(ctx.setState ? ctx.setState("title") : 0, true)`).catch(() => 0); await t.frames(20); }
        }
      });
    }
    // ▶ PLAY as a new player: the first minute (home → first steps), then pause
    if (PART.includes("play")) {
      await step("play", async () => {
        if (await g(`ctx.state !== "title"`)) await t.boot();
        await g(`(L3.openView("home"), true)`); await t.frames(6);
        await t.L(`(document.getElementById("play").click(), 0)`);
        for (let k = 0; k < 8; k++) {
          await t.frames(k < 2 ? 45 : 90);
          await shapes(`first-minute-${k}`, ["up", "side"]);
          // tap through anything waiting for her (a dialogue line)
          const dlg = await t.L(`(() => { const d = document.querySelector("#dialog"); return d && d.offsetParent !== null ? d.innerText.replace(/\\s+/g, " ").slice(0, 120) : ""; })()`);
          if (dlg) { log(`  dialog: ${dlg}`); await t.tap(0); }
          log(`  state ${await g("ctx.state")} foot ${await g("!!ctx.foot.active")}`);
          if (k === 4) await t.stick(0, -1);
          if (k === 6) await t.stick(0, 0);
        }
        await g(`(ctx.pause ? ctx.pause() : L3.pause && L3.pause(), true)`).catch(() => 0);
        await t.tap(9); await t.frames(20);
        await shapes("pause");
      });
    }

    // ── in the world: the garage at home, the shop doors, the three rooms ──
    if (PART.includes("world")) {
      const { make, W } = require("../lib/sweepplaces.js");
      const S = make(t);
      const opened = `(() => { const c = document.getElementById("screenCard"); const sc = !!(c && c.offsetParent !== null && c.getBoundingClientRect().width > 0); return sc || !!__lulu3d.ctx.dialogOpen; })()`;
      const closeAll = async () => { for (let k = 0; k < 10 && await t.L(opened); k++) { await t.tap(1); await t.frames(8); } };
      const two = (name) => shapes(name, /arrive/.test(name) ? ["up", "side"] : ["up", "side", "small"]);
      const inRoomNow = () => g(`!!(window.__interiors && __interiors.room && __interiors.room.ready)`);
      // inside: arrive, then every ✋ that opens a card / a line (≤ max), each shot
      const roomTour = async (place, { max = 5, skip = /leave|exit|door|out$/i } = {}) => {
        await t.frames(60);
        await two(`${place}-arrive`);
        const hots = await g(`__interiors.room.hots.map((h, i) => { let lb = ""; try { lb = typeof h.label === "function" ? h.label(__interiors.room) : h.label; } catch (e) {} return { i, id: h.id, label: String(lb || "").slice(0, 40) }; })`);
        log(`${place} hots:`, JSON.stringify(hots));
        const fl = await S.flood().catch(() => ({}));
        let k = 0;
        for (const h of hots) {
          if (k >= max) break;
          if (skip.test(h.id) || skip.test(h.label) || !fl || !fl[h.i]) continue;
          const r = await S.useHot(h.i, fl[h.i]).catch(() => ({}));
          if (r.near !== h.i) continue;
          await t.frames(12);
          if (!await t.L(opened)) continue;
          // a dialogue: tap on until options or a card
          for (let q = 0; q < 8 && await g(`ctx.dialogOpen`) && !await t.L(`!!document.querySelector("#dialog .opt")`); q++) { await t.tap(0); await t.frames(6); }
          k++;
          await two(`${place}-${h.id}`);
          await closeAll();
          if (!await inRoomNow()) break;
        }
      };
      const out = async () => { await closeAll(); if (await inRoomNow()) { await g(`(window.__interiors.force && (window.__interiors.force.escape = false), __interiors.room.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out of the room", 30000); } await size("up"); };
      const viaDoor = async (place, re, town) => {
        await S.town(town); await S.onFoot(); await t.frames(10);
        const ds = await S.findDoors();
        const d = ds.find(d => re.test(d.name) || re.test(d.label));
        if (!d) { log(`${place}: no door ${re} among ${ds.map(d => d.name + "«" + d.label + "»").join(", ").slice(0, 900)}`); return false; }
        const r = await S.enter(d, place);
        log(`${place}: door ${d.name} «${d.label}» → ${r}`);
        if (r === "card") return "card";
        return r === true || await inRoomNow();
      };
      const wstep = async (name, fn) => { if (ONLY && !ONLY.test(name)) return; await step(name, fn); try { await out(); } catch (e) { log("out threw", String(e).slice(0, 120)); } };
      // (pictures of a counter's card: S.enter closes it, so open it again and keep it)
      const cardAt = async (place, re, town) => {
        await S.town(town); await S.onFoot(); await t.frames(10);
        const ds = await S.findDoors();
        const d = ds.find(d => re.test(d.name) || re.test(d.label));
        if (!d) { log(`${place}: no door ${re}`); return false; }
        await g(`(() => { const F = ctx.foot.debug.F, a = ${JSON.stringify(d.at)}; F.peds.length = 0; F.pos.set(a.x + a.nx * 1.4, 0.05, a.z + a.nz * 1.4); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = Math.atan2(-a.nx, -a.nz); ctx.cam.snap(); return true; })()`);
        await t.frames(6); await t.tap(0); await t.frames(30);
        if (await inRoomNow()) { await roomTour(place); return true; }
        if (await t.L(opened)) { await two(place); return true; }
        return false;
      };

      await W.install(t);
      if (!await S.start()) return;
      await W.pause(t, false);
      await wstep("garage-home", async () => {
        await S.playing(); await g(`(ctx.onegame.home(), true)`);
        await t.until(`__lulu3d.state === "footRun"`, "home", 30000); await t.frames(30);
        const a = await g(`(() => { const a = ctx.shops.debug.garage.garageAt(); return a && { x: a.x, z: a.z }; })()`);
        await g(`(ctx.foot.pos.set(${a.x}, 0.05, ${a.z}), ctx.foot.obj.position.copy(ctx.foot.pos), ctx.cam && ctx.cam.free && (ctx.cam.free.yaw = ctx.places.home.park.h + Math.PI), true)`);
        await t.frames(6); await t.tap(0); await t.frames(20);
        await two("garage-mycars");
        await closeAll();
        // pause, on foot at home
        await t.tap(9); await t.frames(20);
        await shapes("pause-onfoot");
        await t.tap(1); await t.frames(10);
      });
      await S.town("midwood"); await S.onFoot(); await t.frames(20);
      log("midwood doors:", (await S.findDoors()).map(d => d.name + "«" + d.label + "»").join(", ").slice(0, 1500));
      log("midwood fronts:", await g(`ctx.storefronts.fronts().map(f => (f.name || f.id) + ":" + f.state + (f.landmark ? "/" + f.landmark : "") + (f.use ? "/" + f.use : "")).join(", ")`).catch(e => String(e)));
      const spotCard = async (place, spot, town) => {
        await S.town(town); await S.onFoot(); await t.frames(10);
        await g(`(() => { const sp = ctx.town.spot(${JSON.stringify(spot)}); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 0.6, 0.05, sp.z + sp.nz * 0.6); F.phase = "walk"; F.vel.set(0, 0, 0); ctx.cam.snap(); return true; })()`);
        await t.frames(8); await t.tap(0); await t.frames(30);
        if (await t.L(opened)) await two(place); else log(`${place}: nothing opened`);
      };
      const frontCard = async (place, named, town) => {
        await S.town(town); await S.onFoot(); await t.frames(10);
        const f = await g(`(() => { const f = ctx.carcare.debug.frontsHere().find(f => f.st.named === ${JSON.stringify(named)}); if (!f) return null; const F = ctx.foot.debug.F; F.pos.set(f.door.x + f.nx * 0.8, 0.05, f.door.z + f.nz * 0.8); F.vel.set(0, 0, 0); F.phase = "walk"; F.lulu.obj.rotation.y = Math.atan2(-f.nx, -f.nz); ctx.cam.snap(); return f.id; })()`);
        if (!f) { log(`${place}: no front ${named}`); return; }
        await t.frames(8); await g(`ctx.storefronts.debug.act(${JSON.stringify(f)})`).catch(() => 0); await t.frames(30);
        if (await inRoomNow()) await roomTour(place, { max: 3 }); else if (await t.L(opened)) await two(place); else log(`${place}: nothing opened`);
      };
      await wstep("mw-lot", async () => { await spotCard("mw-lot", "lot_purple", "midwood"); });
      await wstep("mw-bling", async () => { await cardAt("mw-bling", /bling/i, "midwood"); });
      await wstep("mw-wash", async () => { await frontCard("mw-wash", "MIDWOOD MINIVAN WASH", "midwood"); });
      await wstep("mw-bumper", async () => { await frontCard("mw-bumper", "BUMPER TO BUMPER BODY SHOP", "midwood"); });
      await wstep("mw-tires", async () => { await frontCard("mw-tires", "TIRE-D OF IT TIRES", "midwood"); });
      await wstep("mw-makolet", async () => { await cardAt("mw-makolet", /makolet|Yanky/i, "midwood"); });
      await wstep("mw-clothes", async () => { if (await viaDoor("mw-clothes", /clothes|J'adore/i, "midwood") === true) await roomTour("mw-clothes", { max: 6 }); });
      await wstep("mw-realty", async () => { if (await viaDoor("mw-realty", /realty|realtor|real estate/i, "midwood") === true) await roomTour("mw-realty"); });
      await wstep("mw-phonestore", async () => {
        await S.town("midwood"); await S.onFoot();
        await g(`(() => { const D = ctx.phonestore.debug; D.SWITCH.on = true; D.FS.force = true; D.FS.town = null; D.claimTown(); return true; })()`).catch(() => 0);
        await t.until(`!!__lulu3d.ctx.phonestore.debug.FS.f`, "the phone store's front", 15000);
        const r = await g(`(() => { const D = ctx.phonestore.debug; const f = D.frontHere(); if (!f) return "no front"; return String(D.enter(f)); })()`).catch(e => String(e));
        log("phonestore:", r);
        if (await t.until(`!!(window.__interiors && __interiors.room && __interiors.room.ready)`, "in the phone store", 60000)) await roomTour("mw-phonestore");
      });
      await wstep("mw-petstore", async () => {
        await S.town("midwood"); await S.onFoot();
        await g(`(ctx.petstore.on_(true), ctx.petstore.debug.SWITCH.on = true, ctx.petstore.debug.claimTown(), true)`).catch(() => {});
        await t.until(`!!(__lulu3d.ctx.petstore && __lulu3d.ctx.petstore.debug.FS.f)`, "the pet store's front", 15000);
        const ok = await g(`(() => { const D = ctx.petstore.debug; D.FS.force = true; const f = D.frontHere(); if (!f) return "no front"; const F = ctx.foot.debug.F; F.pos.set(f.facade.x + f.nx * 1.3, 0.05, f.facade.z + f.nz * 1.3); F.phase = "walk"; F.vel.set(0, 0, 0); return String(D.enter(f)); })()`);
        log("petstore:", ok);
        if (await t.until(`!!(window.__interiors && __interiors.room && __interiors.room.ready)`, "in the pet store", 60000)) await roomTour("mw-petstore");
      });
      await wstep("mw-kollege", async () => {
        await S.town("midwood"); await S.onFoot();
        await g(`(ctx.careers.kollege.debug.claim && ctx.careers.kollege.debug.claim(), true)`).catch(() => {});
        await t.until(`!!(__lulu3d.ctx.interiors.kollege && __lulu3d.ctx.interiors.kollege.ready && (__lulu3d.ctx.interiors.kollege.warm && __lulu3d.ctx.interiors.kollege.warm(), __lulu3d.ctx.interiors.kollege.ready()))`, "the hall warmed", 60000);
        log("kollege enterNow:", await g(`ctx.careers.kollege.debug.enterNow()`).catch(e => String(e)));
        if (await t.until(`!!(window.__interiors && __interiors.room && __interiors.room.ready)`, "in the Kollege", 60000)) await roomTour("mw-kollege", { max: 6 });
      });

      await wstep("lw-bank", async () => { if (await viaDoor("lw-bank", /bank/i, "lakewood") === true) await roomTour("lw-bank", { max: 5 }); });

      await wstep("lw-clothes", async () => { if (await viaDoor("lw-clothes", /clothes|Simcha/i, "lakewood") === true) await roomTour("lw-clothes", { max: 3 }); });
      await wstep("dealers", async () => {
        await S.playing();
        if (await g(`ctx.town.active`)) { await g(`(ctx.town.leave("reset"), true)`); await t.frames(10); await S.playing(); }
        await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.frames(10);
        await g(`(ctx.dealers.open("kvetchtoria"), true)`); await t.frames(20);
        await shapes("dealer-mazelati");
        await g(`(ctx.dealers.debug.lux.close(), true)`); await t.frames(6);
        await g(`(ctx.dealers.tablet("tushla_shh"), true)`); await t.frames(20);
        await shapes("dealer-tushla");
        await g(`(ctx.dealers.debug.ev.config.close(), true)`); await t.frames(6);
      });
    }
    log("errors:", JSON.stringify((t.errors || []).slice(0, 4)));
  },
};
