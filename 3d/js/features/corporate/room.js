// features/corporate/room.js — 🏢 THE OFFICE: one room on the interiors engine, built from boxes (no Blender set — like the
// Kollege's hall), DRESSED by the company she walked in by (CUR.co: its colours, its logo, its board). A 2nd-floor office:
//   the LOBBY (the door from the stairs; the reception counter with two seats behind it — the receptionist's and the one she
//   works from; the logo wall; waiting chairs, a plant, the lollipop jar, the water cooler)
//   the FLOOR (desks with monitors that glow and phones; THE CASE BOARD on the right wall — a canvas the scheduler's picks and
//   the technician's families are drawn on; the printer)
//   the MEETING ROOM (back left, glass: the long table, seven chairs, the screen)
//   the CORNER OFFICE (back right, glass: the big desk, the big chair, the window over the rooftops, THE FILE on the desk)
// Everything drawn (the logo, the board, her calendar, the screen, the window) is a canvas this file owns; index.js / work.js
// redraw them through rt.data. Metres: the door on −z, the windows on ±x, the glass rooms at +z.
import * as THREE from "three";
import { models } from "../../models.js";
import { defineInterior } from "../interiors/engine.js";
import { canvasPlane } from "../interiors/fx.js";
import { bakeBoxes, bakeGroup } from "../interiors/dress.js";
import { COMPANIES } from "./data.js";

export const ROOM_ID = "corpOffice";
export const W = 14, D = 13, WALL = 3.3;
/** Which company dresses the room right now (index.js sets it before she walks in). */
export const CUR = { co: "aba" };
/** Where things are. Person spots: { x, z, ry, sit }. */
export const AT = {
    door: { x: -2.0, z: -6.05 }, in: { x: -2.0, z: -5.15, ry: 0.45 },
    // the lobby
    counter: { x0: 0.55, x1: 4.45, z: -4.25 }, front: { x: 2.0, z: -4.95 },
    recep: { x: 1.55, z: -3.0, ry: Math.PI, sit: true }, deskHer: { x: 3.45, z: -3.0, ry: Math.PI, sit: true },
    logo: { x: 2.9, z: -2.32, w: 4.6 },
    wait: [{ x: -6.35, z: -5.35, ry: Math.PI / 2 }, { x: -6.35, z: -4.55, ry: Math.PI / 2 }, { x: -6.35, z: -3.75, ry: Math.PI / 2 }],
    // the floor (sitters face the lobby: −z)
    desk1: { x: -4.6, z: 0.05, ry: Math.PI, sit: true }, desk2: { x: -2.0, z: 0.05, ry: Math.PI, sit: true }, desk3: { x: 2.4, z: 0.55, ry: Math.PI, sit: true },
    board: { x: 6.15, z: -0.45, ry: Math.PI / 2 }, boardHer: { x: 6.0, z: 0.55, ry: Math.PI / 2 },
    printer: { x: 4.75, z: 1.35, ry: Math.PI / 2 }, floorA: { x: -3.2, z: -1.55 }, floorB: { x: 4.2, z: -1.4 },
    // the meeting room (glass at z 2.3, x −7 … −0.9; its door gap x −2.25 … −1.25)
    table: { x: -4.2, z: 4.45, w: 3.4, d: 1.2 },
    meet: { x: -3.2, z: 5.5, ry: Math.PI, sit: true }, meetHead: { x: -6.35, z: 4.45, ry: Math.PI / 2, sit: true }, meetHer: { x: -4.2, z: 3.4, ry: 0, sit: true },
    lunch1: { x: -5.2, z: 5.5, ry: Math.PI, sit: true }, lunch2: { x: -4.2, z: 5.5, ry: Math.PI, sit: true }, lunch3: { x: -5.2, z: 3.4, ry: 0, sit: true },
    meetVisitor: { x: -3.2, z: 3.4, ry: 0, sit: true },
    // the corner office (glass at z 2.3, x 0.9 … 7; its door gap x 1.25 … 2.25)
    bossDesk: { x: 4.4, z: 4.95 }, corner: { x: 4.4, z: 5.8, ry: Math.PI, sit: true }, cornerHer: { x: 3.75, z: 3.95, ry: 0, sit: true },
    cornerVisitor: { x: 5.05, z: 3.95, ry: 0, sit: true }, file: { x: 4.4, z: 4.25 },
    cooler: { x: 0, z: 6.0 },
};
export const SEAT_Y = 0.02;

function roomKit() {
    const g = new THREE.Group(); g.name = "CorpRoomKit";
    const d = new THREE.Object3D(); d.name = "Spot_door"; d.position.set(AT.door.x, 0, AT.door.z); g.add(d);
    const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(AT.in.x, 0, AT.in.z); l.rotation.y = AT.in.ry; g.add(l);
    return g;
}
models.corp_roomkit = models.corp_roomkit || roomKit();

const co = () => COMPANIES[CUR.co] || COMPANIES.aba;
const F = "Fredoka, Arial, sans-serif";
function fit(g, text, w, size, weight = 800, font = F) {
    let s = size; g.font = `${weight} ${s}px ${font}`;
    while (g.measureText(text).width > w && s > 10) { s *= 0.94; g.font = `${weight} ${s}px ${font}`; }
    return s;
}
/** A gold star (the agency's mark). */
export function starPath(g, x, y, r, k = 0.45) {
    g.beginPath();
    for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * k : r, a = -Math.PI / 2 + i * Math.PI / 5; g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.closePath();
}
/** A company's drawn mark (golden rule 12: a picture, never an emoji): the agency's star, the insurer's umbrella, the
 *  holding company's building, the paver's cone; any other company a monogram in a ring. */
