// features/casino/bagel.js — 🥯 BAGEL DROP, the casino's first PARODY game (roadmap 48; `3d/docs/next/ci-casino.md` › Left 3):
// two tall peg-board cabinets in the back-right corner, past the craps table. ✋ → she steps up to the near one, the camera
// comes square-on to its board, and ONE canvas plane on the cabinet is the game: a chute at the top, 8 rows of brass pegs,
// 9 bins along the bottom with what each pays printed in it (the middle one is THE HOLE — it pays nothing). DROP = a wager
// (purse.js: the bet leaves the wallet FIRST, then odds.js › dropBin draws the bin — an honest left / right at every peg —
// and the win is settled in the save at once); the bagel then bounces down a path built to end in that bin (dropPath), peg
// by peg with a tick each, drops into its bin, the bin lights, the topper flashes, the win counts up (collect). Return 92.2 %
// (data.js BAGEL; the test checks < 1). Leaving mid-drop → the outcome stands and is paid (like a slot spin).
// Cheap: the two cabinets are a handful of merged boxes + one canvas plane each; her board is redrawn only while it moves.
import * as THREE from "three";
import { emit } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { BAGEL, LINES } from "./data.js";
import { dropBin, dropPath } from "./odds.js";
import { drawBagel, drawCoin } from "./art.js";
import { wager, collect, warnDue } from "./purse.js";
import { stripHtml, paintStrip, betButtons, printSlip, dropSlip, celebrate } from "./strip.js";

const fmt = n => Math.round(n).toLocaleString("en-US");
const pick = a => a[Math.floor(Math.random() * a.length)];
/** The two cabinets (room coordinates: against the right wall, facing into the room = −x); she plays the first. */
export const BAGEL_CABS = [{ x: 9.55, z: -9.5 }, { x: 9.55, z: -11.35 }];
const FACE_X = BAGEL_CABS[0].x - 0.36;              // (the board's plane, on the cabinets' front)
/** Where she stands to play (the ✋ spot). */
export const BAGEL_SPOT = { x: FACE_X - 1.0, z: BAGEL_CABS[0].z };
/** The game she's at: { bet, r (the drop in flight), path, t, k, msg, lastWin, shownWin, flash, lit[] } */
export const BD = { cur: null, lastBet: 10, force: null, boards: [] };

