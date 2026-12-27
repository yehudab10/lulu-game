// interiors/dress.js — SET DRESSING for a walk-in room (ci/roomdress): the static furniture + wall art that makes a room
// read as its place (a precinct's counters and filing cabinets, a courtroom's panelling, an ER's joined chairs…), built in
// code on top of a room's Blender set, cheap enough for a phone:
//   • boxes / cylinders / spheres in plain colours go into CLUSTERS — each cluster is ONE merged, vertex-coloured mesh (one
//     draw call; a cluster stays small, so the room camera fades it when it stands between the lens and her, as it does a
//     Blender table). A cluster made with { wall: true } hugs a wall: the camera treats it as the wall (never faded).
//   • painted things (lettering, posters, windows, frosted glass, screens) are quads on ONE canvas atlas per room: one mesh
//     for the painted ones, one for the lit ones (windows, screens: unlit, they glow) — drawn, never emoji.
//   • light pools on the floor (soft additive discs under the ceiling lights) — one mesh; glass — one see-through mesh.
//   • colliders: rt.cols boxes, so she walks round the new furniture.
// LOW (gfx tier "low": phones that struggle, consoles): `D.low` — a room skips its small props there, keeps the big shapes
// and the paint. Everything is owned by the room (freed when she leaves).
//
//   const D = dresser(rt);
//   D.cluster("desks"); D.box(1.6, 0.06, 0.8, "#795548", x, 0.76, z); …   (later parts go into the current cluster)
//   const r = D.paint("sign", 512, 128, (g, w, h) => { … });   D.decal(r, 2, 0.5, x, y, z, { ry, lit });
//   D.col(x0, x1, z0, z1);   D.pool(x, z, radius);   D.glass(w, h, d, x, y, z);   D.finish();
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx } from "../../core/ctx.js";
import { packSheet } from "../../core/packtex.js";
import { save3d } from "../../core/save.js";

const ATLAS = 2048, PAD = 6;
const noRay = () => { };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1);
const CYL = new Map();
const cylGeo = seg => { if (!CYL.has(seg)) CYL.set(seg, new THREE.CylinderGeometry(1, 1, 1, seg)); return CYL.get(seg); };
const SPH = new THREE.SphereGeometry(1, 10, 7);

/** Is the room drawing on the LOW tier (the same test as rt.pointLight's optional lights)? */
export function lowTier() {
    const q = save3d.settings.quality, pf = ctx.platform || {};
    return ctx.gfx ? ctx.gfx.tier === "low" : q === "low" || (q === "auto" && (pf.console || pf.tv));
}

/** A shape with a taper (a cone, a flared pot), made once: rooms use the same few dozen again and again. */
const CONE = new Map();
function coneGeo(r2, r, seg) {
    const k = r2 + "|" + r + "|" + seg; let g = CONE.get(k);
    if (!g) { if (CONE.size > 300) CONE.clear(); CONE.set(k, g = new THREE.CylinderGeometry(r2, r, 1, seg)); }
    return g;
}
/** [{ g, m, c }] — shapes, each placed by its matrix m in the colour c — as ONE geometry (position, normal, colour), written straight
 *  into its arrays. (ci/polish-home: every little box was a geometry of its own first — cloned, moved, coloured, then merged
 *  and thrown away: 25–40 ms of walking into a dressed room, now ~4. The same numbers.) */
