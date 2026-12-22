// 🏗️⏱️ What three full lots on Coney cost on LOW (features/works): draws, triangles and time a frame from the boardwalk in front of them, with three
// rides standing and with the lots taken away. Its budget is the numbers below. A sideways phone's size.
const { lib } = require("./works.js");
module.exports = {
  name: "worksspeed", fast: false, viewport: { width: 844, height: 390 }, query: lib.query + ",coneypark", save2d: { totalCoins: 900, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = `__lulu3d.ctx.works.debug`; if (!await lib.there(t)) return;
    const put = n => g(`(() => { const L = ${D}.D().lots, R = [["coaster", "kugel", 2], ["wheel", "herring", 2], ["swing", "pickle", 2]]; for (const k in L) delete L[k]; for (let i = 0; i < ${n}; i++) L["coney:extra" + (i ? i + 1 : "")] = { kind: "ride", r: { move: R[i][0], theme: R[i][1], size: R[i][2], speed: 1, safety: 1, seed: 7 + i }, t0: Date.now() - 9e7, mins: 4, paid: 0, openAt: 1, box: 0, beats: 0, coat: 0 }; ${D}.look(); ${D}.plug(); return true; })()`);
    const see = async (x, z, h) => { await g(`(() => { const F = ctx.foot.debug.F, w = ctx.coney.toWorld(${x}, ${z}); F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.h = ${h}; ctx.cam.free.reset(${h}); ctx.cam.snap(); return true; })()`); await t.frames(20); return t.L(`new Promise(done => { const I = __lulu3d.ctx.renderer.info.render, a = []; let l = performance.now(), n = 0; const f = () => { const q = performance.now(); a.push(q - l); l = q; if (++n < 50) requestAnimationFrame(f); else { a.sort((x, y) => x - y); done([I.calls, I.triangles, +a[25].toFixed(1)]); } }; requestAnimationFrame(f); })`); };
    const V = [["in the middle", -150, 92, Math.PI], ["along them", -80, 88, Math.PI * 1.35], ["from the clock", 0, 90, Math.PI * 1.4]], none = [], three = []; await put(0); await t.frames(60); for (const v of V) none.push(await see(v[1], v[2], v[3])); await put(3); if (!await t.until(`["works", "works2", "works3"].every(i => (__lulu3d.ctx.coney.attraction(i) || {}).ready)`, "three rides stand", 60000)) return; await t.frames(60); for (const v of V) three.push(await see(v[1], v[2], v[3]));
    V.forEach((v, i) => { const a = none[i], b = three[i]; t.check(`${v[0]}: ${a[0]} → ${b[0]} draws, ${Math.round(a[1] / 1000)}k → ${Math.round(b[1] / 1000)}k triangles, ${a[2]} → ${b[2]} ms a frame here`, b[0] - a[0] <= 60 && b[1] - a[1] < 150000); }); await see(-150, 92, Math.PI); await t.shot("worksspeed");
  },
};
