// features/hotel/plane.js — ✈️ THE KUGELSTELLATION LOUNGE: the old four-engine propeller plane on the hotel's plaza, turned
// into a cocktail lounge (soft drinks only here — the owner hasn't decided on drinks with effects). Up the red air stairs (a ✋
// on foot, index.js) → this room on the interiors engine, code-built from boxes merged by colour: a long narrow cabin, red
// booths with little tables along both sides, round windows, the bar where the cockpit used to start (Lou behind it), the
// cockpit door ("NO PASSENGERS"). A shared room (one plane for everyone, on the shared clock). Lou's drinks: a coin or three.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, emit } from "../../core/ctx.js";
import { models } from "../../models.js";
import { defineInterior, pick, pool } from "../interiors/engine.js";
import { canvasPlane, drawLines } from "../interiors/fx.js";
import { PLANE_BAR, PLANE_LINES, DATES, ic } from "./data.js";

const CW = 3.6, Z0 = -7.2, Z1 = 6.6, CH = 2.5, WALL_H = 1.6;
export const PDOOR = { x: 0.9, z: Z1 - 0.35 };
const BARZ = Z0 + 1.0, BAR1 = 0.5;      // (BAR1: the counter's right end)

function kit0() {
    const g = new THREE.Group(); g.name = "HotelPlaneKit";
    const d = new THREE.Object3D(); d.name = "Spot_door"; d.position.set(PDOOR.x, 0, PDOOR.z); d.rotation.y = Math.PI; g.add(d);
    const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(PDOOR.x - 0.5, 0, PDOOR.z - 1.4); g.add(l);
    return g;
}
models.hotel_planekit = models.hotel_planekit || kit0();

function kit(rt) {
    const groups = new Map();
    const api = {
        box(w, h, d, color, x, y, z, o = {}) {
            const g = new THREE.BoxGeometry(w, h, d); if (o.rx) g.rotateX(o.rx); g.translate(x, y, z); g.deleteAttribute("uv");
            const key = color + (o.emissive ? "*" : "");
            if (!groups.has(key)) groups.set(key, { color, o, list: [] });
            groups.get(key).list.push(g.toNonIndexed()); g.dispose();
            return api;
        },
        geo(g, color, o = {}) {
            if (g.index) { const n = g.toNonIndexed(); g.dispose(); g = n; }
            g.deleteAttribute("uv");
            const key = color + (o.emissive ? "*" : "") + (o.side ? "~" + o.side : "");
            if (!groups.has(key)) groups.set(key, { color, o, list: [] });
            groups.get(key).list.push(g);
            return api;
        },
        finish() {
            for (const { color, o, list } of groups.values()) {
                const m = rt.own(o.emissive ? new THREE.MeshBasicMaterial({ color, toneMapped: false }) : new THREE.MeshStandardMaterial({ color, roughness: o.rough != null ? o.rough : 0.7, metalness: o.metal || 0, side: o.side || THREE.FrontSide }));
                const mesh = new THREE.Mesh(rt.own(mergeGeometries(list, false)), m);
                for (const g of list) g.dispose();
                mesh.receiveShadow = !o.emissive; mesh.name = "hotelPlane_" + color; rt.add(mesh);
            }
            groups.clear();
        },
    };
    return api;
}

