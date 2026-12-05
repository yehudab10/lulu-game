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
import { buildDates, datesTick } from "./dates.js";
import { buildRoom, roomHots, roomTick, goRoom, wakeUp, bedCam } from "./room.js";
import { buildPool, poolHots, poolTick, goPool, poolGround } from "./pool.js";
import { NAME, FLAPS, STATUS, FLAP, DESK, BAR, LINES, SHOOT, TOURISTS, CREW, CAST, ic } from "./data.js";

const W = 26, ZB = -12, ZF = 10, CEIL = 7.0;
export const DOOR = { x: 0, z: ZF - 0.4 };
export const PIT = { x0: -6, x1: 6, z0: -10.4, z1: -3.4, y: -0.6, stepW: 2.2, r: 1.5 };
export const DESKP = { x: 8.6, z: 4.2 };
export const BARP = { x: -8.8, z: 3.2 };
export const BOARD = { x: 0, y: 5.25, z: -2.7, w: 6.6, h: 2.5 };       // (hung from the vault over the pit's front edge: the lounge stays in view under it)
export const LIFT_IN = { x: -12.5, z: -5.2 };      // (the lift up to the rooftop pool, on the left wall)
export const TUBES = [{ x: -10.6, z: -8.6 }, { x: 10.6, z: -8.6 }];
const TABLES = CAST.tables;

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
        sph(r, color, x, y, z, o = {}) { const g = new THREE.SphereGeometry(r, 12, 8); g.translate(x, y, z); put(g, color, o); return api; },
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

// ── the floors: the upper floor's tiny white penny tile (a tiling texture) + the pit's wall-to-wall red carpet ──
function floors(rt) {
    const tex = (draw, n) => { const c = document.createElement("canvas"); c.width = c.height = n; draw(c.getContext("2d"), n); const t = rt.own(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
    const tile = tex((g, n) => {
        g.fillStyle = "#D9D3C8"; g.fillRect(0, 0, n, n);
        const k = n / 8;
        for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i * 7 + j * 3) % 11 === 0 ? "#E9E4DA" : "#F6F3EC"; g.beginPath(); g.arc(i * k + k / 2 + (j % 2 ? k / 2 : 0), j * k + k / 2, k * 0.42, 0, 7); g.fill(); if (j % 2) { g.beginPath(); g.arc(i * k - k / 2 + k / 2 + (0), j * k + k / 2, k * 0.42, 0, 7); g.fill(); } }
    }, 128);
    tile.repeat.set(W / 1.0, (ZF - ZB) / 1.0);
    const fl = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(W, ZF - ZB)), rt.own(new THREE.MeshStandardMaterial({ map: tile, roughness: 0.35 })));
    fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, (ZF + ZB) / 2); fl.receiveShadow = true; fl.name = "hotel_tileFloor"; rt.add(fl);
    const carpet = tex((g, n) => {
        g.fillStyle = "#B3171C"; g.fillRect(0, 0, n, n);
        for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < 0.5 ? "rgba(120,0,0,.25)" : "rgba(230,60,60,.18)"; g.fillRect(Math.random() * n, Math.random() * n, 2, 2); }
    }, 64);
    carpet.repeat.set(6, 4);
    const cp = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(PIT.x1 - PIT.x0, PIT.z1 - PIT.z0)), rt.own(new THREE.MeshStandardMaterial({ map: carpet, roughness: 1 })));
    cp.rotation.x = -Math.PI / 2; cp.position.set(0, PIT.y + 0.005, (PIT.z0 + PIT.z1) / 2); cp.receiveShadow = true; cp.name = "hotel_pitCarpet"; rt.add(cp);
    // (the floor plane would show inside the pit: the pit is a hole — the tile plane is drawn over it, so the pit's own floor
    //  sits under a cut-out: four tile strips instead of one plane)
    fl.geometry.dispose(); fl.removeFromParent();
    const m = fl.material, strips = [[-W / 2, W / 2, PIT.z1 + 1.0, ZF], [-W / 2, W / 2, ZB, PIT.z0], [-W / 2, PIT.x0, PIT.z0, PIT.z1 + 1.0], [PIT.x1, W / 2, PIT.z0, PIT.z1 + 1.0], [PIT.x0, -PIT.stepW, PIT.z1, PIT.z1 + 1.0], [PIT.stepW, PIT.x1, PIT.z1, PIT.z1 + 1.0]];
    for (const [x0, x1, z0, z1] of strips) {
        const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0), uv = g.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + uv.getX(i) * (x1 - x0)) / 1.0, (z0 + (1 - uv.getY(i)) * (z1 - z0)) / 1.0);
        tile.repeat.set(1, 1);
        const sm = new THREE.Mesh(rt.own(g), m); sm.rotation.x = -Math.PI / 2; sm.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); sm.receiveShadow = true; sm.name = "hotel_tileFloor"; rt.add(sm);
    }
}
/** The pit's outline from the front-left round the back to the front-right: straight sides, quarter-round back corners
 *  (radius PIT.r). → segments { x, z (the outline point), a (the inward normal's angle), len, i, seat } */
