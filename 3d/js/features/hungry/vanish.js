// features/hungry/vanish.js — 🕳️ "THANK YOU FOR COMING. YOU ARE EXCUSED." Nobody goes the same way twice, nobody is hurt, and nobody says where to.
// Each way: async (V) => …, V = { rt, B, T, q (who), at { x, z, ry }, seated, film, wait, tw, say, shot }. When it's over they are gone from the room.
import * as THREE from "three";
import { tween } from "../../core/tween.js";
import { tone, noise } from "../interiors/fx.js";
import { SFX } from "../broadway/sound.js";
import { snd } from "../ruckus/sound.js";
import { Bag } from "../broadway/kit.js";
import { RM, RUG, HEAD, seatOf } from "./room.js";
import { send } from "./people.js";

const SILVER = { color: "#E3E8EC", metalness: 0.75, roughness: 0.22 }, gold = "#C9A24A";
const mesh = (V, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(V.T.own(geo), m); o.position.set(x, y, z); return o; };
const mat = (V, o) => V.T.own(new THREE.MeshStandardMaterial(o));
/** The chair they sit on goes with them: { x, y, z, rx }. */
const both = (V, o) => { const p = V.q.p.obj.position; if (o.x != null) p.x = o.x; if (o.z != null) p.z = o.z; p.y = (o.y || 0) + (V.seated ? 0.03 : 0); if (V.seated) V.T.chair(V.q.cid, { x: p.x, y: o.y || 0, z: p.z, rx: o.rx || 0 }); };
/** Their chair slides back from the table, by itself. */
async function back(V, d = 0.55) { if (!V.seated) return; const x0 = V.at.x, s = V.q.cid === "lulu" ? 0 : Math.sign(x0), k = { v: 0 }; noise(0.6, 0.12, 420); tone(180, 0.5, "sawtooth", 0.03, 140); V.tw(k, { v: 1 }, 0.7, "inOut", () => both(V, { x: x0 + s * d * k.v, z: V.at.z })); await V.wait(0.8); V.at.x = x0 + s * d; }
const gone = V => { V.q.p.obj.visible = false; V.q.p.obj.position.set(0, 0, -40); V.q.collide = false; V.q.p.obj.rotation.set(0, 0, 0); };
/** NO EMPTY CHAIR stays at the table (docs/next/DARK.md, the lines): it sinks into the floor after them, and the table closes up. */
const chairGone = async V => { if (!V.seated) return; const k = { y: 0 }; tone(130, 0.6, "sawtooth", 0.025, 70); V.tw(k, { y: -1.45 }, 0.6, "in", () => V.T.chair(V.q.cid, { x: V.at.x, z: V.at.z, y: k.y })); await V.wait(0.65); V.T.chair(V.q.cid, { s: 0 }); };

/** Out of the chair, away from the table. */
async function up(V) { if (!V.seated) return; await back(V, 0.7); V.seated = false; V.q.pose = {}; V.q.stunt = true; V.q.p.obj.position.y = 0; V.seated = true; await chairGone(V); V.seated = false; }
/** They walk there by themselves, round the table. */
async function walkTo(V, x, z) { await up(V); const o = V.q.p.obj.position, side = o.x < 0 ? -2.7 : 2.7, P = []; if (V.cam) { const d = Math.hypot(x - o.x, z - o.z); if (d > 3) { o.x = x + (o.x - x) / d * 2.4; o.z = z + (o.z - z) / d * 2.4; } }          // (the picture is already where they're going: nobody watches a wall)
     if (o.z > -0.5) P.push([side, o.z], [side, -0.9]); P.push([x, z]); await send(V.B, V.q, P, 2.6); V.q.stunt = true; V.at.x = x; V.at.z = z; }
/** …and into the wall there (s: which wall). */
async function walkIn(V, x, z, s) { const c0 = V.cam; if (!c0) V.cam = tall => ({ eye: [x - s * 4.0, 2.4, z - 3.0], look: [x, 1.1, z], fov: tall ? 62 : 48 }); await walkTo(V, x - s * 0.9, z); V.q.p.act("look"); if (V.line) V.say(V.line, 1.5); await V.wait(1.0); await send(V.B, V.q, [[x + s * 0.7, z]], 1.5); gone(V); }
/** Something flat against a side wall, facing the room: draw(bag, width, height) stands on the floor. */
function panel(V, x, z, s, draw) { const b = new Bag(); draw(b, 1.05, 2.15); const m = b.mesh(V.T.own), g = new THREE.Group(); g.add(m); g.position.set(x, 0, z); g.rotation.y = -s * Math.PI / 2; V.rt.add(g); return g; }

