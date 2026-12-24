// 🫱 I KNOW A GUY + 🪟 the papers, the two calls the other builders lean on (ctx.guys, ctx.misrad: ci/il-office, ISRAEL2.md › How they plug into each other), in the
// game, in Jerusalem: a name at a door asked and answered, the call, 📞 Contacts, a paper wanted, given, looked at and torn.
module.exports = {
  name: "guys", viewport: { width: 390, height: 844 }, query: "&enable=town,foot,pins,phone,guys,misrad&abroad=il&town=jerusalem",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
    const press = async re => { for (let i = 0; i < 40; i++) { const o = await opts(), k = o.findIndex(x => re.test(x)); if (k >= 0) { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${k}].click()`); await t.frames(4); return o; } await t.frames(5); } return null; };
    const shut = async () => { for (let i = 0; i < 30 && await g(`ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(4); } };
    if (!await t.until(`__lulu3d.state === "title"`, "the title", 60000)) return;
    await g(`(ctx.guys.debug.reset(), ctx.misrad.debug.reset(), true)`); const coins = await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot in Jerusalem", 120000)) return;
    await g(`(ctx.il.IL.force = { day: 1, hour: 11 }, true)`);
    // ── papers ──
    t.check("no paper yet", await g(`!ctx.misrad.has("stand") && ctx.misrad.papers.kind("stand") === null && ctx.misrad.check("stand").ok === false`));
    t.check("somebody tells her where to go", await g(`ctx.misrad.want("stand", "the falafel man") === true && ctx.misrad.debug.S.wants.stand === "the falafel man" && !!ctx.pins.get("jlm:misrad")`)); t.check("an unknown paper is nobody's paper", await g(`ctx.misrad.want("yacht", "x") === false`));
    t.check("a real one is a real one, however often they look", await g(`(ctx.misrad.papers.give("stand"), ctx.misrad.debug.F.u = 0, ctx.misrad.has("stand") && ctx.misrad.papers.kind("stand") === "real" && [1, 2, 3].every(() => ctx.misrad.check("stand").ok))`));
    t.check("a homemade one counts until somebody looks closely; then it's torn", await g(`(() => { const M = ctx.misrad; M.papers.give("beach", "homemade", 0.5); M.debug.F.u = 0.99; const a = M.has("beach") && M.check("beach").ok; M.debug.F.u = 0; const b = M.check("beach"); M.debug.F.u = null; return a && !b.ok && !!b.line && !M.has("beach"); })()`));
    // ── a name at a door ──
    await g(`(ctx.guys.met("zvika"), ctx.guys.met("moti"), ctx.guys.owe("zvika"), window.__r = undefined, ctx.guys.drop("window", { name: "Dudi" }).then(r => { window.__r = r; }), true)`);
    const o = await press(/Zvika/); t.check("she can say the name of anybody she met, and one she never did", !!o && o.some(x => /Moti/.test(x)) && o.some(x => /Avrum/.test(x)) && o.some(x => /Say nothing/.test(x)) && !o.some(x => /Ganz/.test(x)), JSON.stringify(o)); await shut(); await t.until(`window.__r !== undefined`, "the answer", 8000);
    t.check("Zvika's name opens the window, once", await g(`window.__r && window.__r.ok && !ctx.guys.owes("zvika") && ctx.guys.standing("zvika") === "debt"`), JSON.stringify(await g(`window.__r`)));
    t.check("a stranger's name doesn't", await g(`(() => { const r = ctx.guys.use("nobody", "window"); return !r.ok && r.why === "never" && /Avrum/.test(r.line); })()`)); t.check("the feud: Moti's name at that window", await g(`ctx.guys.use("moti", "window").why === "feud"`));
    // ── he calls ──
    await g(`(ctx.guys.debug.S.t += 400, true)`); const c = await press(/on my way/); t.check("then HE calls", !!c && c.length === 3, JSON.stringify(c)); await shut(); await t.frames(10);
    t.check("he's waiting; she comes; they're even", await g(`ctx.guys.debug.S.g.zvika.debt.coming === 1 && ctx.guys.helped("zvika").how === "paid" && ctx.guys.standing("zvika") === "even"`));
    t.check("another builder's person can owe her one", await g(`(ctx.guys.add({ id: "kobiMom", name: "Kobi's mother", does: ["contractor"], asks: "The curtains, mammele." }), ctx.guys.owe("kobiMom"), ctx.guys.owes("kobiMom") && ctx.guys.use("kobiMom", "contractor").ok)`));
    t.check("a favor is never coins", await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`) === coins);
    await g(`(ctx.phone.openPhone("messages", { pin: "guys" }), true)`); await t.frames(20); const rows = await t.L(`[...document.querySelectorAll(".lp-appv .lp-row")].map(r => r.textContent)`); t.check("📞 Contacts: everybody she knows, a sentence each, never a count", rows.some(r => /Zvika are even/.test(r)) && rows.some(r => /Moti/.test(r)) && !rows.some(r => /\d/.test(r)), JSON.stringify(rows)); await t.shot("guys-phone"); await g(`(ctx.phone.closePhone(), true)`);
  },
};
