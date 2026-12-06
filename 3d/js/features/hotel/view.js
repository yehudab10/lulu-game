// features/hotel/view.js — ✈️ PLANES YOU CAN REALLY WATCH (ci/hotel2; the owner 2026-12-06: "viewing the planes from the
// hotel window doesn't really work").
//
// WHY IT DIDN'T: inside the hotel she's in a room on the interiors engine — its own scene, so the airport's real traffic is
// never drawn there. Every window was a PAINTING: the lobby's great window a still picture, her room's a painted runway with a
// 0.9 m flat cut-out "jet" sliding across the glass now and then (a sticker 6 m from the camera, behind her head), the pool a
// painting with a 5 m cut-out. Nothing to watch.
//
// NOW: one real airfield behind whichever window she's at (the lobby's great glass + its balconies / the footbridge, her
// room's floor-to-ceiling window, the rooftop pool's rail): a ground with the runway + the taxiway, a sky all round, and a
// FULL-SIZE jet — the airport's own plane model (baked per parody livery, features/airport/bake.js — read-only) — taking off
// or landing across it on the runway right outside (VIEW.run, ~46 m), slowing as it crosses the window. The field sits at the zone's height (the lobby at grade, her room three floors up, the
// pool on the roof). ✋ the window → the watch shot (the camera at the glass beside her, following the jet) and a pass within a few
// seconds; the glass hums as it goes by. 📒 THE SPOTTER'S CARD: every parody tail she sees from a TKA window ticks off
// (`SPOTTER` in data.js); the full card → a framed print in her room + a badge (never coins).
// Cost: 4 draw calls (ground, sky, the jet, the lobby's old prop plane outside) — drawn only in a zone with a window.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { bakeTemplate } from "../airport/bake.js";
import { pick } from "../interiors/engine.js";
import { tone, canvasPlane, drawLines } from "../interiors/fx.js";
import { VIEW, SPOTTER, VIEW_LINES } from "./data.js";

const GEO = new Map();               // livery index → baked + shaded geometry (kept across visits)
let FALLBACK = null;
const LDIR = new THREE.Vector3(0.35, 0.85, 0.4).normalize();
/** Bake the plane template in livery `li`, with a soft sun baked into the colours (the room's lights don't reach the runway). */
function jetGeo(li) {
    if (GEO.has(li)) return GEO.get(li);
    const tpl = models.airport_plane;
    if (!tpl) return fallbackGeo();
    const L = SPOTTER[li];
    const g = bakeTemplate(tpl, { Paint: L.Paint, Tail: L.Tail, Stripe: L.Stripe });
    shade(g);
    GEO.set(li, g);
    return g;
}
function shade(g) {
    const n = g.attributes.normal, c = g.attributes.color;
    if (!n || !c) return;
    for (let i = 0; i < c.count; i++) {
        const k = 0.6 + 0.42 * Math.max(0, n.getX(i) * LDIR.x + n.getY(i) * LDIR.y + n.getZ(i) * LDIR.z);
        c.setXYZ(i, Math.min(1, c.getX(i) * k), Math.min(1, c.getY(i) * k), Math.min(1, c.getZ(i) * k));
    }
    c.needsUpdate = true;
}
/** (the model not loaded yet: a code-built airliner of the same size — fuselage, wings, tailplane, the fin) */
function fallbackGeo() {
    if (FALLBACK) return FALLBACK;
    const parts = [], col = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.deleteAttribute("uv"); return g.index ? g.toNonIndexed() : g; };
    const body = new THREE.CylinderGeometry(1.9, 1.9, 30, 14); body.rotateX(Math.PI / 2); parts.push(col(body, "#F5F5F5"));
    const nose = new THREE.SphereGeometry(1.9, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2); nose.rotateX(Math.PI / 2); nose.translate(0, 0, 15); parts.push(col(nose, "#F5F5F5"));
    const wing = new THREE.BoxGeometry(30, 0.4, 5); wing.translate(0, -0.8, 1); parts.push(col(wing, "#E0E0E0"));
    const tp = new THREE.BoxGeometry(11, 0.3, 3); tp.translate(0, 0.6, -13.5); parts.push(col(tp, "#E0E0E0"));
    const fin = new THREE.BoxGeometry(0.4, 6, 4); fin.translate(0, 3.6, -13.2); parts.push(col(fin, "#C62828"));
    for (const s of [-1, 1]) { const e = new THREE.CylinderGeometry(0.9, 0.9, 3.4, 10); e.rotateX(Math.PI / 2); e.translate(s * 6.5, -1.6, 2.2); parts.push(col(e, "#B0BEC5")); }
    FALLBACK = mergeList(parts);
    FALLBACK.translate(0, 2.7, 0);           // (the model's origin is its wheels on the ground)
    shade(FALLBACK);
    return FALLBACK;
}
function mergeList(list) {
    let n = 0; for (const g of list) n += g.attributes.position.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3);
    let o = 0;
    for (const g of list) { if (!g.attributes.normal) g.computeVertexNormals(); P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(P, 3)); out.setAttribute("normal", new THREE.BufferAttribute(N, 3)); out.setAttribute("color", new THREE.BufferAttribute(C, 3));
    out.computeBoundingSphere();
    return out;
}

