// 🚗🔩 ci/impoundfix — the owner played the impound break-in (2026-11-29): "my lemon lime car was at the impound… the car
// wasn't appearing there despite it supposedly being there… there was no visual opening… the guard sees me right away
// and arrests me… transferring me to a car before arresting me". On a PHONE-sized touch screen, at human pace:
//   CAR      every car she can own, impounded by a TOW while she's away (features/cars) or by an arrest, in both towns:
//            it stands in the lot when she walks up (through the fence) — the hotwire depends on it
// (more sections land with batch 1: the panel, a fair guard, the on-foot arrest)
const W = require("../lib/qawatch.js");

const SKINS = ["pink", "purple", "orange", "blue", "green", "red", "gold", "ninja"];
const ONLY = (process.env.IMPFIX_ONLY || "").split(",").filter(Boolean);
const want = k => !ONLY.length || ONLY.includes(k);

module.exports = {
  name: "impoundfix",
  query: "&enable=impound,cars,town,foot,law,places,cityhall,community,phone,world,pins",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  save2d: { totalCoins: 900, cruiseUnlocked: true, ownedSkins: SKINS, selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game, C = "ctx.cars.debug";
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.message || e).slice(0, 240)); }
      await t.L(`import("./js/core/dialog.js").then(m => { if (m.isOpen()) m.closeDialog(); })`); };
    await W.install(t);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 9000);
    await g(`(${C}.S.migrated || ${C}.migrate(), true)`);
    await g(`(ctx.town.load("lakewood"), ctx.town.load("midwood"), ctx.civic.load(), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood") && __lulu3d.ctx.town.loaded("midwood")`, "the towns load", 120000)) return;
    const highway = async () => {
      if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); }
      if (await g(`ctx.town.active`)) { await g(`(ctx.town.leave("reset"), true)`); await t.frames(6); }
      await g(`(() => { const s = (ctx.town.exitOf("lakewood", 0) || 4000) + 1600, p = ctx.world.road.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vx = ctx.car.vz = 0; if ("vF" in ctx.car) ctx.car.vF = 0; L3.setState("playing"); return true; })()`);
      await t.frames(6);
    };
    // drive into a town the way a player does (its own exit), park by the impound lot, walk up to the fence
    const toLot = async town => {
      await g(`ctx.town.warp({ town: "${town}", exitS: ctx.town.exitOf("${town}", 0), quiet: true })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${town}" && !!__lulu3d.ctx.civic.spot("impound")`, `in ${town} (its impound lot stands)`, 30000)) return false;
      await g(`(() => { const sp = ctx.civic.spot("impound"); ctx.car.place(sp.x + sp.nx * 7, sp.z + sp.nz * 7, Math.atan2(-sp.nx, -sp.nz)); ctx.car.vx = ctx.car.vz = 0; const n = ctx.world.road.nearest(ctx.car.pos.x, ctx.car.pos.z, ctx.car.s, {}); ctx.car.s = n.s; ctx.car.d = n.d; return true; })()`);
      await g(`(ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, `${town}: on foot`, 8000);
      await g(`(() => { const sp = ctx.civic.spot("impound"), F = ctx.foot.debug.F; F.pos.x = sp.x + sp.nx * 1.5; F.pos.z = sp.z + sp.nz * 1.5; F.vel.set(0, 0, 0); return true; })()`);
      await t.frames(45);           // (≈ 1.5 s: a human walking up and looking)
      return true;
    };
    // (only car k at the impound: the others home — the lot shows, and a break-in frees, the one car held there)
    const onlyHeld = k => g(`(() => { for (const x of ${JSON.stringify(SKINS)}) if (x !== "${k}" && ctx.cars.where(x) && ctx.cars.where(x).kind === "impound") ctx.cars.leaveAt(x, { kind: "home" }); return true; })()`);
    const carShown = k => g(`(o => { if (!o || !o.parent) return "none"; let col = ""; o.traverse(m => { if (m.isMesh && m.material && m.material.name === "Body") col = "#" + m.material.color.getHexString(); }); return col; })(ctx.civic.impound.car())`);
    const body = k => t.L(`import("./js/car.js").then(m => m.SKINS["${k}"].body.toLowerCase())`);

    // 📍 two cars in two towns' lots: the one fetched, the Map's pin moves on to the other one's town (it stayed at the empty lot)
    await step("two lots", async () => {
      const pinTown = () => g(`((ctx.pins.list().find(p => p.id === "impound") || {}).town || "none")`);
      await highway();
      await g(`(ctx.cars.leaveAt("purple", { kind: "impound", town: "midwood" }), true)`); await t.frames(20);
      t.check("a car held in Midwood: its pin is there", await pinTown() === "midwood", await pinTown());
      await g(`(ctx.cars.leaveAt("orange", { kind: "impound", town: "lakewood" }), ctx.cars.leaveAt("purple", { kind: "home" }), true)`); await t.frames(20);
      t.check("…that one's home, the other is held in Lakewood: the pin is at Lakewood's lot", await pinTown() === "lakewood", await pinTown());
      await g(`(ctx.cars.leaveAt("orange", { kind: "home" }), true)`); await t.frames(20);
      t.check("…nothing held: no pin", await pinTown() === "none", await pinTown());
    });

    const D = "ctx.impound.debug", DU = "__lulu3d.ctx.impound.debug";
    const fs = require("fs"), path = require("path");
    const pic = async label => { if (!process.env.IMPFIX_SHOTS) return; const dir = path.join(__dirname, "..", "..", "3d", "docs", "qa"); fs.mkdirSync(dir, { recursive: true }); await t.page.screenshot({ path: path.join(dir, `impoundfix-${label}.png`) }); };
    const prompt = () => t.L(`(() => { const e = document.querySelector(".prompt"); return e ? e.textContent : ""; })()`);
    const look = (x, z, pitch = 0.3) => g(`(() => { const F = ctx.foot.debug.F; ctx.cam.free.yaw = Math.atan2(${x} - F.pos.x, ${z} - F.pos.z); ctx.cam.free.pitch = ${pitch}; return true; })()`);
    const standAt = (x, z) => g(`(() => { const F = ctx.foot.debug.F; F.peds.length = 0; F.pos.x = ${x}; F.pos.z = ${z}; F.vel.set(0, 0, 0); F.lulu.obj.position.set(F.pos.x, 0, F.pos.z); return true; })()`);

    // ════ CAR: towed while she's away → she drives in → it's behind the fence, in its own paint ════
    if (want("car")) await step("car", async () => {
      for (const town of ["lakewood", "midwood"]) for (const k of (town === "lakewood" ? SKINS.filter(x => x !== "pink") : ["green", "gold"])) {
        await highway();
        await g(`(ctx.cars.leaveAt("${k}", { kind: "impound", town: "${town}", why: "tow" }), true)`);
        if (!await toLot(town)) return;
        const col = await carShown(k), want = await body(k);
        t.check(`${town}: her ${k} car (towed while she was away) stands in the lot — ${col}`, col === want, `${col} vs ${want}`);
        await g(`(ctx.cars.leaveAt("${k}", { kind: "home" }), true)`);
      }
      // an arrest (the walk-out path), the green car she's driving
      await highway();
      await t.L(`import("./js/features/garage/buy.js").then(m => (m.equipSkin("green"), true))`);
      await g(`ctx.town.warp({ town: "lakewood", exitS: ctx.town.exitOf("lakewood", 0), quiet: true })`);
      await t.until(`__lulu3d.ctx.town.active && !!__lulu3d.ctx.civic.spot("impound")`, "arrest: in Lakewood", 30000);
      await g(`(ctx.foot.start("copWalk", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "arrest: on foot", 8000);
      await g(`(ctx.civic.impound.show(true), true)`);
      await t.L(`import("./js/core/ctx.js").then(m => m.emit("places:out", { kind: "law", door: "precinct", town: "lakewood", car: false, here: true }))`);
      await t.frames(30);
      t.check("arrest: her green car is held and stands in the lot", (await carShown("green")) === await body("green") && await g(`(ctx.impound.held || {}).key === "green"`));
    });

    // ════ PANEL: seen from the street, a quiet hint, an animated squeeze in + out, the whole lot in view ════
    if (want("panel")) await step("panel", async () => {
      await highway();
      await g(`(ctx.cars.leaveAt("purple", { kind: "impound", town: "lakewood", why: "tow" }), ${D}.SAVE.breakDay = "", true)`);
      if (!await toLot("lakewood")) return;
      await t.frames(20);
      const P = await g(`(() => { const p = ctx.impound.panel(), sp = ctx.civic.spot("impound"); return { x: p.x, z: p.z, nx: sp.nx, nz: sp.nz }; })()`);
      t.check("the loose panel is built on the fence (bent out, swaying)", await g(`(pn => !!(pn && pn.parent && pn.visible && pn.userData.hinge.rotation.x < -0.2))(${D}.BR.panel)`));
      // from across the pavement, 7 m out, looking at it
      // (the owner's picture: across the pavement, a step to the side so she doesn't stand in front of it)
      await standAt(P.x + P.nx * 6.5 - P.nz * 2.6, P.z + P.nz * 6.5 + P.nx * 2.6); await t.frames(4); await look(P.x, P.z, 0.18); await t.frames(80);
      await pic("panel-from-the-street");
      await standAt(P.x + P.nx * 6, P.z + P.nz * 6); await g(`(ctx.foot.debug.F.lulu.obj.rotation.y = Math.atan2(${-P.nx}, ${-P.nz}), true)`); await t.frames(20);
      t.check("walking at the panel from across the pavement, the prompt names IT (not the gate)", /LOOSE FENCE PANEL/.test(await prompt()), await prompt());
      // right AT the panel: its ✋; at the gate: the gate's
      await standAt(P.x + P.nx * 1.0, P.z + P.nz * 1.0); await t.frames(30);
      t.check("right at the panel: the one prompt is the panel's", /LOOSE FENCE PANEL — sneak in/.test(await prompt()), await prompt());
      const G = await g(`(sp => ({ x: sp.x, z: sp.z }))(ctx.civic.spot("impound"))`);
      await standAt(G.x, G.z); await t.frames(30);
      t.check("at the gate: the gate's prompt", /IMPOUND|YOUR CAR/.test(await prompt()) && !/PANEL/.test(await prompt()), await prompt());
      const chip = await t.L(`(document.querySelector(".impound-chip") || {}).textContent || ""`);
      t.check("the objective line: …or there's a loose panel in the fence", /loose panel/.test(chip), chip);
      // walking up: the ✋ from a couple of metres out
      await standAt(P.x + P.nx * 2.6, P.z + P.nz * 2.6); await t.frames(30);
      t.check("✋ THE LOOSE FENCE PANEL from 2.6 m out", /LOOSE FENCE PANEL/.test(await prompt()), await prompt());
      await t.tap(0); await t.frames(12);
      const mid = await g(`(R => R && R.sq ? { sq: true, s: +ctx.foot.debug.F.lulu.obj.scale.y.toFixed(2) } : null)(${D}.BR.run)`);
      t.check(`she lifts the panel and squeezes under (crouched ${mid && mid.s})`, !!mid && mid.sq && mid.s < 0.85, JSON.stringify(mid));
      await pic("panel-squeeze");
      await t.until(`!!${DU}.BR.run && !${DU}.BR.run.sq`, "…and she's in (≈ 1 s)", 6000);
      const camY = await g(`ctx.camera.position.y`);
      await t.frames(30);
      // (2cfcb70c: inside, the camera is foot's own follow camera on her — it no longer rises over the fence)
      const camD = await g(`(() => { const c = ctx.camera.position, F = ctx.foot.debug.F; return Math.hypot(c.x - F.pos.x, c.z - F.pos.z); })()`);
      t.check(`inside: the camera follows her, close behind (${(+camY).toFixed(1)} m up, ${(+camD).toFixed(1)} m away)`, camD < 14 && (await g(`ctx.camera.position.y`)) > 1);
      t.check("…she starts somewhere nobody's looking, with a moment to get her bearings", await g(`${D}.BR.run.grace > 0 || ${D}.BR.meter === 0`));
      // the lights are drawn where they look: a point inside each drawn fan (2 m along it) is seen by that light
      const fanOk = await g(`(() => { const B = ${D}.BR, A = ${D}.brk, out = {}; for (const [k, o, who] of [["guard", B.fanG, "guard"], ["camera", B.fanC, "camera"]]) {
          o.updateMatrixWorld(true); const c = o.localToWorld(new o.position.constructor(0, 0, 2)); const s = A.seen(c.x, c.z, false); out[k] = s; } return out; })()`);
      t.check(`the lights are drawn where they look (a point inside each drawn cone is seen by it: ${JSON.stringify(fanOk)})`, fanOk.guard === "guard" || fanOk.camera === "camera", JSON.stringify(fanOk));
      await pic("inside-the-lot");
      // back out the way she came: at the panel, ✋
      await g(`(() => { const R = ${D}.BR.run, F = ctx.foot.debug.F; R.x = F.pos.x; R.z = F.pos.z; return true; })()`);
      await t.tap(0); await t.frames(6);
      t.check("…and back out: the same squeeze", await g(`!!(${D}.BR.run && ${D}.BR.run.sq && ${D}.BR.run.sq.dir === "out")`));
      await t.until(`!${DU}.BR.run && __lulu3d.ctx.foot.phase === "walk"`, "out on the pavement, walking", 6000);
    });
    // ════ WAYS (batch 2): three tries a day · 🔑 the keys → she DRIVES it out through the gate · 🥪 the sandwich → his search ·
    //      ⚡ the fuse box → the camera droops dark, then reboots ════
    if (want("ways")) await step("ways", async () => {
      const inLot = async (k, label) => {
        if (!(await g(`ctx.town.active && ctx.town.id === "lakewood" && ctx.state === "footRun"`))) { await highway(); if (!await toLot("lakewood")) return false; }
        await onlyHeld(k);
        await g(`(ctx.cars.leaveAt("${k}", { kind: "impound", town: "lakewood", why: "tow" }), ${D}.SAVE.chaseDay = "", ${D}.SAVE.tries = null, true)`);
        await t.frames(30);
        const P = await g(`(() => { const p = ctx.impound.panel(), sp = ctx.civic.spot("impound"); return { x: p.x, z: p.z, nx: sp.nx, nz: sp.nz }; })()`);
        await standAt(P.x + P.nx * 1.5, P.z + P.nz * 1.5); await t.frames(10);
        await t.tap(0);
        const ok = await t.until(`!!${DU}.BR.run && !${DU}.BR.run.sq`, `${label}: in`, 6000);
        if (ok) await g(`(${D}.BR.force.seen = false, true)`);       // (the ways themselves — the guard's fairness is FAIR's)
        return ok;
      };
      const put = (x, z) => g(`(() => { const R = ${D}.BR.run; R.x = ${x}; R.z = ${z}; return true; })()`);
      const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
      // three tries a day with Bruno at his usual — the fourth: no lock (ci/limits), Bruno's wide awake
      await highway(); if (!await toLot("lakewood")) return;
      await onlyHeld("blue");
      await g(`(ctx.cars.leaveAt("blue", { kind: "impound", town: "lakewood", why: "tow" }), ${D}.SAVE.tries = { day: (d => d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate())(new Date()), n: 3 }, true)`);
      await t.frames(30);
      const P = await g(`(() => { const p = ctx.impound.panel(), sp = ctx.civic.spot("impound"); return { x: p.x, z: p.z, nx: sp.nx, nz: sp.nz }; })()`);
      await standAt(P.x + P.nx * 1.5, P.z + P.nz * 1.5); await t.frames(10);
      const lab4 = await g(`(() => { const o = ctx.foot.debug.interactables(); return (o && o.label) || ""; })()`);
      t.check("the fourth try today: no lock on the panel — Bruno's wide awake instead (no wall: ci/limits)", !/🔒/.test(lab4) && await g(`${D}.SAVE.tries.n === 3`), lab4);
      // 🔑 the keys
      if (!await inLot("blue", "keys")) return;
      await g(`(${D}.BR.gU = -3.5, ${D}.BR.ph = 0, ${D}.BR.phT = 0, true)`);     // (Bruno at the far end)
      const kp = await g(`(() => { const o = ${D}.BR.keysObj; o.updateMatrixWorld(true); const v = new o.position.constructor(); o.getWorldPosition(v); const c = ${D}.BR.Fr; return { x: v.x - c.fx * 0, z: v.z }; })()`);
      const kin = await g(`(() => { const A = ${D}.brk, l = A.local(${kp.x}, ${kp.z}); const p = A.at(l.f - 0.85, l.u); return p; })()`);
      await put(kin.x, kin.z); await t.frames(8);
      t.check("🔑 at the booth with Bruno far off: ✋ Grab the keys", /Grab the keys/.test(await prompt()), await prompt());
      await t.tap(0); await t.frames(6);
      t.check("…she has them (the hook's empty)", await g(`${D}.BR.keysTaken && !${D}.BR.keysObj.visible`));
      const cp = await g(`(c => ({ x: c.position.x, z: c.position.z }))(ctx.civic.impound.car())`);
      const side = await g(`(() => { const A = ${D}.brk, l = A.local(${cp.x}, ${cp.z}); return A.at(l.f, l.u - 1.65); })()`);
      await put(side.x, side.z); await t.frames(8);
      t.check("…at her car: ✋ DRIVE OUT (no hotwire)", /DRIVE OUT/.test(await prompt()), await prompt());
      const c0 = await coins();
      await t.tap(0); await t.frames(30);
      t.check("…she drives it out (her car moving, her at the wheel)", await g(`!!(${D}.BR.run && ${D}.BR.run.drive && ${D}.BR.run.drive.car)`));
      t.check("…the gate is found (the lot's own sliding gate)", await g(`!!(${D}.BR.run && ${D}.BR.run.drive && ${D}.BR.run.drive.gate)`));
      await t.frames(55);
      await look(await g(`${D}.brk.at(6.2, 0).x`), await g(`${D}.brk.at(6.2, 0).z`), 0.3);
      await pic("keys-drive-out");
      await t.until(`__lulu3d.state === "playing" && __lulu3d.ctx.car.skinKey === "blue"`, "…and she's driving her car on the street", 20000);
      t.check(`…no fee (${c0} → ${await coins()}), nothing held`, (await coins()) === c0 && !(await g(`(ctx.cars.held(null) || {}).key === "blue"`)));
      // 🥪 the sandwich
      await g(`(ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "sandwich: on foot", 8000);
      if (!await inLot("gold", "sandwich")) return;
      await g(`(${D}.BR.ph = 2, ${D}.BR.phT = 0, true)`);
      const sw = await g(`(() => { const o = ${D}.BR.sandwich; o.updateMatrixWorld(true); const v = new o.position.constructor(); o.getWorldPosition(v); const A = ${D}.brk, l = A.local(v.x, v.z); return A.at(l.f - 0.8, l.u); })()`);
      await put(sw.x, sw.z); await t.frames(8);
      t.check("🥪 at the booth's sill: ✋ Hide Bruno's sandwich", /sandwich/i.test(await prompt()), await prompt());
      await t.tap(0); await t.frames(6);
      t.check("…hidden (on a cruiser's roof)", await g(`${D}.BR.hidSandwich`));
      await g(`(${D}.BR.ph = 4, ${D}.BR.phT = 0, true)`);
      await t.until(`${DU}.BR.searching`, "…his break: he goes LOOKING for it", 3000);
      await t.frames(30);
      await pic("sandwich-search");
      t.check("…his light searches the right side (the left half dark)", await g(`(() => { const A = ${D}.brk, B = ${D}.BR, p = A.at(-3, -3.5); return !A.seen(p.x, p.z, false); })()`));
      await t.until(`!${DU}.BR.searching && !${DU}.BR.hidSandwich`, "…and finds it", 30000);
      // ⚡ the fuse box
      await g(`(${D}.BR.force.seen = null, true)`);
      const fz = await g(`${D}.brk.at(${5.25 - 0.55}, -2.6)`);
      await put(fz.x, fz.z); await t.frames(8);
      t.check("⚡ at the fuse box: ✋ Flip the camera's fuse", /fuse/i.test(await prompt()), await prompt());
      await t.tap(0); await t.frames(45);
      t.check("…the camera droops dark, no light on the ground, it sees nothing", await g(`${D}.BR.camObj.userData.head.rotation.x > 0.6 && !${D}.BR.fanC.visible && (() => { const B = ${D}.BR, A = ${D}.brk, c = B.cam, p = { x: c.x + Math.sin(B.camYaw) * 3, z: c.z + Math.cos(B.camYaw) * 3 }; return A.seen(p.x, p.z, false) !== "camera"; })()`));
      await pic("camera-fuse-off");
      await t.until(`${DU}.BR.fanC.visible`, "…then it reboots (~20 s)", 40000);
      await g(`(${D}.BR.force = {}, true)`);
      await t.L(`import("./js/core/dialog.js").then(m => { if (m.isOpen()) m.closeDialog(); })`);
    });

    // ════ FAIR: a careful player (a bot that only uses the stick + ✋, like a person) wins most first tries of the day ════
    if (want("fair")) await step("fair", async () => {
      await t.L(`window.__impBot = (() => {
        const ctx = __lulu3d.ctx, D = ctx.impound.debug, B = D.BR, A = D.brk, R = B.run;
        const st = window.__impBotS || (window.__impBotS = { i: 0, wait: 0 });
        if (!R) { const L = D.log.filter(e => e.ev === "breakin"), i = L.map(e => e.phase).lastIndexOf("end"), e = L[i];
          // (since b4285366 a drive-out ends with why = HOW she got the car — "breakin" — not "clean": a getaway is the "clean" event just before the end)
          return { done: true, how: i > 0 && L[i - 1].phase === "clean" ? "clean" : (e && e.why) }; }
        if (R.sq) return { x: 0, y: 0 };
        const b0 = A.bays()[0], cl = A.local(b0.x, b0.z), me = A.local(R.x, R.z);
        const side = cl.u < 0 ? -1 : 1, lane = Math.max(-5.2, Math.min(5.2, cl.u + side * 2.7));
        const W = [{ f: 5.0, u: lane }, { f: 1.9, u: lane }, { f: cl.f + 0.6, u: lane }, { f: cl.f, u: cl.u + side * 1.65 }];
        const safeNow = !A.seen(R.x, R.z, R.crouch);
        const brunoRight = ["walkR", "lookR", "snack"].includes(B.phase);
        if (st.i >= W.length) {
          // at her car: wire it when nobody's looking and Bruno's gone right (a careful player watches him)
          if (R.wire > 0) return { x: 0, y: 0 };
          return { x: 0, y: 0, tap: st.reckless || (safeNow && brunoRight && B.meter < 0.2) };
        }
        const w = W[st.i], dF = w.f - me.f, dU = w.u - me.u, dl = Math.hypot(dF, dU);
        if (dl < 0.3) { st.i++; return { x: 0, y: 0 }; }
        // crossing the aisle (leg 1 → 2) only while Bruno's on the right; any leg: the next metre must be dark
        const ahead = k => { const p = A.at(me.f + dF / dl * k, me.u + dU / dl * k); return !A.seen(p.x, p.z, false); };
        // (a careful player waits by the panel until Bruno heads right, then goes; crosses the aisle only while he's there)
        let go = st.reckless || (ahead(0.5) && ahead(1.0) && B.meter < 0.3 && (st.i === 0 || brunoRight));
        let dirF = dF / dl, dirU = dU / dl;
        if (!safeNow && st.i > 0 && !st.reckless) { const p = W[st.i - 1]; const bf = p.f - me.f, bu = p.u - me.u, bl = Math.hypot(bf, bu) || 1; dirF = bf / bl; dirU = bu / bl; go = true; }      // (seen: back off)
        if (!go) return { x: 0, y: 0 };
        const p0 = A.at(0, 0), p1 = A.at(dirF, dirU), vx = p1.x - p0.x, vz = p1.z - p0.z;
        const e = ctx.camera.matrixWorld.elements; let dx = -e[8], dz = -e[10]; const dlen = Math.hypot(dx, dz) || 1; dx /= dlen; dz /= dlen;
        const rx = -dz, rz = dx;
        return { x: vx * rx + vz * rz, y: -(vx * dx + vz * dz) };
      })`);
      const KEYS = ["purple", "orange", "blue", "green", "red", "gold", "ninja"];
      await highway();
      for (const mode of ["careful", "reckless"]) {
      const N = mode === "careful" ? +(process.env.IMPFIX_TRIES || 6) : 6;
      let wins = 0, spots = 0; const out = [];
      for (let n = 0; n < N; n++) {
        const cur = await g(`ctx.car.skinKey`), k = KEYS.filter(x => x !== cur)[n % (KEYS.length - 1)];
        if (!(await g(`ctx.town.active && ctx.town.id === "lakewood"`))) { if (!await toLot("lakewood")) return; }
        else if (!(await g(`ctx.foot.active && ctx.state === "footRun"`))) { await g(`(ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "fair: on foot", 8000); }
        await onlyHeld(k);
        await g(`(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.cars.leaveAt("${k}", { kind: "impound", town: "lakewood", why: "tow" }), ${D}.SAVE.chaseDay = "", ${D}.SAVE.breakDay = "", ${D}.SAVE.tries = null, window.__impBotS = { i: 0, reckless: ${mode === "reckless"} }, true)`);
        await t.frames(30);
        const P = await g(`(() => { const p = ctx.impound.panel(), sp = ctx.civic.spot("impound"); return { x: p.x, z: p.z, nx: sp.nx, nz: sp.nz }; })()`);
        await standAt(P.x + P.nx * 1.5, P.z + P.nz * 1.5); await t.frames(20);
        await t.tap(0);
        if (!await t.until(`!!${DU}.BR.run`, `fair #${n + 1}: in through the panel`, 6000)) break;
        let how = "time";
        for (let f = 0; f < 2400; f += 3) {
          const r = await t.L(`window.__impBot()`);
          if (r.done) { how = r.how || "?"; break; }
          await t.stick(r.x || 0, r.y || 0);
          if (r.tap) { await t.stick(0, 0); await t.tap(0); }
          else await t.frames(3);
        }
        await t.stick(0, 0);
        const lk = await g(`${D}.log.filter(e => e.ev === "breakin" && e.phase === "look").length`);
        if (lk > (global.__lk || 0)) spots++;
        global.__lk = lk;
        if (how === "clean") wins++;
        if (how === "chase") { await g(`(ctx.foot.dropChase && ctx.foot.dropChase(), true)`); await t.frames(30); }
        if (how === "time") await g(`(${D}.BR.run && ctx.foot.debug.F && (ctx.foot.debug.F.script = null), true)`);
        out.push(`${k}:${how}`);
        await t.frames(20);
        if (await g(`ctx.state !== "footRun" && ctx.state !== "playing"`)) { out.push(`(stopped: ${await g("ctx.state")})`); break; }
      }
      if (mode === "careful") t.check(`a careful player gets her car out on the first try of the day most of the time (${wins}/${N}: ${out.join(" ")})`, wins >= Math.ceil(N * 0.6), out.join(" "));
      else t.check(`…but it's still a game: a reckless one (straight at the car, never watching Bruno) gets spotted (${spots}/${N}: ${out.join(" ")})`, spots >= 1, out.join(" "));
      }
    });
    // ════ ARREST: seen twice → Bruno's "STOP!" → the chase → caught ON FOOT outside the gate: arrested where she stands ════
    if (want("arrest")) await step("arrest", async () => {
      await highway();
      await onlyHeld("orange");
      await g(`(ctx.law && ctx.law._dbg && (ctx.law._dbg.L.hold = 0), ctx.cars.leaveAt("orange", { kind: "impound", town: "lakewood", why: "tow" }), ${D}.SAVE.chaseDay = "", ${D}.SAVE.tries = null, true)`);
      if (!await toLot("lakewood")) return;
      await t.frames(20);
      await t.L(`import("./js/core/ctx.js").then(m => { window.__arr = []; m.on("law:arrestScene", e => __arr.push(Object.assign({ frame: __lulu3d.frames, carVis: __lulu3d.ctx.car.obj.visible, drv: !!(__lulu3d.ctx.car.driver && __lulu3d.ctx.car.driver.visible) }, e))); m.on("state", e => { if (e.to === "lawArrest") __arr.push({ state: true, carVis: __lulu3d.ctx.car.obj.visible, drv: !!(__lulu3d.ctx.car.driver && __lulu3d.ctx.car.driver.visible), fx: __lulu3d.ctx.foot.pos ? 1 : 0 }); }); return true; })`);
      const P = await g(`(() => { const p = ctx.impound.panel(), sp = ctx.civic.spot("impound"); return { x: p.x, z: p.z, nx: sp.nx, nz: sp.nz }; })()`);
      await standAt(P.x + P.nx * 1.5, P.z + P.nz * 1.5); await t.frames(10);
      await t.tap(0);
      await t.until(`!!${DU}.BR.run && !${DU}.BR.run.sq`, "arrest: in", 6000);
      const t0 = await g(`ctx.time`);
      await g(`(${D}.BR.run.grace = 0, ${D}.BR.force.seen = "guard", true)`);
      await t.until(`${DU}.log.some(e => e.ev === "breakin" && e.phase === "look" && e.t > ${t0})`, "arrest: Bruno's look", 8000);
      await g(`(${D}.BR.meter = 0, true)`);
      await t.until(`${DU}.log.some(e => e.ev === "breakin" && e.phase === "chase" && e.t > ${t0})`, "arrest: seen again → STOP!", 8000);
      await g(`(${D}.BR.force = {}, true)`);
      // she stands still on the pavement: the cop on foot catches her
      const at = await g(`({ x: ctx.foot.pos.x, z: ctx.foot.pos.z })`);
      if (!await t.until(`__lulu3d.state === "lawArrest"`, "arrest: caught on foot", 60000)) {
        console.log("    arrest dbg:", JSON.stringify(await g(`(() => { const F = ctx.foot.debug.F; return { chasing: ctx.foot.chasing, chase: !!(F && F.chase), give: F && F.chase && F.chase.giveUp, dist: F && F.chase && F.chase.dist, phase: F && F.phase, hold: ctx.law._dbg.L.hold, wanted: ctx.law.wanted, log: ${D}.log.slice(-4) }; })()`)));
        return;
      }
      await t.frames(30);
      const a = await t.L(`window.__arr`), sc = a.find(e => e.onFoot != null) || {}, st = a.find(e => e.state) || {};
      t.check("arrested ON FOOT, standing where she was caught (not popped into a car first)", sc.onFoot && sc.standing && Math.hypot((sc.x || 0) - at.x, (sc.z || 0) - at.z) < 6, JSON.stringify(sc));
      t.check("…no car of hers appears with her at the wheel (her car's in the impound)", !st.drv && !sc.drv && !(await g(`ctx.car.obj.visible && ctx.car.driver && ctx.car.driver.visible`)), JSON.stringify({ st, sc }));
      await pic("on-foot-arrest");
      await t.L(`import("./js/core/dialog.js").then(m => { if (m.isOpen()) m.closeDialog(); })`);
    });

    // ⚖️ arrested on foot by somebody who doesn't say where she stands (a bribe that was a trap…): there, not at the wheel
    await step("arrested on foot, no spot given", async () => {
      await g(`(L3.setState("title"), true)`); await t.frames(5);
      await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a new run", 20000);
      if (!await toLot("lakewood")) return;
      await t.L(`(window.__arr = [], true)`);
      const at = await g(`({ x: ctx.foot.pos.x, z: ctx.foot.pos.z })`);
      await g(`(ctx.law.arrest(["BRIBERY"]), true)`);
      if (!await t.until(`__lulu3d.state === "lawArrest"`, "arrested", 20000)) return;
      const e = (await t.L(`window.__arr`)).find(q => q.onFoot != null) || {};
      t.check("arrested on foot without a spot: she stands where she stood, nobody at the wheel", !!e.standing && !e.drv && Math.hypot(e.x - at.x, e.z - at.z) < 1, JSON.stringify(e));
    });
  },
};
