// Story Mode: an impatient thumb. It only taps, every half second, never holds, never walks: it gets through every scene of Egypt all the same. (A wait that starts over with every press would keep it there for ever: hold.js › long.)
module.exports = {
  name: "storythumb", viewport: { width: 390, height: 844 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = require("../lib/story.js")(t); await K.open("&map=egypt&gray=1", null); const seen = []; let last = "", since = 0, now = 0;
    for (let q = 0; q < 900; q++) {
      const [at, end, text, bad, time] = await K.L(`(async () => { for (let i = 0; i < 90 && !(__story.menu.open && __story.at); i++) { __btn(0, i % 15 < 4 ? 1 : 0); await __story.step(1, -1); } return [__story.at, __story.menu.open, __story.talk.text + " | " + (__story.G && __story.G.offered), __story.T.trouble || String(__story.T.err || ""), Math.round(__story.T.time)]; })()`); now = time;
      if (at !== last) { if (last) seen.push(`${last.split("/")[1]} ${now - since}`); last = at; since = now; } if (end || bad) { t.check("no trouble", !bad, bad); break; } if (now - since > 330) { t.check(`the thumb gets out of ${at}`, false, text); break; }
    }
    console.log("    " + seen.join(" · ")); t.check("it comes to the end of the chapter", await K.L(`__story.menu.open`) && seen.length >= 19, seen.length + " " + last);
    // somebody who holds for a second now and then, never long enough for the first piece of a sentence: from the third time on it goes on where it stopped
    await K.open("&map=egypt&scene=rope&gray=1", null); await K.bot(); await K.L(`(__bot.menu = false, __bot.tell = 0, 1)`);
    const s = await K.L(`(async () => { for (let i = 0; i < 1500 && !__story.talk.telling; i++) { __btn(0, i % 12 < 4 ? 1 : 0); await __story.step(1, -1); } __btn(0, 0); const t0 = __story.T.time; let i = 0; for (; i < 2400 && __story.talk.telling; i++) { __btn(0, i % 75 < 30 ? 1 : 0); await __story.step(1, -1); } __btn(0, 0); return +(i / 30).toFixed(1); })()`);
    t.check("holding for a second now and then gets a sentence said, too", s > 2 && s < 20, s + " s");
    // somebody who presses long and lets go, on and on in a rhythm, isn't held for ever by the hand round the rope
    await K.open("&map=egypt&scene=rope&gray=1", null); await K.bot(); await K.L(`(__bot.menu = false, 1)`); await K.play(`!!__story.G && __story.G.things.has("fist")`, "the hand round the rope", 160); await K.L(`(__btn(0, 0), 1)`);
    const r = await K.L(`(async () => { let i = 0; for (; i < 1800 && __story.G && __story.G.things.has("fist"); i++) { __btn(0, i % 45 < 22 ? 1 : 0); await __story.step(1, -1); } __btn(0, 0); return +(i / 30).toFixed(1); })()`); t.check("pressing in a rhythm lets go, too", r > 3 && r < 20, r + " s");
  },
};
