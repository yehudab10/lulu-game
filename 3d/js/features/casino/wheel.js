// features/casino/wheel.js — 🎡 THE WHEEL OF KUGEL, the casino's second PARODY game (roadmap 48; ci/casino-parody landing 2):
// a tall money wheel on the left wall at the back, past Dovi's blackjack table, with Yanky beside it. 54 stops (1 · 2 · 5 ·
// 10 · 20 · a drawn kugel · a drawn pickle — data.js WHEEL), a ring of bulbs, a leather clapper at the top; in front of it a
// slanted betting board printed with the seven spots and what each pays. ✋ → she steps up, the camera frames the wheel + the
// board; ◀ ▶ moves her chip from spot to spot on the board, − / + the chip, SPIN = a wager (purse.js: the bet leaves the
// wallet FIRST, THEN odds.js › wheelStop draws the stop — crypto, every stop equally likely) → the wheel spins and slows, the
// clapper ticks over every peg and stops on the stop that was drawn, the spot lights on the board, Yanky calls it, the win
// counts up (collect). Every spot has a real house edge (76–89 % back — wheelRtp; the test checks). Leaving mid-spin: the
// outcome stands and is paid. Each screen turns its own wheel (her bet + its result are her own: 0 messages).
// Cheap: the stand is part of the room's merged boxes; the wheel is one disc + one hub + the clapper; the board one canvas.
import * as THREE from "three";
import { emit } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { WHEEL, CAST, LINES } from "./data.js";
import { wheelLayout, wheelStop, wheelPay } from "./odds.js";
import { drawSymbol } from "./art.js";
import { wager, collect, warnDue } from "./purse.js";
import { stripHtml, paintStrip, printSlip, dropSlip, celebrate } from "./strip.js";
import { icon } from "../../core/icons.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const TAU = Math.PI * 2;
/** Where it stands (room coordinates): the wheel's centre on the left wall; the board in front; her spot; Yanky's. */
export const WHEEL_AT = { x: -9.62, y: 2.2, z: -10.4, R: 1.15 };
const BOARD = { x: -8.85, y: 1.02, z: WHEEL_AT.z, w: 1.9, h: 0.5, tilt: 0.75 };
export const WHEEL_SPOT = { x: -7.5, z: WHEEL_AT.z };
const LAYOUT = wheelLayout(WHEEL), N = LAYOUT.length, SEG = TAU / N;
/** The game: { bet, sel (spot), r (the spin in flight), t, from, to, hit (the stop), lastWin, shownWin, lit, tick } */
export const WH = { cur: null, lastBet: 10, sel: 0, force: null, angle: 0, wheel: null, clap: null, board: null };

// ── the wheel's face (one canvas: 54 coloured stops with their spot drawn on, a gold rim of bulbs, the hub's name) ──
function wheelTexture(rt) {
    const S = 1024, c = document.createElement("canvas"); c.width = c.height = S;
    const g = c.getContext("2d"), cx = S / 2, cy = S / 2, R = S / 2 - 4;
    g.fillStyle = "#7B1F2E"; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
    const Ri = R - 56;
    for (let i = 0; i < N; i++) {
        // (stop i's middle is i × SEG clockwise from the top — the clapper's spot when the wheel's angle is i × SEG)
        const a0 = -Math.PI / 2 + (i - 0.5) * SEG, a1 = a0 + SEG, sp = WHEEL.spots[LAYOUT[i]];
        g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, Ri, a0, a1); g.closePath();
        g.fillStyle = sp.color; g.fill(); g.strokeStyle = "#E0B23A"; g.lineWidth = 3; g.stroke();
        g.save(); g.translate(cx, cy); g.rotate((a0 + a1) / 2 + Math.PI / 2);
        if (/^\d+$/.test(sp.key)) {
            g.fillStyle = "#2B1B2E"; g.textAlign = "center"; g.textBaseline = "middle";
            g.font = `900 ${sp.key.length > 1 ? 34 : 40}px Fredoka, Arial, sans-serif`; g.fillText(sp.key, 0, -Ri + 40);
        } else drawSymbol(g, sp.key, 0, -Ri + 44, 52);
        g.restore();
    }
    // the rim: gold, with a bulb on every peg
    g.strokeStyle = "#E0B23A"; g.lineWidth = 12; g.beginPath(); g.arc(cx, cy, Ri + 6, 0, TAU); g.stroke();
    for (let i = 0; i < N; i++) {
        const a = -Math.PI / 2 + (i - 0.5) * SEG, x = cx + Math.cos(a) * (R - 26), y = cy + Math.sin(a) * (R - 26);
        g.fillStyle = i % 2 ? "#FFF59D" : "#FFFFFF"; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill();
        g.fillStyle = "#B8860B"; g.beginPath(); g.arc(cx + Math.cos(a) * (Ri + 6), cy + Math.sin(a) * (Ri + 6), 5, 0, TAU); g.fill();      // (the peg)
    }
    // the hub: the name on a red disc
    g.fillStyle = "#B71C1C"; g.beginPath(); g.arc(cx, cy, R * 0.3, 0, TAU); g.fill();
    g.strokeStyle = "#E0B23A"; g.lineWidth = 10; g.stroke();
    g.fillStyle = "#FFF8E1"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "800 44px Fredoka, Arial, sans-serif"; g.fillText("WHEEL", cx, cy - 46); g.font = "700 30px Fredoka, Arial, sans-serif"; g.fillText("OF", cx, cy);
    g.font = "800 44px Fredoka, Arial, sans-serif"; g.fillText("KUGEL", cx, cy + 46);
    const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
}

