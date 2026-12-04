// features/hotel/lounge.js — 🛎️ THE TKA HOTEL'S LOBBY: the head house inside, on the interiors engine, code-built from
// boxes merged by colour (a handful of draw calls). She walks in from the kerb (+z, the doors) under the white sweeping
// vault: the front desk on her right (Doris, since 1962), the bar on her left (Sid), ahead the SUNKEN LOUNGE — a pit of red
// carpet + red banquettes round white tulip tables — and over its edge the SPLIT-FLAP BOARD (silly destinations that
// really flip, on the shared clock: every player in the lobby reads the same board); past the lounge the great window
// onto the airfield; in the back corners the two red-carpet TUBES to the rooms.
//
// The people are the room's (shared on the world clock online — rt.every / rt.moment): two shidduch dates at the tulip
// tables (the two Cokes, the long silences, the same three questions; a mother two sofas away; the shadchan's buzz), a
// plane-spotter at the window. Sitting = features/usables seats (friends see her sit). Nothing here pays coins; the bar
// takes a coin or two (a coin sink).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, emit } from "../../core/ctx.js";
import { models, findNodes } from "../../models.js";
import { defineInterior, pick, pool, current } from "../interiors/engine.js";
import { canvasPlane, drawLines, tone } from "../interiors/fx.js";
import { Crowd } from "../airport/terminal-crowd.js";
import { buildRoom, roomHots, roomTick, goRoom, wakeUp } from "./room.js";
import { buildPool, poolHots, poolTick, goPool, poolGround } from "./pool.js";
import { NAME, FLAPS, STATUS, FLAP, DESK, BAR, LINES, DATES, SHADCHAN, MOTHER, SHOOT, TOURISTS, CREW } from "./data.js";

const W = 26, ZB = -12, ZF = 10, CEIL = 7.0;
export const DOOR = { x: 0, z: ZF - 0.4 };
export const PIT = { x0: -6, x1: 6, z0: -9.6, z1: -3.4, y: -0.6, stepW: 2.2 };
export const DESKP = { x: 8.6, z: 4.2 };
export const BARP = { x: -8.8, z: 3.2 };
export const BOARD = { x: 0, y: 3.9, z: -2.7, w: 6.6, h: 2.5 };
export const LIFT_IN = { x: -12.5, z: -5.2 };      // (the lift up to the rooftop pool, on the left wall)
export const TUBES = [{ x: -10.6, z: -8.6 }, { x: 10.6, z: -8.6 }];
const TABLES = [{ x: -3.4, z: -6.6 }, { x: 3.4, z: -6.6 }, { x: 0, z: -8.4 }];

function roomKit() {
    const g = new THREE.Group();
    g.name = "HotelLobbyKit";
    const d = new THREE.Object3D(); d.name = "Spot_door"; d.position.set(DOOR.x, 0, DOOR.z); d.rotation.y = Math.PI; g.add(d);
    const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(DOOR.x, 0, DOOR.z - 2.2); g.add(l);
    return g;
}
models.hotel_lobbykit = models.hotel_lobbykit || roomKit();

/** The pit: the floor's height (m) — the engine walks her down the three steps at the front of it. */
export function groundAt(x, z) {
    if (x < -30) { const w = poolGround(x, z); return w == null ? 0 : w; }       // (the rooftop pool's zone — pool.js)
    if (x < PIT.x0 || x > PIT.x1 || z < PIT.z0 || z > PIT.z1 + 1.0) return 0;
    if (z <= PIT.z1) return PIT.y;
    return Math.abs(x) < PIT.stepW ? PIT.y * (1 - (z - PIT.z1) / 1.0) : 0;
}

/** Boxes grouped by colour → one mesh per colour (lanes' kit, with cylinders). */
function kit(rt) {
    const groups = new Map();
    const put = (g, color, o) => {
        const key = color + (o.emissive ? "*" : "") + (o.glass ? "~" : "");
        if (!groups.has(key)) groups.set(key, { color, o, list: [] });
        g.deleteAttribute("uv");
        groups.get(key).list.push(g.index ? g.toNonIndexed() : g);
    };
    const api = {
        box(w, h, d, color, x, y, z, o = {}) { const g = new THREE.BoxGeometry(w, h, d); if (o.rx) g.rotateX(o.rx); if (o.ry) g.rotateY(o.ry); g.translate(x, y, z); put(g, color, o); return api; },
        cyl(rt0, rb, h, color, x, y, z, o = {}) { const g = new THREE.CylinderGeometry(rt0, rb, h, o.seg || 16); g.translate(x, y, z); put(g, color, o); return api; },
        finish() {
            for (const { color, o, list } of groups.values()) {
                const merged = mergeGeometries(list, false);
                for (const g of list) g.dispose();
                const m = rt.own(o.emissive ? new THREE.MeshBasicMaterial({ color, toneMapped: false })
                    : o.glass ? new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false })
                        : new THREE.MeshStandardMaterial({ color, roughness: o.rough != null ? o.rough : 0.7, metalness: o.metal || 0 }));
                const mesh = new THREE.Mesh(rt.own(merged), m);
                mesh.receiveShadow = !o.emissive && !o.glass;
                mesh.name = "hotel_" + color;
                rt.add(mesh);
            }
            groups.clear();
        },
    };
    return api;
}

