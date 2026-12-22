// features/timessq/hustlers.js — 🥯🗽🤧🟥 THE COSTUME HUSTLERS (the owner: "those costume scammers on the street, like a parody of them"). Four
// grown-ups in rented suits work the plaza. Where each stands is a pure function of the world's clock (`beat`): friends see the same four. When SHE
// comes close on foot, one of them steps into her picture (her own business, as with any seller): ✋ takes it, then it costs a tip, then a friend had an
// elbow in it. Pay, offer two, no cash, the officer, or walk off: he follows half a block, complaining. A sink of a few coins, never a threat, never in
// her way (they stop short of her, and give up). None on Shabbos / Yom Tov or on December 31's evening; nobody is ever a child.
//   HUST = { list: [{ id, x, z, h, mode, … }], me: who has her now, S (the save) } · event timessq:tip { who, paid }
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { choose, say as talk } from "../../core/dialog.js";
import { sayAt } from "../world/places.js";
import { flash } from "../../hud.js";
import { addPiece, secs, clearView, T } from "./state.js";
import { onPlaza, STEPS } from "./layout.js";
import { makeSuit, dropSuits, SUITS } from "./costumes.js";
import { WHO, T2 } from "./lines.js";
import { CROWD } from "./crowd.js";
import { AGENT } from "./agent.js";
import { sfx } from "./sfx.js";

export const FEE = { base: 6, more: 1, grudge: 3, friend: 3, counter: 4, two: 2 };
export const TUNE = { see: 7.5, near: 1.55, wait: 10, follow: 15, rest: 38, again: 130, walk: 1.05, come: 1.9, home: 1.7, hide: 110 };
const S = store("timessqTips", { day: "", n: 0, paid: 0, total: 0, grudge: false });
const today = () => { const d = new Date().toDateString(); if (S.day !== d) { S.day = d; S.n = 0; S.paid = 0; S.grudge = false; } return S; };
/** What a picture costs her now: a coin more for each one she already had today, more if she fetched the officer. */
export const price = () => { const s = today(); return FEE.base + FEE.more * s.n + (s.grudge ? FEE.grudge : 0); };
// each works two places on the plaza, STAY s at one, then ambles to the other (P = there and back)
export const SPOTS = { shmutz: [[-98.6, 227.5], [-93.6, 252]], liverty: [[-111.5, 236], [-109.3, 250.5]], cough: [[-98.4, 270.6], [-92.6, 277.4]], bagel: [[-89.6, 244.5], [-89.4, 257]] };
const STAY = 42;
/** Where hustler `id` is at time t if nobody has got hold of him → { x, z, h, walk, at }. Pure. */
export function beat(id, t, o = {}) {
    const [a, b] = SPOTS[id], d = Math.hypot(b[0] - a[0], b[1] - a[1]), go = d / TUNE.walk, P = 2 * (STAY + go), r = ((t + SUITS.indexOf(id) * 31) % P + P) % P, back = r >= STAY + go, q = back ? r - STAY - go : r, k = Math.max(0, (q - STAY) / go), f = back ? b : a, g = back ? a : b, w = Math.atan2(g[0] - f[0], g[1] - f[1]);
    o.x = f[0] + (g[0] - f[0]) * k; o.z = f[1] + (g[1] - f[1]) * k; o.walk = k > 0; o.h = k > 0 ? w : 0.5 + Math.sin(t * 0.21 + SUITS.indexOf(id) * 2) * 1.5; o.at = q; return o;
}
export const HUST = { list: [], me: null, S, rest: 6 };
const line = a => a[Math.floor(Math.random() * a.length)];

