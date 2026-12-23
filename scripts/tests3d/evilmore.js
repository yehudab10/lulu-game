// 🔺🪿 A TRIANGLE OF AUNTS AND ONE GOOSE (features/evil: aunts.js + party.js, geese.js + photo.js), the work done in the shop: eight pairs of leggings, three pictures.
const { base, kit } = require("../lib/evil.js");
module.exports = Object.assign(base({ query: base().query + ",farm,pets" }), {
  name: "evilmore",
  async run(t) {
    const K = kit(t), g = t.game, D = K.D; await K.boot();
    // ── five ideas now: three at a time ──
    await K.at(1.35, 2.3); await t.until(`__lulu3d.ctx.evil.debug.front.F.people.some(p => p.key.startsWith("gesheft"))`, "him", 20000); await g(`(${D}.front.spot.act(), 1)`);
    t.check("three ideas, and what else he's got", await (async () => { for (let i = 0; i < 20 && !(await K.has(/What else/)); i++) { await t.tap(0); await t.frames(6); } const n = await K.has(/Leggings/); await t.click(/What else/); await t.frames(10); return !n; })() && await K.answer(/Leggings/) && await K.answer(/Give me the key/)); await K.over(); t.check("the aunts are hers", !!(await K.run("aunts")));
    await g(`(${D}.S.runs.aunts.stock = 0, ${D}.S.runs.aunts.greed = 3, ${D}.S.runs.aunts.served = 30, 1)`); await K.at(0, 5.5, K.front("aunts"), 50); await t.shot("aunts-front");
    // ── the party ──
    await K.enter("aunts"); await t.frames(60); await t.shot("aunts-room"); await K.hot("evilWork", true, 50); t.check("four aunts, one of them waving", await g(`!!__interiors.room.mode && __interiors.room.people.filter(p => /^guest/.test(p.id) && p.p.obj.visible).length === 4 && __interiors.room.people.filter(p => p.pose.cheer).length === 1`)); await t.shot("party");
    const wave = () => t.L(`(() => { const r = __interiors.room, q = r.people.find(p => p.pose.cheer); if (!q || !r.mode) return null; const v = q.p.obj.position.clone(); v.y = 0.9; v.project(r.set.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; })()`);
    for (let i = 0; i < 8; i++) { const w = await wave(); if (!w) break; await t.L(`(document.querySelector("canvas").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 5, pointerType: "touch", clientX: ${w[0]}, clientY: ${w[1]} })), 1)`); await t.frames(i === 2 ? 8 : 20); if (i === 2) { await t.shot("throw"); await t.frames(12); } }
    t.check("a finger on whoever waves: eight careers", await t.until(`!__interiors.room.mode`, "over", 20000)); await K.over(`__interiors.room.busy`); const a = await K.run("aunts");
    t.check(`a house full of them (${a.stock}), and the guests are gone`, a.stock === 17 && await g(`!__interiors.room.people.some(p => /^guest/.test(p.id)) && __interiors.room.byId.boss.p.obj.visible`)); await K.leave();
    // ── the goose ──
    await K.open("geese", "r.stock = 0; r.greed = 4"); await K.at(0, 5.5, K.front("geese"), 50); await t.shot("geese-front"); await K.enter("geese"); t.check("Gertrude is in", await t.until(`!!(__interiors.room.data.goose && __interiors.room.data.goose.a && __interiors.room.data.goose.a.drawn)`, "a goose", 30000)); await t.frames(60); await t.shot("geese-room");
    await K.hot("evilWork", true, 40); await t.shot("finder"); await t.until(`__interiors.room.data.goose.mood === "walk"`, "she walks", 20000); await t.tap(0); await t.frames(2); t.check("a picture of a goose who had lunch isn't worth a coin", await g(`__interiors.room.data.goose.mood !== "sad"`)); await t.frames(20);
    for (let i = 0; i < 2; i++) { await t.until(`__interiors.room.data.goose.mood === "sad" || !__interiors.room.mode`, "a sad goose", 40000); await t.frames(12); if (!i) await t.shot("sad"); await t.tap(0); await t.until(`__interiors.room.data.goose.mood !== "sad"`, "she got over it", 20000); }
    await t.until(`!__interiors.room.mode`, "three pictures", 20000); await K.over(`__interiors.room.busy`); const q = await K.run("geese"); t.check(`two good ones of three: that's the poster now, and it brings people (${q.stock})`, q.shot === 2 && q.stock === 15 && await g(`!document.querySelector(".ev-finder")`)); await t.frames(20); await t.shot("poster");
    await K.leave(); await K.at(0.8, 4, K.front("geese"), 50); await t.shot("geese-poster");
  },
});
