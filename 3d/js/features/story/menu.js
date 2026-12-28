// features/story/menu.js — ❚❚ stop at any moment (a line, a held picture, a door, a wait) and leave at any moment: Esc / P, Start, or the button that is always there.
const $ = id => document.getElementById(id), M = $("menu"), C = $("menuCard"); let at = 0, rows = [], onClose = null;
const paint = () => [...C.querySelectorAll("button")].forEach((b, i) => { b.classList.toggle("focus", i === at); if (i === at) b.scrollIntoView({ block: "nearest" }); });
export const menu = {
    get open() { return !M.hidden; }, get rows() { return [...C.querySelectorAll("button")].map(b => b.textContent); },
    /** rows: [{ t: text | () => text, go: () => void, stay }]; back = what ○ / Esc does. */
    show(title, text, list, back) {
        rows = list; at = 0; onClose = back; C.textContent = ""; const h = document.createElement("h1"); h.textContent = title; C.appendChild(h); const T = document.createElement("div"), R = document.createElement("div"); T.className = "text"; R.className = "rows";
        for (const p of [].concat(text || [])) { const e = document.createElement("p"); if (p.href) { const a = document.createElement("a"); a.href = p.href; a.textContent = p.t; a.target = "_blank"; a.rel = "noopener"; e.appendChild(a); } else e.textContent = p; T.appendChild(e); } if (T.firstChild) C.appendChild(T); C.classList.toggle("told", !!T.firstChild); C.classList.toggle("two", rows.length === 2);
        for (const r of rows) { const b = document.createElement("button"); b.type = "button"; b.textContent = typeof r.t === "function" ? r.t() : r.t; b.addEventListener("click", () => this.press(rows.indexOf(r))); R.appendChild(b); } C.appendChild(R); M.hidden = false; paint();
    },
    press(i) { const r = rows[i]; if (!r) return; at = i; if (!r.stay) this.hide(); r.go(); if (r.stay && this.open) { C.querySelectorAll("button")[i].textContent = typeof r.t === "function" ? r.t() : r.t; paint(); } },
    hide() { M.hidden = true; }, back() { const f = onClose; if (f) { this.hide(); f(); } },
    update(P) { const T = C.querySelector(".text"); if (T && (P.up || P.down)) T.scrollBy({ top: P.up ? -90 : 90, behavior: "smooth" }); if (P.back || P.pause) this.back(); else if (P.confirm || P.interact) this.press(at); else if (P.up || P.navLeft) { at = (at + rows.length - 1) % rows.length; paint(); } else if (P.down || P.navRight) { at = (at + 1) % rows.length; paint(); } },
};
