// features/tamper/sites.js — WHERE the things stand: built from the town's plan (local coords), so every screen in the same
// town has the same sites with the same ids (`town:kind:lx:lz`) — a flag a friend raises lands on the same box here.
// The props: ONE merged vertex-coloured mesh for every box / hydrant / cabinet in the town (1 draw call) + ONE
// instanced mesh for the cabinets' beacon lamps (1 draw) — children of the town's root (its local frame).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { TUNE } from "./data.js";

const HOLY = /shul|yeshiva|cheder|mikv|kollel|bais|beis|temple|church|synag|chabad/i;

function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const r1 = v => Math.round(v * 10) / 10;

/** The town's sites → [{ id, kind, lx, lz, nx, nz (her side: where she stands), yaw, street, (hydrant: fx, fz the flood's
 *  middle, jx, jz the jet's way) (cabinet: node) }] — town-local. */
export function planSites(town, PL, spots) {
    const out = [], R = rng(hash(town + ":tamper"));
    const holy = Object.entries(spots || {}).filter(([k]) => HOLY.test(k)).map(([, s]) => s);
    const clear = (x, z) => !holy.some(s => Math.hypot(s.x - x, s.z - z) < TUNE.holyR) && !out.some(o => Math.hypot(o.lx - x, o.lz - z) < 9);
    const add = o => { o.id = `${town}:${o.kind}:${Math.round(o.lx)}:${Math.round(o.lz)}`; o.lx = r1(o.lx); o.lz = r1(o.lz); out.push(o); };
    const S = PL.STREETS;
    // ── junction boxes: mid-block, on the sidewalk by the kerb, the door to the sidewalk ──
    const blocks = PL.BLOCKS.filter(b => !b.quad && b.solid).slice();
    shuffle(blocks, R);
    let nb = 0;
    for (const b of blocks) {
        if (nb >= TUNE.sites.box) break;
        const side = (b.k + (typeof b.l === "number" ? b.l : 0)) % 2 ? "n" : "s", st = S[b.sides[side]];
        if (!st || st.axis !== "ew") continue;
        const sg = side === "s" ? 1 : -1;                       // the block is north (+z) of its south street
        // (at the back of the sidewalk, by the front yards — out of the parked cars' way; the door faces the street)
        const x = (b.x0 + b.x1) / 2 + 7 * (R() < 0.5 ? 1 : -1), z = st.c + sg * (st.walk - 0.35);
        if (Math.abs(b.x1 - b.x0) < 40 || !clear(x, z)) continue;
        add({ kind: "box", lx: x, lz: z, nx: 0, nz: -sg, yaw: sg > 0 ? Math.PI : 0, street: st.name });
        nb++;
    }
    // ── hydrants + signal cabinets: at crossings ──
    const nodes = PL.NODES.filter(n => !n.circle && S[n.ns] && S[n.ew] && S[n.ns].axis === "ns" && S[n.ew].axis === "ew").slice();
    shuffle(nodes, R);
    let nh = 0, nc = 0;
    for (const n of nodes) {
        const ns = S[n.ns], ew = S[n.ew];
        const sx = R() < 0.5 ? 1 : -1, sz = R() < 0.5 ? 1 : -1;
        // a cabinet where an avenue (priority) crosses a side street: the flashing beacon there
        if (nc < TUNE.sites.cabinet && ns.priority !== ew.priority) {
            const x = n.x - sx * (ns.walk - 0.6), z = n.z - sz * (ew.outer + 3.2);
            if (clear(x, z)) {
                add({ kind: "cabinet", lx: x, lz: z, nx: 0, nz: sz, yaw: sz > 0 ? 0 : Math.PI, bx: sx, street: `${ns.name} & ${ew.name}`, node: { x: n.x, z: n.z, r: n.r, ns: n.ns, ew: n.ew } });
                nc++;
            }
        }
        if (nh < TUNE.sites.hydrant && (n.ns + n.ew) % 2 === 0) {
            const x = n.x + sx * (ns.outer + 0.5), z = n.z + sz * (ew.outer + 7.5);
            if (clear(x, z) && Math.abs(z - n.z) + 14 < Math.abs((ns.a1 - ns.a0) / 2) + 40) {
                // the jet goes into the street; the flood's middle is in the lane by it
                add({ kind: "hydrant", lx: x, lz: z, nx: sx, nz: 0, yaw: sx > 0 ? -Math.PI / 2 : Math.PI / 2, street: ns.name,
                    fx: n.x + sx * Math.max(1.5, ns.outer - 3.2), fz: z + sz * 3, jx: -sx, jz: 0 });
                nh++;
            }
        }
    }
    return out;
}
function shuffle(a, R) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ── the props ──────────────────────────────────────────────────────────────
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3(), _c = new THREE.Color();
function part(g, color, x, y, z, ry = 0, rx = 0, rz = 0) {
    _e.set(rx, ry, rz); _q.setFromEuler(_e); _p.set(x, y, z);
    g.applyMatrix4(_m.compose(_p, _q, _s));
    _c.set(color);
    const n = g.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    if (g.index) { const ng = g.toNonIndexed(); g.dispose(); return ng; }
    return g;
}
const box = (w, h, d, color, x, y, z, ry, rx, rz) => part(new THREE.BoxGeometry(w, h, d), color, x, y, z, ry, rx, rz);
const cyl = (r0, r1_, h, color, x, y, z, seg = 10, rx = 0, rz = 0) => part(new THREE.CylinderGeometry(r0, r1_, h, seg), color, x, y, z, 0, rx, rz);

