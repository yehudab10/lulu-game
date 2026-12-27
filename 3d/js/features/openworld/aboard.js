// features/openworld — 🚐 EVERYBODY IN THE CAR IS SEEN (ci/seats). A Lulu for each passenger, in her own place (seats.js), on every screen — and, in a
// car that isn't an open one, whoever drives it too: a borrowed car's windows are black (nobody was ever drawn behind them), so while friends are in it its
// glass is clear, and an empty seat at the wheel would be the first thing one saw. The figures are the friends' own (spawnPerson: posed only while in
// view, every 2nd / 4th frame further off; no shadow of their own: they sit in the car's). Everything is put back when the last one is out.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { models, findNodes } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { CAMS } from "../../core/camera.js";
import { input } from "../../input.js";
import { shared } from "../../core/save.js";
import { personKey } from "../party/remote.js";
import { placesOf } from "./seats.js";

const FAR = 90;                   // m from the lens: a head in a car window is a dot
const WHO = new Map();            // uid → { person, host, look, place }
const seeing = new Map();         // a car's model → { first, was: [[mesh, its own material]] }

let made = 0;                     // (a new figure takes a slow phone a moment: one a frame)
function figure(uid) {
    const s = WHO.get(uid);
    if (!models.luluPerson || made) return s || null;
    // (her outfit, hair colour and hairdo: mine when it's me, a friend's from her party record — features/clothes. Whatever she looks like
    //  NOW: it was the look of her first ride, and always the brown hair)
    const me = ctx.party && uid === ctx.party.uid, q = !me && ctx.party && ctx.party.peer ? ctx.party.peer(uid) : null, sh = me ? shared.get() : null;
    const hc = me ? sh.luluHair : q && q.hc, key = personKey(me ? sh.luluHairStyle : q && q.hs), look = `${key}|${hc || ""}|${me ? (ctx.clothes ? ctx.clothes.encode(ctx.clothes.current()) : "") : (q && q.x && q.x.ot) || ""}`;
    if (s && (s.look === look || (q && !q.x))) return s;
    if (s) s.person.obj.removeFromParent();
    const person = spawnPerson(key, { colors: hc ? { Hair: hc } : null, outfit: me ? undefined : (ctx.clothes && q ? ctx.clothes.outfitOf(q) : false) });
    person.obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
    const n = { person, host: null, look, place: -1 };
    WHO.set(uid, n); made++;
    return n;
}

// ── the glass ──
const CLEAR = new Map();          // a window's material → the clear one
/** The school bus is a solid box with its windows painted on: while friends are in it, the box has holes where they are. [material, "is this a hole?" (p = in the model)] */
const HOLES = { roadevents_school_bus: ["BusYellow", "abs(p.y - 2.45) < 0.33 && ((abs(p.x) > 1.2 && p.z < 3.3 && p.z > -4.75 && abs(mod(2.85 - p.z + 0.59, 1.18) - 0.59) < 0.46) || (p.z > 3.6 && abs(p.x) < 1.05))"] };
function clearOf(m, kind) {
    const hole = HOLES[kind] && HOLES[kind][0] === m.name ? HOLES[kind][1] : null;
    if (m.name !== "GlassTint" && !hole) return null;
    let c = CLEAR.get(m);
    if (c) return c;
    CLEAR.set(m, c = m.clone());
    if (hole) {
        c.side = THREE.DoubleSide;
        c.onBeforeCompile = sh => {
            sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHole;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvHole = position;");
            sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vHole;").replace("void main() {", `void main() {\n{ vec3 p = vHole; if (${hole}) discard; }`);
        };
        c.customProgramCacheKey = () => "aboard:" + kind;
    } else { c.transparent = true; c.opacity = 0.3; c.depthWrite = false; }
    return c;
}
function seeInto(obj, kind) {
    let g = seeing.get(obj);
    if (g && g.first === obj.children[0]) return;          // (another build of it arrived: once more)
    if (g) shut(obj);
    seeing.set(obj, g = { first: obj.children[0], was: [] });
    obj.traverse(o => { if (!o.isMesh || Array.isArray(o.material)) return; const c = clearOf(o.material, kind); if (c) { g.was.push([o, o.material, c]); o.material = c; } });
}
/** Its shader is made while a friend drives about in a borrowed car, not in the moment somebody hops in (core/warm.js compiles whatever is put into the scene). */
let warmed = false;
function warmGlass(body) {
    body.traverse(o => { if (warmed || !o.isMesh || Array.isArray(o.material) || o.material.name !== "GlassTint") return; warmed = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.01), clearOf(o.material, null)); m.name = "AboardWarm"; m.visible = false; m.receiveShadow = o.receiveShadow; ctx.scene.add(m); });
}
function shut(obj) { const g = seeing.get(obj); if (g) for (const [o, m, c] of g.was) if (o.material === c) o.material = m; seeing.delete(obj); }