function pitPath() {
    const out = [], R = PIT.r, push = (x, z, a, len, seat = true) => out.push({ x, z, a, len, i: out.length, seat });
    const sideN = 5, sideL = (PIT.z1 - 0.2 - (PIT.z0 + R)) / sideN;
    for (let k = 0; k < sideN; k++) push(PIT.x0, PIT.z1 - 0.2 - (k + 0.5) * sideL, Math.PI / 2, sideL);
    const arcN = 5, arcL = R * Math.PI / 2 / arcN;
    for (let k = 0; k < arcN; k++) { const t = (k + 0.5) / arcN * Math.PI / 2; push(PIT.x0 + R - Math.cos(t) * R, PIT.z0 + R - Math.sin(t) * R, Math.PI / 2 - t, arcL); }
    const backN = 6, backL = (PIT.x1 - PIT.x0 - 2 * R) / backN;
    for (let k = 0; k < backN; k++) push(PIT.x0 + R + (k + 0.5) * backL, PIT.z0, 0, backL);
    for (let k = 0; k < arcN; k++) { const t = (k + 0.5) / arcN * Math.PI / 2; push(PIT.x1 - R + Math.sin(t) * R, PIT.z0 + R - Math.cos(t) * R, -t, arcL); }
    for (let k = 0; k < sideN; k++) push(PIT.x1, PIT.z0 + R + (k + 0.5) * sideL, -Math.PI / 2, sideL);
    return out;
}

function nightView(g, w, h) {
    const sky = g.createLinearGradient(0, 0, 0, h * 0.62);
    sky.addColorStop(0, "#0B1430"); sky.addColorStop(1, "#2B3A66");
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 70; i++) { const x = (i * 137.5) % w, y = (i * 61.3) % (h * 0.5); g.fillRect(x, y, i % 5 ? 1.5 : 2.5, i % 5 ? 1.5 : 2.5); }
    g.fillStyle = "#FFF6D8"; g.beginPath(); g.arc(w * 0.82, h * 0.16, 16, 0, 7); g.fill();
    g.fillStyle = "#1C2A1E"; g.fillRect(0, h * 0.62, w, h);
    g.fillStyle = "#2E3236"; g.fillRect(0, h * 0.7, w, h * 0.09);
    for (let x = 8; x < w; x += 22) { g.fillStyle = "#FFE082"; g.fillRect(x, h * 0.7, 4, 3); g.fillRect(x, h * 0.785, 4, 3); }
    g.fillStyle = "#69F0AE"; for (let x = 20; x < w; x += 60) g.fillRect(x, h * 0.745, 3, 3);
    // the Kugelstellation under floodlights
    const cx = w * 0.36, cy = h * 0.66, L = w * 0.34;
    const glow = g.createRadialGradient(cx, cy, 10, cx, cy, L * 0.7); glow.addColorStop(0, "rgba(255,230,170,.35)"); glow.addColorStop(1, "rgba(255,230,170,0)");
    g.fillStyle = glow; g.fillRect(cx - L, cy - L * 0.5, L * 2, L);
    g.fillStyle = "#E8E2D2"; g.beginPath(); g.ellipse(cx, cy, L / 2, h * 0.045, 0, 0, 7); g.fill();
    g.fillStyle = "#B71C1C"; g.fillRect(cx - L / 2 + 10, cy - 2, L - 30, 7);
    g.fillStyle = "#FFD54F"; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(cx - L * 0.3 + i * L * 0.07, cy - 6, 3, 0, 7); g.fill(); }
    g.fillStyle = "#E8E2D2"; g.beginPath(); g.moveTo(cx - L / 2 + 6, cy); g.lineTo(cx - L / 2 - 4, cy - h * 0.14); g.lineTo(cx - L / 2 + 34, cy - h * 0.14); g.lineTo(cx - L / 2 + 60, cy); g.fill();
    g.fillStyle = "#FF5252"; g.beginPath(); g.arc(w * 0.7, h * 0.3, 3, 0, 7); g.fill();          // (a jet's beacon, climbing out)
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(w * 0.72, h * 0.295, 2, 0, 7); g.fill();
}

