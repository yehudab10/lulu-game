// features/subway/acts.js — 🎭 A SCENE IN THE CAR (roadmap 87 step 3): who is on this train (seeded by its departure: friends in the car meet
// the same person), what they do whether she looks or not, and what happens when she does. ✋ on them asks; not pressing it is ignoring them.
//   castOf(key, hour, holy) → a row of acts-data.js | null      pure
//   stage(rt, d, { key, hour, holy, u, next }) → { act, busy, clear, tick(dt) } | null
//        before the riders are put in: `clear` = the part of the aisle the scene needs · next(): into the next car
//   d.focus = where the lens leans to while they talk (car.js › lens)
import * as THREE from "three";
import { ctx, on, emit, pick } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { ACTS, RARITY, NEXTCAR, TOWNTALK } from "./acts-data.js";
import { PROPS } from "./acts-props.js";
import { S } from "./fare.js";
import { h01 } from "./car.js";
import { CAR as C } from "./data.js";
import { moment, momentOf, rideStarts, DBGM, fame } from "./moments.js";
import { MSAY } from "./moments-data.js";
import * as SFX from "../town/sfx.js";

if (!S.met) S.met = {};
// (the ones she has met get talked about in town)
on("boot", () => { try { if (ctx.react && ctx.react.addLine) for (const [id, line] of Object.entries(TOWNTALK)) ctx.react.addLine({ line, when: () => !!(S.met && S.met[id]) }); } catch (e) { console.error("[subway] town talk", e); } });
/** tests: who's on (undefined = as seeded, null = nobody, or an id). */
export const DBG = { act: undefined };
const inHours = (a, h) => !a.hours || (a.hours[0] > a.hours[1] ? h >= a.hours[0] || h < a.hours[1] : h >= a.hours[0] && h < a.hours[1]);
export { rideStarts, momentOf, DBGM };
export function castOf(key, hour = 12, holy = false) {
    if (DBG.act !== undefined) return ACTS.find(a => a.id === DBG.act) || null;
    const r = h01(key + "act"), tier = r < RARITY.none ? null : r < RARITY.odd ? "odd" : r < RARITY.rare ? "rare" : "legend";
    if (!tier) return null;
    const l = ACTS.filter(a => a.tier === tier && (!holy || a.holy) && inHours(a, hour));
    return l.length ? l[Math.floor(h01(key + "who") * l.length)] : null;
}
/** Somebody asked her to talk to one person on the Q (connect › favors "sister"): then there is one. */
const wanted = () => { try { return ctx.talk.carrying().some(x => x.f.id === "sister" && !x.did); } catch (e) { return false; } };
const somebody = (key, h, holy) => { const l = ACTS.filter(a => a.tier === "odd" && a.who && (!holy || a.holy) && inHours(a, h)); return l.length ? l[Math.floor(h01(key + "who") * l.length)] : null; };
export const actFor = (key, h, holy) => castOf(key, h, holy) || (DBG.act === undefined && wanted() ? somebody(key, h, holy) : null);
/** What the conductor knows about her: true things, said as if anybody could see them. */
function fact() {
    const n = ctx.wallet && ctx.wallet.coins != null ? ctx.wallet.coins : null, L = [];
    if (S.hops > 2) L.push("She has gone over a turnstile. More than twice. Lovely form.");
    if (S.owes) L.push("She owes two coins to a woman in a booth. The woman isn't worried. The woman keeps a list.");
    if (n != null) L.push(n < 20 ? "She has very few coins, and she's holding them very tightly." : n > 3000 ? "She has a great many coins, and one sock with a hole. She knows which." : "She's got enough for a knish. She's been thinking about the knish.");
    const k = Object.keys(S.met).length; if (k > 5) L.push(`She has met ${k} of our regulars. She still thinks it's chance.`);
    L.push("She has a seat and she's thinking about the other seat."); return L[0];
}

