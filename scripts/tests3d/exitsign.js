// 🛣️ The road sign at the top (ci/exitsign — it replaced the pink trip bar): ONE small sign drawn like the real thing.
//   • the open road: a green guide sign — [EXIT 9] MIDWOOD 1.8 mi — loud at a new exit / 1 mi / ½ mi / the ramp (↗),
//     quiet in between; past the ramp the next exit's sign comes up quiet; no second chip (the old .exits-chip is gone)
//   • the DOM is touched only when what it says changes (≤ a few writes while she drives a few hundred metres)
//   • a town: the street-name blade (the street, the town small under it) that fades to almost nothing, back on a new street
//   • JFK: the place's title card ON the sign (banner(…, { sign: true })), then ✈ JFK INTERNATIONAL while she's there
//   • nothing on top of it / under it: hearts, coins, score, ❚❚, 📱, the objective line, the slots — phone upright AND on its
//     side; nothing cut off (the sign fits the screen)
//   SHOTS=1 → 3d/docs/qa/exitsign-*-2026-12-04.png pictures are taken from smoke-shots/3d-exitsign-*.png
module.exports = {
  name: "exitsign",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all&airport=1",
  save2d: { totalCoins: 2000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [], mpName: "Kugel Kid" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    const sign = () => t.L(`(() => { const e = document.getElementById("tripLabel"), top = e.closest(".hud-top"), r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      return { text: e.textContent.trim(), cls: e.className, op: +cs.opacity, shown: !!e.offsetParent && cs.visibility !== "hidden", l: r.left, r: r.right, t: r.top, b: r.bottom, W: innerWidth,
        bg: cs.backgroundColor, emoji: /\\p{Extended_Pictographic}/u.test(e.textContent.replace(/\\u2197/g, ""))      /* (the arrow is drawn; a hidden ↗ is its text) */, svg: e.querySelectorAll(".xs-body svg").length, fits: e.scrollWidth <= e.clientWidth + 1 || e.querySelector(".xs-body").scrollWidth <= e.querySelector(".xs-body").clientWidth + 1 }; })()`);
    const place = async (s, d = 1.75, v = 0) => {
      await g(`(() => { const p = ctx.world.highway.point(${s}, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = ${d};
        ctx.car.vx = Math.sin(p.h) * ${v}; ctx.car.vz = Math.cos(p.h) * ${v}; ctx.car.vF = ${v}; ctx.G.invT = 5; ctx.world.prebuild(${s}); ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      await t.frames(12);         // (the next place is cached for 0.25 s of game time)
    };
    /** Everything on the HUD that the sign must never touch: → the clashes as text. */
    const clashes = () => t.L(`(() => { const S = document.getElementById("tripLabel").getBoundingClientRect(), out = [];
      const vis = e => { for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === "none" || c.visibility === "hidden" || +c.opacity < 0.1 || n.classList.contains("hidden")) return false; } return true; };
      for (const e of document.querySelectorAll("#hud .hud-tl .pill, #pauseBtn, #phoneBtn, #objLine:not(.empty) > *, #slot-left > *, #slot-right > *, #slot-center > *:not(#objLine), #hud .speedo, #stickBase, #touch .pedals .tbtn, #touchExtra button, .room-title, .int-title")) {
        if (!vis(e)) continue; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue;
        const ox = Math.min(r.right, S.right) - Math.max(r.left, S.left), oy = Math.min(r.bottom, S.bottom) - Math.max(r.top, S.top);
        if (ox > 1 && oy > 1) out.push((e.id || String(e.className).split(" ")[0]) + ":" + (e.textContent || "").trim().slice(0, 16).replace(/\\s+/g, " ") + " [" + [r.left, r.top, r.right, r.bottom].map(Math.round) + "] vs sign [" + [S.left, S.top, S.right, S.bottom].map(Math.round) + "] " + document.getElementById("tripLabel").className); }
      return out; })()`);
    const VIEWS = [["portrait", 390, 844], ["landscape", 844, 390]];

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a cruise starts", 180000)) return;
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), true)`);
    if (!await t.until(`__lulu3d.ctx.town.exits.length > 0`, "the towns' exits are planned", 30000)) return;
    const E = await g(`(() => { const e = ctx.town.exits.slice().sort((a, b) => a.s - b.s).find(e => e.s > ctx.car.s + 3200) || ctx.town.exits[0]; return { s: e.s, no: e.no, name: e.name, label: e.label || e.name }; })()`);
    // (the sign uses the name the green boards out there use — Midwood's exit says BROOKLYN — with the town small under it)
    const SAYS = await t.L(`import("./js/hud.js").then(H => { const E = ${JSON.stringify(E)}; return "EXIT " + E.no + " · " + H.signCase(E.label.toUpperCase()) + (E.label.toUpperCase() !== E.name.toUpperCase() ? " · " + E.name : ""); })`);

    t.check("the pink trip bar is gone: no .trip / #tripCar, one sign (#tripLabel.xsign) in the top band", await t.L(`!document.querySelector("#hud .trip, #tripCar, .trip-bar") && document.querySelectorAll("#hud .hud-top > *").length === 1 && !!document.querySelector("#tripLabel.xsign")`));

    // ── the open road ──
    await step("highway", async () => {
      for (const [v, w, h] of VIEWS) {
        await t.page.setViewportSize({ width: w, height: h });
        await place(E.s - 1.6 * 1609);
        const s = await sign();
        const want = new RegExp(`^${SAYS} · 1\\.[56] mi$`);
        t.check(`${v}: the next exit on a green guide sign ("${s.text}")`, want.test(s.text) && /\bhw\b/.test(s.cls) && /rgb\(20, 107, 58\)/.test(s.bg) && s.shown, JSON.stringify(s));
        t.check(`${v}: no emoji on the sign (golden rule 12)`, !s.emoji, s.text);
        t.check(`${v}: the sign fits the screen + its text isn't cut off`, s.l >= 0 && s.r <= s.W && s.fits, JSON.stringify(s));
        const c = await clashes();
        t.check(`${v}: nothing sits on the sign (pills, ❚❚, 📱, the line, the chips, the speedo)`, c.length === 0, c.join(" | "));
        t.check(`${v}: no second "next exit" chip`, await t.L(`!document.querySelector(".exits-chip")`));
        await t.shot(`highway-${v}`);
      }
      await t.page.setViewportSize({ width: 390, height: 844 });
      // loud at first, then quiet after a few seconds on the same stretch
      await place(E.s - 2.2 * 1609);
      await t.frames(8);
      const a = await sign();
      await t.frames(30 * 7);
      const b = await sign();
      t.check("a new exit's sign is loud, then goes quiet (dimmer) after a few seconds", !/quiet/.test(a.cls) && /quiet/.test(b.cls) && b.op > 0.3, a.cls + " → " + b.cls);
      // crossing 1 mi: loud again
      await place(E.s - 0.95 * 1609);
      t.check("at 1 mi it speaks up again", !/quiet/.test((await sign()).cls));
      // the DOM: a write only when what it says changes (0.1 mi steps)
      await place(E.s - 1.3 * 1609, 1.75, 0);
      await t.L(`(() => { window.__signM = 0; const o = new MutationObserver(m => { window.__signM += m.length; }); o.observe(document.getElementById("tripLabel"), { childList: true, subtree: true, characterData: true }); window.__signO = o; return 0; })()`);
      for (let i = 1; i <= 12; i++) { await g(`(() => { const s = ${E.s - 1.3 * 1609} + ${i * 12}, p = ctx.world.highway.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; return true; })()`); await t.frames(4); }
      const muts = await t.L(`(window.__signO.disconnect(), window.__signM)`);
      t.check(`driving 144 m: the sign's text is rewritten only when the rounded distance changes (${muts} mutation records)`, muts <= 6, String(muts));
    });

    // ── at the ramp ──
    await step("near", async () => {
      for (const [v, w, h] of VIEWS) {
        await t.page.setViewportSize({ width: w, height: h });
        await place(E.s - 1609);
        await place(E.s - 180);
        const s = await sign();
        t.check(`${v}: at the ramp it changes like a real sign: ${SAYS} · ↗ ("${s.text}")`, s.text === SAYS + " · ↗" && s.svg === 1 && !s.emoji && /near/.test(s.cls) && !/quiet/.test(s.cls), JSON.stringify(s));
        const c = await clashes();
        t.check(`${v}: nothing sits on the ramp sign`, c.length === 0, c.join(" | "));
        await t.shot(`near-${v}`);
      }
      await t.page.setViewportSize({ width: 390, height: 844 });
      await place(E.s + 120);
      const s = await sign();
      t.check(`past the ramp: the next place's sign comes up quiet ("${s.text}")`, /quiet/.test(s.cls) && !s.text.includes("↗") && !new RegExp(`EXIT ${E.no} ·`).test(s.text), s.text + " " + s.cls);
    });

    // ── a rest area ahead: the blue services sign ──
    await step("rest", async () => {
      const R = await g(`(ctx.exits && ctx.exits.rests || []).map(r => r.s).sort((a, b) => a - b).find(s => s > ctx.car.s) || null`);
      if (R == null) { t.check("(no rest area planned this run — skipped)", true); return; }
      await place(R - 900);
      const s = await sign();
      t.check(`a rest area ahead is the blue services sign ("${s.text}")`, /REST AREA/i.test(s.text) && /\brest\b/.test(s.cls) && s.svg === 1 && !s.emoji && /rgb\(27, 79, 156\)/.test(s.bg), JSON.stringify(s));
      await t.shot("rest-portrait");
    });

    // ── a town: the street blade ──
    await step("town", async () => {
      await g(`(L3.state !== "playing" ? L3.setState("playing") : 0, ctx.town.load("midwood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models load", 120000);
      await g(`(L3.state !== "playing" ? L3.setState("playing") : 0, ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "in Midwood", 60000)) return;
      // the WELCOME card lands on the sign (not a second card under it)
      await t.frames(6);
      const w = await sign();
      t.check(`the town's welcome is the sign's own card ("${w.text.slice(0, 40)}"), no banner under it`, /\bplace\b/.test(w.cls) && !w.emoji && /WELCOME|MIDWOOD|BROOKLYN/i.test(w.text) && await t.L(`document.getElementById("banner").classList.contains("hidden") || !/WELCOME/i.test(document.getElementById("banner").textContent)`), w.text + " " + w.cls);
      await t.frames(30 * 4);
      for (const [v, wd, h] of VIEWS) {
        await t.page.setViewportSize({ width: wd, height: h });
        await t.frames(10);      // (hud.js › fitHud re-lays out the top band every 0.2 s of game time: 6 frames after a rotation)
        const s = await sign();
        t.check(`${v}: a street-name blade: the street, MIDWOOD small under it ("${s.text}")`, /\bblade\b/.test(s.cls) && / · MIDWOOD$/.test(s.text), s.text + " " + s.cls);
        const c = await clashes();
        t.check(`${v}: nothing sits on the blade`, c.length === 0, c.join(" | "));
        await t.shot(`town-${v}`);
      }
      await t.page.setViewportSize({ width: 390, height: 844 });
      await t.frames(30 * 5);
      const q = await sign();
      t.check(`after a few seconds on one street the blade fades to almost nothing (opacity ${q.op})`, /quiet/.test(q.cls) && q.op < 0.3, q.cls);
      await g(`ctx.town.leave("reset")`);
      await t.until(`!__lulu3d.ctx.town.active && __lulu3d.state === "playing"`, "back on the highway", 30000);
      await t.frames(8);
      t.check("back on the highway: a guide sign again", /\b(hw|rest|place)\b/.test((await sign()).cls));
    });

    // ── JFK ──
    await step("jfk", async () => {
      if (!t.check("the airport is on (?airport=1)", await g(`!!ctx.airport.on`))) return;
      await g(`ctx.airport.planned || ctx.airport.debug.ahead(2600)`);       // (planned by the run's search, or 2.6 km ahead now)
      if (!await t.until(`!!__lulu3d.ctx.airport.planned`, "the airport planned", 60000)) return;
      const A = await g(`ctx.airport.planned`);
      // (a town's exit can sit between: step closer until JFK is the NEXT exit — the sign always names the nearest one)
      let s0 = null;
      for (const mi of [1.2, 0.9, 0.6, 0.4]) {
        await place(A.s - mi * 1609);
        s0 = await sign();
        if (/JFK/.test(s0.text)) break;
      }
      t.check(`JFK ahead: EXIT ${A.no} · JFK + the drawn plane on the guide sign ("${s0.text}")`, new RegExp(`EXIT ${A.no} · JFK`).test(s0.text) && s0.svg === 1 && !s0.emoji, s0.text);
      await place(A.s - 250);
      await g(`ctx.airport.debug.buildNow()`);
      if (!await t.until(`!!__lulu3d.ctx.airport.at(0, 200)`, "the landside built", 90000)) return;
      await g(`(() => { const p = ctx.airport.debug.world(-62, 150), h = ctx.airport.debug.G().F.yaw(1, 0); const n = ctx.world.highway.nearest(p.x, p.z, ctx.car.s, {}); ctx.car.place(p.x, p.z, h); ctx.car.s = n.s; ctx.car.d = n.d; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.cam.snap(); return true; })()`);
      if (!await t.until(`__lulu3d.ctx.airport.inside`, "on the landside", 20000)) return;
      await t.frames(6);
      const c1 = await sign();
      t.check(`arriving: "✈ JFK International · Terminal 4½" is the sign's own card ("${c1.text.slice(0, 50)}"), no banner`, /\bplace\b/.test(c1.cls) && /JFK/i.test(c1.text) && !c1.emoji && c1.svg === 1 && await t.L(`document.getElementById("banner").classList.contains("hidden") || !/JFK/.test(document.getElementById("banner").textContent)`), c1.text + " " + c1.cls);
      for (const [v, w, h] of VIEWS) {
        await t.page.setViewportSize({ width: w, height: h });
        await t.frames(10);      // (hud.js › fitHud re-lays out the top band every 0.2 s of game time: 6 frames after a rotation)
        const s = await sign();
        t.check(`${v}: JFK's sign fits (${Math.round(s.l)}–${Math.round(s.r)} of ${s.W})`, s.l >= 0 && s.r <= s.W, JSON.stringify(s));
        const c = await clashes();
        t.check(`${v}: nothing sits on JFK's sign`, c.length === 0, c.join(" | "));
        await t.shot(`jfk-${v}`);
      }
      await t.page.setViewportSize({ width: 390, height: 844 });
      await t.frames(30 * 4);
      const s = await sign();
      t.check(`while she's there: JFK International · Terminal 4½ + the drawn plane, green ("${s.text}")`, /JFK International/.test(s.text) && s.svg === 1 && !s.emoji && /\bplace\b/.test(s.cls), s.text + " " + s.cls);
      // a trip's own line on a small phone sideways: whole, on two lines if it must ("BUBBE'S HOUSE · GOOD S…")
      await t.page.setViewportSize({ width: 568, height: 320 }); await t.frames(6);
      const cut = await t.L(`import("./js/hud.js").then(H => ["🏡 BUBBE'S HOUSE · GOOD SHABBOS!", "🏁 PARTY RACE · 2.4 km to the flag"].map(n => { H.placeSign("", -1); H.setSign({ kind: "route", name: n, frac: 0.3, loud: 0 }, 0); const e = document.querySelector("#tripLabel.route .xs-name"); return e ? e.scrollWidth - e.clientWidth : "no sign"; }))`);
      t.check("568×320: a trip's line on the sign isn't cut off", cut.every(n => n === 0), JSON.stringify(cut));
      // a town's welcome: its joke whole, sideways too ("the beach is that way → (everything is that …")
      const small = await t.L(`Promise.all([import("./js/hud.js"), import("./js/features/town/towns/telaviv-lines.js"), import("./js/features/town/towns/manhattan-lines.js"), import("./js/features/town/towns/deadsea-lines.js")]).then(([H, ...T]) => T.map(m => { const W = m.SIGNS.welcome; H.placeSign("<b>" + W[0] + "</b><small>" + W.slice(1).join(" · ") + "</small>", 2000); H.setSign({ kind: "hw", name: "x" }, 0); const e = document.querySelector("#tripLabel .xs-main small"), r = e && e.getBoundingClientRect(); return e ? [e.scrollWidth - e.clientWidth, getComputedStyle(e).whiteSpace] : null; }))`);
      t.check("568×320: a town's welcome isn't cut off either", small.every(q => q && q[0] <= 0 && q[1] !== "nowrap"), JSON.stringify(small));
    });
  },
};
