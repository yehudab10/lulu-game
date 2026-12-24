// features/bigjobs/street.js — 💼 SOMEBODY COMES UP TO HER. While she walks about in Midwood, a person who needs something enormous comes down the
// sidewalk, says her name and stops. ✋ = they talk. She may say not now: then they stand where they said they would, with a pin on the Map.
// Also what every job uses on the street: an Actor (a person at a place, there only while she's near) and a ✋ that belongs to the job.
import { ctx, on, hook } from "../../core/ctx.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models } from "../../models.js";
import { wear } from "../broadway/onstage.js";
import { overCar } from "./overcar.js";
import { TUNE, L, JOBS } from "./data.js";
import { S, live, holy, onFoot, free, me, dist, inTown, askOf, at, dirOf, heSays, herSay, hushFar, tell, ask, text, pin, begin, offerNow, note, oops, drop, saveSoon, line } from "./state.js";

const v = {};
/** Somebody standing (or walking) on a street. def: { key, colors, wear, name, emoji, color } + town, local, face | place() → { x, z, h } */
export class Actor {
    constructor(def) { this.def = def; this.p = null; this.at = null; this.walk = null; this.pose = {}; this.off = null; this.turn = true; this.gone = false; ALL.push(this); }
    get name() { return this.def.name; } get emoji() { return this.def.emoji; } get color() { return this.def.color; }
    place() {
        const d = this.def; if (d.place) return d.place(); const p = at(d.town, d.local); if (!p) return null;
        const f = dirOf(d.face || [0, 1]); return { x: p.x, z: p.z, h: Math.atan2(f.x, f.z) };
    }
    drop() { if (!this.p) return; if (this.off) { try { this.off(); } catch (e) { /* gone */ } this.off = null; } this.p.obj.removeFromParent(); this.p = null; this.at = null; }
    remove() { this.gone = true; this.drop(); const i = ALL.indexOf(this); if (i >= 0) ALL.splice(i, 1); }
    /** Built when she's near, taken away when she isn't. */
    stand() {
        const m = me() || (ctx.state === "playing" && ctx.car ? ctx.car.pos : null), w = this.p ? this.at : this.place(), d = w && m ? dist(m, w.x, w.z) : 1e9;
        if (this.p && !this.with && d > (this.def.far || 95)) return this.drop(); if (this.p || !w || d > (this.def.far || 95) - 15) return;
        const k = this.def.key || "npcMan"; if (!models[k]) { if (!this.asked) { this.asked = true; ensureModels([k]).catch(() => { this.asked = false; }); } return; }
        const p = this.p = spawnPerson(k, { colors: this.def.colors, scale: this.def.scale || 1 }); this.at = { x: w.x, z: w.z, h: w.h || 0 };
        if (this.def.wear && this.def.wear.length) try { this.off = wear(p, this.def.wear); } catch (e) { this.off = null; }
        p.obj.position.set(w.x, 0.02, w.z); p.obj.rotation.y = w.h || 0; p.obj.name = "BigJob_" + this.def.name; p.obj.traverse(o => { if (o.isMesh) o.castShadow = true; }); ctx.scene.add(p.obj); if (this.def.built) this.def.built(this);
    }
    tick(dt) {
        const p = this.p; if (!p) return; const o = p.obj.position, m = me(); let sp = 0;
        if (this.walk) {
            const w = this.walk, t = typeof w.to === "function" ? w.to() : w.to, dx = t.x - o.x, dz = t.z - o.z, l = Math.hypot(dx, dz);
            if (l <= (w.stop || 0.12)) { this.walk = null; if (w.then) w.then(); if (!this.p) return; } else { sp = Math.min(w.speed || 1.7, l / Math.max(dt, 1e-3)); o.x += dx / l * sp * dt; o.z += dz / l * sp * dt; p.face(t.x, t.z, dt, 9); }
            this.at.x = o.x; this.at.z = o.z;
        } else if (this.turn && m && dist(m, o.x, o.z) < 9) p.face(m.x, m.z, dt, 5);
        p.update(dt, Object.assign({ walk: sp, talk: this.talking }, this.pose));
    }
    say(t, sec) { heSays(this.p, t, sec); }
}
const ALL = [];
export const actors = ALL;

