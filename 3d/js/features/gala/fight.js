// features/gala/fight.js — 🎂 WHEN THE CHART WAS WRONG. The two stand up, they say it, a cake crosses the room and hits somebody who had
// nothing to do with it. Then it's a cloud with chairs in it (ruckus's own: brawl.js), and it pulls people in. She can get them out one by
// one, throw a cake herself, have the band play louder, or go in. Ima ends it. Nobody is hurt, no hearts; family and staff are never in it.
import * as THREE from "three";
import { input } from "../../input.js";
import { ctx } from "../../core/ctx.js";
import { BR, cloud, drawCloud, into, fling, launch, tickFlying, restore, quiet } from "../ruckus/brawl.js";
import { pieGeo, bake } from "../ruckus/food.js";
import { snd } from "../ruckus/sound.js";
import { applause } from "../broadway/sound.js";
import { L } from "./data.js";
import { CAKES, AT } from "./hall.js";

const pick = a => a[Math.floor(Math.random() * a.length)], PALE = ["#E8DCC8", "#CFC2AC", "#FFF3D6"], CREAM = ["#FFFFFF", "#FFF3E0", "#F8BBD0"], STAR = ["#FFEE58", "#FFC107", "#FFFFFF"];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);

/** Cakes and chairs in the air (one instanced mesh each), cream on faces. */
function air(rt) {
    const NC = 8, NH = 6, cakeG = rt.own(pieGeo()), mat = rt.own(new THREE.MeshLambertMaterial({ vertexColors: true })), B = (w, h, d) => new THREE.BoxGeometry(w, h, d), G = [0.79, 0.64, 0.25], P = [0.76, 0.13, 0.23];
    const chairG = rt.own(bake([[B(0.4, 0.05, 0.4), P, 0, 0, 0], [B(0.4, 0.5, 0.04), G, 0, 0.27, -0.19], ...[-1, 1].flatMap(a => [-1, 1].map(b => [B(0.035, 0.42, 0.035), G, a * 0.17, -0.23, b * 0.17]))]));
    const cm = new THREE.InstancedMesh(cakeG, mat, NC), hm = new THREE.InstancedMesh(chairG, mat, NH), F = [], blob = rt.own(new THREE.SphereGeometry(0.15, 10, 7)), bm = rt.own(new THREE.MeshLambertMaterial({ color: "#FFFFFF", emissive: "#665f58" })), on = []; for (const m of [cm, hm]) { m.frustumCulled = false; m.count = 0; rt.add(m); }
    const A = {
        F, toss(kind, from, to, T, hit) { if (F.filter(f => f.kind === kind).length >= (kind ? NH : NC)) return; F.push({ kind, x: from.x, y: from.y, z: from.z, vx: (to.x - from.x) / T, vz: (to.z - from.z) / T, vy: (to.y - from.y) / T + 4.5 * T, t: 0, T, hit, r: Math.random() * 6 }); snd("whoosh", 0.5); },
        cream(q) { if (on.length >= 6 || on.some(o => o.q === q)) return; const m = new THREE.Mesh(blob, bm); m.scale.set(1.05, 0.95, 0.55); m.position.set(0.02, 1.57, 0.17); q.p.obj.add(m); on.push({ q, m, t: 9 }); },
        tick(dt) {
            let a = 0, b = 0; for (let i = F.length - 1; i >= 0; i--) { const f = F[i]; f.t += dt; f.vy -= 9 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (f.t >= f.T || f.y < 0.12) { F.splice(i, 1); rt.burst(_p.set(f.x, Math.max(0.2, f.y), f.z).clone(), f.kind ? ["#C9A227", "#C2203A", "#FFF3D6"] : CREAM, f.kind ? 10 : 20, 2.6, 0.09); snd(f.kind ? "crash" : "splat", 0.5); if (f.hit) f.hit(); } }
            for (const f of F) { _q.setFromEuler(_e.set(f.kind ? f.r + f.t * 7 : 1.1, Math.atan2(f.vx, f.vz), f.r + f.t * (f.kind ? 5 : 8), "YXZ")); _m.compose(_p.set(f.x, f.y, f.z), _q, _s); if (f.kind) hm.setMatrixAt(b++, _m); else cm.setMatrixAt(a++, _m); } cm.count = a; hm.count = b; cm.instanceMatrix.needsUpdate = hm.instanceMatrix.needsUpdate = true;
            for (let i = on.length - 1; i >= 0; i--) { const o = on[i]; o.t -= dt; o.m.position.y -= dt * 0.014; if (o.t < 1) o.m.scale.setScalar(Math.max(0.01, o.t) * 0.9); if (o.t <= 0) { o.m.removeFromParent(); on.splice(i, 1); } }
        },
        stop() { for (const o of on) o.m.removeFromParent(); on.length = 0; F.length = 0; for (const m of [cm, hm]) { m.removeFromParent(); m.dispose(); } },
    }; return A;
}
/** N: { V (rules.verdict), list: [ids], rec(id), seatOf(id) → { x, z, ry }, mood (hall's crowd), shot(eye, look, fov) | null, name(id), louder() } → { pulled, hers, inIt } */
export async function fight(rt, N) {
    const { V, list } = N, a = N.rec(list[0]), b = N.rec(list[1]), T = V.spark.t, side = Math.sign(AT[T][0]), cz = Math.max(-1, Math.min(4, AT[T][1] + 0.6)), brawl = V.kind === "brawl", A = air(rt);
    const D = { t: 0, ph: "spark", inside: [], fly: [], home: [], x: 0, z: cz, hers: false, pulled: 0, next: 0, snd: 0, wasDown: true, c: cloud(rt), inIt: [list[0], list[1]], queue: list.slice(2) }; N.D = D; N.stopFight = () => stop();          // (she walks out in the middle of it: everybody back on their feet)
    const stand = (q, x, z) => { q.stunt = true; q.gaT = { x, z }; }, sits = q => { const s = N.seatOf(q.gid); q.p.obj.position.set(s.x, 0.02, s.z); q.p.obj.rotation.y = s.ry; };
    const enter = q => { into(D, q); const s = N.seatOf(q.gid); q.rkWas = { x: s.x, y: 0.02, z: s.z, ry: s.ry, collide: false, sit: true }; if (!D.inIt.includes(q.gid)) D.inIt.push(q.gid); };
    // they stand up, over there by the aisle, and say it
    stand(a, side * 0.75, cz + 0.55); stand(b, side * 0.75 * 0.4 - 0.1, cz - 0.6); D.walk = [a, b]; D.c.g.visible = false; snd("clang"); N.mood.fright = 0; N.mood.hush = 1;
    if (N.shot) N.shot([-side * 2.6, 1.75, cz + (T < 2 ? 1.9 : -3.2)], [side * 0.5, 1.05, cz], 46);
    const drive = dt => { for (const q of D.walk) { const o = q.p.obj, t = q.gaT, dx = t.x - o.position.x, dz = t.z - o.position.z, d = Math.hypot(dx, dz); o.position.y = 0; if (d > 0.08) { const s = Math.min(d, 1.7 * dt) / d; o.position.x += dx * s; o.position.z += dz * s; q.p.face(t.x, t.z, dt, 9); q.p.update(dt, { walk: 1.7 }); } else { const w = q === a ? b : a; q.p.face(w.p.obj.position.x, w.p.obj.position.z, dt, 9); q.p.update(dt, { talk: q.gaTalk }); } } };
    const tick = N.tick = dt => { D.t += dt; A.tick(dt); if (D.walk) drive(dt); D.c.g.visible = !!D.on && (D.ph === "cloud" || D.c.k > 0.03); if (D.on) { drawCloud(D, dt); tickFlying(rt, D, dt); } if (D.ph === "cloud") storm(dt); else BR.near = false; };
    const say = async (q, t, s) => { q.gaTalk = true; rt.bubble(t, q.p.obj, s, { hold: true }); q.p.act(pick(["point", "no", "gab"])); await rt.wait(s * 0.86); q.gaTalk = false; };
    let end = null; const over = new Promise(r => { end = r; });
    function storm(dt) {
        if ((D.snd -= dt) <= 0) { D.snd = 0.2 + Math.random() * 0.25; snd(pick(["sock", "slap", "knock", "boing", "squeak", "clang", "thud"]), 0.4); if (Math.random() < 0.6) rt.burst(_p.set(D.x + Math.random() - 0.5, 1 + Math.random() * 0.6, D.z + Math.random() - 0.5).clone(), STAR, 4, 2.4, 0.08); }
        const w = D.t * 0.8; D.x += (Math.sin(w) * 0.55 - D.x) * Math.min(1, dt * 1.5); D.z += (cz + Math.sin(w * 0.53) * (brawl ? 1.9 : 0.8) - D.z) * Math.min(1, dt);
        if (D.pulled !== D.was_) { D.was_ = D.pulled; D.next = Math.max(D.next, D.t + 2); }          // (whoever came out has the word first)
        if (D.t > D.next && D.t < D.end - 2.5 && D.queue.length) { D.next = D.t + (brawl ? 2.1 : 3.4); const q = N.rec(D.queue.shift()); if (q && !q.stunt) { if (quiet(rt)) rt.bubble(pick(L.join), D.c.g, 1.7, { yOff: 1.9 }); enter(q); snd("whoosh", 0.8); } }
        if (D.t > (D.ch || 0)) { D.ch = D.t + (brawl ? 1.5 : 3.6); const an = Math.random() * 6.28, r = 3 + Math.random() * 2.5; if (brawl || Math.random() < 0.4) A.toss(1, { x: D.x, y: 1.2, z: D.z }, { x: D.x + Math.cos(an) * r, y: 0.3, z: D.z + Math.sin(an) * r }, 0.95); const v = N.bystander(); if (brawl && v && Math.random() < 0.6) A.toss(0, { x: D.x, y: 1.2, z: D.z }, { x: v.p.obj.position.x, y: 1.1, z: v.p.obj.position.z }, 0.7, () => { if (!v.stunt) { A.cream(v); v.p.act("flinch"); } }); }
        const o = rt.lulu.obj, near = Math.hypot(o.position.x - D.x, o.position.z - D.z); D.hot.x = D.x; D.hot.z = D.z; BR.near = near < 2.6 && !D.her;
        const P = input.itemHeld; if (P && !D.wasDown && near < 2.4 && !D.her && !rt.busy && !ctx.dialogOpen) { D.her = { t: 0 }; D.hers = true; rt.lock = true; o.visible = false; snd("sock", 0.9); rt.burst(_p.set(D.x, 1.2, D.z).clone(), STAR, 18, 2.6, 0.09); rt.bubble("I'm the HOST!", D.c.g, 1.6); } D.wasDown = !!P;
        if (!D.her && near < 1.15 && near > 0.01) { o.position.x += (o.position.x - D.x) / near * (1.15 - near); o.position.z += (o.position.z - D.z) / near * (1.15 - near); }
        if (D.her) { D.her.t += dt; o.position.x = D.x; o.position.z = D.z; if (D.her.t > 1.7 && !D.her.out) { D.her.out = true; o.visible = true; launch(rt, D, null, rt.lulu, 0, D.z > 0 ? -1 : 1, 0.6); } }
        if ((D.t > D.end || !D.inside.length) && !(D.her && !D.her.out)) { D.ph = "out"; end(); }
    }
    const cakeHit = () => { const q = D.inside.length > 1 ? D.inside[Math.floor(Math.random() * D.inside.length)] : null; rt.burst(_p.set(D.x, 1.1, D.z).clone(), CREAM, 26, 3, 0.1); if (q) { fling(rt, D, q, 0.6); A.cream(q); } };
    const hots = [];
    const hot = h => { const r = rt.hot(h); hots.push(r); return r; };
    try {
        await rt.wait(0.9); await say(a, V.spark.say[0], 2.6); await say(b, V.spark.say[1], 2.8);
        // the cake: past the one it was for
        const v = N.bystander() || b; snd("windup", 0.6); a.p.act("toss"); await rt.wait(0.35); const at = v.p.obj.position; await new Promise(r => A.toss(0, { x: a.p.obj.position.x, y: 1.5, z: a.p.obj.position.z }, { x: at.x, y: 1.35, z: at.z }, 0.62, () => { A.cream(v); v.p.act("flinch"); r(); })); rt.bubble(pick(["…That was for HIM.", "I'm GLUTEN free!", "My SUIT! It's a RENTAL!"]), v.p.obj, 1.7); await rt.wait(1.25);
        D.walk = null; D.on = true; enter(a); enter(b); if (v !== a && v !== b && !v.fam && !v.stunt) { D.queue = D.queue.filter(i => i !== v.gid); enter(v); } D.ph = "cloud"; D.end = D.t + (brawl ? 17 : 9); D.next = D.t + 2.2; D.hot = hot({ id: "gaPull", x: 0, z: cz, r: 1.95, label: L.pull, enabled: () => D.ph === "cloud" && D.inside.length > 0 && !D.her, action: by => { const theirs = typeof by === "string"; if (!theirs && N.pulled) N.pulled(); if (theirs) { if (quiet(rt)) rt.bubble(by + " has one by the ankle!", D.c.g, 1.8, { yOff: 2 }); } else try { rt.lulu.act("give"); } catch (e) { /* */ } D.pulled++; const q = D.inside[Math.floor(Math.random() * D.inside.length)]; fling(rt, D, q, 0.5); if (D.inside.length < 2) D.end = Math.min(D.end, D.t + 1); } });
        snd("crash"); rt.burst(_p.set(0, 1, cz).clone(), PALE, 26, 3, 0.12); rt.bubble("KA-ZETZ!", D.c.g, 1.4, { yOff: 2.1, color: "#4A1512", bg: "#FFEE58" }); N.mood.fright = brawl ? 1 : 0; N.mood.laugh = brawl ? 0 : 0.7; N.mood.hush = 0; if (N.shot) N.shot(null); rt.lock = false; rt.busy = false;
        hot({ id: "gaCake", x: CAKES.x - 0.4, z: CAKES.z - 1.0, r: 1.5, label: L.cake, enabled: () => D.ph === "cloud", action: () => { D.hers = true; rt.lulu.act("toss"); const o = rt.lulu.obj.position; A.toss(0, { x: o.x, y: 1.4, z: o.z }, { x: D.x, y: 1.1, z: D.z }, 0.75, cakeHit); } });
        hot({ id: "gaLoud", x: N.band.x, z: N.band.z, r: 1.7, label: L.louder, enabled: () => D.ph === "cloud" && (D.loud | 0) < 2, action: () => { D.loud = (D.loud | 0) + 1; N.louder(); N.mood.fright = 0; N.mood.clap = 1; applause(2, 0.35); D.end = Math.max(D.t + 1.5, D.end - 3.5); } });
        await over; BR.near = false;
        // Ima has had enough
        const ima = N.rec("ima"); snd("whistleFor"); if (ima) { ima.p.act("point"); rt.bubble(L.ima[0], ima.p.obj, 2, { hold: true }); } await rt.wait(1.1); for (const q of D.inside.slice()) fling(rt, D, q, 0.62); rt.burst(_p.set(D.x, 1.2, D.z).clone(), PALE, 34, 3.6, 0.13); snd("smash"); N.mood.fright = 0; N.mood.clap = 0; N.mood.laugh = 0; if (ima) rt.bubble(L.ima[1], ima.p.obj, 3.6, { hold: true });
        for (let i = 0; i < 40 && (D.fly.length || D.home.length) && !rt.disposed; i++) await rt.wait(0.25);
    } finally { stop(); }
    function stop() { if (D.done) return; D.done = true; BR.near = false; for (const f of D.fly) f.b.free(); for (const q of [...D.inside, ...D.home, ...D.fly.map(f => f.q).filter(Boolean)]) restore(q); for (const q of [a, b]) { q.stunt = false; q.p.obj.visible = true; sits(q); } if (!rt.disposed) { rt.lulu.obj.visible = true; rt.lulu.obj.position.y = 0; rt.lock = false; rt.hots = rt.hots.filter(h => !hots.includes(h)); } D.c.g.removeFromParent(); A.stop(); N.tick = null; }
    return { pulled: D.pulled, hers: D.hers, inIt: D.inIt, loud: D.loud | 0 };
}
