// features/hotel/shell.js — the TKA Hotel's OUTSIDE, code-built (no .glb): the white winged concrete shell over a tilted
// glass front (the head house), the Y-ish piers, the plaza + the red carpet to the kerb, the TKA sign, two white tube
// corridors over the runway fence to the curved dark-glass guest wing with its rooftop pool (facing the runway), and the
// old four-engine propeller plane on the plaza (the Kugelstellation — a cocktail lounge now).
//
// Built in the hotel's own frame (x across the front, z back from the road — the glass faces −z) and handed back as ONE
// group: the opaque parts are ONE vertex-coloured mesh, the glass ONE more (it glows at night), the pool's water one, the
// sign one — 4 draw calls (+ the opaque mesh's shadow). Every number here is a look, not a rule: the colliders are in
// index.js (from HEAD / the plane's spots).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { HEAD, SIGN } from "./data.js";
import { readBoth } from "../../core/twoway.js";
import { seeThrough, LEAF_FLAG } from "../../core/seethrough.js";

const C = new THREE.Color();
/** The build's detail: the near build (full) or the FAR one (a fraction of the triangles — what the kerb's busy middle sees). */
let Q = { far: false };
/** A geometry with every vertex one colour, ready to merge (position + normal + color, non-indexed). */
function tint(g, color) {
    if (g.index) { const n = g.toNonIndexed(); g.dispose(); g = n; }
    g.deleteAttribute("uv");
    if (!g.attributes.normal) g.computeVertexNormals();
    C.set(color);
    const n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b; }
    g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    return g;
}
function bag() {
    const list = [];
    const api = {
        list,
        add(g, color) { list.push(tint(g, color)); return api; },
        box(w, h, d, color, x, y, z, { ry = 0, rx = 0, rz = 0 } = {}) {
            const g = new THREE.BoxGeometry(w, h, d);
            if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry);
            g.translate(x, y, z);
            return api.add(g, color);
        },
        cyl(rt, rb, h, color, x, y, z, { seg = 10, axis = "y", open = false } = {}) {
            const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);
            if (axis === "z") g.rotateX(Math.PI / 2); else if (axis === "x") g.rotateZ(Math.PI / 2);
            g.translate(x, y, z);
            return api.add(g, color);
        },
        merged() { const m = mergeGeometries(list, false); for (const g of list) g.dispose(); list.length = 0; return m; },
    };
    return api;
}

