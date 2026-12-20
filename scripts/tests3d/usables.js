// ✋ Everything in a house that looks usable is usable (features/usables + homes/usables-house.js; ci/safes stage 4, the
// owner 2026-11-29): SIT (the couch — she's on it, its collider steps aside; the stick stands her up), the fridge OPENS (a
// door on a hinge, the light comes on), a DRAWER slides, the TV: on → LOUD (her footsteps are covered) → someone comes to
// turn it down, the lamp (a darker room), the DOORBELL from inside (everyone goes to the door), the tap, a book; one ✋ at
// a time; a line only the first time; ci/earn's first go per thing; a friend's open fridge shows on her screen (x.uz).
module.exports = {
  name: "usables",
  viewport: process.env.PHONE ? { width: 844, height: 390 } : { width: 1280, height: 720 },
  query: `&enable=usables,homes,town,law,foot,atmos,interiors,seasons,memory`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`ctx.town.load("lakewood")`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood models", 90000);
    await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.crowd().on`, "in Lakewood", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
    await g(`(ctx.homes.debug.stopCrowd(), true)`);
    // (ci/earn's firsts: recorded here, whatever earn does)
    await g(`(() => { window.__firsts = []; const E = ctx.earn || (ctx.earn = {}); const f0 = E.first; E.first = (id, why) => { window.__firsts.push(id); return f0 ? f0.call(E, id, why) : 0; }; return true; })()`);
    const key = await g(`(ctx.homes.homes().find(h => h.status === null && (h.cast.includes("boy") || h.cast.includes("girl")) && h.cast.includes("mom")) || ctx.homes.homes().find(h => h.status === null)).key`);
    const h = await g(`ctx.homes.household(${JSON.stringify(key)})`);
    await g(`(() => { const f = ctx.foot.pos; f.set(${h.ap.x}, 0.05, ${h.ap.z}); ctx.foot.obj.position.copy(f); return true; })()`);
    await t.frames(4);
    await g(`ctx.homes.enter(${JSON.stringify(key)}, "sneak", "window")`);
    if (!await t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, "inside", 60000)) return;
    const C = `ctx.homes.debug.VISIT.cur`;
    const calm = () => g(`(() => { for (const r of ${C}.V.res) { r.meter = 0; r.state = "routine"; } return true; })()`);
    const U = id => `${C}.rt.data.usables.find(u => u.id === ${JSON.stringify(id)})`;
    const use = async id => { await calm(); await g(`(() => { const u = ${U(id)}; if (!u) return false; ctx.usables.use(${C}.rt, u); return true; })()`); await t.frames(20); };

    await step("attached", async () => {
      const ids = await g(`${C}.rt.data.usables.map(u => u.id)`);
      t.check("the house's things are usable (couch, chairs, fridge, oven, drawers, TV, lamp, phone, doorbell, tap…)", ["couch1", "fridge", "oven", "tv", "phone", "bell", "tap"].every(i => ids.includes(i)) && ids.filter(i => /^chair/.test(i)).length >= 2 && ids.length >= 12, JSON.stringify(ids));
      const hots = await g(`${C}.rt.hots.filter(h => /^use_/.test(h.id)).length`);
      t.check("…each a ✋ (the room's one prompt: the thing she faces)", hots === ids.length);
    });

    await step("sit", async () => {
      await use("couch1");
      const s = await g(`(() => { const rt = ${C}.rt; return { sitting: rt.data.sitting && rt.data.sitting.id, pose: rt.luluPose, lock: rt.lock, col: rt.cols.filter(c => c.id === "Couch").map(c => c.on) }; })()`);
      await t.frames(10); await t.shot("sit");
      t.check("🛋️ SIT: she's on the couch (sitting pose, its collider steps aside, the room NOT locked — B still answers)", s.sitting === "couch1" && s.pose && s.pose.sit && !s.lock && s.col.length && s.col.every(x => !x), JSON.stringify(s));
      await g(`(ctx.usables.standUp(${C}.rt), true)`);
      const s2 = await g(`(() => { const rt = ${C}.rt; return { sitting: !!rt.data.sitting, lock: rt.lock, col: rt.cols.filter(c => c.id === "Couch").map(c => c.on) }; })()`);
      t.check("…up again: the couch's collider is back", !s2.sitting && !s2.lock && s2.col.every(x => x), JSON.stringify(s2));
    });

    await step("open", async () => {
      const r0 = await g(`${U("fridge")}.part.rotation.y`);
      await use("fridge");
      const f = await g(`(() => { const u = ${U("fridge")}; return { ry: u.part.rotation.y, state: u.state }; })()`);
      await t.shot("fridge");
      t.check("🧊 the fridge OPENS (its door swings on a hinge — the shared tween)", f.state === 1 && Math.abs(f.ry - r0) > 1.2, JSON.stringify({ r0, f }));
      // (🔁 a thing with several uses — roadmap 71 b: open · a juice box · the magnets · close, each its own gesture)
      const seq = [];
      for (let i = 0; i < 4 && (await g(`${U("fridge")}.state`)) !== 0; i++) { seq.push(await g(`(() => { const u = ${U("fridge")}; const s = u.uses && u.uses[u.ui]; return s ? s.id : "-"; })()`)); await use("fridge"); }
      t.check(`…its other uses in turn (${seq.join(" → ")}), then it shuts`, seq.length >= 2 && await g(`Math.abs(${U("fridge")}.part.rotation.y - ${r0}) < 0.05`), seq.join(","));
      const dr = await g(`${C}.rt.data.usables.find(u => u.kind === "drawer")`);
      if (dr) {
        const z0 = await g(`${U(dr.id)}.part.position.z`);
        await use(dr.id);
        t.check("🗄️ a drawer slides out", (await g(`${U(dr.id)}.part.position.z`)) - z0 > 0.2);
      }
    });

    await step("tv + lamp", async () => {
      const h0 = await g(`${C}.V.hush`);
      for (let i = 0; i < 4 && (await g(`${U("tv")}.state`)) !== 2; i++) await use("tv");      // (on · change the channel · LOUD)
      const s = await g(`(() => { const u = ${U("tv")}; return { state: u.state, hush: ${C}.V.hush }; })()`);
      t.check("📺 the TV: on → LOUD (her footsteps are covered: the cones fill slower)", s.state === 2 && s.hush < h0, JSON.stringify({ h0, s }));
      await t.frames(30 * 10);
      t.check("…someone comes to turn it DOWN", (await g(`${U("tv")}.state`)) === 1 && (await g(`${C}.V.hush`)) === h0);
      const lamp = await g(`(${C}.rt.data.usables.find(u => u.kind === "switch") || {}).id`);
      if (lamp) {
        const i0 = await g(`${C}.V.lamp.intensity`);
        await use(lamp);
        t.check("💡 the lamp: the room goes dim (easier to sneak)", (await g(`${C}.V.lamp.intensity`)) < i0 * 0.5);
        await use(lamp);
      }
    });

    await step("bell", async () => {
      await use("bell");
      const d = await g(`${C}.V.res.filter(r => !r.K.animal && r.kind !== "baby").map(r => ({ fx: r.fx, stun: r.stun }))`);
      t.check("🔔 the doorbell from inside → the family's distracted (\"Who's at the DOOR?!\")", d.length === 0 || d.every(x => x.fx === "fooled" && x.stun > 5), JSON.stringify(d));
    });

    await step("first + friends", async () => {
      const f = await g(`window.__firsts.slice()`);
      t.check("ci/earn's first go: one id per THING (couch, fridge, tv…)", ["couch", "fridge", "tv"].every(x => f.includes(x)), JSON.stringify(f));
      const i = await g(`${U("oven")}.i`);
      await g(`(ctx.usables.debug.UZ.force.mask = ${1 << i}, true)`);
      await t.frames(40);
      t.check("👯 a friend's open oven (her party state) shows open on this screen", (await g(`${U("oven")}.state`)) === 1 && await g(`${U("oven")}.remote === 1`));
      await g(`(ctx.usables.debug.UZ.force.mask = 0, true)`);
      await t.frames(40);
      t.check("…and shut when she shuts it", (await g(`${U("oven")}.state`)) === 0);
    });
  },
};
