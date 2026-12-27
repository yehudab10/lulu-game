// 💻🌱 features/computer + features/appschool — THE LESSONS AT A COMPUTER (roadmap 93 a): in the greenhouse Mrs. Kern asks, Lulu walks over and sits down at the classroom's
// computer, plays lesson 1 by thumb, Yanky tries it; no phone is lent any more (a Mini is no obstacle), one on loan stays hers; a lesson begun before is where she left it, on
// her own laptop, side by side and upright; the phone's one row says it is waiting.
module.exports = {
  name: "computerschool", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=world,campus,foot,useit,usables,atmos,interiors,phonestore,together,apps,phone,pins,homes,decor,appschool,computer&phonestore=1",
  save2d: { totalCoins: 300, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const C = require("../lib/computer.js")(t), H = require("../lib/appschool.js")(t, "#lcApp"), { g, D, step } = C;
    await t.L(`(localStorage.removeItem("lulu3dAppDrafts"), localStorage.removeItem("lulu3dApps"), true)`); if (!await C.play()) return; const c0 = await C.coins();
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`), ff = () => t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward())`);
    const tapDialog = () => t.L(`(() => { const d = document.getElementById("dialog"), r = d.getBoundingClientRect(); d.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: r.left + 20, clientY: r.top + 20 })); d.click(); return true; })()`);
    const read = async () => { for (let i = 0; i < 60; i++) { const o = await opts(); if (o.length) return o; if (!await g(`ctx.dialogOpen`)) { if (i > 4) return []; await t.frames(4); continue; } await ff(); await t.frames(2); if ((await opts()).length) continue; await tapDialog(); await t.frames(3); } return []; };
    const answer = async re => { const o = await read(), i = o.findIndex(x => re.test(x)); if (i >= 0) { await t.L(`(() => { const b = document.querySelectorAll("#dialog .opt")[${i}]; b.click(); b.click(); return true; })()`); await t.frames(4); } return i >= 0; };
    const said = () => t.L(`(window.__said || []).join(" / ")`), kern = () => g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "kern"); r.lulu.obj.position.set(0.3, 0, 0.2); Promise.resolve(h.action(r)).catch(e => console.error(e)); return true; })()`);

    await step("the greenhouse", async () => {
      if (!await C.enter("appsGreenhouse")) return; await g(`(() => { const r = __interiors.room, say = r.say; r.say = function (w, x, o) { (window.__said = window.__said || []).push(x); return say.call(r, w, x, o); }; return true; })()`);
      t.check("a Kumquat Mini in her pocket", await g(`ctx.apps.tier()`) === 0); await kern(); await t.frames(4); await answer(/Make an app/); await read();
      t.check("Mrs. Kern lends nothing: the computer is right there", !(await H.S()).loan && /The computer doesn't mind/.test(await said()) && !/classroom's/.test(await said()), await said());
      if (!await t.until(`window.__lulu3d.ctx.computer.isOpen`, "she walks over, sits down, and it opens", 20000)) return; await t.frames(20);
      t.check("on the lesson, at its first line", await H.beat() === "home:press" && /Press it/.test(await H.bar()), await H.beat() + " " + await H.bar()); t.check("it fits", await C.fits() === "ok", await C.fits()); await t.shot("lesson-up");
      t.check("only what the lesson needs: App and Steps", await t.L(`[...document.querySelectorAll("#lcApp .pw-tab")].map(b => b.textContent).join()`) === "App,Steps");
      await H.press(); await H.go(); await t.frames(3); t.check("on the cards the app stays in sight, small, above them", await C.n(".lc-make.mini #paItems") === 1 && /card is one step|cards/i.test(await H.bar()), await H.bar()); await t.shot("lesson-cards"); await H.glow(); await H.idea(); await H.glow(); await H.idea(); await H.glow(); await H.glow(); await H.glow(); await H.go(); await H.press(); await H.go(); await H.glow(); await H.idea();
      t.check("lesson 1, by thumb", await H.beat() === "home:bye", await H.beat() + " " + H.miss.join(" | ")); t.check("“it's yours”, not “it's on your phone”", /it's yours/.test(await H.bar()), await H.bar()); await H.go(); await t.frames(20);
      t.check("Done: the screen goes down, she is on her feet, Yanky beside her", !await C.isOpen() && await g(`(() => { const r = __interiors.room, y = r.byId.yanky.p.obj.position, l = r.lulu.obj.position; return !r.data.sitting && Math.hypot(y.x - l.x, y.z - l.z) < 2; })()`)); await t.shot("yanky");
      // (the plants are the room's: the camera steps round them. It stood inside a bush, half of this talk was leaf)
      await t.frames(20); const bush = await t.L(`import("three").then(T => { const r = __interiors.room, c = r.set.camera, P = c.position, B = r.rayRoots().filter(o => !o.isMesh && o.children.some(m => m.name === "BakedThing")), box = new T.Box3(); return { known: B.length, in: B.filter(o => box.setFromObject(o).expandByScalar(-0.1).containsPoint(P) && box.getSize(new T.Vector3()).x < 2).length }; })`);
      t.check("the talk is seen from outside the bushes", bush.known >= 4 && bush.in === 0, JSON.stringify(bush));
      const o = await read(); t.check("he tries it, and she offers the next", /Next: It remembers/.test(o[0]) && /mother's house/.test(await said()), o.join(" | ")); await answer(/Next/); await read();
      if (!await t.until(`window.__lulu3d.ctx.computer.isOpen`, "back on the chair", 20000)) return; await t.frames(8); t.check("lesson 2, on the same app", await H.beat() === "remember:count", await H.beat()); await C.close(); await C.leave();
    });
    await step("on her own laptop", async () => {
      await g(`(${D}.tier_(1), true)`); await C.enter("luluHome"); await g(`ctx.phone.openPhone("apps")`); await t.frames(4); t.check("the phone's row: her lesson waits at a computer", /Your lesson waits/.test(await C.text("#lpApp [data-way]")) || /right here/.test(await C.text("#lpApp [data-way]")), await C.text("#lpApp [data-way]")); await g(`(ctx.phone.closePhone(), true)`); await C.settle();
      await C.sit(); t.check("the desktop has the lessons, on where she stopped", /Go on: It remembers/.test(await C.text("#lcApp [data-as-door]")), await C.text()); await t.frames(10); await H.thumb("#lcApp [data-as-door]"); t.check("three lessons, all open", await C.n("#lcApp [data-les]") === 3); t.check("the page fits", await C.fits() === "ok", await C.fits()); await H.thumb(`#lcApp [data-les="remember"]`);
      t.check("…at the same line", await H.beat() === "remember:count", await H.beat()); await C.size(844, 390); await t.until(`!!document.querySelector(".lc-make.both")`, "laid out again", 5000); await H.go(); await t.frames(3); await H.glow(); t.check("sideways: her card on the left, the app running on the right, the bar under it", await C.n(".lc-make.both #paItems") === 1 && await C.n("#asBar") === 1 && await C.fits() === "ok", await C.fits()); await t.shot("lesson-side");
      await H.glow(); await H.glow(); t.check("a step in", await H.beat() === "remember:show", await H.beat() + " " + H.miss.slice(-3).join(" | ")); await H.glow(); await H.idea(); await H.go(); for (let i = 0; i < 3; i++) await H.press(); t.check("three presses beside the code: it counts", await H.beat() === "remember:forget", await H.beat()); await C.size(1280, 720); await t.frames(4); await t.shot("lesson-wide"); await C.close();
    });
    await step("a phone on loan stays hers", async () => {
      await g(`(ctx.appschool.debug.S.loan = 1, ${D}.tier_(0), true)`); await g(`ctx.phone.openPhone("apps")`); await t.frames(4); const s = await C.text("#lpApp"); t.check("it runs the app she made, and says whose it is", /on loan from the greenhouse/.test(s) && await C.n(`#lpApp [data-draft^="my."]`) === 1 && await C.n("#lpApp [data-way]") === 1 && !/Pump Finder/.test(s), s);
      await C.click(`#lpApp [data-draft^="my."]`); t.check("…really", (await C.nav()).page === "app" && await C.n("#paItems .pa-btn") === 1); await g(`(ctx.phone.closePhone(), true)`);
    });
    t.check("not one coin from it", (await C.coins()) - c0 <= 12, String((await C.coins()) - c0)); t.check("every touch landed on what she could see", !H.miss.length, H.miss.slice(0, 6).join(" | "));
  },
};
