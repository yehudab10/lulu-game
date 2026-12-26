// features/careers/scene.js — A CALL, STAGED (golden rule 12: "implemented and look good rather than emojis or a bunch of
// words"). The engine decides WHAT happens (engine.js: the seeded calls, the picks, the pay); this file SHOWS it:
//   • the caller is a PERSON out front of the house (seeded look per shift + call: the same after a reload) who
//     waves her over, acts out the trouble while he waits (a call's `stage.idle` gestures), faces her, talks
//     with his own face in the dialogue box (core/portrait.js) and the street's two-shot (core/talkcam.js);
//   • the trouble is THERE: the torn-open box on the stoop, music notes pouring out of next door, the lost boy's
//     balloon, the car pulled over with its hazards on, the uncle flat on his back, Bubbe on a kitchen chair;
//   • her pick is a GESTURE of hers (`stage.lulu[q]`), the caller answers with his own (thanks / a nod / a facepalm),
//     the lost boy walks at her side to his mother, the fainted uncle sits up; they wave her off down the block.
// Other players (golden rule 11): her uniform is her outfit (already on her update); the caller is one puppet through
// ctx.mp.showMine("career_<cast>") — a field on her update, 0 extra messages.
// Nothing here pays, saves or decides: with this file missing a shift plays exactly as before, as text.
import * as THREE from "three";
import { ctx, hook, on } from "../../core/ctx.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models, cloneWithColors } from "../../models.js";
import { ui } from "../../core/uisfx.js";
import { ROLES } from "./roles/index.js";
import * as R from "./rules.js";
import { S, target, live, STAGE } from "./engine.js";

const CAST = {
    woman: { model: "npcWoman", scale: 1 },
    man: { model: "npcMan", scale: 1 },
    kid: { model: "npcKid", scale: 0.84 },
    bubbe: { model: "bubbe", scale: 1 },
};
const TOPS = ["#C2185B", "#5E35B1", "#00838F", "#EF6C00", "#2E7D32", "#AD1457", "#3949AB", "#6D4C41"];
const BOTTOMS = ["#37474F", "#4E342E", "#283593", "#3F7A55", "#6A4C93", "#8E3A50"];
const HAIRS = ["#3E2723", "#5D4037", "#212121", "#8D6E63", "#BF8F54", "#9E9E9E"];
/** How near she has to be for the scene to be built, and where it is dropped. */
const NEAR = 85, FAR = 120, GONE = 46;

export const SC = { cur: null, old: [], kid: null, loading: false, built: 0, t: 0, stats: { scenes: 0, gestures: 0 } };

