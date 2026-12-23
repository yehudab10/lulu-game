// features/computer/lap.js — 💻 the laptop in her bag (Latke To Go): open it anywhere she can SIT — a bench or any seat outdoors (features/useit), a chair or a couch in a
// room (features/usables), the car with its wheels standing still. Standing up it says what it needs. It lies on her lap while it is open; friends outdoors see it there too
// (one key on the update her party already sends: x.lt = 1). Nothing runs while nobody has one open but one look every half a second in a party.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { laptop } from "./model.js";
import { R, carries } from "./state.js";
import { CS, open as openScreen, canOpen } from "./screen.js";

const safe = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } };
let live = () => false;
export const wire = fn => { live = fn; };
const LAP = { mine: null, by: new Map(), t: 0, sent: 0, force: null };
/** Why it can't be opened here: "" (it can) · "none" (she has none) · "stand" · "moving" · "busy". phone: asked from her phone, which is on screen. */
export function bagWhy(phone = false) {
    if (!live() || !carries()) return "none"; if (CS.open || (!phone && !canOpen(true))) return "busy";
    if (ctx.state === "interior") { const rt = current(); return rt && rt.data.sitting ? "" : "stand"; }
    if (ctx.state === "footRun") return safe(() => ctx.useit.sitting, null) ? "" : "stand";
    if (ctx.state === "playing") return Math.hypot(ctx.car.vx || 0, ctx.car.vz || 0) < 0.6 ? "" : "moving";
    return "busy";
}
/** A laptop on somebody's knees: open, facing them. fig: a sitting person's figure. */
function put(fig) {
    const own = [], C = laptop({ own: (...a) => { own.push(...a); return a[0]; } }, R.BY_ID.togo); C.light(true); C.lid.rotation.x = C.open; C.g.rotation.y = Math.PI; C.g.position.set(0, 0.6, 0.36); C.g.name = "LapLaptop"; fig.add(C.g);
    return { g: C.g, off() { C.g.removeFromParent(); C.g.traverse(o => { if (o.isMesh && o.userData.ownGeometry && o.geometry) o.geometry.dispose(); }); for (const x of own) if (x && x.dispose) x.dispose(); } };
}
const figure = () => (ctx.state === "interior" ? safe(() => current().lulu.obj, null) : ctx.state === "footRun" ? safe(() => ctx.foot.obj, null) : null);
export function openBag(arg = null) {
    if (bagWhy()) return false; const fig = figure(); if (fig) LAP.mine = put(fig); share(1);
    const ok = openScreen(arg, away, R.BY_ID.togo, true); if (!ok) away(); return ok;
}
function away() { if (LAP.mine) { LAP.mine.off(); LAP.mine = null; } share(0); }
function share(v) { if (LAP.sent === v) return; LAP.sent = v; safe(() => ctx.party && ctx.party.active && ctx.party.setX && ctx.party.setX("lt", v || null)); }
/** Friends who have one open: on their laps on this screen. */
function friends() {
    const P = ctx.party, on = new Set();
    if (P && P.active && P.members) for (const uid of P.members()) {
        if (uid === P.uid) continue; const q = safe(() => P.peer(uid), null), rc = q && q.x && q.x.lt === 1 ? safe(() => P.remoteCar(uid), null) : null; if (!rc || !rc.shown || !rc.foot || !rc.walker) continue;
        on.add(uid); const o = LAP.by.get(uid); if (o && o.fig === rc.walker.obj) continue; if (o) o.l.off(); LAP.by.set(uid, { fig: rc.walker.obj, l: put(rc.walker.obj) });
    }
    for (const [uid, o] of LAP.by) if (!on.has(uid)) { o.l.off(); LAP.by.delete(uid); }
}
hook("hud", dt => { LAP.t -= dt || 0.033; if (LAP.t > 0) return; LAP.t = 0.5; if (LAP.sent && !CS.open) away(); if ((ctx.party && ctx.party.active) || LAP.by.size) friends(); });
export const lapDebug = { LAP, put, friends, THREE };
