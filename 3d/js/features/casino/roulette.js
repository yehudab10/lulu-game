// features/casino/roulette.js — 🎡 ROULETTE: ONE wheel for everyone in the casino (the owner: "a shared wheel"), on the shared
// clock. Every 60 s: bets are open for 34 s → "no more bets" → the ball runs 12 s → the number shows till the next spin.
// Single zero: every bet keeps 2.70 % for the house (odds.js › roulEdge).
//
// WHO DRAWS THE NUMBER (the coordinator's conditions, AGENTS golden rule 11's casino exception):
//   • only AFTER bets are locked (hers included) — so nobody can see the number before her own bet is in;
//   • only while someone has a bet down: each player's update carries `cr` = [joined (world-clock s), the spin she has a
//     bet on | −1] (multiplayer/index.js › me.cr, ~10 bytes, no extra messages); nobody betting = the wheel turns, no events;
//   • the bettor LONGEST in the room draws (odds.js › drawOrder: the earliest join, then the smaller id) and sends ONE small
//     event, "croul" {s, n}; if it hasn't come `takeover` s after the lock, the next bettor in line draws, and so on — the
//     first number to arrive for a spin is THE number (later ones are ignored), so a drawer leaving never sticks the wheel;
//   • alone / offline: a local wheel, a local draw, no events at all. Ceiling: ≤ 1 event a minute per room (one spin a minute).
// Her bets go through purse.take as she places them (the stake leaves the wallet at once); the spin's bets are saved
// (S.roul: the spin + her bets) — a reload before the number is known settles them at the next boot with a fresh draw.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { wallet, saveNow } from "../../core/save.js";
import * as H from "../../hud.js";
import { icon } from "../../core/icons.js";
import { roomClock } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { ROUL, LINES, CAST } from "./data.js";
import { TARGETS, WHEEL, RED, roulPay, pocket, drawOrder } from "./odds.js";
import { S, take, give, collect, warnDue, BOOT } from "./purse.js";
import { tableCam, chipKit } from "./table3d.js";
import { stripHtml, paintStrip, printSlip, dropSlip, celebrate } from "./strip.js";

/** The wheel: { rt, at, group, rotor, ball, felt, num: {s: n}, sent: {s}, joinedAt, seat (she's at the table), sel, chip, msgS } */
export const RL = { rt: null, num: {}, lastSend: -999, sends: 0, fakePeers: null, force: null, joined: 0, sel: 0, chip: 10, seat: null, saidS: -1, settled: {} };
const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => Math.round(n).toLocaleString("en-US");

// ── the clock: the room's shared clock online, else the game's own ──
function now() { const T = roomClock(); return T != null ? { t: T / 1000, shared: true } : { t: ctx.time, shared: false }; }
const spinOf = t => Math.floor(t / ROUL.cycle);
const phaseOf = t => { const u = t - spinOf(t) * ROUL.cycle; return u < ROUL.lock ? "bet" : u < ROUL.lock + ROUL.spin ? "spin" : "result"; };
const sKey = s => ((s % 1e6) + 1e6) % 1e6;

// ── her bets ──
/** Her bets on spin s: [{ t (target), a (amount) }]. */
const myBets = s => (S.roul && S.roul.s === s ? S.roul.bets : []);
/** Place `amt` on target `t` (only while bets are open). → true. */
export function placeBet(t = TARGETS[RL.sel], amt = RL.chip) {
    const { t: T } = now(), s = spinOf(T);
    if (phaseOf(T) !== "bet") { say(LINES.roul.late); return false; }
    if (S.roul && S.roul.s !== s) settleSaved();
    const bets = myBets(s);
    if (bets.length >= ROUL.maxBets && !bets.some(b => b.t === t)) { say(LINES.roul.full); return false; }
    if (!take(amt, "roulette")) { say(wallet.coins > 0 ? "Smaller chips, sweetheart." : "No chips, no wheel."); tone(180, 0.1, "square", 0.04); return false; }
    if (!S.roul || S.roul.s !== s) S.roul = { s, bets: [] };
    const b = S.roul.bets.find(x => x.t === t);
    if (b) b.a += amt; else S.roul.bets.push({ t, a: amt });
    saveNow();
    tone(300, 0.05, "triangle", 0.05); tone(380, 0.05, "triangle", 0.04, 0, 0.05);
    emit("casino:roulBet", { t, amt, s });
    drawFelt(); paint();
    return true;
}

