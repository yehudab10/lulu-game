// 🐾 PETS (roadmap 65, ci/pets; features/pets — the owner 2026-12-11: "a pet store and system in place. Must be viewable for
// all players. Must be integrated nicely."). Played in the real game:
//   • the service: adopting PAYS (never below 0), the cap, a picked name, who comes along, food from the bag, clothes
//   • money only goes IN: nothing here ever raises the wallet
//   PETS_PART=<names> runs only those parts.
const PART = (process.env.PETS_PART || "").split(",").filter(Boolean);
module.exports = {
  name: "pets",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,useit,foot,homes,interiors,pins,unstuck,moves,decor,pets,play",
  save2d: { totalCoins: 3000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { if (PART.length && !PART.includes(label)) return; try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => g(`ctx.pets.debug.coins()`);

    await step("service", async () => {
      t.check("ctx.pets is there and on (the test page enabled it)", await g(`!!ctx.pets && ctx.pets.on() === true`));
      t.check("7 species, a dog with 3 looks, each look priced", await g(`(() => { const s = ctx.pets.species(); return s.length === 7 && s[0].id === "dog" && s[0].looks.length === 3 && s.every(x => x.looks.every(l => l.price > 0) && x.names.length >= 6); })()`));
      await g(`(ctx.pets.debug.reset(), ctx.pets.debug.setDay("2026-12-14"), true)`);
      const c0 = await coins();
      const price = await g(`ctx.pets.species()[0].looks[0].price`);
      const a = await g(`ctx.pets.adopt("dog", { look: "fluffy", name: 2 })`);
      await t.frames(3);
      t.check("adopting a dog works and PAYS its fee", a.ok && a.pet.species === "dog" && (await coins()) === c0 - price, JSON.stringify(a));
      t.check("its name is the picked one", a.pet.name === (await g(`ctx.pets.names("dog")[2]`)));
      t.check("the first pet comes along", await g(`ctx.pets.active() && ctx.pets.active().id === ${JSON.stringify(a.pet.id)}`));
      const poor = await g(`(() => { const r = []; for (let i = 0; i < 6; i++) r.push(ctx.pets.adopt("parrot")); return r; })()`);
      await t.frames(3);
      t.check("when she can't pay, nothing is adopted and the wallet never goes below 0", poor.some(r => !r.ok && r.why === "poor") && (await coins()) >= 0 && (await g(`ctx.pets.mine().length`)) <= 4, JSON.stringify(poor.map(r => r.ok || r.why)));
      const f = await g(`ctx.pets.adopt("goldfish", { free: true })`);
      t.check("a free goldfish (a gift) costs nothing and stays home", f.ok && f.price === 0 && f.pet.comes === "home" && !(await g(`ctx.pets.setActive(${JSON.stringify(f.pet.id)})`)));
      while ((await g(`ctx.pets.cap().left`)) > 0) await g(`ctx.pets.adopt("hamster", { free: true })`);
      t.check("the cap: a fifth pet is refused (full)", (await g(`ctx.pets.adopt("turtle", { free: true }).why`)) === "full" && (await g(`ctx.pets.canAdopt("turtle").why`)) === "full");

      // food + clothes
      await g(`(ctx.pets.debug.S.list[0].mood = 40, true)`);
      t.check("no food yet → feed says none", (await g(`ctx.pets.feed().why`)) === "none");
      const c1 = await coins();
      const b = await g(`ctx.pets.buy("kibble")`);
      await t.frames(3);
      t.check("a bag of kibble is paid for and lands in the bag", b.ok && (await coins()) === c1 - b.price && (await g(`ctx.pets.bag().kibble`)) === 5, JSON.stringify(b));
      t.check("feeding raises the mood and uses the bag", (await g(`ctx.pets.feed().ok`)) && (await g(`ctx.pets.active().mood`)) > 40 && (await g(`ctx.pets.bag().kibble`)) === 4);
      t.check("a free bandana goes straight on (everyone will see it)", (await g(`ctx.pets.give("bandana", { pet: ctx.pets.active().id }).ok`)) && (await g(`ctx.pets.active().wear.neck`)) === "bandana");
      t.check("the wire form of the active pet is ≤ 9 characters and reads back", await g(`(() => { const w = ctx.pets.toWire(ctx.pets.debug.S.list[0]); const b = ctx.pets.fromWire(w); return w.length <= 9 && b.sp === "dog" && b.wear.neck === "bandana"; })()`));
      t.check("pets wait at the shul's, the court's, the casino's, the yeshiva's, the hospital's door; come into her home", await g(`["shul", "courthouse", "roadsideCourt", "casino", "yeshiva", "hospital", "cityhall", "bank", "home"].every(id => ctx.pets.waitsAt(id)) && !ctx.pets.waitsAt("luluHome") && !ctx.pets.waitsAt("realestateHouse")`));
      const cEnd = await coins();
      await g(`(() => { for (let i = 0; i < 20; i++) { ctx.pets.petted(); ctx.pets.played(); ctx.pets.trick(null, "sit"); } return true; })()`);
      await t.frames(5);
      t.check("petting, playing and tricks never pay a coin (earn is off in this page)", (await coins()) === cEnd);
    });

    const W = `ctx.pets.world.W`;
    const reset = async (sp, look, extra = "") => { await g(`(ctx.pets.debug.reset(), ctx.pets.debug.setDay("2026-12-14"), ctx.pets.adopt(${JSON.stringify(sp)}, { look: ${JSON.stringify(look)}, free: true }), ${extra || "true"}, true)`); await t.frames(4); };
    const shots = async name => { for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(8); await t.shot(`${name}-${w}x${h}`); } await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4); };
    const draws = () => g(`(() => { const i = ctx.renderer.info.render; return { calls: i.calls, tris: i.triangles }; })()`);

    await step("car", async () => {
      await reset("dog", "goofy");
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await t.until(`__lulu3d.state === "playing"`, "a drive starts");
      await g(`(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
      await t.frames(20);
      t.check("in the car: the dog is in the passenger seat, on the car's own body (it leans with it)", await g(`${W}.where === "car" && ${W}.comp.group.parent === ctx.car.tilt && ${W}.comp.group.visible && ${W}.comp.group.position.x < 0`), JSON.stringify(await g(`({ where: ${W}.where, log: ${W}.log })`)));
      t.check("… sitting up (the ride clip), and the wire says c", await g(`${W}.comp.animal.clip === "ride" && ctx.pets.wireNow()[1] === "c"`));
      await g(`(ctx.car.vF = 26, ctx.car.vz = 0, true)`);
      await t.hold(7, 1); await t.frames(50);
      t.check("at speed a dog's ears flap", (await g(`${W}.comp.animal.L.flap`)) > 0.3, String(await g(`[${W}.comp.animal.L.flap, ctx.car.vF]`)));
      const hy = await g(`(() => { const v = new ctx.THREE.Vector3(); ${W}.comp.animal.bone("head").getWorldPosition(v); return v.y - ctx.car.pos.y; })()`);
      t.check(`its head is up where you can see it over the door (${hy.toFixed(2)} m above the road)`, hy > 1.2 && hy < 1.75);
      await g(`(ctx.car.vF = 0, ctx.cam && ctx.cam.free && ctx.cam.free.reset && ctx.cam.free.reset(ctx.car.h + 2.5), ctx.cam && ctx.cam.snap && ctx.cam.snap(), true)`); await t.frames(12);
      await t.shot("car"); await shots("car");
      await t.hold(7, 0);
      await g(`(ctx.car.vF = 0, ctx.car.vx = 0, ctx.car.vz = 0, true)`); await t.frames(20);
    });

    await step("foot", async () => {
      if (await g(`ctx.state`) !== "playing") { await reset("dog", "goofy"); await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`__lulu3d.state === "playing"`, "a drive starts"); await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`); }
      const d0 = await draws();
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "she is walking");
      await t.frames(30);
      t.check("she gets out: the dog is out with her, on the ground", await g(`${W}.where === "foot" && ${W}.comp.group.parent === ctx.scene && ${W}.comp.group.visible`), JSON.stringify(await g(`${W}.log`)));
      await t.frames(70);
      const sat = await g(`({ st: ${W}.comp.state, clip: ${W}.comp.animal.clip, d: Math.hypot(${W}.comp.x - ctx.foot.pos.x, ${W}.comp.z - ctx.foot.pos.z) })`);
      t.check("she stands still: it comes to her and sits", sat.st === "sit" && sat.clip === "sit" && sat.d < 2.2, JSON.stringify(sat));
      await shots("foot-sit");
      // walk: it trots along, ahead of her
      await t.stick(0, -1); await t.frames(90);
      const wk = await g(`(() => { const c = ${W}.comp, p = ctx.foot.pos, h = ctx.foot.facing, v = ctx.foot.vel; return { clip: c.animal.clip, v: c.v, ahead: (c.x - p.x) * Math.sin(h) + (c.z - p.z) * Math.cos(h), d: Math.hypot(c.x - p.x, c.z - p.z), her: Math.hypot(v.x, v.z) }; })()`);
      t.check("she walks: the dog trots along a little AHEAD of her, never left behind", ["walk", "trot", "run"].includes(wk.clip) && wk.v > 0.5 && wk.ahead > 0 && wk.d < 5, JSON.stringify(wk));
      // 📸 the camera comes out: the pet stays in the picture, and a tree's leaves before the lens thin out as they do while she walks
      if (await g(`!!(ctx.play && ctx.play.openPhoto) && ctx.play.openPhoto("test")`)) { await t.frames(12); const ph = await g(`import("./js/core/seethrough.js").then(m => ({ st: ctx.state, vis: ${W}.comp.group.visible, see: m.SEE.on }))`);
        t.check("📸 photo mode: her dog is in it, and nothing's leaves are before her", ph.st === "playPhoto" && ph.vis && ph.see, JSON.stringify(ph)); await g(`(ctx.play.photo.close(), true)`); await t.frames(6); } else t.check("📸 photo mode opens", false);
      await shots("foot-walk");
      await t.stick(0, 0); await t.frames(60);
      // ✋: the prompt names it; pet it
      // (only what stands there now, as the game asks: a knock with no door, crates with nothing left to scrub have no words)
      const lab = await g(`(ctx.foot.spots().filter(s => typeof s.pos !== "function" || s.pos()).map(s => (typeof s.label === "function" ? s.label() : s.label)).filter(Boolean).find(l => /🐾/.test(l)) || "")`);
      t.check("✋ on it shows its picked name", /KUGEL/.test(lab), lab);
      const m0 = await g(`ctx.pets.active().mood`), c0 = await coins();
      await g(`(ctx.pets.world.doPet(ctx.pets.world.activeRaw()), true)`); await t.frames(6);
      t.check("petting: it wiggles (the happy clip), the mood goes up, no coins", (await g(`${W}.comp.animal.clip`)) === "happy" && (await g(`ctx.pets.active().mood`)) > m0 && (await coins()) === c0);
      await t.frames(50);
      // fetch
      await g(`(ctx.pets.give("ball"), ctx.pets.world.throwBall(ctx.pets.world.activeRaw()), true)`);
      await t.frames(20);
      t.check("the ball flies and the dog RUNS after it", await g(`!!${W}.fetch && ${W}.ball.group.parent && ["run", "idle"].includes(${W}.comp.animal.clip)`), JSON.stringify(await g(`({ f: ${W}.fetch && ${W}.fetch.phase, clip: ${W}.comp.animal.clip })`)));
      await t.until(`__lulu3d.${W}.fetch && __lulu3d.${W}.fetch.phase === "back"`, "it picks the ball up", 20000);
      t.check("the ball is in its mouth on the way back", await g(`${W}.ball.group.parent && ${W}.ball.group.parent.isBone`));
      await shots("fetch");
      await t.until(`!__lulu3d.${W}.fetch`, "it brings the ball back and the game ends", 30000);
      t.check("fetch counted as play (mood), and paid nothing but a first", (await g(`ctx.pets.debug.S.list[0].plays`)) === 1 && (await coins()) - c0 <= 12);
      // a trick over real days
      const tr = await g(`(() => { const p = ctx.pets.world.activeRaw(), T = ctx.pets.tricks()[0]; const r = []; for (let i = 0; i < 3; i++) r.push(ctx.pets.world.doTrick(p, T)); return { r, knows: ctx.pets.tricks()[0].knows, clip: ${W}.comp.animal.clip }; })()`);
      t.check("three asks teach it SIT; it does it", tr.knows && tr.clip === "sit", JSON.stringify(tr));
      const tr2 = await g(`(() => { const p = ctx.pets.world.activeRaw(), T = ctx.pets.tricks()[1]; for (let i = 0; i < 5; i++) ctx.pets.world.doTrick(p, T); const a = ctx.pets.tricks()[1].knows; ctx.pets.debug.setDay("2026-12-15"); ctx.pets.world.doTrick(p, T); return [a, ctx.pets.tricks()[1].knows]; })()`);
      t.check("PAW does not come the same day; the next real day it does", tr2[0] === false && tr2[1] === true, JSON.stringify(tr2));
      await t.frames(20); await shots("trick-paw");
      const d1 = await draws();
      console.log(`    cost on foot with a dog: ${d1.calls - d0.calls >= 0 ? "+" : ""}${d1.calls - d0.calls} draws vs driving, ${d1.tris} triangles in view`);
      // the wire
      const w = await g(`ctx.pets.wireNow()`);
      t.check("the wire: [form, letter, dx, dz, heading] — small integers", Array.isArray(w) && w.length === 5 && typeof w[0] === "string" && w[0].length <= 9 && /^[wsl]$/.test(w[1]) && w.slice(2).every(Number.isInteger) && JSON.stringify(w).length <= 34, JSON.stringify(w));
      // back in the car: never left behind
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.x += 40; return true; })()`); await t.frames(10);
      t.check("she is suddenly 40 m away: the dog is with her again (never left behind)", (await g(`Math.hypot(${W}.comp.x - ctx.foot.pos.x, ${W}.comp.z - ctx.foot.pos.z)`)) < 4);
    });

    await step("species", async () => {
      for (const [sp, look] of [["cat", "tabby"], ["rabbit", "lop"], ["parrot", "green"]]) {
        await reset(sp, look); await t.frames(40);
        const o = await g(`({ where: ${W}.where, vis: ${W}.comp.group.visible, clip: ${W}.comp.animal.clip, sp: ${W}.comp.sp, par: ${W}.comp.group.parent === ctx.foot.obj })`);
        t.check(`a ${sp} comes along (${sp === "parrot" ? "on her shoulder" : "on the ground"})`, o.vis && o.sp === sp && (sp === "parrot" ? o.where === "shoulder" && o.par : o.where === "foot"), JSON.stringify(o));
        await t.stick(0, -1); await t.frames(60); await t.stick(0, 0); await t.frames(10);
        await shots(`along-${sp}`);
      }
      await reset("goldfish", "gold"); await t.frames(10);
      t.check("a goldfish does not come along (nothing follows her)", await g(`!${W}.comp && ctx.pets.active() === null && ctx.pets.wireNow() === null`));
    });

    await step("dina", async () => {
      await reset("dog", "fluffy"); await t.frames(10);
      const live0 = await g(`ctx.pets.live()`);
      await g(`(ctx.G.mode = "dina", true)`); await t.frames(6);
      t.check("never in Dina's mode: no pet, nothing to adopt", live0 && await g(`!ctx.pets.live() && ctx.pets.active() === null && !${W}.comp && ctx.pets.adopt("cat", { free: true }).why === "off"`));
      await g(`(ctx.G.mode = "cruise", true)`); await t.frames(6);
    });

    const RT = `import("./js/features/interiors/engine.js").then(m => m.current())`;
    const leave = async () => { await t.L(`import("./js/features/interiors/engine.js").then(m => { const rt = m.current(); if (rt) rt.leave(); return true; })`); await t.until(`__lulu3d.state !== "interior"`, "she is out again", 30000); await t.frames(20); };
    await step("waits", async () => {
      await reset("dog", "goofy"); await t.frames(30);
      if (!await g(`ctx.state === "footRun"`)) { t.check("waits: on foot first", false); return; }
      const ok = await g(`ctx.foot.handoff("bar", { s: ctx.car.s || 400, d: 10, side: 1 })`);
      if (!await t.until(`__lulu3d.state === "interior"`, "she walks into a room a pet can't enter (the bar)", 30000)) return;
      await t.frames(20);
      const o = await g(`({ room: ${W}.room, st: ${W}.comp.state, clip: ${W}.comp.animal.clip, wire: ctx.pets.wireNow(), par: ${W}.comp.group.parent === ctx.scene })`);
      t.check("the dog WAITS by the door outside: sitting, still in the street, the wire says d", ok && o.room && o.room.waits && o.clip === "sit" && o.par && o.wire && o.wire[1] === "d", JSON.stringify(o));
      await leave();
      const b = await g(`({ where: ${W}.where, d: ctx.foot.pos ? Math.hypot(${W}.comp.x - ctx.foot.pos.x, ${W}.comp.z - ctx.foot.pos.z) : -1, clip: ${W}.comp.animal.clip, room: ${W}.room })`);
      t.check("she comes out: it is right there, and delighted", b.where === "foot" && b.d >= 0 && b.d < 3 && !b.room, JSON.stringify(b));
    });

    // taken out of a room without walking out (arrested, home from the menu): the room is gone at once, and "she walked out" is never said
    await step("taken", async () => {
      await reset("dog", "fluffy"); await t.frames(20); if (!await g(`ctx.state === "footRun"`)) return t.check("taken: on foot first", false); await g(`(ctx.interiors.luluHome.enter({ exit: () => L3.setState("footRun", { resume: "interior" }), from: "foot" }), true)`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room.ready`, "in her house with the dog", 30000)) return;
      await t.frames(10); await t.L(`import("./js/features/interiors/engine.js").then(m => { m.current().dispose(); __lulu3d.setState("footRun", { resume: "interior" }); return true; })`); await t.frames(30);
      const b = await g(`(() => { let o = ${W}.comp && ${W}.comp.group; while (o && o.parent) o = o.parent; return { where: ${W}.where, room: ${W}.room, street: o === ctx.scene, home: !!ctx.pets.rooms.RM.home }; })()`);
      t.check("taken out of the middle of a room: her dog is on the street with her, not left behind in it", b.where === "foot" && !b.room && b.street && !b.home, JSON.stringify(b));
    });

    await step("home", async () => {
      await reset("dog", "fluffy", `ctx.pets.adopt("cat", { look: "tuxedo", free: true }), ctx.pets.adopt("goldfish", { free: true }), ctx.pets.adopt("hamster", { free: true }), ctx.pets.give("kibble"), (ctx.pets.debug.S.list[0].mood = 40)`);
      if (!await g(`!!(ctx.interiors && ctx.interiors.luluHome)`)) { t.check("home: her house exists in this page", false); return; }
      const d0 = await draws();
      await g(`(ctx.interiors.luluHome.enter(), true)`);
      if (!await t.until(`__lulu3d.state === "interior"`, "inside her house", 30000)) return;
      await t.frames(40);
      const H = await g(`(() => { const R = ctx.pets.rooms.RM, h = R.home; return h ? { props: h.props.map(p => p.group.name), pets: h.pets.map(q => q.p.sp + ":" + q.kind), bowl: !!h.bowl, comp: ${W}.room && !${W}.room.waits && ${W}.comp.group.visible, where: ${W}.where } : null; })()`);
      t.check("at home: a bed + a bowl by the door, a console with the goldfish bowl + the hamster cage", !!H && H.props.includes("petBed") && H.props.includes("petBowl") && H.props.includes("fishBowl") && H.props.includes("hamsterCage") && H.props.includes("petConsole"), JSON.stringify(H));
      t.check("… the stay-home pets are really there (the cat in the bed, the fish, the hamster)", !!H && H.pets.includes("cat:bed") && H.pets.includes("goldfish:bowl") && H.pets.includes("hamster:wheel"), JSON.stringify(H && H.pets));
      t.check("… and the dog came IN with her", !!H && H.comp && H.where === "room", JSON.stringify(H));
      const w0 = await g(`ctx.pets.rooms.RM.home.props.find(p => p.kind === "cage").wheel.rotation.x`);
      await g(`(() => { const c = ctx.pets.rooms.RM.home.props.find(p => p.kind === "cage"); c.state.mode = "idle"; c.state.t = 0; return true; })()`);
      await t.frames(90);
      t.check("the hamster's wheel really spins when it runs", Math.abs((await g(`ctx.pets.rooms.RM.home.props.find(p => p.kind === "cage").wheel.rotation.x`)) - w0) > 1);
      const m0 = await g(`ctx.pets.mine()[0].mood`);
      await t.L(`import("./js/features/interiors/engine.js").then(m => { const rt = m.current(), h = rt.hots.find(x => x.id === "petBowl"); return h ? (h.action(rt, h), true) : false; })`);
      await t.frames(10);
      t.check("✋ the bowl feeds whoever is hungry (from the bag)", (await g(`ctx.pets.mine()[0].mood`)) > m0 && (await g(`ctx.pets.bag().kibble`)) < 5);
      const d1 = await draws();
      console.log(`    her house with a dog + cat + fish bowl + hamster cage: ${d1.calls} draws, ${d1.tris} triangles (the street before: ${d0.calls} / ${d0.tris})`);
      // look at the pet corner
      await t.L(`import("./js/features/interiors/engine.js").then(m => { const rt = m.current(); rt.lulu.obj.position.set(6.6, 0, 0.3); rt.lulu.obj.rotation.y = 0.6; return true; })`);
      await t.frames(50); await shots("home");
      await leave();
    });

    await step("app", async () => {
      await reset("dog", "fluffy"); await t.frames(6);
      const web = await g(`ctx.pets.on() && ctx.pets.mine().length === 1`);
      t.check("the app brake is ON in the source (SWITCH.app === true: the owner, 2026-12-13 — pets are in the iPhone app)", await g(`ctx.pets.debug.SWITCH.app === true`));
      await t.L(`(window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", Plugins: {} }, true)`);
      await t.frames(8);
      t.check("inside the iPhone app pets are there (her pet, adopting works)", await g(`ctx.pets.on() && ctx.pets.mine().length === 1`));
      await g(`(ctx.pets.debug.SWITCH.app = false, true)`); await t.frames(8);      // (pull the brake: it still has to work)
      const pins = await t.L(`import("./js/features/phone/inbox.js").then(m => m.pins())`);
      t.check("THE APP BRAKE, pulled: when the page says it is the iPhone app, pets do not exist (no pet, no 📱 row, nothing on the wire, nothing to adopt)", web && await g(`!ctx.pets.on() && !ctx.pets.live() && ctx.pets.mine().length === 0 && ctx.pets.active() === null && ctx.pets.wireNow() === null && !ctx.pets.world.W.comp && ctx.pets.adopt("cat", { free: true }).why === "off" && ctx.pets.buy("kibble").why === "off"`) && !pins.includes("pets"), JSON.stringify(pins));
      await g(`(ctx.pets.debug.SWITCH.app = true, true)`);
      await t.L(`(delete window.Capacitor, true)`); await t.frames(6);
      t.check("back on the web the pet is there again (the save was never touched)", await g(`ctx.pets.on() && ctx.pets.mine().length === 1`));
    });

    await step("phone", async () => {
      if (!["playing", "footRun"].includes(await g(`ctx.state`))) { await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`__lulu3d.state === "playing"`, "a drive starts"); await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`); }
      await reset("dog", "sausage", `ctx.pets.give("collarRed", { pet: ctx.pets.active().id }), ctx.pets.adopt("cat", { look: "tuxedo", free: true }), ctx.pets.adopt("goldfish", { free: true }), ctx.pets.give("kibble")`);
      const url = await g(`ctx.pets.portrait(ctx.pets.mine()[0].id)`);
      t.check("a pet's picture is the real animal, drawn (a PNG, not an emoji)", /^data:image\/png/.test(url) && url.length > 3000, String(url).slice(0, 40) + " " + String(url).length);
      const pins = await t.L(`import("./js/features/phone/inbox.js").then(m => m.pins())`);
      t.check("ONE 🐾 row in the 📱 (🔑 My stuff) (no new app tile, no HUD)", pins.includes("pets") && (await g(`ctx.phone.apps().length`)) <= 9, JSON.stringify(pins));
      await g(`(ctx.phone.openPhone("mine"), true)`);
      await t.frames(12);
      const row = await t.L(`(() => { const b = document.querySelector('[data-pin="pets"]'); if (!b) return ""; const tx = b.textContent; b.click(); return tx; })()`);
      t.check("the row says who is with her and how it feels", /Pets/.test(row) && /is with you/.test(row), row);
      await t.frames(10);
      const list = await t.L(`[...document.querySelectorAll("[data-p]")].map(b => b.textContent.replace(/\\s+/g, " ").trim())`);
      t.check("the panel lists her three pets with a drawn picture + a mood bar each", list.length === 3 && await t.L(`document.querySelectorAll(".pets-pic img").length === 3 && document.querySelectorAll(".pets-mood i").length === 3`), JSON.stringify(list));
      await shots("phone-list");
      await t.L(`(document.querySelector("[data-p]").click(), true)`); await t.frames(8);
      t.check("a pet's card: bring along · feed · what it wears", await t.L(`!!document.querySelector('[data-a="along"]') && !!document.querySelector('[data-a="feed"]') && !!document.querySelector('[data-w="collarRed"]')`));
      await shots("phone-card");
      // its NAME: a field on this same card (type one, or 🎲) — hers at once, the list name for others until the server's yes
      const nmUi = () => t.L(`({ v: document.querySelector("#petsNm").value, why: document.querySelector("#petsNmWhy").textContent, bad: document.querySelector("#petsNm").classList.contains("bad"), save: !document.querySelector("#petsNmOk").disabled, hero: document.querySelector(".pets-hero b").textContent })`);
      const typeNm = v => t.L(`(() => { const i = document.querySelector("#petsNm"); i.value = ${JSON.stringify(v)}; i.dispatchEvent(new Event("input", { bubbles: true })); return true; })()`);
      let nu = await nmUi();
      const list0 = nu.v;
      t.check("the card has the name field (its name in it), a 🎲 and a Save that waits for a change", nu.v === nu.hero && !nu.save && await t.L(`!!document.querySelector("#petsNmDice") && document.querySelector("#petsNm").maxLength === 14`), JSON.stringify(nu));
      await typeNm("B1tch"); await t.frames(4); nu = await nmUi();
      t.check("a rude name: the username's polite refusal at once, Save stays off", nu.bad && /friendlier/.test(nu.why) && !nu.save, JSON.stringify(nu));
      await typeNm("Lady Frank"); await t.frames(4); nu = await nmUi();
      t.check("a fine typed name: Save is on", !nu.bad && nu.save, JSON.stringify(nu));
      await shots("phone-name");
      await t.L(`(document.querySelector("#petsNmOk").click(), true)`); await t.frames(8); nu = await nmUi();
      const me1 = await g(`(() => { const p = ctx.pets.mine()[0]; return { name: p.name, typed: p.typed, seen: p.nameSeen, list: p.listName, wire: ctx.pets.toWire(ctx.pets.debug.S.list[0]) }; })()`);
      t.check("Save: it is Lady Frank on HER screen (the card, the service)", nu.hero === "Lady Frank" && me1.name === "Lady Frank" && me1.typed, JSON.stringify([nu, me1]));
      t.check("… and other players still get its list name (no server yes yet): the wire has no typed-name mark, the card says so", !me1.seen && me1.list === list0 && !me1.wire.includes("~") && new RegExp(list0).test(nu.why) && /checked/.test(nu.why), JSON.stringify([me1, nu.why]));
      await typeNm("Lord Frank"); await t.frames(4); await t.L(`(document.querySelector("#petsNmOk").click(), true)`); await t.frames(6); nu = await nmUi();
      t.check("a second typed name the same real day: a calm 'tomorrow', the name stays", /tomorrow/.test(nu.why) && await g(`ctx.pets.mine()[0].name === "Lady Frank"`), JSON.stringify(nu));
      await g(`(ctx.pets.debug.R.nameAnswer(ctx.pets.debug.S, ctx.pets.mine()[0].id, "Lady Frank", true), true)`);
      t.check("after the server's yes the wire tells others which pet to ask about (the text never rides it)", await g(`(() => { const w = ctx.pets.toWire(ctx.pets.debug.S.list[0]); return /~1$/.test(w) && !/frank/i.test(w) && ctx.pets.mine()[0].nameSeen; })()`));
      await g(`(ctx.pets.debug.R.nameAnswer(ctx.pets.debug.S, ctx.pets.mine()[0].id, "Lady Frank", false), true)`);
      t.check("a server refusal: back to the list name", await g(`ctx.pets.mine()[0].name`) === list0);
      await t.L(`(document.querySelector('[data-a="back"]').click(), true)`); await t.frames(4); await t.L(`(document.querySelector("[data-p]").click(), true)`); await t.frames(8);
      await t.L(`(document.querySelector("#petsNmDice").click(), true)`); await t.frames(4); nu = await nmUi();
      t.check("🎲 fills the field with another list name (nobody has to type)", nu.v !== list0 && nu.save && !nu.bad && (await g(`ctx.pets.names("dog")`)).includes(nu.v), JSON.stringify(nu));
      await t.L(`(document.querySelector("#petsNmOk").click(), true)`); await t.frames(8);
      t.check("… and Save takes it (a list name: any time, seen by everyone)", await g(`(() => { const p = ctx.pets.mine()[0]; return !p.typed && p.nameSeen && p.name === ${JSON.stringify("")} + document.querySelector(".pets-hero b").textContent; })()`));
      await t.L(`(document.querySelector('[data-w="collarRed"]').click(), true)`); await t.frames(6);
      t.check("tapping the collar takes it off (and everyone sees that)", await g(`!ctx.pets.mine()[0].wear.neck && !/\\./.test(ctx.pets.toWire(ctx.pets.debug.S.list[0]).slice(5))`));
      await t.L(`(document.querySelector('[data-a="along"]').click(), true)`); await t.frames(6);
      t.check("“With you” off: everyone stays home, nothing follows", await g(`ctx.pets.active() === null`));
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(6);
    });
  },
};
