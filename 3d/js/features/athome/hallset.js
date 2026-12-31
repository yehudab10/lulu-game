// features/athome/hallset.js — CITY HALL, THE LOBBY (3.1; the regular game's is cityhall/lobby.js: its marble, its 37, its windows), with the hundred people it's always had in Story Mode. Bodies and things only.
//     await needHall();  const H = new Hall(own)     H.g · H.desk: [x, z] of Mrs. Fein's desk · H.S: her switchboard (boardset.js), H.blinks(t) · H.people (fivemin/crowd.js) · H.update(dt) · H.lights(set) · H.D: the desk, and all that's on it · H.gold = true: forty gold lamps
import * as THREE from "three";
import { Bag } from "../fivemin/guests.js";
import { crowd, readyCrowd } from "../fivemin/crowd.js";
import { BoardSet, GOLD } from "./boardset.js";
import { HOLES } from "./calls.js";
import { isWide } from "./still.js";
import { pic } from "./front.js";
const PI = Math.PI;
export const needHall = () => readyCrowd();
export const DESK = 0.76, W = 5.2, BACK = -10.5, FRONT = 5.5, HIGH = 4.6;
export const marble = () => pic(256, 256, (x, w) => { x.fillStyle = "#E9DFCB"; x.fillRect(0, 0, w, w); x.strokeStyle = "rgba(130,118,100,.22)"; x.lineWidth = 2; for (let k = 0; k < 5; k++) { let a = k * 57 % w, b = 0; x.beginPath(); x.moveTo(a, b); for (let s = 0; s < 8; s++) { a += (s * 29 + k * 13) % 23 - 11; b += w / 8; x.lineTo(a, b); } x.stroke(); } x.strokeStyle = "rgba(80,70,60,.42)"; x.lineWidth = 3; x.strokeRect(1, 1, w - 2, w - 2); x.fillStyle = "#6B5543"; for (const [a, b] of [[0, 0], [w, 0], [0, w], [w, w]]) { x.beginPath(); x.moveTo(a, b - 24); x.lineTo(a + 24, b); x.lineTo(a, b + 24); x.lineTo(a - 24, b); x.fill(); } });
export const words = (w, h, bg, L) => pic(w, h, x => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.textAlign = "center"; x.textBaseline = "middle"; for (const [t, y, s, c] of L) { x.fillStyle = c; x.font = `700 ${s}px Fredoka, Arial`; x.fillText(t, w / 2, y); } });
/** MRS. FEIN AT HER DESK, UPRIGHT, with the board behind her: what she says stands at the top of the picture (two lines of it end at 163 px, on any screen), so the lens looks up just as far as it takes for the 37 to be under that;
 *  on a tall screen the NOW SERVING, too. (3.56: the top of the 37 above the floor.) → a shot, as in walkin.js */
