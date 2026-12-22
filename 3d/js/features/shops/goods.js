// features/shops/goods.js — 🧺 GOODS YOU CAN SEE (ci/shops3): what a shop sells stands IN the world — on the makolet's rack,
// on Shmerel's tailgate, on the pizza / bakery counter — each with a little price tag that says what the card would
// (the price, struck-through on a special, ✓ YOURS, SOLD OUT, 🎟️ FREE, red when she can't afford it). The good the card
// is on lifts and turns.
//   shelf({ ids, names?, place, gap?, own? }) → { group, slots, refresh(), focus(id), tick(dt), dispose() }
// The garage catalogue's items are its own models (garage_items / garage_props, loaded on demand); the kit's GOODS are a
// few boxes / cylinders built here (cached geometries + materials — nothing per frame).
import * as THREE from "three";
import { handOver } from "../../core/handover.js";
import { models, ensureModels } from "../../models.js";
import { wallet } from "../../core/save.js";
import { cloneNode } from "../garage/decor.js";
import { ITEMS } from "../garage/data.js";
import { goodOf, offer } from "./kit.js";
import { owns } from "../garage/buy.js";

const ITEM_MODELS = ["garageItems", "garageProps"];
const MAT = new Map(), GEO = new Map();
const mat = c => { if (!MAT.has(c)) MAT.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 })); return MAT.get(c); };
const geo = (k, f) => { if (!GEO.has(k)) GEO.set(k, f()); return GEO.get(k); };
const BOX = () => geo("box", () => new THREE.BoxGeometry(1, 1, 1));
const CYL = () => geo("cyl", () => new THREE.CylinderGeometry(0.5, 0.5, 1, 14));
const SPH = () => geo("sph", () => new THREE.SphereGeometry(0.5, 10, 8));
function part(g, color, sx, sy, sz, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(g, mat(color));
    m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    return m;
}
/** The kit's own goods, built from a few parts (≈ 0.3–0.45 m, sitting on y = 0). Exported: features/market adds its own. */
export const LOOKS = {
    cup: g => { g.add(part(CYL(), "#FFFFFF", 0.14, 0.22, 0.14, 0, 0.11, 0)); g.add(part(CYL(), "#6D4C41", 0.15, 0.05, 0.15, 0, 0.2, 0)); g.add(part(CYL(), "#A1887F", 0.145, 0.06, 0.145, 0, 0.09, 0)); },
    bag: g => { g.add(part(BOX(), "#FFC107", 0.3, 0.38, 0.12, 0, 0.19, 0)); g.add(part(BOX(), "#1565C0", 0.31, 0.1, 0.125, 0, 0.26, 0)); },
    hoodie: g => { g.add(part(BOX(), "#37474F", 0.42, 0.08, 0.32, 0, 0.04, 0)); g.add(part(BOX(), "#263238", 0.2, 0.06, 0.12, 0, 0.1, -0.08)); },
    crate: g => { g.add(part(BOX(), "#8D6E63", 0.42, 0.26, 0.3, 0, 0.13, 0)); for (let i = 0; i < 3; i++) g.add(part(CYL(), ["#E53935", "#FDD835", "#1E88E5"][i], 0.06, 0.2, 0.06, -0.12 + i * 0.12, 0.33, 0)); },
    slice: g => { g.add(part(CYL(), "#D7B98E", 0.36, 0.03, 0.36, 0, 0.015, 0)); g.add(part(BOX(), "#FFB74D", 0.16, 0.03, 0.24, 0, 0.045, 0, 0, 0.4, 0)); },
    knots: g => { for (let i = 0; i < 4; i++) g.add(part(SPH(), "#E8C07A", 0.12, 0.09, 0.12, -0.09 + (i % 2) * 0.18, 0.05, -0.06 + Math.floor(i / 2) * 0.12)); },
    pie: g => { g.add(part(CYL(), "#D7B98E", 0.5, 0.04, 0.5, 0, 0.02, 0)); g.add(part(CYL(), "#FF8A65", 0.44, 0.03, 0.44, 0, 0.05, 0)); for (let i = 0; i < 5; i++) g.add(part(SPH(), "#2E7D32", 0.05, 0.03, 0.05, Math.cos(i * 1.3) * 0.13, 0.07, Math.sin(i * 1.3) * 0.13)); },
    rugelach: g => { for (let i = 0; i < 3; i++) g.add(part(CYL(), "#8D5524", 0.08, 0.16, 0.08, -0.1 + i * 0.1, 0.05, 0, 0, 0.3 * i, Math.PI / 2)); },
    babka: g => { g.add(part(BOX(), "#6D4C41", 0.34, 0.16, 0.16, 0, 0.08, 0)); g.add(part(BOX(), "#3E2723", 0.3, 0.05, 0.12, 0, 0.17, 0)); },
    challah: g => { for (let i = 0; i < 3; i++) g.add(part(CYL(), "#C68B3E", 0.11, 0.48, 0.11, 0, 0.07 + (i === 1 ? 0.06 : 0), -0.06 + i * 0.06, 0, 0, Math.PI / 2)); },
};
const ITEM_MODEL = id => { const it = ITEMS.find(i => i.id === id); return it ? { name: it.model, src: it.model === "Item_missile" || it.model === "Item_phone" ? "garageProps" : "garageItems" } : null; };

