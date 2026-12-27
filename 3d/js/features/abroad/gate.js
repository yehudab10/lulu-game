// features/abroad/gate.js — 🛫 A GATE YOU CAN FIND (ci/jfk2; the owner, 2026-12-06: "it seems especially hard to find where
// the gate is when trying to board the plane … make it like an actual airport"). Walked in screenshots first: out of security
// she faced a food court with a family of twelve doing laps across her way, the gate was a plain desk whose board said
// "BOCA RATON — NOT YOU", the only GATE 18 was high on the end wall, and the plane was behind glass with no way to it.
// Drawn into Terminal 4½ by jfk.js's builder (the hall's model stays the airport's; nothing here outside a trip):
//   • a hanging sign at each decision point — landside "↑ Security · Gates 12–20", airside "↑ Passport control · Gates 12–20"
//     — her gate's number lit (a yellow chip) once she has a ticket out
//   • TKA's departures board where she comes out of security: her flight's row lit (TK.status — what the 📱 row says)
//   • the gate as THE gate: a lit podium front, the hall's gate board shows HER flight + the group boarding now, a 4-sided "18"
//     lantern over the podium (over every head), a short rope lane to the JET-BRIDGE DOOR in the end wall — open, the tube
//     painted behind it, its frame pulsing while her group boards
//   • the "go here" light (openworld's beacon look, marks.js › beaconGroup) on her next step: TKA → security → passport → gate
// Cost: ~8 draws (plain quads / one box, frustum-culled); a canvas is redrawn only when its words change (≤ 1×/s); nothing
// allocated per frame (the pulse writes a colour, the light a position).
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { canvasPlane, drawLines, roundRect } from "../interiors/fx.js";
import { beaconGroup, beaconTime } from "../openworld/marks.js";
import { FLIGHTS as HALL_FLIGHTS } from "../airport/terminal-data.js";
import { GATEWAY as GW, SKED } from "./data.js";
import { S } from "./region.js";
import * as TK from "./tickets.js";
const NO_RAY = () => {};

