// Story Mode, chapter 3 in one piece (features/fivemin/ch3.js), from the last picture of 2.6 to "City Hall, please": the scenes have their own tests, this one is about the seams between them. Played in shares, so that no machine plays longer than about four minutes.
//   how  "nobody": no hand on anything · "fun": "Back in five minutes.", then after the coins, the truck, the ring, to the last song · "along": "Come with me." twice, and Mirel is there all the way
// After every scene: the next one begins by itself; none comes twice; and it begins exactly as it does out of nothing (`Go on` from the first page): the same people, things, sounds, sky, coat, cake, car. Whatever is there and wasn't there then has been left standing by the scene before.
// FIVE_FROM / FIVE_TO=<beat id> play another stretch. smoke-shots (SMOKE3D_SHOTS=1): each scene as it begins.
const HANDS3 = require("./hands.js"), RING = require("./ring.js").HANDS, SEE = require("./witness.js");
const DRIVE = ["spot", "gold", "sheets", "chase", "getz", "minutes"], WAY = { nobody: ["bench", "answer", "five", ...DRIVE, "ring", "hundred", "chain"], fun: ["bench", "answer", ...DRIVE, "ring", "hundred", "still", "coat", "lamp"], along: ["bench", "answer", ...DRIVE, "ring", "hundred", "chain"] };
/** What's written down by the time she gets there, on each of the three ways (a share that begins in the middle begins with it). */
const factsAt = (how, id) => { const i = WAY[how].indexOf(id), after = b => i > WAY[how].indexOf(b), f = {}; if (how !== "fun" && after("answer") && id !== "five") f.came = "with"; if (after("minutes")) { f.cake = "four"; if (how === "fun") f.crossed = "quiet"; } return f; };
/** Lines nobody finds in the steps: said by the scenes themselves, each in its own. */
const ASIDE = { sheets: ["notsheets"], chase: ["takingit", "honkathim", "withcar"], minutes: ["holdingcake", "slowslow", "staystay", "comeonbus"], ring: ["whoseside", "thedriver", "nobodydances", "imwatching", "badknee", "allrightone", "leftbench", "moreofthis", "everybodyout"], hundred: ["makealeft"], still: ["taketake"], spot: ["spotspot", "youleaving"] };
/** In the dark, at the wheel, under the lamp: somebody who has understood. */
const NIGHT = `(async () => { if (window.__night) return; const N = await import("/3d/js/features/fivemin/late.js"), { hook } = await import("/3d/js/core/ctx.js"), { input } = await import("/3d/js/input.js"), H = window.__night = { gas: 0 }; hook("tick", () => { const n = N.now(); if (!n) return; if (n.phase === "out" && n.at > 2 || n.near && __lulu3d.ctx.car.speed < 0.8) input.pressed.interact = true; }, 900); hook("controls", ctl => { const n = N.now(); if (!n || n.phase !== "car" || n.at < 5) return; if (n.near) { ctl.throttle = 0; ctl.brake = 1; } else { ctl.throttle = 0.7; ctl.brake = 0; } H.gas++; }, 1000); })()`;
module.exports = (name, how, first, last) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin, X = "__lulu3d.ctx.five", from = process.env.FIVE_FROM || first, to = process.env.FIVE_TO || last || "", way = WAY[how], g = c => t.game(c), t0 = Date.now(), secs = () => Math.round((Date.now() - t0) / 1000);
    await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
    const script = await t.page.evaluate(async () => { const { CH3 } = await import("/3d/js/features/fivemin/ch3.js"), { SAY } = await import("/3d/js/features/fivemin/lines.js"), dig = s => (typeof s === "string" ? (SAY[s] ? [s] : []) : Array.isArray(s) ? s.flatMap(dig) : []); return CH3.beats.map(b => ({ id: b.id, lines: dig(b.steps) })); });
    await t.page.evaluate(SEE); if (how !== "nobody") { await t.page.evaluate(HANDS3); await t.page.evaluate(NIGHT); await t.page.evaluate(RING); await t.until("window.__rh.ok", "hands", 30000); await t.L(`(Object.assign(window.__rh, { how: "pad", style: "pad" }), 0)`); }
    const start = (b, f) => g(`(ctx.five.open = 3, ctx.five.talk.log.length = 0, ctx.five.begin(3), Object.assign(ctx.five.facts(), ${JSON.stringify(f)}), ctx.five.play("${b}"), 0)`), money = await g(`JSON.stringify([localStorage.luluSaveV2 && JSON.parse(localStorage.luluSaveV2).totalCoins])`);
    await t.L("(__see.keep = true, 0)"); if (from === "bench") await g(`(ctx.five.open = 3, ctx.five.talk.log.length = 0, ctx.five.begin(2), ctx.five.play("parking"), 0)`); else await start(from, factsAt(how, from));
    const a = way.indexOf(from), z = to ? way.indexOf(to) : way.length - 1, want = way.slice(a, z + 1), errors0 = t.errors.length; let twice = 0;
    // whoever is asked something answers; everything else is up to the hands
    const say = { fun: ["back"], along: ["with", "with"] }[how] || [], ends = to ? `__see.log.some(b => b.id === "${to}" && b.first)` : `${X}.S.done.includes(3)`;
    for (const [k, id] of want.entries()) {
      if (!await t.until(`__see.log.some(b => b.id === "${id}" && b.first)`, `${id}: it comes by itself`, 420000)) return void t.check("where it stopped", false, JSON.stringify(await t.L(`[__see.log.map(b => b.id), __lulu3d.state, ${X}.talk.log.slice(-4)]`))); await t.shot(`${k}-${id}`);
      if (id === "answer" && how !== "nobody") while (twice < say.length) { if (!await t.until("__see.ASK.ready()", "asked", 90000)) return; await t.L(`(__see.ASK.pick("${say[twice++]}"), 0)`); }
      if (id === "lamp" && how === "fun" && z === way.length - 1) for (const p of ["noodle", "onway"]) { if (!await t.until("__see.ASK.ready()", "asked: " + p, 90000)) return; await t.L(`(__see.ASK.pick("${p}"), 0)`); }
    }
    if (!await t.until(ends, to ? "and on" : "City Hall, please, and the chapter is written down", 300000)) return; const played = secs(), R = JSON.parse(await t.L("JSON.stringify({ log: __see.log, lines: __see.lines, title: __see.title, at: __see.titleAt, early: __see.early })")), ran = R.log.filter(b => !["withher", "arrives", "end"].includes(b.id)), said = R.lines.filter(l => a > 0 || script.some(b => b.id === l[0])).map(l => l[1]);
    for (const b of ran) console.log(`    ${b.id}: ${b.t} s of the story, at ${b.wall} s${b.dark > 0.1 ? `, set up in ${b.dark} s` : ""}; said in it: ${R.lines.filter(l => l[0] === b.id).map(l => l[1]).join(" ")}`);
    t.check("every scene once, in order, one after the other", ran.map(b => b.id).join(" ") === want.join(" "), ran.map(b => b.id).join(" "));
    t.check("no line twice", said.every((x, i) => said.indexOf(x) === i), said.filter((x, i) => said.indexOf(x) !== i).join(" "));
    // a line of another share is a line said twice as well: the ones in the steps are read out of the script, the others are listed above
    const own = new Map(script.map(b => [b.id, b.lines])), lost = R.lines.filter(([b, l]) => own.has(b) && !own.get(b).includes(l) && !(ASIDE[b] || []).includes(l)).map(q => q.slice(0, 2).join(": ")); t.check("every line belongs to the scene it's said in", !lost.length, lost.join(", "));
    t.check("the story's name is nowhere before its place", !R.early.length, R.early.join(" ")); if (!to) t.check("and there once, after everything on the bench is said", R.title === 1, String(R.title));
    t.check("the wallet is as it was", await g(`JSON.stringify([localStorage.luluSaveV2 && JSON.parse(localStorage.luluSaveV2).totalCoins])`) === money); t.check("nothing went wrong on the way", t.errors.length === errors0, t.errors.slice(errors0, errors0 + 3).join(" | "));
    // ── the same scenes, out of nothing ──
    await t.L("(__see.keep = false, 0)"); if (how !== "nobody") await t.L("(__hands.on = false, __rh.how = 'none', 0)");
    for (const b of ran.slice(a > 0 ? 1 : 0)) { const n = await t.L("__see.log.length"), last = "__see.log[__see.log.length - 1]", lasts = !!b.late && b.id !== to; await start(b.id, b.facts); if (!await t.until(`__see.log.length > ${n} && ${last}.id === "${b.id}" && ${last}.${lasts ? "late" : "first"}`, `${b.id}: out of nothing`, 120000)) return; const o = JSON.parse(await t.L(`JSON.stringify(${last})`)), d = differ(b.first, o.first, b.id).concat(lasts ? stayed(b.late, o.late) : []); t.check(`${b.id} begins as it does out of nothing`, !d.length, d.join(" · ")); }
    console.log(`    played ${played} s, all in all ${secs()} s`);
  },
});
/** What may be different: the crowd is drawn finer or coarser as they come nearer; under the lamp the canopy is out of sight, streets away; four hundred at the bench are the same four hundred who came up the mall, and out of nothing they're others. */
const MAY = /^rg(Near|Far|Tiny)$/, ALSO = { lamp: /^smCanopy$/, chain: /^(rg|Face|Body|LuluWears|Hydrant|smRow|guest)/ };
/** What's different: a, she came from the scene before; b, out of nothing. */
function differ(a, b, id) {
  const out = [], j = JSON.stringify, may = k => MAY.test(k) || !!ALSO[id] && ALSO[id].test(k); for (const k of ["state", "sky", "rain", "night", "driver", "carseen", "seat", "mode", "place", "guest", "film", "touch", "card", "prompt", "asks"]) if (!may(k) && j(a[k]) !== j(b[k])) out.push(`${k}: ${j(a[k])}, not ${j(b[k])}`);
  for (const k of ["things", "folk"]) { const more = Object.keys(a[k]).filter(q => !may(q) && a[k][q] > (b[k][q] || 0)), less = Object.keys(b[k]).filter(q => !may(q) && b[k][q] > (a[k][q] || 0)); if (more.length) out.push(`${k}, too many: ${more.map(q => q + " " + a[k][q] + "/" + (b[k][q] || 0)).join(", ")}`); if (less.length) out.push(`${k}, missing: ${less.map(q => q + " " + (a[k][q] || 0) + "/" + b[k][q]).join(", ")}`); }
  if (Math.abs(a.clock - b.clock) > 0.02) out.push(`the hour: ${a.clock}, not ${b.clock}`); if (Math.abs(a.veil - b.veil) > 0.5) out.push(`dark: ${a.veil}, not ${b.veil}`); if (a.car && b.car && a.carseen && Math.hypot(a.car[0] - b.car[0], a.car[1] - b.car[1]) > 3) out.push(`the car: ${a.car}, not ${b.car}`); return out;
}
/** What the scene before has left playing: six seconds in, everything that fades has faded. */
function stayed(a, b) { const out = [], more = [...new Set(a.loops)].filter(q => q !== "?" && !b.loops.includes(q)); if (more.length) out.push("still playing: " + more.join(" ")); if (a.band && !b.band) out.push("the band is still playing"); if (a.veil > 0.02 && a.veil > b.veil + 0.02) out.push("still dark: " + a.veil); if (a.card && !b.card) out.push("words still up"); return out; }
module.exports.differ = differ; module.exports.stayed = stayed; module.exports.factsAt = factsAt; module.exports.WAY = WAY;