// ── the head house's roof: two great shells that rise to upturned wingtips, a beak over the door ──
const W = HEAD.w / 2;
/** The roof's front + back edge (z) across u ∈ [-1, 1]. */
export const roofFront = u => -13 - 3.5 * (1 - Math.abs(u)) ** 3 + 4 * u * u;
export const roofBack = u => 12 - 5 * u * u;
/** The roof's height at (u, t) — t 0 at the front edge, 1 at the back. */
export function roofY(u, t) {
    const a = Math.abs(u);
    const lift = (HEAD.tip - HEAD.roof) * a ** 2.4 * (1 - 0.45 * t);          // the wingtips sweep up
    const dip = 2.6 * (1 - Math.sin(Math.PI * Math.min(1, Math.max(0, t)))) ** 2 * (1 - a * a * 0.7);   // the edges come down
    const spine = -0.6 * Math.exp(-((u / 0.08) ** 2));                        // the seam where the shells meet
    return HEAD.roof + lift - dip + spine;
}
/** The underside's height over hotel-local (x, z) — walls and the glass stop under it. */
export function roofAt(x, z) {
    const u = Math.max(-1, Math.min(1, x / W)), f = roofFront(u), b = roofBack(u);
    return roofY(u, (z - f) / (b - f)) - 0.35;
}
function roofGeometry() {
    const NU = Q.far ? 20 : 36, NT = Q.far ? 7 : 14, TH = 0.35, pos = [], idx = [];
    const vid = (i, j, s) => s * (NU + 1) * (NT + 1) + j * (NU + 1) + i;
    for (let s = 0; s < 2; s++) for (let j = 0; j <= NT; j++) for (let i = 0; i <= NU; i++) {
        const u = -1 + 2 * i / NU, t = j / NT, f = roofFront(u), b = roofBack(u);
        pos.push(u * W, roofY(u, t) - s * TH, f + (b - f) * t);
    }
    for (let j = 0; j < NT; j++) for (let i = 0; i < NU; i++) {
        const a = vid(i, j, 0), b = vid(i + 1, j, 0), c = vid(i + 1, j + 1, 0), d = vid(i, j + 1, 0);
        idx.push(a, d, b, b, d, c);                                    // (top, facing up)
        const a2 = vid(i, j, 1), b2 = vid(i + 1, j, 1), c2 = vid(i + 1, j + 1, 1), d2 = vid(i, j + 1, 1);
        idx.push(a2, b2, d2, b2, c2, d2);                              // (underside, facing down)
    }
    // the rim: the edge all round, top to underside
    const ring = [];
    for (let i = 0; i <= NU; i++) ring.push([i, 0]);
    for (let j = 1; j <= NT; j++) ring.push([NU, j]);
    for (let i = NU - 1; i >= 0; i--) ring.push([i, NT]);
    for (let j = NT - 1; j >= 1; j--) ring.push([0, j]);
    for (let k = 0; k < ring.length; k++) {
        const [i0, j0] = ring[k], [i1, j1] = ring[(k + 1) % ring.length];
        const a = vid(i0, j0, 0), b = vid(i1, j1, 0), a2 = vid(i0, j0, 1), b2 = vid(i1, j1, 1);
        idx.push(a, b, a2, b, b2, a2);                                 // (facing out)
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
}

// ── the glass front: a curved, outward-leaning curtain under the beak ──
export const glassZ = x => HEAD.glassZ - 1.2 * (1 - (x / 18) ** 2);       // (bows out at the middle)
export const LEAN = 2.2;
function glassFront(G, S) {
    const N = Q.far ? 12 : 24, pos = [], col = [];
    const pts = [];
    for (let i = 0; i <= N; i++) {
        const x = -18 + 36 * i / N, z = glassZ(x), top = Math.max(4, roofAt(x, z - LEAN) - 0.1);
        pts.push({ x, z, top });
    }
    for (let i = 0; i < N; i++) {
        const p = pts[i], q = pts[i + 1];
        const A = [p.x, 0, p.z], B = [q.x, 0, q.z], Ct = [q.x, q.top, q.z - LEAN], D = [p.x, p.top, p.z - LEAN];
        pos.push(...A, ...B, ...Ct, ...A, ...Ct, ...D);
        for (let k = 0; k < 6; k++) col.push(0.12, 0.34, 0.37);
        // a mullion every other panel (white, leaning with the glass)
        if (!Q.far && i % 2 === 0) {
            const h = Math.hypot(p.top, LEAN), g = new THREE.BoxGeometry(0.16, h, 0.18);
            g.rotateX(-Math.atan2(LEAN, p.top)); g.translate(p.x, p.top / 2, p.z - LEAN / 2 - 0.05);
            S.add(g, "#F4F1EA");
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    G.list.push(g);
    // the transom band (a cream band across the glass at door height)
    if (!Q.far) for (let i = 0; i < N; i++) {
        const p = pts[i], q = pts[i + 1], y = 3.1, k = y / Math.max(4, p.top), L = Math.hypot(q.x - p.x, q.z - p.z);
        const g2 = new THREE.BoxGeometry(L + 0.05, 0.22, 0.22);
        g2.rotateY(-Math.atan2(q.z - p.z, q.x - p.x)); g2.translate((p.x + q.x) / 2, y, (p.z + q.z) / 2 - LEAN * k - 0.06);
        S.add(g2, "#F4F1EA");
    }
}

// ── the guest wing: a curved slab of dark glass, white floor lines, a rooftop pool facing the runway ──
export const WING = { cx: -14, cz: 41, R: 64, half: 0.55, h: 21, d: 11 };
function wing(S, G, P) {
    const N = Q.far ? 8 : 22, { cx, cz, R, half, h, d } = WING, oz = cz - R;          // (the arc's centre sits toward the head house)
    const at = (a, rr) => ({ x: cx + Math.sin(a) * rr, z: oz + Math.cos(a) * rr });
    const floors = 7, fh = h / floors;
    const quad = (p, q, y0, y1, c) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute([p.x, y0, p.z, q.x, y0, q.z, q.x, y1, q.z, p.x, y0, p.z, q.x, y1, q.z, p.x, y1, p.z], 3));
        const col = []; for (let k = 0; k < 6; k++) col.push(...c);
        g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
        g.computeVertexNormals();
        G.list.push(g);
    };
    const WHITE = [0.82, 0.84, 0.85];
    for (let i = 0; i < N; i++) {
        const a0 = -half + 2 * half * i / N, a1 = -half + 2 * half * (i + 1) / N;
        // the front (toward the head house; the far build draws only this one) + the back (the runway side)
        for (const rr of Q.far ? [R] : [R, R + d]) {
            const p = at(a0, rr), q = at(a1, rr);
            for (let f = 0; f < floors; f++) {
                const y0 = f * fh, y1 = (f + 1) * fh - 0.45;
                quad(p, q, y0, y1, f === 0 ? [0.55, 0.12, 0.12] : (i + f) % 5 === 0 ? [0.16, 0.30, 0.34] : [0.08, 0.18, 0.22]);
                quad(p, q, y1, (f + 1) * fh, WHITE);              // (the floor line: a white band in the same plane)
            }
        }
        // the roof slab + the floor (a white box across the slab's depth per segment)
        const m = at((a0 + a1) / 2, R + d / 2), L = 2 * Math.sin((a1 - a0) / 2) * (R + d / 2) + 0.2;
        S.box(L, 0.6, d + 0.3, "#F4F1EA", m.x, h + 0.3, m.z, { ry: (a0 + a1) / 2 });
    }
    // the end caps (white)
    for (const a of [-half, half]) { const m = at(a, R + d / 2); S.box(0.6, h + 0.6, d + 0.6, "#F4F1EA", m.x, (h + 0.6) / 2, m.z, { ry: a }); }
    // the ROOFTOP POOL: at the slab's middle, its long side along the runway side; a deck, a glass rail, loungers
    const pm = at(0, R + d / 2 + 1.2);
    S.box(26, 0.3, 8.2, "#E0D7C6", pm.x, h + 0.75, pm.z);                 // the deck
    const water = new THREE.BoxGeometry(18, 0.12, 4.4); water.translate(pm.x, h + 0.92, pm.z + 0.8);
    P.list.push(tint(water, "#29B6F6"));
    if (Q.far) return pm;
    S.box(18.6, 0.35, 0.3, "#F4F1EA", pm.x, h + 1.05, pm.z - 1.65).box(18.6, 0.35, 0.3, "#F4F1EA", pm.x, h + 1.05, pm.z + 3.15);
    S.box(0.3, 0.35, 5.0, "#F4F1EA", pm.x - 9.3, h + 1.05, pm.z + 0.75).box(0.3, 0.35, 5.0, "#F4F1EA", pm.x + 9.3, h + 1.05, pm.z + 0.75);
    for (let k = 0; k < 6; k++) S.box(0.8, 0.25, 1.9, k % 2 ? "#C62828" : "#FFF8E1", pm.x - 8 + k * 3.2, h + 1.05, pm.z - 2.9, { rx: 0.15 });
    G.list.push(tint(new THREE.BoxGeometry(26, 1.1, 0.06).translate(pm.x, h + 1.5, pm.z + 4.1), "#B3E5FC"));      // the glass rail
    // a pool-bar umbrella or two (red + white, the period stripes)
    for (const dx of [-11.5, 11.5]) S.cyl(0.05, 0.05, 2.2, "#ECEFF1", pm.x + dx, h + 2.0, pm.z - 1.5).cyl(0.02, 1.5, 0.6, dx < 0 ? "#C62828" : "#FFF8E1", pm.x + dx, h + 3.0, pm.z - 1.5, { seg: 8 });
    return pm;
}

// ── the tubes: two white elevated corridors from the head house's back to the wing ──
function tubes(S, G) {
    const out = [];
    for (const x of [-10, 10]) {
        const z0 = roofBack(x / W) - 3.5, z1 = WING.cz - (WING.R - Math.sqrt(WING.R ** 2 - (x - WING.cx) ** 2)) + 0.5, L = z1 - z0, zc = (z0 + z1) / 2, y = 6.2;
        S.cyl(2.25, 2.25, L, "#F4F1EA", x, y, zc, { axis: "z", seg: Q.far ? 8 : 14, open: true });
        // the oval windows: a dark band along both sides
        for (const s of [-1, 1]) G.list.push(tint(new THREE.BoxGeometry(0.06, 0.7, L - 1).translate(x + s * 2.24, y + 0.2, zc), "#1F2F36"));
        if (!Q.far) for (let z = z0 + 4; z < z1 - 2; z += 7) S.box(0.5, y - 2.2, 0.5, "#E0E0E0", x, (y - 2.2) / 2, z);
        out.push({ x, z0, z1, y });
    }
    return out;
}

// ── the plane: a four-engine propeller airliner with a triple tail, red cheat-lines, air stairs (≈ 22 m) ──
export const PLANE_DIM = { len: 22, span: 23, y: 3.1, R: 1.35 };
function plane(S, x0, z0) {
    const { len, span, y, R } = PLANE_DIM;
    // the fuselage: a lathe (nose → tail along +z), silver with a red band at the windows; the tail sweeps up a little
    const prof = [];
    const NP = Q.far ? 8 : 18;
    for (let i = 0; i <= NP; i++) {
        const t = i / NP;
        const r = R * (t < 0.18 ? Math.sin(t / 0.18 * Math.PI / 2) ** 0.7 : t < 0.62 ? 1 : 1 - 0.82 * ((t - 0.62) / 0.38) ** 1.3);
        prof.push(new THREE.Vector2(Math.max(0.05, r), t * len));
    }
    const fu = new THREE.LatheGeometry(prof, Q.far ? 8 : 14);
    fu.rotateX(Math.PI / 2);                                             // (lathe's y → +z)
    const p = fu.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
        const z = p.getZ(i), py = p.getY(i), t = z / len;
        p.setY(i, py + (t > 0.6 ? 0.9 * ((t - 0.6) / 0.4) ** 2 : 0) - (t < 0.1 ? 0.25 * (1 - t / 0.1) : 0));   // (the dolphin curve)
        const rr = Math.hypot(p.getX(i), py) || 1, band = py / rr > 0.02 && py / rr < 0.42 && t > 0.12 && t < 0.8;
        C.set(band ? "#C62828" : py / rr > 0.55 ? "#FAFAFA" : "#CFD8DC");
        col[i * 3] = C.r; col[i * 3 + 1] = C.g; col[i * 3 + 2] = C.b;
    }
    fu.translate(x0, y, z0 - len / 2);
    fu.deleteAttribute("uv"); fu.computeVertexNormals();
    fu.setAttribute("color", new THREE.BufferAttribute(col, 3));
    S.list.push(fu.toNonIndexed());
    fu.dispose();
    const wz = z0 - len * 0.06;
    S.box(span, Q.far ? 0.5 : 0.28, 3.0, "#CFD8DC", x0, y - 0.55, wz);                   // the wing
    S.box(span * 0.92, 0.05, 0.5, "#C62828", x0, y - 0.4, wz + 1.2);
    if (!Q.far) for (const ex of [-7.2, -3.6, 3.6, 7.2]) {                                // the engines + propellers
        S.cyl(0.55, 0.45, 3.2, "#B0BEC5", x0 + ex, y - 0.55, wz - 0.9, { axis: "z", seg: 10 });
        S.box(3.0, 0.22, 0.08, "#263238", x0 + ex, y - 0.55, wz - 2.55, { rz: ex * 0.7 }).box(3.0, 0.22, 0.08, "#263238", x0 + ex, y - 0.55, wz - 2.55, { rz: ex * 0.7 + 2.1 }).box(3.0, 0.22, 0.08, "#263238", x0 + ex, y - 0.55, wz - 2.55, { rz: ex * 0.7 + 4.2 });
        S.cyl(0.2, 0.05, 0.5, "#ECEFF1", x0 + ex, y - 0.55, wz - 2.7, { axis: "z", seg: 8 });
    }
    if (Q.far) {            // (far: the four props as dark discs + the red window stripe as flat cards — 28 triangles; from the
        //  kerb road the plane read as a white blimp)
        for (const ex of [-7.2, -3.6, 3.6, 7.2]) {
            const d = new THREE.CircleGeometry(1.5, 6); d.rotateY(Math.PI); d.translate(x0 + ex, y - 0.55, wz - 2.0);      // (facing the nose: the kerb's side)
            S.add(d, "#78909C");
        }
        for (const sd of [-1, 1]) { const q = new THREE.PlaneGeometry(len * 0.62, 0.42); q.rotateY(sd * Math.PI / 2); q.translate(x0 + sd * (R + 0.02), y + 0.3, z0 - len / 2 + len * 0.47); S.add(q, "#C62828"); }
    }
    const tz = z0 + len / 2 - 1.6, ty = y + 0.75;
    S.box(9.0, 0.16, 1.9, "#CFD8DC", x0, ty, tz);                         // the tail plane + the triple fins
    for (const fx of [-4.4, 0, 4.4]) S.box(Q.far ? 0.35 : 0.16, fx ? 2.8 : 2.4, 1.9, fx ? "#C62828" : "#FAFAFA", x0 + fx, ty + (fx ? 1.0 : 0.9), tz + 0.1);
    // the gear + the air stairs (red, white rail) on her side
    if (Q.far) return { stairs: { x: x0 + R + 2.5, z: z0 - len / 2 + 5.2 } };
    for (const [gx, gz] of [[0, z0 - len / 2 + 2.6], [-3.6, wz], [3.6, wz]]) S.box(0.18, y - 1.2, 0.18, "#455A64", x0 + gx, (y - 1.2) / 2, gz).cyl(0.42, 0.42, 0.3, "#212121", x0 + gx, 0.42, gz, { axis: "x", seg: 10 });
    const sx = x0 + R + 1.6, sz = z0 - len / 2 + 5.2;
    for (let k = 0; k < 9; k++) S.box(1.1, 0.12, 0.42, "#C62828", sx - k * 0.17, 0.25 + k * 0.33, sz);
    S.box(0.06, 3.6, 0.06, "#ECEFF1", sx + 0.55, 1.9, sz).box(0.06, 3.6, 0.06, "#ECEFF1", sx - 0.55 - 1.4, 1.9, sz);
    S.box(1.4, 0.06, 0.4, "#FFF8E1", x0 + R + 0.1, y + 0.1, sz);           // (the door's step)
    return { stairs: { x: sx + 0.9, z: sz } };
}

