// features/bigshot/talk.js — 🕴️ ONE OF HER PEOPLE HAS SOMETHING TO SAY (beats.js), and the small things she can ask of each of them. He waves, she
// goes over, they talk where they stand (she holds still, the conversation camera frames the two of them), and it can end more than one way.
import { ctx, emit } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { heal } from "../../core/driving.js";
import { TUNE, PEOPLE, DO, GONE } from "./data.js";
import { HEADLINES } from "./beats.js";
import { S, live, holy, crew, drop, note, pick, herPos, opts, pay, react, saveSoon, nameOf } from "./state.js";
import * as R from "./rules.js";
import { C, figOf, say as sayAs, redress } from "./crew.js";
import { hold } from "./koppel.js";

export const T = { next: null, idle: 0, first: true, waved: false, sipAt: -1e9, ran: null };
const usable = id => { const f = figOf(id); return f && f.placed && f.mode !== "file" ? f : null; };

/** Somebody wants a word (called while she walks about, free). */
export function offer(force) {
    if (T.next || holy() || !crew().length) return T.next;
    const b = force ? { id: force, who: R.beat(force).who === "*" ? crew()[0] : R.beat(force).who } : R.nextBeat(S.crew, S.last, S.n);
    if (!b) return null;
    T.next = b; T.waved = false; T.told = 0; T.idle = 0; note("offer", b);
    // (he has already talked to somebody else: it is in the paper before he owns up)
    if (b.id === "sold" && !S.crew[b.who].done.includes("sold")) { try { ctx.power.scandal({ head: HEADLINES[b.who], size: 1, src: "bigshot" }); } catch (e) { /* no paper */ } }
    return b;
}
export function tick(dt) {
    if (!live() || !C.figs.size || C.rt) return;
    T.idle += dt;
    if (!T.next && T.idle > (T.first ? TUNE.first : TUNE.gap) && !(ctx.engaged && ctx.engaged())) { T.first = false; offer(); T.idle = 0; }
    if (T.next && (!S.crew[T.next.who] || (R.beat(T.next.id).with && !S.crew[R.beat(T.next.id).with]))) T.next = null;
    const f = T.next && usable(T.next.who);
    if (f && !C.busy && !ctx.dialogOpen) {
        if ((T.wave = (T.wave || 0) - dt) <= 0) { T.wave = T.waved ? 16 : 1.2; if (T.waved || C.still > 0.4) { T.waved = true; f.p.act("wave", 1.3); if ((T.told = (T.told || 0) + 1) === 1 || T.told === 5) sayAs(f, R.beat(T.next.id).wave, 4); } }      // (he says it twice, a minute apart; after that it's only the hand: it was every 16 s all the way down Kings Hwy)
    }
}

export async function talk(b = T.next) {
    const f = b && figOf(b.who), B = b && R.beat(b.id); if (!f || !B) return;
    const P = PEOPLE[b.who], name = b.who === "nobody" ? nameOf("nobody") : P.name, o = opts(b.who, f.p);
    await hold(f.p, async sc => {
        await say(name, B.open, o); if (sc.done) return;
        const i = await choose(name, B.q, B.a.map(a => a[0]).concat(["‹ Let me think"]), o);
        if (sc.done || i < 0 || i >= B.a.length) return;
        const x = B.a[i][1];
        if (x.cost && !pay(x.cost)) { await say(name, "It's fine. It's fine! You'll have it on Sunday. Sunday's fine.", o); return; }
        if (x.does === "race") await race(sc, B.who, B.with);
        if (sc.done) return;
        f.p.act(x.mood < 0 ? "sigh" : x.mood > 1 ? "hop" : "nod", 1.1); await say(name, x.say, o);
        const g = B.with && figOf(B.with); if (x.reply && g && !sc.done) { g.p.act(x.other < 0 ? "sigh" : "laugh", 1.1); await say(PEOPLE[B.with].name, x.reply, opts(B.with, g.p)); }
        T.next = null; T.idle = 0; S.last = b.who; S.n++;
        R.settle(S.crew, b.who, b.id, x); react(b.id, x.react);
        if (x.does === "mottel") S.mottel = true;
        if (x.does === "cup2") S.cup2 = true;
        if (x.does === "hat") S.hat = true;
        if (x.does) redress();
        if (x.does === "fire") { await say(name, GONE.fired[b.who], o); drop(b.who, "fired"); }
        saveSoon(); note("beat", { id: b.id, end: x.end });
        emit("bigshot:beat", { id: b.id, who: b.who, end: x.end, tale: x.tale || "", name: P.short });
    });
}
/** To the corner and back: the cup against the laugh. Who wins is who gets there; she says it out loud. */
async function race(sc, a, b) {
    const h = herPos(), fx = Math.sin(C.fh || 0), fz = Math.cos(C.fh || 0), rx = -fz, rz = fx; if (!h) return;
    let L = 0; for (const m of [3, 5, 7, 9, 11, 13]) { let ok = true; try { ok = !ctx.unstuck || ctx.unstuck.normal(h.x + fx * m, h.z + fz * m, "foot") === null; } catch (e) { ok = true; } if (!ok) break; L = m; }
    if (L < 5) L = 5;
    const run = { [a]: { side: -0.7, leg: 0, v: 3.5 + Math.random() * 0.9, done: 0 }, [b]: { side: 0.7, leg: 0, v: 3.5 + Math.random() * 0.9, done: 0 } }; let place = 0;
    T.ran = null;
    sc.move = (f, dt, step) => {
        const r = run[f.id]; if (!r) return false;
        const m = r.leg ? 1.5 : L, d = step(f, h.x + fx * m + rx * r.side, h.z + fz * m + rz * r.side, r.v * (f.id === "feitel" && Math.sin(C.t * 3) > 0.75 ? 0.35 : 1), dt, 0.3);
        if (d < 0.6) { if (!r.leg) r.leg = 1; else if (!r.done) { r.done = ++place; if (place === 1) { T.ran = f.id; f.p.act("cheer" in f.p ? "hop" : "hop", 1); } } }
        return true;
    };
    sayAs(figOf(b), "HAAAA! GO!", 1.6);
    const t0 = C.t; while (!sc.done && place < 2 && C.t - t0 < 14) await new Promise(r => setTimeout(r, 60));
    sc.move = null; if (sc.done) return;
    const w = T.ran || a; note("race", { won: w });
    await say(PEOPLE[w].name, w === "lemel" ? "I WON! Not a drop! Look at the cup! LOOK AT IT!" : "I won! HAAA! I never won anything! I don't know what my face does now!", opts(w, figOf(w).p));
}

