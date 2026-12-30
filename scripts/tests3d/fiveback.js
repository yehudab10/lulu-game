// Story Mode, chapter 3, straight back to the bench (features/fivemin/back.js; docs section 5, B). `FIVE=round|sent|loose` runs one part.
// `round`: out of the drive to the bench, by itself round the block, "Twice.", and on to where she was going · `sent`: round the block already, somewhere else in between · `loose`: she drives off and doesn't come back, and nothing is held against her.
module.exports = require("./five/reach.js")({
  name: "fiveback", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const only = process.env.FIVE || "", want = k => !only || only.split(",").includes(k), origin = new URL(t.page.url()).origin, F = "ctx.five", X = "__lulu3d.ctx.five", g = c => t.game(c), B = "window.__B.now()", D = "window.__D.now()", said = id => `${X}.talk.log.includes("${id}")`, log = () => g(`${F}.talk.log`);
    await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
    await t.page.evaluate(async () => { const M = "/3d/js/features/fivemin/"; window.__B = await import(M + "bench.js"); window.__D = await import(M + "drive.js"); window.__K = await import(M + "parking.js"); const p = await import("/3d/js/features/town/plan.js"); window.__at = () => window.__K.at({}); window.__put = (x, z, h) => { const c = __lulu3d.ctx.car; c.place(p.wx(x, z), p.wz(x, z), p.wH(h)); c.vx = c.vz = c.vF = 0; __lulu3d.ctx.cam.snap(); }; });
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    const start = (link, beat, more = "0") => g(`(${F}.talk.log.length = 0, ${F}.begin(3), Object.assign(${F}.facts(), { link: "${link}", sent: 0, came: "" }, ${more} || {}), ${F}.play("${beat}"))`), beat = () => g(`${F}.S.beat`);
    const has = (what, l, ids) => { let i = -1; const bad = ids.find(id => { const j = l.indexOf(id, i + 1); if (j < 0) return true; i = j; return false; }); t.check(what, !bad && ids.every(id => l.filter(q => q === id).length === 1), (bad ? "missing or out of order: " + bad + " in " : "") + l.join(" ")); };
    const TWICE = ["twice", "thispart"], ALL = ["forgetwhat", "nothingforgot", "yourkeys", "movedcar", "cameback", "justsat", "justcomfy", "goagain", "aroundblock", "thenback", ...TWICE];
    if (want("round")) {
      await start("spot", "spot"); if (!await t.until(`!!${D} && ${D}.t > 1 && __lulu3d.state === "playing"`, "looking for a spot", 120000)) return;
      await t.L("(window.__put(-233.5, 101, 0), 0)"); if (!await t.until(said("forgetwhat"), "she stops at the bench: what did you forget?", 60000)) return; t.check("it's the scene for whoever comes straight back", await beat() === "straight");
      if (!await t.until(`${B}.sb === "round"`, "round the block", 120000)) return; await t.page.waitForTimeout(300); const w = await t.L(`(() => { const b = document.getElementById("tGas"); if (!b || !b.checkVisibility({ opacityProperty: true })) return 0; const r = b.getBoundingClientRect(); return Math.min(r.width, r.height); })()`); t.check("the wheel is hers", w >= 44, String(w));
      const a = await t.L(`${B}.t`); if (!await t.until(`${B}.sb === "in"`, "nobody does anything, and the car goes round by itself", 150000)) { console.log(await t.L("JSON.stringify(window.__at())")); return; } const b = await t.L(`${B}.t`); t.check("in less than fifty seconds, waiting included", b - a < 50, (b - a).toFixed(1)); await t.until(`${B}.sb === "still"`, "in at the kerb", 60000);
      const p = await t.L("window.__at()"); t.check("the car stands at the bench, straight", Math.abs(p.x + 235.9) < 0.4 && Math.abs(p.z - 101.7) < 0.6 && Math.abs(p.h) < 0.1, JSON.stringify(p));
      if (await t.until(`${said("thispart")} && ${X}.S.beat === "spot" && !!${D} && ${D}.t > 0.5`, "twice, and off to find a spot", 120000)) { has("all of it said, once", await log(), ALL); const f = await g(`${F}.facts()`); t.check("written down: she's come along", f.came === "back", JSON.stringify(f)); t.check("she's in the car", await t.L(`__lulu3d.ctx.five.stage.world.mode`) === "car"); }
    }
    if (want("sent")) { await start("gold", "straight", "{ sent: 1 }"); if (await t.until(said("twice"), "sent round the block before: she's waiting on her feet", 120000)) { t.check("nothing is said again", !(await log()).includes("forgetwhat")); await t.until(`${X}.S.beat === "gold"`, "back to where the car stood", 90000); } }
    if (want("loose")) {
      await start("spot", "straight"); if (!await t.until(`${B} && ${B}.sb === "round"`, "round the block again", 180000)) return; await t.L("(window.__put(60, -53.2, 1.5708), 0)");
      if (await t.until(`${X}.S.beat === "spot" && !!${D} && ${D}.t > 0.6`, "she doesn't come back: looking for a spot again", 90000)) { const p = await t.L("window.__at()"); t.check("the car stays where it is", Math.hypot(p.x - 60, p.z + 53.2) < 40, JSON.stringify(p)); const f = await g(`${F}.facts()`), l = await log(); t.check("nothing is held against her", !["with", "back"].includes(f.came) && !l.includes("twice"), JSON.stringify(f)); }
    }
  },
}, ["tx_sbPull"]);
