// 🚪 CAR DOORS (ci/cardoors; the owner 2026-12-04: "Anything that doesn't have animation should be added") — a car she
// gets into or out of has a real door on a hinge: it swings open, she steps in / out, it shuts behind her.
//
// THE TRICK (no extra draw calls while a door is shut): Lulu's convertible (lulu_car_full / _lite / _far) has its doors
// MERGED into the body mesh. The first time a door is asked for, the body's per-material geometries are re-ordered IN
// PLACE so each door's triangles sit at the END of their index ([the rest | the driver's door | the passenger's door]) —
// every copy shares that geometry, nothing else changes and a shut door is drawn as part of the body, exactly as today.
// While a door is open, that one car's body meshes draw a view of the same buffers that stops before the doors
// (drawRange), and each door is drawn on its own from a pivot at its hinge (the same buffers, its own range). When every
// door of the car is shut again the views are taken away: the car is back to its usual draw calls.
// A vehicle whose build already HAS a door node (ci/carlook's full builds: Door_FL / Door_FR, origin at the hinge,
// shut at rotation 0) just has that node turned.
// LOW graphics (and today's base lulu_car, ?look=0) get no door — the caller does a quick lean-in instead.
//
// ctx.carDoors = {
//   has(obj, side)            → can this car's door on `side` (+1 the driver's = +X · -1 the passenger's · ±2 the back doors, full builds only) swing?
//   swing(obj, side, k, dur)  → turn it to k (0 shut … 1 open) over dur s (a moving / finished door is simply re-aimed)
//   set(obj, side, k)         → put it there now
//   angle(obj, side)          → 0…1 where it is now (0 when it has no door)
//   shut(obj, dur = 0.2)      → every door of it shut
//   open(obj)                 → any door of it open?
//   OPEN                      the open angle (rad)
//   debug { live, carves }
// }
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { models, cloneWithColors, ensureModels, fullOf } from "../../models.js";
import * as A from "../../audio.js";

const _hb = new THREE.Box3(), _hb2 = new THREE.Box3(), _hm = new THREE.Matrix4(), _hm2 = new THREE.Matrix4();
const OPEN = 1.05;               // rad (~60°): a door held open to get in
const LIVE = new Set();          // cars with a door that isn't shut (stepped every frame until every door is shut again)
const DBG = { live: LIVE, carves: 0, views: 0, beats: 0, arrives: 0, dressed: 0 };
const OF = new WeakMap();        // car object → its doors (never on userData: Object3D.clone JSON-copies that)
const PART = new WeakMap();
const DRESSED = new WeakMap();   // a hard-top in its full build for the door beat → { hid, full }      // a door piece's mesh → the body part it shows

// ── the convertible's doors, in the car's own frame (+Z forward, +X her side; assets_looktest.build_good_car: door lines
//    at z 0.52 / -0.86, rocker 0.38, belt 0.80) — a triangle is the door's when all three corners are inside ──────────
const LULU_DOOR = { x0: 0.58, y0: 0.26, y1: 0.86, z0: -0.88, z1: 0.54 };
function luluSide(side) {
    const R = LULU_DOOR;
    return (x, y, z) => x * side > R.x0 && y > R.y0 && y < R.y1 && z > R.z0 && z < R.z1;
}
const isLookCar = root => /^LookCar/.test(root.name || "");

/** Re-order one geometry's triangles so each region's are at the end: [rest | r0 | r1 …]. Cached on geometry.userData
 *  (BufferGeometry.copy / clone share userData — a dented copy, features/feel/damage, keeps the same order). */
