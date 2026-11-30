// 🔐 Can she FIND a safe? (owner 2026-11-30: "Where are safes? I couldn't find any in any homes?") — ci/safefind.
// Walks into SAFEFIND_N seeded houses a town (both towns, sneaking in by the door), and in each: is there a safe, is the
// peek's ✋ on floor she can reach from the door, and standing at it facing it, is the peek the prompt she sees.
// Prints the counts (safes / houses · peeks reachable + shown).
module.exports = {
  name: "safefind",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: `&enable=safes,usables,homes,town,law,foot,atmos,interiors,seasons,memory,phone`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, C = `ctx.homes.debug.VISIT.cur`, X = `ctx.homes.debug.safes`, N = +(process.env.SAFEFIND_N || 15);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.homes.debug.force.noCatch = true, true)`);
    const calm = () => g(`(() => { const c = ${C}; if (!c) return false; for (const r of c.V.res) { r.meter = 0; r.state = "routine"; if (r.fight) r.fight.t = 0; } c.V.spotted = false; return true; })()`);
    const flood1 = (i) => g(`(() => { const r = ${C}.rt, B = r.bounds, S = 0.15, nx = Math.ceil((B.x1 - B.x0) / S) + 1, nz = Math.ceil((B.z1 - B.z0) / S) + 1;
      const ok = (x, z) => { const p = { x, z }; r.collide(p, 0.32); return Math.hypot(p.x - x, p.z - z) < 0.02; };
      const st = new Int8Array(nx * nz).fill(-1), at = (i, k) => st[i * nz + k] < 0 ? (st[i * nz + k] = ok(B.x0 + i * S, B.z0 + k * S) ? 1 : 0) : st[i * nz + k];
      const seen = new Uint8Array(nx * nz), q = []; const L = r.lulu.obj.position; let si = Math.round((L.x - B.x0) / S), sk = Math.round((L.z - B.z0) / S);
      for (let tr = 0; tr < 40 && !at(si, sk); tr++) sk += (L.z > (B.z0 + B.z1) / 2 ? -1 : 1);
      if (at(si, sk)) { seen[si * nz + sk] = 1; q.push([si, sk]); }
      while (q.length) { const [i, k] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i2 = i + a, k2 = k + b; if (i2 < 0 || k2 < 0 || i2 >= nx || k2 >= nz || seen[i2 * nz + k2] || !at(i2, k2)) continue; seen[i2 * nz + k2] = 1; q.push([i2, k2]); } }
      const h = r.hots.find(x => x.id === "safe_peek"); if (!h) return null;
      let b = null, bd = 1e9; for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) if (seen[i * nz + k]) { const d = Math.hypot(B.x0 + i * S - h.x, B.z0 + k * S - h.z); if (d < bd) { bd = d; b = { x: B.x0 + i * S, z: B.z0 + k * S }; } }
      return bd <= Math.max(0.35, h.r - 0.05) ? { x: b.x, z: b.z, hx: h.x, hz: h.z } : { far: +bd.toFixed(2) }; })()`);
    const R = { houses: 0, safes: 0, peek: 0, reach: 0, shown: 0, safeShown: 0, bad: [], towns: {} };
    for (const town of ["lakewood", "midwood"]) {
      await g(`ctx.town.load(${JSON.stringify(town)})`);
      if (!await t.until(`__lulu3d.ctx.town.loaded(${JSON.stringify(town)})`, `${town} models`, 90000)) continue;
      await g(`(ctx.foot.active && ctx.foot.end ? ctx.foot.end("test") : 0, ctx.town.active ? ctx.town.leave("reset") : 0, L3.setState("playing"), ctx.town.enter({ town: ${JSON.stringify(town)}, exitS: ctx.town.exitOf(${JSON.stringify(town)}), speed: 0 }), true)`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === ${JSON.stringify(town)}`, `in ${town}`, 60000)) continue;
      if (await g(`L3.state`) !== "footRun") await g(`ctx.foot.start("droveOff", { noIntro: true })`);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) continue;
      await g(`(ctx.homes.debug.stopCrowd(), true)`);
      // every Nth stranger's door along the town (the same ones every run)
      const keys = await g(`(() => { const hs = ctx.homes.homes().filter(h => h.status === null); const step = Math.max(1, Math.floor(hs.length / ${N})); const out = []; for (let i = 0; i < hs.length && out.length < ${N}; i += step) out.push(hs[i].key); return out; })()`);
      const T = R.towns[town] = { houses: 0, safes: 0, shown: 0, all: await g(`ctx.homes.homes().filter(h => h.status === null).length`), seeded: await g(`ctx.homes.homes().filter(h => h.status === null && ${X}.safeOf(ctx.homes.debug.byId(h.key))).length`) };
      for (const key of keys) {
        const K = JSON.stringify(key), h = await g(`ctx.homes.household(${K})`);
        await g(`(() => { const f = ctx.foot.pos; f.set(${h.ap.x}, 0.05, ${h.ap.z}); ctx.foot.obj.position.copy(f); return true; })()`);
        await t.frames(4);
        await g(`ctx.homes.enter(${K}, "sneak", "door")`);
        if (!await t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, `${key}: inside`, 60000)) continue;
        R.houses++; T.houses++;
        await calm(); await t.frames(8);
        const sf = await g(`!!(${C}.V.safe && ${C}.V.safe.sf)`);
        if (sf) { R.safes++; T.safes++; }
        const p = await flood1();
        if (p) R.peek++;
        if (p && p.x != null) {
          R.reach++;
          await g(`(() => { const r = ${C}.rt, o = r.lulu.obj; o.position.x = ${p.x}; o.position.z = ${p.z}; o.rotation.y = Math.atan2(${p.hx} - ${p.x}, ${p.hz} - ${p.z}); r.vel.set(0, 0, 0); r.outArmed = false; return true; })()`);
          await calm(); await t.frames(3);
          const near = await g(`(() => { const r = ${C}.rt; return r.near ? r.near.id : null; })()`);
          if (near === "safe_peek") { R.shown++; T.shown++; if (sf) R.safeShown++; } else R.bad.push(`${town} ${h.name}: at the peek the prompt is ${near}`);
        } else R.bad.push(`${town} ${h.name}: ${p ? "the peek is " + p.far + " m from any floor she reaches" : "no peek"}`);
        await g(`(() => { const r = window.__interiors && __interiors.room; if (r) r.leave(); return true; })()`);
        await t.until(`__lulu3d.state === "footRun"`, "back out", 30000);
        await t.frames(6);
      }
    }
    console.log(`    SAFEFIND ${JSON.stringify(R)}`);
    t.check(`walked ${R.houses} houses: ${R.safes} with a safe · the peek reachable ${R.reach} · shown ${R.shown}`, R.houses >= 20 && R.shown === R.houses, R.bad.slice(0, 8).join(" | "));
  },
};
