// features/broadway/onstage.js — 🌟 SHE'S IN IT. Bluma the stage manager keeps the ladder (career.js): she says what part it is, who bought the house and what the
// lines are; then the curtain is up and Lulu stands where that actor would have stood, in his costume, with his steps — if she presses them (play.js).
// Two ways on: NOW, the short version for whoever hired the bus (her own copy of the evening: clock.js › force), or TONIGHT, the real curtain, the whole show,
// for everybody in the house.
import * as THREE from "three";
import { ctx, emit, on } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { dissolve } from "../../core/transition.js";
import { payCareer } from "../careers/engine.js";
import { R, S, state } from "./room.js";
import { force, dice, SHOW_IDS, skip, shared, nowS } from "./clock.js";
import { SHOWS, score, lenOf } from "./shows/index.js";
import { H, PERFS } from "./data.js";
import { Bag } from "./kit.js";
import { WEAR } from "./wardrobe.js";
import { pose, apply } from "./dance.js";
import { SFX, babble, applause } from "./sound.js";
import * as C from "./career.js";
import { PARTS, HOUSES, chart } from "./parts.js";
import { Play, auto } from "./play.js";

export const WHO = "Bluma (stage manager)";
export const car = () => { if (!S.car || S.car !== car.c) S.car = car.c = C.clean(S.car); return S.car; };
export const fame = () => C.fameNow(car(), Date.now());
/** Somebody saw her somewhere (an ad, the finale, a gig): → what it did. */
export function seen(gain, cap = 100) { const d = C.seen(car(), gain, cap, Date.now()); saveSoon(); return d; }
const pick = a => a[Math.floor(Math.random() * a.length)];

/** Costume pieces over whatever she has on: → take them off again. */
export function wear(p, list) {
    const mine = [], own = o => { mine.push(o); return o; }, bags = {};
    for (const w of list) { const [n, a, b] = [].concat(w), W = WEAR[n]; if (W && p.limbs[W[0]]) W[1](bags[W[0]] || (bags[W[0]] = new Bag()), a, b); }
    const mat = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })), on_ = Object.keys(bags).map(l => { const m = bags[l].mesh(own, mat); m.userData.costume = true; p.limbs[l].add(m); return m; });
    return () => { for (const m of on_) m.removeFromParent(); for (const m of mine) m.dispose(); };
}
const L = {
    corner: (n) => (n ? "The radiator's by the door, on the corner. One good day in it and we'll talk about dancing." : "You want to be in the THEATER? Wonderful. Everybody starts on the corner. In the radiator. It's out front. It's warm in there. That's not a compliment."),
    hat: n => `Not bad, for a radiator. Now with a hat: out front, you dance, they stop, or they don't. ${n > 1 ? "Two" : "One"} good one${n > 1 ? "s" : ""} and I'll have something with a roof.`,
    off: "Tonight's dark. So is everybody. Go home, eat something.", mid: "They're ON. You're not. Shhh. Come at the end.",
    up: { hat: "You sold eleven tickets as a RADIATOR. Take a hat. Out front. Dance.", row: "I saw you out there. My own husband stopped, and he doesn't stop for red lights. You're in the back row.", words: "You're getting a part with WORDS. Three sentences. Don't let it go to your head, there's a wig going there.", under: "You're the understudy. She has a cold. She always has a cold. Tonight we'll let her have it.", lead: "Forget the understudy. It's yours. The bulbs man is on his ladder. How do you spell Lulu?" },
    q: { flop: ["The hook. We haven't used the hook since 1974. They're still laughing. I'm not saying it's bad.", "You know what? They'll never forget it. I'm trying to."], poor: ["Well. You were there. The whole time. I counted.", "Your left was their right. It's the theater, somebody has to be wrong."], okay: ["Nobody asked for their money back. In this business that's a parade.", "I've seen worse. I've MARRIED worse."], good: ["They laughed where they should and cried where they shouldn't. Good. GOOD.", "My mother called. She was in row F. She says you could eat more, but good."], great: ["In thirty years… no. I'm not crying. It's the dust. It's a very moving dust.", "They stood up! They had nowhere to go and they stood UP!"] },
};
const SHOWN = ["kvetch", "kugel"];

