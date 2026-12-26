// features/ilstreet/shift.js — 🧆 BEHIND THE COUNTER: the falafel shift, played with one stick (or one finger) and one button.
//   A customer walks up and SHOUTS an order (pictures in a bubble; from the third one on it goes away, she has to remember) →
//   the brother tosses the balls from the fryer, she slides the pita under them → she slides it over the tubs and spoons in
//   what he asked for, never the one he said NO to → she holds it out over the end of the counter. Twice a shift the brother
//   across the tracks out-shouts them: six words on the beat, and the people in the middle of the street choose a side.
//   Stick / arrows / a finger dragged on the picture = the pita; ✋ / E / ✕ / a tap on a tub = spoon it, hand it over, shout.
// The street stays the street: she stands behind the real counter on Yaffo (ctx.foot.script), the camera on the kerb.
import * as THREE from "three";
import { ctx, css, emit } from "../../core/ctx.js";
import { input, rumble } from "../../input.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { tone, sfx } from "../interiors/fx.js";
import * as H from "../../hud.js";
import { MASK } from "../homes/crowd.js";
import { toLocal } from "../town/plan.js";
import { TUBS, SHIFT, STANDS } from "./data.js";
import { makeOrder, scoreOrder, custPay } from "./rules.js";
import { SD, AT, TUB_COLOR, wpos, outYaw } from "./stands.js";
import { WORK, CUST, DUEL, TUB } from "./lines.js";

export const SH = { on: null, auto: null, last: null, bro: null };
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)], ease = k => k * k * (3 - 2 * k);
const R0 = -1.02, R1 = 1.8, GRAB = 0.215, NEAR = 0.27, G = 7.4;

