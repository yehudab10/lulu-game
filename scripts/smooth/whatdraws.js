// 🔎 WHAT a street is made of: the triangles of one real frame by mesh name (shadow pass included).
//   node scripts/smooth/whatdraws.js telaviv "Rothschild Blvd,Dizengoff" [low|medium|high] [noon]   (UP=1 = phone upright · TOP=12 · SHOTS=dir)
const L = require("../looktest/lib.js"), fs = require("fs"), path = require("path");
const [id = "telaviv", want = "", tier = "medium", hour = "noon"] = process.argv.slice(2), TOP = +process.env.TOP || 12;
(async () => {
  const s = await L.open({ enable: "all", quality: tier, viewport: process.env.UP ? { width: 390, height: 844 } : { width: 480, height: 222 }, scale: 1, query: process.env.Q || "" });
  await s.g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await s.frames(10);
  await s.g(`(ctx.town.load("${id}"), true)`); await s.until(`__lulu3d.ctx.town.loaded("${id}")`, "models", 240000);
  await s.g(`(ctx.town.enter({ town: "${id}", speed: 0 }), true)`); await s.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in", 90000); await s.frames(20);
  await s.g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("${hour}"), ctx.atmos.debug.freeze(true), true)`);
  await s.g(`(() => { const r = L3.renderer, o = r.renderBufferDirect; window.__who = null;
    r.renderBufferDirect = function (cam, sc, g, m, ob, gr) { const W = window.__who; if (W) { const n0 = g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0;
      let n = Math.min(n0, g.drawRange.count === Infinity ? n0 : g.drawRange.count); if (gr) n = Math.min(n, gr.count); if (ob._multiDrawCounts) { n = 0; for (let i = 0; i < ob._multiDrawCount; i++) n += ob._multiDrawCounts[i]; }
      let t = n / 3 * (ob.isInstancedMesh ? ob.count : g.isInstancedBufferGeometry ? g.instanceCount : 1); if (!ob.isMesh) t = 0;
      let nm = ob.name, p = ob; while (!nm && p.parent) { p = p.parent; nm = p.name ? p.name + "/" : ""; } if (!ob.name) nm += (m.name || ob.material && ob.material.name || "?") + "~" + Math.round(n / 3); nm = (nm || g.type) + (m.isMeshDepthMaterial || m.isMeshDistanceMaterial ? " (shadow)" : "");
      const e = W[nm] || (W[nm] = [0, 0, 0]); e[0] += t; e[1]++; e[2] += ob.isInstancedMesh ? ob.count : 1; } return o.apply(this, arguments); }; return true; })()`);
  const streets = (await s.g(`ctx.town.towns["${id}"].streets.map(q => [q.name, (q.a0 + q.a1) / 2])`)).filter(q => Number.isFinite(q[1]) && (!want || want.split(",").some(w => q[0].includes(w))));
  await s.L(`import("./js/features/town/detail.js").then(m => { window.__busy = () => m.debug.busy; })`).catch(() => { }); await s.until(`!window.__busy || !window.__busy()`, "the pieces in order", 60000);
  for (const [nm, mid] of streets) for (const dir of [1, -1]) {
    if (!await s.g(`(() => { try { ctx.town.debug.place(${JSON.stringify(nm)}, ${mid}, 1.75, 0, ${dir}); return ctx.town.active; } catch (e) { return false; } })()`)) continue;
    await s.frames(14); await s.g(`(window.__who = {}, window.__f0 = L3.frames, true)`); await s.frames(1);
    const W = await s.g(`(() => { const w = window.__who, k = Math.max(1, L3.frames - window.__f0); window.__who = null; for (const e of Object.values(w)) for (let i = 0; i < 3; i++) e[i] /= k; return w; })()`);
    const R = Object.entries(W).sort((a, b) => b[1][0] - a[1][0]), sum = R.reduce((a, x) => a + x[1][0], 0), d = R.reduce((a, x) => a + x[1][1], 0);
    console.log(`\n${nm} ${dir > 0 ? "→" : "←"}  ${(sum / 1000).toFixed(0)}k in ${Math.round(d)} draws`);
    const G = {}; for (const [n, x] of R) { const k = (/^Town:/.test(n) ? "town" : /^Jlm_|^Tlv_/.test(n) ? "props" : /skin|Crowd|Body$|Arm_|Leg_|Head|person|Npc/i.test(n) ? "people" : /LuluCar|shadowProxy|shadowBatch/.test(n) ? "her car" : "rest") + (/shadow\)/.test(n) ? " (shadow)" : ""); G[k] = (G[k] || 0) + x[0]; }
    console.log("   " + Object.entries(G).map(([k, v]) => `${k} ${(v / 1000).toFixed(0)}k`).join(" · "));
    console.log(R.slice(0, TOP).map(([n, x]) => `   ${(x[0] / 1000).toFixed(1).padStart(6)}k  ${String(Math.round(x[1])).padStart(3)} draws  ${String(Math.round(x[2])).padStart(4)} things  ${n}`).join("\n"));
    if (process.env.SHOTS) { fs.mkdirSync(process.env.SHOTS, { recursive: true }); await s.page.screenshot({ path: path.join(process.env.SHOTS, `${id}-${nm.replace(/\W+/g, "")}-${dir > 0 ? "a" : "b"}-${tier}.jpg`), type: "jpeg", quality: 82 }); }
  }
  await s.close();
})().catch(e => { console.error(e); process.exit(1); });
