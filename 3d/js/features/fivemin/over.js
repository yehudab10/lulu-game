// features/fivemin/over.js — 6.5, THE TURN-OFF, and 6.6 A, SHE DRIVES (chapter 6; played by rope.js on ropeset.js; try=rope&from=hump | over | tower | home | arms).
// THE CHOICE has no menu and no clock: beside the bus there's room for a car, and the engine has a key. Whoever drives on, goes alone ("lulu"). Whoever turns it off (✋), or for WAY.waits seconds does nothing, doesn't ("them": rope.js goes on).
// THE WAY OUT: a strip of light lies in front of her wheels, as wide as the car. The car rolls by itself; waves push it aside, and one steers against them. Out of the light it's slow and dark; whoever does nothing: the light comes and gets her.
// THE WAY BACK: the line in the middle has gone, and a signal lamp shows a ring of water.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input, rumble } from "../../input.js";
import { gfx } from "../../core/quality.js";
import { facts } from "./state.js";
import { fade } from "./stage.js";
import * as A from "../../audio.js";
import * as talk from "./talk.js";
import * as B from "./props.js";
import { kit as K } from "./rope.js";
import { ROPE } from "./ropeset.js";
const V = THREE.Vector3, PI = Math.PI, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = cl(k); return k * k * (3 - 2 * k); }, tau = (dt, r) => 1 - Math.exp(-dt * r), _a = new V();
/** dry: how high the hump still is · waits: so long nobody does anything, then they get up by themselves · gone: from here on she has driven on (z) · hump, out, home: how fast at most (m/s) · lit: half the strip's width · edge: how far beside the middle her car can get · every, lead: waves · push: how hard
 *  help: so long beside the light, then it comes to her · stop: where the car stands at the tower [x, z] · bus: … and at the bus, when they come back */
export const DRIVE = { dry: 0.045, waits: 40, gone: -2.6, hump: 2.4, out: 7.2, home: 3.6, lit: 1.45, edge: 3.2, every: 5.4, lead: 1.9, push: 2.1, help: 1.8, stop: [0.55, -195.4], bus: [-2.42, -5.6], deep: 0.17 };

