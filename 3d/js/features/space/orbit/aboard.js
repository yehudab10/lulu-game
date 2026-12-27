// features/space/orbit/aboard.js: 🛋️ in Far Rockaway: the soft bump, the hatch, Mr. Vayter, and what there is to do there, each once a flight and none of it a must: the telescope that finds a street, the soup that got away,
// the phone, the couch. She floats (float.js); what she can do is where she is.
import * as THREE from "three";
import { ctx, emit } from "../../../core/ctx.js";
import { spawnPerson } from "../../../core/people.js";
import { input, rumble } from "../../../input.js";
import { PAINT, WHO } from "../data.js";
import { Parts } from "../site/parts.js";
import { clamp, door, go, later, lulu, tale, mix, once, one, order, press, say, sm, SHOT, tall, orbit, phases as PH, setHome, setOnward } from "./trip.js";
import { homeNow } from "./home.js"; 
import { L as W } from "./orbit-data.js";
import { stationSteps, parts, HALF, LOCK, R, SPOT, DOCK } from "./station.js";
import { makeScope, HOME_AT } from "./scope.js";
import { Actor } from "./actor.js";
import { Float } from "./float.js";
import { roomMat } from "./room.js";
import { inRoom } from "./cabin.js";
import * as Hum from "../after/sound.js";
import { wire } from "./walk.js";

