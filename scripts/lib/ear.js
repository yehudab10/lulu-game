// For the music tests (music, musicdoors): run in the page before the game loads.
// Counts what is REALLY sounding, at every start / stop / volume change (nothing between two changes is missed): log = every song that started,
// both = ms with two of them audible. late = ms until a play() comes through; a pause() before that is lost, as on a slow phone.
module.exports = `(() => { const P = HTMLMediaElement.prototype, play = P.play, pause = P.pause, V = Object.getOwnPropertyDescriptor(P, "volume"), on = new Map(), E = window.__ear = { late: 0, log: [], both: 0, most: 0, bad: "" }; let at = performance.now(), n = 0;
  const name = el => (el.dataset.src || "").split("/").pop();
  const count = () => { const t = performance.now(); if (n > 1) E.both += Math.max(1, t - at); at = t; const L = [...on.keys()].filter(el => name(el) && !el.muted && (on.get(el) > 0.01)); n = L.length; if (n > E.most) { E.most = n; E.bad = L.map(name).join(" + "); } };
  E.reset = () => { E.both = E.most = 0; E.bad = ""; E.log.length = 0; count(); }; E.count = count;
  const start = el => { const p = play.call(el); if (!el.paused) { if (!on.has(el) && name(el)) E.log.push(name(el)); on.set(el, V.get.call(el)); count(); } return p; };
  P.play = function () { if (!E.late || !name(this)) return start(this); return new Promise((ok, no) => setTimeout(() => start(this).then(ok, no), E.late)); };
  P.pause = function () { pause.call(this); on.delete(this); count(); };
  E.setV = (el, v) => { V.set.call(el, v); if (on.has(el)) { on.set(el, v); count(); } };
  Object.defineProperty(P, "volume", { configurable: true, get() { return V.get.call(this); }, set(v) { E.setV(this, v); } });
  E.byItself = src => { for (const el of E.all) if (name(el) === src) return start(el), true; return false; };
  E.all = new Set(); const A = window.Audio; window.Audio = function (...a) { const el = new A(...a); E.all.add(el); return el; }; window.Audio.prototype = A.prototype; return true; })();`;
