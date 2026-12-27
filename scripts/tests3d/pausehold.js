// ❚❚ pressed while a scene is leaving on its own clock (the salon's fade, the hospital's): the scene used to put the pause menu away and leave the game
// paused: no menu, nothing moves, for good. A phone, her finger on ❚❚ at the wrong moment.
module.exports = {
  name: "pausehold", viewport: { width: 390, height: 844 }, hasTouch: true, query: "&enable=all", save2d: { totalCoins: 900 }, save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    const g = t.game, S = () => t.L(`(() => { const c = __lulu3d.ctx, s = document.getElementById("screen"); return { st: c.state, paused: !!c.paused, card: s.classList.contains("hidden") ? "" : (document.getElementById("screenCard").querySelector(".pause-menu") ? "pause" : "other") }; })()`), say = o => JSON.stringify(o);
    const press = re => t.L(`(() => { const b = [...document.querySelectorAll("#screenCard button")].find(b => ${re}.test(b.textContent)); if (b) b.click(); return !!b; })()`);
    const walk = async () => { await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await t.frames(8); await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); return t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000); };
    if (!await walk()) return;
    // ── 1. out of the salon, and ❚❚ in the middle of the fade ──
    await g(`(ctx.interiors.salon.enter({ from: "foot", exit: () => L3.setState("footRun", { resume: "interior" }) }), true)`);
    if (!await t.until(`__lulu3d.state === "cameosSalon"`, "in the salon", 90000)) return;
    // (the finger lands just as the fade starts: its 380 ms timer is the cue)
    await t.L(`import("./js/core/screens.js").then(m => { const o = window.setTimeout; window.setTimeout = (f, ms, ...a) => { if (ms === 380 && __lulu3d.state === "cameosSalon") { window.setTimeout = o; queueMicrotask(() => { m.pause(); window.__caught = !!__lulu3d.ctx.paused; }); } return o(f, ms, ...a); }; return true; })`);
    for (let i = 0; i < 90 && !await t.L("!!window.__caught"); i++) { await t.L(`(() => { const s = document.getElementById("screen"), d = document.querySelector("#dialog.open"); if (!s.classList.contains("hidden")) { const b = [...document.querySelectorAll("#screenCard button")]; (b.find(b => /leave|not today|no thank|bye|changed|out/i.test(b.textContent)) || b[b.length - 1]).click(); } else if (d) { const o = [...d.querySelectorAll(".opt")].filter(b => b.style.visibility !== "hidden"); if (o.length) o[o.length - 1].click(); else d.click(); } return true; })()`); await t.frames(10); }
    t.check("she says no, and ❚❚ lands in the middle of the fade out", await t.L("!!window.__caught"));
    await t.page.waitForTimeout(1500); const z = await S(); t.check("she's on the street and the menu is still there", z.st === "footRun" && z.paused && z.card === "pause", say(z));
    // ── 2. the same without the clock: somebody else puts the card away / the scene changes / another card came over it ──
    if ((await S()).paused) { await press("/Resume/"); await t.frames(4); } let s = await S(); t.check("Resume: the game goes on", !s.paused && !s.card, say(s));
    const P = `import("./js/core/screens.js").then(async m => { const H = await import("./js/hud.js"); m.pause(); `;
    await t.L(P + `H.hideScreen(); return true; })`); await t.page.waitForTimeout(100); s = await S(); t.check("a scene that tidies up: her pause menu stays", s.paused && s.card === "pause", say(s)); await press("/Resume/"); await t.frames(3); s = await S(); t.check("…and Resume works", !s.paused && !s.card, say(s));
    await t.L(P + `H.showScreen("<h2>Hello</h2>", [{ label: "Back", action: () => H.hideScreen() }]); return true; })`); await press("/Back/"); await t.page.waitForTimeout(100); s = await S(); t.check("another card over the menu, closed: the game goes on", !s.paused && !s.card, say(s));
    await t.L(P + `return true; })`); await press("/Settings/"); await t.page.waitForTimeout(100); s = await S(); await press("/Back|Done/"); await t.page.waitForTimeout(100); const b = await S(); t.check("Settings and back: still paused, on the menu", s.paused && s.card === "other" && b.paused && b.card === "pause", say([s, b])); await press("/Resume/"); await t.frames(3);
    await t.L(P + `return true; })`); await g(`(L3.setState("title"), true)`); await t.page.waitForTimeout(100); s = await S(); t.check("a scene without a pause (the title): not paused behind her back", s.st === "title" && !s.paused && s.card === "other", say(s));
  },
};
