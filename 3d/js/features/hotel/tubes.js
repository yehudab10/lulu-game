// features/hotel/tubes.js — 🚇 THE FLIGHT TUBES, WALKED (ci/hotel2; the owner 2026-12-06: "Have the long red halls be walkable
// similar to the actual" flight centre).
//
// The real flight centre's two tubes are long, gently rising, oval white tunnels with red carpet and a glowing strip of
// light along each side, starting from the upper level; you walk the whole way. Here each is a ZONE of the lobby's room
// (the interiors engine has no room-to-room door — the same trick as her room and the pool): the mouth on a lobby balcony is
// a soft cut, then she WALKS ~38 m of tube end to end — a rising floor (`tubeGround`), the side light strips, her steps soft on
// the carpet, the far end a bright oval, now and then a stewardess passing the other way. The camera stays behind her and
// inside: the tube's own shell is a big un-fadeable mesh, so the engine's camera clip (a ray to the lens) stops at its wall,
// and the def's ceiling follows her up the slope.
//   • "rooms" (the right balcony) → the GUEST WING: a short curved-ceiling corridor — her door (a stay: in; else locked)
//     and the lift up to the rooftop pool (guests only).
//   • "terminal" (the left balcony) → its far end glows: Terminal 4½ (index.js › toTerminal — the existing hand-off).
// Shared room (the lobby is): friends in the same tube see each other.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { dissolve } from "../../core/transition.js";
import { pick } from "../interiors/engine.js";
import { canvasPlane, drawLines, tone } from "../interiors/fx.js";
import { TUBE, TUBE_LINES, MEZZ, ic } from "./data.js";

const T = TUBE.tubes;
/** The floor's height in a tube / the guest wing (null: not a tube zone). */
export function tubeGround(x, z) {
    const W = TUBE.wing;
    for (const id in T) {
        const t = T[id];
        if (Math.abs(x - t.x) < TUBE.a + 0.2 && z >= t.z0 - 0.4 && z <= t.z1 + 3) return TUBE.rise * Math.max(0, Math.min(1, (t.z1 - z) / (t.z1 - t.z0)));
    }
    if (x >= W.x0 - 0.3 && x <= W.x1 + 0.3 && z >= W.z0 - 0.3 && z <= W.z1 + 0.3) return TUBE.rise;
    return null;
}
/** The walking box while she's in tube `id` (the guest wing's corridor is part of the rooms tube's). */
export function tubeBounds(id) {
    const t = T[id], w = TUBE.walk;
    if (id === "rooms") return { x0: TUBE.wing.x0 + 0.45, x1: TUBE.wing.x1 - 0.45, z0: TUBE.wing.z0 + 0.45, z1: t.z1 };
    return { x0: t.x - w, x1: t.x + w, z0: t.z0 + 0.4, z1: t.z1 };
}

