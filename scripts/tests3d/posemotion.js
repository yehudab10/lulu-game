// 🎞️ FROM ONE POSE INTO THE NEXT (ci/glowup2, 2026-12-22): sitting, waving, pointing, talking used to switch on and off within one
// frame, for everyone. A limb may not jump: between two frames (1/30 s) no hand or foot goes further than 0.45 m through a pose
// change; a sit takes ~0.4 s, the feet on the floor all the way, and ends exactly in the old pose; someone put elsewhere in one frame is in the pose at once; the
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
        const c = P.CUFFED.at, w = tip(p, "arm"), at = new T.Vector3(c[0] - 0.07, c[1], c[2]).applyMatrix4(p.obj.matrixWorld);          // (her right wrist: the ring on that side)
        r.cuffGap = +w.distanceTo(at).toFixed(3);
        // (the feet stay on the floor on the way down and up: the lowest a drawn ankle gets, from where it stands)
        const foot = () => { if (p.bones) { p.bones.FootR.updateWorldMatrix(true, false); return new T.Vector3().setFromMatrixPosition(p.bones.FootR.matrixWorld).y; }
          if (!p.npc) return 0; p.handOff(); const B = p.U.uB.value, M = p.U.uM.value[4], th = p.piv.Leg_R, a = 2 * Math.acos(Math.min(1, Math.abs(new T.Quaternion().setFromRotationMatrix(M).w)));
          const hip = new T.Vector3(th.x, th.y, th.z).applyMatrix4(M).y; return hip - 0.36 * Math.cos(a) - 0.355 * Math.cos(a - B.y); };
        run(20, {}); const f0 = foot(); let dip = 0, rise = 0; const feet = (n, o) => { for (let i = 0; i < n; i++) { p.update(dt, o); const y = foot() - f0; dip = Math.min(dip, y); rise = Math.max(rise, y); } };
        feet(14, { sit: true }); r.seated = +(foot() - f0).toFixed(3); feet(18, {}); r.dip = +dip.toFixed(3); r.rise = +rise.toFixed(3); last = null;
        // (posed with dt 0 = in the pose at once and it stays; an emote laid over her walk eases in and lets go)
        run(20, {}); p.update(0, { point: true }); const a0 = tip(p, "arm"); for (let i = 0; i < 12; i++) p.update(0, { point: true }); r.still = +a0.distanceTo(tip(p, "arm")).toFixed(3);
        run(20, {}); const h0 = tip(p, "arm").y; p.over = { cheer: true }; p.update(dt, {}); const h1 = tip(p, "arm").y; for (let i = 0; i < 12; i++) { p.over = { cheer: true }; p.update(dt, {}); } const h2 = tip(p, "arm").y; run(14, {}); r.over = [h1 - h0, h2 - h0, tip(p, "arm").y - h0].map(x => +x.toFixed(2));
        r.pointed = +(a0.y - h0).toFixed(2);
        run(20, {}); p.update(dt, { sit: true }); const early = p.look ? p.sitK : p.from.sit; run(14, { sit: true }); const end = p.look ? p.sitK : p.from.sit;
        run(20, {}); p.obj.position.x += 3; p.obj.updateMatrixWorld(true); p.update(dt, { sit: true }); const cut = p.look ? p.sitK : p.from.sit;
        if (p.look) {          // (standing still for 2 s after a sit her head is where it was before it: nothing piles up on a bone the clip holds still · crouching, the cloth is over her knees)
          p.every = () => 1; const head = () => { const q = p.bones.Head.quaternion.clone(); return q; };
          run(40, {}); const q0 = head(); run(14, { sit: true }); run(70, {}); r.head = +q0.angleTo(head()).toFixed(3);
          p.act("stroke", 0, 1); run(24, {}); r.crouch = +p.crouch.toFixed(2); const lap = p.bones.Lap; r.lap = lap ? +(2 * Math.acos(Math.min(1, Math.abs(lap.quaternion.clone().invert().multiply(lap.userData.rest).w)))).toFixed(2) : null; r.up = +p.thighUp().toFixed(2); run(60, {});
        }
        Object.assign(r, { early: +early.toFixed(3), end, cut });
        p.obj.removeFromParent();
      }
      return out; })()`);
    for (const [k, r] of Object.entries(R)) {
      if (!r) { t.check(`${k} is there`, false); continue; }
      const poses = ["wave", "point", "stop", "cheer", "sit", "stand", "cuffed"], worst = Math.max(...poses.map(q => r[q]));
      t.check(`${k}: no hand or foot jumps between two frames as the pose changes (worst ${worst} m)`, worst <= 0.45, JSON.stringify(r));
      t.check(`${k}: a sit takes its time and ends all the way down; put elsewhere in one frame she's already sitting`, r.early < 0.3 && r.end === 1 && r.cut === 1, JSON.stringify(r));
      if (r.head != null) { t.check(`${k}: her head is level again after a sit (${r.head} rad off)`, r.head < 0.06, JSON.stringify(r)); t.check(`${k}: crouching, her skirt goes over her knees with them (${r.lap} of ${r.up} rad)`, r.crouch > 0.9 && r.up > 0.5 && Math.abs(r.lap - r.up) < 0.1, JSON.stringify(r)); }
      t.check(`${k}: the handcuffs are on the wrists (${r.cuffGap} m)`, r.cuffGap <= 0.1, JSON.stringify(r));
      t.check(`${k}: sitting down and getting up, the feet stay as low as they stand and as they sit (${r.dip} … ${r.rise} m, seated ${r.seated})`, r.dip > Math.min(0, r.seated) - 0.02 && r.rise < 0.12, JSON.stringify(r));
      t.check(`${k}: posed with dt 0 = in the pose at once; an emote laid over her walk eases in, holds, and lets go`, r.pointed > 0.3 && r.still < 0.02 && r.over[0] < 0.4 && r.over[1] > 0.7 && Math.abs(r.over[2]) < 0.12, JSON.stringify(r));
    }
    // 🤝 (ci/glowup4) a hand-over: the two hands meet and the thing goes across between them, never through the air; afterwards each has
    // their hand and their place back; a new hand-over ends the one before; eating, the hand is at the mouth
    const H = await g(`import("./js/core/handover.js").then(HO => { const { T, P } = window.__pm, out = {}, cam = ctx.camera, f = cam.getWorldDirection(new T.Vector3()); f.y = 0; f.normalize();
      const V = () => new T.Vector3(), dt = 1 / 30;
      for (const [name, ka, kb, d] of [["buy", "copPerson", "luluPerson", 1.5], ["give", "luluPerson", "copPerson", 1.0], ["men", "copPerson", "copPerson", 1.3]]) {
        const mk = (k, s) => { const p = P.spawnPerson(k); p.idleOn = false; p.every = () => 1; p.obj.position.set(cam.position.x + f.x * (6 + s * d / 2), 0, cam.position.z + f.z * (6 + s * d / 2)); p.obj.rotation.y = Math.atan2(f.x * -s, f.z * -s); ctx.scene.add(p.obj); p.obj.updateMatrixWorld(true); for (let i = 0; i < 20; i++) p.update(dt, {}); return p; };
        const a = mk(ka, -1), b = mk(kb, 1), at = a.obj.position.clone(), r = out[name] = { gap: 9, jump: 0, passes: 0 }; let last = null;
        const h = HO.handOver({ from: a, to: b, then: "eat", onPass: () => { r.passes++; } });
        const real = HO.handInfo().length;
        for (let i = 0; i < 80 && HO.handing(b); i++) { a.update(dt, {}); b.update(dt, {}); a.obj.updateMatrixWorld(true); b.obj.updateMatrixWorld(true); HO.handTick(dt); const I = HO.handInfo()[0]; if (!I) break; r.gap = Math.min(r.gap, a.palm(V()).distanceTo(b.palm(V())));
          const p = V().fromArray(I.at); if (last) r.jump = Math.max(r.jump, p.distanceTo(last)); last = p; if (I.t > 1.2 && I.t < 1.4) { const q = b.obj.worldToLocal(b.palm(V())); r.mouth = [q.x, q.y, q.z].map(x => +x.toFixed(2)); } }
        for (let i = 0; i < 20; i++) { a.update(dt, {}); b.update(dt, {}); }
        r.left = !!(a.hand || b.hand || h.o.parent); r.moved = a.obj.position.distanceTo(at); r.one = real === 1;
        a.obj.removeFromParent(); b.obj.removeFromParent(); for (const k of ["gap", "jump", "moved"]) r[k] = +r[k].toFixed(3); }
      return out; })`);
    for (const [k, r] of Object.entries(H)) {
      t.check(`hand-over (${k}): the two hands meet (${r.gap} m apart) and the thing never jumps (${r.jump} m a frame)`, r.gap <= 0.17 && r.jump <= 0.3 && r.passes === 1, JSON.stringify(r));
      t.check(`hand-over (${k}): afterwards both have their hands and their places back`, !r.left && r.moved < 0.01, JSON.stringify(r));
    }
    t.check("eating: her hand is at her mouth", H.buy.mouth && H.buy.mouth[1] > 1.2 && H.buy.mouth[1] < 1.5 && Math.hypot(H.buy.mouth[0], H.buy.mouth[2]) < 0.45, JSON.stringify(H.buy.mouth));
    const B = await g(`import("./js/features/foot/bubbles.js").then(m => { const { T } = window.__pm, cam = ctx.camera, f = cam.getWorldDirection(new T.Vector3()), r = new T.Vector3(-f.z, 0, f.x); m.showBubbles(true);
      const at = k => new T.Vector3(cam.position.x + f.x * 7 + r.x * k, 0.4, cam.position.z + f.z * 7 + r.z * k);
      m.bubble(at(-0.4), "Here is every coin, counted twice.", 5, { own: true }); m.bubble(at(0.4), "My feet hurt already, and we just got here.", 5, { own: true });
      for (let i = 0; i < 40; i++) m.updateBubbles(1 / 30, cam);
      const q = [...document.querySelectorAll(".fbub")].filter(e => e.style.display !== "none").slice(-2).map(e => e.getBoundingClientRect()); if (q.length < 2) return { n: q.length };
      return { n: 2, over: Math.max(0, Math.min(q[0].right, q[1].right) - Math.max(q[0].left, q[1].left)) * Math.max(0, Math.min(q[0].bottom, q[1].bottom) - Math.max(q[0].top, q[1].top)) }; })`);
    t.check("two people talking side by side: neither bubble lies on the other", B.n === 2 && B.over < 4, JSON.stringify(B));
  },
};