const PLANE = typeof Path2D !== "undefined" ? new Path2D("M60 28c0-2-2-3-4-3H40L26 6h-6l7 19H14l-5-6H4l3 9-3 9h5l5-6h13l-7 19h6l14-19h16c2 0 4-1 4-3z") : null;
const YEL = "#FFD200", INK = "#1E232A", NAVY = "#1A237E", GOLD = "#FFD54F";
const FONT = "Fredoka, Arial, sans-serif";
function plane(g, x, y, s, col) { if (!PLANE) return; g.save(); g.translate(x, y); g.scale(s / 64, s / 64); g.fillStyle = col; g.fill(PLANE); g.restore(); }
function arrowUp(g, x, y, s, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x, y - s / 2); g.lineTo(x + s * 0.42, y - s * 0.06); g.lineTo(x + s * 0.15, y - s * 0.06); g.lineTo(x + s * 0.15, y + s / 2);
    g.lineTo(x - s * 0.15, y + s / 2); g.lineTo(x - s * 0.15, y - s * 0.06); g.lineTo(x - s * 0.42, y - s * 0.06); g.closePath(); g.fill();
}
function textL(g, t, x, y, size, col, w = 600) { g.font = `${w} ${size}px ${FONT}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(t, x, y); }

/** Her outbound flight, when she has one (else null). */
function mine() { const st = TK.status(); return S.ticket && st.dir === "out" && st.f && st.phase !== "none" && st.phase !== "open" ? st : null; }
/** A flight's board status (the clock's: closes / boards / boarding group n). */
function fStatus(f, t) {
    const left = f.dep - t;
    if (left < SKED.gateClose) return "CLOSED";
    if (left <= SKED.boardOpen) return `BOARDING · GRP ${Math.max(1, TK.groupNow(f, t))}`;
    return left < SKED.boardOpen + 900 ? `BOARDS ${TK.clockOf(f.dep - SKED.boardOpen)}` : "ON TIME";
}

/** Build the gate's dressing into the hall (call before kit.bake()); → the handle jfk.js ticks. */
export function dressGate(rt, B) {
    const d = rt.data, set = rt.set, G = { rt, keys: {}, pulse: 0, t: 0 };
    const sideRot = -Math.PI / 2;               // (a quad turned to face −x: toward her as she walks the hall left → right)
    const hangRods = (x, z, w) => { for (const s of [-1, 1]) B.box(0.05, 6.3 - GW.hang - 0.3, 0.05, "#455A64", x, (6.3 + GW.hang + 0.3) / 2, z + s * (w / 2 - 0.25)); };

    // ── the hanging signs (one per decision point) ──
    G.signs = GW.signs.map(sg => {
        const w = 2.9, h = 0.78;
        const cp = canvasPlane(set, w, h, (g, W, H) => drawSign(g, W, H, sg.to, !!mine()), { px: 640 });
        cp.mesh.position.set(sg.x, GW.hang, sg.z); cp.mesh.rotation.y = sideRot; rt.add(cp.mesh);
        B.box(0.06, h + 0.08, w + 0.08, "#263238", sg.x + 0.05, GW.hang, sg.z);       // (its frame, behind it)
        hangRods(sg.x + 0.05, sg.z, w);
        // (…and its back: what's behind her when she looks round. It was a black slab across the top of the picture)
        const bk = canvasPlane(set, w, h, (g, W, H) => drawBack(g, W, H, sg.back), { px: 512 });
        bk.mesh.position.set(sg.x + 0.09, GW.hang, sg.z); bk.mesh.rotation.y = -sideRot; rt.add(bk.mesh);
        return cp;
    });
    // ── TKA's departures board (where she comes out of security: on a stand, at eye level, turned toward her) ──
    {
        const w = 2.3, h = 1.28, b = GW.board, y = 1.95, fx = Math.sin(b.ry), fz = Math.cos(b.ry);
        G.board = canvasPlane(set, w, h, (g, W, H) => drawBoard(g, W, H), { px: 640 });
        G.board.mesh.position.set(b.x + fx * 0.07, y, b.z + fz * 0.07); G.board.mesh.rotation.y = b.ry; rt.add(G.board.mesh);
        B.box(w + 0.12, h + 0.12, 0.12, "#11161C", b.x, y, b.z, b.ry);
        for (const s of [-1, 1]) B.box(0.1, y - h / 2, 0.1, "#37474F", b.x + Math.cos(b.ry) * s * (w / 2 - 0.25), (y - h / 2) / 2, b.z - Math.sin(b.ry) * s * (w / 2 - 0.25));
        const bk = canvasPlane(set, w, h, (g, W, H) => { g.fillStyle = NAVY; g.fillRect(0, 0, W, H); plane(g, W / 2, H * 0.36, 150, GOLD); drawLines(g, "TKA", W / 2, H * 0.68, 84, "#FFFFFF"); drawLines(g, "TRANS KUGEL AIRLINES", W / 2, H * 0.87, 30, GOLD); }, { px: 512 });
        bk.mesh.position.set(b.x - fx * 0.07, y, b.z - fz * 0.07); bk.mesh.rotation.y = b.ry + Math.PI; rt.add(bk.mesh);
        B.col("tkaBoard", b.x - 0.5, b.x + 0.5, b.z - 0.5, b.z + 0.5);
    }
    // ── the gate: the podium's lit front, her board over the hall's, the "18" lantern, the lane, the door ──
    const P = GW.podium;
    B.sign(["TKA · GATE 18"], P.x, 0.66, P.z + 0.42, 1.62, 0.36, { bg: NAVY, fg: GOLD, font: 80, emissive: 0.7 });
    const gf = rt.fx("gateBoard");
    if (gf) {
        G.gate = canvasPlane(set, 1.5, 1.0, (g, W, H) => drawGateBoard(g, W, H), { px: 384 });
        G.gate.mesh.position.set(gf.x, gf.y, gf.z + 0.045); G.gate.mesh.visible = false; rt.add(G.gate.mesh);
    }
    {
        const lt = GW.lantern, c = document.createElement("canvas"); c.width = 256; c.height = 200;
        const g = c.getContext("2d");
        g.fillStyle = INK; g.fillRect(0, 0, 256, 200);
        g.fillStyle = YEL; g.fillRect(0, 0, 256, 10); g.fillRect(0, 190, 256, 10);
        drawLines(g, "GATE", 128, 46, 40, "#FFFFFF");
        drawLines(g, "18", 128, 128, 112, YEL);
        const tex = rt.own(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace;
        const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(1.0, 0.78, 1.0)), rt.own(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })));
        m.position.set(lt.x, lt.y, lt.z); rt.add(m);
        B.box(0.05, 6.3 - lt.y - 0.39, 0.05, "#455A64", lt.x, (6.3 + lt.y + 0.39) / 2, lt.z);
        G.lantern = m;
    }
    const Ln = GW.lane;
    for (const z of [Ln.z0, Ln.z1]) {
        for (let i = 0; i < 3; i++) { const x = Ln.x0 + i * (Ln.x1 - Ln.x0 - 0.1) / 2; B.cyl(0.04, 0.95, "#B0BEC5", x, 0.47, z); B.cyl(0.16, 0.04, "#90A4AE", x, 0.02, z); }
        B.box(Ln.x1 - Ln.x0 - 0.1, 0.05, 0.03, NAVY, (Ln.x0 + Ln.x1 - 0.1) / 2, 0.9, z);
        B.col("gateLane", Ln.x0 - 0.05, Ln.x1, z - 0.06, z + 0.06);
    }
    const Dr = GW.door;
    for (const s of [-1, 1]) B.box(0.32, Dr.h + 0.16, 0.16, NAVY, Dr.x - 0.12, (Dr.h + 0.16) / 2, Dr.z + s * (Dr.w / 2 + 0.08));
    B.box(0.32, 0.18, Dr.w + 0.32, NAVY, Dr.x - 0.12, Dr.h + 0.09, Dr.z);
    B.sign(["GATE 18", "TKA · TEL AVIV"], Dr.x - 0.3, Dr.h + 0.52, Dr.z, 1.7, 0.62, { bg: NAVY, fg: [YEL, "#FFFFFF"], font: 80, sizes: [1.1, 0.5], ry: sideRot, emissive: 0.6 });
    {
        const tube = canvasPlane(set, Dr.w, Dr.h, (g, W, H) => drawTube(g, W, H), { px: 256 });
        tube.mesh.position.set(Dr.x + 0.02, Dr.h / 2, Dr.z); tube.mesh.rotation.y = sideRot; rt.add(tube.mesh);
        G.tube = tube;
        // the frame's light strip: three thin bars, one mesh — dim navy, pulsing gold while her group boards
        const bars = [], bar = (w, h, z, y) => { const q = new THREE.BoxGeometry(0.04, h, w); q.translate(Dr.x - 0.29, y, z); bars.push(q); };
        bar(0.05, Dr.h, Dr.z - Dr.w / 2 - 0.02, Dr.h / 2); bar(0.05, Dr.h, Dr.z + Dr.w / 2 + 0.02, Dr.h / 2); bar(Dr.w + 0.09, 0.05, Dr.z, Dr.h + 0.01);
        const geo = rt.own(mergeBoxes(bars));
        G.strip = new THREE.Mesh(geo, rt.own(new THREE.MeshBasicMaterial({ color: "#3949AB", toneMapped: false })));
        rt.add(G.strip);
    }
    // ── the "go here" light on her next step ──
    G.light = beaconGroup(GOLD, 0.8, 3.0);
    G.light.visible = false;
    // (light, not a thing: the room's camera rays pass through it — a ray hits hidden meshes too, and at the podium the
    //  lens stopped on the column 0.3 m behind her, in her hair)
    G.light.traverse(o => { o.raycast = NO_RAY; });
    rt.add(G.light);
    d.gateway = G;
    return G;
}
function mergeBoxes(list) {
    let n = 0, ni = 0; for (const q of list) { n += q.attributes.position.count; ni += q.index.count; }
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), I = new Uint16Array(ni);
    let ov = 0, oi = 0;
    for (const q of list) {
        P.set(q.attributes.position.array, ov * 3); N.set(q.attributes.normal.array, ov * 3);
        for (let k = 0; k < q.index.count; k++) I[oi + k] = q.index.getX(k) + ov;
        ov += q.attributes.position.count; oi += q.index.count; q.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setIndex(new THREE.BufferAttribute(I, 1));
    return g;
}

// ── the canvases ──
function drawSign(g, W, H, to, lit) {
    g.fillStyle = INK; g.fillRect(0, 0, W, H);
    g.fillStyle = YEL; g.fillRect(0, 0, W, 6); g.fillRect(0, H - 6, W, 6);
    arrowUp(g, 58, H / 2, H * 0.62, YEL);
    textL(g, to === "security" ? "Security" : "Passport control", 118, H * 0.33, 50, YEL, 700);
    plane(g, 120, H * 0.62, 40, "#FFFFFF");
    textL(g, "Gates 12–20", 170, H * 0.74, 40, "#FFFFFF");
    // her gate's number: a lit chip (dim when she isn't flying)
    const cw = 118, cx = W - cw - 22, cy = (H - 112) / 2;
    g.fillStyle = lit ? YEL : "#2E353E"; roundRect(g, cx, cy, cw, 112, 18); g.fill();
    if (!lit) { g.strokeStyle = "#596370"; g.lineWidth = 4; roundRect(g, cx + 2, cy + 2, cw - 4, 108, 16); g.stroke(); }
    drawLines(g, "18", cx + cw / 2, cy + 58, 78, lit ? INK : "#8A95A3");
}
function drawBack(g, W, H, lines) {
    g.fillStyle = INK; g.fillRect(0, 0, W, H);
    g.fillStyle = YEL; g.fillRect(0, 0, W, 5); g.fillRect(0, H - 5, W, 5);
    arrowUp(g, 48, H / 2, H * 0.58, YEL);
    textL(g, lines[0], 96, H * 0.33, 42, YEL, 700); textL(g, lines[1], 96, H * 0.72, 34, "#FFFFFF");
}
function boardRows(t) {
    const st = mine(), rows = [];
    const k0 = st ? st.f.k : (TK.onSale("out", t)[0] || { k: 0 }).k;
    for (let k = k0; k < k0 + 3; k++) {
        const f = TK.flight(k, "out"), me = !!st && k === st.f.k;
        let s = fStatus(f, t);
        if (me) {
            const board = f.dep - SKED.boardOpen - t, g = TK.groupNow(f, t);
            s = st.phase === "missed" || st.phase === "boarded" ? (st.phase === "boarded" ? "BOARDED" : "CLOSED")
                : board > 0 ? `BOARDS IN ${TK.mmss(board)}` : g >= st.group ? `GROUP ${st.group} · GO!` : `BOARDING · GRP ${Math.max(1, g)}`;
        }
        rows.push({ time: TK.clockOf(f.dep), no: f.no, to: "TEL AVIV", gate: "18", s, me });
    }
    for (const r of HALL_FLIGHTS.filter(r => r.g !== "18").slice(2, 4)) rows.push({ time: r.t, no: r.f, to: r.to, gate: r.g, s: r.s.split(" — ")[0], me: false });
    return rows;
}
function drawBoard(g, W, H) {
    const t = TK.nowS(), rows = boardRows(t);
    g.fillStyle = "#0E1621"; g.fillRect(0, 0, W, H);
    g.fillStyle = NAVY; g.fillRect(0, 0, W, 62);
    plane(g, 18, 12, 38, GOLD);
    textL(g, "DEPARTURES", 66, 32, 36, GOLD, 700);
    textL(g, "TKA · TRANS KUGEL AIRLINES", 300, 33, 22, "#C5CAE9", 600);
    const cols = [16, 108, 214, 380, 440], rh = (H - 92) / rows.length;
    g.font = `600 18px ${FONT}`; g.fillStyle = "#90A4AE";
    ["TIME", "FLIGHT", "TO", "GATE", "STATUS"].forEach((s, i) => textL(g, s, cols[i], 78, 18, "#90A4AE"));
    rows.forEach((r, i) => {
        const y = 92 + rh * (i + 0.5);
        if (r.me) { g.fillStyle = YEL; roundRect(g, 4, y - rh / 2 + 2, W - 8, rh - 4, 8); g.fill(); }
        else if (i % 2) { g.fillStyle = "rgba(255,255,255,0.04)"; g.fillRect(0, y - rh / 2, W, rh); }
        const c = r.me ? INK : "#FFE082";
        g.font = `700 24px 'Courier New', monospace`; g.textAlign = "left"; g.fillStyle = c;
        g.fillText(r.time, cols[0], y); g.fillText(r.no, cols[1], y); g.fillText(r.to.slice(0, 11), cols[2], y); g.fillText(r.gate, cols[3], y);
        g.font = `700 ${r.s.length > 15 ? 17 : 21}px 'Courier New', monospace`;
        g.fillStyle = r.me ? INK : /CLOSED|CANCEL/.test(r.s) ? "#FF5252" : /BOARDING|GO/.test(r.s) ? "#69F0AE" : /DELAY|CHANGED|WAIT/.test(r.s) ? "#FFAB40" : "#FFE082";
        g.fillText(r.s, cols[4], y, W - cols[4] - 10);
        if (r.me) { g.fillStyle = INK; g.beginPath(); g.moveTo(W - 14, y); g.lineTo(W - 26, y - 9); g.lineTo(W - 26, y + 9); g.fill(); }
    });
}
function drawGateBoard(g, W, H) {
    const st = mine(); if (!st) return;
    const t = TK.nowS(), f = st.f, now = TK.groupNow(f, t), board = f.dep - SKED.boardOpen - t;
    g.fillStyle = "#0E1621"; g.fillRect(0, 0, W, H);
    g.fillStyle = NAVY; g.fillRect(0, 0, W, 62);
    drawLines(g, "GATE 18", W / 2, 32, 40, YEL);
    drawLines(g, `${f.no} · TEL AVIV`, W / 2, 92, 30, "#FFFFFF");
    // the groups: boarded ones grey, the one boarding now lit green, hers ringed in gold
    for (let i = 1; i <= SKED.groups; i++) {
        const x = W / 2 + (i - (SKED.groups + 1) / 2) * 74, y = 160;
        g.fillStyle = now === i ? "#2E7D32" : now > i ? "#37474F" : "#1C2733";
        g.beginPath(); g.arc(x, y, 28, 0, Math.PI * 2); g.fill();
        if (i === st.group) { g.strokeStyle = YEL; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 31, 0, Math.PI * 2); g.stroke(); }
        drawLines(g, String(i), x, y + 2, 34, now >= i ? "#FFFFFF" : "#90A4AE");
    }
    const line = st.phase === "missed" ? "DOORS CLOSED" : st.phase === "boarded" ? "BOARDED" : board > 0 ? `BOARDING AT ${TK.clockOf(f.dep - SKED.boardOpen)}` : st.standby ? (TK.standbyReady(st) ? "STANDBY — THAT'S YOU!" : "STANDBY: PLEASE WAIT") : now >= st.group ? `GROUP ${st.group} — THAT'S YOU!` : `NOW BOARDING GROUP ${Math.max(1, now)}`;
    drawLines(g, line, W / 2, 226, 26, now >= st.group && board <= 0 ? "#69F0AE" : "#FFE082", { maxW: W - 20 });
}
/** The tube behind the open door: the ribbed walls running away, the carpet, the plane's door lit at the end. */
function drawTube(g, W, H) {
    const vx = W / 2, vy = H * 0.47, ex = W * 0.17, ey = H * 0.13;
    g.fillStyle = "#C9C4BA"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#E4E0D8"; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(vx + ex, vy - ey); g.lineTo(vx - ex, vy - ey); g.fill();      // ceiling
    g.fillStyle = "#3949AB"; g.beginPath(); g.moveTo(0, H); g.lineTo(W, H); g.lineTo(vx + ex, vy + ey); g.lineTo(vx - ex, vy + ey); g.fill();      // carpet
    g.fillStyle = "#B4AEA2"; g.beginPath(); g.moveTo(0, 0); g.lineTo(vx - ex, vy - ey); g.lineTo(vx - ex, vy + ey); g.lineTo(0, H); g.fill();      // the left wall, a shade darker
    g.strokeStyle = "rgba(90,84,76,0.55)"; g.lineWidth = 3;
    for (let i = 1; i <= 7; i++) {                       // the ribs, closer together into the distance
        const k = 1 - Math.pow(0.72, i), x0 = k * (vx - ex), x1 = W - k * (W - vx - ex), y0 = k * (vy - ey), y1 = H - k * (H - vy - ey);
        g.strokeRect(x0, y0, x1 - x0, y1 - y0);
    }
    g.fillStyle = "#FFF6DE"; g.fillRect(vx - ex, vy - ey, ex * 2, ey * 2);                                       // the plane's door, lit
    g.fillStyle = "#FFFFFF"; g.fillRect(vx - ex * 0.55, vy - ey * 0.8, ex * 1.1, ey * 1.6);
    g.fillStyle = "rgba(255,255,230,0.5)"; g.fillRect(vx - 10, 0, 20, vy - ey);                                  // the ceiling's light strip
}

