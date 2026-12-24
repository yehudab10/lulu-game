// 🩺 DR. LULU, THE REST (features/drlulu), sideways and with a controller: the stick pulls, a sneeze, the dial's eyebrows, cheap clay comes down, a bad face comes back.
const { base, kit } = require("../lib/evil.js"), { desk } = require("../lib/drlulu.js");
module.exports = Object.assign(base(), {
  name: "drlulumore",
  query: base().query + ",drlulu,clothes",
  async run(t) {
    const K = kit(t), g = t.game, D = "ctx.drlulu.debug", X = "__interiors.room.data.clay", R = `${K.D}.S.runs.faces`; await K.boot();
    const { call, done } = desk(t, K);
    await K.open("faces"); await K.enter("faces"); await t.frames(20);
    // the stick
    let H = await call(4242); t.check("sideways the head and the picture are both whole in the lens", await H.framed()); await t.shot("wide");
    await t.L(`(() => { const S = __interiors.room.data.clay, h = __clay.px(__clay.C.holdAt("cheekR", S.f, [])), cv = document.querySelector("canvas"), send = (n, x) => cv.dispatchEvent(new PointerEvent(n, { clientX: x, clientY: h[1], bubbles: true, pointerId: 1, pointerType: "touch" })); send("pointerdown", h[0]); send("pointermove", h[0] + 40); return true; })()`); await t.frames(14); await t.shot("hand");
    t.check("her own hand is on the clay", await g(`(() => { const L = __interiors.room.lulu, v = L.palm(new (L.obj.position.constructor)(), true), h = L.hand; return Math.hypot(v.x - h.x, v.y - h.y, v.z - h.z) < 0.25; })()`), await g(`JSON.stringify([__interiors.room.lulu.palm(new (__interiors.room.lulu.obj.position.constructor)(), true), __interiors.room.lulu.hand])`));
    await t.L(`(document.querySelector("canvas").dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 1 })), true)`);
    const f0 = await g(`${X}.f.slice()`); await t.stick(0, 1); await t.frames(25); await t.hold(0, 1); await t.frames(20); await t.hold(0, 0); await t.stick(0, 0); await t.frames(6);
    const f1 = await g(`${X}.f.slice()`); t.check("the stick with ✋ held pulls too", f1.some((v, i) => Math.abs(v - f0[i]) > 0.15), f1.map(v => v.toFixed(2)).join());
    await g(`(${X}.sneeze = 0.05, 1)`); await t.frames(12); t.check("somebody has to sneeze", await g(`${X}.ah > 0`)); await t.frames(70); t.check("…and it's over", await g(`${X}.ah === 0`));
    const seen = await g(`${D}.S.n`); await done(H); t.check("a face nobody would pay for is still a face somebody walks out with", await g(`${D}.S.n`) === seen + 1);
    // greed: rows of eyebrows, water in the clay
    await g(`(${R}.greed = 5, ${R}.heat = 0, ${R}.anger = 0, 1)`); H = await call(77); await H.perfect();  await t.frames(10); await t.shot("greed"); await done(H);
    const Q = await g(`${D}.S.faces.at(-1)[7]`); t.check(`the hands work on any face (${Q})`, Q >= 85); t.check("four pairs of eyebrows at 5 on the dial", await g(`${D}.S.faces.at(-1)[4]`) === 4);
    t.check("…and in a week the chin has come down", await g(`(() => { const r = ${D}.S.faces.at(-1), a = ${D}.person(r); r[6] -= 7; const b = ${D}.person(r); r[6] += 7; return b.mood === "drop" && b.f[1] < a.f[1] - 0.4; })()`));
    await g(`(${R}.greed = 2, ${R}.heat = 10, ${R}.anger = 10, 1)`);
    // a bad face comes back wearing it, and is put right
    await g(`(${D}.S.faces.at(-1)[7] = 20, ${R}.back = [${D}.S.faces.at(-1)[0]], ${R}.visit = null, 1)`); let back = false; for (let i = 0; i < 12 && !back; i++) back = await g(`(${K.D}.beat("faces"), /^f/.test(String(${R}.visit)))`); t.check("somebody with a bad face comes back with it", back);
    const id = await g(`${D}.S.faces.at(-1)[0]`); H = await call("fix:" + id); await H.pull("chin", 0, 30); await H.perfect(); await done(H); t.check("…and it's put right: the same person, one face", await g(`(() => { const L = ${D}.S.faces.filter(r => r[0] === ${id}); return L.length === 1 && L[0][7] >= 80; })()`));
    // the law, and off
    t.check("the shut shop leaves the people their faces", await g(`(() => { const n = ${D}.S.faces.length; ${K.D}.end("faces", "closed", { quiet: true }); return n > 1 && ${D}.S.faces.length === n && !ctx.evil.running().includes("faces"); })()`));
  },
});
