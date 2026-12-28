// The corner's own script, with two doors in it: the look's voice.js gets the voice of each part of the talk ({ part: { curve, text } }), and one may look at where the talk is. The talk keeps its own times. The file on disk stays as it is.
const rep = (s, a, b) => { if (s.split(a).length !== 2) throw new Error("not once: " + a); return s.replace(a, () => b); };
exports.patch = (s, curves) => {
  s = rep(s, "let talk = null;", "let talk = null; window.TALK = () => talk;");
  return curves ? rep(s, "T.end = a.say(text) + .95;", `T.end = a.say(text) + .95; { const c = (${JSON.stringify(curves)})[T.i]; if (c) a.say(c.text, { curve: c.curve, time: () => T.t }); else a.face.say_ = null; }`) : s;
};
