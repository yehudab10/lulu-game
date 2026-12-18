// features/arcade/prizes.js — 🏆 THE PRIZE WALL: every prize is a real little model on the shelves behind Dovid's counter
// (built from primitives with features/decor's Kit — the whole wall is ≤ 4 draws, the price tags one more), and the prize
// counter itself: she POINTS at the shelf (a glowing frame moves along it — the stick / the arrows / a tap on the prize),
// the line at the top says what it is and what it costs, ✋ trades the tickets for it. Tickets buy prizes and nothing else.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx } from "../../core/ctx.js";
import { Kit } from "../decor/props.js";
import { PRIZES, TOP_SHELF, SEASONAL } from "./data.js";
import { txt } from "./kit.js";

/** Where the wall is (room metres): the left wall, the shelves facing +x. */
export const WALL = { x: -7.05, z0: 1.7, dz: 1.02, ys: [0.92, 1.42, 1.92, 2.42], depth: 0.46 };
/** The counter's own row (shelf 4): this season's specials, then THE TOP SHELF in its glass case at the end. */
export const COUNTER_ROW = { x: -5.5, y: 1.05, z0: 1.75, dz: 0.72, top: 5.75 };
/** Every prize on offer today: the wall's 20 + the season's + the top shelf. (date: the world's) */
export function allPrizes(date = (ctx.worldDate ? ctx.worldDate() : new Date())) {
    let day = null; try { day = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null; } catch (e) { /* */ }
    const extra = SEASONAL.filter(p => { try { return p.when(date, day); } catch (e) { return false; } }).map(p => Object.assign({ shelf: 4, seasonal: true }, p));
    return PRIZES.concat(extra, [Object.assign({ shelf: 4, top: true }, TOP_SHELF)]);
}
let ROW4 = [];
export function prizeSpot(p) {
    if (p.shelf === 4) { if (p.top) return { x: COUNTER_ROW.x, y: COUNTER_ROW.y, z: COUNTER_ROW.top, counter: true }; const i = Math.max(0, ROW4.findIndex(q => q.id === p.id)); return { x: COUNTER_ROW.x, y: COUNTER_ROW.y, z: COUNTER_ROW.z0 + i * COUNTER_ROW.dz, counter: true }; }
    const row = PRIZES.filter(q => q.shelf === p.shelf), i = row.indexOf(p);
    return { x: WALL.x, y: WALL.ys[p.shelf], z: WALL.z0 + i * WALL.dz };
}

