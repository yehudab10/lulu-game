// 🕸️ SCHLEP-X, no way to be stuck (features/space/orbit/net.js): "Go home" in every part of the ride and from all over the house and the sky round it ends in the field; a part that breaks, or never ends, still ends in the field; song and feet back every time.
const LIB = require("../space/ridelib.js");
module.exports = {
  name: "spacenet", query: "&space=1&enable=space,roadster,atmos,town,world,feel,foot,interiors", viewport: { width: 390, height: 844 }, save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, K = LIB(t), on = K.on, ONLY = process.env.SPACE_NET || ""; await K.stand(); await t.L(`(async () => { const A = await import("./js/audio.js"), R = await import("./js/features/space/orbit/trip.js"); window.__spA = A; window.__spPH = R.phases; window.__spWas = Object.assign({}, R.phases); window.__spSong = A.musicSrc() || ""; return true; })()`);
    const press = () => K.step(0.1, undefined, true), at = p => g(`(r => { r.fl.c.set(${p.join()}); r.fl.v.set(0, 0, 0); return true; })(${on})`), spot = async id => { await g(`(async () => { const S = (await import("./js/features/space/orbit/station.js")).SPOT, r = ${on}; r.fl.c.fromArray(S["${id}"]); r.fl.v.set(0, 0, 0); return true; })()`); await K.step(0.2, undefined, false); await press(); };
    const win = () => K.until(`r.phase === "window" && r.t > 9`, "the window"), room = async () => { await win(); await press(); await K.until(`r.phase === "room"`, "the room"); await K.step(1, undefined, false); }, walk = async () => { await room(); await spot("lock"); await K.until(`r.phase === "walk" && r.t > 1`, "outside"); };
    /** One trip: get there, do(), and it must end in the field by itself. nets = how often the net may be needed */
    const trip = async (name, there, act = () => K.home(), nets = 0) => {
      if (ONLY && !name.includes(ONLY)) return; await g(`(ctx.space.debug.Orbit.debug.clear(), true)`); await K.pad(); await K.go({ quick: true }); let err = null, last = null; try { await there(); await act(); for (let i = 0; i < 420; i++) { const q = await K.step(1, "() => false", "auto"); if (q === "none") break; last = q; if (i % 10 === 0) await t.frames(1); } } catch (e) { err = String(e.message || e); } const stuck = await g(`${on} && [${on}.phase, ${on}.t, ${on}.at]`); if (stuck) await g(`(ctx.space.debug.Orbit.api.abort(), true)`); await t.frames(4);
      const R = await K.done(), f = await g(`({ st: ctx.state, view: !!ctx.view, script: !!ctx.foot.debug.F.script, me: ctx.foot.person.obj.visible, n: ctx.space.debug.Orbit.debug.RD.last.nets, song: (__spA.musicSrc() || "") === __spSong, held: __spA.audioHeld() })`);
      t.check(name, !err && !stuck && R && R.how === "home" && R.landed && f.st === "footRun" && !f.view && !f.script && f.me && f.song && !f.held && (nets ? f.n.length >= nets : f.n.length === 0), JSON.stringify({ err, stuck, last, R: R && [R.how, R.landed], f }));
    };
    for (const [n, c] of [["in the climb", `r.phase === "climb" && r.T > 12`], ["over the cloud", `r.phase === "climb" && r.T > 40`], ["in the silence", `r.phase === "hush" && r.t > 0.5`], ["out of the straps", `r.phase === "drift" && r.t > 1`], ["at the window, at once", `r.phase === "window" && r.t > 0.5`], ["at the window", `r.phase === "window" && r.t > 12`]]) await trip(`Go home ${n}`, () => K.until(c, n));
    for (const [n, c] of [["while the house comes", `r.phase === "dock" && r.t > 3`], ["in the hatch", `r.phase === "through" && r.t > 2`]]) await trip(`Go home ${n}`, async () => { await win(); await press(); await K.until(c, n); });
    for (const p of [[-2.9, -0.4, 0], [2.6, 0, 0], [3.5, 0, 0.1], [0, 1.4, 0.5], [0.4, -1.3, -0.4], [-1, 0.2, 1.3]]) await trip(`Go home from the room at ${p}`, async () => { await room(); await at(p); });
    await trip("Go home at the telescope", async () => { await room(); await spot("scope"); await K.until(`r.sc.U.uK.value > 0.9`, "the eye", false); }, async () => { await K.home(); await K.until(`r.phase === "room"`, "back from the eye", false); await K.home(); });
    await trip("Go home from the phone", async () => { await room(); await g(`(${on}.ring = true)`); await spot("phone"); await K.until(`r.phase === "ima" && r.t > 1`, "Ima", false); });
    await trip("Go home from the couch", async () => { await room(); await spot("sit"); await K.until(`r.phase === "sit" && r.t > 16`, "the couch", false); });
    await trip("Go home with the gloves half on", async () => { await room(); await spot("lock"); await K.until(`r.phase === "gloves" && r.t > 2`, "gloves"); });
    await trip("Go home in the little room", async () => { await room(); await spot("lock"); await K.until(`r.phase === "lock" && r.t > 3`, "the lock"); });
    for (const p of [[6, 0, 0], [1.35, 4, 1], [-3, 3.6, 0.4], [6, -5, 2], [0.5, -0.5, -4.5], [10, 5, -2]]) await trip(`Go home from outside at ${p}`, async () => { await walk(); await at(p); await K.step(0.4, undefined, false); });
    await trip("Go home while he reels her in", async () => { await walk(); await at([8, 5, 0]); await g(`(${on}.reelIn(${on}, false, true), true)`); await K.step(0.5, undefined, false); });
    await trip("Go home while the door shuts behind her", async () => { await walk(); await g(`(${on}.reelIn(${on}, false), true)`); await K.until(`r.phase === "comein" && r.t > 2`, "coming in", false); });
    // broken on purpose
    const broken = async (name, there, id, body, nets = 1) => { await trip(name, there, () => g(`(__spPH["${id}"] = ${body}, ${on}.leave = ${on}.leave || ${id === "leave"}, true)`), nets); await g(`(Object.assign(__spPH, __spWas), true)`); };
    await broken("the way in breaks: the straps, the fall, the field", async () => { await win(); await press(); await K.until(`r.phase === "dock" && r.t > 1`, "the house"); }, "through", `() => { throw new Error("on purpose"); }`);
    await broken("the way out never ends: the same", room, "leave", `() => {}`);
    await broken("the walk breaks", async () => { await room(); await spot("lock"); await K.until(`r.phase === "lock" && r.t > 3`, "the lock"); }, "walk", `() => { throw new Error("on purpose"); }`);
    await broken("the climb never ends", () => K.until(`r.T > 5`, "off the ground"), "climb", `() => {}`);
    await broken("the way down breaks", () => K.until(`r.phase === "window" && r.t > 9`, "the window").then(() => K.home()), "burn", `() => { throw new Error("on purpose"); }`);
    await broken("the fall breaks", () => K.until(`r.phase === "window" && r.t > 9`, "the window").then(() => K.home()), "fall", `() => { throw new Error("on purpose"); }`);
  },
};