/** ✋ Bluma. */
export async function bluma(rt) {
    const c = car(), o = state(), person = rt.byId.bluma, say = (t, e = "🎭") => rt.say(WHO, t, { emoji: e, person }), hold = ctx.broadway && ctx.broadway.debug.F.shut; if (hold) return say(L.off);
    const more = ctx.broadway.extras ? ctx.broadway.extras(rt) : [];                     // (her own show, the crooked rows: producer.js / crooked.js)
    if (o.on && !force.t) return say(L.mid);
    const inS = -o.t, soon = o.t < 0 && inS < 75, mine = c.r >= 2, opts = [], run = [];
    if (mine) { opts.push("Put me on now"); run.push(() => now(rt)); opts.push(soon ? `Tonight's show (curtain in ${Math.max(5, Math.round(inS))} s)` : `The real show, ${PERFS[o.P.k].at}`); run.push(() => tonight(rt, o)); } else { opts.push("I'll wear the radiator"); run.push(() => say("Out front, by the door. There's a zipper. There WAS a zipper.")); }
    for (const [t, f] of more) { opts.push(t); run.push(f); } opts.push("Not now");
    const left = C.goodLeft(c), R_ = C.RUNGS[c.r], i = await rt.choose(WHO, !mine ? (c.r ? L.hat(left) : L.corner(c.n)) : `${c.r === 5 ? "My star!" : R_.name + "."} ${left === Infinity ? "What do you want to do tonight?" : left === 1 ? "One more good one and we talk." : "Two good ones and we talk."}`, opts, { emoji: "🎭", person }); if (run[i]) return run[i]();
}
async function now(rt) {
    const c = car(); let i = 0; if (C.RUNGS[c.r]) { i = await rt.choose(WHO, "Somebody's always hired a bus. Which one do you know?", SHOWN.map(s => { const p = PARTS[s][C.RUNGS[c.r].id]; return `${p.name} · ${SHOWS[s].title}`; }), { emoji: "🎭", person: rt.byId.bluma }); if (!(i >= 0)) return; }
    return goOn(rt, { show: SHOWN[i], rung: c.r });
}
async function tonight(rt, o) {
    const inS = -o.t, person = rt.byId.bluma; if (inS > 75 && !shared() && !force.t) { skip(inS - 24); return goOn(rt, { show: o.P.show, rung: car().r, real: true }); }
    if (inS > 75) { S.on = o.P.n; saveSoon(); return rt.say(WHO, `Curtain's in ${Math.round(inS / 60)} minutes. I'm writing you down. Be back here a minute before. Not a minute after. I've been a minute after. It's cold there.`, { emoji: "📋", person }); }
    return goOn(rt, { show: o.P.show, rung: car().r, real: true });
}

const _eye = new THREE.Vector3(), _look = new THREE.Vector3(), _v = new THREE.Vector3();
function hook3d() { const mine = [], own = o => (mine.push(o), o), B = new Bag(), c = "#B9743A"; B.cyl(c, 4.2, 0, 0, 0.06, 8, { rz: Math.PI / 2, seg: 10 }).ring(c, 0.2, 0.5, 0, 0.5, 0.06, { arc: Math.PI * 1.25, rz: Math.PI * 0.5, seg: 22 }); const m = B.mesh(own); m.userData.drop = () => { m.removeFromParent(); for (const x of mine) x.dispose(); }; return m; }

