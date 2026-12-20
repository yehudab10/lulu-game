// 🧭 ROOM TO WALK (roadmap 71 c — features/homes/layout.js; the owner 2026-12-20: "too many things can be too close together in
// a house"). Every house TYPE × many doors (their own families, their own dice), both towns:
//   · THE GAP: two big solid pieces are one group (the kitchen run, the couch + its table) or ≥ GAP.big apart; a small piece
//     keeps GAP.small — measured on the room's real colliders, not the layout's own word
//   · THE LANE: nothing solid stands in it; a body 0.9 m wide walks from the front door into EVERY room
//   · nothing solid inside a wall / outside its room
//   · ✋ SPOTS: every fixed one ≥ GAP.hot from every other, on free floor, reachable from the door
//   · nobody standing in a wall / in furniture
//   · the same door twice → the same house (pure: every visit, every screen)
//   · cheap: the draw calls + triangles in the living room (printed per type — before / after numbers: PERF lines)
// INSIDES_PER=<n> doors per type (default 4) · INSIDES_TYPES=<a,b> · INSIDES_TOWNS=midwood,lakewood · --shots
module.exports = {
  name: "insides",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: `&enable=safes,usables,homes,town,law,foot,atmos,interiors,seasons,memory,phone,houseitems`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, D = `ctx.homes.debug`, C = `${D}.VISIT.cur`;
    const PER = +(process.env.INSIDES_PER || 4);
    const TYPES = (process.env.INSIDES_TYPES || "classic,bubbe,starter,bigfamily,basement,newbuild,twofamily").split(",");
    // (INSIDES_PERFONLY=1: only the draw numbers — runs on a tree from before layout.js too, for before / after)
    const ONLY_PERF = !!process.env.INSIDES_PERFONLY;
    const G = ONLY_PERF ? {} : await t.L(`import("./js/features/homes/layout.js").then(m => Object.assign({}, m.GAP, { lane: m.LANE }))`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ${D}.force.noCatch = true, true)`);
    // (the draws of the frame actually drawn — the fast clock draws every few frames)
    await t.L(`(() => { const r = __lulu3d.renderer; if (window.__insWrap) return; window.__insWrap = true; const o = r.render.bind(r); r.render = (s, c) => { o(s, c); window.__insInfo = { calls: r.info.render.calls, tris: r.info.render.triangles }; }; })()`);
    const bad = { gap: 0, lane: 0, wall: 0, hot: 0, reach: 0, people: 0, pure: 0 };
    let houses = 0, minGap = 9, minHot = 9;
    const perf = {};
    for (const town of (process.env.INSIDES_TOWNS || "midwood,lakewood").split(",")) {
      await g(`ctx.town.load("${town}")`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("${town}")`, `${town} models`, 120000)) return;
      await g(`(L3.state !== "playing" ? L3.setState("playing") : 0, ctx.town.enter({ town: "${town}", exitS: ctx.town.exitOf("${town}"), speed: 0 }), true)`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${town}"`, `in ${town}`, 60000)) return;
      if (!await g(`ctx.foot.active`)) await g(`ctx.foot.start("droveOff", { noIntro: true })`);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
      await g(`(${D}.stopCrowd(), ${D}.scene("ordinary"), ${D}.hour(12), true)`);
      const doors = await g(`ctx.homes.homes().filter(h => h.status === null).map(h => [h.key, ctx.homes.typeOf(h.key).id])`);
      for (const type of TYPES) {
        // its own doors first (their real families), then others pinned to the type — different casts, different dice
        const own = doors.filter(d => d[1] === type).map(d => d[0]), other = doors.filter(d => d[1] !== type).map(d => d[0]);
        const pick = own.slice(0, Math.ceil(PER / 2)).concat(other.filter((_, i) => i % 9 === TYPES.indexOf(type) % 9)).slice(0, PER);
        for (const [j, key] of pick.entries()) {
          await g(`${D}.htype(${own.includes(key) ? "null" : JSON.stringify(type)})`);
          const enter = async () => {
            const h = await g(`ctx.homes.household(${JSON.stringify(key)})`);
            await g(`(() => { const f = ctx.foot.pos; f.set(${h.ap.x}, 0.05, ${h.ap.z}); ctx.foot.obj.position.copy(f); return true; })()`);
            await t.frames(4);
            await g(`ctx.homes.enter(${JSON.stringify(key)}, "sneak", "door")`);
            return t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, `${key}: inside`, 60000);
          };
          const leave = async () => { await g(`(() => { const c = ${C}; if (c) { c.V.exit = "door"; c.rt.leave(); } return true; })()`); await t.until(`__lulu3d.state === "footRun"`, "back outside", 30000); await t.frames(4); };
          if (!await enter()) continue;
          await g(`(() => { for (const q of ${C}.V.res) { q.meter = 0; q.state = "routine"; } return true; })()`);
          await t.frames(6);
          if (ONLY_PERF) {
            await g(`(() => { const r = ${C}.rt, V = ${C}.V, L = V.rooms.find(q => q.type === "living"); const p = { x: L.cx + 0.3, z: 1.7 }; r.collide(p, 0.32); r.lulu.obj.position.set(p.x, 0, p.z); r.lulu.obj.rotation.y = Math.PI; r.vel.set(0, 0, 0); if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = Math.PI; return true; })()`);
            await t.frames(30);
            perf[`${town}:${type}`] = await t.L(`window.__insInfo`);
            await t.shot(`${town}-${type}-perf`);
            await leave();
            continue;
          }
          const m = await g(`(() => { const V = ${C}.V, r = ${C}.rt, G = ${JSON.stringify(G)};
            const isWall = c => /^([pq]\\d|back|f\\d)$/.test(c.id), solid = r.cols.filter(c => c.on && !isWall(c));
            const gapOf = (a, b) => Math.hypot(Math.max(0, Math.max(a.x0, b.x0) - Math.min(a.x1, b.x1)), Math.max(0, Math.max(a.z0, b.z0) - Math.min(a.z1, b.z1)));
            const big = c => Math.max(c.x1 - c.x0, c.z1 - c.z0) >= G.bigSize;
            const groupOf = c => { const p = V.layout.placed.find(q => q.solid && Math.abs(q.rect.x0 - c.x0) < 1e-3 && Math.abs(q.rect.z0 - c.z0) < 1e-3); return p && p.group; };
            const out = { gap: [], lane: [], wall: [], hot: [], stuck: (V.hotStuck || []).slice(), minGap: 9, minHot: 9, dropped: V.layout.dropped.slice(), forced: V.layout.forced.slice(), type: V.htype };
            for (let i = 0; i < solid.length; i++) for (let k = i + 1; k < solid.length; k++) { const a = solid[i], b = solid[k], ga = groupOf(a);
              if (ga && ga === groupOf(b)) continue;
              if (V.layout.walled((a.x0 + a.x1) / 2, (b.x0 + b.x1) / 2)) continue;       // (two rooms, a wall between)
              const need = big(a) && big(b) ? G.big : G.small, gp = gapOf(a, b);
              if (big(a) && big(b)) out.minGap = Math.min(out.minGap, gp);
              if (gp < need - 0.012) out.gap.push(a.id + "~" + b.id + ":" + gp.toFixed(2)); }
            for (const c of solid) { for (const z of V.layout.lane) if (c.x0 < z.x1 - 1e-3 && c.x1 > z.x0 + 1e-3 && c.z0 < z.z1 - 1e-3 && c.z1 > z.z0 + 1e-3) out.lane.push(c.id);
              const rm = V.rooms.find(q => (c.x0 + c.x1) / 2 >= q.x0 && (c.x0 + c.x1) / 2 < q.x1);
              if (!rm || c.x0 < rm.x0 - 1e-3 || c.x1 > rm.x1 + 1e-3 || c.z0 < -V.D / 2 - 1e-3 || c.z1 > V.D / 2 + 1e-3) out.wall.push(c.id); }
            const hots = r.hots.filter(h => !h.track && h.x != null && (!h.enabled || h.enabled(r) || /^grab_|^look_|^use_|^safe_|^win_|^door$/.test(h.id)));
            for (let i = 0; i < hots.length; i++) for (let k = i + 1; k < hots.length; k++) { const d = Math.hypot(hots[i].x - hots[k].x, hots[i].z - hots[k].z); out.minHot = Math.min(out.minHot, d); if (d < G.hot - 0.01) out.hot.push(hots[i].id + "~" + hots[k].id + ":" + d.toFixed(2)); }
            for (const h of hots) if (solid.some(c => Math.hypot(h.x - Math.max(c.x0, Math.min(c.x1, h.x)), h.z - Math.max(c.z0, Math.min(c.z1, h.z))) < 0.3)) out.hot.push(h.id + " in a piece");
            // every table has its chairs (≥ 2 — the ones that would stand in the lane are left out)
            out.chairs = V.layout.placed.filter(p => /ShabbosTable|KitchenTable|SmallTable/.test(p.id)).map(p => p.id + ":" + (V.chairs.filter(c => Math.hypot(c.x - p.x, c.z - p.z) < 1.8).length + V.layout.placed.filter(q => q.name === "HighChair" && Math.hypot(q.x - p.x, q.z - p.z) < 1.8).length)).filter(x => +x.split(":")[1] < 2);
            out.sig = V.layout.placed.map(p => p.id + "@" + p.x.toFixed(2) + "," + p.z.toFixed(2)).join(" ") + " | " + hots.map(h => h.id + "@" + h.x.toFixed(2) + "," + h.z.toFixed(2)).join(" ");
            return out; })()`);
          // reach: a 0.9 m-wide body from the door to every room; her own size to every ✋
          const reach = await g(`(() => { const r = ${C}.rt, V = ${C}.V, B = r.bounds, S = 0.15;
            const flood = rad => { const nx = Math.ceil((B.x1 - B.x0) / S) + 1, nz = Math.ceil((B.z1 - B.z0) / S) + 1;
              const ok = (x, z) => !r.cols.some(c => c.on && Math.hypot(x - Math.max(c.x0, Math.min(c.x1, x)), z - Math.max(c.z0, Math.min(c.z1, z))) < rad) && x > B.x0 + rad - 0.3 && x < B.x1 - rad + 0.3 && z > B.z0 + rad - 0.35 && z < B.z1 - rad + 0.35;
              const st = new Int8Array(nx * nz).fill(-1), at = (i, k) => st[i * nz + k] < 0 ? (st[i * nz + k] = ok(B.x0 + i * S, B.z0 + k * S) ? 1 : 0) : st[i * nz + k];
              const seen = new Uint8Array(nx * nz), q = []; const L = r.spots.door; let si = Math.round((L.x - B.x0) / S), sk = Math.round((L.z - B.z0) / S);
              for (let tr = 0; tr < 40 && !at(si, sk); tr++) sk--;
              if (at(si, sk)) { seen[si * nz + sk] = 1; q.push([si, sk]); }
              while (q.length) { const [i, k] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i2 = i + a, k2 = k + b; if (i2 < 0 || k2 < 0 || i2 >= nx || k2 >= nz || seen[i2 * nz + k2] || !at(i2, k2)) continue; seen[i2 * nz + k2] = 1; q.push([i2, k2]); } }
              return (x, z, rr) => { for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) if (seen[i * nz + k] && Math.hypot(B.x0 + i * S - x, B.z0 + k * S - z) <= rr) return true; return false; }; };
            const wide = flood(0.45), body = flood(0.32), miss = [];
            for (const q of V.rooms) if (!wide(q.cx, ${G.lane.z0 + G.lane.z1} / 2, q.w / 2)) miss.push("room " + q.type);
            for (const h of r.hots) if (!h.track && h.x != null && !body(h.x, h.z, Math.max(0.35, h.r - 0.05))) miss.push(h.id);
            return miss; })()`);
          const people = await g(`(() => { const r = ${D}.room(), V = ${C}.V; const walls = r.cols.filter(c => /^([pq]\\d|back|f\\d)$/.test(c.id)), out = [];
            for (const q of r.res) { if (q.sit || q.lie || q.sleep) continue;
              if (walls.some(c => q.x > c.x0 - 0.12 && q.x < c.x1 + 0.12 && q.z > c.z0 - 0.12 && q.z < c.z1 + 0.12)) out.push(q.id + " in a wall");
              else if (r.cols.some(c => !walls.includes(c) && q.x > c.x0 + 0.1 && q.x < c.x1 - 0.1 && q.z > c.z0 + 0.1 && q.z < c.z1 - 0.1)) out.push(q.id + " in a piece"); }
            return out; })()`);
          const tag = `${town} ${type} ${key}${own.includes(key) ? "" : " (pinned)"}`;
          houses++;
          minGap = Math.min(minGap, m.minGap); minHot = Math.min(minHot, m.minHot);
          const fails = [];
          if (m.forced.length) { bad.forced = (bad.forced | 0) + 1; fails.push("a must-have piece didn't fit " + m.forced.join(",")); }
          if (m.chairs.length) { bad.chairs = (bad.chairs | 0) + 1; fails.push("a table without its chairs " + m.chairs.join(",")); }
          if (m.gap.length) { bad.gap++; fails.push("gap " + m.gap.join(" ")); }
          if (m.lane.length) { bad.lane++; fails.push("in the lane " + m.lane.join(",")); }
          if (m.wall.length) { bad.wall++; fails.push("outside its room " + m.wall.join(",")); }
          if (m.hot.length) { bad.hot++; fails.push("✋ " + m.hot.join(" ") + (m.stuck.length ? " (stuck " + m.stuck.join(",") + ")" : "")); }
          if (reach.length) { bad.reach++; fails.push("can't reach " + reach.join(","));
            if (process.env.INSIDES_DEBUG) console.log(await g(`(() => { const r = ${C}.rt, V = ${C}.V; return JSON.stringify({ hots: r.hots.filter(h => ${JSON.stringify(reach)}.includes(h.id)).map(h => [h.id, +h.x.toFixed(2), +h.z.toFixed(2), +h.r.toFixed(2)]), rooms: V.rooms.map(q => [q.type, +q.x0.toFixed(2), +q.x1.toFixed(2)]), cols: r.cols.filter(c => c.on).map(c => [c.id, +c.x0.toFixed(2), +c.x1.toFixed(2), +c.z0.toFixed(2), +c.z1.toFixed(2)]), safe: V.safe && V.safe.where, stuck: V.hotStuck, err: V.spreadErr }); })()`)); }
          if (people.length) { bad.people++; fails.push(people.join(",")); }
          console.log(`    ${tag}: big-piece gap ≥ ${m.minGap.toFixed(2)} · ✋ ≥ ${m.minHot.toFixed(2)}${m.dropped.length ? " · left out " + m.dropped.join(",") : ""}${fails.length ? "  ✗ " + fails.join(" · ") : ""}`);
          // the living room: what it costs to draw (one per type) + its picture
          if (j === 0) {
            await g(`(() => { const r = ${C}.rt, V = ${C}.V, L = V.rooms.find(q => q.type === "living"); const p = { x: L.cx + 0.3, z: 1.7 }; r.collide(p, 0.32); r.lulu.obj.position.set(p.x, 0, p.z); r.lulu.obj.rotation.y = Math.PI; r.vel.set(0, 0, 0); if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = Math.PI; return true; })()`);
            await t.frames(30);
            perf[`${town}:${type}`] = await t.L(`window.__insInfo`);
            await t.shot(`${town}-${type}`);
            // pure: out and in again → the same pieces + ✋ in the same places
            const sig = m.sig;
            await leave();
            if (await enter()) {
              await t.frames(4);
              const sig2 = await g(`(() => { const V = ${C}.V, r = ${C}.rt; const hots = r.hots.filter(h => !h.track && h.x != null && (!h.enabled || h.enabled(r) || /^grab_|^look_|^use_|^safe_|^win_|^door$/.test(h.id)));
                return V.layout.placed.map(p => p.id + "@" + p.x.toFixed(2) + "," + p.z.toFixed(2)).join(" ") + " | " + hots.map(h => h.id + "@" + h.x.toFixed(2) + "," + h.z.toFixed(2)).join(" "); })()`);
              if (sig2 !== sig) { bad.pure++; console.log(`      ✗ not the same house the second time:\n        ${sig}\n        ${sig2}`); }
            }
          }
          await leave();
        }
      }
      await g(`${D}.htype(null)`);
    }
    await g(`(${D}.htype(null), ${D}.scene(null), true)`);
    for (const [k, v] of Object.entries(perf)) console.log(`   PERF insides ${k} ${JSON.stringify(v)}`);
    if (ONLY_PERF) return;
    console.log(`    ${houses} houses · big pieces ≥ ${minGap.toFixed(2)} m apart (or grouped) · ✋ ≥ ${minHot.toFixed(2)} m apart`);
    t.check(`walked ≥ ${TYPES.length * PER} houses`, houses >= TYPES.length * PER, String(houses));
    t.check(`THE GAP: big pieces ≥ ${G.big} m apart or one group, small ones ≥ ${G.small} m (every house)`, bad.gap === 0, `${bad.gap} houses`);
    t.check("every must-have piece (the couch, the counter, the stove, the fridge, the bunk bed, the table) fits", !bad.forced, `${bad.forced | 0} houses`);
    t.check("every table has its chairs (≥ 2)", !bad.chairs, `${bad.chairs | 0} houses`);
    t.check("THE LANE: nothing solid in it (every house)", bad.lane === 0, `${bad.lane} houses`);
    t.check("nothing solid inside a wall / outside its room", bad.wall === 0, `${bad.wall} houses`);
    t.check(`✋ spots ≥ ${G.hot} m apart, none inside a piece`, bad.hot === 0, `${bad.hot} houses`);
    t.check("a 0.9 m-wide body walks from the door into every room; every ✋ reachable", bad.reach === 0, `${bad.reach} houses`);
    t.check("nobody standing in a wall / in furniture", bad.people === 0, `${bad.people} houses`);
    t.check("the same door twice → the same house", bad.pure === 0, `${bad.pure} houses`);
  },
};