function carve(geo, tests, key) {
    const ud = geo.userData || (geo.userData = {});
    if (ud.doorCarve && ud.doorCarve.key === key) return ud.doorCarve;
    const pos = geo.attributes.position, idx = geo.index;
    if (!pos || geo.groups.length > 1) return (ud.doorCarve = { key, rest: -1 });
    const n = (idx ? idx.count : pos.count) / 3 | 0;
    const vi = idx ? i => idx.getX(i) : i => i;
    const bins = tests.map(() => []), rest = [];
    for (let t = 0; t < n; t++) {
        const a = vi(3 * t), b = vi(3 * t + 1), c = vi(3 * t + 2);
        let hit = -1;
        for (let r = 0; r < tests.length && hit < 0; r++) {
            const f = tests[r];
            if (f(pos.getX(a), pos.getY(a), pos.getZ(a)) && f(pos.getX(b), pos.getY(b), pos.getZ(b)) && f(pos.getX(c), pos.getY(c), pos.getZ(c))) hit = r;
        }
        (hit < 0 ? rest : bins[hit]).push(t);
    }
    const out = { key, rest: rest.length * 3, ranges: [] };
    if (bins.every(b => !b.length)) { out.rest = -1; return (ud.doorCarve = out); }
    const order = rest.concat(...bins);
    if (idx) {
        const src = idx.array.slice(), dst = idx.array;
        order.forEach((t, k) => { dst[3 * k] = src[3 * t]; dst[3 * k + 1] = src[3 * t + 1]; dst[3 * k + 2] = src[3 * t + 2]; });
        idx.needsUpdate = true;
    } else {
        for (const name in geo.attributes) {
            const at = geo.attributes[name], sz = at.itemSize, src = at.array.slice(), dst = at.array;
            order.forEach((t, k) => { for (let j = 0; j < 3 * sz; j++) dst[(3 * k) * sz + j] = src[(3 * t) * sz + j]; });
            at.needsUpdate = true;
        }
    }
    let at = rest.length * 3;
    for (const b of bins) { out.ranges.push([at, b.length * 3]); at += b.length * 3; }
    DBG.carves++;
    return (ud.doorCarve = out);
}
/** A geometry that draws `count` indices of `geo` from `start` — the same buffers (never disposed: they're geo's). */
const VIEWS = new WeakMap();
function view(geo, start, count) {
    let m = VIEWS.get(geo);
    if (!m) VIEWS.set(geo, m = new Map());
    const k = start + ":" + count;
    let v = m.get(k);
    if (!v) {
        v = new THREE.BufferGeometry();
        if (geo.index) v.setIndex(geo.index);
        for (const name in geo.attributes) v.setAttribute(name, geo.attributes[name]);
        if (!geo.boundingSphere) geo.computeBoundingSphere();
        v.boundingSphere = geo.boundingSphere; v.boundingBox = geo.boundingBox;
        v.setDrawRange(start, count);
        v.userData.doorView = true;
        m.set(k, v); DBG.views++;
    }
    return v;
}