// ── the sign (TKA in red on white: one canvas plane) ──
function signMesh() {
    const c = document.createElement("canvas"); c.width = 512; c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#FBF8F1"; g.fillRect(0, 0, 512, 256);
    // the two little globes (the period logo, ours)
    g.strokeStyle = "#C62828"; g.lineWidth = 7;
    for (const cx of [86, 426]) { g.beginPath(); g.arc(cx, 98, 46, 0, 7); g.stroke(); g.beginPath(); g.ellipse(cx, 98, 20, 46, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx - 46, 98); g.lineTo(cx + 46, 98); g.stroke(); }
    g.fillStyle = "#C62828"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `italic 900 118px Georgia, "Times New Roman", serif`; g.fillText(SIGN.big, 256, 100);
    g.font = `700 42px Fredoka, "Arial Rounded MT Bold", Arial, sans-serif`; g.fillText(SIGN.line, 256, 186);
    g.fillStyle = "#8D6E63"; g.font = `600 20px Fredoka, Arial, sans-serif`; g.fillText(SIGN.sub, 256, 232);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2), readBoth(new THREE.MeshBasicMaterial({ map: t, toneMapped: false })));      // (from the hotel's door it read "LETOH AKT")
}

/** The glass's look without geometry (JFK's kerb view has no triangles to spare): by day a soft sky reflection (lighter
 *  toward the top), thin pale panel lines (a mullion grid from the world position: floors every 3.2 m, panels every 1.6 m);
 *  at dusk / night the warm emissive (index.js drives emissiveIntensity) shows the lobby + rooms lit — panel by panel,
 *  some brighter, a few dark. */