// ── small code-built props (a handful of boxes: they exist only while the call does) ──
const MATS = new Map();
const mat = (hex, o = {}) => { const k = hex + JSON.stringify(o); let m = MATS.get(k); if (!m) { m = new THREE.MeshStandardMaterial(Object.assign({ color: hex, roughness: 0.8 }, o)); MATS.set(k, m); } return m; };
function mesh(geo, hex, x = 0, y = 0, z = 0, o = {}) {
    const m = new THREE.Mesh(geo, mat(hex, o.mat));
    m.position.set(x, y, z);
    if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz;
    m.castShadow = true;
    return m;
}
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
let noteTex = null;
function noteTexture() {
    if (noteTex) return noteTex;
    const c = document.createElement("canvas"); c.width = c.height = 96;
    const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineWidth = 7; g.lineCap = "round";
    g.beginPath(); g.ellipse(30, 70, 14, 10, -0.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(66, 62, 14, 10, -0.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(42, 68); g.lineTo(42, 22); g.lineTo(78, 14); g.lineTo(78, 60); g.stroke();
    g.lineWidth = 11; g.beginPath(); g.moveTo(42, 26); g.lineTo(78, 18); g.stroke();
    noteTex = new THREE.CanvasTexture(c); noteTex.colorSpace = THREE.SRGBColorSpace;
    return noteTex;
}
const PROPS = {
    // a delivery box, torn open and empty, the packing paper still in it
    box(g) {
        const c = "#C9A66B", d = "#A9844C";
        g.add(mesh(B(0.5, 0.02, 0.4), d, 0, 0.01, 0));
        g.add(mesh(B(0.5, 0.3, 0.02), c, 0, 0.15, 0.2), mesh(B(0.5, 0.3, 0.02), c, 0, 0.15, -0.2));
        g.add(mesh(B(0.02, 0.3, 0.4), c, 0.25, 0.15, 0), mesh(B(0.02, 0.3, 0.4), c, -0.25, 0.15, 0));
        g.add(mesh(B(0.5, 0.02, 0.2), c, 0, 0.34, 0.29, { rx: -0.9 }), mesh(B(0.5, 0.02, 0.2), c, 0, 0.36, -0.28, { rx: 1.1 }));
        g.add(mesh(B(0.3, 0.05, 0.24), "#F4EFE4", 0.03, 0.06, 0, { ry: 0.3 }));
        g.add(mesh(B(0.16, 0.004, 0.1), "#FFFFFF", 0.1, 0.305, 0.212, { rx: Math.PI / 2 }));      // the label
        g.userData.off = { side: 0.85, out: -0.5 };
    },
    // his keys, on the wrong side of the door's glass: a ring that glints on the mat + his slippers beside it
    keys(g) {
        g.add(mesh(B(0.7, 0.02, 0.45), "#7A5C3E", 0, 0.012, 0));
        g.add(mesh(B(0.6, 0.022, 0.35), "#9C7A52", 0, 0.014, 0));
        const ring = mesh(new THREE.TorusGeometry(0.045, 0.008, 6, 14), "#D9DDE2", 0.12, 0.035, 0.03, { rx: Math.PI / 2, mat: { metalness: 0.8, roughness: 0.3 } });
        g.add(ring, mesh(B(0.02, 0.008, 0.09), "#E8C766", 0.16, 0.035, 0.09, { ry: 0.5, mat: { metalness: 0.7, roughness: 0.35 } }));
        g.add(mesh(new THREE.SphereGeometry(0.07, 10, 6), "#6D4C41", -0.14, 0.05, 0.02).translateY(0), mesh(new THREE.SphereGeometry(0.07, 10, 6), "#6D4C41", -0.28, 0.05, 0.06));
        g.children[g.children.length - 1].scale.set(1, 0.6, 1.5); g.children[g.children.length - 2].scale.set(1, 0.6, 1.5);
        g.userData.off = { side: 0.8, out: -0.7 };
        g.userData.glint = ring;
    },
    // the band next door: notes pouring out over the hedge, a speaker on the neighbour's path
    notes(g) {
        g.add(mesh(B(0.5, 0.8, 0.4), "#2B2B33", 0, 0.4, 0));
        const cone = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 18), "#8A8A96", 0, 0.52, 0.205, { rx: Math.PI / 2 });
        g.add(cone, mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 14), "#8A8A96", 0, 0.2, 0.205, { rx: Math.PI / 2 }));
        g.userData.pulse = cone;
        g.userData.notes = [];
        for (let i = 0; i < 5; i++) {
            const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTexture(), color: ["#FF5C8A", "#FFD54F", "#4FC3F7", "#B388FF", "#69F0AE"][i], transparent: true, depthWrite: false }));
            s.scale.setScalar(0.5); s.userData.k = i / 5;
            g.add(s); g.userData.notes.push(s);
        }
        g.userData.off = { side: 4.2, out: -1.4 };
    },
    // Bubbe's kitchen chair, carried out to the stoop
    chair(g) {
        const w = "#8D6E4B";
        g.add(mesh(B(0.5, 0.05, 0.5), w, 0, 0.4, -0.12), mesh(B(0.5, 0.62, 0.05), w, 0, 0.72, -0.37));
        for (const [x, z] of [[-0.22, -0.34], [0.22, -0.34], [-0.22, 0.1], [0.22, 0.1]]) g.add(mesh(B(0.05, 0.4, 0.05), w, x, 0.2, z));
        g.userData.off = { side: 0, out: 0, under: true };
    },
    // the set the double six came from, spilled on the step
    dominoes(g) {
        const d = R.rng(77);
        for (let i = 0; i < 7; i++) {
            const t = mesh(B(0.07, 0.016, 0.14), "#1B1B1F", (d() - 0.5) * 0.7, 0.01 + (i === 3 ? 0.016 : 0), (d() - 0.5) * 0.5, { ry: d() * 3 });
            t.add(mesh(B(0.06, 0.004, 0.006), "#F5F5F5", 0, 0.009, 0));
            for (const [x, z] of [[-0.018, -0.04], [0.018, -0.04], [0, 0.035], [-0.018, 0.05], [0.018, 0.02]].slice(0, 2 + (i % 4))) t.add(mesh(B(0.012, 0.004, 0.012), "#F5F5F5", x, 0.009, z));
            g.add(t);
        }
        g.add(mesh(B(0.3, 0.07, 0.18), "#6D4C41", 0.45, 0.035, -0.1, { ry: 0.4 }));
        g.userData.off = { side: 0.75, out: 0.3 };
    },
    // the vort's fanners left their napkins + a kugel pan by his head
    napkins(g) {
        for (const [x, z, r] of [[-0.3, 0.2, 0.3], [0.35, -0.1, 1.2], [0.1, 0.4, 2]]) g.add(mesh(B(0.2, 0.006, 0.2), "#FFFFFF", x, 0.006, z, { ry: r }));
        g.add(mesh(B(0.34, 0.06, 0.24), "#B0BEC5", -0.5, 0.03, -0.3, { ry: 0.5, mat: { metalness: 0.6, roughness: 0.4 } }), mesh(B(0.3, 0.03, 0.2), "#C9903C", -0.5, 0.06, -0.3, { ry: 0.5 }));
        g.userData.off = { side: 0.5, out: 0.5 };
    },
};
/** A car pulled over (the traffic stop): any loaded town car, its hazards blinking. */
function carProp(g) {
    const key = ["sedan", "town_minivan", "van"].find(k => models[k]);
    if (!key) return false;
    const car = cloneWithColors(models[key], { Paint: "#C0392B" });
    g.add(car);
    g.userData.blink = [];
    for (const [x, z] of [[0.7, 2.0], [-0.7, 2.0], [0.7, -2.0], [-0.7, -2.0]]) {
        const l = mesh(new THREE.SphereGeometry(0.09, 8, 6), "#FFB300", x, 0.7, z, { mat: { emissive: "#FF8F00", emissiveIntensity: 2 } });
        l.castShadow = false; g.add(l); g.userData.blink.push(l);
    }
    return true;
}
/** Things a person carries / has on him. */
function onPerson(p, kind) {
    const arm = p.obj.getObjectByName("Arm_R");
    if (kind === "balloon") {
        const b = new THREE.Group();
        b.add(mesh(new THREE.SphereGeometry(0.2, 14, 12), "#E53935", 0, 1.05, 0, { mat: { roughness: 0.3 } }), mesh(B(0.008, 0.9, 0.008), "#ECEFF1", 0, 0.5, 0));
        b.children[0].scale.y = 1.15;
        b.position.set(0.26, 0.75, 0.05);
        p.obj.add(b); p.balloon = b; p.obj.userData.portraitHide = [b];      // (his face in the talk box was a red balloon)
    } else if (kind === "thumb" && arm) {
        const t = mesh(new THREE.SphereGeometry(0.05, 10, 8), "#7B1FA2", 0, -0.46, 0.05, { mat: { roughness: 0.4 } });
        t.add(mesh(new THREE.TorusGeometry(0.03, 0.008, 5, 10), "#C9903C", 0, 0.035, 0, { rx: Math.PI / 2 }));
        arm.add(t); p.thumb = t;
    } else if (kind === "bruise") {
        const head = p.obj.getObjectByName("Head") || p.obj.getObjectByName("Body");
        if (head) { const s = mesh(new THREE.SphereGeometry(0.045, 8, 6), "#6A1B9A", 0.1, head.name === "Head" ? 0.12 : 1.66, 0.17); s.scale.z = 0.4; head.add(s); p.bruise = s; }
    }
}