// ── a car's doors (built the first time one is asked for; kept in OF) ──────────────────────────
function doorsOf(obj) {
    if (!obj) return null;
    let D = OF.get(obj);
    if (D !== undefined) return D;
    D = null;
    // (1) a build with its own door nodes (ci/carlook's FULL builds)
    const fl = obj.getObjectByName("Door_FL"), fr = obj.getObjectByName("Door_FR"), rl = obj.getObjectByName("Door_RL"), rr = obj.getObjectByName("Door_RR");
    if (fl || fr) {
        D = { obj, kind: "node", sides: {} };
        if (fl) D.sides[1] = { node: fl, rest: fl.rotation.y, k: 0, to: 0, v: 0 };
        if (fr) D.sides[-1] = { node: fr, rest: fr.rotation.y, k: 0, to: 0, v: 0 };
        if (rl) D.sides[2] = { node: rl, rest: rl.rotation.y, k: 0, to: 0, v: 0 };          // (the back doors: a friend's passengers — openworld/seats.js)
        if (rr) D.sides[-2] = { node: rr, rest: rr.rotation.y, k: 0, to: 0, v: 0 };
    } else {
        // (2) her convertible: carve the doors out of the merged body
        let body = null;
        obj.traverse(o => { if (!body && o.name === "LuluCar_body") body = o; });
        let root = body;
        while (root && root.parent && root !== obj && !isLookCar(root)) root = root.parent;
        // (another player's car baked into one mesh — multiplayer/ghosts.js marks her convertible's: the same shape)
        if (!body && obj.isMesh && obj.geometry && obj.geometry.userData.doorKind === "lulu") body = root = obj;
        if (body && root && (isLookCar(root) || root === obj && obj.isMesh)) {
            const parts = [];
            const meshes = body.isMesh ? [body] : body.children.filter(o => o.isMesh);
            for (const m of meshes) {
                const c = carve(m.geometry, [luluSide(1), luluSide(-1)], "lulu");
                if (c.rest < 0) continue;
                parts.push({ mesh: m, c });
            }
            if (parts.length) {
                D = { obj, kind: "carve", body, parts, sides: {}, on: false };
                for (const [i, side] of [[0, 1], [1, -1]]) {
                    let x = 0, z = -Infinity, n = 0, z0 = Infinity, top = 0;
                    for (const p of parts) {       // the hinge: the door's outer front edge
                        const [s0, cnt] = p.c.ranges[i];
                        if (!cnt) continue;
                        n++;
                        const g = p.mesh.geometry, pos = g.attributes.position, idx = g.index;
                        for (let j = s0; j < s0 + cnt; j++) {
                            const vi = idx ? idx.getX(j) : j, vx = pos.getX(vi) * side, vz = pos.getZ(vi);
                            if (vz > z) z = vz; if (vz < z0) z0 = vz; if (pos.getY(vi) > top) top = pos.getY(vi);
                            if (vx > x) x = vx;
                        }
                    }
                    if (n) D.sides[side] = { hinge: new THREE.Vector3(x * side, 0, z), back: z0 - z, top, k: 0, to: 0, v: 0, pivot: null, ri: i };
                }
            }
        }
    }
    OF.set(obj, D);
    return D;
}
/** The carved car shows its doors as their own pieces (any not shut) — or goes back to the body as it was. */
function showCarved(D, on) {
    if (D.on === on) return;
    D.on = on;
    for (const p of D.parts) {
        const g0 = on ? p.mesh.geometry : null;
        if (on) {
            if (p.mesh.geometry.userData.doorView) continue;
            p.orig = p.mesh.geometry;
            p.mesh.geometry = view(g0, 0, p.c.rest);
        } else if (p.orig) {
            if (p.mesh.geometry.userData.doorView) p.mesh.geometry = p.orig;
            p.orig = null;
        }
    }
    for (const side of [1, -1]) {
        const S = D.sides[side];
        if (!S) continue;
        if (on && !S.pivot) {
            S.pivot = new THREE.Group();
            S.pivot.name = side > 0 ? "CarDoor_L" : "CarDoor_R";
            S.pivot.position.copy(S.hinge);
            for (const p of D.parts) {
                const [s0, cnt] = p.c.ranges[S.ri];
                if (!cnt) continue;
                const m = new THREE.Mesh(view(p.orig || p.mesh.geometry, s0, cnt), p.mesh.material);
                m.castShadow = p.mesh.castShadow; m.receiveShadow = p.mesh.receiveShadow;
                m.position.copy(p.mesh.position).sub(S.hinge);
                m.quaternion.copy(p.mesh.quaternion); m.scale.copy(p.mesh.scale);
                PART.set(m, p);
                S.pivot.add(m);
            }
            (D.body.isMesh ? D.body.parent : D.body).add(S.pivot);
        }
        if (S.pivot) {
            if (on) for (const m of S.pivot.children) m.material = PART.get(m).mesh.material;     // (a repaint since)
            S.pivot.visible = on;
        }
    }
}
function apply(D, side) {
    const S = D.sides[side];
    if (!S) return;
    // opening: it swings out and gives a little past its stop (an overshoot that settles) · closing: it gathers speed
    // into the frame (the slam) — a door with weight, not a gate on a motor
    const k = S.k, e = S.dir > 0 ? 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2) : k * k;
    const a = -Math.sign(side) * OPEN * e;
    if (D.kind === "node") S.node.rotation.y = S.rest + a;
    else if (S.pivot) S.pivot.rotation.y = a;
}
function anyOpen(D) { for (const s in D.sides) { const S = D.sides[s]; if (S.k > 0.001 || S.to > 0.001) return true; } return false; }
function wake(D) {
    if (D.kind === "carve") showCarved(D, true);
    LIVE.add(D);
}
function settle(D) {
    if (anyOpen(D)) return false;
    for (const s in D.sides) { D.sides[s].k = 0; apply(D, +s); }
    if (D.kind === "carve") showCarved(D, false);
    LIVE.delete(D);
    return true;
}
function movingFast(obj) {
    const C = ctx.car;
    if (C && C.obj) for (let o = obj; o; o = o.parent) if (o === C.obj) return Math.abs(C.speed || C.vF || 0) > 4;
    return false;
}
const _w = new THREE.Vector3();
/** The door's sound, fading out over ~40 m from the camera (another player's car down the road is quiet). */
function doorSound(obj, kind) {
    if (!ctx.camera) return;
    obj.getWorldPosition(_w);
    const d = _w.distanceTo(ctx.camera.position), v = Math.max(0, 1 - d / 40);
    if (v > 0.02) { try { A.sfxCarDoor(kind, v); } catch (e) { /* no audio yet */ } }
    DBG.sounds = (DBG.sounds || 0) + 1;
}
const sideOk = (D, side) => !!(D && D.sides[side]);
function usable(obj) { return !(ctx.gfx && ctx.gfx.tier === "low") && !!obj; }

