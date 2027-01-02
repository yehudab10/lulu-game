// NOBODY IS EVER LEFT IN THE BLACK (core/curtain.js): what can happen to her while a scene is being built and got ready behind it. Real time, the curtain the way a player has it, LOW, upright.
// `(name, scenes)`: for each scene ([chapter, beat]), and for each moment of the black (still: it's being built · work: it's being sent to the graphics card):
//   pause      she pauses, and goes on again a little later
//   title      back to Story Mode's first page, and from there in again
//   away       the tab goes into the background: no frames any more, only timers; then she comes back
//   lost       the graphics card is taken away, and comes back 0.9 s later
//   next       on to another scene at once, and to a third one
// Each time: the black goes, the game isn't held, there's something in the picture, no error.
const { open, begin, UP, LOOK, veil, X } = require("./dark.js");
/** In the page: does it the moment the curtain is at `what` (looked at between any two tasks, whatever the frames do). */
const ARM = ([what, how]) => {
  const c = new MessageChannel(), t0 = Date.now(); window.__did = ""; const ctx = __lulu3d.ctx;
  const act = { pause: () => document.getElementById("pauseBtn").click(), title: () => { document.getElementById("pauseBtn").click(); const b = document.querySelector('.pause-menu [data-pi="title"]'); window.__menu = !!b; if (b) b.click(); else __lulu3d.setState("title"); }, next: () => window.__next(),
    away: () => { const q = window.__q = [], raf = window.__raf = window.requestAnimationFrame; window.requestAnimationFrame = f => (q.push(f), q.length); Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); document.dispatchEvent(new Event("visibilitychange")); },
    lost: () => { const x = window.__lose = window.__lose || ctx.renderer.getContext().getExtension("WEBGL_lose_context"); x.loseContext(); setTimeout(() => x.restoreContext(), 900); } }[how];
  c.port1.onmessage = () => { if (__cu.doing() === what) { window.__did = what; act(); return; } if (Date.now() - t0 < 60000) c.port2.postMessage(0); }; c.port2.postMessage(0);
};
const BACK = () => { const q = window.__q; window.requestAnimationFrame = window.__raf; delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event("visibilitychange")); for (const f of q.splice(0)) requestAnimationFrame(f); };
module.exports = (name, scenes, ways = ["pause", "title", "away", "lost", "next"]) => ({
  name, fast: false, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page; if (!await open(t)) return;
    const say = () => t.L(`JSON.stringify([__lulu3d.state, ${X}.S.beat, ${veil}, __cu.doing(), !!__lulu3d.ctx.hold, __lulu3d.ctx.paused])`);
    const resume = () => t.L(`(document.querySelector(".pause-menu .pm-main button") || { click() {} }).click()`);
    for (const [ch, id, other] of scenes) for (const what of ["still", "work"]) for (const how of ways) {
      const w = `${ch}:${id}, ${how} (${what})`, e0 = t.errors.length, t0 = Date.now();
      await p.evaluate(([a, b]) => { window.__next = () => { const five = __lulu3d.ctx.five; window.__black = false; five.play(a); setTimeout(() => five.play(b), 150); }; }, [other, id]);
      await p.evaluate(ARM, [what, how]); await t.game(begin(ch, id)); if (!await t.until(`window.__did`, `${w}: it happens`, 60000)) { console.log("    " + await say()); continue; }
      if (how === "pause") { await p.waitForTimeout(1500); if (await t.L("__lulu3d.ctx.paused")) { t.check(`${w}: the menu is there`, await t.L(`!!document.querySelector(".pause-menu .pm-main button")`)); await resume(); } else console.log(`    ${w}: there's no pausing there yet`); }
      if (how === "title") { t.check(`${w}: the first page is there, nothing black over it, and nothing held`, await t.until(`__lulu3d.state === "title" && ${veil} < 0.02 && !__lulu3d.ctx.hold && ["", "armed"].includes(__cu.doing())`, `${w}: the first page`, 30000), await say()); await p.waitForTimeout(1200); await t.game(begin(ch, id)); }
      if (how === "away") { await p.waitForTimeout(3000); const b = await t.L("[__cu.doing(), !!__lulu3d.ctx.hold]"); t.check(`${w}: with nothing but timers it's done, too`, !b[1], String(b)); await p.evaluate(BACK); await p.waitForTimeout(400); await resume(); }
      /* (up for good: between two scenes that follow on each other at once the black may be off for a moment, and that isn't it yet) */
      let up = false, lum = [0, 0], on = []; for (let n = 0; n < 4; n++) { up = await t.until(`${UP} && !__lulu3d.ctx.paused && ${X}.S.beat === "${id}"`, `${w}: comes up out of the black`, 90000); if (!up) break; await p.waitForTimeout(1000); on = await t.L(`[${X}.S.beat, ${veil}]`); if (on[1] < 0.02) { lum = await t.game(LOOK); break; } } if (!up) console.log("    " + await say());
      t.check(`${w}: there's something in the picture, and no error`, up && on[1] < 0.02 && lum[0] >= 2 && lum[1] >= 3 && t.errors.length === e0, `${lum} ${on} ${t.errors.slice(e0, e0 + 3).join(" | ").slice(0, 400)}`);
      console.log(`    HARD ${w}: ${Date.now() - t0} ms · light ${lum[0]}, ${lum[1]} % of it · ${on[0]}`); if (!up && !await open(t)) return;
    }
  },
});
