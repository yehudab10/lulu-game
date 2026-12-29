// Story Mode's people (features/fivemin/people.js): everybody loads, every pose and every mood holds together (no bone lost, feet on the ground), cheap enough for a phone.
module.exports = {
  name: "fivepeople", save3d: { settings: { quality: "low" } }, viewport: { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin; await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page opens", 120000)) return;
    const r = await t.page.evaluate(async () => {
      const P = await import(location.origin + "/3d/js/features/fivemin/people.js"), T = await import("three"), out = []; await P.ready();
      for (const k of P.ALL) {
        const p = P[k](), bad = []; let tris = 0, draws = 0, ms = 0, n = 0; p.obj.traverse(o => { if (o.isMesh && o.visible) { draws++; tris += o.geometry.index.count / 3; } }); const v = new T.Vector3();
        for (const pose of Object.keys(p.def.poses)) for (const o of [{}, { talk: true }, ...(p.def.poses[pose].sit ? [] : [{ walk: 1.2 }, { walk: 2.6 }])]) { p.pose(pose, 0.3); p.look(v.set(1, 1.2, 2)); for (let i = 0; i < 20; i++) { const a = performance.now(); p.update(1 / 30, o); ms += performance.now() - a; n++; } p.obj.updateMatrixWorld(true); for (const b in p.B) { p.B[b].getWorldPosition(v); if (![v.x, v.y, v.z].every(Number.isFinite) || v.length() > 2.4) bad.push(pose + ":" + b); } const f = Math.min(...["footL", "footR"].map(b => p.B[b].getWorldPosition(v).y - p.at0[b].y)); if (f < -0.02 || f > 0.12) bad.push(pose + ":feet " + f.toFixed(3)); }
        for (const m of Object.keys(P.MOODS)) { p.feel(m); for (let i = 0; i < 12; i++) p.update(1 / 30, {}); if (!p.face_.W.every(w => Number.isFinite(w) && Math.abs(w) < 1.8)) bad.push("mood " + m); }
        const known = new Set(Object.keys(p.face_.D)); for (const m in P.MOODS) for (const q in P.MOODS[m]) if (q !== "head" && !known.has(q)) bad.push("no " + q); for (const a in p.def.acts || {}) { p.act(a); p.update(1 / 30, {}); } out.push({ k, tris, draws, ms: ms / n, bad: bad.slice(0, 6), poses: Object.keys(p.def.poses).length });
      } return out; });
    for (const q of r) { t.check(`${q.k}: ${q.poses} poses and every mood hold together`, !q.bad.length, q.bad.join(" ")); t.check(`${q.k}: at most 3 draws and 9,000 triangles`, q.draws <= 3 && q.tris <= 9000, `${q.draws} draws, ${q.tris} triangles`); console.log(`    ${q.k}: ${q.tris} triangles, ${q.draws} draws, ${q.ms.toFixed(3)} ms a frame`); }
  },
};
