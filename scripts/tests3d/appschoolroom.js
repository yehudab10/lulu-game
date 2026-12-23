// 🌱 features/appschool — THE GREENHOUSE at Kumquat Park (roadmap 82): its own door (open at night, shut on Shabbos: the door says so), Mrs. Kern ASKS,
// the classroom's phone for somebody who has none that runs apps (no hidden gate: it goes home with her and runs what she makes), lesson 1 by thumb in
// the room, Yanky tries the app for real and its pip comes up, her shelf; later on a Kumquat 7 of her own her apps are simply there. No coins; the budget.
module.exports = {
  name: "appschoolroom",
  viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=world,campus,foot,useit,atmos,interiors,phonestore,perks,together,apps,phone,pins,homes,appschool",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, H = require("../lib/appschool.js")(t), L = `ctx.campus.debug`, S0 = 16000 + 2745;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.message || e).slice(0, 240)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => Math.round(m.wallet.coins))`);
    await t.L(`(localStorage.removeItem("lulu3dAppDrafts"), localStorage.removeItem("lulu3dApps"), true)`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.G.tutorial = false, ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ${L}.LIFE.force.hour = 22, ${L}.LIFE.force.shut = true, true)`);
    await g(`(() => { const s = ${S0} - 30, p = ctx.world.road.point(s, 20, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 20; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild(s); return true; })()`);
    if (!await t.until(`__lulu3d.ctx.campus.debug.C.spots.some(s => s.obj)`, "the park", 60000)) return;
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
    const door = `${L}.DOORS.find(d => d.id === "green")`, c0 = await coins();
    const toDoor = () => g(`(() => { const f = ${L}.doors.frame(${door}), F = ctx.foot.debug.F; F.pos.set(f.x + f.nx * 0.6, 0, f.z + f.nz * 0.6); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = Math.atan2(-f.nx, -f.nz); return true; })()`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`);
    const ff = () => t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward())`);
    /** Read on (each line shown whole, then a tap) until she is asked something, or it is over. → the answers offered */
    const read = async () => { for (let i = 0; i < 60; i++) { const o = await opts(); if (o.length) return o; if (!await g(`ctx.dialogOpen`)) { if (i > 4) return []; await t.frames(4); continue; } await ff(); await t.frames(2); if ((await opts()).length) continue; await t.L(`(() => { const d = document.getElementById("dialog"), r = d.getBoundingClientRect(); d.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: r.left + 40, clientY: r.top + 30 })); d.click(); return true; })()`); await t.frames(3); } return []; };
    const heard = async (clear = false) => { const s = await t.L(`(window.__said || []).join(" / ")`); if (clear) await t.L(`(window.__said = [], true)`); return s; };
    const answer = async re => { const o = await read(), i = o.findIndex(x => re.test(x)); if (i >= 0) { await t.L(`(() => { const b = document.querySelectorAll("#dialog .opt")[${i}]; b.click(); b.click(); return true; })()`); await t.frames(4); } return i >= 0; };
    const kern = () => g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "kern"); r.lulu.obj.position.set(0.3, 0, 0.2); if (h.enabled && !h.enabled()) return false; Promise.resolve(h.action(r)).catch(e => console.error(e)); return true; })()`);

    await step("the door", async () => {
      await toDoor(); await t.frames(4); await g(`(${L}.doors.enter(${door}), true)`); await t.frames(10);
      t.check("Shabbos: the greenhouse is shut too", await g(`ctx.state`) === "footRun" && await g(`${door}.open()`) === false);
      await g(`(${L}.LIFE.force.shut = false, true)`);
      t.check("ten at night: the park is closed, the greenhouse isn't (plants keep no office hours)", await g(`${L}.doors.parkOpen()`) === false && await g(`${door}.open()`) === true);
      await g(`(${L}.doors.enter(${door}), true)`);
      t.check("in she goes", await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`, "inside", 60000));
      await g(`(() => { const r = __interiors.room, say = r.say; r.say = function (w, x, o) { (window.__said = window.__said || []).push(x); return say.call(r, w, x, o); }; return true; })()`);
      await t.frames(30); const b = await g(`(() => { const r = ctx.renderer, rt = __interiors.room; r.info.autoReset = false; r.info.reset(); r.render(rt.set.scene, rt.set.camera); const o = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = true; return o; })()`);
      t.check("the budget: ≤ 90 draws, ≤ 150 k triangles", b.calls <= 90 && b.tris <= 150000, JSON.stringify(b));
      t.check("she stands clear of everything, and can reach Mrs. Kern, Yanky and her shelf", await g(`(() => { const r = __interiors.room, inCol = (x, z) => r.cols.some(c => c.on && x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1); return r.hots.every(h => { for (let a = 0; a < 6.3; a += 0.4) for (const k of [0, 0.4, 0.8]) { const x = h.x + Math.cos(a) * h.r * k, z = h.z + Math.sin(a) * h.r * k; if (!inCol(x, z) && x > r.bounds.x0 && x < r.bounds.x1) return true; } return false; }) && !inCol(r.lulu.obj.position.x, r.lulu.obj.position.z); })()`));
    });

    await step("no phone for apps", async () => {
      t.check("a Kumquat Mini: no Apps on it", await g(`ctx.apps.tier()`) === 0 && !await g(`ctx.apps.live()`));
      await kern(); await t.frames(4); const o = await read();
      t.check("Mrs. Kern says who she is, then asks; every row is a thing to do", /kugel recipe/.test(await heard()) && /Make an app/.test(o[0]) && /Not now/.test(o[o.length - 1]) && o.length === 4, o.join(" | "));
      await answer(/pip/); const o2 = await read(); t.check("a question doesn't end the talk", o2.some(x => /Make an app/.test(x)) && /A pip is a seed/.test(await heard()));
      await answer(/Make an app/); await read();
      t.check("she has no phone that runs apps: Mrs. Kern lends her the classroom's", /classroom's/.test(await heard()) && (await H.S()).loan === 1);
      if (!await t.until(`__lulu3d.ctx.phone.isOpen`, "the phone comes up on the lesson", 10000)) return; await t.frames(4);
      t.check("…on the lesson, at its first line (what Mrs. Kern said aloud isn't said twice)", await H.beat() === "home:press" && /Press it/.test(await H.bar()), await H.beat() + " " + await H.bar());
      t.check("the loan runs what she makes and nothing else", await g(`ctx.apps.loan && ctx.apps.live() && ctx.apps.slots() === 0`));
      await H.lesson1(); t.check("lesson 1, by thumb", await H.beat() === "home:bye", await H.beat() + " " + H.miss.join(" | ")); await heard(true); await H.go();
      t.check("Done: the phone goes down and Yanky is there", !await g(`ctx.phone.isOpen`) && await g(`(() => { const r = __interiors.room, y = r.byId.yanky.p.obj.position, l = r.lulu.obj.position; return Math.hypot(y.x - l.x, y.z - l.z) < 1.7; })()`));
      await t.frames(20); const o3 = await read();
      t.check("he reads her own words off it, and believes them", /Lost again\?/.test(await heard()) && /your mother's house/.test(await heard()), await heard());
      t.check("Mrs. Kern offers the next one; no is an answer", /Next: It remembers/.test(o3[0]) && o3.length === 2, o3.join(" | ")); await answer(/enough/); await read(); await t.frames(30);
      t.check("a plant stands in her pot, and on her shelf", await g(`(() => { const d = __interiors.room.data; return d.grow === 1 && d.table.plant.children.length > 5 && d.shelf.children.length === 4; })()`));
      t.check("Yanky goes back to his watering", await t.until(`!window.__interiors.room.data.goY`, "Yanky walks back", 20000));
    });

    await step("the loan goes home with her", async () => {
      await g(`ctx.phone.openPhone("apps")`); await t.frames(5); const s = await t.L(`document.getElementById("lpApp").textContent`);
      t.check("her phone has Apps now: her app, the lessons, and whose phone it is", /Lost Again/.test(s) && /Lessons with Mrs\. Kern/.test(s) && /on loan from the greenhouse/.test(s) && !/Pump Finder/.test(s), s);
      t.check("it fits", await H.fits() !== "no app" && !/sideways/.test(await H.fits()));
      await H.thumb(`#lpApp [data-draft="my.1"]`); await g(`(ctx.pins.clear("clear"), true)`); await H.press(); t.check("her app works on it", await g(`ctx.pins.current`) === "home:ima");
      await H.thumb("#lpBackBtn"); await H.thumb(`#lpApp [data-draft="new"]`); await H.thumb(`#lpApp [data-new="blank"]`); t.check("she can start one of her own on it", (await H.drafts()).length === 2);
      await g(`(ctx.apps.debug.tier_(1), ctx.apps.debug.NAV.page = "home", ctx.phone.closePhone(), true)`); await t.frames(6); await g(`ctx.phone.openPhone("apps")`); await t.frames(4);
      const u = await t.L(`document.getElementById("lpApp").textContent`); t.check("with a Kumquat 7 of her own: everything a 7 has, and her apps", /Pump Finder/.test(u) && /Lost Again/.test(u) && !/on loan/.test(u), u);
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(6);
    });
    await step("the pad", async () => {
      await g(`(ctx.apps.debug.tier_(1), true)`); await kern(); await answer(/Next: It remembers/); await read();
      if (!await t.until(`__lulu3d.ctx.phone.isOpen`, "the phone, lesson 2", 10000)) return; await t.frames(6);
      const seen = []; for (let i = 0; i < 14 && (await H.beat()) === "remember:count"; i++) { seen.push(await t.L(`(() => { const f = document.querySelector("#lpApp .focus"); return f ? f.textContent.trim().slice(0, 16) : "-"; })()`)); await t.tap((await t.L(`!!document.querySelector("#lpApp .as-glow.focus")`)) ? 0 : (await t.L(`!!document.querySelector("#asBar [data-as].focus")`)) ? 0 : 13); await t.frames(6); }
      t.check("with a controller the ring stands on what to press next", await H.beat() === "remember:show", seen.join(" > "));
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(6);
    });
    t.check("not one coin came or went", await coins() === c0);
    await step("the way out", async () => { await g(`(__interiors.room.leave(), true)`); t.check("back on the plaza", await t.until(`__lulu3d.state === "footRun"`, "back out", 30000)); });
    t.check("every touch landed on what she could see", !H.miss.length, H.miss.slice(0, 6).join(" | "));
  },
};
