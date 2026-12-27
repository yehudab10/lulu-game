// 📖 THE DOOR TO STORY MODE (features/webdoor, features/story/door.js): shut for players; with ?story=1 a second entry on the title, on the website only; a player who doesn't open it downloads nothing
// of it; the way there, a line, out again to the title, and nothing in the game's own save has moved.
const lib = require("../lib/story.js");
module.exports = {
  name: "storydoor", viewport: { width: 844, height: 390 }, query: "", save2d: { totalCoins: 77, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" }, save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = lib(t), got = []; t.page.on("request", r => got.push(new URL(r.url()).pathname)); const story = L => L.filter(u => /\/story(\.html|\/)/.test(u));
    const has = () => t.L(`[...document.querySelectorAll("#screenCard button")].some(b => /Story Mode/.test(b.textContent) && b.offsetWidth > 0)`);
    await t.frames(20); t.check("no entry without the switch", !await has() && !(await t.titleItems()).some(x => /Story Mode/.test(x))); const early = await t.L(`performance.getEntriesByType("resource").map(r => new URL(r.name).pathname)`); t.check("…and not one file of it was asked for", !story(early).length, story(early).join());
    got.length = 0; await t.boot("&story=1"); await t.until(`__lulu3d.titleLabels().some(i => i.id === "story")`, "the entry is there", 10000); await t.frames(6); t.check("a second entry on the title", await has()); await t.shot("title"); t.check("…and until it's opened only the door's own file", story(got).join() === "/3d/js/features/story/door.js", story(got).join());
    const app = await t.L(`(async () => { const g = await import("./js/features/webdoor/gate.js"), o = [g.storyAllowed()]; for (const c of [{ isNativePlatform: () => true }, { getPlatform: () => "ios" }, {}]) { window.Capacitor = c; o.push(g.storyAllowed()); } const seen = __lulu3d.titleLabels().some(i => i.id === "story"); delete window.Capacitor; o.push(g.storyAllowed()); return [o, seen]; })()`);
    t.check("asked at every door: in anything like an app the answer is no, and the entry goes", JSON.stringify(app) === "[[true,false,false,false,true],false]", JSON.stringify(app));
    const keep = () => t.L(`JSON.stringify([localStorage.luluSaveV2, localStorage.lulu3dSave])`); await Promise.all([t.page.waitForURL(/story\.html/, { timeout: 30000 }), t.L(`setTimeout(() => [...document.querySelectorAll("#screenCard button")].find(b => /Story Mode/.test(b.textContent)).click(), 0)`)]); await t.page.waitForFunction(() => window.__story, null, { timeout: 30000 }); t.check("the story is a page of its own", !await t.L(`!!window.__lulu3d`));
    const a = await keep(); await K.until(`__story.at === "home/evening" && __story.fade < 1`, "her house in Midwood"); await K.step(60); await K.shot("home"); t.check("…which starts at home", /Midwood|drawer/.test(await K.L(`__story.talk.noteText + __story.talk.text`)));
    const b = await keep(); await Promise.all([t.page.waitForURL(/\/3d\/\?/, { timeout: 30000 }), t.L(`setTimeout(() => __story.leave(), 0)`)]); t.check("the game's save is letter for letter what it was", a === b); await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "out: the game's title again", 120000); t.check("her coins are her coins", await t.L(`__lulu3d.wallet.coins`) === 77);
    await t.page.goto(new URL("story.html?test", t.page.url()).href); await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "the page's address without the switch leads back to the game", 120000);
  },
};
