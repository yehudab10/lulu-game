// Story Mode: THE FIRST PAGE KNOWS WHICH SEASON IS NEXT FOR HER (fivemin/index.js › page). The big button: season one until she has played it to its end, then season two; the other one is quiet, under it.
// Why (the owner, 2027-01-01): "the season 1 button should be more prominent to pick over season 2 if they never played season 1 yet and vice versa".
module.exports = {
    name: "fivedoors", save3d: { settings: { quality: "low" } }, viewport: { width: 390, height: 844 },
    async run(t) {
        const p = t.page, origin = new URL(p.url()).origin, upto = n => Array.from({ length: n }, (_, i) => i + 1); await p.goto(origin + "/3d/storymode.html?test&storymode=1");
        if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five && [...document.querySelectorAll("button")].some(e => e.checkVisibility())`, "the first page", 170000)) return;
        const open = await p.evaluate(async () => +(await (await fetch("/3d/js/features/fivemin/index.js")).text()).match(/let OPEN = (\d+)/)[1]), none = { ch: 0, beat: "", facts: {}, done: [], after: null, kept: null, at: {} };
        const see = async q => { await p.evaluate(async q => { Object.assign(__lulu3d.ctx.five.S, q); (await import("/3d/js/core/ctx.js")).setState("title"); }, { ...none, ...q }); await t.frames(8); return p.evaluate(() => { const B = [...document.querySelectorAll("#screen .btn")].filter(e => e.checkVisibility()); return { b: B.map(e => e.textContent.trim()), big: B.filter(e => !/alt|ghost/.test(e.className)).map(e => e.textContent.trim()), text: document.getElementById("screenCard").innerText }; }); };
        const is = async (what, q, big, rest, text) => { const a = await see(q); t.check(what, a.big.length === 1 && a.big[0] === big && a.b[0] === big && JSON.stringify(a.b.slice(1, -1)) === JSON.stringify(rest) && a.b.at(-1) === "Back to the game" && (!text || a.text.includes(text)), JSON.stringify(a)); await t.shot(what.replace(/\W+/g, "-").slice(0, 40)); };
        await is("never played: season one", {}, "Season one", ["Season two"]);
        await is("in the middle of season one: on with it", { ch: 3, beat: "bench", done: [1, 2] }, "Go on", ["From the beginning", "Season two"], "Season one, chapter 3");
        await is("season one is over: season two", { after: [6, "comein"], done: upto(6) }, "Season two", ["Season one again"]);
        await is("in the middle of season two: on with it", { ch: 9, beat: "hmboard", done: upto(8) }, "Go on", ["From the beginning", "Season one"], "Season two, chapter 3");
        await is("looked into season two, never played season one: season one", { ch: 7, beat: "hmpaper" }, "Season one", ["Season two"]);
        await is("begun with season two and well into it: on with it", { ch: 9, beat: "hmboard", done: [7, 8] }, "Go on", ["From the beginning", "Season one"], "Season two, chapter 3");
        // (as long as season two stops before its last chapter: no soup yet)
        const shut = Math.min(open, 12); await p.evaluate(n => { __lulu3d.ctx.five.open = n; }, shut);
        const last = await p.evaluate(async n => { const c = (await import(`/3d/js/features/fivemin/ch${n}.js`))["CH" + n]; return c.beats.at(-1).id; }, shut);
        await is("both are over", { after: [shut, last], done: upto(shut) }, "Season two again", ["Season one"]);
        await is("season two is over, season one never played", { after: [shut, last], done: upto(shut).slice(6) }, "Season one", ["Season two again"]);
        // (chapter 7 is open, and it's over: there's still soup)
        await p.evaluate(() => { __lulu3d.ctx.five.open = 13; });
        await is("there's still soup, both are over: back to the curb", { after: [13, "hcdark"], done: upto(13) }, "Back to the curb", ["Season two again", "Season one"], "There's still soup.");
        await is("there's still soup, season one never finished: season one", { after: [13, "hcdark"], done: [1, 2, ...upto(13).slice(6)] }, "Season one", ["Back to the curb", "Season two again"], "There's still soup.");
        await is("in the middle of chapter 7: on with it, no curb yet", { ch: 13, beat: "hcedge", done: upto(12) }, "Go on", ["From the beginning", "Season one"], "Season two, chapter 7");
        await p.evaluate(n => { __lulu3d.ctx.five.open = n; }, open);
        await see({}); await p.evaluate(() => [...document.querySelectorAll("#screen .btn")].find(e => e.textContent.trim() === "Season one").click()); t.check("and it begins with chapter 1", await t.until("__lulu3d.ctx.five.S.ch === 1 && !!__lulu3d.ctx.five.S.beat", "chapter 1", 120000));
    },
};
