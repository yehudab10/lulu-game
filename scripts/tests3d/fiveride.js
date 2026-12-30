// Story Mode 5.6, inside the minivan (features/fivemin/minivan.js): he sees it, he follows it, it rings, and he laughs; the longer way with a full road, the short one, nobody's; the pause; and somebody leaves in the middle of it.
module.exports = { name: "fiveride", hasTouch: true, viewport: { width: 390, height: 844 }, save3d: { settings: { quality: "low" } }, async run(t) {
    const ok = (yes, what, x) => t.check(what, yes, x), o = new URL(t.page.url()).origin, N = q => t.L(`(() => { const n = __mv.now(); return n ? ${q} : null; })()`), X = "__lulu3d.ctx.five";
    await t.page.goto(o + "/3d/storymode.html?test&storymode=1"); await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the page", 120000);
    await t.page.evaluate(async () => { const f = "/3d/js/features/fivemin/"; window.__mv = await import(f + "minivan.js"); window.__nr = await import(f + "wrote.js"); window.__sn = await import(f + "sound.js"); window.__st = await import(f + "stage.js"); window.__co = await import("/3d/js/core/ctx.js"); await __mv.need(); });
    // n coins in waves, from 6 m on; own: how many of the last are Lulu's
    const go = (n, own) => t.L(`(() => { const k = new __nr.Ink(); for (let i = 0; i < ${n}; i++) k.add(6 + i * 1.02, Math.sin(i * 0.16) * 5, i === 0); __sn.io.log = []; window.__end = null; window.__quit = 0; __mv.ride({ wrote: k.text, own: ${own}, quit: () => { window.__quit++; } }).then(r => { window.__end = { ...r, state: __lulu3d.state, log: __mv.now().log.slice(), dings: __mv.now().dings, t: __mv.now().t, black: +document.getElementById("smVeil").style.opacity }; }); return +document.getElementById("smVeil").style.opacity; })()`), over = () => t.until("window.__end", "he has driven over it", 120000), end = () => t.L("window.__end");

    ok(await go(70, 8) === 1, "it begins in black"); await t.frames(20); ok(await N("n.shot === 'doze' && n.dings === 0 && n.him.cur.name === 'doze'"), "he's on his way, his cheek in his hand");
    await t.until("__mv.now().log.includes('up')", "the first one rings, and he looks up", 60000); await t.until("__mv.now().log.includes('back')", "he looks behind him", 60000); const s = await N("n.v"); ok(s < 1.2, "all but standing still", s);
    // the pause holds him
    await t.L(`(document.getElementById("pauseBtn").click(), 1)`); await t.frames(4); const u0 = await N("[n.u, n.t]"); await t.frames(20); const u1 = await N("[n.u, n.t]"); ok(u0[0] === u1[0] && u0[1] === u1[1], "the pause holds the car", JSON.stringify([u0, u1])); await t.L(`(() => { const b = [...document.querySelectorAll("#screen:not(.hidden) button")].find(b => b.checkVisibility() && /Resume|Keep|Continue|Back/i.test(b.textContent)); if (b) b.click(); return b && b.textContent; })()`); await t.frames(3); ok(await N("n.t") > u1[1], "and then he goes on");
    await t.until("__mv.now().log.includes('follows')", "he turns the wheel", 60000); let lo = 9, hi = -9, st = 0; for (let i = 0; i < 400 && !await t.L("window.__end"); i++) { const q = await N("[n.at[1], Math.abs(n.steer)]"); if (!q) break; lo = Math.min(lo, q[0]); hi = Math.max(hi, q[0]); st = Math.max(st, q[1]); await t.frames(3); }
    await over(); const a = await end(); ok(hi - lo > 5, "over all four lanes", [lo, hi].map(x => x.toFixed(1)).join(" … ")); ok(st > 0.25, "with both hands on the wheel", st.toFixed(2)); ok(["laughs", "loud"].every(w => a.log.includes(w)) && a.dings > 45, "it rings all the way, and he laughs out loud at the last ones", `${a.dings} ${a.log.join(" ")}`); ok(a.black === 1 && a.state === "smRide" && a.t < 24, "it ends in black", a.t.toFixed(1)); const rang = await t.L("__sn.io.log.filter(q => /^coin/.test(q[1])).length"); ok(rang > 25, "one hears it", rang);
    // the next picture
    await t.L(`(__co.setState("title"), __st.fade(0, 0), 1)`); await t.frames(3); ok(await t.L("!__mv.now() && !window.__quit"), "whoever comes next has the picture to themselves");

    // a full road: he doesn't need all of it to get to Lulu's
    await go(225, 8); await over(); const b = await end(); ok(b.log.includes("jump") && b.log.includes("loud") && b.t < 24, "all of the road full: he's at the last ones in time", `${b.t.toFixed(1)} s, at ${b.u.toFixed(0)} m`);
    // one short word, none of it hers
    await go(12, 0); await over(); const c = await end(); ok(c.log.includes("laughs") && c.dings >= 9, "a short one: he hears that too", `${c.dings} ${c.log.join(" ")}`);
    // nobody wrote
    await go(0, 0); await over(); const d = await end(); ok(d.dings === 8 && !d.log.includes("follows") && !d.log.includes("laughs"), "three rows: straight through, eight times, and he looks up all the same", `${d.dings} ${d.log.join(" ")}`); await go(0, 3); await over(); const e = await end(); ok(e.log.includes("follows") && e.log.includes("loud"), "and behind the rows there are three from somebody", e.log.join(" "));
    // somebody leaves
    await go(40, 0); await t.frames(30); await t.L(`(__co.setState("title"), 1)`); await t.frames(3); ok(await t.L("!__mv.now() && window.__quit === 1 && !window.__end"), "whoever leaves takes him along");
} };

// …and whatever one has to tap is on every phone (five/reach.js).
module.exports = require("./five/reach.js")(module.exports);
