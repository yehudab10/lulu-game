// ONE THING, ONE TAP (3d/js/features/athome/walkin.js › ONE): where one ✋ is offered, a short tap anywhere in the lower two thirds of the picture is a press on it.
//   Not: the upper third, a finger that goes somewhere, a thumb that rests. Where there's a choice the spot counts: another button in the elevator lights up, and that's all, the first time.
module.exports = {
  name: "homeonetap", hasTouch: true, save3d: { settings: { quality: "low" } }, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, A = "ctx.athome.now", cdp = await p.context().newCDPSession(p), touch = (type, L = []) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: L.map(([x, y], i) => ({ x, y, id: i + 1 })) });
    const open = async (id, q = "") => { await p.goto(`${origin}/3d/storymode.html?test&storymode=1&athome=${id}${q}`); return await t.until(`window.__lulu3d && __lulu3d.state === "smHere" && !!(__lulu3d.ctx.athome.now || {}).set`, id + " opens", 170000) && await t.until("(document.elementFromPoint(innerWidth / 2, innerHeight * 0.7) || {}).id === 'scene'", "the loading picture is gone", 60000); };
    // it asks, and then it waits for us for as long as we like (`Z` stands still)
    const asks = async () => { if (!await t.until(`!!__lulu3d.${A}.asks`, "it asks", 90000)) return false; await t.game(`(() => { const N = ${A}, k = N.Z.tick; window.__q = N.asks; if (!N.Z.held_) { N.Z.held_ = k; N.Z.tick = () => { }; } })()`); return true; }, hit = () => p.evaluate("!!window.__q.hit"), goes = () => t.game(`(() => { const Z = ${A}.Z; Z.tick = Z.held_; Z.held_ = null; window.__q = null; })()`);
    const tap = async (x, y) => { await touch("touchStart", [[x, y]]); await touch("touchEnd"); await t.frames(3); };
    for (const [w, h] of [[390, 844], [844, 390], [320, 640]]) {
      const n = `${w} x ${h}`; await p.setViewportSize({ width: w, height: h }); if (!await open("thursday") || !await asks()) return;
      await tap(w * 0.1, h * 0.25); t.check(`${n}: a tap in the upper third, beside the sign: nothing`, !await hit());
      await touch("touchStart", [[w * 0.2, h * 0.8]]); for (let k = 1; k < 5; k++) await touch("touchMove", [[w * 0.2 + k * 12, h * 0.8]]); await touch("touchEnd"); await t.frames(3); t.check(`${n}: a finger that goes somewhere: nothing`, !await hit());
      await touch("touchStart", [[w * 0.2, h * 0.8]]); await p.waitForTimeout(700); await touch("touchEnd"); await t.frames(3); t.check(`${n}: a thumb that rests: nothing`, !await hit());
      await tap(w * 0.12, h * 0.9); t.check(`${n}: a tap down in the corner, far from the sign: that's it`, await hit());
      if (w === 390) { await goes(); await t.until(`(${A.replace("ctx", "__lulu3d.ctx")} || {}).goes === true`, "and she goes", 30000); }
    }
    // the elevator: another button is another button
    await p.setViewportSize({ width: 390, height: 844 }); if (!await open("lift") || !await asks()) return;
    const at = await t.game(`(() => { const N = ${A}, R = N.ride, c = N.set.camera, T = c.position.constructor, el = document.getElementById("scene"), r = el.getBoundingClientRect(), m = R.buttons; window.__lit = []; const l = m.light.bind(m); m.light = i => { window.__lit.push(i); l(i); }; const v = R.at.clone().project(c); return [(v.x + 1) / 2 * r.width + r.left, (1 - v.y) / 2 * r.height + r.top]; })()`), lit = () => p.evaluate("window.__lit.length");
    let b = null; for (let y = 0.36; y < 0.9 && !b; y += 0.03) for (let x = 0.3; x < 0.75 && !b; x += 0.05) { const X = x * 390, Y = y * 844; if (Math.hypot(X - at[0], Y - at[1]) < 90) continue; await tap(X, Y); if (await lit()) b = [X, Y]; else if (await hit()) { await t.game("(() => { window.__q.hit = false; })()"); } }
    t.check("there's another button, it lights up, and that's all", !!b && !await hit(), JSON.stringify([b, at])); if (b) { await tap(...b); t.check("the second time: it lights up, and she presses the one that leads on", await lit() === 2 && await hit(), String(await lit())); }
  },
};
