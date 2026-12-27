// features/homes — ✋ EVERYTHING IN A HOUSE THAT LOOKS USABLE IS USABLE (ci/safes stage 4; features/usables). house.js
// records every piece it places (V.pieces: name, object, where, which way it faces); this file turns them into usables:
//   couch / armchair / chairs / bean bag → SIT · the bunk bed → FLOP · the crib → ROCK · the fridge / the oven → OPEN (a
//   code-built door on a hinge; the fridge's light comes on) · the counter / the desk → a DRAWER · the TV → on / LOUD / off
//   (LOUD covers her footsteps — until someone comes to turn it down) · the floor lamp → the room's LIGHT (a darker room
//   is easier to sneak through) · the bookcase → a BOOK · the toy box → SQUEAK · the plant → WATER · the coat rack → try
//   on a COAT · the wall phone → it RINGS (the family goes to see who's calling) · inside the front door → the DOORBELL
//   (everyone goes to the door) · the sink → the TAP.
// The ✋ is the room's one prompt (the thing she faces); lines only the first time; noise goes through homes' makeNoise
// (a sneak only); nothing pays (ci/earn's one-time "first go" per thing is earn's). Tests: scripts/tests3d/usables.js.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { USES, PIECE_USE } from "./uses.js";

const MAT = {};
function mat(rt, key, opts) {
    if (!MAT[key] || MAT[key].rt !== rt) { const m = new THREE.MeshStandardMaterial(opts); rt.own(m); MAT[key] = { rt, m }; }
    return MAT[key].m;
}
/** A box on a pivot (the pivot is the hinge / the slide's rest): → { pivot, box }. */
function hinged(rt, w, h, d, color, pivotAt, boxOff) {
    const g = new THREE.BoxGeometry(w, h, d); rt.own(g);
    const box = new THREE.Mesh(g, mat(rt, "c" + color, { color, roughness: 0.6 }));
    box.position.set(boxOff.x, boxOff.y, boxOff.z);
    const pivot = new THREE.Group();
    pivot.position.set(pivotAt.x, pivotAt.y, pivotAt.z);
    pivot.add(box);
    rt.add(pivot);
    return { pivot, box };
}
const fwd = (p, d) => ({ x: p.x + Math.sin(p.ry || 0) * d, z: p.z + Math.cos(p.ry || 0) * d });
/** A point d in front of piece p and `s` to its side (its own right = +x at ry 0). */
const side = (p, d, s) => ({ x: p.x + Math.sin(p.ry || 0) * d + Math.cos(p.ry || 0) * s, z: p.z + Math.cos(p.ry || 0) * d - Math.sin(p.ry || 0) * s });