// ── the drawn order (one family with core/icons.js: ink outline, two or three flat colours, one highlight) ──
const ink = `stroke="#2b1b2e" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"`;
const PIC = {
    ball: `<circle cx="12" cy="12" r="8" fill="#A8651F" ${ink}/><path d="M9 9.5l1 .8M14 8l.6 1M15 14l1 .4M9.6 15l.6-1" ${ink} stroke-width="1.3"/><path d="M7.4 9.5a5 5 0 0 1 2.4-2.8" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>`,
    tahini: `<path d="M12 3.5c3.6 4.6 5.8 7.4 5.8 10.6a5.8 5.8 0 0 1-11.6 0C6.2 10.9 8.4 8.1 12 3.5z" fill="#E6C680" ${ink}/><path d="M9 14a3 3 0 0 0 1.8 2.8" stroke="#fff" stroke-width="1.7" fill="none" stroke-linecap="round"/>`,
    salad: `<circle cx="9.3" cy="13.6" r="5.6" fill="#E04B3A" ${ink}/><path d="M12.6 8.8l6.2-3.4 1.6 6.4-5.4 4.8z" fill="#6DB24A" ${ink}/><path d="M6.6 12a3 3 0 0 1 1.8-2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
    pickle: `<path d="M6 17.6C3.8 15.4 4.6 12 8 8.6s7.4-4.4 9.6-2.2.9 6-2.5 9.4-6.9 4-9.1 1.8z" fill="#8DB03C" ${ink}/><path d="M9.5 13.6h.1M12.4 10.8h.1M15 8.6h.1M11.6 15h.1M14.6 12h.1" stroke="#4F6B1C" stroke-width="2" stroke-linecap="round"/>`,
    cabbage: `<path d="M12 4.2c4.6 0 8 3.2 8 7.6S16.8 20 12 20s-8-3.8-8-8.2 3.4-7.6 8-7.6z" fill="#9B4A8C" ${ink}/><path d="M12 20c-.6-4.6 0-8 3.6-11M12 16c-1-2.8-2.6-4.4-5-5.4" stroke="#EFD3EA" stroke-width="1.7" fill="none" stroke-linecap="round"/>`,
    harissa: `<path d="M5.4 7.6c.6 7.4 4.4 11.4 13 11.6-3.6-2.6-4.4-6-5-11.4-.4-3-7.8-3.4-8-.2z" fill="#D32F2F" ${ink}/><path d="M9.4 5.6C9.6 4.2 10.4 3.4 12 3.4" stroke="#43c463" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M8 9.6c.3 2.4 1 4 2 5.2" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
    chips: `<path d="M7 11V5h2.6v6M10.6 11V3.6h2.8V11M14.4 11V5.4H17V11" fill="#FFCF4A" ${ink}/><path d="M5 10.4h14l-1.7 9.4H6.7z" fill="#ff4b4b" ${ink}/><path d="M8 13l.6 4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`,
};
const pic = (k, no = false) => `<span class="ff-i${no ? " no" : ""}"><svg viewBox="0 0 24 24">${PIC[k]}${no ? `<circle cx="12" cy="12" r="10.6" fill="none" stroke="#ff3b3b" stroke-width="2.6"/><path d="M4.8 4.8l14.4 14.4" stroke="#ff3b3b" stroke-width="2.6"/>` : ""}</svg></span>`;
css("il-falafel", `
#ffBub { position: fixed; z-index: 38; transform: translate(-50%, -100%); background: #FFF8EE; border-radius: 18px; padding: 7px 10px 6px; pointer-events: none; box-shadow: 0 4px 0 rgba(43,27,46,.28), 0 8px 18px rgba(43,27,46,.18);
  font: 700 14px var(--font); color: #2b1b2e; text-align: center; opacity: 0; transition: opacity .14s ease-out; width: max-content; max-width: min(56vw, 230px); }
#ffBub.on { opacity: 1; } #ffBub::after { content: ""; position: absolute; left: 50%; bottom: -9px; margin-left: -8px; border: 8px solid transparent; border-top-color: #FFF8EE; border-bottom: 0; }
#ffBub .ff-r { display: flex; gap: 3px; justify-content: center; align-items: center; margin-top: 3px; }
#ffBub .ff-i, #ffTop .ff-i { width: 34px; height: 34px; display: inline-block; position: relative; } #ffBub svg { width: 100%; height: 100%; display: block; } #ffBub .ff-i.no { margin-left: 7px; }
#ffBub .ff-n { font-size: 19px; } #ffBub.good { background: #E6F7DF; } #ffBub.good::after { border-top-color: #E6F7DF; } #ffBub.bad { background: #FFE3DE; } #ffBub.bad::after { border-top-color: #FFE3DE; }
#ffTop { position: fixed; left: 50%; top: max(10px, env(safe-area-inset-top)); transform: translateX(-50%); z-index: 37; display: flex; gap: 6px; align-items: center; pointer-events: none; background: rgba(29,21,48,.82); padding: 6px 12px; border-radius: 999px; color: #fff; font: 700 15px var(--font); font-variant-numeric: tabular-nums; }
@media (max-width: 560px) { #ffTop { top: calc(max(10px, env(safe-area-inset-top)) + 52px); } }
#ffDuel em { position: absolute; left: 50%; bottom: calc(100% + 12px); transform: translateX(-50%) rotate(-2deg); background: #fff; color: #2b1b2e; border-radius: 14px; padding: 7px 13px; font: 700 15px var(--font); white-space: nowrap; } #ffDuel em small { opacity: .6; font-weight: 600; margin-right: 6px; }
#ffTop i { width: 13px; height: 13px; border-radius: 50%; background: rgba(255,255,255,.22); display: block; } #ffTop i.ok { background: #43c463; } #ffTop i.so { background: #ffc62b; } #ffTop i.bad { background: #ff4b4b; } #ffTop i.now { box-shadow: 0 0 0 2.5px #fff; }
#ffTop b { margin-left: 6px; min-width: 34px; text-align: right; }
#ffDuel { position: fixed; left: 50%; bottom: max(8%, 26px); transform: translateX(-50%); z-index: 38; display: flex; gap: 6px; pointer-events: none; max-width: 96vw; }
#ffDuel span { min-width: 44px; padding: 9px 7px; border-radius: 14px; background: rgba(29,21,48,.72); color: rgba(255,255,255,.75); font: 700 16px var(--font); text-align: center; transition: transform .08s, background .1s; }
#ffDuel span.on { background: #ffc62b; color: #2b1b2e; transform: scale(1.22); } #ffDuel span.hit { background: #43c463; color: #fff; } #ffDuel span.miss { opacity: .45; }
#ffHint { position: fixed; left: 50%; bottom: max(22px, env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 37; pointer-events: none; background: rgba(29,21,48,.82); color: #fff; padding: 8px 15px; border-radius: 999px; font: 700 15px var(--font); white-space: nowrap; transition: opacity .3s; }
body.touch #ffDuel { bottom: max(17%, 96px); }
body.touch #ffHint { bottom: max(96px, env(safe-area-inset-bottom)); }
@media (max-width: 560px) { body.touch #ffHint { bottom: 262px; } body.touch #ffDuel { bottom: 262px; } }
#ffHint small { font-weight: 600; opacity: .85; } #ffBar { position: fixed; left: 50%; top: 24%; transform: translateX(-50%); width: min(240px, 56vw); height: 14px; border-radius: 999px; background: rgba(29,21,48,.72); z-index: 38; overflow: hidden; border: 3px solid #FFF8EE; pointer-events: none; } #ffBar i { display: block; height: 100%; width: 0; background: #ffc62b; border-radius: 999px; }
@media (prefers-reduced-motion: reduce) { #ffDuel span { transition: none; } }
`);
const div = (id, html = "") => { const e = document.createElement("div"); e.id = id; e.innerHTML = html; document.body.appendChild(e); return e; };