// ── the airfield through the great window (one painted plane) ──
function windowView(rt) {
    // (at night — the world's clock when she walks in — the airfield is dark: stars, runway lights, the plane lit by floods)
    const night = !!(ctx.atmos && typeof ctx.atmos.night === "number" && ctx.atmos.night > 0.5);
    rt.data.night = night;
    const p = canvasPlane(rt.set, W - 3, 5.6, (g, w, h) => {
        if (night) return nightView(g, w, h);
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
        // the Kugelstellation on the plaza outside: the old four-engine prop plane, close, nose to the right
        {   const cx = w * 0.36, cy = h * 0.66, L = w * 0.34;
            g.fillStyle = "#F5F3EE"; g.beginPath(); g.ellipse(cx, cy, L / 2, h * 0.045, 0, 0, 7); g.fill();
            g.fillStyle = "#C62828"; g.fillRect(cx - L / 2 + 10, cy - 2, L - 30, 7);
            g.fillStyle = "#F5F3EE"; g.beginPath(); g.moveTo(cx - L / 2 + 6, cy); g.lineTo(cx - L / 2 - 4, cy - h * 0.14); g.lineTo(cx - L / 2 + 34, cy - h * 0.14); g.lineTo(cx - L / 2 + 60, cy); g.fill();
            g.fillStyle = "#C62828"; g.fillRect(cx - L / 2 - 2, cy - h * 0.14, 34, 10);
            g.fillStyle = "#E8E4DA"; g.fillRect(cx - L * 0.38, cy + h * 0.01, L * 0.76, 8);
            g.fillStyle = "#37474F"; for (const k of [-0.3, -0.16, 0.16, 0.3]) { g.fillRect(cx + L * k - 7, cy + 4, 14, 12); g.fillRect(cx + L * k + 6, cy - 2, 2, 26); }
            g.fillStyle = "#1A237E"; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(cx - L * 0.3 + i * L * 0.07, cy - 6, 3, 0, 7); g.fill(); }
            g.fillStyle = "#212121"; g.fillRect(cx - L * 0.2, cy + h * 0.05, 3, h * 0.04); g.fillRect(cx + L * 0.22, cy + h * 0.05, 3, h * 0.04);
        }
        g.fillStyle = "rgba(255,255,255,.75)"; for (const [x, y, r] of [[120, 60, 30], [160, 70, 38], [600, 40, 26], [640, 52, 34], [860, 90, 28]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    }, { px: 1024 });
    p.mesh.position.set(0, 3.1, ZB + 0.12 - 0.5); p.mesh.rotation.x = -TILT;
    rt.add(p.mesh);
}
const TILT = 0.17;           // (the great window leans out at the top, as the real one does)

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
    floors(rt);
    for (const s of [-1, 1]) K.box(0.3, CEIL + 2, ZF - ZB, "#F3EFE7", s * W / 2, (CEIL + 2) / 2, (ZF + ZB) / 2);
    K.box(W, 1.0, 0.3, "#F3EFE7", 0, 0.5, ZB).box(W, 1.3, 0.3, "#F3EFE7", 0, CEIL - 0.25 + 1.3, ZB);
    for (const x of [-9, -6, -3, 0, 3, 6, 9]) K.box(0.14, 5.8, 0.2, "#F3EFE7", x, 3.1, ZB + 0.2 - 0.5, { rx: -TILT });            // the window's mullions (tilted)
    K.box(W, 0.14, 0.2, "#F3EFE7", 0, 3.1, ZB + 0.2 - 0.5, { rx: -TILT });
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
    // (the carpet itself is a textured plane — floors(); here: two deep steps at the front, the rounded white rim, the
    //  red banquettes that follow the pit's curve — left side, round the back corners, along the window — + the front pair)
    for (let k = 0; k < 2; k++) K.box(PIT.stepW * 2, 0.3, 0.5, k ? "#F7F4EE" : "#EFEAE1", 0, PIT.y + 0.15 + k * 0.3 - 0.15, PIT.z1 + 0.25 + k * 0.5);
    for (let k = 0; k < 2; k++) K.box(PIT.stepW * 2, 0.025, 0.06, "#C9A86A", 0, PIT.y + 0.3 + k * 0.3, PIT.z1 + 0.03 + k * 0.5, { metal: 0.6, rough: 0.35 });   // (brass nosings)
    const path = pitPath();
    for (const g of path) {
        const { x, z, a: ang, len, i } = g, nx = Math.sin(ang), nz = Math.cos(ang);          // (n = inward, toward the pit's middle)
        // the rim (outside the banquettes): white, a pale cap at the floor's edge
        K.box(len + 0.04, -PIT.y + 0.05, 0.3, "#F3EFE7", x - nx * 0.15, PIT.y / 2, z - nz * 0.15, { ry: ang });
        K.box(len + 0.04, 0.05, 0.36, "#FFFFFF", x - nx * 0.15, 0.04, z - nz * 0.15, { ry: ang });
        if (g.seat) {
            // the seat cushion (two reds, tufted segments) + the tall upholstered back against the rim
            K.box(len - 0.03, 0.42, 0.75, i % 2 ? "#D32F2F" : "#C62828", x + nx * 0.375, PIT.y + 0.21, z + nz * 0.375, { ry: ang, rough: 0.9 });
            K.box(len - 0.02, 0.62, 0.2, i % 2 ? "#B71C1C" : "#A31515", x + nx * 0.1, PIT.y + 0.69, z + nz * 0.1, { ry: ang, rough: 0.9 });
            K.box(len - 0.02, 0.06, 0.22, "#8E1212", x + nx * 0.1, PIT.y + 1.03, z + nz * 0.1, { ry: ang });
        }
    }
    const seatBox = (x0, x1, z0, z1, id) => col(id, x0, x1, z0, z1);
    seatBox(PIT.x0, PIT.x0 + 0.75, PIT.z0 + PIT.r, PIT.z1 - 0.2, "banqL");
    seatBox(PIT.x1 - 0.75, PIT.x1, PIT.z0 + PIT.r, PIT.z1 - 0.2, "banqR");
    seatBox(PIT.x0 + PIT.r, PIT.x1 - PIT.r, PIT.z0, PIT.z0 + 0.75, "banqB");
    seatBox(PIT.x0, PIT.x0 + PIT.r, PIT.z0, PIT.z0 + PIT.r * 0.7, "banqCL"); seatBox(PIT.x1 - PIT.r, PIT.x1, PIT.z0, PIT.z0 + PIT.r * 0.7, "banqCR");
    // the front pair, either side of the steps (facing the window)
    for (const [x0, x1, id] of [[PIT.x0, -PIT.stepW - 0.1, "banqFL"], [PIT.stepW + 0.1, PIT.x1, "banqFR"]]) {
        const cx = (x0 + x1) / 2;
        K.box(x1 - x0, 0.42, 0.75, "#D32F2F", cx, PIT.y + 0.21, PIT.z1 - 0.375, { rough: 0.9 }).box(x1 - x0, 0.62, 0.2, "#B71C1C", cx, PIT.y + 0.69, PIT.z1 - 0.1, { rough: 0.9 });
        col(id, x0, x1, PIT.z1 - 0.75, PIT.z1);
    }
    // the pit's front wall (under the upper floor's edge) beside the steps
    for (const s of [-1, 1]) K.box(PIT.x1 - PIT.stepW, -PIT.y + 0.05, 0.12, "#F3EFE7", s * (PIT.stepW + (PIT.x1 - PIT.stepW) / 2), PIT.y / 2, PIT.z1 + 0.06);
    // warm globe lamps at the pit's four corners (+ one warm light over it)
    for (const [x, z] of [[PIT.x0 - 0.8, PIT.z0 + 0.4], [PIT.x1 + 0.8, PIT.z0 + 0.4], [-W / 2 + 2.2, PIT.z1 + 1.2], [W / 2 - 2.2, PIT.z1 + 1.2]]) {
        K.cyl(0.03, 0.03, 1.5, "#CFD8DC", x, 0.75, z, { seg: 6, metal: 0.8, rough: 0.3 }).cyl(0.22, 0.26, 0.05, "#CFD8DC", x, 0.03, z, { metal: 0.8, rough: 0.3 });
        K.sph(0.26, "#FFE6B0", x, 1.62, z, { emissive: true });
    }
    {
        const L = new THREE.PointLight("#FFD9A6", 7, 16, 1.6); L.position.set(0, 3.2, (PIT.z0 + PIT.z1) / 2); L.name = "hotel_pitLight"; rt.add(L);
    }
    // the balconies: an upper walkway along both side walls, a white curved parapet that rounds off toward the window
    for (const s of [-1, 1]) {
        const xe = s * (W / 2 - 1.7);
        K.box(1.7, 0.25, 12, "#F3EFE7", s * (W / 2 - 0.85), 3.3, -2.0).box(0.16, 0.95, 12, "#FAFAFA", xe, 3.9, -2.0).box(0.3, 0.06, 12, "#FFFFFF", xe, 4.4, -2.0);
        for (let k = 0; k < 6; k++) {               // (the rounded end: a quarter circle back to the wall)
            const a0 = (k + 0.5) / 6 * Math.PI / 2, rr = 1.7, cx = s * (W / 2), cz = -8.0;
            const x = cx - s * Math.cos(a0) * rr, z = cz - Math.sin(a0) * rr;
            K.box(0.16, 0.95, 0.46, "#FAFAFA", x, 3.9, z, { ry: s * a0 }).box(0.3, 0.06, 0.48, "#FFFFFF", x, 4.4, z, { ry: s * a0 });
        }
        K.box(1.7, 0.25, 1.7, "#F3EFE7", s * (W / 2 - 0.85), 3.3, -8.85);
    }
    for (const t of TABLES) {
        K.cyl(0.55, 0.55, 0.05, "#FAFAFA", t.x, PIT.y + 0.72, t.z, { seg: 20 }).cyl(0.06, 0.32, 0.7, "#FAFAFA", t.x, PIT.y + 0.36, t.z);
        K.cyl(0.04, 0.04, 0.2, "#4E342E", t.x - 0.18, PIT.y + 0.85, t.z).cyl(0.04, 0.04, 0.2, "#4E342E", t.x + 0.18, PIT.y + 0.85, t.z);   // (the two Cokes)
        col("table" + t.x, t.x - 0.5, t.x + 0.5, t.z - 0.5, t.z + 0.5);
    }
    // the board: on two white posts at the lounge's front edge, facing the doors
    // (hung from the vault on two steel rods)
    const top = BOARD.y + BOARD.h / 2 + 0.2;
    K.box(BOARD.w + 0.4, BOARD.h + 0.4, 0.2, "#2B2D31", BOARD.x, BOARD.y, BOARD.z).box(0.06, CEIL - top + 0.4, 0.06, "#B0BEC5", BOARD.x - BOARD.w / 2 + 0.6, (CEIL + 0.4 + top) / 2, BOARD.z, { metal: 0.7, rough: 0.3 }).box(0.06, CEIL - top + 0.4, 0.06, "#B0BEC5", BOARD.x + BOARD.w / 2 - 0.6, (CEIL + 0.4 + top) / 2, BOARD.z, { metal: 0.7, rough: 0.3 });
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
    TUBES.forEach((t, k) => {
        const txt = k === 0 ? "TO TERMINAL 4½" : "TO THE ROOMS";
        const s = canvasPlane(rt.set, 3.0, 0.7, (g, w, h) => { g.fillStyle = "#C62828"; g.fillRect(0, 0, w, h); drawLines(g, txt, w / 2, h / 2, Math.round(h * 0.42), "#FFF8E1", { maxW: w * 0.92 }); }, { px: 512 });
        s.mesh.position.set(t.x, 3.75, t.z + 0.25); rt.add(s.mesh);
    });
    { const s = canvasPlane(rt.set, 4.2, 0.8, (g, w, h) => { g.fillStyle = "#FBF8F1"; g.fillRect(0, 0, w, h); drawLines(g, "TKA · FRONT DESK", w / 2, h / 2, Math.round(h * 0.42), "#C62828", { maxW: w * 0.94, font: "Georgia, serif" }); }, { px: 512 });
      s.mesh.position.set(DESKP.x, 3.75, DESKP.z + 2.42); s.mesh.rotation.y = Math.PI; rt.add(s.mesh); }
    // the board + its first rows
    D.board = makeBoard(rt);
    D.slot = 0;
    rt.seeded("board0", () => D.board.set(boardRows(Math.random)));
    D.board.draw();
    // the cast (an instanced crowd) — the dates (two tables) + the mother two sofas away + a plane-spotter
    D.pitY = PIT.y;
    buildDates(rt, npc, PIT);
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
    // in from the terminal's tube: out of the left tube's mouth, facing the lobby
    if (rt.opts && rt.opts.via === "tube") { rt.lulu.obj.position.set(TUBES[0].x + 0.4, 0, TUBES[0].z + 1.6); rt.lulu.obj.rotation.y = 0.6; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = 0.6; }
}