export const SHOT = {
    signal: { rel: "car", t: [[1.05, 2.1, 5.2], [-0.5, 0.95, -8], 50], w: [[1.6, 1.8, 5.0], [-1.2, 1.15, -8], 38] },
    malka: { rel: "car", t: [[0.47, 1.62, 0.46], [-1.24, 1.20, -1.22], 42], w: [[0.47, 1.60, 0.46], [-1.12, 1.24, -1.20], 32] },
    road: { t: [[1.15, 1.95, -6.4], [0.0, 0.25, -40], 44], w: [[1.5, 1.7, -6.4], [0.0, 0.8, -40], 30], drift: [0, 0, -0.10] },
    eight: { t: [[-0.6, 1.72, -5.3], [-4.05, 1.55, -5.9], 50], w: [[1.9, 1.66, -5.9], [-4.05, 1.62, -7.2], 27], k: 0.3, up: [0, 0, -0.85], drift: [0, 0, -0.12] },
    good: { t: [[-1.35, 1.66, -5.35], [-4.32, 1.60, -6.64], 32], w: [[-1.25, 1.66, -5.35], [-4.15, 1.66, -7.05], 24], k: 0.3 },
    choose: { rel: "car", t: [[2.3, 3.9, 7.4], [-0.95, 0.1, -10], 54], w: [[1.5, 2.25, 6.4], [-1.5, 1.05, -10], 42] },
    strip: { rel: "car", t: [[0.25, 2.55, 6.2], [0.0, 0.95, -12], 52], w: [[0.35, 2.05, 5.9], [0.0, 1.25, -12], 40] },
    glance: { rel: "car", t: [[-0.33, 1.44, 0.16], [-0.02, 1.350, -0.60], 21], w: [[-0.33, 1.44, 0.16], [0.03, 1.350, -0.60], 14] },
    arrive: { rel: "car", t: [[1.25, 2.15, 5.1], [-1.15, 1.20, -8], 50], w: [[1.9, 1.75, 4.6], [-1.1, 1.45, -8], 36] },
    asks: { rel: "car", t: [[0.42, 1.62, 0.45], [-1.26, 1.10, -1.25], 40], w: [[0.42, 1.60, 0.45], [-1.15, 1.10, -1.20], 32] },
    lulu6: { rel: "car", t: [[-1.15, 1.62, -2.7], [-0.38, 1.20, 0.1], 34], w: [[-1.15, 1.58, -2.7], [-0.30, 1.24, 0.1], 26] },
    lamps6: { t: [[2.5, 1.66, -200.3], [-0.42, 0.98, -197.1], 52], w: [[3.1, 1.45, -199.9], [-0.15, 1.05, -197.1], 34] },
    aloft: { t: [[3.6, 0.95, -193.6], [-1.4, 13.0, -207], 62], w: [[3.8, 0.95, -192.0], [-2.3, 11.0, -207], 52] },
    hooks: { t: [[2.35, 1.60, -196.1], [0.05, 0.82, -198.9], 46], w: [[2.7, 1.45, -196.0], [-0.1, 0.92, -198.9], 33] },
    pair: { rel: "car", t: [[0.10, 1.50, -5.1], [0.0, 0.86, 0], 36], w: [[0.12, 1.20, -5.4], [0.0, 0.86, 0], 25] },
    drop: { rel: "car", t: [[0.55, 2.85, 5.8], [0.0, 0.50, -5.5], 50], w: [[0.9, 2.2, 5.6], [0.0, 0.80, -6], 38] },
    near6: { rel: "car", t: [[-0.7, 2.7, 6.2], [1.5, 0.95, -9], 52], w: [[-0.9, 2.1, 5.8], [1.5, 1.1, -9], 38] },
    crawl: { t: [[1.0, 27.6, -206.2], [-0.4, 0, -112], 13], w: [[1.0, 27.6, -206.2], [-0.4, 0, -112], 8] },
    arms6: { t: [[-1.75, 1.85, -9.7], [-3.95, 1.62, -6.75], 40], w: [[-1.45, 1.80, -9.9], [-3.75, 1.66, -6.85], 28], k: 0.4 },
    dry6: { rel: "car", t: [[0.95, 1.60, -3.4], [0.16, 1.16, 0.05], 36], w: [[1.05, 1.50, -3.0], [0.10, 1.22, 0.05], 27] },
    feet6: { t: [[-3.0, 0.66, -5.35], [-4.7, 0.33, -5.66], 25], w: [[-3.0, 0.64, -5.35], [-4.7, 0.36, -5.66], 16], k: 0.4 },
    cake6: { t: [[-2.55, 2.0, -1.9], [-3.45, 1.12, -6.3], 40], w: [[-2.0, 1.85, -1.9], [-3.35, 1.22, -6.2], 31], k: 0.5 },
};

// ───────────── the bus ─────────────
/** All eight, where they sit: [x, how far behind the door] */
const SEATS = { bubbe: [0.60, 1.35], zaidy: [-0.50, 1.35], leibish: [0.60, 2.5], fraidy: [-0.50, 2.5], bubby: [0.60, 3.65], bathrobe: [-0.50, 3.65], judge: [0.42, 0.55], feldstein: [-0.35, 0.35] };
function seats(N, at) { const W = N.who, r = ROPE.bus[2]; N.P.busLamp.position.z = -2.65; /* (two of them stand where the lamp is) */ for (const k in SEATS) { const p = W[k], [x, dz] = SEATS[k]; K.inBus(p, x, dz); p.march = p.holds = false; p.rope = 0; p.look = at; if (/judge|feldstein/.test(k)) { p.f.pose("stand", 0); p.sits = false; p.h = PI / 2 + r; } else { p.f.pose("sit", 0); p.sits = true; p.h = r + 0.55 * (x > 0 ? 1 : 1.5); } } W.leibish.head = false;  W.bubby.f.wear({ umbrella: false }); }
export function hides(N) { for (const k of ["judge", "feldstein", "bubby", "malka"]) { N.who[k].f.obj.visible = false; N.who[k].sits = false; } N.who.leibish.head = true; }
/** Malka's flashlight: she holds it low; the other hand is up. */
function flash(N) { const g = new THREE.Group(), m = B.M("#23262c", { metalness: 0.4, roughness: 0.5 }), e = B.M("#fff2d2", { emissive: "#ffedc4", emissiveIntensity: 2.6 }), a = B.cyl(0.018, 0.018, 0.15, m, 0, 0, 0, 12), b = B.cyl(0.032, 0.022, 0.05, m, 0, 0.09, 0, 14), c = B.cyl(0.028, 0.028, 0.006, e, 0, 0.117, 0, 14); g.add(a, b, c); g.traverse(o => { if (o.isMesh) N.P.set.own(o.geometry, o.material); }); g.rotation.order = "YXZ"; N.P.scene.add(g); return g; }

