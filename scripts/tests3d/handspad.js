// 🎮 THE COUCH AND THE PICKLE ON A WIDE SCREEN, WITH THE CONTROLLER ONLY (features/hands): ✋ takes hold, ✋ lifts / pulls, ○ lets go and her work stays, one person finishes both. No pilot, no calls into the game.
const { hostPage } = require("../lib/party3d.js"), K = require("../lib/hands.js"), H = K.H;
module.exports = {
  name: "handspad", viewport: { width: 1280, height: 720 }, query: K.Q("&mp=0"), save2d: K.SAVE("Pad"), save3d: K.SAVE3D,
  async run(t) {
    const A = hostPage(t), g = t.game; A.label = "A"; await K.town(A, false); await t.L(`import("./js/core/ctx.js").then(m => { window.__m = []; window.__p = []; m.on("hands:moment", e => __m.push([e.moment, e.mine])); window.__o = []; m.on("hands:off", e => __o.push(e.why)); m.on("hands:pull", e => __p.push(e.q)); return true; })`); let n = 1;
    for (const [id, x, z] of [["couch", -0.4, -7], ["pickle", -1.2, 1.9]]) {
      await K.force(A, id, 6, ++n); await K.stand(A, x, z); await t.until(`[...__lulu3d.${H}.MO.up.values()].some(M => M.m.id === "${id}" && M.h$ && M.h$.pose)`, `${id} is there`, 60000); await t.frames(20); await K.stand(A, x, z); await t.frames(8);
      await K.tap(A, 0); if (!t.check(`${id}: ✋ takes hold`, await g(`!!ctx.hands.busy`), await g(`ctx.foot.phase`))) continue; await K.padPlay(A); await t.frames(120); t.check(`${id}: still on it a while later`, await g(`!!ctx.hands.busy`), await g(`JSON.stringify(__o)`)); const h = `ctx.hands.get("${await g(`[...${H}.THINGS.keys()][0]`)}")`; await t.until(`__lulu3d.${h}.p > 0.3`, `${id}: it moves`, 90000); await t.shot(id);
      const box = await g(`(() => { const r = document.querySelector(".mhands").getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); })()`); t.check(`${id}: the ring is on the screen, clear of the edges`, box[0] > 0 && box[1] > 720 * 0.72 && box[2] < 1280 && box[3] <= 716, JSON.stringify(box));
      if (id === "couch") { await K.padOff(A); await t.frames(5); const p = await g(`${h}.p`); await K.tap(A, 1); t.check("○ lets go, and it stays where it is", await g(`!ctx.hands.busy && ctx.foot.phase === "walk"`) && await g(`${h}.p`) >= p); await t.frames(20); await K.tap(A, 0); t.check("and she can take hold again", await g(`!!ctx.hands.busy`)); await K.padPlay(A); }
      await t.until(`__m.some(m => m[0] === "${id}")`, `${id}: done with the controller`, 120000); await K.padOff(A); await t.frames(60); await t.shot(id + "-end"); const key = await g(`[...${H}.MO.up.keys()][0]`); await g(`(${H}.clear("${key}"), 1)`);
    }
    // the keyboard: Space lets go, no pause menu
    await K.force(A, "pothole", 40, 9); await K.stand(A, 0, -3.1); await K.up(A); await t.frames(20); await t.key("e"); await t.frames(20); const on = await g(`!!ctx.hands.busy`), says = await g(`(document.querySelector(".mhands button") || {}).textContent || ""`); await t.key("Space"); await t.frames(10); t.check("keyboard: the button says Space, and Space lets go", on && /Space/i.test(says) && await g(`!ctx.hands.busy && !ctx.paused && ctx.state === "footRun"`), JSON.stringify([on, says])); const q = await g(`__p`); t.check(`her pulls are on the beat (${q.filter(x => x === 3).length} of ${q.length})`, q.length > 5 && q.filter(x => x === 3).length > q.length * 0.7);
  },
};
