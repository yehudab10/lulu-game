// 🪟 THE MOMENT AT HER WINDOW (features/law/window.js — ci/seenplay): she picks how to play the traffic stop, and then does it: the
// thing is in her hand out of the window, he writes, he looks up. ✋ while he looks = the right moment, while he writes = "In a minute",
// nothing till the ticket's full = she keeps it to herself and comes clean (no bribe was seen). Works with a finger anywhere, and in a borrowed
// truck as well; nothing is left behind. The odds over a player who hits it two times in three are the old ones.
module.exports = {
  name: "lawwindow", viewport: { width: 844, height: 390 }, hasTouch: true,
  query: "&enable=law,banter,rides,foot,cars,world,town&randomCalls=0",
  save2d: { totalCoins: 300 }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, word = `((document.querySelector(".law-moment") || {}).textContent || "")`;
    await t.L(`Promise.all([import("./js/features/law/window.js"), import("./js/features/law/data.js"), import("./js/core/ctx.js")]).then(([w, d, c]) => { window.__w = w.PLAY; window.__W = d.WINDOW; window.__all = d.BUST_TACTICS.slice(); window.__set = id => { d.BUST_TACTICS.length = 0; d.BUST_TACTICS.push(window.__all.find(x => x.id === id), window.__all.find(x => x.id === "honest")); }; window.__b = []; c.on("law:bust", e => window.__b.push(e)); return true; })`);
    const O = await t.L(`({ avg: window.__W.good * 2 / 3 + window.__W.bad / 3, top: Math.max(...window.__all.map(x => x.free)) * window.__W.good })`);
    t.check(`🎲 two times in three right = the old odds (× ${O.avg.toFixed(3)}); the best anyone gets is ${O.top.toFixed(2)}`, Math.abs(O.avg - 1) < 0.02 && O.top < 0.35);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "driving", 60000)) return;
    const stop = async (id, reach = true) => {
      await g(`(() => { const r = ctx.world.road, s = ctx.car.s + 300, p = r.point(s, 5, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; return true; })()`); await t.frames(4);
      await t.L(`(window.__set("${id}"), window.__b.length = 0, true)`); await g(`(ctx.law._dbg.FORCE.bustOutcome = "free", ctx.law.stop({ reason: "SPEEDING" }))`);
      if (!await t.until(`document.querySelectorAll("#dialog .opt").length > 1`, "how does she play it", 40000)) return false;
      for (let i = 0; i < 12 && await t.L(`document.querySelectorAll("#dialog .opt").length > 1`); i++) { await t.frames(8); await t.L(`((b => b && b.click())([...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent && b.style.visibility !== "hidden")[0]), true)`); } return t.until(`/Wait/.test(${word})`, "he's writing", 8000);
    };
    const over = () => t.until(`!window.__w.on`, "decided", 9000), out = () => t.until(`__lulu3d.state === "playing" && window.__b.length`, "back on the road", 40000);
    t.check("🥧 the rugelach are out of the window, he writes", await stop("snack") && await g(`window.__w.on.T.g.visible`));
    const F = await g(`(() => { const c = ctx.camera; c.updateMatrixWorld(); const p = v => { const q = v.clone().project(c); return [+q.x.toFixed(2), +q.y.toFixed(2)]; }, P = window.__w.on, co = P.cop.obj.position.clone(); co.y += 1.6; const car = ctx.car, h = car.h, me = co.clone().set(car.pos.x + Math.cos(h) * 0.38 - Math.sin(h) * 0.4, 1.6, car.pos.z - Math.sin(h) * 0.38 - Math.cos(h) * 0.4); return { thing: p(P.T.g.position), cop: p(co), her: p(me) }; })()`);
    t.check(`🎥 the thing, his face and hers are all in the picture (${JSON.stringify(F)})`, Object.values(F).every(p => Math.abs(p[0]) < 0.97 && Math.abs(p[1]) < 0.97)); await t.shot("window-snack");
    await t.until(`/Now/.test(${word})`, "he looks", 6000); await t.tap(0);
    t.check("✋ while he looks: the right moment", await over() && await t.L(`window.__w.last.how`) === "good"); await out();
    t.check("…he lets her go for the rugelach; nothing left behind", await t.L(`window.__b[0].tactic`) === "snack" && !await t.L(`document.querySelectorAll(".law-moment").length`));
    await t.frames(30); await stop("tears"); await t.page.touchscreen.tap(300, 200);
    t.check("a finger anywhere while he's writing: the wrong moment", await over() && await t.L(`window.__w.last.how`) === "bad"); await out(); await t.frames(30);
    await stop("bribe"); t.check("💸 she does nothing: the $20 stays with her", await t.until(`!window.__w.on`, "the ticket's full", 16000) && await t.L(`window.__w.last.how`) === "kept"); await out();
    t.check("…and she came clean instead: he never saw a bribe", await t.L(`window.__b[0].tactic`) === "honest"); await t.frames(30);
    await stop("snack"); await g(`(L3.setState("playing"), true)`); await t.frames(4);
    t.check("cut off in the middle: all of it is gone", !await t.L(`!!window.__w.on || !!document.querySelector(".law-moment")`));
    // (a borrowed truck is a charge of its own: he doesn't ask. The hand out of ITS window is started by hand)
    await t.page.evaluate(() => window.__lulu3d.ctx.rides.debug.board("truck")); await t.frames(10); await g(`(ctx.law.stop({ reason: "SPEEDING" }))`);
    if (await t.until(`__lulu3d.state === "lawBust" && !!document.querySelector("#dialog.open")`, "he's at the truck's door", 30000)) {
      await t.L(`Promise.all([import("./js/features/law/window.js"), import("./js/features/law/bust.js")]).then(([w, b]) => (w.start("honest", b.cast.cop, { half: 1.2 }), true))`); await t.frames(50);
      t.check("🚚 out of a borrowed truck's window: it's past the truck's side", await g(`(() => { const p = window.__w.on.T.g.position, c = ctx.car; return window.__w.on.T.g.visible && (p.x - c.pos.x) * Math.cos(c.h) - (p.z - c.pos.z) * Math.sin(c.h) > 1.2; })()`));
    }
    await g(`(L3.setState("playing"), true)`); await t.frames(4);
  },
};
