// The block's cost, TODAY | NEW in alternated pairs on one running page (same people, same cars, same frame): node scripts/artblock/speed.js <tier> [pairs] [cams] [hour]
// Every WebGL draw is counted (the sun's shadow pass too); ms = the game's draw of the scene, waited for with a 1-pixel read-back (software GL: only the RATIO means anything).
const L = require("../looktest/lib.js"), CAMS = require("./cams.js"), { pop } = require("./pop.js");
(async () => {
  const [tier = "medium", pairs = "8", cams = "street,across,wide", hour = "noon"] = process.argv.slice(2), s = await L.open({ query: "&artblock=1&artblockview=0", quality: tier, viewport: { width: 844, height: 390 }, scale: 1 }); await L.toMidwood(s, ["Avenue J", ...CAMS.CAR]); await L.clean(s);
  await s.until("__lulu3d.ctx.artblock.ready", "ready"); await L.timeOfDay(s, hour); if (process.env.EMPTY) await s.L(`import("/3d/js/features/homes/crowd.js").then(h => { for (const p of h.C.peds) p.show = () => false; })`); else await s.L(pop(16)); await s.frames(40);      // (EMPTY=1: nobody of the crowd out - the least the new people can win back)
  await s.g(`(() => { const gl = L3.renderer.getContext(), P = window.__cnt = { d: 0, t: 0 }; for (const n of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) { const o = gl[n].bind(gl); gl[n] = (...a) => { P.d++; const c = n.startsWith("drawEl") ? a[1] : a[2], k = n.endsWith("Instanced") ? a[a.length - 1] : 1; P.t += c * k / 3; return o(...a); }; } const e = gl.getExtension("WEBGL_multi_draw"); return 1; })()`);
  const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1], out = {};
  for (const c of cams.split(",")) {
    const cam = CAMS.VIEWS[c], w = await s.L(`import("/3d/js/features/town/plan.js").then(m => { const f = (x, z) => { const r = m.toWorld(x, z, {}); return [r.x, r.z]; }; return [f(${cam.pos[0]}, ${cam.pos[2]}), f(${cam.look[0]}, ${cam.look[2]})]; })`);
    await L.pinCamera(s, { pos: [w[0][0], cam.pos[1], w[0][1]], look: [w[1][0], cam.look[1], w[1][1]], fov: cam.fov || 55, world: true }); await s.frames(4);
    const R = { a: { ms: [], js: [] }, b: { ms: [], js: [] } }, ratio = [];
    for (let i = 0; i < +pairs; i++) { const pr = {}; for (const k of i % 2 ? ["b", "a"] : ["a", "b"]) { await s.g(`(ctx.artblock.flip(${k === "b"}), 1)`); await s.frames(2);
      const r = await s.g(`(() => { const R = L3.renderer, gl = R.getContext(), px = new Uint8Array(4), P = window.__cnt, T = [], J = []; ctx.hold = 1; let d, t; for (let i = 0; i < 7; i++) { P.d = P.t = 0; R.shadowMap.needsUpdate = true; const t0 = performance.now(); R.render(ctx.scene, ctx.camera); J.push(performance.now() - t0); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); T.push(performance.now() - t0); d = P.d; t = P.t; } ctx.hold = 0; T.sort((a, b) => a - b); J.sort((a, b) => a - b); return { ms: T[3], js: J[3], d, t: Math.round(t), tex: R.info.memory.textures }; })()`);
      R[k].ms.push(r.ms); R[k].js.push(r.js); R[k].d = r.d; R[k].t = r.t; pr[k] = r.ms; } ratio.push(pr.b / pr.a); }
    out[c] = { draws: [R.a.d, R.b.d], tris: [R.a.t, R.b.t], ms: [+med(R.a.ms).toFixed(1), +med(R.b.ms).toFixed(1)], js: [+med(R.a.js).toFixed(1), +med(R.b.js).toFixed(1)], ratio: +med(ratio).toFixed(3), spread: [Math.min(...ratio).toFixed(2), Math.max(...ratio).toFixed(2)] }; console.log(tier, hour, c, JSON.stringify(out[c]));
  }
  if (s.errors.length) console.log("ERRORS", s.errors.slice(0, 3)); await s.close();
})().catch(e => { console.error(e); process.exit(1); });