export function markOf(g, row, x, y, r) {
    const C = row.colors;
    g.save(); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = C.ink; g.lineWidth = r * 0.1;
    if (row.id === "aba") { g.fillStyle = C.brand; starPath(g, x, y, r); g.fill(); g.stroke(); }
    else if (row.id === "nebech") {
        g.fillStyle = C.brand; g.beginPath(); g.arc(x, y + r * 0.1, r * 0.95, Math.PI, 0); for (let i = 3; i >= 0; i--) g.quadraticCurveTo(x - r * 0.95 + (i + 0.5) * r * 0.475, y + r * 0.32, x - r * 0.95 + i * r * 0.475, y + r * 0.1); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(x, y + r * 0.1); g.lineTo(x, y + r * 0.85); g.arc(x + r * 0.16, y + r * 0.85, r * 0.16, Math.PI, 0, true); g.stroke();
    } else if (row.id === "shtark") {
        g.fillStyle = C.brand; g.fillRect(x - r * 0.55, y - r * 0.85, r * 1.1, r * 1.7); g.strokeRect(x - r * 0.55, y - r * 0.85, r * 1.1, r * 1.7);
        g.fillStyle = C.ink; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) g.fillRect(x - r * 0.38 + j * r * 0.48, y - r * 0.68 + i * r * 0.36, r * 0.26, r * 0.2);
    } else if (row.id === "paving") {
        g.fillStyle = C.brand; g.beginPath(); g.moveTo(x, y - r * 0.95); g.lineTo(x + r * 0.62, y + r * 0.7); g.lineTo(x - r * 0.62, y + r * 0.7); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = "#FFFFFF"; g.beginPath(); g.moveTo(x - r * 0.33, y - r * 0.05); g.lineTo(x + r * 0.33, y - r * 0.05); g.lineTo(x + r * 0.42, y + r * 0.22); g.lineTo(x - r * 0.42, y + r * 0.22); g.closePath(); g.fill();
        g.fillStyle = C.ink; g.fillRect(x - r * 0.85, y + r * 0.7, r * 1.7, r * 0.18);
    } else {
        g.fillStyle = C.brand; g.beginPath(); g.arc(x, y, r * 0.9, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = C.ink; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${r}px ${F}`; g.fillText(String(row.short || row.id).charAt(0).toUpperCase(), x, y + r * 0.05);
    }
    g.restore();
}
/** The logo wall's sign: the mark, the name, the tagline. */
export function drawLogo(g, w, h, row) {
    const C = row.colors;
    g.clearRect(0, 0, w, h);
    markOf(g, row, h * 0.42, h * 0.46, h * 0.36);
    g.fillStyle = C.ink; g.textAlign = "left"; g.textBaseline = "middle";
    fit(g, row.short.toUpperCase(), w - h * 0.95, h * 0.42, 900); g.fillText(row.short.toUpperCase(), h * 0.88, h * 0.38);
    const sub = row.kind === "ABA agency" ? "BEHAVIORAL GROUP, LLC" : String(row.name || row.kind).replace(row.short, "").replace(/^[\s,]+/, "").toUpperCase() || String(row.kind).toUpperCase();
    g.fillStyle = C.accent; fit(g, sub, w - h * 0.95, h * 0.17, 700); g.fillText(sub, h * 0.9, h * 0.7);
    g.fillStyle = "#6B7785"; fit(g, row.tagline || "", w - h * 0.95, h * 0.11, 600); g.fillText(row.tagline || "", h * 0.9, h * 0.89);
}
const DAYS = ["MON", "TUE", "WED", "THU", "FRI"];
/** THE CASE BOARD: families down the side, the week across, a magnet per visit (her name in gold where it's hers).
 *  st = { rows: [{ fam, kid, slots: [tech | "" ×5], hers }], mark: "fit" | "ok" | "push" | "" } */
export function drawBoard(g, w, h, st) {
    g.fillStyle = "#FBFCFD"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#90A4AE"; g.lineWidth = h * 0.02; g.strokeRect(0, 0, w, h);
    g.fillStyle = "#1E3A5F"; g.textAlign = "left"; g.textBaseline = "middle"; g.font = `900 ${h * 0.075}px ${F}`;
    g.fillText((st && st.title) || "CASE BOARD", w * 0.035, h * 0.075);
    g.fillStyle = "#D32F2F"; g.font = `700 ${h * 0.045}px ${F}`; g.textAlign = "right"; g.fillText((st && st.note) || "DO NOT MOVE MAGNETS (MORDY)", w * 0.965, h * 0.075);
    const rows = (st && st.rows) || [], x0 = w * 0.28, cw = (w * 0.965 - x0) / 5, y0 = h * 0.16, rh = Math.min(h * 0.12, (h * 0.95 - y0) / Math.max(1, rows.length + 1));
    g.textAlign = "center"; g.fillStyle = "#546E7A"; g.font = `800 ${rh * 0.42}px ${F}`;
    DAYS.forEach((d, i) => g.fillText(d, x0 + cw * (i + 0.5), y0 + rh * 0.5));
    g.strokeStyle = "#CFD8DC"; g.lineWidth = h * 0.005;
    rows.forEach((r, k) => {
        const y = y0 + rh * (k + 1);
        g.beginPath(); g.moveTo(w * 0.035, y); g.lineTo(w * 0.965, y); g.stroke();
        g.textAlign = "left"; g.fillStyle = r.hers ? "#B8860B" : "#263238"; g.font = `${r.hers ? 900 : 700} ${rh * 0.4}px ${F}`;
        g.fillText(r.fam, w * 0.04, y + rh * 0.5);
        r.slots.forEach((t, i) => {
            if (!t) return;
            const cx = x0 + cw * (i + 0.5), cy = y + rh * 0.5, mine = t === "LULU";
            g.fillStyle = mine ? "#F2B705" : ["#4FC3F7", "#81C784", "#FFB74D", "#BA68C8", "#F06292"][(t.charCodeAt(0) + i) % 5];
            const bw = cw * 0.86, bh = rh * 0.7;
            g.beginPath(); g.roundRect ? g.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, bh * 0.3) : g.rect(cx - bw / 2, cy - bh / 2, bw, bh); g.fill();
            g.fillStyle = mine ? "#1E3A5F" : "#FFFFFF"; g.textAlign = "center"; fit(g, t, bw * 0.9, rh * 0.36, 800); g.fillText(t, cx, cy + rh * 0.02);
        });
    });
    if (st && st.mark) {
        const ok = st.mark === "fit", col = ok ? "#2E7D32" : st.mark === "ok" ? "#F9A825" : "#C62828";
        g.save(); g.translate(w * 0.86, h * 0.86); g.rotate(-0.18); g.strokeStyle = col; g.lineWidth = h * 0.014; g.globalAlpha = 0.85;
        g.strokeRect(-w * 0.1, -h * 0.05, w * 0.2, h * 0.1); g.fillStyle = col; g.textAlign = "center"; g.font = `900 ${h * 0.06}px ${F}`;
        g.fillText(ok ? "TUESDAY ✓" : st.mark === "ok" ? "IT WORKS" : "NEXT WEEK", 0, h * 0.004); g.restore();
    }
}
/** Her monitor at the front desk: the boss's day as a calendar (`cal` = the picks she's made this shift). */
export function drawCal(g, w, h, cal) {
    g.fillStyle = "#102030"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#F5F7FA"; g.fillRect(w * 0.03, h * 0.05, w * 0.94, h * 0.9);
    g.fillStyle = "#1E3A5F"; g.fillRect(w * 0.03, h * 0.05, w * 0.94, h * 0.16);
    g.fillStyle = "#FFFFFF"; g.textAlign = "left"; g.textBaseline = "middle"; g.font = `800 ${h * 0.09}px ${F}`; g.fillText(`${String(co().boss || "THE BOSS").toUpperCase()} · TODAY`, w * 0.06, h * 0.13);
    const slots = [["9", ""], ["10", ""], ["11", "INSURANCE / DENTIST / LUNCH ?!"], ["12", ""], ["2", "TBD"], ["3", ""], ["4", ""]];
    const c = cal || {};
    if (c.fix) { slots[2][1] = "INSURANCE"; slots[3][1] = "LUNCH"; slots[5][1] = "DENTIST"; }
    if (c.two) slots[4][1] = "MR. WEISS w/ MORDY";
    if (c.wed) slots[0][1] = "ROSEN → WEDNESDAY ✓";
    if (c.fax) slots[1][1] = "22-B FAXED ✓";
    const y0 = h * 0.25, rh = h * 0.1;
    slots.forEach(([t, what], k) => {
        const y = y0 + rh * k;
        g.fillStyle = k % 2 ? "#E8EEF4" : "#F5F7FA"; g.fillRect(w * 0.03, y, w * 0.94, rh);
        g.fillStyle = "#78909C"; g.font = `700 ${rh * 0.5}px ${F}`; g.fillText(t, w * 0.06, y + rh * 0.5);
        if (what) { const bad = /\?!/.test(what), ok = /✓/.test(what); g.fillStyle = bad ? "#FFCDD2" : ok ? "#C8E6C9" : "#BBDEFB"; g.fillRect(w * 0.17, y + rh * 0.1, w * 0.77, rh * 0.8); g.fillStyle = bad ? "#B71C1C" : "#1E3A5F"; fit(g, what, w * 0.72, rh * 0.5, 800); g.fillText(what, w * 0.2, y + rh * 0.52); }
    });
}
/** A plain monitor: a spreadsheet (the biller), a calendar grid (the scheduler), a plan (the supervisor). */
function drawScreen(g, w, h, kind) {
    g.fillStyle = "#0E1A26"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#EEF3F7"; g.fillRect(w * 0.04, h * 0.06, w * 0.92, h * 0.88);
    g.fillStyle = kind === "sheet" ? "#2E7D32" : kind === "plan" ? "#5E35B1" : "#1565C0"; g.fillRect(w * 0.04, h * 0.06, w * 0.92, h * 0.12);
    g.strokeStyle = "#B0BEC5"; g.lineWidth = Math.max(1, h * 0.01);
    if (kind === "sheet") { for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(w * 0.04, h * (0.18 + i * 0.11)); g.lineTo(w * 0.96, h * (0.18 + i * 0.11)); g.stroke(); } for (let j = 1; j < 4; j++) { g.beginPath(); g.moveTo(w * (0.04 + j * 0.23), h * 0.18); g.lineTo(w * (0.04 + j * 0.23), h * 0.94); g.stroke(); } g.fillStyle = "#E53935"; g.fillRect(w * 0.5, h * 0.52, w * 0.2, h * 0.09); }
    else if (kind === "plan") { g.fillStyle = "#90A4AE"; for (let i = 0; i < 7; i++) g.fillRect(w * 0.1, h * (0.26 + i * 0.09), w * (0.4 + ((i * 37) % 40) / 100), h * 0.035); g.fillStyle = "#F2B705"; starPath(g, w * 0.82, h * 0.32, h * 0.08); g.fill(); }
    else { for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i * 3 + j) % 4 ? "#BBDEFB" : "#FFE082"; g.fillRect(w * (0.08 + i * 0.175), h * (0.24 + j * 0.17), w * 0.15, h * 0.13); } }
}
/** The window over the rooftops (2nd floor, a Midwood afternoon). */
function drawWindow(g, w, h) {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#8EC5E8"); sky.addColorStop(1, "#DCEEF8");
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const roofs = [[0, 0.62, 0.22, "#A1887F"], [0.2, 0.55, 0.18, "#8D6E63"], [0.36, 0.68, 0.2, "#BCAAA4"], [0.55, 0.5, 0.16, "#795548"], [0.7, 0.6, 0.3, "#A1887F"]];
    for (const [x, y, bw, c] of roofs) { g.fillStyle = c; g.fillRect(w * x, h * y, w * bw, h * (1 - y)); g.fillStyle = "#FFF3C4"; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) g.fillRect(w * (x + 0.03 + i * bw * 0.3), h * (y + 0.08 + j * 0.12), w * 0.03, h * 0.05); }
    g.fillStyle = "#546E7A"; g.fillRect(w * 0.6, h * 0.38, w * 0.012, h * 0.14); g.fillRect(w * 0.585, h * 0.37, w * 0.05, h * 0.012);       // a water tower's legs + its tank
    g.fillStyle = "#6D4C41"; g.beginPath(); g.ellipse(w * 0.607, h * 0.33, w * 0.04, h * 0.05, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#ECEFF1"; g.lineWidth = w * 0.03; g.strokeRect(0, 0, w, h); g.lineWidth = w * 0.015; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
}
/** The meeting room's screen: the books (a bar per day, the arrow) or a title card. */
export function drawDeck(g, w, h, st) {
    g.fillStyle = "#0E1A26"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#FFFFFF"; g.fillRect(w * 0.03, h * 0.05, w * 0.94, h * 0.9);
    const row = co();
    if (!st || !st.series) {
        g.fillStyle = row.colors.brand; starPath(g, w * 0.5, h * 0.4, h * 0.2); g.fill();
        g.fillStyle = row.colors.ink; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, (st && st.title) || "TUESDAY MEETING (THURSDAY)", w * 0.85, h * 0.1, 900); g.fillText((st && st.title) || "TUESDAY MEETING (THURSDAY)", w * 0.5, h * 0.76);
        return;
    }
    const s = st.series, max = Math.max(1, ...s.map(b => b.income)), x0 = w * 0.1, x1 = w * 0.9, y0 = h * 0.85, y1 = h * 0.22, bw = (x1 - x0) / s.length;
    g.fillStyle = row.colors.ink; g.textAlign = "left"; g.textBaseline = "middle"; g.font = `900 ${h * 0.08}px ${F}`; g.fillText(st.title || "THE NUMBERS", w * 0.06, h * 0.12);
    s.forEach((b, i) => { const hh = (y0 - y1) * b.income / max; g.fillStyle = b.profit >= 0 ? "#43A047" : "#E53935"; g.fillRect(x0 + bw * i + bw * 0.15, y0 - hh, bw * 0.7, hh); });
    if (st.arrow) { g.strokeStyle = "#F2B705"; g.lineWidth = h * 0.03; g.beginPath(); g.moveTo(x0, y0 - (y0 - y1) * 0.2); g.lineTo(x1 - w * 0.04, y1); g.stroke(); g.fillStyle = "#F2B705"; g.beginPath(); g.moveTo(x1, y1 - h * 0.04); g.lineTo(x1 - w * 0.07, y1 - h * 0.02); g.lineTo(x1 - w * 0.03, y1 + h * 0.06); g.fill(); }
}

function build(rt) {
    const row = co(), C = row.colors;
    rt.data.co = row.id;
    const mats = new Map();
    const M = c => mats.get(c) || (mats.set(c, rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }))), mats.get(c));
    const groups = new Map(); let grp = "shell";
    const box = (c, x0, x1, y0, y1, z0, z1) => {
        const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0))), typeof c === "string" ? M(c) : c);
        m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); rt.add(m);
        if (typeof c === "string") { if (!groups.has(grp)) groups.set(grp, []); groups.get(grp).push(m); }
        return m;
    };
    const cyl = (c, r0, r1, h, x, y, z, seg = 12) => { const m = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(r0, r1, h, seg)), M(c)); m.position.set(x, y, z); rt.add(m); return m; };
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.35, z1: D / 2 - 0.4 };
    rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    const WALLC = C.wall || "#EAF1F7", BASE = "#90A4AE", WOOD = "#C9A27A", WOOD_D = "#8D6E4B", DESK = "#E8E2D6", DARK = "#2B3640";

    // ── the shell: carpet tiles, the walls, the baseboard, the ceiling with its light panels ──
    const carpet = canvasPlane(rt.set, 2, 2, (g, w) => { const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? "#5C6B7A" : "#566574"; g.fillRect(i * s, j * s, s, s); g.strokeStyle = "rgba(20,30,40,0.18)"; g.lineWidth = 2; g.strokeRect(i * s, j * s, s, s); for (let k = 0; k < 18; k++) { g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(i * s + ((k * 37) % s), j * s + ((k * 61) % s), 3, 3); } } }, { px: 128 });
    const ct = carpet.mesh.material.map; ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(W / 2, D / 2);
    box(rt.own(new THREE.MeshStandardMaterial({ color: "#ffffff", map: ct, roughness: 0.95 })), -W / 2, W / 2, -0.06, 0, -D / 2, D / 2);
    box(WALLC, -W / 2, W / 2, 0, WALL, D / 2, D / 2 + 0.14);
    box(WALLC, -W / 2 - 0.14, -W / 2, 0, WALL, -D / 2, D / 2);
    box(WALLC, W / 2, W / 2 + 0.14, 0, WALL, -D / 2, D / 2);
    box(WALLC, -W / 2, AT.door.x - 0.8, 0, WALL, -D / 2 - 0.14, -D / 2);
    box(WALLC, AT.door.x + 0.8, W / 2, 0, WALL, -D / 2 - 0.14, -D / 2);
    box(WALLC, AT.door.x - 0.8, AT.door.x + 0.8, 2.35, WALL, -D / 2 - 0.14, -D / 2);
    for (const [x0, x1, z0, z1] of [[-W / 2, W / 2, D / 2 - 0.03, D / 2], [-W / 2, -W / 2 + 0.03, -D / 2, D / 2], [W / 2 - 0.03, W / 2, -D / 2, D / 2]]) box(BASE, x0, x1, 0, 0.12, z0, z1);
    // (the door from the stairs: a frame, a frosted panel left ajar, the brass plate)
    box(DARK, AT.door.x - 0.86, AT.door.x - 0.8, 0, 2.38, -D / 2 - 0.16, -D / 2 + 0.02); box(DARK, AT.door.x + 0.8, AT.door.x + 0.86, 0, 2.38, -D / 2 - 0.16, -D / 2 + 0.02); box(DARK, AT.door.x - 0.86, AT.door.x + 0.86, 2.32, 2.4, -D / 2 - 0.16, -D / 2 + 0.02);
    col("back", -W, W, D / 2 - 0.2, D / 2 + 1);
    col("f1", -W, AT.door.x - 0.8, -D / 2 - 1, -D / 2 + 0.12); col("f2", AT.door.x + 0.8, W, -D / 2 - 1, -D / 2 + 0.12);
    const ceil = canvasPlane(rt.set, 2, 2, (g, w) => { g.fillStyle = "#F2F4F5"; g.fillRect(0, 0, w, w); g.strokeStyle = "#D5DADD"; g.lineWidth = w * 0.03; g.strokeRect(0, 0, w, w); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, w); g.moveTo(0, w / 2); g.lineTo(w, w / 2); g.stroke(); }, { px: 128 });
    const cet = ceil.mesh.material.map; cet.wrapS = cet.wrapT = THREE.RepeatWrapping; cet.repeat.set(W / 2, D / 2);
    const cm = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(W + 0.3, D + 0.3)), ceil.mesh.material); cm.rotation.x = Math.PI / 2; cm.position.y = WALL; rt.add(cm);
    const panelM = rt.own(new THREE.MeshBasicMaterial({ color: "#FFFDF2" }));
    for (const x of [-4.2, 0, 4.2]) for (const z of [-4.2, -0.3, 4.2]) { const p = new THREE.Mesh(rt.own(new THREE.BoxGeometry(1.1, 0.03, 0.55)), panelM); p.position.set(x, WALL - 0.02, z); rt.add(p); }
    // the windows (2nd floor: rooftops, a water tower) down both sides
    const win = canvasPlane(rt.set, 1.7, 1.5, (g, w, h) => drawWindow(g, w, h), { px: 256 });
    for (const [x, z, ry] of [[-W / 2 + 0.03, -0.6, Math.PI / 2], [-W / 2 + 0.03, 4.4, Math.PI / 2], [W / 2 - 0.03, -4.4, -Math.PI / 2], [W / 2 - 0.03, 4.4, -Math.PI / 2]]) {
        const m = win.mesh.clone(); m.position.set(x, 1.75, z); m.rotation.y = ry; rt.add(m);
    }
    grp = "sills";
    for (const z of [-0.6, 4.4]) box("#ECEFF1", -W / 2, -W / 2 + 0.12, 0.96, 1.0, z - 0.9, z + 0.9);
    for (const z of [-4.4, 4.4]) box("#ECEFF1", W / 2 - 0.12, W / 2, 0.96, 1.0, z - 0.9, z + 0.9);

    // ── the lobby: the reception counter (a face in the company's colour, a stone top), two seats behind it ──
    grp = "counter";
    const K = AT.counter;
    box(C.ink, K.x0, K.x1, 0, 1.02, K.z - 0.12, K.z + 0.12);                 // the face
    box("#ECE7DD", K.x0 - 0.05, K.x1 + 0.05, 1.02, 1.07, K.z - 0.2, K.z + 0.2);  // the top
    box(DESK, K.x0, K.x1, 0.72, 0.76, K.z + 0.12, K.z + 0.85);                // the work surface behind
    box(DESK, K.x1 - 0.06, K.x1, 0, 0.72, K.z + 0.12, K.z + 0.85);
    box(DESK, K.x0, K.x0 + 0.06, 0, 0.72, K.z + 0.12, K.z + 0.85);
    box(C.brand, K.x0 + 0.1, K.x1 - 0.1, 0.62, 0.68, K.z - 0.13, K.z - 0.12);   // a stripe in the brand's colour
    col("counter", K.x0 - 0.1, K.x1 + 0.1, K.z - 0.25, K.z + 0.9);
    // her monitor (the calendar) + the receptionist's (a spreadsheet), phones, the lollipop jar, the sign-in sheet
    const calS = canvasPlane(rt.set, 0.62, 0.38, (g, w, h) => drawCal(g, w, h, rt.data.cal), { px: 512 });
    calS.mesh.position.set(AT.deskHer.x, 1.08, K.z + 0.5); rt.add(calS.mesh); rt.data.calScreen = calS;
    const scr = canvasPlane(rt.set, 0.55, 0.34, (g, w, h) => drawScreen(g, w, h, "sheet"), { px: 256 });
    scr.mesh.position.set(AT.recep.x, 1.06, K.z + 0.5); rt.add(scr.mesh);
    grp = "monitors";
    for (const x of [AT.deskHer.x, AT.recep.x]) { box(DARK, x - 0.33, x + 0.33, 0.87, 1.3, K.z + 0.53, K.z + 0.56); box(DARK, x - 0.03, x + 0.03, 0.76, 0.9, K.z + 0.55, K.z + 0.6); box(DARK, x - 0.14, x + 0.14, 0.76, 0.78, K.z + 0.5, K.z + 0.66); }
    const phone = (x, z, ry = 0) => { const g = new THREE.Group(); const b = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.2, 0.06, 0.16)), M(DARK)); b.position.y = 0.03; g.add(b); const hs = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.05, 0.04, 0.2)), M("#37474F")); hs.position.set(-0.06, 0.08, 0); g.add(hs); const btn = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.07, 0.01, 0.08)), M("#90A4AE")); btn.position.set(0.05, 0.065, 0); g.add(btn); bakeGroup(rt, g); g.position.set(x, 0.76, z); g.rotation.y = ry; rt.add(g); return g; };
    rt.data.herPhone = phone(AT.deskHer.x + 0.45, K.z + 0.35);
    phone(AT.recep.x - 0.45, K.z + 0.35);
    { const jar = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 14)), rt.own(new THREE.MeshStandardMaterial({ color: "#E3F2FD", transparent: true, opacity: 0.45, roughness: 0.1 }))); jar.position.set(K.x0 + 0.45, 1.17, K.z); rt.add(jar);
      const pops = ["#E53935", "#FDD835", "#43A047", "#1E88E5", "#8E24AA", "#FB8C00"];
      pops.forEach((c, i) => { const s = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.03, 8, 6)), M(c)); s.position.set(K.x0 + 0.45 + Math.cos(i * 1.1) * 0.05, 1.12 + (i % 3) * 0.035, K.z + Math.sin(i * 1.1) * 0.05); rt.add(s);
          const st = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.005, 0.005, 0.16, 4)), M("#FAFAFA")); st.position.set(s.position.x, s.position.y + 0.1, s.position.z); st.rotation.z = (i - 2.5) * 0.12; rt.add(st); }); }
    const sheet = canvasPlane(rt.set, 0.32, 0.22, (g, w, h) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h); g.fillStyle = "#1E3A5F"; g.font = `800 ${h * 0.14}px ${F}`; g.textAlign = "center"; g.fillText("PLEASE SIGN IN", w / 2, h * 0.17); g.strokeStyle = "#B0BEC5"; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(w * 0.08, h * (0.35 + i * 0.13)); g.lineTo(w * 0.92, h * (0.35 + i * 0.13)); g.stroke(); } g.fillStyle = "#3949AB"; g.font = `italic 700 ${h * 0.1}px Georgia, serif`; g.textAlign = "left"; g.fillText("M. Weiss", w * 0.1, h * 0.32); g.fillText("Rosen?", w * 0.1, h * 0.45); }, { px: 256 });
    sheet.mesh.rotation.x = -Math.PI / 2; sheet.mesh.rotation.z = 0.1; sheet.mesh.position.set(K.x0 + 1.4, 1.075, K.z - 0.02); rt.add(sheet.mesh);
    // the logo wall behind the counter (its gap on the right walks into the floor)
    grp = "logowall";
    box(WALLC, 0.3, 5.5, 0, 2.6, AT.logo.z - 0.06, AT.logo.z + 0.06);
    box(C.ink, 0.3, 5.5, 2.6, 2.66, AT.logo.z - 0.08, AT.logo.z + 0.08);
    col("logowall", 0.3, 5.5, AT.logo.z - 0.12, AT.logo.z + 0.12);
    const logo = canvasPlane(rt.set, AT.logo.w, 1.0, (g, w, h) => drawLogo(g, w, h, row), { px: 1024 });
    logo.mesh.material.transparent = true; logo.mesh.position.set(AT.logo.x, 2.0, AT.logo.z - 0.075); logo.mesh.rotation.y = Math.PI; rt.add(logo.mesh);
    rt.data.logo = logo;
    // the waiting chairs, a low table with magazines, a plant, the water cooler
    grp = "wait";
    for (const s of AT.wait) { box("#3A86C8", s.x - 0.25, s.x + 0.25, 0.4, 0.48, s.z - 0.25, s.z + 0.25); box("#3A86C8", s.x - 0.3, s.x - 0.24, 0.48, 1.0, s.z - 0.25, s.z + 0.25); for (const dz of [-0.2, 0.2]) box(DARK, s.x - 0.2, s.x + 0.2, 0, 0.4, s.z + dz - 0.02, s.z + dz + 0.02); }
    box(WOOD, -5.5, -4.9, 0.38, 0.42, -5.0, -3.9); for (const [x, z] of [[-5.45, -4.95], [-4.95, -4.95], [-5.45, -3.95], [-4.95, -3.95]]) box(WOOD_D, x - 0.02, x + 0.02, 0, 0.38, z - 0.02, z + 0.02);
    box("#E57373", -5.4, -5.1, 0.42, 0.44, -4.8, -4.5); box("#64B5F6", -5.3, -5.0, 0.44, 0.46, -4.4, -4.1);
    col("wait", -7, -4.85, -5.75, -3.4);
    grp = "plants";
    const plant = (x, z, s = 1) => { box("#D7CCC8", x - 0.2 * s, x + 0.2 * s, 0, 0.42 * s, z - 0.2 * s, z + 0.2 * s); const pg = new THREE.Group(); for (let i = 0; i < 7; i++) { const a = i * 0.9, l = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.2 * s, 8, 6)), M(i % 2 ? "#43A047" : "#2E7D32")); l.scale.set(1, 1.6, 0.6); l.position.set(x + Math.cos(a) * 0.15 * s, (0.62 + (i % 3) * 0.2) * s, z + Math.sin(a) * 0.15 * s); l.rotation.set(0.3 * Math.cos(a), a, 0.3 * Math.sin(a)); pg.add(l); } bakeGroup(rt, pg); rt.add(pg); col("plant" + x, x - 0.3 * s, x + 0.3 * s, z - 0.3 * s, z + 0.3 * s); };
    plant(-6.4, -2.65); plant(6.45, -5.8); plant(6.45, 2.85, 0.9);
    grp = "cooler";
    box("#ECEFF1", 6.15, 6.6, 0, 1.0, -4.0, -3.55); cyl("#90CAF9", 0.17, 0.17, 0.42, 6.38, 1.22, -3.78);
    col("cooler", 6.05, 7, -4.1, -3.45);

    // ── the floor: desks (a top, a modesty panel, a monitor, a phone), office chairs ──
    grp = "desks";
    const desk = (x, z, kind) => {
        box(DESK, x - 0.75, x + 0.75, 0.72, 0.76, z - 0.95, z - 0.25);
        box(DESK, x - 0.75, x - 0.7, 0, 0.72, z - 0.95, z - 0.25); box(DESK, x + 0.7, x + 0.75, 0, 0.72, z - 0.95, z - 0.25);
        box("#CFC8BA", x - 0.7, x + 0.7, 0.2, 0.72, z - 0.93, z - 0.9);
        box(DARK, x - 0.3, x + 0.3, 0.88, 1.24, z - 0.72, z - 0.69); box(DARK, x - 0.03, x + 0.03, 0.76, 0.9, z - 0.71, z - 0.66);
        const s = canvasPlane(rt.set, 0.54, 0.32, (g, w, h) => drawScreen(g, w, h, kind), { px: 256 }); s.mesh.position.set(x, 1.06, z - 0.66); rt.add(s.mesh);
        phone(x + 0.5, z - 0.5);
        col("desk" + x, x - 0.8, x + 0.8, z - 1.0, z - 0.2);
    };
    desk(AT.desk1.x, AT.desk1.z, "cal"); desk(AT.desk2.x, AT.desk2.z, "sheet"); desk(AT.desk3.x, AT.desk3.z, "plan");
    // (a cubicle divider between the two left desks, the scheduler's family photos, the biller's mug tree)
    box("#B0BEC5", -3.32, -3.28, 0, 1.25, -1.0, 0.1);
    grp = "chairs";
    const chair = (x, z, ry, c = DARK) => {
        const g = new THREE.Group();
        const seat = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.48, 0.08, 0.46)), M(c)); seat.position.y = 0.46; g.add(seat);
        const back = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.46, 0.55, 0.06)), M(c)); back.position.set(0, 0.8, 0.22); g.add(back);
        const post = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.03, 0.03, 0.38, 6)), M("#607D8B")); post.position.y = 0.23; g.add(post);
        for (let i = 0; i < 5; i++) { const leg = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.04, 0.03, 0.28)), M("#607D8B")); const a = i * Math.PI * 2 / 5; leg.position.set(Math.sin(a) * 0.13, 0.04, Math.cos(a) * 0.13); leg.rotation.y = a; g.add(leg); }
        bakeGroup(rt, g);
        g.position.set(x, 0, z); g.rotation.y = ry + Math.PI; rt.add(g); return g;
    };
    for (const k of ["recep", "deskHer", "desk1", "desk2", "desk3"]) chair(AT[k].x, AT[k].z + 0.05, AT[k].ry);
    // the printer (it is jammed; it has always been jammed)
    grp = "printer";
    box("#ECEFF1", 4.45, 5.1, 0, 0.95, 1.05, 1.65); box("#B0BEC5", 4.5, 5.05, 0.95, 1.05, 1.1, 1.6); box("#E53935", 4.98, 5.03, 0.85, 0.9, 1.06, 1.1);
    col("printer", 4.35, 5.2, 0.95, 1.75);

    // ── THE CASE BOARD (the right wall) ──
    const board = canvasPlane(rt.set, 3.2, 1.75, (g, w, h) => drawBoard(g, w, h, rt.data.board), { px: 1024 });
    board.mesh.position.set(W / 2 - 0.05, 1.7, AT.board.z); board.mesh.rotation.y = -Math.PI / 2; rt.add(board.mesh);
    grp = "boardframe";
    box("#90A4AE", W / 2 - 0.08, W / 2 - 0.02, 0.78, 0.84, AT.board.z - 1.6, AT.board.z + 1.6);       // the marker tray
    rt.data.boardScreen = board;

    // ── the glass rooms at the back ──
    const glassM = rt.own(new THREE.MeshStandardMaterial({ color: "#CFE8F5", transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, depthWrite: false }));
    const glass = rt.data.glass = [];
    const pane = (x0, x1, z0, z1) => { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(Math.max(0.03, x1 - x0), WALL - 0.1, Math.max(0.03, z1 - z0))), glassM); m.position.set((x0 + x1) / 2, (WALL - 0.1) / 2, (z0 + z1) / 2); rt.add(m); glass.push(m); };
    // (the frames: light aluminium, thin, each its own mesh — the room's camera fades whichever stands between it and her)
    const AL = M("#B8C4CC"), GZ = 2.3;
    const bar = (x0, x1, y0, y1, z0, z1) => glass.push(box(AL, x0, x1, y0, y1, z0, z1));
    // the meeting room: front glass with its door gap, the side glass on the corridor
    pane(-W / 2, -2.25, GZ - 0.02, GZ + 0.02); pane(-1.25, -0.9, GZ - 0.02, GZ + 0.02); pane(-0.92, -0.88, GZ, D / 2);
    pane(0.9, 1.25, GZ - 0.02, GZ + 0.02); pane(2.25, W / 2, GZ - 0.02, GZ + 0.02); pane(0.88, 0.92, GZ, D / 2);
    for (const x of [-4.6, -2.25, -1.25, -0.9, 0.9, 1.25, 2.25, 4.6]) bar(x - 0.022, x + 0.022, 0, WALL, GZ - 0.03, GZ + 0.03);
    for (const z of [4.4]) { bar(-0.92, -0.88, 0, WALL, z - 0.022, z + 0.022); bar(0.88, 0.92, 0, WALL, z - 0.022, z + 0.022); }
    bar(-2.25, -1.25, 2.36, 2.41, GZ - 0.03, GZ + 0.03); bar(1.25, 2.25, 2.36, 2.41, GZ - 0.03, GZ + 0.03);       // (over the two doorways)
    bar(-W / 2, -0.88, 0, 0.06, GZ - 0.03, GZ + 0.03); bar(0.88, W / 2, 0, 0.06, GZ - 0.03, GZ + 0.03);         // (the sill on the carpet)
    // (a frosted band at eye height, the company's stripe: glass you can see is glass)
    const band = rt.own(new THREE.MeshStandardMaterial({ color: C.brand, transparent: true, opacity: 0.55, roughness: 0.4, depthWrite: false }));
    for (const [x0, x1] of [[-W / 2, -2.25], [-1.25, -0.9], [0.9, 1.25], [2.25, W / 2]]) { const b = new THREE.Mesh(rt.own(new THREE.BoxGeometry(x1 - x0, 0.1, 0.05)), band); b.position.set((x0 + x1) / 2, 1.35, GZ); rt.add(b); glass.push(b); }
    col("gm1", -W, -2.25, GZ - 0.08, GZ + 0.08); col("gm2", -1.25, -0.88, GZ - 0.08, GZ + 0.08); col("gm3", -0.96, -0.84, GZ, D);
    col("gc1", 0.88, 1.25, GZ - 0.08, GZ + 0.08); col("gc2", 2.25, W, GZ - 0.08, GZ + 0.08); col("gc3", 0.84, 0.96, GZ, D);

    // the meeting room: the long table, seven chairs, the screen on the back wall
    grp = "table";
    const T = AT.table;
    box(WOOD, T.x - T.w / 2, T.x + T.w / 2, 0.72, 0.78, T.z - T.d / 2, T.z + T.d / 2);
    box(WOOD_D, T.x - 0.2, T.x + 0.2, 0, 0.72, T.z - 0.35, T.z + 0.35); box(WOOD_D, T.x - T.w / 2 + 0.3, T.x - T.w / 2 + 0.7, 0, 0.72, T.z - 0.3, T.z + 0.3); box(WOOD_D, T.x + T.w / 2 - 0.7, T.x + T.w / 2 - 0.3, 0, 0.72, T.z - 0.3, T.z + 0.3);
    col("table", T.x - T.w / 2, T.x + T.w / 2, T.z - T.d / 2, T.z + T.d / 2);
    grp = "chairs";
    for (const k of ["meet", "meetHead", "meetHer", "lunch1", "lunch2", "lunch3", "meetVisitor"]) chair(AT[k].x, AT[k].z + (AT[k].ry === 0 ? -0.05 : AT[k].ry === Math.PI ? 0.05 : 0), AT[k].ry, "#455A64");
    const deck = canvasPlane(rt.set, 2.5, 1.4, (g, w, h) => drawDeck(g, w, h, rt.data.deck), { px: 768 });
    deck.mesh.position.set(T.x, 1.85, D / 2 - 0.04); deck.mesh.rotation.y = Math.PI; rt.add(deck.mesh);
    rt.data.deckScreen = deck;
    // (a tray of bagels on the table: the staff meeting is about bagels)
    { const tray = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.5, 0.03, 0.34)), M("#B0BEC5")); tray.position.set(T.x + 0.6, 0.795, T.z); rt.add(tray);
      for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.05, 0.024, 6, 12)), M("#D4A055")); b.rotation.x = Math.PI / 2; b.position.set(T.x + 0.45 + (i % 3) * 0.13, 0.83, T.z - 0.07 + Math.floor(i / 3) * 0.14); rt.add(b); }
      rt.data.bagels = tray; }

    // the corner office: the big desk, the big chair, two visitor chairs, the nameplate, THE FILE, a shelf of binders
    grp = "bossdesk";
    const B = AT.bossDesk;
    box(WOOD_D, B.x - 1.0, B.x + 1.0, 0.74, 0.8, B.z - 0.42, B.z + 0.42);
    box(WOOD_D, B.x - 1.0, B.x - 0.6, 0, 0.74, B.z - 0.42, B.z + 0.42); box(WOOD_D, B.x + 0.6, B.x + 1.0, 0, 0.74, B.z - 0.42, B.z + 0.42);
    box(WOOD_D, B.x - 0.6, B.x + 0.6, 0.3, 0.74, B.z - 0.42, B.z - 0.38);
    col("bossdesk", B.x - 1.05, B.x + 1.05, B.z - 0.47, B.z + 0.47);
    box("#1B1B1B", B.x - 0.36, B.x + 0.36, 0.48, 0.58, AT.corner.z - 0.28, AT.corner.z + 0.28);     // the big chair: leather, tall
    box("#1B1B1B", B.x - 0.36, B.x + 0.36, 0.58, 1.45, AT.corner.z + 0.22, AT.corner.z + 0.32);
    box("#607D8B", B.x - 0.04, B.x + 0.04, 0, 0.48, AT.corner.z - 0.04, AT.corner.z + 0.04);
    grp = "chairs";
    chair(AT.cornerHer.x, AT.cornerHer.z - 0.05, 0, "#795548"); chair(AT.cornerVisitor.x, AT.cornerVisitor.z - 0.05, 0, "#795548");
    const plate = canvasPlane(rt.set, 0.42, 0.1, (g, w, h) => { g.fillStyle = "#C9A227"; g.fillRect(0, 0, w, h); g.fillStyle = "#2B1D0E"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, rt.data.plate || row.boss.toUpperCase(), w * 0.9, h * 0.55, 900, "Georgia, serif"); g.fillText(rt.data.plate || row.boss.toUpperCase(), w / 2, h * 0.55); }, { px: 256 });
    plate.mesh.position.set(B.x - 0.5, 0.86, B.z - 0.43); plate.mesh.rotation.x = -0.4; rt.add(plate.mesh); rt.data.plateSign = plate;
    { const file = new THREE.Group(); const f1 = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.34, 0.025, 0.26)), M("#E8C872")); f1.position.y = 0.0125; file.add(f1);
      const tab = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.1, 0.026, 0.04)), M("#E8C872")); tab.position.set(-0.08, 0.0125, -0.14); file.add(tab);
      const st = canvasPlane(rt.set, 0.2, 0.06, (g, w, h) => { g.fillStyle = "rgba(0,0,0,0)"; g.clearRect(0, 0, w, h); g.strokeStyle = "#C62828"; g.lineWidth = h * 0.1; g.strokeRect(2, 2, w - 4, h - 4); g.fillStyle = "#C62828"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${h * 0.6}px ${F}`; g.fillText("PRIVATE", w / 2, h * 0.55); }, { px: 128 });
      st.mesh.material.transparent = true; st.mesh.rotation.x = -Math.PI / 2; st.mesh.position.set(0.02, 0.027, 0.02); file.add(st.mesh);
      file.position.set(B.x + 0.25, 0.8, B.z - 0.1); file.rotation.y = 0.2; rt.add(file); rt.data.file = file; }
    { const lamp = cyl("#2E7D32", 0.09, 0.12, 0.12, B.x + 0.75, 0.86, B.z + 0.15); lamp.rotation.z = 1.2; cyl("#C9A227", 0.01, 0.01, 0.3, B.x + 0.75, 0.94, B.z + 0.2); }
    grp = "shelf";
    box(WOOD_D, 6.5, 6.95, 0, 1.9, 3.2, 4.0);
    ["#C62828", "#1565C0", "#2E7D32", "#F9A825", "#6A1B9A", "#C62828"].forEach((c, i) => box(c, 6.5, 6.55, 0.15 + Math.floor(i / 3) * 0.8, 0.65 + Math.floor(i / 3) * 0.8, 3.3 + (i % 3) * 0.22, 3.48 + (i % 3) * 0.22));
    col("shelf", 6.4, 7, 3.1, 4.1);
    // the kitchenette at the end of the corridor: a counter, the coffee machine, the mugs
    grp = "kitchen";
    box(DESK, -0.85, 0.85, 0, 0.92, 5.9, 6.45); box("#37474F", -0.3, 0.15, 0.92, 1.38, 6.05, 6.4); box("#ECEFF1", 0.35, 0.55, 0.92, 1.02, 6.1, 6.3);
    col("kitchen", -0.9, 0.9, 5.8, 6.5);

    // the posters (the jokes are on the system: the acronyms, the forms)
    const poster = (x, z, ry, title, lines, c) => {
        const p = canvasPlane(rt.set, 0.9, 1.15, (g, w, h) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h); g.fillStyle = c; g.fillRect(0, 0, w, h * 0.22); g.fillStyle = "#FFFFFF"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, title, w * 0.9, h * 0.1, 900); g.fillText(title, w / 2, h * 0.11); g.fillStyle = "#263238"; lines.forEach((t, i) => { fit(g, t, w * 0.86, h * 0.065, 700); g.fillText(t, w / 2, h * (0.34 + i * 0.12)); }); g.fillStyle = c; starPath(g, w * 0.5, h * 0.86, h * 0.07); g.fill(); }, { px: 256 });
        p.mesh.position.set(x, 1.7, z); p.mesh.rotation.y = ry; rt.add(p.mesh);
    };
    poster(-W / 2 + 0.04, -2.2, Math.PI / 2, "TEAMWORK", ["T.E.A.M. =", "Together Everyone", "Achieves More", "(forms)"], C.accent);
    poster(-0.6, -D / 2 + 0.04, 0, "REMINDER", ["Notes within 24 h", "Not 24 days", "— Rivky"], "#C62828");
    poster(-W / 2 + 0.04, 2.1, Math.PI / 2, "OUR VALUES", ["Kindness", "Patience", "Form 22-B"], C.brand);

    // lights
    const l1 = rt.pointLight("lobby", "#FFF6E8", 7, 12); l1.position.set(0, 3.0, -4.2);
    const l2 = rt.pointLight("floor", "#FFFFFF", 7, 12); l2.position.set(0, 3.0, -0.3);
    const l3 = rt.pointLight("meet", "#FFF6E8", 6, 9, 1.6, true); l3.position.set(-4.2, 3.0, 4.3);
    const l4 = rt.pointLight("corner", "#FFF1DA", 6, 9, 1.6, true); l4.position.set(4.4, 3.0, 4.3);
    for (const [name, list] of groups) bakeBoxes(rt, list, name === "shell" || name === "counter" || name === "logowall" || name === "table" || name === "bossdesk");
}

