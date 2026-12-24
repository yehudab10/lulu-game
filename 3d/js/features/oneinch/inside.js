// features/oneinch/inside.js — 🛋️ IN AT NIGHT, on homes' own engine (its door, its window, his cone, the crouch, the law): here is only the one thing she came for. She puts her hands on
// it and leans; it sticks, it goes; an inch is where the red mark is; she lets go. Too fast and it scrapes. And what he has done about it by now: chalk, sugar, a chair turned round.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { input, rumble } from "../../input.js";
import { current } from "../interiors/engine.js";
import { tone, noise } from "../interiors/fx.js";
import { Film } from "../interiors/filmcam.js";
import { board, words } from "../works/parts.js";
import { THINGS, HER, FRI } from "./data.js";
import { S, R, live, night, INCH, axis, VIEW, pick, did, next, saveSoon } from "./state.js";

export const I = { rt: null, V: null, film: null, P: [], sugar: null, busy: false };
const mine = V => !!V && V.home && V.home.key === S.id && V.home.oneinch;
const own = (rt, m) => { rt.own(m.geometry, m.material); if (m.material.map) rt.own(m.material.map); rt.add(m); return m; };
on("homes:enter", e => { try { const rt = current(), V = rt && rt.data.V; if (!live() || !mine(V) || e.key !== S.id) return; dress(rt, V); } catch (x) { console.error("[oneinch] inside", x); } });
on("homes:spotted", e => { if (e && e.key === S.id && live() && !S.end) { const was = S.end; R.noticed(S, "seen"); did("seen", {}); if (S.end !== was) did("end", { how: S.end }); } });

