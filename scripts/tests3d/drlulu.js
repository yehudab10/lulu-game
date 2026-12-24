// 🩺 DR. LULU (features/drlulu, roadmap 115) on a phone held upright, with a finger: the front opens, somebody sits down, a face is pulled into the picture, it goes into the till and out into the avenue.
const { base, kit } = require("../lib/evil.js");
module.exports = Object.assign(base({ viewport: { width: 390, height: 844 } }), {
  name: "drlulu",
  query: base().query + ",drlulu,clothes",
  async run(t) {
    const K = kit(t), g = t.game, D = "ctx.drlulu.debug"; await K.boot();
    await K.open("faces"); await K.at(0, 5.5, K.front("faces"), 40); await t.shot("front");
    t.check("two people are waiting, and the white coat is hers", await g(`${K.D}.S.runs.faces.wait.length === 2 && ctx.clothes.owns("dr_coat")`));
    await K.enter("faces"); await t.frames(40); await t.shot("room");
    t.check("they sit on the bench with their own faces", await g(`__interiors.room.data.bench.length === 2 && __interiors.room.data.bench.every(b => b.q.clay && b.q.clay.f.length === 20)`));
    await K.hot("evilWork"); await K.over(`!__interiors.room.data.clay`); await t.until(`!!(__interiors.room.data.clay && __interiors.room.mode)`, "in the chair", 30000); await t.frames(60); await t.shot("chair");
    const K2 = await require("../lib/drlulu.js").hands(t); 
    t.check("the head and the whole picture are in the lens, upright", await K2.framed());
    await K2.pull("chin", 0, 40); await t.frames(6);
    t.check("a finger pulls the chin down", await g(`__interiors.room.data.clay.f[1] < -0.2`), await g(`__interiors.room.data.clay.f.map(v => +v.toFixed(2)).join()`));
    await t.shot("pulled"); await K2.perfect(); await t.frames(20); await t.shot("done");
    const q = await g(`${D}.C.close(__interiors.room.data.clay.f, __interiors.room.data.bench[0].c.start || __interiors.room.data.bench[0].c.base, __interiors.room.data.clay.want)`); t.check(`good hands get there with a finger (${q.toFixed(2)})`, q > 0.8);
    await K2.finish(); await t.frames(50); await t.shot("verdict"); await K.over(`__interiors.room.busy`);
    const S = await g(`({ n: ${D}.S.n, row: ${D}.S.faces[0], till: ${K.D}.S.runs.faces.till, wait: ${K.D}.S.runs.faces.wait.length })`); t.check(`it's kept small, and the till has it (${JSON.stringify(S)})`, S.n === 1 && S.row[3].length === 20 && S.till > 15 && S.wait === 1);
    await t.frames(20); await K.leave(); await K.at(0, 2.2, K.front("faces"), 10);
    t.check("…and walks along the avenue with it", await t.until(`__lulu3d.ctx.drlulu.debug.walkers.W.list.length > 0`, "out there", 30000));
    await g(`(() => { const w = ${D}.walkers.W.list[0], o = w.p.obj.position, p = ctx.foot.pos; p.set(o.x + Math.sin(w.p.obj.rotation.y) * 3, 0.05, o.z + Math.cos(w.p.obj.rotation.y) * 3); ctx.foot.obj.position.copy(p); if (ctx.cam.free) ctx.cam.free.yaw = Math.atan2(o.x - p.x, o.z - p.z); return 1; })()`); await t.frames(40); await t.shot("street");
    await g(`(() => { const w = ${D}.walkers.W.list[0], o = w.p.obj.position; ctx.foot.pos.set(o.x + 1.1, 0, o.z + 0.9); w.stop = 9; ${D}.walkers.talk(w); return 1; })()`); await t.frames(90); await t.shot("close"); await K.over(`${D}.walkers.W.busy`);
    t.check("they stop and say something", await g(`${D}.walkers.W.list.some(w => w.said)`));
  },
});