function canvas(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
}
const GW = 940, GD = 460;            // the ground: ±470 m across, 460 m out from the glass
/** The ground (seen from above at a slant): grass, the apron by the building, the taxiway, the runway with its marks. */
function groundTex(night) {
    return canvas(2048, 1024, (g, w, h) => {
        const zr = m => h * (1 - m / GD);       // metres out → canvas row (row 0 = the far edge)
        g.fillStyle = night ? "#1A2A1C" : "#7FA35A"; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 260; i++) { g.fillStyle = night ? "rgba(0,0,0,.18)" : (i % 2 ? "rgba(60,90,30,.12)" : "rgba(170,200,110,.12)"); g.fillRect(Math.random() * w, Math.random() * h, 40 + Math.random() * 120, 6 + Math.random() * 14); }
        // the apron by the building, the runway right outside (VIEW.run out), the taxiway past it, a far runway
        g.fillStyle = night ? "#2A2E33" : "#9EA4A8"; g.fillRect(0, zr(20), w, zr(0) - zr(20));
        g.fillStyle = night ? "#23272B" : "#8A9095"; g.fillRect(0, zr(96), w, zr(82) - zr(96));
        g.fillStyle = night ? "#FFE082" : "#F2C94C"; g.fillRect(0, zr(89.4), w, 2);
        const r0 = zr(VIEW.run + 22), r1 = zr(VIEW.run - 22);
        g.fillStyle = night ? "#202326" : "#6B7175"; g.fillRect(0, r0, w, r1 - r0);
        g.fillStyle = "#F5F5F5"; for (let x = 0; x < w; x += 64) g.fillRect(x, (r0 + r1) / 2 - 1.5, 34, 3);
        g.fillRect(0, r0 + 4, w, 2); g.fillRect(0, r1 - 6, w, 2);
        if (night) { for (let x = 8; x < w; x += 40) { g.fillStyle = "#FFF3C4"; g.fillRect(x, r0 + 1, 4, 4); g.fillRect(x, r1 - 5, 4, 4); g.fillStyle = "#69F0AE"; g.fillRect(x + 20, zr(89) - 1, 3, 3); } }
        const f0 = zr(VIEW.far + 18), f1 = zr(VIEW.far - 18);
        g.fillStyle = night ? "#1E2124" : "#737A7E"; g.fillRect(0, f0, w, f1 - f0);
        g.fillStyle = "#EEEEEE"; for (let x = 0; x < w; x += 64) g.fillRect(x, (f0 + f1) / 2 - 1, 30, 2);
    });
}
/** The sky all round (a half-cylinder): the gradient, a few clouds, the skyline far off at the horizon (the bottom 4 %). */
function skyTex(night) {
    return canvas(2048, 512, (g, w, h) => {
        const s = g.createLinearGradient(0, 0, 0, h);
        if (night) { s.addColorStop(0, "#070D22"); s.addColorStop(0.85, "#24335C"); s.addColorStop(1, "#3A4A78"); }
        else { s.addColorStop(0, "#3F8FDB"); s.addColorStop(0.75, "#9CCBEF"); s.addColorStop(1, "#DCEEFA"); }
        g.fillStyle = s; g.fillRect(0, 0, w, h);
        if (night) { g.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 260; i++) g.fillRect((i * 137.5) % w, (i * 61.7) % (h * 0.8), i % 7 ? 1.5 : 2.5, i % 7 ? 1.5 : 2.5); }
        else { g.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 22; i++) { const x = (i * 331) % w, y = h * (0.25 + ((i * 97) % 40) / 100); for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + k * 26, y - (k % 2) * 8, 34, 12, 0, 0, 7); g.fill(); } } }
        // the skyline: Queens + the Manhattan towers, far off
        const base = h * 0.985;
        g.fillStyle = night ? "#121A33" : "#8FA4B8";
        for (let x = 0; x < w; x += 9) { const t = Math.sin(x * 0.013) * 0.5 + Math.sin(x * 0.051) * 0.5, tall = (x > w * 0.58 && x < w * 0.7) ? 26 : 8; g.fillRect(x, base - (6 + Math.max(0, t) * tall), 9, 40); }
        if (night) { g.fillStyle = "rgba(255,224,130,.8)"; for (let i = 0; i < 160; i++) g.fillRect((i * 53.3) % w, base - 2 - (i * 7) % 14, 1.5, 1.5); }
        g.fillStyle = night ? "#121A33" : "#8FA4B8"; g.fillRect(0, base, w, h - base);
    });
}
/** The old four-engine prop plane on the plaza, outside the lobby's glass (a cut-out, near: the lobby's own view). */
function propTex(night) {
    return canvas(1024, 320, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        const c = night ? ["#C9C3B4", "#8E1B1B", "#22303C"] : ["#F5F3EE", "#C62828", "#37474F"];
        const cy = h * 0.6, L = w * 0.92, x0 = (w - L) / 2;
        g.fillStyle = c[0]; g.beginPath(); g.ellipse(w / 2, cy, L / 2, h * 0.09, 0, 0, 7); g.fill();
        g.fillStyle = c[1]; g.fillRect(x0 + 20, cy - 4, L - 60, 12);
        g.fillStyle = c[0]; g.beginPath(); g.moveTo(x0 + 12, cy); g.lineTo(x0 - 4, cy - h * 0.42); g.lineTo(x0 + 60, cy - h * 0.42); g.lineTo(x0 + 110, cy); g.fill();
        g.fillStyle = c[1]; g.fillRect(x0 - 2, cy - h * 0.42, 62, 18);
        g.fillStyle = "#E8E4DA"; g.fillRect(x0 + L * 0.12, cy + h * 0.03, L * 0.76, 14);
        g.fillStyle = c[2]; for (const k of [0.2, 0.34, 0.66, 0.8]) { g.fillRect(x0 + L * k - 14, cy + 6, 28, 24); g.fillRect(x0 + L * k + 12, cy - 6, 4, 52); }
        g.fillStyle = "#1A237E"; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(x0 + L * 0.2 + i * L * 0.045, cy - 10, 5, 0, 7); g.fill(); }
        g.fillStyle = "#212121"; g.fillRect(x0 + L * 0.3, cy + h * 0.1, 6, h * 0.22); g.fillRect(x0 + L * 0.72, cy + h * 0.1, 6, h * 0.22);
    });
}

