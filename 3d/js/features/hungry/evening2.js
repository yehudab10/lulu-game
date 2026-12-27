// features/hungry/evening2.js — 🍮 THE SECOND EVENING: carry → forks → toast → last. The soufflé hall (somebody can't walk; she carries him or she
// doesn't), one dessert and two forks (she pulls the plate or leaves it), a toast (does she know who anybody is?), and then nobody is left but one old man.
// Each is a step of story.js › run: it gets the scene's hands X and the story's own tools K, does its part, says what comes next.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { input } from "../../input.js";
import { tone, noise } from "../interiors/fx.js";
import { snd } from "../ruckus/sound.js";
import { Bag } from "../broadway/kit.js";
import { L2 as L, TRUE, byId } from "./data.js";
import * as R from "./rules.js";
import { TB, RUG } from "./room.js";
import { alive, standAt, sitAt } from "./people.js";
import { S } from "./state.js";

const fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m)), pick = a => a[Math.floor(Math.random() * a.length)], lady = c => c.key === "npcWoman";
const LANE = { x: 2.6, z0: -12.2, z1: -2.6, r: 0.5 };
/** Where the soufflés rest: a way through exists, never straight. [x, z] */
export const SOUFFLES = [[0, -10.6], [1.5, -10.0], [-1.6, -9.6], [0.7, -8.6], [-0.7, -7.9], [2.1, -7.9], [-2.1, -7.2], [1.2, -6.6], [-0.2, -5.7], [-1.7, -5.2], [1.9, -5.1], [0.6, -4.1]];

export async function second(X, K) {
    const { rt, B } = X; await X.cut(() => { K.toParlor(B); B.T.over(-6.4); B.T.mood(0.85); B.mill = true; B.bibbed = true; const o = rt.lulu.obj; o.position.set(0.1, 0, -11.8); o.rotation.y = 0; X.film.shot((r, tall) => (tall ? { eye: [0.5, 2.9, -0.4], look: [0, 1.2, -9], fov: 66 } : { eye: [0.7, 2.5, -0.6], look: [0, 1.2, -9], fov: 54 }), { inS: 0.01, hard: true }); }); await X.house(L.second[0]); await X.house(L.second[1]); return "carry";
}

