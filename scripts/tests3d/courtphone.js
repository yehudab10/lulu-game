// ⚖️ THE COURTROOM ON A SMALL PHONE (ci/bugs-touch): the JURY MOOD card lay across the verdict ("GUILTY — FINED" read "Y — FINED"), and the thumb that
// had been pointing at a button on the street went on tapping at the courtroom's empty floor.
module.exports = {
  name: "courtphone", hasTouch: true, viewport: { width: 375, height: 667 }, query: "&enable=law,foot,town,world,atmos,meta",
  save2d: { totalCoins: 900, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(8); await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`);
    if (!await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot")) return; await t.page.touchscreen.tap(190, 250); await t.frames(4);
    t.check("a thumb points at a button on the street", await t.L(`import("./js/core/coach.js").then(c => c.coachOn("tJump", "tap"))`)); await t.frames(2);
    await g(`(ctx.law._dbg.FORCE.event = "avigail", ctx.law._dbg.FORCE.verdict = "fine", true)`);          // (a witness, so the jury has a mood; and no mistrial: that has no verdict)
    await g(`(ctx.law.arrest(["JAYWALKING"], { skipCinematic: true }), true)`); await t.until(`__lulu3d.state !== "footRun"`, "taken away", 9000); await t.frames(4);
    t.check("…and is gone once she's taken away", await t.L(`import("./js/core/coach.js").then(c => c.coachState() === null)`));
    const over = () => t.L(`(() => { const m = document.querySelector("#lawUI .law-meter"), c = document.querySelector("#lawUI .law-cap"); if (!m || !c || m.classList.contains("hidden") || c.classList.contains("hidden") || c.classList.contains("gone")) return null; const a = m.getBoundingClientRect(), b = c.getBoundingClientRect(); return { say: c.textContent.slice(0, 30), x: Math.round(Math.min(a.right, b.right) - Math.max(a.left, b.left)), y: Math.round(Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)), end: Math.round(b.bottom) }; })()`);
    if (!await t.until(`!!document.getElementById("lawCourtBtn") && !document.getElementById("screen").classList.contains("hidden")`, "the cell", 60000)) return; await t.click(/Court/);
    if (!await t.until(`__lulu3d.state === "lawCourt"`, "in court", 20000)) return; const seen = {};
    for (let i = 0; i < 160 && await g(`ctx.state === "lawCourt"`); i++) { const o = await over(); if (o) { const k = o.say; if (!seen[k] || o.y > seen[k].y) seen[k] = o; } if (i % 3 === 2) await t.L(`(() => { const o = [...document.querySelectorAll("#dialog.open .opt")].filter(b => b.style.visibility !== "hidden"); if (o.length) o[0].click(); else if (document.querySelector("#dialog.open")) document.querySelector("#dialog").click(); return true; })()`); await t.frames(6); }
    const all = Object.values(seen); t.check("the verdict and the jury's mood are up together", all.length >= 2, JSON.stringify(all)); t.check("…and never on top of each other", all.every(o => o.x <= 0 || o.y <= 0) && all.every(o => o.end < 330), JSON.stringify(all.filter(o => o.x > 0 && o.y > 0)));
  },
};