const _nm = new THREE.Matrix3();
function bakeList(list) {
    let nv = 0, ni = 0;
    for (const { g } of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let v = 0, j = 0;
    for (const { g, m, c } of list) {
        const P = g.attributes.position, N = g.attributes.normal, p = P.array, q = N.array, e = m.elements, n = P.count, f = _nm.getNormalMatrix(m).elements, plain = !P.isInterleavedBufferAttribute && !P.normalized && !N.isInterleavedBufferAttribute && !N.normalized;
        for (let i = 0, k = v * 3; i < n; i++, k += 3) {
            const x = plain ? p[i * 3] : P.getX(i), y = plain ? p[i * 3 + 1] : P.getY(i), z = plain ? p[i * 3 + 2] : P.getZ(i);
            pos[k] = e[0] * x + e[4] * y + e[8] * z + e[12]; pos[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pos[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
            const a = plain ? q[i * 3] : N.getX(i), b = plain ? q[i * 3 + 1] : N.getY(i), d = plain ? q[i * 3 + 2] : N.getZ(i);
            const nx = f[0] * a + f[3] * b + f[6] * d, ny = f[1] * a + f[4] * b + f[7] * d, nz = f[2] * a + f[5] * b + f[8] * d, l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
            nor[k] = nx * l; nor[k + 1] = ny * l; nor[k + 2] = nz * l;
            col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b;
        }
        const I = g.index;
        if (I) { const t = I.array; for (let i = 0; i < I.count; i++) idx[j++] = v + t[i]; } else for (let i = 0; i < n; i++) idx[j++] = v + i;
        v += n;
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute("position", new THREE.BufferAttribute(pos, 3)); G.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); G.setAttribute("color", new THREE.BufferAttribute(col, 3));
    G.setIndex(new THREE.BufferAttribute(idx, 1)); G.computeBoundingSphere();
    return G;
}
function matrix(x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
    _q.setFromEuler(_e.set(rx, ry, rz, "YXZ"));
    return _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
}

/**
 * All the painted pictures of a room are ONE mesh; a desk that fades out of the camera's way left its glowing monitor hanging
 * in the air, on Lulu's back. `desk.picturesOn()` (engine.js › ridersOf, the first time that piece fades): the pictures that
 * lie on this piece of furniture move out into a mesh of their own, that fades with it. Nothing is drawn extra before that.
 */
function picturesOn(furniture, all, quads, add, rt) {
    const geo = all.geometry, P = geo.attributes.position, v = new THREE.Vector3(), of = new Map();
    for (let i = 0; i < quads.length; i++) {
        const on = furniture.find(([, B]) => [0, 1, 2, 3].every(k => B.containsPoint(v.fromBufferAttribute(P, i * 4 + k))));
        if (on) { if (!of.has(on[0])) of.set(on[0], []); of.get(on[0]).push(i); }
    }
    for (const [piece, list] of of) {
        const before = piece.picturesOn;
        let own = null;
        piece.picturesOn = () => {
            if (!own) {
                const g = new THREE.BufferGeometry(), n = list.length;
                for (const name of ["position", "normal", "uv"]) {
                    const A = geo.attributes[name], k = A.itemSize, out = new Float32Array(n * 4 * k);
                    list.forEach((q, j) => out.set(A.array.subarray(q * 4 * k, (q * 4 + 4) * k), j * 4 * k));
                    g.setAttribute(name, new THREE.BufferAttribute(out, k));
                }
                const I = geo.index, idx = [];
                list.forEach((q, j) => { for (let k = 0; k < 6; k++) { idx.push(I.getX(q * 6 + k) - q * 4 + j * 4); I.setX(q * 6 + k, 0); } });
                g.setIndex(idx); g.computeBoundingSphere(); I.needsUpdate = true;
                own = add(new THREE.Mesh(rt.own(g), all.material), { ray: false });
                own.name = all.name + "_" + piece.name; own.receiveShadow = all.receiveShadow; own.renderOrder = all.renderOrder;
            }
            return (before ? before() : []).concat(own);
        };
    }
}

export function dresser(rt) {
    const low = lowTier();
    const clusters = new Map();
    let cur = null;
    const D = { low, pieces: 0 };
    /** Start (or go back to) a cluster: later shapes merge into it. opts: { wall: hugs a wall · cast: casts a shadow (default
     *  true, off for walls) · ray: false = thin trim the camera looks through (never clips / fades / blocks a shot) · rough }. */
    D.cluster = (name, opts = {}) => {
        if (!clusters.has(name)) clusters.set(name, { name, geos: [], wall: !!opts.wall, ray: opts.ray !== false, cast: opts.cast != null ? opts.cast : !opts.wall, rough: opts.rough || 0.72 });
        cur = clusters.get(name);
        return D;
    };
    D.cluster("main");
    const put = (g, m, color) => { cur.geos.push({ g, m: m.clone(), c: new THREE.Color(color) }); D.pieces++; };
    /** A box w × h × d, its CENTRE at (x, y, z). opts: { ry, rx, rz } */
    D.box = (w, h, d, color, x, y, z, o = {}) => put(BOX, matrix(x, y, z, w, h, d, o.rx, o.ry, o.rz), color);
    /** A box standing on y (its bottom at y). */
    D.block = (w, h, d, color, x, y, z, o = {}) => D.box(w, h, d, color, x, y + h / 2, z, o);
    /** A cylinder radius r, height h (along y unless rotated), centre (x, y, z). opts: { seg, rx, ry, rz, r2 (a cone's top) } */
    D.cyl = (r, h, color, x, y, z, o = {}) => {
        const g = o.r2 != null ? coneGeo(o.r2, r, o.seg || 10) : cylGeo(o.seg || 10);
        put(g, matrix(x, y, z, o.r2 != null ? 1 : r, h, o.r2 != null ? 1 : r, o.rx, o.ry, o.rz), color);
    };
    /** A sphere (an ellipsoid with sx / sy / sz). */
    D.sph = (r, color, x, y, z, o = {}) => put(SPH, matrix(x, y, z, r * (o.sx || 1), r * (o.sy || 1), r * (o.sz || 1)), color);

    // ── the atlas: painted things ──
    let canvas = null, g2 = null, sx = PAD, sy = PAD, rowH = 0;
    const rects = new Map();
    const quads = { paint: [], lit: [] };
    /** Paint a w × h px picture onto the room's atlas once (cached by key): draw(g, w, h) in local px. → its rect */
    D.paint = (key, w, h, draw) => {
        if (rects.has(key)) return rects.get(key);
        if (!canvas) {
            canvas = document.createElement("canvas"); canvas.width = canvas.height = ATLAS;
            g2 = canvas.getContext("2d");
        }
        w = Math.min(w, ATLAS - PAD * 2); h = Math.min(h, ATLAS - PAD * 2);
        if (sx + w + PAD > ATLAS) { sx = PAD; sy += rowH + PAD; rowH = 0; }
        if (sy + h + PAD > ATLAS) { console.warn("[dress] atlas full", key); return null; }
        const r = { x: sx, y: sy, w, h };
        g2.save(); g2.translate(sx, sy); g2.beginPath(); g2.rect(0, 0, w, h); g2.clip();
        try { draw(g2, w, h); } catch (e) { console.error("[dress] paint", key, e); }
        g2.restore();
        sx += w + PAD; rowH = Math.max(rowH, h);
        rects.set(key, r);
        return r;
    };
    /** A flat quad w × h showing atlas rect r, centred at (x, y, z), facing +z turned by ry (rx tilts it: −π/2 = on the
     *  floor). opts: { ry, rx, lit } */
    D.decal = (r, w, h, x, y, z, o = {}) => {
        if (!r) return;
        const q = PLANE.clone().applyMatrix4(matrix(x, y, z, w, h, 1, o.rx, o.ry, o.rz));
        const uv = q.attributes.uv;
        for (let i = 0; i < uv.count; i++) {
            const u = uv.getX(i), v = uv.getY(i);
            uv.setXY(i, (r.x + u * r.w) / ATLAS, 1 - (r.y + (1 - v) * r.h) / ATLAS);
        }
        quads[o.lit ? "lit" : "paint"].push(q);
        D.pieces++;
    };

    // ── soft pools of light on the floor ──
    const pools = [];
    D.pool = (x, z, rad, y = 0.012) => { pools.push(PLANE.clone().applyMatrix4(matrix(x, y, z, rad * 2, rad * 2, 1, -Math.PI / 2))); };
    // ── glass (one see-through mesh) ──
    const glass = [];
    D.glass = (w, h, d, x, y, z, o = {}) => { glass.push(BOX.clone().applyMatrix4(matrix(x, y, z, w, h, d, o.rx, o.ry, o.rz))); D.pieces++; };
    // ── glowing fixtures (one emissive mesh) ──
    const glow = [];
    D.glow = (w, h, d, x, y, z, o = {}) => { glow.push(BOX.clone().applyMatrix4(matrix(x, y, z, w, h, d, o.rx, o.ry, o.rz))); D.pieces++; };
    /** A glowing ball (a globe lamp) of radius r. */
    D.glowBall = (r, x, y, z) => { glow.push(SPH.clone().applyMatrix4(matrix(x, y, z, r, r, r))); D.pieces++; };

    // ── a new floor over the set's own (one mesh, a repeating painted tile) ──
    let floorSpec = null;
    /** Cover x0..x1 × z0..z1 with a tile painted by draw(g, px) (px × px canvas = `tile` metres square, repeated). */
    D.floor = (x0, x1, z0, z1, tile, draw, { px = 256, y = 0.009, rough = 0.55 } = {}) => { floorSpec = { x0, x1, z0, z1, tile, draw, px, y, rough }; };

    /** THE room's wall clock at (x, y, z) facing ry: features/alive's animated one (its hands on the world clock) when that
     *  feature is on — it then doesn't hang a second one at the back wall's middle — else nothing (draw() is the fallback:
     *  a painted face). One per room. */
    D.clock = (x, y, z, ry = 0, draw = null) => {
        if (ctx.alive && ctx.alive.loop) { try { ctx.alive.loop(rt, "clock", { x, y, z, ry }); return; } catch (e) { console.error("[dress] clock", e); } }
        if (draw) draw();
    };
    /** The room's model already has a clock of its own (not named "clock"): tell features/alive not to add another. */
    D.hasClock = () => { const o = new THREE.Object3D(); o.name = "ClockOfTheSet"; rt.set.add(o); };
    /** A collision box (world x0..x1 × z0..z1) she walks round. */
    D.col = (x0, x1, z0, z1, id = "dress") => { rt.cols.push({ id, x0, x1, z0, z1, on: true }); };

    const add = (mesh, { ray = true, wall = false, cast = false } = {}) => {
        mesh.receiveShadow = true; mesh.castShadow = cast;
        mesh.matrixAutoUpdate = false; mesh.updateMatrix();
        if (!ray) mesh.raycast = noRay;
        if (wall) { mesh.userData.fadeOk = false; mesh.userData.wallLike = true; }
        rt.add(mesh);
        return mesh;
    };
    const merged = list => { const g = mergeGeometries(list, false); for (const x of list) x.dispose(); if (g) g.computeBoundingSphere(); return g; };

    /** Build the meshes (call once, after the last piece). → { pieces, meshes } */
    D.finish = () => {
        const meshes = [], furniture = [];
        const solid = new Map();
        for (const C of clusters.values()) {
            if (!C.geos.length) continue;
            let m = solid.get(C.rough);
            if (!m) solid.set(C.rough, m = rt.own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: C.rough, metalness: 0.05 })));
            const geo = rt.own(bakeList(C.geos));
            const mesh = add(new THREE.Mesh(geo, m), { wall: C.wall, cast: C.cast && !low, ray: C.ray });
            mesh.name = "Dress_" + C.name;
            meshes.push(mesh);
            if (!C.wall && C.ray) { geo.computeBoundingBox(); if (geo.boundingBox.max.y < 2.2) furniture.push([mesh, geo.boundingBox.clone().expandByScalar(0.06)]); }
        }
        if (canvas && (quads.paint.length || quads.lit.length)) {
            // (only the part that's painted, packed by a worker: 21 MB on the graphics card → 5 or less, the same pixels — ci/smooth)
            const H = Math.min(ATLAS, Math.ceil((sy + rowH + PAD) / 64) * 64);
            // (every picture's edge pixels smeared outwards — no seam bleeding in from a neighbour at a distance — in the copy, read from the
            //  painted one: a canvas that is read and written in turn is copied whole by the browser each time, 16 MB, and that was
            //  40 of them in a room: 20–60 ms of every walk in. The same pixels; ci/perf-nolag took the first four copies a picture
            //  out, ci/polish-home the rest)
            {
                const c = document.createElement("canvas"); c.width = ATLAS; c.height = H; const g = c.getContext("2d"), E = PAD / 2; g.drawImage(canvas, 0, 0);
                for (const { x, y, w, h } of rects.values()) {
                    g.drawImage(canvas, x, y, w, 1, x, y - E, w, E); g.drawImage(canvas, x, y + h - 1, w, 1, x, y + h, w, E);
                    g.drawImage(canvas, x, y, 1, h, x - E, y, E, h); g.drawImage(canvas, x + w - 1, y, 1, h, x + w, y, E, h);
                    for (const [px, X] of [[x, x - E], [x + w - 1, x + w]]) for (const [py, Y] of [[y, y - E], [y + h - 1, y + h]]) g.drawImage(canvas, px, py, 1, 1, X, Y, E, E);
                }
                canvas.width = canvas.height = 1; canvas = c;
            }
            if (H < ATLAS) {
                for (const q of quads.paint.concat(quads.lit)) { const uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (1 - uv.getY(i)) * ATLAS / H); }
            }
            const tex = new THREE.CanvasTexture(canvas), painted = [];
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = 4;
            if (quads.paint.length) {
                const mesh = add(new THREE.Mesh(rt.own(merged(quads.paint)), rt.own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))), { ray: false });
                mesh.name = "Dress_paint"; meshes.push(mesh); painted.push(mesh); picturesOn(furniture, mesh, quads.paint, add, rt);
            }
            if (quads.lit.length) {
                const mesh = add(new THREE.Mesh(rt.own(merged(quads.lit)), rt.own(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))), { ray: false });
                mesh.name = "Dress_lit"; meshes.push(mesh); painted.push(mesh); picturesOn(furniture, mesh, quads.lit, add, rt);
            }
            const sheet = rt.own(packSheet(painted.map(m => m.material), ctx.renderer));
            for (const m of painted) Object.assign(m.userData, { sheet, sheetH: H });          // (decor/house-set.js › fridgeArt hangs one more piece of it)
        }
        if (floorSpec) {
            const F = floorSpec, c = document.createElement("canvas"); c.width = c.height = F.px;
            try { F.draw(c.getContext("2d"), F.px); } catch (e) { console.error("[dress] floor", e); }
            const tex = rt.own(new THREE.CanvasTexture(c));
            tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 8;
            const w = F.x1 - F.x0, d = F.z1 - F.z0;
            tex.repeat.set(w / F.tile, d / F.tile);
            const geo = rt.own(new THREE.PlaneGeometry(w, d)); geo.rotateX(-Math.PI / 2); geo.translate((F.x0 + F.x1) / 2, F.y, (F.z0 + F.z1) / 2);
            const mesh = add(new THREE.Mesh(geo, rt.own(new THREE.MeshStandardMaterial({ map: tex, roughness: F.rough, metalness: 0 }))), { ray: false });
            mesh.name = "Dress_floor"; meshes.push(mesh);
        }
        if (pools.length && !low) {
            const mesh = add(new THREE.Mesh(rt.own(merged(pools)), rt.own(new THREE.MeshBasicMaterial({ map: rt.own(poolTexture()), color: "#fff4dc", transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))), { ray: false });
            mesh.receiveShadow = false; mesh.renderOrder = 1; mesh.name = "Dress_pools"; meshes.push(mesh);
        }
        if (glass.length) {
            const mesh = add(new THREE.Mesh(rt.own(merged(glass)), rt.own(new THREE.MeshStandardMaterial({ color: "#cfe9ff", roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false }))), { ray: false });
            mesh.receiveShadow = false; mesh.renderOrder = 2; mesh.name = "Dress_glass"; meshes.push(mesh);
        }
        if (glow.length) {
            const mesh = add(new THREE.Mesh(rt.own(merged(glow)), rt.own(new THREE.MeshStandardMaterial({ color: "#f4f8ff", emissive: "#f4f8ff", emissiveIntensity: 1.8, roughness: 0.5 }))), { ray: false });
            mesh.name = "Dress_glow"; meshes.push(mesh);
        }
        rt.data.dress = { pieces: D.pieces, tier: low ? "low" : "full", meshes: meshes.length };
        return rt.data.dress;
    };
    return D;
}