// ── the betting board (slanted, in front of the wheel): the seven spots + what each pays + her chip ──
const BW = 1024, BH = 270;
const spotRect = i => { const w = (BW - 40) / WHEEL.spots.length; return [20 + i * w, 20, w, BH - 40]; };
function drawBoard() {
    const B = WH.board; if (!B) return;
    const g = B.g, c = WH.cur;
    g.fillStyle = "#1B3A5C"; g.fillRect(0, 0, BW, BH);
    g.strokeStyle = "#E0B23A"; g.lineWidth = 8; g.strokeRect(4, 4, BW - 8, BH - 8);
    g.textAlign = "center"; g.textBaseline = "middle";
    WHEEL.spots.forEach((sp, i) => {
        const [x, y, w, h] = spotRect(i), hit = c && c.hit != null && !c.r && LAYOUT[c.hit] === i && c.lit > 0 && Math.floor(c.lit * 6) % 2 === 0;
        g.fillStyle = hit ? "#FFD54F" : sp.color; g.fillRect(x + 6, y + 6, w - 12, h - 12);
        g.strokeStyle = "#FFFFFF"; g.lineWidth = 4; g.strokeRect(x + 6, y + 6, w - 12, h - 12);
        // (what it pays along the top — the strip can hide a board's bottom edge on a phone held sideways)
        g.fillStyle = "#2B1B2E"; g.font = "700 28px Fredoka, Arial, sans-serif"; g.fillText(`PAYS ${sp.pay}`, x + w / 2, y + h * 0.17);
        if (/^\d+$/.test(sp.key)) { g.font = "900 76px Fredoka, Arial, sans-serif"; g.fillText(sp.key, x + w / 2, y + h * 0.56); }
        else drawSymbol(g, sp.key, x + w / 2, y + h * 0.56, 84);
    });
    // her chip on the spot she picked (+ a gold ring while she's choosing)
    if (c) {
        const [x, y, w, h] = spotRect(WH.sel), px = x + w / 2, py = y + h * 0.52;
        if (!c.r) { g.strokeStyle = "#FFD54F"; g.lineWidth = 10; g.strokeRect(x + 2, y + 2, w - 4, h - 4); }
        const a = c.bet, lost = c.hit != null && !c.r && LAYOUT[c.hit] !== WH.sel && c.lit > 0;
        g.globalAlpha = lost ? 0.35 : 1;
        g.beginPath(); g.arc(px + 30, py + 30, 30, 0, TAU); g.fillStyle = a >= 100 ? "#212121" : a >= 25 ? "#2E7D32" : a >= 10 ? "#1565C0" : "#C62828"; g.fill();
        g.setLineDash([9, 7]); g.lineWidth = 6; g.strokeStyle = "#FFFFFF"; g.stroke(); g.setLineDash([]);
        g.fillStyle = "#FFFFFF"; g.font = "800 26px Fredoka, Arial, sans-serif"; g.fillText(String(a), px + 30, py + 31);
        g.globalAlpha = 1;
    }
    B.tex.needsUpdate = true;
}

