// Story Mode, ONE CHAPTER AFTER ANOTHER IN ONE SITTING: every chapter that's open is loaded on one page, as when somebody plays on and on. No name may be there twice (stage.js › extend keeps the first and only says so).
// Why (2026-12-31): the drive in season 2's chapter 3 asked "is it over?" by the name chapter 2 already used, and got chapter 2's answer. Whoever opened chapter 3 by itself never noticed; every other test did just that.
module.exports = {
    name: "fivenames", save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
    async run(t) {
        const p = t.page, origin = new URL(p.url()).origin, said = []; p.on("console", m => { if (/two things are called/.test(m.text())) said.push(m.text()); });
        await p.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 170000)) return;
        // what's remembered: whoever writes or reads a fact in 3d/js/features/athome or fivemin uses a name know.js has (chapter 5's lamp wrote one that wasn't there, and only somebody who pressed it could have noticed)
        const has = await p.evaluate(async () => Object.keys((await import("/3d/js/features/fivemin/know.js")).NAMES)), fs = require("fs"), path = require("path"), used = {};
        for (const d of ["athome", "fivemin"]) { const D = path.join(__dirname, "../../3d/js/features", d); for (const f of fs.readdirSync(D)) if (f.endsWith(".js") && f !== "know.js") for (const m of fs.readFileSync(path.join(D, f), "utf8").matchAll(/\bknows?\(\s*["'`](\w+)["'`]/g)) (used[m[1]] = used[m[1]] || new Set()).add(f); }
        const none = Object.keys(used).filter(k => !has.includes(k)).map(k => k + " (" + [...used[k]] + ")"); t.check("every fact that's written or read is one know.js has", Object.keys(used).length >= 10 && !none.length, none.join(" | ") || Object.keys(used).join());
        const open = await p.evaluate(async () => { const n = +(await (await fetch("/3d/js/features/fivemin/index.js")).text()).match(/let OPEN = (\d+)/)[1], S = await import("/3d/js/features/fivemin/stage.js"); for (let i = 1; i <= n; i++) S.extend(await import(`/3d/js/features/fivemin/ch${i}.js`)); return n; });
        t.check("all the open chapters are loaded", open >= 9, String(open)); t.check("no name is there twice", !said.length, said.join(" | "));
        if (open < 9) return; await t.game("(ctx.five.begin(9), ctx.five.S.done = [1, 2, 3, 4, 5, 6, 7, 8], ctx.five.play('hmway'), 0)");
        const X = "__lulu3d.ctx.five.S"; if (!await t.until(`${X}.beat === "hmway" && ${X}.t > 0 && __lulu3d.state === "playing"`, "the drive in season 2's chapter 3", 240000)) return;
        const from = await t.L(`${X}.t`); await t.until(`${X}.beat !== "hmway" || ${X}.t > ${from + 25}`, "twenty-five seconds of it", 240000); t.check("and it isn't over after twenty-five seconds", await t.L(`${X}.beat === "hmway"`), await t.L(`${X}.beat + " " + ${X}.t`)); t.check("still nothing twice", !said.length, said.join(" | "));
    },
};
