// features/interiors/ground.js — 🪑 THINGS STAND ON THE FLOOR (ci/glowup).
// A room was lit evenly from everywhere: white floor, white walls and white furniture all came out at the top of the scale,
// so corners disappeared and every counter, chair and bed floated. Now, once a room is built, what stands in it is rasterised
// from above into one small picture (where the floor is covered, blurred: how much light can't get in there), and every
// surface of the room reads it: the floor goes darker under and beside things and along the walls, and the foot of each wall /
// counter / chair darkens into the floor. Very light surfaces are taken down a little so white keeps its shape (people are
// left as they were: they stand out). No draw call, no transparent layer, one small texture for the room she's in — every tier.
//   groundRoom(rt)   at the end of Room.build · ungroundRoom()   when it's gone · groundClone(m)   a faded copy keeps the look
// ?roomground=0 = off. Test: scripts/tests3d/roomground.js.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";

const ON = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("roomground") !== "0";
export const GROUND = {
    on: ON,
    px: 160,             // the picture's longer side, at most (≥ 7 cm a pixel)
    dark: 1.0,           // how dark the deepest corner gets (share of its light taken)
    rise: 0.7,           // m: how far up a wall / a leg the darkness climbs (gone by 2.4 × that)
    white: 0.42,         // how much a pure white surface is taken down (0 for anything darker than mid)
    colour: 1.25,        // the surfaces' own colour, a little fuller (what the even light bleached: wood, tiles, rugs; white stays white)
    low: 1.05,           // m: only what's lower than this covers the floor
    max: 90000,          // triangles read at most (a room has 13–60k)
};
const U = { uGrT: { value: null }, uGrB: { value: new THREE.Vector4(0, 0, 1, 1) }, uGrK: { value: new THREE.Vector4(0, 1, 0, 0) }, uGrC: { value: 1 } };
if (typeof window !== "undefined" && ctx.TEST) { window.__groundU = U; const q = new URLSearchParams(location.search).get("groundtune"); if (q) { const v = q.split(",").map(Number); GROUND.dark = v[0]; GROUND.rise = v[1]; GROUND.white = v[2]; GROUND.colour = v[3] || 1; } }
const PAD = 1.2;
let tex = null, owner = null;

const VERT_PARS = "varying vec3 vGrW;\n";
const FRAG_PARS = "varying vec3 vGrW; uniform sampler2D uGrT; uniform vec4 uGrB; uniform vec4 uGrK; uniform float uGrC;\n";
const FRAG = `
    {
        float gl = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
        float gw = smoothstep(0.35, 0.9, gl), gk = 1.0 - uGrK.z * gw;
        vec2 gu = (vGrW.xz - uGrB.xy) * uGrB.zw;
        float gf = max(0.0, 1.0 - max(0.0, vGrW.y) * uGrK.y);
        if (gf > 0.0) gk *= 1.0 - uGrK.x * texture2D(uGrT, gu).r * gf * gf;
        diffuseColor.rgb = max(vec3(0.0), mix(vec3(gl), diffuseColor.rgb, mix(uGrC, 1.0, gw))) * gk;
    }`;

// 💡 What pays for it: every lamp of a room (5–8) worked out a full glossy highlight for every pixel. On a rough surface
// (≥ 0.78: walls, carpets, baked furniture) that highlight is a faint even haze — its average is added instead; a surface facing
// away from a lamp, or past its reach, skips it (it was × 0). Shinier things (a stone floor, brass) keep the real one.
const SPEC = /reflectedLight\.directSpecular \+= irradiance \* (BRDF_GGX\([^;]*\));/;
const LIGHTS = THREE.ShaderChunk.lights_physical_pars_fragment.replace(SPEC, `if (dotNL > 0.0 && max(directLight.color.r, directLight.color.b) > 0.0) {
        if (material.roughness > 0.78) reflectedLight.directSpecular += irradiance * material.specularColor * 0.1;
        else reflectedLight.directSpecular += irradiance * $1;
    }`);

