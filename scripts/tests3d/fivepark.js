// Story Mode, 2.6 (features/fivemin/parking.js): one turn, a street with a car on every metre, and one spot. `FIVE=thumb|past|idle|away` runs one part.
// `thumb`: a thumb on the gas, and the ✋ once · `past`: she drives by three times, then parks with a key · `idle`: nobody does anything · `away`: she turns off the avenue, and the page goes away in the middle.
module.exports = {
  name: "fivepark", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const only = process.env.FIVE || "", want = k => !only || only.split(",").includes(k), origin = new URL(t.page.url()).origin, F = "ctx.five", X = "__lulu3d.ctx.five", g = c => t.game(c), N = "window.__P.now()", said = id => `${X}.talk.log.includes("${id}")`, log = () => g(`${F}.talk.log`);
    const LINES = ["sheknows", "makealeft", "goingback", "herlunch", "sitdown", "canpark", "neverspot"];
    const page = async what => { await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, what, 120000)) return false;
      await t.page.evaluate(async () => { window.__P = await import("/3d/js/features/fivemin/parking.js"); const p = await import("/3d/js/features/town/plan.js"); window.__at = () => { const c = __lulu3d.ctx.car, q = p.toLocal(c.pos.x, c.pos.z, {}); return { x: q.x, z: q.z, h: p.lH(c.h) }; }; window.__put = (x, z, h) => { const c = __lulu3d.ctx.car; c.place(p.wx(x, z), p.wz(x, z), p.wH(h)); __lulu3d.ctx.cam.snap(); }; }); return true; };
    const start = async (what, again) => { await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`); if (!again) await g(`(${F}.open = 2, ${F}.talk.log.length = 0, ${F}.begin(2), ${F}.play("parking"))`); return t.until(`${N} && __lulu3d.state === "playing"`, what + ": in the car", 120000); };      // (open 2: only this scene; how it goes on into chapter 3 is fivebench)
    /** A thumb on a button of the screen, down or up. */
    const thumb = (id, down) => t.L(`(() => { const b = document.getElementById(${JSON.stringify(id)}) ; if (!b || !b.checkVisibility()) return 0; const r = b.getBoundingClientRect(); b.dispatchEvent(new PointerEvent(${down ? '"pointerdown"' : '"pointerup"'}, { bubbles: true, cancelable: true, pointerType: "touch", pointerId: 5, clientX: r.left + 9, clientY: r.top + 9 })); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight ? Math.min(r.width, r.height) : -1; })()`);
    const parks = async (what, lines) => {
      if (!await t.until(`${N} && ${N}.still != null`, what + ": it's in", 30000)) return; const a = await t.L("window.__at()"); t.check(what + ": at the kerb, straight, in the middle of the spot", Math.abs(a.x + 235.9) < 0.1 && Math.abs(a.z - 101.7) < 0.2 && Math.abs(Math.sin(a.h)) < 0.02, JSON.stringify(a)); t.check(what + ": no hydrant that anybody has seen", await t.L(`${N}.spot.red.visible ? 0 : 1`) === 1);
      await t.until(said("neverspot"), what + ": NEVER", 30000); await t.shot(what.replace(/\W+/g, "") + "1-never"); await t.until(`${N} && ${N}.low > 4.5`, what + ": something red", 30000); t.check(what + ": now it's there", await t.L(`${N} && ${N}.spot.red.visible ? 1 : 0`) === 1); await t.shot(what.replace(/\W+/g, "") + "2-red");
      await t.until(`!${N}`, what + ": the end of the chapter", 30000); const l = await log(); t.check(what + ": every line once, in order, and nothing else", l.join(" ") === lines.join(" "), l.join(" ")); };
    if (!await page("the story's page")) return;
    if (want("thumb") && await start("a thumb")) {
      t.check("a thumb: the gas is there", await thumb("tGas", true) >= 44); await t.until("window.__at().z > 0", "a thumb: round the corner, onto the Parkway", 60000); const a = await t.L("window.__at()"); t.check("a thumb: between the rows, touching nothing", Math.abs(a.x + 233.5) < 0.6, JSON.stringify(a));
      t.check("a thumb: no room anywhere", await t.L(`(() => { const Z = ${N}.cars.filter(c => c.x < -233 && c.hole !== ${N}.at_ && c.z > 50 && c.z < 140).map(c => c.z).sort((p, q) => p - q); let big = 0; for (let i = 1; i < Z.length; i++) if (Z[i] - Z[i - 1] > 6.5) big++; return big; })()`) === 1); await t.until(`${N}.near`, "a thumb: there", 60000); await t.page.waitForTimeout(150); const w = await thumb("tx_smPark", true); await t.page.waitForTimeout(90); await thumb("tx_smPark", false); await thumb("tGas", false); t.check("a thumb: ✋, big enough, on the screen", w >= 44, String(w)); await parks("a thumb", LINES);
    }
    if (want("idle") && await start("nobody")) { if (await t.until(`${N}.near`, "nobody: she drives there by herself", 120000)) await parks("nobody", LINES); }
    if (want("past") && await start("drives by")) {
      await t.L("(window.__put(-233.5, 40, 0), 0)"); await t.page.keyboard.down("ArrowUp"); if (!await t.until(`${N}.passes >= 3`, "drives by: three times", 120000)) return void await t.page.keyboard.up("ArrowUp"); await t.until(said("passedagain"), "drives by: Mirel says so", 60000); await t.page.keyboard.up("ArrowUp"); await t.until(`${N}.near`, "drives by: there it is again", 60000); await t.page.keyboard.press("KeyE");
      await t.until(`${N}.still != null`, "drives by: it's in", 30000); await t.until(said("neverspot"), "drives by: NEVER", 30000); const l = await log(); t.check("drives by: every line once, and one more", l.length === LINES.length + 1 && new Set(l).size === l.length, l.join(" "));
    }
    if (want("away") && await start("turns off")) {
      await t.L("(window.__put(-83, -40, 0), 0)"); await t.page.keyboard.down("ArrowUp"); await t.page.waitForTimeout(2500); await t.page.keyboard.up("ArrowUp"); const a = await t.L("window.__at()"); t.check("turns off: it doesn't get far", a.z < -10, JSON.stringify(a)); await t.until("window.__at().x < -150", "turns off: and by itself it goes on", 90000);
      if (!await page("the page once more")) return; await t.click(/go on/i).catch(() => g(`${F}.play()`)); if (await start("the page went away", true)) t.check("the page went away: from the beginning of the scene", (await t.L("window.__at().x")) > -90);
    }
  },
};