// ── the shell: an oval ring every metre, vertex-coloured (white, a little darker toward the floor, a seam every 2.4 m) ──
function shellGeo(t, { capFar }) {
    const M = 30, z0 = t.z0 - (capFar ? 0.6 : 0.3), z1 = t.z1 + 1.4, N = Math.ceil(z1 - z0), P = [], C = [], I = [];
    const floorAt = z => TUBE.rise * Math.max(0, Math.min(1, (t.z1 - z) / (t.z1 - t.z0)));
    const col = new THREE.Color();
    for (let i = 0; i <= N; i++) {
        const z = z0 + (z1 - z0) * i / N, fy = floorAt(z), seam = Math.abs(((z - t.z0) / 2.4) % 1) < 0.08;
        for (let j = 0; j <= M; j++) {
            const th = j / M * Math.PI * 2, s = Math.sin(th);
            P.push(t.x + TUBE.a * Math.cos(th), fy + TUBE.cy + TUBE.b * s, z);
            const k = 0.8 + 0.2 * (s * 0.5 + 0.5);
            col.set(seam ? "#DCD6CB" : "#F6F2EA").multiplyScalar(k);
            C.push(col.r, col.g, col.b);
        }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
        const a = i * (M + 1) + j, b = a + M + 1;
        I.push(a, a + 1, b, a + 1, b + 1, b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
    g.setIndex(I); g.computeBoundingSphere();
    return g;
}
/** A ribbon along the tube at height `dy` over the floor, from x = xa to xb (the carpet, a light strip). */
function ribbon(t, xa, xb, dy, hex, shadeEdge = false) {
    const z0 = t.z0 - 0.4, z1 = t.z1 + 1.4, N = 30, P = [], C = [], I = [], c = new THREE.Color(hex), e = new THREE.Color(hex).multiplyScalar(0.72);
    for (let i = 0; i <= N; i++) {
        const z = z0 + (z1 - z0) * i / N, fy = TUBE.rise * Math.max(0, Math.min(1, (t.z1 - z) / (t.z1 - t.z0)));
        P.push(t.x + xa, fy + dy, z, t.x + xb, fy + dy, z);
        const a = shadeEdge ? e : c; C.push(a.r, a.g, a.b, a.r, a.g, a.b);
    }
    for (let i = 0; i < N; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
    g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere();
    return g;
}
function glowDisc(rt, x, y, z, w, h, hex) {
    const m = new THREE.Mesh(rt.own(new THREE.CircleGeometry(1, 36)), rt.own(new THREE.MeshBasicMaterial({ color: hex, toneMapped: false, side: THREE.DoubleSide })));
    m.scale.set(w, h, 1); m.position.set(x, y, z);
    return m;
}

/** Build both tubes + the guest wing (the wing's boxes into the lobby's colour-merged kit). */
export function buildTubes(rt, K, col) {
    const D = rt.data;
    D.tubes = {};
    const own = g => rt.own(g);
    for (const id in T) {
        const t = T[id], grp = new THREE.Group(); grp.name = "hotel_tube_" + id;
        const shell = new THREE.Mesh(own(shellGeo(t, { capFar: id === "terminal" })), own(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
        shell.name = "hotel_tubeShell"; shell.userData.fadeOk = false; shell.userData.wallLike = true;
        const w = TUBE.a * Math.sqrt(1 - (TUBE.cy / TUBE.b) ** 2) - 0.02;          // (the oval's width at the carpet)
        const carpet = new THREE.Mesh(own(ribbon(t, -w, w, 0.012, "#B3171C")), own(new THREE.MeshLambertMaterial({ vertexColors: true })));
        carpet.name = "hotel_tubeCarpet"; carpet.receiveShadow = true; carpet.userData.fadeOk = false;
        // the glowing strips along each side, where the wall meets the floor
        const s1 = ribbon(t, -w + 0.02, -w + 0.16, 0.03, "#FFF1C9"), s2 = ribbon(t, w - 0.16, w - 0.02, 0.03, "#FFF1C9");
        const sm = own(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
        const strips = [new THREE.Mesh(own(s1), sm), new THREE.Mesh(own(s2), sm)];
        // a soft glow up the walls over each strip (a second, fainter ribbon a little higher)
        const g1 = ribbon(t, -w - 0.06, -w + 0.02, 0.22, "#FFE7A8"), g2 = ribbon(t, w - 0.02, w + 0.06, 0.22, "#FFE7A8");
        strips.push(new THREE.Mesh(own(g1), sm), new THREE.Mesh(own(g2), sm));
        for (const m of strips) { m.name = "hotel_tubeLight"; m.userData.fadeOk = false; m.raycast = () => { }; }
        // the ends: the lobby end glows warm (the lobby's light); the terminal tube's far end is the bright oval of Terminal 4½
        const near = glowDisc(rt, t.x, TUBE.cy, t.z1 + 1.35, TUBE.a, TUBE.b, "#FFE9C2");
        near.rotation.y = Math.PI; near.name = "hotel_tubeNear"; near.raycast = () => { };
        grp.add(shell, carpet, ...strips, near);
        if (id === "terminal") { const far = glowDisc(rt, t.x, TUBE.rise + TUBE.cy, t.z0 - 0.55, TUBE.a, TUBE.b, "#FFFFFF"); far.name = "hotel_tubeFar"; far.raycast = () => { }; grp.add(far); }
        grp.visible = false;
        rt.add(grp);
        D.tubes[id] = grp;
        // (outside the oval: solid — the rooms tube's walking box is the wing's, so its outside is blocked by a col)
        if (id === "rooms") col("tubeRoomsOut", t.x + TUBE.walk, TUBE.wing.x1 + 1, TUBE.wing.z1 - 0.1, t.z1 + 2);
    }
    // ── the guest wing: a short corridor across the rooms tube's far end (walnut doors, brass numbers, a lit cove) ──
    const W = TUBE.wing, y = TUBE.rise, H = 2.8, cz = (W.z0 + W.z1) / 2, cx = (W.x0 + W.x1) / 2, ww = W.x1 - W.x0, dd = W.z1 - W.z0;
    const tr = T.rooms;
    K.box(ww, 0.1, dd, "#B71C1C", cx, y - 0.05, cz);
    K.box(ww, 0.2, dd, "#FBF9F4", cx, y + H + 0.1, cz, { emissive: true });
    K.box(ww, H, 0.2, "#F3EFE7", cx, y + H / 2, W.z0 - 0.1);                                           // (the doors' wall)
    const gapR = tr.x + TUBE.a;
    K.box(W.x1 - gapR, H, 0.2, "#F3EFE7", (gapR + W.x1) / 2, y + H / 2, W.z1 + 0.1);                  // (the wall the tube comes through)
    K.box(0.2, H, dd, "#F3EFE7", W.x0 - 0.1, y + H / 2, cz).box(0.2, H, dd, "#F3EFE7", W.x1 + 0.1, y + H / 2, cz);
    K.box(ww, 0.12, 0.3, "#C62828", cx, y + H - 0.1, W.z0 + 0.1).box(ww, 0.12, 0.3, "#C62828", cx, y + H - 0.1, W.z1 - 0.1);
    for (const x of W.doors) {
        K.box(1.15, 2.2, 0.08, "#5D4037", x, y + 1.1, W.z0 + 0.04).box(1.35, 0.12, 0.12, "#FAFAFA", x, y + 2.26, W.z0 + 0.06);
        K.cyl(0.04, 0.04, 0.1, "#FFB300", x + 0.42, y + 1.05, W.z0 + 0.1, { seg: 8, metal: 0.7, rough: 0.3 });
    }
    K.box(0.1, 2.4, 1.6, "#B0BEC5", W.x1 - 0.02, y + 1.2, W.lift.z, { metal: 0.6, rough: 0.3 }).box(0.12, 0.25, 2.0, "#C62828", W.x1 - 0.03, y + 2.55, W.lift.z);
    // the brass room numbers (one canvas: her door's number is redrawn when she walks in) + the lift's sign
    D.wingSigns = canvasPlane(rt.set, 8.4, 0.34, (g, w, h) => wingSigns(g, w, h, D), { px: 1024 });
    D.wingSigns.mesh.position.set(cx - 1.4 + (W.doors[1] - cx) * 0, y + 2.5, W.z0 + 0.13);
    // (the plaques line up over the doors: the canvas is laid out in metres from its left edge)
    D.wingSigns.mesh.position.x = W.doors[0] - 1.0 + 4.2;
    rt.add(D.wingSigns.mesh);
    const ls = canvasPlane(rt.set, 1.8, 0.4, (g, w, h) => { g.fillStyle = "#FBF8F1"; g.fillRect(0, 0, w, h); drawLines(g, "POOL · ROOF", w / 2, h / 2, Math.round(h * 0.5), "#C62828", { maxW: w * 0.92 }); }, { px: 256 });
    ls.mesh.position.set(W.x1 - 0.07, y + 2.95, W.lift.z); ls.mesh.rotation.y = -Math.PI / 2; rt.add(ls.mesh);
    D.wingY = y;
    // the passer-by: a TKA stewardess walking the tube the other way now and then (the instanced crowd — no draw calls of her own)
    if (D.crowd && rt.data.npc) D.passer = rt.data.npc(rt, { id: "tubeWalker", zone: "tube", look: "woman", x: tr.x + 0.55, z: tr.z0 + 1, ry: 0, top: "#C62828", bot: "#C62828", hair: "#F9A825", bag: "#5D4037" });
}
function wingSigns(g, w, h, D) {
    g.clearRect(0, 0, w, h);
    const st = ctx.hotel && ctx.hotel.stay ? ctx.hotel.stay() : null, mine = st ? String(st.room) : "342";
    const nums = ["340", mine === "340" ? "341" : mine, "344"], px = w / 8.4;
    TUBE.wing.doors.forEach((x, i) => {
        const cx = (x - (TUBE.wing.doors[0] - 1.0)) * px;
        g.fillStyle = "#C9A86A"; g.fillRect(cx - 52, 4, 104, h - 8);
        g.fillStyle = "#3E2723"; g.font = `700 ${Math.round(h * 0.62)}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(nums[i], cx, h / 2 + 1);
    });
}

// ── in / out ──
/** Into tube `id`: at "start" (the lobby end, facing down the tube) or "far" (the far end, facing back toward the lobby) or
 *  "door" (the guest wing, outside her room's door) / "lift" (by the pool's lift). A soft cut. */
export function enterTube(rt, id, { at = "start", cut = true } = {}) {
    const D = rt.data, t = T[id];
    if (!t || rt.disposed) return false;
    const swap = () => {
        rt.bounds = tubeBounds(id);
        const W = TUBE.wing;
        let x = t.x, z = t.z1 - TUBE.start, ry = Math.PI;
        if (at === "far") { z = t.z0 + 1.6; ry = 0; }
        else if (at === "door") { x = W.doors[1]; z = W.z0 + 1.0; ry = 0; }
        else if (at === "lift") { x = W.lift.x - 1.2; z = W.lift.z; ry = -Math.PI / 2; }
        rt.lulu.obj.position.set(x, tubeGround(x, z) || 0, z);
        rt.lulu.obj.rotation.y = ry;
        if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = ry; ctx.cam.free.pitch = 0.08; }
        D.inRoom = false; D.atPool = false; D.inTube = id;
        if (!D.tubeCam) { D.tubeCam = rt.def.cam; rt.def.cam = Object.assign({}, rt.def.cam || {}, { roomy: false, dist: 3.6, height: 1.1 }); }
        for (const k in D.tubes) D.tubes[k].visible = k === id;
        D.tubeT = 0; D.stepAt = { x, z };
        if (id === "rooms" && D.wingSigns) D.wingSigns.redraw(0);
        rt.updateCamera(0, true);
    };
    if (cut) dissolve(swap);
    if (D.inTube !== id || cut === false) swap();
    if (at === "start" || at === "far") passerStart(rt, id, at);
    emit("hotel:tube", { to: id, walk: true, at });
    if (!D.tubeSaid) { D.tubeSaid = true; rt.timers.push({ once: true, t: 1.0, gate: false, fn: () => { if (!rt.disposed && D.inTube) rt.bubble(pick(TUBE_LINES.in), rt.lulu.obj, 2.6); } }); }
    return true;
}
/** Out of the tube's lobby end: onto the balcony by its mouth. */
export function leaveTube(rt) {
    const D = rt.data, id = D.inTube, t = T[id];
    if (!t || rt.disposed) return false;
    const swap = () => {
        rt.bounds = D.lobbyBounds;
        const s = t.mouth, x = s * (MEZZ.x + 1.3), z = MEZZ.mouthZ;
        rt.lulu.obj.position.set(x, MEZZ.y, z);
        rt.lulu.obj.rotation.y = -s * Math.PI / 2;
        if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = -s * Math.PI / 2; ctx.cam.free.pitch = 0.12; }
        tubeOff(rt);
        rt.updateCamera(0, true);
    };
    dissolve(swap);
    if (D.inTube) swap();
    emit("hotel:tube", { to: "lobby", walk: true });
    D.mouthCool = rt.t + 1.5;
    return true;
}
/** (the tube zone's bits off: on the way out to the lobby, her room or the pool) */
export function tubeOff(rt) {
    const D = rt.data;
    D.inTube = null;
    for (const k in D.tubes || {}) D.tubes[k].visible = false;
    if (D.tubeCam) { rt.def.cam = D.tubeCam; D.tubeCam = null; }
}

function passerStart(rt, id, at) {
    const D = rt.data, a = D.passer && D.passer.a;
    if (!a) return;
    const t = T[id], fromFar = at === "start";
    a.x = t.x + (fromFar ? 0.55 : -0.55); a.z = fromFar ? t.z0 + 2 : t.z1 - 0.5;
    a.y = tubeGround(a.x, a.z) || 0; a.ry = fromFar ? 0 : Math.PI;
    a.gone = false; a.said = false;
    D.crowd.walkTo(a, a.x, fromFar ? t.z1 - 0.5 : t.z0 + 2, TUBE.passer.speed);
}

/** Every frame while she's in a tube: the ends, her soft steps, the stewardess. */
export function tubeTick(rt, dt) {
    const D = rt.data, id = D.inTube;
    // the balconies' tube mouths: walking into one = in
    if (!id) {
        if (D.inRoom || D.atPool || !(rt.t > (D.mouthCool || 0))) return;
        const o = rt.lulu.obj.position;
        if (o.y > MEZZ.y - 0.4 && Math.abs(o.x) > MEZZ.x + 2.25 && Math.abs(o.z - MEZZ.mouthZ) < 1.2 && !rt.busy) {
            D.mouthCool = rt.t + 2;
            enterTube(rt, o.x > 0 ? "rooms" : "terminal");
        }
        return;
    }
    if (D.inRoom || D.atPool) return;
    D.tubeT = (D.tubeT || 0) + dt;
    // (the lens level with her, never pitched down from above: a pitched orbit's ray met the low oval roof, the rig pulled
    //  in + rose over her head and looked straight down — level, it looks along the tube past her shoulder)
    //  (a hair below level: the rig eases the pitch back up a little each frame, and the engine reads the def's ceiling as
    //  a height above the floor for the orbit but as an absolute height for a lens pitched up — on the slope that pinned it)
    if (ctx.cam && ctx.cam.free && ctx.cam.free.pitch > -0.04) ctx.cam.free.pitch = -0.04;
    const t = T[id], o = rt.lulu.obj.position;
    // her steps on the carpet: soft
    const sp = D.stepAt || (D.stepAt = { x: o.x, z: o.z });
    if (Math.hypot(o.x - sp.x, o.z - sp.z) > 0.62) { sp.x = o.x; sp.z = o.z; tone(120 + Math.random() * 30, 0.05, "sine", 0.02, 80); }
    // the ends (a second in: no bounce back out)
    if (D.tubeT > 1.0 && !rt.busy) {
        if (o.z > t.z1 - TUBE.out) return void leaveTube(rt);
        if (id === "terminal" && o.z < t.z0 + 0.9) {
            D.tubeT = -5;
            if (ctx.hotel && ctx.hotel.toTerminal) ctx.hotel.toTerminal(rt);
            return;
        }
        if (id === "rooms" && o.z < t.z0 + 0.3 && !D.wingSaid) { D.wingSaid = true; rt.bubble(pick(TUBE_LINES.end), rt.lulu.obj, 2.6); }
        if (id === "terminal" && o.z < t.z0 + 8 && !D.termSaid) { D.termSaid = true; rt.bubble(pick(TUBE_LINES.term), rt.lulu.obj, 2.6); }
    }
    // the stewardess: on her floor, a line as she passes, then gone at the end (she comes again next time)
    const a = D.passer && D.passer.a;
    if (a && !a.gone) {
        a.y = tubeGround(a.x, a.z) || 0;
        if (!a.said && Math.hypot(a.x - o.x, a.z - o.z) < 2.4) { a.said = true; rt.bubble(pick(TUBE_LINES.stewardess), D.passer.p.obj, 2.4); }
        if (!a.target) a.gone = true;
    }
}

/** The guest wing's ✋: her door, the lift to the pool (guests only), the other doors' jokes. */
export function wingHots(rt, { goRoom, goPool }) {
    const D = rt.data, W = TUBE.wing, y = () => (D.inTube === "rooms");
    const stay = () => (ctx.hotel && ctx.hotel.stay ? ctx.hotel.stay() : null);
    rt.hot({ id: "wingDoor", x: W.doors[1], z: W.z0 + 0.9, r: 1.0, enabled: y,
        label: () => { const s = stay(); return ic(s ? "key" : "door", s ? `Room ${s.room} — go in` : "A locked door"); },
        action: r => { if (!stay()) return r.bubble(TUBE_LINES.locked, r.lulu.obj, 2.6); if (goRoom(r)) tubeOff(r); } });
    rt.hot({ id: "wingLift", x: W.lift.x - 0.9, z: W.lift.z, r: 1.1, enabled: y,
        label: () => ic("up", stay() ? "Ride up to the rooftop pool" : "The pool lift (guests)"),
        action: r => { if (!stay()) return r.bubble(TUBE_LINES.poolGuests, r.lulu.obj, 2.6); if (goPool(r)) tubeOff(r); } });
    for (const [i, x] of [[0, W.doors[0]], [2, W.doors[2]]]) rt.hot({ id: "wingOther" + i, x, z: W.z0 + 0.9, r: 0.9, enabled: y, label: ic("door", "Listen at the door"),
        action: r => r.bubble(i ? "…is that a TUBA? At this hour?" : "Somebody's snoring in there. In 1962 style.", r.lulu.obj, 2.6) });
}
