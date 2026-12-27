// The corner's own script, with three doors in it: how long each part of the talk lasts and what the mouth does comes from outside (window.CUES), the words come up with the voice, and one may look at where the talk is. The file on disk stays as it is.
const rep = (s, a, b) => { if (s.split(a).length !== 2) throw new Error("not once: " + a); return s.replace(a, () => b); };
exports.patch = s => {
  s = rep(s, "T.end = a.say(text) + .95;", "T.end = window.CUES ? window.CUES.play(T.i, a) : a.say(text) + .95;");
  s = rep(s, "T.end = o.gap;", "T.end = window.CUES ? window.CUES.play(T.i, null) : o.gap;");
  s = rep(s, "let talk = null;", "let talk = null; window.TALK = () => talk;");
  s = rep(s, "camera(dt); }\nwindow.step = (n,", `camera(dt); if (window.CUES) { const c = talk && window.CUES[talk.i]; line.style.transition = "none"; line.style.opacity = c && c.at != null ? Math.max(0, Math.min(1, (talk.t - c.at + .25) / .25, (talk.end - talk.t) / .2)) : 0; } }
if (window.CUES) window.CUES.play = (i, a) => { const c = window.CUES[i]; if (a && c.mouth && c.mouth.length) a.face.say_ = { L: c.mouth, i: 0, t: 0 }; return c.secs; };
window.step = (n,`);
  return s;
};
