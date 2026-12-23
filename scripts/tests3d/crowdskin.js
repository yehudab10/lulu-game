// 🎞️ The skinned crowd (features/homes/skinrig.js, ci/animate): the town's walking people with knees + elbows, ONE draw
// per template, skinned in the vertex shader. On every level (LOW since ci/polish-home: with a thinner far figure); off with
// ?look=0 or ?crowdskin=0; and off by itself if this device's WebGL can't build the shader (skinWorks). Checks:
//   • in town the crowd's person rigs are skinned (one InstancedMesh each), the shader probe passed, no page errors
//   • the same people + colours: the crowd's own poseRig drives them (a walker's leg + knee, a wave's arm)
//   • LOW → the same with a thinner far figure · SKIN.force = false → the old Rig, with every part; the kill switches
//   • perf on MEDIUM, a lineup of 26 townspeople posed by the crowd's code, today's Rig vs skinned, A / B / A / B:
//     draw calls ≤ +5 %, the scene's render + GPU time ≤ +15 % (the coordinator's ceilings)
const { LINEUP } = require("../looktest/lineup.js");
module.exports = {
  name: "crowdskin",
  fast: false,          // (the perf part needs every frame drawn)
  query: "&enable=homes,town,atmos,foot&crowdskin=1",      // (on by default once the owner has seen the clip: crowd.js › SKIN.DEFAULT)
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { best: 1000, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const crowdMod = `import("./js/features/homes/crowd.js")`;
    const inTown = async () => {
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      if (!await t.until(`__lulu3d.state === "playing"`, "drives")) return false;
      await g(`ctx.town.load()`);
      await t.until(`__lulu3d.ctx.town.debug.S.loaded`, "town models", 120000);
      await g(`ctx.town.enter({ speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active`, "into town", 10000)) return false;
      return t.until(`__lulu3d.ctx.homes.crowd().on && __lulu3d.ctx.homes.crowd().peds > 0`, "the crowd is out", 60000);
    };
    if (!await inTown()) return;
    await t.frames(30);
    const rigs = async () => t.L(`${crowdMod}.then(m => Object.fromEntries(Object.entries(m.C.rigs).map(([k, r]) => [k, { skinned: !!r.skinned, meshes: r.group.children.filter(o => !/:skinFar$/.test(o.name)).length, far: r.group.children.some(o => /:skinFar$/.test(o.name)), tris: r.tris, farTris: r.midTris }])))`);
    let R = await rigs();
    t.check("HIGH: the crowd is skinned (the shader probe passed)", (await g(`ctx.homes.crowd().skin`)) === true, JSON.stringify(R));
    t.check("…every person template is ONE instanced mesh (the old rig: one per part)", ["man", "woman", "kid", "bochur"].every(k => R[k] && R[k].skinned && R[k].meshes === 1), JSON.stringify(R));
    // 🔭 (ci/insides) the far figure: past ~15 m the same person, poses + colours, on under 60 % of the triangles
    t.check("…and each has its far figure (≤ 60 % of the triangles) for past ~15 m", ["man", "woman", "kid", "bochur"].every(k => R[k] && R[k].far && R[k].farTris <= R[k].tris * 0.6), JSON.stringify(R));
    // the crowd's own pose code on a skinned rig: a walker's knee + a wave really move vertices
    const pose = await t.L(`(async () => {
      const CR = await import("./js/features/homes/crowd.js"), SK = await import("./js/features/homes/skinrig.js"), M = await import("./js/models.js"), THREE = await import("three");
      const r = new SK.SkinRig(M.models.npcMan, 2, { name: "t" }), col = { top: new THREE.Color("#f00"), bot: new THREE.Color("#00f"), hair: new THREE.Color("#000") };
      const m = new THREE.Matrix4(), p = { phase: Math.PI, t: 0, colors: col, hopT: 0 };
      r.begin(); CR.poseCrowdPerson(r, p, m, { walk: 1.5 }); r.end();
      const C = r.geo.attributes.iC.array.slice(0, 4), A = r.geo.attributes.iA.array.slice(0, 4);
      const q = { phase: 0, t: 0, colors: col, hopT: 0 };
      r.begin(); CR.poseCrowdPerson(r, q, m, { wave: true }); r.end();
      const W = r.geo.attributes.iA.array.slice(0, 4);
      const parts = new Set(Array.from(r.geo.attributes.sp.array).filter((_, i) => i % 3 === 1));
      const bent = Array.from(r.geo.attributes.sp.array).filter((v, i) => i % 3 === 2 && v > 0.5).length;
      r.dispose();
      return { knee: Math.max(C[0], C[1]), elbow: Math.max(C[2], C[3]), arm: A[2], wave: W[2], parts: [...parts].sort(), bent };
    })()`);
    t.check("a walker: a knee bends as the leg swings through, the elbows carry a bend", pose.knee > 0.3 && pose.elbow > 0.15, JSON.stringify(pose));
    t.check("a wave: the right arm goes up", pose.wave < -2, JSON.stringify(pose));
    t.check("the baked template knows its limbs (body, 2 arms, 2 legs) + has vertices past the joints", [0, 1, 2, 3, 4].every(k => pose.parts.includes(k)) && pose.bent > 50, JSON.stringify(pose));
    // ── no stretched triangles: the shader's own vertex maths, on the CPU, for every template × every pose the crowd uses
    //    (a vertex bound to the wrong limb / a zero-length joint would stretch an edge far past its rest length) ──
    const st = await t.L(`(async () => {
      const CR = await import("./js/features/homes/crowd.js"), SK = await import("./js/features/homes/skinrig.js"), M = await import("./js/models.js"), THREE = await import("three");
      const keys = ["npcMan", "npcWoman", "npcKid", "town_bochur", "homesMail", "homesDelivery"];
      await M.ensureModels(keys);
      const col = { top: new THREE.Color(), bot: new THREE.Color(), hair: new THREE.Color() }, I = new THREE.Matrix4();
      const poses = [{ sit: true }, { wave: true }, { read: true }, { push: true }, { cheer: true }, { kick: true }, { rake: true }, { scrub: true }, { bike: true }, { point: true, talk: true }];
      for (let k = 0; k < 8; k++) poses.push({ walk: k % 2 ? 1.4 : 4.0, _phase: k * Math.PI / 4 });
      const out = { worst: 0, where: "", nan: 0, checked: 0 };
      const v = new THREE.Vector3(), rx = new THREE.Matrix4(), rz = new THREE.Matrix4(), lo = new THREE.Matrix4();
      for (const key of keys) {
        if (!M.models[key] || !SK.skinnable(M.models[key])) continue;
        const r = new SK.SkinRig(M.models[key], 1, { name: "st" }), g = r.geo.attributes, pos = g.position.array, sp = g.sp.array, pv = g.pv.array, idx = r.geo.index.array;
        const n = pos.length / 3, P = new Float32Array(n * 3);
        for (const o of poses) {
          const p = { phase: o._phase || 0, t: 0.7, colors: col, hopT: 0 };
          r.begin(); CR.poseCrowdPerson(r, p, I, o); r.end();
          const A = g.iA.array, B = g.iB.array, C = g.iC.array;
          for (let i = 0; i < n; i++) {
            const part = Math.round(sp[i * 3 + 1]), w = sp[i * 3 + 2];
            v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
            if (part >= 1 && part <= 4) {
              const arm = part <= 2, left = part === 1 || part === 3;
              const a = arm ? (left ? A[0] : A[2]) : (left ? B[0] : B[1]), az = arm ? (left ? A[1] : A[3]) : 0, l = arm ? -(left ? C[2] : C[3]) : (left ? C[0] : C[1]);
              v.x -= pv[i * 4]; v.y -= pv[i * 4 + 1]; v.z -= pv[i * 4 + 2];
              if (w > 0) { const j = pv[i * 4 + 3], q = v.clone(); q.y -= j; q.applyMatrix4(lo.makeRotationX(l)); q.y += j; v.lerp(q, w); }
              v.applyMatrix4(rz.makeRotationZ(az)).applyMatrix4(rx.makeRotationX(a));
              v.x += pv[i * 4]; v.y += pv[i * 4 + 1] + (arm ? B[3] : 0); v.z += pv[i * 4 + 2];
            } else if (part === 0) {
              v.x -= pv[i * 4]; v.y -= pv[i * 4 + 1]; v.z -= pv[i * 4 + 2];
              v.applyMatrix4(rx.makeRotationX(B[2]));
              v.x += pv[i * 4]; v.y += pv[i * 4 + 1] + B[3]; v.z += pv[i * 4 + 2];
            }
            P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z;
          }
          for (let f = 0; f < idx.length; f += 3) for (let e = 0; e < 3; e++) {
            const a = idx[f + e], b = idx[f + (e + 1) % 3];
            const r0 = Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]);
            const r1 = Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]);
            if (!isFinite(r1)) { out.nan++; continue; }
            if (r0 < 0.004) continue;                       // (degenerate slivers in the source mesh itself)
            out.checked++;
            const ratio = r1 / r0;
            if (ratio > out.worst) { out.worst = +ratio.toFixed(2); out.where = key + " " + JSON.stringify(o) + " part " + Math.round(sp[a * 3 + 1]) + "/" + Math.round(sp[b * 3 + 1]); }
          }
        }
        r.dispose();
      }
      return out;
    })()`);
    t.check(`no stretched triangles: every edge of every template in every pose ≤ 2× its rest length (worst ${st.worst}: ${st.where})`, st.nan === 0 && st.checked > 10000 && st.worst <= 2, JSON.stringify(st));
    await t.shot("crowdskin-town");
    // ── townspeople spawned one by one (features/lulu/npc.js): a Person like any other, skinned, knees from the pose ──
    const npc = await t.L(`(async () => {
      const P = await import("./js/core/people.js"), M = await import("./js/models.js"), c = __lulu3d.ctx;
      await M.ensureModels(["npcMan", "copPerson"]);
      const a = P.spawnPerson("npcMan"), b = P.spawnPerson("copPerson", { colors: { Top: "#00ff00" } });
      for (const p of [a, b]) { p.obj.position.set(c.camera.position.x + 2, 0, c.camera.position.z + 2); c.scene.add(p.obj); }
      const limbs = Object.keys(a.limbs).sort().join(",");
      for (let i = 0; i < 20; i++) { a.update(1 / 30, { walk: 1.4 }); b.update(1 / 30, { sit: true }); }
      a.act("wave"); a.update(1 / 30, { walk: 1.4 });
      await new Promise(r => { const f0 = __lulu3d.frames; const k = () => __lulu3d.frames - f0 >= 3 ? r() : setTimeout(k, 30); k(); });
      const out = { npc: !!a.npc && !!b.npc, limbs, armMoved: !a.U.uM.value[2].equals(new (a.U.uM.value[2].constructor)()), sitKnees: [b.U.uB.value.x, b.U.uB.value.y], green: false, castShadow: false };
      b.obj.traverse(o => { if (o.isMesh) { out.castShadow = o.castShadow; const col = o.geometry.attributes.color.array; for (let i = 0; i < col.length; i += 3) if (col[i] < 0.01 && col[i + 1] > 0.99 && col[i + 2] < 0.01) { out.green = true; break; } } });
      c.scene.remove(a.obj); c.scene.remove(b.obj);
      return out;
    })()`);
    t.check("a townsperson spawned on its own is skinned + still a Person (Body / arms / legs to turn)", npc.npc && npc.limbs === "Arm_L,Arm_R,Body,Leg_L,Leg_R", JSON.stringify(npc));
    t.check("…a limb turned by update() / act() reaches the GPU (its matrix isn't the rest)", npc.armMoved, JSON.stringify(npc));
    t.check("…sitting: the knees bend so the shins hang down; its colours (Top) are baked in; it casts a shadow", npc.sitKnees.every(k => k > 1.2) && npc.green && npc.castShadow, JSON.stringify(npc));
    // LOW → the same figures, thinner far off
    await t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = "low"; __lulu3d.ctx.applySettings(); return true; })`);
    await g(`ctx.homes.debug.startCrowd()`); await t.frames(10);
    R = await rigs();
    t.check("LOW: the same one-draw figures (since ci/polish-home), the thinned one under 30 % of the triangles", (await g(`ctx.homes.crowd().skin`)) === true && ["man", "woman", "kid", "bochur"].every(k => R[k] && R[k].skinned && R[k].meshes === 1 && R[k].far && R[k].farTris <= R[k].tris * 0.3), JSON.stringify(R));
    // the switch the look test / a bug report can flip
    await t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = "medium"; __lulu3d.ctx.applySettings(); return true; })`);
    await t.L(`${crowdMod}.then(m => { m.SKIN.force = false; return true; })`); await g(`ctx.homes.debug.startCrowd()`); await t.frames(10);
    t.check("SKIN.force = false → today's crowd", (await g(`ctx.homes.crowd().skin`)) === false);
    await t.L(`${crowdMod}.then(m => { m.SKIN.force = null; return true; })`); await g(`ctx.homes.debug.startCrowd()`); await t.frames(10);
    t.check("MEDIUM: skinned again", (await g(`ctx.homes.crowd().skin`)) === true);

    // ── perf (MEDIUM): 26 townspeople posed by the crowd's code, today's Rig vs skinned, interleaved ──
    await g(`ctx.foot.start("droveOff")`);
    await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F.lulu`, "on foot", 30000);
    await t.frames(30);
    await t.L(`(() => { const R = __lulu3d.renderer, c = __lulu3d.ctx, gl = R.getContext(), px = new Uint8Array(4);
      const W = window.__cp = { on: false, n: 0, calls: 0, ms: [] };
      const o = R.render; R.render = function (sc, cam) {
        if (!(W.on && sc === c.scene)) return o.apply(this, arguments);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t0 = performance.now(); const x = o.apply(this, arguments); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        W.ms.push(performance.now() - t0); W.n++; W.calls += R.info.render.calls; return x; };
      return true; })()`);
    const sample = async (skin) => {
      const info = await t.L(LINEUP({ skin, n: 26 }));
      await t.frames(20);
      await t.L(`Object.assign(__cp, { on: true, n: 0, calls: 0, ms: [] })`);
      await t.frames(50);
      const r = await t.L(`(() => { const W = __cp; W.on = false; const f = W.ms.slice().sort((a, b) => a - b); return { n: W.n, calls: Math.round(W.calls / Math.max(1, W.n)), ms: +(f[Math.floor(f.length / 2)] || 0).toFixed(1) }; })()`);
      return Object.assign(r, { skinned: info.skinned });
    };
    const A1 = await sample(false), B1 = await sample(true), A2 = await sample(false), B2 = await sample(true);
    await t.L(`(window.__lineup && (__lineup.off = true, Object.values(__lineup.rigs).forEach(r => r.dispose())), true)`);
    const A = { calls: (A1.calls + A2.calls) / 2, ms: (A1.ms + A2.ms) / 2 }, B = { calls: (B1.calls + B2.calls) / 2, ms: (B1.ms + B2.ms) / 2 };
    const info = JSON.stringify({ today: [A1, A2], skinned: [B1, B2] });
    console.log("   PERF crowdskin MEDIUM lineup of 26", info);
    t.check("the lineup really is today's rig vs the skinned one", !A1.skinned && B1.skinned, info);
    t.check(`draw calls ≤ today's +5 % (${A.calls} → ${B.calls})`, B.calls <= A.calls * 1.05 + 2, info);
    t.check(`the scene's render + GPU time ≤ today's +15 % (${A.ms.toFixed(1)} → ${B.ms.toFixed(1)} ms)`, B.ms <= A.ms * 1.15, info);

    // ── the kill switches ──
    const DEF = await t.L(`import("./js/features/homes/crowd.js").then(m => m.SKIN.DEFAULT)`);
    for (const [q, want, why] of [["", DEF, `no ?crowdskin → the default (${DEF ? "on" : "off until the owner OKs the clip"})`], ["&townskin=0", false, "?townskin=0 → today's crowd"], ["&crowdskin=0", false, "?crowdskin=0 → today's crowd"], ["&crowdskin=1&look=0", false, "?look=0 wins → today's crowd"]]) {
      if (!await t.boot(`&enable=homes,town,atmos,foot${q}`)) return;
      if (!await inTown()) return;
      t.check(why, (await g(`ctx.homes.crowd().skin`)) === want);
      t.check(`${why.split(" →")[0]} → a spawned townsperson ${want ? "is" : "isn't"} skinned too`, (await t.L(`import("./js/core/people.js").then(P => !!P.spawnPerson("npcMan").npc)`)) === want);
    }
  },
};