/** ✋ to sit: the banquettes + the bar stools (features/usables: one ✋, her pose, friends see her sit). */
function useThings(rt) {
    const U = ctx.usables;
    if (!U || !U.attach) return;
    const y = PIT.y;
    const seats = [
        ["bqL1", PIT.x0 + 0.4, -5.0, Math.PI / 2, "banqL"], ["bqL2", PIT.x0 + 0.4, -6.6, Math.PI / 2, "banqL"],
        ["bqR1", PIT.x1 - 0.4, -5.0, -Math.PI / 2, "banqR"], ["bqFL", -4.1, PIT.z1 - 0.4, Math.PI, "banqFL"], ["bqFR", 4.1, PIT.z1 - 0.4, Math.PI, "banqFR"],
    ];
    for (const [id, x, z, ry, c] of seats) {
        const sx = x + Math.sin(ry) * 0.75, sz = z + Math.cos(ry) * 0.75;
        U.attach(rt, { id, kind: "sit", what: "couch", label: s => ic(s ? "up" : "sit", s ? "Stand up" : "Sink into the lounge"), x: sx, z: sz, r: 0.8, seat: { x, y, z, ry }, col: c,
            onUse: (r, u, s, remote) => { if (!remote && s) { r.bubble(pick(LINES.lounge), r.lulu.obj, 2.6); emit("hotel:sit", { id }); } } });
    }
    for (const [i, st] of rt.data.stools.entries()) U.attach(rt, { id: "stool" + i, kind: "sit", what: "chair", label: s => ic(s ? "up" : "sit", s ? "Stand up" : "Sit at the bar"), x: st.x + 0.6, z: st.z, r: 0.6, seat: { x: st.x, z: st.z, ry: -Math.PI / 2 }, col: "stool" + i });
}