function build(rt) {
    const D = rt.data;
    rt.lulu.obj.rotation.y = Math.PI;
    rt.bounds = { x0: -CW / 2 + 0.35, x1: CW / 2 - 0.35, z0: Z0 + 0.4, z1: Z1 - 0.25 };
    rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    const K = kit(rt);
    // the cabin: straight lower walls, then the curved upper walls + ceiling (half an ellipse, seen from inside), the aisle carpet
    K.box(CW, 0.08, Z1 - Z0, "#3E2723", 0, -0.04, (Z0 + Z1) / 2).box(1.0, 0.02, Z1 - Z0, "#B71C1C", 0, 0.012, (Z0 + Z1) / 2);
    for (const s of [-1, 1]) {
        K.box(0.15, WALL_H, Z1 - Z0, "#F5F1E6", s * CW / 2, WALL_H / 2, (Z0 + Z1) / 2);
        K.box(0.04, 0.06, Z1 - Z0, "#C62828", s * (CW / 2 - 0.09), 0.85, (Z0 + Z1) / 2);
        K.box(0.3, 0.16, Z1 - Z0 - 1.6, "#ECE6D8", s * (CW / 2 - 0.25), WALL_H + 0.18, (Z0 + Z1) / 2 + 0.4);       // (the hat racks)
    }
    const arc = new THREE.CylinderGeometry(CW / 2 + 0.02, CW / 2 + 0.02, Z1 - Z0, 20, 1, true, -Math.PI / 2, Math.PI);
    arc.rotateX(-Math.PI / 2); arc.scale(1, (CH - WALL_H) / (CW / 2), 1);
    arc.translate(0, WALL_H, (Z0 + Z1) / 2);
    K.geo(arc, "#FBF9F4", { side: THREE.BackSide });
    K.box(0.36, 0.03, Z1 - Z0 - 1, "#FFF3D6", 0, CH - 0.04, (Z0 + Z1) / 2, { emissive: true });
    K.box(CW, CH + 0.1, 0.15, "#ECEFF1", 0, (CH + 0.1) / 2, Z1).box(CW, CH + 0.1, 0.15, "#5D4037", 0, (CH + 0.1) / 2, Z0);
    col("wallL", -CW, -CW / 2 + 0.3, Z0, Z1); col("wallR", CW / 2 - 0.3, CW, Z0, Z1);
    // the booths: red benches facing each other across a little table, both sides
    for (let k = 0; k < 4; k++) {
        const z = Z0 + 3.2 + k * 2.4;
        for (const s of [-1, 1]) {
            if (!k && s > 0) continue;            // (no booth here: she walks past the bar's end to the cockpit door)
            const x = s * (CW / 2 - 0.62);
            for (const e of [-1, 1]) {
                K.box(0.75, 0.42, 0.5, "#C62828", x, 0.21, z + e * 0.75).box(0.75, 0.95, 0.14, "#B71C1C", x, 0.62, z + e * 1.0);
                K.box(0.62, 0.22, 0.03, "#FAFAFA", x, 0.98, z + e * 0.92);                    // (the white headrest cover)
                K.box(0.08, 0.12, 0.4, "#9E1B1B", x + 0.36, 0.5, z + e * 0.78);                // (the armrest)
            }
            K.box(0.6, 0.05, 0.7, "#FAFAFA", x, 0.72, z).box(0.08, 0.7, 0.08, "#B0BEC5", x, 0.36, z);
            col(`booth${k}${s}`, x - 0.45, x + 0.45, z - 1.06, z + 1.06);
        }
    }
    // the bar (the cockpit end): walnut, a brass rail, bottles of seltzer + syrups, Lou
    // (its right end is open: the way to the cockpit door — the counter went from wall to wall and nobody could ever knock)
    const BW = CW / 2 - 0.1 + BAR1, BX = (BAR1 - CW / 2 + 0.1) / 2;
    K.box(BW, 1.05, 0.55, "#5D4037", BX, 0.52, BARZ + 0.6).box(BW + 0.06, 0.06, 0.65, "#FAFAFA", BX, 1.08, BARZ + 0.6).box(BW, 0.05, 0.05, "#FFB300", BX, 0.25, BARZ + 0.92, { metal: 0.7, rough: 0.3 });
    for (let i = 0; i < 7; i++) K.box(0.08, 0.3, 0.08, i % 2 ? "#80DEEA" : "#EF9A9A", -1.4 + i * 0.3, 1.7, Z0 + 0.14);
    K.box(2.2, 0.05, 0.25, "#8D6E63", -0.5, 1.53, Z0 + 0.18).box(2.1, 0.03, 0.05, "#FFD54F", -0.5, 1.5, Z0 + 0.3, { emissive: true });
    col("bar", -CW, BAR1 + 0.05, Z0, BARZ + 0.95);
    rt.person("lou", "npcMan", { x: -0.4, z: BARZ - 0.05, ry: 0 }, { name: PLANE_BAR.name, colors: PLANE_BAR.colors });
    // the cockpit door + its sign; the round windows (one painted strip each side)
    K.box(0.8, 1.9, 0.06, "#4E342E", 1.1, 0.95, Z0 + 0.1);
    K.finish();
    // the round windows: one daylight picture, a pane per seat row both sides (one merged mesh), a grey rim round each
    {
        const c = document.createElement("canvas"); c.width = 64; c.height = 96;
        const g = c.getContext("2d"), sky = g.createLinearGradient(0, 0, 0, 96);
        sky.addColorStop(0, "#5FA8EE"); sky.addColorStop(0.62, "#CFE8FB"); sky.addColorStop(0.63, "#9CC27A"); sky.addColorStop(1, "#7FA65C");
        g.fillStyle = sky; g.fillRect(0, 0, 64, 96);
        g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.ellipse(20, 26, 6, 14, -0.4, 0, 7); g.fill();
        const tex = rt.own(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace;
        const panes = [], rims = [];
        for (let k = 0; k < 9; k++) {
            const z = Z0 + 2.6 + k * 1.2;
            for (const s of [-1, 1]) {
                const p = new THREE.CircleGeometry(0.16, 18); p.scale(1, 1.35, 1); p.rotateY(-s * Math.PI / 2); p.translate(s * (CW / 2 - 0.08), 1.22, z);
                panes.push(p);
                const r = new THREE.TorusGeometry(0.18, 0.035, 5, 18); r.scale(1, 1.35, 1); r.rotateY(-s * Math.PI / 2); r.translate(s * (CW / 2 - 0.085), 1.22, z);
                r.deleteAttribute("uv"); rims.push(r);
            }
        }
        const pm = new THREE.Mesh(rt.own(mergeGeometries(panes, false)), rt.own(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })));
        pm.name = "hotelPlane_windows"; rt.add(pm);
        const rm = new THREE.Mesh(rt.own(mergeGeometries(rims, false)), rt.own(new THREE.MeshStandardMaterial({ color: "#B0BEC5", roughness: 0.4, metalness: 0.3 })));
        rm.name = "hotelPlane_rims"; rt.add(rm);
        for (const g2 of panes.concat(rims)) g2.dispose();
    }
    const sign = canvasPlane(rt.set, 0.7, 0.3, (g, W, H) => { g.fillStyle = "#C62828"; g.fillRect(0, 0, W, H); drawLines(g, "NO PASSENGERS\n(yes, you)", W / 2, H / 2, Math.round(H * 0.28), "#FFF8E1", { maxW: W * 0.94 }); }, { px: 256 });
    sign.mesh.position.set(1.1, 1.55, Z0 + 0.15); rt.add(sign.mesh);
    const menu = canvasPlane(rt.set, 1.6, 0.6, (g, W, H) => { g.fillStyle = "#FBF8F1"; g.fillRect(0, 0, W, H); drawLines(g, "THE KUGELSTELLATION LOUNGE\nfizz · cream · cherries", W / 2, H / 2, Math.round(H * 0.2), "#C62828", { maxW: W * 0.94, font: "Georgia, serif" }); }, { px: 512 });
    menu.mesh.position.set(-0.5, 2.05, Z0 + 0.14); rt.add(menu.mesh);
    // people: a couple on a (second) date in a booth, a tourist with a camera
    const z = Z0 + 3.2 + 2 * 2.4, x = -(CW / 2 - 0.62);
    D.him = rt.person("pHim", "npcMan", { x, z: z - 0.75, ry: 0 }, { name: "A bochur on a second date", y: 0.42, pose: { sit: true }, faceLulu: false, collide: false, colors: { Top: "#212121", Bottom: "#212121", Shirt: "#FAFAFA", Pants: "#212121" } });
    D.her = rt.person("pHer", "npcWoman", { x, z: z + 0.75, ry: Math.PI }, { name: "A girl on a second date", y: 0.42, pose: { sit: true }, faceLulu: false, collide: false, colors: { Top: "#00695C", Bottom: "#263238" } });
    D.tour = rt.person("pTour", "npcWoman", { x: CW / 2 - 0.62, z: Z0 + 3.2 + 3 * 2.4 + 0.75, ry: Math.PI }, { name: "A tourist", y: 0.42, pose: { sit: true }, faceLulu: false, collide: false, colors: { Top: "#FF7043", Bottom: "#5D4037" } });
    D.di = 0;
    // ✋ the bar, the cockpit, a booth to sit in
    const louLine = pool(PLANE_LINES.lou);
    rt.hot({ id: "planeBar", who: "lou", x: -0.2, z: BARZ + 1.45, r: 1.3, label: ic("cup", "Order at Lou's bar"),
        action: async r => {
            const i = await r.choose(PLANE_BAR.name, louLine(), PLANE_BAR.menu.map(m => `${m[0]} · ${m[1]}`).concat(["Just look"]), { emoji: "🥤", person: r.byId.lou });
            if (i < 0 || i >= PLANE_BAR.menu.length) return;
            const [what, cost, line] = PLANE_BAR.menu[i];
            if (!r.pay(cost)) { r.bubble("…I'll just look at the cherries.", r.lulu.obj, 2.4); return; }
            emit("hotel:order", { what, cost, where: "plane" });
            r.bubble(line, r.lulu.obj, 3);
        } });
    rt.hot({ id: "cockpit", x: 1.08, z: Z0 + 0.75, r: 0.8, label: ic("knock", "Knock on the cockpit"), action: r => r.bubble(pick(PLANE_LINES.cockpit), r.lulu.obj, 2.8) });
    if (ctx.usables && ctx.usables.attach) {
        const bz = Z0 + 3.2 + 2.4;
        const bu = ctx.usables.attach(rt, { id: "booth", kind: "sit", what: "bench", label: s => ic(s ? "up" : "sit", s ? "Stand up" : "Take a booth"), x: CW / 2 - 1.35, z: bz - 0.75, r: 0.7, seat: { x: CW / 2 - 0.62, z: bz - 0.75, ry: 0 }, col: "booth1" + 1 });
        if (bu) bu.used = 1;          // (no stock "*sits*" line)
    }
    rt.every(9, 14, r => {
        const L = DATES[(r.data.di++ + 3) % DATES.length];
        r.bubble(L.him, r.data.him.p.obj, 2.6);
        r.timers.push({ once: true, t: 2.8, gate: false, fn: () => { if (!r.disposed) r.bubble(L.her, r.data.her.p.obj, 2.6); } });
    }, { first: 4 });
    rt.every(18, 26, r => r.bubble(pick(PLANE_LINES.tourist), r.data.tour.p.obj, 2.8), { first: 10 });
}

export const PLANE_DEF = defineInterior({
    id: "hotelPlane", name: "The Kugelstellation Lounge", short: "the plane", emoji: "", title: "THE KUGELSTELLATION", model: "hotel_planekit",
    tagline: "Trans Kugel Airlines · cleared for snacks", models: ["npcWoman", "npcMan", "luluPerson"], light: "indoor", ceil: CH - 0.1,
    cam: { dist: 4.2, height: 2.0 }, walkSpeed: 2.8, build,
});
