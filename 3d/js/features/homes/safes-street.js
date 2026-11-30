// features/homes — 🔐 SAFES FROM THE STREET (ci/safefind; the owner 2026-11-30: "Where are safes? I couldn't find any in any
// homes?"). Readable tells, never a floating marker:
//   · a little SHMIRA SAFES sticker by the front door of every house with a safe (seeded per door — safes.js safeOf — so
//     every screen and every friend sees the same stickers); one instanced mesh for the whole town
//   · now and then the Shmira Safes van at a safe house's kerb (a ctx.repairs scene: the van, the installer to the door, a
//     line or two — timed by the WORLD clock and seeded by the town + the slot, so it's the same van on every screen)
// homes/index.js calls streetOn() on every town visit (after the doors are built) and streetOff() on the way out.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { doors, safeOf, SF } from "./safes.js";
import { at } from "./safes-shared.js";
import { STICKER, VAN } from "./safes-data.js";

export const ST = { mesh: null, n: 0, keys: [], timer: null, vans: [] };
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rngOf(seed) { let s = seed >>> 0 || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }

let TEX = null;
function stickerTex() {
    if (TEX) return TEX;
    const c = document.createElement("canvas"); c.width = 256; c.height = 160;
    const g = c.getContext("2d");
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    g.fillStyle = "#FFFFFF"; rr(4, 4, 248, 152, 22); g.fill();
    g.lineWidth = 10; g.strokeStyle = "#1565C0"; rr(9, 9, 238, 142, 18); g.stroke();
    g.fillStyle = "#1565C0"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 46px sans-serif"; g.fillText("🔐", 128, 44);
    g.font = "bold 34px sans-serif"; g.fillText(STICKER.line1, 128, 92);
    g.fillStyle = "#455A64"; g.font = "italic 22px sans-serif"; g.fillText(STICKER.line2, 128, 128);
    TEX = new THREE.CanvasTexture(c);
    TEX.colorSpace = THREE.SRGBColorSpace;
    TEX.anisotropy = 4;
    return TEX;
}

/** The town's safe houses, as their stickers (one instanced mesh). */
function stickers() {
    dropStickers();
    const list = doors().filter(h => safeOf(h));
    ST.keys = list.map(h => h.key);
    if (!list.length || !ctx.scene) return;
    const geo = new THREE.PlaneGeometry(STICKER.w, STICKER.h);
    const mat = new THREE.MeshBasicMaterial({ map: stickerTex(), transparent: true, toneMapped: false });
    const m = new THREE.InstancedMesh(geo, mat, list.length);
    m.name = "SafeStickers";
    const o = new THREE.Object3D();
    list.forEach((h, i) => {
        // by the door: a hand's width to the side, at chest height, just proud of the wall, facing the street
        const ux = h.ux != null ? h.ux : 1, uz = h.uz != null ? h.uz : 0, nx = h.nx != null ? h.nx : 0, nz = h.nz != null ? h.nz : 1;
        o.position.set(h.door.x - ux * STICKER.side + nx * STICKER.out, STICKER.y, h.door.z - uz * STICKER.side + nz * STICKER.out);
        o.rotation.set(0, Math.atan2(nx, nz), 0);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.frustumCulled = false;
    ctx.scene.add(m);
    ST.mesh = m; ST.n = list.length;
}
function dropStickers() {
    if (!ST.mesh) return;
    if (ST.mesh.parent) ST.mesh.parent.remove(ST.mesh);
    ST.mesh.geometry.dispose(); ST.mesh.material.dispose();
    ST.mesh = null; ST.n = 0;
}

// ── the van ──
const nowMs = () => (ctx.repairs && ctx.repairs.now ? ctx.repairs.now() : Date.now());
/** This slot's van (pure: the town + the world-clock slot) → { home, since, until, key } | null. */
export function vanAt(t = nowMs(), town = ctx.town && ctx.town.id) {
    const slotMs = VAN.slotMin * 60000, slot = Math.floor(t / slotMs), R = rngOf(hash(`${town}:shmira:${slot}`));
    if (!SF.force.van && R() >= VAN.chance) return null;
    const list = doors().filter(h => safeOf(h)).sort((a, b) => (a.key < b.key ? -1 : 1));
    if (!list.length) return null;
    const home = list[Math.floor(R() * list.length)];
    const since = slot * slotMs, until = since + Math.round(slotMs * 0.6);
    return { home, since, until, key: `shmira:${home.key}:${slot}` };
}
function vans() {
    if (!ctx.repairs || !ctx.repairs.note || !ctx.town || !ctx.town.active) return;
    const v = vanAt();
    if (!v || ST.vans.includes(v.key)) return;
    ST.vans.push(v.key); if (ST.vans.length > 8) ST.vans.shift();
    try { ctx.repairs.note({ kind: "shmira", key: v.key, since: v.since, until: v.until, at: at(v.home), data: { n: v.home.name || "" } }); } catch (e) { console.warn("[safes] van", e); }
}
const fill = (a, r) => a.map(s => s.replace(/\{n\}/g, (r.data && r.data.n) || "family"));
on("boot", () => {
    if (!ctx.repairs || !ctx.repairs.add) return;
    ctx.repairs.add("shmira", {
        dur: VAN.stay, lead: VAN.stay,
        vehicle: { model: "van", colors: { Body: "#1565C0" } }, models: ["npcMan"],
        crew: () => [{ model: "npcMan", colors: { Shirt: "#1565C0", Pants: "#263238" }, role: "work" }],
        lines: {
            arrive: r => ctx.repairs.seedPick(r.key, fill(VAN.lines.arrive, r)),
            work: VAN.lines.work, again: VAN.lines.again, done: VAN.lines.done,
        },
        fix() { /* (nothing broke: a safe went IN) */ },
    });
});

export function streetOn() {
    stickers();
    vans();
    if (ST.timer) clearInterval(ST.timer);
    ST.timer = setInterval(() => { try { vans(); } catch (e) { /* */ } }, 20000);
}
export function streetOff() {
    dropStickers();
    if (ST.timer) { clearInterval(ST.timer); ST.timer = null; }
}
/** (tests) */
export const STREET = { ST, vanAt, stickers, vans, streetOn, streetOff };
