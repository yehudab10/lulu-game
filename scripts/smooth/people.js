// 🙂 Townspeople close up, as strips: walking off and stopping, a look, a talk, a seat. (Pictures, not a check.)
//   node scripts/smooth/people.js <out dir> <tag> [query]        before = "&faces=0&bodywalk=0"
//   PEOPLE_KEYS=npcMan,npcWoman · PEOPLE_ONLY=walk,front,look,talk,sit,low
const fs = require("fs"), path = require("path"), L = require("../looktest/lib.js"), E = process.env;
(async () => {
  const [out, tag = "after", q = ""] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const s = await L.open({ query: q, enable: "all", quality: E.PEOPLE_TIER || "medium", viewport: { width: 844, height: 390 }, scale: 2 });
  await L.toMidwood(s, ["Avenue J", 60, 1.75]); await L.timeOfDay(s, "noon");
  await s.L(`import("./js/core/people.js").then(m => { window.__P = m; return true; })`);
  const keys = (E.PEOPLE_KEYS || "npcMan,npcWoman").split(","), only = (E.PEOPLE_ONLY || "").split(",").filter(Boolean);
  // what: [frames, every, the options at frame f, the lens (degrees off her front, distance, height, aim), how she moves]
  const SHOW = { walk: [12, 3, "f < 6 ? {} : f < 26 ? { walk: 1.4 } : {}", [90, 4.2, 1.0, 0.85]], front: [12, 3, "f < 4 ? {} : { walk: 1.4 }", [20, 4.2, 1.2, 0.85]], look: [10, 4, "{}", [25, 1.9, 1.45, 1.35], "if (f === 6) p.lookAt(p.obj.position.x + Math.sin(ry + 1.1) * 3, p.obj.position.z + Math.cos(ry + 1.1) * 3, 1.0)"],
    talk: [12, 3, "{ talk: true }", [20, 1.7, 1.5, 1.35]], sit: [10, 2, "f < 4 ? {} : { sit: true }", [55, 3.4, 1.2, 0.75]], low: [10, 3, "f < 8 ? { walk: 1.6 } : { sit: true }", [15, 2.6, 0.25, 0.75]] };
  for (const k of keys) for (const [name, [n, every, opts, [deg, dist, up, aim], extra]] of Object.entries(SHOW)) { if (only.length && !only.includes(name)) continue;
    const url = await s.g(`(() => { const T = ctx.THREE, R = ctx.renderer, w = 200, h = 270, cv = document.createElement("canvas"); cv.width = w * ${n}; cv.height = h; const c2 = cv.getContext("2d"), F = ctx.car.group || ctx.car.obj, b = F.position, ry = 0.6;
      const p = __P.spawnPerson("${k}"); p.phase = 1.2; p.idleSeed = "p7"; p.t = 3; p.idleWait = 99; p.obj.position.set(b.x + 3.5, 0.02, b.z + 4); p.obj.rotation.y = ry; ctx.scene.add(p.obj); const cam = new T.PerspectiveCamera(30, w / h, 0.05, 300), el = R.domElement, sz = R.getSize(new T.Vector2()), pr = R.getPixelRatio(); let x = 0; p.idleLodT = 1e9; p.idleNear = true;
      for (let i = 0; i < 20; i++) p.update(1 / 30, {});
      for (let f = 0; x < ${n}; f++) { const o = ${opts}; ${extra || ""}; if (o.walk) { p.obj.position.x += Math.sin(ry) * o.walk / 30; p.obj.position.z += Math.cos(ry) * o.walk / 30; } p.update(1 / 30, o); if (f % ${every}) continue; if (p.handOff) p.handOff(); p.obj.updateMatrixWorld(true);
        const a = ry + ${deg} * Math.PI / 180, P = p.obj.position; cam.position.set(P.x + Math.sin(a) * ${dist}, ${up}, P.z + Math.cos(a) * ${dist}); cam.lookAt(P.x, ${aim}, P.z); cam.updateMatrixWorld(true);
        const rt = R.getRenderTarget(); R.setRenderTarget(null); R.setViewport(0, 0, w, h); R.setScissorTest(false); R.clear(); R.render(ctx.scene, cam); c2.drawImage(el, 0, el.height - h * pr, w * pr, h * pr, x++ * w, 0, w, h); R.setRenderTarget(rt); }
      R.setViewport(0, 0, sz.x, sz.y); p.obj.removeFromParent(); return cv.toDataURL("image/jpeg", 0.9); })()`);
    fs.writeFileSync(path.join(out, `${k}-${name}-${tag}.jpg`), Buffer.from(url.split(",")[1], "base64")); }
  if (s.errors.length) console.log("ERRORS", s.errors.slice(0, 5)); await s.close(); })().catch(e => { console.error(e); process.exit(1); });