function poolTexture() {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.45, "rgba(255,255,255,0.4)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

// ── small painting helpers shared by the rooms' pictures ──
/** Centred bold text that shrinks to fit maxW. */
export function text(g, s, x, y, size, color, { maxW = 1e9, weight = 800, align = "center", font = "Fredoka, Arial, sans-serif", stroke = null } = {}) {
    g.font = `${weight} ${size}px ${font}`;
    const w = g.measureText(s).width;
    if (w > maxW) g.font = `${weight} ${Math.floor(size * maxW / w)}px ${font}`;
    g.textAlign = align; g.textBaseline = "middle";
    if (stroke) { g.lineWidth = Math.max(2, size * 0.14); g.strokeStyle = stroke; g.lineJoin = "round"; g.strokeText(s, x, y); }
    g.fillStyle = color; g.fillText(s, x, y);
}
export function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
/** A window's view: a sky by the hour (day / dusk / night), a few roofs + lit windows at night, venetian blinds on top. */
export function windowView(g, w, h, hour, { blinds = true, frame = "#ECEFF1", suburb = false } = {}) {
    const night = hour != null && (hour >= 20 || hour < 5.5), dusk = hour != null && !night && (hour >= 17.5 || hour < 7);
    const sky = g.createLinearGradient(0, 0, 0, h);
    if (night) { sky.addColorStop(0, "#0d1640"); sky.addColorStop(1, "#2b3a78"); }
    else if (dusk) { sky.addColorStop(0, "#5b6fb8"); sky.addColorStop(0.6, "#f29a74"); sky.addColorStop(1, "#ffd28a"); }
    else { sky.addColorStop(0, "#6fb6f2"); sky.addColorStop(1, "#cfeaff"); }
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    if (!night) { g.fillStyle = "rgba(255,255,255,0.85)"; for (const [cx, cy, s] of [[0.25, 0.22, 1], [0.7, 0.3, 0.7]]) { g.beginPath(); g.ellipse(cx * w, cy * h, w * 0.12 * s, h * 0.05 * s, 0, 0, 7); g.ellipse(cx * w + w * 0.08 * s, cy * h - h * 0.02, w * 0.08 * s, h * 0.045 * s, 0, 0, 7); g.fill(); } }
    else { g.fillStyle = "#fff8d0"; g.beginPath(); g.arc(w * 0.78, h * 0.18, w * 0.06, 0, 7); g.fill(); }
    // the street's roofline across the way
    const roofs = [[0, 0.62, 0.22], [0.2, 0.55, 0.18], [0.36, 0.66, 0.2], [0.55, 0.5, 0.17], [0.7, 0.6, 0.3]];
    if (suburb) {      // (Lakewood: trees behind, two houses with a gable across the road, a lawn — it had Brooklyn's towers in every window)
        const leaf = night ? ["#16243a", "#1b2c40"] : dusk ? ["#5b4a4e", "#6d5552"] : ["#5f9a52", "#77ad5c"];
        for (let i = 0; i < 9; i++) { g.fillStyle = leaf[i % 2]; g.beginPath(); g.ellipse((i + 0.4) * w / 8.4, h * (0.62 + (i * 5 % 3) * 0.03), w * 0.1, h * (0.13 + (i * 7 % 4) * 0.02), 0, 0, 7); g.fill(); }
        g.fillStyle = night ? "#1d2a33" : dusk ? "#7a7a56" : "#7fb85f"; g.fillRect(0, h * 0.84, w, h * 0.16);
        for (const [x, ww, c, r] of [[0.06, 0.38, night ? "#2b3148" : dusk ? "#a98a84" : "#efe6d6", night ? "#171c30" : dusk ? "#5a4450" : "#6d5a55"], [0.56, 0.4, night ? "#28304a" : dusk ? "#9a8a90" : "#d9e2e6", night ? "#151a2d" : dusk ? "#4c4452" : "#55606e"]]) {
            const X = x * w, W = ww * w, top = h * 0.62, bot = h * 0.88; g.fillStyle = c; g.fillRect(X, top, W, bot - top);
            g.fillStyle = r; g.beginPath(); g.moveTo(X - w * 0.03, top); g.lineTo(X + W / 2, h * 0.49); g.lineTo(X + W + w * 0.03, top); g.fill();
            g.fillStyle = night ? "#ffd56a" : dusk ? "#ffd9a0" : "#8fb6cc"; for (const q of [0.14, 0.68]) g.fillRect(X + W * q, h * 0.67, W * 0.18, h * 0.07);
            g.fillStyle = night ? "#3a2a2a" : "#7b3f35"; g.fillRect(X + W * 0.43, h * 0.74, W * 0.14, bot - h * 0.74);
        }
    } else for (const [x0, top, ww] of roofs) {
        g.fillStyle = night ? "#1a2040" : dusk ? "#6a4a5a" : "#b08e7a";
        g.fillRect(x0 * w, top * h, ww * w + 1, h);
        g.fillStyle = night ? "#ffd56a" : "rgba(255,255,255,0.55)";
        for (let yy = top + 0.06; yy < 0.95; yy += 0.11) for (let xx = x0 + 0.03; xx < x0 + ww - 0.04; xx += 0.07)
            if (!night || ((xx * 37 + yy * 91) % 1) > 0.45) g.fillRect(xx * w, yy * h, w * 0.035, h * 0.05);
    }
    if (blinds) { g.fillStyle = "rgba(245,240,230,0.55)"; for (let y = 0; y < h * 0.42; y += h * 0.045) g.fillRect(0, y, w, h * 0.028); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(w * 0.48, 0, w * 0.01, h * 0.44); }
    g.strokeStyle = frame; g.lineWidth = Math.max(6, w * 0.04); g.strokeRect(0, 0, w, h);
    g.lineWidth = Math.max(4, w * 0.025); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h * 0.5); g.lineTo(w, h * 0.5); g.stroke();
}