/** Build the wheel's stand, the wheel, the clapper, the board and Yanky into the room (room.js build, before K.finish). */
export function wheelBuild(rt, K, col) {
    const A = WHEEL_AT;
    // the stand: a gold-trimmed backboard on the wall, a base, the counter in front with the slanted board
    K.box(0.12, 2.9, 2.9, "#3A1F5C", -9.88, 2.2, A.z).box(0.06, 2.96, 0.08, "#E0B23A", -9.82, 2.2, A.z - 1.46, { metal: 0.7, rough: 0.3 }).box(0.06, 2.96, 0.08, "#E0B23A", -9.82, 2.2, A.z + 1.46, { metal: 0.7, rough: 0.3 });
    K.box(0.06, 0.08, 2.96, "#E0B23A", -9.82, 3.66, A.z, { metal: 0.7, rough: 0.3 }).box(0.06, 0.08, 2.96, "#E0B23A", -9.82, 0.74, A.z, { metal: 0.7, rough: 0.3 });
    K.box(0.5, 0.9, 2.3, "#4E342E", BOARD.x, 0.45, A.z).box(0.56, 0.05, 2.36, "#E0B23A", BOARD.x, 0.92, A.z, { metal: 0.7, rough: 0.3 });
    col("wheel", -10, BOARD.x + 0.3, A.z - 1.5, A.z + 1.5);
    // the wheel: a disc (its face) + a rim + a hub cap, turning about the axis that points into the room (+x)
    const grp = new THREE.Group(); grp.position.set(A.x, A.y, A.z); grp.rotation.y = Math.PI / 2; grp.name = "casino_wheel"; rt.add(grp);
    const disc = new THREE.Mesh(rt.own(new THREE.CircleGeometry(A.R, 72)), rt.own(new THREE.MeshStandardMaterial({ map: wheelTexture(rt), roughness: 0.45 })));
    grp.add(disc);
    const rim = new THREE.Mesh(rt.own(new THREE.TorusGeometry(A.R + 0.02, 0.04, 8, 64)), rt.own(new THREE.MeshStandardMaterial({ color: "#E0B23A", metalness: 0.7, roughness: 0.3 })));
    grp.add(rim);
    const hub = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.09, 0.11, 0.1, 20)), rim.material); hub.rotation.x = Math.PI / 2; hub.position.z = 0.05; grp.add(hub);
    // the clapper: a red leather flap hanging over the top of the wheel (it kicks on every peg)
    const clap = new THREE.Group(); clap.position.set(A.x + 0.08, A.y + A.R + 0.1, A.z); rt.add(clap);
    const flapG = rt.own(new THREE.BufferGeometry()); flapG.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.07, 0, 0, 0.07, 0, -0.24, 0], 3)); flapG.computeVertexNormals();
    const flap = new THREE.Mesh(flapG, rt.own(new THREE.MeshStandardMaterial({ color: "#D32F2F", side: THREE.DoubleSide, roughness: 0.6 })));
    clap.add(flap);
    const pin = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.035, 10, 8)), rim.material); clap.add(pin);
    // the board: one canvas plane, slanted towards her
    const c = document.createElement("canvas"); c.width = BW; c.height = BH;
    const tex = rt.own(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const board = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(BOARD.w, BOARD.h)), rt.own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })));
    board.rotation.order = "YXZ"; board.rotation.y = Math.PI / 2; board.rotation.x = -BOARD.tilt;
    board.position.set(BOARD.x + 0.02, BOARD.y, A.z); board.name = "casino_wheelBoard"; board.userData.keepClear = true; rt.add(board);
    WH.wheel = disc; WH.clap = clap; WH.board = { g: c.getContext("2d"), tex, mesh: board }; WH.cur = null;
    disc.rotation.z = WH.angle;
    drawBoard();
    rt.person("wheel", CAST.wheel.key, { x: -9.4, z: A.z + 1.75, ry: Math.PI * 0.62 }, { name: CAST.wheel.name, colors: CAST.wheel.colors });
}
export function wheelDispose() { WH.wheel = null; WH.clap = null; WH.board = null; WH.cur = null; }

