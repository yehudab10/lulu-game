// 🧭 PURPOSE, stage 3 — THE PICTURES (ci/purpose): what a player sees, on an upright and a sideways phone, game camera, HUD
// on (→ smoke-shots/3d-purpose3pics-*.png with --shots; the looked-at ones are copied to 3d/docs/qa/purpose3-*.png).
// PICS_PART=<step,…> runs some of the steps.
const Q = "&abroad=1&enable=airport,interiors,foot,cityhall,town,law,phone,perks,cars,homes,decor,family,day,jerusalem,telaviv,ilhotel,sem,shops,clothes,realestate,market,pins,seasons,storefronts,phonestore,react,earn,purpose";
module.exports = {
  name: "purpose3pics",
  fast: false,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 9000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const ONLY = (process.env.PICS_PART || "").split(",").filter(Boolean);
    const step = async (name, fn) => { if (ONLY.length && !ONLY.includes(name)) return; try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const R = `window.__interiors.room`, D = `ctx.abroad.debug`, CD = `ctx.purpose.debug.CASE`;
    const shots = async (name, settle = 10) => {
      for (const [w, h] of [[390, 844], [844, 390]]) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle);
        await t.shot(`${name}-${w}x${h}`);
      }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const inRoom = (id, label) => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === ${JSON.stringify(id)}`, label, 60000);
    const closeAll = async () => { for (let k = 0; k < 30 && await g(`ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(3); } };
    const leave = async () => { await closeAll(); await g(`(${R} && ${R}.finishLeave ? (${R}.opts.exit = () => {}, ${R}.finishLeave()) : 0, true)`); await t.frames(10); };
    const put = (x, z, ry) => g(`(() => { const o = ${R}.lulu.obj; o.position.set(${x}, 0, ${z}); o.rotation.y = ${ry}; return true; })()`);
    const walk = (x, z) => g(`(${R}.walkTo(${x}, ${z}, 4), true)`);
    const hook = (dir, cls) => t.L(`import("./js/features/abroad/data.js").then(m => { window.__hk = false; m.runTripHooks("checkin", window.__interiors.room, { dir: ${JSON.stringify(dir)}, cls: ${JSON.stringify(cls)}, sp: { who: "Shira", emoji: "🎫", color: "#1A237E" } }).then(() => { window.__hk = true; }); return true; })`);
    const onFoot = async () => {
      if (await g(`ctx.state === "footRun"`)) return;
      if (await g(`ctx.state`) !== "playing") { await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000); }
      if (await g(`ctx.state === "playing" && !ctx.foot.active`)) await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 60000);
    };

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    t.check("stage 3 is on in this test", await g(`ctx.purpose.stage(3) === true`));
    await g(`(${CD}.C.slow = true, ${D}.passport(), true)`);
    const cls = process.env.PICS_BIZ ? "business" : "economy";

    await step("jfk", async () => {
      await onFoot();
      const k = await g(`ctx.abroad.onSale("out")[1].k`);
      t.check("a ticket", await g(`ctx.abroad.buy(${k}, ${JSON.stringify(cls)}).ok`));
      t.check("the suitcase is out of the closet", await g(`ctx.purpose.suitcase.where`) === "hand");
      await g(`(window.__entered = ctx.airport.debug.enterTerminal(), true)`);
      if (!await inRoom("terminal", "inside Terminal 4½")) return;
      await t.frames(30);
      await shots("a-jfk-enter");
      await put(-15.0, 3.2, -Math.PI / 2); await t.frames(4);
      await walk(-18.2, 2.6); await t.frames(26);
      await shots("b-jfk-wheeling", 2);
      await t.frames(60);
      await shots("c-jfk-at-the-desk");
      await g(`(${D}.TK.advance("checkin", ${D}.TK.seatFor(ctx.abroad.status().f.k, ${JSON.stringify(cls)})), true)`);
      await hook("out", cls);
      await t.frames(20); await shots("d-jfk-shira-says", 4);
      await closeAll();
      await t.until(`window.__interiors.room.data.pcase.mode === "anim"`, "the belt scene starts", 20000);
      await t.frames(34); await shots("e-jfk-on-the-scale", 2);
      await t.frames(60); await shots("f-jfk-on-the-belt", 2);
      await t.until(`window.__hk === true`, "the scene ends", 30000);
      t.check("checked: in the hold", await g(`ctx.purpose.suitcase.where`) === "hold");
      await t.frames(20); await shots("g-jfk-gone");
      await leave();
    });

    await step("tlv", async () => {
      if (await g(`ctx.purpose.suitcase.where`) !== "hold") { const k = await g(`ctx.abroad.onSale("out")[1].k`); await g(`(ctx.abroad.buy(${k}, ${JSON.stringify(cls)}), ${CD}.set("hold"), true)`); }
      await g(`(${D}.TK.advance("boarded"), ctx.abroad.landed({ dir: "out", slept: true }), true)`);
      if (!await inRoom("benGurion", "Ben Gurion")) return;
      await g(`(ctx.abroad.cardHide(), true)`);
      t.check("landed: on the carousel", await g(`ctx.purpose.suitcase.where`) === "carousel");
      await g(`(${R}.data.stamped = true, ${R}.data.gate.forEach(c => { c.on = false; }), true)`);
      await put(-3.9, 0.2, Math.PI / 2); await t.frames(30);
      await shots("h-tlv-carousel-far");
      await put(-2.79, 2.05, Math.PI / 2); await t.frames(40);
      await shots("i-tlv-carousel");
      await g(`(() => { const rt = ${R}; rt.use(rt.hots.find(h => h.id === "pcaseGrab")); return true; })()`);
      await t.until(`window.__interiors.room.data.pcase.mode === "anim"`, "she lifts it", 30000);
      await t.frames(22); await shots("j-tlv-lifting", 1);
      await t.until(`window.__interiors.room.data.pcase.mode === "follow"`, "it's hers", 20000);
      await t.frames(30); await shots("k-tlv-got-it");
      await put(2.6, -1.0, Math.PI / 2); await t.frames(6); await g(`(ctx.cam.free.yaw = 0, true)`); await walk(9.5, -1.0); await t.frames(34); await shots("l-tlv-wheeling", 1);
      await t.frames(80);
      // the way home: the desk's belt
      await put(5.6, -2.75, Math.PI); await t.frames(20);
      await g(`(${CD}.S.items.push("il_bomba", "il_coffee", "il_halva"), window.__interiors.room.data.pcase.model.setItems([]), true)`);
      await hook("back", cls);
      await t.frames(20); await closeAll();
      await t.until(`window.__interiors.room.data.pcase.mode === "anim"`, "the belt scene (TLV)", 20000);
      await t.frames(70); await shots("m-tlv-belt", 2);
      await t.until(`window.__hk === true`, "the scene ends (TLV)", 30000);
      await g(`(${CD}.set("room"), true)`);
      await leave();
    });

    await step("bed", async () => {
      await g(`(${D}.setRegion("il"), ${CD}.set("room", ${cls === "business" ? 8 : 4}, ["il_bomba", "il_halva", "il_zaatar"]), true)`);
      await g(`(ctx.interiors.semDorm.warm().then(() => ctx.interiors.semDorm.enter({ exit: () => {} })), true)`);
      if (!await inRoom("semDorm", "the sem dorm")) return;
      await t.frames(40);
      const at = await g(`(() => { const h = ${R}.hots.find(x => x.id === "pcase"); return h ? { x: h.x, z: h.z } : null; })()`);
      t.check("the suitcase lies open by her bunk", !!at, JSON.stringify(at));
      if (at) { await put(at.x, at.z, Math.PI); await t.frames(30); await shots("n-bed-open"); await g(`(() => { const rt = ${R}; rt.use(rt.hots.find(h => h.id === "pcase")); return true; })()`); await t.frames(70); await shots("o-bed-look"); }
      await leave();
    });

    await step("home", async () => {
      await g(`(${D}.setRegion("us"), ${CD}.set("unpack", ${cls === "business" ? 8 : 4}, ["il_bomba", "il_halva", "il_mud", "il_shoko"]), true)`);
      await g(`(ctx.interiors.luluHome.warm().then(() => ctx.interiors.luluHome.enter({ exit: () => {} })), true)`);
      if (!await inRoom("luluHome", "home")) return;
      await t.frames(260);
      const at = await g(`(() => { const h = ${R}.hots.find(x => x.id === "pcaseUnpack"); return h ? { x: h.x, z: h.z } : null; })()`);
      t.check("the suitcase stands by her shelf, packed", !!at, JSON.stringify(at));
      if (!at) return;
      await put(at.x, at.z, -Math.PI / 2); await t.frames(30); await shots("p-home-packed");
      await g(`(() => { const rt = ${R}; rt.use(rt.hots.find(h => h.id === "pcaseUnpack")); return true; })()`);
      await t.until(`window.__interiors.room.data.pcase.model.state.open > 0.95`, "open", 20000); await t.frames(26); await shots("q-home-unpacking", 1);
      await t.until(`__lulu3d.ctx.purpose.suitcase.where === "home"`, "unpacked", 30000);
      await t.frames(30); await shots("r-home-shelf", 4); await t.until(`!window.__interiors.room.data.pcase.busy && !window.__interiors.room.auto`, "back", 20000); await t.frames(12); await shots("r2-home-line", 2);
      await leave();
    });

    await step("pkg", async () => {
      const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
      const pickOpt = async re => { for (let i = 0; i < 150; i++) { const o = await opts(); const k = o.findIndex(x => re.test(x)); if (k >= 0) { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k}].click()`); await t.frames(4); return true; } if (!o.length && await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); } return false; };
      await g(`(${D}.setRegion("us"), ${CD}.reset(), ctx.purpose.debug.ERRANDS.reset(), ${CD}.set("hand", 4, []), true)`);
      await t.L(`import("./js/core/ctx.js").then(m => (m.emit("react:choice", { id: "askPackage", key: "yes" }), true))`);
      await g(`(${D}.setRegion("il"), ${CD}.set("room"), true)`);
      await g(`(ctx.interiors.semDorm.warm().then(() => ctx.interiors.semDorm.enter({ exit: () => {} })), true)`);
      if (!await inRoom("semDorm", "the sem dorm (package)")) return;
      await t.frames(40);
      await g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === "pcase"); rt.lulu.obj.position.set(h.x, 0, h.z); rt.use(h); return true; })()`);
      await t.frames(70); await shots("pa-package-in-the-suitcase", 4);
      await t.frames(260);
      await g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === "semBracha"); rt.lulu.obj.position.set(h.x, 0, h.z + 0.6); rt.use(h); return true; })()`);
      await t.frames(80); await shots("pb-bracha-asks", 4);          // (ci/polish3: the line typed out, not caught mid-word)
      await pickOpt(/From your mother/);
      await t.until(`!!(__lulu3d.ctx.dialogOpen)`, "her line", 20000);
      await t.frames(70); await shots("pc-bracha-has-it", 4);
      await closeAll(); await leave();
    });

    await step("sem", async () => {
      const Y = `ctx.purpose.debug.SEM`;
      const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
      const pickOpt = async re => { for (let i = 0; i < 150; i++) { const o = await opts(); const k = o.findIndex(x => re.test(x)); if (k >= 0) { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k}].click()`); await t.frames(4); return true; } if (!o.length && await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); } return false; };
      await g(`(${D}.setRegion("il"), ${Y}.G.grad = 0, Object.assign(${Y}.SEM, { enrolled: 1, classes: { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1, g: 1, h: 1, i: 1 }, chessed: 4, onTime: 3 }), true)`);
      await g(`(ctx.interiors.semMain.warm().then(() => ctx.interiors.semMain.enter({ exit: () => {} })), true)`);
      if (!await inRoom("semMain", "the sem's main building")) return;
      await t.frames(420);
      await g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === "semBoard"); rt.lulu.obj.position.set(h.x + 0.9, 0, h.z + 0.9); rt.lulu.obj.rotation.y = Math.PI; if (ctx.cam.free) ctx.cam.free.yaw = Math.PI; return true; })()`); await t.frames(40);
      await shots("sa-sem-chart");
      await g(`(ctx.phone.openPhone("messages", { pin: "purposeSem" }), true)`); await t.frames(30); await shots("sb-sem-phone", 4); await g(`(ctx.phone.closePhone(), true)`); await t.frames(6);
      await g(`(${Y}.SEM.onTime = 9, ${Y}.X.slow = true, ${Y}.X.pause = "peak", ${CD}.CAM.hold = true, true)`);
      await g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === "semOffice"); rt.lulu.obj.position.set(h.x + 1.5, 0, h.z + 1.2); rt.use(h); return true; })()`);
      await pickOpt(/My graduation/);
      await t.until(`window.__lulu3d.ctx.purpose.debug.SEM.G.grad > 0`, "the reference is handed over", 40000);
      await t.until(`__lulu3d.ctx.purpose.debug.CASE.CAM.w > 0.95 && window.__interiors.room.data.pGradPeak === true`, "the page is up in her hands", 40000); await t.frames(3); if (process.env.PICS_DBG) console.log("   · dbg", JSON.stringify(await g(`(() => { const rt = ${R}, r2 = v => +v.toFixed(2); return { lulu: [r2(rt.lulu.obj.position.x), r2(rt.lulu.obj.position.z)], cam: [r2(rt.set.camera.position.x), r2(rt.set.camera.position.y), r2(rt.set.camera.position.z)], parts: rt.particles.list.length, pp: rt.particles.list.slice(0, 3).map(p => [r2(p.x), r2(p.y), r2(p.z), r2(p.life)]), people: (rt.people || []).filter(q => q.p && q.p.obj && q.p.obj.visible).map(q => [q.id || q.name || "?", r2(q.p.obj.position.x), r2(q.p.obj.position.z)]).filter(q => q[1] < -5) }; })()`))); await shots("sc-sem-reference", 1); await g(`(${Y}.X.pause = "hug", true)`); await t.frames(110); await shots("sd-sem-ima", 1); await g(`(${Y}.X.pause = "", true)`); await g(`(${CD}.CAM.hold = false, ${CD}.CAM.on = false, true)`);
      await closeAll(); await t.frames(30); await leave();
      await g(`(${D}.setRegion("us"), ${CD}.reset(), ${CD}.S.home = { il_halva: 1 }, true)`);
      await g(`(ctx.interiors.luluHome.warm().then(() => ctx.interiors.luluHome.enter({ exit: () => {} })), true)`);
      if (await inRoom("luluHome", "home (the frame)")) { await t.frames(20); await g(`(() => { const rt = ${R}; rt.lulu.obj.position.set(6.3, 0, 0.3); rt.lulu.obj.rotation.y = Math.PI; return true; })()`); await t.until(`__lulu3d.ctx.purpose.debug.CASE.CAM.w > 0.95`, "the look at the frame", 30000); await t.frames(4); await shots("se-home-reference", 1); await g(`(${CD}.CAM.hold = false, ${CD}.CAM.on = false, true)`); await leave(); }
      await g(`(${Y}.G.grad = 0, Object.assign(${Y}.SEM, { enrolled: 0, classes: {}, chessed: 0, onTime: 0 }), true)`);
    });

    await step("ima", async () => {
      const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
      const pickOpt = async re => { for (let i = 0; i < 150; i++) { const o = await opts(); const k = o.findIndex(x => re.test(x)); if (k >= 0) { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k}].click()`); await t.frames(4); return true; } if (!o.length && await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); } return false; };
      await g(`(${D}.setRegion("us"), ${CD}.reset(), ${CD}.S.home = { il_zaatar: 1, il_halva: 1, il_bomba: 1 }, true)`);
      await g(`(ctx.interiors.luluHome.warm().then(() => ctx.interiors.luluHome.enter({ exit: () => {} })), true)`);
      if (!await inRoom("luluHome", "home (Ima)")) return;
      await t.frames(30);
      await g(`(() => { const rt = ${R}, P = rt.byId.ima.p.obj.position; rt.lulu.obj.position.set(P.x + 2.2, 0, P.z + 1.2); return true; })()`); await t.frames(30);
      await g(`(() => { const rt = ${R}; rt.use(rt.hots.find(h => h.id === "ima")); return true; })()`);
      await t.frames(20); await shots("x-ima-asks", 4);
      await pickOpt(/Something from Israel/); await t.frames(10); await shots("y-ima-which", 4);
      await pickOpt(/Halva/);
      await t.frames(26); await shots("z-ima-carrying", 1);
      await t.until(`!!(__lulu3d.ctx.dialogOpen)`, "Ima's line", 20000);
      await t.frames(14); await shots("zz-ima-has-it", 4);
      await closeAll(); await leave();
      // Heshy, the hospital's waiting room
      await g(`(${CD}.S.home = { il_bomba: 1 }, ctx.interiors.hospital.warm().then(() => ctx.interiors.hospital.enter({ exit: () => {} })), true)`);
      if (await inRoom("hospital", "the hospital")) {
        await t.frames(30);
        await g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === "heshy"); rt.lulu.obj.position.set(h.x + 1.6, 0, h.z + 0.8); rt.use(h); return true; })()`);
        await pickOpt(/Something from Israel/);
        for (let i = 0; i < 200 && !(await t.L(`/owe you/.test((document.querySelector("#dialog.open") || { textContent: "" }).textContent)`)); i++) await t.frames(3);
        await t.frames(40); await shots("hb-heshy-owes-her", 4);
        await closeAll(); await leave();
      }
    });
  },
};
