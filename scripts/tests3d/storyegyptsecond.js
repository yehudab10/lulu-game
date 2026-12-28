// Story Mode, chapter 1 as it is told the second time (features/story/egypt2, &map=egypt2): played by the bot from the lamb to the last word, scene after scene, and the night of the knock once more with the door opened.
// What is looked at: every scene is reached in its order, nothing goes wrong and nothing is over the budget in any of them, and whoever asks for the boy sees Atara's face.
module.exports = {
  name: "storyegyptsecond", viewport: { width: 844, height: 390 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = require("../lib/story.js")(t), open = async s => { await K.open(`&map=egypt2&scene=${s}`, null); await K.bot(); await K.L(`(__bot.menu = false, 1)`); };
    const fine = async l => t.check(l, await K.L(`!__story.T.trouble && !__story.T.err && !__story.T.over.length && !__story.T.slips.length`), await K.L(`JSON.stringify([__story.T.trouble, String(__story.T.err || ""), __story.T.over, __story.T.slips.map(String), __story.T.most])`));
    await open("tomorrow"); await K.until(`__story.at === "egypt2/tomorrow"`, "the first scene", 60); const order = JSON.parse(await K.L(`import("/3d/js/features/story/egypt2/script.js").then(m => JSON.stringify(Object.keys(m.default.scenes)))`)); t.check("twenty scenes", order.length === 20, order.join());
    // ── from the lamb to the road ──
    const seen = new Set(["tomorrow"]); let last = "tomorrow"; for (let i = 0; i < order.length + 4; i++) { if (!await K.play(`/^egypt2\\/\\w/.test(__story.at) && __story.at !== "egypt2/${last}" || /just chipped/.test(__story.talk.text)`, `on from ${last}`, 300, { pick: 0, tell: 4 })) return fine("no trouble as far as that"); last = (await K.L(`__story.at`)).split("/")[1]; if (seen.has(last)) break; seen.add(last); }
    t.check("one way through, and every scene lies on it", order.every(s => seen.has(s)), order.filter(s => !seen.has(s)).join()); await K.play(`/just chipped/.test(__story.talk.text)`, "the last word", 120); await K.shot("chipped"); await fine("no trouble from the first scene to the last");
    // ── the knock: the door opened ──
    await open("knock"); await K.play(`/could he sit with you/.test(__story.talk.text)`, "she asks", 60); await K.shot("asks"); const S = JSON.parse(await K.L(`(() => { const c = __story.G.camera.cam.position, h = __story.G.her, a = Math.atan2(c.x - h.x, c.z - h.z) - h.face; return JSON.stringify(Math.abs(Math.atan2(Math.sin(a), Math.cos(a)))); })()`)); t.check("one sees her face from the side, not her back", S < 2, S.toFixed(2));
    const took = `(() => { const T = __story.talk.telling; if (T) T.took = true; return /And you\\?/.test(__story.talk.text); })()`; await K.play(took, "she lets him in", 90); await K.shot("andyou"); await K.play(`/Give him back/.test(__story.talk.text)`, "and Meryt comes for him", 240, { tell: 4 }); await K.play(`__story.at !== "egypt2/knock"`, "the night goes on", 240); await fine("no trouble with the door open");
  },
};