// ── the looks (k = a decor Kit; (x, y, z) = the middle of its spot on the shelf top; it faces +x, toward the room) ──
const LOOK = {
    poster(k, x, y, z) { k.box(0.02, 0.42, 0.3, "#2A0F3D", x - 0.12, y + 0.24, z); k.box(0.025, 0.08, 0.24, "#FF4F9A", x - 0.11, y + 0.36, z, { m: "glow" }); k.box(0.025, 0.05, 0.2, "#6FE3FF", x - 0.11, y + 0.24, z, { m: "glow" }); k.box(0.025, 0.04, 0.16, "#FFE14F", x - 0.11, y + 0.14, z, { m: "glow" }); },
    pickle(k, x, y, z) { k.add(new THREE.CapsuleGeometry(0.1, 0.22, 4, 10), "#7CB342", x, y + 0.21, z, { rz: 0.12 }); for (let i = 0; i < 6; i++) k.ball(0.018, "#AED581", x + 0.09, y + 0.12 + i * 0.05, z + (i % 2 ? 0.04 : -0.04), {}, 5); for (const s of [-1, 1]) { k.ball(0.025, "#FFFFFF", x + 0.09, y + 0.3, z + s * 0.04, {}, 6); k.ball(0.012, "#111111", x + 0.11, y + 0.3, z + s * 0.04, {}, 5); } },
    headband(k, x, y, z) { k.torus(0.1, 0.018, "#FF4F9A", x, y + 0.12, z, { ry: Math.PI / 2 }, Math.PI, 16); for (let i = 0; i < 5; i++) k.box(0.03, 0.03, 0.03, ["#FFE14F", "#6FE3FF", "#7CFF6B", "#FF9F1C", "#FFFFFF"][i], x, y + 0.12 + Math.sin(i * 0.7 + 0.2) * 0.1, z - 0.1 + i * 0.05, { m: "glow" }); },
    bandana(k, x, y, z) { k.cone(0.14, 0.2, "#7C4DFF", x, y + 0.11, z, { rx: Math.PI, ry: Math.PI / 4 }, 3); for (let i = 0; i < 4; i++) k.box(0.02, 0.025, 0.025, "#FFE14F", x + 0.06, y + 0.1 + (i % 2) * 0.04, z - 0.05 + i * 0.03, { m: "glow" }); },
    score(k, x, y, z) { k.box(0.03, 0.3, 0.38, "#E8B923", x - 0.12, y + 0.17, z, { m: "shiny" }); k.box(0.032, 0.24, 0.32, "#0B0620", x - 0.11, y + 0.17, z); k.box(0.034, 0.05, 0.22, "#7CFF6B", x - 0.1, y + 0.2, z, { m: "glow" }); k.box(0.034, 0.03, 0.12, "#FF4F9A", x - 0.1, y + 0.11, z, { m: "glow" }); },
    ticketrug(k, x, y, z) { k.cyl(0.11, 0.11, 0.3, "#FF9F1C", x, y + 0.11, z, { rx: Math.PI / 2 }, 16); k.cyl(0.04, 0.04, 0.31, "#5D2E00", x, y + 0.11, z, { rx: Math.PI / 2 }, 8); k.box(0.22, 0.01, 0.3, "#FFB74D", x + 0.13, y + 0.005, z); },
    bowtie(k, x, y, z) { for (const s of [-1, 1]) k.cone(0.08, 0.14, "#E53935", x, y + 0.12, z + s * 0.07, { rx: s * Math.PI / 2 }, 4); k.ball(0.035, "#FFE14F", x + 0.01, y + 0.12, z, { m: "glow" }, 8); k.cyl(0.008, 0.008, 0.06, "#111", x + 0.02, y + 0.16, z, {}, 4); },
    shades(k, x, y, z) { for (const s of [-1, 1]) { k.box(0.02, 0.09, 0.12, "#FF9F1C", x, y + 0.14, z + s * 0.075); k.box(0.022, 0.065, 0.1, "#1A1033", x + 0.005, y + 0.14, z + s * 0.075, { m: "shiny" }); } k.box(0.02, 0.02, 0.05, "#FF9F1C", x, y + 0.16, z); k.box(0.05, 0.02, 0.06, "#555", x - 0.02, y + 0.06, z); },
    rug(k, x, y, z) { k.cyl(0.13, 0.13, 0.32, "#E91E63", x, y + 0.13, z, { rx: Math.PI / 2 }, 16); for (let i = 0; i < 3; i++) k.box(0.02, 0.05, 0.05, "#FFFFFF", x + 0.13, y + 0.1 + i * 0.05, z - 0.05 + (i % 2) * 0.1); },
    collar(k, x, y, z) { k.torus(0.09, 0.022, "#E8B923", x, y + 0.11, z, { ry: Math.PI / 2, m: "shiny" }, Math.PI * 2, 18); k.box(0.02, 0.05, 0.08, "#FF9F1C", x + 0.02, y + 0.02, z); },
    lava(k, x, y, z) { k.cone(0.09, 0.08, "#37474F", x, y + 0.04, z, {}, 10); k.cyl(0.06, 0.08, 0.36, "#7C4DFF", x, y + 0.26, z, { m: "glass" }, 12); k.cone(0.06, 0.16, "#E53935", x, y + 0.52, z, {}, 10); k.ball(0.04, "#FF6E40", x, y + 0.2, z, { m: "glow" }, 8); k.ball(0.03, "#FFB300", x, y + 0.33, z, { m: "glow" }, 8); for (const s of [-1, 1]) k.box(0.03, 0.1, 0.02, "#E53935", x, y + 0.08, z + s * 0.09); },
    tee(k, x, y, z) { k.box(0.04, 0.36, 0.3, "#311B92", x - 0.04, y + 0.2, z); for (const s of [-1, 1]) k.box(0.04, 0.3, 0.09, "#311B92", x - 0.04, y + 0.22, z + s * 0.19, { rx: s * 0.4 }); k.box(0.045, 0.08, 0.2, "#FF4F9A", x - 0.02, y + 0.26, z, { m: "glow" }); k.box(0.045, 0.03, 0.2, "#6FE3FF", x - 0.02, y + 0.18, z, { m: "glow" }); },
    squad(k, x, y, z) {
        const plush = (px, pz, c, s) => { k.ball(0.075 * s, c, x + px, y + 0.07 * s, z + pz, { sy: 0.85 }); k.ball(0.05 * s, c, x + px, y + 0.17 * s, z + pz); for (const q of [-1, 1]) k.ball(0.01 * s, "#111", x + px + 0.045 * s, y + 0.18 * s, z + pz + q * 0.018 * s, {}, 4); };
        plush(0, -0.13, "#7CB342", 1.1); plush(0.02, 0, "#D7A15B", 1.2); plush(0, 0.13, "#ECE3C8", 1.0); plush(-0.1, -0.06, "#6D4C41", 0.9); plush(-0.1, 0.07, "#C98B3A", 0.95);
    },
    sweater(k, x, y, z) { k.box(0.16, 0.12, 0.26, "#00897B", x, y + 0.06, z); for (let i = 0; i < 3; i++) k.box(0.165, 0.02, 0.265, i % 2 ? "#FFE14F" : "#FFFFFF", x, y + 0.03 + i * 0.035, z); },
    pixel(k, x, y, z) {
        k.box(0.03, 0.4, 0.4, "#212121", x - 0.12, y + 0.22, z);
        const px = ["..hhhh..", ".hhhhhh.", "hhffffhh", "hfeffefh", "hffffffh", ".ffmmff.", "..tttt..", ".tttttt."], col = { h: "#4E342E", f: "#F2C9A6", e: "#111111", m: "#E91E63", t: "#4FC3F7" };
        px.forEach((row, r) => [...row].forEach((ch, c) => { if (col[ch]) k.box(0.034, 0.042, 0.042, col[ch], x - 0.1, y + 0.38 - r * 0.042, z - 0.147 + c * 0.042); }));
    },
    sneakers(k, x, y, z) { for (const s of [-1, 1]) { k.box(0.2, 0.08, 0.09, "#FFFFFF", x, y + 0.06, z + s * 0.07); k.box(0.21, 0.025, 0.095, "#FF4F9A", x, y + 0.015, z + s * 0.07, { m: "glow" }); k.box(0.06, 0.05, 0.08, "#FFFFFF", x - 0.07, y + 0.12, z + s * 0.07); } },
    gumball(k, x, y, z) { k.box(0.16, 0.06, 0.16, "#C62828", x, y + 0.03, z); k.cyl(0.05, 0.07, 0.14, "#C62828", x, y + 0.13, z, {}, 10); k.ball(0.13, "#E1F5FE", x, y + 0.32, z, { m: "glass" }, 14); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.07 * Math.sqrt(i / 14); k.ball(0.025, ["#FF4F9A", "#FFE14F", "#6FE3FF", "#7CFF6B", "#FF9F1C"][i % 5], x + Math.cos(a) * r, y + 0.25 + (i % 4) * 0.035, z + Math.sin(a) * r, {}, 6); } k.cyl(0.03, 0.03, 0.03, "#E8B923", x, y + 0.46, z, { m: "shiny" }, 8); k.box(0.03, 0.04, 0.04, "#E8B923", x + 0.07, y + 0.14, z, { m: "shiny" }); },
    bag(k, x, y, z) { k.box(0.14, 0.3, 0.24, "#6FE3FF", x, y + 0.16, z); k.box(0.15, 0.1, 0.2, "#00ACC1", x + 0.02, y + 0.1, z); k.box(0.16, 0.012, 0.012, "#C9CED6", x, y + 0.34, z, { m: "shiny" }); for (const s of [-1, 0, 1]) k.box(0.012, 0.08, 0.012, "#C9CED6", x + 0.07, y + 0.3, z + s * 0.04, { m: "shiny", rz: s * 0.3 }); k.ball(0.03, "#7CB342", x + 0.08, y + 0.22, z, {}, 6); },
    joystick(k, x, y, z) { k.box(0.03, 0.42, 0.42, "#1A1033", x - 0.12, y + 0.24, z); k.box(0.035, 0.03, 0.03, "#FF4F9A", x - 0.1, y + 0.16, z, { m: "glow" }); k.box(0.035, 0.18, 0.025, "#FF4F9A", x - 0.1, y + 0.26, z, { m: "glow", rx: 0.3 }); k.ball(0.045, "#FF4F9A", x - 0.1, y + 0.36, z + 0.03, { m: "glow" }, 8); for (const s of [-1, 1]) k.ball(0.03, s < 0 ? "#6FE3FF" : "#FFE14F", x - 0.1, y + 0.12, z + s * 0.12, { m: "glow" }, 8); },
    minicab(k, x, y, z) {
        k.box(0.2, 0.42, 0.22, "#3A0D3A", x, y + 0.21, z); k.box(0.012, 0.24, 0.14, "#12051C", x + 0.105, y + 0.27, z);
        for (let r = 0; r < 5; r++) k.box(0.014, 0.03, 0.03 * (r % 2 ? 2 : 3), r === 4 ? "#FFE14F" : "#FF4F9A", x + 0.11, y + 0.18 + r * 0.04, z, { m: "glow" });
        k.box(0.08, 0.03, 0.18, "#24123F", x + 0.12, y + 0.12, z); k.cyl(0.02, 0.02, 0.02, "#E53935", x + 0.13, y + 0.14, z, {}, 10);
        k.box(0.22, 0.03, 0.24, "#FFE14F", x, y + 0.43, z, { m: "glow" });
    },
    snowman(k, x, y, z) { k.ball(0.09, "#FAFAFA", x, y + 0.09, z); k.ball(0.065, "#FAFAFA", x, y + 0.22, z); k.cone(0.015, 0.05, "#FF9800", x + 0.07, y + 0.22, z, { rz: -Math.PI / 2 }, 6); k.box(0.02, 0.02, 0.13, "#E53935", x, y + 0.165, z); for (const s of [-1, 1]) k.ball(0.009, "#111", x + 0.055, y + 0.245, z + s * 0.022, {}, 4); },
    crown(k, x, y, z) { k.cyl(0.09, 0.09, 0.06, "#E8B923", x, y + 0.05, z, { m: "shiny" }, 16); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; k.cone(0.02, 0.06, "#E8B923", x + Math.cos(a) * 0.08, y + 0.11, z + Math.sin(a) * 0.08, { m: "shiny" }, 4); k.ball(0.012, ["#E53935", "#29B6F6", "#7CFF6B"][i % 3], x + Math.cos(a) * 0.09, y + 0.05, z + Math.sin(a) * 0.09, { m: "glow" }, 6); } },
    scarf(k, x, y, z) { k.torus(0.07, 0.025, "#FAFAFA", x, y + 0.08, z, { ry: Math.PI / 2 }, Math.PI * 2, 14); for (let i = 0; i < 3; i++) k.box(0.02, 0.02, 0.15, "#E53935", x + 0.02, y + 0.06 + i * 0.03, z); },
    beachball(k, x, y, z) { k.cyl(0.11, 0.11, 0.26, "#29B6F6", x, y + 0.11, z, { rx: Math.PI / 2 }, 16); for (let i = 0; i < 4; i++) k.box(0.225, 0.04, 0.02, ["#FFE14F", "#FF4F9A", "#FFFFFF", "#7CFF6B"][i], x, y + 0.03 + i * 0.05, z + 0.13); },
    jacket(k, x, y, z) { k.box(0.05, 0.44, 0.34, "#7B1FA2", x - 0.04, y + 0.24, z); for (const s of [-1, 1]) { k.box(0.05, 0.4, 0.09, "#FFE14F", x - 0.04, y + 0.24, z + s * 0.21, { rx: s * 0.25 }); k.box(0.055, 0.03, 0.09, "#FFFFFF", x - 0.03, y + 0.06, z + s * 0.23); } k.box(0.055, 0.42, 0.01, "#FFE14F", x - 0.02, y + 0.24, z); k.box(0.056, 0.1, 0.1, "#FF4F9A", x - 0.015, y + 0.32, z - 0.09, { m: "glow" }); },
};

