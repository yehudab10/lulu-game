// 🔍 The logic sweep, part 2 (ci/sweep-logic2, 3d/docs/sweeps/sweep-logic2.md): state, dead ends, two things at once.
//   1. one clock: in a Cruise day the sky runs its own 9-minute day (the 📱's clock + the households follow it) — a
//      shopfront's hours, the car-care row and the school-zone cameras follow THAT hour, not the device's (a shop said
//      "CLOSED · opens 7 am" under the noon sun; a school camera flashed under the stars)
const Q = "&enable=town,world,foot,atmos,cameras";

module.exports = {
  name: "sweeplogic2",
  query: Q,
  save2d: { totalCoins: 500, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const setDate = iso => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(iso)}), true))`);
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);

    // ════ 1. one clock ════
    await step("one clock", async () => {
      await g(`(ctx.atmos.debug.freeze(true), true)`);
      // a shop open 7 am – 7 pm Sun–Thu, 7 am – 1 pm on Fridays
      const probe = (iso, sky) => t.L(`Promise.all([import("./js/features/storefronts/hours.js"), import("./js/features/seasons/calendar.js"), import("./js/features/cameras/index.js")]).then(([h, c, cam]) => {
        c.setDate(${JSON.stringify(iso)}); __lulu3d.ctx.atmos.debug.time(${JSON.stringify(sky)});
        return new Promise(r => requestAnimationFrame(() => r())).then(() => {
          const A = __lulu3d.ctx.atmos, hrs = (7.3 + A.clock * 24) % 24;
          return { mode: A.info().mode, phone: Math.floor(hrs), open: h.openAt("0-4 7-19; 5 7-13"), next: h.nextOpen("0-4 7-19; 5 7-13"), school: cam.schoolHours() };
        });
      })`);
      await t.frames(3);
      const nightAt10 = await probe("2026-11-24T10:00", "night");
      t.check("one clock: Tuesday 10 am on the device, NIGHT in the sky (the 📱 says ~midnight) → a 7–7 shop is CLOSED", nightAt10.mode === "cruise" && nightAt10.phone <= 1 && nightAt10.open === false, JSON.stringify(nightAt10));
      t.check("one clock: …and its door says it opens at 7 (this game day — not \"tomorrow\" / another weekday)", /^opens 7 am$/.test(nightAt10.next), JSON.stringify(nightAt10));
      t.check("one clock: …and no school-zone camera at night", nightAt10.school === false, JSON.stringify(nightAt10));
      const noonAt3 = await probe("2026-11-24T03:00", "noon");
      t.check("one clock: Tuesday 3 am on the device, NOON in the sky → the shop is OPEN and the school zone is on", noonAt3.open === true && noonAt3.school === true, JSON.stringify(noonAt3));
      // a Friday afternoon (game) — closed after 1 pm; the next opening is this (real) Friday's next game morning
      const fri = await probe("2026-11-27T10:00", "golden");
      t.check("one clock: a Friday's golden hour (~5 pm in the sky): a Fri 7–1 shop is closed, opens again at 7 (the same real day)", fri.open === false && fri.next === "opens 7 am", JSON.stringify(fri));
      await setDate(null);
      await g(`(ctx.atmos.debug.freeze(false), true)`);
    });

    // ════ 2. pausing in the middle of a question (a controller / keys) ════
    // ☰ Options used to ADVANCE the question (it's "start" too) — picking the highlighted answer ("Yes, buy it");
    // and once paused (the tab went to the background), ✕ / Enter went to the question behind the pause card.
    await step("pause mid-question", async () => {
      if (await g(`__lulu3d.state`) !== "playing") { await g(`(ctx.foot && ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), true)`); await t.frames(4); }
      const ask = () => t.L(`import("./js/core/dialog.js").then(m => { window.__pick = null; m.choose("Sal", "Buy the paint job for 200?", ["Yes, buy it", "Not now"]).then(i => { window.__pick = i; }); return true; })`);
      await ask();
      await t.frames(40);                       // (the line types out)
      await t.tap(9);                           // ☰ Options
      await t.frames(4);
      const a = await g(`({ pick: window.__pick, paused: ctx.paused, open: ctx.dialogOpen })`);
      t.check("pause mid-question: ☰ pauses — it doesn't pick the highlighted answer", a.pick === null && a.paused === true && a.open === true, JSON.stringify(a));
      await t.tap(0);                           // ✕ on the pause card (its first button: Resume)
      await t.frames(6);
      const b = await g(`({ pick: window.__pick, paused: ctx.paused, open: ctx.dialogOpen })`);
      t.check("pause mid-question: ✕ on the pause card works the PAUSE card (Resume), not the question behind it", b.pick === null && b.paused === false && b.open === true, JSON.stringify(b));
      await t.tap(0); await t.frames(4);
      const c = await g(`({ pick: window.__pick, open: ctx.dialogOpen })`);
      t.check("pause mid-question: back in the game, the question is still there and answers as before", c.pick === 0 && c.open === false, JSON.stringify(c));
      // the tab went to the background mid-question (app.js pauses) → back, ✕ = Resume, not the question's answer
      await ask(); await t.frames(40);
      await t.L(`import("./js/core/screens.js").then(m => (m.pause(), true))`); await t.frames(2);
      await t.tap(0); await t.frames(6);
      const d = await g(`({ pick: window.__pick, paused: ctx.paused, open: ctx.dialogOpen })`);
      t.check("pause mid-question (a background tab): ✕ resumes the game; the question is still waiting", d.pick === null && d.paused === false && d.open === true, JSON.stringify(d));
      await t.tap(0); await t.frames(4);
      // paused mid-question → ⌂ Title / ↺ Restart: the question doesn't come along (it ate the title's ✕ — a dead end)
      for (const how of ["title", "restart"]) {
        await ask(); await t.frames(40);
        await t.L(`import("./js/core/screens.js").then(m => (m.pause(), true))`); await t.frames(2);
        await g(`(document.getElementById(${JSON.stringify(how)}).click(), true)`);
        await t.frames(30);
        const e = await g(`({ open: ctx.dialogOpen, pick: window.__pick, state: __lulu3d.state })`);
        t.check(`pause mid-question → ${how === "title" ? "⌂ Title screen" : "↺ Restart"}: the question is gone (answered "closed")`, e.open === false && e.pick === -1, JSON.stringify(e));
        // …and whoever was talking doesn't go on over the title's buttons, or on her porch in the new run
        if (how === "title") {
          await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000); await t.frames(10);
          await t.L(`import("./js/core/dialog.js").then(m => { window.__on = 0; (async () => { await m.say("Mr. Koppel", "One."); __on++; await m.say("Mr. Koppel", "Two."); __on++; await m.choose("Mr. Koppel", "Nu?", ["Pay him", "Not now"]); __on++; })(); return 1; })`); await t.frames(20);
          await t.L(`import("./js/core/screens.js").then(m => (m.pause(), true))`); await t.frames(2); await g(`(document.getElementById("title").click(), true)`); await t.frames(30);
          t.check(`pause in the middle of a talk → the title screen: it ends there, nobody goes on talking`, await g(`!ctx.dialogOpen && window.__on === 3`), await g(`JSON.stringify([ctx.dialogOpen, window.__on, __lulu3d.state])`));
        }
        if (how === "title") { await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000); }
        if (await g(`__lulu3d.state`) === "footRun") { await g(`(ctx.foot.end("test"), true)`); await t.frames(6); }
        if (await g(`__lulu3d.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
      }
      // …somebody cuts a story off: the one who cut in keeps the floor (the story's next line used to open over a cop's in the middle of an arrest, and the cop's was lost)
      await t.L(`import("./js/core/dialog.js").then(m => { window.__story = []; window.__cop = null; (async () => { for (const w of ["One", "Two", "Three"]) __story.push(await m.say("A", w)); __story.push("end"); })(); setTimeout(() => { m.say("Officer", "Hands!").then(i => { window.__cop = i; }); }, 200); return true; })`); await t.frames(30);
      const cut = await t.L(`({ story: window.__story, cop: window.__cop, says: (document.querySelector("#dialog") || {}).textContent || "" })`); t.check("a story that's cut off is over: the officer still has the floor", cut.story.join() === "-1,-1,-1,end" && cut.cop === null && /Hands/.test(cut.says), JSON.stringify(cut).slice(0, 200)); await t.L(`import("./js/core/dialog.js").then(m => (m.closeDialog(), true))`);
      // …nor the rest of what somebody was telling her: a story's next lines opened on the title and went on in the next run (Mendy in Lakewood)
      await t.L(`import("./js/core/dialog.js").then(m => { window.__story = []; (async () => { for (const w of ["One", "Two", "Three"]) __story.push(await m.say("A", w)); __story.push(await m.choose("A", "Well?", ["Yes", "No"])); __story.push("end"); })(); return true; })`); await t.frames(8);
      await g(`(L3.setState("title"), true)`); await t.frames(60); const st = await t.L(`import("./js/core/dialog.js").then(m => ({ open: m.isOpen(), story: window.__story }))`);
      t.check("title in the middle of a story: nobody talks on, all of it is answered \"closed\"", !st.open && st.story.join() === "-1,-1,-1,-1,end", JSON.stringify(st));
      await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
      // two features' lines at once: the one replaced answers -1 (closed) — its await used to hang forever
      const sup = await t.L(`import("./js/core/dialog.js").then(async m => { let a = null; m.choose("A", "Pay the meter maid?", ["Yes", "No"]).then(i => { a = i; }); const b = m.say("B", "Hey, Lulu!"); await null; await null; const r = { a, open: m.isOpen() }; m.closeDialog(); await b; return r; })`);
      t.check("two lines at once: the question that got covered answers -1 (closed), never hangs", sup.a === -1 && sup.open === true, JSON.stringify(sup));
    });

    // ════ 3. one activity at a time: the timed things that weren't on the list ════
    // (ctx.engaged() — robberies, snatchers, cameos, the Fixer, job offers, street scenes wait while it says she's busy)
    await step("one activity", async () => {
      const r = await t.L(`import("./js/features/rides/ambulance.js").then(m => { const C = __lulu3d.ctx, R = m.ambDebug.RUN, was = R.phase, out = { free: C.engaged() };
        for (const p of ["pickup", "load", "rush"]) { R.phase = p; out[p] = C.engaged(); }
        R.phase = was;
        const TD = C.shops.debug.dealer.TD, on0 = TD.on; TD.on = true; out.test = C.engaged(); TD.on = on0;
        const CM = C.community.debug.CM, ch0 = CM.chase; CM.chase = { units: [] }; out.shomrim = C.engaged(); CM.chase = ch0;
        out.after = C.engaged();
        const H = C.heist, J = H.debug && H.debug.J;
        if (J) { const p0 = J.plan; J.plan = { town: null, plan: { id: "classic", name: "test", emoji: "💰" }, via: "test", t: 0 }; out.plan = C.engaged(); out.planBusy = H.busy(); J.plan = p0; }
        return out; })`);
      t.check("one activity: a heist only PLANNED (no clock, no way to call it off) doesn't silence the world; heist's own events still wait", r.plan === "" && r.planBusy === true, JSON.stringify(r));
      t.check("one activity: a 🚑 patient run (to the patient, loading, the ER clock) counts — nothing new starts on top", r.free === "" && r.pickup === "ride" && r.load === "ride" && r.rush === "ride", JSON.stringify(r));
      t.check("one activity: Uncle Refael's 60 s test drive counts", r.test === "testdrive", JSON.stringify(r));
      t.check("one activity: the 🔦 Shomrim on her tail (about to call the cops) count", r.shomrim === "shomrim" && r.after === "", JSON.stringify(r));
    });

    // ════ 4. ends put her somewhere sensible ════
    await step("ends", async () => {
      // a hitchhiker in the seat when she's arrested → not still there (with the 2× to come) when she drives out of jail
      const h = await t.L(`Promise.all([import("./js/features/roadevents/passengers.js"), import("./js/core/ctx.js")]).then(([P, C]) => {
        const T = __lulu3d.ctx.THREE, fake = () => ({ obj: new T.Group(), update() {}, kid: false });
        P.seatRider(fake(), { who: "hitchhiker" }); P.seatRider(fake(), { who: "kept", keep: true, bonus: false });
        const before = P.seat.riders.length, t0 = P.seat.t;
        C.emit("state", { from: "playing", to: "lawJail", data: {} });
        const after = P.seat.riders.map(r => r.who), t1 = P.seat.t;
        P.clearRiders();
        return { before, t0, after, t1 };
      })`);
      // riding in a friend's passenger seat: her car rides along at the friend's speed — no speed-camera ticket for it
      const cam = await t.L(`import("./js/features/openworld/ride.js").then(m => { const C = __lulu3d.ctx, D = C.cameras.debug; if (C.state !== "playing") return { skip: C.state };
        const own = D.noTicket(); m.RIDE.uid = "friend-test"; const ride = D.noTicket(); m.RIDE.uid = null;
        const sd = Object.getOwnPropertyDescriptor(C.rides, "siren"); Object.defineProperty(C.rides, "siren", { get: () => true, configurable: true });
        const siren = D.noTicket(); Object.defineProperty(C.rides, "siren", sd);
        return { own, ride, siren }; })`);
      t.check("ends: an ambulance / cop car with its siren on isn't flashed (an emergency vehicle)", cam.siren === "siren", JSON.stringify(cam));
      // the precinct's fines window settles "UNPAID SPEED CAMERA TICKETS" → the tickets are closed too (they stayed owed)
      const fw = await t.L(`import("./js/core/ctx.js").then(m => { const D = __lulu3d.ctx.cameras.debug, S = D.S, w0 = S.warrant, n0 = S.tickets.length;
        S.warrant = true; S.tickets.push({ id: "t-test", stage: "summons", refs: [], unread: true });
        m.emit("law:cleared", { by: "fine" });
        const t = S.tickets.find(x => x.id === "t-test"), out = { warrant: S.warrant, stage: t && t.stage };
        S.tickets.splice(n0); S.warrant = w0; return out; })`);
      t.check("ends: paying the precinct's fines window for the camera tickets closes them (no more owed, no warrant)", fw.warrant === false && fw.stage === "served", JSON.stringify(fw));
      t.check("ends: a passenger in a friend's car isn't flashed for the friend's speeding (her own driving still is)", cam.own === "" && cam.ride === "riding", JSON.stringify(cam));
      t.check("ends: arrested with a hitchhiker in the car → they're gone (and the 2× with them); a job's own rider stays", h.before === 2 && h.t0 > 0 && h.after.join() === "kept" && h.t1 === 0, JSON.stringify(h));
    });

    // ════ 5. names / numbers that disagree: Ima's "Pop into a shop on foot" and the town's shops ════
    await step("ima's list", async () => {
      await setDate("2026-11-24T11:00");
      await g(`(ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
      if (await g(`ctx.foot && ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(6); }
      if (await g(`__lulu3d.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
      await g(`(ctx.town.load("midwood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000)) return;
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.storefronts.fronts().length > 0`, "into midwood", 30000);
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
      const r = await t.L(`import("./js/core/ctx.js").then(m => { const C = __lulu3d.ctx; window.__st = []; m.on("stat", e => { if (e && e.id === "footInteriors") window.__st.push(e.n); });
        const f = C.storefronts.fronts().find(f => C.storefronts.stateOf(f) === "open");
        if (!f) return { none: true };
        const F = C.foot.debug.F; F.pos.set(f.door.x + (f.nx || 0) * 0.8, 0.05, f.door.z + (f.nz || 0) * 0.8); F.phase = "walk";
        return { ok: C.storefronts.enter(f), name: f.name }; })`);
      await t.until(`__lulu3d.state === "interior"`, "into the shop", 30000);
      const n = await g(`window.__st.length`);
      t.check("walking into one of the town's shops counts as a walk inside", r.ok && n >= 1, JSON.stringify(r) + " stats " + n);
      await g(`(window.__interiors && window.__interiors.room && window.__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "back out", 30000);

      // 👉 a game on the street played with one tap (a chant, a clap): the ✋ says TAP, not the last thing it said (DRIVE)
      await g(`(ctx.foot.script({ tap: true, update: () => !window.__tapEnd, abort() { } }), true)`); await t.frames(6);
      t.check("a one-tap game on the street: the ✋ says TAP", /TAP/.test(await t.L(`document.getElementById("tx_foot_hand").textContent`)), await t.L(`document.getElementById("tx_foot_hand").textContent`)); await g(`(window.__tapEnd = true)`); await t.frames(6);
      // 🚨 a rising line over her head starts under the chase panel: "A cop's after you" lay across "COP CHASING" when the camera was close
      await g(`(() => { const P = ctx.foot.debug.F.pos; ctx.foot.debug.startChase({ x: P.x + 25, z: P.z }); return true; })()`); await t.frames(4);
      const vp0 = t.page.viewportSize(); await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(10);
      await t.L(`import("./js/features/foot/bubbles.js").then(m => (m.clearBubbles(), m.floater(__lulu3d.ctx.foot.obj, "RUN", "#FF5252", 2, 4.5), true))`); await t.frames(6);
      const fl = await t.L(`(() => { const a = document.querySelector(".foot-chase"), b = [...document.querySelectorAll(".ffloat")].find(e => /RUN/.test(e.textContent)); return a && b ? { panel: Math.round(a.getBoundingClientRect().bottom), line: Math.round(b.getBoundingClientRect().top), shown: b.style.display !== "none" } : null; })()`);
      t.check("🚨 the line over her head keeps under the chase panel", fl && fl.shown && fl.line >= fl.panel, JSON.stringify(fl));
      // …and never across a news line ("SCORCHING — the street's talking" and "A cop's after you", both red, on each other)
      { await t.L(`import("./js/features/foot/bubbles.js").then(m => { m.clearBubbles(); L3hud = __lulu3d.H; __lulu3d.H.toast("🚨 SCORCHING — the street's talking. Cops are on alert.", "red", { key: "zzhot", dur: 4 }); return true; })`.replace("L3hud = __lulu3d.H; ", "")); await t.frames(8);
        await t.L(`import("./js/features/foot/bubbles.js").then(m => { for (let y = 0.2; y < 4.2; y += 0.1) m.floater(__lulu3d.ctx.foot.obj, "🚓 RUNS after you — RUN! " + y.toFixed(1), "#FF5252", 3, y); return true; })`); await t.frames(5);
        const nw = await t.L(`(() => { const T = [...document.querySelectorAll("#toasts .toast")].map(e => e.getBoundingClientRect()).filter(r => r.height > 0), F = [...document.querySelectorAll(".ffloat")].filter(e => /RUNS/.test(e.textContent) && e.style.display !== "none").map(e => e.getBoundingClientRect()); let hit = 0; for (const a of T) for (const b of F) if (a.left < b.right - 2 && a.right > b.left + 2 && a.top < b.bottom - 2 && a.bottom > b.top + 2) hit++; const q = r => [r.left, r.top, r.right, r.bottom].map(Math.round); return { toasts: T.length, lines: F.length, hit, T: T.map(q) }; })()`);
        t.check("a line over her head never lies on a news line", nw.toasts >= 1 && nw.lines >= 8 && nw.hit === 0, JSON.stringify(nw)); }
      await g(`(() => { const F = ctx.foot.debug.F; if (F.chase) { ctx.scene.remove(F.chase.p.obj); F.chase = null; } return true; })()`); await t.page.setViewportSize(vp0); await t.frames(4);

      // 📞 Phone › Police › turn myself in, in Midwood: arrested HERE (Midwood's precinct, out of its door) — the call used
      // to leave the town first, so she was cuffed on the highway out of nowhere
      await t.L(`import("./js/features/law/rules.js").then(m => (m.addWanted(["JAYWALKING"]), true))`);
      t.check("(setup) a warrant on file", await g(`ctx.law.wanted > 0`));
      await g(`(ctx.community.call("police", "surrender"), true)`);
      for (let k = 0; k < 20 && await g(`__lulu3d.state !== "lawArrest"`); k++) { await t.frames(20); if (await g(`ctx.dialogOpen`)) await t.tap(0); }
      if (await t.until(`__lulu3d.state === "lawArrest"`, "the surrender arrest", 30000)) {
        const at = await g(`({ town: ctx.town.active && ctx.town.id, place: ctx.civic && ctx.civic.names ? ctx.civic.names().police || null : null })`);
        t.check("📞 turning herself in in Midwood: the arrest plays in Midwood (its own precinct), not on the highway", at.town === "midwood", JSON.stringify(at));
        // (📱 upright: the ❚❚ of a long scene lay on "TAKING LULU TO THE STATION"; it stands between the arrest sign and SKIP)
        const vp = t.page.viewportSize(); await t.page.setViewportSize({ width: 390, height: 844 }); await t.L(`import("./js/input.js").then(m => (m.input.device = "touch", true))`);
        if (await t.until(`document.querySelector("#unstuckPause.on") && document.querySelector("#skipBtn.show")`, "the scene's own ❚❚ (upright)", 60000)) {
          const at = await t.L(`(() => { const R = q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }; return { p: R("#unstuckPause"), s: R("#skipBtn"), h: R("#lawUI .law-head") }; })()`);
          t.check("📱 upright: ❚❚ stands between UNDER ARREST and SKIP, above the caption's line", at.p[0] >= at.h[2] && at.p[2] <= at.s[0] && at.p[3] <= 66, JSON.stringify(at));
        }
        await t.page.setViewportSize(vp);
        await g(`(L3.setState("title"), true)`); await t.frames(10);
      }
      await setDate(null);
      await g(`(ctx.atmos.debug.freeze(false), true)`);
    });
  },
};