// ── playing ──
function paint() { const c = WH.cur; if (!c) return; drawBoard(); paintStrip(c.bet, wallet.coins); }
function setBet(d) {
    const c = WH.cur; if (!c || c.r) return;
    const B = WHEEL.bets, i = Math.max(0, B.indexOf(c.bet));
    c.bet = B[Math.max(0, Math.min(B.length - 1, i + d))]; WH.lastBet = c.bet; tone(600 + d * 80, 0.04, "square", 0.03);
    c.hit = null; paint();
}
function move(d) {
    const c = WH.cur; if (!c || c.r) return;
    WH.sel = (WH.sel + d + WHEEL.spots.length) % WHEEL.spots.length; tone(700 + WH.sel * 40, 0.04, "triangle", 0.04);
    c.hit = null; paint();
}
function yanky(rt, line, secs = 2.6) { const y = rt && rt.byId && rt.byId.wheel; if (y && !rt.disposed) rt.bubble(line, y.p.obj, secs); }
/** SPIN (the button / tests): the bet first, then the stop. → the result, or null (can't cover / one in flight). */
export function doSpin(rt) {
    const c = WH.cur; if (!c || c.r) return null;
    const sel = WH.sel;
    const r = wager(c.bet, () => {
        const hit = WH.force != null ? WH.force : wheelStop(N);
        return { hit, sel, win: wheelPay(WHEEL, sel, LAYOUT[hit], c.bet) };
    }, "wheel");
    if (!r) { tone(180, 0.1, "square", 0.04); tone(150, 0.12, "square", 0.04, 0, 0.12); yanky(rt, wallet.coins > 0 ? "A smaller chip, sweetheart." : "No chips, no wheel."); return null; }
    dropSlip();
    // (the wheel's angle when stop k is under the clapper is k × SEG: on from here by at least `turns` whole turns)
    const from = WH.angle, base = from + WHEEL.turns * TAU, k = r.hit * SEG;
    const to = base + ((k - base) % TAU + TAU) % TAU + (Math.random() - 0.5) * SEG * 0.6;
    c.r = r; c.t = 0; c.from = from; c.to = to; c.hit = null; c.lit = 0; c.lastWin = 0; c.shownWin = 0;
    c.dur = WHEEL.spin + Math.random() * 0.8;
    tone(260, 0.12, "triangle", 0.05, 420);
    if (Math.random() < 0.3) yanky(rt, pick(LINES.wheel.spin), 1.6);
    paint();
    return r;
}
function settle(rt) {
    const c = WH.cur, r = c.r;
    collect(r);
    c.r = null; c.hit = r.hit; c.lit = 2.4; c.lastWin = r.win; c.shownWin = 0;
    const sp = WHEEL.spots[LAYOUT[r.hit]];
    if (r.win > 0) {
        celebrate(sp.pay >= 40 ? 3 : sp.pay >= 10 ? 2 : 1);
        yanky(rt, pick(sp.pay >= 40 ? LINES.wheel.big : LINES.wheel.win), 2.8);
    } else { tone(220, 0.14, "sine", 0.05, 140); if (Math.random() < 0.5) yanky(rt, pick(LINES.wheel.lose), 2.4); }
    if (warnDue()) { emit("casino:warn", {}); printSlip("RESPONSIBLE GAMING NOTICE", pick(LINES.warn).replace(/^📢 [^:]*: /, ""), 8); }
    paint();
}
/** One frame: the wheel turns and slows (an ease-out), the clapper kicks on every peg it passes, the spot lights. */
function step(rt, dt) {
    const c = WH.cur;
    let dirty = false;
    if (c.r) {
        c.t += dt;
        const u = Math.min(1, c.t / c.dur), e = 1 - Math.pow(1 - u, 3);
        const a = c.from + (c.to - c.from) * e;
        const pegs = Math.floor(a / SEG + 0.5) - Math.floor(WH.angle / SEG + 0.5);
        WH.angle = a;
        if (WH.wheel) WH.wheel.rotation.z = a;
        if (pegs > 0) { c.kick = 1; if (c.t - (c.tickT || 0) > 0.045) { c.tickT = c.t; tone(1300, 0.018, "square", 0.025); } }
        if (u >= 1) { tone(520, 0.08, "square", 0.05); settle(rt); return; }
    }
    if (c.kick > 0) c.kick = Math.max(0, c.kick - dt * 9);
    if (WH.clap) WH.clap.rotation.x = -(c.kick || 0) * 0.5;
    if (c.lit > 0) { c.lit -= dt; dirty = true; }
    if (c.lastWin > 0 && c.shownWin < c.lastWin) { c.shownWin = Math.min(c.lastWin, c.shownWin + Math.max(1, c.lastWin * dt * 1.6)); paintStrip(c.bet, wallet.coins); }
    if (dirty) drawBoard();
}
/** The camera: square-on to the wheel, the board along the bottom, far enough back that both fit (sideways or upright). */
const CP = new THREE.Vector3(), CL = new THREE.Vector3();
function wheelCam(rt, dt, snap) {
    const cam = rt.set.camera, A = WHEEL_AT;
    const t = Math.tan((cam.fov || 50) * Math.PI / 360), a = Math.max(0.3, window.innerWidth / Math.max(1, window.innerHeight));
    const top = A.y + A.R + 0.22, bot = BOARD.y - 0.9, cy = (top + bot) / 2;      // (bot: the board + room for the strip under it)
    const d = Math.max(((top - bot) * 0.5) / t, (A.R + 0.2) / (t * a));
    CP.set(Math.min((rt.bounds ? rt.bounds.x1 : 9) - 0.2, A.x + d), cy + 0.15, A.z); CL.set(A.x, cy, A.z);
    const k = snap ? 1 : 1 - Math.exp(-dt * 4);
    cam.position.lerp(CP, k); rt.camLook.lerp(CL, k); cam.lookAt(rt.camLook);
}