// ── 🍮 the soufflé hall ──
export async function carry(X, K) {
    const { rt, B } = X, T = B.T, A = alive(B), sl = R.sleeper(A), c = byId(sl), q = B.Q.get(sl), o = rt.lulu.obj, fallen = new Set(), own = T.own; B.phase = "carry"; B.mill = false;
    const cup = new Bag(); cup.cyl("#FDFBF5", 0, 0.09, 0, 0.17, 0.18, { r2: 0.2, seg: 16 }); const puff = new Bag(); puff.ball("#E9B44C", 0, 0, 0, 0.21, { sy: 0.95, seg: 14 }).ball("#D98E2B", 0.03, 0.07, 0, 0.15, { sy: 0.9, seg: 12 }); const inst = b => { const m0 = b.mesh(own), m = new THREE.InstancedMesh(m0.geometry, m0.material, SOUFFLES.length); m.frustumCulled = false; rt.add(m); B.trash.push(m); return m; }, cups = inst(cup), tops = inst(puff), M = new THREE.Matrix4(), size = SOUFFLES.map(() => 1), put = i => { const [x, z] = SOUFFLES[i], s = size[i]; tops.setMatrixAt(i, M.makeScale(1, Math.max(0.12, s), 1).setPosition(x, 0.18 + 0.1 * s, z)); tops.instanceMatrix.needsUpdate = true; }; SOUFFLES.forEach(([x, z], i) => { cups.setMatrixAt(i, M.makeTranslation(x, 0, z)); put(i); });
    await X.cut(() => {
        A.filter(i => i !== sl).forEach((id, i, a) => { const n = a.length; standAt(B, id, -2.9 + 5.8 * (i + 0.5) / n, -0.9 - (i % 2) * 0.55, Math.PI); B.Q.get(id).still = true; }); standAt(B, sl, -1.5, -11.9, 0.9, true); q.p.obj.position.y = -0.36; q.still = true; q.collide = false; o.position.set(-0.3, 0, -12.5); o.rotation.y = 0; rt.vel.set(0, 0, 0); rt.luluPose = null; T.rug.visible = false; T.over(-7.4); T.mood(0.9); B.swain.p.obj.position.set(2.7, 0, -1.2); B.swain.p.obj.rotation.y = Math.PI;
        X.film.shot((r, tall) => ({ eye: tall ? [0.4, 3.6, -13.6] : [2.2, 2.9, -13.6], look: [0, 0.4, tall ? -8.2 : -8.0], fov: tall ? 68 : 56 }), { inS: 0.01, hard: true });
    });
    for (const l of L.carry.rule) await X.house(l); X.film.shot((r, tall) => ({ eye: [-0.2, 1.8, -8.9], look: [-0.85, 0.75, -12.2], fov: tall ? 58 : 44 }), { hard: true }); X.bub(sl, c.asleep ? c.hi : L.carry.foot, 3.2); X.lulu(fill(L.carry.stuck, { who: c.short }), 3.4); await X.wait(2.6);
    // (she does it with her feet: over to him, or over the line without him)
    X.free(true); let how = B.test && B.test.carry != null ? !!B.test.carry : null; if (how == null) await new Promise(res => { const f = v => { if (how == null) { how = v; res(); } }; B.lift = () => f(true); B.start = () => f(false); }); X.ok(); B.lift = B.start = null; X.free(false); const who = c.short; note2("carry", { how });
    if (how) { rt.lulu.act("dig"); await X.wait(0.5); q.stunt = true; q.pose = { sit: true }; o.add(q.p.obj); q.p.obj.position.set(0, 0.42, -0.27); q.p.obj.rotation.set(-0.12, 0, 0); snd("fwump"); X.lulu(fill(lady(c) ? L.carry.pickedHer : L.carry.picked, { who }), 2.6); await X.wait(0.6); } else X.lulu(lady(c) ? L.carry.aloneHer : L.carry.alone, 2.6);
    o.position.set(0.9, 0, LANE.z0 + 0.1); rt.vel.set(0, 0, 0); let vx = 0, tilt = 0, lean = 0, stepT = 0, sway = Math.random() * 6; const HD = holder(); X.film.shot((r, tall) => ({ eye: [o.position.x * 0.55, tall ? 3.1 : 2.4, Math.max(-13.9, o.position.z - (tall ? 3.3 : 3.1))], look: [o.position.x * 0.6, 0.35, o.position.z + 2.2], fov: tall ? 66 : 56 }), { inS: 0.5, rate: 6 }); const V = new THREE.Vector3();
    await X.mode({ up: "LEAVE", id: "hgCarry", prompt: () => (how ? L.carry.walkWith : L.carry.walk), update(r, dt, In) {
        if (ctx.dialogOpen) return false; if (In.back) { rt.askLeave(); return false; } let mx = input.moveX, mz = -input.moveY; const p = o.position; if (HD.finger) { V.set(p.x, 0.5, p.z).project(rt.set.camera); mx = Math.max(-1, Math.min(1, (HD.finger.x - (V.x + 1) / 2 * innerWidth) / (innerWidth * 0.22))); mz = Math.max(mz, 1); } if (B.test && B.test.walk) { mz = 1; mx = B.test.walk === "clumsy" ? clumsy(p) : steer(p); }
        // (somebody on her back wants to go the other way: his weight swings, she leans against it)
        if (how) { sway += dt * 1.15; tilt = Math.sin(sway) * 0.55 + Math.sin(sway * 2.3) * 0.2; } const sp = (how ? 0.95 : 1.55) * (B.fast ? 5 : 1), go = Math.max(0, mz) - Math.max(0, -mz) * 0.6; vx += ((-mx * 1.35 + (how ? tilt * 0.55 : 0)) - vx) * Math.min(1, dt * 6); p.x = Math.max(-LANE.x, Math.min(LANE.x, p.x + vx * dt * (B.fast ? 5 : 1))); p.z = Math.max(LANE.z0 - 0.3, p.z + go * sp * dt); lean += ((how ? tilt * 0.28 : 0) - lean) * Math.min(1, dt * 5); o.rotation.set(0, Math.max(-0.5, Math.min(0.5, vx * 0.35)), -lean); const mv = Math.hypot(vx, go * sp) > 0.15; rt.luluPose = { walk: mv ? 1.0 : 0 }; if (mv && (stepT -= dt) < 0) { stepT = 0.42; tone(80, 0.05, "sine", 0.05, 60); }
        SOUFFLES.forEach(([x, z], i) => { if (fallen.has(i) || Math.hypot(p.x - x, p.z - z) > LANE.r - 0.12) return; fallen.add(i); X.tw(size, { [i]: 0.12 }, 0.5, "out", () => put(i)); noise(0.7, 0.1, 700); tone(260, 0.6, "sine", 0.06, 90); T.look = Math.min(1, fallen.size / 3); X.lulu(L.carry.fell[Math.min(2, fallen.size - 1)], 1.6); emit("hungry:souffle", { n: fallen.size }); });
        return fallen.size >= 3 || p.z >= LANE.z1;
    }, stop() { HD.off(); rt.luluPose = null; o.rotation.set(0, 0, 0); } }); X.ok(); rt.vel.set(0, 0, 0);
    const r = R.crossed(A, { carried: how, fell: fallen.size, trust: X.S.trust }); X.S.carry = { carried: how, fell: fallen.size, out: r.out, who: sl }; saveSoon(); emit("hungry:carry", X.S.carry); note2("carry", X.S.carry);
    if (how) { rt.set.scene.add(q.p.obj); q.p.obj.rotation.set(0, Math.PI, 0); if (r.out !== R.LULU) { await X.cut(() => { standAt(B, sl, 0.9, -2.0, Math.PI); q.still = true; o.position.set(0, 0, -2.5); o.rotation.y = 0.5; X.film.shot((v, tall) => ({ eye: [0.4, 1.8, -5.6], look: [0.3, 1.0, -1.8], fov: tall ? 62 : 48 }), { hard: true }); }); if (r.helped) X.bub(r.helped, fill(L.carry.pal, { who: byId(sl).short }), 3); else X.lulu(fill(L.carry.made, { who: byId(sl).short }), 2.8); await X.wait(2.2); X.bub(sl, L.carry.thanks, 2.8); X.trust(sl, 3); for (const id of alive(B)) if (byId(id).kind >= 0) X.trust(id, 1); await X.wait(2.0); } else { q.p.obj.position.set(o.position.x + 0.7, 0, o.position.z); q.p.obj.position.y = -0.3; } }
    else { for (const id of alive(B)) if (byId(id).kind >= 0.4) X.trust(id, -2); if (r.out === R.LULU) void 0; else o.position.set(0.6, 0, -2.3); }
    tone(880, 1.4, "triangle", 0.14, 870); await X.house(L.carry.over); if (r.out === R.LULU) { await X.house(L.carry.her); return K.excusedHer(X); } if (how) await X.house(fill(L.carry.worst, { who: byId(r.out).name })); else { X.film.shot((v, tall) => ({ eye: [0.6, 1.9, -8.8], look: [-1.3, 0.6, -11.9], fov: tall ? 60 : 46 }), { hard: true }); await X.wait(1.2); }
    q.p.obj.position.y = 0; await K.excused(X, r.out, R.wayOf(r.out, K.used()), { after: (v, tall) => (tall ? { eye: [0.4, 4.4, -8.6], look: [0, 0.8, -1.6], fov: 66 } : { eye: [2.4, 3.2, -7.4], look: [0, 0.8, -1.4], fov: 54 }) }); for (const m of [cups, tops]) m.removeFromParent(); return "forks";
}
/** Tests: the way through (a person's eye finds it), and somebody who just walks. */
function steer(p) { let push = 0; for (const [x, z] of SOUFFLES) { const dz = z - p.z, dx = p.x - x; if (dz > -0.25 && dz < 1.5 && Math.abs(dx) < 0.72) push += (dx >= 0 ? 1 : -1) * (0.72 - Math.abs(dx)) * (1.7 - dz) * 2.4; } if (Math.abs(p.x) > 2.2) push -= Math.sign(p.x) * 1.2; return -Math.max(-1, Math.min(1, push)); }
const clumsy = p => { const n = SOUFFLES.filter(([, z]) => z > p.z).sort((a, b) => a[1] - b[1])[0]; return n ? Math.max(-1, Math.min(1, (p.x - n[0]) * 3)) : 0; };
/** A finger on the picture. */
export function holder() { let at = null, tap = 0; const ok = e => !(e.target && e.target.closest && e.target.closest("button, #stickZone, #dialog")), dn = e => { if (ok(e)) at = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }; }, mv = e => { if (at) { at.x = e.clientX; at.y = e.clientY; } }, up = () => { if (at && performance.now() - at.t < 450 && Math.hypot(at.x - at.x0, at.y - at.y0) < 14) tap = 1; at = null; }; document.addEventListener("pointerdown", dn, true); document.addEventListener("pointermove", mv, true); document.addEventListener("pointerup", up, true); document.addEventListener("pointercancel", up, true); return { get finger() { return at; }, /** a short touch, let go again (once) */ tapped() { const v = tap; tap = 0; return !!v; }, off() { at = null; document.removeEventListener("pointerdown", dn, true); document.removeEventListener("pointermove", mv, true); document.removeEventListener("pointerup", up, true); document.removeEventListener("pointercancel", up, true); } }; }
const note2 = (k, d) => { try { ctx.hungry.debug.LOG.push(Object.assign({ k }, d)); } catch (e) { /* not up */ } };

