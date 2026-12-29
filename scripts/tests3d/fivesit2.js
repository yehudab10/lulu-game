// Story Mode, chapter 3, back from the party, and never away at all (features/fivemin/sit.js; docs section 5, E and F). `FIVE=party|five` runs one part.
// `party`: out by the door she came in at, and back in with Mirel · `five`: she sits down at 3.1 and stays; the ticket goes under the wiper; she gets up once; and then it's five minutes.
module.exports = {
  name: "fivesit2", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const only = process.env.FIVE || "", want = k => !only || only.split(",").includes(k), origin = new URL(t.page.url()).origin, F = "ctx.five", X = "__lulu3d.ctx.five", g = c => t.game(c), B = "window.__B.now()", D = "window.__D.now()", H = "window.__H.now()", said = id => `${X}.talk.log.includes("${id}")`, log = () => g(`${F}.talk.log`);
    await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
    await t.page.evaluate(async () => { const M = "/3d/js/features/fivemin/"; window.__B = await import(M + "bench.js"); window.__D = await import(M + "drive.js"); window.__H = await import(M + "ringhall.js"); window.__C = await import(M + "choice.js"); });
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    const start = (beat, more = "{}") => g(`(${F}.talk.log.length = 0, ${F}.begin(3), Object.assign(${F}.facts(), { sent: 0, came: "", slip: 0, sat: 0 }, ${more}), ${F}.play("${beat}"))`), beat = () => g(`${F}.S.beat`), pick = async id => { if (await t.until("window.__C.ready()", "asked: " + id, 90000)) await t.L(`(window.__C.pick("${id}"), 0)`); };
    const has = (what, l, ids) => { let i = -1; const bad = ids.find(id => { const j = l.indexOf(id, i + 1); if (j < 0) return true; i = j; return false; }); t.check(what, !bad && ids.every(id => l.filter(q => q === id).length === 1), (bad ? "missing or out of order: " + bad + " in " : "") + l.join(" ")); };
    if (want("party")) {
      await start("ring"); if (!await t.until(`!!${H} && ${H}.phase === "free"`, "at the party", 150000)) return; t.check("nobody has sent her out", await beat() === "ring");
      await t.L(`(${H}.p.x = -5.6, ${H}.p.z = 2.4, ${H}.h = -1.57, 0)`); await t.page.keyboard.down("ArrowLeft"); const out = await t.until(`${H} && ${H}.left || ${X}.S.beat === "party"`, "out by the door she came in at", 30000); await t.page.keyboard.up("ArrowLeft"); if (!out) { console.log(await t.L(`JSON.stringify(${H} && [${H}.p, ${H}.h, ${H}.phase])`)); return; }
      if (!await t.until(said("haskugel"), "is there kugel?", 90000)) return; has("said", await log(), ["ataparty", "ileft", "whoseparty", "dontknowwhose", "haskugel"]); if (await t.until(`${X}.S.beat === "ring" && !!${H} && ${H}.phase !== "in"`, "and in again, the two of them", 150000)) { const f = await g(`${F}.facts()`); t.check("written down: she's come along", f.came === "back", JSON.stringify(f)); t.check("and she's there", await t.L(`!!${H}.M`)); await t.page.waitForTimeout(1500); t.check("nobody's led out a second time", await beat() === "ring"); }
    }
    if (want("five")) {
      await start("answer"); await pick("edge"); if (!await t.until(`${X}.S.beat === "five" && !!${B} && !!${B}.si && ${B}.si.on`, "she sits down", 120000)) return; t.check("from the first second on", await t.L(`${B}.si.t`) < 3); t.check("no clock, no buttons", await t.L(`![...document.querySelectorAll("button")].some(b => b.id !== "smPause" && b.checkVisibility({ opacityProperty: true }) && /minutes|come with/i.test(b.textContent))`));
      await t.until(said("writingit"), "Malka writes", 60000); await t.L(`(${B}.si.t = 35, 0)`); await t.until(`__lulu3d.ctx.five.facts().slip === 1`, "a ticket under the wiper", 90000); t.check("it's on the car", await t.L(`!!__lulu3d.ctx.car.obj.getObjectByName("smSlip")`));
      await t.until(said("weresix"), "the horses", 120000); const l1 = await log(); await t.L(`(${B}.si.up = true, 0)`); await pick("edge"); await t.until(`${B}.si.on`, "up, and down again", 60000); await t.L(`(${B}.si.t = 238, 0)`);
      await t.until(`${B}.si.t > 250`, "nobody says anything", 60000); const l2 = await log(); t.check("nothing is said twice, and nothing is made up for", l2.filter(q => q === "horses").length === 1 && !l2.includes("isthatfive"), l1.join(" ") + " | " + l2.join(" ")); await t.L(`(${B}.si.t = 295, 0)`);
      if (await t.until(`${X}.S.beat === "spot" && !!${D} && ${D}.t > 0.6`, "five, and off with her", 120000)) { has("the end of it", await log(), ["moveover", "isthatfive", "thatsfive", "thoughtlonger", "cometoo"]); const f = await g(`${F}.facts()`); t.check("written down: she came along", f.came === "with", JSON.stringify(f)); t.check("the ticket drives along", await t.L(`!!__lulu3d.ctx.car.obj.getObjectByName("smSlip")`)); }
    }
  },
};
