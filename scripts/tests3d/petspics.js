// 🐾 PETS — THE PICTURES (ci/pets): the pet where players walk — a Midwood street, her house, her car, her room, the 📱 —
// on an upright and a sideways phone (→ smoke-shots/3d-petspics-*.png with --shots; copied to 3d/docs/qa/pets-*.png).
// Each picture has a check that the pet is really IN the frame (its place projected onto the screen), so a picture with
// no animal in it fails here instead of being looked at later.
const Q = "&enable=world,town,life,atmos,storefronts,phone,places,foot,pins,homes,seasons,interiors,decor,moves,pets";
module.exports = {
  name: "petspics",
  fast: "real",     // (real time, few draws: core/testclock.js › REAL)
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 2000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, W = `ctx.pets.world.W`;
    const ONLY = (process.env.PICS_PART || "").split(",").filter(Boolean);
    const step = async (name, fn) => { if (ONLY.length && !ONLY.includes(name)) return; try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const reset = async (sp, look, extra = "true") => { await g(`(ctx.pets.debug.reset(), ctx.pets.debug.setDay("2026-12-14"), ctx.pets.adopt(${JSON.stringify(sp)}, { look: ${JSON.stringify(look)}, free: true }), ${extra}, true)`); await t.frames(6); };
    /** Where an object is on the screen (0..1), or null when it is behind the camera. */
    const onScreen = code => g(`(() => { const o = ${code}; if (!o) return null; const v = new ctx.THREE.Vector3(); o.getWorldPosition(v); v.y += 0.2; const cam = (ctx.view && ctx.view.camera) || ctx.camera; cam.updateMatrixWorld(); v.project(cam); return v.z > 1 ? null : { x: +(v.x * 0.5 + 0.5).toFixed(2), y: +(0.5 - v.y * 0.5).toFixed(2) }; })()`);
    const WALK = 7;          // m (two seconds and a bit at her walk)
    const inFrame = s => !!s && s.x > 0.06 && s.x < 0.94 && s.y > 0.08 && s.y < 0.9;
    const shots = async (name, obj = `${W}.comp && ${W}.comp.group`, what = "the pet", settle = 10, before = null) => {
      for (const [w, h] of [[390, 844], [844, 390]]) {
        await t.page.setViewportSize({ width: w, height: h }); if (before) await before(); if (typeof settle === "function") await settle(); else await t.frames(settle);
        const s = await onScreen(obj);
        const rel = await g(`(() => { const c = ${W}.comp, p = ctx.foot && ctx.foot.pos, h = ctx.foot && ctx.foot.facing; if (!c || !p || h == null) return null; const cam = ctx.camera.position; return { ahead: +((c.x - p.x) * Math.sin(h) + (c.z - p.z) * Math.cos(h)).toFixed(1), side: +((c.x - p.x) * Math.cos(h) - (c.z - p.z) * Math.sin(h)).toFixed(1), v: +c.v.toFixed(1), st: c.state, camBack: +((cam.x - p.x) * Math.sin(h) + (cam.z - p.z) * Math.cos(h)).toFixed(1), camY: +cam.y.toFixed(1), clip: +ctx.cam.free.clipD.toFixed(1), folk: ctx.homes.near(p.x, p.z, 3.5).map(q => [+((q.x - p.x) * Math.sin(h) + (q.z - p.z) * Math.cos(h)).toFixed(1), +((q.x - p.x) * Math.cos(h) - (q.z - p.z) * Math.sin(h)).toFixed(1)]) }; })()`);
        t.check(`${name} ${w}×${h}: ${what} is in the picture`, inFrame(s), JSON.stringify(s) + " " + JSON.stringify(rel));
        await t.shot(`${name}-${w}x${h}`);
      }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const stand = (x, z, h) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0, ${z}); F.lulu.obj.position.set(${x}, 0, ${z}); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = ${h}; F.h = ${h}; if (ctx.cam && ctx.cam.free && ctx.cam.free.reset) ctx.cam.free.reset(${h}); if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); const c = ${W}.comp; if (c) c.placed = false; return true; })()`);

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      await g(`(ctx.town.load("midwood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models load", 120000)) return;
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 20000)) return;
    }
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("afternoon"), ctx.atmos.debug.freeze && ctx.atmos.debug.freeze(true)), ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`);
    const H = await g(`(() => { const h = ctx.town.spot("luluHome"), d = h && (h.door || h); return d ? { x: d.x, z: d.z } : null; })()`);
    t.check("her house is there", !!H, JSON.stringify(H));

    // ── THE CAR, on her street ──
    await step("car", async () => {
      await reset("dog", "goofy");
      if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), L3.setState("playing"), true)`); await t.frames(6); }
      await t.hold(7, 1); await t.frames(70);
      const hy = await g(`(() => { const v = new ctx.THREE.Vector3(); ${W}.comp.animal.bone("head").getWorldPosition(v); return v.y - ctx.car.pos.y; })()`);
      t.check(`in the car its head is over the door, in the wind (${hy.toFixed(2)} m up, ears flapping, mouth open)`, hy > 1.45 && (await g(`${W}.comp.animal.L.flap`)) > 0.3 && (await g(`${W}.comp.animal.L.mood`)) > 0.8);
      await shots("car", `${W}.comp && ${W}.comp.animal.bone("head")`, "the dog's head");
      await t.hold(7, 0); await g(`(ctx.car.vF = 0, ctx.car.vx = 0, ctx.car.vz = 0, true)`); await t.frames(20);
    });

    // ── ON FOOT in Midwood ──
    await step("foot", async () => {
      if (!await g(`!!ctx.pets.active()`)) await reset("dog", "goofy");
      if (await g(`L3.state`) !== "footRun") await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot");
      // (on the avenue where she parked, turned to walk back along the block — away from the welcome sign)
      // (nobody else on the pavement, like the traffic: a passer-by right behind her brings the camera up to her back for a moment, and the dog beside her is out of the picture)
      await g(`(ctx.homes.debug.stopCrowd(), true)`);
      // (always the same stretch of it: where she had parked depended on how far she got in the pictures before, up to 150 m apart — once right by the leg of the "next exit" sign)
      const P = await g(`({ x: 0, z: -5946, h: (ctx.foot.facing || 0) + Math.PI })`);
      await stand(P.x, P.z, P.h); await t.frames(110);
      console.log("    she stands at: " + JSON.stringify(await g(`({ x: Math.round(ctx.foot.pos.x), z: Math.round(ctx.foot.pos.z) })`)));
      t.check("standing on her street: the dog sits at her SIDE (a good step out, not behind her legs)", await g(`(() => { const c = ${W}.comp, p = ctx.foot.pos, h = ctx.foot.facing; const side = Math.abs((c.x - p.x) * Math.cos(h) - (c.z - p.z) * Math.sin(h)); return c.animal.clip === "sit" && side > 0.7; })()`));
      await shots("foot-sit");
      await t.stick(0, -1); await t.frames(75);
      // (over two seconds, not in one frame: a GOOFY dog stops for a sniff now and then and trots after her again)
      const trot = [];
      for (let k = 0; k < 12; k++) { trot.push(await g(`(() => { const c = ${W}.comp, p = ctx.foot.pos, h = ctx.foot.facing; return [+Math.abs((c.x - p.x) * Math.cos(h) - (c.z - p.z) * Math.sin(h)).toFixed(2), +c.v.toFixed(1)]; })()`)); await t.frames(5); }
      const beside = trot.filter(([side, v]) => side > 0.7 && v > 0.5).length;
      t.check(`walking: it trots beside her, a step to the side (${beside} of ${trot.length} looks)`, beside >= 8, JSON.stringify(trot));
      // (each picture from the same stretch of pavement: she kept walking between the two, as far as the machine was slow —
      //  on GitHub into the next house's front, the camera squeezed up against her)
      // (…and after the same number of METRES, not of frames: a slow machine was further along, under the leg of the "next exit" sign, and the camera came in to this side of it)
      await shots("foot-walk", undefined, "the dog", async () => { await t.until(`Math.hypot(__lulu3d.ctx.foot.pos.x - ${P.x}, __lulu3d.ctx.foot.pos.z - ${P.z}) > ${WALK}`, `${WALK} m along`, 9000); console.log("    the picture after " + await g(`Math.hypot(ctx.foot.pos.x - ${P.x}, ctx.foot.pos.z - ${P.z}).toFixed(1)`) + " m"); }, async () => { await t.stick(0, 0); await stand(P.x, P.z, P.h); await t.frames(30); await t.stick(0, -1); });
      await t.stick(0, 0); await stand(P.x, P.z, P.h); await t.frames(110);
      // fetch: the throw, the run, the way back
      await g(`(ctx.pets.give("ball"), ctx.pets.world.throwBall(ctx.pets.world.activeRaw()), true)`);
      await t.frames(9);
      for (const [w, h] of [[390, 844], [844, 390]]) {      // (two throws: the picture is taken while the ball is in the air)
        if (w === 844) { await t.until(`!__lulu3d.${W}.fetch`, "the first fetch ends", 40000); await t.page.setViewportSize({ width: w, height: h }); await t.frames(20); await g(`(ctx.pets.world.throwBall(ctx.pets.world.activeRaw()), true)`); await t.frames(9); }
        const sb = await onScreen(`${W}.ball && ${W}.ball.group`), sd = await onScreen(`${W}.comp.group`);
        t.check(`fetch-throw ${w}×${h}: the ball in the air AND the dog are in the picture`, inFrame(sb) && inFrame(sd), JSON.stringify([sb, sd]));
        await t.shot(`fetch-throw-${w}x${h}`);
        let top = sb ? sb.y : 1;      // (the whole flight, not only the picture's frame: the ball never leaves the top of the screen)
        for (let i = 0; i < 40 && await g(`!!${W}.fetch && ${W}.fetch.phase === "fly"`); i++) { const s = await onScreen(`${W}.ball && ${W}.ball.group`); if (s) top = Math.min(top, s.y); await t.frames(2); }
        t.check(`fetch-throw ${w}×${h}: the ball stays below the top edge for its whole flight`, top > 0.1, "highest y " + top);
      }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
      await t.until(`__lulu3d.${W}.fetch && ["back", "drop"].includes(__lulu3d.${W}.fetch.phase)`, "it picks the ball up", 30000);
      t.check("the ball is in its mouth on the way back", await g(`!${W}.fetch || ${W}.fetch.phase !== "back" || (${W}.ball.group.parent && ${W}.ball.group.parent.isBone)`));
      await shots("fetch-back");
      await t.until(`!__lulu3d.${W}.fetch`, "fetch ends", 40000);
      // a trick
      await g(`(() => { const p = ctx.pets.world.activeRaw(); p.tricks = ["sit", "paw"]; ctx.pets.world.doTrick(p, { id: "paw", name: "Paw", anim: "paw" }); return true; })()`);
      await t.frames(24);
      t.check("a trick is done SIDE-ON to the camera behind her", await g(`(() => { const c = ${W}.comp, d = Math.abs(Math.sin(c.h - ctx.foot.facing)); return d > 0.9; })()`));
      await shots("trick-paw");
      await t.frames(60);
    });

    await step("species", async () => {
      let moved = false;
      if (await g(`L3.state`) !== "footRun") { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot"); }
      for (const [sp, look] of [["cat", "tuxedo"], ["rabbit", "lop"], ["parrot", "green"], ["dog", "fluffy"], ["dog", "sausage"]]) {
        await reset(sp, look, sp === "dog" ? `ctx.pets.give(${JSON.stringify(look === "fluffy" ? "bandana" : "sweater")}, { pet: ctx.pets.active().id })` : "true");
        // (out from under the median's trees: on the open roadway — traffic is off)
        if (!moved) { moved = true; const Q = await g(`({ x: ctx.foot.pos.x, z: ctx.foot.pos.z, h: ctx.foot.facing || 0 })`); await stand(Q.x + Math.cos(Q.h) * 9, Q.z - Math.sin(Q.h) * 9, Q.h); await t.frames(30); }
        await t.stick(0, -1); await t.frames(110); await t.stick(0, 0); await t.frames(sp === "parrot" ? 12 : 50);
        await shots(`along-${sp === "dog" ? look : sp}`, undefined, `the ${sp}`, 45);
      }
    });

    // ── HOME: she walks in ──
    await step("home", async () => {
      await reset("dog", "goofy", `ctx.pets.adopt("cat", { look: "tabby", free: true }), ctx.pets.adopt("goldfish", { free: true }), ctx.pets.adopt("hamster", { free: true }), ctx.pets.give("kibble")`);
      await g(`(ctx.interiors.luluHome.enter(), true)`);
      if (!await t.until(`__lulu3d.state === "interior"`, "inside her house", 40000)) return;
      await t.frames(70);
      await shots("home", `ctx.pets.rooms.RM.home && ctx.pets.rooms.RM.home.props.find(p => p.group.name === "petBed").group`, "the bed by the door");
      await t.L(`import("./js/features/interiors/engine.js").then(m => { const rt = m.current(); rt.focusAt = null; rt.lulu.obj.position.set(1.2, 0, 0.4); rt.lulu.obj.rotation.y = 1.4; const h = rt.hots.find(x => x.id === "petConsole"); if (h) h.action(rt, h); return true; })`);
      await t.frames(100);
      await shots("home-little-ones", `ctx.pets.rooms.RM.home && ctx.pets.rooms.RM.home.props.find(p => p.kind === "console").group`, "the console with the little ones");
      await t.L(`import("./js/features/interiors/engine.js").then(m => { const rt = m.current(); if (rt) rt.leave(); return true; })`);
      await t.until(`__lulu3d.state !== "interior"`, "out again", 40000); await t.frames(20);
    });

    // ── 📱 ──
    await step("phone", async () => {
      if (!["playing", "footRun"].includes(await g(`L3.state`))) { await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY again"); await t.frames(20); }
      await reset("dog", "sausage", `ctx.pets.give("collarRed", { pet: ctx.pets.active().id }), ctx.pets.give("bandana"), ctx.pets.adopt("cat", { look: "tuxedo", free: true }), ctx.pets.adopt("goldfish", { free: true }), ctx.pets.give("kibble"), (ctx.pets.debug.S.list[1].mood = 90), (ctx.pets.debug.S.list[2].mood = 20)`);
      await g(`(ctx.phone.openPhone("mine"), true)`); await t.frames(20);
      if (!await t.L(`!!document.querySelector('[data-pin="pets"]')`)) { console.log("    phone: " + JSON.stringify(await g(`({ open: ctx.phone.isOpen, st: ctx.state, dlg: !!ctx.dialogOpen, live: ctx.pets.live(), n: ctx.pets.mine().length })`))); await g(`(ctx.phone.closePhone(), ctx.phone.openPhone("messages"), true)`); await t.frames(30); }
      await t.L(`(document.querySelector('[data-pin="pets"]').click(), true)`); await t.frames(10);
      const words = await t.L(`[...document.querySelectorAll("[data-p] small")].map(e => e.textContent)`);
      t.check("each pet's mood is a word of its own (no “fine”)", words.length === 3 && new Set(words).size === 3 && !words.some(w => /fine/.test(w)), JSON.stringify(words));
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(8); await t.shot(`phone-list-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 });
      await t.L(`(document.querySelector("[data-p]").click(), true)`); await t.frames(8);
      t.check("the card has ONE primary button; what it wears is a quiet row", await t.L(`document.querySelectorAll(".pets-main").length === 1 && document.querySelectorAll(".pets-wear").length === 2`));
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(8); await t.shot(`phone-card-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 });
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(6);
    });
  },
};