// ── 🍰 one dessert, two forks ──
/** One dessert, in two halves. */
export function cakeOn(T) {
    const g = new THREE.Group(), b = new Bag(); b.cyl("#FFFFFF", 0, 0.01, 0, 0.19, 0.018, { seg: 20 }).cyl("#C9A24A", 0, 0.005, 0, 0.2, 0.008, { seg: 20 }); g.add(b.mesh(T.own)); const half = [-1, 1].map(s => { const h = new Bag(); h.box("#F6D98A", s > 0 ? 0.002 : -0.09, s > 0 ? 0.09 : -0.002, 0.02, 0.1, -0.07, 0.07).box("#FFF8F0", s > 0 ? 0.002 : -0.092, s > 0 ? 0.092 : -0.002, 0.1, 0.125, -0.072, 0.072).ball("#D81B60", s * 0.045, 0.14, 0, 0.02, { seg: 8 }); const m = h.mesh(T.own); g.add(m); return m; }); return { g, half };
}
/** Her hand on the plate: pulled all the way (the stick, a finger drawn down) = "take" · ✋ while it stands in the middle = "share". o: { up, back(), stop() } → "take" | "share" | null */
export async function pullPlate(X, g, mid, to, o) {
    const { rt, B } = X; let k = 0, done = null; const HD = holder(), hand = () => { rt.lulu.hand = { x: g.position.x + 0.2, y: TB.y + 0.1, z: g.position.z - 0.12, w: 1, lean: 0.14 }; };
    await X.mode({ up: o.up, finger: true, id: "hgForks", prompt: () => (k > 0.35 ? L.forks.pull : `${L.forks.cut}`), update(r, dt, In) {
        if (ctx.dialogOpen) return false; if (o.stop && o.stop()) return true; if (In.back) return o.back(); const T_ = B.test && B.test.fork, f = HD.finger, want = T_ ? (T_ === "take" ? 1 : 0) : f ? Math.max(0, Math.min(1, (f.y - f.y0) / (innerHeight * 0.18))) : Math.max(0, input.moveY || 0); k += (want - k) * Math.min(1, dt * 5); g.position.set(mid[0] + (to[0] - mid[0]) * k, TB.y + 0.012, mid[1] + (to[1] - mid[1]) * k); hand(); if (k > 0.05 && Math.random() < dt * 8) tone(300 + k * 200, 0.05, "triangle", 0.04, 280);
        // (all the way = hers; ✋ / a tap while it stands in the middle = cut in two)
        if (k > 0.96) done = "take"; else if (k < 0.12 && (In.interact || In.confirm || T_ === "share" || HD.tapped())) done = "share"; return !!done;
    }, stop() { HD.off(); rt.lulu.hand = null; } }); X.ok(); return done;
}
export async function forks(X, K) {
    const { rt, B } = X, T = B.T, S0 = X.S, A = alive(B), who = R.partner(A, S0.trust), c = byId(who), q = B.Q.get(who), P = { emoji: "🍰", color: "#4A2C5E", person: q }; await X.cut(() => { K.seatUp(X, who); q.p.obj.position.set(-0.95, 0.03, 2.15); q.p.obj.rotation.y = 2.45; T.chair(who, { x: -0.95, z: 2.15, ry: 2.45 }); T.place(who, false); T.mood(0.6); });
    B.phase = "forks"; await X.house(L.up); for (const l of L.forks.rule) await X.house(l);
    const { g, half } = cakeOn(T); const mid = [-0.42, 1.62]; g.position.set(mid[0], TB.y + 0.012, mid[1]); rt.add(g); B.trash.push(g);
    X.film.shot((r, tall) => (tall ? { eye: [2.7, 2.95, 3.0], look: [-0.42, 0.82, 1.25], fov: 67 } : { eye: [2.3, 2.45, 2.7], look: [-0.42, 0.85, 1.25], fov: 46 }), { hard: true }); await X.wait(0.8); q.p.act("nod"); const t = S0.trust[who] || 0; await X.say(c.name, t >= 2 ? L.forks.says.warm : t <= -1 ? L.forks.says.cold : L.forks.says.none, P); const i = await X.choose("Lulu", fill(L.forks.sit, { who: c.short }), L.forks.ask, { emoji: "🍰", color: "#E91E63" }); if (i === 0) { X.trust(who, t >= 0 ? 1 : 0); q.p.act("nod"); } else if (i === 1) { X.trust(who, -1); q.p.act("shrug"); }
    await X.house(L.forks.lift); const done = await pullPlate(X, g, mid, [mid[0] + (0.02 - mid[0]) * 0.9, mid[1] - 0.4], { up: "LEAVE", back: () => { rt.askLeave(); return false; } });
    const they = R.shares(who, S0.trust, S0.seed), she = done === "share", out = R.forks(A, who, she, they, S0.trust); S0.forks = { who, she, they, out }; saveSoon(); emit("hungry:forks", S0.forks); note2("forks", S0.forks);
    if (she && they) { half.forEach((h, j) => X.tw(h.position, { x: (j ? 1 : -1) * 0.05 }, 0.4)); snd("knock", 1); X.trust(who, 2); await X.house(L.forks.both); await X.house(fill(L.forks.bothSay, { who: byId(out[0]).name })); }
    else if (she) { X.tw(g.position, { x: -0.8, z: 1.95 }, 0.22, "in"); q.p.act("take"); snd("slip"); await X.wait(0.5); await X.house(fill(L.forks.they, { who: c.name })); return K.excusedHer(X); }
    else { await X.house(they ? L.forks.she : L.forks.none); if (!they) { X.tw(g.position, { y: 0.02, x: 1.3, z: 0.2 }, 0.5, "in"); snd("smash"); await X.wait(0.6); } else { X.bub(who, L.forks.sheSay, 3); await X.wait(2.2); } for (const id of alive(B)) if (id !== who && byId(id).kind >= 0) X.trust(id, -2); if (!they) return K.excusedHer(X); }
    g.visible = false; for (const id of alive(B)) { sitAt(B, id); T.chair(id); T.place(id, true, { bowl: false }); } await K.excused(X, out[0], R.wayOf(out[0], K.used()), { seated: true }); return "toast";
}

