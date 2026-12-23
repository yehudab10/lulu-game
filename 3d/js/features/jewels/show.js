// features/jewels/show.js — A PIECE BY ITSELF: on its velvet stand (his trays, the cases) and as a picture (her jewelry box, the bar's button). The same shapes she wears (pieces.js), laid on a stand
// instead of on her: a velvet neck, a velvet head, a roll for a wrist, a cone for a ring; measured the same way (fit.js), so nothing is modelled twice.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { material, geometryOf } from "../lulu/doll.js";
import { Bucket, Body } from "./fit.js";
import { loadPieces } from "./worn.js";
import { placeOf } from "./data.js";
const PI = Math.PI, W0 = [1, 0, 0, 0], J0 = [0, 0, 0, 0];
let mat = null, velvet = null;
/** the doll's own material, with nobody in it: gold, stones and pearls look here exactly as they do on her */
export function stuff() { if (mat) return mat; const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255, 0, 0, 0, 0]), 1, 2); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; mat = material(t, false); mat.userData.U.luFace.value.set(-1, -1); mat.name = "JewelsCase"; return mat; }
const cloth = () => velvet || (velvet = new THREE.MeshStandardMaterial({ color: "#2a1838", roughness: 0.95 }));
/** triangles of a plain shape into a bucket */
function into(b, geo) { const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i += 3) b.add([0, 1, 2].map(k => [P.getX(i + k), P.getY(i + k), P.getZ(i + k)]), [0, 1, 2].map(k => [N.getX(i + k), N.getY(i + k), N.getZ(i + k)]), [J0, J0, J0], [W0, W0, W0]); }
const lathe = (pts, sx = 1, sz = 1, n = 28) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n); g.scale(sx, 1, sz); g.computeVertexNormals(); return g; };
/** the stands, in her own metres (so the pieces' own numbers hold): each { geo: what's seen, buckets } */
const STAND = {
    n() { const g = lathe([[0.02, 1.02], [0.150, 1.03], [0.158, 1.10], [0.150, 1.20], [0.128, 1.29], [0.086, 1.345], [0.064, 1.385], [0.060, 1.43], [0.0, 1.435]], 1, 0.78); const b = new Bucket(); into(b, g); return { geo: [g], b: { neck: b } }; },
    p() { const g = new THREE.CylinderGeometry(0.062, 0.066, 0.02, 28); g.rotateX(PI / 2); g.translate(0.095, 1.224, 0.10); const b = new Bucket(), f = new THREE.CylinderGeometry(0.16, 0.16, 0.6, 40, 1, true); f.translate(0, 1.2, 0); into(b, f); return { geo: [], b: { neck: b }, back: true }; },
    e() { const b = new Bucket(), g = new THREE.SphereGeometry(0.205, 24, 16); g.translate(0, 1.594, 0.0066); into(b, g); return { geo: [], b: { head: b }, pair: true }; },
    h() { const g = new THREE.SphereGeometry(0.235, 30, 20, 0, PI * 2, 0, PI * 0.62); g.translate(0, 1.594, 0.0066); const b = new Bucket(); into(b, g); return { geo: [g], b: { head: b } }; },
    b() { return roll(-1); }, w() { return roll(1); },
    r() { const g = new THREE.CylinderGeometry(0.0118, 0.0150, 0.085, 18); const h = g.clone(); h.translate(-0.2060, 0.772, 0.015); const b = new Bucket(), k = new THREE.CylinderGeometry(0.0122, 0.0122, 0.4, 18); k.translate(-0.2060, 0.8, 0.015); into(b, k); return { geo: [h], b: { handR: b } }; },
};
function roll(s) { const g = new THREE.CylinderGeometry(0.0455, 0.050, 0.100, 26); g.translate(s * 0.221, 0.879, 0.004); const b = new Bucket(), k = new THREE.CylinderGeometry(0.046, 0.046, 0.3, 26); k.translate(s * 0.221, 0.879, 0.004); into(b, k); return { geo: [g], b: { [s > 0 ? "wristL" : "wristR"]: b } }; }
/** which way a stand's piece faces us best: a turn round the upright, and what is in the middle of the picture */
const POSE = { n: 0, p: 0.70, e: 0, h: 0.35, b: -PI / 2, w: PI / 2, r: -PI / 2 };          // (h: the two that sit at the side of her head are turned to us)
const KEEP = new Map();
/** → { jewel: geometry, stand: [geometry], r: how big } round its own middle, facing +z. Kept. Needs loadPieces(). */
export function shapeOf(M, id, lod = 0) {
    const k = id + lod, had = KEEP.get(k); if (had) return had; const p = placeOf(id), S = STAND[p](), E = new Bucket(), body = new Body({ neck: E, wristL: E, wristR: E, handL: E, handR: E, head: E, ...S.b }, { head: 0, chest: 0, foreL: 0, foreR: 0 }, "avigail"), w = new M.Work(lod); M.MAKE[id](w, body);
    const jewel = geometryOf(w.done()), rot = new THREE.Matrix4().makeRotationY(id === "h1" || id === "h2" ? 0.74 : -POSE[p]);
    if (p === "e") { const P = jewel.attributes.position, I = jewel.index.array, out = []; for (let i = 0; i < I.length; i += 3) if (P.getX(I[i]) > 0) out.push(I[i], I[i + 1], I[i + 2]); jewel.setIndex(new THREE.BufferAttribute(Uint16Array.from(out), 1)); rot.makeRotationY(-0.85); }          // (one of the two, seen from its front; the tray stands it twice)
    jewel.applyMatrix4(rot); const box = new THREE.Box3(), v = new THREE.Vector3(); for (const i of jewel.index.array) box.expandByPoint(v.fromBufferAttribute(jewel.attributes.position, i)); const stand = S.geo.map(g => { g.applyMatrix4(rot); return g; });
    const bare = box.getSize(new THREE.Vector3()); for (const g of stand) { g.computeBoundingBox(); box.union(g.boundingBox); } const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3()); for (const g of [jewel, ...stand]) g.translate(-c.x, -c.y, -c.z); jewel.boundingSphere = new THREE.Sphere(new THREE.Vector3(), s.length() / 2 + 0.01); const o = { jewel, stand, size: s, bare, place: p }; KEEP.set(k, o); return o;
}
/** The piece on its stand, `h` metres high, standing on y = 0. → a group (its geometry is kept: drop it from the scene and that's all) */
export function standOf(M, id, h = 0.2, lod = 0) {
    const o = shapeOf(M, id, lod), g = new THREE.Group(), k = h / Math.max(o.size.y, o.size.x * 0.9); h = o.size.y * k; const add = (geo, m, x = 0) => { const q = new THREE.Mesh(geo, m); q.scale.setScalar(k); q.position.set(x, h / 2, 0); q.castShadow = false; g.add(q); return q; }; for (const s of o.stand) add(s, cloth());
    if (o.place === "e") { const w = Math.max(o.size.x * k, h * 0.3) * 0.75; add(o.jewel, stuff(), -w); add(o.jewel, stuff(), w); g.userData.w = w * 4; } else { add(o.jewel, stuff()); g.userData.w = o.size.x * k; } g.userData.h = h; g.userData.piece = id; return g;
}
// ── pictures ──
const PICS = new Map(), WAIT = [];
/** its picture (a data address), or "" and `then(url)` when it's drawn: one a frame, kept for the visit */
export function picture(id, then = null) { const u = PICS.get(id); if (u) return u; if (then) WAIT.push([id, then]); else WAIT.push([id, null]); if (WAIT.length === 1) loadPieces().then(M => step(M)).catch(() => { WAIT.length = 0; }); return ""; }
function step(M) { requestAnimationFrame(() => { const [id, then] = WAIT.shift() || []; if (id) { let u = PICS.get(id); if (!u) try { u = draw(M, id); PICS.set(id, u); } catch (e) { console.error("[jewels] picture", id, e); } if (u && then) then(u); } if (WAIT.length) step(M); }); }
function draw(M, id, px = 192) {
    const r = ctx.renderer; if (!r) return ""; const o = shapeOf(M, id, 0), sc = new THREE.Scene(), t = new THREE.WebGLRenderTarget(px, px, { samples: 4 }), was = r.getRenderTarget(), vp = r.getViewport(new THREE.Vector4()), col = r.getClearColor(new THREE.Color()), al = r.getClearAlpha(), auto = r.autoClear, sh = r.shadowMap.autoUpdate, buf = new Uint8Array(px * px * 4);
    const J = new THREE.Box3(), v = new THREE.Vector3(); for (const i of o.jewel.index.array) J.expandByPoint(v.fromBufferAttribute(o.jewel.attributes.position, i)); const c = J.getCenter(new THREE.Vector3()), s = J.getSize(new THREE.Vector3()), m = new THREE.Mesh(o.jewel, stuff()); sc.add(m, new THREE.HemisphereLight("#ffffff", "#cbb9c9", 2.1)); const sun = new THREE.DirectionalLight("#fff6ea", 2.4); sun.position.set(1.5, 3, 3); sc.add(sun); if (o.place === "e") { const n = m.clone(); n.position.x = s.x * 1.35; m.position.x = 0; sc.add(n); c.x += s.x * 0.675; s.x *= 2.4; }
    const R = Math.max(s.x, s.y) / 2 * 1.12, cam = new THREE.OrthographicCamera(-R, R, R, -R, 0.01, 4); cam.position.set(c.x + 0.25, c.y + 0.28, c.z + 1.2); cam.lookAt(c);
    try { r.shadowMap.autoUpdate = false; r.setRenderTarget(t); r.setClearColor("#000000", 0); r.autoClear = true; r.clear(); r.render(sc, cam); r.readRenderTargetPixels(t, 0, 0, px, px, buf); } finally { r.setRenderTarget(was); r.setViewport(vp); r.setClearColor(col, al); r.autoClear = auto; r.shadowMap.autoUpdate = sh; t.dispose(); }
    const cv = document.createElement("canvas"); cv.width = cv.height = px; const g = cv.getContext("2d"), im = g.createImageData(px, px); for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) { const i = ((px - 1 - y) * px + x) * 4, q = (y * px + x) * 4, a = buf[i + 3]; for (let e = 0; e < 3; e++) im.data[q + e] = 255 * Math.pow(Math.min(1, a ? buf[i + e] / a : 0), 1 / 2.2); im.data[q + 3] = a; } g.putImageData(im, 0, 0); return cv.toDataURL("image/png");
}
