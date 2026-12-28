// features/story/talk.js — words on the glass: a line and who says it (always written, never by itself gone), a thought of hers, a note, and a choice. No answer is marked, none has a clock.
// Works by a tap anywhere, Enter / Space / E, ✕ / A; answers with the arrows, the D-pad, the stick or a finger.
import { sound } from "./sound.js";
const $ = id => document.getElementById(id), box = $("talk"), who = $("who"), line = $("line"), opts = $("opts"), note = $("note"), goal = $("goal");
let cur = null, age = 0, at = 0, list = [], tapped = false, noteT = 0;
const focus = i => { at = (i + list.length) % list.length; [...opts.children].forEach((b, k) => b.classList.toggle("focus", k === at)); const b = opts.children[at]; if (b) b.scrollIntoView({ block: "nearest" }); };
const HOLD = 0.35;      // (s: a tap meant for the line before isn't the answer to this one)
document.getElementById("scene").addEventListener("pointerup", () => { tapped = true; }); box.addEventListener("click", e => { if (!e.target.closest("button")) tapped = true; }); note.addEventListener("click", () => { tapped = true; });
// ── a sentence she says herself, word by word while the button is held; let go = she stops at the last place to breathe she has reached ──
const PACE = 3.4, WAIT = [11, 13];      // (words a second · how long somebody waits for her to begin, then once more after asking again)
let tell = null, by = 0;
function paintTell() { const T = tell; line.textContent = ""; let n = 0; T.parts.forEach((p, i) => { if (i) { const d = document.createElement("i"); d.className = "dot" + (T.at >= i ? " by" : ""); line.append(" ", d, " "); } for (const w of p.split(" ")) { const e = document.createElement("span"); e.textContent = w + " "; e.className = T.over ? (n < T.ends[T.at - 1] ? "said" : "gone") : n < T.words ? "said" : ""; line.appendChild(e); n++; } }); }
function stepTell(dt, down) {
    if (tell.took) { tell.at = -1; tell.over = 0.01; }
    const T = tell; if (T.over) { if ((T.over -= dt) <= 0) { tell = null; box.classList.remove("tell"); done(T.at); } return; }
    if (!down || (T.old += dt) > 0.6) T.armed = true; else if (!T.armed) down = false;       // (still held from the line before: that wasn't meant for this; held on for longer it is)
    const w0 = Math.floor(T.words); if (down) { if ((T.press += dt) > 0.35) { T.quiet = 0; T.taps = 0; } else T.quiet += dt; T.words = Math.min(T.ends.at(-1), T.words + dt * PACE); while (T.at < T.ends.length && T.words >= T.ends[T.at]) T.at++; } else { if (T.press > 0 && T.press <= 0.35) T.taps++; else if (T.press > 0.35 && !T.at) T.tries++; T.press = 0; T.quiet += dt; }
    if (T.at === T.ends.length || (!down && T.at > 0 && T.words > 0)) T.over = 1.5; else if (!down && T.words > 0 && T.taps < 6 && T.tries < 3) T.words = 0;      /* (somebody who only taps: from the seventh on every tap is a bit of a word · somebody who holds now and then: from the third time on she goes on where she stopped) */
    else if (!down && T.words > 0) { if (T.quiet > WAIT[0]) { T.words = T.tries = T.taps = 0; T.quiet = 0; } } else if (T.quiet > WAIT[T.asked] && !(T.stay && (T.asked || !T.again))) { if (!T.asked && (T.again || !T.stay)) { T.asked = 1; T.quiet = 0; if (T.again) who.textContent = T.again; } else { T.over = 0.8; } }
    if (Math.floor(T.words) !== w0 || T.over || !down) paintTell();
}
const done = v => { sound.speak(null); const c = cur; cur = null; list = []; opts.textContent = ""; box.classList.remove("ask"); box.hidden = true; if (c) c.res(v); };
export const talk = {
    get open() { return !!cur; }, get asking() { return !!cur && list.length > 0; }, get text() { return cur ? (who.textContent ? who.textContent + ": " : "") + line.textContent : ""; }, get answers() { return [...opts.children].map(b => b.textContent); }, get noteText() { return note.classList.contains("on") ? note.textContent : ""; },
    /** One line; resolves when she has read it. id: its own piece of the scene's voice file (check.js › lineId), when there is one; the words are always written, and going on stops the voice. */
    say(name, text, own, id) { line.style.fontSize = ""; sound.speak(id); by = 0; box.classList.remove("aside"); return new Promise(res => { cur = { res }; age = 0; tapped = false; who.textContent = name || ""; line.textContent = text; box.classList.toggle("own", !!own); box.hidden = false; box.scrollTop = 0; }); },
    /** A line said while her hands are busy: it comes, stays long enough to be read twice, goes by itself, and takes no tap. A real line pushes it away. */
    aside(name, text, id) { if (cur) return; who.textContent = name || ""; line.textContent = text; opts.textContent = ""; box.classList.remove("own", "ask", "tell"); box.classList.add("aside"); box.hidden = false; by = Math.max(2.8, 1.4 + text.length * 0.075, (id = sound.speak(id) || 0) + 0.5); if (document.body.classList.contains("toy")) { /* (one line: as much smaller as it takes, down to three quarters) */ line.style.fontSize = ""; const w = line.scrollWidth, h = line.clientWidth; box.classList.toggle("two", w * 0.74 > h); if (w > h) line.style.fontSize = Math.max(0.74, h / w * 0.99) + "em"; } else line.style.fontSize = ""; return id; /* (how long the voice is) */ }, get asideText() { return by > 0 ? (who.textContent ? who.textContent + ": " : "") + line.textContent : ""; },
    get telling() { return tell && !tell.over ? tell : null; },
    /** parts: ["We're going away", "because …", …] → how many of them she said (0 = nothing: an answer too). */
    tell(name, parts, o = {}) { const ends = []; let n = 0; for (const p of parts) ends.push(n += p.split(" ").length); const r = this.say(name, "", false); tell = { parts, ends, words: 0, at: 0, quiet: 0, asked: 0, over: 0, press: 0, taps: 0, tries: 0, old: 0, again: o.again || "", stay: !!o.stay, or: 0, from: name }; box.classList.add("tell"); paintTell(); return r; },
    /** A sentence that comes piece by piece with something her hands do: the first n parts are said, the rest is not there yet (rest: true = it stands there pale). null = away. */
    saying(name, parts, n, rest) { if (name === null) { box.classList.remove("tell", "aside"); box.hidden = true; line.textContent = ""; return; } by = 0; box.classList.remove("own", "ask", "heard"); box.classList.add("tell", "aside"); box.hidden = false; who.textContent = name; opts.textContent = ""; line.textContent = ""; parts.forEach((p, i) => { if (i >= n && !rest) return; if (i) { const d = document.createElement("i"); d.className = "dot by"; line.append(" ", d, " "); } const e = document.createElement("span"); e.textContent = p; e.className = i < n ? "said" : ""; line.appendChild(e); }); },
    /** What her ear gets of a line behind a wall: words, which of them came through, where her ear is (0…1), is something in the way. null = it's over. */
    heard(name, words, ok, ear, noisy) { if (name === null) { box.hidden = true; box.classList.remove("heard"); return; } box.hidden = false; box.classList.add("heard"); who.textContent = name; const k = ok.map(Number).join("") + words.length; if (this._k !== k + words[0]) { this._k = k + words[0]; line.textContent = ""; words.forEach((w, i) => { const e = document.createElement("span"); e.textContent = ok[i] ? w + " " : "… "; e.className = ok[i] ? "said" : ""; line.appendChild(e); }); } box.style.setProperty("--ear", ear); box.classList.toggle("noisy", noisy); },
    /** answers: [text, …] → which one. */
    ask(name, text, answers, id) { const p = this.say(name, text, false, id); list = answers; box.classList.add("ask"); answers.forEach((t, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.addEventListener("click", () => { if (cur && age > HOLD) done(i); }); b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") focus(i); }); opts.appendChild(b); }); focus(0); return p; },
    /** A line in the middle of the picture (a place, a year), over anything; it goes by itself after `s` seconds or with a tap. */
    note(text, s) { note.textContent = text || ""; note.classList.toggle("on", !!text); noteT = text ? s : 0; tapped = false; },
    noteUp: () => noteT > 0,
    goal(text) { if (text) goal.textContent = text; goal.classList.toggle("on", !!text); if (!text) setTimeout(() => { if (!goal.classList.contains("on")) goal.textContent = ""; }, 500); },
    pick(i) { if (this.asking) done(i); },
    /** → true when this frame's press was for the words. */
    update(dt, P, down = false, under = null) {
        if (by > 0 && !cur && (by -= dt) <= 0) { box.hidden = true; box.classList.remove("aside"); } age += dt; if (tell) { stepTell(dt, down); tapped = false; return true; } const go = under ? under.wound && age > 1.2 + (line.textContent.length * 0.055) : P.confirm || P.interact || tapped; tapped = false; if (noteT > 0) { noteT -= dt; if (noteT <= 0 || (go && !cur)) { noteT = 0; note.classList.remove("on"); return go ? "note" : false; } }
        if (!cur) return false; if (!list.length) { if (go && age > HOLD) done(0); return true; }
        if (P.up || P.navLeft) focus(at - 1); else if (P.down || P.navRight) focus(at + 1); else if ((P.confirm || P.interact) && age > HOLD) done(at); return true;
    },
    clear() { sound.speak(null); tell = null; by = 0; box.classList.remove("aside"); box.classList.remove("tell", "heard"); if (cur) { cur = null; } list = []; opts.textContent = ""; box.hidden = true; box.classList.remove("ask"); note.classList.remove("on"); noteT = 0; goal.classList.remove("on"); },
};
