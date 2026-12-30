// Story Mode, chapter 4 in one piece (features/fivemin/ch4.js), with nobody touching anything: the scenes have their own tests, this one is about the seams between them. Played in shares, so that no machine plays longer than about four minutes; a share ends where the next one begins.
//   how  "late": she came by herself, and Mirel is in the back · "with": Mirel came along, sits in front, and has wound up the timer
// Every scene comes by itself, once; no line twice; and it begins exactly as it does out of nothing (`Go on` from the first page): the same people, things, sounds, sky. Whatever is there and wasn't there then has been left standing by the scene before (third.js › differ, stayed).
// FIVE_FROM / FIVE_TO=<beat id> play another stretch.
const SEE = require("./witness.js"), { differ, stayed } = require("./third.js"), WAY = ["uptown", "steps", "strings", "windows", "closet", "bunim", "resting", "sheresting", "earring", "couch"];
/** Said as often as it happens: the tape at every window, Fraidy whenever a tug was missed, Bubbe whenever no nudge comes (here none ever does). */
const MAY = ["tapefive", "holdit", "doingit"];
/** What's written down by the time she gets there. */
const factsAt = (how, id) => { const f = how === "with" ? { came: "with", cake: "six" } : { came: "late", crossed: "honked", cake: "four" }; if (WAY.indexOf(id) > WAY.indexOf("closet")) f.ticket = 1; return f; };
module.exports = (name, how, first, last, o = {}) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || o.look || "low" } }, hasTouch: true, viewport: o.wide ? { width: 844, height: 390 } : { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin, X = "__lulu3d.ctx.five", from = process.env.FIVE_FROM || first, to = process.env.FIVE_TO || last || "", g = c => t.game(c), t0 = Date.now(), secs = () => Math.round((Date.now() - t0) / 1000);
    await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return; await t.page.evaluate(SEE);
    const start = (b, f) => g(`(ctx.five.open = 4, ctx.five.talk.log.length = 0, ctx.five.begin(4), Object.assign(ctx.five.facts(), ${JSON.stringify(f)}), ctx.five.play("${b}"), 0)`), money = await g(`JSON.stringify([localStorage.luluSaveV2 && JSON.parse(localStorage.luluSaveV2).totalCoins])`), errors0 = t.errors.length, a = WAY.indexOf(from), z = to ? WAY.indexOf(to) : WAY.length - 1, want = WAY.slice(a, z + 1);
    await t.L("(__see.keep = true, 0)"); const f0 = factsAt(how, from); await start(from, f0); if (how === "with" && a > 1) await t.L(`(${X}.facts().wound = ${X}.S.t - 60, 0)`);
    for (const [k, id] of want.entries()) { if (!await t.until(`__see.log.some(b => b.id === "${id}" && b.first)`, `${id}: it comes by itself`, 420000)) return void t.check("where it stopped", false, JSON.stringify(await t.L(`[__see.log.map(b => b.id), __lulu3d.state, ${X}.talk.log.slice(-4)]`))); await t.shot(`${k}-${id}`); }
    if (!to && !await t.until(`${X}.S.done.includes(4)`, "the chapter is written down", 300000)) return; const played = secs(), R = JSON.parse(await t.L("JSON.stringify({ log: __see.log, lines: __see.lines })")), ran = R.log.filter(b => b.id !== "end"), said = R.lines.map(l => l[1]);
    for (const b of ran) console.log(`    ${b.id}: ${b.t} s of the story, at ${b.wall} s${b.dark > 0.1 ? `, set up in ${b.dark} s` : ""}; said in it: ${R.lines.filter(l => l[0] === b.id).map(l => l[1]).join(" ")}`);
    t.check("every scene once, in order, one after the other", ran.map(b => b.id).join(" ") === want.join(" "), ran.map(b => b.id).join(" ")); const again = said.filter((x, i) => said.indexOf(x) !== i); t.check("no line twice", again.every(x => MAY.includes(x)), again.join(" "));
    t.check("the wallet is as it was", await g(`JSON.stringify([localStorage.luluSaveV2 && JSON.parse(localStorage.luluSaveV2).totalCoins])`) === money); t.check("nothing went wrong on the way", t.errors.length === errors0, t.errors.slice(errors0, errors0 + 3).join(" | "));
    t.check("the shape of her clothes is one that stays from scene to scene (one thrown away and drawn at once is empty: she had no body)", !await t.L("__see.bare || \"\""), await t.L("__see.bare || \"\""));
    await t.L("(__see.keep = false, 0)");
    for (const b of ran.slice(1)) { const n = await t.L("__see.log.length"), end = "__see.log[__see.log.length - 1]", lasts = !!b.late && b.id !== to; await start(b.id, b.facts); if (!await t.until(`__see.log.length > ${n} && ${end}.id === "${b.id}" && ${end}.${lasts ? "late" : "first"}`, `${b.id}: out of nothing`, 120000)) return; const q = JSON.parse(await t.L(`JSON.stringify(${end})`)), d = differ(b.first, q.first, b.id).concat(lasts ? stayed(b.late, q.late) : []); t.check(`${b.id} begins as it does out of nothing`, !d.length, d.join(" · ")); }
    console.log(`    played ${played} s, all in all ${secs()} s`);
  },
});
module.exports.factsAt = factsAt; module.exports.WAY = WAY;
