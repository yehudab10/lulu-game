// features/story/talk.js — words on the glass: a line and who says it (always written, never by itself gone), a thought of hers, a note, and a choice. No answer is marked, none has a clock.
// Works by a tap anywhere, Enter / Space / E, ✕ / A; answers with the arrows, the D-pad, the stick or a finger.
const $ = id => document.getElementById(id), box = $("talk"), who = $("who"), line = $("line"), opts = $("opts"), note = $("note"), goal = $("goal");
let cur = null, age = 0, at = 0, list = [], tapped = false, noteT = 0;
const focus = i => { at = (i + list.length) % list.length; [...opts.children].forEach((b, k) => b.classList.toggle("focus", k === at)); const b = opts.children[at]; if (b) b.scrollIntoView({ block: "nearest" }); };
const HOLD = 0.35;      // (s: a tap meant for the line before isn't the answer to this one)
document.getElementById("scene").addEventListener("pointerup", () => { tapped = true; }); box.addEventListener("click", e => { if (!e.target.closest("button")) tapped = true; }); note.addEventListener("click", () => { tapped = true; });
const done = v => { const c = cur; cur = null; list = []; opts.textContent = ""; box.classList.remove("ask"); box.hidden = true; if (c) c.res(v); };
export const talk = {
    get open() { return !!cur; }, get asking() { return !!cur && list.length > 0; }, get text() { return cur ? (who.textContent ? who.textContent + ": " : "") + line.textContent : ""; }, get answers() { return [...opts.children].map(b => b.textContent); }, get noteText() { return note.classList.contains("on") ? note.textContent : ""; },
    /** One line; resolves when she has read it. */
    say(name, text, own) { return new Promise(res => { cur = { res }; age = 0; tapped = false; who.textContent = name || ""; line.textContent = text; box.classList.toggle("own", !!own); box.hidden = false; box.scrollTop = 0; }); },
    /** answers: [text, …] → which one. */
    ask(name, text, answers) { const p = this.say(name, text); list = answers; box.classList.add("ask"); answers.forEach((t, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.addEventListener("click", () => { if (cur && age > HOLD) done(i); }); b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") focus(i); }); opts.appendChild(b); }); focus(0); return p; },
    /** A line in the middle of the picture (a place, a year), over anything; it goes by itself after `s` seconds or with a tap. */
    note(text, s) { note.textContent = text || ""; note.classList.toggle("on", !!text); noteT = text ? s : 0; tapped = false; },
    noteUp: () => noteT > 0,
    goal(text) { if (text) goal.textContent = text; goal.classList.toggle("on", !!text); },
    pick(i) { if (this.asking) done(i); },
    /** → true when this frame's press was for the words. */
    update(dt, P) {
        age += dt; const go = P.confirm || P.interact || tapped; tapped = false; if (noteT > 0) { noteT -= dt; if (noteT <= 0 || (go && !cur)) { noteT = 0; note.classList.remove("on"); return !!go; } }
        if (!cur) return false; if (!list.length) { if (go && age > HOLD) done(0); return true; }
        if (P.up || P.navLeft) focus(at - 1); else if (P.down || P.navRight) focus(at + 1); else if ((P.confirm || P.interact) && age > HOLD) done(at); return true;
    },
    clear() { if (cur) { cur = null; } list = []; opts.textContent = ""; box.hidden = true; box.classList.remove("ask"); note.classList.remove("on"); noteT = 0; goal.classList.remove("on"); },
};