/** Build the wall: the shelves (merged by the room's kit K), the prizes (a decor Kit), the price tags. → { tags, frame, spots } */
export function buildWall(rt, K) {
    const zEnd = WALL.z0 + 4 * WALL.dz;
    for (const y of WALL.ys) { K.box(WALL.depth, 0.04, zEnd - WALL.z0 + 0.9, "#5D4037", WALL.x - 0.02, y - 0.02, (WALL.z0 + zEnd) / 2); K.box(0.02, 0.03, zEnd - WALL.z0 + 0.9, "#FF4F9A", WALL.x + WALL.depth / 2 - 0.02, y - 0.03, (WALL.z0 + zEnd) / 2, { emissive: true }); }
    K.box(0.1, 2.0, zEnd - WALL.z0 + 1.1, "#2B1B3A", WALL.x - WALL.depth / 2 - 0.06, 1.75, (WALL.z0 + zEnd) / 2);
    const LIST = allPrizes();
    ROW4 = LIST.filter(p => p.shelf === 4 && !p.top);
    // the top shelf's glass case on the counter's end (+ the season's specials stand along the counter)
    K.box(0.5, 0.6, 0.5, "#CFE8F2", COUNTER_ROW.x, COUNTER_ROW.y + 0.3, COUNTER_ROW.top, { glass: true });
    K.box(0.52, 0.04, 0.52, "#FFE14F", COUNTER_ROW.x, COUNTER_ROW.y + 0.61, COUNTER_ROW.top, { emissive: true });
    const k = new Kit();
    for (const p of LIST) { const s = prizeSpot(p); try { (LOOK[p.look] || LOOK.poster)(k, s.x, s.y, s.z); } catch (e) { console.error("[arcade] prize look", p.id, e); } }
    const wall = k.build("ArcadePrizes");
    rt.add(wall);
    // the price tags: one canvas, one merged mesh (redrawn when one is bought)
    const ROWS = Math.ceil(LIST.length / 5);
    const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 64 * ROWS;
    const g = cv.getContext("2d"), tex = rt.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const quads = [];
    LIST.forEach((p, i) => {
        const s = prizeSpot(p), geo = new THREE.PlaneGeometry(0.4, 0.1), uv = geo.attributes.uv;
        const u0 = (i % 5) / 5, v1 = 1 - Math.floor(i / 5) / ROWS, u1 = u0 + 0.2, v0 = v1 - 1 / ROWS;
        uv.setXY(0, u0, v1); uv.setXY(1, u1, v1); uv.setXY(2, u0, v0); uv.setXY(3, u1, v0);
        geo.rotateY(Math.PI / 2);
        if (s.counter) geo.translate(s.x + 0.33, s.y - 0.06, s.z); else geo.translate(WALL.x + WALL.depth / 2 + 0.005, s.y - 0.075, s.z);
        quads.push(geo);
    });
    const tags = new THREE.Mesh(rt.own(mergeGeometries(quads, false)), rt.own(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })));
    for (const q of quads) q.dispose();
    tags.name = "arcade_tags"; tags.userData.keepClear = true; rt.add(tags);
    // the pointer: a glowing frame round the prize she's looking at
    const fg = [];
    const bar = (w, h, d, x, y, z) => { const b = new THREE.BoxGeometry(w, h, d); b.translate(x, y, z); fg.push(b.toNonIndexed()); };
    bar(0.02, 0.02, 0.6, 0, 0.56, 0); bar(0.02, 0.02, 0.6, 0, -0.02, 0); bar(0.02, 0.58, 0.02, 0, 0.27, -0.3); bar(0.02, 0.58, 0.02, 0, 0.27, 0.3);
    const frame = new THREE.Mesh(rt.own(mergeGeometries(fg, false)), rt.own(new THREE.MeshBasicMaterial({ color: "#FFE14F", toneMapped: false })));
    frame.visible = false; frame.name = "arcade_pointer"; rt.add(frame);
    const W = {
        wall, tags, frame, tex, list: LIST,
        drawTags(state) {
            g.clearRect(0, 0, cv.width, cv.height);
            LIST.forEach((p, i) => {
                const x = (i % 5) * 204.8, y = Math.floor(i / 5) * 64, st = state(p);
                g.fillStyle = st.owned ? "#2E7D32" : st.can ? "#FFF8E1" : "#3A2A4A"; g.fillRect(x + 4, y + 6, 196.8, 52);
                g.strokeStyle = "#FF9F1C"; g.lineWidth = 3; g.strokeRect(x + 5.5, y + 7.5, 193.8, 49);
                if (st.owned || st.off) { txt(g, st.owned ? "YOURS" : "—", x + 102, y + 33, 30, "#FFFFFF"); return; }
                // a little drawn ticket + the price
                g.fillStyle = "#FF9F1C"; g.fillRect(x + 22, y + 22, 40, 22); g.fillStyle = st.can ? "#FFF8E1" : "#3A2A4A";
                for (const cy of [y + 22, y + 44]) { g.beginPath(); g.arc(x + 42, cy, 5, 0, 7); g.fill(); }
                txt(g, p.t.toLocaleString("en-US"), x + 126, y + 33, 32, st.can ? "#BF360C" : "#FFB74D");
            });
            tex.needsUpdate = true;
        },
        point(p) {
            frame.visible = !!p;
            if (!p) return;
            const s = prizeSpot(p);
            frame.position.set(s.counter ? s.x + 0.34 : WALL.x + WALL.depth / 2 + 0.01, s.y, s.z);
        },
    };
    return W;
}

