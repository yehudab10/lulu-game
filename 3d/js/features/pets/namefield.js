// features/pets/namefield.js — 🐾 THE NAME FIELD (one for every card that names a pet: the store's adopt card, the 🐾 row
// in the 📱). A normal text field — the phone's own keyboard on touch, the computer's on a desk — beside ONE 🎲 button that
// fills it with the next name on the pet system's list, so a pad / TV player never has to type. What she types is checked
// as she types (rules.js › checkName: the username blocklists) with the same polite line a username gets.
import { css } from "../../core/ctx.js";
import { NAMES } from "./data.js";
import * as R from "./rules.js";

css("petsname", `
.pets-nm { display: flex; align-items: stretch; gap: 6px; margin: 6px 0 0; }
.pets-nm label { flex: none; align-self: center; font-size: 12.5px; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; opacity: .6; padding: 0 2px 0 4px; }
.pets-nm input { flex: 1 1 auto; min-width: 0; height: 44px; box-sizing: border-box; border-radius: 14px; border: 2px solid rgba(43, 27, 46, .16); background: #fff; color: #2B1B2E; font: inherit; font-size: 17px; font-weight: 800; padding: 0 12px; outline: none; -webkit-user-select: text; user-select: text; }
.pets-nm input:focus, .pets-nm input.focus { border-color: #E91E63; box-shadow: 0 0 0 3px rgba(233, 30, 99, .18); }
.pets-nm input.bad { border-color: #E53935; }
.pets-nm input:disabled { opacity: .6; }
.pets-nm .btn.pets-nm-dice { flex: none; width: 48px; min-width: 48px; min-height: 44px; height: 44px; margin: 0; padding: 0; border-radius: 14px; font-size: 21px; background: rgba(43, 27, 46, .07); color: inherit; box-shadow: none; }
.pets-nm .btn.pets-nm-ok { flex: none; width: auto; min-width: 64px; min-height: 44px; height: 44px; margin: 0; padding: 0 14px; border-radius: 14px; font-size: 14px; background: #E91E63; color: #fff; }
.pets-nm .btn.pets-nm-ok:disabled { background: rgba(43, 27, 46, .1); color: rgba(43, 27, 46, .45); box-shadow: none; }
.pets-nm-why { min-height: 16px; margin: 3px 6px 0; font-size: 12.5px; font-weight: 700; line-height: 1.25; color: #C62828; text-align: left; }
.pets-nm-why:empty { display: none; }
.pets-nm-why.soft { color: inherit; opacity: .62; font-weight: 600; }
@media (max-height: 520px) { .pets-nm { margin-top: 4px; } .pets-nm input, .pets-nm .btn.pets-nm-dice, .pets-nm .btn.pets-nm-ok { height: 38px; min-height: 38px; } .pets-nm input { font-size: 16px; } .pets-nm-why { min-height: 14px; font-size: 12px; margin-top: 2px; } }
`);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/** The field's HTML. opts: { value, save: true = a "Save" button (a card with no button of its own), locked: a line (no typing today) } */
export function nameFieldHtml(opts = {}) {
    return `<div class="pets-nm"><label for="petsNm">Name</label><input class="nav" id="petsNm" maxlength="${R.NAME_MAX}" value="${esc(opts.value || "")}" placeholder="Type a name" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"${opts.locked ? " disabled" : ""}>`
        + `<button class="btn nav pets-nm-dice" id="petsNmDice" aria-label="Another name" title="Another name">🎲</button>${opts.save ? `<button class="btn nav pets-nm-ok" id="petsNmOk" disabled>Save</button>` : ""}</div>`
        + `<p class="pets-nm-why${opts.locked ? " soft" : ""}" id="petsNmWhy">${opts.locked ? esc(opts.locked) : ""}</p>`;
}
/** Wire it up inside `root`. opts: { sp, used: () => Set of list indices her other pets of this species have,
 *  start: the list index it starts from, onChange(state), onEnter(state), soft: the quiet line under a fine name }
 *  → { state() → { text, why ("" = fine), line, list: index | -1 }, set(text), el } */
export function bindNameField(root, opts = {}) {
    const inp = root.querySelector("#petsNm"), dice = root.querySelector("#petsNmDice"), why = root.querySelector("#petsNmWhy");
    if (!inp) return null;
    const names = NAMES[opts.sp] || [];
    let li = Number.isInteger(opts.start) ? opts.start : names.indexOf(inp.value), dirty = false;
    const state = () => { const text = R.tidyName(inp.value), w = R.checkName(text); return { text, why: w, line: w ? R.NAME_WHY[w] || R.NAME_WHY.refused : "", list: names.indexOf(text) }; };
    const show = () => {
        const s = state(), bad = !!s.why && (dirty || s.why !== "empty");
        inp.classList.toggle("bad", bad && s.why !== "empty");
        if (!inp.disabled) { why.textContent = bad ? s.line : s.list < 0 && s.text ? opts.soft || "" : ""; why.classList.toggle("soft", !bad); }
        if (opts.onChange) opts.onChange(s);
        return s;
    };
    const next = () => { const used = opts.used ? opts.used() : new Set(); for (let k = 1; k <= names.length; k++) { const i = (Math.max(li, -1) + k) % names.length; if (!used.has(i) || k === names.length) return i; } return 0; };
    inp.addEventListener("input", () => { dirty = true; show(); });
    inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); inp.blur(); if (opts.onEnter) opts.onEnter(show()); } else if (e.key === "Escape") inp.blur(); });
    inp.addEventListener("keyup", e => e.stopPropagation());
    inp.addEventListener("click", () => { if (!inp.disabled) inp.focus(); });
    if (dice) dice.addEventListener("click", e => { e.stopPropagation(); if (!names.length) return; li = next(); inp.value = names[li]; dirty = true; show(); });
    show();
    return { state, show, set(t) { inp.value = t; show(); }, el: inp };
}