export function stage(rt, d, { key, hour, holy, u, next }) {
    const act = actFor(key, hour, holy), W = { act, busy: false, clear: act ? [-2.95, 3.1] : null, done: false, said: 0, T: 0, wait: 2.6 };
    const root = new THREE.Group(); rt.add(root);
    if (next) for (const e of [-1, 1]) rt.hot({ id: "next" + e, x: 0, z: e * (C.LEN - 0.75), r: 0.85, label: NEXTCAR.label, enabled: () => d.up && !d.leaving && !d.done && !W.busy && u() < 0.85, action: () => { SFX.chime(0.4); next(); } });
    /** ✋ is theirs now (from her seat too: the stick stands her up). */
    W.open = () => !!act && !(d.win && d.win.out) && !W.done && !W.busy && !d.leaving && !d.done && W.T > 1.2 && !(d.offer && d.offer());
    if (!act) {
        W.tick = dt => { W.T += dt; }; moment(rt, d, W, { key, hour, holy, u });
        // (a face from the billboards: the car has noticed)
        const f0 = W.tick; let seen = !(fame() >= 25 && h01(key + "fame") < 0.5); W.tick = dt => { f0(dt); if (!seen && W.T > 4 && !W.busy && !ctx.dialogOpen && d.talker) { seen = true; rt.bubble(pick(MSAY.famous), d.talker, 3); } };
        return W;
    }
    const met = S.met[act.id] || 0; let A = null, move = null, head = null;
    W.build = () => {
        const [x, z, ry] = act.at;
        if (act.who) {
            const cast = []; for (let i = 0; i < (act.cast || 0); i++) cast.push(rt.person("cast" + i, "npcMan", { x: 0.1, z: -3.1, ry: 0 }, { faceLulu: false, collide: false, scale: 0.9, role: "wait", colors: { Top: i ? "#1E88E5" : "#43A047", Bottom: "#263238", Hair: i ? "#5D4037" : "#212121" } }));
            const q = rt.person("act", act.who[0], { x, z, ry }, { faceLulu: false, role: "wait", colors: act.who[1], name: act.name, post: (p, dt) => { if (move) move(W.T, dt, A); } });
            A = { p: q.p, obj: q.p.obj, rec: q, rt, root, at: act.at, cast }; head = q.p.obj;
        } else {
            // (a voice: the little grille over the aisle)
            const o = new THREE.Object3D(); o.position.set(x, 0.55, z); root.add(o); const g = rt.own(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 16)), m = new THREE.Mesh(g, rt.own(new THREE.MeshStandardMaterial({ color: "#5C6166", roughness: 0.5 }))); m.position.set(x, C.H - 0.02, z); root.add(m); head = o; A = { obj: o, root, rt, at: act.at };
        }
        try { move = act.who && PROPS[act.id] ? PROPS[act.id](rt, A) : null; } catch (e) { console.error("[subway] dress " + act.id, e); }
        root.traverse(o => { if (o.isMesh) o.raycast = THREE.Object3D.prototype.raycast; });
        W.hot = rt.hot({ id: "act", x, z, r: 2.7, label: act.label, enabled: () => W.open(), action: () => talk() });
        W.actor = A;
    };
    const say = (t, o = head, secs = 3) => { if (!rt.disposed) rt.bubble(t, o, secs); };
    const later = s => new Promise(r => rt.timers.push({ once: true, t: s, gate: false, fn: r }));
    /** One turn with them: they ask, she picks, they answer. */
    async function talk() {
        W.busy = true; W.done = true; const p = A.rec, who = { emoji: "🚇", color: "#37474F", person: p || undefined };
        d.focus = { x: act.at[0], z: act.at[1], k: 1 };
        const i = await rt.choose(act.name, met ? act.again + " " + act.ask : act.ask, act.opts.map(o => o[0]), who);
        if (rt.disposed) return;
        if (i < 0) { W.busy = false; W.done = false; d.focus = null; return; }
        const [, mine, lines, fx] = act.opts[i];
        S.met[act.id] = met + 1; saveSoon(); emit("subway:met", { id: act.id, tier: act.tier, choice: i });
        say(mine, rt.lulu.obj, 2.2);
        if (fx === "dance") { if (!d.up && W.stand) W.stand(); d.dance = 5; SFX.clap(1); }
        else if (fx === "clap") { d.dance = 0; for (let k = 0; k < 4; k++) rt.timers.push({ once: true, t: 0.4 + k * 0.4, gate: false, fn: () => SFX.clap(0.8) }); cheer(); }
        else if (fx === "sit" && W.sit) W.sit();
        else if (fx === "lights") { const L = rt.set, a = L.hemi.intensity, b = L.sun.intensity; [1.2, 1.5, 1.8].forEach((t, k) => rt.timers.push({ once: true, t, gate: false, fn: () => { if (rt.disposed) return; const on = k % 2; L.hemi.intensity = on ? a : a * 0.25; L.sun.intensity = on ? b : b * 0.1; } })); rt.timers.push({ once: true, t: 2.1, gate: false, fn: () => { if (!rt.disposed) { L.hemi.intensity = a; L.sun.intensity = b; } } }); }
        else if (fx === "kind") { try { if (ctx.react && ctx.react.did) ctx.react.did("subwayKind", { kind: 1 }, [], "street"); } catch (e) { /* no react */ } }
        await later(1.9);
        for (const l of lines) { if (rt.disposed) return; say(l, head, 3.2); await later(3.3); }
        if (rt.disposed) return;
        const r = d.talker; if (r && act.aside) say(pick(act.aside), r, 2.8);
        W.busy = false; d.focus = null;
        if (act.tier === "legend" && !met) emit("subway:legend", { id: act.id });
    }
    function cheer() { for (const q of rt.people) if (/^rider/.test(q.id)) { const p0 = q.pose; q.pose = Object.assign({}, p0, { cheer: true }); rt.timers.push({ once: true, t: 2.4, gate: false, fn: () => { q.pose = p0; } }); } }
    W.tick = dt => {
        W.T += dt;
        // (a phone held upright: they'd be out of the picture — the lens stays with them while ✋ is up)
        if (act.who && !W.busy && !d.up && rt.set.camera.aspect < 1) { if (W.open()) { d.focus = { x: act.at[0], z: act.at[1], k: 0.9 }; W.leans = true; } else if (W.leans) { W.leans = false; d.focus = null; } }
        if (d.dance > 0) { d.dance -= dt; if (d.up) rt.luluPose = d.dance > 0 ? { dance: true } : null; }
        if (W.busy || W.done || ctx.dialogOpen) return;
        // on their own: a line every few seconds, for whoever listens
        if (W.T > W.wait && W.said < act.hi.length && u() < 0.9) { let t = act.hi[W.said++]; if (t === "{fact}") t = fact(); if (W.said === 1) { SFX.ping(); d.focus = { x: act.at[0], z: act.at[1], k: 0.55 }; rt.timers.push({ once: true, t: 3, gate: false, fn: () => { if (!W.busy && !W.leans) d.focus = null; } }); } say(t, head, 3); W.wait = W.T + 6.5; }
    };
    return W;
}