// ── the 4 Hz tick (jfk.js): the boards' words, the light on her next step ──
export function gateTick(rt, J) {
    const d = rt.data, G = d.gateway;
    if (!G) return;
    const st = mine(), lit = !!st;
    // the boards: redraw only what changed (once a second at most — the minutes count down)
    const t = TK.nowS(), sec = Math.floor(t);
    if (G.keys.lit !== lit) { G.keys.lit = lit; for (const s of G.signs) s.redraw(); }
    if (G.keys.sec !== sec) {
        G.keys.sec = sec;
        const bk = JSON.stringify(boardRows(t).map(r => r.s + r.me));
        if (bk !== G.keys.board) { G.keys.board = bk; G.board.redraw(); }
        if (G.gate) {
            G.gate.mesh.visible = lit; if (d.gateBoard && d.gateBoard.mesh) d.gateBoard.mesh.visible = !lit;
            if (lit) { const gk = `${st.phase}|${st.standby ? (TK.standbyReady(st) ? 2 : 1) : 0}|${TK.groupNow(st.f, t)}|${Math.max(0, Math.round((st.f.dep - SKED.boardOpen - t) / 60))}`; if (gk !== G.keys.gate) { G.keys.gate = gk; G.gate.redraw(); } }
        }
    }
    // her group is boarding → the door's frame pulses
    G.pulse = st && (TK.standbyReady(st) || st.phase === "passport" && !st.standby && TK.groupNow(st.f, t) >= st.group && st.left > SKED.gateClose) ? 1 : 0;
    // the "go here" light: the next step of the status line (none while she stands in a line, talks or is right there)
    const at = nextStep(rt, J, st);
    const L = rt.lulu.obj.position;
    const show = !!at && !ctx.dialogOpen && Math.hypot(at.x - L.x, at.z - L.z) > 2.4;
    G.light.visible = show;
    if (at) G.light.position.set(at.x, 0, at.z);
    G.at = at ? at.id : null;
}
/** Where her trip goes next in this hall: { id, x, z } — or null (nothing to do here / she's in a line). */
export function nextStep(rt, J, st = mine()) {
    if (!st || (J.line && !J.line.done) || (J.pc && !J.pc.done)) return null;
    const hot = id => { const h = rt.hots.find(q => q.id === id); return h ? { id, x: h.x, z: h.z } : null; };
    const side = rt.data.side;
    if (st.phase === "booked" || st.phase === "missed") return side === "land" ? hot("tka") : null;
    if (st.phase === "checkin") return side === "land" ? hot("line") : null;
    if (st.phase === "security") return hot("tkaPassport");
    if (st.phase === "passport") return hot("gateDesk");
    return null;
}
/** Per frame (jfk.js): the door's pulse + the light's shimmer — a colour and a uniform, nothing allocated. */
export function gateFrame(rt, dt) {
    const G = rt.data.gateway;
    if (!G) return;
    G.t += dt;
    if (G.light.visible) beaconTime(G.t);
    const m = G.strip.material.color;
    if (G.scan > 0) { G.scan -= dt; m.setRGB(0.41, 0.94, 0.68); return; }          // (her pass scanned: the door goes green)
    const k = G.pulse ? 0.5 + 0.5 * Math.sin(G.t * 4.2) : 0;
    m.setRGB(0.22 + 0.78 * k, 0.29 + 0.55 * k, 0.67 - 0.45 * k);
}
