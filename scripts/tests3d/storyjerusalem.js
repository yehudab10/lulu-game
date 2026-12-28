// Story Mode, chapter 2 (features/story/jerusalem), being built in gray: played from the flour to as far as it goes. On the hill hangs a blank flat card, never a shape. Nothing leads here yet.
module.exports = {
  name: "storyjerusalem", viewport: { width: 844, height: 390 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = require("../lib/story.js")(t), at = (s, l, n = 90) => K.play(s, l, n), snap = async (n, f = 8) => { await K.step(f); await K.shot(n); }; await K.open("&map=jerusalem", null); await K.bot(); await K.L(`(__bot.menu = false, 1)`);
    // ── 1. Bread ──
    await at(`__story.at === "jerusalem/flour" && __story.fade < 0.2`, "the flour"); await snap("flour", 30); await at(`__story.G.things.has("baby")`, "a baby in it"); await snap("baby", 40);
    await at(`__story.at === "jerusalem/bread" && /^Press it on/.test(__story.G.offered || "")`, "the oven"); await K.L(`(async () => { for (let i = 0; i < 400 && __story.G.offered !== "Take it off"; i++) { const o = __story.G.offered || ""; __btn(0, /^Press/.test(o) ? 1 : 0); await __story.step(1, -1); } __btn(0, 0); })()`);
    const wall = await K.L(`(() => { const o = __story.G.things.get("loaves").obj; let n = 0; o.traverse(x => { if (x.isGroup && x !== o && x.visible) n++; }); return n; })()`); t.check("bread hangs on the wall of the oven and wants to come off", wall >= 1, String(wall)); await K.shot("oven");
    await at(`__story.G.offered === "Quick!"`, "a pebble in the air", 200); await K.shot("pebbles"); await at(`/One and a half/.test(__story.talk.text)`, "one and a half"); await at(`__story.at === "jerusalem/roof" && __story.fade < 0.2`, "up, with the bread", 200); await snap("backs", 20); t.check("six loaves, on or off", await K.L(`__story.G.facts.baked + __story.G.facts.fell`) === 6);
    // the look: nothing to press, and it stays until she turns around
    await at(`__story.G.lightIs === "sunrise"`, "the sun comes up", 90); await K.L(`(async () => { __btn(0, 0); await __story.step(200, -1); })()`); await K.shot("view"); const card = await K.L(`(() => { let n = 0, flat = true; __story.cur.scene.traverse(o => { if (o.name === "card") { n++; flat = o.geometry.type === "PlaneGeometry" && !o.material.map; } }); return [n, flat]; })()`); t.check("on the hill hangs one blank flat card", card[0] === 1 && card[1], JSON.stringify(card));
    await K.L(`(async () => { await __story.step(1500, -1); })()`); t.check("fifty seconds later it's still morning; a word says how one leaves", await K.L(`__story.at === "jerusalem/roof" && __story.G.offered === "Turn around"`), await K.L(`JSON.stringify([__story.at, __story.G.offered])`));
    await at(`/every DAY/.test(__story.talk.text)`, "every day"); await snap("faces"); await at(`__story.at === "jerusalem/shutter" && __story.fade < 0.2`, "one shutter goes up"); await snap("line", 20); t.check("nobody is drawn elsewhere", await K.drawn() === "", await K.drawn());
    t.check("no trouble, inside the budget", await K.L(`!__story.T.trouble && !__story.T.err && !__story.T.over.length && !__story.T.slips.length`), await K.L(`JSON.stringify([__story.T.trouble, String(__story.T.err || ""), __story.T.over, __story.T.slips.map(String)])`));
    t.check("no way leads here yet: neither from the kitchen nor from Egypt", !(await K.L(`Promise.all(["home", "egypt"].map(m => import("/3d/js/features/story/" + m + "/script.js").then(x => JSON.stringify(x.default)))).then(L => L.some(s => s.includes('"map":"jerusalem"')))`)));
  },
};
