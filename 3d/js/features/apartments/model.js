// features/apartments/model.js — the apartment house from the street, built in code into models["apt_tower"] so the town merges it like any other
// building (features/town/build.js › uses): fifteen storeys of prewar brick on a limestone base, a cornice, fire escapes, a green awning out to the
// sidewalk, a water tower and the penthouse nobody has ever seen the inside of. Front = +Z. Same footprint as the six-storey house that stood here.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { models } from "../../models.js";
import { floorList, storey } from "./data.js";

export const KEY = "apt_tower", DIMS = { w: 24, d: 16, prot: 1.4 };
/** Metres: the lobby's storey, one storey, half the house's width / depth; a flat's window: `sill` over its own floor. */
export const SIZE = { base: 4.4, storey: 2.75, hw: 12, hd: 8, sill: 0.95, win: [1.05, 1.5] };
/** The height of floor f's floorboards over the sidewalk. */
export const heightOf = f => SIZE.base + storey(f) * SIZE.storey;
export const roofOf = floors => SIZE.base + floors * SIZE.storey;

const mat = (name, color, o = {}) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.85 }, o)); m.name = name; return m; };
/** A bag of boxes / panes by material → one mesh each. */
export function bag() {
    const L = new Map(), put = (m, g) => { if (!L.has(m)) L.set(m, []); L.get(m).push(g.index ? g.toNonIndexed() : g); };
    return {
        box(m, w, h, d, x, y, z, rx = 0, rz = 0) { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); put(m, g); },
        pane(m, w, h, x, y, z, ry = 0) { const g = new THREE.PlaneGeometry(w, h); if (ry) g.rotateY(ry); g.translate(x, y, z); put(m, g); },
        tube(m, r0, r1, h, x, y, z, n = 10) { const g = new THREE.CylinderGeometry(r1, r0, h, n); g.translate(x, y, z); put(m, g); },
        into(G) { for (const [m, l] of L) { const o = new THREE.Mesh(mergeGeometries(l, false), m); o.name = "Apt_" + m.name; G.add(o); } return G; },
    };
}
/** What is behind the front door's glass, day and night: the lobby (its far wall, two lamps, the elevator, the red runner), a warm light after dark. Not a shop's window: a shop's
 *  has shelves in it. Flat panes, one just before the other: the town keeps a building's colors, not its pictures. */