// ── on OTHER players' screens (0 messages: it rides on her foot code, 8 = into / out of a car) ──
const BEATS = [];
function beatTick(dt) {
    for (let i = BEATS.length - 1; i >= 0; i--) {
        const b = BEATS[i];
        b.t += dt;
        if (!b.shut && b.t >= 0.5) { b.shut = true; ctx.carDoors.swing(b.car, b.side, 0, 0.26); }
        if (b.t >= 0.9) { b.holder.removeFromParent(); BEATS.splice(i, 1); }
    }
}
hook("tick", dt => {
    if (BEATS.length && !ctx.paused) beatTick(dt);
    if (!LIVE.size || ctx.paused) return;
    for (const D of [...LIVE]) {
        // a car that left the scene: its doors shut (a reused copy never comes back with one hanging open)
        let inScene = false;
        for (let o = D.obj; o; o = o.parent) if (o === ctx.scene) { inScene = true; break; }
        if (!inScene) { for (const s in D.sides) { D.sides[s].k = D.sides[s].to = 0; } settle(D); if (DRESSED.has(D.obj)) ctx.carDoors.undress(D.obj); continue; }
        // a moving car's doors are shut (the car she drives pulling away, a parked car being towed…)
        if (movingFast(D.obj)) for (const s in D.sides) { const S = D.sides[s]; if (S.to > 0) { S.to = 0; S.dur = 0.12; } }
        for (const s in D.sides) {
            const S = D.sides[s];
            if (S.k === S.to) continue;
            const step = dt / Math.max(0.01, S.dur || 0.25);
            const was = S.k;
            if (S.to > S.k) { S.dir = 1; S.k = Math.min(S.to, S.k + step); } else { S.dir = -1; S.k = Math.max(S.to, S.k - step); }
            if (was === 0 && S.k > 0) doorSound(D.obj, "open");
            if (S.k === 0 && was > 0 && (S.peak || 0) > 0.25) doorSound(D.obj, "shut");
            S.peak = S.k === 0 ? 0 : Math.max(S.peak || 0, S.k);
            apply(D, +s);
        }
        if (settle(D)) { const dr = DRESSED.get(D.obj); if (dr && dr.auto) ctx.carDoors.undress(D.obj); }
    }
});

