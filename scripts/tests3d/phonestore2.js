// 3D smoke: features/phonestore, part 2 — THE EDGE CASES (roadmap 59 (a); the plan: 3d/docs/next/ci-phonestore.md › 10).
// Numbers are the plan's edge-case rows. A phone upright (390 × 844, fingers) AND sideways (844 × 390), plus a controller:
//   #1  an old save with no phone data → the Mini, no case, today's phone (nothing on the handset changes)
//   #16 on the highway (a 7 Pro): ONE "cop cars near you" line on the Map's places card; no town drawing
//   📡  the radar buzz (the Pro Max): a cop just ahead while she DRIVES → the 📱 button glows (+ one rumble); a 7 Pro → never
//   #13 every model's frame on the phone upright + sideways: the home screen + the Map fit (≥ 40 px, inside, nothing clipped)
//   #22 her case on the 3D phone in her hand (driving): tinted; no case → the plain one
//   #9  mid-chase at the door → refused with the line, she stays outside
//   #10 Shabbos → closed (the door rattles); Saturday night → open
//   #4  pocket short → the debit account covers the rest, to the coin; never below 0
//   #5  a FROZEN credit card → it isn't charged; pocket + debit pay instead
//   #3  can't afford at all → the tile is greyed ("poor"), Dovi's line, nothing changes
//   #8  the phone in her hand → "In your hand", no charge
//   #12 the 📱 inside the store: opens in the room; refused while the phones card is up
//   #21 a controller only: ✋ the door → Dovi's question → "A new phone" → the card → buy → back → out
//   #15 the party Map draws the same layers (together/map.js, rendered for real)
//   #17 abroad: her model kept, the layers draw nothing in a town with no cameras, no error
//   #20 the store is a SHARED room (one per Midwood: together/rooms.js) and nothing of her phone is sent
//   #18 Dina's mode: no store, no phone changes
const Q = "&enable=town,world,foot,storefronts,interiors,phone,pins,cameras,law,cars,shops,garage,journey,bank,together,abroad,phonestore&phonestore=1";
const UP = { width: 390, height: 844 }, SIDE = { width: 844, height: 390 };
module.exports = {
  name: "phonestore2",
  viewport: UP,
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 100, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = c => t.game(c);
    const st = () => t.L(`__lulu3d.state`);
    const D = `ctx.phonestore.debug`;
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => Math.round(m.wallet.coins))`);
    const setCoins = n => t.L(`import("./js/core/save.js").then(m => { const w = m.wallet, c = Math.round(w.coins); if (c > ${n}) w.spend(c - ${n}); else if (c < ${n}) w.add(${n} - c); return Math.round(w.coins); })`);
    const setDate = iso => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(iso)}), true))`);
    const model = id => g(`(() => { const S = ${D}.SV; if (!S.owned.includes(${JSON.stringify(id)})) S.owned.push(${JSON.stringify(id)}); S.model = ${JSON.stringify(id)}; return true; })()`);
    const { FIT, openP } = require("./qa26.js");

    await t.until(`__lulu3d.state === "title"`, "title", 90000);

    // ════ #1 an old save: no phone data at all ════
    await step("old save", async () => {
      const s = await g(`({ m: ctx.phonestore.model().id, owned: ctx.phonestore.owned().join(), hex: ctx.phonestore.caseHex(), saved: JSON.stringify((L3.ctx && null) || null) })`);
      t.check("#1 old save: she has the Mini, nothing else, no case", s.m === "mini" && s.owned === "mini" && s.hex === null, JSON.stringify(s));
    });

    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing"`, "a run", 60000);
    await t.frames(30);
    await g(`(ctx.law.hold && ctx.law.hold(0), true)`);

    await step("old save handset", async () => {
      await openP(t);
      const h = await t.L(`(() => { const c = document.querySelector(".card.lphone"); return c ? { cls: [...c.classList].filter(x => x.startsWith("pst-")).join(), m: c.dataset.pmodel } : null; })()`);
      t.check("#1 old save: the handset is today's phone (no frame / case classes)", !!h && h.cls === "" && h.m === "mini", JSON.stringify(h));
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(4);
    });

    // ════ #16 + 📡 on the highway ════
    await step("highway + radar", async () => {
      if (await g(`ctx.town && ctx.town.active`)) return t.check("highway: the run starts on the highway", false);
      await model("k7pro");
      const placed = await g(`ctx.law.trap(110, 1)`);
      t.check("highway: a parked trap 110 m up the road (the test's cop)", !!placed);
      await t.frames(6);
      await openP(t, "lapmap");
      const txt = await t.L(`(document.querySelector("#lpApp") || {}).textContent || ""`);
      t.check("#16 highway (7 Pro): the Map says how many cop cars are near her", /cop cars? near you/.test(txt), txt.slice(0, 160));
      await t.shot("highway-map");
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(10);
      t.check("📡 a 7 Pro has no radar: the 📱 button never glows", !(await t.L(`!!document.querySelector("#phoneBtn.pst-radar")`)) && !(await g(`${D}.FX.radar.on`)));
      const rum0 = await t.L(`(window.__rumbles || []).length`);
      await model("k7max");
      const lit = await t.until(`!!document.querySelector("#phoneBtn.pst-radar")`, "📡 the radar glows", 4000);
      const r = await g(`({ on: ${D}.FX.radar.on, kind: ${D}.FX.radar.kind, d: ${D}.FX.radar.d, n: ${D}.FX.radar.n, scan: ${D}.radarScan() })`);
      t.check("📡 Pro Max: the cop just ahead → the 📱 corner button glows", lit && r.on && (r.kind === "trap" || r.kind === "cop"), JSON.stringify(r));
      await t.frames(30);
      const rum = await t.L(`(window.__rumbles || []).slice(${rum0})`);
      t.check("📡 …with ONE soft rumble as it starts (not every check)", rum.length === 1, JSON.stringify(rum));
      await t.shot("radar");
      await openP(t);
      await t.frames(10);
      t.check("📡 the phone open (paused): no glow underneath", !(await g(`${D}.FX.radar.on`)));
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(4);
      await model("k7pro");
      t.check("📡 back to a 7 Pro: the glow goes", await t.until(`!document.querySelector("#phoneBtn.pst-radar")`, "📡 glow off", 3000));
      await g(`(() => { const T = ctx.law._dbg && ctx.law._dbg.L && ctx.law._dbg.L.traps; if (T) for (const x of T) x.gone = true; return true; })()`);
    });

    // ════ #13 every model on a phone, upright + sideways ════
    await step("every model fits", async () => {
      await g(`(${D}.SV.cases = ["none", "pink", "glitter"], ${D}.SV.case = "glitter", true)`);
      for (const [vp, tag] of [[UP, "upright"], [SIDE, "sideways"]]) {
        await t.page.setViewportSize(vp); await t.frames(10);
        for (const m of ["mini", "k7", "k7pro", "k7max"]) {
          await model(m);
          for (const app of [null, "lapmap"]) {
            await openP(t, app);
            await t.until(`(() => { const c = document.querySelector("#screenCard.lphone .lp-scr"); if (!c) return false; const r = c.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1; })()`, `#13 ${tag} ${m}: the handset slides in`, 3000);
            const f = await t.L(FIT);
            const look = await t.L(`(() => { const c = document.querySelector(".card.lphone"); return c ? c.dataset.pmodel + " " + [...c.classList].filter(x => x.startsWith("pst-")).join(" ") : ""; })()`);
            t.check(`#13 ${tag} · ${m} · ${app || "home"}: fits (inside the screen, ≥ 40 px, nothing clipped)`, f.open && f.inVp && !f.bad.length && look.startsWith(m), JSON.stringify({ bad: f.bad.slice(0, 4), inVp: f.inVp, look }));
            if (app === null && (m === "mini" || m === "k7max")) await t.shot(`${tag}-${m}`);
          }
        }
      }
      await g(`(ctx.phone.closePhone(), true)`); await t.page.setViewportSize(UP); await t.frames(10);
    });

    // ════ #22 her case on the 3D phone in her hand ════
    await step("3D phone case", async () => {
      const tint = `(() => { let hex = null, found = false; const h = ctx.car.anchors && ctx.car.anchors.head; if (!h) return { err: "no head" };
        h.traverse(m => { if (m.isMesh && m.userData.baseMat && m.userData.baseMat.name === "PhoneCase") { found = true; hex = m.material === m.userData.baseMat ? "base" : "#" + m.material.color.getHexString(); } }); return { found, hex }; })()`;
      await g(`(${D}.SV.cases = ["none", "mint"], ${D}.SV.case = "mint", true)`);
      await g(`(ctx.phone.prop(true, "hold"), true)`); await t.frames(30);
      await g(`(ctx.phone.prop(true, "hold"), true)`); await t.frames(4);
      const a = await g(tint);
      t.check("#22 the phone in her hand wears her Mint case", a.found && a.hex === "#4db6ac", JSON.stringify(a));
      await g(`(${D}.SV.case = "none", ctx.phone.prop(false), ctx.phone.prop(true, "hold"), true)`); await t.frames(4);
      const b = await g(tint);
      t.check("#22 no case → the phone's own colour", b.found && b.hex === "base", JSON.stringify(b));
      await g(`(ctx.phone.prop(false), true)`);
    });

    // ════ into Midwood ════
    await setDate("2026-11-24T12:00");              // a Tuesday at noon: open
    await g(`(ctx.town.load("midwood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 90000)) return;
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood" && __lulu3d.ctx.storefronts.fronts().length > 0`, "into Midwood", 30000)) return;
    const onFoot = async () => {
      if (await st() !== "footRun" || !await g(`!!(ctx.foot.active && ctx.foot.debug.F)`)) {
        if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
        await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
        await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
      }
    };
    await onFoot();
    await g(`(ctx.law.hold(9999), ctx.traffic && ctx.traffic.config && (ctx.traffic.config.enabled = false), true)`);
    if (!await t.until(`!!__lulu3d.ctx.phonestore.debug.FS.f`, "the front is claimed", 8000)) return;
    const front = await g(`(() => { const f = ${D}.frontHere(); return { id: f.id, door: f.door, nx: f.nx, nz: f.nz }; })()`);
    const toDoor = () => g(`(() => { const F = ctx.foot.debug.F, f = ${JSON.stringify(front)}; F.pos.set(f.door.x + f.nx * 1.2, 0.05, f.door.z + f.nz * 1.2); F.lulu.obj.position.copy(F.pos); F.vel.set(0, 0, 0); return true; })()`);
    const inside = () => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "phonestore"`, "inside Kumquat", 60000);
    const leave = async () => {
      await g(`(window.__interiors && __interiors.room && __interiors.room.leave(), true)`);
      // (✕ only for a line that waits, and "Leave" by its own words: blind presses at the door walked her back in, or answered "Stay a bit")
      for (let i = 0; i < 40 && await st() !== "footRun"; i++) {
        const d = await t.L(`(() => { if (!__lulu3d.ctx.dialogOpen) return ""; const o = [...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent); if (!o.length) return "line"; const b = o.find(b => /Leave/.test(b.textContent)); if (b) b.click(); return "asked"; })()`);
        if (d === "line") await t.tap(0); else await t.frames(3);
      }
      return t.until(`__lulu3d.state === "footRun"`, "back out", 30000);
    };
    // (the controller's focus: the dialog's option first, then the open card — in THAT order, not the page's)
    const foc = () => t.L(`(() => { for (const q of ["#dialog .opt.focus", ".shops-card .focus", "#screenCard .focus"]) { const f = document.querySelector(q); if (f && f.offsetParent !== null) return f.textContent.replace(/\\s+/g, " ").trim(); } return ""; })()`);
    const knock = () => g(`(${D}.FS.force = null, ctx.storefronts.debug.act(${JSON.stringify(front.id)}))`);   // the REAL ✋ (storefronts' own door)

    // ════ #15 the party Map ════
    await step("party map", async () => {
      await model("k7pro");
      const r = await t.L(`Promise.all([import("./js/features/together/map.js")]).then(([M]) => {
        const el = document.createElement("div"); el.style.width = "300px"; document.body.appendChild(el);
        const C = __lulu3d.ctx, D = C.phonestore.debug; D.FX.drawn.cams = -1; D.FX.drawn.cops = -1;
        const api = { refresh() {}, close() {}, toast() {}, focus() {}, back() {}, open() {} };
        let err = "";
        try { M.render(el, api, { dest: () => "", setDest() {}, pointersOn: () => true, setPointers() {} }); } catch (e) { err = String(e); }
        const out = { err, cams: D.FX.drawn.cams, cops: D.FX.drawn.cops, inTown: C.cameras.cams.filter(c => c.town === "midwood").length, canvas: !!el.querySelector("canvas") };
        el.remove(); return out; })`);
      t.check("#15 the party Map draws her phone's layers too (cameras + cops)", !r.err && r.canvas && r.cams === r.inTown && r.cops >= 0, JSON.stringify(r));
    });

    // ════ #9 mid-chase at the door ════
    await step("mid-chase", async () => {
      await toDoor(); await t.frames(3);
      const desc = await g(`(() => { const d = Object.getOwnPropertyDescriptor(ctx.law, "chasing"); window.__pstChase = d; Object.defineProperty(ctx.law, "chasing", { get: () => true, configurable: true }); return !!d; })()`);
      const r = await knock();
      await t.frames(20);
      t.check("#9 mid-chase: the door refuses — she stays outside", r === true && await st() === "footRun", String(r));
      await g(`(() => { const d = window.__pstChase; if (d) Object.defineProperty(ctx.law, "chasing", d); else delete ctx.law.chasing; return true; })()`);
      t.check("(the chase is over again)", !(await g(`ctx.law.chasing`)), String(desc));
    });

    // ════ #10 Shabbos ════
    await step("shabbos", async () => {
      await toDoor();
      await setDate("2026-11-28T12:00");           // Saturday noon
      await knock(); await t.frames(20);
      t.check("#10 Shabbos: closed — the door rattles, she stays outside", await st() === "footRun");
      t.check("#10 …the label says closed", /CLOSED/.test(await g(`ctx.storefronts.debug.label(${JSON.stringify(front.id)})`)));
      await setDate("2026-11-28T21:00");           // Saturday night: open
      await knock();
      t.check("#10 Saturday night: open again — she walks in", await inside());
      await leave();
      await setDate("2026-11-24T12:00");
    });

    // ════ #4 #5 #3 #8 paying ════
    await step("paying", async () => {
      await g(`(ctx.bank.debug.reset(), ctx.bank.openAccount(), true)`);
      await setCoins(2100);
      await g(`ctx.bank.deposit(2000)`);
      await setCoins(100);
      await g(`(ctx.bank.setPayWith("debit"), ${D}.SV.model = "mini", ${D}.SV.owned = ["mini"], true)`);
      const b0 = await g(`ctx.bank.balance`);
      const r1 = await g(`ctx.phonestore.buy("k7")`);
      const c1 = await coins(), b1 = await g(`ctx.bank.balance`);
      t.check("#4 pocket 100 + debit: the 7 (300) is paid — the pocket to 0, the account 200 less, never below 0", r1.ok && c1 === 0 && b0 - b1 === 200, JSON.stringify({ r1, c1, b0, b1 }));
      // a frozen credit card
      await g(`(() => { const B = ctx.bank.debug.S.book; B.cards.plain = { id: "plain", limit: 5000, bal: 0, borrowed: 0, extra: 0, pts: 0, held: 0, opened: 0, annualAt: 0, stmtBal: 0, paidSince: 0 }; B.missed = 2; ctx.bank.setPayWith("plain"); return true; })()`);
      const cb0 = await g(`ctx.bank.debug.S.book.cards.plain.bal`), bb0 = await g(`ctx.bank.balance`);
      const r2 = await g(`ctx.phonestore.buy("k7pro")`);
      const cb1 = await g(`ctx.bank.debug.S.book.cards.plain.bal`), bb1 = await g(`ctx.bank.balance`);
      t.check("#5 a FROZEN card isn't charged: the debit account pays the 710", r2.ok && cb1 === cb0 && bb0 - bb1 === 710 && await coins() === 0, JSON.stringify({ r2, cb0, cb1, bb0, bb1 }));
      await g(`(ctx.bank.debug.S.book.missed = 0, delete ctx.bank.debug.S.book.cards.plain, ctx.bank.setPayWith("cash"), true)`);
      // can't afford at all (cash only, 5 coins)
      await setCoins(5);
      await toDoor(); await knock();
      if (!await inside()) return;
      await t.frames(30);
      await g(`(${D}.phonesCard(window.__interiors.room), true)`); await t.frames(8);
      const tiles = await t.L(`[...document.querySelectorAll(".shops-card .dp-opt")].map(b => ({ t: b.textContent.replace(/\\s+/g, " ").slice(0, 240), poor: b.classList.contains("poor") }))`);
      const maxT = tiles.find(x => /Max Ultra/.test(x.t)), mine = tiles.find(x => /^\s*7 Pro(?! Max)/.test(x.t));
      t.check("#3 can't afford: the Pro Max tile is greyed", !!maxT && maxT.poor, JSON.stringify(tiles));
      const c5 = await coins(), r3 = await g(`ctx.phonestore.buy("k7max")`);
      t.check("#3 …and buying it changes nothing", !r3.ok && await coins() === c5 && await g(`ctx.phonestore.model().id`) === "k7pro", JSON.stringify(r3));
      t.check("#8 the phone in her hand says so", !!mine && /In your hand/.test(mine.t), JSON.stringify(tiles));
      const r4 = await g(`ctx.phonestore.buy("k7pro")`);
      t.check("#8 …and isn't sold to her again", !r4.ok && r4.why === "owned" && await coins() === c5, JSON.stringify(r4));
      // #13 the store's cards fit a phone held upright AND sideways (the drawn phones once covered the case names sideways):
      // every tile's picture sits above its name, inside the tile, and the card stays on screen
      const cardFit = `(() => { const c = document.querySelector(".shops-card"); if (!c || c.offsetParent === null) return { open: false }; const bad = [];
        for (const o of c.querySelectorAll(".dp-opt")) { const r = o.getBoundingClientRect(), i = o.querySelector("i"), b = o.querySelector("b"); if (!i || !b) continue;
          const ir = (i.querySelector("svg") || i).getBoundingClientRect(), br = b.getBoundingClientRect();   // (the drawn phone itself: it can spill out of its <i>)
          if (ir.bottom > br.top + 1 || ir.top < r.top - 1 || br.bottom > r.bottom + 1 || ir.left < r.left - 1 || ir.right > r.right + 1) bad.push(o.dataset.opt);
          const em = o.querySelector("em"), e = em && em.getBoundingClientRect(); if (e && e.width && (e.left < r.left - 1 || e.right > r.right + 1 || e.bottom > r.bottom + 1)) bad.push(o.dataset.opt + " price"); }
        const cr = c.getBoundingClientRect(); return { open: true, bad, n: c.querySelectorAll(".dp-opt").length, onScreen: cr.top >= -1 && cr.bottom <= innerHeight + 1 }; })()`;
      const closeIt = () => t.L(`import("./js/features/shops/card.js").then(m => (m.closeCard(), true))`);
      for (const [vn, vp] of [["upright", UP], ["sideways", SIDE]]) {
        await t.page.setViewportSize(vp); await t.frames(10);
        for (const card of ["phonesCard", "casesCard"]) {
          await closeIt(); await t.frames(6);
          await g(`(${D}.${card}(window.__interiors.room), true)`); await t.frames(10);
          const f = await t.L(cardFit), what = card === "phonesCard" ? "phones" : "cases";
          t.check(`#13 the ${what} card fits ${vn}: every picture above its name, inside its tile, the card on screen`, f.open && f.n >= 4 && !f.bad.length && f.onScreen, JSON.stringify(f));
          await t.shot(`card-${what}-${vn}`);
        }
      }
      await closeIt(); await t.page.setViewportSize(UP); await t.frames(10);
      await g(`(${D}.phonesCard(window.__interiors.room), true)`); await t.frames(8);
      // #12 the phone in the store
      t.check("#12 the 📱 won't open over the phones card", !(await g(`ctx.phone.openPhone()`)));
      await t.L(`import("./js/features/shops/card.js").then(m => (m.closeCard(), true))`); await t.frames(10);
      t.check("#12 …and opens in the room once the card is closed", await g(`ctx.phone.openPhone()`));
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(6);
      await leave();
      await setCoins(1000);
    });

    // ════ #21 a controller only ════
    await step("pad", async () => {
      await g(`(${D}.SV.model = "mini", ${D}.SV.owned = ["mini"], true)`);
      await toDoor(); await t.frames(4);
      const lab = await g(`(() => { const p = ctx.foot.debug.interactables(); return p ? p.label : null; })()`);
      t.check("#21 at the door the ✋ says KUMQUAT", /KUMQUAT/.test(String(lab)), String(lab));
      await t.tap(0);
      if (!await inside()) return;
      await t.frames(40);
      // stand at Dovi's hotspot, ✋ with ✕/A
      await t.L(`(() => { const R = __interiors.room, h = R.hots.find(x => x.id === "maven"); R.lulu.obj.position.set(h.x, 0, h.z + 0.6); R.updateCamera(0, true); return true; })()`);
      await t.frames(6);
      await t.tap(0);
      const asked = await t.until(`!!document.querySelector("#dialog .opt")`, "#21 Dovi asks (a menu)", 6000);
      const opts = await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent).map(b => b.textContent)`);
      t.check("#21 Dovi ASKS what she needs: a phone / a case / hi / not now", asked && opts.some(o => /new phone/.test(o)) && opts.some(o => /case/.test(o)), JSON.stringify(opts));
      // move the focus to "A new phone" with the D-pad, ✕
      if (!await t.until(`!!document.querySelector("#dialog .opt.focus")`, "#21 the options take the focus", 4000)) { await t.tap(0); await t.until(`!!document.querySelector("#dialog .opt.focus")`, "#21 …after ✕", 4000); }
      const trace = [];
      for (let i = 0; i < 6; i++) { const f = await foc(); trace.push(f.slice(0, 24)); if (/new phone/.test(f)) break; await t.tap(13); }
      t.check("#21 the D-pad reaches 'A new phone'", /new phone/.test(trace[trace.length - 1]), JSON.stringify(trace));
      await t.frames(8);      // (a press in the first 0.22 s of a question doesn't answer it, on purpose: dialog.js › fresh)
      await t.tap(0);
      const card = await t.until(`!!document.querySelector(".shops-card .dp-opt")`, "#21 the phones card", 6000);
      t.check("#21 ✕ on 'A new phone' → the phones card", card);
      await t.shot("pad-card");
      // walk the focus to the Kumquat 7 tile and buy it with ✕ (✕ twice: the card asks once)
      const focOpt = () => t.L(`(() => { const f = document.querySelector(".shops-card .dp-opt.focus"); return f ? f.dataset.opt : ""; })()`);
      const walk = [];
      for (let i = 0; i < 8; i++) { const o = await focOpt(); walk.push(o); if (o === "k7") break; await t.tap(15); }
      t.check("#21 the D-pad walks the tiles to the Kumquat 7", walk[walk.length - 1] === "k7", JSON.stringify(walk));
      const c0 = await coins();
      await t.tap(0); await t.frames(6);
      if (await g(`ctx.phonestore.model().id`) !== "k7") { await t.tap(0); await t.frames(6); }
      t.check("#21 bought with the pad: the Kumquat 7, 300 coins", await g(`ctx.phonestore.model().id`) === "k7" && c0 - await coins() === 300, String(c0));
      await t.tap(1); await t.frames(10);
      t.check("#21 ○ closes the card", await t.until(`!__lulu3d.ctx.dialogOpen && !document.querySelector("#screenCard.shops-card.show, #screen.show #screenCard.shops-card")`, "#21 card closed", 3000) && !(await t.L(`import("./js/hud.js").then(H => H.screenOpen())`)));
      for (let i = 0; i < 4 && await t.L(`!!document.querySelector("#dialog .opt")`); i++) await t.tap(1);
      t.check("#21 …and out by the door", await leave());
    });

    // ════ #17 abroad ════
    await step("abroad", async () => {
      await model("k7pro");
      await g(`(ctx.abroad.debug.setRegion("il"), true)`); await t.frames(4);
      const r = await t.L(`import("./js/features/pins/map.js").then(M => {
        const C = __lulu3d.ctx, L = M.TOWN_LAYERS.find(x => x.id === "phonestore"), cv = document.createElement("canvas"); cv.width = 300; cv.height = 200;
        let err = ""; try { L.draw(cv.getContext("2d"), x => x, z => z, 1, { id: "jerusalem" }); } catch (e) { err = String(e); }
        return { err, cams: C.phonestore.debug.FX.drawn.cams, model: C.phonestore.model().id, live: C.phonestore.live, abroad: !!(C.region && C.region.abroad) }; })`);
      t.check("#17 abroad: her 7 Pro is still her phone", r.model === "k7pro" && r.live && r.abroad, JSON.stringify(r));
      t.check("#17 …a town with no cameras draws none, no error", !r.err && r.cams === 0, JSON.stringify(r));
      await g(`(ctx.abroad.debug.setRegion("us"), true)`);
    });

    // ════ #20 friends ════
    await step("friends", async () => {
      const r = await t.L(`import("./js/features/together/rooms.js").then(M => ({ shared: typeof M.SHARED.phonestore === "function" ? M.SHARED.phonestore() : null }))`);
      t.check("#20 the store is ONE shared room for everyone in Midwood", r.shared === "midwood", JSON.stringify(r));
      const src = await t.L(`Promise.all(["state", "phonefx", "index", "room", "front"].map(f => fetch("./js/features/phonestore/" + f + ".js").then(r => r.text()))).then(a => a.join("\\n"))`);
      t.check("#20 nothing of her phone is sent (no ctx.mp in the feature)", !/ctx\.mp\b|mp\.event|showMine/.test(src));
    });

    // ════ #18 Dina's mode ════
    await step("dina", async () => {
      await model("k7max");
      await g(`(ctx.G.__pstMode = ctx.G.mode, ctx.G.mode = "dina", true)`);
      const r = await g(`({ live: ctx.phonestore.live, hex: ctx.phonestore.caseHex(), cams: ctx.phonestore.can("cams"), radar: ctx.phonestore.can("radar") })`);
      t.check("#18 Dina's mode: the store + every phone feature are off", !r.live && r.hex === null && !r.cams && !r.radar, JSON.stringify(r));
      await t.frames(70);
      t.check("#18 …the front goes back to 'coming soon' (the claim is dropped)", await g(`!${D}.FS.f && ctx.storefronts.stateOf(${JSON.stringify(front.id)}) !== "claimed"`));
      await g(`(ctx.G.mode = ctx.G.__pstMode, delete ctx.G.__pstMode, true)`);
    });
  },
};