// ── who owns what (the features that hold the prize) ──
export function prizeOff(p) {
    if (p.kind === "pet") return !(ctx.pets && ctx.pets.live && ctx.pets.live());
    if (p.kind === "decor") return !(ctx.decor && ctx.decor.grant);
    if (p.kind === "clothes") return !(ctx.clothes && ctx.clothes.give);
    return true;
}
export function prizeOwned(p, S) {
    try {
        if (p.kind === "decor") return !!(ctx.decor && ctx.decor.owns(p.slot, p.opt));
        if (p.kind === "clothes") return !!(ctx.clothes && ctx.clothes.owns(p.piece));
        if (p.kind === "pet") return !!(ctx.pets && ctx.pets.owned && ctx.pets.owned().includes(p.item));
    } catch (e) { /* */ }
    return !!(S && S.prizes && S.prizes.includes(p.id));
}
/** Hand it over (the tickets are taken by the caller first). → true if it's hers now. */
export function grantPrize(p) {
    try {
        if (p.kind === "decor") return !!ctx.decor.grant(p.slot, p.opt) || ctx.decor.owns(p.slot, p.opt);
        if (p.kind === "clothes") { ctx.clothes.give(p.piece); return ctx.clothes.owns(p.piece); }
        if (p.kind === "pet") { const r = ctx.pets.give(p.item); return !!(r && r.ok) || ctx.pets.owned().includes(p.item); }
    } catch (e) { console.error("[arcade] prize", p.id, e); }
    return false;
}
export { LOOK, ROW4 };