// ── the number ──
/** The players who can draw spin s, in drawing order: me (with a bet on it) + the room's bettors (their `cr`). */
function candidates(s) {
    const list = [];
    const me = ctx.mp && ctx.mp.myId;
    if (myBets(s).length) list.push({ id: me || "me", joined: RL.joined });
    const peers = RL.fakePeers || (ctx.mp && ctx.mp.roomPeers ? ctx.mp.roomPeers() : []);
    for (const p of peers) if (p && Array.isArray(p.cr) && p.cr[1] === sKey(s)) list.push({ id: String(p.id || p.uid || p.k || ""), joined: p.cr[0] });
    return { order: drawOrder(list), me: me || "me", peers: peers.length };
}
/** Draw spin s's number (crypto, after the lock) and tell the room — once. */
function drawSpin(s, shared, peers) {
    if (RL.num[s] != null) return;
    const n = RL.force != null ? RL.force : pocket();
    RL.num[s] = n;
    if (shared && peers > 0 && ctx.mp && ctx.mp.event) {
        const { t } = now();
        if (t - RL.lastSend >= 55) { RL.lastSend = t; RL.sends++; try { ctx.mp.event("croul", { s: sKey(s), n }); } catch (e) { /* offline */ } }
    }
}
on("mp:event", e => {
    if (!e || e.k !== "croul" || !e.d || !Number.isInteger(e.d.n) || e.d.n < 0 || e.d.n > 36 || !Number.isInteger(e.d.s)) return;
    const { t } = now(), s = spinOf(t);
    for (const ss of [s, s - 1]) if (sKey(ss) === e.d.s && RL.num[ss] == null && phaseOf(t) !== "bet") RL.num[ss] = e.d.n;     // (the first to arrive is THE number)
});
/** Each frame: is a number due, and is it mine to draw? */
function drawTick(t, shared) {
    const s = spinOf(t), ph = phaseOf(t);
    if (ph === "bet" || RL.num[s] != null) return;
    const { order, me, peers } = candidates(s);
    const r = order.indexOf(me);
    if (r < 0) return;                                          // (no bet of mine on it: I only watch)
    const since = t - (s * ROUL.cycle + ROUL.lock);
    if (since >= r * ROUL.takeover) drawSpin(s, shared, peers);
}
/** Settle her bets on spin s with number n (once). */
function settle(s, n, quiet = false) {
    if (RL.settled[s] || !S.roul || S.roul.s !== s) return;
    RL.settled[s] = true;
    let win = 0, stake = 0;
    for (const b of S.roul.bets) { win += roulPay(b.t, b.a, n); stake += b.a; }
    S.roul = null; saveNow();
    const r = { win: give(win, "roulette"), paid: false };
    collect(r);
    emit("casino:bet", { game: "roulette", bet: stake, win });
    if (quiet) return;
    if (win > 0) { say(pick(LINES.roul.win)); celebrate(win >= stake * 30 ? 3 : win >= stake * 3 ? 2 : 1); if (RL.chips) RL.chips.set(win, 2); }
    else { tone(220, 0.12, "sine", 0.04, 160); }
    if (warnDue()) { emit("casino:warn", {}); printSlip("RESPONSIBLE GAMING NOTICE", pick(LINES.warn).replace(/^📢 [^:]*: /, ""), 8); }
    paint();
}
/** A spin's bets left over from before (a reload, a long walk away): settled now with a fresh draw. */
function settleSaved() {
    const R = S.roul;
    if (!R || !Array.isArray(R.bets)) { S.roul = null; return; }
    const n = RL.num[R.s] != null ? RL.num[R.s] : pocket();
    const before = BOOT.held;
    let win = 0; for (const b of R.bets) win += roulPay(b.t, b.a, n);
    S.roul = null; saveNow();
    const r = { win: give(win, "roulette"), paid: false };
    collect(r);
    BOOT.held = before + r.win;
}
// (at boot: a spin she'd bet on that has long gone)
setTimeout(() => { try { if (S.roul) { const { t } = now(); if (S.roul.s < spinOf(t) || !RL.rt) settleSaved(); } } catch (e) { /* */ } }, 0);