// ── who's there ──
function colorsFor(cast, st, dice) {
    if (st.colors) return Object.assign({}, st.colors);
    const c = { Top: TOPS[Math.floor(dice() * TOPS.length)], Shirt: TOPS[Math.floor(dice() * TOPS.length)], Bottom: BOTTOMS[Math.floor(dice() * BOTTOMS.length)], Hair: HAIRS[Math.floor(dice() * HAIRS.length)] };
    if (cast === "bubbe") return { Top: "#8E6BA8", Bottom: "#5D4037" };
    if (st.socks) c.Shoes = "#F5F5F5";
    if (st.robe) { c.Top = "#5C6BC0"; c.Bottom = "#5C6BC0"; }
    return c;
}
/** Where the door, the stoop and "out" are for target t. */
function placeOf(t, corner) {
    let door = null;
    try { const hh = t.door && ctx.homes && ctx.homes.household && ctx.homes.household(t.door); if (hh && hh.door) door = hh.door; } catch (e) { /* */ }
    if (!door && t.doorPt) door = t.doorPt;          // (a shop's door: the family's round — the shopkeeper steps out onto the pavement)
    let ox = 1, oz = 0, dist = 2;
    if (door) { ox = t.x - door.x; oz = t.z - door.z; dist = Math.hypot(ox, oz) || 1; ox /= dist; oz /= dist; }
    else door = { x: t.x - 2, z: t.z };
    // (on the GROUND beside the front path — a stoop is a raised slab, and she herself stops at t: the spot to stand —,
    //  a good step to the side so the two of them and the trouble are all in the two-shot; a corner call: out by the walk)
    const sx = -oz, sz = ox, side = 1.25, fwd = corner ? 1.7 : -0.15;
    return { door, ox, oz, sx, sz, x: t.x + sx * side + ox * fwd, z: t.z + sz * side + oz * fwd };
}
/** Is there room for a person at x/z? (the town's own solids near her: trees, benches, parked cars, signs, house walls) */
function roomAt(x, z, canopy = 0) {
    let cs = [];
    try { cs = (ctx.world && ctx.world.activeChunks ? ctx.world.activeChunks() : []).flatMap(c => c.colliders ? [...c.colliders] : []); } catch (e) { cs = []; }
    for (const c of cs) if (c && c.r != null && Math.hypot(c.x - x, c.z - z) < c.r + 0.55 + (c.kind === "tree" ? canopy : 0)) return false;
    return true;
}
/** Move a waiting caller (and his things) off a tree trunk / a bench: the other side of the path, then wider. Once. */
function settle(sc, t) {
    sc.settled = true;
    if (sc.car) return void atKerb(sc, t);                  // (the street's parked cars are known now: his car lines up with them)
    const P = sc.P, fwd = (P.x - t.x) * P.ox + (P.z - t.z) * P.oz;
    // (first a spot well clear of any tree's crown — the camera would sit in its leaves —, then any free spot)
    for (const [side, canopy] of [[1.25, 2.6], [-1.25, 2.6], [2.3, 2.6], [-2.3, 2.6], [1.25, 0], [-1.25, 0], [2.3, 0], [-2.3, 0], [0.2, 0]]) {
        const x = t.x + P.sx * side + P.ox * fwd, z = t.z + P.sz * side + P.oz * fwd;
        if (!roomAt(x, z, canopy)) continue;
        const dx = x - P.x, dz = z - P.z;
        if (Math.abs(dx) + Math.abs(dz) < 0.01) return;
        P.x = x; P.z = z;
        sc.p.obj.position.x = x; sc.p.obj.position.z = z;
        if (sc.props) { sc.props.position.x += dx; sc.props.position.z += dz; }
        return;
    }
}
/** Where a pulled-over car stands for the house at t (stage 1b: a MEASURED kerb): the parking lane of the street in front
 *  of the house (the town road's own geometry, like the precinct's arrival — places/out.js › kerbAt), heading with the
 *  traffic on that side, in a gap between the street's parked cars. No road = the old guess, 7 m out from her spot. */