/** Patch one of a room's own materials (once: a room's model keeps its materials from visit to visit). */
export const shade = m => patch(m);
const patchable = m => !!m && m.isMeshStandardMaterial && !m.userData.ground && !m.transparent;
function patch(m) {
    if (!patchable(m)) return;
    m.userData.ground = true;
    const prev = Object.prototype.hasOwnProperty.call(m, "onBeforeCompile") ? m.onBeforeCompile : null;
    const prevKey = Object.prototype.hasOwnProperty.call(m, "customProgramCacheKey") ? m.customProgramCacheKey : null;
    m.onBeforeCompile = function (sh, r) {
        if (prev) prev.call(this, sh, r);
        Object.assign(sh.uniforms, U);
        sh.vertexShader = VERT_PARS + sh.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
    {
        vec4 gw = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
            gw = instanceMatrix * gw;
        #endif
        vGrW = (modelMatrix * gw).xyz;
    }`);
        sh.fragmentShader = FRAG_PARS + sh.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>" + FRAG)
            .replace("#include <lights_physical_pars_fragment>", LIGHTS);
    };
    m.customProgramCacheKey = function () { return (prevKey ? prevKey.call(this) : "") + "|ground2"; };
    m.needsUpdate = true;
}
/** A copy of m (the see-through one the room camera swaps in) that keeps the room's shading — a clone drops shader patches. */
export function groundClone(m) {
    const c = m.clone();
    for (const k of ["onBeforeCompile", "customProgramCacheKey"]) if (Object.prototype.hasOwnProperty.call(m, k)) c[k] = m[k];          // (its own patches too: a piece in one draw has its paint in one)
    return c;
}

let vx = new Float32Array(3 * 8192);
/** Read the room from above → the covered cells (0 … 1, w × h). (Every vertex is placed once, a triangle above knee-to-table
 *  height is dropped on its heights alone, a mesh wholly above it isn't read. A generator: it's
 *  drained a few ms a frame after she's in, never in the door's own frame.) */
function* raster(meshes, box, w, h, floorAt) {
    const occ = new Float32Array(w * h), sx = w / box.w, sz = h / box.d, low = GROUND.low;
    let n = 0;
    const put = (x, z, v) => { const i = (x | 0) + (z | 0) * w; if (x >= 0 && z >= 0 && x < w && z < h && occ[i] < v) occ[i] = v; };
    for (const o of meshes) {
        yield;
        const g = o.geometry, P = g.attributes.position, I = g.index ? g.index.array : null, e = o.matrixWorld.elements;
        if (!g.boundingSphere) g.computeBoundingSphere();
        const S = g.boundingSphere, sy = e[1] * S.center.x + e[5] * S.center.y + e[9] * S.center.z + e[13];
        if (sy - S.radius * o.matrixWorld.getMaxScaleOnAxis() > low) continue;
        const cnt = I ? I.length : P.count, pc = P.count;
        if (vx.length < pc * 3) vx = new Float32Array(pc * 3);
        const raw = !P.isInterleavedBufferAttribute && !P.normalized && P.itemSize === 3 ? P.array : null;
        for (let i = 0, k = 0; i < pc; i++, k += 3) {
            const x = raw ? raw[k] : P.getX(i), y = raw ? raw[k + 1] : P.getY(i), z = raw ? raw[k + 2] : P.getZ(i);
            vx[k] = e[0] * x + e[4] * y + e[8] * z + e[12]; vx[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; vx[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        }
        for (let i = 0; i + 2 < cnt; i += 3) {
            if (++n > GROUND.max) return occ;
            if ((n & 1023) === 0) yield;
            const ia = (I ? I[i] : i) * 3, ib = (I ? I[i + 1] : i + 1) * 3, ic = (I ? I[i + 2] : i + 2) * 3;
            const ya = vx[ia + 1], yb = vx[ib + 1], yc = vx[ic + 1];
            const lo = ya < yb ? (ya < yc ? ya : yc) : (yb < yc ? yb : yc), hi = ya > yb ? (ya > yc ? ya : yc) : (yb > yc ? yb : yc);
            if (lo > low || hi < 0.1) continue;
            const Ax = vx[ia], Az = vx[ia + 2], Bx = vx[ib], Bz = vx[ib + 2], Cx = vx[ic], Cz = vx[ic + 2];
            const f = floorAt ? floorAt((Ax + Bx + Cx) / 3, (Az + Bz + Cz) / 3) : 0;
            if (hi - f < 0.06) continue;                    // (a stage's / a step's own top: a floor, not a thing on it)
            const v = Math.min(1, Math.max(0.2, 1.15 - (lo - f)));
            const ax = (Ax - box.x) * sx, az = (Az - box.z) * sz, bx = (Bx - box.x) * sx, bz = (Bz - box.z) * sz, cx = (Cx - box.x) * sx, cz = (Cz - box.z) * sz;
            const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx)));
            const z0 = Math.max(0, Math.floor(Math.min(az, bz, cz))), z1 = Math.min(h - 1, Math.ceil(Math.max(az, bz, cz)));
            if (x1 < x0 || z1 < z0) continue;
            const area = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
            if (Math.abs(area) < 0.6 || (x1 - x0 < 2 && z1 - z0 < 2)) {          // (standing on edge — a wall, a leg: its outline)
                for (let q = 0; q < 3; q++) {
                    const px = q === 0 ? ax : q === 1 ? bx : cx, pz = q === 0 ? az : q === 1 ? bz : cz, qx = q === 0 ? bx : q === 1 ? cx : ax, qz = q === 0 ? bz : q === 1 ? cz : az;
                    const k = Math.max(1, Math.ceil(Math.max(Math.abs(qx - px), Math.abs(qz - pz))));
                    for (let s = 0; s <= k; s++) put(px + (qx - px) * s / k, pz + (qz - pz) * s / k, v);
                }
                continue;
            }
            const s = area > 0 ? 1 : -1;
            for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
                const px = x + 0.5, pz = z + 0.5;
                if (((bx - ax) * (pz - az) - (bz - az) * (px - ax)) * s >= 0 && ((cx - bx) * (pz - bz) - (cz - bz) * (px - bx)) * s >= 0 && ((ax - cx) * (pz - cz) - (az - cz) * (px - cx)) * s >= 0) put(x, z, v);
            }
        }
    }
    return occ;
}
/** What's behind a wall is dark too: from each edge of the picture inward to the first thing standing (≤ reach px). */
function backfill(occ, w, h, reach) {
    const run = (n, at) => { for (let i = 0; i < n; i++) if (occ[at(i)] > 0.5) { for (let k = 0; k < i; k++) occ[at(k)] = 1; return; } };
    const rx = Math.min(w, reach), rz = Math.min(h, reach);
    for (let z = 0; z < h; z++) { run(rx, i => z * w + i); run(rx, i => z * w + w - 1 - i); }
    for (let x = 0; x < w; x++) { run(rz, i => i * w + x); run(rz, i => (h - 1 - i) * w + x); }
}
/** A box blur of radius r (px), twice round ≈ a soft round one. */
function blur(src, w, h, r) {
    r = Math.max(1, Math.round(r));
    let a = src, b = new Float32Array(w * h);
    const k = 1 / (2 * r + 1), cl = (v, m) => v < 0 ? 0 : v >= m ? m - 1 : v;
    for (let pass = 0; pass < 2; pass++) {
        for (let z = 0; z < h; z++) { let s = 0, q = z * w; for (let i = -r; i <= r; i++) s += a[q + cl(i, w)]; for (let x = 0; x < w; x++) { b[q + x] = s * k; s += a[q + cl(x + r + 1, w)] - a[q + cl(x - r, w)]; } }
        const c = pass || a !== src ? a : new Float32Array(w * h);
        for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += b[cl(i, h) * w + x]; for (let z = 0; z < h; z++) { c[z * w + x] = s * k; s += b[cl(z + r + 1, h) * w + x] - b[cl(z - r, h) * w + x]; } }
        a = c;
    }
    return a;
}

/** How far back a big piece stands: 1 a long counter · 2 the walls · 3 the floor / the whole shell in one mesh. (Said outright:
 *  three.js draws opaque things by their material's AGE, not by distance — a shell sharing an older material went first.) */
function backness(o) {
    if (o.name === "RoomShell") return 3;
    const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox, e = o.matrixWorld.elements, hy = Math.abs(e[1]) * (b.max.x - b.min.x) + Math.abs(e[5]) * (b.max.y - b.min.y) + Math.abs(e[9]) * (b.max.z - b.min.z);
    return hy < 0.2 ? 3 : o.userData.wallLike === true || hy >= 2.2 ? 2 : 1;
}
/** Look the room over from rt.bounds: the box the picture covers, the meshes that are read, the materials not shaded yet. */
function survey(rt) {
    const bd = rt.bounds, pad = PAD;
    const box = { x: bd.x0 - pad, z: bd.z0 - pad, w: bd.x1 - bd.x0 + pad * 2, d: bd.z1 - bd.z0 + pad * 2 };
    const cell = Math.max(0.07, Math.max(box.w, box.d) / GROUND.px), w = Math.ceil(box.w / cell), h = Math.ceil(box.d / cell);
    const skip = new Set([rt.lulu && rt.lulu.obj, ...(rt.people || []).map(q => q.p && q.p.obj)].filter(Boolean));
    const meshes = []; todo = new Map();
    const walk = o => {
        if (!o.visible || skip.has(o) || o.isSprite || o.isSkinnedMesh || o.userData.person || o.userData.personKey || o.userData.moves) return;      // (moves: a cart on its rounds left its shadow behind)
        if (o.isMesh && !o.isInstancedMesh && !o.isBatchedMesh && o.material && o.geometry && o.geometry.attributes.position) {
            const ms = Array.isArray(o.material) ? o.material : [o.material];
            for (const m of ms) if (patchable(m) && !todo.has(m)) todo.set(m, o);
            if (ms.some(m => !m.transparent && m.depthWrite !== false)) {
                meshes.push(o);
                // the room's shell (walls, floor: what the camera never fades) is drawn AFTER what stands in front of it, so the
                // hidden part of it isn't shaded at all — it was painted first and then painted over
                if (o.renderOrder === 0 && !rt.fadeable(o)) o.renderOrder = backness(o);
            }
        }
        for (const c of o.children) walk(c);
    };
    rt.set.scene.updateMatrixWorld();
    walk(rt.set.scene);
    return { box, cell, w, h, meshes };
}
/** 🚪 A room in several parts (the TKA Hotel: the lobby, the tubes, the guest wing, her room, the pool — 40 m apart in one set):
 *  the picture is of the part she's in. Outside it every floor read the picture's EDGE, which is a wall's foot: her hotel room
 *  stood on a black floor. Her walls (rt.bounds) are somewhere else now → the picture is taken again, there. */
function moved(rt) {
    const b = rt.bounds, B = at;
    if (!b || !B || b === B.b) return false;
    B.b = b;
    const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2;
    return x < B.x || x > B.x + B.w || z < B.z || z > B.z + B.d || b.x1 - b.x0 > B.w + 1 || b.z1 - b.z0 > B.d + 1;
}
let at = null, ease = 1;
function again(rt) {
    const v = survey(rt), box = v.box;
    ease = 0; U.uGrK.value.x = 0;
    U.uGrB.value.set(box.x, box.z, 1 / box.w, 1 / box.d); at = Object.assign({ b: rt.bounds }, box);
    job = bake(rt, v.meshes, box, v.w, v.h, v.cell);
    if (todo.size) prep = prepare(rt, [...todo]);
    todo = null;
}
/** The room rt has just been built: shade it. behind: nobody sees it yet and its shaders are made next (slices.js): its materials
 *  are patched here and now — one set of shaders to make, not two. */
export function groundRoom(rt, behind = false) {
    if (!GROUND.on || !rt.set || !rt.root || rt.def.outdoor || rt.def.ground0 === false) return null;
    const { box, cell, w, h, meshes } = survey(rt);
    if (tex) { tex.dispose(); tex = null; }
    owner = rt; k = 0; ease = 1;
    U.uGrT.value = null;
    U.uGrB.value.set(box.x, box.z, 1 / box.w, 1 / box.d); at = Object.assign({ b: rt.bounds }, box);
    U.uGrK.value.set(0, 0.42 / GROUND.rise, 0, 0); U.uGrC.value = 1;
    rt.groundInfo = null;
    white = rt.def.white0 != null ? rt.def.white0 : GROUND.white;
    job = bake(rt, meshes, box, w, h, cell); prep = null;
    if (behind) for (const m of todo.keys()) patch(m); else if (todo.size) prep = prepare(rt, [...todo]);
    todo = null;
    return true;
}
let job = null, k = 0;
const now = () => (window.__luluRealNow ? window.__luluRealNow() : performance.now());
function* bake(rt, meshes, box, w, h, cell) {
    const occ = yield* raster(meshes, box, w, h, rt.def.ground ? (x, z) => rt.def.ground(x, z) : null);
    backfill(occ, w, h, Math.round((PAD + 0.7) / cell)); yield;
    const tight = blur(occ, w, h, 0.1 / cell); yield;
    const wide = blur(occ, w, h, 0.42 / cell); yield;
    const px = new Uint8Array(w * h);
    for (let i = 0; i < px.length; i++) px[i] = Math.min(255, 255 * (0.5 * tight[i] + 0.62 * wide[i]));
    tex = new THREE.DataTexture(px, w, h, THREE.RedFormat);
    tex.unpackAlignment = 1; tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
    const was = U.uGrT.value; U.uGrT.value = tex; if (was && was !== tex) was.dispose();
    rt.groundInfo = { w, h, cell: +cell.toFixed(3), meshes: meshes.length, px };
}
/** 🚪 NOT IN THE DOOR'S FRAME. A shaded material is another shader, and the frame a room first shows waits for every shader it
 *  hasn't got: patched before that frame, the arcade / the casino / JFK took 16–34 % longer in the doorway (perfroute). So the
 *  room opens on its materials as they are; their shaded versions are compiled beside it on stand-ins (the browser links them
 *  off the main thread) and only then the real ones are patched — in place (rooms keep references to them), a few a frame,
 *  finding their shader ready, at strength 0: nothing changes on screen until the ease below. */
function* prepare(rt, list) {
    const r = ctx.renderer, cam = rt.set.camera, scene = rt.set.scene;
    yield; yield;                                                         // (her first two pictures)
    // (one material can be drawn in several forms — shadowed or not, instanced, with other vertex data — each its own shader)
    const by = new Map(list.map(([m]) => [m, new Map()]));
    scene.traverse(o => {
        if (!o.isMesh || !o.geometry || o.isSkinnedMesh || o.isBatchedMesh) return;
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
            const f = by.get(m); if (!f) continue;
            const a = o.geometry.attributes, sig = [o.receiveShadow, !!o.isInstancedMesh, !!o.instanceColor, !!a.tangent, a.color ? a.color.itemSize : 0, !!a.uv1].join();
            if (!f.has(sig)) f.set(sig, o);
        }
    });
    list = list.map(([m, o]) => [m, by.get(m).size ? [...by.get(m).values()] : [o]]);
    const bg = r.extensions.has("KHR_parallel_shader_compile"), twins = []; let open = 0;
    const twin = (c, o) => {
        const t = o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, c, 1) : new THREE.Mesh(o.geometry, c);
        if (o.isInstancedMesh) t.instanceColor = o.instanceColor;
        t.receiveShadow = o.receiveShadow; return t;
    };
    // (a linked shader's first use still costs the driver a moment: one a frame, before anything is drawn with it)
    const done = new Set();
    const settle = c => { const q = r.properties.get(c).programs; let n = 0; if (q) for (const p of q.values()) if (!done.has(p)) { done.add(p); p.getUniforms(); p.getAttributes(); n++; } return n; };
    try {
        for (let i = 0; i < list.length; i++) {
            const [m, forms] = list[i]; if (!patchable(m)) continue;
            const c = m.clone(); for (const f of ["onBeforeCompile", "customProgramCacheKey"]) if (Object.prototype.hasOwnProperty.call(m, f)) c[f] = m[f];
            patch(c); twins.push(c);
            for (const o of forms) {
                if (bg) { open++; r.compileAsync(twin(c, o), cam, scene).then(() => open--, () => open--); }
                else { r.compile(twin(c, o), cam, scene); if (settle(c)) yield; }      // (no background linking in this browser: one new shader a frame)
            }
            if (bg && i % 5 === 4) yield;
        }
        while (open > 0) yield;
        for (const c of twins) if (settle(c)) yield;
        for (let i = 0; i < list.length; i++) { patch(list[i][0]); if (i % 5 === 4) yield; }
        yield; yield;                                                     // (drawn once: the shaders are theirs now)
    } finally { for (const c of twins) c.dispose(); }
}
let prep = null, todo = null, white = 0;
/** Each frame she's in the room: ≤ 2 ms of the picture until it's done, a step of the materials, then all of it eases in
 *  together (~0.4 s). Nothing after that. */
export function groundTick(rt, dt) {
    if (rt !== owner) return;
    if (k >= 1 && ease >= 1) { if (!moved(rt)) return; again(rt); }
    if (prep && prep.next().done) prep = null;
    if (job) { const t0 = now(); do { if (job.next().done) { job = null; break; } } while (now() - t0 < 2); }
    if (job || prep) return;
    if (k >= 1) { ease = Math.min(1, ease + dt / 0.3); U.uGrK.value.x = GROUND.dark * ease; return; }      // (another part of the same room)
    k = Math.min(1, k + dt / 0.4);
    const e = k * k * (3 - 2 * k);
    U.uGrK.value.x = GROUND.dark * e; U.uGrK.value.z = white * e; U.uGrC.value = 1 + (GROUND.colour - 1) * e;
}
export function ungroundRoom(rt) { if (rt !== owner) return; owner = null; at = null; ease = 1; job = null; if (prep) { prep.return(); prep = null; } if (tex) { tex.dispose(); tex = null; } U.uGrT.value = null; U.uGrK.value.set(0, 1, 0, 0); U.uGrC.value = 1; }
