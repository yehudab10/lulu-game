module.exports = {
  name: "zzbench", fast: "real", save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, g = c => t.game(c), F = "ctx.five", X = "__lulu3d.ctx.five", N = "window.__G.now()";
    await p.goto(origin + "/3d/storymode.html?test&storymode=1"); await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "page", 120000);
    await p.evaluate(async () => { window.__G = await import("/3d/js/features/fivemin/ringbench.js"); const V = window.__V = await import("/3d/js/features/fivemin/voice.js"); V.io.log = []; const ac = window.__ac = new AudioContext(), out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 1500))]); V.io.get = () => ({ ac, out });
      const R = window.__R = [], mk = ac.createBufferSource.bind(ac); ac.createBufferSource = () => { const s = mk(), r = { on: 0, end: 0, stop: 0 }; const st = s.start.bind(s), sp = s.stop.bind(s); s.start = (a, b) => { r.key = V.now(); r.on = ac.currentTime; r.len = s.buffer.duration; r.k = V.now(); R.push(r); st(a, b); }; s.stop = a => { r.stop = a; sp(a); }; s.addEventListener("ended", () => { r.end = ac.currentTime; }); return s; }; });
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`); await g(`(${F}.talk.log.length = 0, ${F}.begin(3), Object.assign(${F}.facts(), { came: "", alone: 0 }), ${F}.play("chain"))`);
    await t.until(`!!${N} && !!${N}.dance`, "she dances", 200000); const d0 = await p.evaluate(() => window.__ac.currentTime); await t.until(`!${N}.duo && ${N}.moves && ${N}.moves.length`, "dance done", 200000); const d1 = await p.evaluate(() => window.__ac.currentTime);
    await t.until(`${X}.talk.log.includes("cityhallplease") && ${X}.talk.idle()`, "end", 400000); await t.frames(20);
    const R = await p.evaluate(() => window.__R), log = await g(`${F}.talk.log`); let last = 0; console.log("dance", d0.toFixed(1), d1.toFixed(1), "said", log.join(" "));
    R.forEach((r, i) => { const n = R[i + 1]; console.log(String(r.on.toFixed(2)).padStart(7), String(r.len.toFixed(2)).padStart(5), "cut", r.stop && r.stop < r.on + r.len - 0.02 ? (r.on + r.len - r.stop).toFixed(2) : "-", "till next", n ? (n.on - r.on - r.len).toFixed(2) : "-"); });
    t.check("no line runs into the next", R.every((r, i) => !R[i + 1] || R[i + 1].on >= r.on + r.len), String(R.length)); t.check("no line is cut", R.every(r => !(r.stop && r.stop < r.on + r.len - 0.02)));
  },
};
