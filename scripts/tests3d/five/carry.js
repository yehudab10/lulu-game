// What the tests of the save code share (fivecarry, fivecarry2, fivecarry3): devices, each in a browser of its own with the game's real pages, and A, who has played far in both seasons. Each device is shut as soon as nobody needs it: every open page goes on drawing, and GitHub's machines are slow.
/** a room somebody has really furnished in 5.3 (nine.js: where()): what, x, z, turned */
const ROOM5 = [["plant", 1.75, 0.85, 0], ["table", -0.62, 1.12, 0], ["chair", -0.62, 0.5, 0], ["bean", 1.31, 1.94, 0.35], ["bed", 2.55, -1.35, 1.57], ["chair2", 0.1, 1.12, -1.57], ["clock", -1.4, 2.2, 3.14]];
const fs = require("fs"), path = require("path"), src = fs.readFileSync(path.join(__dirname, "../../../src/06c-scrapbook.js"), "utf8"), cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const classic = new Function(`${cut("var SAVE_CODE_PREFIX", "function scrapCopyCode")} var save = null; return { read: codeToSave, make: s => { save = s; return saveToCode(); } };`)();      // (Classic 2D's own two functions)
/** checks: also look at what A's codes carry (fivecarry; the others only need them) */
module.exports = async (t, { checks = false } = {}) => {
    const J = JSON.stringify, origin = new URL(t.page.url()).origin, browser = t.page.context().browser(), all = [], STORY = "lulu3dSave:storymode", LEDGER = "luluStoryLedger", flat = o => (o && typeof o === "object" && !Array.isArray(o) ? Object.fromEntries(Object.keys(o).sort().map(k => [k, flat(o[k])])) : Array.isArray(o) ? o.map(flat) : o), same = (a, b) => J(flat(a)) === J(flat(b));
    const device = async (label, seed = {}, app = false) => {
        const c = await browser.newContext({ viewport: { width: 480, height: 300 } }), errors = []; all.push({ label, c, errors });
        if (app) await c.addInitScript(() => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", Plugins: {} }; });
        await c.addInitScript(s => { if (localStorage.getItem("__seed")) return; localStorage.setItem("__seed", "1"); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v)); }, Object.assign({ luluSaveV2: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" }, lulu3dSave: { settings: { quality: "low" } } }, seed));
        const tab = async () => {
            const p = await c.newPage(); p.on("pageerror", e => errors.push(String(e && e.stack || e))); p.on("console", m => { if (m.type() === "error" && /\[(story|meta|save)\]/.test(m.text())) errors.push(m.text()); });
            const until = (x, w, ms = 240000) => p.waitForFunction(`(() => { const L3 = window.__lulu3d, ctx = L3 && L3.ctx; return !!(${x}); })()`, null, { timeout: ms }).then(() => true, () => { t.check(`${label}: ${w}`, false, "waited in vain"); return false; });
            const L = f => p.evaluate(`(async () => { const L3 = window.__lulu3d, ctx = L3 && L3.ctx, D = await import("/3d/js/features/fivemin/door.js"); return (${f}); })()`), title = w => until(`L3 && L3.state === "title" && ctx.storyCarry`, w), me = { p, L, until,
                disk: k => p.evaluate(k => JSON.parse(localStorage.getItem(k) || "null"), k), put: (k, v) => p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [k, v]),
                async game() { await p.goto(`${origin}/3d/?test&enable=meta${app ? "" : "&storymode=1"}`, { timeout: 180000, waitUntil: "domcontentloaded" }); await title("the regular game"); await p.waitForTimeout(300); },
                async story() { await p.goto(`${origin}/3d/storymode.html?test&storymode=1`, { timeout: 180000, waitUntil: "domcontentloaded" }); await until(`L3 && L3.state === "title" && ctx.five`, "the story's first page"); await p.waitForTimeout(300); },
                /** the code as she'd copy it */
                code: long => L(`(async () => { const m = await import("/3d/js/features/meta/screens.js"); return ${long ? "m.saveToCode()" : "m.saveToShortCode()"}; })()`),
                /** …and loaded: the page comes up again by itself */
                async load(code) { await p.evaluate(() => { window.__old = true; }); const ok = await L(`ctx.player.backup.restore(${J(code)})`); await p.waitForFunction("!window.__old", null, { timeout: 60000 }); await title("up again with the code"); await p.waitForTimeout(300); return ok; },
                /** she picks up every coin of these beats → how many were new */
                find: ids => L(`${J(ids)}.reduce((n, id) => n + D.COINS[id].filter((v, i) => D.pick(id, i) === "new").length, 0)`), coins: async () => (await me.disk("luluSaveV2")).totalCoins,
            }; return me;
        }; return { tab, c, async shut() { const q = all.find(q => q.c === c); if (!q || q.shut) return; q.shut = true; t.check(`${label}: no errors`, !errors.length, errors.join(" | ").slice(0, 900)); await c.close(); } };
    };
    const shot = async m => ({ story: ((await m.disk(STORY)) || {}).f || {}, ledger: await m.disk(LEDGER) }), three = s => Object.fromEntries(["fivemin", "fiveknow", "fiveflat"].map(k => [k, s[k]]));
    await t.page.goto(origin + "/3d/js/features/fivemin/switch.js");          // (the test's own page has nothing to do here: a page that draws nothing)
    // ── A: played far, in both seasons ──
    const adev = await device("A"), A = await adev.tab(); await A.game(); if (checks) { const bare = await A.code(true); await A.code(false); t.check("she hasn't begun: the code says nothing of a story", !classic.read(bare).storymode); }
    await A.story(); const n1 = await A.find(["1.1"]); await A.L(`(Object.assign(ctx.five.S, { ch: 4, beat: "4.2", t: 2100.5, done: [1, 2, 3], after: null, facts: { went: "", crossed: 2, sent: "ok", mirel: { a: 1 }, came: [1, 2] }, kept: { ch: 5, beat: "5.1", facts: { went: "" }, t: 3000, after: null }, at: { 2: { ch: 7, beat: "7.3", facts: { sat: 1 }, t: 400, after: null, know: { tilt: 3 }, kept: null } } }), import("/3d/js/features/fivemin/know.js").then(k => { k.know("goodlamp", true); k.know("tilt", 7); k.know("rejects", ["tub"]); k.know("platzroom", ${JSON.stringify(ROOM5)}); }), import("/3d/js/features/fivemin/purse.js").then(q => { window.__b = [q.buy("own1"), q.buy("own2")]; }), D.finish("them"), 1)`);
    await A.p.waitForTimeout(1500); await A.game(); const was = await shot(A), a0 = await A.coins(), value = await A.L(`D.COINS["1.1"].reduce((a, b) => a + b, 0)`); if (checks) t.check("A: a chapter's coins in her purse, two things bought, the ending known", a0 === 100 + value - 2 && n1 > 50 && (await A.L("ctx.storyDoor.ended()")).how === "them", J([a0, value, n1]));
    const short = await A.code(false), long = await A.code(true), part = classic.read(long).storymode, before = await A.code(true).then(c => { const o = classic.read(c); delete o.storymode; return classic.make(o); }); 
    if (checks) {
        t.check("both codes, and in them her place in both seasons, what's remembered, and the ledger", /^LULU2:/.test(short) && same(three(part.f), three(was.story)) && same(part.l, was.ledger) && part.f.fivemin.at[2].ch === 7 && part.f.fiveknow.facts.tilt === 7, J(part).slice(0, 900));
        t.check("…and nothing that's fetched again anyway: no clothes, no settings, no second secret", Object.keys(part).sort().join() === "at,f,l,v" && Object.keys(part.f).every(k => /^five/.test(k)) && !/secret|settings|clothes/.test(J(part)));
        const less = await A.L(`(async () => { const m = await import("/3d/js/features/meta/screens.js"), C = ctx.storyCarry, was = C.pack; C.pack = () => null; try { return [(await m.saveToShortCode()).length, m.saveToCode().length]; } finally { C.pack = was; } })()`); console.log("  the code's length: short " + less[0] + " -> " + short.length + ", long " + less[1] + " -> " + long.length); t.check("the short one grows by less than 1,500 characters", short.length - less[0] < 1500, J([less, short.length, long.length]));
    }
    const id = (await A.disk("lulu3dSave")).player.id, done = async () => { for (const q of all) if (!q.shut) t.check(`${q.label}: shut by the test itself`, false); }; await adev.shut();
    return { ROOM5, J, origin, classic, device, shot, same, three, STORY, LEDGER, was, a0, short, long, part, before, id, done };
};
