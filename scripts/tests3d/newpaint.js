// ✨ A NEW CAR SHINES FROM ITS FIRST PICTURE (core/gfx.js › shine, core/warm.js › atFirstSight; ci/polish-engine). The sky in the car paint
// (MEDIUM / HIGH) came with a look round every 1.5 s: every car stood there dull first, then popped, and its shader was compiled twice;
// her own pink car was RED on her drive for the first seconds of a game. On MEDIUM: the start at home, new cars on the highway, a respray:
//   • no paint in the picture without its reflection, in no frame
//   • a car that's gone lets go of its paint (the list held every one of them for good)
module.exports = { name: "newpaint", query: "&enable=world,foot,town,decor", save3d: { best: 1000, settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } }, async run(t) {
  const g = t.game;
  await t.until(`__lulu3d.ctx.playGateInfo && (__lulu3d.ctx.playGateInfo().ready || !__lulu3d.ctx.playGateInfo().applies)`, "her street is ready", 120000);
  // (looked at right before the draw, after the shaders were seen to: what will be in this picture)
  await t.L(`import("./js/core/ctx.js").then(({ ctx, hook }) => { const P = window.__np = { on: false, dull: 0, frames: 0, names: {}, paints: 0 }, RE = /^(Paint|Body|BodyLight|CopPaint|CopWhite)$/;
    hook("prerender", () => { if (!P.on || ctx.view) return; P.frames++; const seen = new Set(); ctx.scene.traverseVisible(o => { const m = o.material; if (!o.isMesh || !m || Array.isArray(m) || !m.isMeshStandardMaterial || !RE.test(m.name || "") || seen.has(m)) return; seen.add(m); if (!m.envMap) { P.dull++; let r = o; while (r.parent && r.parent !== ctx.scene) r = r.parent; P.names[r.name || m.name] = (P.names[r.name || m.name] || 0) + 1; } }); P.paints = Math.max(P.paints, seen.size); }); })`);
  const look = async (label, min) => { const r = await g(`(() => { const P = window.__np, r = { dull: P.dull, frames: P.frames, paints: P.paints, names: P.names }; P.dull = P.frames = P.paints = 0; P.names = {}; return r; })()`); t.check(label, r.dull === 0 && r.frames > 20 && r.paints >= min, JSON.stringify(r).slice(0, 300)); };
  await g(`(window.__np.on = true, L3.startRun({ mode: "cruise" }), true)`);
  if (!await t.until(`__lulu3d.ctx.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at home", 60000)) return;
  await t.frames(50);
  await look("home: her car and the street's shine from the first picture on", 2);
  await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await t.until(`__lulu3d.state === "playing"`, "driving", 60000); await t.frames(5);
  await g(`(() => { const car = ctx.car, T = ctx.traffic; for (let i = 0; i < 6; i++) T.add(["sedan", "van", "truck"][i % 3], { s: car.s + 25 + i * 12, d: 1.75, speed: 8 }); return T.cars ? T.cars.length : 0; })()`);
  await t.frames(45); await look("six new cars on the road: shining as they come", 3);
  await g(`(() => { let n = 0; ctx.car.obj.traverse(o => { if (o.isMesh && o.material && /^(Paint|Body)$/.test(o.material.name) && n++ < 1) { window.__old = o.material; o.material = o.material.clone(); const k = o.material; o.material = window.__old; window.__k = k; } }); const p = new ctx.THREE.Mesh(new ctx.THREE.BoxGeometry(1, 1, 1), window.__k); p.position.copy(ctx.car.pos); ctx.scene.add(p); window.__p = p; return n; })()`);
  // (asked of that one paint: a count of them all changed whenever a car came or went meanwhile)
  const listens = `((window.__k._listeners || {}).dispose || []).length`;
  await t.frames(8); const m1 = await g(`({ env: !!window.__k.envMap, on: ${listens} })`);
  await g(`(window.__p.removeFromParent(), window.__k.dispose(), true)`); await t.frames(3); const m2 = await g(listens);
  t.check("a paint that's thrown away is let go", m1.env && m1.on > 0 && m2 === 0, JSON.stringify({ before: m1, after: m2 }));
} };