/** Build the field into the room (once per visit; hidden in a zone with no window). → D.field */
export function buildField(rt) {
    const D = rt.data, night = !!D.night;
    const own = x => (rt.own ? rt.own(x) : x);
    const grp = new THREE.Group(); grp.name = "hotel_field";
    const ground = new THREE.Mesh(own(new THREE.PlaneGeometry(GW, GD)), own(new THREE.MeshBasicMaterial({ map: own(groundTex(night)) })));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -GD / 2); ground.name = "hotel_fieldGround";
    const skyG = own(new THREE.CylinderGeometry(GD, GD, 320, 40, 1, true, Math.PI / 2, Math.PI));
    const sky = new THREE.Mesh(skyG, own(new THREE.MeshBasicMaterial({ map: own(skyTex(night)), side: THREE.BackSide, fog: false })));
    sky.position.set(0, 152, 0); sky.name = "hotel_fieldSky";
    const jet = new THREE.Mesh(fallbackGeo(), own(new THREE.MeshBasicMaterial({ vertexColors: true, color: night ? "#7C88A8" : "#FFFFFF" })));
    jet.name = "hotel_fieldJet"; jet.visible = false; jet.rotation.order = "YXZ"; jet.frustumCulled = false;
    const prop = new THREE.Mesh(own(new THREE.PlaneGeometry(34, 10.6)), own(new THREE.MeshBasicMaterial({ map: own(propTex(night)), transparent: true, alphaTest: 0.4 })));
    prop.position.set(-34, 4.4, -24); prop.rotation.y = 0.5; prop.name = "hotel_fieldProp";      // (off to the side: the runway right outside stays clear)
    for (const m of [ground, sky, jet, prop]) { m.userData.fadeOk = false; m.userData.noRay = true; m.raycast = () => { }; grp.add(m); }
    grp.visible = false;
    rt.add(grp);
    D.field = { grp, jet, prop, zone: null, pass: null, frustum: new THREE.Frustum(), m4: new THREE.Matrix4(), v: new THREE.Vector3(), night };
    // (the camera reaches the sky: 500 m was the room's far plane)
    if (rt.set.camera.far < 1000) { rt.set.camera.far = 1000; rt.set.camera.updateProjectionMatrix(); }
    // the real plane model (the airport's): loaded on demand, the code-built one until then
    if (!models.airport_plane) ensureModels(["airport_plane"]).catch(() => { /* the fallback jet stays */ });
    return D.field;
}