const V3 = THREE.Vector3, _v = new V3(), _w = new V3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = new V3(), _e = new THREE.Euler(), X0 = 3.45 - DOCK.x, L = W.st;
void inRoom;
later.push((r, slice, step, grow) => build(r, slice, step, grow));
/** Made while she straps in, a piece a frame. */
export async function build(r, slice, step, grow) {
    const t = (ctx.gfx && ctx.gfx.tier) || "medium", geo = {}; await slice(); geo.inn = await grow("st-in", parts.inside(t)); await slice(); geo.out = await grow("st-out", parts.outside(t)); await slice(); if (r.over) { geo.inn.dispose(); geo.out.dispose(); return; }
    const made = await grow("st", stationSteps({ tier: t, pane: r.cab.pane, geo })); if (r.over) { made.dispose(); return; } step("st-put", () => { const S = r.stn = made; S.g.visible = false; S.g.userData.warmIn = ctx.scene; ctx.scene.add(S.g); r.trash.push(S); }); await slice(); if (r.over) return; step("vayter", () => { r.V = vayter(r); }); await slice(); if (r.over) return; const sc = await makeScope(slice); if (r.over) { sc.dispose(); return; } r.sc = sc; r.trash.push(sc); await slice(); step("soup", () => { r.soup = soup(r); });
}
function vayter(r) {
    const w = WHO.vayter, p = spawnPerson(w.key, { colors: w.colors }), own = [], U = r.stn.L; p.obj.name = "Space_Vayter"; p.obj.traverse(o => { if (!o.isMesh) return; const f = m => { const q = m.clone(); if (m.onBeforeCompile) q.onBeforeCompile = m.onBeforeCompile; own.push(q); return roomMat(q, U, { id: "her" }); }; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); o.castShadow = o.receiveShadow = false; o.frustumCulled = false; });
    const a = new Actor(p, 5), tag = new THREE.Object3D(); r.stn.inn.add(p.obj); p.obj.add(tag); tag.position.set(0, 1.75, 0); a.set("float", 1, 8); const V = { p, a, tag, c: new V3(0.35, 0.10, 0.35), e: new THREE.Euler(0.15, -1.3, Math.PI * 0.94, "YXZ"), q: new THREE.Quaternion(), to: null, sit: false, t: 0 }; V.q.setFromEuler(V.e); V.want = V.q.clone(); r.trash.push({ dispose() { p.obj.removeFromParent(); if (p.dispose) p.dispose(); own.forEach(x => x.dispose()); } }); return V;
}
/** The pot, its lid, and what comes out: gold drops that are never quite round, two kneidlach. */
function soup(r) {
    const { steel, mustard, ink, tomato } = PAINT, P = new Parts(), g = new THREE.Group(), own = []; P.cyl(0, 0, 0.34, 0, 0.235, 0.225, steel, { n: 26, gloss: 1, open: true }); P.add(new THREE.CircleGeometry(0.225, 26).rotateX(Math.PI / 2), "#7F868C", { y: 0.02 }); P.cyl(0, 0.33, 0.37, 0, 0.245, 0.24, mustard, { n: 26, gloss: 1, open: true }); for (const s of [-1, 1]) P.add(new THREE.TorusGeometry(0.055, 0.014, 6, 12), mustard, { x: s * 0.25, y: 0.24, gloss: 1 }); const K = new Parts(); K.cyl(0, 0, 0.03, 0, 0.245, 0.22, mustard, { n: 26, gloss: 1 }); K.ball(0, 0.06, 0, 0.036, ink, { n: 10 }); void tomato;
    const put = (geo, n) => { const m = new THREE.Mesh(geo, r.stn.mat); own.push(geo); m.name = n; m.frustumCulled = false; return m; }, pot = put(P.build(), "Space_pot"), top = put(K.build(), "Space_potlid"); g.add(pot, top); top.position.y = 0.36; g.position.set(-2.45, -0.86, 0.72); g.rotation.x = -0.62; r.stn.inn.add(g);
    const B = new Parts(); B.add(new THREE.IcosahedronGeometry(1, 3), "#EDB23F", { gloss: 1.5 }); const N = 8, bg = B.build(); own.push(bg); const drops = new THREE.InstancedMesh(bg, r.stn.mat, N); const C = new Parts(); C.add(new THREE.IcosahedronGeometry(1, 3), (x, y, z) => (Math.sin(x * 9 + y * 7) * Math.sin(z * 8 + x * 5) > 0.5 ? "#D9C28E" : "#EFDFB4"), { gloss: 0.1 }); const cg = C.build(); own.push(cg); const balls = new THREE.InstancedMesh(cg, r.stn.mat, 2); for (const m of [drops, balls]) { m.frustumCulled = false; m.visible = false; r.stn.inn.add(m); } drops.name = "Space_soup"; balls.name = "Space_kneidlach";
    r.trash.push({ dispose() { own.forEach(x => x.dispose()); drops.dispose(); balls.dispose(); } }); return { g, top, drops, balls, l: [], on: false, ate: 0, open: 0, topV: 0 };
}
function pour(r) { const S = r.soup, n = r.stn; S.on = true; S.drops.visible = S.balls.visible = true; S.g.updateWorldMatrix(true, false); _v.set(0, 0.4, 0).applyMatrix4(S.g.matrixWorld); n.g.worldToLocal(_v); for (let i = 0; i < 10; i++) { const a = i * 2.4; S.l.push({ p: _v.clone(), v: new V3(0.20 + 0.26 * Math.sin(a), 0.27 + 0.17 * Math.cos(a * 1.7), -0.24 + 0.26 * Math.sin(a * 2.3)), r: i < 8 ? 0.085 + 0.055 * ((i * 0.618) % 1) : 0.15, s: i * 1.9, at: i * 0.16, k: 0, ball: i >= 8 }); } }
const inCan = (p, m, v) => { let hit = false; const d = Math.hypot(p.y, p.z), q = R - 0.12 - m; if (d > q) { const ny = p.y / d, nz = p.z / d; p.y = ny * q; p.z = nz * q; if (v) { const o = v.y * ny + v.z * nz; if (o > 0) { v.y -= ny * o * 1.45; v.z -= nz * o * 1.45; hit = true; } } } const x = HALF - 0.1 - m; if (Math.abs(p.x) > x) { const s = Math.sign(p.x); p.x = s * x; if (v && v.x * s > 0) { v.x *= -0.4; hit = true; } } return hit; };
const seeCan = (p, fix) => { const d = Math.hypot(p.y, p.z), q = R - 0.34; if (fix) { if (d > q) { p.y *= q / d; p.z *= q / d; } p.x = clamp(p.x, -HALF + 0.3, HALF - 0.3); return false; } return d > q || Math.abs(p.x) > HALF - 0.3; };

