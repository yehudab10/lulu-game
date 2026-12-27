// features/piano/room.js — 👂 THE ROOM LISTENS. Whoever is in it turns to her, nods, dances, holds their ears; claps when it's over. Where she has no
// business being (homes: she sneaked in) it is NOISE first: the house hears the first notes and somebody comes to look — and somebody who comes to a
// tune that is going well stands there and listens to the end before he asks himself who she is. Families remember what she played (S.who).
import { ctx } from "../../core/ctx.js";
import { SAY, tuneById } from "./tunes.js";
import { STARS } from "./rules.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const day = () => Math.floor(Date.now() / 864e5);
const HEAR = 9, CLOSE = 6;
/** Who can hear her and answer: not the babies, the pets, or somebody asleep. */
export function ears(rt, V = null) {
    const L = rt.lulu.obj.position, out = [];
    for (const q of rt.people || []) {
        if (!q.p || !q.p.obj.visible || q.stunt || (q.pose && (q.pose.lie || q.pose.sleep))) continue;
        const r = V && V.res ? V.res.find(x => x.rec === q || x.p === q.p) : null; if (r && (r.K.animal || r.kind === "baby" || r.sleep)) continue;
        const o = q.p.obj.position, d = Math.hypot(o.x - L.x, o.z - L.z); if (d < HEAR) out.push({ q, r, d });
    }
    return out.sort((a, b) => a.d - b.d);
}
export class Listeners {
    constructor(rt, P) { this.rt = rt; this.P = P; this.t = 0; this.sayT = 2.5; this.n = 0; this.woke = false; this.badT = 0; this.charmed = new Set(); this.over = 0; }
    get V() { return this.P.house ? this.P.house.V : null; }
    get sneaking() { const V = this.V; return !!V && V.mode !== "guest"; }
    /** A key went down. */
    note() {
        this.n++; if (this.n !== 3 || !this.sneaking) return;
        this.woke = true; const b = this.P.house.bang && this.P.house.bang(); if (b && b.came) { const r = this.V.res.find(x => x.kind === b.came); if (r) this.rt.bubble(pick(SAY.comes), r.p.obj, 2.4); }
    }
    /** q 0 … 1: how it sounds right now · feel: the tune's */
    tick(dt, q, feel, playing, mash = false) {
        this.t += dt; if ((this.lookT = (this.lookT || 0) - dt) > 0) return; this.lookT = 0.4;
        const rt = this.rt, V = this.V, L = rt.lulu.obj.position, E = ears(rt, V); if (!playing) return;
        for (const e of E) e.q.p.lookAt(L.x, L.z, 1.4);
        if (this.sneaking) {
            // (it's going well: whoever is near enough to see her listens instead)
            if (q >= 0.6 && !mash) for (const { r, d } of E) if (r && !r.friendly && d < CLOSE && (r.state === "routine" || r.state === "suspicious") && r.meter > 0.12) {
                r.fx = "fooled"; r.stun = Math.max(r.stun || 0, 0.9); r.fooled = r.stun; r.meter = Math.min(r.meter, 0.35); r.check = null;
                if (!this.charmed.has(r)) { this.charmed.add(r); rt.bubble(pick(SAY.charmed), r.p.obj, 2.4); }
            }
            this.badT = q < 0.4 || mash ? this.badT + 0.4 : 0; if (this.badT > 5 && this.woke) { this.badT = -6; this.P.house.bang && this.P.house.bang(); }
        }
        if ((this.sayT -= 0.4) > 0 || !E.length) return; this.sayT = 3.2 + Math.random() * 2.6;
        const { q: w } = E[Math.floor(Math.random() * Math.min(3, E.length))], good = q >= 0.6 && !mash;
        w.p.act(mash || q < 0.35 ? pick(["facepalm", "no", "shrug"]) : good ? (feel === "dance" ? "dance" : feel === "hush" ? "yawn" : pick(["nod", "nod", "clap"])) : "nod");
        if (this.sneaking || ctx.dialogOpen) return;
        if (mash) rt.bubble(pick(SAY.mash), w.p.obj, 2.4); else if (feel === "hush" && good) rt.bubble(pick(SAY.sleepy), w.p.obj, 2); else if (q < 0.35) rt.bubble(pick(SAY.bad), w.p.obj, 2.4); else if (q > 0.75 && Math.random() < 0.6) rt.bubble(pick(SAY.good), w.p.obj, 2.2);
    }
    /** The tune is over: st 0 … 3 stars. → how many were there to hear it */
    end(S, tune, st) {
        const rt = this.rt, V = this.V, E = ears(rt, V), T = tuneById(tune), good = st >= 2;
        for (const { q } of E) { if (this.sneaking && !this.charmed.has(V.res.find(r => r.rec === q))) continue; q.p.act(st ? "clap" : pick(["shrug", "facepalm"]), st ? 1.2 + st * 0.7 : 0); }
        if (T.feel === "hush" && st && V) { const was = V.hush; V.hush = was * 0.5; rt.timers.push({ once: true, t: 40, gate: false, fn: () => { if (!rt.disposed) V.hush = was; } }); for (const { q } of E) q.p.act("yawn"); }
        if (this.sneaking) {
            const r = [...this.charmed].find(x => x.stun > 0 || x.state !== "alarm"); this.charmed.clear();
            if (r) { r.fx = "fooled"; r.stun = r.fooled = 2.6; r.p.act("clap", 1.8); rt.timers.push({ once: true, t: 2.1, gate: false, fn: () => { if (!rt.disposed && r.state !== "alarm") rt.bubble(pick(SAY.wakes), r.p.obj, 2.6); } }); }
        } else if (E.length) {
            rt.bubble(pick(SAY["end" + st]), E[0].q.p.obj, 3);
            if (this.P.key && E.length) { S.who = S.who || {}; S.who[this.P.key] = { t: tune, g: st, d: day() }; const k = Object.keys(S.who); if (k.length > 24) delete S.who[k.sort((a, b) => S.who[a].d - S.who[b].d)[0]]; }
        }
        return E.length;
    }
    /** She got up. */
    gone() { this.charmed.clear(); }
}
/** Back in a house where she played (a guest): somebody brings it up, once a visit. */
export function remembered(rt, P, S) {
    const m = P.key && S.who && S.who[P.key]; if (!m || !P.house || P.house.V.mode !== "guest") return false;
    rt.timers.push({ once: true, t: 7, gate: false, fn: () => { if (rt.disposed || rt.mode || ctx.dialogOpen) return; const e = ears(rt, P.house.V)[0]; if (!e) return; const T = tuneById(m.t); rt.bubble(pick(m.g ? SAY.again : SAY.tuner).replace("{t}", T ? T.name : "that one"), e.q.p.obj, 3.2); } });
    return true;
}
export const BEST = STARS;