// ── the airfield through the great window (one painted plane) ──
function windowView(rt) {
    const p = canvasPlane(rt.set, W - 3, 5.6, (g, w, h) => {
        const sky = g.createLinearGradient(0, 0, 0, h * 0.62);
        sky.addColorStop(0, "#5FA8E8"); sky.addColorStop(1, "#CFE8F7");
        g.fillStyle = sky; g.fillRect(0, 0, w, h);
        g.fillStyle = "#8FB86A"; g.fillRect(0, h * 0.62, w, h);
        g.fillStyle = "#6E7478"; g.fillRect(0, h * 0.7, w, h * 0.09);              // the runway
        g.fillStyle = "#F5F5F5"; for (let x = 10; x < w; x += 46) g.fillRect(x, h * 0.74, 24, 3);
        g.fillStyle = "#9EA6AB"; g.fillRect(0, h * 0.86, w, h * 0.05);             // the taxiway
        // a jet climbing out (white, red tail) + one far away
        const jet = (x, y, s, tail) => { g.save(); g.translate(x, y); g.rotate(-0.18); g.fillStyle = "#FAFAFA"; g.fillRect(-60 * s, -7 * s, 120 * s, 14 * s); g.beginPath(); g.ellipse(60 * s, 0, 14 * s, 7 * s, 0, 0, 7); g.fill(); g.fillRect(-12 * s, -4 * s, 26 * s, 46 * s); g.fillRect(-12 * s, -42 * s, 26 * s, 40 * s); g.fillStyle = tail; g.fillRect(-62 * s, -30 * s, 18 * s, 26 * s); g.restore(); };
        jet(w * 0.68, h * 0.28, 1.1, "#C62828"); jet(w * 0.2, h * 0.45, 0.45, "#1565C0");
        g.fillStyle = "rgba(255,255,255,.75)"; for (const [x, y, r] of [[120, 60, 30], [160, 70, 38], [600, 40, 26], [640, 52, 34], [860, 90, 28]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    }, { px: 1024 });
    p.mesh.position.set(0, 3.1, ZB + 0.12);
    rt.add(p.mesh);
}

// ── the split-flap board ──
const CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'()-.?!/";
function makeBoard(rt) {
    const B = { cells: [], flipping: false, t: 0, rows: [], key: -1, clack: 0 };
    const cols = FLAP.cols + 6;      // destination (20) + flight (6)
    const pl = canvasPlane(rt.set, BOARD.w, BOARD.h, () => { }, { px: 1024 });
    pl.mesh.position.set(BOARD.x, BOARD.y, BOARD.z + 0.12);
    rt.add(pl.mesh);
    for (let r = 0; r < FLAP.rows + 1; r++) for (let c = 0; c < cols; c++) B.cells.push({ r, c, cur: " ", want: " ", t: 0 });
    B.draw = () => {
        const g = pl.g, w = pl.canvas.width, h = pl.canvas.height, rh = h / (FLAP.rows + 1.4), cw = (w - 40) / cols;
        g.fillStyle = "#111214"; g.fillRect(0, 0, w, h);
        g.font = `700 ${Math.round(rh * 0.44)}px "Courier New", monospace`; g.textAlign = "center"; g.textBaseline = "middle";
        for (const k of B.cells) {
            const x = 20 + k.c * cw + cw / 2 + (k.c >= FLAP.cols ? 10 : 0), y = rh * 0.25 + k.r * rh + rh / 2 + (k.r ? rh * 0.15 : 0);
            g.fillStyle = k.r === 0 ? "#111214" : "#26282C"; g.fillRect(x - cw / 2 + 2, y - rh / 2 + 3, cw - 4, rh - 6);
            g.fillStyle = "#0B0B0C"; g.fillRect(x - cw / 2 + 2, y - 1, cw - 4, 2);
            g.fillStyle = k.r === 0 ? "#FFB300" : "#F5F1E6"; g.fillText(k.cur, x, y + 1);
        }
        pl.mesh.material.map.needsUpdate = true;
    };
    B.set = rows => {
        B.rows = rows;
        const head = "DESTINATION".padEnd(FLAP.cols) + "FLIGHT";
        const lines = [head, ...rows.map(([d, f, s]) => (d.slice(0, FLAP.cols - 1).padEnd(FLAP.cols) + f.padEnd(6)))];
        for (const k of B.cells) { const ch = (lines[k.r] || "")[k.c] || " "; if (ch !== k.want) { k.want = CHARS.includes(ch) ? ch : " "; k.t = 0.04 * (k.c % 7) + 0.03 * k.r; } }
        B.flipping = true;
    };
    B.tick = dt => {
        if (!B.flipping) return;
        B.t += dt;
        if (B.t < 0.05) return;
        B.t = 0;
        let any = false;
        for (const k of B.cells) {
            if (k.cur === k.want) continue;
            any = true;
            if ((k.t -= 0.05) > 0) continue;
            const i = CHARS.indexOf(k.cur);
            k.cur = CHARS[(i + 1 + Math.floor(Math.random() * 3)) % CHARS.length];
            if (Math.random() < 0.35) k.cur = k.want;
        }
        B.draw();
        if (any && (B.clack = (B.clack + 1) % 2) === 0) tone(900 + Math.random() * 500, 0.02, "square", 0.025, 600);
        if (!any) { B.flipping = false; emit("hotel:board", { rows: B.rows.map(r => r[0]) }); }
    };
    return B;
}
/** The board's rows for a slot (the shared clock's beat, or her own counter): 6 destinations + statuses. */
export function boardRows(rand) {
    const picks = FLAPS.slice(), out = [];
    for (let i = 0; i < FLAP.rows; i++) {
        const k = Math.floor(rand() * picks.length);
        const [d, f] = picks.splice(k, 1)[0];
        out.push([d, f, STATUS[Math.floor(rand() * STATUS.length)]]);
    }
    return out;
}

// ── the room's background cast: the airport terminal's INSTANCED crowd (features/airport/terminal-crowd.js — homes' rigs:
//    the whole cast in ~a dozen draw calls instead of ~16 a person) + black hats as one instanced mesh ──
/** A cast member: { a (the crowd agent), p: { obj: its bubble anchor } } (the shape rt.person's records have for bubbles). */
export function npc(rt, spec) {
    const a = rt.data.crowd.add(Object.assign({ named: true, collide: false }, spec));
    return { a, p: { obj: a.anchor }, id: spec.id };
}
const HAT = { y: 1.66, sit: -0.35, n: 10 };
function makeHats(rt) {
    const m = rt.own(new THREE.MeshStandardMaterial({ color: "#121214", roughness: 0.6 }));
    const brim = new THREE.CylinderGeometry(0.2, 0.2, 0.02, 14), crown = new THREE.CylinderGeometry(0.12, 0.13, 0.15, 12);
    crown.translate(0, 0.085, 0);
    const g = rt.own(mergeGeometries([brim.toNonIndexed(), crown.toNonIndexed()], false));
    brim.dispose(); crown.dispose();
    const im = new THREE.InstancedMesh(g, m, HAT.n);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.name = "hotel_hats"; im.count = 0;
    rt.add(im);
    return im;
}
const _hm = new THREE.Matrix4(), _hq = new THREE.Quaternion(), _hv = new THREE.Vector3(), _hs = new THREE.Vector3(1, 1, 1), _he = new THREE.Euler();
function hatsTick(rt) {
    const D = rt.data, im = D.hats;
    if (!im) return;
    let n = 0;
    for (const a of D.crowd.agents) {
        if (!a.hat || n >= HAT.n) continue;
        _hq.setFromEuler(_he.set(0, a.ry, 0));
        _hm.compose(_hv.set(a.x, a.y + (HAT.y + (a.pose.sit ? HAT.sit : 0)) * a.scale, a.z), _hq, _hs);
        im.setMatrixAt(n++, _hm);
    }
    im.count = n; im.instanceMatrix.needsUpdate = true;
}

function build(rt) {
    const D = rt.data;
    rt.lulu.obj.rotation.y = Math.PI;              // (in through the doors, facing the lounge)
    rt.bounds = { x0: -W / 2 + 0.5, x1: W / 2 - 0.5, z0: ZB + 0.6, z1: ZF - 0.3 };
    rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    const K = kit(rt);
    D.crowd = new Crowd(rt.set, null, { fullMax: 16 });
    D.hats = makeHats(rt);
    // the shell: the white floor (the pale terrazzo), the walls, the vault (the ceiling in white planes rising to the sides)
    K.box(W, 0.1, ZF - ZB, "#ECE7DD", 0, -0.05, (ZF + ZB) / 2);
    for (const s of [-1, 1]) K.box(0.3, CEIL + 2, ZF - ZB, "#F3EFE7", s * W / 2, (CEIL + 2) / 2, (ZF + ZB) / 2);
    K.box(W, 1.0, 0.3, "#F3EFE7", 0, 0.5, ZB).box(W, 1.3, 0.3, "#F3EFE7", 0, CEIL - 0.25 + 1.3, ZB);
    for (const x of [-9, -3, 3, 9]) K.box(0.18, 5.6, 0.2, "#F3EFE7", x, 3.1, ZB + 0.2);            // the window's mullions
    K.box(W, CEIL, 0.3, "#F3EFE7", 0, CEIL / 2, ZF + 0.15);
    for (let k = 0; k < 8; k++) {                       // the vault: two shells sweeping up to the sides, a spine down the middle
        const x = 1.6 + k * 1.45, y = CEIL - 0.2 + k * k * 0.035;
        for (const s of [-1, 1]) K.box(1.6, 0.18, ZF - ZB, k % 2 ? "#EFEAE1" : "#E2DCD0", s * x, y, (ZF + ZB) / 2, { emissive: true });
    }
    K.box(1.2, 0.3, ZF - ZB, "#D8D1C4", 0, CEIL - 0.45, (ZF + ZB) / 2, { emissive: true });
    K.box(0.3, 0.05, ZF - ZB - 2, "#FFF3D6", 0, CEIL - 0.62, (ZF + ZB) / 2, { emissive: true });
    // the doors (inside face) — the way back out to the kerb
    K.box(3.0, 3.0, 0.1, "#4E342E", DOOR.x, 1.5, ZF - 0.02).box(3.4, 0.2, 0.2, "#C62828", DOOR.x, 3.1, ZF - 0.05);
    // the red carpet: from the doors to the lounge steps
    K.box(2.8, 0.02, ZF - PIT.z1 - 1.6, "#B71C1C", 0, 0.012, (ZF + PIT.z1 + 1.0) / 2 + 0.2);
    // the SUNKEN LOUNGE: the pit (red carpet), its rim (white), three steps at the front, the banquettes, the tulip tables
    K.box(PIT.x1 - PIT.x0, 0.05, PIT.z1 - PIT.z0, "#C62828", 0, PIT.y - 0.02, (PIT.z0 + PIT.z1) / 2, { rough: 0.95 });
    for (let k = 0; k < 3; k++) K.box(PIT.stepW * 2, 0.2, 0.34, "#ECE7DD", 0, PIT.y + 0.1 + k * 0.2 - 0.1, PIT.z1 + 0.17 + k * 0.33);
    const rim = (x0, x1, z0, z1) => K.box(x1 - x0, -PIT.y + 0.05, z1 - z0, "#F3EFE7", (x0 + x1) / 2, PIT.y / 2, (z0 + z1) / 2);
    rim(PIT.x0 - 0.3, PIT.x0, PIT.z0, PIT.z1 + 1); rim(PIT.x1, PIT.x1 + 0.3, PIT.z0, PIT.z1 + 1); rim(PIT.x0 - 0.3, PIT.x1 + 0.3, PIT.z0 - 0.3, PIT.z0);
    // banquettes: along both sides (facing in) + the front, either side of the steps (facing the window)
    const seat = (x0, x1, z0, z1, id) => {
        const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
        K.box(x1 - x0, 0.42, z1 - z0, "#D32F2F", cx, PIT.y + 0.21, cz, { rough: 0.9 });
        col(id, x0, x1, z0, z1);
    };
    seat(PIT.x0, PIT.x0 + 0.75, PIT.z0 + 0.4, PIT.z1 - 0.2, "banqL");
    seat(PIT.x1 - 0.75, PIT.x1, PIT.z0 + 0.4, PIT.z1 - 0.2, "banqR");
    seat(PIT.x0, -PIT.stepW - 0.1, PIT.z1 - 0.75, PIT.z1, "banqFL");
    seat(PIT.stepW + 0.1, PIT.x1, PIT.z1 - 0.75, PIT.z1, "banqFR");
    // the backs (the rim's upholstered top)
    K.box(0.18, 0.5, PIT.z1 - PIT.z0 - 0.6, "#B71C1C", PIT.x0 + 0.09, PIT.y + 0.67, (PIT.z0 + PIT.z1) / 2 - 0.1).box(0.18, 0.5, PIT.z1 - PIT.z0 - 0.6, "#B71C1C", PIT.x1 - 0.09, PIT.y + 0.67, (PIT.z0 + PIT.z1) / 2 - 0.1);
    for (const t of TABLES) {
        K.cyl(0.55, 0.55, 0.05, "#FAFAFA", t.x, PIT.y + 0.72, t.z, { seg: 20 }).cyl(0.06, 0.32, 0.7, "#FAFAFA", t.x, PIT.y + 0.36, t.z);
        K.cyl(0.04, 0.04, 0.2, "#4E342E", t.x - 0.18, PIT.y + 0.85, t.z).cyl(0.04, 0.04, 0.2, "#4E342E", t.x + 0.18, PIT.y + 0.85, t.z);   // (the two Cokes)
        col("table" + t.x, t.x - 0.5, t.x + 0.5, t.z - 0.5, t.z + 0.5);
    }
    // the board: on two white posts at the lounge's front edge, facing the doors
    K.box(BOARD.w + 0.4, BOARD.h + 0.4, 0.2, "#2B2D31", BOARD.x, BOARD.y, BOARD.z).box(0.25, BOARD.y - BOARD.h / 2, 0.25, "#F3EFE7", BOARD.x - BOARD.w / 2 + 0.4, (BOARD.y - BOARD.h / 2) / 2, BOARD.z).box(0.25, BOARD.y - BOARD.h / 2, 0.25, "#F3EFE7", BOARD.x + BOARD.w / 2 - 0.4, (BOARD.y - BOARD.h / 2) / 2, BOARD.z);
    col("boardL", BOARD.x - BOARD.w / 2 + 0.2, BOARD.x - BOARD.w / 2 + 0.6, BOARD.z - 0.2, BOARD.z + 0.2);
    col("boardR", BOARD.x + BOARD.w / 2 - 0.6, BOARD.x + BOARD.w / 2 - 0.2, BOARD.z - 0.2, BOARD.z + 0.2);
    // the front desk (right): a long curved white counter, a red band, the pigeonholes + the clocks behind
    for (let k = 0; k < 5; k++) { const a = -0.5 + k * 0.25; K.box(1.3, 1.1, 0.7, "#FAFAFA", DESKP.x - Math.sin(a) * 2.5, 0.55, DESKP.z - Math.cos(a) * 0.6 + 0.6, { ry: a }); }
    K.box(5.6, 0.12, 0.08, "#C62828", DESKP.x, 0.95, DESKP.z - 0.42);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) K.box(0.36, 0.3, 0.2, "#8D6E63", DESKP.x - 1.6 + i * 0.45, 1.6 + j * 0.36, DESKP.z + 2.2);
    for (const [i, c] of [[-1, "#FFB300"], [0, "#FAFAFA"], [1, "#FFB300"]]) K.cyl(0.32, 0.32, 0.05, c, DESKP.x + i * 1.2, 3.0, DESKP.z + 2.28, { seg: 18 });
    col("desk", DESKP.x - 2.9, DESKP.x + 2.9, DESKP.z - 0.6, DESKP.z + 0.8);
    col("deskBack", DESKP.x - 2.2, DESKP.x + 2.2, DESKP.z + 2.0, DESKP.z + 2.5);
    rt.person("doris", "npcWoman", { x: DESKP.x, z: DESKP.z + 1.35, ry: Math.PI }, { name: DESK.name, colors: DESK.colors });
    // the bar (left): a red-fronted counter, white top, bottles of seltzer behind, chrome stools
    K.box(0.8, 1.1, 4.4, "#C62828", BARP.x + 0.6, 0.55, BARP.z).box(1.0, 0.08, 4.6, "#FAFAFA", BARP.x + 0.6, 1.14, BARP.z);
    K.box(0.4, 2.2, 4.0, "#5D4037", -W / 2 + 0.5, 1.6, BARP.z);
    for (let i = 0; i < 9; i++) K.cyl(0.07, 0.07, 0.32, i % 3 ? "#80DEEA" : "#A5D6A7", -W / 2 + 0.6, 2.05 + (i % 2) * 0.55, BARP.z - 1.6 + i * 0.4, { seg: 8 });
    col("bar", BARP.x + 0.15, BARP.x + 1.05, BARP.z - 2.25, BARP.z + 2.25);
    col("barBack", -W / 2, -W / 2 + 0.75, BARP.z - 2.1, BARP.z + 2.1);
    D.stools = [];
    for (let i = 0; i < 3; i++) {
        const z = BARP.z - 1.4 + i * 1.4, x = BARP.x + 1.55;
        K.cyl(0.04, 0.04, 0.72, "#B0BEC5", x, 0.36, z, { seg: 8 }).cyl(0.22, 0.22, 0.08, "#C62828", x, 0.74, z, { seg: 14 });
        col("stool" + i, x - 0.18, x + 0.18, z - 0.18, z + 0.18);
        D.stools.push({ x, z });
    }
    rt.person("sid", "npcMan", { x: BARP.x - 0.4, z: BARP.z, ry: Math.PI / 2 }, { name: BAR.name, colors: BAR.colors });
    // the tubes (back corners): a white ring, a dark mouth, red carpet running in
    for (const t of TUBES) {
        const s = Math.sign(t.x);
        K.cyl(1.7, 1.7, 0.4, "#FAFAFA", t.x, 1.7, t.z, { seg: 20 });
        K.box(0.2, 2.9, 2.6, "#7F1D1D", t.x + s * 0.6, 1.45, t.z).box(1.4, 0.02, 1.8, "#B71C1C", t.x - s * 0.1, 0.012, t.z);
        col("tube" + s, t.x - 1.9, t.x + 1.9, t.z - 0.35, t.z + 0.35);
    }
    // the window: a low sill + the painted airfield
    K.box(W - 1, 0.5, 0.6, "#F3EFE7", 0, 0.25, ZB + 0.45);
    col("sill", -W, W, ZB, ZB + 0.8);
    windowView(rt);
    // a few white planters + low tables round the lobby (the period look)
    for (const [x, z] of [[-6.5, 6.5], [6.5, 7.2], [-11.5, -2], [11.5, -2]]) { K.cyl(0.45, 0.35, 0.6, "#FAFAFA", x, 0.3, z).cyl(0.6, 0.2, 0.9, "#4CAF50", x, 1.0, z, { seg: 8 }); col("pl" + x, x - 0.45, x + 0.45, z - 0.45, z + 0.45); }
    buildRoom(rt, K, col);
    D.goRoom = goRoom;
    buildPool(rt, K, col);
    // the lift's doors (brushed steel, a red frame) on the left wall
    K.box(0.12, 2.5, 1.7, "#B0BEC5", -W / 2 + 0.2, 1.25, LIFT_IN.z, { metal: 0.6, rough: 0.3 }).box(0.14, 0.25, 2.1, "#C62828", -W / 2 + 0.2, 2.6, LIFT_IN.z);
    K.finish();
    // the signs: TO ROOMS over each tube, the hotel's name over the desk
    for (const t of TUBES) {
        const s = canvasPlane(rt.set, 3.0, 0.9, (g, w, h) => { g.fillStyle = "#C62828"; g.fillRect(0, 0, w, h); drawLines(g, "TO THE ROOMS\n(key from the desk)", w / 2, h / 2, Math.round(h * 0.3), "#FFF8E1", { maxW: w * 0.92 }); }, { px: 512 });
        s.mesh.position.set(t.x, 3.75, t.z + 0.25); rt.add(s.mesh);
    }
    { const s = canvasPlane(rt.set, 4.2, 0.8, (g, w, h) => { g.fillStyle = "#FBF8F1"; g.fillRect(0, 0, w, h); drawLines(g, "TKA · FRONT DESK", w / 2, h / 2, Math.round(h * 0.42), "#C62828", { maxW: w * 0.94, font: "Georgia, serif" }); }, { px: 512 });
      s.mesh.position.set(DESKP.x, 3.75, DESKP.z + 2.42); s.mesh.rotation.y = Math.PI; rt.add(s.mesh); }
    // the board + its first rows
    D.board = makeBoard(rt);
    D.slot = 0;
    rt.seeded("board0", () => D.board.set(boardRows(Math.random)));
    D.board.draw();
    // the cast (an instanced crowd) — the dates (two tables) + the mother two sofas away + a plane-spotter
    D.dates = [];
    const dateAt = (t, k) => {
        const him = npc(rt, { id: "dHim" + k, look: "man", x: t.x - 0.75, z: t.z, ry: Math.PI / 2, y: PIT.y + 0.42, pose: { sit: true }, top: "#FAFAFA", bot: "#212121", hair: "#212121", hat: true });
        const her = npc(rt, { id: "dHer" + k, look: "woman", x: t.x + 0.75, z: t.z, ry: -Math.PI / 2, y: PIT.y + 0.42, pose: { sit: true }, top: k ? "#1A237E" : "#4A148C", bot: "#263238", hair: k ? "#3E2723" : "#5D4037" });
        D.dates.push({ him, her, i: k * 2, t });
    };
    dateAt(TABLES[0], 0); dateAt(TABLES[1], 1);
    D.mom = npc(rt, { id: "mom", look: "woman", x: PIT.x1 - 0.35, z: TABLES[1].z - 1.6, ry: -Math.PI / 2, y: PIT.y + 0.42, pose: { sit: true }, top: "#5D4037", bot: "#3E2723", hair: "#212121" });
    // 👰 a wedding photo shoot in front of the flipping board: the kallah, the chosson, the photographer
    D.kallah = npc(rt, { id: "kallah", look: "woman", x: 4.3, z: -1.5, ry: 0.15, top: "#FFFFFF", bot: "#FFFFFF", hair: "#4E342E" });
    D.chosson = npc(rt, { id: "chosson", look: "man", x: 5.2, z: -1.6, ry: -0.35, top: "#151515", bot: "#151515", hair: "#212121", hat: true });
    D.photog = npc(rt, { id: "photog", look: "man", x: 4.9, z: 2.3, ry: Math.PI, top: "#37474F", bot: "#212121", pose: { point: true } });
    D.flash = rt.pointLight("flash", "#FFFFFF", 0, 9, 1.6, true); D.flash.position.set(4.9, 2.0, 1.8);
    // 🧳 tourists + ✈️ a flight crew in red
    D.tourist = npc(rt, { id: "tourist", look: "woman", x: -4.2, z: 3.6, ry: Math.PI - 0.5, top: "#FF7043", bot: "#5D4037", pose: { phone: true } });
    D.tourist2 = npc(rt, { id: "tourist2", look: "man", x: -3.3, z: 4.2, ry: Math.PI - 0.2, top: "#66BB6A", bot: "#795548", bag: "#1565C0" });
    D.crew = npc(rt, { id: "crew", look: "woman", x: 4.8, z: 6.6, ry: Math.PI, top: "#C62828", bot: "#C62828", hair: "#F9A825" });
    D.spotter = npc(rt, { id: "spotter", look: "man", x: -8.5, z: ZB + 1.5, ry: Math.PI, top: "#2E7D32", bot: "#5D4037", pose: { hold: true } });
    useThings(rt);
    hots(rt);
    life(rt);
    // 🌅 a day that starts at the hotel (wake.js): she's in her room, it's morning
    if (rt.opts && rt.opts.wake) wakeUp(rt);
}

/** ✋ to sit: the banquettes + the bar stools (features/usables: one ✋, her pose, friends see her sit). */
function useThings(rt) {
    const U = ctx.usables;
    if (!U || !U.attach) return;
    const y = PIT.y;
    const seats = [
        ["bqL1", PIT.x0 + 0.4, -5.0, Math.PI / 2, "banqL"], ["bqL2", PIT.x0 + 0.4, -8.4, Math.PI / 2, "banqL"],
        ["bqR1", PIT.x1 - 0.4, -5.0, -Math.PI / 2, "banqR"], ["bqFL", -4.1, PIT.z1 - 0.4, Math.PI, "banqFL"], ["bqFR", 4.1, PIT.z1 - 0.4, Math.PI, "banqFR"],
    ];
    for (const [id, x, z, ry, c] of seats) {
        const sx = x + Math.sin(ry) * 0.75, sz = z + Math.cos(ry) * 0.75;
        U.attach(rt, { id, kind: "sit", what: "couch", label: "🛋️ Sink into the lounge", x: sx, z: sz, r: 0.8, seat: { x, y, z, ry }, col: c,
            onUse: (r, u, s, remote) => { if (!remote && s) { r.bubble(pick(LINES.lounge), r.lulu.obj, 2.6); emit("hotel:sit", { id }); } } });
    }
    for (const [i, st] of rt.data.stools.entries()) U.attach(rt, { id: "stool" + i, kind: "sit", what: "chair", x: st.x + 0.6, z: st.z, r: 0.6, seat: { x: st.x, z: st.z, ry: -Math.PI / 2 }, col: "stool" + i });
}

function hots(rt) {
    const D = rt.data;
    const deskLine = pool(LINES.desk), barLine = pool(LINES.bar), boardLine = pool(LINES.board), tubeLine = pool(LINES.tube);
    rt.hot({ id: "desk", who: "doris", x: DESKP.x, z: DESKP.z - 1.0, r: 1.6, label: "🛎️ The front desk",
        action: async r => {
            await r.say(DESK.name, deskLine(), { emoji: "🛎️", person: r.byId.doris });
            if (ctx.hotel && ctx.hotel.desk) return ctx.hotel.desk(r);
            await r.say(DESK.name, LINES.deskSoon, { emoji: "🛎️", person: r.byId.doris });
        } });
    rt.hot({ id: "bar", who: "sid", x: BARP.x + 2.3, z: BARP.z + 1.9, r: 1.4, label: "🥤 The bar",
        action: async r => {
            const i = await r.choose(BAR.name, barLine(), ["🥤 A seltzer with a story · 2 💰", "🍒 A Shirley Temple · 3 💰", "👋 Just looking"], { emoji: "🥤", person: r.byId.sid });
            if (i < 0 || i > 1) return;
            const cost = i ? 3 : 2;
            if (!r.pay(cost)) { r.bubble("…I'll just smell the seltzer.", r.lulu.obj, 2.4); return; }
            emit("hotel:order", { what: i ? "shirley" : "seltzer", cost });
            r.bubble(i ? "*one cherry. two cherries. A third cherry.* …Sid, you're a legend." : "*fizz* …the story was about 1962. It was a good story.", r.lulu.obj, 3);
        } });
    rt.hot({ id: "board", x: BOARD.x, z: BOARD.z + 1.6, r: 1.6, label: "🛫 Read the departures board",
        action: r => { const row = D.board.rows[Math.floor(Math.random() * D.board.rows.length)]; r.bubble(row ? `${row[0]}: ${row[2]}. …${boardLine()}` : boardLine(), r.lulu.obj, 3.2); emit("hotel:readBoard", {}); } });
    const stay = () => (ctx.hotel && ctx.hotel.stay ? ctx.hotel.stay() : null);
    for (const [k, t] of TUBES.entries()) rt.hot({ id: "tube" + k, x: t.x, z: t.z + 1.2, r: 1.5, label: () => (stay() ? `🚇 Up to my room (${stay().room})` : "🚇 The tube to the rooms"),
        action: r => (stay() ? goRoom(r) : r.bubble(tubeLine(), r.lulu.obj, 2.8)) });
    roomHots(rt, TUBES[1]);
    rt.hot({ id: "poolLift", x: LIFT_IN.x + 1.0, z: LIFT_IN.z, r: 1.3, label: "🛗 Up to the rooftop pool", action: r => goPool(r) });
    poolHots(rt, LIFT_IN);
    rt.hot({ id: "shoot", x: 3.6, z: 2.6, r: 1.3, label: "📸 The wedding photos", action: r => r.say(SHOOT.name, "You! In the teal! Step left — you're in the shot. …Actually stay. You make it look busy. Mazel tov to THEM, not you.", { emoji: "📸", person: r.byId.photog }) });
    rt.hot({ id: "crew", x: 4.8, z: 5.6, r: 1.3, label: "✈️ The stewardess", action: r => r.say("A TKA stewardess", pick(CREW), { emoji: "✈️", person: r.byId.crew }) });
    rt.hot({ id: "window", x: -6.5, z: ZB + 1.6, r: 1.5, label: "✈️ The plane-spotter",
        action: r => r.say("A plane-spotter", pick(["That's a Kugel Air 7-Shmear-7. You can tell by the… everything.", "I've been coming here since 1974. The planes change. The carpet doesn't.", "Shh. A heavy is coming in. *lifts binoculars* …it's a seagull."]), { emoji: "🔭", person: r.byId.spotter }) });
}

/** The room's life — on the shared clock online (rt.moment / rt.every: the same date, the same board, every screen). */
function life(rt) {
    const D = rt.data;
    // a date's next line: him, then her a beat later, then the beat (the long silence / the Coke)
    rt.every(7, 11, r => {
        const d = r.data.dates[Math.floor(Math.random() * r.data.dates.length)];
        if (!d) return;
        const L = DATES[d.i % DATES.length]; d.i++;
        r.bubble(L.him, d.him.p.obj, 2.6);
        r.timers.push({ once: true, t: 2.8, gate: false, fn: () => { if (!r.disposed) r.bubble(L.her, d.her.p.obj, 2.6); } });
        r.timers.push({ once: true, t: 5.6, gate: false, fn: () => { if (!r.disposed) r.bubble(L.beat, d.her.p.obj, 2.2); } });
    }, { first: 3.5 });
    rt.every(19, 27, r => { const d = r.data.dates[Math.floor(Math.random() * r.data.dates.length)]; if (d) r.bubble(pick(SHADCHAN), d.her.p.obj, 3); }, { first: 14 });
    rt.every(15, 23, r => r.bubble(pick(MOTHER), r.data.mom.p.obj, 2.6), { first: 9 });
    rt.every(11, 17, r => { r.bubble(pick(SHOOT.lines), r.data.photog.p.obj, 2.8); r.data.flashT = 0.12; }, { first: 6 });
    rt.every(17, 25, r => r.bubble(pick(TOURISTS), Math.random() < 0.5 ? r.data.tourist.p.obj : r.data.tourist2.p.obj, 2.8), { first: 11 });
    rt.every(26, 36, r => r.bubble(pick(CREW), r.data.crew.p.obj, 2.8), { first: 17 });
    rt.every(24, 34, r => r.bubble(pick(["*lowers binoculars* …gorgeous.", "Kugel Air 18, cleared for takeoff. I'm not ATC. I just say it.", "*writes in a little notebook*"]), r.data.spotter.p.obj, 2.6), { first: 20 });
}

function tick(rt, dt) {
    const D = rt.data;
    if (!D.board) return;
    // the board flips to a new set of rows every FLAP.every s (on the shared beat online)
    rt.moment("board", FLAP.every * 0.8, FLAP.every * 1.2, dt, () => { D.slot++; D.board.set(boardRows(Math.random)); });
    D.board.tick(dt);
    roomTick(rt, dt);
    poolTick(rt, dt);
    // the cast: only the zone she's in is drawn (the lobby / the pool deck / her room — each out of the others' sight)
    if (D.crowd) {
        const zone = D.inRoom ? "room" : D.atPool ? "pool" : "lobby";
        for (const a of D.crowd.agents) a.scale = (a.zone || "lobby") === zone ? 1 : 0.0001;
        D.crowd.update(dt, rt.set.camera);
        hatsTick(rt);
    }
    // the wedding shoot's flash
    if (D.flashT > 0) { D.flashT -= dt; if (D.flash) D.flash.intensity = Math.max(0, D.flashT) * 40; }
    // the daters glance at each other, then away (people only — heads only)
    for (const d of D.dates) {
        const look = Math.sin(rt.t * 0.7 + d.t.x) > 0.6;
        d.him.a.ry = Math.PI / 2 + (look ? 0 : 0.5);
        d.her.a.ry = -Math.PI / 2 + (look ? 0 : -0.6);
    }
}

export const LOBBY_DEF = defineInterior({
    id: "hotelLobby", name: NAME, short: "the hotel", emoji: "🛎️", title: "🛎️ THE TKA HOTEL", model: "hotel_lobbykit",
    tagline: "The Flight Center · since 1962", models: ["npcWoman", "npcMan", "luluPerson"], light: "indoor",
    get ceil() { const r = current(), d = r && r.data; return d && d.inRoom ? 3.0 : d && d.atPool ? 9.0 : CEIL - 0.8; },      // (her room's ceiling is lower)
    cam: { dist: 7.4, height: 4.4 }, walkSpeed: 3.4,
    ground: (x, z) => groundAt(x, z),
    build, tick,
    dispose(rt) { if (rt && rt.data && rt.data.crowd) rt.data.crowd.dispose(); },
});
