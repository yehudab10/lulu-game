// 🏠 Walk EVERY usable in N seeded houses, then leave (ci/housefix — QA 2026-11-29: stuck in a stranger's house after
// "Flop on the bed"; a plant + a chair out of reach; ✋ prompts stacked). In each house (both towns, small + large):
//   · every ✋ use_* spot is reachable from where she came in (a flood of the floor at her size, the room's colliders)
//   · no use_* spot within 0.5 m of another ✋ (a grab item and a usable never stack)
//   · standing at it facing it, ITS prompt is the one shown, and ✋ does it
//   · sitting / lying: the prompt is still up ("🧍 Stand up"), and B asks "Head back outside?" (she stands) — every time
//   · at the end, B → Leave → she's back on the street
// HOUSESWALK_N=<n> houses per town (default 3).
module.exports = {
  name: "houseswalk",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: `&enable=safes,usables,homes,town,law,foot,atmos,interiors,seasons,memory,phone`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, C = `ctx.homes.debug.VISIT.cur`, N = +(process.env.HOUSESWALK_N || 3);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.homes.debug.force.noCatch = true, true)`);
    const calm = () => g(`(() => { const c = ${C}; if (!c) return false; for (const r of c.V.res) { r.meter = 0; r.state = "routine"; if (r.fight) r.fight.t = 0; } c.V.spotted = false; if (c.V.dizzyT > 0) c.V.dizzyT = 0.001; return true; })()`);
    // the floor reachable from where she stands (her size, the room's colliders, people ignored): → { hotIndex: point | null }
    const flood = () => g(`(() => { const r = ${C}.rt, B = r.bounds, S = 0.15, nx = Math.ceil((B.x1 - B.x0) / S) + 1, nz = Math.ceil((B.z1 - B.z0) / S) + 1;
      const ok = (x, z) => { const p = { x, z }; r.collide(p, 0.32); return Math.hypot(p.x - x, p.z - z) < 0.02; };
      const st = new Int8Array(nx * nz).fill(-1), at = (i, k) => st[i * nz + k] < 0 ? (st[i * nz + k] = ok(B.x0 + i * S, B.z0 + k * S) ? 1 : 0) : st[i * nz + k];
      const seen = new Uint8Array(nx * nz), q = []; const L = r.lulu.obj.position; let si = Math.round((L.x - B.x0) / S), sk = Math.round((L.z - B.z0) / S);
      for (let tr = 0; tr < 40 && !at(si, sk); tr++) sk += (L.z > (B.z0 + B.z1) / 2 ? -1 : 1);
      if (at(si, sk)) { seen[si * nz + sk] = 1; q.push([si, sk]); }
      while (q.length) { const [i, k] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i2 = i + a, k2 = k + b; if (i2 < 0 || k2 < 0 || i2 >= nx || k2 >= nz || seen[i2 * nz + k2] || !at(i2, k2)) continue; seen[i2 * nz + k2] = 1; q.push([i2, k2]); } }
      // (the nearest reachable spot in each of four directions round the thing — a chair at a table can be faced from the far side)
      const best = (x, z, rad) => { const q = [null, null, null, null], qd = [1e9, 1e9, 1e9, 1e9];
        for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) if (seen[i * nz + k]) { const px = B.x0 + i * S, pz = B.z0 + k * S, d = Math.hypot(px - x, pz - z); if (d > rad) continue;
          const a = Math.abs(px - x) > Math.abs(pz - z) ? (px > x ? 0 : 1) : (pz > z ? 2 : 3); if (d < qd[a]) { qd[a] = d; q[a] = { x: px, z: pz }; } }
        const list = q.map((p, a) => [p, qd[a]]).filter(([p]) => p).sort((a, b) => a[1] - b[1]).map(([p]) => p); return list.length ? list : null; };
      const out = {}; r.hots.forEach((h, i) => { if (!h.track) out[i] = best(h.x, h.z, Math.max(0.35, h.r - 0.05)); }); return out; })()`);
    const problems = [];
    let houses = 0, used = 0, sits = 0, taken = 0;
    for (const town of ["lakewood", "midwood"]) {
      await g(`ctx.town.load(${JSON.stringify(town)})`);
      if (!await t.until(`__lulu3d.ctx.town.loaded(${JSON.stringify(town)})`, `${town} models`, 90000)) continue;
      // (useit's way between towns: off foot, out of the town, back to driving, into the next one)
      await g(`(ctx.foot.active && ctx.foot.end ? ctx.foot.end("test") : 0, ctx.town.active ? ctx.town.leave("reset") : 0, L3.setState("playing"), ctx.town.enter({ town: ${JSON.stringify(town)}, exitS: ctx.town.exitOf(${JSON.stringify(town)}), speed: 0 }), true)`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === ${JSON.stringify(town)}`, `in ${town}`, 60000)) continue;
      if (await g(`L3.state`) !== "footRun") await g(`ctx.foot.start("droveOff", { noIntro: true })`);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) continue;
      await g(`(ctx.homes.debug.stopCrowd(), true)`);
      // small + large households (2 people … 5), seeded: the same houses every run
      const keys = await g(`(() => { const hs = ctx.homes.homes().filter(h => h.status === null); const by = n => hs.filter(h => h.cast.filter(k => k !== "cat" && k !== "dog").length === n);
        const pick = [by(2)[0], by(3)[1] || by(3)[0], by(4)[0] || by(5)[0], by(5)[1], by(3)[3]].filter(Boolean).map(h => h.key); return [...new Set(pick)].slice(0, ${N}); })()`);
      for (const key of keys) {
        const K = JSON.stringify(key), h = await g(`ctx.homes.household(${K})`);
        await g(`(() => { const f = ctx.foot.pos; f.set(${h.ap.x}, 0.05, ${h.ap.z}); ctx.foot.obj.position.copy(f); return true; })()`);
        await t.frames(4);
        await g(`ctx.homes.enter(${K}, "sneak", "door")`);
        if (!await t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, `${key}: inside`, 60000)) continue;
        houses++;
        await calm(); await t.frames(10);
        const tag = `${town} ${h.name} (${h.cast.join(",")})`;
        const hs = await g(`${C}.rt.hots.map((h, i) => ({ i, id: h.id, x: h.x, z: h.z, track: !!h.track, en: !h.enabled || !!h.enabled(${C}.rt) }))`);
        const reach = await flood();
        const uses = hs.filter(x => /^use_/.test(x.id));
        for (const u of uses) {
          if (!reach[u.i]) problems.push(`${tag}: ${u.id} can't be reached from the door`);
          const near = hs.filter(o => o !== u && o.en && !o.track && Math.hypot(o.x - u.x, o.z - u.z) < 0.5);
          if (near.length) problems.push(`${tag}: ${u.id} stacked with ${near.map(o => o.id).join(",")}`);
        }
        // walk each one, use it the real way (✋), and from a seat: B must ask to leave
        for (const u of uses) {
          const ps = reach[u.i];
          if (!ps) continue;
          // (zeidy is in his armchair: since December 26 a seat with somebody in it doesn't offer itself. Only then: a thing switched off with nobody at it is still a problem)
          if (!u.en) { const by = await g(`${C}.rt.people.some(q => q.p && q.p.obj.visible && Math.hypot(q.p.obj.position.x - ${u.x}, q.p.obj.position.z - ${u.z}) < 1.45)`); if (!by) problems.push(`${tag}: ${u.id} is switched off, and nobody is in it`); continue; }
          // (she can come at it from any side she can reach: one of them must show ITS prompt)
          let near = null;
          for (const p of ps) {
            await calm();
            await g(`(() => { const r = ${C}.rt, o = r.lulu.obj; if (r.data.sitting) ctx.usables.standUp(r); o.position.x = ${p.x}; o.position.z = ${p.z}; o.rotation.y = Math.atan2(${u.x} - ${p.x}, ${u.z} - ${p.z}); r.vel.set(0, 0, 0); r.outArmed = false; return true; })()`);
            await t.frames(3);
            near = await g(`(() => { const r = ${C}.rt; return r.near ? r.near.id : null; })()`);
            if (near === u.id) break;
          }
          // (somebody of the house is sitting in it: a taken seat rightly offers nothing. Only then: its own spot says "not now" AND a person is on the seat itself)
          if (near !== u.id && await g(`(() => { const r = ${C}.rt, q = (r.data.usables || []).find(x => "use_" + x.id === ${JSON.stringify(u.id)}), s = q && q.seat; return !!s && !q.hot.enabled(r) && r.people.some(w => w.p && w.p.obj.visible && Math.hypot(w.p.obj.position.x - s.x, w.p.obj.position.z - s.z) < 0.45); })()`)) { taken++; continue; }
          if (near !== u.id) { problems.push(`${tag}: at ${u.id} (from every side she can reach) the prompt is ${near}`); continue; }
          await t.tap(0); await t.frames(10); used++;
          if (await g(`!!${C}.rt.data.sitting`)) {
            sits++;
            const pr = await g(`(() => { const r = ${C}.rt; return r.near ? String(typeof r.near.label === "function" ? r.near.label(r) : r.near.label) : null; })()`);
            if (!pr) problems.push(`${tag}: sitting on ${u.id}, no ✋ prompt`);
            await t.tap(1); await t.frames(12);
            const asked = await g(`ctx.dialogOpen && /outside/i.test((document.querySelector("#dialog") || {}).textContent || "")`);
            const stood = !(await g(`!!${C}.rt.data.sitting`));
            if (!asked || !stood) problems.push(`${tag}: sitting on ${u.id}, B → asked to leave ${asked}, stood ${stood}`);
            if (await g(`ctx.dialogOpen`)) { await t.tap(1); await t.frames(8); }      // ("Stay a bit")
          }
          // (anything a ✋ started — a dialog, a mode — is put away so the walk goes on)
          for (let k = 0; k < 6 && await g(`ctx.dialogOpen || !!(${C} && ${C}.rt.mode)`); k++) { await t.tap(1); await t.frames(10); }
          if (await g(`L3.state`) !== "interior") break;
        }
        // dizzy from Bubbe's rolling pin (rt.lock) — B still asks to leave (QA: "B asks to leave" never came)
        if (await g(`L3.state`) === "interior") {
          await calm(); await t.frames(4);
          await g(`(() => { const c = ${C}, r = c.rt; c.V.dizzyT = 1.3; r.lock = true; return true; })()`);
          await t.tap(1); await t.frames(10);
          const asked = await g(`ctx.dialogOpen && /outside/i.test((document.querySelector("#dialog") || {}).textContent || "")`);
          if (!asked) problems.push(`${tag}: dizzy (locked), B didn't ask to leave`);
          if (await g(`ctx.dialogOpen`)) { await t.tap(1); await t.frames(8); }
          await t.frames(40);
        }
        // leave: B → "Head back outside?" → Leave
        if (await g(`L3.state`) === "interior") {
          await g(`(() => { const r = ${C}.rt; if (r.data.sitting) ctx.usables.standUp(r); return true; })()`);
          await t.tap(1); await t.frames(20);
          if (await g(`ctx.dialogOpen`)) await t.L(`(() => { const o = document.querySelector("#dialog .opt"); if (o) { o.click(); o.click(); } return true; })()`);
          else problems.push(`${tag}: B at the end didn't ask to leave`);
          if (!await t.until(`__lulu3d.state === "footRun"`, `${tag}: back outside`, 30000)) { problems.push(`${tag}: STUCK inside`); await g(`(() => { const r = window.__interiors && __interiors.room; if (r) r.leave(); return true; })()`); await t.until(`__lulu3d.state === "footRun"`, "forced out", 30000); }
        }
        await t.frames(10);
      }
    }
    console.log(`    houses ${houses} · usables walked ${used} · seats ${sits} · taken ${taken}`);
    for (const p of problems) console.log(`    ✗ ${p}`);
    t.check(`every usable in ${houses} houses reachable, unstacked, its own prompt, and leaving always works (${used} used, ${sits} seats)`, houses >= 4 && used > 30 && problems.length === 0, problems.slice(0, 12).join(" | "));
  },
};