/** Which window-zone she's in (null: a tube / the corridor — no window). */
export function viewZone(D) { return D.inRoom ? "room" : D.atPool ? "pool" : D.inTube ? null : "lobby"; }

// ── a pass: a take-off ("dep") or a landing ("arr") along the runway, ±1 direction; s = metres along it from the window's middle ──
function pathAt(P, t, out) {
    let s, y, pitch, v;
    if (P.kind === "dep") {
        // (the take-off roll; it rotates right outside the window and climbs away)
        s = -330 + 46 * t + 2.4 * t * t; v = 46 + 4.8 * t;
        const k = s + 15;
        y = k > 0 ? k * 0.16 + k * k * 0.0007 : 0; pitch = k > 0 ? Math.min(0.26, Math.atan(0.16 + k * 0.0014)) : 0;
    } else {
        // (a landing floating down past the window, touching down just beyond it)
        const tt = Math.min(t, 15);                    // (decelerating on the roll-out; it's gone past by then)
        s = -470 + 74 * tt - 2.2 * tt * tt; v = Math.max(8, 74 - 4.4 * tt);
        const k = 30 - s;
        y = k > 0 ? k * 0.11 : 0; pitch = k > 0 ? 0.06 : 0;
    }
    out.s = s; out.x = P.dir * s; out.y = y; out.z = -VIEW.run - P.lane; out.pitch = pitch; out.v = v;
    return out;
}
function chooseLivery() {
    const S = spotSave(), seen = S ? S.seen : [];
    const fresh = SPOTTER.map((_, i) => i).filter(i => !seen.includes(SPOTTER[i].name));
    if (fresh.length && Math.random() < 0.7) return fresh[Math.floor(Math.random() * fresh.length)];
    return Math.floor(Math.random() * SPOTTER.length);
}
/** Start a pass now. lead: aimed so the plane is in front of the window within a few seconds (the watch shot). */
export function startPass(rt, { lead = false, kind = null, li = null } = {}) {
    const F = rt.data.field;
    if (!F) return null;
    const P = { kind: kind || (Math.random() < 0.55 ? "dep" : "arr"), dir: Math.random() < 0.5 ? 1 : -1, li: li != null ? li : chooseLivery(), t: 0, lane: 0, counted: false, hummed: false,
        w: 0, maxW: 0, t25: 0, t35: 0 };
    // (a watched pass starts closer in: ~150 m short of the window — in the picture within a couple of seconds)
    if (lead) P.t = P.kind === "dep" ? 3.3 : 4.9;
    F.jet.geometry = jetGeo(P.li);
    F.jet.visible = true;
    F.pass = P;
    emit("hotel:plane:pass", { kind: P.kind, livery: SPOTTER[P.li].name });
    return P;
}

