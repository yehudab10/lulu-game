// What is drawn from the block's cameras: every draw with its owner, triangles, programs. (node scripts/artblock/census.js [query] [tier] [cam])
const L = require("../looktest/lib.js"), CAMS = require("./cams.js");
(async () => {
  const [q = "", tier = "medium", cams = "street,across,wide"] = process.argv.slice(2);
  const s = await L.open({ query: q, quality: tier, viewport: { width: 844, height: 390 }, scale: 1 });
  await L.toMidwood(s, ["Avenue J", CAMS.CAR[0], CAMS.CAR[1]]);
  await L.clean(s);
  if (q.includes("artblock=1")) await s.until("__lulu3d.ctx.artblock && __lulu3d.ctx.artblock.ready", "artblock", 240000);
  await L.timeOfDay(s, "noon");
  for (const c of cams.split(",")) {
    const cam = CAMS.VIEWS[c];
    const w = await s.L(`import("/3d/js/features/town/plan.js").then(m => { const f = (x, z) => { const r = m.toWorld(x, z, {}); return [r.x, r.z]; }; return [f(${cam.pos[0]}, ${cam.pos[2]}), f(${cam.look[0]}, ${cam.look[2]})]; })`);
    await L.pinCamera(s, { pos: [w[0][0], cam.pos[1], w[0][1]], look: [w[1][0], cam.look[1], w[1][1]], fov: cam.fov || 55, world: true });
    await s.frames(6);
    const r = await s.g(`(() => { const T = {}, R = L3.renderer, o = R.renderBufferDirect; const inSh = () => R.getRenderTarget() !== null;
      R.renderBufferDirect = function (camera, scene, geo, mat, obj, group) {
        let n = (group && group.count !== Infinity ? group.count : (geo.index ? geo.index.count : (geo.attributes.position||{count:0}).count)) / 3; if (geo.drawRange.count !== Infinity) n = Math.min(n, geo.drawRange.count/3); if (obj.isInstancedMesh) n *= obj.count;
        let p = obj, path = []; while (p && p !== scene && path.length < 5) { path.unshift(p.name || p.userData.townLook || p.type); p = p.parent; }
        const k = (mat.type === "MeshDepthMaterial" ? "SHADOW " : "") + path.join(">") + " [" + (mat.name || mat.type) + "]"; const e = T[k] || (T[k] = [0, 0, 0]); e[0]++; e[1] += Math.round(n); if (obj.isInstancedMesh) e[2] += obj.count; return o.apply(this, arguments); };
      L3.ctx.app && 0; R.info.reset && 0; R.shadowMap.needsUpdate = true; R.render(ctx.scene, ctx.camera); R.renderBufferDirect = o;
      return Object.entries(T).sort((a, b) => b[1][1] - a[1][1]); })()`);
    let d = 0, t = 0, sd = 0, st = 0; for (const [k, v] of r) if (k.startsWith("SHADOW")) { sd += v[0]; st += v[1]; } else { d += v[0]; t += v[1]; }
    console.log(`\n== ${tier} ${c}: draws ${d} tris ${t} · shadow draws ${sd} tris ${st}`);
    for (const [k, v] of r.slice(0, 45)) console.log(String(v[0]).padStart(3), String(v[1]).padStart(7), v[2] || "", k.slice(0, 150));
  }
  await s.close();
})().catch(e => { console.error(e); process.exit(1); });