/** The town's parked cars near x/z (its collider grid: everything within ~10 m, wherever SHE is — the chunk's own list
 *  only holds what's near her, and a stop is staged from 85 m away). */
export function carsNear(x, z) {
    const T = ctx.town && ctx.town.active ? ctx.town.built : null;
    let cs = [];
    try { cs = T && T.near ? T.near(x, z) : (ctx.world && ctx.world.activeChunks ? ctx.world.activeChunks() : []).flatMap(c => c.colliders ? [...c.colliders] : []); } catch (e) { cs = []; }
    return cs.filter(c => c && c.kind === "car" && !c.off);
}
/** Room for a car at p heading h (a parked car's collider circles: none within its length along the kerb and its width
 *  across — a car in a driveway beyond the walk doesn't count). */
export function kerbClear(p, h) {
    const fx = Math.sin(h), fz = Math.cos(h);
    return !carsNear(p.x, p.z).some(c => { const dx = c.x - p.x, dz = c.z - p.z, a = dx * fx + dz * fz, l = dx * fz - dz * fx; return Math.abs(a) < 2.3 + c.r + 0.3 && Math.abs(l) < 0.95 + c.r; });
}
function kerb(t, P) {
    let cs = carsNear(t.x, t.z);
    const rd = ctx.world && ctx.world.road;
    if (rd && rd.nearest && rd.point) {
        try {
            const n = rd.nearest(t.x, t.z, ctx.car ? ctx.car.s : 0, {}), side = Math.sign(n.d) || 1;
            const pd = (n.street && n.street.parkLane && n.street.park) || 4.7;
            if (Math.abs(Math.abs(n.d) - pd) < 14) {
                for (const along of [0, 3, -3, 6, -6, 9, -9, 12, -12, 15, -15, 18, -18]) {
                    const p = rd.point(n.s + along, side * pd, {});
                    if (!kerbClear(p, p.h)) continue;
                    const w = rd.point(n.s + along, side * (pd + 1.45), {});
                    return { x: p.x, z: p.z, h: p.h + (side > 0 ? 0 : Math.PI), walk: { x: w.x, z: w.z } };
                }
            }
        } catch (e) { /* the old guess below */ }
    }
    let d = 7, best = 1e9;
    for (const c of cs) { const out = (c.x - t.x) * P.ox + (c.z - t.z) * P.oz, m = Math.hypot(c.x - t.x, c.z - t.z); if (out > 3 && out < 16 && m < best) { best = m; d = out; } }
    for (const along of [0, 5.5, -5.5, 11, -11, 16.5, -16.5]) {
        const x = t.x + P.ox * d + P.sx * along, z = t.z + P.oz * d + P.sz * along;
        if (!cs.some(c => Math.hypot(c.x - x, c.z - z) < 4.6)) return { x, z };
    }
    return { x: t.x + P.ox * d, z: t.z + P.oz * d };
}
/** The pulled-over car goes to the kerb and its driver stands at his door, on the house's side (on the walk). */
function atKerb(sc, t) {
    const P = sc.P, k = kerb(t, P);
    sc.car.position.set(k.x, 0, k.z);
    if (k.h != null) sc.car.rotation.y = k.h;
    sc.carH = k.h != null ? k.h : null;
    if (k.walk) { P.x = k.walk.x; P.z = k.walk.z; }
    else { P.x = k.x - P.ox * 1.3; P.z = k.z - P.oz * 1.3; }
    sc.p.obj.position.set(P.x, 0, P.z);
}
function build(sh, t, def, st, key) {
    const cs = CAST[st.cast] || CAST.man;
    // (a look of his own: the shift, the call's place in it AND which call it is — two callers never dress alike)
    let hid = 0; for (const ch of def.id) hid = (hid * 31 + ch.charCodeAt(0)) >>> 0;
    const dice = R.rng((sh.seed ^ ((sh.i + 1) * 2654435761) ^ (sh.leg * 40503) ^ (hid * 2246822519)) >>> 0);
    const P = placeOf(t, def.at === "corner" && !st.atDoor);
    const p = spawnPerson(cs.model, { colors: colorsFor(st.cast, st, dice), scale: cs.scale });
    p.obj.name = "CareerCaller";
    // (built while she's still down the block — NEAR — so nobody pops into view; he's out front, waiting for her)
    p.obj.position.set(P.x, 0, P.z);
    p.obj.rotation.order = "YXZ";
    p.obj.rotation.y = Math.atan2(P.ox, P.oz);
    ctx.scene.add(p.obj);
    const sc = { key, def, st, p, P, ap: { x: t.x, z: t.z }, cast: st.cast, props: null, phase: "wait", t: 0, idleT: 1.5 + dice() * 2, idleI: 0, react: null, reactT: 0, talk: false, up: false, upK: 0, settled: false };
    if (st.prop) {
        const g = new THREE.Group();
        g.name = "CareerProp";
        let ok = true;
        if (st.prop === "car") ok = carProp(g);
        else if (PROPS[st.prop]) PROPS[st.prop](g);
        else { onPerson(p, st.prop); ok = false; }
        if (ok) {
            const off = g.userData.off || { side: 0, out: 0 };
            if (st.prop === "car") { g.rotation.y = Math.atan2(P.sx, P.sz); sc.car = g; atKerb(sc, t); }
            else { g.position.set(P.x + P.sx * off.side + P.ox * off.out, 0, P.z + P.sz * off.side + P.oz * off.out); g.rotation.y = Math.atan2(P.ox, P.oz); }
            ctx.scene.add(g);
            sc.props = g;
        }
    }
    SC.stats.scenes++;
    ALL.add(sc);
    return sc;
}
/** Every scene that stands in the street right now, whoever still points at it: the end of a shift takes them ALL. */
const ALL = new Set();
function dropScene(sc) {
    if (!sc) return;
    ALL.delete(sc);
    sc.p.obj.removeFromParent();
    if (sc.props) sc.props.removeFromParent();
}
function clearAll() {
    if (SC.cur) { dropScene(SC.cur); SC.cur = null; }
    for (const o of SC.old) dropScene(o);
    SC.old.length = 0;
    if (SC.kid) { dropScene(SC.kid); SC.kid = null; }
    for (const sc of [...ALL]) dropScene(sc);
}