// ── ✋ on the street that belong to a job: { id, r, pos() → {x, z} | null, label, act } ──
const SPOTS = [];
export function spot(def) { const s = Object.assign({ r: 2, first: true, short: "TALK" }, def), was = s.pos; s.pos = () => { try { return live() && !holy() && onFoot() && !A.busy ? was() : null; } catch (e) { return null; } }; const lab = s.label; s.label = () => { try { return typeof lab === "function" ? lab() : lab; } catch (e) { return "Talk"; } };          // (asked for while no job is on: other features read every ✋'s label)
    const act = s.act; s.act = () => { run(act); return true; }; if (s.person) { const r = s.r; Object.defineProperty(s, "r", { get: () => overCar(r) }); } SPOTS.push(s); if (booted) ctx.foot.addSpot(s); return s; }
/** A ✋'s doing: one at a time, and an error lets her go. */
export function run(fn) { if (A.busy) return; A.busy = true; Promise.resolve().then(fn).catch(e => oops("✋", e)).finally(() => { A.busy = false; }); }

// ── who comes up to her ──
export const A = { a: null, id: "", t: 0, up: 0, busy: false, force: false };
/** A point on her own sidewalk, `m` metres ahead (or behind), where a person can stand. */
export function sidewalk(m) {
    const p = me(), rd = ctx.world && ctx.world.road; if (!p || !rd) return null; let n; try { n = rd.nearest(p.x, p.z, ctx.car.s, {}); } catch (e) { return null; } if (Math.abs(n.d) < 4 || Math.abs(n.d) > 16) return null;
    const solid = (x, z) => { try { return !!ctx.foot.debug.camSolid(x, z); } catch (e) { return false; } }, r = rd.point(n.s, n.d, v), h = r.h, f = ctx.foot.facing || 0, s = Math.cos(f - h) >= 0 ? 1 : -1;
    for (const k of [s, -s]) { let ok = true; for (let i = 3; i <= m && ok; i += 2) { const q = rd.point(n.s + k * i, n.d, {}); if (solid(q.x, q.z) || dist(p, q.x, q.z) > i + 2.5) ok = false; } if (ok) { const q = rd.point(n.s + k * m, n.d, {}); return { x: q.x, z: q.z, h: Math.atan2(p.x - q.x, p.z - q.z) }; } } return null;
}
const spotOf = id => { const J = JOBS[id]; return J && J.at; };
function clear() { if (A.a) { A.a.remove(); A.a = null; } A.id = ""; A.up = 0; }
function come(o) {
    const w = askOf(o.id, o.ed), from = sidewalk(TUNE.from); if (!from) return false;
    clear(); A.id = o.id; A.kind = "come"; A.up = 0; A.said = false; A.a = new Actor(Object.assign({}, w, { place: () => from, far: 60 })); note("come", { id: o.id }); return true;
}
function wait_(o) { const w = askOf(o.id, o.ed), J = spotOf(o.id); clear(); A.id = o.id; A.kind = "wait"; A.a = new Actor(Object.assign({}, w, { town: J.town, local: J.local, face: J.face })); }

/** Nobody looks for eleven teachers at a quarter to five in the morning. */
const awake = () => { const h = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null; return h == null || (h >= 7 && h < 22.5); };
/** Somebody is calling her, or talking to her, about a big job: nobody else starts (a pickpocket took 27 coins in the middle of the principal's story). */
export const asking = () => !!(live() && !S.job && A.a && A.a.p && ((A.kind === "come" && A.said && !S.offer?.met) || A.a.talking));
ctx.addActivity("bigjobask", asking);
on("talk:lead", e => { if (e && e.where === "call") A.next = Math.max(A.next || 0, ctx.time + 10); });          // (somebody has just called something across the street: one at a time)