function lobbyPane(B, z) {
    const wall = mat("LampGlowLobby", "#D8B987"), lamp = mat("Globe", "#FFF1CC"), low = mat("AptLobbyWood", "#7A5334"), floor = mat("AptLobbyFloor", "#9A8A6C"), run = mat("AptRunner", "#7C2430"), lift = mat("AptBrass", "#C9A24A"), dark = mat("AptLobbyDark", "#6E5320"), at = k => z + k * 0.006;
    for (const s of [-1, 1]) { const x = s * 0.66; B.pane(wall, 1.22, 1.32, x, 1.94, at(0)); B.pane(low, 1.22, 0.42, x, 1.07, at(0)); B.pane(floor, 1.22, 0.56, x, 0.58, at(0)); B.pane(lift, 0.46, 0.92, s * 0.28, 1.32, at(1)); B.pane(dark, 0.34, 0.84, s * 0.24, 1.29, at(2)); B.pane(run, 0.36, 0.56, s * 0.23, 0.58, at(1)); B.box(lamp, 0.2, 0.2, 0.02, s * 0.9, 2.16, at(2)); B.pane(low, 0.05, 1.32, s * 1.22, 1.94, at(1)); }
}
export const COLS = Array.from({ length: 12 }, (_, i) => -10.45 + i * 1.9), SIDES = [-5.2, -1.8, 1.8, 5.2];
function build() {
    const G = new THREE.Group(); G.name = "ParkwayArms"; const B = bag(), { hw, hd, base } = SIZE;
    const wall = mat("Walls", "#AD6049"), stone = mat("Limestone", "#D9CFBC"), win = mat("Window", "#8FB8CC", { roughness: 0.3 }), iron = mat("Iron", "#2C3033"),
        globe = mat("Globe", "#FFF1CC"), awn = mat("Canopy", "#1B4A35"), brass = mat("AptBrass", "#C9A24A"), ac = mat("ACUnit", "#D5D8DA"), wood = mat("TankWood", "#6D4C41"), cone = mat("TankRoof", "#3E2723"), tar = mat("AptTar", "#5C5A57");
    const F = floorList(), H = roofOf(F.length), up = SIZE.sill + SIZE.win[1] / 2;
    // the body: brick over a limestone foot; brick piers that run all the way up; a stone course every few floors
    B.box(wall, hw * 2, H, hd * 2, 0, H / 2, 0); B.box(stone, hw * 2 + 0.2, base - 0.5, hd * 2 + 0.2, 0, (base - 0.5) / 2, 0); B.box(stone, hw * 2 + 0.5, 0.28, hd * 2 + 0.5, 0, base - 0.4, 0);
    for (const x of [-11.6, -3.8, 3.8, 11.6]) B.box(wall, 0.7, H - base, 0.22, x, (H + base) / 2, hd + 0.08);
    const course = [F[3], F[F.length - 2]]; for (const f of course) B.box(stone, hw * 2 + 0.4, 0.2, hd * 2 + 0.4, 0, heightOf(f) - 0.02, 0);
    B.box(stone, hw * 2 + 1.0, 0.55, hd * 2 + 1.0, 0, H - 0.05, 0); for (let x = -11.4; x <= 11.41; x += 1.9) B.box(stone, 0.3, 0.42, 0.4, x, H - 0.5, hd + 0.3);
    for (const s of [-1, 1]) { B.box(wall, hw * 2, 0.8, 0.3, 0, H + 0.6, s * (hd - 0.15)); B.box(wall, 0.3, 0.8, hd * 2 - 0.6, s * (hw - 0.15), H + 0.6, 0); } B.box(tar, hw * 2 - 0.6, 0.06, hd * 2 - 0.6, 0, H + 0.25, 0);
    // the windows: two a flat, a stone sill under every row, somebody's air conditioner here and there
    for (const f of F) {
        const y = heightOf(f), k = storey(f);
        for (const [i, x] of COLS.entries()) {
            B.pane(win, SIZE.win[0], SIZE.win[1], x, y + up, hd + 0.03); B.pane(win, SIZE.win[0], SIZE.win[1], x, y + up, -hd - 0.03, Math.PI);
            if ((i * 7 + k * 5) % 11 === 0) B.box(ac, 0.62, 0.4, 0.5, x, y + SIZE.sill + 0.22, hd + 0.22);
        }
        B.box(stone, 23.2, 0.1, 0.14, 0, y + SIZE.sill - 0.05, hd + 0.06);
        for (const s of [-1, 1]) for (const z of SIDES) B.pane(win, SIZE.win[0], SIZE.win[1], s * (hw + 0.03), y + up, z, s * Math.PI / 2);
    }
    for (const x of [-9.5, -6.6, 6.6, 9.5]) { B.pane(win, 1.7, 1.9, x, 2.1, hd + 0.13); B.box(iron, 1.8, 0.06, 0.05, x, 1.7, hd + 0.17); }
    // the fire escape: a landing a floor, its rail, the ladder down
    for (const f of F.slice(1)) { const y = heightOf(f) + 0.35, z = hd + 0.62, x = 7.6, s = storey(f) % 2 ? 1 : -1; B.box(iron, 4.3, 0.07, 1.0, x, y, z); B.box(iron, 4.3, 0.05, 0.05, x, y + 0.85, z + 0.48); for (const e of [-1, 0, 1]) B.box(iron, 0.05, 0.85, 0.05, x + e * 2.1, y + 0.43, z + 0.48); B.box(iron, 0.42, 3.0, 0.05, x + s * 0.4, y - 1.4, z - 0.1, 0, s * 0.45); }
    // the door: brass and glass, two lamps, the awning on its posts over a runner
    B.box(stone, 5.0, 3.5, 0.4, 0, 1.75, hd + 0.2); B.box(brass, 2.9, 2.75, 0.1, 0, 1.4, hd + 0.42); lobbyPane(B, hd + 0.48); for (const s of [-1, 1]) { B.box(brass, 0.05, 0.7, 0.08, s * 0.13, 1.3, hd + 0.54); B.box(iron, 0.12, 0.12, 0.3, s * 2.0, 2.3, hd + 0.52); B.box(globe, 0.28, 0.4, 0.28, s * 2.0, 2.55, hd + 0.62); }
    B.box(awn, 3.6, 0.12, 2.9, 0, 3.42, hd + 1.7, 0.05); B.box(awn, 3.6, 0.62, 0.08, 0, 3.1, hd + 3.12); for (const s of [-1, 1]) { B.box(awn, 0.08, 0.4, 2.8, s * 1.78, 3.2, hd + 1.7); B.box(brass, 0.08, 3.0, 0.08, s * 1.7, 1.5, hd + 3.0); }
    B.box(mat("AptRunner", "#7C2430"), 2.2, 0.03, 3.2, 0, 0.03, hd + 1.9);
    // the roof: the elevator's shed, the water tower, and the penthouse with its hedge
    B.box(wall, 4.2, 3.0, 3.8, -7.2, H + 1.7, -4.2); B.box(tar, 4.5, 0.15, 4.1, -7.2, H + 3.25, -4.2);
    for (const a of [-1, 1]) for (const b of [-1, 1]) B.box(iron, 0.18, 2.4, 0.18, -7.2 + a * 1.2, H + 1.4, 2.6 + b * 1.2); B.tube(wood, 1.8, 1.8, 3.2, -7.2, H + 4.1, 2.6); B.tube(cone, 2.0, 0.1, 1.4, -7.2, H + 6.4, 2.6);
    B.box(stone, 11.5, 3.1, 9, 4.6, H + 1.7, -1.6); B.box(tar, 12.1, 0.2, 9.6, 4.6, H + 3.35, -1.6); for (let i = 0; i < 4; i++) B.pane(win, 1.9, 2.0, 0.6 + i * 2.7, H + 1.6, 2.94); B.box(mat("AptHedge", "#3F6B3A"), 11.5, 0.75, 0.6, 4.6, H + 1.1, hd - 0.8);
    B.into(G);
    const an = (n, x, y, z) => { const o = new THREE.Object3D(); o.name = n; o.position.set(x, y, z); G.add(o); }; an("Anchor_sign", 0, 3.1, hd + 3.17); an("Anchor_door", 0, 0, hd + 0.6); return G;
}
if (!models[KEY]) models[KEY] = build();