export const atDesk = (x = 0.10, z = -0.56) => { const E = [0.12, 1.42, 1.22], f = 47, H = innerHeight, P = Math.min(214, H * 0.275), up = Math.atan((3.56 - E[1]) / (E[2] - BACK - 0.12)) - Math.atan((1 - 2 * P / H) * Math.tan(f * PI / 360)); return [...E, x, E[1] + Math.tan(up) * (E[2] - z), z, f]; };
export class Hall {
    constructor(own, { low = false } = {}) {
        const g = this.g = new THREE.Group(), b = new Bag(), std = o => own(new THREE.MeshStandardMaterial({ roughness: 0.9, ...o })), plane = (w, h, m, x, y, z, ry = 0, rx = 0) => { const q = new THREE.Mesh(own(new THREE.PlaneGeometry(w, h)), m); q.position.set(x, y, z); q.rotation.set(rx, ry, 0, "YXZ"); q.receiveShadow = true; g.add(q); return q; }, L = FRONT - BACK, mid = (FRONT + BACK) / 2; this.desk = [0, 0]; this.t = 0;
        { const t = own(marble()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(W * 2 / 1.3, L / 1.3); this.floor = plane(W * 2, L, std({ map: t, roughness: 0.45 }), 0, 0, mid, 0, -PI / 2); }
        plane(W * 2, L, std({ color: "#F0E4CC" }), 0, HIGH, mid, 0, PI / 2); const wall = std({ color: "#E6D6B6" }); plane(W * 2, HIGH, wall, 0, HIGH / 2, BACK); for (const s of [-1, 1]) plane(L, HIGH, wall, s * W, HIGH / 2, mid, -s * PI / 2);
        // the way in, behind her: two glass doors and the street's light
        plane(W * 2, HIGH, std({ map: own(pic(512, 230, (x, w, h) => { x.fillStyle = "#E6D6B6"; x.fillRect(0, 0, w, h); x.fillStyle = "#6E4A32"; x.fillRect(0, h - 58, w, 58); x.fillRect(150, 40, 212, h - 40); const G = x.createLinearGradient(0, 40, 0, h); G.addColorStop(0, "#CFE6EE"); G.addColorStop(1, "#F2E4BC"); x.fillStyle = G; for (const a of [160, 262]) x.fillRect(a, 50, 90, h - 60); x.fillStyle = "#6E4A32"; for (const a of [160, 262]) x.fillRect(a, 140, 90, 6); })) }), 0, HIGH / 2, FRONT, PI);
        const wood = "#6E4A32", brass = "#C39A45"; for (const s of [-1, 1]) { b.box(0.05, 1.05, L, wood, s * (W - 0.02), 0.52, mid).box(0.09, 0.06, L, "#8A6042", s * (W - 0.03), 1.07, mid); for (const z of [-8.2, -5.4, -2.6]) b.cyl(0.24, 0.27, HIGH - 0.5, "#EFE3CB", s * 4.55, HIGH / 2, z, 0, 0, 0, 16).cyl(0.36, 0.30, 0.22, brass, s * 4.55, HIGH - 0.30, z, 0, 0, 0, 16).cyl(0.34, 0.38, 0.24, "#CDBB97", s * 4.55, 0.12, z, 0, 0, 0, 16); }
        // the windows at the far end, three of them, and over them the 37
        b.box(6.6, 1.06, 0.6, wood, 0, 0.53, BACK + 0.55).box(6.7, 0.06, 0.7, "#D9C8A6", 0, 1.08, BACK + 0.55); for (const x of [-2.1, 0, 2.1]) { b.box(1.9, 0.10, 0.10, brass, x, 2.55, BACK + 0.5).box(1.8, 1.42, 0.02, "#F7E2B0", x, 1.82, BACK + 0.10); for (const u of [-0.95, 0.95]) b.box(0.09, 1.5, 0.12, wood, x + u, 1.82, BACK + 0.5); for (let i = 0; i < 9; i++) b.box(0.022, 0.36, 0.022, brass, x - 0.8 + i * 0.2, 2.35, BACK + 0.52); }
        plane(2.7, 1.30, own(new THREE.MeshBasicMaterial({ map: own(words(540, 260, "#1B1512", [["NOW SERVING", 52, 50, "#FF8A65"], ["37", 162, 170, "#FF5A3C"]])), toneMapped: false })), 0, 3.42, BACK + 0.12); b.box(2.86, 1.46, 0.06, "#3A2A20", 0, 3.42, BACK + 0.06);
        // the benches: along both sides, everybody looks across the aisle
        const seats = []; for (const s of [-1, 1]) for (let r = 0; r < 4; r++) { const x = s * (1.62 + r * 0.82); b.box(0.44, 0.06, 6.9, "#8A5C3C", x, 0.44, -5.9).box(0.06, 0.48, 6.9, "#7A4E32", x + s * 0.23, 0.72, -5.9); for (const z of [-9.1, -6.9, -4.8, -2.7]) b.box(0.40, 0.42, 0.06, "#5E3B26", x, 0.21, z); for (let i = 0; i < 13; i++) seats.push([x, -9.05 + i * 0.525 + (r % 2) * 0.10, -s * PI / 2]); }
        const n = low ? 70 : 100, c = this.people = crowd({ n, area: [-W + 0.6, W - 0.6, BACK + 1.2, -2.2], things: [], cast: [], seed: 11, shadow: !low }); seats.sort((p, q) => q[1] - p[1] || Math.abs(p[0]) - Math.abs(q[0])); this.waiting = c.people.slice(0, seats.length); this.waiting.forEach((p, i) => { const [x, z, h] = seats[i], q = (i * 7919 % 97) / 97; c.put(p, x, z, h + (q - 0.5) * 0.5); c.set(p, { sit: 1, armL: 0.42, armR: 0.42, lean: -0.04 + 0.08 * q, pitch: 0.10 + 0.22 * ((i * 31 % 17) / 17), yaw: (q - 0.5) * 0.9 }); }); c.update(0.01); g.add(c.obj);
        // her desk, her sign, what's on it
        const d = new Bag(), D = this.D = new THREE.Group(); g.add(D); d.box(1.50, 0.05, 0.72, "#A9713F", 0, DESK - 0.025, 0).box(1.40, 0.66, 0.04, "#8A5C3C", 0, 0.38, 0.28).box(0.36, 0.66, 0.60, "#94633F", -0.54, 0.38, 0).box(0.36, 0.66, 0.60, "#94633F", 0.54, 0.38, 0).box(0.58, 0.02, 0.10, wood, 0.10, DESK + 0.01, 0.24);
        { const m = plane(0.52, 0.13, std({ map: own(words(420, 105, "#33251D", [["MRS. FEIN", 56, 64, "#F3D58A"]])) }), 0.10, DESK + 0.080, 0.262, 0, -0.16); m.castShadow = true; D.add(m); d.box(0.545, 0.150, 0.014, wood, 0.10, DESK + 0.076, 0.250, -0.16); }
        for (let i = 0; i < 7; i++) d.box(0.21, 0.012, 0.29, i % 2 ? "#F3EAD6" : "#E6D9BC", 0.54 + 0.008 * Math.sin(i * 3), DESK + 0.008 + i * 0.012, 0.06, 0, 0.06 * Math.sin(i * 5)); d.cyl(0.042, 0.042, 0.19, "#3F6F74", -0.62, DESK + 0.095, -0.10, 0, 0, 0, 16).cyl(0.036, 0.042, 0.05, "#E8E0CC", -0.62, DESK + 0.215, -0.10, 0, 0, 0, 16).box(0.26, 0.004, 0.20, "#D9B87A", -0.12, DESK + 0.003, -0.10, 0, 0.12);
        // the switchboard: as wide as a piano (held upright, the picture has room for half of that)
        const S = this.S = new BoardSet({ add: o => D.add(o) }, own, true); this.case = {}; for (const wide of [false, true]) { const q = new Bag(), n = wide ? 12 : 6, w = n * 0.10 + 0.09, h = wide ? 0.55 : 0.90; q.box(w + 0.06, 0.70, 0.46, "#7A4E32", 0, 0.35 - 1.02, -0.20).box(w + 0.10, 0.05, 0.52, "#94633F", 0, 0.72 - 1.02, -0.17).box(w + 0.02, h, 0.10, "#5E3B26", 0, 0.03 - h / 2, -0.075).box(w + 0.08, 0.05, 0.16, "#94633F", 0, 0.055, -0.07); const m = q.done("Case"); own(m.geometry); S.g.add(m); this.case[wide] = m; }
        { const m = d.done("Desk"); own(m.geometry); D.add(m); }
        { const m = b.done("Hall"); own(m.geometry); g.add(m); } this.col = new THREE.Color(); this.lays();
    }
    lays() { const w = isWide(), S = this.S; S.lay(w); for (const k of [false, true]) this.case[k].visible = k === w; const h = w ? 0.49 : 0.86; S.g.position.set(w ? 1.36 : 0.72, 0.80 + h, w ? -0.30 : -0.42); S.g.rotation.set(0, w ? -0.42 : -0.30, 0); for (const m of Object.values(this.case)) m.position.y = -(0.80 + h) + 1.02; }
    /** all of them, all the time */
    blinks(t) { const S = this.S; if (this.gold) { for (let i = 0; i < HOLES; i++) S.lamp(i, { col: GOLD }); S.draw(); return; } for (let i = 0; i < HOLES; i++) { const k = Math.sin(t * (6.5 + (i * 7 % 5) * 0.7) + i * i * 1.7 + i * 2.3) > -0.05; S.lamp(i, { col: this.col.set(k ? "#FFE9A8" : "#4A3626"), sx: k ? 1.05 : 1, sy: k ? 1.05 : 1 }); } S.cords = []; S.draw(); }
    lights(set) { set.sun.intensity = 1.7; set.sun.color.set("#FFF0D2"); set.sun.position.set(-2.2, 5.0, 5.0); set.hemi.color.set("#FFF3DE"); set.hemi.groundColor.set("#9A8264"); set.hemi.intensity = 2.3; }
    update(dt) { this.t += dt; this.lays(); this.blinks(this.t); this.people.update(dt); }
    free() { this.people.dispose(); }
}