/** 6.5 → "lulu" (she has driven on) or "them" (the engine's off, or somebody gets up) */
export async function turnoff(N) {
    const { P } = N, W = N.who, M = W.malka, D = N.drive = { v: 8, x: 0, z: 22, turn: 0, free: false, idle: 0 }; N.phase = "hump"; N.key = true; N.lt = true; P.level(-DRIVE.dry); P.at(0, D.z); P.busLamp.userData.k = 4; N.ears = "car"; let line = 1;
    const torch = flash(N), eyes = K.headOf({ f: P.L }); seats(N, eyes); M.f.wear({ pad: false, pen: false });
    N.each = (dt, hand) => {
        if (!D.free) { const d = P.me.z; D.v = Math.min(D.v, Math.sqrt(Math.max(0, d) * 2 * 2.3)); if (d < 0.02) D.v = 0; P.at(0, Math.max(0, d - D.v * dt)); A.updateEngine(D.v, 0, 0, 0, false, true); }
        else { const g = gas(); D.idle = g || hand ? 0 : D.idle + dt; D.v += cl((g ? DRIVE.hump : 0) - D.v, -3 * dt, 1.5 * dt); if (D.v < 0.03) D.v = 0; P.at(0, P.me.z - D.v * dt); A.updateEngine(D.v, g ? 0.4 : 0, 0, 0, false, true); }
        N.lightAt = Math.max(5, P.me.z + 5); line = lerp(line, N.fades ? 0 : 1, tau(dt, 1.7)); N.road = 0.5 * line; const s = Math.sin(M.h), c = Math.cos(M.h), y = -P.deep, up = N.signal = lerp(N.signal ?? 1, N.told ? 0 : 1, tau(dt, 5)); const L = { x: M.x + c * 0.25 + s * 0.22, y: y + 0.92, z: M.z - s * 0.25 + c * 0.22 }; torch.visible = M.f.obj.visible; torch.position.set(L.x, L.y, L.z); torch.rotation.set(PI / 2 + (N.told ? 0.9 : 0.12), M.h, 0);
        M.f.hand = { ...L, w: 1, left: true, g: 0.85 }; M.f.hand2 = up > 0.02 ? { x: M.x - c * 0.24 + s * 0.30, y: y + 1.42, z: M.z + s * 0.24 + c * 0.30, w: ease(up), left: false, g: 0.02 } : null;
    };
    // whoever comes has to brake
    K.put(M, -2.6, -5.0, PI / 2); M.look = eyes; void K.walkTo(M, [{ x: -0.35, z: -4.9, y: 0, h: 0 }], 1.15); K.cut("signal"); await K.when(() => P.me.z <= 0.05 && !M.path.length, 9); await K.wait(0.5); N.told = true; void K.walkTo(M, [{ x: -1.55, z: -3.3, y: 0 }, { x: -1.34, z: -1.22, y: 0, h: 0.95 }], 1.25); await K.when(() => !M.path.length && M.turn === undefined, 6);
    N.lookL = K.headOf(M); K.cut("malka"); await K.wait(0.5); await K.says("undersoon", M); await K.wait(0.5); await K.says("towerstood", M); await K.wait(0.3); K.cut("road"); await K.wait(0.9); N.fades = true; await K.says("tillwind", M); await K.wait(1.0);
    // eight faces. A window goes down
    P.busLamp.userData.k = 8; K.cut("eight"); N.log.push("eight"); await K.wait(3.6); N.sash = true; N.M.play("window", { vol: 0.7 }); await K.wait(1.0); N.lookL = null; K.cut("good"); W.bubbe.f.feel("worried"); await K.wait(0.6); await K.says("gooddriver6", W.bubbe); await K.wait(1.1);
    M.look = null; void K.walkTo(M, [{ x: -2.35, z: -2.2, y: 0 }, { x: -2.75, z: -4.4, y: 0, h: 0.9 }], 1.1); K.cut("choose"); await K.wait(0.8); M.look = eyes; D.free = true; N.phase = "choose"; N.log.push("choose");
    const drove = await K.when(() => P.me.z < DRIVE.gone || N.off_, 1e9).then(() => !N.off_); D.free = false; facts().went = drove ? "lulu" : "them"; N.log.push(facts().went); torch.visible = false; return facts().went;
}
const gas = () => (input.throttle || 0) > 0.3 || (input.moveY || 0) < -0.4;
/** Once a frame while it's hers to say: drives on, or turns the key. (rope.js asks) */
export function choice(N, dt, hand) { const D = N.drive; N.want = D.v === 0; if (N.want && hand) N.off_ = "key"; else if (D.idle > DRIVE.waits) N.off_ = "waits"; if (N.off_) { N.log.push(N.off_); N.phase = "still"; N.want = false; } }

