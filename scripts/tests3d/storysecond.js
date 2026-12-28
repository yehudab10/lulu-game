// Story Mode, chapter 2 as it is told the second time (features/story/jerusalem2, &map=jerusalem2): played by the bot from the flour to the last word, scene after scene, and the night once more with the other girl.
// What is looked at: every scene is reached in its order, nothing goes wrong and nothing is over the budget in any of them, the cloak decides who she is from then on, and who is named in the field.
module.exports = {
  name: "storysecond", viewport: { width: 844, height: 390 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = require("../lib/story.js")(t), open = async s => { await K.open(`&map=jerusalem2&scene=${s}`, null); await K.bot(); await K.L(`(__bot.menu = false, 1)`); };
    const fine = async l => t.check(l, await K.L(`!__story.T.trouble && !__story.T.err && !__story.T.over.length && !__story.T.slips.length`), await K.L(`JSON.stringify([__story.T.trouble, String(__story.T.err || ""), __story.T.over, __story.T.slips.map(String), __story.T.most])`));
    // the way through it, as the script itself says it (a scene that's added later is played, too)
    const order = JSON.parse(await (async () => { await open("flour"); return K.L(`import("/3d/js/features/story/jerusalem2/script.js").then(m => { const S = m.default.scenes, L = []; let s = m.default.first; while (s && !L.includes(s)) { L.push(s); const f = JSON.stringify(S[s].beats).match(/"to":"([a-z0-9]+)"\\}\\]$/); s = f && f[1]; } return JSON.stringify([L, Object.keys(S)]); })`); })());
    t.check("one way through, and every scene lies on it", order[0].length === order[1].length && order[0][order[0].length - 1] === "morning", JSON.stringify([order[0], order[1].filter(s => !order[0].includes(s))]));
    // ── from the flour to the field ──
    for (const s of order[0].slice(1)) if (!await K.play(`__story.at === "jerusalem2/${s}"`, `on to ${s}`, 300, { pick: 0, tell: 4 })) return fine("no trouble as far as that");
    t.check("the cloak went to Miriam: it's she who's out here", await K.L(`__story.G.who`) === "miri", await K.L(`__story.G.who`));
    await K.play(`/spin/.test(__story.talk.text)`, "does it still spin", 90); await K.shot("morning"); await K.play(`/always thought/.test(__story.talk.text)`, "the last word", 120, { tell: 4 }); await fine("no trouble from the first scene to the last");
    // ── the other girl ──
    await open("lid"); await K.play(`__story.talk.asking`, "the cloak", 120); await K.shot("cloak"); t.check("two answers, and neither of them marked", await K.L(`__story.talk.answers.length`) === 2); await K.play(`__story.at === "jerusalem2/below" && !!__story.G.who`, "down", 120, { pick: 1, tell: 4 });
    t.check("she put it on herself: Shappira goes", await K.L(`__story.G.who`) === "grown", await K.L(`__story.G.who`)); await K.play(`/Are Ima and Miriam/.test(__story.talk.text)`, "he asks after the two who stayed", 300); await K.shot("field"); await K.play(`/exactly how Abba/.test(__story.talk.text)`, "Abba's song", 200, { tell: 4 }); await K.play(`/always thought/.test(__story.talk.text)`, "the last word again", 200); await fine("no trouble with the other girl");
  },
};
