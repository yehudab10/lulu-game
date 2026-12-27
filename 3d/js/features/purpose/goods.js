// features/purpose/goods.js — 🛍️ ONLY IN ISRAEL (stage 3b; rows + words: data.js › IL_GOODS / IL_STALL). Seven things
// sold nowhere at home — food and a jar of mud, nothing holy — as packs with their own painted labels:
//   • on a wooden stand at Tzvika's stall in the shuk (jerusalem/shuk.js: one more vendor row, the shuk's own buy card)
//     and two of them at Kiosk 172 on Rothschild (telaviv/night.js: its day list)
//   • bought → INTO HER SUITCASE (ctx.purpose.suitcase.add): the same pack lies in the open tray by her bed, hops onto her
//     shelf at home; her suitcase full → the tile says so, the seller says it in his own voice, nothing is charged
//     (shops/kit.js › a good's def.cant)
// They cost coins and never pay any. Region: only where she is abroad (ctx.region) — a good can't be bought at home.
import * as THREE from "three";
import { ctx, on, hook, css } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { GOODS, STOCK, KIT } from "../shops/data.js";
import { FROM } from "../perks/data.js";
import { PL, toWorld } from "../town/plan.js";
import { SHUK, shukDebug } from "../jerusalem/shuk.js";
import { NIGHT } from "../telaviv/night.js";
import { ITEM3D, ICON2D, suitcase } from "./suitcase.js";
import { IL_GOODS, IL_STALL, L } from "./data.js";

const G = { live: () => false, stand: null, t: 0 };

