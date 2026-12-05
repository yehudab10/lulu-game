// 🃏 THE REST OF THE WORLD'S POP-UP CARDS (ci/cardui2, 2026-12-05 — continues cardui.js): each card the world pops up,
// on a phone upright (390 × 844) and sideways (844 × 390) at 2×: it opens, every control ≥ 44 × 40, no text off the card,
// no bare emoji standing in for a picture in its title / buttons; the lot card frames the car ABOVE the card.
// CARDUI2_SHOTS=<tag> → 3d/docs/qa/cardui2-<tag>-<name>-<up|side>-2026-12-05.png. CARDUI2_ONLY=<name,…> = a subset.
const path = require("path");
const TAG = process.env.CARDUI2_SHOTS || "";
const ONLY = (process.env.CARDUI2_ONLY || "").split(",").filter(Boolean);
const QA = path.resolve(__dirname, "..", "..", "3d", "docs", "qa");

module.exports = {
  name: "cardui2",
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    const shot = async (nm, orient) => { if (!TAG) return; await t.frames(8); await t.page.screenshot({ path: path.join(QA, `cardui2-${TAG}-${nm}-${orient}-2026-12-05.png`) }); };
    // the card's box: #screenCard when the screen is up, else the element the case names
    const audit = async (where, sel) => {
      const r = await t.L(`(() => {
        const sel = ${JSON.stringify(sel || "")};
        const card = sel ? document.querySelector(sel) : (document.getElementById("screen").classList.contains("hidden") ? null : document.getElementById("screenCard"));
        if (!card || !card.getClientRects().length) return { none: true };
        const cr = card.getBoundingClientRect(), small = [], out = [], emo = [];
        const vis = e => { for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === "none" || s.visibility === "hidden" || +s.opacity === 0) return false; } return true; };
        for (const b of card.querySelectorAll("button")) { if (!vis(b)) continue; const r = b.getBoundingClientRect(); if (r.width < 1 || r.bottom < 0 || r.top > innerHeight) continue;
          if (r.width < 43.5 || r.height < 39.5) small.push((b.className.split(" ")[0] || b.id) + ":" + b.textContent.trim().slice(0, 14) + " " + Math.round(r.width) + "×" + Math.round(r.height)); }
        const EMO = /\\p{Extended_Pictographic}/u;
        const w = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
        for (let n; (n = w.nextNode());) { const e = n.parentElement, tx = n.textContent.trim(); if (!tx || !vis(e) || e.closest(".vh, .ic-vh")) continue;
          const r = e.getBoundingClientRect(); if (r.width && (r.right > Math.min(innerWidth, cr.right) + 1 || r.left < Math.max(0, cr.left) - 1)) out.push(tx.slice(0, 24));
          if (EMO.test(tx) && e.closest("h1, h2, h3, button, .dp-title")) emo.push(tx.slice(0, 20)); }
        return { small, out, emo, h: Math.round(cr.height), top: Math.round(cr.top), vh: innerHeight };
      })()`);
      if (r.none) { t.check(`${where}: the card is up`, false); return r; }
      t.check(`${where}: every control ≥ 44 × 40`, !r.small.length, r.small.slice(0, 6).join(" | "));
      t.check(`${where}: no text off the card`, !r.out.length, r.out.slice(0, 4).join(" | "));
      t.check(`${where}: no emoji as a title / button picture`, !r.emo.length, r.emo.slice(0, 4).join(" | "));
      return r;
    };
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await g(`L3.startRun({ mode: "cruise" })`);
    await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "starts", 20000);
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.G.invT = 1e6, true)`);
    await t.frames(30);
    if (!await g(`!!(ctx.town.active && ctx.town.loaded(ctx.town.id))`)) {
      await g(`(ctx.town.load("midwood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 90000);
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    }
    if (await g(`ctx.state`) !== "footRun") { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000); }
    await t.frames(20);
    const tp = (x, z, face) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.vel && F.vel.set(0, 0, 0); F.lulu.obj.position.set(${x}, 0, ${z}); ${face != null ? `F.lulu.obj.rotation.y = ${face}; ctx.foot.facing = ${face};` : ""} return true; })()`);

    // each case: [name, open() → truthy (JS run in the page), extra?: { sel, before?(), after?() }]
    const CASES = [
      ["lot", `(() => { const sp = ctx.town.spot("lot_purple"); if (!sp) return "no lot"; const F = ctx.foot.debug.F, x = sp.cx + sp.nx * 3, z = sp.cz + sp.nz * 3; F.pos.set(x, 0.05, z); F.lulu.obj.position.set(x, 0, z); ctx.cam.snap && ctx.cam.snap(); return ctx.shops.openLot("purple"); })()`, { wait: 90, closeCard: true, lotCam: true }],
      ["decor", `import("./js/features/decor/picker.js").then(P => import("./js/features/decor/data.js").then(D => { const c = ctx.decor; P.openPicker(D.slotById("lawn"), { owns: c.owns, placed: c.placed, buy: () => ({ ok: false, why: "bad" }), place: () => false, preview: () => {} }, null); return true; }))`, { closeDecor: true }],
      ["camnotice", `(() => { const D = ctx.cameras.debug, cam = ctx.cameras.cams.find(c => c.kind === "pkwy") || ctx.cameras.cams[0]; if (!cam) return "no camera"; D.S.n = 0; const t = D.fire(cam, 41); if (!t) return "no ticket"; t.t0 -= 9; t.at -= 864e5; D.ladder(); if (!t.unread) { t.unread = true; t.stage = t.stage === "new" ? "notice" : t.stage; } return ctx.cameras.read(); })()`, {}],
      ["whatsnew", `(ctx.whatsnew.open("more", () => window.__luluHideScreen && window.__luluHideScreen()), true)`, {}],
      ["lottery", `(() => { const M = ctx.lottery.debug.machine; M.FORCE.holy = false; M.showMenu(""); return !!document.querySelector("#screenCard .lt-m"); })()`, {}],
      ["scratch", `(() => { const D = ctx.lottery.debug; D.machine.FORCE.holy = false; if (D.purse && D.purse.FORCE) D.purse.FORCE.prize = 25; D.machine.showMenu(""); const b = document.querySelector("#screenCard #lt_gefilte"); if (!b) return "no ticket button"; b.click(); return new Promise(r => setTimeout(() => r(!!document.querySelector("#screenCard .lt-sc")), 300)); })()`, {}],
      ["gift", `import("./js/features/meta/util.js").then(U => { U.metaToast("🕎 Happy Chanukah from Bubbe! +50 💰", "", 6); return new Promise(r => setTimeout(() => r(true), 400)); })`, { sel: "#metaToast .mt" }],
      ["joincode", `(ctx.party.openJoin(""), new Promise(r => setTimeout(() => r(!!document.querySelector("#screenCard.pt-join")), 300)))`, {}],
      ["jobresult", `(L3.setState("hustleResult", { id: "cab", result: "pass", pay: 50 }), true)`, { state: true }],
      ["arrival", `Promise.all([import("./js/features/journey/trip.js"), import("./js/features/journey/data.js")]).then(([T, D]) => { const st = D.STOPS[1]; T.arr.data = { i: 1, stop: st, greet: "Lulu! You came! Sit, eat, you look thin.", reward: 120, tourMult: 1, newPostcard: true, stopsThisRun: 1, taskMet: false, bonus: 50, legTime: 95, fastest: true }; L3.setState("arrivedScreen"); return true; })`, { state: true }],
      ["tutorial", `Promise.all([import("./js/features/meta/tutorial.js"), import("./js/core/ctx.js"), import("./js/core/save.js")]).then(([T, C, S]) => { T.M.tutorialDone = false; S.save3d.best = 0; ctx.G.mode = "cruise"; if (T.tutorialActive()) T.finishTutorial(true); L3.setState("playing"); return new Promise(r => setTimeout(r, 400)).then(() => { C.emit("run:start", {}); return new Promise(r => setTimeout(r, 500)); }).then(() => { if (!document.querySelector(".meta-tut")) { L3.setState("playing"); C.emit("run:start", {}); } return new Promise(r => setTimeout(() => r(true), 500)); }); })`, { state: true, sel: ".meta-tut", wait: 30, until: `!!document.querySelector(".meta-tut")` }],
      ["streak", `import("./js/features/meta/progress.js").then(P => { L3.setState("playing"); return new Promise(r => setTimeout(r, 300)).then(() => { P.showStreak(3, 25); return true; }); })`, { state: true, sel: ".meta-streak" }],
      ["tripdone", `(L3.setState("tripDone"), true)`, { state: true }],
      ["joinchip", `import("./js/hud.js").then(H => { const sl = H.hudSlot("center"); let c = document.getElementById("frChip"); if (!c) { c = document.createElement("div"); c.id = "frChip"; sl.appendChild(c); }
        c.innerHTML = '<span class="frTxt">🙋 Rivky wants to join you</span><button class="frAns" data-yes="1" aria-label="Let her in">✓</button><button class="frAns" data-yes="0" aria-label="Not now">✕</button>'; c.style.display = "flex"; return true; })`, { sel: "#frChip" }],
      ["cell", `(ctx.law.arrest(["SPEEDING"], { skipCinematic: true }), new Promise(r => { let n = 0; const k = () => { const j = ctx.law._dbg && ctx.law._dbg.jail && ctx.law._dbg.jail(); if ((j && j.phase === "cell" && document.querySelector("#screenCard #lawEsc")) || ++n > 200) r(n <= 200); else setTimeout(k, 100); }; k(); }))`, { state: true, stay: true }],
      ["lawyer", `new Promise(r => { let n = 0; const k = () => { const b = document.querySelector("#screenCard #lawLawyer"); if (b) { b.click(); setTimeout(() => r(!document.querySelector("#screenCard #lawLawyer")), 300); } else if (++n > 100) r(false); else setTimeout(k, 100); }; k(); })`, { stay: true }],      // (from the cell card above: the same jail visit)
    ];
    const pick = ONLY.length ? CASES.filter(c => ONLY.includes(c[0])) : CASES;
    for (const [nm, open, o] of pick) {
      for (const [orient, w, h] of [["up", 390, 844], ["side", 844, 390]]) {
        if (o.only && o.only !== orient) continue;      // (the tutorial: only reached reliably on the second run:start of a session — sideways is where it's tight)
        await t.page.setViewportSize({ width: w, height: h });
        await t.frames(6);
        const stay = o.stay && orient === "side";          // (the lawyer card: opened once, looked at both ways — leaving jail mid-scene isn't a thing)
        if (o.state && !stay && await g(`ctx.state`) !== "footRun") { await g(`(L3.setState("footRun", { resume: "interior" }), true)`); await t.frames(10); }
        let ok = stay || undefined;
        if (!stay) try { ok = await t.L(`(async () => { const L3 = __lulu3d, ctx = L3.ctx; try { return await (${open}); } catch (e) { return String(e); } })()`); } catch (e) { ok = String(e); }
        await t.frames(o.wait || 14);
        if (o.until && !await g(o.until)) {          // (the tutorial: its first run:start of a session can miss — try once more)
          await t.frames(60);
          try { ok = await t.L(`(async () => { const L3 = __lulu3d, ctx = L3.ctx; try { return await (${open}); } catch (e) { return String(e); } })()`); } catch (e) { ok = String(e); }
          await t.until(o.until, nm + " shows", 15000);
        }
        if (!ok || typeof ok === "string") { t.check(`${orient} ${nm}: opens (${ok})`, false); continue; }
        await shot(nm, orient);
        await audit(`${orient} ${nm}`, o.sel);
        if (o.lotCam) {
          // the car the card is about stands in the free space above the card (projected into the screen)
          const v = await t.L(`(() => { const ctx = __lulu3d.ctx, sp = ctx.town.spot("lot_" + (ctx.shops.debug.card.cardFocus() || "purple")); if (!sp) return null;
            const cam = ctx.camera, card = document.getElementById("screenCard").getBoundingClientRect();
            const p = new cam.position.constructor(sp.cx, 0.7, sp.cz).project(cam);
            return { x: Math.round((p.x + 1) / 2 * innerWidth), y: Math.round((1 - p.y) / 2 * innerHeight), top: Math.round(card.top), w: innerWidth }; })()`);
          t.check(`${orient} lot: the car stands in the free space above the card`, v && v.y < v.top * 0.75 && v.y > v.top * 0.2 && v.x > 0 && v.x < v.w, JSON.stringify(v));
        }
        if (o.stay && orient === "up") continue;
        await t.L(`(() => { const ctx = __lulu3d.ctx; try { if (ctx.shops.debug.card.cardOpen()) ctx.shops.debug.card.closeCard(); } catch (e) {}
          const b = [...document.querySelectorAll("#screenCard .menu .btn")].pop(); if (b && !document.getElementById("screen").classList.contains("hidden")) b.click(); return true; })()`);
        await t.frames(24);
      }
    }
  },
};