// ── talk: a line at a time, one after the other ──
export const chat = (r, ...l) => { r.talk = (r.talk || []).concat(l); };
export function talking(r, dt) { r.talkT = Math.max(0, (r.talkT || 0) - dt); if (r.talkT > 0 || !r.talk || !r.talk.length) return; const [who, t, extra] = r.talk.shift(); if (typeof who === "function") { who(); return; } const x = one(t), s = Math.max(1.7, 1.0 + x.length * 0.055); r.talkT = s + 0.25 + (extra || 0); if (who === "L") lulu(r, x, s); else if (who === "V") { r.V.a.talk(Math.min(2.6, 0.4 + x.length * 0.05)); say(r, r.V.tag, x, s, 0.1); } else if (who === "I") { Hum.pop(0.03); say(r, r.phoneTag, x, s, 0.1); } else { Hum.pop(0.03); say(r, r.head, x, s, 0.5); } }
export const quiet = r => !(r.talk && r.talk.length) && !(r.talkT > 0);
/** Mr. Vayter goes where he goes. */
export function host(r, dt, eyeTo) {
    const V = r.V; if (!V) return; V.t += dt; if (V.to) { V.c.lerp(V.to, 1 - Math.exp(-dt * 0.9)); } V.q.slerp(V.want, 1 - Math.exp(-dt * 1.1)); const w = 0.05; _q.setFromEuler(_e.set(w * Math.sin(V.t * 0.41), w * Math.sin(V.t * 0.29), w * Math.sin(V.t * 0.36 + 1))); V.p.obj.quaternion.copy(V.q).multiply(_q); _v.set(0, 1.0, 0).applyQuaternion(V.p.obj.quaternion); V.p.obj.position.copy(V.c).sub(_v); V.p.obj.position.y += 0.03 * Math.sin(V.t * 0.5);
    if (eyeTo) { _w.copy(eyeTo).sub(V.c); _w.applyQuaternion(_q.copy(V.p.obj.quaternion).invert()); const y = clamp(Math.atan2(_w.x, _w.z), -0.9, 0.9), x = clamp(-Math.atan2(_w.y - 0.6, Math.hypot(_w.x, _w.z)), -0.5, 0.5); V.a.look.y += (y - V.a.look.y) * Math.min(1, dt * 2.4); V.a.look.x += (x * 0.8 - V.a.look.x) * Math.min(1, dt * 2.4); } V.a.update(dt, null);
}
const upright = (r, yaw) => { r.V.want.setFromEuler(_e.set(0.1, yaw, 0, "YXZ")); };

