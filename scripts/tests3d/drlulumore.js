// 🩺 DR. LULU, THE REST (features/drlulu), sideways and with a controller: the stick pulls, a sneeze, the dial's eyebrows, cheap clay comes down, a bad face comes back, the three stories.
const { base, kit } = require("../lib/evil.js"), { hands } = require("../lib/drlulu.js");
module.exports = Object.assign(base(), {
  name: "drlulumore",
  query: base().query + ",drlulu,clothes",
  async run(t) {
    const K = kit(t), g = t.game, D = "ctx.drlulu.debug", X = "__interiors.room.data.clay", R = `${K.D}.S.runs.faces`; await K.boot();
    const call = async w => { await g(`(${R}.wait = [${JSON.stringify(w)}], ${R}.stock = 1, __interiors.room.data.key = "x", 1)`); await t.until(`__interiors.room.data.bench.length === 1 && String(__interiors.room.data.bench[0].w) === ${JSON.stringify(String(w))}`, "on the bench", 15000); await K.hot("evilWork"); await K.over(`!${X} || !__interiors.room.mode`); await t.until(`!!(${X} && __interiors.room.mode && !${X}.over)`, "in the chair", 30000); await t.frames(30); return hands(t); };
    const done = async H => { await H.finish(); await g(`(__interiors.room.data.clay = null, 1)`); await t.frames(20); await K.over(`__interiors.room.busy`); };
    await K.open("faces"); await K.enter("faces"); await t.frames(20);
    // the stick
    let H = await call(4242); t.check("sideways the head and the picture are both whole in the lens", await H.framed()); await t.shot("wide");
    await t.L(`(() => { const S = __interiors.room.data.clay, h = __clay.px(__clay.C.holdAt("cheekR", S.f, [])), cv = document.querySelector("canvas"), send = (n, x) => cv.dispatchEvent(new PointerEvent(n, { clientX: x, clientY: h[1], bubbles: true, pointerId: 1, pointerType: "touch" })); send("pointerdown", h[0]); send("pointermove", h[0] + 40); return true; })()`); await t.frames(14); await t.shot("hand");
    t.check("her own hand is on the clay", await g(`(() => { const L = __interiors.room.lulu, v = L.palm(new (L.obj.position.constructor)(), true), h = L.hand; return Math.hypot(v.x - h.x, v.y - h.y, v.z - h.z) < 0.25; })()`), await g(`JSON.stringify([__interiors.room.lulu.palm(new (__interiors.room.lulu.obj.position.constructor)(), true), __interiors.room.lulu.hand])`));
    await t.L(`(document.querySelector("canvas").dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 1 })), true)`);
    const f0 = await g(`${X}.f.slice()`); await t.stick(0, 1); await t.frames(25); await t.press(0, true); await t.frames(20); await t.press(0, false); await t.stick(0, 0); await t.frames(6);
    const f1 = await g(`${X}.f.slice()`); t.check("the stick with ✋ held pulls too", f1.some((v, i) => Math.abs(v - f0[i]) > 0.15), f1.map(v => v.toFixed(2)).join());
    await g(`(${X}.sneeze = 0.05, 1)`); await t.frames(12); t.check("somebody has to sneeze", await g(`${X}.ah > 0`)); await t.frames(70); t.check("…and it's over", await g(`${X}.ah === 0`));
    const seen = await g(`${D}.S.n`); await done(H); t.check("a face nobody would pay for is still a face somebody walks out with", await g(`${D}.S.n`) === seen + 1);
    // greed: rows of eyebrows, water in the clay
    await g(`(${R}.greed = 5, ${R}.heat = 0, ${R}.anger = 0, 1)`); H = await call(77); await H.perfect(); await t.frames(10); await t.shot("greed"); await done(H);
    t.check("four pairs of eyebrows at 5 on the dial", await g(`${D}.S.faces.at(-1)[4]`) === 4);
    t.check("…and in a week the chin has come down", await g(`(() => { const r = ${D}.S.faces.at(-1), a = ${D}.person(r); r[6] -= 7; const b = ${D}.person(r); r[6] += 7; return b.mood === "drop" && b.f[1] < a.f[1] - 0.4; })()`));
    await g(`(${R}.greed = 2, ${R}.heat = 10, ${R}.anger = 10, 1)`);
    // the one nobody may recognize
    H = await call("hide"); await t.shot("hide"); for (const [z, x, y] of [["chin", 60, 60], ["earL", -50, 40], ["earR", 50, 40], ["hair", 60, -70], ["top", 40, -50], ["cheekL", -50, 20], ["cheekR", 50, 20], ["browL", 0, -25], ["browR", 0, -25], ["smile", 50, -20]]) { await H.pull(z, x, y); await t.frames(2); } await t.frames(12); await t.shot("nobody"); await done(H);
    const hid = await g(`${D}.S.st.hide`); t.check(`Zalman Fleck is somebody else now (${JSON.stringify(hid)})`, hid && hid.q >= 70);
    t.check("two men with a photograph come by", await g(`(${K.D}.beat("faces"), ${R}.visit === "hide")`)); 
    // Dr. Fine's half
    H = await call("half"); await t.shot("half"); const half = await g(`[${X}.f.slice(), ${X}.want]`); t.check("his half is done, hers isn't", Math.abs(half[0][5] - half[1][5]) < 0.01 && Math.abs(half[0][3] - half[1][3]) > 0.2);
    await H.pull("chin", 0, 50); await t.frames(3); t.check("…and she can't touch his", Math.abs(await g(`${X}.f[4]`) - half[0][4]) < 0.05); await H.perfect(); await t.frames(10); await done(H); const h2 = await g(`${D}.S.st.half`); t.check(`matched (${h2 && h2.q})`, h2 && h2.q >= 80);
    // somebody who wants to look like her
    H = await call("famous"); await t.shot("famous"); await H.perfect(); await done(H); t.check("Goldie Glick goes home as Lulu", await g(`${D}.S.st.famous.q >= 80 && ${D}.person(${D}.byId ? ${D}.byId(${D}.S.st.famous.id) : ${D}.S.faces.at(-1)).colors.Hair === "#8B5A2B"`));
    await K.leave(); await K.at(1.4, 2.6, K.front("faces"), 30); await t.shot("men");
    t.check("the two men are at the door", await t.until(`${K.D.replace("ctx", "__lulu3d.ctx")}.front.F.people.some(p => p.key.startsWith("v:faces:hide"))`, "there", 15000));
    t.L(`(__lulu3d.ctx.evil.debug.front.talk(__lulu3d.ctx.evil.debug.front.F.people.find(p => p.key.startsWith("v:faces:hide"))), true)`); await t.frames(10); t.check("she can say she never saw him", await K.answer(/Never saw/)); await K.over(); t.check("…and they believe her", await g(`${R}.visit == null && ${D}.S.st.hide.ask === 3`));
    // the law, and off
    t.check("the shut shop leaves the people their faces", await g(`(() => { const n = ${D}.S.faces.length; ${K.D}.end("faces", "closed", { quiet: true }); return n > 2 && ${D}.S.faces.length === n && !ctx.evil.running().includes("faces"); })()`));
  },
});