// ───────────── the drive ─────────────
/** dir: −1 out to the tower, 1 home · to: where it ends (z) · x: and beside the middle */
function rolls(N, dir, to, x, top, o = {}) { Object.assign(N.drive, { dir, to, x1: x, top, on: true, wave: null, next: o.next ?? 3.0, lx: P0(N).me.x * 0, shove: 0, dark: 0, lamp: !!o.lamp, y0: o.y0, done: false }); return K.when(() => N.drive.done || (o.till && o.till())); }
const P0 = N => N.P;
function steer(N, dt) {
    const { P } = N, D = N.drive, mx = Math.abs(input.moveX || 0) > 0.1 ? input.moveX : input.steer || 0, my = input.moveY || 0, g = Math.max(input.throttle || 0, my < -0.45 ? -my : 0), b = Math.max(input.brake || 0, my > 0.5 ? my : 0), left = (D.to - P.me.z) * D.dir, near = ease(left / 26);
    // a wave: one sees it come; it lifts the car, and shoves it
    if (near > 0.5 && N.shot !== "crawl" && !D.wave && (D.next -= dt) <= 0) { D.side = -(D.side || -1); D.wave = { t: 0, side: D.side }; D.next = DRIVE.every; N.M.play("gust", { vol: 0.35, pan: 0.5 * D.side * -D.dir }); N.log.push("wave"); }
    if (D.wave) { const G = D.wave; G.t += dt; const k = G.t < DRIVE.lead ? G.t / DRIVE.lead - 1 : (G.t - DRIVE.lead) / 1.5; P.wave(k, G.side, P.me.z + D.dir * (4 + 2 * Math.max(0, -k)), D.lamp ? 0.4 : 1); if (!G.hit && G.t > DRIVE.lead) { G.hit = true; N.lifted = 1; N.side = -G.side; D.shove = -G.side * DRIVE.push * (D.lamp ? 0.7 : 1); N.M.play("wave-road", { vol: 0.5, pan: 0.2 * G.side }); rumble(0.35, 0.3, 200); N.log.push("shoved"); } if (k >= 1) D.wave = null; }
    // the light lies on the road; when she has lost it, it comes to her, and leads her back
    const on = Math.abs(mx) > 0.15, off = P.me.x - D.lx, out = !D.lamp && Math.abs(off) > DRIVE.lit; D.dark = out ? D.dark + dt : 0; if (out && !D.out) N.log.push("dark"); if (!out && D.out) N.log.push(D.came ? "fetched" : "back"); D.out = out; if (out && D.dark > DRIVE.help) { D.came = true; D.lx += (P.me.x - D.lx) * tau(dt, 1.6); } else { D.lx -= D.lx * tau(dt, 0.35); if (!out) D.came = false; }
    const goal = lerp(D.x1, D.lx, near), auto = cl((P.me.x - goal) * 0.055 * (near < 0.9 ? 3 : 1), -0.20, 0.20), way = on ? -mx * 0.24 * -D.dir : auto; D.turn = lerp(D.turn, way, tau(dt, on ? 4.5 : 2.0)); D.shove *= Math.exp(-dt * 1.35);
    const slow = out ? 0.42 : 1, hump = Math.abs(P.me.z + 6) < 9 ? 0.45 : 1, want = Math.min(D.top * (1 + 0.18 * g) * (1 - 0.55 * b) * slow * hump, 0.12 + Math.max(0, left) * 0.55); D.v += cl(want - D.v, -4 * dt, 1.5 * dt); if (left < 0.03) { D.v = 0; if (!D.done) { D.done = true; D.turn = 0; } }
    // (turn: how far the nose points beside the road, to the left of someone who looks at the tower)
    const z = P.me.z + D.dir * Math.cos(D.turn) * D.v * dt, x = cl(P.me.x + (-Math.sin(D.turn) * D.v + D.shove) * dt, -DRIVE.edge - (near < 0.9 ? 3 : 0), DRIVE.edge); P.at(x, z, D.dir < 0 ? D.turn : PI - D.turn); P.L.steer = cl(-D.turn * 5 * (D.dir < 0 ? 1 : -1), -1, 1);
    const wet = ease((HUMPZ - z) / 5.5); N.cy = lerp(D.y0 ?? -P.deep, -DRIVE.deep, wet) + Math.sin(N.t * 9) * 0.005 * Math.min(1, D.v); A.updateEngine(D.v, g, 0, 0, false, true); P.S.U.uMe.value.set(x, z, D.dir < 0 ? PI : 0, cl(D.v / 5)); if (D.v > 1 && (D.ring = (D.ring || 0) - D.v * dt) < 0) { D.ring = 2.2; for (const s of [-0.8, 0.8]) P.rings(x + s, z + D.dir * -1.4, 1.5); }
}
const HUMPZ = -10.5;

