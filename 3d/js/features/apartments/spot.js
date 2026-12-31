// features/apartments/spot.js — 🅿️ A PLACE TO PARK THAT'S HERS: the piece of kerb in front of the awning, with a sign on a pole. Only once it's hers (fivemin/door.js › gift).
// What the town has parked there isn't there (town/parked.js › keepClear), and her car is never towed from it, however long (features/cars › safeSpot). It isn't a thing she has: there's nothing to sell, rent out or
// give away, and nothing on it pays. The sign is on her own screen only and in nobody's way.
// WITH FRIENDS the kerb has to be the same for everybody, or one drives into a car the other can't see: her group hears "it's empty" with the update she sends anyway (d.x.spt, cityhall/sync.js › setX), and for as long
// as she's in that town the town's car isn't there on their screens either, and nobody bumps into anything. It comes back with their next visit, never in front of them.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { gift, giftSign } from "../fivemin/door.js";
import { keepClear } from "../town/parked.js";
import { friendsIn, setX } from "../cityhall/sync.js";
import { AT, TOWN, SWITCH } from "./data.js";

/** In Midwood's own metres (test `homegifts` holds it to the street): the middle of it, in the service road's parking lane · how near a car's middle has to be · what's kept clear · the pole, on the sidewalk past the awning. */
export const SPOT = { x: -231.4, z: AT[1], half: 3.4, wide: 1.9, clear: 5.9, pole: [-229.65, AT[1] - 3.3] };
const PLAIN = "THIS SPOT\nIS LULU'S.", G = { obj: null, at: "" };
export const spotHers = () => SWITCH.on && gift("spot");
/** Is that where her car stands? (a car's record: { town, lx, lz }) */
export const onSpot = r => !!r && r.town === TOWN && Math.abs(r.lx - SPOT.x) < SPOT.wide && Math.abs(r.lz - SPOT.z) < SPOT.half;

/** The sign: green letters on white, readable from the road and from the door. (0,0,0) = the pole's foot, its face to +z. */
export function sign(words) {
    const g = new THREE.Group(), W = 1.25, H = 0.84, L = words.split("\n"), own = m => { m.matrixAutoUpdate = false; m.updateMatrix(); g.add(m); return m; }; g.name = "HerSpot";
    const c = document.createElement("canvas"); c.width = 512; c.height = 344; const q = c.getContext("2d"); q.fillStyle = "#FBFAF4"; q.fillRect(0, 0, 512, 344); q.strokeStyle = "#1B5E3B"; q.lineWidth = 12; q.strokeRect(14, 14, 484, 316); q.fillStyle = "#1B5E3B"; q.textAlign = "center"; q.textBaseline = "middle";
    let px = 84; do { q.font = `700 ${px}px Fredoka, sans-serif`; px -= 2; } while (px > 20 && L.some(l => q.measureText(l).width > 440)); L.forEach((l, i) => q.fillText(l, 256, 176 + (i - (L.length - 1) / 2) * Math.min(100, px * 1.3)));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const face = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), iron = new THREE.MeshStandardMaterial({ color: "#59625F", roughness: 0.5, metalness: 0.3 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.75, 10), iron); pole.position.y = 1.375; own(pole).castShadow = true; const back = new THREE.Mesh(new THREE.BoxGeometry(W + 0.03, H + 0.03, 0.02), iron); back.position.set(0, 2.36, 0.045); own(back);
    for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), face); m.position.set(0, 2.36, 0.045 + s * 0.012); m.rotation.y = s > 0 ? 0 : Math.PI; own(m); } return g;
}
function drop() { if (!G.obj) return; G.obj.removeFromParent(); G.obj.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); G.obj = null; G.at = ""; }
/** Put up where the town stands now, or taken down. */
export function spotTick() {
    const P = ctx.town && ctx.town.active && ctx.town.id === TOWN ? ctx.town.plan : null, hers = !!P && spotHers(); setX("spt", hers ? 1 : null);
    if (P && (hers || friendsIn(TOWN).some(f => f.x && f.x.spt === 1))) keepClear(SPOT.x, SPOT.z, SPOT.clear);
    if (!hers) return drop();
    const words = giftSign() || PLAIN, at = [Math.round(P.ORIGIN.x), Math.round(P.ORIGIN.z), P.ROT.toFixed(3), words].join(); if (G.at === at) return;
    drop(); const [x, z] = SPOT.pole, o = G.obj = sign(words); G.at = at; o.position.set(P.ORIGIN.x + x * P.COS + z * P.SIN, 0.12, P.ORIGIN.z - x * P.SIN + z * P.COS); o.rotation.y = P.ROT - Math.PI / 2 - 0.35; ctx.scene.add(o); o.updateMatrixWorld(true);
}
let t = 9; on("town:enter", () => { t = 9; }); on("story:gifts", () => { t = 9; });
hook("hud", dt => { if ((t += dt) < 1) return; t = 0; try { spotTick(); } catch (e) { console.error("[apartments] spot", e); } });
on("boot", () => { if (ctx.cars && ctx.cars.safeSpot) ctx.cars.safeSpot(r => spotHers() && onSpot(r)); });
export { G as SPOTTED };
