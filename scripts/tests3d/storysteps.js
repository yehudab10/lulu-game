// Story Mode, footsteps and takes (features/story/steps.js, sound.js › vary): a step when a foot comes down, on the ground that is there; without shoes another one; nobody who stands still is heard; and several takes of one
// sound never come twice running. The files here are other sounds of the chapter: what is tested is which one is asked for, and when.
module.exports = {
  name: "storysteps", fast: false, viewport: { width: 480, height: 270 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = require("../lib/story.js")(t), J = async e => JSON.parse(await K.L(e)); await K.open(`&map=graya`, null);
    await K.L(`import("/3d/js/features/story/jerusalem/chapter.js").then(({ default: c }) => { c.steps = { earth: ["hand-wood", "hand-clay"], stone: ["bread-cut", "stone-falls"], "stone-bare": ["salt", "clasp"] }; c.floors = { home: ["earth", { in: [7, -8, 14, 0], is: "stone" }] }; c.sounds = { ...c.sounds, takes: ["loaf-on", "loaf-off", "loaf-falls"] }; c.script.scenes.door.sounds.push("takes"); return 1; })`);
    await t.page.keyboard.press("ArrowUp"); await K.L(`(__story.go("jerusalem", { map: "jerusalem", scene: "door" }), 1)`); await K.until(`__story.at === "jerusalem/door" && __story.fade < 0.1 && __story.G.walking`, "the shop", 60); await t.page.keyboard.press("ArrowUp"); await K.L(`new Promise(r => setTimeout(() => r(1), 1200))`);
    const walk = (from, to, secs) => J(`(async () => { const G = __story.G, s = __story.sound; G.her.put(${from}, 0); G.halt(G.her); await __story.step(45, 1); s.heard = []; const n0 = s.heard.length; const p = G.stroll(G.her, [${to}], 1.0); let n = 0, was = null; const all = []; for (let i = 0; i < ${secs * 30}; i++) { await __story.step(1, 1); if (s.heard[0] && s.heard !== was) { all.push(s.heard[0]); was = s.heard; } } G.halt(G.her); p.catch(() => { }); return JSON.stringify(all); })()`);
    const real = await K.L(`!!__story.G.her.p.actor`), a = await walk("3, -5.2", "6, -5.2", 3); t.check("in the shop her steps are on beaten earth, one for each foot", real && a.length >= 4 && a.length <= 9 && a.every(k => /^hand-/.test(k)), a.join(" ")); t.check("no take comes twice running", a.every((k, i) => !i || k !== a[i - 1]), a.join(" "));
    const b = await walk("8.5, -5", "12, -5", 3); t.check("in the courtyard on stone, barefoot", b.length >= 4 && b.every(k => /salt|clasp/.test(k)), b.join(" "));
    await K.L(`(__story.G.her.p.shoes(true), 1)`); const c = await walk("8.5, -5", "12, -5", 3); t.check("in sandals it sounds like sandals", c.length >= 4 && c.every(k => /bread-cut|stone-falls/.test(k)), c.join(" "));
    const d = await J(`(async () => { __story.sound.heard = []; await __story.step(90, 3); return JSON.stringify(__story.sound.heard); })()`); t.check("who stands still isn't heard", d.length === 0, d.join(" "));
    const e = await J(`(() => { const s = __story.sound; s.heard = []; for (let i = 0; i < 10; i++) s.one("takes"); return JSON.stringify(s.heard); })()`); t.check("one name, several takes, never the same twice running", e.length === 10 && new Set(e).size === 3 && e.every((k, i) => !i || k !== e[i - 1]), e.join(" "));
    t.check("no trouble", await K.L(`!__story.T.trouble && !__story.T.err && !__story.T.over.length`), await K.L(`JSON.stringify([__story.T.trouble, String(__story.T.err || "")])`));
  },
};
