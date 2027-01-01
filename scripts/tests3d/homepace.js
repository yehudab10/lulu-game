// THE PACE OF CHAPTER 7 (docs/next/home/cold.md): every scene twice, once with somebody who taps the ✋ once a second, once with somebody who does nothing at all. It prints a line for each:
//   seconds with taps · seconds with nothing · how long somebody talks · taps · when the first ✋ comes · the longest stretch without one (with taps)
// What it asks: doing nothing must never be the quicker way through (it may take as long: a scene with a fixed length); and somebody who does nothing gets to the end all the same.
//   PACE_SCENE=edge,left: only those · PACE_HAND=1: only with taps
/** when it's really over, if `done` alone won't do (hometapshill.js has it the same way) */
const THERE = 'N.state === "there"', ROW = [["whosthat"], ["helps"], ["edge", "", 'N.beat === "end"'], ["roofs", "", THERE], ["supper", "", THERE], ["avenue", "", THERE], ["left", "", "N.over75"], ["coldsoup"], ["clear"], ["usingthis", "&go=1"], ["told"], ["kept"], ["lastpicture", "&ending=told"], ["lastpicture", "&ending=kept"], ["lastpicture", "&ending=nothing"]], MOST = 330;
module.exports = {
  name: "homepace", hasTouch: true, save2d: { totalCoins: 777 }, save3d: { settings: { quality: "low" } }, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, g = c => t.game(c), only = (process.env.PACE_SCENE || "").split(",").filter(Boolean);
    for (const [id, q = "", ends = "N.done || N.gone"] of ROW) {
      if (only.length && !only.includes(id)) continue; const got = {}, name = id + (id === "lastpicture" ? q.replace("&ending=", " ") : "");
      for (const hand of process.env.PACE_HAND ? [1] : [1, 0]) { await p.evaluate(() => { try { localStorage.removeItem("luluStoryLedger"); } catch (e) { /* (a page without storage) */ } });          // (7.9's last sentence comes once per save: both times have to be the first)
        await p.goto(`${origin}/3d/storymode.html?test&storymode=1&${id === "coldsoup" ? "try" : "athome"}=${id}${q}`); if (!await t.until(id === "coldsoup" ? "window.__lulu3d && !!__lulu3d.ctx.coldsoup && !!__lulu3d.ctx.coldsoup.now && __lulu3d.state === 'playing'" : "window.__lulu3d && ['athome', 'smHere'].includes(__lulu3d.state) && !!__lulu3d.ctx.athome.now && !!__lulu3d.ctx.athome.now.set", id + " opens", 170000)) continue; await t.until("(document.elementFromPoint(innerWidth / 2, innerHeight * 0.7) || {}).id === 'scene'", "the loading picture is gone", 60000);
        await g(`(async () => { const { speaking } = await import("/3d/js/features/fivemin/talk.js"), N = window.__N = (ctx.coldsoup && ctx.coldsoup.now) || ctx.athome.now, k = N.step ? "step" : N.tick ? "tick" : "update"; if (!N.o) N.o = {}; N.o.then = null; if (${ends !== "N.done || N.gone"}) N.end = null; { const u = N[k].bind(N); window.__talk = 0; window.__u = (d, P) => { u(d, P); if (speaking()) window.__talk += d; }; } N[k] = () => { }; window.__sign = () => { const e = [...document.querySelectorAll(".prompt, .ah-sign")].find(e => e.checkVisibility({ opacityProperty: true })), r = e && e.getBoundingClientRect(); return r && r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; }; return 1; })()`);
        let secs = 0, over = false, taps = 0, first = null, gap = 0, long = [0, 0]; for (; secs < MOST && !over; secs++) { const s = await g("window.__sign()"); if (s) { if (first == null) first = secs; gap = 0; if (hand) { await p.touchscreen.tap(...s); taps++; } } else if (++gap > long[0]) long = [gap, secs]; over = await g(`(async () => { const N = window.__N; for (let i = 0; i < 30; i++) { if (${ends}) return true; window.__u(1 / 30, {}); for (let k = 0; k < 6; k++) await 0; } return !!(${ends}); })()`); }
        got[hand] = { secs, over, taps, first, long, talk: Math.round(await g("window.__talk")) };
      }
      const a = got[1], b = got[0]; if (!a) continue; console.log(`    PACE ${name}: with taps ${a.secs} s${b ? `, with nothing ${b.secs} s` : ""}, somebody talks for ${a.talk} s, ${a.taps} taps, first sign ${a.first == null ? "never" : a.first + " s"}, longest without one ${a.long[0]} s (till ${a.long[1]})`);
      t.check(`${name}: it's over, with taps${b ? " and with nothing" : ""}`, a.over && (!b || b.over), JSON.stringify(got)); if (b) t.check(`${name}: doing nothing isn't the quicker way`, b.secs >= a.secs - 1, `${b.secs} s with nothing, ${a.secs} s with taps`);
    }
  },
};