// ── the board: one canvas per cabinet ──
const CW = 512, CH = 780, MID = CW / 2, DX = 50, Y0 = 158, DY = 50, BIN_TOP = 572, BIN_BOT = 690, PEG_R = 7, BALL = 40, REST = BALL / 2 + PEG_R - 3;
const pegX = (row, m) => MID + (m - (row % 2) / 2) * DX;
const binX = k => MID + (k - BAGEL.rows / 2) * DX;
const payTxt = x => (x === 0 ? "" : x === 0.5 ? "½" : x % 1 ? `${Math.floor(x)}½` : String(x));
/** Where the bagel is at time t of a drop (path = ±1 per row): { x, y, spin, row (the last peg it hit, −1 before), done }. */
function ballAt(path, t) {
    const hop = BAGEL.hop, n = path.length;
    const fall = 0.32;                                    // (from the chute onto the first peg)
    if (t < fall) { const u = t / fall; return { x: MID, y: 104 + (Y0 - REST - 104) * u * u, spin: 0, row: -1, done: false }; }
    let x = MID, s = 0;
    const tt = t - fall, i = Math.floor(tt / hop);
    for (let j = 0; j < Math.min(i, n - 1); j++) { x += path[j] * DX / 2; s += path[j] * 1.4; }
    if (i < n - 1) {
        const u = (tt - i * hop) / hop, d = path[i] * DX / 2, y0 = Y0 + i * DY - REST;
        return { x: x + d * u, y: y0 + DY * u - Math.sin(Math.PI * u) * 18, spin: s + path[i] * 1.4 * u, row: i, done: false };
    }
    // (off the last peg, down into the bin)
    const last = (n - 1) * hop, u = Math.min(1, (tt - last) / (hop * 1.6)), d = path[n - 1] * DX / 2, y0 = Y0 + (n - 1) * DY - REST;
    const yEnd = BIN_BOT - BALL / 2 - 6;
    return { x: x + d * Math.min(1, u * 1.6), y: y0 + (yEnd - y0) * u * u - Math.sin(Math.PI * Math.min(1, u * 1.6)) * 14, spin: s + path[n - 1] * 1.4 * u, row: n - 1, done: u >= 1 };
}
function drawBoard(b, c) {
    const g = b.g;
    g.fillStyle = "#1B0F12"; g.fillRect(0, 0, CW, CH);
    // the header: the name on the cabinet's colour + a bagel
    g.fillStyle = BAGEL.color; g.fillRect(0, 0, CW, 78);
    g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(0, 70, CW, 8);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "800 44px Fredoka, Arial, sans-serif"; g.fillStyle = "#FFF8E1"; g.fillText("BAGEL DROP", MID + 26, 40);
    drawBagel(g, MID - g.measureText("BAGEL DROP").width / 2 - 12, 39, 50, 0.3);
    // the board's face: warm wood with a brass frame, the chute at the top
    const grd = g.createLinearGradient(0, 90, 0, BIN_BOT);
    grd.addColorStop(0, "#3E2416"); grd.addColorStop(1, "#5A341C");
    g.fillStyle = grd; g.fillRect(14, 88, CW - 28, BIN_BOT - 88 + 6);
    g.strokeStyle = "#E0B23A"; g.lineWidth = 6; g.strokeRect(14, 88, CW - 28, BIN_BOT - 88 + 6);
    g.fillStyle = "#E0B23A"; g.beginPath(); g.moveTo(MID - 34, 92); g.lineTo(MID + 34, 92); g.lineTo(MID + 18, 122); g.lineTo(MID - 18, 122); g.closePath(); g.fill();
    // the pegs (full staggered rows: the bagel only ever meets the ones on its path, but the board looks like a real one)
    for (let row = 0; row < BAGEL.rows; row++) {
        const y = Y0 + row * DY;
        for (let m = -5; m <= 5; m++) {
            const x = pegX(row, m); if (x < 30 || x > CW - 30) continue;
            const hot = c && c.lit && c.lit.some(l => l.row === row && Math.abs(l.x - x) < 2 && l.t > 0);
            g.fillStyle = hot ? "#FFF59D" : "#C9A04A"; g.beginPath(); g.arc(x, y, hot ? PEG_R + 2 : PEG_R, 0, 7); g.fill();
            g.fillStyle = "rgba(255,255,255,.45)"; g.beginPath(); g.arc(x - 2, y - 2, 2, 0, 7); g.fill();
        }
    }
    // the bins: dividers, what each pays (the middle is THE HOLE), the winning one lit
    for (let k = 0; k <= BAGEL.rows; k++) {
        const x = binX(k), p = BAGEL.pay[k], lit = c && c.binLit === k && c.binT > 0 && Math.floor(c.binT * 8) % 2 === 0;
        g.fillStyle = lit ? "#FFD54F" : p >= 10 ? "#7B1F2E" : p >= 1.5 ? "#4A2A63" : p > 0 ? "#2C3E50" : "#120A0C";
        g.fillRect(x - DX / 2 + 3, BIN_TOP, DX - 6, BIN_BOT - BIN_TOP);
        if (p > 0) {
            g.fillStyle = lit ? "#2B1B2E" : p >= 10 ? "#FFD54F" : "#FFF8E1";
            g.font = `800 ${p >= 10 ? 26 : 24}px Fredoka, Arial, sans-serif`; g.fillText(payTxt(p), x, BIN_TOP + 34);
            g.font = "700 15px Fredoka, Arial, sans-serif"; g.fillText("×", x, BIN_TOP + 62);
        } else {      // (THE HOLE: a dark ring — a bagel's hole, pays nothing)
            g.strokeStyle = "#8D6E63"; g.lineWidth = 5; g.beginPath(); g.arc(x, BIN_TOP + 40, 12, 0, 7); g.stroke();
        }
    }
    g.fillStyle = "#E0B23A";
    for (let k = 0; k <= BAGEL.rows + 1; k++) g.fillRect(binX(k) - DX / 2 - 2, BIN_TOP - 10, 4, BIN_BOT - BIN_TOP + 10);
    // the bagel (in flight, or resting in its bin)
    if (c && c.ball) drawBagel(g, c.ball.x, c.ball.y, BALL, c.ball.spin);
    else if (!c) drawBagel(g, binX(1), BIN_BOT - BALL / 2 - 6, BALL, 0.8);       // (the other cabinet: a bagel left in a bin)
    // the line under the board: the bet, then the win
    g.font = "800 36px Fredoka, Arial, sans-serif";
    const tx = !c ? "DROP A BAGEL" : c.r ? "GOOD LUCK!" : c.say ? c.say : c.lastWin > 0 ? `WIN ${fmt(c.shownWin)}` : `BET ${c.bet}`;
    g.fillStyle = c && c.lastWin > 0 && !c.r ? "#FFD54F" : "#FFF3E0";
    g.fillText(tx, MID - (c && !c.r ? 18 : 0), 738);
    if (c && !c.r) drawCoin(g, MID - 18 + g.measureText(tx).width / 2 + 26, 736, 30);
    b.tex.needsUpdate = true;
}

