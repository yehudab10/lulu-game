// 🔐 Can she FIND a safe? (owner 2026-11-30: "Where are safes? I couldn't find any in any homes?") — ci/safefind.
// Walks into SAFEFIND_N seeded houses a town (both towns, sneaking in by the door), and in each: is there a safe, is the
// peek's ✋ on floor she can reach from the door, and standing at it facing it, is the peek the prompt she sees.
// Prints the counts (safes / houses · peeks reachable + shown). Then ci/safefind's promises: every empty peek names a real
// safe house (+ a 📱 lead), no block face without one, a sticker on every safe house's door, the Shmira van, the warm first
// house. SAFEFIND_SHOTS=1 → two phone pictures in 3d/docs/qa/.
module.exports = {
  name: "safefind",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: `&enable=safes,usables,homes,town,law,foot,atmos,interiors,seasons,memory,phone`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, C = `ctx.homes.debug.VISIT.cur`, X = `ctx.homes.debug.safes`, N = +(process.env.SAFEFIND_N || 15);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await g(`(${X}.SF.force.kind = "keypad", true)`);      // (the little keypad safe — the other kinds: safes4)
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
      // ── no block face without one: every run of the town's doors holds a safe house; how far the nearest is ──
      const blk = await g(`(() => { const S = ${X}, runs = S.runsOf(S.doors()); const empty = runs.filter(r => !r.some(h => S.safeOf(h))).length;
        const ds = S.doors().map(h => { let b = 1e9; for (const o of S.doors()) if (S.safeOf(o)) b = Math.min(b, Math.hypot(o.ap.x - h.ap.x, o.ap.z - h.ap.z)); return b; });
        return { runs: runs.length, empty, far: Math.round(Math.max(...ds)), med: Math.round(ds.sort((a, b) => a - b)[ds.length >> 1]) }; })()`);
      T.blocks = blk;
      if (blk.empty) R.bad.push(`${town}: ${blk.empty} of ${blk.runs} block faces without a safe`);
      // ── the stickers: one on every safe house's door, none elsewhere ──
      const stk = await g(`(() => { const st = ctx.homes.debug.safeStreet.ST, S = ${X}; const want = S.doors().filter(h => S.safeOf(h)).map(h => h.key).sort(); return { n: st.n, inScene: !!(st.mesh && st.mesh.parent), same: JSON.stringify(st.keys.slice().sort()) === JSON.stringify(want), want: want.length }; })()`);
      T.stickers = stk.n;
      if (!stk.inScene || !stk.same || stk.n !== stk.want) R.bad.push(`${town}: stickers ${JSON.stringify(stk)}`);
      // ── the Shmira Safes van: a record at a safe house's kerb (the same slot → the same van on every screen) ──
      const van = await g(`(() => { const V = ctx.homes.debug.safeStreet; ${X}.SF.force.van = true; const a = V.vanAt(), b = V.vanAt(); V.ST.vans = []; V.vans(); ${X}.SF.force.van = false;
        const rec = ctx.repairs.list().find(r => r.kind === "shmira"); return { same: !!a && !!b && a.key === b.key, safe: !!a && !!${X}.safeOf(a.home), rec: !!rec }; })()`);
      if (!van.same || !van.safe || !van.rec) R.bad.push(`${town}: the van ${JSON.stringify(van)}`);
      // (a phone picture: the sticker by a safe house's front door)
      if (process.env.SAFEFIND_SHOTS && town === "midwood") {
        const sh = await g(`(() => { const S = ${X}; const h = S.doors().find(x => S.safeOf(x)); return h ? ctx.homes.household(h.key) : null; })()`);
        if (sh) {
          // (on the path a couple of steps out, facing the door; the town's welcome banner long gone)
          await t.frames(30 * 7);
          await g(`(() => { ctx.atmos.debug.time("noon"); const f = ctx.foot.pos, h = ${JSON.stringify(sh)}, u = { x: h.ap.ux, z: h.ap.uz }, n = { x: h.ap.nx, z: h.ap.nz };
            const S = { x: h.ap.x + u.x * 1.1, z: h.ap.z + u.z * 1.1 }, L = { x: S.x + n.x * 1.1 - u.x * 0.8, z: S.z + n.z * 1.1 - u.z * 0.8 };
            f.set(L.x, 0.05, L.z); ctx.foot.obj.position.copy(f); const yaw = Math.atan2(S.x - L.x, S.z - L.z); ctx.foot.obj.rotation.y = yaw; if (ctx.cam && ctx.cam.free) ctx.cam.free.reset(Math.atan2(-n.x, -n.z), 0.12); return true; })()`);
          await t.frames(60);
          await t.page.screenshot({ path: "3d/docs/qa/safefind-sticker-2026-11-30.jpg", type: "jpeg", quality: 82 });
        }
      }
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
          // an EMPTY peek: her bubble names the nearest real safe house + a lead lands in 📱 Notes
          if (near === "safe_peek" && !sf) {
            const n0 = await g(`${X}.SF.log.length`);
            const shoot = !R.shotLead && (R.empty || 0) >= 2 && !!process.env.SAFEFIND_SHOTS;
            if (shoot) await g(`(() => { const r = ${C}.rt; for (const b of r.bubbles.list) b.t = Math.min(b.t, 0.05); for (const q of ${C}.V.res) { q.cool = 99; } return true; })()`);
            await t.tap(0); await t.frames(30);
            const L = await g(`(() => { const e = ${X}.SF.log.slice(${n0}).find(x => x.ev === "peek"); if (!e) return null; const to = e.lead && ctx.homes.debug.byId(e.lead);
              const said = (e.say || "") + (${C}.rt.bubbles.list.some(b => b.at === ${C}.rt.lulu.obj) ? "" : " (no bubble)");
              const r = to && ${X}.S.h[to.key];
              return { lead: e.lead, safe: !!(to && ${X}.safeOf(to)), name: to ? to.name : null, said, note: !!(r && (r.notes || []).some(n => /A lead/.test(n.s))) }; })()`);
            R.empty = (R.empty || 0) + 1;
            if (L && L.lead && L.safe && L.note && L.said.includes(L.name) && !/no bubble/.test(L.said)) R.crumbs = (R.crumbs || 0) + 1;
            else R.bad.push(`${town} ${h.name}: the empty peek's breadcrumb ${JSON.stringify(L)}`);
            if (shoot && L && L.lead) { R.shotLead = 1; await g(`(() => { const r = ${C}.rt; for (const b of r.bubbles.list) if (b.at !== r.lulu.obj) b.t = Math.min(b.t, 0.02); return true; })()`); await t.frames(3); await t.page.screenshot({ path: "3d/docs/qa/safefind-lead-2026-11-30.jpg", type: "jpeg", quality: 82 }); }
          }
        } else R.bad.push(`${town} ${h.name}: ${p ? "the peek is " + p.far + " m from any floor she reaches" : "no peek"}`);
        await g(`(() => { const r = window.__interiors && __interiors.room; if (r) r.leave(); return true; })()`);
        await t.until(`__lulu3d.state === "footRun"`, "back out", 30000);
        await t.frames(6);
      }
    }
    // ── 🌤️ the warm first time: a fresh player's first house (sneaking in) has a safe, with the easy route inside ──
    {
      await g(`(() => { const S = ${X}.S; S.warm = null; for (const k of Object.keys(S.h)) delete S.h[k]; ${X}.SF.force.warm = true; return true; })()`);
      const key = await g(`(() => { const S = ${X}; const h = ctx.homes.homes().find(x => x.status === null && !S.safeOf(ctx.homes.debug.byId(x.key)) && (x.cast.includes("mom") || x.cast.includes("dad"))); return h && h.key; })()`);
      const K = JSON.stringify(key), h = await g(`ctx.homes.household(${K})`);
      await g(`(() => { const f = ctx.foot.pos; f.set(${h.ap.x}, 0.05, ${h.ap.z}); ctx.foot.obj.position.copy(f); return true; })()`);
      await t.frames(4);
      await g(`ctx.homes.enter(${K}, "sneak", "door")`);
      await t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, "the first house", 60000);
      const w = await g(`(() => { const st = ${C}.V.safe, S = ${X}; return { sf: !!(st && st.sf), warm: S.isWarm(st.home), t: S.codeOf(st.home).t, inside: (st.plan && st.plan.inside || []).map(x => x.piece + "@" + x.spot) }; })()`);
      R.warm = w;
      t.check("🌤️ the first house she ever sneaks into has a safe — the easy route inside (the fridge calendar + 'the safe = our anniversary')", w.sf && w.warm && w.t === "anniv" && w.inside.includes("val:anniv@fridge") && w.inside.some(x => x.startsWith("which@")), JSON.stringify(w));
      await g(`(() => { ${X}.SF.force.warm = false; const r = window.__interiors && __interiors.room; if (r) r.leave(); return true; })()`);
      await t.until(`__lulu3d.state === "footRun"`, "back out", 30000);
      // …and only the first: the next house is back to the seed
      const again = await g(`(() => { const S = ${X}; return S.S.warm && S.S.warm.key; })()`);
      t.check("…once (the next house is the seed's)", again === key);
    }
    console.log(`    SAFEFIND ${JSON.stringify(R)}`);
    t.check("every empty peek names a real safe house (her bubble) + a lead in 📱 Notes", (R.empty || 0) >= 5 && R.crumbs === R.empty, `${R.crumbs}/${R.empty}`);
    t.check("no block face without a safe house (both towns)", Object.values(R.towns).every(T => T.blocks && !T.blocks.empty), JSON.stringify(Object.values(R.towns).map(T => T.blocks)));
    t.check("about one house in three has a safe now", R.safes >= R.houses * 0.25, `${R.safes}/${R.houses}`);
    t.check(`walked ${R.houses} houses: ${R.safes} with a safe · the peek reachable ${R.reach} · shown ${R.shown} · stickers + the van + every block`, R.houses >= 20 && R.shown === R.houses && !R.bad.length, R.bad.slice(0, 8).join(" | "));
  },
};
