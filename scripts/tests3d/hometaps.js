// SOMEBODY WHO ONLY EVER TAPS THE ✋ (nobody-stuck.md), at 390 x 844, in every scene of season 2's chapter 5: once a second on the sign, wherever it is, and never anything else.
//   Two taps one after the other, and in the picture nothing has moved in between: that mustn't happen anywhere. (Moved: the sign is somewhere else or gone, or what's under and round it looks different.) And every scene's over in good time.
//   But one, and that one's meant: the small pot at the end of 5.11. She taps it with her nail, and nothing happens (downthehall.md).
//   A tap that takes hold of something and one that lets it go again on the same spot are two such taps: that's how 5.3, 5.4 and 5.11 were found.
// (5.1 is a place in the town and has one ✋: homecake taps it.)  TAPS_SCENE=nine: only that one.
const ROW = [["yoursfirst", 80], ["nine", 120, "&board=1"], ["below", 125], ["shoes", 125], ["lastbutton", 80], ["small", 220], ["fullroom", 420, "&pic=all"]];
module.exports = {
  name: "hometaps", hasTouch: true, save2d: { totalCoins: 777 }, save3d: { settings: { quality: "low" } }, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, J = JSON.stringify, g = c => t.game(c), only = process.env.TAPS_SCENE;
    for (const [id, most, q = ""] of ROW) {
      if (only && only !== id) continue; await p.goto(`${origin}/3d/storymode.html?test&storymode=1&athome=${id}${q}`); if (!await t.until("window.__lulu3d && ['athome', 'smHere'].includes(__lulu3d.state) && !!__lulu3d.ctx.athome.now && !!__lulu3d.ctx.athome.now.set", id + " opens", 170000)) continue; await t.until("(document.elementFromPoint(innerWidth / 2, innerHeight * 0.7) || {}).id === 'scene'", "the loading picture is gone", 60000);
      // the page's own frames stand still; `look`: what's round the sign, 24 x 24 dots
      await g(`(async () => { const TH = await import("/3d/js/features/fivemin/thumbs.js"), N = window.__N = ctx.athome.now, k = N.step ? "step" : "update"; N.o.then = null; window.__u = N[k].bind(N); N[k] = () => { if (__lulu3d.state === "smHere") TH.stick(N.free ? "on" : N.thumb || "off"); /* (as walkin.js says it every frame: left out, the stick lay over every sign at the lower left, and the taps went to it) */ }; const c = document.createElement("canvas"); c.width = c.height = 24; const x = c.getContext("2d", { willReadFrequently: true });
        window.__sign = () => { const e = [...document.querySelectorAll(".prompt")].find(e => e.checkVisibility()), r = e && e.getBoundingClientRect(); return r && r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; };
        window.__look = (u, v) => { ctx.drawPicture(N.set.scene, N.set.camera); const s = document.getElementById("scene"), k = s.width / innerWidth, m = 80; x.fillStyle = "#000"; x.fillRect(0, 0, 24, 24); x.drawImage(s, (u - m) * k, (v - m) * k, 2 * m * k, 2 * m * k, 0, 0, 24, 24); return [...x.getImageData(0, 0, 24, 24).data]; }; return 1; })()`);
      const run = secs => g(`(async () => { const N = window.__N; for (let i = 0; i < ${Math.round(secs * 30)}; i++) { if (N.done || N.over || N.over11 || N.gone) return true; window.__u(1 / 30, {}); for (let k = 0; k < 6; k++) await 0; } return !!(N.done || N.over || N.over11 || N.gone); })()`);
      let secs = 0, over = false, was = null, still = 0, taps = 0; const bad = [], away = []; for (; secs < most + 60 && !over; secs++) {
        const s = await g("window.__sign()"); if (s) { const now = await g(`window.__look(${s[0]}, ${s[1]})`), diff = was ? now.reduce((a, v, i) => a + Math.abs(v - was.now[i]), 0) / (now.length * 0.75) : 99; if (was && Math.hypot(s[0] - was.s[0], s[1] - was.s[1]) < 12 && diff < 5) still++; else still = 0; if (still >= 2 && !await g("!!(window.__N.P11 && window.__N.P11.D.tries)")) bad.push([secs, s.map(Math.round), +diff.toFixed(1)]); if (bad.length === 1 && still >= 2) await t.shot(id + "-dead"); if (s[0] < 12 || s[0] > 378 || s[1] < 12 || s[1] > 832) away.push([secs, s.map(Math.round)]); was = { s, now }; await p.touchscreen.tap(...s); taps++; } else { was = null; still = 0; } over = await run(1); }
      console.log(`    ${id}: ${secs} s, ${taps} taps`); t.check(`${id}: no two taps one after the other without something having moved in the picture`, !bad.length, J(bad.slice(0, 8))); t.check(`${id}: the sign's always in the picture`, !away.length, J(away)); t.check(`${id}: whoever only taps gets through in ${most} s`, over && secs <= most, J([secs, over])); await t.shot(id);
    }
  },
};
