// Who asks for the draws: node scripts/smooth/draws.js <midwood|timessq> [tier] [hour] [query]   (the game's own camera, every feature on, every draw counted; "SHADOW" = the sun's pass)
const X = require("./textures.js"), L = require("../looktest/lib.js");
const COUNT = `(() => { const T = {}, R = L3.renderer, o = R.renderBufferDirect; R.renderBufferDirect = function (camera, scene, geo, mat, obj, group) {
  let n = (group && group.count !== Infinity ? group.count : (geo.index ? geo.index.count : (geo.attributes.position || { count: 0 }).count)) / 3; if (geo.drawRange.count !== Infinity) n = Math.min(n, geo.drawRange.count / 3); if (obj.isInstancedMesh) n *= obj.count;
  let p = obj, path = []; while (p && p !== ctx.scene && path.length < 7) { path.unshift(p.name || p.userData.townLook || p.type); p = p.parent; } const k = (mat.type === "MeshDepthMaterial" ? "SHADOW " : "") + path.join(">") + " [" + (mat.name || mat.type) + (obj.isInstancedMesh ? " x" + obj.count : "") + "]"; const e = T[k] || (T[k] = [0, 0]); e[0]++; e[1] += Math.round(n); return o.apply(this, arguments); };
  R.shadowMap.needsUpdate = true; R.render(ctx.scene, ctx.camera); R.renderBufferDirect = o; return Object.entries(T); })()`;
exports.COUNT = COUNT;
/** Every feature on, standing in the place with the car stopped. */
exports.there = async (place, tier, q = "", open = L.open) => { const s = await open({ query: "&onedraw=1" + q, enable: "all", quality: tier, viewport: { width: 844, height: 390 }, scale: 1 });
  if (place === "midwood") { await X.town(s, "midwood"); await s.g(`ctx.town.debug.place("Avenue J", -20, 1.75, 0, 1)`); }
  else { await s.g(`L3.startRun({ mode: "cruise", quick: true })`); await s.frames(5); await s.g(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), window.__go = null, ctx.manhattan.debug.go({ x: -78.25, z: ${process.env.Z || 262}, h: 0 }, 0).then(v => window.__go = !!v), true)`); await s.until(`window.__go === true`, "in Manhattan"); }
  if (process.env.FOOT) { await s.g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); await s.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot"); await s.frames(40); }          // (FOOT=1: she's out of the car)
  return s; };
if (require.main === module) (async () => {
  const [place = "midwood", tier = "low", hour = "noon", q = ""] = process.argv.slice(2), s = await exports.there(place, tier, q); await L.timeOfDay(s, hour); await s.frames(40);
  const r = (await s.g(COUNT)).sort((a, b) => b[1][0] - a[1][0] || b[1][1] - a[1][1]); let d = 0, t = 0; for (const [, v] of r) { d += v[0]; t += v[1]; } console.log(`== ${place} ${tier} ${hour}: ${d} draws, ${t} triangles`);
  const by = {}; for (const [k, v] of r) { const g = k.replace(/ \[.*/, "").split(">").slice(0, 2).join(">"); (by[g] = by[g] || [0, 0])[0] += v[0]; by[g][1] += v[1]; } console.log("-- by owner"); for (const [k, v] of Object.entries(by).sort((a, b) => b[1][0] - a[1][0]).slice(0, 25)) console.log(String(v[0]).padStart(4), String(v[1]).padStart(7), k);
  console.log("-- one by one"); for (const [k, v] of r.slice(0, 90)) console.log(String(v[0]).padStart(3), String(v[1]).padStart(7), k.slice(0, 130)); if (s.errors.length) console.log("ERRORS", s.errors.slice(0, 3)); await s.close();
})().catch(e => { console.error(e); process.exit(1); });
