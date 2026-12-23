// 👗 WHICH LULU FOR THIS DEVICE (?newlulu=auto: what players will get once she's switched on; features/lulu/device.js): in doubt today's, the start never waits for the timing, the answer counts from the
// next start, and it says what it did (console + the 🐞 report).
module.exports = {
  name: "newluluauto",
  query: "&enable=world,foot,town,lulu,clothes,bugreport&newlulu=auto",
  save2d: { totalCoins: 500, cruiseUnlocked: true },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, heard = []; t.page.on("console", m => { if (/^\[lulu\]/.test(m.text())) heard.push(m.text()); });
    // ── the sums (made-up times, made-up storage) ──
    const dv = await g(`(async () => { const D = await import("/3d/js/features/lulu/device.js"), rep = (a, b, n = 11) => Array.from({ length: n }, () => [a, b]), box = () => ({ m: {}, getItem(k) { return this.m[k] || null; }, setItem(k, v) { this.m[k] = v; } }), J = D.judge, out = {};
      out.judge = { quick: J(rep(4, 3.6)), level: J(rep(4, 4.8)), slow: J(rep(4, 7)), tiny: J(rep(0.5, 1.2)), hitch: J([[4, 40], ...rep(4, 4, 10)]), few: J(rep(4, 3, 5)), none: J([]), zero: J(rep(0, 0)), nan: J(rep(NaN, 3)), wild: J([[2, 2], [9, 9], [2, 2], [14, 14], [3, 3], [11, 11], [2, 2], [8, 8], [15, 15], [2, 2], [12, 12]]), torn: J([...rep(4, 4, 7), ...rep(4, 7, 4)]) };
      const N = () => D.readNote(box()), now = 1e12, w = (n, me) => D.wake(n, me, now); let n = N(); out.fresh = D.known(n, "medium"); n.tiers.medium = { look: "new" }; out.below = D.known(n, "low"); out.above = D.known(n, "high"); out.still = [D.open(n, "low"), D.open(n, "medium")];
      n.live = { a: now - 5000 }; w(n, "b"); out.other = [D.known(n, "medium"), n.strikes || 0, Object.keys(n.live).length]; w(n, "a"); out.once = [D.known(n, "medium"), n.strikes]; w(n, "a"); out.after = D.known(n, "medium"); n.live = { old: now - 90000 }; w(n, "c"); out.twice = [D.known(n, "medium"), n.no]; w(n, "c"); out.good = D.known(n, "medium");
      const dead = { getItem() { throw new Error("no"); }, setItem() { throw new Error("no"); } }; out.dead = [D.write(dead, () => {}), D.known(D.readNote(dead), "low")]; const junk = box(); junk.m[D.KEY] = "{oops"; out.junk = D.known(D.readNote(junk), "low"); junk.m[D.KEY] = JSON.stringify({ v: 1, tiers: { low: { look: "new" } } }); out.old = D.known(D.readNote(junk), "low");
      const two = box(); D.write(two, n => { n.live.a = 1; }); D.write(two, n => { n.live.b = 2; }); out.two = Object.keys(D.readNote(two).live).join(); let k = 0; out.coarse = await D.time(() => null, { clock: () => Math.floor(performance.now() / 100) * 100 * 0 + (k += 0) }); out.said = D.HER.why; D.HER.why = "start"; return out; })()`);
    const j = dv.judge; t.check("quick or level = the new one; clearly slower = today's; one hitch changes nothing", j.quick === "new" && j.level === "new" && j.slow === "today" && j.tiny === "new" && j.hitch === "new", JSON.stringify(j));
    t.check("in doubt (few, none, zero, nonsense, a busy phone, two answers at once) there is no answer", [j.few, j.none, j.zero, j.nan, j.wild, j.torn].every(x => x === "unsure"), JSON.stringify(j));
    t.check("an answer holds for the levels below it, not above; the level itself may still be timed", dv.fresh === null && dv.below === "new" && dv.above === null && dv.still.join() === "true,false", JSON.stringify(dv));
    t.check("another window that is alive isn't a death; one death = this visit rests; the second = today's for good", dv.other.join() === "new,0,1" && dv.once.join() === "today,1" && dv.after === "new" && dv.twice.join() === "today,died" && dv.good === "today", JSON.stringify(dv));
    t.check("no storage, junk in it, an answer about an older look: nothing known; two windows don't wipe each other's notes", dv.dead[0] === null && dv.dead[1] === null && dv.junk === null && dv.old === null && dv.two === "a,b", JSON.stringify(dv)); t.check("a clock that stands still gives no answer", dv.coarse === null && /clock/.test(dv.said), dv.said);
    // ── a first visit ──
    const st = () => g(`(async () => { const D = await import("/3d/js/features/lulu/device.js"), I = await import("/3d/js/features/lulu/index.js"), M = await import("/3d/js/models.js"); return { on: I.NEW.on, look: D.HER.look, why: D.HER.why, log: D.HER.log, note: D.readNote(localStorage), files: !!M.models.luluBase, report: ctx.lulu.report(), pairs: D.HER.pairs, view: !!ctx.view }; })()`), level = await g(`ctx.gfx.tier`);
    const a = await st(); t.check("the first visit: today's Lulu", a.on === false && a.look === "today" && !a.note.tiers[level], JSON.stringify([a.on, a.look, a.log[0]]));
    const done = await t.until(`JSON.parse(localStorage.getItem("luluHer") || "{}").tiers && JSON.parse(localStorage.getItem("luluHer")).tiers["${level}"] || /not timed|no clear/.test(__lulu3d.ctx.lulu.her.why) && !/quiet/.test(__lulu3d.ctx.lulu.her.why)`, "timed on the title", 120000); const b = await st();
    t.check("…timed on the title, in pairs, and the visit keeps today's Lulu", done && b.on === false && b.pairs && b.pairs.length === 11 && b.pairs.every(p => p[0] > 0 && p[1] > 0), JSON.stringify([b.on, b.pairs, b.why])); console.log("      " + b.report);
    t.check("…it says so in the console and in the report", heard.some(x => /timed: today's/.test(x)) && /lulu: today's · level/.test(b.report) && (await g(`ctx.bugreport.details()`)).includes("lulu: today's"), JSON.stringify([heard, b.report]));
    // ── the next start (this machine's answer is whatever it is: the two we need are written down by hand) ──
    const go = async look => { await g(`(() => { const n = JSON.parse(localStorage.getItem("luluHer")); n.tiers["${level}"] = { look: "${look}", today: 6, now: ${look === "new" ? 5 : 11}, n: 11 }; n.live = {}; n.strikes = 0; delete n.no; n.rest = 0; localStorage.setItem("luluHer", JSON.stringify(n)); return true; })()`); await t.page.reload(); await t.page.waitForFunction(`window.__lulu3d && window.__lulu3d.state === "title"`, null, { timeout: 90000 }); return st(); };
    const c = await go("new"); t.check("the next start, timed and fine: the new one from the start, and the note knows this window is alive", c.on === true && c.look === "new" && c.files && Object.keys(c.note.live).length === 1, JSON.stringify([c.on, c.look, c.why, c.note]));
    await g(`L3.startRun({ mode: "cruise", quick: true })`); t.check("…she drives", await t.until(`__lulu3d.ctx.car.driver.getObjectByName("LuluDriver")`, "the new one drives", 20000));
    const d = await go("today"); t.check("clearly slower: today's, and nothing of hers is fetched", d.on === false && d.look === "today" && !d.files, JSON.stringify([d.on, d.look, d.files, d.why]));
    // her files don't come: the start goes on with today's, for this visit only
    await t.page.route(/assets\/lulu\/.*\.(bin|webp)/, r => r.abort()); const e = await go("new"); await t.until(`__lulu3d.ctx.lulu.her.look === "today"`, "stood down", 20000); const f = await st(); t.check("her files don't come: today's Lulu for this visit, the answer stays written", f.on === false && f.look === "today" && f.note.tiers[level].look === "new" && /files/.test(f.why), JSON.stringify([e.on, f.on, f.why, f.note]));
    await g(`L3.startRun({ mode: "cruise", quick: true })`); t.check("…and the game starts as ever", await t.until(`__lulu3d.state === "playing"`, "starts", 30000));
  },
};
