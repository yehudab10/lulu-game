// features/hungry/spoon.js — 🥄 ROUND TWO. A silver spoon is missing, and it is in HER pocket. She has the parlor and everybody's back to do something
// about it: into somebody's pocket while nobody looks, onto the waiter's tray, held up for all to see, or a lie. Then she rings the bell, they stand in
// a ring, and everybody points at once. What they remember of the soup is what they point with (rules.js › votes).
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { input } from "../../input.js";
import { tone, noise } from "../interiors/fx.js";
import { snd } from "../ruckus/sound.js";
import { Bag } from "../broadway/kit.js";
import { L, byId, CAST } from "./data.js";
import * as R from "./rules.js";
import { BELL, RUG } from "./room.js";
import { alive, toParlor, standAt } from "./people.js";

const fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m)), pick = a => a[Math.floor(Math.random() * a.length)], RING = 2.75;
function spoonMesh(B, s = 1) { const b = new Bag(); b.ball("#EEF2F5", 0, 0.13, 0, 0.045, { sy: 1.4, sz: 0.35, seg: 12 }).cyl("#EEF2F5", 0, -0.02, 0, 0.009, 0.2, { seg: 6 }); const m = b.mesh(B.T.own, B.T.own(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.6, roughness: 0.2, emissive: "#8899AA", emissiveIntensity: 0.25 }))); m.scale.setScalar(s); return m; }
const known = B => alive(B).filter(id => !byId(id).host);

/** The spoon's part of ✋ on a person: what it says now. (story.js has the hot; this answers for it while the round is on) */
export function label(B, q) { const Sp = B.sp, o = B.rt.lulu.obj.position; return Sp && Sp.where === R.LULU && !Sp.owned && !q.c.asleep && canSlip(B, q, o) ? fill(L.spoon.slip, { who: q.c.short }) : null; }
const canSlip = (B, q, o) => !q.pose.sit && R.behind({ x: q.p.obj.position.x, z: q.p.obj.position.z, ry: q.p.obj.rotation.y }, o.x, o.z);
const eyes = (B, not) => R.lookers(alive(B).map(id => { const q = B.Q.get(id), p = q.p.obj; return { id, x: p.position.x, z: p.position.z, ry: p.rotation.y, asleep: q.c.asleep }; }), B.rt.lulu.obj.position.x, B.rt.lulu.obj.position.z, not);