// ── ✋ on one of them, when nobody has a story ──
export function doOne(f) {
    const id = f.id, K = DO[id]; if (!K) return;
    if (id === "lemel") {
        if (C.t - T.sipAt < TUNE.sipRest) { sayAs(f, K.empty, 2.6); return; }
        T.sipAt = C.t; const L = ctx.foot.person;
        f.p.act("give", 1.0); if (L) { L.face && L.face(f.x, f.z, 1, 99); setTimeout(() => { try { L.act("drink", 1.3); } catch (e) { /* */ } }, 450); }
        if (ctx.G && ctx.G.hearts < ctx.G.maxHearts) { try { heal(1); } catch (e) { /* no run */ } }
        setTimeout(() => { if (ctx.foot.obj) ctx.foot.say(ctx.foot.obj, pick(K.say), 2.2, { own: true }); }, 1500); setTimeout(() => { if (C.figs.has("lemel")) sayAs(f, pick(K.him), 2.6); }, 3900);
        note("sip"); emit("stat", { id: "bigshotSips", n: 1 });
    } else if (id === "feitel") {
        const j = Math.floor(Math.random() * K.jokes.length); ctx.foot.say(ctx.foot.obj, K.jokes[j], 3.2, { own: true });
        setTimeout(() => { if (!C.figs.has("feitel")) return; f.p.act("laugh", 2.2); sayAs(f, pick(K.ha), 3); try { ctx.homes.stare(13, 4, K.street); } catch (e) { /* nobody about */ } }, 2300);
        note("joke"); emit("stat", { id: "bigshotJokes", n: 1 });
    } else { f.p.act(id === "berish" ? "look" : "write", 1.4); sayAs(f, pick(K.say), 3); }
}
const near = () => {
    const h = herPos(); if (!h || C.busy || C.rt || C.still < 0.35) return null;
    const b = T.next && usable(T.next.who); if (b && Math.hypot(b.x - h.x, b.z - h.z) < 3.4) return b;
    let best = null, bd = 2.6; for (const f of C.figs.values()) { if (!DO[f.id] || f.mode === "file") continue; const d = Math.hypot(f.x - h.x, f.z - h.z); if (d < bd) { bd = d; best = f; } }
    return best;
};
/** (ambient: any other ✋ in reach comes first, unless he is the one with something to say) */
export const spot = {
    r: 3.6, short: "TALK", get ambient() { return !(T.next && T.f && T.f.id === T.next.who); },
    pos() { const f = near(); T.f = f; return f ? { x: f.x, z: f.z } : null; },
    label() { const f = T.f; if (!f) return null; return T.next && T.next.who === f.id ? `💬 ${f.id === "nobody" ? "What's-his-name" : PEOPLE[f.id].short}` : f.id === "lemel" && C.t - T.sipAt < TUNE.sipRest ? DO.lemel.low : DO[f.id].label; },
    act() { const f = T.f || near(); if (!f) return; if (T.next && T.next.who === f.id) talk(); else doOne(f); },
};
