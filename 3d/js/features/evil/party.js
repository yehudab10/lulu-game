// features/evil/party.js — 🎉 THE LEGGINGS PARTY (Tante's Leggings' work): four aunts on folding chairs, one of them waving; Lulu throws her a pair. ◂ ▸ picks whose lap, ✋ throws;
// a finger simply taps the aunt. Eight pairs. Whoever catches one has a career.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input } from "../../input.js";
import { Kit } from "../decor/props.js";
import { tone } from "../interiors/fx.js";
import { AUNTS, PARTY } from "./aunts.js";
import { pick } from "./state.js";
import { lap } from "./skirt.js";

export const PAIRS = 8, HER = [-1.15, -0.05], SEATS = [[-0.45, -1.95], [0.1, -0.85], [1.05, -0.85], [1.35, -1.95]];
const COLORS = ["#EC407A", "#26C6DA", "#FFCA28", "#AB47BC", "#66BB6A", "#FF7043"], HINT = "Throw to whoever's waving";
const pair = c => { const k = new Kit(); for (const s of [-1, 1]) { k.box(0.13, 0.42, 0.06, c, s * 0.08, -0.14, 0, { rz: s * 0.13 }); k.box(0.12, 0.05, 0.065, "#FFFFFF", s * 0.105, -0.32, 0, { rz: s * 0.13 }); } k.box(0.29, 0.14, 0.07, c, 0, 0.12, 0); return k.build("Leggings"); };
/** → { hits, thrown } | null (she walked out on them) */
export async function party(rt) {
    const g = new THREE.Group(), L = rt.lulu.obj, was = { x: L.position.x, z: L.position.z, ry: L.rotation.y }, hidden = [rt.byId.boss, rt.byId.cust].filter(Boolean).map(p => p.p.obj), chairs = new Kit(); rt.add(g);
    for (const [x, z] of SEATS) { chairs.box(0.44, 0.05, 0.42, "#B0BEC5", x, 0.45, z); chairs.box(0.44, 0.4, 0.04, "#90A4AE", x, 0.72, z - 0.21); for (const a of [-0.18, 0.18]) for (const b of [-0.17, 0.17]) chairs.box(0.03, 0.45, 0.03, "#78909C", x + a, 0.225, z + b); }
    const seats = chairs.build("Chairs", { shadow: true }); g.add(seats); seats.traverse(o => { if (o.isMesh) rt.own(o.geometry); });
    const ring = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.42, 0.035, 6, 28)), rt.own(new THREE.MeshBasicMaterial({ color: "#FFD54F", toneMapped: false }))); ring.rotation.x = -Math.PI / 2; g.add(ring);
    const laps = [], who = PARTY.guests.map((n, i) => { const v = AUNTS.visitors[n], r = rt.person("guest" + i, v.key, { x: SEATS[i][0], z: SEATS[i][1], ry: 0 }, { name: v.name, colors: v.colors, pose: { sit: true }, faceLulu: false, collide: false, y: 0.1 }); laps.push(lap(r.p, v)); return r; });
    for (const o of hidden) o.visible = false; rt.lulu.obj.rotation.y = Math.PI;
    const st = { t: 0, at: 1, want: 0, left: 2.6, n: 0, hits: 0, fly: null, moved: false, over: 0, tapAt: null, quit: false }, from = new THREE.Vector3(), look = new THREE.Vector3(), V = new THREE.Vector3(), fov0 = rt.set.camera.fov, mats = [];
    const next = () => { let w = st.want; while (w === st.want) w = Math.floor(Math.random() * 4); st.want = w; st.left = Math.max(1.5, 2.7 - st.n * 0.12); who.forEach((q, i) => { q.pose = i === w ? { sit: true, cheer: true } : { sit: true }; }); if (Math.random() < 0.6) rt.bubble(pick(PARTY.want), who[w].p.obj, 1.6); };
    rt.camFn = (r, dt) => { const tall = innerWidth < innerHeight, c = r.set.camera, k = 1 - Math.exp(-dt * 5), fov = tall ? 66 : 44; from.set(tall ? 0.25 : 0.5, tall ? 2.8 : 2.45, tall ? 2.85 : 2.6); look.set(tall ? 0.2 : 0.25, 0.72, -1.05); c.position.lerp(from, k); r.camLook.lerp(look, k); c.lookAt(r.camLook); c.fov += (fov - c.fov) * k; c.updateProjectionMatrix(); return true; };
    const tap = e => { if (e.target && e.target.closest && e.target.closest("button")) return; let b = -1, bd = 1e9; SEATS.forEach(([x, z], i) => { V.set(x, 0.9, z).project(rt.set.camera); const d = Math.hypot((V.x + 1) / 2 * innerWidth - e.clientX, (1 - V.y) / 2 * innerHeight - e.clientY); if (d < bd) { bd = d; b = i; } }); if (bd < 130) { st.tapAt = b; e.stopPropagation(); } };
    addEventListener("pointerdown", tap, true); if (ctx.G) ctx.G.hint = HINT;
    let edge = false; next();
    const fling = i => { const c = COLORS[st.n % COLORS.length], o = pair(c); o.traverse(m => { if (m.isMesh) mats.push(m.geometry); }); g.add(o); st.fly = { o, i, k: 0 }; st.n++; if (rt.lulu.act) rt.lulu.act("toss"); tone(420, 0.16, "triangle", 0.09, 760); };
    await rt.runMode({
        up: "ENOUGH", prompt: () => (st.over || st.fly ? "" : "Throw"),
        update(r, dt, P) {
            st.t += dt; L.position.set(HER[0], 0, HER[1]);
            const mx = input.moveX || 0; if (Math.abs(mx) < 0.35) edge = false; else if (!edge) { edge = true; st.at = Math.max(0, Math.min(3, st.at + Math.sign(mx))); tone(700, 0.03, "square", 0.04); }
            const [sx, sz] = SEATS[st.at]; ring.position.set(sx, 0.03, sz + 0.12); ring.visible = !st.over; L.rotation.y = Math.atan2(sx - HER[0], sz - HER[1]);
            if (st.over) { if (st.over > 0.01 && !st.said) { st.said = true; who.forEach((q, i) => { q.pose = { sit: true, clap: true }; }); r.bubble(PARTY.end[0], L, 3); if (ctx.G && ctx.G.hint === HINT) ctx.G.hint = ""; } return (st.over += dt) > 3; }
            if (P.back) { st.quit = true; return true; }
            if (st.fly) {
                const F = st.fly, [tx, tz] = SEATS[F.i]; F.k = Math.min(1, F.k + dt / 0.5); F.o.position.set(HER[0] + (tx - HER[0]) * F.k, 1.2 + Math.sin(F.k * Math.PI) * 0.9 - F.k * 0.45, HER[1] + (tz + 0.2 - HER[1]) * F.k); F.o.rotation.set(F.k * 9, F.k * 5, 0);
                if (F.k >= 1) { const ok = F.i === st.want; st.fly = null; F.o.rotation.set(-1.4, Math.random() * 6, 0); F.o.position.y = 0.72 + 0.03 * st.n; if (ok) { st.hits++; tone(660, 0.08, "triangle", 0.1); tone(990, 0.12, "triangle", 0.1, 0, 0.07); r.burst({ x: tx, y: 1.3, z: tz }, COLORS, 14, 2, 0.05); r.bubble(pick(PARTY.got), who[F.i].p.obj, 1.8, { hold: true }); } else { tone(190, 0.18, "sawtooth", 0.05, 120); r.bubble(pick(PARTY.wrong), who[F.i].p.obj, 1.8, { hold: true }); } if (st.n >= PAIRS) st.over = 0.001; else next(); }
                return false;
            }
            if ((st.left -= dt) <= 0) next();
            if (st.tapAt != null) { st.at = st.tapAt; st.tapAt = null; fling(st.at); } else if (st.t > 0.7 && (P.interact || P.confirm)) fling(st.at);
            return false;
        },
    });
    removeEventListener("pointerdown", tap, true); if (ctx.G && ctx.G.hint === HINT) ctx.G.hint = "";
    if (rt.disposed) return null;
    rt.camFn = null; rt.set.camera.fov = fov0; rt.set.camera.updateProjectionMatrix(); g.removeFromParent(); for (const q of mats) q.dispose(); for (const o of laps) if (o) o.traverse(m => { if (m.isMesh) m.geometry.dispose(); });
    for (const q of who) { q.p.obj.removeFromParent(); rt.people.splice(rt.people.indexOf(q), 1); delete rt.byId[q.id]; } for (const o of hidden) o.visible = true; L.position.set(was.x, 0, was.z); L.rotation.y = was.ry;
    return st.n >= 3 || !st.quit ? { hits: st.hits, thrown: st.n } : null;
}