/** How suit H holds itself: its own habits, by the clock. */
function gesture(H, t, o) {
    const id = H.id, w = o.walk ? Math.sin(t * 6.2 + H.k) : 0, c = (t + H.k * 5) % 17, br = Math.sin(t * 1.9 + H.k) * 0.02, P = { armL: -w * 0.5, armR: w * 0.5, legL: w * 0.5, legR: -w * 0.5, y: Math.abs(w) * 0.03, sway: w * 0.05 + (o.walk ? 0 : Math.sin(t * 0.8 + H.k) * 0.03), lean: br, headY: o.walk ? 0 : Math.sin(t * 0.5 + H.k) * 0.4 };
    if (id === "liverty") { P.armR = -2.95 + Math.sin(t * 0.7) * 0.05; P.armL = -0.25; if (c > 14 && !o.walk) { P.armR = -0.3 - (c > 16 ? (c - 16) * 2.6 : 0); P.headX = 0.3; } }      // (…and shakes it out when she thinks nobody's looking)
    if (o.walk) return P;
    if (id === "shmutz") { if (c < 5) { P.lean = 0.42 + Math.sin(t * 5) * 0.05; P.armL = P.armR = -0.62; P.headX = -0.25; } else if (c < 9) { P.armR = -2.5 + Math.sin(t * 7) * 0.3; P.armRz = -0.3; P.y = Math.abs(Math.sin(t * 3.5)) * 0.05; } }      // (hands on his knees; a wave)
    if (id === "cough") { if (c < 6) { P.armL = -0.35; P.armR = -0.35; P.armLz = 0.85; P.armRz = -0.85; P.headX = -0.18; } else if (c < 8) { const k = Math.abs(Math.sin(t * 9)); P.lean = 0.25 + k * 0.2; P.armR = -2.1; P.armRz = 0.5; P.headX = 0.3; } else if (c < 11) P.armR = -2.95; }
    if (id === "bagel") { if (c < 6) { P.armL = -0.4; P.armLz = 1.1 + Math.sin(t * 6) * 0.25; P.armRz = -1.1 - Math.sin(t * 6) * 0.25; P.sway = Math.sin(t * 3) * 0.12; } else if (c < 9) P.turn = Math.sin((c - 6) / 3 * Math.PI) * 0.7; }
    if (H.hot) { P.armL = -2.7; P.armR = id === "liverty" ? -2.95 : -2.7; P.armLz = 0.35; P.armRz = -0.35; P.sway = Math.sin(t * 5) * 0.06; }                 // (the pose, for the picture)
    if (H.ask) { P.armR = -1.25 + Math.sin(t * 6) * 0.08; P.armRz = 0; P.armL = -0.2; P.lean = 0.1; P.headX = 0.08; }                                             // (the palm)
    if (H.cross) { P.armL = -2.2 + Math.sin(t * 13) * 0.4; P.armR = -2.2 - Math.sin(t * 13) * 0.4; P.lean = 0.16; }
    return P;
}

