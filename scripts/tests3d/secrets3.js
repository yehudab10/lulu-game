// 🔦 features/secrets — A FIND INSIDE A HOUSE (roadmap 71 e, ci/secrets), Midwood: she sneaks into a house whose door is
// forced to hold a find; house.js stages it through ci/insides' placement service (ctx.homes.addInside — a free footprint
// with clearance in the right room, kept off the lane and every other ✋):
//   TELL     the thing that's a little wrong stands in the right room; its ✋ says what's odd, only close
//   REVEAL   ✋ → the cover moves (wardrobe doors / the rug / the blanket), the camera holds on it, her line in her bubble
//   RECORD   a record (sneaked: true) + a 📱 note; a thread's first line follows
//   KEEPER   the household's grown-up near it says their line
//   PICS     each find, opened (–shots)
const W = require("../lib/qawatch.js");

module.exports = {
  name: "secrets3",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,life,law,atmos,storefronts,phone,places,foot,homes,houseitems,react,interiors,seasons,secrets&secrets=1",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game;
    const D = `ctx.secrets.debug`, C = `ctx.homes.debug.VISIT.cur`;
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY: at home")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      await g(`(ctx.town.load("midwood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models load", 90000)) return;
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 8000)) return;
    }
    if (await g(`L3.state`) !== "footRun") { await g(`(ctx.foot.start("droveOff"), true)`); }
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 20000)) return;
    await W.install(t);
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ctx.law.hold(9999), ${D}.reset(), true)`);
    // a door with a grown-up at home (the keeper)
    // (the house is dressed through ci/insides' placement service: ctx.homes.addInside — homes calls us in the build)

    const keys = await g(`ctx.homes.doors().filter(d => { const h = ctx.homes.household(d.id); return h && h.cast.some(k => /dad|mom|bubbe/.test(k)); }).slice(0, 4).map(d => d.id)`);
    const leave = async () => { await g(`(() => { const c = ${C}; if (c) { c.V.exit = "door"; c.rt.leave(); } return true; })()`); return t.until(`__lulu3d.state === "footRun"`, "back outside", 30000); };
    for (const [kind, htype] of [["fence", "classic"], ["press", "basement"], ["ledger", "classic"], ["payroll", "newbuild"], ["blackmail", "bubbe"], ["lab", "basement"], ["crates", "twofamily"]]) {
      // (a house where someone stands within reach of the spot has no find this visit — secretsfit; try the next door)
      let staged = null, key = keys[0];
      for (const k2 of keys) {
        key = k2;
        await g(`(${D}.reset(), ${D}.force(${JSON.stringify(key)}, ${JSON.stringify(kind)}, ${kind === "crates" ? '"ring"' : "null"}), ctx.homes.debug.htype(${JSON.stringify(htype)}), true)`);
        const h = await g(`ctx.homes.household(${JSON.stringify(key)})`);
        await g(`(() => { const f = ctx.foot.pos; f.set(${h.ap.x}, 0.05, ${h.ap.z}); ctx.foot.obj.position.copy(f); return true; })()`);
        await t.frames(4);
        await g(`ctx.homes.enter(${JSON.stringify(key)}, "sneak", "door")`);
        if (!await t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, `${kind}: inside`, 60000)) return;
        await t.frames(20);
        staged = await g(`(() => { const r = ${D}.house.cur; return r && r.rt === ${C}.rt && !r.dropped ? { kind: r.f.kind, room: r.sp.room, keeper: r.keeper } : null; })()`);
        if (staged) break;
        if (!await leave()) return;
      }
      t.check(`${kind}: staged in a ${htype} (${staged && staged.room}), a grown-up keeps it (${staged && staged.keeper})`, !!staged && staged.kind === kind, JSON.stringify(staged));
      if (!staged) continue;
      const hot = await g(`(() => { const r = ${C}.rt, h = r.hots.find(q => (q.id === "secret_tell" || q.id === "sx_tell")); return h ? { x: h.x, z: h.z, r: h.r, label: typeof h.label === "function" ? h.label() : h.label } : null; })()`);
      t.check(`${kind}: its ✋ says what's odd, only close (r ${hot && hot.r})`, hot && hot.r <= 1.95 && /·/.test(hot.label), JSON.stringify(hot));
      // walk up to it (the keeper notices the spot)
      await g(`(() => { const r = ${C}.rt; r.lulu.obj.position.set(${hot.x}, 0, ${hot.z}); r.vel.set(0, 0, 0); return true; })()`);
      await t.frames(20);
      const home = await g(`${C}.V.res.filter(r => /^(dad|mom|bubbe|zeidy)$/.test(r.kind)).map(r => r.kind)`);
      t.check(`${kind}: the keeper (${home.join("+") || "nobody grown-up home"}) says their line near it`, !home.length || await g(`${D}.house.log.some(e => e.ev === "keeper" && e.kind === ${JSON.stringify(kind)})`));
      const n0 = await g(`ctx.secrets.notes().length`);
      await g(`(() => { const r = ${C}.rt, h = r.hots.find(q => (q.id === "secret_tell" || q.id === "sx_tell")); h.action(r); return true; })()`);
      await t.frames(30);
      if (!await t.until(`Object.values(__lulu3d.ctx.secrets.seen()).some(r => r.kind === ${JSON.stringify(kind)})`, `${kind}: she understands it`, 15000)) return;
      const rec = await g(`Object.values(ctx.secrets.seen()).find(r => r.kind === ${JSON.stringify(kind)})`);
      t.check(`${kind}: a record — she sneaked in`, rec.sneaked === true, JSON.stringify({ rec, mode: await g(`${C}.V.mode`) }));
      t.check(`${kind}: a 📱 note (+ where a thread points)`, (await g(`ctx.secrets.notes().length`)) === n0 + (kind === "crates" ? 2 : 1));
      t.check(`${kind}: the cover moved (open)`, await g(`${D}.house.cur && ${D}.house.cur.t >= 1`));
      const crowd = await g(`(() => { const c = ${D}.house.cur; return ${C}.V.res.filter(q => q.p && q.p.obj && !(q.K && q.K.animal) && Math.hypot(q.p.obj.position.x - c.sp.x, q.p.obj.position.z - c.sp.z) < 1.2).map(q => q.kind); })()`);
      t.check(`${kind}: no person standing in the shot at the reveal (${crowd.join("+") || "clear"})`, crowd.length === 0);
      // golden rule 14 / 5: a stash she can help herself to (once; seen = a charge; the ring remembers)
      if (["fence", "ledger", "payroll"].includes(kind)) {
        const lb = await g(`(() => { const r = ${C}.rt, h = r.hots.find(q => q.id === "sx_tell"); return h && (!h.enabled || h.enabled(r)) ? (typeof h.label === "function" ? h.label(r) : h.label) : null; })()`);
        t.check(`${kind}: after the reveal the ✋ offers the stash (${lb})`, /Take/.test(lb || ""));
        const c0 = await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
        await g(`(() => { const r = ${C}.rt, h = r.hots.find(q => q.id === "sx_tell"); h.action(r); return true; })()`);
        await t.frames(10);
        const c1 = await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
        const rr = await g(`Object.values(ctx.secrets.seen()).find(r => r.kind === ${JSON.stringify(kind)})`);
        t.check(`${kind}: help yourself → +${c1 - c0} once, the ring knows`, c1 - c0 >= 30 && c1 - c0 <= 60 && rr.robbed && rr.ringKnows);
        t.check(`${kind}: …and the ✋ is gone`, await g(`(() => { const r = ${C}.rt, h = r.hots.find(q => q.id === "sx_tell"); return !h || (h.enabled && !h.enabled(r)); })()`));
      }
      // the picture: her + the find (the room's own use-shot)
      await t.frames(10); await t.shot(`find-${kind}`);
      await g(`(() => { const c = ${C}; if (c) { c.V.exit = "door"; c.rt.leave(); } return true; })()`);
      if (!await t.until(`__lulu3d.state === "footRun"`, `${kind}: back outside`, 30000)) return;
      await t.frames(6);
    }
    t.check("a thread's trail started (the crates → the ring)", await g(`!!ctx.secrets.trails().ring`));
    await g(`ctx.homes.debug.htype(null)`);
  },
};
