// 👂 SOUND LANDS WITH THE PICTURE (ci/soundsync; core/bodysound.js, features/life/steps.js, score.js › floorSound).
//   • a step is heard in the frame the foot comes down — measured on the bones, at every pace, for the skinned Lulu and for everybody else
//   • a clap when the palms meet; the sounds are short, quiet, and start at once
//   • inside, the floor of that room; at most a few at once, and nothing left behind when they have sounded
module.exports = {
  name: "soundsync", query: "&enable=life,foot", save2d: { totalCoins: 100 }, save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    await t.page.mouse.click(5, 5); await t.frames(6);
    const r = await t.L(`(async () => {
      const P = await import("./js/core/people.js"), M = await import("./js/models.js"), { BODY } = await import("./js/core/bodysound.js"), c = __lulu3d.ctx, V = new c.THREE.Vector3(), was = BODY.foot;
      await M.ensureModels(["luluRig", "npcMan"]); const out = [], dt = 1 / 60;
      for (const key of ["luluPerson", "npcMan"]) for (const sp of [1.2, 2.2, 3.4, 5.5, 7.6]) {
        const p = P.spawnPerson(key, { outfit: false }), o = p.obj; p.every = () => 1; c.scene.add(o); let z = 0, now = 0; const snd = [], S = [];
        BODY.foot = (q, v, how) => { if (q === p && how === 1) snd.push(now); };
        const feet = p.look ? [p.bones.FootL, p.bones.FootR] : [p.limbs.Leg_L, p.limbs.Leg_R], at = i => { o.updateMatrixWorld(true); if (p.look) feet[i].getWorldPosition(V); else feet[i].localToWorld(V.set(0, -feet[i].userData.basePos.y, 0)); return [V.y, V.z]; };
        for (let i = 0; i < 300; i++) { now = i * dt; z += sp * dt; o.position.set(0, 0, z); p.update(dt, { walk: sp }); S.push([at(0), at(1)]); }
        // the picture. Bones: the foot was up (4 cm or more) and touches the ground. The simple rig has no knee, its feet hang on a stiff leg: the foot
        // that was swinging forward stops
        const pic = [], up = [0, 0]; let lo = 9; for (const x of S) lo = Math.min(lo, x[0][0], x[1][0]);
        for (let i = 2; i < 299; i++) for (const f of [0, 1]) {
          let hit; if (p.look) { const h = S[i][f][0] - lo; if (h > 0.04) up[f] = 1; hit = up[f] && h < 0.01; if (hit) up[f] = 0; }
          else { const v0 = (S[i - 1][f][1] - S[i - 2][f][1]) / dt, v1 = (S[i + 1][f][1] - S[i][f][1]) / dt; hit = v0 > sp * 0.6 && v1 <= sp * 0.6; }
          if (hit && i > 60 && !pic.some(x => x.f === f && i * dt - x.t < 0.12)) pic.push({ f, t: i * dt });
        }
        // …and what the old clock said (2.2 + 2.4 v rad/s from when she set off)
        const old = []; for (let i = 0, ph = 0; i < 300; i++) { const b = ph; ph += dt * (2.2 + sp * 2.4); if (Math.floor(b / Math.PI) !== Math.floor(ph / Math.PI)) old.push(i * dt); }
        const off = L => pic.map(x => Math.min(...L.map(q => Math.abs(q - x.t)))), avg = a => a.reduce((x, y) => x + y, 0) / a.length, A = off(snd), B = off(old), span = snd.filter(x => x >= 1 && x < 4.98).length;
        out.push({ key, sp, steps: pic.length, heard: span, avg: Math.round(avg(A) * 1000), max: Math.round(Math.max(...A) * 1000), oldAvg: Math.round(avg(B) * 1000), oldMax: Math.round(Math.max(...B) * 1000), oldN: old.filter(x => x >= 1 && x < 4.98).length });
        o.removeFromParent();
      }
      BODY.foot = was; return out; })()`);
    for (const q of r) { console.log("   · step", JSON.stringify(q)); t.check(`${q.key} at ${q.sp} m/s: each step is heard as the foot lands (off by ${q.avg} ms, at most ${q.max}; the old clock ${q.oldAvg} / ${q.oldMax})`, q.steps >= 4 && q.max <= 50 && Math.abs(q.steps - q.heard) <= 1, JSON.stringify(q)); }
    // ── hands: heard when the palms are together (a clap: the gesture, and the clapping pose, both kinds of body) ──
    const h = await t.L(`(async () => {
      const P = await import("./js/core/people.js"), { BODY } = await import("./js/core/bodysound.js"), c = __lulu3d.ctx, was = BODY.hand, out = [], dt = 1 / 60;
      for (const key of ["luluPerson", "npcMan"]) for (const pose of [0, 1]) {
        const p = P.spawnPerson(key, { outfit: false }), o = p.obj, snd = [], S = []; p.every = () => 1; p.idleOn = false; c.scene.add(o); let now = 0;
        BODY.hand = (q, w) => { if (q === p && w === "clap") snd.push(now); };
        for (let i = 0; i < 100; i++) { now = i * dt; if (i === 20 && !pose) p.act("clap"); p.update(dt, pose ? { clap: true } : {});
          const V = [new c.THREE.Vector3(), new c.THREE.Vector3()]; o.updateMatrixWorld(true); if (p.look) { p.bones.HandL ? (p.bones.HandL.getWorldPosition(V[0]), p.bones.HandR.getWorldPosition(V[1])) : (p.palm(V[0], true), p.palm(V[1])); } else { p.palm(V[0], true); p.palm(V[1]); } S.push(V[0].distanceTo(V[1])); }
        const pic = []; for (let i = 30; i < 98; i++) if (S[i] < S[i - 1] && S[i] <= S[i + 1] && S[i] < Math.min(...S.slice(30, 78)) + 0.12) pic.push(i * dt);
        const off = snd.filter(x => x > 0.55 && x < 1.55).map(x => Math.min(...pic.map(q => Math.abs(q - x))));
        out.push({ key, pose, n: off.length, pics: pic.length, max: Math.round(Math.max(...off) * 1000) }); o.removeFromParent();
      }
      BODY.hand = was; return out; })()`);
    for (const q of h) t.check(`${q.key} ${q.pose ? "applauds" : "claps"}: heard when the palms meet (off by at most ${q.max} ms)`, q.n >= 2 && q.max <= 50, JSON.stringify(q));
    // ── the new sounds themselves: quiet, short, starting at once, nothing broken ──
    const k = await t.L(`(async () => { const { spatial } = await import("./js/spatial.js"), life = __lulu3d.ctx.life.debug; return life.SOUND_KINDS.filter(n => /^life(Step|Clap|Swish|Whoof|Tap|Pat|Rustle|Scratch|Bite|Gulp)/.test(n)).map(n => life.measure(n)); })()`);
    for (const q of k) console.log("   · kind", JSON.stringify(q));
    const loud = Math.max(...k.filter(q => /^lifeStep(|Wet|Metal|Wood)$/.test(q.kind)).map(q => q.db));
    t.check("the new steps + hands are no louder than the old steps, none longer than a third of a second", k.length >= 19 && k.every(q => !q.nan && q.db <= loud + 0.5 && q.sec <= 0.31), JSON.stringify(k.filter(q => q.nan || q.db > loud + 0.5 || q.sec > 0.31)));
    t.check("…and a step or a tap starts at once (its peak within 35 ms)", k.filter(q => !/Swish|Whoof|Scratch|Gulp/.test(q.kind)).every(q => q.peakAt <= 35), JSON.stringify(k.map(q => [q.kind, q.peakAt])));
    // ── inside: her steps on that room's floor ──
    for (const [id, floor] of [["luluHome", "wood"], ["storefront", "tile"], ["casino", "carpet"]]) {
      await t.L(`__lulu3d.ctx.interiors.${id}.enter({})`).catch(() => {});
      if (!await t.until(`window.__interiors.room && __interiors.room.ready && __interiors.room.def.id === "${id}" && __lulu3d.ctx.view`, "in " + id, 60000)) continue;
      await t.frames(20); const a = await t.L(`__lulu3d.ctx.life.info().steps.room`), n0 = await t.L(`import("./js/audio.js").then(A => A.spatial.stats().flat)`);
      for (const [x, y] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { await t.stick(x, y); await t.frames(18); } await t.stick(0, 0); await t.frames(6);
      const b = await t.L(`__lulu3d.ctx.life.info().steps`), n1 = await t.L(`import("./js/audio.js").then(A => [A.spatial.stats().flat, A.audio.ready])`);
      t.check(`inside (${id}) her steps are heard, on ${floor}`, b.room - a >= 2 && b.last === floor && (!n1[1] || n1[0] > n0), JSON.stringify({ a, b: b.room, last: b.last, n0, n1 }));
      await t.L(`(__interiors.room && __interiors.room.leave && __interiors.room.leave(), 1)`).catch(() => {}); await t.until(`!window.__interiors.room`, "out again", 20000);
    }
    await t.L(`new Promise(r => { const c = new MessageChannel(), t0 = Date.now(); c.port1.onmessage = () => Date.now() - t0 > 700 ? r(1) : c.port2.postMessage(0); c.port2.postMessage(0); })`);
    t.check("nothing of it is left behind", await t.L(`import("./js/audio.js").then(A => A.spatial.flatNow)`) === 0);
  },
};