const _o = {}, _c = new THREE.Vector3();
/** The jet's width on screen (its bounding box's 8 corners projected, clamped to the picture) → 0–1 of the screen's width. */
function screenW(F, cam) {
    const g = F.jet.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox;
    let lo = 1, hi = -1;
    for (let i = 0; i < 8; i++) {
        _c.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(F.jet.matrixWorld).project(cam);
        if (_c.z > 1) continue;                       // (behind the lens)
        const x = Math.max(-1, Math.min(1, _c.x));
        if (x < lo) lo = x; if (x > hi) hi = x;
    }
    return hi > lo ? (hi - lo) / 2 : 0;
}
/** Every frame: the field behind the right window, the pass flying, the spotter's card. */
export function viewTick(rt, dt) {
    const D = rt.data, F = D.field;
    if (!F) return;
    const z = viewZone(D);
    if (z !== F.zone) {
        F.zone = z;
        F.grp.visible = !!z;
        if (z) { const Z = VIEW.zones[z]; F.grp.position.set(Z.x, -Z.h, Z.z); }
        F.prop.visible = z === "lobby";
        if (F.pass && !z) { F.pass = null; F.jet.visible = false; }
    }
    if (!z) return;
    // the next pass on the room's clock (the shared one online: everyone at a window sees the same plane)
    if (!F.pass) rt.moment("fieldJet", VIEW.every[0], VIEW.every[1], dt, () => { if (!F.pass && viewZone(D)) startPass(rt); });
    const P = F.pass;
    if (!P) return;
    // (the moment: crossing the window it slows — a take-off rotating / a landing floating past for a few seconds, never
    //  slower than ~24 m/s; the same on every screen, it's the pass's own clock)
    pathAt(P, P.t, _o);
    const near = Math.min(1, Math.abs(_o.s) / VIEW.slowR), ease = near * near * (3 - 2 * near);
    P.t += dt * Math.max(VIEW.slow + (1 - VIEW.slow) * ease, Math.min(1, 24 / _o.v));
    pathAt(P, P.t, _o);
    P.s = _o.s; if (_o.s > 45) P.crossed = true;
    F.jet.position.set(_o.x, _o.y, _o.z);
    F.jet.rotation.set(-_o.pitch, P.dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
    // in the picture? (the camera's frustum, the jet's world position) → the spotter's card; close → the glass hums
    const cam = rt.set.camera;
    F.grp.updateMatrixWorld(); F.jet.updateMatrixWorld(); F.jet.getWorldPosition(F.v);
    F.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); F.frustum.setFromProjectionMatrix(F.m4);
    const inView = F.frustum.containsPoint(F.v);
    P.seenNow = inView;
    // how wide it is on screen right now (0–1 of the width), and how long it's been big
    P.w = inView ? screenW(F, cam) : 0;
    if (P.w > P.maxW) P.maxW = P.w;
    if (P.w >= 0.25) P.t25 += dt;
    if (P.w >= 0.35) P.t35 += dt;
    if (inView && !P.counted && Math.abs(_o.s) < 260) { P.counted = true; spotted(rt, P.li); }
    if (!P.hummed && Math.abs(_o.s) < 40) {
        P.hummed = true;
        tone(46, 1.4, "sawtooth", 0.035, 38); tone(92, 1.0, "triangle", 0.02, 70, 0.15);
        if (D.watch && Math.random() < 0.5) rt.bubble(pick(VIEW_LINES.hum), rt.lulu.obj, 2.4);
    }
    if (Math.abs(_o.s) > 520 || P.t > (P.kind === "arr" ? 15 : 14)) { F.pass = null; F.jet.visible = false; }
}