// ── the packs (≈ 1 unit tall, facing +z, the back at z = 0) ──
function tex(own, w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"); draw(g, w, h);
    const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
}
const INK = "#2b1b2e";
const title = (g, text, x, y, size, fill, stroke = INK) => { g.font = `900 ${size}px Fredoka, Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; if (stroke) { g.strokeStyle = stroke; g.lineWidth = size * 0.22; g.strokeText(text, x, y); } g.fillStyle = fill; g.fillText(text, x, y); };
const ART = {
    /** a pillow bag of peanut puffs: a happy peanut */
    il_bomba(g, w, h) {
        g.fillStyle = "#FFD43B"; g.fillRect(0, 0, w, h); g.fillStyle = "#1565C0"; g.fillRect(0, 0, w, h * 0.2); g.fillRect(0, h * 0.86, w, h * 0.14);
        title(g, "BOMBA", w / 2, h * 0.32, w * 0.24, "#E53935", "#fff");
        g.fillStyle = "#E0A458"; g.strokeStyle = INK; g.lineWidth = 5;
        g.beginPath(); g.ellipse(w / 2, h * 0.56, w * 0.17, w * 0.15, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(w / 2, h * 0.72, w * 0.2, w * 0.16, 0, 0, 7); g.fill(); g.stroke();
        g.fillStyle = INK; g.beginPath(); g.arc(w * 0.44, h * 0.55, 5, 0, 7); g.arc(w * 0.56, h * 0.55, 5, 0, 7); g.fill();
        g.beginPath(); g.arc(w / 2, h * 0.6, w * 0.07, 0.15, Math.PI - 0.15); g.stroke();
    },
    il_bombaRed(g, w, h) {
        g.fillStyle = "#D32F2F"; g.fillRect(0, 0, w, h); g.fillStyle = "#5D2A0C"; g.fillRect(0, 0, w, h * 0.2); g.fillRect(0, h * 0.86, w, h * 0.14);
        title(g, "BOMBA", w / 2, h * 0.3, w * 0.24, "#FFD43B");
        title(g, "RED", w / 2, h * 0.47, w * 0.2, "#fff");
        g.fillStyle = "#6D3A14"; g.strokeStyle = INK; g.lineWidth = 5;
        for (const [x, y] of [[0.36, 0.68], [0.62, 0.64], [0.5, 0.76]]) { g.beginPath(); g.ellipse(w * x, h * y, w * 0.13, w * 0.09, 0.5, 0, 7); g.fill(); g.stroke(); }
    },
    il_shoko(g, w, h) {
        g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h);
        g.fillStyle = "#6D3A14"; for (const [x, y, r] of [[0.2, 0.2, 0.16], [0.82, 0.3, 0.14], [0.25, 0.8, 0.2], [0.8, 0.82, 0.13]]) { g.beginPath(); g.ellipse(w * x, h * y, w * r, w * r * 0.8, 0.6, 0, 7); g.fill(); }
        g.fillStyle = "#4E7BD9"; g.fillRect(0, h * 0.4, w, h * 0.24); title(g, "SHOKO", w / 2, h * 0.52, w * 0.24, "#fff", "#1B3A8A");
    },
    il_coffee(g, w, h) {
        g.fillStyle = "#1E1A17"; g.fillRect(0, 0, w, h); g.fillStyle = "#D4A017"; g.fillRect(0, h * 0.08, w, h * 0.05); g.fillRect(0, h * 0.87, w, h * 0.05);
        title(g, "BOTZ", w / 2, h * 0.3, w * 0.3, "#D4A017", null); title(g, "with hel", w / 2, h * 0.46, w * 0.13, "#fff", null);
        g.fillStyle = "#fff"; g.strokeStyle = "#D4A017"; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.3, h * 0.6); g.lineTo(w * 0.7, h * 0.6); g.lineTo(w * 0.62, h * 0.8); g.lineTo(w * 0.38, h * 0.8); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = "#fff"; g.lineWidth = 4; for (const x of [0.42, 0.52, 0.62]) { g.beginPath(); g.moveTo(w * x, h * 0.57); g.quadraticCurveTo(w * (x + 0.05), h * 0.53, w * x, h * 0.5); g.stroke(); }
    },
    il_zaatar(g, w, h) {
        g.fillStyle = "#5C7F2B"; g.fillRect(0, 0, w, h);
        g.fillStyle = "#4A6A1E"; for (let i = 0; i < 90; i++) g.fillRect((i * 53) % w, (i * 97) % h, 5, 5);
        g.fillStyle = "#E8DDB5"; for (let i = 0; i < 50; i++) g.fillRect((i * 71) % w, (i * 37) % h, 4, 3);
        g.fillStyle = "#FFF8E1"; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(w * 0.12, h * 0.34, w * 0.76, h * 0.3, 14); g.fill(); g.stroke();
        title(g, "ZA'ATAR", w / 2, h * 0.5, w * 0.17, "#33691E", null);
    },
    il_halva(g, w, h) {
        g.fillStyle = "#EAD6A6"; g.fillRect(0, 0, w, h);
        g.strokeStyle = "#B98B4E"; g.lineWidth = 9; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-10, h * (0.1 + i * 0.22)); g.bezierCurveTo(w * 0.3, h * (0.02 + i * 0.22), w * 0.6, h * (0.25 + i * 0.22), w + 10, h * (0.08 + i * 0.22)); g.stroke(); }
        g.fillStyle = "#3E8E5A"; for (const [x, y] of [[0.15, 0.22], [0.8, 0.3], [0.3, 0.8], [0.7, 0.75], [0.9, 0.7]]) { g.beginPath(); g.ellipse(w * x, h * y, 9, 6, 0.5, 0, 7); g.fill(); }
        g.fillStyle = "#C62828"; g.fillRect(0, h * 0.36, w, h * 0.3); title(g, "HALVA", w / 2, h * 0.52, h * 0.24, "#FFE082", null);
    },
    il_mud(g, w, h) {
        g.fillStyle = "#1F6F78"; g.fillRect(0, 0, w, h); g.fillStyle = "#E0F2F1"; g.beginPath(); g.roundRect(w * 0.06, h * 0.2, w * 0.88, h * 0.62, 12); g.fill();
        title(g, "DEAD-ISH", w / 2, h * 0.36, w * 0.13, "#1F6F78", null); title(g, "SEA MUD", w / 2, h * 0.52, w * 0.15, "#1F6F78", null); title(g, "\"MIRACLE\"", w / 2, h * 0.7, w * 0.1, "#8D6E63", null);
    },
};
const slab = (own, w, h, d, r) => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return own(new THREE.ExtrudeGeometry(s, { depth: d * 0.5, bevelEnabled: true, bevelThickness: d * 0.25, bevelSize: d * 0.22, bevelSegments: 3, curveSegments: 4 }).translate(0, 0, d * 0.25));
};
/** A pack: a soft slab in its colour with the label painted on the front. kind: bag (pillow) | brick | jar */
function pack(own, id) {
    const def = IL_GOODS[id].look, g = new THREE.Group();
    const m = c => own(new THREE.MeshStandardMaterial({ color: c, roughness: def.shiny ? 0.35 : 0.7 }));
    const label = own(new THREE.MeshStandardMaterial({ map: tex(own, 256, Math.round(256 * def.h / def.w), ART[id]), roughness: def.shiny ? 0.35 : 0.7 }));
    if (def.kind === "jar") {
        const b = new THREE.Mesh(own(new THREE.CylinderGeometry(def.w / 2, def.w / 2, def.h * 0.8, 16)), m(def.color)); b.position.set(0, -def.h * 0.1, def.w / 2); g.add(b);
        const lid = new THREE.Mesh(own(new THREE.CylinderGeometry(def.w / 2 + 0.02, def.w / 2 + 0.02, def.h * 0.2, 16)), m("#E0E0E0")); lid.position.set(0, def.h * 0.4, def.w / 2); g.add(lid);
        const lb = new THREE.Mesh(own(new THREE.CylinderGeometry(def.w / 2 + 0.004, def.w / 2 + 0.004, def.h * 0.56, 16, 1, true, -1.1, 2.2)), label); lb.position.set(0, -def.h * 0.1, def.w / 2); g.add(lb);
    } else {
        const b = new THREE.Mesh(slab(own, def.w, def.h, def.d, def.kind === "brick" ? 0.04 : 0.12), m(def.color)); g.add(b);
        const lb = new THREE.Mesh(own(new THREE.PlaneGeometry(def.w * 0.9, def.h * 0.9)), label); lb.position.z = def.d + 0.004; g.add(lb);
        if (def.kind === "bag") for (const s of [-1, 1]) { const cr = new THREE.Mesh(own(new THREE.BoxGeometry(def.w * 0.96, 0.05, 0.02)), m(def.crimp || def.color)); cr.position.set(0, s * (def.h / 2 + 0.01), def.d / 2); g.add(cr); }
        if (def.kind === "sack") { const tie = new THREE.Mesh(own(new THREE.ConeGeometry(def.w * 0.22, 0.2, 8)), m(def.color)); tie.position.set(0, def.h / 2 + 0.09, def.d / 2); g.add(tie); const k = new THREE.Mesh(own(new THREE.TorusGeometry(def.w * 0.09, 0.02, 6, 10)), m("#F5F1E6")); k.rotation.x = Math.PI / 2; k.position.set(0, def.h / 2 + 0.02, def.d / 2); g.add(k); }
    }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
}
/** The pack's own painted label as a small picture (a data: URL): the SAME art on the shop's tile, in the 📱 suitcase's
 *  slots, in the tray and on her shelf — what she buys is visibly what she has. */
const THUMB = {};
function thumb(id) {
    if (THUMB[id]) return THUMB[id];
    const def = IL_GOODS[id].look, jar = def.kind === "jar", w = jar ? 0.56 : def.w, h = jar ? 0.86 : def.h, k = 120 / Math.max(w, h);
    const W = Math.round(w * k), H = Math.round(h * k), c = document.createElement("canvas"); c.width = W + 8; c.height = H + 8;
    const g = c.getContext("2d");
    g.save(); g.translate(4, 4);
    g.beginPath(); g.roundRect(0, 0, W, H, def.kind === "brick" ? 8 : jar ? 12 : 16); g.clip();
    if (jar) { g.fillStyle = def.color; g.fillRect(0, 0, W, H); g.fillStyle = "#E0E0E0"; g.fillRect(0, 0, W, H * 0.2); g.translate(W * 0.06, H * 0.24); ART[id](g, W * 0.88, H * 0.66); }
    else ART[id](g, W, H);
    g.restore();
    g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.roundRect(4, 4, W, H, def.kind === "brick" ? 8 : jar ? 12 : 16); g.stroke();
    return (THUMB[id] = c.toDataURL("image/png"));
}
for (const id of Object.keys(IL_GOODS)) {
    ITEM3D[id] = own => pack(own, id);
    ICON2D[id] = `<img class="pg-thumb" alt="" src="${thumb(id)}">`;
}
// 📦 Mrs. Birnbaum's package (stage 3c — errands.js › PKG): brown paper, string, a label in her handwriting
const pkgArt = (g, w, h) => {
    g.fillStyle = "#B98B4E"; g.fillRect(0, 0, w, h); g.fillStyle = "#A87B40"; for (let i = 0; i < 6; i++) g.fillRect(0, i * h / 6, w, 2);
    g.fillStyle = "#F5F1E6"; g.fillRect(w * 0.46, 0, w * 0.08, h); g.fillRect(0, h * 0.44, w, h * 0.1);
    g.fillStyle = "#FFFDF5"; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(w * 0.1, h * 0.58, w * 0.8, h * 0.3, 6); g.fill(); g.stroke();
    title(g, "BRACHA B.", w / 2, h * 0.68, h * 0.1, "#1A237E", null); title(g, "call your mother", w / 2, h * 0.8, h * 0.075, "#C62828", null);
};
ITEM3D.pkg_birnbaum = own => {
    const g = new THREE.Group(), m = own(new THREE.MeshStandardMaterial({ color: "#B98B4E", roughness: 0.9 }));
    const b = new THREE.Mesh(own(new THREE.BoxGeometry(0.9, 0.7, 0.34)), m); b.position.z = 0.17; b.castShadow = true; g.add(b);
    const lb = new THREE.Mesh(own(new THREE.PlaneGeometry(0.9, 0.7)), own(new THREE.MeshStandardMaterial({ map: tex(own, 256, 200, pkgArt), roughness: 0.9 }))); lb.position.z = 0.345; g.add(lb);
    return g;
};
ICON2D.pkg_birnbaum = (() => { const c = document.createElement("canvas"); c.width = 120; c.height = 94; const g = c.getContext("2d"); pkgArt(g, 120, 94); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(2, 2, 116, 90); return `<img class="pg-thumb" alt="" src="${c.toDataURL("image/png")}">`; })();
// (the shop card's tile for one of them shows the pack itself in place of the kit's glyph — by the tile's own id)
css("purposeGoods", `.pg-thumb { width: 36px; height: 36px; object-fit: contain; display: block; }
` + Object.keys(IL_GOODS).map(id => `.shops-card .dp-opt[data-opt="${id}"] > i { background: url(${thumb(id)}) center / contain no-repeat; font-size: 0; width: 46px; height: 46px; border-radius: 0; box-shadow: none; }
.shops-card .dp-opt[data-opt="${id}"] > i > *, .shops-card .sp-hero[data-hero="${id}"] > * { display: none; }
.shops-card .sp-hero[data-hero="${id}"]::before { content: ""; height: 76%; aspect-ratio: 1; background: url(${thumb(id)}) center / contain no-repeat; position: relative; z-index: 1; }`).join("\n"));

// ── the stand at Tzvika's stall (the shuk): a wooden table with a riser, one of each pack on it, a painted plate ──
function standAt() {
    const Ln = shukDebug.lane(), v = IL_STALL.vendor;
    if (!Ln) return null;
    const lx = v.x + IL_STALL.stand.dx, lz = Ln.z + v.s * (Ln.front + IL_STALL.stand.inset);
    const a = toWorld(lx, lz, {}), b = toWorld(lx, lz - v.s, {});
    return { x: a.x, z: a.z, ry: Math.atan2(b.x - a.x, b.z - a.z) };
}
function buildStand() {
    const at = standAt();
    if (!at || !ctx.scene) return null;
    const keep = [], own = o => { keep.push(o); return o; };
    const g = new THREE.Group(); g.name = "IsraelGoodsStand"; g.position.set(at.x, 0, at.z); g.rotation.y = at.ry;
    const wood = own(new THREE.MeshStandardMaterial({ color: "#B07A45", roughness: 0.8 })), dark = own(new THREE.MeshStandardMaterial({ color: "#7A5230", roughness: 0.85 }));
    const b = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(own(new THREE.BoxGeometry(w, h, d)), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const W = 2.7;
    b(W, 0.06, 0.62, wood, 0, 0.78, 0); b(W, 0.06, 0.3, wood, 0, 1.08, -0.2); b(W, 0.3, 0.04, dark, 0, 0.93, -0.06);
    for (const sx of [-1, 1]) { b(0.07, 0.78, 0.07, dark, sx * (W / 2 - 0.08), 0.39, 0.24); b(0.07, 1.08, 0.07, dark, sx * (W / 2 - 0.08), 0.54, -0.28); }
    b(W - 0.1, 0.05, 0.05, dark, 0, 0.3, 0.24);
    // a striped awning over it (the shuk's colours)
    const aw = tex(own, 128, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#FFFFFF" : "#E53977"; c.fillRect(i * 16, 0, 16, h); } });
    const awn = new THREE.Mesh(own(new THREE.PlaneGeometry(W + 0.3, 0.8)), own(new THREE.MeshStandardMaterial({ map: aw, side: THREE.DoubleSide, roughness: 0.8 })));
    awn.position.set(0, 2.05, 0.2); awn.rotation.x = -1.15; g.add(awn);
    // his board over the awning, read from across the lane: TZVIKA'S · FOR THE SUITCASE
    const bd = tex(own, 1024, 256, (c, w, h) => {
        c.fillStyle = "#E53977"; c.fillRect(0, 0, w, h); c.strokeStyle = "#FFF3DC"; c.lineWidth = 14; c.strokeRect(12, 12, w - 24, h - 24);
        c.save(); c.direction = "rtl"; c.font = "900 84px Arial"; c.textAlign = "center"; c.fillStyle = "#FFE082"; c.fillText("צביקה · למזוודה", w / 2, 104); c.restore();
        c.font = "900 78px Fredoka, Arial Black, Arial"; c.textAlign = "center"; c.fillStyle = "#FFFFFF"; c.fillText("FOR THE SUITCASE", w / 2, 204);
    });
    const board = new THREE.Mesh(own(new THREE.PlaneGeometry(W + 0.2, (W + 0.2) / 4)), own(new THREE.MeshStandardMaterial({ map: bd, roughness: 0.7, emissive: "#ffffff", emissiveMap: bd, emissiveIntensity: 0.18 })));
    board.position.set(0, 3.12, -0.1); g.add(board);
    for (const sx of [-1, 1]) b(0.05, 0.75, 0.05, dark, sx * (W / 2 - 0.08), 2.45, -0.12);
    for (const sx of [-1, 1]) b(0.05, 1.0, 0.05, dark, sx * (W / 2 - 0.08), 1.6, -0.28);
    // the painted plate on the table's front: a drawn suitcase + FOR THE SUITCASE (Hebrew above, drawn right-to-left)
    const pl = tex(own, 512, 128, (c, w, h) => {
        c.fillStyle = "#FFF3DC"; c.fillRect(0, 0, w, h); c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
        c.fillStyle = "#F2679A"; c.beginPath(); c.roundRect(28, 38, 74, 66, 14); c.fill(); c.lineWidth = 6; c.stroke(); c.beginPath(); c.roundRect(48, 18, 34, 22, 8); c.stroke();
        c.save(); c.direction = "rtl"; c.font = "900 44px Arial"; c.textAlign = "center"; c.fillStyle = "#C62828"; c.fillText("למזוודה", 310, 52); c.restore();
        c.font = "900 36px Fredoka, Arial Black, Arial"; c.textAlign = "center"; c.fillStyle = INK; c.fillText("FOR THE SUITCASE", 310, 100);
    });
    const plate = new THREE.Mesh(own(new THREE.PlaneGeometry(1.5, 0.375)), own(new THREE.MeshStandardMaterial({ map: pl, roughness: 0.7 })));
    plate.position.set(0, 0.52, 0.275); g.add(plate);
    // the packs: one of each on the riser + the table (a row at the back, a row in front)
    const ids = Object.keys(IL_GOODS);
    ids.forEach((id, i) => {
        const back = i < 4, n = back ? 4 : ids.length - 4, k = back ? i : i - 4;
        const p = pack(own, id), w = new THREE.Group();
        w.position.set((k - (n - 1) / 2) * (W / (n + 0.4)), (back ? 1.11 : 0.81) + 0.26, back ? -0.24 : 0.04); w.scale.setScalar(0.5); w.rotation.set(-0.12, (k - (n - 1) / 2) * 0.06, 0);
        w.add(p); g.add(w);
    });
    ctx.scene.add(g);
    return { obj: g, keep };
}
function dropStand() {
    const s = G.stand; G.stand = null;
    if (!s) return;
    s.obj.removeFromParent();
    for (const o of s.keep) { try { if (o.dispose) o.dispose(); } catch (e) { /* */ } }
}
const inJlm = () => !!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem");

/** Registered from the feature's index once its switch is read (so a page with the stage off has no stall). */
export function initGoods(live, staticOn) {
    G.live = live;
    if (!staticOn) return;
    const cant = () => { const w = suitcase.cant(); return w === "full" ? L.tagFull : w ? L.tagNoCase : ""; };
    for (const [id, g] of Object.entries(IL_GOODS)) GOODS[id] = { icon: g.icon, name: g.name, price: g.price, does: L.goodDoes, look: "bag", suitcase: true, cant };
    // the shuk: one more vendor (its board is the shuk's own "nuts & seeds"), every pack on his card
    const v = IL_STALL.vendor;
    if (!SHUK.vendors.some(x => x.id === v.id)) SHUK.vendors.push(v);
    STOCK[v.id] = { goods: Object.keys(IL_GOODS), special: [] };
    KIT.hours[v.id] = { all: "0-6 0-24" };
    KIT.keeper[v.id] = { buy: v.buy, poor: v.poor, enter: v.hello, sold: v.full };
    FROM[v.id] = "the shuk";
    // Tel Aviv: Kiosk 172 keeps two of them by the till
    try { const k = NIGHT.places.tlv_kiosk; for (const id of IL_STALL.kiosk) if (!k.day.includes(id)) k.day.push(id); } catch (e) { console.warn("[purpose] kiosk", e); }
    // bought → into the suitcase (the kit took the coins; def.cant made sure there's room)
    on("shops:good", e => {
        if (!e || !IL_GOODS[e.id]) return;
        const r = suitcase.add(e.id);
        if (r.ok) H.toast(L.inCase(suitcase.count, suitcase.cap), "pink", { key: "purposeCase", prio: 2 });
        else console.warn("[purpose] a good with no suitcase", e.id, r.why);
    });
    // the stand: there while she's in Jerusalem (checked once a second)
    hook("hud", dt => {
        if ((G.t += dt || 0) < 1) return;
        G.t = 0;
        const want = G.live() && inJlm() && !!PL.byName && !!PL.byName[SHUK.street];
        if (want && !G.stand) { try { G.stand = buildStand(); } catch (e) { console.error("[purpose] stand", e); } }
        else if (!want && G.stand) dropStand();
        if (G.stand && shukDebug.SH) G.stand.obj.visible = shukDebug.SH.state === "open" || shukDebug.SH.state === "crush" || !shukDebug.SH.state;
    });
}
export const GOODS_DBG = { G, IL_GOODS, IL_STALL, pack, standAt, buildStand, dropStand };
