// 💻 features/computer — HER COMPUTER in the world (roadmap 93 a): the laptop on the desk in her room is real (✋, she sits, the lid opens, the wide screen comes
// up, the game waits; closing it, she stands up), with a pad and the keys; a computer for everybody in the public rooms, on free floor; the phone keeps using
// and testing apps and has ONE row that says where making went, with the way there; nobody needs a phone for it; the switch off = everything as it was; not a coin.
module.exports = {
  name: "computer", viewport: { width: 1280, height: 720 },
  query: "&enable=world,foot,phone,decor,moveout,usables,pins,apps,appschool,phonestore,campus,town,cityhall,careers,hotel,airport,homes,interiors,together,computer&phonestore=1&appstier=0",
  save2d: { totalCoins: 777, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } },
  async run(t) {
    const H = require("../lib/computer.js")(t), { g, D, step } = H, prompt = () => t.L(`(document.querySelector("#slot-bottom") || {}).textContent || ""`);
    await t.L(`(localStorage.removeItem("lulu3dAppDrafts"), localStorage.removeItem("lulu3dApps"), true)`);
    if (!await H.play()) return; await g(`(ctx.traffic && (ctx.traffic.config.enabled = false, ctx.traffic.clear()), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`); const c0 = await H.coins();

    await step("the desk in her room", async () => {
      await t.until(`__lulu3d.ctx.decor.debug.spotAt("door")`, "her house stands", 20000); if (!await H.enter("luluHome", `(() => { const d = ctx.decor.debug.spotAt("door"); ctx.foot.pos.set(d.x, 0.05, d.z); ctx.foot.obj.position.copy(ctx.foot.pos); return ctx.decor.enter(); })()`)) return;
      t.check("a laptop stands on her desk, shut and dark: no picture made yet", await g(`(() => { const C = window.__interiors.room.data.computer; return C.P.id === "home" && C.lid.rotation.x > 1.4 && !C.g.getObjectByName("ComputerScreen").material.map; })()`));
      t.check("its ✋ is on free floor", await g(`(() => { const r = window.__interiors.room, u = r.data.computer.u; return ctx.usables.floorOk(r, u.x, u.z) && Math.hypot(u.x - 6.1, u.z + 1.75) < 1.3; })()`));
      await H.stand(); await g(`(window.__interiors.room.lulu.obj.rotation.y = 2.4, true)`); await t.frames(6); t.check("✋ Sit down at your laptop", /Sit down at your laptop/.test(await prompt()), await prompt());
      await t.tap(0); await t.until(`window.__interiors.room.data.sitting`, "she sits", 4000); t.check("she sits down, facing it", await g(`(() => { const r = window.__interiors.room; return r.luluPose.sit === true; })()`));
      if (!await t.until(`window.__lulu3d.ctx.computer.isOpen`, "the wide screen", 12000)) return; await t.frames(6);
      t.check("the lid is open, the screen lit; the game waits behind it", await g(`(() => { const C = window.__interiors.room.data.computer; return C.lid.rotation.x < 0 && !!C.g.getObjectByName("ComputerScreen").material.map && ctx.paused; })()`));
      t.check("a Kumquat Mini in her pocket, and still: she can make an app, and is told where somebody teaches it", await g(`ctx.apps.tier()`) === 0 && /Make an app/.test(await H.text()) && /Mrs\. Kern/.test(await H.text()) && await g(`${D}.WS.cap()`) === 12, await H.text());
      t.check("the desktop fits", await H.fits() === "ok", await H.fits()); await t.shot("desktop");
    });

    await step("the pad", async () => {
      const foc = () => t.L(`((document.querySelector("#lcApp .focus") || {}).textContent || "").trim()`); t.check("the ring starts on Make an app", /^Make an app/.test(await foc()), await foc());
      await t.tap(0); await t.frames(3); t.check("Ⓐ opens it", (await H.nav()).page === "new"); await t.tap(13); await t.tap(0); await t.frames(3); const n = await H.nav(); t.check("…and one more: an app that runs, code and phone side by side", n.page === "make" && await H.n(".lc-make.both #paItems") === 1 && await H.n(".lc-code .pw-card") > 3, JSON.stringify(n));
      await t.tap(5); await t.frames(3); t.check("R1: the next tab", await H.n("#lcApp #pwCode") === 1); await t.tap(4); await t.frames(3); t.check("L1: back", await H.n("#lcApp .pw-card") > 3);
      t.check("an app fits", await H.fits() === "ok", await H.fits()); await t.shot("app");
      await t.tap(1); await t.frames(3); t.check("Ⓑ: the desktop, with her app on it", (await H.nav()).page === "home" && /Your apps · 1 of 12/i.test(await H.text()) && await H.n(`#lcApp [data-draft^="my."]`) === 1);
      await t.tap(1); await t.frames(14); t.check("Ⓑ again: closed, she stands on free floor, the lid is shut, the game goes on", !await H.isOpen() && !await g(`ctx.paused`) && await g(`(() => { const r = window.__interiors.room, o = r.lulu.obj.position; return !r.data.sitting && ctx.usables.floorOk(r, o.x, o.z) && r.data.computer.lid.rotation.x > 1.2 && !r.data.computer.g.getObjectByName("ComputerScreen").material.map; })()`));
      t.check("closed, nothing of it runs", await g(`!${D}.RUN.rt && !${D}.RUN.timer && !ctx.computer.debug.CS.ro`) && !await t.L(`document.body.classList.contains("computer-open")`));
    });

    await step("the pause button, being taken away", async () => {
      await H.sit(); await t.tap(9); await t.frames(4); t.check("Start: the pause menu, the computer is put away", !await H.isOpen() && await H.n("#screenCard.pause-card, #screenCard .pause-menu") > 0); await t.tap(1); await H.settle();
      t.check("…and the game goes on", !await g(`ctx.paused`) && !await g(`window.__interiors.room.data.sitting`));
    });

    await step("her phone", async () => {
      t.check("a Mini has no Apps, as always", await g(`(ctx.phone.openPhone("apps"), ctx.phone._dbg.PH.app ? 1 : 0)`) === 0); await g(`(ctx.phone.closePhone(), ${D}.tier_(1), true)`); await H.settle();
      await g(`ctx.phone.openPhone("apps")`); await t.frames(4); const s = await H.text("#lpApp");
      t.check("a Kumquat 7: the app she made is there, nothing to move", await H.n(`#lpApp [data-draft^="my."]`) === 1 && /Made by you/.test(s), s);
      t.check("one row says where making went; in the room with the computer it says: right here", await H.n("#lpApp [data-way]") === 1 && await H.n(`#lpApp [data-draft="new"]`) === 0 && /Make and change apps/.test(s) && /right here/.test(s), s); await t.shot("phone");
      await H.click(`#lpApp [data-draft^="my."]`); t.check("a touch on her app RUNS it on her phone (testing is the phone's)", (await H.nav()).page === "app" && (await H.items()).length > 0 && await H.n("#lpApp .pw-tab") === 0);
      await H.click("#lpApp #paMore"); t.check("…its i page says where it is changed, not a button that does nothing", await H.n(`#lpApp [data-do="edit"]`) === 0 && await H.n("#lpApp [data-way]") === 1);
      await H.click("#lpBackBtn"); await H.click("#lpBackBtn"); await H.click(`#lpApp [data-open="k.notes"], #lpApp [data-open]`); t.check("Kumquat's own apps as always", (await H.nav()).page !== "home");
      await g(`(ctx.phone.closePhone(), true)`); await H.settle(); await H.leave();
      await g(`ctx.phone.openPhone("apps")`); await t.frames(4); for (let i = 0; i < 4 && (await H.nav()).page !== "home"; i++) await H.click("#lpBackBtn"); t.check("out on the street: which one is the nearest", /desk in your room/.test(await H.text("#lpApp [data-way]")), await H.text("#lpApp [data-way]"));
      await H.click("#lpApp [data-way]"); t.check("on the doorstep it says so", /right outside/.test(await H.text("#lpToast")), await H.text("#lpToast"));
      await g(`(ctx.phone.closePhone(), ctx.foot.pos.x += 45, true)`); await H.settle(); await g(`ctx.phone.openPhone("apps")`); await t.frames(4); await H.click("#lpApp [data-way]"); t.check("a touch puts it on her Map", await g(`ctx.pins.current`) === "home:ima" && /on your Map/.test(await H.text("#lpToast")), String(await g(`ctx.pins.current`)));
      t.check("nothing opens a computer from the street", await g(`ctx.computer.open()`) === false && await g(`ctx.apps.publish("my.1")`) === false); await g(`(ctx.phone.closePhone(), ctx.pins.clear("clear"), true)`); await H.settle();
    });

    for (const [room, id] of [["cityhall", "hall"], ["appsGreenhouse", "green"], ["kollege", "kollege"], ["hotelLobby", "tka"]]) await step(room, async () => {
      if (!await H.enter(room)) return; const o = await g(`(() => { const r = window.__interiors.room, C = r.data.computer; return C ? { id: C.P.id, u: !!C.u, ok: C.u && ctx.usables.floorOk(r, C.u.x, C.u.z), near: C.u ? Math.min(...r.hots.filter(h => h !== C.u.hot).map(h => Math.hypot(h.x - C.u.x, h.z - C.u.z))) : 0 } : null; })()`);
      t.check(`${room}: a computer for everybody, on free floor, clear of every other ✋`, !!o && o.id === id && o.u && o.ok && o.near > 1.2, JSON.stringify(o));
      if (!await H.sit()) return; t.check(`${room}: her app is on it`, await H.n(`#lcApp [data-draft^="my."]`) === 1); await H.close(); t.check(`${room}: she gets up on free floor`, await g(`(() => { const r = window.__interiors.room, o = r.lulu.obj.position; return ctx.usables.floorOk(r, o.x, o.z); })()`)); await H.leave();
    });

    await step("off, and Dina", async () => {
      await H.enter("luluHome");
      await g(`(ctx.computer.debug.SWITCH.on = false, true)`); await g(`ctx.phone.openPhone("apps")`); await t.frames(4); t.check("the switch off: making is on the phone again, all of it", await H.n("#lpApp [data-way]") === 0 && await H.n(`#lpApp [data-draft="new"]`) === 1 && await g(`${D}.WS.cap()`) === 3);
      await H.click(`#lpApp [data-draft^="my."]`); t.check("…her app opens in the Workshop there", (await H.nav()).page === "make" && await H.n("#lpApp .pw-tab") === 4); await g(`(ctx.phone.closePhone(), ctx.computer.debug.SWITCH.on = true, true)`); await H.settle();
      await g(`ctx.phone.openPhone("apps")`); await t.frames(4); t.check("switched on with the Workshop open: the phone goes to its own page, nothing is lost", (await H.nav()).page === "home" && await H.n("#lpApp [data-way]") === 1); await g(`(ctx.phone.closePhone(), true)`); await H.settle();
      t.check("the iPhone brake holds it back too", await g(`(() => { const N = ctx.native || (ctx.native = {}), was = Object.getOwnPropertyDescriptor(N, "active"), S = ctx.apps.debug.SWITCH; Object.defineProperty(N, "active", { value: true, configurable: true }); const a = ctx.computer.on; S.native = false; const b = ctx.computer.on; S.native = true; if (was) Object.defineProperty(N, "active", was); else delete N.active; return a && !b && ctx.computer.on; })()`));
      t.check("not in Dina's mode", await g(`(() => { const m = ctx.G.mode; ctx.G.mode = "dina"; const on = ctx.computer.on; ctx.G.mode = m; return on; })()`) === false);
    });
    await step("taken away", async () => {
      await H.sit(); await g(`(L3.emit("state", { from: "interior", to: "playing" }), true)`); await H.settle(); t.check("taken out of the room with the screen open: it is gone, and nothing stays paused", !await H.isOpen() && !await g(`ctx.paused`) && !await t.L(`document.body.classList.contains("computer-open")`));
    });
    t.check("not one coin (sitting down for the first time is a first go like any chair's)", (await H.coins()) - c0 <= 12, String((await H.coins()) - c0));
  },
};