function dress(rt, V) {
    I.rt = rt; I.V = V; I.film = new Film(rt, { ceil: (V.wall || 2.8) - 0.12, pad: 0.1 }); I.P = []; I.sugar = null; I.busy = false; const g = R.guard(S), seen = new Set();
    for (const p of V.pieces || []) {
        const T = THINGS[p.name], key = `${p.room}:${p.name}`; if (!T || seen.has(key) || !p.room) continue; seen.add(key); const q = { p, key, T, n: (VIEW.at || S.at)[key] || 0, ax: axis(p.ry), col: rt.cols.filter(c => c.id === p.name && c.on && Math.abs((c.x0 + c.x1) / 2 - p.x) < 0.2 && Math.abs((c.z0 + c.z1) / 2 - p.z) < 0.2)[0] || null }; if (!q.col) continue; I.P.push(q);
        q.x0 = p.x - (q.ax === "x" ? q.n * INCH : 0); q.z0 = p.z - (q.ax === "z" ? q.n * INCH : 0); if (q.n) mark(rt, q, g.chalk);
    }
    // after dark there's a lamp and whatever comes in from the street
    if (night() && S.end !== "likes") { const st = rt.set; st.hemi.color.lerp(new THREE.Color("#7C8BC4"), 0.6); st.hemi.intensity *= 0.42; st.sun.color.set("#93A4E6"); st.sun.intensity *= 0.35; st.keyLevel *= 0.5; if (st.fill) st.fill.intensity *= 0.55; }
    // the sugar: round the thing that has gone the furthest
    if (g.sugar && !S.end) { const q = I.P.slice().sort((a, b) => Math.abs(b.n) - Math.abs(a.n))[0]; if (q && q.n) { const r = Math.hypot(q.col.x1 - q.col.x0, q.col.z1 - q.col.z0) / 2 + 0.42, G = new THREE.RingGeometry(r - 0.09, r + 0.09, 46), m = own(rt, new THREE.Mesh(G, new THREE.MeshStandardMaterial({ color: "#FFFFFF", emissive: "#FFFFFF", emissiveIntensity: 0.35, roughness: 1, transparent: true, opacity: 0.92 }))); m.rotation.x = -Math.PI / 2; m.position.set(q.p.x, 0.022, q.p.z); m.name = "Sugar"; m.userData.fadeOk = false; I.sugar = { x: q.p.x, z: q.p.z, r, q, hit: 0 }; } }
    if (g.sits || S.end === "likes") sign(rt, V, S.end === "likes" ? ["PLEASE WAIT", "it does it when it wants"] : ["DO NOT", "MOVE"]);
    if (V.mode === "guest" || S.end || VIEW.uid) return;          // (in a friend's night: hers to move)
    for (const q of I.P) { const at = stand(q); rt.hot({ id: "oi_" + q.key, x: at.x, z: at.z, r: 0.95, pull: 0.35, label: () => (S.tonight ? `📏 …and ${q.T.name}, an inch` : `📏 ${q.T.name[0].toUpperCase() + q.T.name.slice(1)}. One inch`), enabled: () => !S.end && !I.busy && !V.spotted && !(V.roll), action: () => push(rt, q) }); }
    try { if (ctx.party && ctx.party.active) { const d = rt.spots.door; rt.hot({ id: "oi_friend", x: d.x - 0.9, z: d.z - 0.3, r: 0.8, label: FRI.ask, action: () => { const why = ctx.group.offer("oneinch.watch"); rt.bubble(why || FRI.asked, rt.lulu.obj, 3); } }); } } catch (e) { /* alone */ }
    rt.timers.push({ once: true, t: 2.8, gate: false, fn: () => { if (!rt.disposed && !rt.busy && !V.spotted) rt.bubble(S.moves ? HER.push : HER.first, rt.lulu.obj, 3); } }); rt.every(0.16, 0.16, () => watch(rt, V), { gate: false, mine: true, first: 0.5 });
}
/** Where a thing used to stand: a clean rectangle in the dust, and later his chalk round it with a number. */
function mark(rt, q, chalk) {
    const w = q.col.x1 - q.col.x0, d = q.col.z1 - q.col.z0, px = 220, inch = Math.abs(Math.round(q.n * 10) / 10), B = board(w + 0.18, d + 0.18, px, (g, W, H) => { g.clearRect(0, 0, W, H); const m = W * 0.09 / (w + 0.18); g.fillStyle = "rgba(255,248,225,.34)"; g.fillRect(m, m, W - 2 * m, H - 2 * m); if (chalk) { g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = 5; g.setLineDash([14, 7]); g.strokeRect(m, m, W - 2 * m, H - 2 * m); } });
    B.rotation.x = -Math.PI / 2; B.position.set(q.x0, 0.016, q.z0); B.material.alphaTest = 0; B.material.depthWrite = false; B.name = "WhereItWas"; B.userData.fadeOk = false; own(rt, B); if (!chalk) return;
    const n = board(0.5, 0.2, 200, (g, W, H) => { g.clearRect(0, 0, W, H); words(g, `${inch}"`, W / 2, H / 2, H * 0.8, "#FFFFFF"); }); n.rotation.x = -Math.PI / 2; const f = q.ax === "x"; n.position.set(f ? q.x0 - Math.sign(q.n) * (w / 2 + 0.02) : q.x0 + Math.sign(q.p.ry || 1) * (w / 2 + 0.24), 0.02, f ? q.z0 + d / 2 + 0.2 : q.z0 - Math.sign(q.n) * d / 2); n.material.alphaTest = 0; n.material.depthWrite = false; n.userData.fadeOk = false; n.name = "Chalk"; own(rt, n);
}
function sign(rt, V, L) { const r = V.rooms.find(q => q.type === "living") || V.rooms[0], B = board(0.95, 0.5, 260, (g, w, h) => { g.fillStyle = "#F7EFD6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#7A2A22"; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10); words(g, L[0], w / 2, h * 0.34, h * 0.32, "#7A2A22", w * 0.88); words(g, L[1], w / 2, h * 0.7, h * (L[1].length > 8 ? 0.16 : 0.32), "#3A2A22", w * 0.88); }); B.position.set(r.cx + 1.6, 1.62, -V.D / 2 + 0.03); B.name = "HisSign"; own(rt, B); }
/** Where she stands to lean on it: in front of it. */
function stand(q) { const c = q.col, f = q.p.ry || 0; return q.ax === "x" ? { x: q.p.x, z: (Math.cos(f) >= 0 ? c.z1 + 0.42 : c.z0 - 0.42) } : { x: (Math.sin(f) >= 0 ? c.x1 + 0.42 : c.x0 - 0.42), z: q.p.z }; }

