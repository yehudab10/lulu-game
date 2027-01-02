// TWO STATES WITH THE SAME NAME: whichever file is loaded last takes the other one's place. That's how 5.7 stayed black for good for whoever had looked at season two before (both had an "smHold").
// 1. Every state's name is there once in the files (but for those that take another one's place on purpose: SAME). 2. 5.7, then season two, then 5.7 again (the file that came last is season two's then: that was the black one), and season two again: all of them come up.
const fs = require("fs"), path = require("path");
const SAME = ["title"];
const files = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(path.join(d, e.name)) : /\.js$/.test(e.name) ? [path.join(d, e.name)] : []);
module.exports = {
  name: "fivenames2", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const at = {}; for (const f of files(path.join(__dirname, "../../3d/js"))) for (const m of fs.readFileSync(f, "utf8").replace(/^\s*\/\/.*$/gm, "").matchAll(/registerState\("(\w+)"/g)) (at[m[1]] = at[m[1]] || []).push(path.basename(f));
    const twice = Object.entries(at).filter(([n, l]) => l.length > 1 && !SAME.includes(n)).map(([n, l]) => `${n}: ${l.join(" + ")}`); t.check("every state has a name of its own", Object.keys(at).length > 50 && !twice.length, twice.join(" ¦ "));
    await t.page.goto(`${new URL(t.page.url()).origin}/3d/storymode.html?test&storymode=1`); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 150000)) return;
    const X = "__lulu3d.ctx.five", veil = `+((document.getElementById("smVeil") || { style: {} }).style.opacity || 0)`;
    for (const [ch, id, say] of [[5, "hold", "5.7"], [8, null, "then season two"], [5, "hold", "5.7 again"], [8, null, "season two again"]]) {
      const beat = id || await t.page.evaluate(async n => (await import(`/3d/js/features/fivemin/ch${n}.js`))["CH" + n].beats[0].id, ch);
      await t.game(`(ctx.five.open = ${ch}, ctx.five.begin(${ch}), ctx.five.play(${JSON.stringify(beat)}), 0)`);
      const up = await t.until(`${X}.S.ch === ${ch} && ${X}.S.t > 0.5 && !!__lulu3d.ctx.view && !__lulu3d.ctx.view.hold && !!__lulu3d.ctx.view.scene && ${veil} < 0.05`, `${say} comes up`, 90000);
      t.check(`${say} is there, not black`, up); if (!up) console.log("    " + JSON.stringify(await t.L(`[__lulu3d.state, ${X}.S.beat, ${X}.S.t, ${veil}]`)));
    }
    t.check("no errors", !t.errors.length, t.errors.slice(0, 3).join(" | "));
  },
};
