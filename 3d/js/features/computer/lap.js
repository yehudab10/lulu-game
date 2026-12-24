// features/computer/lap.js — 💻 a laptop of hers, taken along: open it anywhere she can SIT — a bench or any seat outdoors (features/useit), a chair or a couch in a room (features/usables),
// the car with its wheels standing still — or STAND IT ON something: the hood of her own parked car. Just standing there it says what it needs. It lies on her lap while it is open; friends
// and strangers see it there too (houseitems' field). Where a laptop is when it's closed: carry.js. Nothing runs while it is shut.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { laptop } from "./model.js";
import { SV, R, bag, carries } from "./state.js";
import { CS, open as openScreen, canOpen } from "./screen.js";

const safe = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } };
let live = () => false;
/** What everybody else sees goes with the field her hand items use (friends and strangers, 0 messages): "laptop_<id>" closed under her arm (carry.js), "lapo_<id>" open on her knees, "lapt_<id>" open on something in front of her. */
const SHOW = { lapo: [0, 0.6, 0.36], lapt: [0, 0.86, 0.72] }, lend = id => safe(() => ctx.houseitems.lendWorn(id || null));
export function wireShow() { const HI = ctx.houseitems; if (HI && HI.addWorn) for (const m of R.MODELS) if (m.goes) for (const k of Object.keys(SHOW)) HI.addWorn(`${k}_${m.id}`, () => { const g = new THREE.Group(), C = make(m.id); C.light(true); C.lid.rotation.x = C.open; C.g.rotation.y = Math.PI; C.g.position.set(...SHOW[k]); g.add(C.g); return g; }); }
export const wire = fn => { live = fn; };
/** carry.js answers: a thing to stand it on, near her → { put(C, id) → off(), done(id) } | null · closed(id, where): she shut the lid. */
export const STREET = { top: () => null, closed: () => {} };
const LAP = { mine: null };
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
    if (top) LAP.mine = top.put(id, st); else if (fig) LAP.mine = put(fig, id, st); lend((top ? "lapt_" : "lapo_") + id);
    const done = () => { away(); if (top) top.done(id); else STREET.closed(id, ctx.state); }, ok = openScreen(arg, done, m, true); if (!ok) away(); return ok;
}
function away() { if (LAP.mine) { LAP.mine.off(); LAP.mine = null; } lend(null); }
export const lapDebug = { LAP, put, THREE, make };