/** THE STREET seen from a shop's window / a door at street level (ci/lookpass3 — the walk-in shop's window read as a sky
 *  poster): a strip of sky, the row of houses across the way (brick + siding, windows lit at night, doors up stoops, a
 *  tree), a parked car, the road, the kerb, the pavement. Painted on `g` (w × h), by the hour. */
export function streetView(g, w, h, hour) {
    const night = hour != null && (hour >= 20 || hour < 5.5), dusk = hour != null && !night && (hour >= 17.5 || hour < 7);
    const sky = g.createLinearGradient(0, 0, 0, h * 0.4);
    if (night) { sky.addColorStop(0, "#0d1640"); sky.addColorStop(1, "#2b3a78"); }
    else if (dusk) { sky.addColorStop(0, "#5b6fb8"); sky.addColorStop(1, "#f6b07e"); }
    else { sky.addColorStop(0, "#7cc0f4"); sky.addColorStop(1, "#d6eeff"); }
    g.fillStyle = sky; g.fillRect(0, 0, w, h * 0.4);
    // the houses across the way: 3 fronts, alternating brick and siding, a roofline each
    const yb = h * 0.7, fronts = [[0, 0.36, 0.14, "#A0522D"], [0.36, 0.33, 0.2, "#D9C9A8"], [0.69, 0.31, 0.1, "#8E4B32"]];
    for (const [x0, ww, top, col] of fronts) {
        const X = x0 * w, Wd = ww * w + 1, Y = top * h;
        g.fillStyle = night ? "#2a2238" : col; g.fillRect(X, Y, Wd, yb - Y);
        g.fillStyle = night ? "#1a1528" : "rgba(0,0,0,0.22)"; g.fillRect(X, Y, Wd, h * 0.025);                     // the cornice
        // windows: two rows, lit at night
        for (const ry of [0.24, 0.4]) for (let k = 0; k < 2; k++) {
            const wx = X + Wd * (0.2 + k * 0.42), wy = (top + ry - 0.1) * h + h * 0.04;
            if (wy > yb - h * 0.12) continue;
            g.fillStyle = "#F3EEE2"; g.fillRect(wx - 3, wy - 3, Wd * 0.22 + 6, h * 0.08 + 6);
            g.fillStyle = night ? ((wx * 7 + wy) % 3 > 1 ? "#ffd56a" : "#3a4570") : "#9FC3DF"; g.fillRect(wx, wy, Wd * 0.22, h * 0.08);
        }
        // a door up a stoop
        const dx = X + Wd * 0.42;
        g.fillStyle = night ? "#3b2a20" : "#5D4037"; g.fillRect(dx, yb - h * 0.13, Wd * 0.16, h * 0.13);
        g.fillStyle = "#9E968A"; g.fillRect(dx - Wd * 0.04, yb - h * 0.02, Wd * 0.24, h * 0.02);
    }
    // a street tree
    g.fillStyle = "#5D4037"; g.fillRect(w * 0.3, yb - h * 0.16, w * 0.025, h * 0.18);
    g.fillStyle = night ? "#1e3a28" : "#4E8F3A"; g.beginPath(); g.ellipse(w * 0.31, yb - h * 0.2, w * 0.1, h * 0.09, 0, 0, 7); g.fill();
    // the road + a parked car
    g.fillStyle = night ? "#2b2b33" : "#5f6066"; g.fillRect(0, yb, w, h * 0.12);
    const cx = w * 0.55, cy = yb + h * 0.03;
    g.fillStyle = night ? "#5a2630" : "#C62828"; g.fillRect(cx, cy, w * 0.3, h * 0.055); g.fillRect(cx + w * 0.06, cy - h * 0.035, w * 0.17, h * 0.04);
    g.fillStyle = "#9FC3DF"; g.fillRect(cx + w * 0.075, cy - h * 0.028, w * 0.065, h * 0.028); g.fillRect(cx + w * 0.15, cy - h * 0.028, w * 0.065, h * 0.028);
    g.fillStyle = "#1d1d1d"; for (const k of [0.06, 0.24]) { g.beginPath(); g.arc(cx + w * k, cy + h * 0.06, h * 0.022, 0, 7); g.fill(); }
    // the kerb + the pavement (this side)
    g.fillStyle = "#9E968A"; g.fillRect(0, yb + h * 0.12, w, h * 0.02);
    g.fillStyle = night ? "#6d6a64" : "#C4BDB1"; g.fillRect(0, yb + h * 0.14, w, h - yb - h * 0.14);
    g.strokeStyle = "rgba(90,84,76,0.35)"; g.lineWidth = 2; for (let x = 0; x < w; x += w / 5) { g.beginPath(); g.moveTo(x, yb + h * 0.14); g.lineTo(x - w * 0.08, h); g.stroke(); }
}