/** The glass rooms' panes + frames off during a talk at the table / the corner desk (the talk camera looked through a
 *  frame) and back after — her room only, nothing else changes. */
export function glassOff(rt, off) { for (const m of (rt && rt.data && rt.data.glass) || []) m.visible = !off; }
/** Hooks the rest of the feature hangs on the room: build(rt) after the room is built, tick(rt, dt) every frame. */
export const HOOKS = { build: [], tick: [] };

export const DEF = defineInterior({
    id: ROOM_ID, name: "the office", short: "the office", emoji: "🏢", get title() { return `${co().id === "aba" ? "⭐" : "🏢"} ${co().short.toUpperCase()}`; }, get tagline() { return co().kind === "ABA agency" ? "an ABA agency · 2nd floor" : co().kind; },
    model: "corp_roomkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3",
    light: "indoor", sky: "#e9eef2", ceil: WALL - 0.15,
    bounds: { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.35, z1: D / 2 - 0.4 },
    cam: { dist: 7.0, height: 4.4 },
    build(rt) {
        rt.data.board = rt.data.board || null; rt.data.cal = rt.data.cal || {};
        build(rt);
        for (const f of HOOKS.build) try { f(rt); } catch (e) { console.error("[corporate] build hook", e); }
    },
    tick(rt, dt) { for (const f of HOOKS.tick) try { f(rt, dt); } catch (e) { console.error("[corporate] tick hook", e); } },
});