// ── coming in ──
/** From inside, the outside isn't there (its shell would stand in the windows). */
function skin(r, cam) { const p = r.stn.g.worldToLocal(_s.copy(cam.position)), q = Math.hypot(p.y, p.z), x = p.x; r.stn.out.visible = !((Math.abs(x) <= HALF && q < R + 0.05) || (x > HALF && x < LOCK.x1 - 0.02 && q < LOCK.r) || (x < -HALF && x > -4.5 && Math.hypot(p.y - DOCK.y, p.z) < 1.0)); }
setOnward(r => { if (!r.stn || !r.V || !r.soup) return false; r.door0 = r.cab.group; r.stn.g.visible = true; r.stn.inn.visible = true; r.stn.out.visible = true; r.stn.shut(0); r.stn.doors(0); r.stn.outer(0); r.out.room.add(r.stn.g); r.stn.g.position.set(3.2, 3.4, -120); r.out.scene.add(r.sc.mesh); r.sun.to = 0.62; r.sun.go = 2; r.skin = cam => skin(r, cam); document.body.classList.remove("sp-bare"); go(r, "dock"); return true; });
PH.dock = (r, dt) => {
    orbit(r, dt); const s = r.t, D = 13, u = clamp(s / D), v = clamp(u / 0.84), k = 1 - Math.pow(1 - v, 2.6), t = tall(), g = r.stn.g; r.floaty += dt; g.position.set(mix(1.4, X0 + 1.7, sm((u - 0.40) / 0.32)) - 1.7 * sm((u - 0.84) / 0.16), 2.3 * (1 - sm(v * 1.1)), -120 * (1 - k) + 0.02 * Math.sin(s)); g.rotation.set(0.16 * (1 - k), -0.42 * (1 - sm(v * 1.05)), 0.10 * (1 - k)); talking(r, dt); r.lens.reach = [0.5, 0.35]; r.lens.hand(dt, 1, 0.3); const f = r.lens.c; void f; const S = SHOT.window(t), b = Math.sin(s * 0.5); if (s < 9.4) r.lens.shot(...S, 0.6); else { r.lens.lead = 0; r.lens.shot([-1.25, 0.42, -0.95], [3.0, -0.52, -0.05], t ? 72 : 60, 0.95); } r.her.obj.position.set(r.gp.x, r.gp.y + 0.03 * b, r.gp.z);
    if (s > 1.2) once(r, "dk0", () => chat(r, ["L", L.see], ["R", L.radio])); r.shake = 0; if (u >= 1) { const e = Math.exp(-(s - D) * 5); r.shake = 0.55 * e; once(r, "bump", () => { Hum.thunk(0.35); Hum.knock(0.12); rumble(0.5, 0.6, 160); r.cab.kugel.v.set(0.2, 0.15, 0.1); g.position.set(X0, 0, 0); g.rotation.set(0, 0, 0); }); g.position.set(X0, 0, 0); g.rotation.set(0, 0, 0); r.cab.swing(sm((s - D - 1.1) / 1.4)); if (s > D + 1.1) once(r, "hiss", () => { Hum.whoosh(0.08, 1.0); Hum.thunk(0.1); }); if (s > D + 2.3) { r.path = track0(r, false); go(r, "through"); } }
};
/** The way between the two (the room's metres, her middle), as a curve. back = from there to here */
function track0(r, back) { const a = new V3(0, 1.0, 0).applyEuler(r.her.obj.rotation).add(r.her.obj.position); if (r.her.obj.parent === r.stn.g) a.add(r.stn.g.position); const P = back ? [a, new V3(X0 - 2.9, -0.55, 0), new V3(4.6, -0.75, 0), new V3(2.7, -0.72, 0), new V3(1.0, -0.20, -0.35), new V3(-0.2, 0.10, -0.55)] : [a, new V3(0.9, -0.10, -1.35), new V3(2.6, -0.72, -0.15), new V3(4.2, -0.75, 0), new V3(X0 - 2.6, -0.45, 0), new V3(X0 - 1.35, 0.0, -0.05)]; return new THREE.CatmullRomCurve3(P, false, "centripetal"); }
/** Along it, head first. */
function fly(r, dt, D) {
    const u = clamp(r.t / D), k = sm(u), p = r.her.obj; if (p.parent !== r.out.room) { r.out.room.updateWorldMatrix(true, true); r.out.room.attach(p); } const c = r.path.getPointAt(clamp(k)), T = r.path.getTangentAt(clamp(k + 0.02)), hz = Math.hypot(T.x, T.z), w = Math.sin(Math.PI * clamp(u * 1.02)), F = r.fl; F.c.copy(c); const yaw = Math.atan2(T.x, T.z), d = Math.atan2(Math.sin(yaw - F.yaw), Math.cos(yaw - F.yaw)); F.yaw += d * Math.min(1, dt * 2.6); F.pitch += (Math.min(0.9, 0.15 + (Math.atan2(hz, T.y) * 0.95 - 0.15) * Math.min(1, w * 1.6)) - F.pitch) * Math.min(1, dt * 2.4); F.roll += (-d * 0.4 - F.roll) * Math.min(1, dt * 2); F.t += dt; F.put(p); r.act.set(w > 0.45 ? "fly" : "float", 1, 7);
    const b = r.path.getPointAt(clamp(k - 0.24 * Math.min(1, u * 5))), q = r.path.getPointAt(clamp(k + 0.10)), t = tall(); r.lens.in(r.out.room); r.lens.hand(dt); const y = r.phase === "through" ? sm((u - 0.30) / 0.24) : 1; const wide = sm((b.x - 4.9) / 0.9), up = 0.30 + 0.42 * wide; r.lens.shot([mix(-1.25, b.x, y), mix(0.42, b.y + up, y), mix(-0.95, b.z + 0.42 * wide, y)], [mix(3.0, q.x, y), mix(-0.52, q.y + 0.02, y), mix(-0.05, q.z, y)], t ? 74 : 62, mix(1.2, 2.3, y)); return u >= 1;
}
const newFloat = r => { const e = r.her.obj.rotation; const F = new Float(new V3(), { push: 1.7, drag: 0.55, top: 1.7, kick: 1.0, dist: 2.35, rest: -0.24, over: -0.14, side: 0.34, keep: inCan, see: seeCan, thud: k => { Hum.thunk(0.05 + 0.08 * k); rumble(0.12 * k, 0.2 * k, 60); } }); F.yaw = e.y; F.pitch = e.x; F.roll = e.z; return F; };
PH.through = (r, dt) => {
    orbit(r, dt); r.floaty += dt; talking(r, dt); if (!r.fl) { r.fl = newFloat(r); Hum.whoosh(0.03, 1.4); } r.at = r.lens.c.x > 3.7 ? "room" : r.at; const done = fly(r, dt, 7.5); host(r, dt, _w.copy(r.fl.c).sub(r.stn.g.position)); if (r.t > 3.4) once(r, "air", () => chat(r, ["V", L.air], ["L", L.hi], ["V", L.hi2])); if (r.t > 6.4) { upright(r, -1.35); } if (done) arrive(r);
};
function arrive(r) { const F = r.fl, g = r.stn.g, p = r.her.obj; r.at = "room"; g.attach(p); p.rotation.reorder("YXZ"); F.c.sub(g.position); F.yaw = p.rotation.y; F.cy = -Math.PI / 2 + 0.25; F.cp = -0.24; F.v.set(0.25, 0.02, 0); F.idle = 0; r.shutK = 0; r.phoneTag = new THREE.Object3D(); r.phoneTag.position.set(SPOT.phone[0], 0.72, -1.75); r.stn.inn.add(r.phoneTag); r.roomT = 0; chat(r, ...(r.role === "stow" ? [["V", L.head0], ["L", L.head1], ["V", L.head2]] : []), ["V", L.soup0], ["L", L.soup1], ["V", L.soup2]); r.saw.push("station"); wire(r); go(r, "room"); }

