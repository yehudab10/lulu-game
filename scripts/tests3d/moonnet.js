// 🕸️🌗 SCHLEP-X to the moon, no way to be stuck (features/space/moon/far.js › the net): whatever breaks or never ends up there, she comes home to the field: from the ground by her own seat and the start, from the way there and back over Earth by the ride's own net.
const LIB = require("../space/ridelib.js");
module.exports = {
  name: "moonnet", query: "&space=1&moon=1&enable=space,roadster,atmos,town,world,feel,foot,interiors", viewport: { width: 390, height: 844 }, save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, K = LIB(t), on = K.on, ONLY = process.env.MOON_NET || ""; await K.stand(); await t.L(`(async () => { const A = await import("./js/audio.js"), M = await import("./js/features/space/moon/all.js"), T = await import("./js/features/space/orbit/trip.js"); window.__spA = A; window.__far = M; window.__trip = T; window.__spPH = T.phases; window.__spWas = Object.assign({}, T.phases); window.__spSong = A.musicSrc() || ""; return true; })()`);
    const boom = `() => { throw new Error("on purpose"); }`, never = `() => {}`, to = p => g(`(window.__trip.go(${on}, "${p}"), true)`), put = (id, f) => g(`(__spPH["${id}"] = ${f}, true)`), out = async () => { await g(`(window.__far.Ground.end(${on}), true)`); await to("m_in"); };
    const ground = async () => { for (let i = 0; i < 1500 && !(await g(`window.__far.Far.made(${on})`)); i++) { await K.step(0.034); await g(`(${on}.t = Math.min(${on}.t, 0.2), true)`); } await g(`window.__far.Far.land(${on})`); await K.until(`r.phase === "m_walk" && r.t > 1`, "on the ground", false); }, window1 = () => K.until(`r.phase === "window" && r.t > 9 && r.mf.ready`, "the window"), press = () => K.step(0.1, undefined, true);
    /** One trip that goes wrong on purpose: there(), then by itself, and it must end in the field. want = what the net did, in order */
    const trip = async (name, there, want) => {
      if (ONLY && !name.includes(ONLY)) return; await g(`(Object.assign(__spPH, __spWas), ctx.space.debug.Orbit.debug.clear(), true)`); await K.pad(); await K.go({ quick: true, to: "moon" }); let err = null, last = null, seen = []; try { await there(); for (let i = 0; i < 420; i++) { const q = await K.step(1, "() => false", "auto"); if (q === "none") break; if (q !== last) seen.push(q); last = q; if (q === "m_walk" && i > 200) await out(); if (i % 10 === 0) await t.frames(1); } } catch (e) { err = String(e.message || e); }
      await t.frames(8); const stuck = await g(`!!${on}`), R = await K.done(), f = await g(`({ st: ctx.state, view: !!ctx.view, script: !!ctx.foot.debug.F.script, me: ctx.foot.person.obj.visible, n: (ctx.space.debug.Orbit.debug.RD.last || {}).nets, song: (__spA.musicSrc() || "") === __spSong, held: __spA.audioHeld(), cls: document.body.className.match(/sp-(?!rest)\\w+/g) })`); if (stuck) await g(`(ctx.space.debug.Orbit.api.abort(), true)`);
      const n = (f.n || []).map(x => x[0] + ">" + x[1]).join(); t.check(name, !err && !stuck && R && R.how === "home" && R.landed && f.st === "footRun" && !f.view && !f.script && f.me && f.song && !f.held && !f.cls && n === want, JSON.stringify({ err, stuck, last, seen, R: R && [R.how, R.landed], f }));
    };
    await trip("the walking breaks: into her seat, up, home", async () => { await ground(); await put("m_walk", boom); }, "m_walk>m_back");
    await trip("the ladder up breaks: the same", async () => { await ground(); await put("m_in", boom); await out(); }, "m_in>m_back");
    await trip("the ladder and then the start break: over Earth, home", async () => { await ground(); await put("m_in", boom); await put("m_back", boom); await out(); }, "m_in>m_back,m_back>belt");
    await trip("the way back never ends: over Earth, home", async () => { await ground(); await out(); await K.until(`r.phase === "m_back" && r.t > 14`, "the way back"); await put("m_back", never); }, "m_back>belt");
    await trip("the second push breaks: over Earth, home", async () => { await window1(); await put("m_burn", boom); await press(); }, "m_burn>belt");
    await trip("the way down breaks over the ground: over Earth, home", async () => { await window1(); await press(); await K.until(`r.phase === "m_down" && r.t > 8`, "over the ground"); await put("m_down", boom); }, "m_down>belt");
    await g(`(Object.assign(__spPH, __spWas), true)`);
  },
};
