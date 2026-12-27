// 🏀📱 THE SAME HOOP WITH A FINGER, phone upright (features/ball): the ✋ button picks up, held + let go shoots; the button says what it does, the meter and
// the hoop are in the picture, nothing lies over them. (`BALL_WIDE=1` = sideways)
const { G, QUERY, SAVES, hands } = require("../lib/ball.js"), { hostPage } = require("../lib/party3d.js"), WIDE = process.env.BALL_WIDE === "1";
module.exports = Object.assign({
  name: "balltouch", viewport: WIDE ? { width: 844, height: 390 } : { width: 390, height: 844 }, hasTouch: true, query: QUERY,
  async run(t) {
    const g = t.game, { U, put, lakewood, at } = hands(hostPage(t), k => t.key(k));
    if (!await lakewood() || !await at()) return;
    await t.L(`(window.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true })), document.body.classList.add("touch"), true)`);
    const btn = `[...document.querySelectorAll("#touch button")].find(b => /👉/.test(b.innerHTML))`, press = on => t.L(`(() => { const b = ${btn}; if (!b) return null; const w = b.querySelector("small"); b.dispatchEvent(new PointerEvent("${"${on}"}", { pointerType: "touch", pointerId: 7, bubbles: true, cancelable: true })); return w ? w.textContent : ""; })()`.replace("${on}", on ? "pointerdown" : "pointerup"));
    await put(1.4, 4.4, 1.4, 3.2); await t.frames(8); const w1 = await press(true); await t.frames(2); await press(false); await t.frames(4);
    t.check("the ✋ says BALL and picks it up", w1 === "BALL" && await g(`ctx.ball.holding`), String(w1)); await put(-1, 5); await t.frames(14); await t.shot("hold" + (WIDE ? "W" : ""));
    const w2 = await press(true); await U(`${G}.sh && ${G}.sh.t > 0.5`, "she goes up while the finger is down", 8000); await t.shot("up" + (WIDE ? "W" : ""));
    const pic = await g(`(() => { const V = ctx.camera.position.constructor, s = ${G}.site, h = new V(s.x, s.h, s.z).project(ctx.camera), m = ctx.scene.getObjectByName("BallMeter").position.clone().project(ctx.camera), b = document.querySelector("#touch button.has"), r = b && b.getBoundingClientRect(); return { h: [h.x, h.y], m: [m.x, m.y], word: b && b.querySelector("small").textContent }; })()`);
    t.check("the hoop and the meter are both in the picture, the button says LET GO", Math.abs(pic.h[0]) < 0.9 && Math.abs(pic.h[1]) < 0.9 && Math.abs(pic.m[0]) < 0.9 && Math.abs(pic.m[1]) < 0.9 && pic.word === "LET GO", JSON.stringify(pic));
    await press(false); await U(`${G}.sh && ${G}.sh.phase === "after"`, "let go: the ball leaves", 8000); const e = await g(`${G}.sh ? ${G}.sh.e : 9`); t.check(`the finger's own timing counts (${e.toFixed(2)}), word ${w2}`, w2 === "SHOOT" && Math.abs(e) < 3); await t.frames(10); await t.shot("after" + (WIDE ? "W" : ""));
  },
}, SAVES);
