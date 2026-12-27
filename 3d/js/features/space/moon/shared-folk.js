// features/space/moon/shared-folk.js: 👩‍🚀👩‍🚀 the others, to be seen: the nearest one (two on a strong device) as whole people in the flight suit, with their own face and hair, their car's color where hers is red and the ground's own way
// of walking; whoever is a few steps further off as a light figure (shared-light.js). Their names over them, their footprints behind them. Made a little at a time, one after the other, so nobody's arrival is felt.
import * as THREE from "three";
import { ctx } from "../../../core/ctx.js";
import { spawnPerson } from "../../../core/people.js";
import { ensureModels, models } from "../../../models.js";
import { Bubble, NameTag, personKey } from "../../party/remote.js";
import { suitSteps } from "../orbit/suit.js";
import { PAINT } from "../data.js";
import { PRINTS } from "./moon-data.js";
import { now } from "./shared-net.js";
import { Body, Puppet } from "./shared-puppet.js";
import { Light, accent } from "./shared-light.js";
import { melt } from "./shared-melt.js";

/** How many whole people a device has room for besides her; how many light ones, how many names; metres a name is read, and where somebody becomes whole and light again (some slack, so it doesn't flicker) */
export const MANY = { low: 1, medium: 1, high: 2 }, LIGHT = { low: 10, medium: 16, high: 24 }, TAGS = { low: 2, medium: 5, high: 8 }, NAME = 34, NEAR = [12, 16], DOTS = { low: 40, medium: 42, high: 46 };
const _c = new THREE.Color(), _t = new THREE.Color(), _p = new THREE.Vector3(), _v = new THREE.Vector3();
/** What is red on the suit gets her own color: [vertex …] once, then as often as she likes */
function redOf(g, own) { const a = g.attributes.color, l = []; _t.set(PAINT.tomato); for (let i = 0; i < a.count; i++) if ((!own || own[i]) && Math.abs(a.getX(i) - _t.r) + Math.abs(a.getY(i) - _t.g) + Math.abs(a.getZ(i) - _t.b) < 0.02) l.push(i); return l; }