// ── 📒 the spotter's card ──
function spotSave() {
    const S = ctx.hotel && ctx.hotel.debug && ctx.hotel.debug.SAVE;
    if (!S) return null;
    if (!S.spot || !Array.isArray(S.spot.seen)) S.spot = { seen: [], done: 0 };
    return S.spot;
}
export function spotCard() { const S = spotSave(); return { seen: S ? S.seen.slice() : [], of: SPOTTER.length, done: !!(S && S.done) }; }
function spotted(rt, li) {
    const S = spotSave(), L = SPOTTER[li];
    emit("hotel:spot", { livery: L.name });
    if (!S || S.seen.includes(L.name)) return;
    S.seen.push(L.name);
    if (ctx.hotel && ctx.hotel.saveSoon) ctx.hotel.saveSoon();
    emit("stat", { id: "hotelTails", n: 1 });
    const n = S.seen.length;
    if (n >= SPOTTER.length && !S.done) {
        S.done = Date.now();
        emit("stat", { id: "hotelSpotter", n: 1 });
        emit("hotel:spotterCard", {});
        rt.bubble(VIEW_LINES.done, rt.lulu.obj, 3.4);
        if (rt.data.print) rt.data.print.visible = true;
        rt.burst({ x: rt.lulu.obj.position.x, y: rt.lulu.obj.position.y + 1.6, z: rt.lulu.obj.position.z }, ["#C62828", "#FFF8E1", "#FFD54F"], 18, 2.2, 0.05);
        return;
    }
    rt.bubble(`${L.line} ${VIEW_LINES.card(n)}`, rt.lulu.obj, 3.4);
}

// ── ✋ the watch shot: the camera steps up to the glass beside her (she's out of the picture's middle — in the first cut
//    she stood right in front of the plane), a spotter's narrower lens, and it follows the jet a little as it goes by ──
const WATCH = { side: 0.62, fwd: 0.22, eye: 1.55, fov: 50, fovTall: 68, follow: 0.6, maxYaw: 0.55, glass: 0.75 };
const _wp = new THREE.Vector3(), _wl = new THREE.Vector3(), _wj = new THREE.Vector3();
function watchCam(rt, dt, snap) {
    const D = rt.data, W = D.watch, F = D.field, cam = rt.set.camera, o = rt.lulu.obj.position;
    if (!W) return;
    const B = rt.bounds;
    let cx = o.x + WATCH.side;
    if (F && F.zone === "lobby") cx = Math.round((cx - 1.5) / 3) * 3 + 1.5;          // (between two of the great window's mullions — every 3 m)
    _wp.set(Math.min(cx, B.x1 - 0.3), o.y + WATCH.eye, Math.max(o.z - WATCH.fwd, F && F.zone ? F.grp.position.z + 0.35 : B.z0));
    const pk = snap ? 1 : 1 - Math.exp(-dt * 4);
    cam.position.lerp(_wp, pk);
    const fov = cam.aspect < 1 ? WATCH.fovTall : WATCH.fov;          // (upright: a wider lens, or the whole jet won't fit across)
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    // straight out at the runway's middle; drawn toward the jet while one is passing (never more than ~30° off)
    const gy = F ? F.grp.position.y : 0;
    _wl.set(cam.position.x, gy + 6, (F ? F.grp.position.z : o.z) - VIEW.run);
    if (F && F.pass && F.jet.visible) {
        F.jet.getWorldPosition(_wj);
        _wl.lerp(_wj, WATCH.follow);
        const dz = cam.position.z - _wl.z, lim = Math.tan(WATCH.maxYaw) * Math.max(1, dz);
        _wl.x = cam.position.x + Math.max(-lim, Math.min(lim, _wl.x - cam.position.x));
    }
    if (snap || !W.look) W.look = _wl.clone(); else W.look.lerp(_wl, 1 - Math.exp(-dt * 2.5));
    cam.lookAt(W.look);
}
/** on: she stands where she is, facing out (−z); the camera at the glass beside her, looking out. */
export function watch(rt, on) {
    const D = rt.data;
    if (on) {
        if (D.watch) return true;
        const o = rt.lulu.obj.position, F0 = D.field;
        // (she steps up to the glass — from a little way back the chair / the table / the curtains filled the view)
        if (F0 && F0.zone) { const gz = Math.max(F0.grp.position.z + WATCH.glass, rt.bounds.z0 + 0.2); if (o.z > gz && o.z - gz < 1.8) o.z = gz; }
        D.watch = { cam: rt.def.cam, yaw: rt.yaw, x: o.x, z: o.z, fov: rt.set.camera.fov, look: null };
        rt.lulu.obj.rotation.y = Math.PI;
        // (the engine's fixed mode first — it lets go of the orbit rig cleanly — then this shot drives the lens)
        rt.def.cam = Object.assign({}, rt.def.cam || {}, { fixed: true });
        rt.yaw = 0;
        rt.updateCamera(0, true);
        rt.updateCamera = (dt, snap) => watchCam(rt, dt, snap);
        const F = D.field;
        // (a pass on its way that hasn't crossed yet is kept; otherwise a new one, aimed to cross within a few seconds)
        if (F && !(F.pass && (pathAt(F.pass, F.pass.t, _o), _o.s > -200 && _o.s < 30))) startPass(rt, { lead: true });
        watchCam(rt, 0, true);
        rt.bubble(pick(VIEW_LINES.watch), rt.lulu.obj, 2.2);
        emit("hotel:watch", { zone: viewZone(D) });
        return true;
    }
    if (!D.watch) return false;
    delete rt.updateCamera;                    // (back to the engine's own)
    const cam = rt.set.camera;
    if (D.watch.fov && cam.fov !== D.watch.fov) { cam.fov = D.watch.fov; cam.updateProjectionMatrix(); }
    rt.def.cam = D.watch.cam; rt.yaw = D.watch.yaw; D.watch = null;
    return true;
}
/** (tests) Does Lulu's body cover the middle of the screen? Her box in the camera's space vs the ray down the lens' axis. */
export function luluCovers(rt) {
    const cam = rt.set.camera, box = new THREE.Box3().setFromObject(rt.lulu.obj), inv = cam.matrixWorldInverse, v = new THREE.Vector3();
    const lo = new THREE.Vector3(Infinity, Infinity, Infinity), hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(inv); lo.min(v); hi.max(v); }
    return lo.x < 0 && hi.x > 0 && lo.y < 0 && hi.y > 0 && lo.z < 0;
}
/** Leave the watch shot when she walks off (the stick moved her) or the zone changed. */
export function watchTick(rt) {
    const D = rt.data, W = D.watch;
    if (!W) return;
    const o = rt.lulu.obj.position;
    if (Math.hypot(o.x - W.x, o.z - W.z) > 0.45 || !viewZone(D)) watch(rt, false);
    else rt.lulu.obj.rotation.y = Math.PI;
}

