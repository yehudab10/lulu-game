// features/yacht/friends.js — 👯 a friend's ship (golden rule 11; the 🎉 group's own update, no new message, no server change): each player
// who owns one puts ya = [size, name] on it. In Coney Island a friend without a ship sees hers at the berth, walks its decks and its rooms (the
// decks are the same on every ship: decks.js). While she sails, ya carries where the ship is; whoever is on deck then comes along, on the
// couch by the wheel. Strangers see the ship for sale, and people on it at their height.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { input } from "../../input.js";
import { checkText } from "../accounts/rules.js";
import { ORIGIN } from "../coney/layout.js";
import { SHIPS, HELM, Y } from "./decks.js";
import * as SEA from "./sea.js";
import { B, OTHERS, put, refresh } from "./berth.js";
import { S, live, mine } from "./index.js";
import { SL, buildSea, place, wake, floaters } from "./sail.js";

const party = () => !!(ctx.party && ctx.party.active), friends = () => (party() ? ctx.party.members().filter(u => u !== ctx.party.uid) : []);
export const FR = { sent: "", K: null, uid: null, t: 0, on: false, seat: -1 };
const num = v => typeof v === "number" && isFinite(v);
// (her line blinks: the ship sails on for eight seconds. Whoever sat by the wheel was put off it at once, and back on a moment later)
/** A friend's ship, read off her update → { uid, tier, name, at: [x, z, a, v, gate] | null } | null (checked: another player's words and numbers). */
export function shipOfFriend(uid) {
    const p = ctx.party.peer(uid), a = p && p.x && Array.isArray(p.x.ya) ? p.x.ya : null; if (!a || !(ctx.party.fresh(p, 8000) || performance.now() - p.lastRecv < 8000) || !SHIPS[a[0]] || typeof a[1] !== "string") return null; const name = a[1].slice(0, 18);
    return { uid, tier: a[0], name: checkText(name, 18) ? "The Yacht" : name, at: a.length === 7 && a.slice(2).every(num) && Math.abs(a[2]) < 900 && a[3] > 100 && a[3] < 900 ? a.slice(2) : null };
}
OTHERS.push(() => { if (!party() || !live()) return null; for (const u of friends()) { const s = shipOfFriend(u); if (s) return { uid: u, tier: s.tier, name: s.name, paint: "lulu" }; } return null; });
function send() {
    if (!party()) { FR.sent = ""; return; } let v = null; if (live() && mine() && !S.towed) { const K = SL.on && SL.phase !== "dock" && SL.K; v = [S.own, S.name]; if (K) v.push(Math.round(K.x * 10) / 10, Math.round(K.z * 10) / 10, Math.round(K.a * 1000) / 1000, Math.round(K.v * 10) / 10, K.gate); }
    const k = JSON.stringify(v); if (k !== FR.sent) { FR.sent = k; try { ctx.party.setX("ya", v); } catch (e) { /* not connected */ } }
}
/** Where her pet sits while she's on seat id: beside the wheel, at her feet by the couch. */
SL.petBy = id => { const s = spot(id); return s && s.pet; };
/** (reach: they sail off with the ship — past 40 m from the pier the seat stopped counting, and the captain and her pet hung in the air over the berth) */
/** Seats for whoever comes along (1310 …) and for the one at the wheel (1319), wherever the ship is. */
const PLACES = [[28.75, 1.2], [28.75, 2.3], [28.75, 3.3], [29.9, -3.4], [31.0, -3.4]], _v = new THREE.Vector3(), _q = new THREE.Quaternion();
function spot(id) {
    const i = id - 1310; if (!B.ship || i < 0 || i > 9) return null; const w = i === 9, q = w ? [HELM.u - 1.05, 0] : PLACES[i]; if (!q) return null; B.ship.updateWorldMatrix(true, false); _v.set(q[0], Y.fly + (w ? 0.35 : 0.1), q[1]); B.ship.localToWorld(_v); B.ship.getWorldQuaternion(_q); const a = B.ship.rotation.y + Math.PI / 2; const r = { x: _v.x, y: _v.y, z: _v.z, h: a, abs: true, reach: 900 }; _v.set(q[0] + (w ? -0.35 : 1.15), Y.fly, q[1] + (w ? 1.15 : 0)); B.ship.localToWorld(_v); r.pet = { x: _v.x, y: _v.y, z: _v.z, h: a }; return r;
}
on("boot", () => { if (ctx.useit && ctx.useit.spot) ctx.useit.spot(spot); });
on("yacht:cast", () => { if (ctx.foot.pose) ctx.foot.pose(11, { prop: 1319 }); });
on("yacht:trip", () => { if (ctx.foot.pose) ctx.foot.pose(0); });
function along(uid, s) {
    const F = ctx.foot.debug.F, me = F && F.lulu; if (!me || F.phase !== "walk") return; const taken = new Set(friends().map(u => { const p = ctx.party.peer(u); return p && p.x && Array.isArray(p.x.f) ? p.x.f[3] : -1; })); let i = 0; while (i < PLACES.length - 1 && taken.has(1310 + i)) i++; FR.seat = 1310 + i; FR.on = true; let yaw = 0, pitch = 0, c = null, l = null;
    const f = new THREE.Vector3(), k = new THREE.Vector3(); document.body.classList.add("yacht-sail"); ctx.foot.pose(11, { prop: FR.seat });
    const end = () => { if (!FR.on) return; FR.on = false; document.body.classList.remove("yacht-sail"); ctx.foot.pose(0); if (B.root && B.ship) put(30.4, 0.6, HELM.y, Math.PI / 2); };
    const ok = ctx.foot.script({ noPickups: true, footY: HELM.y, pet: () => SL.petBy(FR.seat), abort: () => { FR.on = false; document.body.classList.remove("yacht-sail"); },
        update(dt) { if (!FR.K || !B.ship) { end(); return false; } const p = spot(FR.seat); me.obj.position.set(p.x, p.y, p.z); me.obj.rotation.set(0, p.h, 0); me.update(dt, { sit: true, wave: !!input.interactHeld }); return true; },
        camera(dt) { const cam = ctx.camera, K = FR.K, tall = cam.aspect < 1; if (!K) return false; yaw += (input.lookDX || 0) - (input.lookX || 0) * dt * 1.7; pitch = Math.max(-0.5, Math.min(0.7, pitch + (input.lookDY || 0) - (input.lookY || 0) * dt)); const L = SHIPS[K.tier].L, a = K.a + yaw, p = SEA.at(K, L * 0.34), q = SEA.at(K, L * 0.8), d = L * (tall ? 0.62 : 0.5) + 24; f.set(ORIGIN.x + p.x - Math.cos(a) * d, (L * 0.17 + 13) * (1 + pitch), ORIGIN.z + p.z - Math.sin(a) * d); k.set(ORIGIN.x + q.x, 2, ORIGIN.z + q.z); if (!c) { c = f.clone(); l = k.clone(); } else { c.lerp(f, Math.min(1, dt * 2.4)); l.lerp(k, Math.min(1, dt * 3.4)); } cam.position.copy(c); cam.up.set(0, 1, 0); cam.lookAt(l); const v = tall ? 72 : 56; cam.fov += (v - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); ctx.cam.snap(); return true; } });
    if (!ok) { FR.on = false; document.body.classList.remove("yacht-sail"); }
}
hook("tick", dt => {
    if ((FR.t -= dt) < 0) { FR.t = SL.on ? 0.12 : 0.6; send(); }
    if (!B.root || !B.ship || !B.who || B.who.kind !== "friend") { if (FR.K) stop(); return; }
    const s = shipOfFriend(B.who.uid), a = s && s.at; if (!a) { if (FR.K) stop(); return; }
    if (!FR.K) { const was = ctx.yacht.aboard; buildSea(); SL.g.visible = true; SL.wake.pts.length = 0; SL.M = { x: 178, z: 318, a: 1.2, rock: 0 }; SL.hitBuoys = SL.met = 0; FR.K = Object.assign(SEA.begin(s.tier), { x: a[0], z: a[1], a: a[2] }); FR.uid = s.uid; B.away = "friend"; if (B.plank) B.plank.visible = false; if (was) along(s.uid, s); }
    const K = FR.K, wa = SEA.wrap(a[2] - K.a), k = Math.min(1, dt * 3.2); if (Math.hypot(a[0] - K.x, a[1] - K.z) > 60) { K.x = a[0]; K.z = a[1]; K.a = a[2]; } K.v = a[3]; K.turnRate += (wa * 0.8 - K.turnRate) * k; K.x += Math.cos(K.a) * K.v * dt + (a[0] - K.x) * k; K.z += Math.sin(K.a) * K.v * dt + (a[1] - K.z) * k; K.a = SEA.wrap(K.a + wa * k); K.gate = a[4] | 0; K.t += dt; place(K, K.t); floaters(K, dt, K.t); wake(K, dt, K.t);
});
function stop() { FR.K = null; B.away = null; if (SL.g && !SL.on) SL.g.visible = false; if (B.root) { if (B.plank) B.plank.visible = true; B.key = ""; refresh(); } }
Object.assign(ctx.yacht.debug, { FR, shipOfFriend, spot });