/** Hold ✋: her hand goes to the pocket / the tray. Somebody turns round: let go, or be seen. → true: it's done */
export async function slip(X, target, where) {
    const { rt, B } = X, Sp = B.sp, q = target; let k = 0, seenT = 0, rel = 0.25, said = false; const m = spoonMesh(B, 1.5); rt.add(m); if (q) q.held = 6; rt.lulu.act("tiptoe");
    let dn = true; const d = e => { if (!(e.target && e.target.closest && e.target.closest("button"))) dn = true; }, u = () => { dn = false; }; document.addEventListener("pointerdown", d, true); document.addEventListener("pointerup", u, true); document.addEventListener("pointercancel", u, true); dn = false;
    const p0 = rt.lulu.obj.position, tp = () => (where ? where() : q.p.obj.position), side = () => { const t = tp(); return Math.atan2(p0.x - t.x, p0.z - t.z); }; X.film.shot((r, tall) => { const t = tp(), a = side() + 0.95, d_ = tall ? 2.7 : 2.3; return { eye: [t.x + Math.sin(a) * d_, 1.65, t.z + Math.cos(a) * d_], look: [(t.x + p0.x) / 2, 1.0, (t.z + p0.z) / 2], fov: tall ? 56 : 46 }; }, { inS: 0.35, rate: 6 });
    let caught = null;
    await X.mode({ up: "LET GO", prompt: () => (seenT > 0 ? L.spoon.letgo : q ? fill("Hold on, and don't breathe", {}) : "Hold on, and look at the ceiling"), id: "hgSlip", update(r, dt, In) {
        const on = dn || input.interactHeld || !!(B.test && B.test.hold); if (In.back || (X.cutOff && X.cutOff())) return true; if (!on) { rel -= dt; if (rel < 0 && k > 0) k = Math.max(0, k - dt * 0.5); } const w = eyes(B, q ? q.cid : null); if (on) { k += dt / 1.7; if (Math.random() < dt * 3) tone(90 + k * 60, 0.09, "sine", 0.1, 80); }
        // (they get restless: the closest one starts to turn)
        if (on && !said && k > 0.35 && Math.random() < dt * 0.9) { const c = known(B).filter(id => id !== (q && q.cid) && !B.Q.get(id).pose.sit).sort((a, b) => dist(B, a) - dist(B, b))[0], z = c && B.Q.get(c); if (z && dist(B, c) < 4.5) { said = true; const zp = z.p.obj.position; z.ry = Math.atan2(p0.x - zp.x, p0.z - zp.z) + (Math.random() - 0.5) * 1.6; z.turn = 5; X.bub(c, "Hm?", 1.1); } }
        if (w.length && on && k > 0.08) { seenT += dt; if (seenT > 0.75) { caught = w; return true; } } else seenT = Math.max(0, seenT - dt * 2);
        const h = rt.lulu.obj, t = tp(); h.rotation.y = Math.atan2(t.x - p0.x, t.z - p0.z); const e = Math.min(1, k); m.position.set(p0.x + (t.x - p0.x) * (0.35 + 0.5 * e), 0.95, p0.z + (t.z - p0.z) * (0.35 + 0.5 * e)); m.rotation.z = Math.sin(rt.t * 20) * (seenT > 0 ? 0.3 : 0.06); rt.lulu.hand = { x: m.position.x, y: 0.95, z: m.position.z, w: 1, lean: 0.12 }; return k >= 1;
    }, stop() { document.removeEventListener("pointerdown", d, true); document.removeEventListener("pointerup", u, true); document.removeEventListener("pointercancel", u, true); rt.lulu.hand = null; m.removeFromParent(); } }); X.ok(); X.film.cut(); if (q) q.held = 0;
    if (caught) { for (const id of caught) if (!Sp.seen.includes(id)) Sp.seen.push(id); X.bub(caught[0], pick(L.spoon.caught), 2.6); snd("clang"); emit("hungry:spoon", { how: "seen", by: caught[0] }); await X.wait(0.8); return false; }
    if (k < 1) return false; Sp.where = q ? q.cid : "tray"; tone(q ? 300 : 1500, 0.12, "triangle", 0.1, q ? 200 : 1480); X.lulu(q ? L.spoon.slipOk : L.spoon.trayOk, 2.6); emit("hungry:spoon", { how: q ? "slip" : "tray", who: q ? q.cid : "" }); X.S.sp = Sp; X.keep(); return true;
}
const dist = (B, id) => { const p = B.Q.get(id).p.obj.position, l = B.rt.lulu.obj.position; return Math.hypot(p.x - l.x, p.z - l.z); };
/** They ask her. Once each. */
export async function askedBy(X, q) {
    const { B } = X, Sp = B.sp, c = q.c, o = { emoji: "🥄", color: "#4A2C5E", person: q }; if (Sp.asked[c.id] || c.asleep) return X.say(c.name, c.spoon, o); Sp.asked[c.id] = 1; await X.say(c.name, c.spoon, o);
    if (Sp.owned || (c.host)) return; const others = known(B).filter(i => i !== c.id && !byId(i).asleep), worst = others.find(i => i === (c.id === "edna" ? "perel" : "edna")) || others[0], b = byId(worst).short, i = await X.choose(c.name, fill(L.spoon.asked, { who: c.short }), L.spoon.askOpts.map(t => fill(t, { b })), o);
    if (i === 0) { if (Sp.where !== R.LULU) { await X.say(c.name, L.spoon.lie[0], o); return; } Sp.told.push(c.id); if (c.kind < -0.5) { q.p.act("point"); X.bub(c.id, L.spoon.tells, 2.8); for (const id of alive(B)) if (dist2(B, id, q) < 4.2 && !Sp.seen.includes(id)) Sp.seen.push(id); } else { X.trust(c.id, c.kind > 0.4 ? 1 : 0); await X.say(c.name, L.spoon.know[c.kind > 0.4 ? 1 : 0], o); } }
    else if (i === 1) await X.say(c.name, (X.S.trust[c.id] || 0) > 0 ? L.spoon.lie[1] : L.spoon.lie[0], o);
    else if (i === 2) { Sp.blamed[worst] = (Sp.blamed[worst] || 0) + ((X.S.trust[c.id] || 0) >= 0 ? 1 : 0); q.p.act("whisper"); await X.say(c.name, fill(pick(L.spoon.blame), { b }), o); }
}
const dist2 = (B, id, q) => { const a = B.Q.get(id).p.obj.position, b = q.p.obj.position; return Math.hypot(a.x - b.x, a.z - b.z); };
/** ✋ the spoon in the air. */
export async function own(X) { const { rt, B } = X, Sp = B.sp; Sp.owned = true; const m = spoonMesh(B, 2); rt.lulu.obj.add(m); m.position.set(-0.3, 1.75, 0.1); rt.lulu.act("show"); B.T.look = 1; X.film.shot((r, tall) => { const o = rt.lulu.obj.position; return { eye: [o.x + 0.8, 1.5, o.z + (tall ? 3.4 : 2.9)], look: [o.x, 1.2, o.z], fov: 50 }; }, { secs: 3.4 }); rt.lulu.obj.rotation.y = 0.2; await X.say("Lulu", L.spoon.ownSay, { emoji: "🥄", color: "#E91E63" }); await X.house(L.spoon.ownHouse); m.removeFromParent(); B.T.look = 0; X.film.cut(); emit("hungry:spoon", { how: "own" }); X.S.sp = Sp; X.keep(); }

