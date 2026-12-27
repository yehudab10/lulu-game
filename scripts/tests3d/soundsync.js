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
    // ── dancing and applauding: on the beat of what plays (beats.js), eased onto it, never a jump; every song has a beat in the table ──
    const da = await t.L(`(async () => { const P = await import("./js/core/people.js"), B = await import("./js/beats.js"), { BODY } = await import("./js/core/bodysound.js"), S = await import("./js/score.js"), H = await import("./js/features/hustle/data.js"), c = __lulu3d.ctx, was = BODY.hand, out = [], dt = 1 / 60;
      let T = 0;
      for (const bpm of [83.5, 111.4, 136.7]) for (const key of ["luluPerson", "npcMan"]) for (const pose of ["dance", "clap"]) {
        const per = 60 / bpm, p = P.spawnPerson(key, { outfit: false }), arm = [], snd = []; p.every = () => 1; c.scene.add(p.obj); T = 0.123; const p1 = per * 1.12; B.setGroove({ per: p1, at: () => T }); const turn = i => { if (i === 90) B.setGroove({ per, at: () => T }); }; let jump = 0; BODY.hand = (q, w) => { if (q === p && w === "clap") snd.push(T); };
        for (let i = 0; i < 360; i++) { T += dt; turn(i); const g0 = p.groove.g; p.update(dt, { [pose]: true }); if (g0 != null) jump = Math.max(jump, Math.abs(p.groove.g - g0) * per / dt); arm.push([T, Math.cos(Math.PI * p.groove.g)]); }
        let ext = snd; if (pose === "dance") { ext = []; for (let i = 1; i < 359; i++) if (Math.abs(arm[i][1]) >= Math.abs(arm[i - 1][1]) && Math.abs(arm[i][1]) > Math.abs(arm[i + 1][1])) ext.push(arm[i][0]); }
        const off = ext.filter(x => x > 3).map(x => Math.abs(x / per - Math.round(x / per)) * per * 1000); out.push({ bpm, key, pose, n: off.length, max: Math.round(Math.max(...off)), jump: +jump.toFixed(2) }); p.obj.removeFromParent(); B.setGroove(null);
      }
      BODY.hand = was; const names = [...Object.values(S.TRACK), "../walking.mp3", "../wedding.mp3", "../story-relax.mp3"].map(x => x.split("/").pop().split(".")[0]); let worst = 0, slow = 9, fast = 0; for (const L of Object.values(B.BEATS)) { const [t0, per, n] = L[L.length - 1]; for (let s = 0.2, a = B.beatAt(L, 0.19, {}).beat; s < t0 + per * n; s += 0.01) { const q = B.beatAt(L, s, {}); worst = Math.max(worst, Math.abs(q.beat - a - 0.01 / q.per)); a = q.beat; slow = Math.min(slow, q.per); fast = Math.max(fast, q.per); } }
      return { out, worst: +worst.toFixed(3), slow, fast, miss: names.filter(n => !B.BEATS[n]) }; })()`);
    for (const q of da.out) t.check(`${q.key}, ${q.pose} at ${q.bpm} beats a minute: on the beat (off by at most ${q.max} ms) and never hurried onto it`, q.n >= 3 && q.max <= 35 && q.jump <= 1.65, JSON.stringify(q));
    t.check("every track of the score has its beat, and no song's beat ever jumps from one stretch to the next", !da.miss.length && da.worst < 0.2 && da.slow > 0.3 && da.fast < 0.8, JSON.stringify([da.miss, da.worst, da.slow, da.fast]));
    // ── sitting down: heard as she arrives on the seat ──
    const sit = await t.L(`(async () => { const P = await import("./js/core/people.js"), { BODY } = await import("./js/core/bodysound.js"), c = __lulu3d.ctx, was = BODY.sit, out = [], dt = 1 / 60;
      for (const key of ["luluPerson", "npcMan"]) { const p = P.spawnPerson(key, { outfit: false }), S = [], snd = []; p.every = () => 1; c.scene.add(p.obj); let now = 0; BODY.sit = q => { if (q === p) snd.push(now); };
        for (let i = 0; i < 120; i++) { now = i * dt; p.update(dt, i < 30 ? {} : i < 80 ? { sit: true } : {}); S.push(p.low); } const down = S.findIndex(x => x > 0.35 * 0.85) * dt; out.push({ key, snd, down, off: Math.round((snd[0] - down) * 1000) }); p.obj.removeFromParent(); }
      BODY.sit = was; return out; })()`);
    for (const q of sit) t.check(`${q.key} sits down: heard once, as the seat takes the weight (${q.off} ms)`, q.snd.length === 1 && Math.abs(q.off) <= 50, JSON.stringify(q));
    // ── the subway: the doors heard as they start and as they arrive, the wheels at every joint she really goes over; traffic: the top of the swell as the car is beside her ──
    const tr = await t.L(`(async () => { const M = await import("./js/features/subway/sound.js"), st = {}, dt = 1 / 60, ev = []; let k = 0, z = 0, n0 = M.RAIL.clacks; M.RAIL.log.length = 0;
      for (let i = 0; i < 900; i++) { const v = i < 300 ? 14 : 0, want = i > 330 && i < 600 ? 1 : 0; z += v * dt; k += Math.max(-dt / 0.85, Math.min(dt / 0.85, want - k)); const l = M.RAIL.log.length; M.trainSound(st, { k, v, z, inside: true }); for (const e of M.RAIL.log.slice(l)) ev.push([e[0], i]); }
      M.trainQuiet(st); return { ev, clacks: M.RAIL.clacks - n0, joints: Math.floor(z / M.RAIL.joint) }; })()`);
    t.check("the train's doors: opening, open, closing, shut, each once in the frame it happens; a knock for every joint", tr.ev.map(e => e[0]).join() === "opening,open,closing,shut" && tr.ev[0][1] === 331 && tr.ev[2][1] === 600 && tr.clacks === tr.joints, JSON.stringify(tr));
    // ── the new sounds themselves: quiet, short, starting at once, nothing broken ──
    const k = await t.L(`(async () => { const { spatial } = await import("./js/spatial.js"), life = __lulu3d.ctx.life.debug; return life.SOUND_KINDS.filter(n => /^life(Step|Clap|Swish|Whoof|Tap|Pat|Rustle|Scratch|Bite|Gulp|Sit)/.test(n)).map(n => life.measure(n)); })()`);
    for (const q of k) console.log("   · kind", JSON.stringify(q));
    const loud = Math.max(...k.filter(q => /^lifeStep(|Wet|Metal|Wood)$/.test(q.kind)).map(q => q.db));
    t.check("the new steps + hands are no louder than the old steps, none longer than a third of a second", k.length >= 19 && k.every(q => !q.nan && q.db <= loud + 0.5 && q.sec <= 0.31), JSON.stringify(k.filter(q => q.nan || q.db > loud + 0.5 || q.sec > 0.31)));
    t.check("…and a step or a tap starts at once (there within 25 ms)", k.filter(q => !/Swish|Whoof|Scratch|Gulp/.test(q.kind)).every(q => q.on <= 25), JSON.stringify(k.map(q => [q.kind, q.on, q.peakAt])));
    // ── inside: her steps on that room's floor ──
    for (const [id, floor] of [["luluHome", "wood"], ["storefront", "tile"], ["casino", "carpet"]]) {
      await t.L(`__lulu3d.ctx.interiors.${id}.enter({})`).catch(() => {});
      if (!await t.until(`window.__interiors.room && __interiors.room.ready && __interiors.room.def.id === "${id}" && __lulu3d.ctx.view`, "in " + id, 60000)) continue;
      await t.frames(20); const a = await t.L(`__lulu3d.ctx.life.info().steps.room`), n0 = await t.L(`import("./js/audio.js").then(A => A.spatial.stats().flat)`);
      const rdy = await t.L(`import("./js/audio.js").then(A => A.audio.ready)`); t.check(`she is inside (${id})`, await t.L(`!!__interiors.room && __lulu3d.state === "interior"`));      // (asked before she walks: the way back can take her out of the door)
      const tn = await t.L(`__lulu3d.ctx.life.info().tone`); t.check(`…and the room has its air (${tn.kind}), a few nodes`, !rdy || tn.on && tn.level > 0 && tn.nodes <= 5, JSON.stringify(tn));
      if (id === "luluHome") { await t.L(`(__lulu3d.ctx.atmos.debug.weather("rain", 1, true), 1)`); await t.frames(4); const w = await t.L(`__lulu3d.ctx.life.info().tone`); await t.L(`(__lulu3d.ctx.atmos.debug.weather("clear", 1, true), 1)`); await t.frames(4); const v = await t.L(`__lulu3d.ctx.life.info().tone`); t.check("rain outside is heard on the windows, and stops with it", !rdy || w.rain > 0 && v.rain === 0, JSON.stringify([w, v])); }
      for (const [x, y] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { await t.stick(x, y); await t.frames(18); } await t.stick(0, 0); await t.frames(6);
      const b = await t.L(`__lulu3d.ctx.life.info().steps`), n1 = await t.L(`import("./js/audio.js").then(A => [A.spatial.stats().flat, A.audio.ready])`);
      t.check(`inside (${id}) her steps are heard, on ${floor}`, b.room - a >= 2 && b.last === floor && (!n1[1] || n1[0] > n0), JSON.stringify({ a, b: b.room, last: b.last, n0, n1 }));
      await t.L(`(__interiors.room && __interiors.room.leave && __interiors.room.leave(), 1)`).catch(() => {}); await t.until(`!window.__interiors.room`, "out again", 20000);
    }
    await t.L(`new Promise(r => { const c = new MessageChannel(), t0 = Date.now(); c.port1.onmessage = () => Date.now() - t0 > 900 ? r(1) : c.port2.postMessage(0); c.port2.postMessage(0); })`);
    const left = await t.L(`import("./js/audio.js").then(A => ({ flat: A.spatial.flatNow, tone: __lulu3d.ctx.life.info().tone }))`);
    t.check("nothing of it is left behind", left.flat === 0 && !left.tone.on && left.tone.made === left.tone.freed, JSON.stringify(left));
    const tones = await t.L(`import("./js/features/life/roomtone.js").then(async R => { const o = []; for (const k in R.TONES) o.push(await R.measureTone(k)); o.push(await R.measureTone("air", true)); return o; })`);
    for (const q of tones) console.log("   · tone", JSON.stringify(q));
    t.check("a room's air is far under everything (−66 … −42 dB), the rain on the glass too", tones.every(q => q.db < -42 && q.db > -66), JSON.stringify(tones));
  },
};
