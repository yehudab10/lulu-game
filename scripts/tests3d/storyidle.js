// Story Mode: somebody who does nothing at all. In the thin street (Jerusalem) she's led to the next place after half a minute; that walk ends when the scene puts her somewhere else, and doesn't lead her back through the houses.
module.exports = {
  name: "storyidle", fast: false, viewport: { width: 480, height: 270 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = require("../lib/story.js")(t); await K.open(`&map=jerusalem&scene=thin&look=low`, null); await K.until(`__story.at === "jerusalem/thin" && __story.fade < 0.1`, "the thin street", 60);
    // (nothing is pressed; only what is said is read on)
    const idle = (cond, n) => K.L(`(async () => { for (let i = 0; i < ${n}; i++) { if (${cond}) return i; if (__story.talk.text) { const d = i % 8 === 0 ? "keydown" : i % 8 === 4 ? "keyup" : null; if (d) document.dispatchEvent(new KeyboardEvent(d, { code: "KeyE", bubbles: true })); } await __story.step(1, -1); } return -1; })()`);
    t.check("led along, she comes to the big street", await idle(`__story.G.her.x > 44`, 7000) >= 0, await K.L(`JSON.stringify([__story.at, __story.G.her.x, __story.G.her.z])`));
    const back = await idle(`__story.G.her.x < 43`, 700); t.check("there she stays: no old walk leads her away", back === -1, `${back} ` + await K.L(`JSON.stringify([__story.G.her.x, __story.G.her.z])`));
    t.check("and then she's led on to the old man at the gate", await idle(`/baker/.test(__story.talk.text)`, 1500) >= 0, await K.L(`JSON.stringify([__story.G.her.x, __story.G.her.z, __story.talk.text])`)); t.check("no trouble", await K.L(`!__story.T.trouble && !__story.T.err`));
  },
};