/** cars: driver → Map(rider → place); kindOf(uid) → what she drives. */
export function drawAboard(dt, cars, me, kindOf) {
    const want = new Map(), open = new Set(); made = 0;
    if (!warmed && ctx.party && ctx.party.active) { const f = ctx.foot && ctx.foot.shellObj; if (f) warmGlass(f); else if (ctx.party.remoteCar) for (const u of ctx.party.members()) { const rc = u !== me ? ctx.party.remoteCar(u) : null; if (rc && rc.v.ride) { warmGlass(rc.v.ride); break; } } }
    for (const [driver, seats] of cars) {
        const kind = kindOf(driver), L = placesOf(kind), mine = driver === me, rc = mine ? null : ctx.party.remoteCar(driver);
        if (rc) rc.boarded = true;
        if (mine ? ctx.foot && ctx.foot.active : !rc || !rc.shown || rc.foot || Math.hypot(rc.x - ctx.camera.position.x, rc.z - ctx.camera.position.z) > FAR) continue;
        let host, body = null;
        if (L.own) {
            if (mine) host = ctx.car.anchors && ctx.car.anchors.passenger;
            else { if (rc.owAnchorFor !== rc.v.model) { rc.owAnchor = findNodes(rc.v.model, "Anchor_passenger")[0] || null; rc.owAnchorFor = rc.v.model; } host = rc.owAnchor; }
        } else { body = mine ? ctx.foot && ctx.foot.shellObj : rc.v.ride; host = body && (mine ? ctx.car.tilt : rc.v.tilt); }
        if (!host) continue;
        if (body) { seeInto(body, kind); open.add(body); want.set(driver, { host, place: 0, L }); }
        for (const [rider, place] of seats) if (place) want.set(rider, { host, place, L });
    }
    for (const obj of [...seeing.keys()]) if (!open.has(obj)) shut(obj);
    for (const [uid, s] of WHO) if (s.host && !want.has(uid)) { s.person.obj.removeFromParent(); s.host = null; }
    if (ctx.party && ctx.party.remoteCar) for (const u of ctx.party.members()) { const rc = u !== me && !cars.has(u) ? ctx.party.remoteCar(u) : null; if (rc) rc.boarded = false; }
    makeRoom(want, me);
    const fp = !!(ctx.cam && CAMS[ctx.cam.mode] && CAMS[ctx.cam.mode].fp && ctx.state === "playing");
    for (const [uid, w] of want) {
        const s = figure(uid);
        if (!s) continue;
        const o = s.person.obj, a = w.L.at[w.place];
        if (s.host !== w.host || s.place !== w.place || s.L !== w.L) {
            w.host.add(o); s.host = w.host; s.place = w.place; s.L = w.L;
            if (w.L.own) o.position.set(0, -0.33, 0.02); else o.position.set(a[0], w.L.y, a[1]);
            o.scale.setScalar(w.L.own ? 0.86 : w.L.s); o.rotation.set(0, 0, 0);
        }
        o.visible = !(uid === me && fp);                    // (looking out of her own eyes)
        const rp = uid === me ? null : ctx.party.peer(uid);
        const em = uid === me ? !!(ctx.emotes && ctx.emotes.active) : !!(rp && rp.x && Array.isArray(rp.x.e));
        s.person.update(dt, { sit: true, wave: !!(rp && (rp.f & 4)) || (uid === me && input.honkHeld) || em });
    }
}
/** A hitchhiker, a fare, somebody she bumped sits in the same seat of her own car (features/roadevents): with a friend in it they go up on the deck, where
 *  the second of them sits anyway. */
let moved = null;
function makeRoom(want, me) {
    const an = ctx.car && ctx.car.anchors && ctx.car.anchors.passenger, w = ctx.car && ctx.car.attached && ctx.car.attached.passenger;
    let on = false;
    if (an && w && w.name === "re_riders") for (const x of want.values()) if (x.host === an) on = true;
    if (moved && (!on || moved !== w)) { moved.position.set(0, 0, 0); moved = null; }
    if (on && moved !== w) { moved = w; w.position.set(0, 0.27, -0.88); }
}
export const aboardDebug = { WHO, seeing };