// ── the engine's three questions ──
/** The scene of the call + leg she is on NOW (never the one that just ended: the boy she found is not his mother). */
function curNow() {
    const sc = SC.cur, sh = live() ? S().shift : null;
    return sc && sh && sc.key === `${sh.seed}:${sh.i}:${sh.leg}` ? sc : null;
}
STAGE.who = () => { const sc = curNow(); return sc ? sc.p : null; };
STAGE.spot = () => {
    const sc = curNow();
    if (!sc) return null;
    // (she comes to HIM: a step in front of where he stands, toward the path she walks up — at the car, on its kerb side)
    // (at the car she stands beside him ALONG the kerb: the two-shot then looks at the pair from the house's side, his car right behind them)
    if (sc.car && sc.carH != null) return { x: sc.P.x - Math.sin(sc.carH) * 1.25, z: sc.P.z - Math.cos(sc.carH) * 1.25, reach: 1.6 };      // (behind him, by the car's back door: where a cop walks up)
    if (sc.car) return { x: sc.P.x + sc.P.sx * 1.2 - sc.P.ox * 0.15, z: sc.P.z + sc.P.sz * 1.2 - sc.P.oz * 0.15, reach: 1.6 };
    // (a step from him on the line back to the door's own spot — wherever a tree or a bench made him stand)
    const dx = sc.ap.x - sc.P.x, dz = sc.ap.z - sc.P.z, m = Math.hypot(dx, dz) || 1, k = Math.min(1.25, m);
    return { x: sc.P.x + dx / m * k, z: sc.P.z + dz / m * k, reach: 2.0 };
};
STAGE.wait = () => {
    const sh = live() ? S().shift : null;
    if (!sh || curNow() || ctx.state !== "footRun") return false;
    const r = ROLES[sh.role], c = sh.calls[sh.i], def = c && r ? r.calls.find(x => x.id === c.id) : null;
    return !!(def && def.stage);
};
STAGE.picked = (def, o) => {
    const sc = SC.cur, me = ctx.foot && ctx.foot.person;
    if (!sc) return;
    const st = sc.st, q = o.q || "okay";
    const mine = o.then ? null : (st.lulu && st.lulu[q]) || (q === "well" ? "nod" : q === "bad" ? "shrug" : "write");
    if (st.prop === "car" && me && !o.envelope) book(me);
    if (me && me.act && mine) { me.act(mine); SC.stats.gestures++; }
    sc.react = o.then ? (st.react || "thanks") : o.envelope ? "give" : q === "well" ? "thanks" : q === "bad" ? "facepalm" : "nod";
    sc.reactT = o.then ? 0.1 : 0.75;
    sc.q = q;
    try { ui(q === "well" ? "reward" : q === "bad" ? "nope" : "pick"); } catch (e) { /* */ }
    if (q !== "bad" && st.up) sc.up = true;                 // (the fainted uncle sits up)
    if (q === "well" && sc.p.thumb) sc.p.thumb.material = mat("#F2B8A0");      // (the rubber band's off: pink again)
};
STAGE.done = (def, q) => {
    const sc = SC.cur;
    if (sc) { sc.phase = "bye"; sc.t = 0; }
    if (SC.kid) { SC.kid.phase = "home"; SC.kid.t = 0; }
};