// ── the room ──
const SP = { scope: { label: () => L.sScope, once: true, go: r => { r.lens.troll = 0; go(r, "scope"); } }, phone: { label: r => (r.ring ? L.sPhone : ""), go: r => { r.ring = false; go(r, "ima"); } }, soup: { label: r => (r.soup.on ? "" : L.sSoup), go: r => { r.soup.open = 0.001; r.soup.look = 4.2; r.V.to = new V3(-2.75, 0.25, -0.95); Hum.thunk(0.12); Hum.pop(0.08); chat(r, ["V", L.noLid], ["L", L.oops]); } }, sit: { label: () => L.sSit, go: r => go(r, "sit") }, lock: { label: r => (r.did.lock ? "" : L.sLock), go: r => (r.toWalk ? r.toWalk(r) : 0) } };
/** Steps of the room that go on whatever she does. */
export function life(r, dt) {
    orbit(r, dt); r.floaty += dt; r.roomT = (r.roomT || 0) + dt; talking(r, dt); r.stn.glow[1] = 1.6; const S = r.soup, F = r.fl; if (r.shutK != null && r.shutK < 1) { r.shutK = Math.min(1, r.shutK + dt / 1.6); r.stn.shut(sm(r.shutK)); if (r.shutK >= 1) { r.cab.group.visible = false; r.open = false; Hum.thunk(0.12); } }
    host(r, dt, r.phase === "sit" ? null : F.c); if (S.open) { S.open += dt; const q = clamp(S.open / 7); S.top.position.set(0.5 * q, 0.36 + 0.9 * q + 0.03 * Math.sin(S.open), 0.2 * q); S.top.rotation.set(S.open * 0.5, 0, S.open * 0.33); if (S.open > 0.35 && !S.on) pour(r); } if (S.on) drops(r, dt);
    r.glowT = (r.glowT || 0) + dt; r.stn.glow[0] = r.ring ? (Math.sin(r.glowT * 14) > 0 ? 2.4 : 0.3) : 0.25; if (r.ring && (r.bellT = (r.bellT || 0) - dt) < 0) { r.bellT = 3.0; Hum.bell(0.05); } if (!r.did.ima && !r.ring && r.phase === "room" && quiet(r) && r.roomT > (r.did.scope || r.did.soup ? 16 : 45)) { r.ring = true; r.bellT = 0; chat(r, ["V", L.phone]); }
}
function drops(r, dt) {
    const S = r.soup, F = r.fl; _w.set(0, 0.55, 0.12).applyEuler(r.her.obj.rotation).add(F.c); let left = 0; S.l.forEach((d, i) => { if (d.gone) return; if (d.at > 0) { d.at -= dt; left++; _m.makeScale(0, 0, 0); (d.ball ? S.balls : S.drops).setMatrixAt(d.ball ? i - 8 : i, _m); return; } left++; d.k = Math.min(1, d.k + dt * 1.6); d.v.multiplyScalar(Math.exp(-dt * 0.16)); const near = d.p.distanceTo(_w); if (near < 0.95 && r.phase === "room") d.v.addScaledVector(_v.copy(_w).sub(d.p).normalize(), dt * 0.9); d.p.addScaledVector(d.v, dt); inCan(d.p, d.r + 0.05, d.v); const w = 0.17 * (d.ball ? 0.1 : 1), t = r.secs, q = d.r * d.k; _s.set(q * (1 + w * Math.sin(t * 2.1 + d.s)), q * (1 + w * Math.sin(t * 2.6 + d.s + 2)), q * (1 + w * Math.sin(t * 1.8 + d.s + 4))); _q.setFromEuler(_e.set(t * 0.3 + d.s, t * 0.22, 0)); _m.compose(d.p, _q, _s);
        if (near < 0.24 + d.r && r.phase === "room") { d.gone = true; _m.makeScale(0, 0, 0); S.ate++; Hum.slurp(); rumble(0.1, 0.25, 60); r.act.talk(0.7); if (S.ate === 1) chat(r, ["L", L.slurp]); if (S.ate === 3) chat(r, ["V", L.spoon]); if (d.ball) chat(r, ["L", L.kneidel]); } (d.ball ? S.balls : S.drops).setMatrixAt(d.ball ? i - 8 : i, _m); }); S.drops.instanceMatrix.needsUpdate = S.balls.instanceMatrix.needsUpdate = true;
    if (!left && !r.did.soup) { r.did.soup = 1; r.saw.push("soup"); S.drops.visible = S.balls.visible = false; chat(r, ["V", L.salt], ["L", L.salt2]); }
}
PH.room = (r, dt, P) => {
    life(r, dt); const F = r.fl, t = tall(); let best = null, bd = 1.15; for (const k in SP) { if (r.did[k] && SP[k].once) continue; const x = SP[k].label(r); if (!x) continue; const d = F.c.distanceTo(_v.fromArray(SPOT[k])); if (d < bd) { bd = d; best = [k, x]; } } press(r, best ? best[1] : r.roomT < 26 && r.roomT > 3 ? L.push : ""); door(r, W.home); document.body.classList.add("sp-steer");
    const hit = P.interact; if (hit && best) { press(r, ""); document.body.classList.remove("sp-steer"); r.did[best[0]] = r.did[best[0]] || (SP[best[0]].once ? 1 : 0); SP[best[0]].go(r); return; } if (hit && !F.kick) { Hum.whoosh(0.03, 0.4); rumble(0.08, 0.15, 60); }
    if (r.soup.look > 0) { r.soup.look -= dt; const p = r.soup.g.position; F.idle = 0; if (Math.hypot(P.moveX || input.moveX || 0, P.moveY || input.moveY || 0) > 0.3) r.soup.look = 0; F.v.addScaledVector(_v.set(-1.62, -0.38, 0.30).sub(F.c), dt * 1.6); _v.copy(p).sub(F.c); const cy = Math.atan2(-_v.x, -_v.z); F.cy += Math.atan2(Math.sin(cy - F.cy + 0.62), Math.cos(cy - F.cy + 0.62)) * Math.min(1, dt * 2.6); F.cp += (-0.22 - F.cp) * Math.min(1, dt * 2); }      // (she backs off a little and looks at what she did)
    F.look(dt); F.step(dt, P.moveX || input.moveX || 0, P.moveY || input.moveY || 0, hit); F.put(r.her.obj); const s = F.s; r.act.set(s > 0.75 ? "fly" : "float", 1, 6); r.act.look.y += (0 - r.act.look.y) * dt; const [a, b] = F.eye(t); r.lens.in(r.stn.g); r.lens.reach = [0, 0]; r.lens.hand(dt); r.lens.lead = 0; r.lens.shot(a, b, t ? 72 : 62, 3.4);
    if (r.roomT > 14 && quiet(r)) once(r, "tour", () => { const q = tale("vayter"); chat(r, ["V", L.tour]); if (q) chat(r, ["V", q]); }); if (r.roomT > 90 && quiet(r) && !r.did.sit) once(r, "sitme", () => chat(r, ["V", L.sitme]));
};
/** Somewhere to be for a thing: she floats there and stays. */
const stay = (r, dt, p, yaw, pitch, pose) => { const F = r.fl; F.hold = F.hold || { p: new V3(...p), yaw, pitch, k: 2.2 }; F.hold.p.set(...p); F.hold.yaw = yaw; F.hold.pitch = pitch; F.step(dt, 0, 0); F.put(r.her.obj); r.act.set(pose, 1, 7); };
export const release = r => { r.fl.hold = null; r.fl.v.set(0, 0, 0); r.fl.idle = 0; };