// ───────────── what's behind her ─────────────
/** A mirror in the car: what's in it is there. */
function glass(N) {
    const low = gfx.tier === "low", rt = new THREE.WebGLRenderTarget(low ? 320 : 640, low ? 100 : 200, { samples: low ? 0 : 4 }), cam = new THREE.PerspectiveCamera(3.9, 3.2, 1, 400), m = new THREE.Mesh(new THREE.PlaneGeometry(0.256, 0.080), new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: false })), g = new THREE.Group(), rim = B.box(0.276, 0.100, 0.022, "#0d0e11", 0, 0, 0.013), arm = B.box(0.016, 0.10, 0.016, "#0d0e11", 0, -0.09, 0.03);
    rt.texture.wrapS = THREE.RepeatWrapping; rt.texture.repeat.x = -1; rt.texture.offset.x = 1; m.rotation.y = PI; g.add(m, rim, arm); g.position.set(0, 1.345, 0.60); g.visible = false; N.P.car.add(g); N.P.set.own(m.geometry, m.material, rim.geometry, rim.material, arm.geometry, arm.material, rt); g.rotation.set(0, 0, 0); let last = 0;
    return { obj: g, draw() {
        const r = ctx.renderer, P = N.P; if (!r || performance.now() - last < 30) return; last = performance.now(); g.lookAt(P.cam.position); g.rotateY(PI); cam.position.set(P.me.x + 0.3, 1.45, P.me.z + 2.6); cam.lookAt(ROPE.bus[0] + 0.35, 1.55, ROPE.bus[1]); cam.updateMatrixWorld(); const was = r.getRenderTarget(), up = P.car.visible; P.car.visible = false; try { r.setRenderTarget(rt); r.clear(); r.render(P.scene, cam); } finally { r.setRenderTarget(was); P.car.visible = up; } N.glass = { calls: r.info.render.calls, tri: r.info.render.triangles };
    } };
}