/** One thing's parts in its own frame (the door / front faces +z). */
export function partsOf(kind) {
    if (kind === "box") return [
        cyl(0.07, 0.08, 3.1, "#6D737A", 0, 1.55, -0.22, 8),                 // its pole
        box(0.56, 0.74, 0.3, "#9AA3AA", 0, 1.35, 0),                        // the grey box
        box(0.6, 0.06, 0.34, "#7E878E", 0, 1.75, 0),                        // a lip on top
        box(0.5, 0.66, 0.02, "#8C959C", 0, 1.35, 0.16),                     // the door
        box(0.05, 0.12, 0.03, "#2E3236", 0.19, 1.35, 0.18),                 // the handle
        box(0.22, 0.14, 0.01, "#FDD835", -0.06, 1.55, 0.175),               // ⚡ the sticker (yellow)
        box(0.05, 0.05, 0.012, "#1B1B1B", -0.06, 1.55, 0.182, 0, 0, 0.7),  //   its bolt mark
        cyl(0.025, 0.025, 1.0, "#2E3236", 0.12, 0.5, -0.12, 6),             // the conduit down to the ground
    ];
    if (kind === "hydrant") return [
        cyl(0.17, 0.2, 0.62, "#D32F2F", 0, 0.31, 0, 12),
        cyl(0.21, 0.21, 0.07, "#B71C1C", 0, 0.62, 0, 12),
        part(new THREE.SphereGeometry(0.17, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), "#D32F2F", 0, 0.65, 0),
        cyl(0.04, 0.05, 0.07, "#FFD54F", 0, 0.83, 0, 6),                    // the nut on top (the big "wheel")
        cyl(0.075, 0.075, 0.18, "#C62828", 0, 0.42, 0.18, 8, Math.PI / 2),  // the nozzle (toward the street)
        cyl(0.09, 0.09, 0.04, "#FFD54F", 0, 0.42, 0.28, 8, Math.PI / 2),
        cyl(0.06, 0.06, 0.12, "#C62828", 0.17, 0.42, 0, 8, 0, Math.PI / 2),
        cyl(0.06, 0.06, 0.12, "#C62828", -0.17, 0.42, 0, 8, 0, Math.PI / 2),
        cyl(0.26, 0.28, 0.05, "#8D8D8D", 0, 0.025, 0, 12),
    ];
    if (kind === "cabinet") return [
        box(0.85, 1.25, 0.5, "#5E7D6A", 0, 0.68, 0),                         // the cabinet (city green)
        box(0.9, 0.06, 0.55, "#4E6A59", 0, 1.33, 0),
        box(0.4, 1.1, 0.02, "#587665", -0.2, 0.68, 0.26), box(0.4, 1.1, 0.02, "#587665", 0.2, 0.68, 0.26),     // two doors
        box(0.04, 0.14, 0.03, "#2E3236", 0, 0.75, 0.28),
        box(0.9, 0.08, 0.55, "#7A7A7A", 0, 0.04, 0),                         // the pad
        cyl(0.08, 0.1, BEACON.wire, "#56616A", 0.62, BEACON.wire / 2, 0, 8),   // the span wire's pole (the wire + the beacon: spanParts)
        cyl(0.11, 0.11, 0.08, "#3E474E", 0.62, BEACON.wire, 0, 8),
    ];
    return [];
}
/** The signal head: a 4-way head hung on a span wire over the middle of the crossing (wire height, the head's middle,
 *  its half-width, the three lenses' heights over the middle: red · amber · green). */