/** The whole of it: the brief, the costume, the show, and what Bluma thinks. o: { show, rung, real, quiet (tests: no talk) } → the result */
export async function goOn(rt, o) {
    const B = rt.data.bw, S_ = score(o.show); if (!S_ || B.role) return null; const P = o.part || PARTS[o.show][C.RUNGS[o.rung].id], c = car(), n = o.real ? state().P.n : 900000 + (c.n | 0) * 7 + Math.max(0, SHOW_IDS.indexOf(o.show)), house = HOUSES[Math.floor(dice(n, "house") * 3)], ch = chart(S_, P, { short: !o.real, r: k => dice(n, "ch" + k + o.show), easy: 1 }), person = rt.byId.bluma, stage0 = o.stage || {};
    rt.busy = true;
    try {
        if (!o.quiet) { await rt.say(WHO, P.say, { emoji: "🎭", person }); const w = ch.moments.filter(m => m.k === "line"); if (w.length) await rt.say(WHO, `Your ${w.length > 1 ? "lines" : "line"}. Say it back in your head: ${w.map(m => `"${m.right}"`).join(" … ")}`, { emoji: "📜", person }); await rt.say(WHO, house.say, { emoji: "🎟️", person }); }
        if (o.real && state().P.n !== n) return null;
        const back = rt.lulu.obj.position.clone(), yaw = rt.lulu.obj.rotation.y; let off = null, end = null, clock = ch.segs[0][0] - 2.2, seg = 0, jump = false, hook = null, hookT = 0, quitT = 0; const segs = ch.segs.map(q => q.slice()), last = segs[segs.length - 1]; if (last[1] > S_.len - 17) last[1] = S_.len - 3.5; else segs.push([S_.len - 17, S_.len - 3.5]);      // (…and the bows)
        if (!o.real) { force.t = { show: o.show, t: clock, n }; }
        await new Promise(res => dissolve(() => { off = wear(rt.lulu, P.wear); res(); }));
        if (o.real) tellFriends(n, o.rung);
        const play = new Play({ moments: ch.moments, mood: stage0.mood != null ? stage0.mood : 0.5, house: house.id, now: () => state().t, on: (k, m, ok) => event(rt, play, k, m, ok) });
        B.role = { who: P.who, play, tick: dt => shadow(rt, P.who, play, dt, hook) };
        B.role.t0 = 0; const cam = { s: 0 }; rt.camFn = (r, dt, snap) => camera(r, dt, snap, cam);
        await rt.runMode({
            update(r, dt, Pr) {
                const t = state();
                if (hook) { hookT += dt; const st = B.st; hook.position.set(B.role.x + 0.35 + Math.max(0, 1 - hookT / 0.9) * 7 + 0, -0.4 + 1.15, B.role.z - 0.35); if (hookT > 0.9) { B.role.pull = (hookT - 0.9) * 5.2; hook.position.x = B.role.x + 0.35; } if (st) B.laughT = 1; if (!o.real) force.t.t += dt * 0.2; if (hookT > 2.7) { end = "hook"; return true; } return false; }
                if (!o.real) { if (!jump) { clock += dt * auto.speed; force.t = { show: o.show, t: clock, n }; } if (clock > segs[seg][1] && !jump) { if (seg + 1 >= segs.length) { end = "done"; return true; } jump = true; dissolve(() => { seg++; clock = segs[seg][0]; force.t = { show: o.show, t: clock, n }; jump = false; }); } }
                else if (t.P.n !== n || t.t > S_.len - 2) { end = "done"; return true; }
                play.update(dt * (o.real ? 1 : auto.speed), Pr);
                if (Pr.back && !play.cur) { if (quitT > 0) { end = "walk"; return true; } quitT = 3; play.cheer("Again = walk off"); } if (quitT > 0) quitT -= dt;
                if (play.hooked && !hook) { play.end(); hook = hook3d(); hook.rotation.y = 0; B.st.g.add(hook); SFX.whoosh(); setTimeout(() => SFX.gong && SFX.gong(), 800); B.cap.say(B.st.S.cast[P.who].name, "Is that the HOOK?!", 2, "#FFC58A"); }
                return false;
            },
        });
        play.end(); const res = end === "walk" ? null : o.own ? C.verdict({ mood: play.mood, acc: play.acc, hooked: end === "hook" }) : C.played(c, { rung: o.rung, mood: play.mood, acc: play.acc, hooked: end === "hook", real: o.real }, Date.now());
        await new Promise(r2 => dissolve(() => { if (hook) hook.userData.drop(); off(); B.role = null; rt.camFn = null; rt.luluPose = null; if (!o.real) force.t = null; rt.lulu.obj.position.copy(back); rt.lulu.obj.rotation.y = yaw; r2(); }));
        if (!res) { saveSoon(); if (!o.quiet) await rt.say(WHO, "You walked OFF? In the middle? …There's a door for that. It's in act three.", { emoji: "🎭", person }); return null; }
        if (o.own) return res; S.on = null; saveSoon(); const pay = payCareer(res.want, "on stage at the Schmaltz", res.q !== "flop"); emit("broadway:played", { show: o.show, rung: o.rung, q: res.q, fame: res.fame, real: !!o.real, pay: pay.n }); emit("stat", { id: "onStage", n: 1 });
        if (!o.quiet) { applause(1.4, 0.3); await rt.say(WHO, pick(L.q[res.q]), { emoji: { flop: "🪝", poor: "😬", okay: "🙂", good: "😄", great: "🌟" }[res.q], person }); if (res.up) { SFX.rimshot(); await rt.say(WHO, L.up[C.RUNGS[c.r].id], { emoji: "🌟", person }); } }
        return Object.assign(res, { pay: pay.n });
    } catch (e) { console.error("[broadway] on stage", e); R.err = R.err || "onstage: " + String((e && e.stack) || e).slice(0, 400); if (!o.real) force.t = null; B.role = null; rt.camFn = null; return null; } finally { rt.busy = false; document.body.classList.remove("bw-play", "bw-pick"); const r = document.getElementById("bwPlay"); if (r) r.classList.remove("on", "pick"); }
}
/** A press that mattered. */
function event(rt, play, k, m, ok) {
    const B = rt.data.bw, st = B.st; if (!st) return;
    if (k === "ask") { SFX.pop(); return; }
    if (k === "note") { if (ok) { if (play.streak % 4 === 0) st.mood.clap = 0.5; } else if (Math.random() < 0.3) SFX.creak(); return; }
    if (k === "line") {
        const mine = S_name(B); if (ok) { B.laughT = 1.2; if (m.own) { B.cap.say(mine, m.right, 2.2, "#FFB3CE"); babble(m.right, { f: 300, size: 1.2 }, 1.4); } play.cheer(m.own ? "Every radiator's dream" : "Word for word!"); return; }
        const wrong = m.pick >= 0 ? m.opts[m.pick] : "…"; if (m.pick < 0) play.cheer("…what was it?", "#FF8A80"); setTimeout(() => { if (rt.disposed || !B.role) return; B.cap.say(mine, wrong, 2, "#FF8AC4"); babble(wrong, { f: 300, size: 1.2 }, 1.6); B.laughT = 1.6; setTimeout(() => { if (rt.disposed || !B.role) return; const w = B.st.S.cast[m.back[0]] || {}; B.cap.say(w.name || "", m.back[1], 3, w.ink); if (w.voice) babble(m.back[1], w.voice, 2.6); }, 2000); }, m.own ? 0 : 150); return;
    }
    if (k === "wrong") { if (ok === true) { B.laughT = 2.2; play.cheer(pick(["They LOVED it!", "It's IN now. Every night.", "Best part of the show!"])); SFX.rimshot(); } else if (ok) { play.cheer("Hm.", "#fff"); } else { play.cheer("They noticed.", "#FF8A80"); SFX.gulp && SFX.gulp(); } const c = B.role; if (c && m.pick >= 0) c.trick = { k: play.o.house && m.style[m.pick], t: 0 }; return; }
    if (k === "hold") { if (ok) { B.laughT = 0; st.mood.clap = 1; applause(1.6, 0.6); } else { SFX.squeak(); B.laughT = 1.4; } }
}
const S_name = B => (B.st.S.cast[B.role.who] || {}).name || "Lulu";
const TRICK = { big: "spin", dry: "still", sweet: "smile" };
/** She stands in his place: his marks, his steps (when she's with them), his gestures. After the stage is set, every frame. */
function shadow(rt, who, play, dt, hooked) {
    const B = rt.data.bw, st = B.st, a = st && st.A[who], p = rt.lulu, r = B.role; if (!a) return; const q = a.p.obj, o = p.obj; rt.luluPose = {};
    r.x = q.position.x; r.z = q.position.z; r.in = q.visible; o.position.copy(q.position); if (r.pull) { o.position.x = Math.min(9.2, r.x + r.pull); r.x = o.position.x; } o.rotation.y = q.rotation.y; o.visible = r.in || !!r.pull; q.visible = false;
    let G = null; if (r.pull != null && r.pull > 0) G = pose("gasp", 3, 0, 1, false); else if (r.trick && (r.trick.t += dt) < 1.6) G = pose(TRICK[r.trick.k] || "still", r.trick.t * 1.9, 0, 1, false); else if (play.oops > 0 && a.w > 0) G = pose("shiver", (st.beat || 0) + 0.5, 3, 7, true); else if (a.w > 0 && a.mv) { const m = a.mv, b0 = st.beatAt(m.t0 + 0.02), b = st.beat != null && b0 != null ? st.beat - Math.round(b0) : (st.t - m.t0) * 1.7; G = pose(m.move, Math.max(0, b) * m.rate + m.off, m.i, m.n, m.flip); }
    if (G) { const w = play.oops > 0 ? 1 : Math.max(0.3, a.w); apply(p, G, w); if (r.trick && r.trick.t < 1.6) { o.rotation.y += G.yaw; o.position.y += G.hop; } } else if (a.g && a.g !== r.g) { r.g = a.g; if (st.t - a.g.t < 1.2 && p.act) p.act(a.g.name, a.g.d); }
    if (play.mood > 0.62) st.mood.clap = Math.max(st.mood.clap, (play.mood - 0.62) * 0.9);
}
export function camera(rt, dt, snap, c) {
    const B = rt.data.bw, st = B.st, r = B.role; if (!st || !r) return false; const cam = rt.set.camera, asp = window.innerWidth / Math.max(1, window.innerHeight), up = asp < 1, first = !c.s; c.s = 1;
    const hx = r.x != null && Math.abs(r.x) < 6 ? r.x : st.camX || 0, w = up ? 4.6 : 7.4, x = hx * (up ? 0.92 : 0.72), V = Math.max(up ? 4.4 : 3.7, w / asp); _eye.set(x * 0.35, 1.5, -2.6); _look.set(x, H.stage + 1.35 - V * (up ? 0.13 : 0.17), 8);
    const k = first || snap ? 1 : 1 - Math.exp(-dt * 4); (c.e || (c.e = _eye.clone())).lerp(_eye, k); (c.l || (c.l = _look.clone())).lerp(_look, k); cam.position.copy(c.e); const f = 2 * Math.atan(V / 2 / c.e.distanceTo(c.l)) * 180 / Math.PI; c.f = c.f ? c.f + (f - c.f) * k : f; if (Math.abs(cam.fov - c.f) > 0.01) { cam.fov = c.f; cam.updateProjectionMatrix(); } cam.lookAt(c.l); return true;
}
// ── friends in the house see her where that actor was ──
const TAKEN = {}; function tellFriends(n, rung) { try { if (ctx.party && ctx.party.active) ctx.party.broadcast("bwr", n, rung); } catch (e) { /* they see both */ } }
on("party:bc", ({ p, k, a }) => { if (k !== "bwr" || !p || !a) return; TAKEN[p.uid] = { n: a[0] | 0, r: Math.max(0, Math.min(5, a[1] | 0)) }; });
export function taken(o, st) { for (const u in TAKEN) { const q = TAKEN[u]; if (q.n !== o.P.n) { if (q.n < o.P.n) delete TAKEN[u]; continue; } const P = PARTS[o.P.show] && PARTS[o.P.show][C.RUNGS[q.r].id]; if (P && st.A[P.who]) st.A[P.who].p.obj.visible = false; } }
export { nowS, lenOf };
void _v;
