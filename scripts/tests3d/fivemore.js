// Story Mode: SHE HAD PLAYED AS FAR AS THERE WAS, AND SINCE THEN THERE'S MORE. "Go on" is on the first page from its first moment (fivemin/index.js › newer), however long the chapter takes to come that says where.
// Why (2026-12-31): on the live site the page said "That's as far as it goes for now" for up to three seconds, over a chapter that had just come. Whoever reads that goes away again.
module.exports = {
    name: "fivemore", save3d: { settings: { quality: "low" } }, viewport: { width: 390, height: 844 },
    async run(t) {
        const p = t.page, origin = new URL(p.url()).origin, X = "__lulu3d.ctx.five.S"; let slow = 0, hold = false;
        await p.route(/\/fivemin\/ch\d+\.js/, async r => { if (hold) { slow++; await new Promise(q => setTimeout(q, 6000)); } await r.continue().catch(() => 0); });
        const page = async () => { await p.goto(origin + "/3d/storymode.html?test&storymode=1"); return t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five && [...document.querySelectorAll("button")].some(e => e.checkVisibility())`, "the first page", 170000); };
        const sees = () => p.evaluate(() => ({ b: [...document.querySelectorAll("button")].filter(e => e.checkVisibility()).map(e => e.textContent.trim()), far: /as far as it goes/.test(document.body.innerText), soup: /There's still soup/.test(document.body.innerText), ch: __lulu3d.ctx.five.S.ch }));
        const was = (done, after) => p.evaluate(async ([d, a]) => { const S = __lulu3d.ctx.five.S; S.done.splice(0, 99, ...d); S.ch = 0; S.beat = ""; S.after = a; await new Promise(r => setTimeout(r, 1500)); }, [done, after]);
        if (!await page()) return; const [open, last, end] = await p.evaluate(async () => { const n = +(await (await fetch("/3d/js/features/fivemin/index.js")).text()).match(/let OPEN = (\d+)/)[1], id = async k => { const c = (await import(`/3d/js/features/fivemin/ch${k}.js`))["CH" + k]; return c.beats[c.beats.length - 1].id; }; return [n, await id(n - 1), await id(n)]; });
        const upto = n => Array.from({ length: n }, (_, i) => i + 1);
        await was(upto(open - 1), [open - 1, last]); hold = true; if (!await page()) return; const a = await sees();
        t.check("a new chapter, and the one before is slow to come: Go on is there at once", a.b[0] === "Go on" && a.b.includes("From the beginning") && !a.far && a.ch === 0 && slow > 0, JSON.stringify({ ...a, slow }));
        await p.evaluate(() => [...document.querySelectorAll("button")].find(e => e.checkVisibility() && e.textContent.trim() === "Go on").click());
        await t.until(`${X}.ch === ${open} && __lulu3d.state !== "title"`, "pressed while it's still on its way: into the new chapter all the same", 200000);
        hold = false; if (!await page()) return; await was(upto(open), [open, end]); if (!await page()) return; const b = await sees(); await p.waitForTimeout(1500); const c = await sees();
        // (both seasons are out, and there's still soup: that's what it says now, and the curb is where it goes on)
        t.check("nothing new: it says so, and there's no Go on", [b, c].every(q => (q.soup ? q.b[0] === "Back to the curb" : q.far) && !q.b.includes("Go on") && q.b.includes("Season two again")), JSON.stringify([b, c]));
        // (and a season that stops before its last chapter: as far as it goes, for now)
        const shut = Math.min(open, 12), at = await p.evaluate(async n => (await import(`/3d/js/features/fivemin/ch${n}.js`))["CH" + n].beats.at(-1).id, shut); await p.evaluate(async ([n, id, d]) => { const f = __lulu3d.ctx.five; f.open = n; f.S.done.splice(0, 99, ...d); f.S.ch = 0; f.S.beat = ""; f.S.after = [n, id]; (await import("/3d/js/core/ctx.js")).setState("title"); }, [shut, at, upto(shut)]); await t.frames(8); const d = await sees();
        t.check("a season that isn't all out yet: that's as far as it goes, and there's no Go on", d.far && !d.b.includes("Go on") && !d.b.includes("Back to the curb") && d.b[0] === "Season two again", JSON.stringify(d));
    },
};