function tick(dt) {
    if (!live() || (holy() && !A.busy)) { if (A.a) clear(); return; }
    if (S.job) { if (A.a && !A.busy) clear(); return; }
    A.t = free() ? A.t + dt : 0; if (A.busy) return;
    const o = offerNow(); if (!o) { if (A.a) clear(); return; } if (A.a && A.id !== o.id) clear();
    // (not met yet: they find her. She has to be out walking, in Midwood, with nobody after her)
    if (!o.met) {
        if (!A.a) { if ((A.force || (A.t > TUNE.alone && awake() && !ctx.engaged())) && inTown("midwood") && free() && (ctx.time > (A.next || 0))) { A.next = ctx.time + 6; come(o); } return; }
        const p = A.a.p; if (!p) return; A.up += dt; const m = me();
        if (!m || !inTown("midwood")) return void late(o); const d = dist(m, p.obj.position.x, p.obj.position.z);
        if (!A.a.walk && d > TUNE.stop + 0.5 && A.up < 16) A.a.walk = { to: () => me() || p.obj.position, stop: TUNE.stop, speed: d > 9 ? 3.1 : 2.1 };
        if (!A.said && d < 9.5) { A.said = true; A.a.say(askOf(o.id, o.ed).A.call, 4); if (p.act) p.act("wave"); }
        if (A.up > TUNE.stay || d > 45) late(o); return;
    }
    if (A.a && A.kind === "come" && ((A.up += dt) > 14 || !A.a.p)) clear();          // (she said not now: they've walked off to where they can be found)
    if (!A.a) wait_(o); pin(Object.assign({ name: askOf(o.id, o.ed).name }, spotOf(o.id)), false);
}
/** She didn't stop: they write, and stand where they can be found. */
function late(o) { const w = askOf(o.id, o.ed); o.met = true; o.seen = 1; A.said = false; clear(); text(w.name, w.emoji, L.missed + " " + L.laterText[o.id], w.color); saveSoon(); }

export const STARTS = {};            // id → start(job): the job's own first step (index.js)
/** ✋ the person who asks. */
export async function offer() {
    const o = S.offer; if (!o || !A.a) return; const w = Object.assign(askOf(o.id, o.ed), { p: A.a.p }), a = A.a; a.walk = null; a.talking = true;
    try {
        o.met = true; A.said = true; saveSoon(); await tell(w, w.A.pitch); let k = [0, 1, 2, 3];
        for (let n = 0; n < 6; n++) {
            const i = await ask(w, n ? "So?" : L.look[o.id], k.map(x => L.opts[x])), c = i < 0 || i >= k.length ? 3 : k[i];
            if (c === 0) { await tell(w, w.J.yes); const j = begin(o.id, o.ed); clear(); STARTS[j.id](j, w); return; }
            if (c === 1) { await tell(w, w.J.pay); k = k.filter(x => x !== 1); continue; } if (c === 2) { await tell(w, w.A.more); k = k.filter(x => x !== 2); continue; }
            await tell(w, L.later[o.id]); note("later", { id: o.id }); if (A.kind === "come") { const to = sidewalk(13) || { x: a.at.x + 8, z: a.at.z + 8 }; a.walk = { to, speed: 1.9, then: clear }; A.up = 0; } return;
        }
    } finally { a.talking = false; }
}
/** She may always give it back (📱, or the person). */
export async function giveBack() { const j = S.job; if (!j) return false; const w = askOf(j.id, j.ed), i = await ask(w, L.drop.ask, L.drop.opts); if (i !== 1) return false; drop(); return true; }

let booted = false;
export function boot() {
    booted = true; for (const s of SPOTS) ctx.foot.addSpot(s);
    spot({ id: "ask", r: 2.7, person: true, short: "TALK", pos: () => (A.a && A.a.p && S.offer && !A.a.gone ? A.a.p.obj.position : null), label: () => L.label(S.offer ? askOf(S.offer.id, S.offer.ed).name : "her"), act: offer });
    let t = 0;
    hook("prerender", dt => { dt = Math.min(0.1, dt || 0.016); try { if ((t -= dt) <= 0) { t = 0.25; hushFar(); tick(0.25); for (const a of ALL.slice()) a.stand(); } for (const a of ALL) a.tick(dt); } catch (e) { oops("street", e); } });
    on("town:leave", () => { for (const a of ALL.slice()) a.drop(); if (A.a && A.kind === "come") clear(); });
}