// ── for a PLAYED call (radar.js): the scene of the call she's on, hidden until it's its turn, and moved to the kerb where
//    the speeder pulls over ──
/** Show / hide the current call's person + props. → was there a scene? */
export function stageShow(on) { const sc = curNow(); if (!sc) return false; sc.hide = !on; sc.p.obj.visible = !!on; if (sc.props) sc.props.visible = !!on; return true; }
/** Move the current call's car + its driver to the measured kerb nearest x / z. → the car's pose { x, z, h } | null */
export function restage(x, z) {
    const sc = curNow();
    if (!sc || !sc.car) return null;
    atKerb(sc, { x, z });
    sc.settled = true;
    return { x: sc.car.position.x, z: sc.car.position.z, h: sc.carH != null ? sc.carH : sc.car.rotation.y };
}
/** The pulled-over car's look (radar.js drives the same car in, then hands over). */
export const stageCar = () => ({ key: ["sedan", "town_minivan", "van"].find(k => models[k]) || null, paint: "#C0392B" });
/** The ticket book in her hand while she writes (a few seconds). */
function book(me) {
    const arm = me.obj.getObjectByName("Arm_L");
    if (!arm || arm.getObjectByName("CareerBook")) return;
    const g = new THREE.Group(); g.name = "CareerBook";
    g.add(mesh(B(0.11, 0.015, 0.15), "#1F2A6B", 0.02, -0.45, 0.07), mesh(B(0.1, 0.006, 0.14), "#FFFFFF", 0.02, -0.438, 0.07));
    arm.add(g);
    setTimeout(() => g.removeFromParent(), 4200);
}
// ── every frame ──
const _v = new THREE.Vector3();
function walkTo(sc, x, z, dt, speed = 1.25) {
    const o = sc.p.obj, dx = x - o.position.x, dz = z - o.position.z, m = Math.hypot(dx, dz);
    if (m < 0.08) return true;
    const s = Math.min(m, speed * dt);
    o.position.x += dx / m * s; o.position.z += dz / m * s;
    sc.p.face(o.position.x + dx, o.position.z + dz, dt, 8);
    sc.p.update(dt, { walk: speed });
    return false;
}
/** Sitting on a chair / flat on his back / sitting up on the grass: the figure's own height + tilt (update() bends the legs). */
function pose(sc, dt) {
    const o = sc.p.obj, st = sc.st;
    if (st.sit) { o.position.y = -0.3; return { sit: true }; }
    if (st.lie) {
        // (down on the grass, slumped back on his elbows — his head stays where a camera can find it —, then he sits up)
        if (sc.up) sc.upK = Math.min(1, sc.upK + dt * 1.4);
        const k = sc.upK * sc.upK * (3 - 2 * sc.upK);
        o.rotation.x = -0.62 * (1 - k) + Math.sin(SC.t * 1.1) * 0.03 * (1 - k);
        o.position.y = -0.5;
        return { sit: true, idle: k >= 1 };
    }
    return {};
}
function tickScene(sc, dt, L, talking) {
    sc.t += dt;
    const o = sc.p.obj, st = sc.st;
    const far = Math.hypot(L.x - o.position.x, L.z - o.position.z);
    if (sc.phase === "bye") {
        // the answer's gesture, a wave, then back in through the door
        if (sc.reactT > 0) { sc.reactT -= dt; if (sc.reactT <= 0 && sc.react) { sc.p.act(sc.react); sc.react = null; SC.stats.gestures++; } }
        if (!st.sit && (!st.lie || sc.upK >= 1)) sc.p.face(L.x, L.z, dt, 5);
        sc.p.update(dt, Object.assign({ talk: talking, wave: !talking && sc.t > 2.2 && sc.t < 4.2 && (!st.lie || sc.upK >= 1) }, pose(sc, dt)));
        return;                                              // (he stays out front, watching her go: dropped once she's down the block)
    }
    // waiting for her: wave her over from afar, act the trouble out up close
    if (sc.reactT > 0) { sc.reactT -= dt; if (sc.reactT <= 0 && sc.react) { sc.p.act(sc.react); sc.react = null; SC.stats.gestures++; } }
    if (!st.lie && !st.sit) sc.p.face(L.x, L.z, dt, 4);
    const idle = st.idle || [];
    if (!talking && far < 16 && idle.length && !sc.p.acting) {
        sc.idleT -= dt;
        if (sc.idleT <= 0) { sc.p.act(idle[sc.idleI++ % idle.length]); sc.idleT = 2.2 + (sc.idleI % 3) * 0.7; SC.stats.gestures++; }
    }
    sc.p.update(dt, Object.assign({ talk: talking, wave: !talking && !st.lie && !st.sit && far >= 16 && far < 60 && Math.sin(SC.t * 1.3) > -0.2 }, pose(sc, dt)));
}
function tickProps(sc, dt) {
    const g = sc.props, u = g && g.userData;
    if (sc.p.balloon) { sc.p.balloon.rotation.z = Math.sin(SC.t * 1.7) * 0.12; sc.p.balloon.rotation.x = Math.cos(SC.t * 1.3) * 0.08; }
    if (!u) return;
    if (u.blink) { const onNow = (SC.t % 0.9) < 0.45; for (const l of u.blink) l.visible = onNow; }
    if (u.pulse) u.pulse.scale.setScalar(1 + Math.max(0, Math.sin(SC.t * 9)) * 0.12);
    if (u.glint) u.glint.rotation.z = SC.t * 0.6;
    if (u.notes) {
        const quiet = sc.phase === "bye" && sc.q !== "bad";       // (asked nicely / unplugged: the music stops)
        for (const s of u.notes) {
            const k = (SC.t * 0.33 + s.userData.k) % 1;
            s.position.set(Math.sin((k + s.userData.k) * 9) * 0.5, 1 + k * 2.6, 0.3 + s.userData.k);
            s.material.opacity = quiet ? Math.max(0, s.material.opacity - dt * 2) : Math.sin(k * Math.PI);
            s.scale.setScalar(0.34 + k * 0.3);
        }
        if (quiet && u.pulse) u.pulse.scale.setScalar(1);
    }
}
/** The lost boy at her side (a step behind, to her left), then into his mother's arms. */
function tickKid(k, dt, L, h) {
    k.t += dt;
    const o = k.p.obj;
    if (k.phase === "home") {
        const m = SC.cur || SC.old[SC.old.length - 1];
        // (he was at her side: if she got here faster than his legs, he starts his run from beside her, not from down the block)
        if (m && k.t <= dt * 1.5 && Math.hypot(o.position.x - L.x, o.position.z - L.z) > 6) o.position.set(L.x - Math.cos(h) * 0.9, 0, L.z + Math.sin(h) * 0.9);
        if (m && walkTo(k, m.p.obj.position.x + m.P.sx * 0.6, m.p.obj.position.z + m.P.sz * 0.6, dt, 2.4)) { k.p.act("hug"); k.phase = "stay"; k.P = m.P; k.t = 0; }
        else if (!m) k.gone = true;
        return;
    }
    if (k.phase === "stay") { k.p.face(L.x, L.z, dt, 4); k.p.update(dt, { wave: k.t > 1.4 && k.t < 3.6 }); if (Math.hypot(o.position.x - L.x, o.position.z - L.z) > GONE) k.gone = true; return; }
    const tx = L.x - Math.sin(h) * 0.05 - Math.cos(h) * 0.85, tz = L.z - Math.cos(h) * 0.05 + Math.sin(h) * 0.85;
    const d = Math.hypot(tx - o.position.x, tz - o.position.z);
    if (d > 14) { o.position.set(tx, 0, tz); }                                   // (she ran: he keeps up rather than be lost twice)
    if (d > 0.35) walkTo(k, tx, tz, dt, Math.min(5.2, 1.2 + d * 1.6));
    else { k.p.face(L.x + Math.sin(h) * 4, L.z + Math.cos(h) * 4, dt, 4); k.p.update(dt, {}); }
    if (k.p.balloon) { k.p.balloon.rotation.z = Math.sin(SC.t * 1.7) * 0.12; }
}

