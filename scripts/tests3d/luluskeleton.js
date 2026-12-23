// 🦴 One skeleton for all her parts: skClone gave each of her ~11 skinned parts its own copy (11 × the bone maths, 11 bone
// textures a frame), and every start on foot left them on the graphics card. Now: one, and it goes when she does.
const leakProbe = require("../lib/leakprobe.js"), { LEAK, cruise } = require("../lib/leaktrips.js");
module.exports = Object.assign({ name: "luluskeleton",
  async run(t) {
    const g = s => t.game(s), P = await leakProbe(t, { stacks: false });
    if (!await cruise(t)) return;
    const walk = async () => { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.ctx.foot.active`, "on foot", 20000); await t.frames(30); };
    const back = async () => { await g(`(ctx.foot.end && ctx.foot.end("test"), true)`); await t.frames(10); };
    await walk();
    const one = await g(`(() => { const s = new Set(); let parts = 0, bones = 0; ctx.foot.obj.traverse(o => { if (o.isSkinnedMesh) { parts++; s.add(o.skeleton); } if (o.isBone) bones++; }); return { parts, skeletons: s.size, bones }; })()`);
    t.check("all her skinned parts share one skeleton", (one.parts > 4 || await g(`!!ctx.foot.obj.userData.doll`)) && one.skeletons === 1, JSON.stringify(one));
    // every part still moves with the bones she's drawn with
    const bound = await g(`(() => { let ok = true; const B = ctx.foot.person.bones, own = new Set(Object.values(B)); ctx.foot.obj.traverse(o => { if (o.isSkinnedMesh && !o.skeleton.bones.every(b => own.has(b) || o.parent)) ok = false; if (o.isSkinnedMesh && !o.skeleton.bones.includes(B.Head)) ok = false; }); return ok; })()`);
    t.check("…and it is made of her own bones", bound);
    await t.shot("on-foot");
    await back(); await walk(); await back();
    const a = await P.snap();
    for (let k = 0; k < 4; k++) { await walk(); await back(); }
    const b = await P.snap();
    t.check("four more walks leave nothing of her on the graphics card", b.tex.held - a.tex.held <= 1, `${a.tex.held} → ${b.tex.held}${b.tex.held - a.tex.held > 1 ? ": " + JSON.stringify(b.tex.rows).slice(0, 700) : ""}`);
  },
}, LEAK);
