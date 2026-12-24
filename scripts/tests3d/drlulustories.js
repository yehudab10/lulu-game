// 🩺 DR. LULU'S THREE STORIES (features/drlulu/people.js › STORY): the man nobody may recognize and the two who look for him, Dr. Fine's half of a face, the famous one who wants to look like Lulu.
const { base, kit } = require("../lib/evil.js"), { desk } = require("../lib/drlulu.js");
module.exports = Object.assign(base(), {
  name: "drlulustories",
  query: base().query + ",drlulu,clothes,gone",
  async run(t) {
    const K = kit(t), g = t.game, D = "ctx.drlulu.debug", X = "__interiors.room.data.clay", R = `${K.D}.S.runs.faces`; await K.boot(); let H;
    const { call, done } = desk(t, K); await K.open("faces"); await K.enter("faces"); await t.frames(20);
    // the one nobody may recognize
    H = await call("hide"); await t.shot("hide"); for (const [z, x, y] of [["chin", 60, 60], ["earL", -50, 40], ["earR", 50, 40], ["hair", 60, -70], ["top", 40, -50], ["cheekL", -50, 20], ["cheekR", 50, 20], ["browL", 0, -25], ["browR", 0, -25], ["smile", 50, -20]]) { await H.pull(z, x, y); await t.frames(2); } await t.frames(12); await t.shot("nobody"); await done(H);
    const hid = await g(`${D}.S.st.hide`); t.check(`Zalman Fleck is somebody else now (${JSON.stringify(hid)})`, hid && hid.q >= 70);
    t.check("two men with a photograph come by", await g(`(${K.D}.beat("faces"), ${R}.visit === "hide")`)); 
    // Dr. Fine's half
    H = await call("half"); await t.shot("half"); const half = await g(`[${X}.f.slice(), ${X}.want]`); t.check("his half is done, hers isn't", Math.abs(half[0][5] - half[1][5]) < 0.01 && Math.abs(half[0][3] - half[1][3]) > 0.2);
    await H.pull("chin", 0, 50); await t.frames(3); t.check("…and she can't touch his", Math.abs(await g(`${X}.f[4]`) - half[0][4]) < 0.05); await H.perfect(); await t.frames(10); await done(H); const h2 = await g(`${D}.S.st.half`); t.check(`matched (${h2 && h2.q})`, h2 && h2.q >= 80);
    // somebody who wants to look like her
    H = await call("famous"); await t.shot("famous"); await H.perfect(); await done(H); const gg = await g(`(() => { const s = ${D}.S.st.famous, p = s && ${D}.person(${D}.byId(s.id)); return p && [s.q, p.colors.Hair]; })()`); t.check(`Goldie Glick goes home as Lulu (${gg})`, gg && gg[0] >= 80 && gg[1] === "#8B5A2B");
    await K.leave(); await K.at(1.4, 2.6, K.front("faces"), 30); await t.shot("men");
    t.check("the two men are at the door", await t.until(`${K.D.replace("ctx", "__lulu3d.ctx")}.front.F.people.some(p => p.key.startsWith("v:faces:hide"))`, "there", 15000));
    t.L(`(__lulu3d.ctx.evil.debug.front.talk(__lulu3d.ctx.evil.debug.front.F.people.find(p => p.key.startsWith("v:faces:hide"))), true)`); await t.frames(10); t.check("she can say she never saw him", await K.answer(/Never saw/)); await K.over(); t.check("Mr. Fleck has vanished, and he is fine (ctx.gone)", await g(`!!ctx.gone && !!ctx.gone.get("drlulu:fleck")`)); t.check("…and they believe her", await g(`${R}.visit == null && ${D}.S.st.hide.ask === 3`));
  },
});