/** 🖼️ The framed print a full card earns (hidden until then): every tail on it, in a walnut frame, "SPOTTED FROM THE TKA". */
export function spotPrint(rt, x, y, z, ry) {
    const p = canvasPlane(rt.set, 1.1, 0.8, (g, w, h) => {
        g.fillStyle = "#4E342E"; g.fillRect(0, 0, w, h); g.fillStyle = "#FFF8E1"; g.fillRect(w * 0.05, h * 0.06, w * 0.9, h * 0.88);
        drawLines(g, "SPOTTED FROM THE TKA", w / 2, h * 0.15, Math.round(h * 0.07), "#C62828", { maxW: w * 0.84 });
        SPOTTER.forEach((L, i) => {
            const cx = w * (0.2 + (i % 4) * 0.2), cy = h * (0.42 + Math.floor(i / 4) * 0.3);
            g.fillStyle = L.Paint; g.fillRect(cx - w * 0.07, cy - h * 0.03, w * 0.14, h * 0.06);
            g.fillStyle = L.Tail; g.beginPath(); g.moveTo(cx - w * 0.07, cy - h * 0.03); g.lineTo(cx - w * 0.09, cy - h * 0.13); g.lineTo(cx - w * 0.04, cy - h * 0.03); g.fill();
            g.fillStyle = L.Stripe; g.fillRect(cx - w * 0.07, cy, w * 0.14, h * 0.012);
            drawLines(g, L.name, cx, cy + h * 0.09, Math.round(h * 0.04), "#3E2723", { maxW: w * 0.19 });
        });
    }, { px: 512 });
    p.mesh.position.set(x, y, z); p.mesh.rotation.y = ry; p.mesh.name = "hotel_spotterPrint";
    const S = spotSave(); p.mesh.visible = !!(S && S.done);
    rt.add(p.mesh);
    return p.mesh;
}