/** A good's model (a Group sitting on y = 0, ~0.4 m) — null if an item model isn't loaded yet. */
export function goodModel(id) {
    const gd = goodOf(id);
    if (!gd) return null;
    const g = new THREE.Group();
    if (gd.kind === "item") {
        const m = ITEM_MODEL(id), obj = m && models[m.src] && cloneNode(models[m.src], m.name);
        if (!obj) return null;
        const box = new THREE.Box3().setFromObject(obj), size = box.getSize(new THREE.Vector3());
        const k = 0.4 / Math.max(0.05, size.x, size.y, size.z);
        obj.scale.multiplyScalar(k);
        obj.position.set(-(box.min.x + box.max.x) / 2 * k, -box.min.y * k, -(box.min.z + box.max.z) / 2 * k);
        g.add(obj);
    } else (LOOKS[gd.look] || LOOKS.crate)(g);
    g.name = "Good_" + id;
    return g;
}

/** 🤝 What she bought goes from the keeper's hand into hers (core/handover.js). then: "eat" for a snack · opts: handOver's. */
const _hers = new THREE.Box3();
export function serve(keeper, her, id, opts = {}) {
    if (!keeper || !her) return null;
    const m = goodModel(id), g = m && new THREE.Group();
    if (g) {          // (small enough for a hand, held by its lower middle)
        const size = _hers.setFromObject(m).getSize(new THREE.Vector3()), k = 0.26 / Math.max(0.1, size.x, size.y, size.z);
        m.scale.multiplyScalar(k); m.position.y = -size.y * k * 0.35; m.position.z = 0.05; g.add(m);
    }
    return handOver(Object.assign({ from: keeper, to: her, thing: g }, opts));
}

/** The tag's words + colour for a good at a place now. */
export function tagOf(place, id) {
    const gd = goodOf(id);
    if (!gd) return { text: "", bg: "#fff" };
    const o = offer(place, gd);
    if (o.sold) return { text: "SOLD OUT", bg: "#90A4AE", fg: "#263238" };
    if (gd.unlock && owns("item", id)) return { text: "✓ YOURS", bg: "#C8E6C9", fg: "#1B5E20" };
    if (o.free) return { text: "🎟️ FREE", bg: "#F8BBD0", fg: "#880E4F" };
    const poor = wallet.coins < o.price;
    return { text: `${o.was ? "~" + o.was + "~ " : ""}${o.price}💰`, bg: o.special ? "#FFEB3B" : poor ? "#FFCDD2" : "#FFFFFF", fg: poor ? "#B71C1C" : "#3b2140", star: o.chip === "★ RARE" };
}