// ── 🥂 a toast ──
export async function toast(X, K) {
    const { rt, B } = X, T = B.T, A = alive(B), three = R.toasted(A, X.S.seed), r = R.dice(X.S.seed * 13 + 1); let right = 0; await X.cut(() => { K.seatUp(X); T.mood(0.7); }); B.phase = "toast"; await X.house(L.up); for (const l of L.toast.rule) await X.house(l); rt.luluHold("Glass"); 
    for (const id of three) {
        const c = byId(id), q = B.Q.get(id), O = TRUE[id].map((t, i) => [t, i, r()]).sort((a, b) => a[2] - b[2]); X.film.shot(K.seeThem(B, q), { hard: true }); q.p.act("look"); await X.wait(0.4); const f = B.test && B.test.know != null ? O.findIndex(o => (o[1] === 0) === !!B.test.know) : null, i = f != null ? f : await X.choose("Lulu", fill(L.toast.who, { who: c.short }), O.map(o => o[0]), { emoji: "🥂", color: "#E91E63" }), ok = i >= 0 && O[i][1] === 0;
        if (ok) { right++; X.trust(id, 2); q.p.act("cry"); tone(660, 0.4, "triangle", 0.08, 880); } else { X.trust(id, -1); q.p.act("no"); tone(220, 0.4, "triangle", 0.08, 180); } X.bub(id, pick(ok ? L.toast.right : L.toast.wrong), 2.8); await X.wait(2.4);
    }
    rt.luluHold(null); const knew = R.knew(right, three.length); X.S.toast = { right, of: three.length }; saveSoon(); emit("hungry:toast", X.S.toast); note2("toast", X.S.toast); X.film.shot(K.tableShot, { rate: 2 }); if (!knew) { await X.house(L.toast.not); return K.excusedHer(X); } await X.house(L.toast.knew); await X.house(L.toast.late);
    // ── everybody at once ──
    tone(60, 1.8, "sine", 0.2, 40); T.mood(0); T.dark(true); await X.wait(1.6); for (const id of alive(B)) if (id !== "abish") { X.S.gone.push({ id, how: "late", at: "toast" }); const q = B.Q.get(id); q.p.obj.visible = false; q.collide = false; B.Q.delete(id); T.behind(byId(id)); T.candle(id, false, false); T.place(id, false); T.chair(id, { s: 0 }); emit("hungry:gone", { id, how: "late", name: byId(id).name }); } saveSoon(); noise(0.5, 0.1, 900); await X.wait(1.2); T.dark(false); T.mood(0.42); await X.wait(1.6); X.lulu(L.last.alone, 3.6); await X.wait(3.2); return "last";
}

