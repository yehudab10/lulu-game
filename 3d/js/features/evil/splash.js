// features/evil/splash.js — 🎈 THE DELIVERY (Neutral Balloons' work): a crate to one house, a crate to the other, along the sidewalk between them, while both sides are at it. A shadow on the
// ground says where the next one lands; she leans out of the way (◂ ▸). It always arrives. She doesn't always arrive dry. It is water, and everybody in it is a grown-up.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import * as H from "../../hud.js";
import { input } from "../../input.js";
import { Kit } from "../decor/props.js";
import { tone } from "../interiors/fx.js";
import { toLocal } from "../town/plan.js";
import { BALLOONS, RUN } from "./balloons.js";
import { pin, unpin } from "./dig.js";
import { S, inTown, onFoot, herPos, herSay, holy, save, pick, log } from "./state.js";

export const B = { set: null, sc: null, loading: false, force: {} }, TUNE_ = { speed: 1.75, flight: 1.15, every: 0.95, hit: 0.52, side: 1.0, lean: 2.6 };
const FR = () => ctx.evil.debug.front, RE = () => ctx.realestate;
/** The sidewalk in front of a house and its neighbor: { x0, z0, ux, uz, nx, nz, len } | null */
export function route(id = S.task && S.task.home) { const r = id && RE() ? RE().home(id) : null; if (!r || !r.ap || !S.task) return null; const s = S.task.s || 1; return { x0: r.ap.x + r.nx * 2.4, z0: r.ap.z + r.nz * 2.4, ux: r.ux * s, uz: r.uz * s, nx: r.nx, nz: r.nz, len: S.task.len }; }
export function ready() {
    const f = FR().frontOf("balloons"), at = f && f.door ? f.door : herPos(); if (!at || !RE()) return;
    // (two houses in one row, a hedge's width apart: a straight piece of sidewalk)
    const L = RE().homes().filter(r => r.ap && !r.family && !RE().owns(r.id)).map(r => [Math.hypot(r.ap.x - at.x, r.ap.z - at.z), r]).filter(q => q[0] > 25).sort((a, b) => a[0] - b[0]).slice(0, 60), from = Math.floor(Math.random() * 14); let got = null;
    for (let i = 0; i < L.length && !got; i++) { const r = L[(i + from) % L.length][1]; for (const [, q] of L) { if (q === r || q.nx * r.nx + q.nz * r.nz < 0.98) continue; const a = (q.ap.x - r.ap.x) * r.ux + (q.ap.z - r.ap.z) * r.uz, b = (q.ap.x - r.ap.x) * r.nx + (q.ap.z - r.ap.z) * r.nz; if (Math.abs(b) < 0.8 && Math.abs(a) > 11 && Math.abs(a) < 21) { got = { r, a }; break; } } }
    if (!got && L.length) got = { r: L[0][1], a: 12 }; if (!got) return;
    const l = toLocal(got.r.ap.x, got.r.ap.z, {}); S.task = { id: "balloons", home: got.r.id, s: Math.sign(got.a), len: +Math.abs(got.a).toFixed(1) }; pin(l.x, l.z, "🎈", "Two houses and a hedge", "bring both crates"); save(); log("ready", { id: "balloons" });
}
const at = (p, s, l) => ({ x: p.x0 + p.ux * s + p.nx * l, z: p.z0 + p.uz * s + p.nz * l });
const crate = () => { const k = new Kit(); k.box(0.62, 0.05, 0.42, "#A1784F", 0, 0, 0); for (const s of [-1, 1]) { k.box(0.62, 0.22, 0.03, "#B98B5A", 0, 0.11, s * 0.2); k.box(0.03, 0.22, 0.42, "#B98B5A", s * 0.3, 0.11, 0); } ["#EF5350", "#42A5F5", "#FFCA28", "#66BB6A", "#AB47BC", "#EF5350"].forEach((c, i) => k.ball(0.11, c, -0.18 + (i % 3) * 0.18, 0.24, i > 2 ? 0.09 : -0.09, { sy: 1.1 }, 10)); return k.build("Crate", { shadow: true }); };
const kill = o => { o.removeFromParent(); o.traverse(m => { if (m.isMesh && m.userData.ownGeometry) m.geometry.dispose(); }); };
function drop(Q) { if (!Q) return; for (const p of Q.who) p.obj.removeFromParent(); kill(Q.g); Q.shadowG.dispose(); Q.shadowM.dispose(); Q.ballG.dispose(); for (const m of Q.ballM) m.dispose(); }
/** The two of them, each on their side, already shouting. */
async function stage() {
    const T = S.task, p = T && T.id === "balloons" && inTown() && onFoot() && !holy() ? route() : null, me = herPos(), d = p && me ? Math.hypot(me.x - p.x0, me.z - p.z0) : 1e9; if (B.sc) return;
    if (d > 85) { if (B.set) { drop(B.set); B.set = null; } return; } if (B.set || d > 65 || B.loading) return;
    B.loading = true; try { await ensureModels(["npcMan", "npcWoman"]); } catch (e) { B.loading = false; return; } B.loading = false; if (!S.task || S.task.id !== "balloons" || B.set || B.sc) return; const q = route(); if (!q) return;
    const g = new THREE.Group(), k = new Kit(); g.name = "EvilHedge"; ctx.scene.add(g); const a = at(q, 0, -1.5), c = crate(), c2 = crate(); c.position.set(a.x, 0.05, a.z); g.add(c); const a2 = at(q, 0.75, -1.6); c2.position.set(a2.x, 0.05, a2.z); g.add(c2);
    const who = [0, 1].map(i => { const v = BALLOONS.visitors[i], p1 = spawnPerson(v.key, { colors: v.colors }), w = at(q, q.len * (i ? 0.62 : 0.34), i ? 2.35 : -2.5); p1.obj.position.set(w.x, 0.03, w.z); p1.obj.rotation.y = Math.atan2(i ? -q.nx : q.nx, i ? -q.nz : q.nz); p1.obj.name = "Feud" + i; ctx.scene.add(p1.obj); return p1; });
    B.set = { p: q, g, who, crates: [c, c2], shadowG: new THREE.CircleGeometry(0.42, 22).rotateX(-Math.PI / 2), shadowM: new THREE.MeshBasicMaterial({ color: "#0D47A1", transparent: true, opacity: 0.45, depthWrite: false }), ballG: new THREE.SphereGeometry(0.17, 12, 9), ballM: ["#EF5350", "#42A5F5", "#FFCA28", "#66BB6A"].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.25 })), t: 0 };
}
hook("prerender", dt => { const Q = B.set; if (!Q) return; dt = dt || 0.016; Q.t += dt; Q.who.forEach((w, i) => w.update(dt, { walk: 0, wave: !B.sc && Math.sin(Q.t * 1.3 + i * 2) > 0.2 })); if (!B.sc && !ctx.dialogOpen && (Q.say = (Q.say || 1) - dt) <= 0) { Q.say = 5; const me = herPos(); if (me && Math.hypot(me.x - Q.p.x0, me.z - Q.p.z0) < 22) { Q.k = (Q.k | 0) + 1; ctx.foot.say(Q.who[Q.k % 2].obj, pick(RUN.from), 2.2, { own: true }); } } });
export function start() {
    const Q = B.set; if (!Q || B.sc || !onFoot()) return false; const p = Q.p, sc = B.sc = { leg: 0, s: 0.6, l: 0, t: 0, next: 1.4, air: [], wet: 0, stun: 0, drops: [], over: 0, wait: 0 }, up = new THREE.Vector3(), aim = new THREE.Vector3(), held = crate(); ctx.scene.add(held);
    for (const c of Q.crates) c.visible = false; if (ctx.cam.blend) ctx.cam.blend(0.6); const lulu = ctx.foot.person; if (lulu && lulu.act) lulu.act("thanks", 90);
    const close = why => { for (const a of sc.air) { a.o.removeFromParent(); a.sh.removeFromParent(); } for (const d of sc.drops) d.o.removeFromParent(); kill(held); drop(Q); B.set = null; B.sc = null; H.prompt(""); if (lulu) lulu.action = null; log("splash", { why, wet: sc.wet }); };
    const ok = ctx.foot.script({
        update(dt, P, F) {
            sc.t += dt; const d = sc.leg ? -1 : 1, fx = p.ux * d, fz = p.uz * d, rx = -fz, rz = fx, k = rx * p.nx + rz * p.nz > 0 ? 1 : -1;      // (right on the screen, in the sidewalk's own terms)
            const mx = B.force.stick ? B.force.stick(sc, k) : input.moveX || 0; sc.stun -= dt; const go = !sc.over && sc.wait <= 0;
            if (go) { sc.l = Math.max(-TUNE_.side, Math.min(TUNE_.side, sc.l + mx * k * TUNE_.lean * dt)); sc.s += d * TUNE_.speed * (sc.stun > 0 ? 0.35 : 1) * dt; if ((sc.next -= dt) <= 0) { sc.next = TUNE_.every * (0.75 + Math.random() * 0.5); lob(); } }
            else sc.wait -= dt;
            if (go && (sc.leg ? sc.s <= 0.4 : sc.s >= p.len - 0.4)) { if (sc.leg) { sc.over = 0.001; herSay(pick(RUN.done), 3); held.visible = false; tone(523, 0.12, "triangle", 0.1); tone(784, 0.25, "triangle", 0.1, 0, 0.12); } else { sc.leg = 1; sc.wait = 1.3; ctx.foot.say(ctx.foot.obj, pick(RUN.half), 2.4, { own: true }); tone(523, 0.12, "triangle", 0.1); } }
            const q = at(p, sc.s, sc.l); F.pos.x = q.x; F.pos.z = q.z; F.vel.set(0, 0, 0); const yaw = Math.atan2(fx, fz); if (F.lulu) { F.lulu.obj.position.set(q.x, 0.03, q.z); F.lulu.obj.rotation.y = yaw; F.lulu.update(dt, { walk: go ? TUNE_.speed : 0 }); }
            held.position.set(q.x + fx * 0.42, 0.98 + (go ? Math.abs(Math.sin(sc.t * 6)) * 0.02 : 0), q.z + fz * 0.42); held.rotation.y = yaw;
            for (const a of sc.air) { a.k += dt / TUNE_.flight; const e = Math.min(1, a.k); a.o.position.set(a.x0 + (a.x - a.x0) * e, 1.5 + (0.2 - 1.5) * e + Math.sin(e * Math.PI) * 2.3, a.z0 + (a.z - a.z0) * e); a.o.scale.set(1, 1.15 + Math.sin(a.k * 30) * 0.08, 1); a.sh.scale.setScalar(0.35 + 0.8 * e); if (e >= 1) { a.done = true; a.o.removeFromParent(); a.sh.removeFromParent(); burst(a.x, a.z); tone(700, 0.12, "sawtooth", 0.06, 160); tone(210, 0.18, "sine", 0.1, 90); if (!sc.over && Math.hypot(a.x - q.x, a.z - q.z) < TUNE_.hit) { sc.wet++; sc.stun = 0.7; if (lulu && lulu.act) lulu.act("flinch"); ctx.foot.say(ctx.foot.obj, pick(RUN.hit), 1.8, { own: true }); setTimeout(() => { if (B.sc === sc && lulu && lulu.act) lulu.act("thanks", 90); }, 700); } } }
            sc.air = sc.air.filter(a => !a.done);
            for (const b of sc.drops) { b.t += dt; b.vy -= 9 * dt; b.o.position.x += b.vx * dt; b.o.position.z += b.vz * dt; b.o.position.y = Math.max(0.05, b.o.position.y + b.vy * dt); if (b.t > 0.55) b.o.removeFromParent(); } sc.drops = sc.drops.filter(b => b.t <= 0.55);
            H.prompt(sc.over || sc.t > 7 ? "" : RUN.hint);
            if (sc.over && (sc.over += dt) > 1.7) { done(); return false; }
            return true;
        },
        // (behind her shoulder, high enough to see where the shadows are)
        //  (…and when she turns back it goes round her, on the street's side, never through her)
        camera(dt) { const tall = ctx.camera.aspect < 1, b = tall ? 5.0 : 4.3, q = at(p, sc.s, sc.l * 0.5); sc.ang = (sc.ang || 0) + ((sc.leg ? Math.PI : 0) - (sc.ang || 0)) * Math.min(1, dt * 3.2); const c = Math.cos(sc.ang), s = Math.sin(sc.ang), dx = p.ux * c - p.nx * s, dz = p.uz * c - p.nz * s; up.set(q.x - dx * b, tall ? 3.6 : 3.0, q.z - dz * b); aim.set(q.x + dx * 1.9, 0.55, q.z + dz * 1.9); ctx.cam.cinematic(up, aim, dt, sc.wait > -0.8 && sc.leg ? 9 : 3.4, tall ? 58 : 52, { see: aim }); return true; },
        abort() { close("abort"); },
    });
    function lob() {
        const i = Math.random() < 0.5 ? 0 : 1, w = Q.who[i], d = sc.leg ? -1 : 1, s = Math.max(0, Math.min(p.len, sc.s + d * TUNE_.speed * TUNE_.flight + (Math.random() - 0.5) * 0.7)), l = Math.random() < 0.62 ? sc.l + (Math.random() - 0.5) * 0.3 : (Math.random() * 2 - 1) * TUNE_.side, t = at(p, s, l), o = new THREE.Mesh(Q.ballG, Q.ballM[Math.floor(Math.random() * 4)]), sh = new THREE.Mesh(Q.shadowG, Q.shadowM); sh.position.set(t.x, 0.07, t.z); o.castShadow = false; ctx.scene.add(o, sh); if (w.act) w.act("toss");
        w.obj.rotation.y = Math.atan2(t.x - w.obj.position.x, t.z - w.obj.position.z); sc.air.push({ o, sh, x: t.x, z: t.z, x0: w.obj.position.x, z0: w.obj.position.z, k: 0, l, s }); if (Math.random() < 0.3) ctx.foot.say(w.obj, pick(RUN.from), 1.6, { own: true });
    }
    function burst(x, z) { for (let i = 0; i < 7; i++) { const o = new THREE.Mesh(Q.ballG, Q.ballM[1]); o.scale.setScalar(0.22 + Math.random() * 0.2); o.position.set(x, 0.2, z); const a = i * 0.9; sc.drops.push({ o, t: 0, vx: Math.cos(a) * 1.7, vz: Math.sin(a) * 1.7, vy: 2 + Math.random() * 1.5 }); ctx.scene.add(o); } }
    function done() { const wet = sc.wet; S.task = null; unpin(); ctx.evil.debug.worked("balloons", Math.max(-5, 3 - wet)); close("done"); if (wet > 3) herSay("I'm soaked. I sold it to them, I carried it, and they gave it BACK.", 3.4); }
    if (!ok) { kill(held); B.sc = null; } return ok;
}
const spot = { r: 2.6, first: true, short: "GO", pos() { const Q = B.set; return Q && !B.sc && onFoot() ? at(Q.p, 0.3, 0) : null; }, label: () => "🎈 PICK UP BOTH CRATES", act: () => start() };
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });
let t = 0; hook("hud", dt => { if ((t -= dt) > 0) return; t = 0.7; stage().catch(e => console.error("[evil] balloons", e)); });
on("town:leave", () => { if (B.set && !B.sc) { drop(B.set); B.set = null; } });
ctx.evil.debug.scenes.balloons = { ready, start, B, TUNE: TUNE_, spot, route };
