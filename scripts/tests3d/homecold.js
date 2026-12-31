// SEASON 2, CHAPTER 7, AS ONE ROW (3d/js/features/fivemin/ch13.js; docs/next/home/cold.md): what's between the scenes. They have tests of their own.
//   No name in it that another chapter has · one beat after another, whatever isn't there yet leaves itself out · 7.6 out in the town and into a room · 7.7 decides, it's written down, and whoever comes back later is in the way she has begun, never in another one · whoever does nothing goes the third way
//   (Scenes that aren't built yet are stood in for by empty ones that end after a second. As soon as the real one is there, it isn't replaced.)
const J = JSON.stringify, X = "__lulu3d.ctx.five", WAYS = { told: "hctold", kept: "hckept", nothing: "hcnothing" };
module.exports = {
    name: "homecold", save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
    async run(t) {
        const p = t.page, origin = new URL(p.url()).origin, g = c => t.game(c), T0 = Date.now(), said = []; p.on("console", m => { if (/two things are called/.test(m.text())) said.push(m.text()); });
        /** the story's first page; the empty scenes are in before the chapter is fetched. says: what the stand-in for 7.7 ends with */
        const page = async says => {
            console.log("    " + Math.round((Date.now() - T0) / 1000) + " s: the page, " + says);
            await p.goto(origin + "/3d/storymode.html?test&storymode=1&open=13"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 170000)) return false;
            await p.evaluate(async says => {
                const C = await import("/3d/js/features/athome/chapter.js"); window.__ran = []; window.__stood = [];
                for (const id of ["cleartable", "told", "kept", "nothing", "lastpicture"]) if (!C.SCENES[id] || id === "cleartable") { window.__stood.push(id); C.SCENES[id] = { need: async () => 0, open: async o => { let s = 0; window.__ran.push([id, o.ending]); return { set: { show() { } }, free() { }, update(dt) { s += dt; if (s > 1 && o.end && window.__hold !== id /* (it waits while somebody's looking at it) */) { const e = o.end; o.end = null; e(id === "cleartable" ? says : undefined); } } }; } }; }
                const B = window.__beats = []; let was = ""; setInterval(() => { const b = __lulu3d.ctx.five.S.beat; if (b && b !== was) B.push(b); was = b; }, 15);
            }, says); return true;
        };
        if (!await page("kept")) return; const errors0 = t.errors.length;
        const r = await p.evaluate(async () => { const S = await import("/3d/js/features/fivemin/stage.js"), K = await import("/3d/js/features/fivemin/know.js"), M = []; for (let i = 1; i <= 13; i++) { const m = await import(`/3d/js/features/fivemin/ch${i}.js`); S.extend(m); M.push(m); } const Q = M[12], out = { ids: Q.CH13.beats.map(b => b.id), ways: {} }, had = K.knows("ending"); for (const e of ["told", "kept", "nothing", ""]) { K.know("ending", e); const L = ["hcsoup"]; while (L.length < 9 && L[L.length - 1] !== "hcdark") L.push(Q.after(L[L.length - 1])); out.ways[e || "none"] = L; } K.know("ending", had); return out; });
        t.check("no name is there twice, in thirteen chapters", !said.length, said.join(" | ")); console.log("    " + r.ids.join(" "));
        for (const e of ["told", "kept", "nothing", "none"]) t.check(`"${e}": the soup, the table, one way, the last picture`, r.ways[e].join() === ["hcsoup", "hctable", WAYS[e] || WAYS.nothing, "hclast", "hcdark"].join(), J(r.ways[e]));
        t.check("as they come", ["hchelps", "hcedge", "hcroofs", "hcsupper", "hcbath", "hcavenue", "hcsoup", "hctable"].map(k => r.ids.indexOf(k)).every((k, i, L) => k >= 0 && (!i || k > L[i - 1])), J(r.ids));
        // the soup, really, and then through the stand-ins to the end
        const run = async (says, beat) => { await g(`(ctx.five.begin(13), ctx.five.play("${beat}"), 0)`); };
        await run("kept", "hcsoup"); if (!await t.until("__lulu3d.ctx.five.S.beat === 'hcsoup' && !!(__lulu3d.ctx.stage || 1) && __ran.length === 0 && __lulu3d.state === 'playing'", "7.6, out in the town", 240000)) return;
        /* (7.6 has a test of its own, in its own time: here it runs as fast as it can) */ const soup = [0, 0, ""], t1 = Date.now(); while (Date.now() - t1 < 300000 && !soup[1]) { const q = await p.evaluate(async () => { const [S, T] = await Promise.all(["stage", "talk"].map(f => import(`/3d/js/features/fivemin/${f}.js`))), P = S.world.place; let i = 0; for (; P && i < 45 && !window.__ran.length && S.world.place === P; i++) { P.tick(1 / 30); if (S.world.run) T.tick(1 / 30); } return [i, window.__ran.length, __lulu3d.ctx.five.S.beat]; }); soup[0] += q[0]; soup[1] = q[1]; soup[2] = q[2]; await new Promise(r => setTimeout(r, 60)); } soup.push(Math.round((Date.now() - t1) / 1000) + " s"); console.log("    the soup " + J(soup)); if (!await t.until("__ran.some(q => q[0] === 'cleartable')", "over, and up into the room", 200000)) return; if (!await t.until(`${X}.S.done.includes(13)`, "and to the end", 120000)) return;
        const L = await t.L("__beats.filter(b => /^hc/.test(b))"), ran = await t.L("__ran"); t.check("the way she went, and only that one", J(L.filter(b => b !== "hcdark")) === J(["hcsoup", "hctable", "hckept", "hclast"]), J(L)); if (await t.L("__stood.includes('lastpicture')")) t.check("the last picture knows which", J(ran[ran.length - 1]) === J(["lastpicture", "kept"]), J(ran));
        // each of them: the page is closed in the middle of it; "Go on" → the same one
        for (const e of ["told", "kept", "nothing"]) {
            if (!await page(e)) return; await t.L(`(window.__hold = "${e}", 1)`); await run(e, "hctable"); if (!await t.until(`${X}.S.beat === "${WAYS[e]}"`, `${e}: it goes there`, 120000)) return; await t.L("(dispatchEvent(new Event('pagehide')), 1)"); if (!await page(e === "told" ? "kept" : "told")) return;
            const at = await p.evaluate(async () => [__lulu3d.ctx.five.S.ch, __lulu3d.ctx.five.S.beat, (await import("/3d/js/features/fivemin/know.js")).knows("ending")]); t.check(`${e}: written down`, J(at) === J([13, WAYS[e], e]), J(at));
            const ok = await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find(b => b.checkVisibility() && b.textContent.trim() === "Go on"); if (b) b.click(); return !!b; }); t.check(`${e}: "Go on" is there`, ok); if (!ok || !await t.until("__ran.length > 0", `${e}: it goes on`, 120000)) return; const one = await t.L("__ran[0]"); t.check(`${e}: in the same one`, one[0] === e || one[1] === e, J(one));
        }
        // back to the curb after the end: another one, seen through to the last picture, is hers from then on (broken off: fivecarry4)
        const know = () => p.evaluate(async () => { const k = await import("/3d/js/features/fivemin/know.js"); return [k.knows("ending"), k.knows("curb")]; }); if (!await page("told")) return; await p.evaluate(async () => { const S = __lulu3d.ctx.five.S, k = await import("/3d/js/features/fivemin/know.js"), s = await import("/3d/js/features/fivemin/state.js"); Object.assign(S, { ch: 0, beat: "", after: [13, "hcdark"], kept: null }); if (!S.done.includes(13)) S.done.push(13); k.know("ending", "kept"); k.know("curb", ""); s.curb(); });
        await g(`(window.__hold = "told", ctx.five.S.beat = "hctable", ctx.five.play("hctable"), 0)`); if (!await t.until(`${X}.S.beat === "hctold"`, "back at the table: this time she tells", 120000)) return; t.check("while she's on the way her own stays", J(await know()) === J(["kept", "told"]), J(await know())); await t.L("(window.__hold = '', 1)"); if (!await t.until(`!!${X}.S.after && ${X}.S.after[0] === 13`, "and to the end", 120000)) return; t.check("seen through: now that one's hers", J(await know()) === J(["told", ""]), J(await know())); t.check("nothing's put aside any more", await t.L(`!${X}.S.kept`));
        t.check("nothing went wrong on the way", t.errors.length === errors0, t.errors.slice(errors0, errors0 + 3).join(" | "));
    },
};
