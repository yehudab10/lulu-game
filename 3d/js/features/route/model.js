// features/route/model.js — 🥤 her vending machines in the world: ONE baked cabinet (vertex colours) + its snack rows + its lit
// header, each an InstancedMesh — four draws for every machine in town, however many she owns. The header shows the state
// (green: selling · amber: low · red: empty / jammed / unplugged); the snacks in the window go when it's empty.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

function bake(parts) {
    const geos = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), c = new THREE.Color();
    for (const b of parts) {
        const g = b.cyl ? new THREE.CylinderGeometry(b.top != null ? b.top : b.w / 2, b.w / 2, b.h, b.seg || 10) : new THREE.BoxGeometry(b.w, b.h, b.d);
        q.setFromEuler(new THREE.Euler(b.rx || 0, 0, b.rz || 0)); p.set(b.x, b.y, b.z);
        g.applyMatrix4(m.compose(p, q, sc));
        c.set(b.color);
        const n = g.attributes.position.count, col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
        g.setAttribute("color", new THREE.BufferAttribute(col, 3));
        geos.push(g.index ? g.toNonIndexed() : g);
    }
    const geo = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();
    return geo;
}
/** Local frame: +z faces the street, the back against the wall, feet at y 0. ~0.95 × 1.85 × 0.75 m. */
function cabinetGeo() {
    const F = 0.376, P = [
        { w: 0.99, h: 0.08, d: 0.79, x: 0, y: 0.04, z: 0, color: "#37474F" },             // the plinth
        { w: 0.62, h: 1.12, d: 0.02, x: -0.1, y: 1.05, z: F, color: "#152330" },          // the window (dark glass)
        { w: 0.66, h: 0.04, d: 0.03, x: -0.1, y: 1.62, z: F + 0.005, color: "#ECEFF1" },  // its frame
        { w: 0.66, h: 0.04, d: 0.03, x: -0.1, y: 0.48, z: F + 0.005, color: "#ECEFF1" },
        { w: 0.04, h: 1.16, d: 0.03, x: -0.43, y: 1.05, z: F + 0.005, color: "#ECEFF1" },
        { w: 0.04, h: 1.16, d: 0.03, x: 0.23, y: 1.05, z: F + 0.005, color: "#ECEFF1" },
        { w: 0.17, h: 0.52, d: 0.02, x: 0.34, y: 1.2, z: F, color: "#CFD8DC" },           // the keypad panel
        { w: 0.12, h: 0.1, d: 0.02, x: 0.34, y: 1.36, z: F + 0.01, color: "#263238" },    // its little screen
        { w: 0.04, h: 0.08, d: 0.02, x: 0.34, y: 1.12, z: F + 0.012, color: "#FFC107" },  // the coin slot
        { w: 0.12, h: 0.16, d: 0.02, x: 0.34, y: 1.0, z: F + 0.01, color: "#90A4AE" },    // the buttons
        { w: 0.6, h: 0.17, d: 0.04, x: -0.1, y: 0.3, z: F, color: "#212121" },            // the flap you reach into
        { w: 0.1, h: 0.12, d: 0.03, x: 0.34, y: 0.32, z: F, color: "#424242" },           // the coin return
    ];
    return bake(P);
}
/** The painted shell (white: each machine's own colour is its instance colour — hers red, Shloimy's blue). */
const shellGeo = () => bake([
    { w: 0.95, h: 1.62, d: 0.75, x: 0, y: 0.89, z: 0, color: "#FFFFFF" },
    { w: 0.97, h: 0.06, d: 0.77, x: 0, y: 1.73, z: 0, color: "#D9D9D9" },
]);
const SNACK = ["#FFB300", "#43A047", "#1E88E5", "#F4511E", "#8E24AA", "#FDD835", "#00ACC1", "#E53935"];
function snacksGeo() {
    const P = [];
    for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++)
        P.push({ w: 0.11, h: r < 2 ? 0.17 : 0.13, d: 0.05, x: -0.34 + i * 0.155, y: 0.62 + r * 0.205 + (r < 2 ? 0.02 : 0), z: 0.34, color: SNACK[(r * 3 + i) % SNACK.length] });
    for (let r = 0; r < 5; r++) P.push({ w: 0.6, h: 0.015, d: 0.12, x: -0.1, y: 0.53 + r * 0.205, z: 0.31, color: "#B0BEC5" });
    return bake(P);
}
const headGeo = () => new THREE.BoxGeometry(0.93, 0.2, 0.03).translate(0, 1.6, 0.39);

