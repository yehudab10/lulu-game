// 🫶 FAVORS THAT CAN BE DONE (features/connect/favors.js + the places they send her — ci/polish-connect part 5). Played by hand from
// asked to thanked; what stood in the way is held here:
//   • the pizza man's eggs: three real ones in the coop at Kugel Acres, picked with a ✋ (her own hens take real days)
//   • the way there: once she's in the town, the Map leads to the place itself · it counted: she says so
//   • somebody to talk to on the Q while she's asked to · the closed station counts on a second visit
//   • a waived fine covers a fine there is, a waived hospital bill is the ER's
//   • out on Manhattan's river the rescue brings her back, however far the street is
module.exports = {
  name: "favors",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=connect,talk,discover,interiors,town,foot,places,farm,world,useit,subway,qtrain,coney,manhattan,cameos,law,phone,pins,unstuck,market,atmos",
  save2d: { totalCoins: 900, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", wanted: ["evading the law"] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = `ctx.talk.debug`, st = id => g(`(${D}.S.favors[${JSON.stringify(id)}] || {}).st || ""`);
    const ask = (...ids) => g(`(${JSON.stringify(ids)}.forEach(i => { ${D}.S.favors[i] = { st: "asked", at: Date.now() }; }), true)`);
    await t.click(/PLAY/);
    if (!await t.until(`/^(footRun|playing)$/.test(__lulu3d.state)`, "in the world", 60000)) return;
    await t.frames(20);
    await g(`(${D}.reset(), ctx.connect.debug.reset(), true)`);

    // ── what they give covers something ──
    const fee = await t.L(`import("./js/features/interiors/police.js").then(m => m.wantedFee())`);
    for (const id of ["planes", "door"]) {
      const o = await g(`${D}.FAVORS.find(f => f.id === "${id}").give.offer`);
      t.check(`${id}: "one small fine" (up to ${o.max}) covers the smallest there is (${fee})`, fee > 0 && o.max >= fee);
    }
    await t.L(`import("./js/features/connect/index.js").then(m => { const f = __lulu3d.ctx.talk.debug.FAVORS.find(f => f.id === "sign"); m.thank("sign", f.give, { name: "the desk" }); return true; })`);
    t.check("a hospital bill, waived, waits for her", await g(`(ctx.connect.offer || {}).where === "hospital"`));
    const c0 = await g(`L3.wallet.coins`);
    await g(`(ctx.er.admit("knockout", { force: { visitor: false, tammy: "scold", intro: false, options: [{ label: "Patch", billMul: 1, lives: 0, say: "There." }] } }), true)`);
    await t.until(`__lulu3d.state === "cameosER"`, "in the ER", 90000);
    for (let i = 0; i < 120 && await g(`!!ctx.connect.offer`); i++) { await t.L(`(() => { const b = document.querySelector("#dialog button"); if (b) b.click(); return true; })()`); await t.tap(0); await t.frames(10); }
    t.check("…and the ER's own bill is the one it pays", !(await g(`!!ctx.connect.offer`)) && (await g(`L3.wallet.coins`)) === c0);
    for (let i = 0; i < 60 && await g(`ctx.er.active`); i++) { await t.L(`(() => { const b = [...document.querySelectorAll("#dialog button, #screenCard button")].pop(); if (b) b.click(); return true; })()`); await t.tap(0); await t.frames(10); }
    await t.until(`/^(footRun|playing)$/.test(__lulu3d.state)`, "out of the ER", 60000);

    // ── the way there ──
    await ask("hotdog", "sister", "door");
    const F = `import("./js/features/connect/favors.js")`;
    t.check("in Midwood the Map leads to the train, in Coney to the stand itself", await t.L(`${F}.then(m => { const f = m.favorById("hotdog"); return m.goPin(f, "midwood") === "midwood:coneyQ" && m.goPin(f, "coney") === "coney:stand"; })`));
    const lost = await t.L(`${F}.then(m => m.FAVORS.flatMap(f => [f.pin].concat(Object.values(f.near || {}), Object.values(f.back))).filter(p => !/^(jlm|sem|jfk|hw|phonestore):/.test(p) && !__lulu3d.ctx.pins.get(p)))`);
    t.check("…and every one of them is on the Map", lost.length === 0, lost.join(", "));

    // ── the Q: somebody to talk to · the closed station, again ──
    const car = await t.L(`import("./js/features/subway/acts.js").then(m => { let k = ""; for (let i = 0; i < 60 && !k; i++) if (!m.castOf("t" + i, 18, false)) k = "t" + i; window.__k = k; return k; })`);
    const someone = () => t.L(`import("./js/features/subway/acts.js").then(m => { const T = __lulu3d.ctx; const s = m.actFor ? m.actFor(window.__k, 18, false) : m.castOf(window.__k, 18, false); return s ? s.id : ""; })`);
    t.check(`a car with nobody in it (${car}) has somebody while she's asked to talk to one`, !!car && !!(await someone()));
    await g(`(${D}.S.favors.sister = { st: "over", at: 1 }, true)`);
    t.check("…and is empty again once she has", (await someone()) === "");
    await g(`(() => { const o = (ctx.interiors.subwayOld.enter({ exit: () => L3.setState("footRun") }), true); return o; })()`);
    if (await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "subwayOld"`, "the first station", 60000)) {
      t.check("the closed station: it counts", (await st("door")) === "did");
      t.check("…and she says so herself", await t.until(`(__lulu3d.ctx.talk.debug.K.last || {}).ev === "tell"`, "she says it", 30000));
      await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000);
      await ask("door"); await g(`(ctx.interiors.subwayOld.enter({ exit: () => L3.setState("footRun") }), true)`);
      await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready`, "in again", 60000);
      t.check("…for somebody who had found it long ago too", (await st("door")) === "did");
      await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000);
    }

    // ── 🥚 the eggs ──
    await ask("eggs");
    await g(`(ctx.foot.active && ctx.foot.end("car"), true)`); await t.frames(30);
    await g(`(ctx.town.leave(), true)`); await t.until(`!__lulu3d.ctx.town.active`, "out of town", 30000); await t.frames(10);
    await g(`(() => { const s = 16000 + 4650, p = ctx.world.road.point(s, 14, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 14; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); return true; })()`);
    await t.frames(20);
    await g(`(ctx.foot.start("parked", { noIntro: true }), ctx.atmos && ctx.atmos.debug && ctx.atmos.debug.time("noon"), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 30000);
    const at = (x, z) => g(`(() => { const E = ctx.farm.debug, s = E.nearSpot(600), w = E.local(s, ${x}, ${z}, {}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.copy(F.pos); return true; })()`);
    await t.until(`!!__lulu3d.ctx.farm.debug.nearSpot(600)`, "the farm is there", 60000);
    await at(22.5, -6.4); await t.until(`!!__lulu3d.ctx.farm.debug.live.L.spot`, "the farm is alive", 60000); await t.frames(12);
    const label = () => g(`(() => { const p = ctx.foot.debug.interactables(); return p ? p.label : ""; })()`);
    t.check(`at the coop: "${await label()}"`, /UNDER THE HEN/.test(await label()));
    const c1 = await g(`L3.wallet.coins`), b0 = await g(`ctx.farm.debug.live.S.basket`);
    await t.tap(0); await t.until(`(__lulu3d.ctx.talk.debug.S.favors.eggs || {}).st === "did"`, "picked", 20000); await t.frames(10);
    t.check("picked: they're his, not hers to sell", (await st("eggs")) === "did" && (await g(`ctx.farm.debug.live.S.basket`)) === b0 && (await g(`L3.wallet.coins`)) === c1);
    t.check("…and there are no more once he has his", !/UNDER THE HEN/.test(await label()));

    // ── 🌊 the river ──
    await g(`(ctx.qtrain.go("manhattan"), true)`);
    if (await t.until(`__lulu3d.ctx.town.id === "manhattan" && __lulu3d.state === "footRun"`, "in Manhattan", 120000)) {
      await t.frames(20);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(5090.6, 0.05, -11124.9); return true; })()`);
      t.check("out on the river she's brought back", await t.until(`!__lulu3d.ctx.unstuck.normal(__lulu3d.ctx.foot.pos.x, __lulu3d.ctx.foot.pos.z, "foot")`, "back on a street", 30000));
      // (the nearest street out there is the tunnel's walkway, and that counts as river no more: she was brought "back" to it every three seconds for as long as she stood still)
      await t.L(`import("./js/core/ctx.js").then(m => { window.__un = 0; m.on("unstuck", () => window.__un++); return 1; })`); await t.frames(300);
      t.check("…once: standing there she is left alone", await g(`window.__un`) === 0, await g(`window.__un`));
    }
  },
};