ctx.carDoors = {
    OPEN,
    has(obj, side = 1) { return usable(obj) && sideOk(doorsOf(obj), side); },
    swing(obj, side = 1, k = 1, dur = 0.25) {
        if (!usable(obj)) return false;
        const D = doorsOf(obj);
        if (!sideOk(D, side)) return false;
        const S = D.sides[side];
        S.to = Math.max(0, Math.min(1, k));
        S.dur = Math.max(0.01, dur);
        if (S.to !== S.k || anyOpen(D)) wake(D);
        return true;
    },
    set(obj, side = 1, k = 0) {
        const D = usable(obj) ? doorsOf(obj) : null;
        if (!sideOk(D, side)) return false;
        const S = D.sides[side];
        S.k = S.to = Math.max(0, Math.min(1, k));
        S.dir = 1; S.peak = S.k;
        if (S.k > 0) wake(D);
        apply(D, side);
        settle(D);
        return true;
    },
    /** Where a hand goes on this door (world): its back edge, a little under the top, wherever it has swung to → out | null. */
    handle(obj, side, out) {
        const D = obj && OF.get(obj), S = D && D.sides[side];
        if (!S) return null;
        if (S.back == null) {          // (a build with its own door node: measured once)
            const b = _hb.makeEmpty(), inv = _hm; S.node.updateWorldMatrix(true, true); inv.copy(S.node.matrixWorld).invert();
            S.node.traverse(m => { if (m.isMesh && m.geometry) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); b.union(_hb2.copy(m.geometry.boundingBox).applyMatrix4(_hm2.multiplyMatrices(inv, m.matrixWorld))); } });
            S.back = b.min.z; S.top = b.max.y;
        }
        const at = S.node || (D.on && S.pivot) || null, w = at || D.body.isMesh && D.body.parent || D.body;
        w.updateWorldMatrix(true, false);
        out.set(Math.sign(side) * 0.03, S.top - 0.08, S.back + 0.1);
        if (!at) out.add(S.hinge);
        out.applyMatrix4(w.matrixWorld);
        out.y = Math.min(out.y, 0.98);          // (a door with its window frame: the hand is on the handle, not on the glass)
        return out;
    },
    angle(obj, side = 1) { const D = obj && OF.get(obj); return D && D.sides[side] ? D.sides[side].k : 0; },
    shut(obj, dur = 0.2) {
        const D = obj && OF.get(obj);
        if (!D) return;
        for (const s in D.sides) { D.sides[s].to = 0; D.sides[s].dur = dur; }
        if (anyOpen(D)) LIVE.add(D);
    },
    /** The car's parts were swapped inside the same object (foot's full build arriving): find its doors again. */
    forget(obj) {
        const D = obj && OF.get(obj);
        if (D) { for (const s in D.sides) D.sides[s].k = D.sides[s].to = 0; settle(D); if (D.kind === "carve") for (const s in D.sides) if (D.sides[s].pivot) D.sides[s].pivot.removeFromParent(); }
        if (obj) OF.delete(obj);
    },
    /** Another player just stepped OUT of `src` (her car as this screen draws it, about to be hidden): a stand-in stays
     *  where it stood for a moment with its door swinging open and shut behind her (≤ 3 at once). */
    leaveBeat(src, side = 1) {
        if (!usable(src) || !src.parent || BEATS.length >= 3) return false;
        src.updateMatrixWorld(true);
        const holder = new THREE.Group(), car = src.clone();
        src.matrixWorld.decompose(holder.position, holder.quaternion, holder.scale);
        car.position.set(0, 0, 0); car.quaternion.identity(); car.scale.set(1, 1, 1);
        car.traverse(o => { if (o.name === "Driver" || /^Hair_/.test(o.name)) o.visible = false; });
        holder.add(car);
        ctx.scene.add(holder);
        if (!ctx.carDoors.swing(car, side, 1, 0.2)) { holder.removeFromParent(); return false; }
        BEATS.push({ holder, car, side, t: 0, shut: false });
        DBG.beats++;
        return true;
    },
    /** Another player just got IN (her figure is a car again on this screen): its door starts open and shuts. */
    arriveBeat(obj, side = 1) { const ok = !!(usable(obj) && ctx.carDoors.set(obj, side, 1) && ctx.carDoors.swing(obj, side, 0, 0.3)); if (ok) DBG.arrives++; return ok; },
    /** 🚗 A hard-top whose road build has no door (ci/carlook's traffic builds) is dressed for the door beat in its FULL
     *  build — the one she'll drive, which has real Door_FL / Door_FR nodes — for that second only: its own parts are
     *  hidden, the full build stands in, same paint. → true when it now has a door on `side`. undress() puts it back.
     *  Nothing happens when the full build isn't loaded yet (warm() it ahead) or on LOW. */
    dress(obj, key, colors, side = 1, opts = {}) {
        if (!usable(obj) || !key || DRESSED.has(obj)) return ctx.carDoors.has(obj, side);
        const fk = fullOf(key), tpl = fk && models[fk];
        if (!tpl || !tpl.getObjectByName(side > 0 ? "Door_FL" : "Door_FR")) return false;
        const hid = [];
        for (const ch of obj.children) if (ch.visible && (ch.isMesh || ch.isGroup || ch.type === "Object3D")) { ch.visible = false; hid.push(ch); }
        const full = cloneWithColors(tpl, colors || null);
        full.name = "CarDoorsFull";
        full.traverse(o => { if (o.name === "Driver" || /^Hair_/.test(o.name)) o.visible = false; });
        obj.add(full);
        DRESSED.set(obj, { hid, full, auto: !!opts.auto });      // (auto: back to its road build once every door is shut)
        OF.delete(obj);
        DBG.dressed++;
        return ctx.carDoors.has(obj, side);
    },
    undress(obj) {
        const d = obj && DRESSED.get(obj);
        if (!d) return;
        ctx.carDoors.forget(obj);
        d.full.removeFromParent();
        for (const ch of d.hid) ch.visible = true;
        DRESSED.delete(obj);
    },
    /** Start loading a vehicle's full build ahead of a door beat (she's hotwiring / hailing it). */
    warm(key) { const fk = key && usable(true) ? fullOf(key) : null; if (fk && !models[fk]) ensureModels([fk]).catch(() => {}); },
    open(obj) { const D = obj && OF.get(obj); return !!(D && anyOpen(D)); },
    debug: DBG,
};
