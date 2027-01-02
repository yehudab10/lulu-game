// Story Mode: HOW LONG IT TAKES, for somebody who presses the hand when it's there, and for somebody who never does anything. A stretch of a chapter is played in one piece, once each way; every scene's seconds are printed.
// What has to hold: both get to the end, by themselves; whoever does something is there sooner than whoever doesn't; and it takes no longer than `most` says (seconds, for the one who does).
// (name, { ch, from: the scene it begins with, until: the one it stops before (left out: to the end of the chapter), facts, most, ways: ["tap", "nothing", "gas"], every: seconds between two pictures, for whoever asks for them (--shots; not at night: on GitHub's machines a picture of the last scene takes ten seconds), wide })
//   tap: a finger on the hand, 0.8 s after it's there, and again every 2.5 s as long as it stays · gas: the pedal down in the scenes named in `drives`, else like tap · nothing: nothing
module.exports = (name, { ch, from, until = "", facts = {}, most = 0, ways = ["tap", "nothing"], drives = [], every = 0, wide = false }) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, hasTouch: true, viewport: wide ? { width: 844, height: 390 } : { width: 390, height: 844 },
  async run(t) {
    if (!process.argv.includes("--shots")) every = 0;
    const p = t.page, origin = new URL(p.url()).origin, X = "__lulu3d.ctx.five", errors0 = t.errors.length, sum = {};
    await p.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 170000)) return;
    await p.evaluate(() => { window.__pace = { hand: () => { const e = [...document.querySelectorAll(".prompt")].find(e => e.checkVisibility() && +getComputedStyle(e).opacity > 0.5), r = e && e.getBoundingClientRect(); return r && r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; } }; });
    for (const way of ways) {
      await t.game(`(ctx.five.open = ${ch}, ctx.five.talk.log.length = 0, ctx.five.begin(${ch}), ctx.five.S.done.splice(0, 99, ...Array.from({ length: ${ch - 1} }, (_, i) => i + 1)), Object.assign(ctx.five.facts(), ${JSON.stringify(facts)}), ctx.five.play("${from}"), 0)`);
      if (!await t.until(`${X}.S.beat === "${from}" && ${X}.S.t > 0.2`, `${way}: ${from} begins`, 240000)) return;
      const took = [], see = () => p.evaluate(() => { const f = __lulu3d.ctx.five; return { b: f.S.beat, t: f.S.t, ch: f.S.ch, done: f.S.done.slice(), hand: window.__pace.hand(), said: f.talk.log.length }; }); let q = await see(), beat = "", t0 = 0, there = null, mark = 0, down = false, n = 0;
      for (;;) {
        if (q.b !== beat || q.ch !== ch) { if (beat) took.push([beat, +(q.t - t0).toFixed(1)]); if (q.ch !== ch || q.b === until) break; beat = q.b; t0 = q.t; there = null; const g = way === "gas" && drives.includes(beat); if (g !== down) { down = g; await p.keyboard[g ? "down" : "up"]("KeyW"); } }
        if (every && q.t >= mark) { mark = q.t + every; await t.shot(`${way}-${String(n++).padStart(3, "0")}-${beat}-${(q.t - t0).toFixed(1).padStart(5, "0")}`); }
        const reach = way !== "nothing" && !down; if (reach && q.hand) { if (there === null) there = q.t; else if (q.t >= there + 0.8) { await p.touchscreen.tap(...q.hand); there = q.t + 1.7; } } else there = null;
        const next = Math.min(every ? mark : 1e9, there === null ? 1e9 : there + 0.8); if (!await t.until(`${X}.S.beat !== "${beat}" || ${X}.S.ch !== ${ch} || ${X}.S.t >= ${Math.min(next, q.t + 200)}${reach ? ` || ${there === null ? "!!" : "!"}__pace.hand()` : ""}`, `${way}: ${beat} goes on`, 400000, true)) return; q = await see();
        if (q.t - t0 > 600) return void t.check(`${way}: ${beat} comes to an end`, false, String(q.t - t0));
      }
      if (down) await p.keyboard.up("KeyW"); sum[way] = took.reduce((a, b) => a + b[1], 0); const said = await t.L(`${X}.talk.log.length`); console.log(`    ${way}: ${sum[way].toFixed(0)} s, ${said} lines · ${took.map(b => b.join(" ")).join(" · ")}`);
      await p.evaluate(() => import("/3d/js/core/ctx.js").then(m => { m.setState("title"); })); await t.frames(20);
    }
    if (sum.tap && sum.nothing) t.check("whoever does something is there sooner than whoever doesn't", sum.tap < sum.nothing, `${sum.tap.toFixed(1)} s, ${sum.nothing.toFixed(1)} s`); if (most) t.check(`no longer than ${most} s`, (sum.tap || sum.gas) <= most, String(sum.tap || sum.gas)); t.check("no errors", t.errors.length === errors0, t.errors.slice(errors0, errors0 + 3).join(" | "));
  },
});
