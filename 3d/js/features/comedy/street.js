// features/comedy/street.js — 🎟️ "YOU LIKE COMEDY?": Yanky on the pavement by the theater, and the cellar's door behind him (one drawn picture + a little roof: the square
// has no triangles to spare). ✋ at Yanky = he sells you a free show; ✋ at the door = down the stairs. Nothing of it on Shabbos / Yom Tov.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { choose, say } from "../../core/dialog.js";
import { sayAt } from "../world/places.js";
import { addPiece, secs, night, T } from "../timessq/state.js";
import { on as onWall, SEGS } from "../timessq/layout.js";
import { CROWD } from "../timessq/crowd.js";
import { STREET as L, SWITCH } from "./data.js";
import { comedyOn, shut, enter } from "./index.js";

const U = 41; export const DOOR = Object.assign(onWall("eastS", U, 0.45), { nx: SEGS.eastS.nx, nz: SEGS.eastS.nz }), YANKY = onWall("eastS", U - 3.1, 2.5);
const pick = (a, k) => a[Math.floor(k) % a.length];
addPiece("cellar", root => {
    if (!SWITCH.on) return {}; const O = ctx.manhattan.origin, g = new THREE.Group(), h = Math.atan2(DOOR.nx, DOOR.nz); g.name = "PotatoCellarDoor"; g.position.set(DOOR.x, 0, DOOR.z); g.rotation.y = h; root.add(g);
    const c = document.createElement("canvas"); c.width = 256; c.height = 384; const q = c.getContext("2d");
    q.fillStyle = "#5B2A20"; q.fillRect(0, 0, 256, 384); for (let y = 0; y < 24; y++) for (let x = -1; x < 6; x++) { q.fillStyle = ["#9A4433", "#8A3B2C", "#A64E3A"][(x * 7 + y * 5 + 14) % 3]; q.fillRect((x + (y % 2 ? 0.5 : 0)) * 46 + 1, y * 16 + 1, 44, 14); }
    // the doorway: a low arch, steps that go down into the warm
    q.fillStyle = "#2B1712"; q.beginPath(); q.moveTo(48, 384); q.lineTo(48, 200); q.arc(128, 200, 80, Math.PI, 0); q.lineTo(208, 384); q.fill(); const w = q.createRadialGradient(128, 250, 8, 128, 260, 110); w.addColorStop(0, "#FFC35A"); w.addColorStop(1, "rgba(120,50,20,0)"); q.fillStyle = w; q.fill(); for (let i = 0; i < 6; i++) { const y = 380 - i * 19, m = 52 + i * 9; q.fillStyle = `rgb(${150 - i * 14},${100 - i * 10},${70 - i * 7})`; q.fillRect(m, y - 9, 256 - m * 2, 9); q.fillStyle = "rgba(20,8,6,.55)"; q.fillRect(m + 4, y, 248 - m * 2, 10); }
    q.fillStyle = "#1E1418"; q.beginPath(); q.roundRect(10, 12, 236, 96, 18); q.fill(); q.strokeStyle = "#FFC04A"; q.lineWidth = 6; q.stroke(); q.textAlign = "center"; q.fillStyle = "#FFE3A3"; q.font = "900 40px Fredoka, Arial, sans-serif"; q.fillText("POTATO", 128, 54, 216); q.fillText("CELLAR", 128, 92, 216); q.fillStyle = "#FF9E80"; q.font = "800 25px Fredoka, Arial, sans-serif"; q.fillText("COMEDY ↓ POTATOES", 128, 334 - 200, 226);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const mat = new THREE.MeshLambertMaterial({ map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.2 }), front = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 3.45), mat); front.position.set(0, 1.78, 0.02); front.name = "PotatoCellarDoor_front"; g.add(front);
    const rm = new THREE.MeshLambertMaterial({ color: "#C62828" }), roof = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.08, 0.75), rm); roof.position.set(0, 3.5, 0.32); roof.rotation.x = 0.28; roof.name = "PotatoCellarDoor_roof"; g.add(roof);
    const him = new THREE.Object3D(); him.position.set(YANKY.x, 0, YANKY.z); root.add(him); T.P.cols.push([YANKY.x, YANKY.z, 1]); let busy = false, idle = 4;
    const F = () => ctx.foot && ctx.foot.active, open = () => comedyOn() && !T.holy && !/look|count|cheer|party|wait/.test(CROWD.mood), bark = s => { him.updateMatrixWorld(true); sayAt(s, him, { y: 2.1, dur: 2.8 }); };
    async function talk() { if (busy) return; busy = true; const o = { emoji: "🎟️", color: "#C62828" }; try { const i = await choose(L.who, pick(L.ask, secs() / 7), L.opts, o); if (i === 0) await say(L.who, L.free, o); else if (i === 1) await say(L.who, L.cousin, o); else bark(L.no); } finally { busy = false; idle = 14; } }
    const rms = ctx.foot && ctx.foot.addSpot ? [ctx.foot.addSpot({ r: 1.9, short: "COMEDY?", label: L.label, pos: () => (open() && F() && !busy ? { x: YANKY.x + O.x, z: YANKY.z + O.z } : null), act() { talk(); return true; } }),
        ctx.foot.addSpot({ r: 1.9, door: true, room: "potatoCellar", short: L.short, label: () => (shut() ? L.shut : L.door), pos: () => (comedyOn() && F() ? { x: DOOR.x + DOOR.nx * 0.6 + O.x, z: DOOR.z + DOOR.nz * 0.6 + O.z, nx: DOOR.nx, nz: DOOR.nz } : null), act() { if (!shut()) enter({ x: DOOR.x + O.x, z: DOOR.z + O.z }); return true; } })] : [];
    return {
        tick(dt, _t, her) {
            const near = !!her && Math.hypot(her.x - DOOR.x, her.z - DOOR.z) < 90; g.visible = near; if (!near) return; mat.emissiveIntensity = T.holy ? 0.02 : 0.16 + 0.55 * night(); if (!open()) return; const t = secs(), d = Math.hypot(her.x - YANKY.x, her.z - YANKY.z), face = d < 7 ? Math.atan2(her.x - YANKY.x, her.z - YANKY.z) : h + Math.sin(t * 0.3) * 0.9;
            CROWD.extra.push({ id: 9503, x: YANKY.x, z: YANKY.z, y: 0.06, h: face, a: { armR: -1.5 + Math.sin(t * 3.1) * 0.35, armRz: -0.2, elbowR: 0.5, armL: -0.7, elbowL: 1.0, bodyX: 0.05 } });
            if ((idle -= dt) < 0 && d < 9 && F() && !busy && !ctx.dialogOpen) { idle = 13; bark(pick(L.call, secs() / 13)); }
        },
        dispose() { for (const r of rms) r(); front.geometry.dispose(); roof.geometry.dispose(); mat.dispose(); rm.dispose(); tex.dispose(); him.removeFromParent(); g.removeFromParent(); },
    };
}, true);