/** A waiter goes round with a tray. → what sends him away */
export function trayRound(X) {
    const { rt, B } = X, T = B.T;
    const w = B.waiters[1], tray = new THREE.Group(), b = new Bag(); b.cyl("#E3E8EC", 0, 0, 0, 0.27, 0.02, { seg: 20 }); for (let i = 0; i < 4; i++) b.cyl("#D7F0F7", Math.cos(i * 1.6) * 0.14, 0.07, Math.sin(i * 1.6) * 0.14, 0.03, 0.13, { r2: 0.036, seg: 8 }); tray.add(b.mesh(T.own)); rt.add(tray); w.p.obj.visible = true; w.stunt = true; const way = [[-6.4, -11.8], [-0.8, -12.0], [1.4, -9.7], [1.2, -4.9], [-1.0, -3.0], [-4.2, -3.0], [-4.4, -7.2], [-6.2, -8.2]]; let at = 0; w.p.obj.position.set(way[0][0], 0, way[0][1]);
    B.tray = { w, pos: () => tray.position, tick(dt) { const o = w.p.obj, t = way[at], dx = t[0] - o.position.x, dz = t[1] - o.position.z, d = Math.hypot(dx, dz), near = Math.hypot(o.position.x - rt.lulu.obj.position.x, o.position.z - rt.lulu.obj.position.z) < 1.3, v = near ? 0 : 1.05; if (d < 0.1) at = (at + 1) % way.length; else { o.position.x += dx / d * v * dt; o.position.z += dz / d * v * dt; if (v) w.p.face(t[0], t[1], dt, 6); } const a = o.rotation.y; w.p.hand = { x: o.position.x + Math.sin(a) * 0.38 - Math.cos(a) * 0.2, y: 1.02, z: o.position.z + Math.cos(a) * 0.38 + Math.sin(a) * 0.2, w: 1, lean: 0 }; w.p.update(dt, { walk: v }); tray.position.set(o.position.x + Math.sin(a) * 0.42, 1.08, o.position.z + Math.cos(a) * 0.42); } };
    return () => { w.p.obj.visible = false; w.p.hand = null; w.stunt = false; B.tray = null; tray.removeFromParent(); };
}
/** The round: until the bell. → { out, n, by, spoon } */
export async function spoon(X) {
    const { rt, B } = X, T = B.T; B.sp = X.S.sp || { where: R.LULU, seen: [], told: [], asked: {}, blamed: {}, owned: false }; X.S.sp = B.sp; const Sp = B.sp;
    toParlor(B); T.over(-6.4); B.mill = true; B.phase = "spoon"; for (const l of L.spoon.rule) await X.house(l); X.free(true); if (Sp.where === R.LULU && !Sp.owned) { rt.lulu.act("rummage"); X.lulu(L.spoon.find, 4.2); tone(1500, 0.3, "triangle", 0.1, 1480); }
    const trayGone = trayRound(X);
    await new Promise(res => { B.ring = res; if (B.test && B.test.ring) X.later(0.3, res); }); X.ok(); B.ring = null; X.free(false); trayGone(); snd("bell"); await X.wait(0.7);
    return vote(X);
}
/** The ring round the rug. She's at the near end, everybody can see everybody. G (table.js): friends too: { players: [uids in the ring, the first at the near end], holder, saw: [who, whom] | null, stop(), decide(hers) → what votes() says } */
export async function vote(X, G = null) {
    const { rt, B, S } = X, T = B.T, Sp = B.sp, A = alive(B), at = {}, me = X.me, F = G ? G.players : [me], n = A.length + F.length, stand = []; B.phase = "vote"; B.mill = false; await X.cut(() => {
        const spot = k => { const a = Math.PI + k * 2 * Math.PI / n; return [RUG.x + Math.sin(a) * (G || innerHeight > innerWidth ? 1.72 : 2.1), RUG.z + Math.cos(a) * RING]; }, take = F.map((u, j) => [0, 1, n - 1, 2][j]); F.forEach((u, j) => { at[u] = spot(take[j]); });
        for (let k = 1; k < n; k++) if (!take.includes(k)) stand.push(k); A.forEach((id, i) => { const [x, z] = spot(stand[i]); standAt(B, id, x, z, Math.atan2(RUG.x - x, RUG.z - z)); B.Q.get(id).still = true; at[id] = [x, z]; }); if (!at[me]) at[me] = [2.9, RUG.z - 3.0]; const o = rt.lulu.obj; o.position.set(at[me][0], 0, at[me][1]); o.rotation.y = Math.atan2(RUG.x - at[me][0], RUG.z - at[me][1]); B.swain.p.obj.position.set(BELL.x, 0, -1.2); B.swain.p.obj.rotation.y = Math.PI; T.mood(0.7); T.over(RUG.z); T.look = 1;
        X.film.shot(whole, { inS: 0.01, hard: true });
    });
    await X.house(L.spoon.pockets); const holder = G ? G.holder : Sp.where; if (holder !== "tray") { for (const id of A) B.Q.get(id).p.act("rummage"); rt.lulu.act("rummage"); await X.wait(1.2); const m = spoonMesh(B, 2), p = at[holder]; m.position.set(p[0], 1.5, p[1]); rt.add(m); B.trash.push(m); X.tw(m.position, { y: 2.15 }, 0.6, "out"); tone(1500, 0.6, "triangle", 0.1, 1490); X.film.shot(on(at[holder]), { hard: true }); await X.wait(0.7); await X.house(holder === me ? L.spoon.hers : fill(L.spoon.theirs, { who: X.nameOf(holder) })); m.removeFromParent(); } else await X.house(L.spoon.none);
    if (G) { if (G.saw && B.Q.has(G.saw[0]) && at[G.saw[1]]) { const [id, u] = G.saw; B.Q.get(id).p.act("point"); X.film.shot(on(at[id]), { hard: true }); await X.say(byId(id).name, fill(G.sawSay, { who: X.short(u) }), { emoji: "👀", person: B.Q.get(id) }); } }
    else for (const id of Sp.seen.slice(0, 1)) if (B.Q.has(id) && holder !== R.LULU) { B.Q.get(id).p.act("point"); X.film.shot(on(at[id]), { hard: true }); await X.say(byId(id).name, "She put it there. I saw her hand.", { emoji: "👀", person: B.Q.get(id) }); }
    // ── she picks: whoever she turns to stands in the light ──
    await X.house(L.spoon.point); const turnOf = id => Math.atan2(at[id][0] - RUG.x, at[id][1] - (G ? RUG.z : at.lulu[1])), O = (G ? A.filter(i => !byId(i).host).concat(F.filter(u => u !== me)) : A.slice()).sort((a, b) => turnOf(b) - turnOf(a)); if (G) G.start(); let k = Math.floor(O.length / 2), mv = 0, done = false;
    const cone = new THREE.Mesh(T.own(new THREE.ConeGeometry(0.75, 5.6, 22, 1, true)), T.own(new THREE.MeshBasicMaterial({ color: "#FFE9B0", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }))); cone.position.set(0, 2.8, 0); rt.add(cone); const V = new THREE.Vector3(); let tapped = null; const tap = e => { if (!(e.target && e.target.closest && e.target.closest("button"))) tapped = { x: e.clientX, y: e.clientY }; }; document.addEventListener("pointerdown", tap, true);
    X.film.shot((r, tall) => ({ eye: tall ? [0, 3.6, RUG.z - 6.6] : [0, 2.35, RUG.z - 5.6], look: [0, tall ? 0.9 : 1.05, RUG.z + 0.5], fov: tall ? 82 : 60 }), { hard: true });
    await X.mode({ up: "LEAVE", finger: true, id: "hgPoint", prompt: () => fill(L.spoon.act, { who: X.short(O[k]) }), update(r, dt, In) {
        if (G && G.stop()) return true; if (ctx.dialogOpen) { tapped = null; return false; } if (In.back) { rt.askLeave(); return false; } mv -= dt; if (Math.abs(input.moveX) > 0.4) { if (mv <= 0) { mv = 0.24; k = (k + Math.sign(input.moveX) + O.length) % O.length; tone(520, 0.04, "triangle", 0.05); } } else mv = Math.min(mv, 0.02); let go = In.interact || In.confirm;
        if (tapped) { let best = null, bs = 110; O.forEach((id, i) => { for (const y of [0.6, 1.4]) { V.set(at[id][0], y, at[id][1]).project(rt.set.camera); const d = Math.hypot((V.x + 1) / 2 * innerWidth - tapped.x, (1 - V.y) / 2 * innerHeight - tapped.y); if (d < bs) { bs = d; best = i; } } }); if (best != null) { if (best === k) go = true; k = best; } tapped = null; }
        if (B.test && B.test.hers) { k = Math.max(0, O.indexOf(B.test.hers)); go = true; } const p = at[O[k]]; cone.position.x += (p[0] - cone.position.x) * Math.min(1, dt * 12); cone.position.z += (p[1] - cone.position.z) * Math.min(1, dt * 12); const o = rt.lulu.obj; o.rotation.y = Math.atan2(p[0] - o.position.x, p[1] - o.position.z); if (go) done = true; return done;
    }, stop() { document.removeEventListener("pointerdown", tap, true); } }); X.ok(); cone.removeFromParent();
    const hers = G && !done ? null : O[k], v = G ? await G.decide(hers) : R.votes({ alive: A, trust: S.trust, spoon: holder, owned: Sp.owned, told: Sp.told, blamed: Sp.blamed, seen: Sp.seen, hers, seed: S.seed }); X.film.shot(whole, { hard: true });
    // ── all at once ──
    for (const p of ["sine", "triangle"]) tone(98, 1.6, p, 0.1, 92); await X.wait(1.1); const P = pos => id => { const f = at[id], t = at[v.by[id]] || [RUG.x, RUG.z]; return Math.atan2(t[0] - f[0], t[1] - f[1]); }, turn = P(); noise(0.18, 0.25, 1500); tone(196, 0.5, "sawtooth", 0.08, 190);
    for (const id of A) { const q = B.Q.get(id); q.p.obj.rotation.y = q.ry = turn(id); q.pose = { point: true }; } if (v.by[me]) { rt.lulu.obj.rotation.y = turn(me); rt.luluPose = { point: true }; } await X.wait(2.6); const friend = A.find(id => (S.trust[id] || 0) >= 2 && v.by[id] !== me); if (friend && (v.n[me] || 0) > 0) { X.bub(friend, L.spoon.friend, 2.6); await X.wait(1.8); }
    X.film.shot(on(at[v.out]), { hard: true }); const W = ["no votes", "one finger", "two fingers", "three fingers", "four fingers", "five fingers", "six fingers", "seven fingers", "eight fingers", "nine fingers", "ten fingers"][v.n[v.out]]; await X.house(v.out === me ? fill(L.spoon.mostHer, { n: W }) : fill(L.spoon.most, { n: W, who: X.nameOf(v.out) })); for (const id of A) B.Q.get(id).pose = {}; rt.luluPose = null;
    for (const c of CAST) if (v.by[me] === c.id && B.Q.has(c.id) && v.out !== c.id) X.trust(c.id, -2); return { out: v.out, n: v.n, by: v.by, hers, spoon: holder };
}
const whole = (r, tall) => (tall ? { eye: [0.3, 5.8, RUG.z - 5.9], look: [0, 0.45, RUG.z - 0.1], fov: 70 } : { eye: [3.4, 4.7, RUG.z - 5.0], look: [0, 0.6, RUG.z], fov: 54 });
const on = p => (r, tall) => { const dx = RUG.x - p[0], dz = RUG.z - p[1], d = Math.hypot(dx, dz) || 1, k = tall ? 3.5 : 3.0; return { eye: [p[0] + dx / d * k + dz / d * 0.8, 1.75, p[1] + dz / d * k - dx / d * 0.8], look: [p[0], 1.2, p[1]], fov: tall ? 56 : 46 }; };
