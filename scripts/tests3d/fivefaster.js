// Story Mode: A SAVE THAT NAMES A SCENE THAT ISN'T THERE ANY MORE (3d/js/features/fivemin/run.js › whereIs; ch6.js › gone). Wherever a save keeps her place (where she is, what's put aside, the other season, the end of what there was),
// Go on brings her into the scene that comes next of the ones that stayed: the scene stands, what was written down before it is still there, and from there the chapter ends and the ledger knows how. A name nobody knows: the chapter's beginning.
const SEE = require("./five/witness.js"), GONE = { behindthem: "lastrise", ramp: "soup", whohas: "thirtynine", whodrive: "thirtynine", avenuek: "comein" };
module.exports = {
  name: "fivefaster", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, X = "__lulu3d.ctx.five", end = "__see.log[__see.log.length - 1]", errors0 = t.errors.length;
    // (a scene that is still in the list today is taken out of it here: it's about what happens once it's gone)
    const page = async what => { await p.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, what, 170000)) return false; await p.evaluate(SEE); return p.evaluate(async ids => { const c = (await import("/3d/js/features/fivemin/ch6.js")).CH6; c.beats = c.beats.filter(b => !ids.includes(b.id)); return true; }, Object.keys(GONE)); };
    if (!await page("the story's page")) return;
    const told = await p.evaluate(async () => { const { CH6: c } = await import("/3d/js/features/fivemin/ch6.js"); return [c.gone, Object.values(c.gone).filter(id => !c.beats.some(b => b.id === id)), c.beats.map(b => b.id)]; });
    t.check("the chapter says of each of them where she goes on, and those are all there", JSON.stringify(told[0]) === JSON.stringify(GONE) && !told[1].length, JSON.stringify(told));
    const FACTS = { came: "with", cake: "six", ticket: 1, earring: "bubbe", missed: 3, crossed: "honked", crate: 1, waited: "again", own: 5 };
    const KINDS = {
      here: ["Go on", (id, f) => ({ ch: 6, beat: id, facts: f, done: [1, 2, 3, 4, 5], after: null, kept: null, at: {} })],
      aside: ["Back to where you were", (id, f) => ({ ch: 2, beat: "", facts: {}, done: [1, 2, 3, 4, 5], after: null, kept: { ch: 6, beat: id, facts: f, t: 9, after: null }, at: {} })],
      season: ["Season one", (id, f) => ({ ch: 7, beat: "", facts: {}, done: [1, 2, 3, 4, 5], after: null, kept: null, at: { 1: { ch: 6, beat: id, facts: f, t: 9, after: null, kept: null } } })],
      after: ["Go on", (id, f) => ({ ch: 0, beat: "", facts: f, done: [1, 2, 3, 4, 5, 6], after: [6, id], kept: null, at: {} })],
    };
    const press = async (what, label) => { if (!await t.until(`[...document.querySelectorAll("#screenCard button")].some(b => b.checkVisibility() && b.textContent.trim() === ${JSON.stringify(label)})`, `${what}: the first page has "${label}"`, 60000)) return false; await p.evaluate(l => [...document.querySelectorAll("#screenCard button")].find(b => b.textContent.trim() === l).click(), label); return true; };
    const into = async (kind, id, want, f, reload) => {
      const what = `${id}, ${kind}${f.went ? ", " + f.went : Object.keys(f).length ? "" : ", nothing written down"}`, [label, S] = KINDS[kind];
      await p.evaluate(async s => { const { setState } = await import("/3d/js/core/ctx.js"), { saveNow } = await import("/3d/js/core/save.js"), five = __lulu3d.ctx.five; five.stop(); Object.assign(five.S, JSON.parse(s)); saveNow(); setState("title"); }, JSON.stringify(S(id, f)));
      if (reload && !await page(what + ": the page again")) return false; const n = await t.L("__see.log.length");
      if (!await press(what, label) || !await t.until(`__see.log.length > ${n} && ${end}.first && __lulu3d.ctx.five.S.ch === 6`, what + ": it goes on", 240000)) return false;
      const q = JSON.parse(await t.L(`JSON.stringify({ id: ${end}.id, first: ${end}.first, beat: ${X}.S.beat, facts: ${X}.facts() })`)), lost = Object.keys(f).filter(k => JSON.stringify(f[k]) !== JSON.stringify(q.facts[k]));
      t.check(`${what}: she's in "${want}", it stands, and nothing is forgotten`, q.id === want && q.beat === want && !!q.first && !lost.length, JSON.stringify([q.id, q.beat, lost, q.facts])); return true;
    };
    let k = 0; for (const [id, want] of Object.entries(GONE)) for (const kind of ["here", "aside", "season"]) { const late = want === "thirtynine" || want === "comein", f = k % 3 === 2 ? {} : { ...FACTS, ...(late ? { went: k % 2 ? "them" : "lulu" } : {}) }; if (!await into(kind, id, want, f, k++ === 0)) return; }
    if (!await into("after", "whohas", "thirtynine", { ...FACTS, went: "lulu" }) || !await into("here", "nosuchscene", "everybody", FACTS)) return;
    // (the scene that stayed, kept by the game as it was before: it begins at its beginning, and goes on into the next one)
    for (const went of ["them", "lulu"]) if (!await into("here", "thirtynine", "thirtynine", { ...FACTS, went }, went === "them") || !await t.until(`${X}.S.beat === "comein"`, `thirtynine, ${went}: it goes on to the door`, 400000)) return;
    // and from there to the end
    if (!await into("here", "avenuek", "comein", { ...FACTS, went: "them" }, true)) return; const bad = await p.evaluate(async () => { const D = await import("/3d/js/features/fivemin/door.js"); return !!D.ledger().ended; }); t.check("the ledger doesn't know the end before it's the end", !bad);
    if (!await t.until(`${X}.S.done.includes(6) && ${X}.S.ch === 0`, "the chapter ends", 1800000)) return; const led = await p.evaluate(async () => (await import("/3d/js/features/fivemin/door.js")).ledger().ended);
    t.check("…and the ledger knows how it went", !!led && led.how === "them", JSON.stringify(led)); t.check("no errors", t.errors.length === errors0, t.errors.slice(errors0, errors0 + 3).join(" | "));
  },
};