function wantModels() {
    if (SC.loading) return;
    SC.loading = true;
    ensureModels(Object.values(CAST).map(c => c.model)).then(() => { SC.ready = true; }, () => { SC.loading = false; });
}
hook("hud", dt => {
    SC.t += dt;
    const sh = live() ? S().shift : null;
    const foot = ctx.foot, inTown = !!(ctx.town && ctx.town.active);
    // (stage 1b: she may DRIVE to a call — the cruiser, the ambulance —: the caller is out front before she pulls up, not
    //  built as she steps out of the car)
    const driving = !!sh && ctx.state === "playing" && inTown && !!ctx.car && (!sh.town || ctx.town.id === sh.town);
    const L = driving ? ctx.car.pos : foot && foot.active && foot.pos;
    const here = !!sh && !!L && (ctx.state === "footRun" || driving) && inTown;
    if (!sh) { if (SC.cur || SC.old.length || SC.kid || ALL.size) clearAll(); return; }
    if (!here) {                                                                  // (inside a building: the street waits)
        for (const sc of [SC.cur, SC.kid, ...SC.old]) if (sc) { sc.p.obj.visible = false; if (sc.props) sc.props.visible = false; }
        return;
    }
    if (!SC.ready) { wantModels(); return; }
    const r = ROLES[sh.role], t = target();
    const c = sh.calls[sh.i], def = c && r ? r.calls.find(x => x.id === c.id) : null;
    const st0 = def && def.stage, st = st0 && sh.leg === 1 && st0.then ? Object.assign({ atDoor: true }, st0.then) : st0;
    const key = t && !t.home && st ? `${sh.seed}:${sh.i}:${sh.leg}` : null;
    if (SC.cur && SC.cur.key !== key) {
        const was = SC.cur; SC.cur = null;
        if (was.st.follow && sh.leg === 1 && key && key.startsWith(`${sh.seed}:${sh.i}:`)) { SC.kid = was; was.phase = "follow"; if (was.props) { was.props.removeFromParent(); was.props = null; } }
        else { was.phase = "bye"; SC.old.push(was); }
    }
    if (key && !SC.cur && Math.hypot(t.x - L.x, t.z - L.z) < NEAR) SC.cur = build(sh, t, def, st, key);
    const talking = !!ctx.dialogOpen;
    const h = foot.facing || 0;
    if (SC.cur && !SC.cur.settled && !talking) { const f = Math.hypot(SC.cur.P.x - L.x, SC.cur.P.z - L.z); if (f < 34 && f > 3.2) settle(SC.cur, t); }
    for (const sc of [SC.cur, ...SC.old]) if (sc) { sc.p.obj.visible = !sc.hide; if (sc.props) sc.props.visible = !sc.hide; tickScene(sc, dt, L, talking && sc === SC.cur); tickProps(sc, dt); }
    if (SC.kid && driving) SC.kid.p.obj.visible = false;                         // (the lost boy rides along: back at her side when she gets out)
    else if (SC.kid) { SC.kid.p.obj.visible = true; tickKid(SC.kid, dt, L, h); if (SC.kid.gone) { dropScene(SC.kid); SC.kid = null; } }
    for (let i = SC.old.length - 1; i >= 0; i--) {
        const o = SC.old[i];
        if (o.gone || Math.hypot(o.p.obj.position.x - L.x, o.p.obj.position.z - L.z) > GONE) { dropScene(o); SC.old.splice(i, 1); }
    }
    if (SC.cur && Math.hypot(SC.cur.p.obj.position.x - L.x, SC.cur.p.obj.position.z - L.z) > FAR) { dropScene(SC.cur); SC.cur = null; }
});
on("careers:shift", e => { if (e && !e.on) clearAll(); });
on("town:leave", clearAll);

