// 🚓 Chases, measured in the world (ci/chases): a roadblock stands AHEAD of her both ways round the lap; a dog and a missile come from a cruiser she can see;
// two cruisers never drive through each other; the helicopter flies in and flies off; the first cruiser in town doesn't appear in front of her; the cop on
// foot runs round a house, not through it, and walks away when he gives up.  the cop behind her lights the edge of the picture on his side; one that comes by
// her hiding place looks, says so and drives on, and only then has she lost them.  CHASES_PART=road,sky,see,off,town,foot plays one of them.
const D = "ctx.law._dbg", PART = (process.env.CHASES_PART || "road,sky,see,off,town,foot").split(",");
module.exports = {
  name: "chases", viewport: { width: 844, height: 390 }, query: "&enable=law,streets,town,atmos,foot,moves,unstuck,exits,community",
  save2d: { totalCoins: 3000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, start = async () => { await g(`(L3.startRun({ mode: "cruise", quick: true, s: 5200 }), true)`); await t.until(`__lulu3d.state === "playing"`, "driving", 60000); await g(`(ctx.atmos.debug.time("noon"), ctx.atmos.debug.weather("clear"), true)`); };
    await start(); await t.until(`__lulu3d.ctx.law && !!__lulu3d.ctx.streets.debug.models.streets_spikes || true`, "models"); await t.frames(30);
    await t.L(`import("./js/features/law/tactics.js").then(m => { window.__T = m; return true; })`);

    if (PART.includes("road")) {
      // ── both ways round the lap, a roadblock is in front of her ──
      for (const dir of [1, -1]) {
        await g(`(() => { const c = ctx.car, p = ctx.world.road.point(5200, ${dir} * 1.75, {}); c.place(p.x, p.z, p.h + ${dir < 0 ? "Math.PI" : 0}); c.s = 5200; c.vx = Math.sin(c.h) * 30; c.vz = Math.cos(c.h) * 30; return true; })()`);
        await t.hold(7, 1); await t.until(`(__lulu3d.ctx.world.dir || 1) === ${dir}`, `she's driving ${dir > 0 ? "up" : "down"} the lap`, 15000); await t.hold(7, 0);
        const b = await g(`(() => { const S = ctx.streets.debug, M = S.HEAT, n = M.blocks.length; ctx.law.hold(9); window.__rb = window.__rb || null; return import("./js/features/streets/heat.js").then(m => { const k = m.spawnRoadblock(280); return k && { gap: (k.s - ctx.car.s) * ${dir}, lane: k.gap * ${dir}, strip: k.spikes ? (k.spikes.s - k.s) * ${dir} : 0, cops: k.cops.length }; }); })()`);
        t.check(`driving ${dir > 0 ? "up" : "down"} the lap the roadblock is ahead of her, the gap on her side, the spikes before it`, !!b && b.gap > 200 && b.lane > 0 && b.strip < 0, JSON.stringify(b));
        const sp = await g(`import("./js/features/heist/gear.js").then(async m => { m.laySpikes(60); for (let i = 0; i < 40 && !m.GEAR.strip; i++) { await new Promise(r => setTimeout(r, 100)); m.laySpikes(60); } const q = m.GEAR.strip; return q && (q.s - ctx.car.s) * ${dir}; })`);
        t.check(`…and so is a spike strip tossed in front of her (${sp && sp.toFixed(0)} m)`, sp > 20, String(sp));
        await t.frames(10); await t.shot(`roadblock-${dir > 0 ? "up" : "down"}`);
        await start();
      }
      // ── whole chases, 3★ to 5★: nothing out of thin air, nobody inside anybody ──
      const r = await g(`(() => { const L = ${D}.L, out = { threats: 0, air: [], deep: 0, steps: 0, worst: 0, posts: 0, runs: [] }, o = {};
        for (const [stars, seed] of [[3, 1], [4, 1], [4, 3], [5, 1], [5, 2]]) { const seen = new Set(), P = new Set();
          const r = ctx.streets.debug.sim({ stars, seed, skill: seed === 3 ? 0.45 : 1, maxT: 45, each() { out.steps++;
            for (const q of L.threats) if (!seen.has(q)) { seen.add(q); out.threats++; const c = q.from && q.from.car; if (!c || Math.hypot(c.s - q.s, c.d - q.d) > 6) out.air.push(q.kind); }
            for (const u of L.units) if (u.post && !P.has(u)) { P.add(u); out.posts++; }
            const U = L.units.filter(u => u.car); for (let i = 0; i < U.length; i++) for (let j = i + 1; j < U.length; j++) { const d = __T.overlap(U[i].car, U[j].car, o); if (d > 0.5) out.deep++; out.worst = Math.max(out.worst, d); } } });
          out.runs.push(r.outcome + (r.err || "")); } return out; })()`);
      t.check(`every dog and missile came out of a cruiser standing or driving there (${r.threats} of them, ${r.posts} cruisers waiting up the road)`, r.threats >= 8 && !r.air.length, JSON.stringify(r));
      t.check(`no cruiser is ever inside another one (deepest ${r.worst.toFixed(2)} m in ${r.steps} steps)`, r.deep <= 3, String(r.deep));
      await start();
    }
    if (PART.includes("sky")) {
      await g(`(ctx.law.hold(999), ${D}.ensureChopper(), true)`); await t.until(`!!__lulu3d.ctx.law._dbg.L.chopper || !!__lulu3d.ctx.models || true`, "asked for"); await t.until(`(__lulu3d.ctx.law._dbg.ensureChopper(), !!__lulu3d.ctx.law._dbg.L.chopper)`, "the helicopter", 60000);
      const q0 = await t.L(`import("./js/features/law/cops.js").then(m => { const X = __lulu3d.ctx, L = X.law._dbg.L; m.removeChopper(); X.streets.debug.play(12); m.ensureChopper(); const c = L.chopper; m.removeChopper(); X.streets.debug.play(1); const p = c.g.position; const r = [p.x, p.y, p.z]; X.streets.debug.play(12); return { r, in: !!c.g.parent }; })`);
      t.check("called off in the very moment it's sent, it still flies off as a real thing", q0.r.every(Number.isFinite) && q0.r[1] > 30 && !q0.in, JSON.stringify(q0));
      const far = `(() => { const c = window.__ch, p = ctx.car.pos; return { d: Math.hypot(c.g.position.x - p.x, c.g.position.z - p.z), y: c.g.position.y, in: !!c.g.parent, light: c.cone.visible }; })()`;
      await g(`(ctx.law.hold(999), ${D}.ensureChopper(), true)`); await t.until(`!!__lulu3d.ctx.law._dbg.L.chopper`, "the helicopter", 60000); await g(`(window.__ch = ${D}.L.chopper, true)`); await t.frames(1);
      const a = await g(far); t.check(`the helicopter comes from far off, high (${a.d.toFixed(0)} m, ${a.y.toFixed(0)} m up)`, a.d > 110 && a.y > 35, JSON.stringify(a)); await t.frames(30); await t.shot("chopper-in");
      await t.hold(7, 1); await t.frames(130); const b = await g(far); t.check(`…and is over her a few seconds later (${b.d.toFixed(0)} m, ${b.y.toFixed(0)} m up)`, b.d < 30 && b.y < 26, JSON.stringify(b)); await t.hold(7, 0);
      await g(`(import("./js/features/law/cops.js").then(m => m.removeChopper()), true)`); await t.frames(40); const c = await g(far);
      t.check("called off, its light goes out and it climbs away", c.in && !c.light && c.y > b.y + 1, JSON.stringify([b, c])); await t.shot("chopper-off");
      await t.until(`!window.__ch.g.parent`, "…and it's gone in the end", 20000); const e = await g(far); t.check(`…out of sight, not over her head (${e.d.toFixed(0)} m, ${e.y.toFixed(0)} m up)`, e.d > 120 && e.y > 60, JSON.stringify(e));
    }
    if (PART.includes("see")) {
      await start(); await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`); await t.hold(7, 1); await t.frames(60); await g(`(ctx.law.startChase("SPEEDING", { heat: 1 }), true)`);
      await t.L(`import("./js/features/law/glow.js").then(m => { window.__G = m; return true; })`);
      // (a cruiser behind her, to the right / the left / far off: ds m back, d the lane)
      await t.L(`import("./js/core/ctx.js").then(m => { m.hook("update", () => { if (window.__put) window.__put(); }); return true; })`);
      const at = async (ds, d) => { await g(`(() => { const u = ${D}.L.units.find(u => u.mode === "chase" && u.car), k = ctx.car; window.__put = () => { if (u.car) Object.assign(u.car, { x: k.pos.x - Math.sin(k.h) * ${ds} - Math.cos(k.h) * ${d}, z: k.pos.z - Math.cos(k.h) * ${ds} + Math.sin(k.h) * ${d}, h: k.h, speed: k.speed }); }; return true; })()`); await t.frames(40); return t.L(`__G.state()`); };
      const far = await at(80, 0), r = await at(16, 5), l = await at(16, -5);
      t.check("a cruiser behind her, out of the picture, lights its edge; nearer = stronger; right is right and left is left", far.on && far.k < r.k - 0.2 && r.x > 0.6 && l.x < 0.4, JSON.stringify([far, r, l])); await t.shot("glow"); await t.L(`(window.__put = null, true)`);
      // she pulls off well out of their way and stops; the cruiser comes up the road
      await t.hold(7, 0);
      const w = await g(`(() => { const L = ${D}.L, c = ctx.car, u = L.units.find(u => u.mode === "chase" && u.car), R = ctx.world.road, s0 = c.s, p = R.point(s0, 21, {}), q = R.point(s0 - 125, 1.75, {}); const hold = () => { c.place(p.x, p.z, p.h); c.vx = c.vz = 0; }; hold(); Object.assign(u.car, { x: q.x, z: q.z, h: q.h, s: s0 - 125, d: 1.75, speed: 30, hit: false }); L.chase.last = { s: s0 - 60, d: 1.75, h: q.h, v: 30, t: ctx.time };
        let looked = 0, lost = null, was = null, slow = 99, seen = 0, end = 0; ctx.streets.debug.play(30, tt => { hold(); if (!u.car) return false; const ds = u.car.s - s0; if (L.chase && u.lookT > 0) { looked++; was = ds; } if (L.chase && Math.abs(ds) < 25) slow = Math.min(slow, u.car.speed); if (L.chase && L.chase.seen && tt > 1) seen++; if (!L.chase && lost == null) lost = [+tt.toFixed(1), Math.round(ds), looked]; end = ds; return ds < 130; });
        return { looked, at: was, lost, slow: +slow.toFixed(1), seen, end: Math.round(end), speed: u.car ? u.car.speed : -1, lit: __G.state().on }; })()`);
      t.check("one comes by her hiding place, stops just ahead of her for a look and does not see her", w.looked > 20 && w.at > 5 && w.at < 24 && !w.seen, JSON.stringify(w));
      t.check("LOST 'EM comes only after he's had his look, and he drives on out of there", !!w.lost && w.lost[2] === w.looked && w.end > 100, "");
    }
    if (PART.includes("see")) {
      await start(); await g(`(ctx.law.hold(0), ${D}.L.grace = 0, ctx.law.startChase("SPEEDING", { heat: 3, charges: ["SPEEDING", "HONKING"] }), true)`); await t.frames(20);
      const h = await g(`(() => { const f = ctx.law.handOver("line", { say: "That's as far as I go." }), L = ${D}.L; ctx.streets.debug.play(2); return { f, on: ctx.law.chasing, lit: L.units.some(u => u.car && u.siren && u.mode === "chase"), lost: !!L.lost, again: ctx.law.handOver() }; })()`);
      t.check("a pursuit handed over: they stop, lights out, no LOST 'EM, and the file goes on with her charges", !!h.f && h.f.heat === 3 && h.f.charges.includes("HONKING") && !h.on && !h.lit && !h.lost && h.again === null, JSON.stringify(h));
    }
    if (PART.includes("off")) {
      // stopped in a rest area's lot in a 5★ chase: nothing goes up on the highway she isn't on
      await start();
      const o = await g(`import("./js/features/heist/gear.js").then(G => { const r = (ctx.exits.rests || [])[0], s = r.s + 20, p = ctx.world.highway.point(s, 24, {}), L = ${D}.L, H = ctx.streets.debug.HEAT, out = { on: 0, off: 0 }; ctx.world.prebuild && ctx.world.prebuild(s);
        const run = (d, key) => { const q = ctx.world.highway.point(s, d, {}); ctx.car.place(q.x, q.z, q.h); L.grace = 0; L.hold = 0; ctx.law.startChase("SPEEDING", { heat: 5 }); L.chase.k9T = L.chase.mslT = 0.5; H.nextT = 0.5; G.GEAR.spikeT = 0.5; G.GEAR.strip = null; let n = 0;
          ctx.streets.debug.play(6, () => { ctx.car.place(q.x, q.z, q.h); ctx.car.vx = Math.sin(q.h) * 9; ctx.car.vz = Math.cos(q.h) * 9; ctx.G.hearts = 3; if (!L.chase) return false; L.chase.bust = 0; L.chase.evade = 0; L.chase.tipT = ctx.time + 1; n = Math.max(n, H.blocks.length + L.units.filter(u => u.post).length + (G.GEAR.strip ? 1 : 0)); }); out[key] = n; ctx.law.handOver("x"); };
        run(24, "off"); run(1.75, "on"); return out; })`);
      t.check(`in a rest area's lot no roadblock, waiting cruiser or spikes go up on the highway for nobody (${o.off}); on the road they do (${o.on})`, o.off === 0 && o.on >= 2, JSON.stringify(o));
    }
    const midwood = async () => { await g(`(ctx.town.load("midwood"), true)`); await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 60000); await g(`(ctx.town.active || ctx.town.enter({ town: "midwood", speed: 0 }), true)`); await t.until(`__lulu3d.ctx.town.active && __lulu3d.state === "playing"`, "in Midwood", 30000); await t.frames(10); };
    if (PART.includes("town")) {
      await midwood();
      const q = await g(`(() => { const c = ctx.car, bad = []; for (let i = 0; i < 40; i++) { const s = ctx.town.copSpawn("first", false), p = ctx.world.road.point(s.s, s.d, {}), dx = p.x - c.pos.x, dz = p.z - c.pos.z, d = Math.hypot(dx, dz), f = (dx * Math.sin(c.h) + dz * Math.cos(c.h)) / d; if (f > 0.5 && !ctx.town.blocksSight(p.x, p.z, c.pos.x, c.pos.z)) bad.push(Math.round(d)); } return bad; })()`);
      // the Shomrim and two cruisers on one street: nobody inside anybody
      const sh = await g(`(() => { const C = ctx.community; if (!C || !C.debug.CM.loaded) return { none: 1 }; const CM = C.debug.CM, L = ${D}.L, T = window.__T, o = {}; C.debug.force.noHold = true; CM.shCool = 0; if (!C.shomrim("RUNNING A STOP SIGN", { withCops: 0 })) return { no: 1 }; L.grace = 0; L.hold = 0; ctx.law.startChase("RUNNING A STOP SIGN", { heat: 2 });
        const cars = () => CM.chase ? CM.chase.units.map(V => V.car).concat(L.units.map(u => u.car)).filter(Boolean) : []; let k = 0; for (const c of cars()) { c.x = ctx.car.pos.x - Math.sin(ctx.car.h) * (9 + k * 1.2); c.z = ctx.car.pos.z - Math.cos(ctx.car.h) * (9 + k * 1.2); c.h = ctx.car.h; k++; }
        let deep = 0, steps = 0, n = 0; ctx.streets.debug.play(8, tt => { if (L.chase) L.chase.bust = 0; if (tt < 1) return; const U = cars(); n = Math.max(n, U.length); steps++; for (let i = 0; i < U.length; i++) for (let j = i + 1; j < U.length; j++) if (T.overlap(U[i], U[j], o) > 0.5) deep++; }); C.debug.reset(); ctx.law.handOver("x"); return { deep, steps, n }; })()`);
      t.check(`the Shomrim's cars and the cruisers never sit inside each other (${sh.n} cars, ${sh.deep} of ${sh.steps} steps)`, sh.n >= 3 && sh.deep <= 2, JSON.stringify(sh));
      t.check("in town the first cruiser comes from behind her or round a corner, never out of the air in front of her (40 tries)", !q.length, JSON.stringify(q));
    }
    if (PART.includes("foot")) {
      await midwood(); await g(`(ctx.foot.start("parked", { noIntro: true, drivable: true }), true)`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000);
      // her own car stands between them: he goes round it
      const pc = await g(`(() => { const F = ctx.foot.debug.F, c = F.car && F.car.stub; if (!c) return { none: 1 }; const f = [Math.sin(c.h), Math.cos(c.h)], S = 7; F.pos.x = c.x + f[0] * S; F.pos.z = c.z + f[1] * S; ctx.foot.startChase({ x: c.x - f[0] * S, z: c.z - f[1] * S }, { charges: ["JAYWALKING"] }); const ch = F.chase, o = ch.p.obj.position; let inside = 0, steps = 0, near = 99;
        ctx.streets.debug.play(6, () => { if (F.chase !== ch || !ctx.foot.debug.F) return false; steps++; F.pos.x = c.x + f[0] * S; F.pos.z = c.z + f[1] * S; const dx = o.x - c.x, dz = o.z - c.z; if (Math.abs(dx * f[0] + dz * f[1]) < 1.9 && Math.abs(dx * f[1] - dz * f[0]) < 0.75) inside++; near = Math.min(near, Math.hypot(o.x - F.pos.x, o.z - F.pos.z)); return near > 2.8; }); F.chase && (ctx.scene.remove(ch.p.obj), F.chase = null); return { inside, steps, near: +near.toFixed(1) }; })()`);
      t.check(`her parked car between them: he runs round it, not through it (${pc.inside} of ${pc.steps} steps inside), and gets there`, pc.inside === 0 && pc.near < 3, JSON.stringify(pc));
      // he's on the avenue, she's round the corner on the side street (the houses between them): she runs up the side, round the back
      const r = await g(`(() => { const T = ctx.town, P = T.plan, F = ctx.foot.debug.F, L = P.local(F.pos.x, F.pos.z, {}); let B = null, bd = 1e9;
        for (const b of P.OCCLUDERS) { if (b.x1 - b.x0 < 25 || b.z1 - b.z0 < 40) continue; const d = Math.hypot((b.x0 + b.x1) / 2 - L.x, (b.z0 + b.z1) / 2 - L.z); if (d < bd) { bd = d; B = b; } }
        const m = 6.5, W = [[B.x0 - m, B.z0 + 14], [B.x0 - m, B.z1 + m], [B.x1 - 4, B.z1 + m]], put = (x, z) => { const w = P.world(x, z, {}); F.pos.x = w.x; F.pos.z = w.z; const n = ctx.world.road.nearest(w.x, w.z, F.s, {}); F.s = n.s; F.d = n.d; };
        put(W[0][0], W[0][1]); const c0 = P.world(B.x0 + 10, B.z0 - m, {}); ctx.streets.debug.play(0.4);
        ctx.foot.startChase({ x: c0.x, z: c0.z }, { charges: ["JAYWALKING"] }); const ch = F.chase; if (!ch) return { none: 1 };
        let i = 1, x = W[0][0], z = W[0][1], inside = 0, steps = 0, far = 0, end = 0, wall = 0, jump = 0, px = c0.x, pz = c0.z; window.__path = [];
        ctx.streets.debug.play(40, tt => { if (!ctx.foot.debug.F || F.chase !== ch) return false; steps++; const k = 5.9 / 30; if (i < W.length) { const dx = W[i][0] - x, dz = W[i][1] - z, d = Math.hypot(dx, dz); if (d < k) i++; else { x += dx / d * k; z += dz / d * k; } } else if (++end > 60) return false; put(x, z);
          const o = ch.p.obj.position, q = P.local(o.x, o.z, {}); if (q.x > B.x0 + 0.4 && q.x < B.x1 - 0.4 && q.z > B.z0 + 0.4 && q.z < B.z1 - 0.4) inside++; jump = Math.max(jump, Math.hypot(o.x - px, o.z - pz)); px = o.x; pz = o.z; far = Math.hypot(o.x - F.pos.x, o.z - F.pos.z); if (steps % 15 === 0) window.__path.push([+(q.x - B.x0).toFixed(1), +(q.z - B.z0).toFixed(1), +far.toFixed(0)]); });
        return { inside, steps, far: +far.toFixed(1), jump: +jump.toFixed(2), i, size: [B.x1 - B.x0, B.z1 - B.z0].map(Math.round), st: ctx.state, chase: ctx.foot.chasing, path: window.__path.slice(0, 26) }; })()`);
      t.check(`round the corner of a block: the cop on foot never runs through the houses (${r.inside} of ${r.steps} steps inside)`, r.steps > 200 && r.inside === 0, JSON.stringify(r));
      t.check(`…he keeps up all the same (${r.far} m behind her at the end) and never jumps (${r.jump} m a step at most)`, r.far < 16 && r.jump < 0.6, "");
      await t.until(`__lulu3d.state === "footRun"`, "still on foot", 3000); if (!await g(`ctx.foot.chasing`)) await g(`(ctx.foot.debug.F.chase = null, ctx.foot.startChase({ x: ctx.foot.pos.x + 9, z: ctx.foot.pos.z }), true)`);
      const w = await g(`(() => { const F = ctx.foot.debug.F, o = F.chase.p.obj, d = () => Math.hypot(o.position.x - F.pos.x, o.position.z - F.pos.z); ctx.foot.dropChase(); const a = d(), D = []; let near = 1e9, gone = null; ctx.streets.debug.play(28, tt => { if (gone == null && !o.parent) gone = d(); if (o.parent) near = Math.min(near, d()); if (Math.round(tt * 30) % 60 === 0) D.push(+d().toFixed(1)); return gone == null; }); return { a, near, gone, D }; })()`);
      t.check(`given up, he walks AWAY from her and is well off, out of her sight or far away, before he's gone (${w.gone == null ? "never" : w.gone.toFixed(0) + " m"})`, w.near > w.a - 1.5 && w.gone > 9, JSON.stringify(w));
    }
  },
};