// ── the wheel + the felt (built into the casino room for everyone — room.js gives the spot) ──
const W = { R: 0.36, y: 0.93, spinSpeed: 1.1 };
function wheelTexture() {
    const c = document.createElement("canvas"); c.width = c.height = 512;
    const g = c.getContext("2d"), cx = 256, cy = 256, R = 250;
    g.fillStyle = "#5D4037"; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    for (let i = 0; i < 37; i++) {
        const a0 = -Math.PI / 2 + (i - 0.5) * 2 * Math.PI / 37, a1 = a0 + 2 * Math.PI / 37, n = WHEEL[i];
        g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R - 6, a0, a1); g.closePath();
        g.fillStyle = n === 0 ? "#2E7D32" : RED.has(n) ? "#C62828" : "#212121"; g.fill();
        g.save(); g.translate(cx, cy); g.rotate((a0 + a1) / 2 + Math.PI / 2);
        g.fillStyle = "#FFFFFF"; g.font = "700 26px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), 0, -R + 30);
        g.restore();
    }
    g.fillStyle = "#8D6E63"; g.beginPath(); g.arc(cx, cy, R * 0.62, 0, 7); g.fill();
    g.strokeStyle = "#E0B23A"; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, R * 0.62, 0, 7); g.stroke();
    for (let k = 0; k < 8; k++) { g.save(); g.translate(cx, cy); g.rotate(k * Math.PI / 4); g.fillStyle = "#E0B23A"; g.fillRect(-6, -R * 0.6, 12, R * 0.5); g.restore(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
}
// the felt's layout (a 3 × 12 grid + the zero + the outside bets), in canvas units (1024 × 640)
const LAY = { w: 1024, h: 640, x0: 120, y0: 40, cw: 66, ch: 120 };
function rectOf(t) {
    const { x0, y0, cw, ch } = LAY;
    if (t[0] === "n") {
        const n = +t.slice(1);
        if (n === 0) return [x0 - 80, y0, 76, ch * 3];
        const col = Math.floor((n - 1) / 3), row = 2 - ((n - 1) % 3);
        return [x0 + col * cw, y0 + row * ch, cw, ch];
    }
    const dz = { d1: 0, d2: 1, d3: 2 }[t];
    if (dz != null) return [x0 + dz * cw * 4, y0 + ch * 3 + 6, cw * 4, 70];
    const i = ["low", "even", "red", "black", "odd", "high"].indexOf(t);
    return [x0 + i * cw * 2, y0 + ch * 3 + 82, cw * 2, 70];
}
function drawFelt() {
    const F = RL.felt; if (!F) return;
    const g = F.g, { w, h } = LAY;
    g.fillStyle = "#1B5E20"; g.fillRect(0, 0, w, h);
    g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 4; g.strokeStyle = "#FFFFFF";
    for (const t of TARGETS) {
        const [x, y, rw, rh] = rectOf(t);
        if (t[0] === "n") { const n = +t.slice(1); g.fillStyle = n === 0 ? "#2E7D32" : RED.has(n) ? "#C62828" : "#212121"; g.fillRect(x + 6, y + 6, rw - 12, rh - 12); }
        else if (t === "red" || t === "black") { g.fillStyle = t === "red" ? "#C62828" : "#212121"; g.beginPath(); g.moveTo(x + rw / 2, y + 8); g.lineTo(x + rw - 14, y + rh / 2); g.lineTo(x + rw / 2, y + rh - 8); g.lineTo(x + 14, y + rh / 2); g.closePath(); g.fill(); }
        g.strokeRect(x, y, rw, rh);
        g.fillStyle = "#FFFFFF"; g.font = `800 ${t[0] === "n" ? 34 : 28}px Fredoka, Arial, sans-serif`;
        const label = t[0] === "n" ? t.slice(1) : { low: "1–18", high: "19–36", even: "EVEN", odd: "ODD", red: "", black: "", d1: "1st 12", d2: "2nd 12", d3: "3rd 12" }[t];
        if (label) g.fillText(label, x + rw / 2, y + rh / 2 + 2);
    }
    // (ci/artpass2) the result SHOWN on the layout, not only said: every spot the number covers lights gold, the number's own
    //  cell brightest; her winning chips get a gold ring, her losing chips go dim (the croupier rakes them)
    const { t } = now(), s = spinOf(t), res = RL.shownN != null && phaseOf(t) === "result" ? RL.shownN : null;
    if (res != null) for (const tg of TARGETS) {
        if (!roulPay(tg, 1, res)) continue;
        const [x, y, rw, rh] = rectOf(tg), own = tg === "n" + res;
        g.fillStyle = own ? "rgba(255,213,79,.78)" : "rgba(255,213,79,.34)"; g.fillRect(x + 2, y + 2, rw - 4, rh - 4);
        g.strokeStyle = "#FFD54F"; g.lineWidth = own ? 10 : 5; g.strokeRect(x + 3, y + 3, rw - 6, rh - 6);
    }
    // her chips on the felt (this spin) + the selected spot (a glowing ring)
    for (const b of myBets(s)) {
        const [x, y, rw, rh] = rectOf(b.t), won = res != null && roulPay(b.t, 1, res) > 0;
        if (res != null && !won) g.globalAlpha = 0.35;
        chipAt(g, x + rw / 2, y + rh / 2, b.a);
        g.globalAlpha = 1;
        if (won) { g.strokeStyle = "#FFD54F"; g.lineWidth = 6; g.beginPath(); g.arc(x + rw / 2, y + rh / 2, 31, 0, 7); g.stroke(); }
    }
    if (RL.seat) { const [x, y, rw, rh] = rectOf(TARGETS[RL.sel]); g.strokeStyle = "#FFD54F"; g.lineWidth = 10; g.strokeRect(x + 3, y + 3, rw - 6, rh - 6); }
    // the last number (the dolly)
    if (RL.shownN != null) { const [x, y, rw, rh] = rectOf("n" + RL.shownN); g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(x + rw / 2, y + 22, 14, 0, 7); g.fill(); g.strokeStyle = "#E0B23A"; g.lineWidth = 4; g.stroke(); void rh; }
    F.tex.needsUpdate = true;
}
function chipAt(g, x, y, a) {
    g.beginPath(); g.arc(x, y, 24, 0, 7); g.fillStyle = a >= 100 ? "#212121" : a >= 25 ? "#2E7D32" : a >= 10 ? "#1565C0" : "#C62828"; g.fill();
    g.setLineDash([8, 6]); g.lineWidth = 5; g.strokeStyle = "#FFFFFF"; g.stroke(); g.setLineDash([]);
    g.fillStyle = "#FFFFFF"; g.font = "800 20px Fredoka, Arial, sans-serif"; g.fillText(String(a), x, y + 1);
}
/** Build the wheel + the felt at the roulette table (index.js, as the room is built). */
export function rouletteBuild(rt, at) {
    RL.rt = rt; RL.at = at; RL.num = {}; RL.settled = {}; RL.shownN = null; RL.lastS = null;
    RL.joined = Math.floor(now().t);
    const g = new THREE.Group(); g.position.set(at.x - 0.85, 0, at.z); rt.add(g);
    const bowl = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(W.R + 0.1, W.R + 0.06, 0.14, 32)), rt.own(new THREE.MeshStandardMaterial({ color: "#4E342E", roughness: 0.5 })));
    bowl.position.y = W.y - 0.05; g.add(bowl);
    const rimG = rt.own(new THREE.TorusGeometry(W.R + 0.08, 0.025, 8, 40)); rimG.rotateX(Math.PI / 2);
    const rim = new THREE.Mesh(rimG, rt.own(new THREE.MeshStandardMaterial({ color: "#E0B23A", metalness: 0.7, roughness: 0.3 }))); rim.position.y = W.y + 0.03; g.add(rim);
    const rotor = new THREE.Group(); rotor.position.y = W.y + 0.025; g.add(rotor);
    const discG = rt.own(new THREE.CircleGeometry(W.R, 48)); discG.rotateX(-Math.PI / 2);
    rotor.add(new THREE.Mesh(discG, rt.own(new THREE.MeshStandardMaterial({ map: rt.own(wheelTexture()), roughness: 0.4 }))));
    const cone = new THREE.Mesh(rt.own(new THREE.ConeGeometry(0.06, 0.1, 16)), rim.material); cone.position.y = 0.05; rotor.add(cone);
    const ball = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.02, 12, 8)), rt.own(new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.2 })));
    ball.visible = false; g.add(ball);
    RL.group = g; RL.rotor = rotor; RL.ball = ball;
    // the felt (the betting layout) beside the wheel
    const c = document.createElement("canvas"); c.width = LAY.w; c.height = LAY.h;
    const tex = rt.own(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const felt = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(1.5, 0.94)), rt.own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 })));
    felt.rotation.x = -Math.PI / 2; felt.position.set(at.x + 0.38, 0.912, at.z); rt.add(felt);
    RL.felt = { g: c.getContext("2d"), tex, mesh: felt };
    drawFelt();
    rt.person("croupier", CAST.croupier.key, { x: at.x, z: at.z - 1.0, ry: 0 }, { name: CAST.croupier.name, colors: CAST.croupier.colors });
}
export function rouletteDispose() { RL.rt = null; RL.felt = null; RL.group = null; RL.seat = null; RL.chips = null; }