/** ✋ Her hands on it. Lean left or right; let go at the mark. */
export async function push(rt, q) {
    const V = I.V, o = rt.lulu.obj, at = stand(q), fz = q.ax === "x" ? Math.sign(at.z - q.p.z) || 1 : 0, fx = q.ax === "z" ? Math.sign(at.x - q.p.x) || 1 : 0, sg = q.ax === "x" ? fz : -fx, len = q.ax === "x" ? q.col.x1 - q.col.x0 : q.col.z1 - q.col.z0; I.busy = true; rt.lock = true; let x = 0, quit = false; const base = { x: q.p.x, z: q.p.z }, c0 = Object.assign({}, q.col), was = q.p.o.position.clone();
    // the ruler on the floor: nothing in the middle, an inch either way
    const rl = board(0.92, 0.3, 460, (g, w, h) => { g.fillStyle = "#F2C94C"; g.fillRect(0, 0, w, h); g.strokeStyle = "#3A2A22"; for (let i = -12; i <= 12; i++) { const X = w / 2 + i * w / 28, big = i % 4 === 0; g.lineWidth = big ? 5 : 2; g.beginPath(); g.moveTo(X, 0); g.lineTo(X, h * (big ? 0.42 : 0.2)); g.stroke(); if (Math.abs(i) === 8) { g.fillStyle = "rgba(76,175,80,.5)"; g.fillRect(X - w / 28 * 2.6, 0, w / 28 * 5.2, h); words(g, "1", X, h * 0.7, h * 0.46, "#1E3A1E"); g.fillStyle = "#F2C94C"; } } words(g, "0", w / 2, h * 0.7, h * 0.4, "#3A2A22"); }); rl.scale.x = (2 * INCH * 14 / 8) / 0.92; rl.rotation.order = "YXZ"; rl.rotation.set(-0.5, q.ax === "x" ? (fz > 0 ? 0 : Math.PI) : fx * Math.PI / 2, 0);
    const edge = { x: q.ax === "x" ? base.x : at.x - fx * 0.3, z: q.ax === "z" ? base.z : at.z - fz * 0.3 }; const ry0 = new THREE.Box3().setFromObject(q.p.o), top = Math.max(0.16, Math.min(0.72, (ry0.max.y || 0.5) * 0.42)); edge.x = q.ax === "x" ? base.x : (fx > 0 ? c0.x1 : c0.x0) + fx * 0.07; edge.z = q.ax === "z" ? base.z : (fz > 0 ? c0.z1 : c0.z0) + fz * 0.07; rl.position.set(edge.x, top, edge.z); rl.material.depthTest = false; rl.renderOrder = 30; rl.name = "Ruler"; rl.material.emissiveIntensity = 0.55; own(rt, rl); const ar = own(rt, new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.13, 4), new THREE.MeshBasicMaterial({ color: "#E53935", toneMapped: false }))); ar.rotation.x = Math.PI; ar.material.depthTest = false; ar.material.transparent = true; ar.renderOrder = 31; ar.name = "RulerMark";
    const put = v => { const d = v * INCH; q.p.o.position[q.ax] = was[q.ax] + d; q.col[q.ax + "0"] = c0[q.ax + "0"] + d; q.col[q.ax + "1"] = c0[q.ax + "1"] + d; ar.position.set(edge.x + (q.ax === "x" ? d : 0) + fx * 0.03, top + 0.2, edge.z + (q.ax === "z" ? d : 0) + fz * 0.03); }; put(0);
    // (from the front, a little low: right on the stick is right in the picture)
    I.film.shot((r, tall) => { const back = tall ? 2.5 : 1.95, side = 0.55; return { eye: [base.x + (fx ? fx * (Math.abs(at.x - base.x) + back) : side), tall ? 1.55 : 1.25, base.z + (fz ? fz * (Math.abs(at.z - base.z) + back) : side)], look: [(base.x * 1.2 + o.position.x * 0.8) / 2, tall ? 0.72 : 0.66, (base.z * 1.2 + o.position.z * 0.8) / 2], fov: tall ? 66 : 50 }; }, { rate: 5 });
    const sideX = q.ax === "x" ? Math.min(len / 2 + 0.1, 0.85) : 0, sideZ = q.ax === "z" ? Math.min(len / 2 + 0.1, 0.85) : 0; let dir = 0, v = 0, still = 0, stick = 0.24, loud = 0; await rt.walkTo(at.x - sideX * 0.6, at.z - sideZ * 0.6, 1.6); if (rt.disposed) return;
    const st = I.st = { get x() { return x; }, auto: null };
    try {
        await rt.runMode({ up: "LEAVE IT", tap: true, prompt: () => (Math.abs(x) < 0.05 ? "Lean left or right" : Math.abs(Math.abs(x) - 1) <= 0.34 ? "THERE. Let go" : ""), update(r, dt, P) {
            if (V.spotted || (V.res && V.res.some(z => z.state === "alarm"))) { quit = true; return true; } if (P.back) { if (Math.abs(x) < 0.5) { quit = true; } return true; }
            let s = (st.auto ? st.auto(x) : input.moveX || 0) * sg; if (Math.abs(s) < 0.22) s = 0; if ((P.interact || P.confirm) && dir) { x += dir * 0.09; rasp(0.2); still = 0; }
            // it sticks; it gives; it goes further than she meant
            if (s) { dir = Math.sign(s); stick -= dt * Math.abs(s); if (stick <= 0) { const w = 0.3 + Math.abs(s) * 0.95; v += (w * dir - v) * Math.min(1, dt * 7); } still = 0; } else { v *= Math.exp(-dt * 9); if (Math.abs(v) < 0.03) { v = 0; if (stick < 0.12) stick = 0.12; } if (Math.abs(x) > 0.3) still += dt; }
            x = Math.max(-2, Math.min(2, x + v * dt)); if (Math.abs(v) > 0.05 && (loud -= dt) <= 0) { loud = 0.12; rasp(Math.abs(v)); if (Math.abs(v) > 0.78) { rumble(0.25, 0.25, 90); if (r.data.noise) r.data.noise(0.55 + Math.abs(v) * 0.5); } } put(x);
            const lean = s ? dir * 0.5 : 0; o.position.x += ((q.ax === "x" ? base.x + x * INCH - (dir || 1) * sideX : at.x) - o.position.x) * Math.min(1, dt * 7); o.position.z += ((q.ax === "z" ? base.z + x * INCH - (dir || 1) * sideZ : at.z) - o.position.z) * Math.min(1, dt * 7); o.rotation.y = Math.atan2(base.x - o.position.x + (q.ax === "x" ? lean : 0), base.z - o.position.z + (q.ax === "z" ? lean : 0)); r.vel.set(0, 0, 0); for (const a of ["Arm_L", "Arm_R"]) if (r.lulu.limbs && r.lulu.limbs[a]) r.lulu.limbs[a].rotation.x = -1.2 - (s ? 0.15 : 0);
            return still > 0.75 || Math.abs(x) >= 2;
        } });
    } finally { rl.removeFromParent(); ar.removeFromParent(); I.st = null; if (!rt.disposed) { I.film.cut(); rt.lock = false; I.busy = false; } }
    if (rt.disposed) return; if (quit || Math.abs(x) < 0.3) { put(0); if (!V.spotted) rt.bubble(HER.under, o, 2.2); return; }
    const res = R.move(S, q.key, x, { day: !night() }); if (!res) return; q.n = S.at[q.key]; q.p.x = q.p.o.position.x; q.p.z = q.p.o.position.z; mark(rt, q, false); tone(res.ok ? 880 : 300, 0.12, "triangle", 0.07, res.ok ? 1320 : 200); if (res.ok) tone(1320, 0.14, "triangle", 0.05, 0, 0.1); did("move", { key: q.key, name: q.T.name, x, ok: res.ok, nicer: res.nicer, n: S.moves, tonight: S.tonight }); if (res.end) did("end", { how: res.end });
    rt.bubble(res.over ? pick(HER.over) : S.tonight > 1 ? next("again", HER.again) : q.T.did, o, 2.8); await rt.wait(2.7); if (rt.disposed || V.spotted) return; rt.bubble(S.moves % 3 === 0 ? next(res.nicer ? "nicer" : "worse", res.nicer ? HER.nicer : HER.worse) : HER.done, o, 2.4);
}
const rasp = v => { noise(0.09, 0.03 + Math.min(1, v) * 0.06, 220 + v * 380); if (v > 0.6) tone(150 + v * 90, 0.08, "sawtooth", 0.03, 120); };
/** She walks about: the sugar has been listening. (On all fours there's time to step over it.) */
function watch(rt, V) {
    const G = I.sugar; if (!G || G.hit || S.end || rt.disposed || rt.busy || V.crouch) return; const L = rt.lulu.obj.position, d = Math.hypot(L.x - G.x, L.z - G.z); if (Math.abs(d - G.r) > 0.16 || Math.hypot(rt.vel.x, rt.vel.z) < 0.4) return;
    G.hit = 1; noise(0.3, 0.09, 3200); R.noticed(S, "sugar"); rt.bubble(HER.sugar, rt.lulu.obj, 3.4); did("sugar", {}); if (S.end) did("end", { how: S.end });
    for (let i = 0; i < 5; i++) { const m = own(rt, new THREE.Mesh(new THREE.CircleGeometry(0.075, 12), new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.85 - i * 0.13 }))), a = rt.lulu.obj.rotation.y; m.scale.y = 1.7; m.rotation.set(-Math.PI / 2, 0, a, "YXZ"); m.rotation.order = "YXZ"; m.rotation.set(-Math.PI / 2, a, 0); m.position.set(L.x + Math.sin(a) * i * 0.34 + Math.cos(a) * (i % 2 ? 0.11 : -0.11), 0.021, L.z + Math.cos(a) * i * 0.34 - Math.sin(a) * (i % 2 ? 0.11 : -0.11)); m.name = "SugarPrint"; }
}
void saveSoon;
