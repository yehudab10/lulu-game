// 💰 ci/earn × 🧘 calm (the coordinator, 2026-11-29: "make sure calm passes in BOTH towns on foot and driving with earn
// on"). The earnplay bot drives a minute and walks a minute in Lakewood and in Midwood — first with features/earn off, then
// on, taking EVERY opportunity (the noisiest a player can make it) — and calm's own sampler (scripts/tests3d/calm.js)
// counts the pop-ups a minute. Limits: calm's (on foot 12; driving 15 — ci/calmdrive).
const fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "calm.js"), "utf8");
const SAMPLER = eval(SRC.match(/const SAMPLER = (`[\s\S]*?\n\}\)\(\)`);/)[1]);
const { install } = require("./earnplay.js");
const LIMIT = { drive: 15, walk: 12 };     // (ci/calmdrive: driving was 10–23 a minute → 5 in Midwood, 14 for the bot's Lakewood minute — mostly out on the highway with every earn job taken; held just above)
// earn's OWN pop-ups (its toasts / its bubbles): firsts, a shift, a delivery, a ride, a lost thing, the crew, the paper, valet
const EARN_RE = /First time here|^⭐ Your first|Ima's whole list, for the first|HELP WANTED|^🙋|^👛|^🔑|^📰|^📦 Deliver|^🔧 A hand|^(🍕|🛒|📮|🥖|👗|🏘️) |Pie delivered|Box in|Flyer in|Challah delivered/;
module.exports = {
  name: "earncalm",
  viewport: { width: 960, height: 540 },
  query: "&enable=all",
  save2d: { totalCoins: 800, cruiseUnlocked: true, footRunsPlayed: 3, runs3d: 6 },
  async run(t) {
    const g = c => t.game(c);
    await t.until(`__lulu3d.state === "title"`, "title", 120000);
    await t.L(SAMPLER);
    await t.L(`(${install.toString()})()`);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing"`, "a run", 60000);
    const out = {};
    for (const town of ["lakewood", "midwood"]) for (const when of ["before", "after"]) {
      await t.L(`window.__bot.reset(${JSON.stringify({ who: "calm", when, take: { rider: 1, lost: 1, board: 1, crew: 1, shop: 0 }, shifts: 3, follow: 1 })})`);
      await g(`(ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), ctx.town.active && ctx.town.leave("quiet"), true)`);
      await g(`ctx.town.load("${town}")`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("${town}")`, `${town} loads`, 120000)) continue;
      await g(`(ctx.banter.autopilot = null, ctx.town.enter({ town: "${town}", speed: 0 }), ctx.G.invT = 1e9, ctx.law && ctx.law.hold && ctx.law.hold(1e9), true)`);
      await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${town}" && !__lulu3d.ctx.town.transitioning`, `in ${town}`, 60000);
      for (const mode of ["drive", "walk"]) {
        await t.L(`(window.__bot.go("${mode}", {}), window.__bot.mode = "${mode}", true)`);
        await t.frames(240);          // (settle: the last town's / the mode switch's banners are gone before the minute starts)
        await t.L(`window.__calmStart()`);
        const t0 = await t.L(`window.__bot.t`);
        await t.until(`window.__bot.t >= ${t0 + 60} || !!window.__bot.err`, `${town} ${when} ${mode}`, 400000);
        const r = await t.L(`window.__calmStop()`);
        const b = await t.L(`({ seen: window.__bot.seen, did: window.__bot.did, coins: window.__bot.coins })`);
        r.earnOwn = r.events.filter(e => EARN_RE.test(e.text)).length * 60 / Math.max(1, r.secs);
        out[`${town}:${when}:${mode}`] = r;
        console.log(`   EARNCALM ${town} ${mode} earn ${when === "after" ? "ON " : "OFF"}: ${r.perMin}/min ${JSON.stringify(r.by)} · met ${JSON.stringify(b.seen)} · \n     ${r.events.map(e => `${e.t}s ${e.kind}: ${e.text.slice(0, 60)}${e.src ? `   [${e.src}]` : ""}`).join("\n     ")}`);
      }
    }
    for (const town of ["lakewood", "midwood"]) for (const mode of ["drive", "walk"]) {
      const on = out[`${town}:after:${mode}`], off = out[`${town}:before:${mode}`];
      if (!on) continue;
      t.check(`${town}, ${mode === "drive" ? "driving" : "on foot"}, earn ON: ≤ ${LIMIT[mode]} pop-ups a minute (${on.perMin}; earn off: ${off ? off.perMin : "?"})`, on.perMin <= LIMIT[mode], JSON.stringify(on.by));
      t.check(`${town}, ${mode}: pop-ups never cover more than a fifth of the screen (${on.coverMax} %)`, on.coverMax <= 20);
      t.check(`${town}, ${mode === "drive" ? "driving" : "on foot"}: earn's OWN pop-ups ≤ 2 a minute (${on.earnOwn.toFixed(1)})`, on.earnOwn <= 2, on.events.filter(e => EARN_RE.test(e.text)).map(e => e.text).join(" | "));
    }
  },
};