addPiece("hustlers", root => {
    const g = new THREE.Group(); g.name = "TimesSqHustlers"; root.add(g); const O = ctx.manhattan.origin;
    const list = HUST.list = SUITS.map((id, k) => { const suit = makeSuit(id); g.add(suit.obj); suit.obj.visible = false; return { id, k, suit, x: SPOTS[id][0][0], z: SPOTS[id][0][1], h: 0, mode: "beat", t: 0, free: 0, W: WHO[id] }; });
    HUST.me = null; HUST.rest = 6; let busy = false, hideT = 0, chatT = 14; const b = {};
    const F = () => ctx.foot && ctx.foot.active && ctx.foot.debug && ctx.foot.debug.F, me = () => { const f = F(); return f && f.lulu ? f.lulu : null; };
    const bark = (H, s, dur = 2.6, cls) => { H.suit.obj.updateMatrixWorld(true); sayAt(s, H.suit.obj, { y: H.suit.high + 0.1, dur, cls }); };
    const mine = s => { const l = me(); if (l && ctx.foot.say) ctx.foot.say(l.obj, s, 2.4); };
    const off = () => !!T.holy || /look|count|cheer|party|wait/.test(CROWD.mood) || !!(ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || !!(ctx.timessq.corner && ctx.timessq.corner.on);
    const gone = () => !!T.holy || /look|count|cheer|party/.test(CROWD.mood) || hideT > 0;
    const step = (H, x, z, dt, v) => { const dx = x - H.x, dz = z - H.z, d = Math.hypot(dx, dz); H.walk = d > 0.12; if (d < 0.12) return true; const s = Math.min(d, v * dt); H.x += dx / d * s; H.z += dz / d * s; H.want = Math.atan2(dx, dz); return d - s < 0.14; };
    const send = (H, why) => { H.mode = "home"; H.hot = H.ask = H.cross = false; H.free = secs() + TUNE.again; if (HUST.me === H) HUST.me = null; HUST.rest = TUNE.rest; if (why) bark(H, line(why)); };

    // ── the picture: she and he, side by side, looking at whoever holds the camera ──
    function picture(H) {
        const f = F(), l = me(); if (!f || !l || busy) return; busy = true; H.mode = "pose"; HUST.me = H; const px = f.pos.x, pz = f.pos.z, a = Math.atan2(H.x + O.x - px, H.z + O.z - pz), face = clearView((px + H.x + O.x) / 2 - O.x, (pz + H.z + O.z) / 2 - O.z, a - Math.PI / 2, ctx.camera.aspect < 1 ? 5.2 : 3.9); let t = 0, snap = false;
        // (whichever way they both face, the lens stands in front: on the plaza side that has room)
        const mid = new THREE.Vector3(), from = new THREE.Vector3(), look = new THREE.Vector3(); mine(line(T2.lulu.pose));
        const end = () => { H.hot = false; busy = false; if (!f.script || ctx.state !== "footRun") { send(H); return; } };
        const ok = ctx.foot.script({
            noPickups: true,
            update(dt) { t += dt; l.obj.rotation.y += Math.atan2(Math.sin(face - l.obj.rotation.y), Math.cos(face - l.obj.rotation.y)) * Math.min(1, dt * 9); f.h = l.obj.rotation.y; H.want = face; H.hot = true; l.update(dt, t > 0.5 ? { cheer: true } : {}); if (t > 1.55 && !snap) { snap = true; flash(); sfx.shutter(); } if (t > 2.1) { busy = false; setTimeout(() => ask(H), 0); return false; } return true; },
            camera(dt) { const tall = ctx.camera.aspect < 1, d = tall ? 5.2 : 3.9, s = Math.sin(face), c = Math.cos(face); { const sd = Math.sin(a - face) >= 0 ? 1 : -1, tx = px - O.x + Math.cos(face) * sd * 1.3, tz = pz - O.z - Math.sin(face) * sd * 1.3; H.x += (tx - H.x) * Math.min(1, dt * 5); H.z += (tz - H.z) * Math.min(1, dt * 5); } mid.set((px + H.x + O.x) / 2, 0, (pz + H.z + O.z) / 2); from.set(mid.x + s * d, tall ? 1.35 : 1.25, mid.z + c * d); look.set(mid.x, tall ? 1.75 : 1.45, mid.z); ctx.cam.cinematic(from, look, dt, 6, tall ? 56 : 46); return true; },
            abort: end,
        });
        if (!ok) { busy = false; send(H); }
    }
    async function ask(H) {
        const W = H.W, s = today(), O2 = { emoji: W.emoji, color: W.color }, p = price(); H.hot = false; H.ask = true; H.mode = "ask"; s.n++; saveSoon(); emit("stat", { id: "timessqPhotos", n: 1 }); try { ctx.earn && ctx.earn.first && ctx.earn.first("tsqPhoto", T2.first); } catch (e) { /* no earn */ }
        busy = true; let left = false; const has = n => wallet.coins >= n, pay = n => { if (!wallet.spend(n)) return false; s.paid += n; s.total += n; saveSoon(); emit("timessq:tip", { who: H.id, paid: n }); sfx.coin(); return true; }, alive = () => ctx.state === "footRun" && HUST.me === H;
        try {
            const i = await choose(W.who, (s.grudge ? line(T2.grudge) + " " : "") + W.ask(p), [T2.pay(p), T2.two, T2.noCash, T2.officer], O2); if (!alive()) return send(H);
            if (i === 3) { mine(T2.caught[0]); s.grudge = true; saveSoon(); H.ask = false; scatter(); return; }
            let paid = false;
            if (i === 0) { if (pay(p)) { paid = true; bark(H, line(W.ok), 3); } else { await talk(W.who, T2.broke, O2); left = true; } }
            else if (i === 1) {
                const r = Math.random(); if (r < 0.5) { if (pay(FEE.two)) { paid = true; bark(H, line(W.less), 3); mine(line(T2.lulu.got)); } else left = true; }
                else { const c = Math.min(p - 1, FEE.counter + Math.floor(s.n / 3)), j = await choose(W.who, W.counter(c), [T2.fine(c), T2.leave], O2); if (!alive()) return send(H); if (j === 0 && pay(c)) { paid = true; bark(H, line(W.less), 3); } else left = true; }
            } else if (i === 2) { if (Math.random() < 0.6 && has(p)) { const j = await choose(W.who, T2.card(p), [T2.pay(p), T2.leave], O2); if (!alive()) return send(H); if (j === 0 && pay(p)) { paid = true; bark(H, line(W.ok), 3); } else left = true; } else { await talk(W.who, T2.cardNo, O2); left = true; } }
            else left = true;
            H.ask = false;
            if (left) { if (alive()) { H.mode = "follow"; H.t = 0; H.from = { x: H.x, z: H.z }; H.said = 0; mine(line(T2.lulu.left)); } else send(H); return; }
            // …and then his friend wants one
            if (paid && Math.random() < 0.6) {
                const Q = list.filter(q => q !== H && q.mode === "beat").sort((x, y) => Math.hypot(x.x - H.x, x.z - H.z) - Math.hypot(y.x - H.x, y.z - H.z))[0];
                if (Q) { const j = await choose(Q.W.who, T2.friend[Q.id] + " " + T2.friendAsk(Q.W.name, FEE.friend), [T2.fine(FEE.friend), T2.elbow], { emoji: Q.W.emoji, color: Q.W.color }); if (j === 0) { if (pay(FEE.friend)) bark(Q, line(Q.W.ok), 3); } else bark(Q, line(Q.W.sour), 3, "angry"); }
            }
            if (paid && Math.random() < 0.5) mine(line(T2.lulu.paid)); send(H);
        } finally { busy = false; H.ask = false; }
    }
    /** She fetched Officer Pinchas: a whistle, and four costumes run for the back of the red steps. */
    function scatter() { hideT = TUNE.hide; sfx.whistle(); if (AGENT.mode === "post" && AGENT.say) AGENT.say([T2.caught[2]]); list.forEach((H, k) => { H.mode = "flee"; H.t = 0; H.ask = H.hot = false; H.to = [STEPS.x - 6 + k * 3.6, STEPS.z0 - 1.6]; if (k % 2) bark(H, k > 1 ? "RUN! …Slowly! RUN SLOWLY!" : T2.caught[1], 2.6, "angry"); }); HUST.me = null; HUST.rest = TUNE.rest; }
    HUST.scatter = scatter;

    const near = () => { const f = F(); if (!f || f.phase !== "walk" || busy || T.holy || hideT > 0 || ctx.dialogOpen || (ctx.timessq.corner && ctx.timessq.corner.on)) return null; const x = f.pos.x - O.x, z = f.pos.z - O.z; let best = null, bd = 2.3; for (const H of list) { if (H.mode === "flee" || H.mode === "follow" || !H.suit.obj.visible) continue; const d = Math.hypot(H.x - x, H.z - z); if (d < bd) { bd = d; best = H; } } return best; };
    const rm = ctx.foot && ctx.foot.addSpot ? ctx.foot.addSpot({ r: 2.3, short: "PICTURE", pos() { const H = near(); return H ? { x: H.x + O.x, z: H.z + O.z } : null; }, label() { const H = near(); return H ? T2.label(H.W.name.toUpperCase()) : null; }, act() { const H = near(); if (H) picture(H); return true; } }) : null;

    return {
        tick(dt, _t, her) {
            const t = secs(), close = her && her.z > 140; if (!close) { for (const H of list) { H.suit.obj.visible = false; H.mode = "beat"; } HUST.me = null; CROWD.push = null; return; }
            if (hideT > 0 && (hideT -= dt) <= 0) for (const H of list) H.mode = "home"; HUST.rest = Math.max(0, HUST.rest - dt); chatT -= dt;
            const f = F(), hx = her.x, hz = her.z, quiet = gone(), cam = ctx.camera.position; CROWD.push = quiet ? null : list;
            // (one of them has seen her)
            if (f && f.phase === "walk" && !HUST.me && !busy && HUST.rest <= 0 && hideT <= 0 && !off() && !ctx.dialogOpen && onPlaza(hx, hz, 1)) { let best = null, bd = TUNE.see; for (const H of list) if (H.mode === "beat" && H.free < t) { const d = Math.hypot(H.x - hx, H.z - hz); if (d < bd) { bd = d; best = H; } } if (best) { HUST.me = best; best.mode = "come"; best.t = 0; } }
            for (const H of list) {
                H.walk = false; H.t += dt; const d = Math.hypot(H.x - hx, H.z - hz);
                if (H.mode === "beat") { beat(H.id, t, b); H.x = b.x; H.z = b.z; H.want = b.h; H.walk = b.walk; }
                else if (H.mode === "come") { const s = Math.sin((f && f.h) || 0), c = Math.cos((f && f.h) || 0), sd = (H.x - hx) * c - (H.z - hz) * s >= 0 ? 1 : -1; if (step(H, hx + c * sd * TUNE.near + s * 0.5, hz - s * sd * TUNE.near + c * 0.5, dt, TUNE.come) || d < TUNE.near + 0.2) { H.mode = "pitch"; H.t = 0; bark(H, line(H.W.pitch), 3); } else if (H.t > 9 || d > 13 || !f || off() || !onPlaza(H.x, H.z, 0.6)) send(H); }
                else if (H.mode === "pitch") { H.want = Math.atan2(hx - H.x, hz - H.z); H.hot = H.t < 2.4; if (d > 4.5) send(H, H.t > 1.5 ? H.W.sour : null); else if (H.t > TUNE.wait || !f || off()) send(H, H.W.home); }
                else if (H.mode === "ask" || H.mode === "pose") { if (H.mode === "ask") H.want = Math.atan2(hx - H.x, hz - H.z); if (!busy && H.t > 60) send(H); }
                else if (H.mode === "follow") { H.cross = true; const far = Math.hypot(H.x - H.from.x, H.z - H.from.z); if (d > 2.6) step(H, hx, hz, dt, 2.1); else H.want = Math.atan2(hx - H.x, hz - H.z); if (H.t - H.said > 3.1) { H.said = H.t; bark(H, line(H.W.sour), 2.6, "angry"); } if (far > TUNE.follow || H.t > 11 || !f || !onPlaza(H.x, H.z, 0.7)) send(H, H.W.home); }
                else if (H.mode === "flee") { step(H, H.to[0], H.to[1], dt, H.id === "shmutz" ? 2.4 : 3.6); if (!H.walk) { H.want = Math.PI; H.y = -0.5; } }
                else if (H.mode === "rival") { if (H.goal) step(H, H.goal.x, H.goal.z, dt, Math.hypot(H.x - H.goal.x, H.z - H.goal.z) > 1.3 ? 1.55 : 0); H.walk = H.walk && !H.hot; }
                else if (H.mode === "home") { beat(H.id, t, b); H.y = 0; if (step(H, b.x, b.z, dt, TUNE.home + (Math.hypot(H.x - b.x, H.z - b.z) > 12 ? 1.4 : 0))) H.mode = "beat"; }
                // (they go round a table or a tree, never through it — and never through her)
                if (H.mode !== "beat" && H.mode !== "flee" && H.mode !== "pose") for (const [cx, cz, r] of T.P.cols) { const x = H.x - cx, z = H.z - cz, q = Math.hypot(x, z); if (q < r + 0.4 && q > 0.01) { H.x = cx + x / q * (r + 0.4); H.z = cz + z / q * (r + 0.4); } }
                if (f && d < 0.95 && d > 0.01 && H.mode !== "pose") { H.x = hx + (H.x - hx) / d * 0.95; H.z = hz + (H.z - hz) / d * 0.95; }
                const o = H.suit.obj; o.visible = !quiet || H.mode === "flee"; if (H.mode === "flee" && !H.walk && hideT > 6) o.visible = true; if (!o.visible) continue;
                const cd = Math.hypot(H.x + O.x - cam.x, H.z + O.z - cam.z); if (cd > (ctx.gfx && ctx.gfx.tier === "low" ? 60 : 120) || cd < 1.4 || (cd < 3.2 && H.mode === "beat" && d > 2)) { o.visible = false; continue; }      // (nor right in the lens)
                o.position.set(H.x, 0.06, H.z); const dh = Math.atan2(Math.sin(H.want - o.rotation.y), Math.cos(H.want - o.rotation.y)); o.rotation.y += dh * Math.min(1, dt * 7); H.h = o.rotation.y;
                if (cd < 60 || (ctx.frames + H.k) % 3 === 0) H.suit.pose(gesture(H, t, H));
                // …a word to nobody in particular
                if (H.mode === "beat" && chatT < 0 && d < 16 && d > 5 && !off() && f) { chatT = 17; bark(H, line(H.W.pitch), 2.6); }
            }
        },
        dispose() { if (rm) rm(); for (const H of list) H.suit.dispose(); HUST.list = []; HUST.me = null; CROWD.push = null; dropSuits(); g.removeFromParent(); },
    };
});
