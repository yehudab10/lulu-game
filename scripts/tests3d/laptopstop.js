// 🚓 A real traffic stop with things in her bag (roadmap 118): let off = nothing is touched; a ticket = the booking desk: the Nudnik is found (the dice are the test's) and gone, a laptop goes to lost property when there is a
// lot in her computer, and stays hers when there isn't.
module.exports = {
  name: "laptopstop", viewport: { width: 640, height: 360 }, query: "&enable=law,foot,cars,world,town,phone,phonestore,apps,computer,houseitems,fedprison&randomCalls=0&phonestore=1&appstier=1&raid=1",
  save2d: { totalCoins: 6000 }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, N = "ctx.computer.nudnik.debug", C = "ctx.computer.debug.carry"; await t.L(`import("./js/core/ctx.js").then(m => { window.__b = []; m.on("law:bust", e => window.__b.push(e.outcome)); m.on("law:booked", e => window.__b.push("booked")); return true; })`);
    const stop = async (what, end) => {
      await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); if (!await t.until(`__lulu3d.state === "playing"`, "driving", 60000)) return false; await g(`(ctx.computer.owned().includes("togo") || ctx.computer.buy("togo"), ctx.computer.where("togo") === "bag" || ${C}.found("togo", "picked"), ${N}.P.own = true, ${N}.P.at = "bag", ${N}.F.force.stop = 0, ${C}.W.force.stop = 0, window.__b.length = 0, true)`);
      await g(`(() => { const r = ctx.world.road, s = ctx.car.s + 300, p = r.point(s, 5, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.law._dbg.FORCE.bustOutcome = ${JSON.stringify(what)}; ctx.law.stop({ reason: "SPEEDING" }); return true; })()`);
      for (let i = 0; i < 500; i++) { await t.frames(8); if (await t.L(end)) return true; await t.L(`(() => { const o = [...document.querySelectorAll("#dialog.open .opt")].filter(b => b.style.visibility !== "hidden"); if (o.length) { o[0].click(); o[0].click(); } else { const d = document.querySelector("#dialog.open"); if (d) d.click(); } return true; })()`); } return false;
    };
    t.check("let off", await stop("free", `window.__b.includes("free") && __lulu3d.state === "playing"`), await t.L(`window.__b.join()`)); t.check("nothing is touched", await g(`ctx.computer.nudnik.owned && ctx.computer.where("togo") === "bag"`));
    await g(`(ctx.computer.debug.raid.P.items.length = 0, true)`); t.check("a ticket, and the booking desk", await stop("ticket", `window.__b.includes("booked")`), await t.L(`window.__b.join()`)); t.check("there it says hello: gone for good", !await g(`ctx.computer.nudnik.owned`)); t.check("a clean computer: the laptop stays hers", await g(`ctx.computer.where("togo")`) === "bag");
    await g(`(L3.setState("playing"), true)`); await t.frames(10); await g(`(() => { const E = ctx.computer.evidence; for (const w of ["One", "Two", "Three"]) E.add({ what: w + " thing", weight: 4, by: "test" }); return true; })()`); t.check("a lot in it, and another ticket", await stop("ticket", `window.__b.includes("booked")`)); t.check("that one went along to lost property", await g(`ctx.computer.where("togo")`) === "handed");
  },
};
