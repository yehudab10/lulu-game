// features/computer/lap.js — 💻 a laptop of hers, taken along: open it anywhere she can SIT — a bench or any seat outdoors (features/useit), a chair or a couch in a room (features/usables),
// the car with its wheels standing still — or STAND IT ON something: the hood of her own parked car. Just standing there it says what it needs. It lies on her lap while it is open; friends
// outdoors see it there too (one key on the update her party already sends: x.lt). Where a laptop is when it's closed: carry.js. Nothing runs while nobody has one open but one look every
// half a second in a party.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { laptop } from "./model.js";
import { SV, R, bag, carries } from "./state.js";
import { CS, open as openScreen, canOpen } from "./screen.js";

const safe = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } };
let live = () => false;
export const wire = fn => { live = fn; };
/** carry.js answers: a thing to stand it on, near her → { put(C, id) → off(), done(id) } | null · closed(id, where): she shut the lid. */
export const STREET = { top: () => null, closed: () => {} };
const LAP = { mine: null, by: new Map(), t: 0, sent: 0, force: null }, LT = ["togo", "l16", "slice", "zest"];          // (what x.lt means: its place here + 1. Add at the end only)
/** Why it can't be opened here: "" (it can) · "none" (she has none) · "stand" · "moving" · "busy". phone: asked from her phone, which is on screen. */
export function bagWhy(phone = false) {
    if (!live() || !carries()) return "none"; if (CS.open || (!phone && !canOpen(true))) return "busy";
    if (ctx.state === "interior") { const rt = current(); return rt && rt.data.sitting ? "" : "stand"; }
    if (ctx.state === "footRun") return safe(() => ctx.useit.sitting, null) || STREET.top() ? "" : "stand";
    if (ctx.state === "playing") return Math.hypot(ctx.car.vx || 0, ctx.car.vz || 0) < 0.6 ? "" : "moving";
    return "busy";
}
/** One of hers (or a friend's), with what it's made of kept together: off() gives it back. */
export function make(id = "togo", stuck = "") {
    const own = [], C = laptop({ own: (...a) => { own.push(...a); return a[0]; } }, R.BY_ID[id] || R.BY_ID.togo, stuck); C.g.name = "LapLaptop";
    C.off = () => { C.g.removeFromParent(); C.g.traverse(o => { if (o.isMesh && o.userData.ownGeometry && o.geometry) o.geometry.dispose(); }); for (const x of own) if (x && x.dispose) x.dispose(); }; return C;
}
/** A laptop on somebody's knees: open, facing them. fig: a sitting person's figure. */
function put(fig, id = "togo", stuck = "") { const C = make(id, stuck); C.light(true); C.lid.rotation.x = C.open; C.g.rotation.y = Math.PI; C.g.position.set(0, 0.6, 0.36); fig.add(C.g); return C; }
const figure = () => (ctx.state === "interior" ? safe(() => current().lulu.obj, null) : ctx.state === "footRun" ? safe(() => ctx.foot.obj, null) : null);
/** id: which of those in her bag (the one she used last) */
export function openBag(arg = null, id = bag()[0]) {
    if (bagWhy() || !bag().includes(id)) return false; const m = R.BY_ID[id], sits = ctx.state !== "footRun" || !!safe(() => ctx.useit.sitting, null), top = sits ? null : STREET.top(), fig = figure(), st = R.sticker(SV, id).id; SV.cur = id;
    if (top) LAP.mine = top.put(id, st); else if (fig) LAP.mine = put(fig, id, st); share(LT.indexOf(id) + 1);
    const done = () => { away(); if (top) top.done(id); else STREET.closed(id, ctx.state); }, ok = openScreen(arg, done, m, true); if (!ok) away(); return ok;
}
function away() { if (LAP.mine) { LAP.mine.off(); LAP.mine = null; } share(0); }
function share(v) { if (LAP.sent === v) return; LAP.sent = v; safe(() => ctx.party && ctx.party.active && ctx.party.setX && ctx.party.setX("lt", v || null)); }
/** Friends who have one open: on their laps on this screen. */
function friends() {
    const P = ctx.party, on = new Set();
    if (P && P.active && P.members) for (const uid of P.members()) {
        if (uid === P.uid) continue; const q = safe(() => P.peer(uid), null), id = q && q.x ? LT[(q.x.lt | 0) - 1] : null, rc = id ? safe(() => P.remoteCar(uid), null) : null; if (!rc || !rc.shown || !rc.foot || !rc.walker) continue;
        on.add(uid); const o = LAP.by.get(uid); if (o && o.fig === rc.walker.obj && o.id === id) continue; if (o) o.l.off(); LAP.by.set(uid, { fig: rc.walker.obj, id, l: put(rc.walker.obj, id) });
    }
    for (const [uid, o] of LAP.by) if (!on.has(uid)) { o.l.off(); LAP.by.delete(uid); }
}
hook("hud", dt => { LAP.t -= dt || 0.033; if (LAP.t > 0) return; LAP.t = 0.5; if (LAP.sent && !CS.open) away(); if ((ctx.party && ctx.party.active) || LAP.by.size) friends(); });
export const lapDebug = { LAP, put, friends, THREE, make };
