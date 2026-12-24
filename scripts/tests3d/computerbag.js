// 💻 The Latke To Go (roadmap 93 b): a computer in her bag. From the phone's row and from 🔑 My stuff; standing up it says what it needs, driving it says pull over; on a bench outdoors,
// on a chair indoors, in the parked car it opens, with the laptop on her lap while it is; closed, she sits there as before and the game goes on. Without it, everything as in part (a).
module.exports = {
  name: "computerbag", viewport: { width: 960, height: 540 },
  query: "&enable=town,world,foot,phone,decor,usables,useit,pins,apps,appschool,phonestore,interiors,atmos,computer&phonestore=1&appstier=1",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } },
  async run(t) {
    const H = require("../lib/computer.js")(t), { g, D, step } = H, apps = async () => { await g(`ctx.phone.openPhone("apps")`); await t.frames(4); for (let i = 0; i < 4 && (await H.nav()).page !== "home"; i++) await H.click("#lpBackBtn"); }, shut = async () => { await g(`(ctx.phone.closePhone(), true)`); await t.frames(4); }, lap = () => g(`!!ctx.computer.debug.lap.LAP.mine`);
    await t.L(`(localStorage.removeItem("lulu3dAppDrafts"), localStorage.removeItem("lulu3dApps"), true)`); if (!await H.play()) return; await g(`(ctx.traffic && (ctx.traffic.config.enabled = false, ctx.traffic.clear()), true)`);
    await step("before she has one", async () => { await apps(); t.check("the row says where the nearest is", /Make and change apps/.test(await H.text("#lpApp [data-way]"))); await shut(); t.check("nothing opens on the street", await g(`ctx.computer.open()`) === false && !(await g(`ctx.phone.where().mine`)).includes("laptop")); });
    await step("on the street", async () => {
      t.check("bought", (await g(`ctx.computer.buy("togo")`)).ok); await apps(); t.check("the row opens hers now", /Open your laptop/.test(await H.text("#lpApp [data-way]"))); await H.click("#lpApp [data-way]"); t.check("standing up: it says what it needs, nothing opens", /bench, a chair or the car/.test(await H.text("#lpToast")) && !await H.isOpen(), await H.text("#lpToast")); await shut();
      const mb = await g(`(() => { const F = ctx.foot.debug.F, l = ctx.useit.debug.seatsNear(F.pos.x, F.pos.z, 1e6); if (!l.length) return null; const b = l[Math.floor(l.length / 2)], fx = Math.sin(b.rot), fz = Math.cos(b.rot), x = b.x + fx * 2.1, z = b.z + fz * 2.1; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(-fx, -fz); return true; })()`); if (!t.check("a bench", !!mb)) return;
      await t.frames(8); await t.key("e"); if (!await t.until(`!!__lulu3d.ctx.useit.sitting`, "she sits", 10000)) return; await t.frames(40); await g(`(ctx.phone.openPhone("mine", { pin: "laptop" }), true)`); await t.frames(5); t.check("🔑 My stuff has it too (a phone without Apps)", /Open it here/.test(await H.text("#lpApp"))); await H.click(`#lpApp [data-ml="open"]`);
      if (!await t.until(`__lulu3d.ctx.computer.isOpen`, "it opens on the bench", 6000)) return; await t.frames(4); t.check("on her lap, open; the phone is away; the game waits", await lap() && !await g(`ctx.phone.isOpen`) && await g(`ctx.paused`)); t.check("it fits", await H.fits() === "ok", await H.fits()); await H.click(`#lcApp [data-draft="new"]`); await H.click(`#lcApp [data-new="4"]`); t.check("she makes an app out there", (await g(`ctx.apps.drafts()`)).length === 1 && await H.n("#paItems") === 1);
      await H.close(); t.check("closed: she still sits, the laptop is away, the game goes on", !!await g(`!!ctx.useit.sitting`) && !await lap() && !await g(`ctx.paused`));
      if (process.argv.includes("--shots")) { await g(`(window.__l = ctx.computer.debug.lap.put(ctx.foot.obj), ctx.cam.free && (ctx.cam.free.yaw += 2.4), true)`); await t.frames(20); await t.shot("bench"); await g(`(window.__l.off(), true)`); }
      await g(`ctx.useit.debug.standUp()`); await t.until(`!__lulu3d.ctx.useit.sitting`, "up", 10000);
    });
    await step("on a chair, at home", async () => {
      if (!await H.enter("luluHome")) return; t.check("standing in a room without sitting: no", await g(`ctx.computer.debug.bagWhy()`) === "stand"); await g(`(() => { const r = __interiors.room, u = r.data.usables.find(u => u.K.hold && u.kind === "sit" && u.id !== "computer"); ctx.usables.use(r, u); return true; })()`); await t.frames(20);
      t.check("on any chair it opens", await g(`ctx.computer.debug.openBag()`) === true && await lap()); await t.frames(4); await H.close(); t.check("…and closes: still on the chair", !!await g(`!!__interiors.room.data.sitting`) && !await lap()); await g(`(ctx.usables.standUp(__interiors.room), true)`); await H.settle(); await H.leave();
    });
    await step("in the car", async () => {
      await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); if (!await t.until(`__lulu3d.state === "playing"`, "driving", 60000)) return; await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.car.vx = 0, ctx.car.vz = 20, true)`); t.check("driving: pull over first", await g(`ctx.computer.debug.bagWhy()`) === "moving");
      await g(`(ctx.car.vx = ctx.car.vz = 0, true)`); t.check("standing still: it opens in the car", await g(`ctx.computer.debug.openBag()`) === true); await t.frames(4); t.check("her app is on it", await H.n(`#lcApp [data-draft^="my."]`) === 1); await H.close(); t.check("and she drives on", !await g(`ctx.paused`) && await g(`ctx.state`) === "playing");
    });
  },
};