// ───────────── 6.6 A ─────────────
export async function across(N, from) {
    const { P } = N, W = N.who, M = W.mirel, m = M.f, AT = ["over", "tower", "home", "arms"], at = AT.indexOf(from), skip = k => at > AT.indexOf(k), D = N.drive = { turn: 0, ...N.drive, v: (N.drive && N.drive.v) || 0 }; N.lamp.free(); N.lamp = K.lamp(true); /* (the old one from the tower) */ N.phase = "over"; N.key = N.lt = true; N.want = false; N.lookL = null; N.ears = "car"; if (!W.bubby.sits && !skip("over")) seats(N, null); for (const p of [...N.five, ...N.held]) p.look = null;
    // the light lets go of the road to Lakewood, and lies down in front of her
    let near = skip("over") ? 1 : 0, spin = 0, a0 = Math.atan2(-340, 60); const S = P.S.U, far = [Math.sin(a0) * 330, ROPE.door - 7 + Math.cos(a0) * 330];
    N.each = dt => {
        if (D.on) steer(N, dt); else A.updateEngine(0, 0, 0, 0, false, !N.quiet); near = Math.min(1, near + dt / 3.2); N.road = D.lamp || D.dir > 0 ? 0 : 0.42;
        if (N.spins) { spin += 0.52 * dt * ease(N.spins += dt / 3); const a = PI - 0.4 + spin; N.beamAt = [Math.sin(a) * 330, 17, ROPE.door - 7 + Math.cos(a) * 330, 13, 1]; }
        else { const k = ease(near), x = D.lx || 0, z = P.me.z; N.beamAt = [lerp(far[0], x, k), 0, lerp(far[1], z - 9, k), lerp(13, 1.7, k), lerp(1, 0.55, k)]; }
        N.strip = !N.spins && near > 0.35 ? { k: ease((near - 0.35) / 0.65) * (D.on || D.dir < 0 ? 1 : 0), x: D.lx || 0 } : null; if (P.sill) P.sill(N.sash ? 1 : 0);
        N.lightAt = N.phase === "over" ? cl(P.me.z - ROPE.door, 5, 60) : 5; if (N.hung) K.hooked(); if (M.rides) rides(N);
    };
    if (!skip("over")) {
        P.uRoad = 0; K.cut("strip"); N.log.push("light"); const G = N.mirror = glass(N); W.malka.turn = PI; void K.wait(5).then(() => { if (N.phase === "over") W.malka.f.obj.visible = false; });
        const way = rolls(N, -1, DRIVE.stop[1], DRIVE.stop[0], DRIVE.out, { y0: DRIVE.dry, next: 4.6 }); await K.when(() => P.me.z < -72);
        // in the mirror: a lamp, a door, somebody
        for (const k of ["judge", "feldstein"]) W[k].f.obj.visible = false; const Z = W.zaidy; Z.sits = false; Z.f.pose("stand", 0); Z.look = null; K.inBus(Z, 0.80, 0); P.busLamp.position.z = -1.2; P.busLamp.userData.k = 0; N.sash = false; N.noLulu = true; G.obj.visible = true; K.cut("glance"); await K.wait(0.7); P.busLamp.userData.k = 16; N.M.play("lamp-off", { vol: 0.10 }); await K.wait(3.0); N.log.push("seen"); N.noLulu = false; N.mirror = null; G.obj.visible = false; P.busLamp.userData.k = 2; K.cut("strip");
        await K.when(() => P.me.z < -168); mirelOut(N); K.cut("arrive"); await way; await K.wait(0.5);
    } else { P.at(...DRIVE.stop, 0); D.lx = 0; N.cy = -DRIVE.deep; mirelOut(N); }
    D.on = false; D.v = 0; N.phase = "tower"; const eyes = K.headOf({ f: P.L }), back = P.fromCar(0.35, 0.95, 1.1, new V());
    if (!skip("tower")) {
        M.look = eyes; K.cut("arrive"); void K.walkTo(M, [{ x: -1.0, z: -199.3, y: 0 }, { x: -0.74, z: -196.55, y: 0, h: 1.05 }], 1.0); await K.when(() => !M.path.length && M.turn === undefined, 9);
        N.lookL = K.headOf(M); K.cut("asks"); await K.wait(0.9); M.look = back; await K.wait(1.5); M.look = eyes; await K.wait(0.5); await K.says("justyou", M); await K.wait(0.4); K.cut("lulu6"); await K.wait(0.3); await talk.say("justme"); await K.wait(0.4); K.cut("asks"); await K.says("askednotto", M); await K.wait(0.5); K.cut("lulu6"); await talk.say("iknowasked"); await K.wait(0.6);
        // the car, in front of her door, with its lights on. For a while
        K.put(M, -0.95, -197.55, 1.0); M.look = P.fromCar(0.3, 0.6, -2.3, new V()); K.cut("lamps6"); await K.wait(3.4); await K.says("thestove", M); M.look = null; void K.walkTo(M, [{ x: -0.95, z: -199.6, y: 0 }, { x: -0.95, z: -201.7, y: 0.12 }], 1.2); await K.when(() => !M.path.length, 5); N.log.push("in"); M.f.obj.visible = false; N.lookL = null;
        N.noLulu = true; K.cut("aloft"); N.M.to("kettle", 0.30, { tc: 0.05 }); await K.wait(1.6); N.M.to("kettle", 0, { tc: 0.03 }); N.M.play("kettle-off", { vol: 0.30 }); await K.wait(1.9); N.M.play("stove", { vol: 0.3 }); await K.wait(0.5); N.M.play("motor-catch", { vol: 0.7 }); await K.wait(0.6); N.spins = 0.01; N.log.push("turns"); await K.wait(3.0); N.noLulu = false;
        K.put(M, -0.95, -201.2, 0, 0.12); K.lit(M); void K.walkTo(M, [{ x: -0.9, z: -199.9, y: 0 }, { x: 0.40, z: -198.45, y: 0, h: 0.12 }], 0.95); K.cut("hooks"); await K.when(() => M.z > -198.95, 8); K.cut("hangs"); await K.when(() => !M.path.length && M.turn === undefined, 5); await K.wait(0.4); M.look = N.lamp.position; void K.wait(1.35).then(() => N.M.play("hook", { vol: 0.5 })); await K.hang(M); M.look = null; await K.wait(0.8); N.hung = true;
    } else { N.spins = 1; N.hung = true; }
    // home: in the front, both of them; a ring of water, no more
    P.door(0); N.opens = false; N.phase = "home"; M.f.obj.visible = true; M.carry = null; M.f.hand2 = null; K.sits(M); M.rides = true; M.look = null; D.dir = 1; D.turn = 0; D.x1 = 0; D.lx = 0; D.v = 1.5; W.zaidy.f.obj.visible = false;
    if (!skip("home")) {
        P.at(0.2, -189, PI); N.M.play("door-shut", { vol: 0.7 }); K.cut("pair"); N.log.push("home"); void rolls(N, 1, 400, 0, DRIVE.home, { lamp: true, next: 4.4 }); await K.wait(4.2); K.cut("drop"); await K.when(() => P.me.z > -142, 24);
        P.at(P.me.x, -128, PI); D.top = 8; D.wave = null; P.wave(1, 1, 0); K.cut("crawl"); await K.wait(4.6); D.top = DRIVE.home;
    }
    // the bus, all lit up; and out of one window two arms
    D.lx = 0; P.level(0.09); P.busLamp.userData.k = 6; N.sash = true; row(N); P.busLamp.position.z = 0.35; { const b = W.bubbe; K.inBus(b, 0.78, 1.35); b.h = PI / 2 + ROPE.bus[2]; b.sits = false; b.y = 0.40; b.carry = () => waving(N, b); b.f.pose("arms", 0); b.look = eyes; b.f.feel("moved"); }
    P.at(0, -36, PI); D.v = DRIVE.home; K.cut("near6"); const way = rolls(N, 1, DRIVE.bus[1], DRIVE.bus[0], DRIVE.home + 0.6, { lamp: true, next: 1.2 }); await K.when(() => P.me.z > -15.5 || D.done); N.log.push("arms"); K.cut("arms6"); await K.wait(0.25); await K.says("somebodywent", W.bubbe); await K.wait(0.5); if (!D.done) K.cut("pair"); await way; D.on = false; await K.wait(0.6);
    M.look = K.headOf(W.bubbe); K.cut("dry6"); await K.wait(1.1); await K.says("everybodydry", M); await K.wait(1.6);
    // nobody answers. The lamp goes out again; one sees only their feet
    W.bubbe.carry = null; W.bubbe.f.hand = W.bubbe.f.hand2 = null; const r = row(N); P.busLamp.userData.k = 0; N.M.play("lamp-off", { vol: 0.35 }); K.cut("feet6"); N.log.push("feet"); drips(N, r); await K.wait(5.0); N.drip = null;
    // the cake, out through the window, onto her lap
    const L = W.leibish; L.sits = false; L.f.pose("stand", 0); K.inBus(L, 0.84, 1.35); W.bubbe.f.obj.visible = false; L.h = PI / 2 + ROPE.bus[2]; L.look = K.headOf(M); M.look = L.box.position; P.busLamp.userData.k = 0.5; L.f.obj.visible = true; L.box.visible = true; hands(N, L, M); K.cut("cake6"); await K.when(() => N.given > 1, 6); await K.wait(0.7); M.look = null; K.cut("pair"); await K.wait(1.6);
    await K.timer(); await K.wait(1.0); await fade(1, 1.6); N.log.push("over"); N.over = true; if (N.empty) N.empty();
}
/** The door's open, and she's in it, with her coat on. */
function mirelOut(N) { const M = N.who.mirel; K.put(M, -0.98, -201.25, 0, 0.12); M.f.soaked(false); M.f.pose("stand", 0); N.opens = true; N.open = 1; M.look = K.headOf({ f: N.P.L }); }
/** In the front, wherever the car goes. */
const _l = new V(), _q = new THREE.Quaternion();
export function rides(N) { const M = N.who.mirel, C = N.P.car; N.P.L.obj.updateWorldMatrix(true, false); _l.setFromMatrixPosition(N.P.L.obj.matrixWorld); C.worldToLocal(_l); _l.x = -_l.x; _l.y += 0.15; C.localToWorld(_l); Object.assign(M, { x: _l.x, y: _l.y + N.P.deep, z: _l.z, h: C.rotation.y }); }
/** They sit in a row; through the door one sees no more of them than their feet. */
function row(N) { N.P.busLamp.position.z = -1.6; const W = N.who, r = ROPE.bus[2], at = ["bathrobe", "zaidy", "fraidy", "leibish"]; W.leibish.carry = null; W.leibish.box.visible = false; W.leibish.f.hand2 = null; W.leibish.f.wear({ box: false }); at.forEach((k, i) => { const p = W[k]; K.inBus(p, -0.42, -0.60 + i * 0.44); p.h = PI / 2 + r; p.f.pose("sit", 0); p.sits = true; p.look = null; p.f.soaked(k === "fraidy" ? 1 : 0.3); }); K.inBus(W.bubbe, 0.60, 1.35); return W.fraidy; }
/** One pair is dripping. (It's too dark in there to tell whose) */
function drips(N, p) { const g = new THREE.SphereGeometry(0.007, 8, 6), m = new THREE.MeshBasicMaterial({ color: "#9fb2c4" }), o = new THREE.Mesh(g, m); o.scale.y = 1.5; N.P.scene.add(o); N.P.set.own(g, m); let t = 0, n = 0; const toe = i => { p.f.obj.updateWorldMatrix(true, true); return _a.setFromMatrixPosition((i % 2 ? p.f.B.footL : p.f.B.footR).matrixWorld); }; N.drip = dt => { t += dt; const T = 0.85, q = toe(n), fl = N.P.DOOR.floor - N.P.deep, y0 = Math.max(q.y - 0.05, fl + 0.05), y = y0 - Math.max(0, t - 0.35) ** 2 * 4.9; o.visible = y > fl; o.position.set(q.x + 0.07, Math.max(fl, y), q.z); if (t > T) { t = 0; n++; N.M.play("drip", { vol: 0.5, take: 1 + n % 6 }); } }; }
/** The box goes from his hands into hers, and down on her lap. */
function hands(N, L, M) { const t0 = N.t, box = L.box, a = new V(), b = new V(); L.carry = () => { const t = N.t - t0, k = ease((t - 0.8) / 1.5), d = ease((t - 2.4) / 0.9); N.given = t > 3.4 ? 2 : k; N.P.fromBus(1.24, 0, (N.P.DOOR.z[0] + N.P.DOOR.z[1]) / 2 + 1.30, a); a.y = 1.20; const s = Math.sin(M.h), c = Math.cos(M.h), at = (x, y, z) => b.set(M.x + c * x + s * z, y, M.z - s * x + c * z); at(-0.40, 1.10, 0.12); const hi = a.clone().lerp(b, k); at(0, M.y - N.P.deep + 0.62, 0.34); box.position.lerpVectors(hi, b, d); box.rotation.y = lerp(L.h, M.h, k); box.visible = true; const e = 1 - ease((t - 2.2) / 0.5), g = ease((t - 0.3) / 0.8), q = box.position; if (e > 0.01) L.f.hand2 = { x: q.x - 0.02, y: q.y + 0.03, z: q.z - 0.15, w: e, left: false, g: 0.2 }; else L.f.hand2 = null; if (e > 0.01) L.f.hand = { x: q.x - 0.02, y: q.y + 0.03, z: q.z + 0.15, w: e, left: true, g: 0.2 }; else L.f.hand = null; M.f.hand = { x: q.x + c * 0.15, y: q.y + 0.03, z: q.z - s * 0.15, w: g, left: true, g: 0.2 }; M.f.hand2 = { x: q.x - c * 0.15, y: q.y + 0.03, z: q.z + s * 0.15, w: g, left: false, g: 0.2 }; }; }
/** Her two arms, out of the window. */
export function waving(N, p) { const s = Math.sin(p.h), c = Math.cos(p.h), y = p.y - N.P.deep, w = Math.sin(N.t * 7.5) * 0.09; p.f.hand = { x: p.x + s * 0.68 + c * 0.25, y: y + 1.13 + w, z: p.z + c * 0.68 - s * 0.25, w: 1, left: true, g: 0.05 }; p.f.hand2 = { x: p.x + s * 0.68 - c * 0.25, y: y + 1.13 - w, z: p.z + c * 0.68 + s * 0.25, w: 1, left: false, g: 0.05 }; }
