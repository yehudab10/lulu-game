// 🧣 THE WRAP BY THE DOOR (features/clothes/wrap.js, ci/outfits): in jeans and a T-shirt she walks up to the Western Wall: past the low wall she has a long plain wrap on, on the plaza before it she doesn't, and on the
// way out it is gone; in clothes that cover all that nothing happens; nothing is said, nothing is saved; others are sent it. The same in a shul's room.
module.exports = {
  name: "outfitswrap", viewport: { width: 640, height: 360 }, query: "&enable=town,foot,homes,atmos,clothes,interiors,shul,kotelNote&abroad=il&town=jerusalem&newlulu=1",
  save3d: { f: { meta: { tutorialDone: true }, clothes: { owned: ["mj_tee", "mj_jeans", "lk_blouse", "lk_navy"], wear: { top: "mj_tee", skirt: "mj_jeans" } } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "in Jerusalem", 100000)) return;
    const put = z => g(`(() => { const o = ctx.town.debug.PL.ORIGIN, F = ctx.foot.debug.F; F.pos.set(o.x - 20, 0.05, o.z + ${z}); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); return true; })()`);
    const on = () => g(`({ at: ctx.clothes.debug.wrap.look(), sent: ctx.clothes.decode(ctx.clothes.encode(ctx.clothes.shown())).outer || "", mine: ctx.clothes.current().outer || "", saved: JSON.stringify(ctx.clothes.debug.S.wear), parts: ctx.foot.obj.userData.doll.look.parts.map(p => p[0]).join(), words: (document.querySelector("#dialog") || {}).offsetParent ? "talk" : "" })`);
    const at = async z => { await put(z); await t.frames(3); await g(`ctx.clothes.debug.wrap.look()`); await t.L(`new Promise(r => setTimeout(r, 1200))`); await t.frames(20); return on(); };
    const a = await at(362); t.check("on the plaza, before the low wall: in her own clothes", a.at === "" && !a.sent && /tee/.test(a.parts) && !/shawl/.test(a.parts), JSON.stringify(a));
    const b = await at(390); t.check("at the Wall: the wrap is on her, her jeans under it", b.at === "wall" && /shawl/.test(b.parts) && b.sent === "lent_wrap", JSON.stringify(b)); await t.shot("wall");
    t.check("…it isn't hers, nothing is saved and nobody says a word", !b.mine && b.saved === a.saved && !b.words && await g(`!ctx.clothes.owned.includes("lent_wrap")`), JSON.stringify(b));
    const c = await at(362); t.check("on the way out she has hung it back", !/shawl/.test(c.parts) && !c.sent && /jeans/.test(c.parts), JSON.stringify(c));
    await g(`(ctx.clothes.wear({ top: "lk_blouse", skirt: "lk_navy" }), true)`); const d = await at(390); t.check("in a blouse and a long skirt nothing happens at the Wall", d.at === "wall" && !d.sent && !/shawl/.test(d.parts), JSON.stringify(d));
    await put(362); await g(`(ctx.clothes.wear({ top: "mj_tee", skirt: "mj_jeans" }), true)`); await t.frames(4);
    await g(`(ctx.interiors.shul.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) }), true)`); if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`, "in a shul", 60000)) return;
    await t.L(`new Promise(r => setTimeout(r, 1200))`); await t.frames(20); const s = await g(`__interiors.room.lulu.obj.userData.doll.look.parts.map(p => p[0]).join()`); t.check("in a shul: the wrap", /shawl/.test(s), s); await t.shot("shul");
    await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); await t.L(`new Promise(r => setTimeout(r, 1200))`); await t.frames(20); const e = await on(); t.check("…and out of the door in her own", !/shawl/.test(e.parts) && !e.sent, JSON.stringify(e));
  },
};