// ── the things in her hands ──
let KIT = null;
function kit() {
    if (KIT) return KIT;
    const bread = new THREE.MeshStandardMaterial({ color: "#E2BE84", roughness: 0.9, side: THREE.DoubleSide }), brown = new THREE.MeshStandardMaterial({ color: "#A8651F", roughness: 0.95 });
    const half = new THREE.CylinderGeometry(0.235, 0.225, 0.035, 18, 1, false, 0, Math.PI); half.rotateX(Math.PI / 2); half.rotateZ(-Math.PI / 2);
    KIT = { bread, brown, half, ball: new THREE.IcosahedronGeometry(0.082, 1), bit: new THREE.BoxGeometry(0.075, 0.075, 0.075), dab: new THREE.SphereGeometry(0.07, 8, 6), tops: Object.fromEntries(TUBS.map(t => [t, new THREE.MeshStandardMaterial({ color: TUB_COLOR[t], roughness: 0.75 })])) };
    return KIT;
}
function newPita() {
    const K = kit(), g = new THREE.Group(); g.name = "IlFalafelPita";
    for (const s of [-1, 1]) { const m = new THREE.Mesh(K.half, K.bread); m.position.z = s * 0.055; m.rotation.x = s * 0.2; g.add(m); }
    return g;
}
function putIn(pita, kind, n) {
    const K = kit(), a = (n * 2.4) % 6.28, m = kind === "ball" ? new THREE.Mesh(K.ball, K.brown) : new THREE.Mesh(kind === "tahini" || kind === "harissa" ? K.dab : K.bit, K.tops[kind]);
    if (kind === "ball") m.position.set(-0.12 + (n % 4) * 0.08, 0.02 + (n % 2) * 0.035, 0.0);
    else { m.position.set(Math.sin(a) * 0.13, 0.075 + (n % 3) * 0.02, Math.cos(a) * 0.035); m.rotation.set(n, n * 2, 0); if (kind === "chips") m.scale.set(0.5, 2.1, 0.5); }
    pita.add(m); m.scale.multiplyScalar(0.01); m.userData.pop = 0; return m;
}

const LOOKS = [
    { key: "npcMan", colors: { Top: "#1F5E8C", Bottom: "#37474F", Hair: "#3E2723" } }, { key: "npcWoman", colors: { Top: "#C2185B", Bottom: "#263238", Hair: "#5D4037" } },
    { key: "town_bochur", colors: null }, { key: "town_mom", colors: { Top: "#00695C", Bottom: "#212121" } }, { key: "npcMan", colors: { Top: "#F4EDE0", Bottom: "#5D4037", Hair: "#BDBDBD" } }, { key: "npcWoman", colors: { Top: "#FFB74D", Bottom: "#1A237E", Hair: "#212121" } },
];
const say = (obj, text, sec = 2) => { if (ctx.foot && ctx.foot.say && obj) ctx.foot.say(obj, text, sec); };
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), FROM = new THREE.Vector3(), LOOK = new THREE.Vector3();
function project(v) { V2.copy(v).project(ctx.camera); return { x: (V2.x * 0.5 + 0.5) * innerWidth, y: (-V2.y * 0.5 + 0.5) * innerHeight, on: V2.z < 1 }; }

/** Work a shift at stand `id` ("s" | "r"): o = { name (whose), count (customers), bro: Person | null, own: no brother at the fryer, peek: {…},
 *  start() } → a promise of { list: [{ s, quick }], coins, duels, quit }. The caller pays. */
