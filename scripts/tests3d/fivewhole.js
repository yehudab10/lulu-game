// Story Mode, chapter 2 from Coney Island Avenue at two in the morning to the last picture, in one go, with nobody touching anything (features/fivemin/ch2.js): every scene follows the one before it, no line comes twice, and the chapter is written down as done.
// The scenes have their own tests (fivetown, fivepuddle, fivehome, fivetwo, fivepark); this one is about the seams between them. FIVE_FROM=<beat id> starts later.
module.exports = {
  name: "fivewhole", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin, X = "__lulu3d.ctx.five", from = process.env.FIVE_FROM || "townout"; await t.page.goto(origin + "/3d/storymode.html?test&storymode=1");
    if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
    const ids = await t.page.evaluate(async () => (await import("/3d/js/features/fivemin/ch2.js")).CH2.beats.map(b => b.id)), other = ["leibish", "fraidy2", "doorsoff"], want = ids.slice(ids.indexOf(from)).filter(b => !other.includes(b));       // (two doors, in the order she likes: by itself it is Fraidy's first; doorsoff is for somebody who walks past them both)
    await t.page.evaluate(f => { const F = __lulu3d.ctx.five; window.__beats = []; window.__beatWatch = setInterval(() => { const b = F.S.ch === 2 && F.S.beat; if (b && window.__beats[window.__beats.length - 1] !== b) window.__beats.push(b); }, 100); F.talk.log.length = 0; F.begin(2); F.play(f); }, from);
    for (const [k, id] of want.entries()) { if (!await t.until(`window.__beats.includes(${JSON.stringify(id)})`, `${id}: it comes by itself`, 420000)) return void t.check("where it stopped", false, JSON.stringify(await t.L(`[window.__beats, __lulu3d.state, ${X}.talk.log.slice(-4)]`))); await t.page.waitForTimeout(2500); await t.shot(`${k}-${id}`); }
    if (!await t.until(`${X}.S.done.includes(2)`, "the chapter is over, and written down", 240000)) return; await t.page.waitForTimeout(2500); await t.shot("z-after");
    const beats = await t.L("window.__beats"), log = await t.L(`${X}.talk.log`), often = ["goright", "goleft", "lonely", "newcar", "weheard"], l = log.filter(x => !often.includes(x));
    t.check("every scene once, in order", beats.join(" ") === want.join(" "), beats.join(" ")); t.check("no line twice", l.every((x, i) => l.indexOf(x) === i), l.filter((x, i) => l.indexOf(x) !== i).join(" ")); console.log("    lines:", log.join(" "));
  },
};
