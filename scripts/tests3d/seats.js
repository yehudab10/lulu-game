// 🪑 WHO SITS, SITS ON SOMETHING (ci/bugs-city): a dispatcher, a girl in the dorm, Bubbe at a simcha, Geula at Tel Aviv's city hall and an old man
// on the beach (only on a slow phone) sat in the air; two men in lock-ups and three on the plane half a metre over their seats. In each room a ray from
// just above everybody's hips has to meet a seat right under them.
const ROOMS = ["roadsideTrooper", "roadsideHatzalah", "roadsideWeigh", "hotelPlane", "beach", "semDorm", "purposeSimcha", "misrad"];
module.exports = {
  name: "seats", viewport: { width: 844, height: 390 },
  query: "&enable=town,foot,homes,interiors,places,hotel,sem,purpose,misrad,abroad,atmos,law,usables,lanes,yacht,coney,wallst",
  save2d: { totalCoins: 2000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`["playing", "footRun"].includes(__lulu3d.state)`, "a run", 60000)) return;
    await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true }), true)`); await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000);
    await t.L(`import("three").then(T => { window.__T = T; return true; })`);
    for (const id of ROOMS) {
      if (!await g(`!!ctx.interiors.${id}`)) { t.check(`${id}: the room is there`, false); continue; }
      await g(`(ctx.interiors.${id}.enter({ exit: () => L3.setState("footRun", { resume: "interior" }), from: "foot", door: "${id}" }), true)`);
      if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "${id}"`, "in " + id, 60000)) return;
      await t.frames(20);
      const r = await t.L(`(() => { const T = __T, rt = __interiors.room, own = new Set(rt.people.map(q => q.p.obj).concat(rt.lulu.obj)), out = [];
        for (const q of rt.people) { if (!q.pose || !q.pose.sit || !q.p.obj.visible) continue;
          const s = q.p.obj.scale.y, p = q.p.obj.getWorldPosition(new T.Vector3()), ray = new T.Raycaster(new T.Vector3(p.x, p.y + 0.62 * s, p.z), new T.Vector3(0, -1, 0), 0, 1.6); ray.camera = rt.set.camera;
          const h = ray.intersectObjects(rt.set.scene.children, true).find(h => { for (let v = h.object; v; v = v.parent) if (own.has(v) || !v.visible) return false; return !h.object.isSprite && !h.object.isSkinnedMesh && !/shade|shadow/i.test(h.object.name || ""); });
          out.push([q.id, h ? +(p.y + 0.47 * s - h.point.y).toFixed(2) : 9]); }
        return out; })()`);
      t.check(`${id}: whoever sits, sits on something`, r.length > 0 && r.every(x => Math.abs(x[1]) < 0.2), JSON.stringify(r));
      await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); await t.frames(6);
    }
    // she sits too: up on a bar stool (her lap went through its top), and on the yacht's bed she stays (it threw her off after a blink)
    for (const [id, what, y] of [["hotelLobby", "stool0", 0.32], ["lanes", "stool0", 0.29], ["yachtSaloon", "bed", 0.06], ["yachtSaloon", "sofa2", 0.06]]) {
      await g(`(ctx.interiors.${id}.enter({ exit: () => L3.setState("footRun", { resume: "interior" }), from: "foot", door: "${id}" }), true)`);
      if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "${id}"`, "in " + id, 60000)) return;
      await t.frames(10); await g(`(() => { const r = __interiors.room, u = r.data.usables.find(u => u.id === "${what}"); r.lulu.obj.position.set(u.x, 0, u.z); ctx.usables.use(r, u); return true; })()`); await t.frames(70);
      const p = await g(`(() => { const r = __interiors.room, u = r.data.usables.find(u => u.id === "${what}"), o = r.lulu.obj.position; return { sits: r.data.sitting === u, off: +Math.hypot(o.x - u.seat.x, o.z - u.seat.z).toFixed(2), y: +o.y.toFixed(2) }; })()`);
      t.check(`${id}: she sits on the ${what}, at its own height`, p.sits && p.off < 0.1 && Math.abs(p.y - y) < 0.04, JSON.stringify(p));
      if (id === "lanes") {          // (a seat with somebody in it isn't offered)
        const q = await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "use_stool1"), u = r.data.usables.find(u => u.id === "stool1"), was = r.data.sitting, p = r.people.find(p => p.p.obj.visible), o = p.p.obj.position, x = o.x, z = o.z; r.data.sitting = null; const free = h.enabled(r); o.x = u.seat.x; o.z = u.seat.z; const full = h.enabled(r); o.x = x; o.z = z; r.data.sitting = was; return { free, full }; })()`);
        t.check("a stool with somebody on it doesn't offer itself", q.free === true && q.full === false, JSON.stringify(q));
      }
      await g(`(ctx.usables.standUp(__interiors.room), true)`); await t.frames(40); t.check(`${id}: …and stands on the floor again`, Math.abs(await g(`__interiors.room.lulu.obj.position.y`)) < 0.04);
      await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); await t.frames(6);
    }
  },
};
