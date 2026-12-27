// 📖 THE STORY'S OWN DRAWER (features/story/drawer.js), from both sides: a refresh, a shut tab, a phone call bring her back to the last quiet moment with what she carried and decided; an unreadable or newer
// save is kept aside; the game's save is never written by the story, and the game never writes the story's.
const lib = require("../lib/story.js"), path = require("path"), { pathToFileURL } = require("url");
module.exports = {
  name: "storysave", fast: false, viewport: { width: 480, height: 270 }, query: "&story=1&enable=foot,town,openworld,law,realestate,family", save2d: { totalCoins: 321, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" }, save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = lib(t), { read, V } = await import(pathToFileURL(path.resolve(__dirname, "../../3d/js/features/story/drawer.js")).href);
    t.check("no save, an old one, junk, a list, one from a newer page", read(null).at === null && read(`{"v":1,"at":{"map":"x"}}`).at.map === "x" && read("{{") === null && read("[1]") === null && read(`{"v":${V + 1}}`) === null && read(`{"at":1}`) === null && read(`{"v":1,"at":7,"set":{"text":1.5}}`).set.sound === true);
    // ── the game's side: PLAY for a while, the story's drawer isn't touched ──
    await t.L(`(localStorage.lulu3dStory = JSON.stringify({ v: 1, at: null, facts: { x: { a: 1 } }, done: {}, set: {} }), window.__was = localStorage.lulu3dStory, __lulu3d.startRun({ mode: "cruise", quick: true }), 1)`); await t.frames(90); await t.L(`(__lulu3d.wallet.add(4), 1)`); await t.frames(60); t.check("an hour in the open world doesn't touch the story's drawer", await t.L(`localStorage.lulu3dStory === window.__was`));
    await t.L(`(__lulu3d.endRun("quit"), __lulu3d.setState("title"), 1)`); await t.frames(20); await t.page.goto(`${new URL(t.page.url()).origin}/3d/style3d.css`);
    // ── the story's side ──
    const game = () => t.L(`JSON.stringify(Object.entries(localStorage).filter(([k]) => !/^lulu3dStory/.test(k)).sort())`); const g0 = await game(); await K.open("&map=graya", null); await K.L(`(__bot.want = ["bread", "candle"], 1)`);
    await K.play(`__story.G && __story.G.carry.length === 2 && __story.S.at && __story.at === "graya/street"`, "in the street with two things", 150); await K.play(`__story.S.at.scene === "street" && __story.S.at.i > 6`, "past a quiet moment", 60); const was = await K.saved(), her = await K.L(`[__story.G.her.x, __story.G.her.z]`);
    await K.step(20); await t.page.reload(); await t.page.waitForFunction(() => window.__story); await K.until(`__story.at === "graya/street" && __story.fade < 1`, "after a refresh: the same street"); const now = await K.L(`({ carry: __story.G.carry, her: [__story.G.her.x, __story.G.her.z], facts: __story.G.facts, text: __story.talk.text, folk: [...__story.G.folk.keys()] })`);
    t.check("…with what she carried and decided, where she stood", now.carry.join() === "bread,candle" && now.facts.has_candle === 1 && Object.keys(now.facts).some(k => /^chose/.test(k)) && Math.hypot(now.her[0] - was.at.her[0], now.her[1] - was.at.her[1]) < 0.3, JSON.stringify([was.at.her, now])); await K.step(20); t.check("…and the story goes on from there, not from the scene's start", /coming down/.test(await K.L(`__story.talk.text`)), await K.L(`__story.talk.text`));
    // ── put away and taken out again (a call): paused, nothing runs on ──
    const t0 = await K.L(`(Object.defineProperty(document, "hidden", { configurable: true, get: () => true }), document.dispatchEvent(new Event("visibilitychange")), __story.G.folk.size && [__story.paused, __story.talk.text])`); await K.step(60); t.check("a phone call: it stands still", t0[0] === true && await K.L(`__story.menu.open && __story.talk.text`) === t0[1]); await K.L(`(delete document.hidden, __story.resume(), 1)`); await K.step(4); t.check("…and goes on", !await K.L(`__story.paused`));
    // ── a save nobody can read; a scene that isn't there any more ──
    const g1 = await game(); t.check("the game's saves are letter for letter what they were", g0 === g1);
    await K.open("", { v: 99, at: { map: "graya" } }); await K.until(`__story.at === "home/empty"`, "a save from a newer page: she starts at home"); t.check("…and it's kept aside", await t.L(`JSON.parse(localStorage.lulu3dStory_old).v`) === 99);
    await K.open("", { v: 1, at: { map: "graya", scene: "attic", i: 3, her: [0, 0, 0] } }); await K.until(`__story.at === "graya/room" && __story.fade < 1`, "a scene that was taken out of the script: the chapter from its start"); t.check("no trouble on the way", await K.L(`!__story.T.trouble && !__story.T.err`), await K.L(`String(__story.T.trouble)`));
    await t.page.goto(`${new URL(t.page.url()).origin}/3d/?test&story=1`); await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "the game again", 120000); t.check("her coins: what she had when she left", await t.L(`__lulu3d.wallet.coins`) === 325);
  },
};