function hots(rt) {
    const D = rt.data;
    const deskLine = pool(LINES.desk), barLine = pool(LINES.bar), boardLine = pool(LINES.board), tubeLine = pool(LINES.tube);
    rt.hot({ id: "desk", who: "doris", x: DESKP.x, z: DESKP.z - 1.0, r: 1.6, label: ic("bell", "Talk to Doris"),
        action: async r => {
            await r.say(DESK.name, deskLine(), { emoji: "🛎️", person: r.byId.doris });
            if (ctx.hotel && ctx.hotel.desk) return ctx.hotel.desk(r);
            await r.say(DESK.name, LINES.deskSoon, { emoji: "🛎️", person: r.byId.doris });
        } });
    rt.hot({ id: "bar", who: "sid", x: BARP.x + 2.3, z: BARP.z + 1.9, r: 1.4, label: ic("cup", "Order at the bar"),
        action: async r => {
            const i = await r.choose(BAR.name, barLine(), ["Order a seltzer · 2", "Order a Shirley Temple · 3", "Just look"], { emoji: "🥤", person: r.byId.sid });
            if (i < 0 || i > 1) return;
            const cost = i ? 3 : 2;
            if (!r.pay(cost)) { r.bubble("…I'll just smell the seltzer.", r.lulu.obj, 2.4); return; }
            emit("hotel:order", { what: i ? "shirley" : "seltzer", cost });
            r.bubble(i ? "A THIRD cherry. Sid, you're a legend." : "The story was about 1962. It was a good story.", r.lulu.obj, 3);
        } });
    rt.hot({ id: "board", x: BOARD.x, z: BOARD.z + 1.6, r: 1.6, label: ic("plane", "Read the board"),
        action: r => { const row = D.board.rows[Math.floor(Math.random() * D.board.rows.length)]; r.bubble(row ? `${row[0]}: ${row[2]}. …${boardLine()}` : boardLine(), r.lulu.obj, 3.2); emit("hotel:readBoard", {}); } });
    const stay = () => (ctx.hotel && ctx.hotel.stay ? ctx.hotel.stay() : null);
    // the left tube: the red-carpet walk to Terminal 4½ (index.js › toTerminal: a soft cut into the terminal hall)
    rt.hot({ id: "tube0", x: TUBES[0].x, z: TUBES[0].z + 1.2, r: 1.5, label: ic("walk", "Walk to Terminal 4½"), action: r => (ctx.hotel && ctx.hotel.toTerminal ? ctx.hotel.toTerminal(r) : r.bubble(tubeLine(), r.lulu.obj, 2.8)) });
    // the right tube: up to her room (with a key from the desk)
    rt.hot({ id: "tube1", x: TUBES[1].x, z: TUBES[1].z + 1.2, r: 1.5, label: () => ic(stay() ? "key" : "walk", stay() ? `Ride up to room ${stay().room}` : "Look down the tube"),
        action: r => (stay() ? goRoom(r) : r.bubble(tubeLine(), r.lulu.obj, 2.8)) });
    roomHots(rt, TUBES[1]);
    rt.hot({ id: "poolLift", x: LIFT_IN.x + 1.0, z: LIFT_IN.z, r: 1.3, label: ic("up", "Ride up to the pool"), action: r => goPool(r) });
    poolHots(rt, LIFT_IN);
    // (the seats' stock first-time lines are stage directions — "*sits*": the hotel's seats speak through their own onUse)
    for (const u of rt.data.usables || []) u.used = Math.max(1, u.used | 0);
    rt.hot({ id: "shoot", x: 3.6, z: 2.6, r: 1.3, label: ic("camera", "Watch the photo shoot"), action: r => r.say(SHOOT.name, "You! In the teal! Step left — you're in the shot. …Actually stay. You make it look busy. Mazel tov to THEM, not you.", { emoji: "📸", person: r.byId.photog }) });
    rt.hot({ id: "crew", x: 4.8, z: 5.6, r: 1.3, label: ic("talk", "Talk to the stewardess"), action: r => r.say("A TKA stewardess", pick(CREW), { emoji: "✈️", person: r.byId.crew }) });
    rt.hot({ id: "window", x: -6.5, z: ZB + 1.6, r: 1.5, label: ic("talk", "Talk to the plane-spotter"),
        action: r => r.say("A plane-spotter", pick(["That's a Kugel Air 7-Shmear-7. You can tell by the… everything.", "I've been coming here since 1974. The planes change. The carpet doesn't.", "Shh. A heavy is coming in. …It's a seagull."]), { emoji: "🔭", person: r.byId.spotter }) });
}