// ── 🕯️ the last two ──
export async function last(X, K) {
    const { rt, B } = X, T = B.T; B.phase = "last"; const q = B.Q.get("abish"), c = byId("abish"), P = { emoji: "🕯️", color: "#6D4C41", person: q }; T.mood(0.5); await X.cut(() => { K.seatUp(X, "abish"); T.mood(0.5); T.soup("abish", 0); T.place("abish", true); T.soup("abish", 1.2); X.film.shot((r, tall) => (tall ? { eye: [2.7, 2.5, 3.1], look: [-0.55, 0.9, 1.2], fov: 67 } : { eye: [2.4, 2.0, 2.9], look: [-0.62, 0.92, 1.25], fov: 46 }), { hard: true }); });
    for (const l of L.last.say) await X.say(c.name, l, P); let i = 2; for (let n = 0; i === 2 && n < 3; n++) { i = B.test && B.test.last != null ? B.test.last : await X.choose(c.name, L.last.ask, n ? L.last.opts.slice(0, 2) : L.last.opts, P); if (i === 2) await X.say(c.name, L.last.why, P); }
    if (i === 1) { await X.say(c.name, L.last.go, P); return "truth"; }
    const n = R.purse("won", S.won); await X.say("Mr. Swain", L.last.won, { emoji: "🍽️", color: "#37474F", noPerson: true }); if (n) { S.won = 1; wallet.add(n); H.toast(`+${n.toLocaleString("en-US")} 💰`, "gold"); } saveSoon(); X.film.shot(K.glassShot, { rate: 1.6 }); X.lulu(L.last.wonHer, 4); await X.wait(3.8); K.finish("won"); rt.leave(); return null;
}
void RUG;
