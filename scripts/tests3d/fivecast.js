// Story Mode's season 2 people (platz.js, marisol.js, four.js): everybody loads, every pose and mood holds together in everything they can have on, and nobody shows more than 9,000 triangles. (Season 1's: fivepeople.)
module.exports = {
  name: "fivecast", save3d: { settings: { quality: "low" } }, viewport: { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin; await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page opens", 120000)) return;
    const r = await t.page.evaluate(async () => {
      const at = f => import(location.origin + "/3d/js/features/fivemin/" + f + ".js"), P = await at("people"), Z = await at("platz"), M = await at("marisol"), F = await at("four"), T = await import("three"), v = new T.Vector3(), out = []; await Promise.all([Z.readyPlatz(), M.readyMarisol(), F.ready4()]);
      const tris = p => { let n = 0; p.obj.traverse(o => { if (o.isMesh && o.visible) n += o.geometry.index.count / 3; }); return n; };
      const who = { platz: Z.platz(), marisol: M.marisol(), peg: F.peg(), winston: F.winston(), connie: F.connie(), gus: F.gus(), robe: F.robe(), kid: F.kid(0), kid2: F.kid(1) }, z = who.platz; z.rim = new T.Vector3(0, 0.62, 0.36);
      const on = { platz: [0, 1, 2, 3].flatMap(c => [true, false].flatMap(s => [{ pen: "cap", book: "shut", rule: false }, { pen: "open", book: "open", rule: false }, { pen: 0, book: 0, rule: true }].map(h => () => z.coat(c).shoes(s).holds(h)))) };
      for (const k in who) { const p = who[k], bad = []; let most = 0;
        for (const dress of on[k] || [() => 0]) { dress(); most = Math.max(most, tris(p)); }
        for (const pose in p.def.poses) { p.pose(pose, 0.3); p.look(v.set(1, 1.2, 2)); for (let i = 0; i < 40; i++) p.update(1 / 30, { talk: i > 20, sit: !!p.def.poses[pose].sit }); p.obj.updateMatrixWorld(true); for (const b in p.B) { p.B[b].getWorldPosition(v); if (![v.x, v.y, v.z].every(Number.isFinite) || v.length() > 2.4) bad.push(pose + ":" + b); } if (!p.def.poses[pose].sit) { const f = Math.min(...["footL", "footR"].map(b => p.B[b].getWorldPosition(v).y - p.at0[b].y)); if (f < -0.02 || f > 0.12) bad.push(pose + ":feet " + f.toFixed(3)); } }
        const known = new Set(Object.keys(p.face_.D)); for (const m in p.def.moods || {}) { for (const q in p.def.moods[m]) if (q !== "then" && !P.WAYS.has(q) && !known.has(q)) bad.push(m + ": no " + q); p.feel(m); for (let i = 0; i < 12; i++) p.update(1 / 30, {}); if (!p.face_.W.every(w => Number.isFinite(w) && Math.abs(w) < 1.8)) bad.push("mood " + m); }
        out.push({ k, most, poses: Object.keys(p.def.poses).length, bad: bad.slice(0, 8) }); } return out; });
    for (const p of r) { t.check(`${p.k}: ${p.poses} poses and every mood hold together`, !p.bad.length, p.bad.join(" · ")); t.check(`${p.k}: 9,000 triangles at most in anything`, p.most > 500 && p.most <= 9000, String(p.most)); }
    console.log("    " + r.map(p => `${p.k} ${p.most}`).join(" · "));
  },
};
