// 🔦 features/secrets — A FIND NEVER STANDS ON SOMEONE (the coordinator 2026-12-20, after a dad stood in a ledger desk):
// a find forced into every house TYPE × several doors (as `insides` walks them); after the residents are placed:
//   • nobody (resident, guest, pet) is inside the find's footprint or within arm's reach of it (0.45 m) — house.js moves it
//     to the service's next spot, or that house simply has no find this visit (logged "moved" / "dropped")
//   • the ✋ is outside the footprint (she stands clear of the thing when she looks)
//   • the find sits in a room the find allows, never the kids' room
module.exports = {
  name: "secretsfit",
  viewport: { width: 800, height: 450 },
  query: "&enable=town,foot,homes,interiors,atmos,seasons,law,memory,phone,houseitems,usables,safes,react,secrets&secrets=1",
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game, D = `ctx.secrets.debug`, C = `ctx.homes.debug.VISIT.cur`;
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      await g(`(ctx.town.load("midwood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood", 90000)) return;
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active`, "into Midwood", 8000)) return;
    }
    if (await g(`L3.state`) !== "footRun") await g(`(ctx.foot.start("droveOff"), true)`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 20000)) return;
    await g(`(ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ctx.law.hold(9999), true)`);
    const FINDS = await t.L(`import("./js/features/secrets/data.js").then(m => Object.fromEntries(Object.entries(m.FINDS).map(([k, f]) => [k, { types: f.types, room: f.room }])))`);
    const doors = await g(`ctx.homes.doors().filter((d, i) => i % 9 === 0).slice(0, 5).map(d => d.id)`);
    let n = 0, placed = 0, moved = 0, dropped = 0;
    const bad = [];
    for (const type of ["classic", "bubbe", "starter", "bigfamily", "basement", "newbuild", "twofamily"]) {
      const kinds = Object.keys(FINDS).filter(k => FINDS[k].types.includes(type));
      for (let i = 0; i < doors.length; i++) {
        const key = doors[i], kind = kinds[i % kinds.length];
        await g(`(${D}.reset(), ${D}.force(${JSON.stringify(key)}, ${JSON.stringify(kind)}), ctx.homes.debug.htype(${JSON.stringify(type)}), ${D}.house.log.length = 0, true)`);
        const h = await g(`ctx.homes.household(${JSON.stringify(key)})`);
        await g(`(() => { const f = ctx.foot.pos; f.set(${h.ap.x}, 0.05, ${h.ap.z}); ctx.foot.obj.position.copy(f); return true; })()`);
        await t.frames(3);
        await g(`ctx.homes.enter(${JSON.stringify(key)}, "sneak", "door")`);
        if (!await t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, `${type} ${key}: inside`, 60000)) return;
        await t.frames(12);
        n++;
        const r = await g(`(() => { const c = ${D}.house.cur, V = ${C}.V; if (!c || c.rt !== ${C}.rt) return { none: true, log: ${D}.house.log.map(e => e.ev) };
          const sp = c.sp, fp = c.fp, inRect = (x, z, m) => { const dx = x - sp.x, dz = z - sp.z, cc = Math.cos(sp.ry || 0), ss = Math.sin(sp.ry || 0); return Math.abs(dx * cc - dz * ss) < fp.w / 2 + m && Math.abs(dx * ss + dz * cc) < fp.d / 2 + m; };
          const near = c.dropped ? [] : V.res.filter(q => q.p && q.p.obj && inRect(q.p.obj.position.x, q.p.obj.position.z, 0.45)).map(q => q.kind);
          const hot = c.hot, hotIn = !c.dropped && hot ? inRect(hot.x, hot.z, 0) : false;
          return { dropped: !!c.dropped, room: sp.room, near, hotIn, log: ${D}.house.log.map(e => e.ev) }; })()`);
        if (r.none) { if (r.log.includes("nofit")) dropped++; else bad.push(`${type} ${key} ${kind}: not staged (${r.log.join(",")})`); }      // (no room in that house → no find: the world, not a bug)
        else {
          if (r.dropped) dropped++; else placed++;
          if (r.log.includes("moved")) moved++;
          if (r.near.length) bad.push(`${type} ${key} ${kind}: ${r.near.join("+")} within reach`);
          if (r.hotIn) bad.push(`${type} ${key} ${kind}: the ✋ inside the find`);
          if (!r.dropped && (r.room === "kids" || !FINDS[kind].room.includes(r.room))) bad.push(`${type} ${key} ${kind}: in the ${r.room}`);
        }
        await g(`(() => { const c = ${C}; if (c) { c.V.exit = "door"; c.rt.leave(); } return true; })()`);
        if (!await t.until(`__lulu3d.state === "footRun"`, "back outside", 30000)) return;
        await t.frames(3);
      }
    }
    console.log(`    ${n} houses: ${placed} finds stand (${moved} moved off a person), ${dropped} left out this visit`);
    t.check(`nobody within reach of a find, the ✋ clear of it, the right room (${n} houses)`, bad.length === 0, bad.slice(0, 6).join(" | "));
    t.check(`most houses can hold their find (${placed} of ${n})`, placed >= n * 0.7);
    await g(`ctx.homes.debug.htype(null)`);
  },
};