// ── 🔭 ──
PH.scope = (r, dt, P) => {
    life(r, dt); const t = tall(), s = r.t, U = r.sc.U; stay(r, dt, [1.92, -0.42, -0.42], Math.PI + 0.25, 0.35, "look"); r.lens.in(r.stn.g); r.lens.shot(s < 1.1 ? [2.35, 0.25, 0.35] : [1.765, -0.075, -0.845], s < 1.1 ? [1.6, -0.35, -1.3] : [1.735, -0.143, -0.96], s < 1.1 ? 60 : 42, s < 1.1 ? 2.4 : 3.2); if (s > 0.6) once(r, "sc0", () => chat(r, ["V", L.fish])); U.uT.value = r.secs % 600; U.uA.value = ctx.camera.aspect;
    const open = !r.scEnd && s > 2.7; U.uK.value += ((open ? 1 : 0) - U.uK.value) * Math.min(1, dt * (open ? 2.6 : 4.5)); r.sc.mesh.visible = U.uK.value > 0.004; if (!open && !r.scEnd) { press(r, ""); door(r, ""); return; }
    if (!r.scEnd) {
        document.body.classList.add("sp-steer"); const pv = r.pan || (r.pan = new V3(0, 0, 0)), z = U.uZoom.value, mx = (P.moveX || input.moveX || 0) + clamp(-(input.lookDX || 0) * 6, -1.5, 1.5) + (input.lookX || 0), my = (P.moveY || input.moveY || 0) + clamp(-(input.lookDY || 0) * 6, -1.5, 1.5) + (input.lookY || 0); pv.x += (mx * 0.20 - pv.x) * Math.min(1, dt * 3); pv.y += (my * 0.20 - pv.y) * Math.min(1, dt * 3); const pn = U.uPan.value; if (!r.foundT) { pn.x = clamp(pn.x + pv.x * dt, 0.06, 0.94); pn.y = clamp(pn.y + pv.y * dt, 0.06, 0.94); } U.uFocus.value += (Math.min(1, pv.length() * 3) - U.uFocus.value) * Math.min(1, dt * 4); const d = Math.hypot(pn.x - HOME_AT[0], pn.y - HOME_AT[1]); void z;
        if (!r.foundT) { press(r, d < 0.05 ? L.sThere : ""); door(r, L.sEye); if (s > 13) once(r, "sc1", () => chat(r, ["V", L.cheek])); if (s > 30) once(r, "sc2", () => chat(r, ["V", L.cheek2])); if (d < 0.035) { r.nearT = (r.nearT || 0) + dt; } else r.nearT = 0; if ((d < 0.05 && P.interact) || r.nearT > 1.4) { r.foundT = 0.01; Hum.ding(0.09); rumble(0.2, 0.3, 90); press(r, ""); } if (r.leave || P.back) { r.leave = false; P.back = false; r.scEnd = 1; } }
        else { r.foundT += dt; door(r, ""); const k = sm(r.foundT / 3.2); pn.x += (HOME_AT[0] - pn.x) * Math.min(1, dt * 2.4); pn.y += (HOME_AT[1] - pn.y) * Math.min(1, dt * 2.4); U.uZoom.value = mix(0.15, 0.012, k); U.uFound.value = sm((r.foundT - 1.5) / 1.6); if (r.foundT > 2.6) once(r, "sc3", () => { r.saw.push("midwood"); chat(r, ["L", L.there], ["V", L.there2], ["L", L.there3]); }); if (r.foundT > 9 && (quiet(r) || r.foundT > 16)) r.scEnd = 1; }
    } else { document.body.classList.remove("sp-steer"); press(r, ""); door(r, ""); if (U.uK.value < 0.02) { r.sc.mesh.visible = false; r.scEnd = 0; r.foundT = 0; U.uZoom.value = 0.15; U.uFound.value = 0; U.uPan.value.set(0.62, 0.40); release(r); r.fl.v.set(0.1, 0, 0.35); go(r, "room"); } }
};
// ── ☎️ ──
PH.ima = (r, dt) => { life(r, dt); const t = tall(), s = r.t; r.did.ima = 1; press(r, ""); stay(r, dt, [-1.62, 0.02, -0.88], Math.PI * 1.12, 0.10, "float"); r.act.add.UpperArmR = [-1.15, -0.25]; r.act.add.ForeArmR = [-1.25, 0.1]; r.lens.in(r.stn.g); r.lens.shot([-0.22, 0.66, t ? -1.12 : -1.0], [-1.72, 0.44, -1.06], t ? 66 : 54, 1.5); if (s > 0.9) once(r, "im", () => { Hum.buckle(0.4); chat(r, ...L.ima.map(([w, x]) => [w, x])); r.saw.push("ima"); }); door(r, ""); if (s > 2 && quiet(r)) { r.act.add = {}; Hum.buckle(0.3); release(r); go(r, "room"); } };
// ── 🛋️ nothing at all ──
PH.sit = (r, dt, P) => {
    life(r, dt); const t = tall(), s = r.t, F = r.fl; F.hold = F.hold || { p: new V3(), k: 1.7 }; F.hold.p.set(0.66, -0.47, 1.30); F.hold.yaw = Math.PI; F.hold.pitch = 0; F.step(dt, 0, 0); F.put(r.her.obj); r.act.set(s > 1.6 ? "seat" : "float", 0.35, 7); r.act.look.x = 0.02; const V = r.V; V.to = _w.set(-0.40, -0.47, 1.30).clone(); V.want.setFromEuler(_e.set(0, Math.PI, 0, "YXZ")); V.a.set(s > 2 ? "seat" : "float", 0.35, 7); V.a.look.x *= 1 - dt; V.a.look.y *= 1 - dt; const k = sm((s - 3) / 22); r.lens.in(r.stn.g); r.lens.reach = [0.5, 0.35]; r.lens.hand(dt, 1, 0.1); r.lens.lead = 0.3; if (s < 11) r.lens.shot([mix(-0.75, -0.35, k), 0.30, t ? -1.35 : -0.75], [0.13, 0.02, 1.35], t ? 58 : 50, 1.1); else r.lens.shot([t ? 0.88 : 0.13, t ? 0.60 : 0.66, t ? 1.94 : 1.86], [t ? 0.02 : 0.14, t ? -0.50 : -0.55, -2.1], t ? 74 : 62, 0.55);
    r.vayter = Math.round((r.sat = (r.sat || 0) + dt)); document.body.classList.toggle("sp-bare", s > 2.5 && s < 14); door(r, s > 14 ? W.home : ""); if (s > 3) Hum.music(true, r.secs, 1); if (s > 34) once(r, "sat", () => { chat(r, ["V", L.sat]); r.saw.push("vayter"); }); if (s > 46) once(r, "sat2", () => chat(r, ["L", L.sat2])); press(r, s > 14 ? L.sUp : ""); const mv = Math.hypot(P.moveX || input.moveX || 0, P.moveY || input.moveY || 0); if (s > 3 && (P.interact || mv > 0.6)) { getUp(r); go(r, "room"); }
};
function getUp(r) { const V = r.V, F = r.fl; document.body.classList.remove("sp-bare"); Hum.music(false); if (r.t > 12) r.did.sit = 1; V.to = new V3(0.2, 0.05, 0.75); V.a.set("float", 1, 7); upright(r, -0.6); release(r); F.v.set(0.1, 0.25, -0.6); F.cy = 0; F.cp = -0.28; r.lens.lead = 0; }

