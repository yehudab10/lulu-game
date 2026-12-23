// features/casino/floor.js — 🎰 THE FLOOR IS ALIVE (golden rule 12 (c): nothing stands like a post): a lamp on top of every
// cabinet that chases round the banks and flashes when someone wins (ONE instanced mesh), three regulars at the machines
// who pull, win ("Yes!" + a cheer + their lamp flashing + a ding) or groan, and Malky with the soft-drinks tray walking a
// loop round the floor. Online, it all runs on the room's shared clock (rt.moment / rt.seeded / roomClock): everyone in
// the casino sees the same pulls, the same wins, Malky in the same place.
import * as THREE from "three";
import { roomClock } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { BANKS, BJ_TABLE, ROUL_TABLE, CRAPS_TABLE, HE_TABLE } from "./room.js";

const F = { lamps: null, cab: [], flash: [], step: -1, regs: [], waitress: null, path: [], len: 0 };
const C_ON = new THREE.Color("#FFF3C4"), C_OFF = new THREE.Color("#6A5A3A"), C_WIN = new THREE.Color("#FF4F9A"), C_WIN2 = new THREE.Color("#FFD54F"), M = new THREE.Matrix4();
const REGULARS = [
    { id: "reg0", key: "npcMan", name: "Hershel", colors: { Top: "#00695C", Bottom: "#37474F" } },
    { id: "reg1", key: "npcWoman", name: "Bracha", colors: { Top: "#AD1457", Bottom: "#263238", Hair: "#9E9E9E" } },
    { id: "reg2", key: "npcMan", name: "Yankel", colors: { Top: "#F9A825", Bottom: "#3E2723" } },
];
const TABLES_AT = [BJ_TABLE, ROUL_TABLE, CRAPS_TABLE, HE_TABLE].map(T => [T.x, T.z]);
const WIN = ["Yes!", "Ha!", "Again!", "I knew it!"], LOSE = ["Oy.", "Nu.", "Again…", "Feh."];
const pick = a => a[Math.floor(Math.random() * a.length)];

/** Build the floor's life into the casino room (room.js build → index.js). */
export function floorBuild(rt) {
    F.cab = []; F.flash = []; F.step = -1; F.regs = [];
    for (const b of BANKS) for (let i = 0; i < 4; i++) F.cab.push({ x: b.x - 1.65 + i * 1.1, z: b.z - 0.9, bank: b.id });
    const lamps = new THREE.InstancedMesh(rt.own(new THREE.BoxGeometry(0.86, 0.07, 0.62)), rt.own(new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false })), F.cab.length);
    F.cab.forEach((c, i) => { M.makeTranslation(c.x, 1.84, c.z); lamps.setMatrixAt(i, M); lamps.setColorAt(i, C_OFF); F.flash.push(0); });
    lamps.name = "casino_lamps"; rt.add(lamps); F.lamps = lamps;
    // the regulars: at the first cabinet of each bank (Mrs. Feder has the pickles' second; Lulu plays the third)
    REGULARS.forEach((R, i) => {
        const cab = F.cab[i * 4 + (i === 0 ? 3 : 0)];
        const q = rt.person(R.id, R.key, { x: cab.x, z: cab.z + 1.05, ry: Math.PI }, { name: R.name, colors: R.colors, pose: { sit: true }, stool: true });
        F.regs.push({ q, cab: F.cab.indexOf(cab), pull: 0 });
    });
    // Malky with the soft-drinks tray: a loop round the floor (between the door, the banks and the tables)
    F.path = [[-4.2, 3.4], [8.4, 3.4], [8.4, -6.4], [-6.4, -6.4]].map(([x, z]) => new THREE.Vector2(x, z));      // (the front aisle, down the right, the back aisle — and back the same way)
    F.len = 0; for (let i = 0; i < F.path.length - 1; i++) F.len += F.path[i].distanceTo(F.path[i + 1]);
    F.waitress = rt.person("malky", "npcWoman", { x: F.path[0].x, z: F.path[0].y, ry: 0 }, { name: "Malky", colors: { Top: "#FFFFFF", Bottom: "#1A237E", Hair: "#5D4037" }, pose: { walk: true }, faceLulu: false, r: 0.3 });
    rt.hot({ id: "malky", x: 0, z: 0, r: 1.2, who: "malky", track: true, label: () => "🥤 Take a seltzer", action: r => { r.bubble(pick(["Seltzer, on the house. Everything else, not.", "Diet or regular? We only have regular. It's seltzer."]), F.waitress.p.obj, 2.6); tone(900, 0.05, "triangle", 0.04); } });
}