/** Which model she is made of here. A style nobody knows is the hair she has by herself. One whose skinned model has still to be fetched (features/lulu: until then the stiff body would stand in, fifteen draws of it) as well, till it has come; with the skinned ones switched off (?look=0), always */
const RIG = { luluPerson_bouncy: "luluRigBouncy", luluPerson_avigail: "luluRigAvigail" }, asked = new Set();
export function keyOf(style) { const k = personKey(style), r = RIG[k]; if (!r || !ctx.lulu || !ctx.lulu.on) return "luluPerson"; if (models[r]) return k; if (!asked.has(r)) { asked.add(r); ensureModels([r]).catch(() => { }); } return "luluPerson"; }
/** Color and hairdo as this device can draw them now: when that changes she is made anew */
const lookOf = (C, k = keyOf(C.style)) => (C.hair || "") + "|" + k;
function* person(G, N, tier, U) {
    const C = N.colors, k = keyOf(C.style), per = spawnPerson(k, { colors: C.hair ? { Hair: C.hair } : null }); yield; per.obj.name = "Moon_other"; per.obj.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
    // (never her finest face: that one is for herself)
    if (per.doll) { const d = per.doll, was = d.lod, least = tier === "high" ? 1 : 2; d.lod = l => was.call(d, Math.max(l, least)); d.lod(d.level); } yield;
    let ball = null; const suit = yield* suitSteps(per, U, "low"); suit.out(true); yield; if (suit.kit) suit.kit.traverse(o => {
        if (!o.isMesh || o.material.name !== "bubble") return; const g = o.material.uniforms.uGlass; if (g) g.value = 1;          // (real glass, as hers out here; every suit has its own material: the flight's stay as they are)
        if (tier === "low") { o.geometry.dispose(); o.geometry = new THREE.SphereGeometry(0.265, 12, 9).translate(0, 1.585, 0.012); ball = o.geometry; }
    }); const one = yield* melt(per.obj, suit, tier), M = one ? one.mesh : suit.mesh, F = { N, per, suit, one, ball, red: M ? redOf(M.geometry, one && one.own) : [], key: "", obj: per.obj, act: new Body(per, 1 + Math.random() * 5) };
    F.wear = c => { if (c === F.key) return; F.key = c; if (!M) return; accent(c, _c); const a = M.geometry.attributes.color; for (const i of F.red) a.setXYZ(i, _c.r, _c.g, _c.b); a.needsUpdate = true; }; F.wear(C.accent); F.look = lookOf(C, k); return F;
}
/** Everybody but her. U = the light of the ground (G.L). marks(uid, list) = where their boots came down */
export class Folk {
    constructor(G, tier, marks, shade) { this.G = G; this.tier = tier; this.marks = marks; this.F = new Map(); this.T = new Map(); this.O = new Map(); this.job = null; this.many = MANY[tier] || 1; this.over = false; this.cast = null; this.light = new Light(G, tier); this.shade = shade; this.most = TAGS[tier] || 3; this.lit = []; this.dots = []; }
    /** L = shared-net.js' walkers, me = { x, z } */
    step(dt, L, me, camera) {
        const t = now(), G = this.G; for (const N of L) { N.dm = Math.hypot(N.x - me.x, N.z - me.z); N.d = N.dm - (this.F.has(N.uid) ? 4 : 0) - (N.friend ? 3 : 0); } const by = L.filter(N => !N.inside).sort((a, b) => a.d - b.d), whole = by.filter(N => N.dm < NEAR[this.F.has(N.uid) ? 1 : 0]).slice(0, this.many), W = new Set(whole.map(N => N.uid)), seen = new Set(L.map(N => N.uid));
        for (const [uid, F] of this.F) { const N = F.N; if (!seen.has(uid) || !W.has(uid)) { this.drop(uid); continue; } if (F.look !== lookOf(N.colors) && t - (F.lookT || (F.lookT = t)) > 1.5) this.drop(uid); }
        this.make(whole);
        for (const N of whole) { const F = this.F.get(N.uid); if (!F) continue; F.N = N; F.wear(N.colors.accent); const P = F.P || (F.P = this.legs(N)); F.act.W = P; P.follow(dt, N); F.act.show(dt, N, t); F.obj.visible = true; if (F.suit.hair) F.suit.hair(P.air ? Math.min(0.4, 0.12 + 0.3 * Math.max(0, -P.vy * 0.1)) : 0.05, t); }
        // everybody else: light, or a few dots
        const most = LIGHT[this.tier] || 10, rest = by.filter(N => !this.F.has(N.uid)).sort((a, b) => a.dm - b.dm), lit = this.lit = rest.filter((N, i) => i < most && N.dm < (DOTS[this.tier] || 50)), dots = this.dots = rest.filter(N => !lit.includes(N)); this.light.set(lit, dots, dt, (N, k) => { const s = k ? 0.10 : -0.10; this.mark(N.uid, N.x + Math.cos(N.yaw) * s, N.z - Math.sin(N.yaw) * s, N.yaw, !!k, 0.6); });
        // on a strong device the nearest one throws a real shadow; all the others' are laid on the ground
        const first = this.tier !== "high" ? null : whole.map(N => this.F.get(N.uid)).find(F => F && F.obj.visible) || null; if (first !== this.cast) { if (this.cast) G.cast(this.cast.obj, false); this.cast = first; if (first) G.cast(first.obj, "live"); }
        const tall = N => (N.act === "sit" || N.act === "eat" ? 1.05 : N.act === "plant" ? 1.4 : 1.75); this.shade.walk([...whole.filter(N => { const F = this.F.get(N.uid); return F && F !== first; }), ...lit].map(N => ({ x: N.x, z: N.z, h: Math.max(0, N.y), tall: tall(N) })));
        this.over_(dt, by, t, camera); for (const uid of [...this.T.keys()]) if (!seen.has(uid) && this.T.get(uid).length === 0) this.T.delete(uid);
    }
    /** Names and words over their heads: the nearest ones' */
    over_(dt, by, t, camera) {
        let c = 0; const few = this.tier === "low", G = this.G, on = new Set(), far = N => { const F = this.F.get(N.uid), o = F && F.P ? F.obj.position : null; _v.set(o ? o.x : N.x, o ? o.y : G.h(N.x, N.z) + N.y - (N.act === "sit" || N.act === "eat" ? 0.6 : 0), o ? o.z : N.z); return camera ? _p.copy(_v).applyMatrix4(G.obj.matrixWorld).distanceTo(camera.position) : 9; };
        for (const N of [...by].sort((a, b) => a.dm - b.dm)) {
            const cd = far(N); if (cd > NAME + 20 || (few && c >= this.most)) continue; let O = this.O.get(N.uid); const speaks = N.em && t - N.em.at < 1.5; if (c >= this.most && !speaks) continue; c++; on.add(N.uid); if (!O) this.O.set(N.uid, O = { tag: new NameTag(), bub: null, emAt: 0 });
            const x = _v.x, y = _v.y, z = _v.z, tg = O.tag.sp; tg.visible = cd < NAME && cd > 1.2; if (tg.visible) { O.tag.set(N.name, N.colors.accent, null); const k = 0.62 * O.tag.base * Math.min(1.5, Math.max(0.55, cd / 9)); tg.scale.set(k, k * O.tag.aspect, 1); tg.position.set(x, y + 2.08 + 0.10 * k, z); tg.material.opacity = Math.min(1, (NAME - cd) / 6); if (!tg.parent) G.obj.add(tg); }
            if (N.em && N.em.at !== O.emAt) { O.emAt = N.em.at; if (speaks && this.words) { const w = this.words(N.em.g); if (w) { if (!O.bub) { O.bub = new Bubble(); G.obj.add(O.bub.sp); } O.bub.show(w); } } } if (O.bub) { O.bub.life -= dt; const b = O.bub.sp; b.visible = O.bub.life > 0; b.position.set(x, y + 2.75, z); const k = O.bub.base * 0.7; b.scale.set(k, k * O.bub.aspect, 1); if (few && b.visible) { tg.visible = false; b.position.y = y + 2.4; } }          // (LOW: her word in place of her name, two of them at most)
        }
        this.labels = 0; for (const O of this.O.values()) this.labels += (O.tag.sp.visible ? 1 : 0) + (O.bub && O.bub.sp.visible ? 1 : 0);
        for (const [uid, O] of this.O) if (!on.has(uid)) { this.O.delete(uid); O.tag.sp.removeFromParent(); O.tag.dispose(); if (O.bub) { O.bub.sp.removeFromParent(); O.bub.dispose(); } }
    }
    /** LOW has ten draws for all of them: with the first one's sign in sight, and somebody near whose body takes three, one name instead of two */
    room(sign) { if (this.tier === "low") this.most = sign && [...this.F.values()].some(F => F.per.doll) ? 1 : TAGS.low; }
    mark(uid, x, z, yaw, left, deep) { let T = this.T.get(uid); if (!T) this.T.set(uid, T = []); T.push([x, z, yaw, left ? 1 : 0, deep]); if (T.length > PRINTS.friend) T.splice(0, T.length - PRINTS.friend); this.marks(uid, T); }
    legs(N) { const p = new Puppet(this.G, { x: N.x, z: N.z, yaw: N.yaw }, (x, z, yaw, left, deep) => this.mark(N.uid, x, z, yaw, left, deep)); p.place(N.x, N.z, N.yaw); return p; }
    /** One at a time, about 3 ms a frame */
    make(whole) {
        if (!this.job) { const N = whole.find(q => !this.F.has(q.uid)); if (!N) return; if (!models.luluPerson) { if (!this.asked) { this.asked = true; ensureModels(["luluPerson"]).catch(() => { this.asked = false; }); } return; } this.job = { N, g: person(this.G, N, this.tier, this.G.L) }; }
        const J = this.job, a = performance.now(); try { let r; do { r = J.g.next(); if (r.done) { this.job = null; const F = r.value; if (this.F.has(J.N.uid) || this.over) { this.free(F); return; } F.obj.visible = false; this.G.obj.add(F.obj); this.F.set(J.N.uid, F); return; } } while (performance.now() - a < 3); } catch (e) { this.job = null; console.error("[moon] somebody", e); }
    }
    free(F) { if (this.cast === F) { this.G.cast(F.obj, false); this.cast = null; } F.obj.removeFromParent(); if (F.one) F.one.dispose(); F.suit.dispose(); if (F.ball) F.ball.dispose(); if (F.per.dispose) F.per.dispose(); }
    drop(uid) { const F = this.F.get(uid); if (!F) return; this.F.delete(uid); this.free(F); }
    get n() { return this.F.size; }
    dispose() { this.over = true; for (const uid of [...this.F.keys()]) this.drop(uid); if (this.job) { try { this.job.g.return(); } catch (e) { /* half made */ } this.job = null; } for (const O of this.O.values()) { O.tag.sp.removeFromParent(); O.tag.dispose(); if (O.bub) { O.bub.sp.removeFromParent(); O.bub.dispose(); } } this.O.clear(); this.light.dispose(); this.T.clear(); }
}