/** Step up to the wheel. Resolves when she gets up. */
export async function playWheel(rt) {
    if (!WH.wheel) return;
    await rt.walkTo(WHEEL_SPOT.x, WHEEL_SPOT.z, 3);
    if (rt.disposed) return;
    rt.lulu.obj.rotation.y = -Math.PI / 2;
    rt.lulu.obj.visible = false;                      // (the camera is her eyes)
    // (nobody between the camera and the wheel)
    const hid = rt.people.filter(q => q.p.obj.visible && q.id !== "wheel" && q.p.obj.position.x < -4 && Math.abs(q.p.obj.position.z - WHEEL_AT.z) < 1.3);
    for (const q of hid) q.p.obj.visible = false;
    WH.cur = { bet: WHEEL.bets.includes(WH.lastBet) ? WH.lastBet : 10, r: null, t: 0, hit: null, lit: 0, lastWin: 0, shownWin: 0, kick: 0, done: false };
    const c = WH.cur;
    const baseCam = rt.updateCamera;
    rt.updateCamera = (dt, snap) => (WH.cur === c ? wheelCam(rt, dt, snap) : baseCam.call(rt, dt, snap));
    H.showScreen(stripHtml("wheel"), [
        { label: "◀", cls: "secondary cz-sq", action: () => move(-1) },
        { label: "SPIN", cls: "primary cz-go", id: "czWheel", action: () => doSpin(rt) },
        { label: "▶", cls: "secondary cz-sq", action: () => move(1) },
        { label: "−", cls: "secondary cz-sq", action: () => setBet(-1) },
        { label: "+", cls: "secondary cz-sq", action: () => setBet(1) },
        { label: icon("back", { size: 18 }), cls: "secondary cz-sq", action: () => { c.done = true; } },
    ], { onBack: () => { c.done = true; }, cls: "cz-strip", focus: "czWheel" });
    paint();
    if (!WH.hello) { WH.hello = true; yanky(rt, pick(LINES.wheel.hello), 3); }
    emit("casino:sit", { machine: "wheel" });
    let ended = false;
    const end = () => {
        if (ended) return; ended = true;
        if (c.r) { collect(c.r); WH.angle = c.to; if (WH.wheel) WH.wheel.rotation.z = c.to; c.r = null; }      // (left mid-spin: the outcome stands, the win is paid)
        dropSlip();
        rt.lulu.obj.visible = true;
        for (const q of hid) q.p.obj.visible = true;
        rt.updateCamera = baseCam;
        if (H.screenOpen() && H.screenCard().querySelector(".cz")) H.hideScreen();
        if (WH.cur === c) { WH.cur = null; drawBoard(); }
    };
    await rt.runMode({
        update(r2, dt, P) {
            if (!H.screenOpen() || !H.screenCard().querySelector(".cz")) c.done = true;
            step(r2, dt);
            if (!c.r && !c.done) H.menuInput(P);
            if (r2.leaving) c.done = true;
            return c.done && !c.r;
        },
        stop() { end(); },
    });
    end();
}
/** Under the clapper right now: the stop index (from the wheel's angle). */
const stopUnder = () => ((Math.round(WH.angle / SEG) % N) + N) % N;
export const wheelDebug = { WH, LAYOUT, doSpin, setBet, move, stopUnder };