export const WAYS = {
    // ── 🍽️ served: a silver dome comes down over them, waits, goes up again. No chair, either. On the floor there's a mint. ──
    async dome(V) {
        await back(V, 0.75); const g = new THREE.Group(), m = mat(V, Object.assign({ side: THREE.DoubleSide }, SILVER)); g.add(mesh(V, new THREE.SphereGeometry(0.92, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), m)); g.children[0].scale.y = 1.95; g.add(mesh(V, new THREE.TorusGeometry(0.93, 0.045, 8, 28), mat(V, { color: gold, metalness: 0.7, roughness: 0.3 }), 0, 0.02, 0)); g.children[1].rotation.x = Math.PI / 2; g.add(mesh(V, new THREE.SphereGeometry(0.11, 12, 9), mat(V, { color: gold, metalness: 0.7, roughness: 0.3 }), 0, 1.88, 0));
        g.position.set(V.at.x, RM.H + 0.4, V.at.z); V.rt.add(g); V.q.p.lookAt && V.q.p.act("look"); tone(1400, 1.0, "sine", 0.035, 500); V.tw(g.position, { y: 0 }, 1.0, "in"); await V.wait(1.0); tone(740, 1.8, "triangle", 0.16, 735); tone(1108, 1.3, "sine", 0.09, 1100); noise(0.12, 0.2, 2400); gone(V); await V.wait(1.5);
        for (const w of [0, 0.35]) tone(1480, 0.5, "sine", 0.05, 1470, w); await V.wait(0.7); if (V.seated) { V.T.chair(V.q.cid, { s: 0 }); const n = new Bag(); n.slab("#FFFFFF", 0, 0.02, 0, 0.26, 0.012, 0.26, 0, 0.5).cyl("#B9F0D0", 0, 0.04, 0, 0.04, 0.022, { seg: 14 }); const mint = n.mesh(V.T.own); mint.position.set(V.at.x, 0, V.at.z); V.rt.add(mint); V.B.trash.push(mint); }
        V.tw(g.position, { y: RM.H + 0.6 }, 1.3, "inOut"); tone(500, 1.1, "sine", 0.03, 1300); await V.wait(1.5); g.removeFromParent();
    },
    // ── 🍬 one lump: a pair of silver sugar tongs comes out of the ceiling. ──
    async tongs(V) {
        await back(V, 0.5); const g = new THREE.Group(), m = mat(V, SILVER), arms = [-1, 1].map(s => { const a = new THREE.Group(), b = new Bag(); b.slab("#E3E8EC", s * 0.1, -1.9, 0, 0.09, 3.9, 0.2).slab("#E3E8EC", s * 0.3, -3.95, 0, 0.44, 0.09, 0.2, 0, 0, s * -0.5); for (let k = -1; k <= 1; k++) b.slab("#E3E8EC", s * 0.42, -4.22, k * 0.15, 0.06, 0.46, 0.06, 0, 0, s * 0.34); const o = b.mesh(V.T.own, V.T.own(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.75, roughness: 0.22 }))); a.add(o); a.userData.s = s; g.add(a); return a; }); g.add(mesh(V, new THREE.CylinderGeometry(0.16, 0.16, 0.34, 14), m, 0, 0.02, 0)); g.rotation.y = Math.abs(V.at.ry) > 1 ? Math.PI / 2 : 0;
        const open = v => { for (const a of arms) a.rotation.z = a.userData.s * v; }; open(0.26); g.position.set(V.at.x, RM.H + 4.6, V.at.z); V.rt.add(g); V.T.shadeAt && V.T.shadeAt(); tone(300, 1.4, "sawtooth", 0.02, 220); V.q.p.act("look");
        V.tw(g.position, { y: 5.28 }, 1.5, "inOut"); await V.wait(1.6); const k = { v: 0.26 }; V.tw(k, { v: 0.045 }, 0.35, "in", () => open(k.v)); await V.wait(0.36); SFX.squeak(); snd("clang"); V.q.pose = { air: 1 }; const y0 = g.position.y; V.q.stunt = true; await V.wait(0.5);
        if (V.line) V.say(V.line, 2.4); const u = { v: 0 }; V.tw(u, { v: 1 }, 2.6, "in", () => { g.position.y = y0 + u.v * 6.4; const o = V.q.p.obj; o.position.y = u.v * 6.4 + 0.05; o.rotation.z = Math.sin(u.v * 26) * 0.08; }); V.lift = true; tone(220, 2.4, "triangle", 0.05, 660); await V.wait(2.7); gone(V); tone(150, 0.2, "square", 0.05, 90); await V.wait(0.5); g.removeFromParent(); await chairGone(V);
    },
    // ── 🧶 two waiters roll them up in the carpet and carry it off. ──
    async carpet(V) {
        const { T, q, B, rt } = V, R = T.rug, w = B.waiters, o = q.p.obj;
        if (V.seated) {          // (they are carried to it, chair and all; if they're asleep they never know)
            const cx = o.position.x; for (const [i, a] of w.entries()) { a.p.obj.position.set(-6.9, 0, -3.2 + i * 0.8); a.p.obj.visible = true; }
            const lane = Math.sign(cx) * 2.6; await Promise.all(w.map((a, i) => send(B, a, [[lane, -0.4], [lane, V.at.z + (i ? 0.62 : -0.62)]], 3.6))); if (rt.disposed) return; await back(V, 0.7);
            const k = { x: V.at.x, z: V.at.z, y: 0 }; q.stunt = false; tone(200, 0.2, "triangle", 0.06, 260); V.tw(k, { y: 0.28 }, 0.4, "out", () => both(V, k)); await V.wait(0.45); V.follow = q; const carry = () => { both(V, k); w.forEach((a, i) => { const p = a.p.obj; p.position.set(k.x + (i ? -0.05 : 0.05), 0, k.z + (i ? 0.62 : -0.62)); }); };
            const legs = [[lane, k.z, 0.5], [lane, -1.6, Math.max(1.6, k.z / 2.6)], [0, RUG.z, 2.4]]; for (const [x, z, s] of legs) { const h = Math.atan2(x - k.x, z - k.z); for (const a of w) { a.stunt = true; a.p.obj.rotation.y = h; a.p.over = { walk: 1.8 }; } V.walk = w; V.tw(k, { x, z }, s, "linear", carry); await V.wait(s + 0.02); } V.walk = null; V.tw(k, { y: 0 }, 0.3, "in", () => both(V, k)); await V.wait(0.5); V.at = { x: k.x, z: k.z, ry: o.rotation.y }; T.chair(q.cid, { x: k.x, z: k.z });
        } else { for (const [i, a] of w.entries()) { a.p.obj.position.set(-6.9, 0, -9 + i * 0.8); a.p.obj.visible = true; } await Promise.all([send(B, q, [[RUG.x, RUG.z]], 1.3)].concat(w.map((a, i) => send(B, a, [[RUG.x - RUG.w / 2 - 0.35, RUG.z + (i ? 0.8 : -0.8)]], 3.2)))); }
        // he lies down (or is laid down), and they start at one end
        V.seated = false; V.q.stunt = true; q.pose = {}; o.rotation.set(0, 0, 0); T.chair(q.cid, { s: 0 }); await V.lay(); const flat = R.children[0], roll = mesh(V, new THREE.CylinderGeometry(1, 1, RUG.d, 20), mat(V, { color: "#7A1D3B", roughness: 0.9 })); roll.rotation.x = Math.PI / 2; const caps = [-1, 1].map(s => { const c = mesh(V, new THREE.CylinderGeometry(1.002, 1.002, 0.05, 20), mat(V, { color: gold, roughness: 0.6 }), 0, s * RUG.d / 2, 0); roll.add(c); return c; }); void caps; const G = new THREE.Group(); G.add(roll); rt.add(G);
        const feet = new Bag(); for (const s of [-1, 1]) feet.slab("#2A1A20", s * 0.1, 0, 0, 0.12, 0.24, 0.12).ball("#2A1A20", s * 0.1, 0.12, -0.04, 0.075, { sy: 1.4, seg: 8 }); const F = feet.mesh(V.T.own); F.visible = false; G.add(F);
        w.forEach((a, i) => { a.stunt = true; a.p.obj.position.set(RUG.x - RUG.w / 2 - 0.45, 0, RUG.z + (i ? 0.85 : -0.85)); a.p.obj.rotation.y = Math.PI / 2; }); const u = { v: 0 }; noise(1.8, 0.1, 500); V.walk = w;
        V.tw(u, { v: 1 }, 1.9, "inOut", () => { const r = 0.09 + 0.23 * Math.sqrt(u.v), x = RUG.x - RUG.w / 2 + RUG.w * u.v; roll.scale.set(r, 1, r); G.position.set(x, r, RUG.z); roll.rotation.y = 0; flat.scale.x = Math.max(0.001, 1 - u.v); flat.position.x = RUG.w / 2 * u.v; for (const a of w) a.p.obj.position.x = x - 0.5; if (u.v > 0.52 && o.visible) { o.visible = false; F.visible = true; } }); await V.wait(2.0); V.walk = null; F.position.set(0, 0.02, -RUG.d / 2 - 0.1); F.rotation.x = 0; F.rotation.z = 0; snd("fwump"); if (V.line) V.say(V.line, 2.2, G); await V.wait(0.8);
        // off through the service door, feet first
        flat.visible = false; const c = { x: G.position.x, y: G.position.y, z: RUG.z, a: 0 }, set = () => { G.position.set(c.x, c.y, c.z); G.rotation.y = c.a; w.forEach((a, i) => { const s = i ? 1.2 : -1.2; a.p.obj.position.set(c.x + Math.sin(c.a) * s, 0, c.z + Math.cos(c.a) * s); a.p.obj.rotation.y = Math.PI + c.a; }); }; for (const a of w) a.arms = 1; V.tw(c, { y: 1.02 }, 0.5, "out", set); await V.wait(0.55); V.walk = w; V.follow = null; V.tw(c, { a: Math.PI / 2 }, 1.1, "inOut", set); await V.wait(1.1); V.tw(c, { x: -10.6, z: -9.4 }, 3.4, "in", set); await V.wait(3.3); V.walk = null; for (const a of w) { a.arms = 0; a.p.obj.visible = false; } G.removeFromParent(); gone(V); T.rugGone = true;
    },
    // ── 🪤 the floor opens, takes the chair along, and shuts as if nothing had been there. ──
    async trap(V) {
        await back(V, 0.6); const x = V.at.x, z = V.at.z, hole = mesh(V, new THREE.PlaneGeometry(1.15, 1.15), V.T.own(new THREE.MeshBasicMaterial({ color: "#060308" })), x, 0.012, z); hole.rotation.x = -Math.PI / 2; const flap = [-1, 1].map(s => { const g = new THREE.Group(), b = new Bag(); b.box("#5A4232", s > 0 ? -0.58 : 0, s > 0 ? 0 : 0.58, -0.02, 0.012, -0.58, 0.58); g.add(b.mesh(V.T.own)); g.position.set(x + s * 0.58, 0.018, z); g.userData.s = s; V.rt.add(g); return g; });
        tone(90, 0.12, "square", 0.12); await V.wait(0.55); V.q.p.act("look"); await V.wait(0.6); V.rt.add(hole); SFX.clank(); for (const f of flap) V.tw(f.rotation, { z: f.userData.s * 1.5 }, 0.14, "in"); V.q.stunt = true; const k = { y: 0 }; V.tw(k, { y: -3.2 }, 0.55, "in", () => both(V, { y: k.y, x, z })); snd("whistle", 1.1); if (V.line) V.say(V.line, 1.2); await V.wait(0.6); gone(V); if (V.seated) V.T.chair(V.q.cid, { s: 0 }); await V.wait(1.3);
        for (const f of flap) V.tw(f.rotation, { z: 0 }, 0.2, "out"); hole.removeFromParent(); await V.wait(0.3); snd("knock", 1); await V.wait(0.7); for (const f of flap) f.removeFromParent();
    },
    // ── 💡 the lights go out. When they come back there's a coat stand, wearing the bib. ──
    async lights(V) {
        const T = V.T, k0 = T.k; await V.wait(0.5); tone(70, 0.3, "square", 0.1, 40); T.mood(0); T.dark(true); await V.wait(0.7); if (V.line) V.say(V.line, 1.3); noise(0.25, 0.14, 1800); await V.wait(0.9); tone(330, 0.12, "triangle", 0.06, 220); await V.wait(0.6); const b = new Bag(), o = V.q.p.obj; b.cyl("#4E2F22", 0, 0.9, 0, 0.028, 1.7, { seg: 8 }).cyl("#4E2F22", 0, 0.04, 0, 0.24, 0.05, { seg: 14 }).ball(gold, 0, 1.78, 0, 0.05); for (let i = 0; i < 4; i++) b.slab("#4E2F22", Math.cos(i * 1.57) * 0.12, 1.6, Math.sin(i * 1.57) * 0.12, 0.24, 0.03, 0.03, 0, -i * 1.57, 0.5);
        b.slab("#FFFFFF", 0, 1.22, 0.09, 0.27, 0.3, 0.012, -0.1).slab("#8E2446", 0, 1.095, 0.105, 0.27, 0.025, 0.012, -0.1); const st = b.mesh(T.own); st.position.set(o.position.x, V.seated ? 0 : 0, o.position.z); st.rotation.y = o.rotation.y; if (V.seated) T.chair(V.q.cid, { s: 0 }); gone(V); V.rt.add(st); V.B.trash.push(st); T.dark(false); T.mood(k0); tone(880, 0.05, "square", 0.05); await V.wait(1.4);
        // (nothing stays standing where somebody was: the stand has a look round, and sinks as well)
        V.tw(st.rotation, { y: st.rotation.y + 0.9 }, 0.5, "inOut"); await V.wait(0.6); tone(130, 0.6, "sawtooth", 0.025, 70); V.tw(st.position, { y: -2 }, 0.7, "in"); await V.wait(0.75); st.removeFromParent();
    },
    // ── 🪑 the chair has somewhere to be: it backs out, turns, and drives off through the service door. ──
    async chairOff(V) {
        const sat = V.seated; if (!sat) { V.seated = true; V.q.pose = { sit: true }; V.q.stunt = true; both(V, V.at); tone(300, 0.2, "triangle", 0.08, 200); await V.wait(0.6); } await back(V, 1.1); const k = { x: V.at.x, z: V.at.z, a: V.q.p.obj.rotation.y }, o = V.q.p.obj, put = () => { o.position.set(k.x, 0.03, k.z); o.rotation.y = k.a; V.T.chair(V.q.cid, { x: k.x, z: k.z, ry: k.a }); };
        V.cam = tall => ({ eye: [k.x + 3.4, 2.9, k.z - 2.6], look: [k.x, 0.9, k.z], fov: tall ? 62 : 50 }); const hum = async s => { for (let i = 0; i < s * 5; i++) { tone(74 + (i % 2) * 6, 0.2, "sawtooth", 0.035, 80); await V.wait(0.2); } }; const go = async (x, z, s) => { V.tw(k, { a: Math.atan2(x - k.x, z - k.z) }, 0.4, "inOut", put); await V.wait(0.42); V.tw(k, { x, z }, s, "inOut", put); await hum(s); };
        const lane = V.at.x < 0 ? -2.7 : 2.7; if (k.z > -1) { await go(lane, k.z, 0.5); await go(lane, -1.8, 1.8); if (lane > 0) await go(-2.7, -1.8, 1.2); } if (V.line) V.say(V.line, 2.2); snd("bell"); await go(-6.0, -7.3, 1.8); await go(-6.3, -9.4, 0.9); await go(-9.4, -9.4, 1.2); gone(V); V.T.chair(V.q.cid, { s: 0 }); V.seated = sat;
    },
    // ── 📦 mailed: four sides and a lid, a stamp, and a little pull on the string. ──
    async mail(V) {
        await up(V); const { x, z } = V.at, g = new THREE.Group(), wood = "#C49A6C", side = (px, pz, ry) => { const b = new Bag(); b.box(wood, -0.55, 0.55, 0, 2.0, -0.03, 0.03).box("#A87E50", -0.55, 0.55, 0.25, 0.37, 0.03, 0.05).box("#A87E50", -0.55, 0.55, 1.6, 1.72, 0.03, 0.05); const h = new THREE.Group(); h.add(b.mesh(V.T.own)); h.position.set(px, 0, pz); h.rotation.set(Math.PI / 2, ry, 0, "YXZ"); g.add(h); return h; }, S = [side(0, 0.55, 0), side(0.55, 0, Math.PI / 2), side(-0.55, 0, -Math.PI / 2), side(0, -0.55, Math.PI)]; g.position.set(x, 0, z); V.rt.add(g);
        for (const h of S) { V.tw(h.rotation, { x: 0 }, 0.28, "in"); await V.wait(0.34); snd("thud"); } if (V.line) V.say(V.line, 2.0, g); const lb = new Bag(); lb.box(wood, -0.6, 0.6, 2.0, 2.06, -0.6, 0.6).box("#E53935", 0.1, 0.42, 2.06, 2.07, 0.05, 0.4).box("#FFFFFF", 0.14, 0.38, 2.07, 2.075, 0.09, 0.36); const lid = lb.mesh(V.T.own); lid.position.y = 2.4; g.add(lid); V.tw(lid.position, { y: 0 }, 0.6, "in"); await V.wait(0.65); snd("knock", 1); gone(V); await V.wait(0.7);
        V.cam = tall => ({ eye: [g.position.x + 2.6, 2.7, g.position.z - 3.8], look: [g.position.x, 1.0, g.position.z], fov: tall ? 62 : 50 }); tone(140, 1.6, "sawtooth", 0.03, 120); if (z > -1) { V.tw(g.position, { z: -1.9 }, 1.5, "inOut"); await V.wait(1.5); } V.tw(g.position, { x: -10, z: -9.4 }, 2.4, "in"); await V.wait(2.4); g.removeFromParent();
    },
    // ── 🕰️ the clock that stopped has room in it. It strikes one. ──
    async clock(V) {
        const D = panel(V, -6.88, -5.0, -1, (b, w) => b.box("#0A0508", -0.38, 0.38, 0.06, 1.95, 0, 0.02)), L = panel(V, -6.85, -5.0, -1, b => b.box("#4E2F22", -0.38, 0.38, 0.06, 1.95, 0, 0.05).box("#C9A24A", -0.24, 0.24, 0.5, 1.6, 0.05, 0.06).box("#1E1218", -0.2, 0.2, 0.55, 1.55, 0.06, 0.07)), z0 = L.position.z; V.cam = tall => ({ eye: [-3.1, 2.1, -7.7], look: [-6.7, 1.3, -5.0], fov: tall ? 62 : 48 }); SFX.creak(); V.tw(L.position, { z: z0 + 0.72 }, 0.8, "inOut"); await walkIn(V, -6.65, -5.0, -1); V.tw(L.position, { z: z0 }, 0.5, "in"); await V.wait(0.55); snd("knock", 1); V.done = () => { D.removeFromParent(); L.removeFromParent(); }; for (const w of [0, 0.02]) tone(196, 1.8, "sine", 0.16, 194, w); await V.wait(1.5); V.done();
    },
    // ── 🚪 a door that wasn't there, and isn't there again. ──
    async door(V) {
        const D = panel(V, 7.28, -1.2, 1, (b, w, h) => b.box("#C9A24A", -w / 2 - 0.1, w / 2 + 0.1, 0, h + 0.1, -0.03, 0).box("#0A0508", -w / 2, w / 2, 0, h, 0, 0.02)), L = panel(V, 7.22, -1.2, 1, (b, w, h) => b.box("#7A2E4A", -w / 2, w / 2, 0, h, 0, 0.05).ball("#C9A24A", w / 2 - 0.12, 1.05, 0.08, 0.05)); D.scale.y = L.scale.y = 0.001; V.cam = tall => ({ eye: [3.2, 2.4, -4.6], look: [7.0, 1.1, -1.2], fov: tall ? 62 : 48 }); tone(520, 1.0, "sine", 0.05, 780); V.tw(D.scale, { y: 1 }, 0.8, "out"); V.tw(L.scale, { y: 1 }, 0.8, "out"); await V.wait(1.1); SFX.creak(); V.tw(L.position, { z: -1.2 - 1.0 }, 0.6, "inOut"); await V.wait(0.5);
        await walkIn(V, 7.05, -1.2, 1); V.tw(L.position, { z: -1.2 }, 0.5, "in"); await V.wait(0.55); snd("knock", 1); await V.wait(0.5); V.tw(D.scale, { y: 0.001 }, 0.6, "in"); V.tw(L.scale, { y: 0.001 }, 0.6, "in"); await V.wait(0.8); D.removeFromParent(); L.removeFromParent();
    },
    // ── 🛎️ the dumbwaiter: it's for plates, but it's strong. ──
    async dumb(V) { const D = panel(V, 7.28, -3.4, 1, (b, w, h) => b.box("#C9A24A", -w / 2 - 0.08, w / 2 + 0.08, 0.1, h + 0.08, -0.03, 0).box("#0A0508", -w / 2, w / 2, 0.18, h, 0, 0.02)), S = panel(V, 7.22, -3.4, 1, (b, w, h) => b.box("#8D9AA5", -w / 2, w / 2, 0.18, h, 0, 0.04).box("#C9A24A", -0.2, 0.2, 0.4, 0.46, 0.04, 0.07)); S.position.y = 1.9; V.cam = tall => ({ eye: [3.2, 2.3, -6.4], look: [7.0, 1.1, -3.4], fov: tall ? 62 : 48 }); snd("bell"); await walkIn(V, 7.05, -3.4, 1); V.tw(S.position, { y: 0 }, 0.35, "in"); await V.wait(0.4); SFX.clank(); for (let i = 0; i < 6; i++) { tone(120 + i * 22, 0.14, "square", 0.04); await V.wait(0.17); } snd("bell"); await V.wait(0.6); D.removeFromParent(); S.removeFromParent(); },
    // ── 🖼️ they're asked to stand by a portrait. The portrait turns round. ──
    async paint(V) {
        const P = panel(V, -7.24, -1.4, -1, (b, w, h) => b.box("#C9A24A", -w / 2 - 0.12, w / 2 + 0.12, 0, h + 0.12, -0.03, 0.03).box("#6D8A6A", -w / 2, w / 2, 0.12, h, 0.03, 0.045).ball("#F0C8A0", 0, 1.35, 0.05, 0.2, { sz: 0.12 }).ball("#17131B", -0.07, 1.39, 0.075, 0.024, { sz: 0.4, seg: 8 }).ball("#17131B", 0.07, 1.39, 0.075, 0.024, { sz: 0.4, seg: 8 }).ball("#EDEAE4", -0.055, 1.28, 0.075, 0.06, { sy: 0.45, sz: 0.3, seg: 8 }).ball("#EDEAE4", 0.055, 1.28, 0.075, 0.06, { sy: 0.45, sz: 0.3, seg: 8 }).box("#17131B", -0.16, 0.16, 1.5, 1.78, 0.045, 0.065).box("#17131B", -0.26, 0.26, 1.48, 1.52, 0.045, 0.07).box("#17131B", -0.3, 0.3, 0.12, 1.12, 0.045, 0.06).box("#5D4037", -w / 2, w / 2, 0.12, h, -0.045, -0.03)); V.cam = tall => ({ eye: [-3.0, 2.2, -4.6], look: [-7.0, 1.15, -1.4], fov: tall ? 62 : 48 }); await walkTo(V, -6.8, -1.4); V.q.p.obj.rotation.y = Math.PI / 2; if (V.line) V.say(V.line, 1.6); await V.wait(1.0); const o = V.q.p.obj, k = { a: 0 }, r0 = P.rotation.y; noise(0.9, 0.12, 380);
        V.tw(k, { a: Math.PI }, 1.0, "inOut", () => { P.rotation.y = r0 + k.a; const c = Math.cos(k.a); o.position.set(-7.24 + 0.55 * c, 0, -1.4 - Math.sin(k.a) * 0.55); if (c < 0) o.visible = false; }); await V.wait(1.1); gone(V); snd("knock", 1); await V.wait(1.0); P.removeFromParent();
    },
    // ── 🍲 the lid of the pot under the floor, and a very slow, very warm lake. A gravy boat takes them. ──
    async cholent(V) {
        await up(V); V.cam = tall => ({ eye: [-3.7, 3.0, -0.9], look: [0.2, 0.55, -2.7], fov: tall ? 64 : 50 }); await walkTo(V, 0.2, -2.7); const x = 0.2, z = -2.7, lake = mesh(V, new THREE.CircleGeometry(1.5, 30), mat(V, { color: "#7A4420", roughness: 0.3 }), x, 0.014, z); lake.rotation.x = -Math.PI / 2; lake.scale.setScalar(0.01); V.rt.add(lake); const b = new Bag(); b.geo(new THREE.LatheGeometry([[0, 0], [0.3, 0], [0.5, 0.3], [0.46, 0.3], [0.28, 0.05], [0, 0.05]].map(p => new THREE.Vector2(...p)), 20), "#FDFBF5").ring("#C9A24A", -0.6, 0.25, 0, 0.13, 0.03, { seg: 14 }); const boat = b.mesh(V.T.own); boat.scale.setScalar(0.01); boat.position.set(x, 0.02, z); V.rt.add(boat);
        V.tw(lake.scale, { x: 1, y: 1, z: 1 }, 1.0, "out"); V.tw(boat.scale, { x: 1, y: 1, z: 1 }, 1.0, "out"); for (let i = 0; i < 5; i++) { tone(110 + Math.random() * 60, 0.16, "sine", 0.1, 70); await V.wait(0.22); } if (V.line) V.say(V.line, 2.2); V.q.pose = { sit: true }; const o = V.q.p.obj, k = { a: 0, y: 0 }; V.tw(k, { a: Math.PI * 3 }, 2.6, "inOut", () => { boat.rotation.y = o.rotation.y = k.a; o.position.set(x, 0.02 + k.y, z); boat.position.y = 0.02 + k.y; }); await V.wait(1.5); V.tw(k, { y: -2.2 }, 1.1, "in"); await V.wait(1.2); gone(V); boat.removeFromParent(); tone(90, 0.4, "sine", 0.16, 50); V.tw(lake.scale, { x: 0.01, y: 0.01 }, 0.7, "in"); await V.wait(0.9); lake.removeFromParent();
    },
};