function glassLook(m) {
    m.onBeforeCompile = sh => {
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vTkaW;")
            .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvTkaW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vTkaW;\nfloat tkaH(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }")
            .replace("#include <color_fragment>", `#include <color_fragment>
                float tkaY = vTkaW.y, tkaU = (vTkaW.x + vTkaW.z) / 1.6;
                float tkaLine = max(step(fract(tkaY / 3.2), 0.035), step(fract(tkaU), 0.045));
                diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.80, 0.90), 0.22 + 0.4 * smoothstep(0.0, 14.0, tkaY));
                diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.90, 0.90), 0.55 * tkaLine);`)
            .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
                float tkaCell = tkaH(floor(vec2((vTkaW.x + vTkaW.z) / 1.6, vTkaW.y / 3.2)));
                totalEmissiveRadiance *= (vTkaW.y < 6.0 ? 1.0 : (tkaCell < 0.18 ? 0.08 : 0.55 + tkaCell * 0.6)) * (1.0 - 0.7 * tkaLine);`);
    };
    m.customProgramCacheKey = () => "tkaGlass";
}

/** Build the whole outside → { group, mats, glass, info } (the caller places the group in the airport's frame). */
export function buildShell({ planeAt, low = false, far = false } = {}) {
    Q = { far };
    const S = bag(), G = bag(), P = bag();
    // the plaza (terrazzo) + the red carpet from the door to the kerb sidewalk + the plane's apron
    S.box(80, 0.06, 38, "#E8E2D6", -14, 0.03, -3);
    S.box(3.2, 0.03, 15, "#B71C1C", 0, 0.075, -19);
    // the head house: the roof, the piers, the walls under it, the glass front, a canopy over the door
    S.list.push(tint(roofGeometry(), "#F6F3EC"));
    for (const [x, z] of [[-14.5, -8.5], [14.5, -8.5], [-12.5, 8.0], [12.5, 8.0]]) {
        const top = roofAt(x, z) + 0.2;
        S.cyl(1.9, 0.55, top, "#EFEBE3", x, top / 2, z, { seg: 6 });
    }
    // side + back walls (cream), up to the roof's underside
    const WK = far ? 2 : 8;
    for (let k = 0; k < WK; k++) {
        const z0 = glassZ(18) + 0.4, z1 = 8.5, z = z0 + (z1 - z0) * (k + 0.5) / WK, L = (z1 - z0) / WK + 0.05;
        for (const s of [-1, 1]) { const top = roofAt(s * 18.2, z); S.box(0.5, top, L, "#EDE7DA", s * 18.2, top / 2, z); }
    }
    const BK = far ? 4 : 12;
    for (let k = 0; k < BK; k++) { const x = -18 + 36 * (k + 0.5) / BK, top = roofAt(x, 8.6); S.box(36 / BK + 0.05, top, 0.5, "#EDE7DA", x, top / 2, 8.6); }
    glassFront(G, S);
    S.box(7.5, 0.35, 3.2, "#F6F3EC", 0, 3.4, glassZ(0) - 1.4).box(7.5, 0.12, 0.12, "#C62828", 0, 3.2, glassZ(0) - 3.0);
    S.box(2.6, 2.9, 0.08, "#4E342E", 0, 1.45, glassZ(0) - 0.02);          // (the doors)
    // the tubes + the wing + the pool
    const tb = tubes(S, G);
    const pool = wing(S, G, P);
    // the plane
    const n0 = S.list.length, pl = plane(S, planeAt.x, planeAt.z);
    // (its wing, props and stairs give way between the lens and her: at the stairs the wing hid her head)
    for (const g of S.list.slice(n0)) { const c = g.attributes.color.array; for (let i = 0; i < c.length; i += 3) c[i] += LEAF_FLAG; }
    // the sign out front (on two white posts, by the carpet) — LOW keeps it
    S.box(0.25, 2.4, 0.25, "#F6F3EC", -3.7 - 3.6, 1.2, -22.6).box(0.25, 2.4, 0.25, "#F6F3EC", -3.7 + 3.6 - 0.8, 1.2, -22.6);
    const group = new THREE.Group();
    group.name = far ? "TKAHotelFar" : "TKAHotel";
    const solid = seeThrough(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.04, emissive: "#24221D" }));   // (closed shapes: front faces only — no shadow speckle)
    const glass = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.1, metalness: 0.15, emissive: "#FFC870", emissiveIntensity: 0, side: THREE.DoubleSide });
    const water = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.1, emissive: "#0288D1", emissiveIntensity: 0.25 });
    const ms = new THREE.Mesh(S.merged(), solid); ms.name = "TKAHotel_solid"; ms.castShadow = !low; ms.receiveShadow = true;
    glassLook(glass);
    const mg = new THREE.Mesh(G.merged(), glass); mg.name = "TKAHotel_glass";
    const mw = new THREE.Mesh(P.merged(), water); mw.name = "TKAHotel_pool";
    const sg = signMesh(); sg.name = "TKAHotel_sign"; sg.position.set(-3.7 - 0.4, 2.2, -22.7); sg.rotation.y = Math.PI;
    group.add(ms, mg, mw, sg);
    const tris = [ms, mg, mw, sg].reduce((n, m) => n + (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3, 0);
    return { group, mats: { solid, glass, water }, info: { tris: Math.round(tris), calls: 4, tubes: tb, pool, stairs: pl.stairs } };
}