// ── going ──
export function leave(r) { r.leaving = true; r.talk = []; press(r, ""); door(r, ""); document.body.classList.remove("sp-steer", "sp-bare"); r.sc.mesh.visible = false; if (r.fl.hold) release(r); r.act.add = {}; Hum.music(false); r.open = true; r.cab.group.visible = true; r.cab.swing(1); chat(r, ["V", r.did.soup || r.soup.on ? L.byePot : L.bye], ["L", L.bye2]); r.path = null; go(r, "leave"); }
/** Go home. false = not from here, but as soon as this is over. */
setHome(r => {
    if (r.leaving || r.re) return true; const p = r.phase; if (["walk", "reel", "comein"].includes(p)) { r.reelIn(r, true); return true; } if (p === "room" || p === "sit") { if (p === "sit") getUp(r); leave(r); return true; } if (["hush", "window"].includes(p) || !r.stn || !r.stn.g.visible) { homeNow(r); return true; } return false;
});
PH.leave = (r, dt) => {
    orbit(r, dt); talking(r, dt); r.floaty += dt; r.stn.shut(1 - sm(r.t / 1.2)); const F = r.fl; host(r, dt, r.at === "room" ? _w.copy(F.c) : null); if (r.t < 1.3) { F.look(dt, 0); F.step(dt, 0, 0); F.put(r.her.obj); r.act.set("float", 1, 6); const [a, b] = F.eye(tall()); r.lens.in(r.stn.g); r.lens.shot(a, b, tall() ? 72 : 62, 3); return; }
    if (!r.path) { r.out.room.attach(r.her.obj); r.her.obj.rotation.reorder("YXZ"); r.path = track0(r, true); r.t1 = r.t; } const was = r.t; r.t -= r.t1; const done = fly(r, dt, 8); r.t = was; r.at = r.lens.c.x < 4.6 ? null : r.at; if (done || r.lens.c.x < 2.4) { r.sw = Math.min(1, (r.sw || 0) + dt / 1.2); r.cab.swing(1 - sm(r.sw)); if (r.sw >= 1) once(r, "shut2", () => { Hum.thunk(0.3); rumble(0.3, 0.4, 100); }); }
    if (done && r.sw >= 1) { const c = r.cab.group; c.attach(r.her.obj); r.her.obj.rotation.reorder("YXZ"); r.at = null; r.away = r.stn.g; r.awayT = 0; r.slide = slide; r.lens.in(c); homeNow(r); }
};
/** It lets go and slides off while she straps in. */
export function slide(r, dt) { if (!r.away) return; r.awayT += dt; const t = r.awayT; if (t < 0.6) return; once(r, "undock", () => { r.stn.inn.visible = false; Hum.thunk(0.25); rumble(0.3, 0.3, 90); }); const u = t - 0.6; r.away.position.x = X0 + 0.10 * u * u; r.away.position.y = 0.02 * u * u; r.away.rotation.z = 0.004 * u * u; if (u > 16) { r.away.visible = false; r.away = null; } }
void order; void emit;
