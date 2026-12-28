// Story Mode: something isn't there (a place, a person, a light): for a player the story goes on without it and writes it down; only for a test it's an error. (&soft = the page behaves in a test as it does for a player.)
module.exports = {
  name: "storyslip", viewport: { width: 480, height: 270 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = require("../lib/story.js")(t), hurt = `(() => { const s = __story.G.chapter.script.scenes.asking, B = s.beats; B.splice(1, 0, { face: "nobody", to: "her" }, { place: "hadas", at: "nowhere" }, { light: "none" }, { walk: "grandpa", to: "nowhere either" }, { pose: "nobody", as: "sit" }, { give: "drill", to: "nobody" }); __story.G.chapter.script.scenes.street.beats.pop(); return B.length; })()`;
    await K.open("&map=egypt&scene=tomorrow&gray=1&soft", null); await K.bot(); await K.L(`(__bot.menu = false, 1)`); await K.until(`!!__story.G && __story.at === "egypt/tomorrow"`, "the chapter", 40); await K.L(hurt); await K.L(`(__story.go("egypt", { scene: "asking", i: 0 }), 1)`); await K.until(`__story.at === "egypt/asking" && __story.fade < 0.2`, "a scene with six things wrong", 40);
    await K.play(`__story.at === "egypt/street"`, "on to the next scene all the same", 200); const s = await K.L(`JSON.stringify(__story.T.slips)`); t.check("it's all written down, and nothing stopped", JSON.parse(s).length >= 5 && await K.L(`!__story.T.trouble && !__story.T.err`), s);
    await K.play(`__story.at === "egypt/asked"`, "a scene without an end goes on to the one after it", 120);
    await K.open("&map=egypt&scene=tomorrow&gray=1", null); await K.until(`!!__story.G && __story.at === "egypt/tomorrow" && __story.fade < 0.5`, "strict", 40); t.check("in a test a missing place is an error", await K.L(`(() => { try { __story.G.at("nowhere"); return false; } catch (e) { return /no spot/.test(e.message); } })()`));
  },
};
