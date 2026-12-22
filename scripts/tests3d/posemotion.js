// 🎞️ FROM ONE POSE INTO THE NEXT (ci/glowup2, 2026-12-22): sitting, waving, pointing, talking used to switch on and off within one
// frame, for everyone. A limb may not jump: between two frames (1/30 s) no hand or foot goes further than 0.45 m through a pose
// change; a sit takes ~0.4 s and ends exactly in the old pose; someone put elsewhere in one frame is in the pose at once; the
// handcuffs hang on her wrists; two street bubbles side by side never lie on each other.
module.exports = {
  name: "posemotion",
  viewport: { width: 844, height: 390 },
  query: "&enable=foot,lulu,law,useit",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await t.L(`Promise.all([import("three"), import("./js/core/people.js"), import("./js/models.js")]).then(async ([T, P, M]) => { await M.ensureModels(["copPerson", "luluPerson"]).catch(() => {}); window.__pm = { T, P, M }; return true; })`);
    const R = await g(`(() => {
      const { T, P } = window.__pm, out = {}, cam = ctx.camera, f = cam.getWorldDirection(new T.Vector3()); f.y = 0; f.normalize();
      const tip = (p, k) => { const b = p.bones; if (b && b.UpperArmR) { const o = b[k === "arm" ? "ForeArmR" : "ShinR"]; o.updateWorldMatrix(true, false); return new T.Vector3(0, k === "arm" ? 0.28 : 0.3, 0).applyMatrix4(o.matrixWorld); }
        const n = p.limbs[k === "arm" ? "Arm_R" : "Leg_R"]; n.updateWorldMatrix(true, false); return new T.Vector3(0, -0.55, 0).applyMatrix4(n.matrixWorld); };
      for (const key of ["copPerson", "luluPerson"]) {
        const p = P.spawnPerson(key); if (!p) { out[key] = null; continue; }
        p.idleOn = false; p.obj.position.set(cam.position.x + f.x * 6, 0, cam.position.z + f.z * 6); ctx.scene.add(p.obj); p.obj.updateMatrixWorld(true);
        const dt = 1 / 30, r = out[key] = {}; let last = null;
        const run = (n, o) => { let worst = 0; for (let i = 0; i < n; i++) { p.update(dt, o); for (const k of ["arm", "leg"]) { const v = tip(p, k); if (last && last[k]) worst = Math.max(worst, v.distanceTo(last[k])); (last || (last = {}))[k] = v; } } return +worst.toFixed(3); };
        run(20, {});
        for (const [name, o] of [["wave", { wave: true }], ["point", { point: true }], ["stop", { stop: true }], ["cheer", { cheer: true }], ["sit", { sit: true }], ["stand", {}], ["cuffed", { cuffed: true }]]) { r[name] = run(24, o); }
        const c = P.CUFFED.at, w = tip(p, "arm"), at = new T.Vector3(...c).applyMatrix4(p.obj.matrixWorld);
        r.cuffGap = +w.distanceTo(at).toFixed(3);
        run(20, {}); p.update(dt, { sit: true }); const early = p.look ? p.sitK : p.from.sit; run(14, { sit: true }); const end = p.look ? p.sitK : p.from.sit;
        run(20, {}); p.obj.position.x += 3; p.obj.updateMatrixWorld(true); p.update(dt, { sit: true }); const cut = p.look ? p.sitK : p.from.sit;
        Object.assign(r, { early: +early.toFixed(3), end, cut });
        p.obj.removeFromParent();
      }
      return out; })()`);
    for (const [k, r] of Object.entries(R)) {
      if (!r) { t.check(`${k} is there`, false); continue; }
      const poses = ["wave", "point", "stop", "cheer", "sit", "stand", "cuffed"], worst = Math.max(...poses.map(q => r[q]));
      t.check(`${k}: no hand or foot jumps between two frames as the pose changes (worst ${worst} m)`, worst <= 0.45, JSON.stringify(r));
      t.check(`${k}: a sit takes its time and ends all the way down; put elsewhere in one frame she's already sitting`, r.early < 0.3 && r.end === 1 && r.cut === 1, JSON.stringify(r));
      t.check(`${k}: the handcuffs are on the wrists (${r.cuffGap} m)`, r.cuffGap <= 0.17, JSON.stringify(r));
    }
    const B = await g(`import("./js/features/foot/bubbles.js").then(m => { const { T } = window.__pm, cam = ctx.camera, f = cam.getWorldDirection(new T.Vector3()), r = new T.Vector3(-f.z, 0, f.x); m.showBubbles(true);
      const at = k => new T.Vector3(cam.position.x + f.x * 7 + r.x * k, 0.4, cam.position.z + f.z * 7 + r.z * k);
      m.bubble(at(-0.4), "Here is every coin, counted twice.", 5, { own: true }); m.bubble(at(0.4), "My feet hurt already, and we just got here.", 5, { own: true });
      for (let i = 0; i < 40; i++) m.updateBubbles(1 / 30, cam);
      const q = [...document.querySelectorAll(".fbub")].filter(e => e.style.display !== "none").slice(-2).map(e => e.getBoundingClientRect()); if (q.length < 2) return { n: q.length };
      return { n: 2, over: Math.max(0, Math.min(q[0].right, q[1].right) - Math.max(q[0].left, q[1].left)) * Math.max(0, Math.min(q[0].bottom, q[1].bottom) - Math.max(q[0].top, q[1].top)) }; })`);
    t.check("two people talking side by side: neither bubble lies on the other", B.n === 2 && B.over < 4, JSON.stringify(B));
  },
};
