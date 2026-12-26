// 🪑 WHO SITS, SITS ON SOMETHING (ci/bugs-city): a dispatcher, a girl in the dorm, Bubbe at a simcha, Geula at Tel Aviv's city hall and an old man
// on the beach (only on a slow phone) sat in the air; two men in lock-ups and three on the plane half a metre over their seats. In each room a ray from
// just above everybody's hips has to meet a seat right under them.
const ROOMS = ["roadsideTrooper", "roadsideHatzalah", "roadsideWeigh", "hotelPlane", "beach", "semDorm", "purposeSimcha", "misrad"];
module.exports = {
  name: "seats", viewport: { width: 844, height: 390 },
  query: "&enable=town,foot,homes,interiors,places,hotel,sem,purpose,misrad,abroad,atmos,law,usables",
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
  },
};