/** Build the two cabinets into the room (index.js › roomV.build). K = room.js's merge-by-colour kit. */
export function bagelBuild(rt, K, col) {
    BD.boards = [];
    for (const cab of BAGEL_CABS) {
        const x = cab.x, z = cab.z;
        K.box(0.7, 2.5, 1.2, "#2B1414", x, 1.25, z, { metal: 0.3, rough: 0.5 });                   // (the body)
        for (const s of [-1, 1]) {
            K.box(0.72, 2.5, 0.06, BAGEL.color, x, 1.25, z + s * 0.61, { rough: 0.4 });               // (side panels in the bagel's gold-brown)
            K.box(0.03, 2.4, 0.03, "#E0B23A", x - 0.36, 1.25, z + s * 0.6, { metal: 0.8, rough: 0.25 });
        }
        K.box(0.4, 0.12, 1.1, BAGEL.color, x - 0.48, 0.86, z);                                         // (the button deck)
        K.box(0.4, 0.03, 1.08, "#2B2B36", x - 0.48, 0.935, z);
        for (const [bz, c] of [[-0.25, "#FF5252"], [0, "#FFD740"], [0.25, "#69F0AE"]]) K.box(0.08, 0.03, 0.12, c, x - 0.5, 0.96, z + bz, { e: true });
        K.box(0.16, 0.1, 0.5, "#B0BEC5", x - 0.42, 0.4, z, { metal: 0.85, rough: 0.25 });              // (the tray)
        K.box(0.78, 0.36, 1.28, BAGEL.color, x, 2.68, z).box(0.02, 0.22, 1.12, BAGEL.glow, x - 0.4, 2.68, z, { e: true });      // (the lit topper)
        // the board: one canvas plane on the front (facing the room)
        const cv = document.createElement("canvas"); cv.width = CW; cv.height = CH;
        const tex = rt.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
        const Wd = 0.98, Ht = Wd * CH / CW;
        const mesh = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(Wd, Ht)), rt.own(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })));
        mesh.position.set(FACE_X - 0.005, 0.96 + Ht / 2, z); mesh.rotation.y = -Math.PI / 2; mesh.name = "casino_bagelBoard"; mesh.userData.keepClear = true;
        rt.add(mesh);
        const b = { mesh, tex, g: cv.getContext("2d"), cab, h: Ht };
        drawBoard(b, null);
        BD.boards.push(b);
    }
    col("bagel", BAGEL_CABS[0].x - 0.4, 10, BAGEL_CABS[1].z - 0.7, BAGEL_CABS[0].z + 0.7);
}

