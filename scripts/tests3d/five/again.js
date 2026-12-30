// Story Mode, chapter 3, 4 with ch = 4, 5 with ch = 5 (features/fivemin/ch3.js, ch4.js, ch5.js): the page goes away in the middle of a scene, and comes back. "Go on" on the first page: the same scene again, from its beginning, and what was written down before it (whether she came along, whether she drove past, the cake, what was running) is still there.
// ("five" goes on at the second she left it: the pigeon comes at 21, so the page goes away before that.)
// In shares (fiveagain1.js …): each names its scenes as [beat, facts, how many seconds in].
const SEE = require("./witness.js");
module.exports = (name, list, ch = 3) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin, X = "__lulu3d.ctx.five", g = c => t.game(c), only = (process.env.FIVE || "").split(",").filter(Boolean), last = "__see.log[__see.log.length - 1]";
    const page = async what => { await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, what, 120000)) return false; await t.page.evaluate(SEE); return true; };
    if (!await page("the story's page")) return;
    for (const [b, f0, sec] of list) { const f = f0.wrote ? { ...f0, wrote: await require("./ink5.js")(t) } : f0;
      if (only.length && !only.includes(b)) continue; const what = b + (f.came ? ", with her" : ""), n = await t.L("__see.log.length");
      await g(`(ctx.five.open = ${ch}, ctx.five.talk.log.length = 0, ctx.five.begin(${ch}), Object.assign(ctx.five.facts(), ${JSON.stringify(f)}), ctx.five.play("${b}"), 0)`); if (!await t.until(`__see.log.length > ${n} && ${last}.id === "${b}" && ${X}.S.t - ${last}.t > ${sec}`, what + ": in the middle of it", 120000)) return;
      const was = JSON.parse(await t.L(`JSON.stringify({ first: ${last}.first, facts: ${X}.facts(), beat: ${X}.S.beat })`)); await t.frames(30); if (!await page(what + ": gone, and back")) return;
      t.check(what + ": the first page says Go on", await t.L(`[...document.querySelectorAll("#screenCard button")].some(b => /^go on$/i.test(b.textContent.trim()))`)); await t.click(/go on/i); if (!await t.until(`${last} && ${last}.first`, what + ": it goes on", 120000)) return;
      const now = JSON.parse(await t.L(`JSON.stringify({ first: ${last}.first, facts: ${X}.facts(), id: ${last}.id, ch: ${X}.S.ch, lines: ${X}.talk.log.length })`)); t.check(what + ": the same scene again", now.ch === ch && now.id === b && was.beat === b, `${now.ch} ${now.id}, was ${was.beat}`);
      const lost = Object.keys(f).filter(k => JSON.stringify(now.facts[k]) !== JSON.stringify(f[k])); t.check(what + ": what was written down is still there", !lost.length, lost.map(k => `${k}: ${now.facts[k]}, not ${f[k]}`).join(", ") + " " + JSON.stringify(now.facts));
      const d = require("./third.js").differ(now.first, was.first, b); t.check(what + ": and it looks and sounds the same", !d.length, d.join(" · "));
    }
  },
});