/** The wheel's angle at time t (the same on every screen with the shared clock). */
const rotorAt = t => (t * W.spinSpeed) % (Math.PI * 2);
const P3 = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
/** Each frame, in the room (seated or not): the wheel turns, the ball runs once the number is known, the croupier calls it. */
export function rouletteTick(rt, dt) {
    if (!RL.rotor || rt.disposed) return;
    const { t, shared } = now(), s = spinOf(t), ph = phaseOf(t), u = t - s * ROUL.cycle;
    RL.rotor.rotation.y = rotorAt(t);
    drawTick(t, shared);
    // a new spin: the last one's bets (no number came — nobody else, or I wasn't watching) are settled; the felt clears
    if (RL.lastS !== s) {
        if (RL.lastS != null && S.roul && S.roul.s === RL.lastS) { const n = RL.num[RL.lastS] != null ? RL.num[RL.lastS] : pocket(); RL.num[RL.lastS] = n; settle(RL.lastS, n); }
        RL.lastS = s; RL.ballShown = false; if (RL.chips) RL.chips.set(0);
        drawFelt();
        if (RL.seat) say(pick(LINES.roul.open));
    }
    if (ph === "spin" && RL.saidS !== s) { RL.saidS = s; if (myBets(s).length || RL.seat) say(LINES.roul.closed); drawFelt(); }
    const n = RL.num[s];
    if (ph !== "bet" && n != null) {
        // the ball: round the rim the other way, slowing, dropping into its pocket as the spin ends
        const tEnd = s * ROUL.cycle + ROUL.lock + ROUL.spin, k = Math.min(1, (u - ROUL.lock) / ROUL.spin), e = 1 - Math.pow(1 - k, 3);
        const i = WHEEL.indexOf(n), phi = -Math.PI / 2 + i * 2 * Math.PI / 37, R = W.R * 0.86;
        P3.set(R * Math.cos(phi), 0, R * Math.sin(phi)).applyAxisAngle(Y, rotorAt(tEnd));
        const aEnd = Math.atan2(P3.z, P3.x), a = aEnd + (1 - e) * 7 * Math.PI * 2;
        const r = k < 0.7 ? W.R + 0.04 : W.R + 0.04 - (W.R + 0.04 - R) * Math.min(1, (k - 0.7) / 0.3);
        if (k < 1) RL.ball.position.set(Math.cos(a) * r, W.y + 0.05 - (k > 0.7 ? 0.02 : 0), Math.sin(a) * r);
        else { P3.set(R * Math.cos(phi), 0, R * Math.sin(phi)).applyAxisAngle(Y, RL.rotor.rotation.y); RL.ball.position.set(P3.x, W.y + 0.03, P3.z); }
        RL.ball.visible = true;
        if (k >= 1 && !RL.ballShown) {
            RL.ballShown = true; RL.shownN = n;
            if (RL.seat || myBets(s).length) say(LINES.roul.result(n, n === 0 ? "green" : RED.has(n) ? "red" : "black"), 3);
            tone(520, 0.08, "triangle", 0.05);
            settle(s, n);
            drawFelt();
        }
    } else if (ph === "bet") RL.ball.visible = false;
    if (RL.seat) paint();
}

