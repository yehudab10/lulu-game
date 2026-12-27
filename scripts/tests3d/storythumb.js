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
  },
};