/** The room's life — on the shared clock online (rt.moment / rt.every: the same date, the same board, every screen). */
function life(rt) {
    const D = rt.data;
    rt.every(11, 17, r => { r.bubble(pick(SHOOT.lines), r.data.photog.p.obj, 2.8); r.data.flashT = 0.12; }, { first: 6 });
    rt.every(17, 25, r => r.bubble(pick(TOURISTS), Math.random() < 0.5 ? r.data.tourist.p.obj : r.data.tourist2.p.obj, 2.8), { first: 11 });
    rt.every(26, 36, r => r.bubble(pick(CREW), r.data.crew.p.obj, 2.8), { first: 17 });
    rt.every(24, 34, r => r.bubble(pick(["Gorgeous.", "Kugel Air 18, cleared for takeoff. I'm not ATC. I just say it.", "Noted."]), r.data.spotter.p.obj, 2.6), { first: 20 });
}

function tick(rt, dt) {
    const D = rt.data;
    if (!D.board) return;
    // the board flips to a new set of rows every FLAP.every s (on the shared beat online)
    rt.moment("board", FLAP.every * 0.8, FLAP.every * 1.2, dt, () => { D.slot++; D.board.set(boardRows(Math.random)); });
    D.board.tick(dt);
    roomTick(rt, dt);
    poolTick(rt, dt);
    datesTick(rt, dt);
    // the cast: only the zone she's in is drawn (the lobby / the pool deck / her room — each out of the others' sight)
    if (D.crowd) {
        const zone = D.inRoom ? "room" : D.atPool ? "pool" : "lobby";
        for (const a of D.crowd.agents) a.scale = (a.zone || "lobby") === zone ? 1 : 0.0001;
        D.crowd.update(dt, rt.set.camera);
        hatsTick(rt);
    }
    // the wedding shoot's flash
    if (D.flashT > 0) { D.flashT -= dt; if (D.flash) D.flash.intensity = Math.max(0, D.flashT) * 40; }
}

export const LOBBY_DEF = defineInterior({
    id: "hotelLobby", name: NAME, short: "the hotel", emoji: "", title: "THE TKA HOTEL", model: "hotel_lobbykit",
    tagline: "The Flight Center · since 1962", models: ["npcWoman", "npcMan", "luluPerson"], light: "indoor",
    get ceil() { const r = current(), d = r && r.data; return d && d.inRoom ? 3.0 : d && d.atPool ? 9.0 : CEIL - 0.8; },      // (her room's ceiling is lower)
    cam: { dist: 7.4, height: 4.4 }, walkSpeed: 3.4,
    ground: (x, z) => groundAt(x, z),
    build, tick,
    dispose(rt) { if (rt && rt.data && rt.data.bedCam) bedCam(rt, false); if (rt && rt.data && rt.data.crowd) rt.data.crowd.dispose(); },
});