function tagPlane(own) {
    const c = document.createElement("canvas"); c.width = 128; c.height = 56;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; own.push(tex);
    const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true }); own.push(m);
    const mesh = new THREE.Mesh(geo("tag", () => new THREE.PlaneGeometry(0.32, 0.14)), m);
    let last = "";
    return { mesh, draw(t) {
        const key = t.text + t.bg + (t.star ? "*" : "");
        if (key === last) return; last = key;
        const g = c.getContext("2d");
        g.clearRect(0, 0, 128, 56);
        g.fillStyle = t.bg; g.strokeStyle = "#3b2140"; g.lineWidth = 4;
        g.beginPath(); g.roundRect ? g.roundRect(3, 3, 122, 50, 10) : g.rect(3, 3, 122, 50); g.fill(); g.stroke();
        g.fillStyle = t.fg || "#3b2140"; g.textAlign = "center"; g.textBaseline = "middle";
        const strike = t.text.match(/^~(\d+)~ (.*)$/);
        if (strike) {
            g.font = "600 18px Fredoka, Arial, sans-serif"; g.globalAlpha = 0.6; g.fillText(strike[1], 30, 28);
            g.fillRect(14, 27, 32, 2.5); g.globalAlpha = 1;
            g.font = "700 26px Fredoka, Arial, sans-serif"; g.fillText(strike[2], 82, 29);
        } else { g.font = `700 ${t.text.length > 7 ? 20 : 26}px Fredoka, Arial, sans-serif`; g.fillText((t.star ? "★ " : "") + t.text, 64, 29); }
        tex.needsUpdate = true;
    } };
}

/**
 * A row of goods with their tags. ids along the row (local x), centred; the tags face +z (turn the group to face her).
 * gap = metres between goods; the caller adds `group` where it wants (a plank / a counter top).
 */
export function shelf({ ids, place, gap = 0.5 }) {
    const own = [], group = new THREE.Group(), slots = [];
    group.name = "ShopsGoods_" + place;
    const n = ids.length;
    ids.forEach((id, i) => {
        const holder = new THREE.Group();
        holder.position.set((i - (n - 1) / 2) * gap, 0, 0);
        const tag = tagPlane(own);
        tag.mesh.position.set(0, -0.02, 0.2); tag.mesh.rotation.x = -0.35;
        holder.add(tag.mesh);
        const pod = new THREE.Group(); holder.add(pod);
        group.add(holder);
        slots.push({ id, holder, pod, tag, obj: null, lift: 0 });
    });
    let focusId = null, wantModels = false;
    const fill = () => {
        for (const s of slots) if (!s.obj) { const m = goodModel(s.id); if (m) { s.obj = m; s.pod.add(m); } else wantModels = true; }
        if (wantModels) { wantModels = false; ensureModels(ITEM_MODELS).then(() => { if (!api.gone) fill(); }).catch(() => {}); }
    };
    const api = {
        group, slots, gone: false,
        refresh() { for (const s of slots) s.tag.draw(tagOf(place, s.id)); },
        focus(id) { focusId = id; },
        /** A little pop on the one just bought. */
        pop(id) { const s = slots.find(x => x.id === id); if (s) s.pod.scale.setScalar(1.4); },
        tick(dt) {
            for (const s of slots) {
                const on = s.id === focusId;
                s.lift += ((on ? 1 : 0) - s.lift) * Math.min(1, dt * 6);
                s.pod.position.y = s.lift * 0.12;
                if (on) s.pod.rotation.y += dt * 1.3; else s.pod.rotation.y *= Math.max(0, 1 - dt * 3);
                const k = s.pod.scale.x; if (k > 1) s.pod.scale.setScalar(Math.max(1, k - dt * 1.6));
            }
        },
        dispose() { api.gone = true; if (group.parent) group.parent.remove(group); for (const o of own) o.dispose(); },
    };
    fill(); api.refresh();
    return api;
}