// ── playing ──
function paint() {
    const c = BD.cur; if (!c) return;
    drawBoard(c.board, c);
    paintStrip(c.bet, wallet.coins);
}
function setBet(d) {
    const c = BD.cur; if (!c || c.r) return;
    const B = BAGEL.bets, i = Math.max(0, B.indexOf(c.bet));
    c.bet = B[Math.max(0, Math.min(B.length - 1, i + d))];
    BD.lastBet = c.bet; c.say = ""; c.lastWin = 0; tone(600 + d * 80, 0.04, "square", 0.03);
    paint();
}
/** DROP (the button / tests): the bet first, then the bin. → the result, or null (can't cover / one in flight). */
export function doDrop() {
    const c = BD.cur; if (!c || c.r) return null;
    const r = wager(c.bet, () => {
        const k = BD.force != null ? BD.force : dropBin(BAGEL.rows);
        return { k, path: dropPath(BAGEL.rows, k), win: c.bet * BAGEL.pay[k] };
    }, "bagel");
    if (!r) { c.say = wallet.coins > 0 ? "SMALLER BET" : "NO COINS"; tone(180, 0.1, "square", 0.04); tone(150, 0.12, "square", 0.04, 0, 0.12); paint(); return null; }
    c.r = r; c.t = 0; c.say = ""; c.lastWin = 0; c.shownWin = 0; c.binLit = -1; c.binT = 0; c.lastRow = -1; c.lit = [];
    dropSlip();
    tone(320, 0.08, "triangle", 0.05, 520);
    if (c.lamp) c.lamp.material.color.set("#6A5A3A");
    paint();
    return r;
}
function settle(rt) {
    const c = BD.cur, r = c.r;
    collect(r);
    c.r = null; c.lastWin = r.win; c.shownWin = 0; c.binLit = r.k; c.binT = 1.6;
    const x = BAGEL.pay[r.k];
    if (r.win > 0) {
        c.flash = x >= 10 ? 3 : 1.4;
        celebrate(x >= 10 ? 2 : x >= 1 ? 1 : 0);
        c.say = "";
        if (x < 1) tone(440, 0.1, "triangle", 0.04);
    } else { c.say = "THE HOLE"; tone(220, 0.14, "sine", 0.05, 120); }
    if (warnDue()) { emit("casino:warn", {}); printSlip("RESPONSIBLE GAMING NOTICE", pick(LINES.warn).replace(/^📢 [^:]*: /, ""), 8); }
    paint();
}
function step(rt, dt) {
    const c = BD.cur;
    let dirty = false;
    if (c.r) {
        c.t += dt;
        const b = ballAt(c.r.path, c.t);
        c.ball = b; dirty = true;
        if (b.row > c.lastRow) {             // (a peg: it lights + ticks, a little higher each row)
            c.lastRow = b.row;
            let x = MID; for (let j = 0; j < b.row; j++) x += c.r.path[j] * DX / 2;
            c.lit.push({ row: b.row, x, t: 0.25 });
            tone(700 + b.row * 70, 0.035, "triangle", 0.04);
        }
        if (b.done) { tone(260, 0.08, "square", 0.05); settle(rt); return; }
    }
    for (const l of c.lit) if (l.t > 0) { l.t -= dt; dirty = true; }
    if (c.binT > 0) { c.binT -= dt; dirty = true; }
    if (c.lastWin > 0 && c.shownWin < c.lastWin) { c.shownWin = Math.min(c.lastWin, c.shownWin + Math.max(1, c.lastWin * dt * 1.6)); dirty = true; }
    if (c.flash > 0) {
        c.flash -= dt;
        if (c.lamp) c.lamp.material.color.set(c.flash > 0 && Math.floor(c.flash * 8) % 2 ? BAGEL.color : "#FFF3C4");
    } else if (c.lamp && !c.r) c.lamp.material.color.set("#FFF3C4");
    if (dirty) drawBoard(c.board, c);
}
/** The camera square-on to her board (it faces −x), far enough back that the whole board fits above the strip. */
const CP = new THREE.Vector3(), CL = new THREE.Vector3();
function boardCam(rt, dt, snap) {
    const c = BD.cur, cam = rt.set.camera;
    const t = Math.tan((cam.fov || 50) * Math.PI / 360), a = Math.max(0.3, window.innerWidth / Math.max(1, window.innerHeight));
    const h = c.board.h, cy = 0.96 + h / 2;
    const d = Math.max((h * 0.62) / t, 0.6 / (t * a));
    CP.set(Math.max((rt.bounds ? rt.bounds.x0 : -9) + 0.2, FACE_X - d), cy - 0.02, c.board.cab.z); CL.set(FACE_X, cy - 0.1, c.board.cab.z);
    const k = snap ? 1 : 1 - Math.exp(-dt * 4);
    cam.position.lerp(CP, k); rt.camLook.lerp(CL, k); cam.lookAt(rt.camLook);
}

/** Step up to the near cabinet. Resolves when she gets up. */
export async function playBagel(rt) {
    const board = BD.boards[0]; if (!board) return;
    await rt.walkTo(BAGEL_SPOT.x, BAGEL_SPOT.z, 3);
    if (rt.disposed) return;
    rt.lulu.obj.rotation.y = Math.PI / 2;
    rt.lulu.obj.visible = false;                      // (the camera is her eyes)
    const lamp = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.06, 0.24, 1.14)), rt.own(new THREE.MeshBasicMaterial({ color: "#FFF3C4", toneMapped: false })));
    lamp.position.set(board.cab.x - 0.41, 2.68, board.cab.z); lamp.name = "casino_bagelLamp"; rt.add(lamp);
    BD.cur = { board, lamp, bet: BAGEL.bets.includes(BD.lastBet) ? BD.lastBet : 10, r: null, t: 0, ball: null, say: "", lastWin: 0, shownWin: 0, flash: 0, binLit: -1, binT: 0, lit: [], lastRow: -1, done: false };
    const c = BD.cur;
    const baseCam = rt.updateCamera;
    rt.updateCamera = (dt, snap) => (BD.cur === c ? boardCam(rt, dt, snap) : baseCam.call(rt, dt, snap));
    H.showScreen(stripHtml("bagel"), betButtons({ label: "DROP", id: "czDrop", action: () => doDrop() }, () => setBet(-1), () => setBet(1), () => { c.done = true; }),
        { onBack: () => { c.done = true; }, cls: "cz-strip", focus: "czDrop" });
    paint();
    emit("casino:sit", { machine: "bagel" });
    let ended = false;
    const end = () => {
        if (ended) return; ended = true;
        if (c.r) { collect(c.r); c.r = null; }          // (left mid-drop: the outcome stands, the win is paid)
        c.ball = null; drawBoard(board, null);
        lamp.removeFromParent(); dropSlip();
        rt.lulu.obj.visible = true;
        rt.updateCamera = baseCam;
        if (H.screenOpen() && H.screenCard().querySelector(".cz")) H.hideScreen();
        if (BD.cur === c) BD.cur = null;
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
export const bagelDebug = { BD, doDrop, setBet, ballAt, BAGEL_SPOT };