// ── other players see the caller (golden rule 11 (b): a puppet on her own update, 0 messages) ──
on("boot", () => {
    if (!ctx.mp || !ctx.mp.showMine) return;
    for (const [cast, c] of Object.entries(CAST)) {
        ctx.mp.showMine("career_" + cast, { model: c.model, source: () => {
            const out = [];
            if (!live()) return out;
            for (const sc of [SC.cur, SC.kid]) if (sc && sc.cast === cast && sc.p.obj.visible && sc.p.obj.parent) out.push({ x: sc.p.obj.position.x, z: sc.p.obj.position.z, h: sc.p.obj.rotation.y });
            return out;
        } });
    }
});

// 🎬 walking the lost boy home: the camera comes in behind the two of them (foot's place framing) — "a cop walking a
// little kid home" at a glance; the talk camera takes over when someone speaks
const _from = new THREE.Vector3(), _look = new THREE.Vector3();
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addFrame) return;
    ctx.foot.addFrame(F => {
        const k = SC.kid;
        if (!k || k.phase !== "follow" || ctx.dialogOpen || !live()) return null;
        const h = ctx.foot.facing || 0, x = F.pos.x - Math.cos(h) * 0.4, z = F.pos.z + Math.sin(h) * 0.4;
        _from.set(x - Math.sin(h) * 3.3 + Math.cos(h) * 0.9, 2.0, z - Math.cos(h) * 3.3 - Math.sin(h) * 0.9);
        _look.set(x + Math.sin(h) * 1.2, 1.0, z + Math.cos(h) * 1.2);
        return { from: _from, look: _look, fov: 50, rate: 3 };
    });
});

export const sceneDebug = { SC, PROPS, CAST, clearAll, placeOf, roomAt, kerb, carsNear, kerbClear };