/** Merge plain-coloured box meshes a room already built (rt.add-ed) into ONE vertex-coloured mesh, taking the originals out
 *  (a box-built room: ~100 boxes → one draw). `wall`: the merged mesh is the room's shell to the camera (never faded). */
export function bakeBoxes(rt, list, wall = false) {
    const geos = [];
    for (const o of list) {
        const m = o.material;
        if (!o.parent || !m || m.transparent || m.map || !m.color) continue;
        o.updateMatrix();
        geos.push({ g: o.geometry, m: o.matrix, c: m.color });
        o.parent.remove(o);
    }
    if (!geos.length) return null;
    const g = bakeList(geos);
    const mesh = new THREE.Mesh(rt.own(g), rt.own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })));
    mesh.receiveShadow = true; mesh.castShadow = !wall;
    mesh.matrixAutoUpdate = false; mesh.updateMatrix();
    // (furniture is always fadeable for the room camera, whatever its merged size: a 3 m patch left to its size read as the
    //  room's shell — never faded — and hid her in a corner, qa27 in Hatzalah)
    if (wall) { mesh.userData.fadeOk = false; mesh.userData.wallLike = true; } else mesh.userData.fadeOk = true;
    mesh.name = "Baked";
    rt.add(mesh);
    return mesh;
}

