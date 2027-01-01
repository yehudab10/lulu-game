// Story Mode, chapter 2 from Coney Island Avenue at two in the morning to the last picture, with nobody touching anything (features/fivemin/ch2.js): every scene follows the one before it, no line comes twice, and the chapter is written down as done.
// The scenes have their own tests (fivetown, fivepuddle, fivehome, fivetwo, fivepark); this one is about the seams between them. Three machines play it: fivewhole.js up to the scene where fivewhole2.js begins, that one up to fivewhole3.js (the seams are played, too).
// A line of another share is a line said twice as well: those are read out of the script. FIVE_FROM=<beat id> starts somewhere else, FIVE_TO=<beat id> stops there.
module.exports = (name, first, last) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin, X = "__lulu3d.ctx.five", from = process.env.FIVE_FROM || first, to = process.env.FIVE_TO || last || ""; await t.page.goto(origin + "/3d/storymode.html?test&storymode=1");
    if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
    /** Every beat, and the lines written in its steps. */
    const beatsOf = await t.page.evaluate(async () => { const { CH2 } = await import("/3d/js/features/fivemin/ch2.js"), { SAY } = await import("/3d/js/features/fivemin/lines.js"), dig = s => (typeof s === "string" ? (SAY[s] ? [s] : []) : Array.isArray(s) ? s.flatMap(dig) : []); return CH2.beats.map(b => ({ id: b.id, lines: dig(b.steps) })); });
    const ids = beatsOf.map(b => b.id), other = ["leibish", "fraidy2", "doorsoff"], a = ids.indexOf(from), z = to ? ids.indexOf(to) : ids.length - 1, want = ids.slice(a, z + 1).filter(b => !other.includes(b));       // (two doors, in the order she likes: by itself it is Fraidy's first; doorsoff is for somebody who walks past them both)
    if (!t.check("the script can be read: every scene has lines", a >= 0 && z > a && beatsOf.filter(b => b.lines.length).length > 6, ids.join(" "))) return;
    await t.page.evaluate(f => { const F = __lulu3d.ctx.five; window.__beats = []; window.__beatWatch = setInterval(() => { const b = F.S.ch === 2 && F.S.beat; if (b && window.__beats[window.__beats.length - 1] !== b) window.__beats.push(b); }, 100); F.talk.log.length = 0; F.begin(2); F.play(f); }, from);
    for (const [k, id] of want.entries()) { if (!await t.until(`window.__beats.includes(${JSON.stringify(id)})`, `${id}: it comes by itself`, 420000)) return void t.check("where it stopped", false, JSON.stringify(await t.L(`[window.__beats, __lulu3d.state, ${X}.talk.log.slice(-4)]`))); await t.frames(20); await t.shot(`${k}-${id}`); }
    if (!to) { if (!await t.until(`${X}.S.done.includes(2)`, "the chapter is over, and written down", 240000)) return; await t.frames(20); await t.shot("z-after"); }
    const beats = await t.L("window.__beats"), log = await t.L(`${X}.talk.log`), often = ["goright", "goleft", "makealeft", "makeright", "leftonce", "lonely", "newcar", "weheard", ...require("./way.js").WORDS], l = log.filter(x => !often.includes(x));
    t.check("every scene once, in order", beats.join(" ") === want.join(" "), beats.join(" ")); t.check("no line twice", l.every((x, i) => l.indexOf(x) === i), l.filter((x, i) => l.indexOf(x) !== i).join(" "));
    const theirs = new Set(beatsOf.flatMap((b, i) => (i < a || to && i >= z ? b.lines : []))), again = l.filter(x => theirs.has(x)); t.check("and none that belongs to another share", !again.length || !!to && again.every(x => beatsOf[z].lines.includes(x)), again.join(" ")); console.log("    lines:", log.join(" "));
  },
});
