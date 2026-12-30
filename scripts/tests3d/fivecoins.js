// Story Mode 5.5, her own eight coins (golden rule 5): each costs her purse one, once per saved game, and none of it ever pays. Whoever plays the chapter again loses nothing and gets nothing;
// the regular game books it once. (door.js › SHOP, purse.js, row.js. The rest of the scene: fivewrite.js.)
module.exports = { name: "fivecoins", save2d: { totalCoins: 20 }, save3d: { settings: { quality: "low" } }, async run(t) {
    const origin = new URL(t.page.url()).origin, F = "ctx.five", D = "/3d/js/features/fivemin/", eq = (what, a, b) => t.check(what, JSON.stringify(a) === JSON.stringify(b), JSON.stringify(a)), ALL = Array.from({ length: 8 }, (_, i) => "own" + (i + 1));
    const story = async () => { await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return false; await t.page.evaluate(async D => {
        window.__w = await import(D + "write.js"); window.__p = await import(D + "purse.js"); const pad = { id: "Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)", index: 0, connected: true, mapping: "standard", timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, touched: false, value: 0 })) }; navigator.getGamepads = () => [pad, null, null, null];
        // (once she's back down on the road she presses as often as she can, whether there's something to press or not)
        let k = 0; window.__down = 0; (function loop() { requestAnimationFrame(loop); const n = __w.now(), on = !!(n && n.A && n.mode === "near"); k++; const b = on && k % 14 < 5; if (b && !pad.buttons[0].pressed) window.__down++; pad.buttons[0].pressed = b; pad.buttons[0].value = b ? 1 : 0; })();
    }, D); return true; };
    const purse = () => t.L(`({ has: __p.balance(), bought: __p.ledger().bought, found: Object.keys(__p.ledger().coins).length, wallet: JSON.parse(localStorage.getItem("luluSaveV2")).totalCoins })`);
    const play = async from => { await t.L("(window.__down = 0)"); await t.game(`(${F}.begin(5), ${F}.play("${from}"), 0)`); return await t.until("!!__w.now()", "on the road", 150000) && await t.until("!__w.now() && __lulu3d.ctx.five.talk.log.length > 0", "5.5 is over", 420000); };

    if (!await story()) return; eq("she has twenty", await purse(), { has: 20, bought: [], found: 0, wallet: 20 });
    if (!await play("wrote")) return; const paid = { has: 12, bought: ALL, found: 0, wallet: 20 }; eq("eight coins of her own: eight less in her purse, each written down once", await purse(), paid);
    if (!await play("wrote")) return; t.check("(she did press, the second time too)", await t.L("window.__down") > 5, String(await t.L("window.__down"))); eq("the same chapter again: it takes nothing and gives nothing", await purse(), paid);
    if (!await play("row")) return; eq("and from its beginning, too", await purse(), paid);
    eq("a purse with nothing in it buys nothing", await t.L(`(() => { const L = localStorage, l = L.getItem(__p.LEDGER), s = L.getItem(__p.HERS); L.removeItem(__p.LEDGER); L.setItem(__p.HERS, JSON.stringify({ totalCoins: 1 })); const r = [__p.buy("own1"), __p.buy("own1"), __p.buy("own2"), __p.balance()]; L.setItem(__p.LEDGER, l); L.setItem(__p.HERS, s); return r; })()`), [true, false, false, 0]);
    const wallet = () => t.page.evaluate(async () => (await import("/3d/js/core/save.js")).shared.get().totalCoins), home = async () => { await t.page.goto(origin + "/3d/?test&storymode=1"); await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "the regular game", 120000); await t.frames(10); };
    await home(); eq("the regular game books it", await wallet(), 12); await home(); eq("once", await wallet(), 12);
    if (!await story()) return; if (!await play("wrote")) return; eq("after that the chapter is still free", await purse(), { has: 12, bought: ALL, found: 0, wallet: 12 }); await home(); eq("and the wallet stays as it is", await wallet(), 12);
} };