const mix = (a, b, k) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
/** What makes a wall a wall (ci/glowup): a skirting board, a dado in a deeper shade with its rail, a crown under the ceiling —
 *  on the back + side walls, in tones of the wall's own colour. Plain boxes: they bake into the shell, no draw of their own. */
export function wallTrim(box, { W, D, H, wall, dado = true, tone = "#6A4E36", h = 1.02 }) {
    const base = mix(wall, tone, 0.9), pan = mix(wall, tone, 0.66), rail = mix(wall, tone, 0.9), cap = mix(wall, tone, 0.4);
    const run = (c, y0, y1, t) => {
        box(c, -W / 2, W / 2, y0, y1, D / 2 - t, D / 2 + 0.01);
        box(c, -W / 2 - 0.01, -W / 2 + t, y0, y1, -D / 2 + 0.07, D / 2 - t); box(c, W / 2 - t, W / 2 + 0.01, y0, y1, -D / 2 + 0.07, D / 2 - t);
    };
    run(base, 0, 0.16, 0.05);
    if (dado) { run(pan, 0.16, h, 0.025); run(rail, h, h + 0.07, 0.055); }
    run(cap, H - 0.2, H - 0.02, 0.07);
}

/** One thing made of several plain pieces (a chair: seat, back, post, five legs) → one mesh in the same group, the pieces'
 *  colours on its vertices. The group keeps its place, its turn and its fade; it's one draw instead of one a piece. */
export function bakeGroup(rt, group) {
    const list = group.children.filter(o => o.isMesh && !o.children.length && o.material && o.material.color && !Array.isArray(o.material) && !o.material.transparent && !o.material.map
        && !(o.material.emissive && o.material.emissive.r + o.material.emissive.g + o.material.emissive.b > 0.001));
    if (list.length < 2) return null;
    const g = bakeList(list.map(o => { o.updateMatrix(); return { g: o.geometry, m: o.matrix, c: o.material.color }; }));
    const mesh = new THREE.Mesh(rt.own(g), rt.own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: list[0].material.roughness, metalness: list[0].material.metalness })));
    mesh.castShadow = list.some(o => o.castShadow); mesh.receiveShadow = true; mesh.name = "BakedThing";
    for (const o of list) group.remove(o);
    group.add(mesh);
    return mesh;
}
