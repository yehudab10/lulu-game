// features/computer/programs.js — 💻 what else is on a computer besides her apps: the small registry (roadmap 93; part c hangs its books and mail on it).
//   add({ id, show() → bool, tile() → { icon, color, title, small, badge? }, title() → the window's name, inside?() → bool (it is found somewhere else on the computer now: no tile of its own), render(el, api), back?() → bool (true: it went back a page inside), stop?() })
// A program draws into the same box as an app's page. It runs only while its page is open: stop() is called when she leaves it, however she leaves.
export const PROGS = new Map();
let cur = null;
export const add = def => { if (def && def.id && typeof def.render === "function") PROGS.set(def.id, def); return def; };
const safe = (fn, d) => { try { return fn(); } catch (e) { console.error("[computer] program", e); return d; } };
const on = d => !d.show || safe(() => d.show(), false);
export function stop() { const d = cur; cur = null; if (d && d.stop) safe(() => d.stop()); }
/** What features/apps asks its seat for (apps/index.js › SEAT.progs). */
export const HOST = {
    tiles: big => [...PROGS.values()].filter(d => on(d) && !(d.inside && safe(() => d.inside(), false))).map(d => { const t = safe(() => d.tile(), null); return t ? big(`data-prog="${d.id}"`, t.icon, t.color, t.title, t.small, t.badge) : ""; }).join(""),
    draw(el, id, api) { const d = PROGS.get(id); if (!d || !on(d)) { stop(); return false; } if (cur !== d) { stop(); cur = d; } el.innerHTML = ""; safe(() => d.render(el, api)); return true; },
    back: id => { const d = PROGS.get(id); if (d && d.back && safe(() => d.back(), false)) return true; stop(); return false; },
    title: id => { const d = PROGS.get(id); return d ? safe(() => (d.title ? d.title() : d.tile().title), "") : ""; }, stop,
};