/** Where Malky is at time t (s): she walks 1.1 m/s along the aisles and back — the same on every screen online. */
function walkerAt(t, out) {
    let d = ((t * 1.1) % (2 * F.len) + 2 * F.len) % (2 * F.len);
    const back = d > F.len; if (back) d = 2 * F.len - d;
    for (let i = 0; i < F.path.length - 1; i++) {
        const a = F.path[i], b = F.path[i + 1], L = a.distanceTo(b);
        if (d <= L || i === F.path.length - 2) {
            const u = Math.min(1, d / L); out.x = a.x + (b.x - a.x) * u; out.z = a.y + (b.y - a.y) * u;
            out.ry = back ? Math.atan2(a.x - b.x, a.y - b.y) : Math.atan2(b.x - a.x, b.y - a.y); return out;
        }
        d -= L;
    }
    return out;
}
const W = { x: 0, z: 0, ry: 0 };

/** One frame of the floor. */
export function floorTick(rt, dt) {
    if (!F.lamps) return;
    const T = roomClock(), t = T != null ? T / 1000 : rt.t;
    // the chase: one lamp in three lit, stepping ~4 times a second; a winner's lamp flashes pink / gold
    const k = Math.floor(t * 4) % 3;
    let dirty = false;
    for (let i = 0; i < F.cab.length; i++) {
        if (F.flash[i] > 0) { F.flash[i] -= dt; F.lamps.setColorAt(i, Math.floor(F.flash[i] * 10) % 2 ? C_WIN : C_WIN2); dirty = true; continue; }
        if (k !== F.step) { F.lamps.setColorAt(i, (i % 3) === k ? C_ON : C_OFF); dirty = true; }
    }
    F.step = k;
    if (dirty && F.lamps.instanceColor) F.lamps.instanceColor.needsUpdate = true;
    // the regulars: every few seconds one of them pulls; now and then a win (the room's dice — the same for everyone)
    rt.moment("regulars", 3, 6, dt, () => {
        const R = F.regs[Math.floor(Math.random() * F.regs.length)];
        if (!R || rt.disposed) return;
        R.pull = 0.35;
        const won = Math.random() < 0.22;
        if (won) {
            F.flash[R.cab] = 2.2;
            R.q.pose = { sit: true, cheer: true };
            rt.timers.push({ once: true, t: 1.6, gate: false, fn: () => { R.q.pose = { sit: true }; } });
            if (Math.random() < 0.5) rt.bubble(pick(WIN), R.q.p.obj, 1.6);
            const d = Math.hypot(rt.lulu.obj.position.x - F.cab[R.cab].x, rt.lulu.obj.position.z - F.cab[R.cab].z);
            if (d < 9) for (let i = 0; i < 3; i++) tone(988 + i * 120, 0.06, "triangle", 0.03 * (1 - d / 10), 0, i * 0.08);
        } else if (Math.random() < 0.18) rt.bubble(pick(LOSE), R.q.p.obj, 1.4);
    });
    // chips clicking at the tables when she's near one (not while she plays: the game has its own sounds), and now and then a
    // distant jackpot bell somewhere on the floor — a far cabinet's lamp flashes with it
    rt.moment("chips", 2.5, 5, dt, () => {
        if (rt.mode || rt.disposed) return;
        const p = rt.lulu.obj.position, d = Math.min(...TABLES_AT.map(([x, z]) => Math.hypot(p.x - x, p.z - z)));
        if (d > 7) return;
        const v = 0.022 * (1 - d / 8), n = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) tone(2400 + Math.random() * 900, 0.018, "square", v, 0, i * (0.05 + Math.random() * 0.05));
    });
    rt.moment("farBell", 60, 120, dt, () => {
        if (rt.disposed) return;
        const i = Math.floor(Math.random() * F.cab.length), c = F.cab[i];      // (the room's dice: the same cabinet on every screen)
        F.flash[i] = 3;
        const p = rt.lulu.obj.position, d = Math.hypot(p.x - c.x, p.z - c.z);
        if (d < 5) return;                                                       // (a far bell only; a near one would be a regular's)
        if (!rt.mode) for (let i = 0; i < 8; i++) tone(1568, 0.05, "square", 0.012, 0, i * 0.13);
    });
    for (const R of F.regs) if (R.pull > 0) { R.pull -= dt; R.q.p.obj.rotation.x = R.pull > 0 ? -0.12 * Math.sin((0.35 - R.pull) / 0.35 * Math.PI) : 0; }
    // Malky walks her loop
    if (F.waitress) {
        walkerAt(t, W);
        const o = F.waitress.p.obj;
        o.position.x = W.x; o.position.z = W.z; o.rotation.y = W.ry;
        const h = rt.hots.find(h => h.id === "malky"); if (h) { h.x = W.x; h.z = W.z; }
    }
}
export function floorDispose() { F.lamps = null; F.regs = []; F.waitress = null; }
export const floorDebug = { F, walkerAt };
