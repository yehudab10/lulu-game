// Story Mode, chapter 2, the scenes indoors and at doors: 2.2 (features/fivemin/kitchen.js). With a controller, with a thumb, and somebody who does nothing at all. `FIVE=pad|touch|idle` runs one part.
// (The scene is put in by hand as long as chapter 2 itself, ch2.js, doesn't name it.)
module.exports = {
  name: "fivetwo", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const only = process.env.FIVE || "", want = k => !only || only.split(",").includes(k), origin = new URL(t.page.url()).origin, F = "ctx.five", X = "__lulu3d.ctx.five", g = c => t.game(c), N = "window.__K.kitchen.st", said = id => `${X}.talk.log.includes("${id}")`;
    await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
    await t.page.evaluate(async () => { const b = "/3d/js/features/fivemin/", k = await import(b + "kitchen.js"), s = await import(b + "stage.js"), c = await import(b + "ch1.js"); if (!s.SETS.kitchen) { Object.assign(s.COND, k.COND); Object.assign(s.ACT, k.ACT); s.SETS.kitchen = k; c.CH1.beats.push(k.BEAT); } window.__K = k; });
    /** The hand presses when there's something to press, as long as it's there. */
    await t.L(`(() => { const H = window.__hand = { how: "none", small: 99, miss: 0, out: 0, n: 0 }, P = window.__pad; let on = false, btn = null; const ev = n => btn.dispatchEvent(new PointerEvent(n, { bubbles: true, cancelable: true, pointerType: "touch", pointerId: 9, clientX: btn.getBoundingClientRect().left + 6, clientY: btn.getBoundingClientRect().top + 6 }));
      const loop = () => { requestAnimationFrame(loop); const N = ${N}, w = !!(N && N.near && N.t % 1 < 0.3 && H.how !== "none"); if (w === on) return; if (H.how === "pad" || (!w && !btn)) { on = w; __btn(0, w ? 1 : 0); if (w) H.n++; return; } if (w) { btn = document.getElementById("tx_smSoup"); if (!btn || !btn.checkVisibility()) { btn = null; H.miss++; return; } const r = btn.getBoundingClientRect(); H.small = Math.min(H.small, r.width, r.height); if (r.left < 0 || r.right > innerWidth || r.bottom > innerHeight) H.out = 1; ev("pointerdown"); H.n++; } else { ev("pointerup"); btn = null; } on = w; }; loop(); return 0; })()`);
    const play = async (who, how) => {
      await t.L(`(window.__pads = window.__pads || navigator.getGamepads(), navigator.getGamepads = () => ${how === "touch" ? "[null, null, null, null]" : "window.__pads"}, ${how === "touch" ? 'window.dispatchEvent(new Event("touchstart")),' : ""} Object.assign(window.__hand, { how: ${JSON.stringify(how)}, small: 99, miss: 0, out: 0, n: 0 }), 0)`);
      await g(`(${F}.talk.log.length = 0, ${F}.begin(1), ${F}.play("ima"))`); if (!await t.until(`__lulu3d.state === "smKitchen"`, who + ": the kitchen", 60000)) return;
      await t.until(`${N} && ${N}.t > 2`, who + ": inside the door", 20000); await t.shot(how + "1-door"); if (!await t.until(said("wasresting"), who + ": Ima is awake", 40000)) return; await t.until(said("thisis"), who + ": the guest", 20000); await t.shot(how + "2-guest");
      if (!await t.until(said("waitsup"), who + ": at the table", 90000)) return; if (how === "none") t.check(who + ": Ima puts the bowls down anyway", await t.L(`${said("getcold")} ? 1 : 0`) === 1); else t.check(who + ": nobody has to be told to sit", await t.L(`${said("getcold")} ? 1 : 0`) === 0);
      await t.until(`${N} && ${N}.n === 2 && ${N}.eat > 0.4`, who + ": soup", 60000); await t.shot(how + "3-soup"); await t.until(`${N} && ${N}.n === 3`, who + ": three spoons", 30000); if (!await t.until(`!${N} || ${N}.gone`, who + ": and it goes dark", 20000)) return;
      const l = await g(`${F}.talk.log`), twice = l.filter((x, k) => l.indexOf(x) !== k); t.check(who + ": no line twice", !twice.length, l.join(" ")); const h = await t.L("window.__hand"); if (how === "touch") t.check(who + ": the ✋ is there whenever it's wanted, and big enough", h.n >= 5 && !h.out && h.small >= 44, JSON.stringify(h)); await t.L("(__btn(0, 0), 0)");
    };
    if (want("pad")) await play("controller", "pad"); if (want("touch")) await play("thumb", "touch"); if (want("idle")) await play("does nothing", "none");
  },
};