/** A town's set of machines: { group, set(list), dispose() } — list = [{ x, z, rot, tint, state: ok|low|out, snacks: bool }]. */
export function makeMachines(max = 24) {
    const group = new THREE.Group(); group.name = "RouteMachines";
    const body = new THREE.InstancedMesh(shellGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.15 }), max);
    const trim = new THREE.InstancedMesh(cabinetGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), max);
    const snacks = new THREE.InstancedMesh(snacksGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), max);
    const head = new THREE.InstancedMesh(headGeo(), new THREE.MeshBasicMaterial({ color: "#ffffff" }), max);
    for (const m of [body, trim, snacks, head]) { m.count = 0; m.frustumCulled = false; m.castShadow = m === body; group.add(m); }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), S0 = new THREE.Vector3(0.0001, 0.0001, 0.0001), C = new THREE.Color(), Y = new THREE.Vector3(0, 1, 0);
    const STATE = { ok: "#76FF03", low: "#FFC400", out: "#FF1744" };
    function set(list) {
        const n = Math.min(max, list.length);
        for (let i = 0; i < n; i++) {
            const it = list[i];
            Q.setFromAxisAngle(Y, it.rot || 0); V.set(it.x, 0, it.z);
            M.compose(V, Q, S1);
            body.setMatrixAt(i, M); trim.setMatrixAt(i, M); head.setMatrixAt(i, M);
            snacks.setMatrixAt(i, it.snacks === false ? M.clone().compose(V, Q, S0) : M);
            body.setColorAt(i, C.set(it.tint || "#ffffff"));
            head.setColorAt(i, C.set(STATE[it.state] || STATE.ok));
        }
        for (const m of [body, trim, snacks, head]) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    }
    function dispose() {
        if (group.parent) group.parent.remove(group);
        for (const m of [body, trim, snacks, head]) { m.geometry.dispose(); m.material.dispose(); m.dispose && m.dispose(); }
    }
    return { group, set, dispose, meshes: { body, trim, snacks, head } };
}

/** 🌭 Her food cart (one baked mesh, ~1.8 × 2.6 m with its umbrella): a steel box on two wheels, the griddle, the striped
 *  umbrella, the menu board. Local +z = the side she serves from faces the customers (the street). */
export function makeCart() {
    const P = [
        { w: 1.6, h: 0.85, d: 0.8, x: 0, y: 0.62, z: 0, color: "#CFD8DC" },              // the steel box
        { w: 1.64, h: 0.06, d: 0.84, x: 0, y: 1.07, z: 0, color: "#90A4AE" },            // the counter top
        { w: 0.7, h: 0.05, d: 0.5, x: -0.35, y: 1.12, z: 0, color: "#37474F" },          // the griddle
        { w: 0.18, h: 0.06, d: 0.1, x: -0.5, y: 1.16, z: 0.05, color: "#C62828" },       // dogs on it
        { w: 0.18, h: 0.06, d: 0.1, x: -0.25, y: 1.16, z: -0.08, color: "#C62828" },
        { cyl: true, w: 0.16, h: 0.08, x: 0.25, y: 1.15, z: 0, color: "#D4A052" },       // a knish
        { cyl: true, w: 0.16, h: 0.08, x: 0.48, y: 1.15, z: 0.05, color: "#D4A052" },
        { w: 1.5, h: 0.3, d: 0.02, x: 0, y: 0.75, z: 0.41, color: "#FFB300" },          // the front panel
        { w: 1.0, h: 0.12, d: 0.02, x: 0, y: 0.75, z: 0.425, color: "#C62828" },
        { cyl: true, w: 0.5, h: 0.08, x: 0.55, y: 0.25, z: 0.44, color: "#263238", seg: 14, rx: Math.PI / 2 },   // wheels
        { cyl: true, w: 0.5, h: 0.08, x: 0.55, y: 0.25, z: -0.44, color: "#263238", seg: 14, rx: Math.PI / 2 },
        { w: 0.06, h: 0.3, d: 0.06, x: -0.72, y: 0.15, z: 0, color: "#607D8B" },         // the stand leg
        { w: 0.5, h: 0.04, d: 0.04, x: -1.0, y: 0.95, z: 0, color: "#607D8B" },          // the handle
        { cyl: true, w: 0.05, h: 1.5, x: 0, y: 1.85, z: -0.2, color: "#ECEFF1" },        // the umbrella pole
        { cyl: true, w: 2.4, top: 0.05, h: 0.45, x: 0, y: 2.7, z: -0.2, color: "#FFFFFF", seg: 8 },  // the umbrella
        { cyl: true, w: 2.42, top: 1.0, h: 0.1, x: 0, y: 2.5, z: -0.2, color: "#E53935", seg: 8 },
        { w: 0.62, h: 0.42, d: 0.03, x: 0.5, y: 1.45, z: -0.38, color: "#3E2723" },     // the menu board
        { w: 0.5, h: 0.06, d: 0.035, x: 0.5, y: 1.56, z: -0.38, color: "#FFE082" },
        { w: 0.5, h: 0.06, d: 0.035, x: 0.5, y: 1.45, z: -0.38, color: "#A5D6A7" },
        { w: 0.5, h: 0.06, d: 0.035, x: 0.5, y: 1.34, z: -0.38, color: "#FFAB91" },
    ];
    const mesh = new THREE.Mesh(bake(P), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.2 }));
    mesh.castShadow = true; mesh.name = "RouteCart";
    return mesh;
}
