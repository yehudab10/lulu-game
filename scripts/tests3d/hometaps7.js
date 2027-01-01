// SOMEBODY WHO ONLY EVER TAPS THE ✋ (nobody-stuck.md), in chapter 7: the same as hometaps.js (chapter 5), at 390 x 844, once a second on the sign and never anything else.
//   Two taps one after the other, and in the picture nothing has moved in between: that mustn't happen. The sign's always inside the picture. And every scene's over in good time.
//   A line for each scene: [what's after athome=, seconds a tapper may take, "&more=…"].  TAPS_SCENE=usingthis: only that one.
// (7.6 plays out in the town: it's ctx.coldsoup there, and the picture's the game's own. 7.3 to 7.5 are in hometapshill.js.)
const ROW = [["coldsoup", 230], ["usingthis", 170, "&go=1"], ["told", 260]];
module.exports = {
  name: "hometaps7", hasTouch: true, save2d: { totalCoins: 777 }, save3d: { settings: { quality: "low" } }, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, J = JSON.stringify, g = c => t.game(c), only = process.env.TAPS_SCENE;
    for (const [id, most, q = ""] of ROW) {
      if (only && only !== id) continue; await p.goto(`${origin}/3d/storymode.html?test&storymode=1&${id === "coldsoup" ? "try" : "athome"}=${id}${q}`); if (!await t.until(id === "coldsoup" ? "window.__lulu3d && !!__lulu3d.ctx.coldsoup && !!__lulu3d.ctx.coldsoup.now && __lulu3d.state === 'playing'" : "window.__lulu3d && ['athome', 'smHere'].includes(__lulu3d.state) && !!__lulu3d.ctx.athome.now && !!__lulu3d.ctx.athome.now.set", id + " opens", 170000)) continue; await t.until("(document.elementFromPoint(innerWidth / 2, innerHeight * 0.7) || {}).id === 'scene'", "the loading picture is gone", 60000);
      // the page's own frames stand still; `look`: what's round the sign, 24 x 24 dots
      await g(`(() => { const N = window.__N = (ctx.coldsoup && ctx.coldsoup.now) || ctx.athome.now, k = N.step ? "step" : N.tick ? "tick" : "update"; if (!N.o) N.o = {}; N.o.then = null; window.__u = N[k].bind(N); N[k] = () => { }; const c = document.createElement("canvas"); c.width = c.height = 24; const x = c.getContext("2d", { willReadFrequently: true });
        window.__sign = () => { const e = [...document.querySelectorAll(".prompt")].find(e => e.checkVisibility()), r = e && e.getBoundingClientRect(); return r && r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; };
        window.__look = (u, v) => { ctx.drawPicture(N.set ? N.set.scene : ctx.scene, N.set ? N.set.camera : ctx.camera); const s = document.getElementById("scene"), k = s.width / innerWidth, m = 80; x.fillStyle = "#000"; x.fillRect(0, 0, 24, 24); x.drawImage(s, (u - m) * k, (v - m) * k, 2 * m * k, 2 * m * k, 0, 0, 24, 24); return [...x.getImageData(0, 0, 24, 24).data]; }; return 1; })()`);
      const run = secs => g(`(async () => { const N = window.__N; for (let i = 0; i < ${Math.round(secs * 30)}; i++) { if (N.done || N.gone) return true; window.__u(1 / 30, {}); for (let k = 0; k < 6; k++) await 0; } return !!(N.done || N.gone); })()`);
      let secs = 0, over = false, was = null, still = 0, taps = 0; const bad = [], away = []; for (; secs < most + 60 && !over; secs++) {
        const s = await g("window.__sign()"); if (s) { const now = await g(`window.__look(${s[0]}, ${s[1]})`), diff = was ? now.reduce((a, v, i) => a + Math.abs(v - was.now[i]), 0) / (now.length * 0.75) : 99; if (was && Math.hypot(s[0] - was.s[0], s[1] - was.s[1]) < 12 && diff < 5) still++; else still = 0; if (still >= 2) bad.push([secs, s.map(Math.round), +diff.toFixed(1)]); if (bad.length === 1 && still >= 2) await t.shot(id + "-dead"); if (s[0] < 12 || s[0] > 378 || s[1] < 12 || s[1] > 832) away.push([secs, s.map(Math.round)]); was = { s, now }; await p.touchscreen.tap(...s); taps++; } else { was = null; still = 0; } over = await run(1); }
      console.log(`    ${id}: ${secs} s, ${taps} taps`); t.check(`${id}: no two taps one after the other without something having moved in the picture`, !bad.length, J(bad.slice(0, 8))); t.check(`${id}: the sign's always in the picture`, !away.length, J(away)); t.check(`${id}: whoever only taps gets through in ${most} s`, over && secs <= most, J([secs, over])); await t.shot(id);
    }
  },
};
