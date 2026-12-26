// 🔦 features/secrets — A TRAIL, out in the world (roadmap 71 f, ci/secrets), Midwood on foot, the "shark" trail forced:
//   WAIT     a step isn't there the same real day as the last one (nothing stands at the place)
//   SHOP     the next day, at night: a cash bag on a hook by a shop's door — her ✋ → her line + the next note
//   GUARD    the storage yard: Murray paces with a flashlight cone; standing in it fills the "?" → he says his line, the
//            place is SHUT for today and the next link is warned (one more day)
//   STORAGE  two days later, out of his light: found → the next note
//   BIG      City Hall after hours → the big find: the choice (a cut here: +2,000 once — ci/crimepay) + the prize on her wall (decor), ONCE
//   AGAIN    the trail is finished: nothing stands, no second prize or cut
//   PICS     the storage yard at night with the guard's cone (–shots)
const W = require("../lib/qawatch.js");

module.exports = {
  name: "secrets2",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,life,law,atmos,storefronts,cityhall,phone,community,places,foot,realestate,homes,react,connect,careers,seasons,decor,memory,secrets&secrets=1",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game;
    const D = `ctx.secrets.debug`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY: at home")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      await g(`(ctx.town.load("midwood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models load", 90000)) return;
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 8000)) return;
    }
    if (await g(`L3.state`) !== "footRun") { await g(`(ctx.foot.start("droveOff"), true)`); }
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 20000)) return;
    await W.install(t);
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("night"), ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ctx.law.hold(9999), ${D}.reset(), ${D}.SC.force.holy = false, true)`);
    const door = await g(`ctx.homes.doors()[0].id`);
    const setDay = d => g(`(${D}.SC.force.day = ${JSON.stringify(d)}, true)`);
    const goTo = async (k, back = 2.5) => {
      const p = await g(`${D}.placeOf("shark", ${k})`);
      if (!p) return null;
      await g(`(ctx.foot.pos.set(${p.x + p.nx * back}, 0, ${p.z + p.nz * back}), ctx.foot.vel.set(0, 0, 0), true)`);
      await t.frames(12);
      return p;
    };
    const here = () => g(`!!${D}.PL.cur`);
    /** (golden rule 14) the place stands, but there's nothing there yet: an empty hook, a bare pallet */
    const bare = () => g(`!!${D}.PL.cur && ${D}.PL.cur.empty === true`);
    const ready = () => g(`!!${D}.PL.cur && !${D}.PL.cur.empty`);
    /** A picture of the live step's set from the street (the renderer's camera, aimed). */
    const shotAt = async (name, back = 8, side = 2.5, up = 3.2) => {
      await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__scWrap) { const o = r.render.bind(r); window.__scWrap = true; r.render = (s, c) => { const V = window.__scAt; if (V && c === __lulu3d.ctx.camera) { c.position.set(V[0], V[1], V[2]); c.lookAt(V[3], V[4], V[5]); c.updateMatrixWorld(); } o(s, c); }; } const p = __lulu3d.ctx.secrets.debug.PL.cur.p; window.__scAt = [p.x + p.nx * ${back} + p.ux * ${side}, ${up}, p.z + p.nz * ${back} + p.uz * ${side}, p.x + p.nx * 0.5, 1.2, p.z + p.nz * 0.5]; return true; })()`);
      await t.frames(10); await t.shot(name); await t.L(`(window.__scAt = null, true)`);
    };
    const notes = () => g(`ctx.secrets.notes().length`);

    await setDay("2026-12-20");
    await g(`${D}.startTrail("shark", ${JSON.stringify(door)}, "2026-12-20")`);
    // ── WAIT: the same real day, nothing stands at the place ──
    const p1 = await goTo(1);
    t.check("step 1 has a place (a shop's door in Midwood)", !!p1 && p1.what === "shop", JSON.stringify(p1));
    await t.frames(20);
    t.check("the same real day: the place is there, but nothing's come yet (rule 14: no invisible wait)", await bare());
    // ── SHOP: the next day, at night ──
    await setDay("2026-12-21"); await t.frames(40);
    t.check("the next night: the bag is on its hook", await ready());
    // by day the shop is open: someone stands at the door looking out (a wider light) — she'd be seen, not refused
    await g(`(ctx.atmos.debug.time("noon"), true)`); await t.frames(40);
    t.check("by day: someone minds the door (rule 14: a person, not a hidden rule)", await g(`!!${D}.PL.cur && ${D}.PL.cur.day === true && !!${D}.PL.cur.guard`));
    await g(`(ctx.atmos.debug.time("night"), true)`); await t.frames(40);
    await shotAt("secrets-shop-bag", 5, 2.5, 2.2);
    const n0 = await notes();
    await g(`(() => { const sp = ${D}.PL.cur; return sp ? (ctx.secrets.debug.found("shark", 1), true) : false; })()`);
    t.check("found: the trail moves on + a note in her words", (await g(`ctx.secrets.trails().shark.step`)) === 2 && (await notes()) === n0 + 1);
    t.check("…the note says where it points", /UNIT 14/.test(await g(`ctx.secrets.notes().slice(-1)[0].text`)));

    // ── GUARD: the storage yard ──
    await setDay("2026-12-22");
    const p2 = await goTo(2, 2.5);
    t.check("step 2: the storage yard (a front for lease, or any)", !!p2 && p2.what === "storage");
    await t.frames(40);
    if (!await t.until(`!!__lulu3d.ctx.secrets.debug.PL.cur && !!__lulu3d.ctx.secrets.debug.PL.cur.guard && !!__lulu3d.ctx.secrets.debug.PL.cur.guard.p`, "Murray is there with his flashlight", 30000)) return;
    await t.frames(40);
    await shotAt("secrets-storage-night", 10, 3, 4.2);
    // step into his light and stay there (till she's seen: he's gone from then on, and following his empty body took her to the world's origin)
    await g(`(() => { const C = ${D}.PL.cur, G = C.guard.p.obj, y = G.rotation.y; window.__inLight = () => { const G2 = ${D}.PL.cur && ${D}.PL.cur.guard && ${D}.PL.cur.guard.p ? ${D}.PL.cur.guard.p.obj : G; const yy = G2.rotation.y; ctx.foot.pos.set(G2.position.x + Math.sin(yy) * 3, 0, G2.position.z + Math.cos(yy) * 3); ctx.foot.vel.set(0, 0, 0); }; return true; })()`);
    for (let i = 0; i < 40 && !(await g(`ctx.secrets.trails().shark.warned`)); i++) { await g(`(window.__inLight(), true)`); await t.frames(6); }
    t.check("in his light → seen", await g(`ctx.secrets.trails().shark.warned === true && ctx.secrets.trails().shark.step === 2`));
    await t.frames(30);
    t.check("…what she came for is gone for today (moved)", await bare());
    await setDay("2026-12-23"); await t.frames(40);
    t.check("warned: one more day (not the next day)", await bare());
    await goTo(2, 7.5);                     // (out of his light, across the walk)
    await setDay("2026-12-24"); await t.frames(40);
    t.check("two days later it's back", await ready());
    await g(`ctx.secrets.debug.found("shark", 2)`);
    t.check("found, out of his light", (await g(`ctx.secrets.trails().shark.step`)) === 3);

    // ── BIG: City Hall after hours ──
    await setDay("2026-12-25");
    const p3 = await goTo(3, 3);
    t.check("step 3: City Hall", !!p3 && p3.what === "cityhall", JSON.stringify(p3));
    const c0 = await coins();
    await g(`(${D}.SC.force.big = "cut", ctx.secrets.debug.found("shark", 3), true)`);
    await t.until(`__lulu3d.ctx.secrets.trails().shark.done === true`, "the big find, the big choice", 20000);
    const c1 = await coins();
    t.check(`her own cut, once: +2000 (${c1 - c0})`, c1 - c0 === 2000);
    t.check("the prize: on her wall's list (decor, earned)", await g(`!!(ctx.decor && ctx.decor.debug ? JSON.stringify(ctx.decor.debug.S || {}).includes("secrets_redpen") : JSON.stringify(localStorage.getItem("lulu3dSave") || "").includes("secrets_redpen"))`));
    t.check("a new enemy: a grudge driver", await g(`ctx.memory.recall("grudges").length >= 1`));
    // ── AGAIN ──
    t.check("no second big choice", (await g(`ctx.secrets.debug.big("shark", "cut")`)) === null && (await coins()) === c1);
    t.check("a finished trail stands nowhere", (await g(`ctx.secrets.debug.placeOf("shark", 4)`)) === null && !(await here()));
  },
};