export function work(id, o = {}) {
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, L = F && F.lulu;
    if (!L || SH.on || !ctx.foot.script) return Promise.resolve(null);
    ensureModels(LOOKS.map(l => l.key).filter(k => !models[k])).catch(() => { });
    return new Promise(resolve => {
        const n0 = o.count || SHIFT.line, bro = () => (o.bro ? o.bro() : null), bobj = () => { const b = bro(); return b ? b.obj : null; };
        const st = SH.on = { id, k: -1, n: n0, ph: "in", t: 0, all: 0, r: 0.1, v: 0, list: [], coins: 0, duels: 0, won: 0, air: [], order: null, got: null, pita: newPita(), cust: null, out: null, seen: 0, idle: 0, quick: 1, aim: null, tap: null, hintT: 9, quit: false, gone: false, spoon: 0, peek: o.peek ? { at: 2 + Math.floor(Math.random() * 2), st: "wait", k: 0, turn: 0, was: 0 } : null };
        const own = [], top = div("ffTop"), bub = div("ffBub"), hint = div("ffHint"), duel = div("ffDuel");
        ctx.scene.add(st.pita); SD.busy = id;
        MASK.fn = (x, z) => { const l = toLocal(x, z), Q = STANDS[id], dx = l.x - Q.x, dz = l.z - Q.z, n = dx * Q.nx + dz * Q.nz; return n > 1.9 && n < 9.6 && Math.abs(dx * Q.rx + dz * Q.rz) < 5.6; };
        // she steps in behind the counter, facing the street
        const yaw = outYaw(id), S = L.obj;
        wpos(id, st.r, AT.herN, 0, V); S.position.copy(V); S.rotation.y = yaw; F.pos.copy(V);
        L.hand = { x: 0, y: 0, z: 0, w: 1, lean: 0.06 };
        if (ctx.cam.blend) try { ctx.cam.blend(0.5); } catch (e) { /* a straight cut */ }
        const dots = () => { let h = ""; for (let i = 0; i < st.n; i++) { const q = st.list[i]; h += `<i class="${q ? (q.s > 0.8 ? "ok" : q.s >= SHIFT.back ? "so" : "bad") : i === st.k ? "now" : ""}"></i>`; } const c = Math.max(0, st.coins); top.innerHTML = h + (o.noCoins ? "" : `<b>+${c}</b>`); };
        const phase = p => { st.ph = p; st.t = 0; };
        const bubble = (html, cls = "") => { bub.innerHTML = html; bub.className = "on" + (cls ? " " + cls : ""); };
        const orderHtml = () => { const q = st.order; return `${st.line}<div class="ff-r"><span class="ff-n">${q.balls}×</span>${pic("ball")}${q.want.map(t => pic(t)).join("")}${q.no ? pic(q.no, true) : ""}</div>`; };
        let bar = null, barBox = null;
        const bubNote = () => { barBox = div("ffBar", "<i></i>"); bar = barBox.firstChild; bub.className = ""; };
        const hintNow = () => {
            if (st.ph === "peek") return;
            const tch = input.device === "touch", t = st.ph === "balls" || st.ph === "come" ? (tch ? "Drag: catch the falafel" : "◀ ▶ Catch the falafel") : st.ph === "fill" ? (tch ? "Tap a tub to spoon it in" : "◀ ▶ then spoon it in") : "";
            hint.textContent = t; hint.style.opacity = t && st.hintT > 0 && st.k < 2 ? 1 : 0;
        };
        // ── the customers ──
        function newCust() {
            const l = LOOKS[(st.k * 5 + (id === "s" ? 0 : 3) + Math.floor(Date.now() / 6e4)) % LOOKS.length], key = models[l.key] ? l.key : "npcMan";
            if (!models[key]) return null;
            const p = spawnPerson(key, { colors: l.colors }); p.obj.name = "IlFalafelCustomer"; p.obj.traverse(m => { if (m.isMesh) m.castShadow = false; });
            ctx.scene.add(p.obj); own.push(p); return { p, r: 4.3, n: 3.1 };
        }
        function next() {
            st.k++;
            if (st.k >= st.n) { phase("end"); bub.className = ""; return; }
            if (st.cust) { st.out = st.cust; st.cust = null; }
            st.order = makeOrder(st.k); st.got = { balls: 0, tops: {} }; st.line = pick(CUST.shout); st.idle = 0; st.hid = false; st.toss = 0; st.landed = 0; st.quick = 1;
            for (const c of st.pita.children.slice(2)) st.pita.remove(c);
            st.cust = newCust(); st.hintT = 7; phase("come"); dots();
        }
        function tossOne() {
            const span = 0.75 + Math.min(1.25, st.k * 0.22), last = st.air.length ? st.air[st.air.length - 1].to : st.r;
            const to = cl(last + (Math.random() < 0.5 ? -1 : 1) * (0.3 + Math.random() * span), R0 + 0.12, 1.42), T = 1.22 - Math.min(0.3, st.k * 0.05);
            const m = new THREE.Mesh(kit().ball, kit().brown); m.name = "IlFalafelBall"; ctx.scene.add(m);
            st.air.push({ m, to, t: 0, T, y0: 1.25, y1: AT.pitaY + 0.08, n0: 1.35, miss: 0 }); st.toss++;
            tone(330, 0.09, "triangle", 0.05, 190); const b = bro(); if (b && b.act) b.act("toss");
        }
        function land(a) {
            st.landed++;
            if (Math.abs(a.to - st.r) < GRAB + 0.03) {
                st.got.balls++; putIn(st.pita, "ball", st.got.balls); tone(520 + st.got.balls * 90, 0.07, "sine", 0.09); rumble(0.15, 0.1, 60); a.m.removeFromParent(); a.done = true;
                if (st.landed === st.order.balls && st.got.balls === st.order.balls && Math.random() < 0.6 && bobj()) say(bobj(), pick(WORK[id].all), 1.7);
            } else { a.miss = 0.001; a.v = 1.6; tone(150, 0.09, "sine", 0.07, 90); if (bobj() && Math.random() < 0.7) say(bobj(), pick(WORK[id].miss), 1.7); }
        }
        function spoon(t) {
            if (st.spoon > 0) return;
            st.spoon = 0.28; const n = Object.values(st.got.tops).reduce((a, b) => a + b, 0); st.got.tops[t] = (st.got.tops[t] || 0) + 1; st.idle = 0;
            putIn(st.pita, t, n); if (t !== "tahini" && t !== "harissa") putIn(st.pita, t, n + 5);
            tone(t === "chips" ? 760 : 440, 0.06, "triangle", 0.09, 240); rumble(0.1, 0.2, 50);
        }
        function give() {
            const s = scoreOrder(st.order, st.got), q = cl(st.quick, 0, 1), c = custPay(s, q), C = st.cust;
            st.list[st.k] = { s, quick: q, c }; st.coins += c;
            const no = st.order.no && st.got.tops[st.order.no];
            const t = no ? pick(CUST.no).replace(/%/g, TUB[st.order.no].toUpperCase()) : s > 0.97 ? pick(CUST.perfect) : s >= SHIFT.back ? pick(CUST.ok) : pick(CUST.back);
            bubble(t, s > 0.8 ? "good" : s >= SHIFT.back ? "" : "bad"); if (C) C.p.act && C.p.act(s > 0.97 ? "clap" : s >= SHIFT.back ? "nod" : "no");
            if (bobj() && (s > 0.97 || s < SHIFT.back)) setTimeout(() => { if (SH.on === st) say(bobj(), pick(s > 0.97 ? WORK[id].good : WORK[id].bad), 1.8); }, 700);
            if (s > 0.97) { tone(784, 0.08, "triangle", 0.1); tone(1175, 0.16, "triangle", 0.1, 0, 0.08); } else if (s < SHIFT.back) tone(196, 0.22, "sawtooth", 0.05, 130); else tone(660, 0.1, "triangle", 0.09);
            emit("ilstreet:served", { id, s, k: st.k }); phase("judge"); dots();
        }
        // ── 📣 the shouting match ──
        const BEAT = 0.46, LEADIN = 1.5;
        function startDuel() {
            phase("duel"); bub.className = ""; st.d = { hits: 0, p: {}, said: -1 }; duel.innerHTML = DUEL[id].map(w => `<span>${w}</span>`).join(""); st.duels++;
            const oth = id === "s" ? "r" : "s"; const em = document.createElement("em"); em.innerHTML = `<small>across the tracks</small>${pick(DUEL.other[oth])}`; duel.appendChild(em); st.sp = [...duel.querySelectorAll("span")]; tone(130, 0.3, "square", 0.04, 170);
        }
        function duelTick(press) {
            const D = st.d, b = Math.round((st.t - LEADIN) / BEAT), off = st.t - (LEADIN + b * BEAT), sp = st.sp;
            for (let i = 0; i < sp.length; i++) sp[i].classList.toggle("on", i === b && Math.abs(off) < 0.17);
            if (b >= 0 && b < 6 && D.said !== b && off > -0.02) { D.said = b; tone(b % 3 === 2 ? 294 : 220, 0.09, "square", 0.035); }
            if (press && b >= 0 && b < 6 && !D.p[b]) { D.p[b] = 1; const hit = Math.abs(off) < 0.155; if (hit) { D.hits++; sfx.pop ? sfx.pop() : tone(600, 0.06); say(S, DUEL[id][b] + (b === 5 ? "!!" : ""), 0.7); if (L.act) L.act("wave"); rumble(0.3, 0.2, 70); } sp[b].classList.add(hit ? "hit" : "miss"); }
            for (let i = 0; i < Math.min(6, b); i++) if (!D.p[i]) sp[i].classList.add("miss");
            if (st.t > LEADIN + 6 * BEAT + 0.5) {
                const won = D.hits >= 4; duel.innerHTML = ""; if (won) { st.won++; if (st.n < n0 + 2) st.n++; }
                const who = bobj() || S; say(who, pick(won ? DUEL.win : DUEL.lose), 2.2); emit("ilstreet:duel", { id, won, hits: D.hits });
                tone(won ? 880 : 160, 0.2, "triangle", 0.09, won ? 1320 : 110); next();
            }
        }
        // ── a finger on the picture: a drag moves the pita, a tap on a tub fetches it from there ──
        const atR = (cx, cy) => { let best = 0, bd = 1e9; for (let r = R0 - 0.3; r <= R1 + 0.35; r += 0.04) { const q = project(wpos(id, r, AT.pitaN, AT.pitaY, V)); const d = Math.abs(q.x - cx); if (d < bd) { bd = d; best = r; } } void cy; return best; };
        const pd = e => { if (e.target && e.target.closest && e.target.closest("button, a, input")) return; if (e.clientY < 60) return; st.aim = atR(e.clientX, e.clientY); st.fing = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, t: performance.now() }; };
        const pm = e => { const f = st.fing; if (!f || f.id !== e.pointerId) return; f.moved = Math.max(f.moved, Math.hypot(e.clientX - f.x, e.clientY - f.y)); st.aim = atR(e.clientX, e.clientY); };
        const pu = e => { const f = st.fing; if (!f || f.id !== e.pointerId) return; st.fing = null; if (st.ph === "duel") { st.press = true; return; } if (f.moved < 12 || performance.now() - f.t < 140) { st.tap = cl(atR(e.clientX, e.clientY), R0, R1); st.aim = null; } };
        const down = e => { if (st.ph === "duel" && !(e.target.closest && e.target.closest("button"))) st.press = true; else pd(e); };
        const up = e => { if (st.ph !== "duel") pu(e); else st.fing = null; };
        addEventListener("pointerdown", down, true); addEventListener("pointermove", pm, true); addEventListener("pointerup", up, true); addEventListener("pointercancel", up, true);
        function finish(quit) {
            if (st.gone) return; st.gone = true;
            removeEventListener("pointerdown", down, true); removeEventListener("pointermove", pm, true); removeEventListener("pointerup", up, true); removeEventListener("pointercancel", up, true);
            for (const e of [top, bub, hint, duel, barBox]) if (e) e.remove(); for (const a of st.air) a.m.removeFromParent(); st.pita.removeFromParent(); for (const p of own) p.obj.removeFromParent();
            L.hand = null; SD.busy = null; MASK.fn = null; SH.on = null; SH.last = { id, list: st.list.slice(), quit, duels: st.duels, won: st.won, all: st.all };
            wpos(id, -2.9, 2.6, 0, V); if (F.lulu === L && F.pos) { F.pos.copy(V); S.position.copy(V); S.rotation.y = yaw; }
            resolve({ list: st.list.filter(Boolean), coins: st.coins, duels: st.duels, won: st.won, quit, peek: st.peek ? st.peek.st : null });
        }
        const auto = dt => {                 // (tests, and only tests: hands that see what a player sees — SH.auto = { aim, know })
            const A = SH.auto, live = st.air.filter(a => !a.miss && !a.done);
            if (st.ph === "duel") { const b = Math.round((st.t - LEADIN) / BEAT); return b >= 0 && b < 6 && !st.d.p[b] && Math.abs(st.t - (LEADIN + b * BEAT)) < 0.05; }
            if (live.length) { st.auto = live[0].to; return false; }
            if (st.ph !== "fill") return false;
            const want = st.order.want.filter(t => !st.got.tops[t] && A.know !== 0), r = want.length ? AT.tub[TUBS.indexOf(want[0])] : AT.give; st.auto = r; void dt;
            return Math.abs(st.r - r) < 0.05 && st.spoon <= 0;
        };
        const def = {
            finger: true,
            hand: true, get handWord() { return st.ph === "duel" ? "shout" : st.ph === "peek" ? "read" : st.ph === "fill" ? (st.r > AT.give - 0.32 ? "give" : "spoon") : "catch"; }, noPickups: true,
            update(dt, P) {
                if (F.lulu !== L || ctx.paused) return true;
                st.t += dt; st.all += dt; st.spoon = Math.max(0, st.spoon - dt); st.hintT -= dt;
                st.auto = null; const A = SH.auto ? auto(dt) : false;
                let press = !!(P && (P.interact || P.confirm)) || st.press || A; st.press = false; if (P) { P.interact = false; P.confirm = false; }
                if (P && P.back) { P.back = false; st.quit = true; finish(true); return false; }
                // the pita: the stick, a finger, or on its way to a tub she tapped
                const mx = Math.abs(input.moveX) > 0.12 ? input.moveX : 0, goal = st.auto != null ? st.auto : st.tap != null ? st.tap : st.aim;
                if (mx) { st.tap = null; st.aim = null; st.v += (mx * 3.1 - st.v) * Math.min(1, dt * 14); }
                else if (goal != null) st.v += (cl((goal - st.r) * 11, -4.4, 4.4) - st.v) * Math.min(1, dt * 22);
                else {
                    st.v *= Math.max(0, 1 - dt * 13);
                    if (st.ph === "fill" && Math.abs(st.v) < 0.5) { let best = AT.give, bd = 9; for (const r of [...AT.tub, AT.give]) if (Math.abs(r - st.r) < bd) { bd = Math.abs(r - st.r); best = r; } if (bd < NEAR) st.r += (best - st.r) * Math.min(1, dt * 9); }       // (it settles over the nearest tub)
                }
                st.r = cl(st.r + st.v * dt, R0, R1);
                if (st.tap != null && Math.abs(st.r - st.tap) < 0.09) { if (st.ph === "fill") press = true; st.tap = null; }
                // ── the phases ──
                if (st.ph === "in" && st.t > 0.5) { if (bobj()) say(bobj(), pick(WORK[id].open), 1.8); if (st.t > 1.1 || !bobj()) next(); }
                const C = st.cust;
                if (C) { const k = Math.min(1, dt * 3.4); C.r += (2.72 - C.r) * k; C.n += (1.78 - C.n) * k; }
                if (st.ph === "come") { if (st.t > 0.35 && !st.shown) { st.shown = st.k + 1; bubble(orderHtml()); tone(300, 0.08, "square", 0.03, 420); } if (st.t > 1.5) phase("balls"); }
                else if (st.ph === "balls") {
                    const gap = 0.95 - Math.min(0.4, st.k * 0.07);
                    if (st.toss < st.order.balls && st.t > st.toss * gap) tossOne();
                    if (st.landed >= st.order.balls) { phase("fill"); st.hintT = 6; }
                } else if (st.ph === "fill") {
                    st.quick -= dt / (7 + st.order.want.length * 1.6); st.idle += dt;
                    if (st.k >= 2 && !st.hid && st.t > 0.7) { st.hid = true; bub.className = ""; }
                    if (st.hid && st.idle > 4.5) { st.idle = -3; st.quick -= 0.15; bubble(`${pick(CUST.again)}${orderHtml().replace(st.line, "")}`); setTimeout(() => { if (SH.on === st && st.ph === "fill" && st.hid) bub.className = ""; }, 1900); }
                    if (press) { if (st.r > AT.give - 0.32) give(); else { let i = -1, bd = NEAR; AT.tub.forEach((r, j) => { if (Math.abs(r - st.r) < bd) { bd = Math.abs(r - st.r); i = j; } }); if (i >= 0) spoon(TUBS[i]); } }
                } else if (st.ph === "judge") {
                    if (st.t > 1.35) { bub.className = ""; st.shown = 0; if (st.peek && st.peek.st === "wait" && st.k === st.peek.at) { st.peek.st = "on"; phase("peek"); hint.style.opacity = 1; hint.innerHTML = `${o.peek.label}<br><small>Hold ${input.device === "touch" ? "your finger down" : "the button"} while his back is turned</small>`; bubNote(); }
                    else if ((st.k === 1 || st.k === 4) && !o.noDuel) startDuel(); else next(); }
                } else if (st.ph === "duel") duelTick(press);
                // ── 🤫 the page he left open: she reads it while his back is turned (he hums first, then he turns round) ──
                else if (st.ph === "peek") {
                    const K = st.peek, cyc = 3.1, u = st.t % cyc, away = st.t > 0.4 && u < 2.0, held = input.interactHeld || !!st.fing || (SH.auto && SH.auto.peek && u > 0.3 && u < 1.75);
                    K.turn += ((away ? 1 : 0) - K.turn) * Math.min(1, dt * 9); if (u > 1.55 && u - dt <= 1.55) { tone(247, 0.16, "sine", 0.07, 277); if (bobj()) say(bobj(), "♪ hmm-hm…", 0.9); }
                    if (held && away) { K.k += dt / 1.9; if ((K.was -= dt) < 0) { K.was = 0.22; tone(900, 0.02, "triangle", 0.03); } }
                    bar.style.width = Math.round(cl(K.k, 0, 1) * 100) + "%";
                    if (held && !away && st.t > 0.8 && K.turn < 0.4) { K.st = "caught"; rumble(0.6, 0.4, 200); tone(140, 0.4, "sawtooth", 0.07, 90); hint.innerHTML = ""; hint.style.opacity = 0; if (barBox) barBox.remove(); finish(false); return false; }
                    else if (K.k >= 1) { K.st = "got"; tone(660, 0.09, "sine", 0.08); tone(880, 0.14, "sine", 0.08, 0, 0.09); hint.innerHTML = ""; if (barBox) barBox.remove(); next(); }
                    else if (st.t > 14) { K.st = "none"; hint.innerHTML = ""; if (barBox) barBox.remove(); next(); }
                }
                else if (st.ph === "end" && st.t > 0.6) { finish(false); return false; }
                // ── the picture ──
                for (const a of st.air) {
                    if (a.done) continue;
                    if (a.miss) { a.miss += dt; a.v += G * 1.3 * dt; a.m.position.y = Math.max(0.09, a.m.position.y - a.v * dt); if (a.miss > 1.1) { a.done = true; a.m.removeFromParent(); } continue; }
                    a.t += dt; const k = Math.min(1, a.t / a.T); wpos(id, AT.fry + (a.to - AT.fry) * k, a.n0 + (AT.pitaN - a.n0) * k, a.y0 + (a.y1 - a.y0) * k + 1.02 * 4 * k * (1 - k), a.m.position); a.m.rotation.x += dt * 7; a.m.rotation.z += dt * 4;
                    if (k >= 1) land(a);
                }
                const tilt = cl(st.v * 0.09, -0.3, 0.3), give1 = st.ph === "judge" ? ease(Math.min(1, st.t / 0.35)) : 0, dip = st.spoon > 0 ? Math.sin(st.spoon / 0.28 * Math.PI) * 0.12 : 0;
                wpos(id, st.r + give1 * 0.62, AT.pitaN + give1 * 0.5 + dip * 0.7, AT.pitaY - dip * 0.35 + give1 * 0.12, st.pita.position); st.pita.rotation.set(0, yaw, -tilt); st.pita.visible = st.ph !== "in" && st.ph !== "duel" && st.ph !== "end" && st.ph !== "peek" && !(st.ph === "judge" && st.t > 0.75);
                for (const c of st.pita.children) if (c.userData.pop != null && c.userData.pop < 1) { const w = c.userData.pop; c.userData.pop = Math.min(1, w + dt * 7); c.scale.multiplyScalar((0.01 + ease(c.userData.pop) * 0.99) / (0.01 + ease(w) * 0.99)); }
                const hr = cl(st.r, R0 + 0.12, R1 - 0.15); wpos(id, hr - 0.16, AT.herN, 0, V); S.position.x += (V.x - S.position.x) * Math.min(1, dt * 12); S.position.z += (V.z - S.position.z) * Math.min(1, dt * 12); S.position.y = 0; F.pos.set(S.position.x, 0, S.position.z); S.rotation.y = yaw - cl(st.v * 0.05, -0.14, 0.14);
                L.hand.x = st.pita.position.x; L.hand.y = st.pita.position.y - 0.08; L.hand.z = st.pita.position.z; L.hand.w = st.pita.visible ? 1 : 0;
                L.update(dt, { walk: Math.abs(st.v) > 0.6 ? 0.6 : 0, talk: st.ph === "duel" });
                if (C) { wpos(id, C.r, C.n, 0, C.p.obj.position); wpos(id, 0.9, 0.6, 0, V); C.p.obj.rotation.y = Math.atan2(V.x - C.p.obj.position.x, V.z - C.p.obj.position.z); C.p.update(dt, { walk: C.r > 2.95 ? 1 : 0, talk: st.ph === "come", wave: st.ph === "come" && st.t < 1 }); }
                if (st.out) { const Q = st.out; Q.r += dt * 1.9; Q.n += Q.n < 3.2 ? dt * 1.9 : dt * 0.3; wpos(id, Q.r, Q.n, 0, V); Q.p.obj.position.copy(V); wpos(id, Q.r + 1, Q.n + 0.3, 0, V2); Q.p.obj.rotation.y = Math.atan2(V2.x - V.x, V2.z - V.z); Q.p.update(dt, { walk: 1.6 }); if (Q.r > 7) { Q.p.obj.removeFromParent(); st.out = null; } }
                if (bub.className && C) { wpos(id, C.r - 0.1, C.n, 1.98, V); const q = project(V), w = bub.offsetWidth / 2 + 8; bub.style.left = cl(q.x, w, innerWidth - w) + "px"; bub.style.top = Math.max(bub.offsetHeight + 46, q.y) + "px"; }
                hintNow();
                return true;
            },
            camera(dt) {
                const asp = ctx.camera.aspect, port = asp < 1, d = st.ph === "duel";
                if (d) { wpos(id, port ? 1.2 : 2.7, port ? 7.2 : 6.2, 1.9, FROM); wpos(id, port ? 0.1 : 0.4, 0.8, port ? 1.6 : 1.55, LOOK); ctx.cam.cinematic(FROM, LOOK, dt, 4.5, port ? 72 : 42); return true; }
                // (upright: a street-wide shot that leans with her — the whole counter, the board over it and her customer, on one narrow picture)
                const lookR = port ? 0.42 + cl(st.r - 0.3, -0.7, 0.9) * 0.12 : 0.5;
                wpos(id, port ? lookR : 0.45, port ? 8.0 : 5.35, port ? 2.95 : 2.2, FROM); wpos(id, lookR, 1.1, port ? 1.2 : 1.52, LOOK);
                ctx.cam.cinematic(FROM, LOOK, dt, 6, port ? 77 : cl(76 / asp, 36, 50)); return true;
            },
            abort() { finish(true); },
        };
        if (!ctx.foot.script(def)) { finish(true); return; }
        dots(); emit("ilstreet:shift", { phase: "start", id });
    });
}
