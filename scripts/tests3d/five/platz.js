// SEASON 2, CHAPTER 4 (3d/js/features/fivemin/ch10.js; docs/next/home/platz.md): the scenes have their own tests (homeroom, homedrive, homespot, homedouble); this one is about what's between them.  `(name, who, { back })`
//   every beat that's there once, in its order; no line twice; no black hole in between; at its end nothing of it is left
//   who: nobody · same: the ✋ over and over, all the way · held: the stick straight on, all the way
//   back: at every beat the page is closed: "Go on" → right there again
const { SEE } = require("./homewhole.js"), J = JSON.stringify, X = "__lulu3d.ctx.five", LONG = { hmfour: 80, hmgray: 95, hmcarspot: 82, hmdouble: 50 };
module.exports = (name, who, { back = false } = {}) => ({
    name, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
    async run(t) {
        const p = t.page, origin = new URL(p.url()).origin, g = c => t.game(c), veil = `(+((document.getElementById("smVeil") || {}).style || {}).opacity || 0)`;
        const page = async () => { await p.goto(origin + "/3d/storymode.html?test&storymode=1&open=10"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 170000)) return false; await p.evaluate(SEE); await t.until("window.__whole && __whole.ok", "somebody looks on", 60000); await t.until("(document.elementFromPoint(innerWidth / 2, innerHeight * 0.1) || {}).id !== 'loading'", "the loading picture is gone", 30000); return true; };
        if (!await page()) return; const errors0 = t.errors.length, WAY = await p.evaluate(async () => (await import("/3d/js/features/fivemin/ch10.js")).CH10.beats.map(b => b.id)); t.check("the chapter's own four are in it, in their order", WAY.slice(0, 4).join() === "hmfour,hmgray,hmcarspot,hmdouble", J(WAY)); const MINE = WAY.slice(0, 4);
        if (!back) {
            await g("(ctx.five.begin(10), ctx.five.S.done = [1, 2, 3, 4, 5, 6, 7], ctx.five.play('hmfour'), 0)"); if (who === "held") await p.keyboard.down("ArrowUp");
            for (const [k, id] of MINE.entries()) {
                const next = WAY[k + 1], over = next ? `__whole.log.some(b => b.id === "${next}")` : `${X}.S.done.includes(10)`, from = Date.now(); if (!await t.until(`${X}.S.beat === "${id}"`, `${id}: it comes`, 240000)) return;
                if (k === 0) { await t.until("(+((document.getElementById('smCard') || {}).style || {}).opacity || 0) > 0.8", "its name", 60000); t.check("its name is on the first picture", /COMMISSIONER PLATZ/.test(await p.evaluate(() => document.getElementById("smCard").textContent))); await t.shot("card"); }
                let z = 0; while (!await t.L(`!!(${over})`)) { if (Date.now() - from > 900000) return void t.check(`${id}: it ends`, false, J(await t.L(`[__whole.log, __lulu3d.state, __whole.lines.slice(-4)]`))); if (who === "same") { await t.tap(0); await t.frames(5); } else await t.frames(20); if (++z === 8) await t.shot(id); }
            }
            if (who === "held") await p.keyboard.up("ArrowUp"); if (MINE.length === WAY.length) await t.until("__lulu3d.state === 'title'", "and there's the first page", 90000);
            const R = JSON.parse(await t.L("JSON.stringify({ log: __whole.log, lines: __whole.lines, bad: __whole.bad })")), ran = R.log.filter(b => MINE.includes(b.id)), own = R.lines.filter(l => MINE.includes(l[0])), said = own.map(l => l[1]), twice = said.filter((x, i) => said.indexOf(x) !== i); for (const b of ran) console.log(`    ${b.id}: ${b.t.toFixed(0)} s, dark ${b.dark.toFixed(1)}; said: ${own.filter(l => l[0] === b.id).map(l => l[1]).join(" · ")}`);
            t.check("every beat once, in order", ran.map(b => b.id).join() === MINE.join(), J(ran.map(b => b.id))); t.check("none of them takes forever", ran.every(b => b.t < LONG[b.id]), J(ran.map(b => [b.id, Math.round(b.t)]))); t.check("no line twice, and all ten of them", !twice.length && said.length === 10, J(said)); t.check("no black hole between them", ran.every(b => b.longest < 2.6), J(ran.map(b => [b.id, +b.longest.toFixed(1)])));
            if (MINE.length === WAY.length) { await t.until(`${veil} < 0.05`, "it gets light", 30000); const left = await t.L(`[${veil}, (document.getElementById("smCard") || { style: {} }).style.opacity || 0, document.body.className]`); t.check("nothing of it is left on the first page", left[0] < 0.05 && +left[1] < 0.05 && !/lulu-interior/.test(left[2]), J(left)); } t.check("nothing went wrong on the way", t.errors.length === errors0 && !R.bad.length, t.errors.slice(errors0, errors0 + 3).join(" | ") + R.bad.join(" | "));
        } else for (const id of MINE) {
            const seen = `${X}.S.beat === "${id}" && ${veil} < 0.1 && __lulu3d.state !== "title"`; await g(`(ctx.five.begin(10), ctx.five.play("${id}"), 0)`); if (!await t.until(seen, id, 240000)) return; await t.frames(30); await t.L("(dispatchEvent(new Event('pagehide')), 1)"); if (!await page()) return; const ok = await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find(b => b.checkVisibility() && b.textContent.trim() === "Go on"); if (b) b.click(); return !!b; }); t.check(`${id}: "Go on" is there`, ok); if (!ok || !await t.until(seen, `${id}: there again`, 240000)) return; await t.frames(6); await t.shot("again-" + id);
            await p.evaluate(() => import("/3d/js/core/ctx.js").then(m => { m.setState("title"); })); await t.until(`${veil} < 0.05`, "it gets light", 30000); const left = await t.L(`[${veil}, document.body.className]`); t.check(`${id}: there again; and the first page has nothing of it left`, left[0] < 0.05 && !/lulu-interior/.test(left[1]), J(left));
        }
        if (back) t.check("nothing went wrong", t.errors.length === errors0, t.errors.slice(errors0, errors0 + 3).join(" | "));
    },
});