export function houseUsables(rt, V, api) {
    const U = ctx.usables;
    if (!U || !U.attach || !V.pieces) return;
    rt.data.noise = (n) => { if (V.mode !== "guest") api.noise(n * 2.4); };
    // (🔁 a stranger's house: its things have 2–4 uses each — uses.js; Ima's house keeps the one-use things it was built with)
    const withUses = !!V.home;
    const uses = what => {
        if (!withUses || !USES[what]) return undefined;
        return USES[what].map(x => x.fx === "hush" ? Object.assign({}, x, { act: () => { const b = (V.scene && V.scene.def && V.scene.def.hush) || 1; V.hush = b * 0.6; rt.timers.push({ once: true, t: 8, gate: false, fn: () => { if (!rt.disposed) V.hush = b; } }); } }) : x);
    };
    const seen = {};
    const n = k => (seen[k] = (seen[k] | 0) + 1);
    for (const p of V.pieces) {
        const nm = p.name;
        if (nm === "Couch") {
            const st = fwd(p, 0.75);
            U.attach(rt, { id: "couch" + n("couch"), kind: "sit", what: "couch", obj: p.o, x: p.x + 0.55, z: st.z, seat: { x: p.x + 0.55, z: p.z + 0.12, ry: p.ry }, col: "Couch" });
        } else if (nm === "Armchair") {
            const st = fwd(p, 0.75);
            U.attach(rt, { id: "arm" + n("arm"), kind: "sit", what: "armchair", obj: p.o, x: st.x, z: st.z, seat: { x: p.x, z: p.z, ry: p.ry }, col: "Armchair" });
        } else if (nm === "Chair") {
            // (a table's chairs are a row of seats: every OTHER one is a ✋ — ROOM TO WALK: no ✋ stacked on the next)
            if (p.room === "dining" && n("chairAll") % 2 === 0) continue;
            const st = fwd(p, -0.55);
            U.attach(rt, { id: "chair" + n("chair"), kind: "sit", what: "chair", obj: p.o, x: st.x, z: st.z, r: 0.7, seat: { x: p.x, z: p.z, ry: p.ry } });
        } else if (nm === "BeanBag") {
            U.attach(rt, { id: "bean" + n("bean"), kind: "sit", what: "beanbag", obj: p.o, x: p.x, z: p.z + 0.6, seat: { x: p.x, z: p.z, ry: Math.PI }, col: "BeanBag" });
        } else if (nm === "BunkBed") {
            U.attach(rt, { id: "bed" + n("bed"), kind: "lie", what: "bed", obj: p.o, x: p.x + 0.4, z: p.z + 0.85, seat: { x: p.x + 0.4, z: p.z + 0.35, ry: 0 }, col: "BunkBed" });
        } else if (nm === "Crib") {
            U.attach(rt, { id: "crib" + n("crib"), kind: "crib", what: "crib", obj: p.o, x: p.x + 0.7, z: p.z });
        } else if (nm === "Fridge") {
            // a door on the fridge's front, hinged on its left; the light inside comes on
            const h = hinged(rt, 0.78, 1.62, 0.05, "#ECEFF1", { x: p.x - 0.39, y: 0.12, z: p.z + 0.4 }, { x: 0.39, y: 0.81, z: 0 });
            const lg = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 1.4), mat(rt, "fridgeLight", { color: "#FFF8E1", emissive: "#FFF3C4", emissiveIntensity: 1.2 }));
            rt.own(lg.geometry); lg.position.set(p.x, 0.95, p.z + 0.37); lg.visible = false; rt.add(lg);
            U.attach(rt, { id: "fridge", kind: "open", what: "fridge", uses: uses("fridge"), obj: p.o, part: h.pivot, hinge: { axis: "y", angle: -1.9 }, x: p.x + 0.05, z: p.z + 1.15, r: 0.8,
                onUse: (r2, u, s) => { lg.visible = !!s; } });
        } else if (nm === "Stove") {
            const h = hinged(rt, 0.66, 0.42, 0.04, "#455A64", { x: p.x, y: 0.12, z: p.z + 0.37 }, { x: 0, y: 0.21, z: 0 });
            U.attach(rt, { id: "oven", kind: "open", what: "oven", uses: uses("oven"), obj: p.o, part: h.pivot, hinge: { axis: "x", angle: 1.35 }, x: p.x - 0.35, z: p.z + 0.95, r: 0.7 });
        } else if (nm === "Counter") {
            const h = hinged(rt, 0.5, 0.14, 0.04, "#D7CCC8", { x: p.x + 0.7, y: 0.74, z: p.z + 0.34 }, { x: 0, y: 0, z: 0 });
            U.attach(rt, { id: "drawer" + n("drawer"), kind: "drawer", what: "drawer", uses: uses("drawer"), obj: p.o, part: h.pivot, slide: 0.32, x: p.x + 0.7, z: p.z + 0.95, r: 0.75 });
        } else if (nm === "Desk") {
            const f = fwd(p, 0.3);
            const h = hinged(rt, 0.42, 0.1, 0.04, "#BCAAA4", { x: f.x, y: 0.62, z: f.z }, { x: 0, y: 0, z: 0 });
            h.pivot.rotation.y = p.ry;
            const st = fwd(p, 0.85);
            U.attach(rt, { id: "drawer" + n("drawer"), kind: "drawer", what: "drawer", uses: uses("drawer"), obj: p.o, part: h.pivot, slide: 0.28, x: st.x, z: st.z + 0.3, r: 0.75 });
        } else if (nm === "TV") {
            // the screen: dark → a flickering blue glow while it's on
            const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.6), mat(rt, "tvOff", { color: "#111317", roughness: 0.3 }));
            // (the screen is on the TV's front — local +z — wherever the placement pass turned it)
            const sf = fwd(p, 0.26);
            rt.own(scr.geometry); scr.position.set(sf.x, 0.98, sf.z); scr.rotation.y = p.ry != null ? p.ry : Math.PI / 2; rt.add(scr);
            const onM = mat(rt, "tvOn", { color: "#90CAF9", emissive: "#4FC3F7", emissiveIntensity: 0.9 });
            const offM = scr.material;
            let loudT = 0;
            // (p.use: a house that knows where its TV's ✋ can stand — Ima's: the couch beside it leaves no floor right in front)
            const tf = fwd(p, 1.0);
            U.attach(rt, { id: "tv", kind: "tv", what: "tv", uses: uses("tv"), obj: p.o, x: p.use ? p.use.x : tf.x, z: p.use ? p.use.z : tf.z, r: 0.8,
                onUse: (r2, u, s, remote) => {
                    scr.material = s ? onM : offM;
                    const base = (V.scene && V.scene.def && V.scene.def.hush) || 1;
                    // LOUD: her footsteps are covered (the cones fill slower) — until someone comes to turn it DOWN
                    V.hush = s === 2 ? base * 0.55 : base;
                    if (s === 2 && !remote && V.mode !== "guest") {
                        const k = ++loudT;
                        r2.timers.push({ once: true, t: 9, gate: false, fn: () => {
                            if (r2.disposed || k !== loudT || u.state !== 2) return;
                            const who = V.res.find(q => q.K && q.K.adult && !q.stun);
                            if (who) r2.bubble("WHO turned this UP?! *turns it down*", who.p.obj, 2.6);
                            u.state = 1; V.hush = base;
                        } });
                    }
                } });
            rt.data.tvScreen = scr;
        } else if (nm === "FloorLamp") {
            const base = V.lamp ? V.lamp.intensity : 0;
            U.attach(rt, { id: "lamp" + n("lamp"), kind: "switch", what: "lamp", obj: p.o, x: p.x + 0.55, z: p.z + 0.4, r: 0.75,
                onUse: (r2, u, s) => {
                    // (the switch's state 1 = off — the room starts lit; a darker room is easier to sneak through)
                    if (V.lamp) V.lamp.intensity = s ? base * 0.3 : base;
                    const sh = (V.scene && V.scene.def && V.scene.def.hush) || 1;
                    V.hush = s ? sh * 0.8 : sh;
                } });
        } else if (nm === "Bookcase") {
            const bf = side(p, 0.7, -0.55);
            U.attach(rt, { id: "book" + n("book"), kind: "book", what: "book", uses: uses("book"), obj: p.o, x: bf.x, z: bf.z, r: 0.7 });
        } else if (nm === "ToyBox") {
            U.attach(rt, { id: "toy", kind: "squeak", what: "toy", uses: uses("toy"), obj: p.o, x: p.x - 0.5, z: p.z + 0.6, r: 0.7 });
        } else if (nm === "Plant") {
            U.attach(rt, { id: "plant" + n("plant"), kind: "water", what: "plant", uses: uses("plant"), obj: p.o, x: p.x, z: p.z + 0.6, r: 0.7 });
        } else if (nm === "CoatRack") {
            U.attach(rt, { id: "coat", kind: "coat", what: "coat", uses: uses("coat"), obj: p.o, x: p.x + 0.4, z: p.z - 0.6, r: 0.7 });
        }
    }
    // the wall phone (it rings — the family goes to see who it is) · the doorbell from inside · the tap
    if (V.phone) U.attach(rt, { id: "phone", kind: "ring", what: "phone", x: V.phone.x + 0.25, z: V.phone.z + 0.4, r: 0.7,
        onUse: () => { if (V.mode !== "guest") api.distract(7, "📞 The PHONE! Who's calling at THIS hour?!"); } });
    if (api.doorX != null) U.attach(rt, { id: "bell", kind: "bell", what: "doorbell", x: api.doorX - 1.0, z: api.D / 2 - 0.75, r: 0.6,
        onUse: () => { if (V.mode !== "guest") api.distract(12, "🔔 Who's at the DOOR?!"); } });
    const sink = V.surf && V.surf.sink;
    if (sink) U.attach(rt, { id: "tap", kind: "tap", what: "tap", uses: uses("tap"), x: sink.x + 0.45, z: sink.z + 0.75, r: 0.6,
        onUse: r2 => { for (let i = 0; i < 14; i++) r2.particles.emit(sink.x + (Math.random() - 0.5) * 0.05, 1.15, sink.z + 0.05, 0, -1.5, 0, 0.03, 0.6, [0.6, 0.8, 1]); } });
    // ── the pieces who lives here brought (dress.js): the piano, the fish tank, the budgie, the train set… — each with its uses ──
    for (const w of V.whoPieces || []) {
        const pu = w.use && PIECE_USE[w.use]; if (!pu) continue;
        const f = fwd(w, 0.75);
        if (w.use === "train") {
            // 🚂 features/railway: the train runs, she has the lever and the points
            const g = ctx.railway && ctx.railway.board(rt); if (!g) continue; g.position.set(w.x, 0, w.z); g.rotation.y = w.ry || 0; let X = null;
            const u = withUses && U.attach(rt, { id: "who_train", kind: "squeak", what: "train set", obj: g, x: f.x, z: f.z, r: 0.9, uses: [{ id: "play", label: () => (X ? X.label() : "🚂 Drive the train"), sound: "none", noise: 0, act: () => { if (X) X.open(); } }] });
            if (u) X = ctx.railway.add(rt, { id: "train", set: g, x: u.x, z: u.z, house: { V, bang: api.bang } }); continue;
        }
        if (w.use === "chess") {
            // ♟️ features/chess: the set, White on whichever side of the table she can stand
            const g = ctx.chess && ctx.chess.board(rt); if (!g) continue; g.position.set(w.x, w.y, w.z); g.userData.show(ctx.chess.START); let X = null;
            const u = withUses && U.attach(rt, { id: "who_chess", kind: "squeak", what: "chess set", obj: g, x: w.x, z: w.z + 0.75, r: 0.9, uses: [{ id: "play", label: () => (X ? X.label() : "♟️ Play chess"), sound: "none", noise: 0, act: () => { if (X) X.open(); } }] });
            if (u) X = ctx.chess.add(rt, { id: "chess", set: g, x: u.x, z: u.z, key: V.home.key, house: { V } }); continue;
        }
        if (w.use === "guitar") {
            const g = ctx.piano && ctx.piano.guitar(rt); if (!g) continue; g.position.set(w.x, 0.3, w.z); g.rotation.set(-0.14, w.ry || 0, 0);
            const s = fwd(w, 0.7), X = withUses && ctx.piano.add(rt, { id: "who_" + w.id, kind: "guitar", name: "Somebody's guitar", stand: true, obj: g, seat: { x: s.x, z: s.z, ry: w.ry || 0 }, cols: [], key: V.home.key, house: { V, bang: api.bang } });
            // (no free floor for its ✋ in a crowded room: then it isn't there; a guitar nobody can pick up is only a promise)
            const put = X && U.attach(rt, { id: "who_" + w.id, kind: "piano", what: "guitar", obj: g, x: s.x, z: s.z, r: 0.8, uses: [{ id: "play", label: X.label, sound: "none", noise: 0, act: () => { X.open(); } }] });
            if (!put) { g.removeFromParent(); for (const c of rt.cols) if (c.id === "who_guitar") c.on = false; } continue;
        }
        // 🎹 really played (features/piano): she sits on its bench (a keyboard on a stand: she stands at it), the whole house hears
        if (w.use === "piano" && ctx.piano && withUses) {
            const s = fwd(w, w.id === "keyboard" ? 0.6 : 0.66), P = { id: "who_" + w.id, kind: w.id === "keyboard" ? "keys" : "piano", name: w.id === "keyboard" ? "The keyboard" : "The piano", stand: w.id === "keyboard", seat: { x: s.x, z: s.z, ry: (w.ry || 0) + Math.PI }, cols: ["who_" + w.id], key: V.home.key, house: { V, bang: api.bang } }, X = ctx.piano.add(rt, P);
            if (X) { U.attach(rt, { id: "who_" + w.id, kind: "piano", what: "piano", x: f.x, z: f.z, r: 0.9, uses: [{ id: "play", label: X.label, sound: "none", noise: 0, act: () => { X.open(); } }] }); ctx.piano.recall(rt, P); continue; }
        }
        if (pu[0] === "sit") U.attach(rt, { id: "who_" + w.id, kind: "sit", what: pu[1], x: f.x, z: f.z, seat: { x: w.x, z: w.z, ry: w.ry }, col: "who_" + w.id });
        else U.attach(rt, { id: "who_" + w.id, kind: pu[0], what: pu[1], uses: uses(w.use), x: f.x, z: f.z, r: 0.8 });
    }
    // (friends' screens: where she sits on prop i in this house)
    try { if (ctx.mp) ctx.mp.sitSpot = i => U.seatOf(rt, i); } catch (e) { /* */ }
}