// ── her seat: the camera over the felt, the strip (target ◀ ▶, PLACE, chip − +, get up) ──
function say(text, secs = 2.2) { const rt = RL.rt, d = rt && rt.byId && rt.byId.croupier; if (d && !rt.disposed) rt.bubble(text, d.p.obj, secs); }
const TL = t => (t[0] === "n" ? t.slice(1) : { low: "1–18", high: "19–36", even: "EVEN", odd: "ODD", red: "RED", black: "BLACK", d1: "1st 12", d2: "2nd 12", d3: "3rd 12" }[t]);
function paint() {
    if (!RL.seat || !H.screenOpen()) return;
    const card = H.screenCard(); if (!card.querySelector(".cz-rl")) return;
    const { t } = now(), ph = phaseOf(t), left = Math.max(0, Math.ceil(spinOf(t) * ROUL.cycle + ROUL.lock - t));
    paintStrip(RL.chip, wallet.coins);
    const clk = card.querySelector(".cz-clock b"); if (clk) clk.textContent = ph === "bet" ? `${left}` : "—";
    const pl = card.querySelector("#rlPlace"); if (pl) { const lab = `ON ${TL(TARGETS[RL.sel])}`; if (pl.textContent !== lab) pl.textContent = lab; pl.classList.toggle("off", ph !== "bet"); }
}
function move(d) { RL.sel = (RL.sel + d + TARGETS.length) % TARGETS.length; tone(640, 0.03, "square", 0.03); drawFelt(); paint(); }
function chipStep(d) { const C = ROUL.chips, i = Math.max(0, C.indexOf(RL.chip)); RL.chip = C[Math.max(0, Math.min(C.length - 1, i + d))]; tone(600 + d * 80, 0.04, "square", 0.03); paint(); }
/** Sit at the roulette table. Resolves when she gets up. */
export async function playRoulette(rt) {
    const at = RL.at; if (!at) return;
    await rt.walkTo(at.x + 0.3, at.z + 1.1, 2.5);
    if (rt.disposed) return;
    rt.lulu.obj.rotation.y = Math.PI;
    const c = { done: false };
    RL.seat = c;
    RL.chips = chipKit(rt, { x: at.x + 0.95, z: at.z + 0.42 });
    rt.lulu.obj.visible = false;                      // (she's at the table: the camera is her eyes)
    const baseCam = rt.updateCamera;
    rt.updateCamera = (dt, snap) => (RL.seat === c ? tableCam(rt, { x: at.x - 0.15, z: at.z }, dt, snap, { y: 2.1, back: 1.45, lookZ: -0.3, hw: 1.55 }) : baseCam.call(rt, dt, snap));
    H.showScreen(stripHtml("rl").replace("</div>", `<span class="cz-pill cz-clock">${icon("clock")}<b>—</b></span></div>`), [
        { label: "◀", cls: "secondary cz-sq", action: () => move(-1) },
        { label: "ON RED", cls: "primary cz-go", id: "rlPlace", action: () => placeBet() },
        { label: "▶", cls: "secondary cz-sq", action: () => move(1) },
        { label: "−", cls: "secondary cz-sq", action: () => chipStep(-1) },
        { label: "+", cls: "secondary cz-sq", action: () => chipStep(1) },
        { label: icon("back", { size: 18 }), cls: "secondary cz-sq", action: () => { c.done = true; } },
    ], { onBack: () => { c.done = true; }, cls: "cz-strip", focus: "rlPlace" });
    drawFelt(); paint();
    say(pick(LINES.roul.open));
    emit("casino:sit", { machine: "roulette" });
    let ended = false;
    const end = () => { if (ended) return; ended = true; rt.lulu.obj.visible = true; rt.updateCamera = baseCam; if (RL.chips) { RL.chips.drop(); RL.chips = null; } RL.seat = null; dropSlip(); if (H.screenOpen() && H.screenCard().querySelector(".cz-rl")) H.hideScreen(); drawFelt(); };
    await rt.runMode({
        update(r2, dt, P) {
            if (!H.screenOpen() || !H.screenCard().querySelector(".cz-rl")) c.done = true;
            if (!c.done) H.menuInput(P);
            if (r2.leaving) c.done = true;
            return c.done;
        },
        stop() { end(); },
    });
    end();
}
/** For the online update (multiplayer › me.cr): [joined, the spin she has a bet on | −1] while she's in the casino. */
export function publicWire() {
    if (!RL.rt || RL.rt.disposed) return null;
    const { t } = now(), s = spinOf(t);
    return [RL.joined % 1e9, myBets(s).length ? sKey(s) : -1];
}
export const roulDebug = { RL, placeBet, now, spinOf, phaseOf, candidates, drawTick, move, chipStep, rectOf };