export const BEACON = { x: 0.62, wire: 6.0, y: 5.2, half: 0.25, lens: [0.36, 0, -0.36], lr: 0.13 };
/** The 4 faces (town-local x / z: the streets run along them). */
export const FACES = [[0, 1], [0, -1], [1, 0], [-1, 0]];
const _up = new THREE.Vector3(0, 1, 0), _a = new THREE.Vector3(), _b = new THREE.Vector3();
/** A cabinet's span wire (its pole top → over the crossing) + the signal head's body there — town-local, no frame. */
function spanParts(s) {
    const cs = Math.cos(s.yaw), sn = Math.sin(s.yaw);
    _a.set(s.lx + BEACON.x * cs, BEACON.wire - 0.02, s.lz - BEACON.x * sn);
    _b.set(s.node.x, BEACON.wire - 0.02, s.node.z);
    const L = _a.distanceTo(_b), wire = part(new THREE.BoxGeometry(0.035, 0.035, L + 0.3), "#263238", 0, 0, 0);
    _m.lookAt(_a, _b, _up); _m.setPosition((_a.x + _b.x) / 2, _a.y, (_a.z + _b.z) / 2);
    wire.applyMatrix4(_m);
    const out = [wire];
    const hang = (g, y) => { g.applyMatrix4(_m.makeTranslation(s.node.x, y, s.node.z)); return g; };
    const H = BEACON.half * 2;
    out.push(hang(box(H, 1.16, H, "#E0A800", 0, 0, 0), BEACON.y));                                   // the yellow body
    out.push(hang(cyl(0.02, 0.02, BEACON.wire - BEACON.y - 0.58, "#263238", 0, 0, 0, 4), (BEACON.wire + BEACON.y + 0.58) / 2));   // its hanger
    for (const [dx, dz] of FACES) {
        out.push(hang(box(dz ? 0.62 : 0.05, 1.3, dx ? 0.62 : 0.05, "#1B1F22", dx * (BEACON.half + 0.03), 0, dz * (BEACON.half + 0.03)), BEACON.y));   // the black back plate
        for (const ly of BEACON.lens) out.push(hang(box(dz ? 0.32 : 0.16, 0.04, dx ? 0.32 : 0.16, "#1B1F22", dx * (BEACON.half + 0.12), ly + BEACON.lr + 0.02, dz * (BEACON.half + 0.12)), BEACON.y));   // a visor over each lens
    }
    return out;
}

/** Bake every site's parts into ONE mesh (local frame = the town root's). → THREE.Mesh */
export function bakeProps(sites, mat) {
    const geos = [];
    for (const s of sites) {
        if (s.kind === "lens") continue;
        for (const g of partsOf(s.kind)) { g.applyMatrix4(_m.compose(_p.set(s.lx, 0, s.lz), _q.setFromEuler(_e.set(0, s.yaw, 0)), _s.set(1, 1, 1))); geos.push(g); }
        if (s.kind === "cabinet" && s.node) geos.push(...spanParts(s));
    }
    if (!geos.length) return null;
    const g = mergeGeometries(geos, false);
    for (const x of geos) x.dispose();
    g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, mat);
    mesh.castShadow = false; mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    mesh.name = "tamperProps";
    return mesh;
}