/** They vanish. how: a key of WAYS · seated: at the table · line: their last words. → when the room is quiet again */
export async function vanish(rt, B, q, how, { film, wait, seated = false, line = "", shot = null, fast = false } = {}) {
    const p = q.p.obj.position, V = { rt, B, T: B.T, q, seated, line, film, at: { x: p.x, z: p.z, ry: q.p.obj.rotation.y }, wait, lift: false, walk: null, follow: null };
    V.tw = (o, to, s, ease, fn) => tween(o, to, { dur: fast ? s / 8 : s, ease, onUpdate: fn ? () => { if (!rt.disposed) fn(); } : null }); V.say = (l, s, at) => rt.bubble(l, at || q.p.obj, s, { hold: true });
    V.lay = async () => { const o = q.p.obj, k = { a: 0, y: 0 }; o.position.set(RUG.x + 0.2, 0, RUG.z + 0.75); o.rotation.set(0, Math.PI, 0); V.tw(k, { a: 1 }, 0.7, "in", () => { o.rotation.set(Math.PI / 2 * k.a, Math.PI, 0, "YXZ"); o.position.y = 0.2 * k.a; }); await V.wait(0.8); };
    q.stunt = !seated; q.held = 0; B.van = V;
    if (shot) film.shot(shot, { inS: 0.6 }); else film.shot(frame(V), { inS: 0.7, rate: 2.6 });
    try { await WAYS[how](V); } finally { B.van = null; if (!rt.disposed) { B.Q.delete(q.cid); q.p.obj.visible = false; q.collide = false; B.T.chair(q.cid, { s: 0 }); } }
}
/** The picture of it: them, whole, and what happens to them; from across the table when they sit, from the front when they stand. */
function frame(V) {
    return (rt, tall) => {
        if (V.cam) return V.cam(tall);
        const o = V.q.p.obj, seen = o.visible && o.position.z > -30, x = V.follow || !V.seated && seen ? o.position.x : V.at.x, z = V.follow || !V.seated && seen ? o.position.z : V.at.z, up = V.lift && seen ? Math.min(3.4, o.position.y) : 0; if (V.walk && !seen) { const w = V.walk[0].p.obj.position; return { eye: [Math.max(-2.4, w.x + 3.6), 4.3, RUG.z - 4.6], look: [Math.max(-6.4, w.x), 0.7, w.z], fov: tall ? 66 : 52 }; }
        if (V.follow) return { eye: [x * 0.4 - 3.4 * Math.sign(x || 1), 2.6, z - 4.0], look: [x, 0.8, z], fov: tall ? 66 : 50 };
        if (V.seated) { const s = Math.sign(V.at.x) || 1; return { eye: tall ? [x - s * 4.6, 2.3, z - 2.4] : [x - s * 4.4, 2.05, z - 1.9], look: [x + s * 0.1, 1.35 + up, z], fov: tall ? 64 : 48 }; }
        return { eye: tall ? [x * 0.8 + 0.5, 4.5, z - 3.9] : [x * 0.8 + 1.1, 3.9, z - 3.7], look: [x, 0.85 + up, z], fov: tall ? 58 : 48 };
    };
}
export { HEAD, seatOf };
