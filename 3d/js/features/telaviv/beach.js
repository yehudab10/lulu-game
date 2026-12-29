// features/telaviv/beach.js — THE HERO: the Tayelet, the beach and the sea (ci/telaviv). Local frame = the town's (+z = west,
// the sea; the game's sun sets toward +z, a little to the south = +x, where Jaffa stands).
//   • the Tayelet: the promenade's wave-pattern paving over the whole street, palms, a low white sea wall with gaps (people
//     sit on it), the outdoor gym (✋ PULL-UPS), shower posts (✋ RINSE OFF)
//   • the sand: rows of umbrellas + sunbeds with sunbathers (some are seats for her), towels, the lifeguard hut on stilts +
//     its flags, a volleyball game, matkot pairs on the wet sand (their balls fly — one instanced draw)
//   • the SEA: one plane (shallow turquoise → deep blue in its vertex colours, a scrolling ripple map, the sun's glint),
//     two foam strips washing in and out at the shore, a breakwater, sailboats; Jaffa's old port + clock tower to the south
//   • SWIMMING: past the shoreline she wades (slower), then swims — sunk to her shoulders, pitched forward, bobbing, a ring on
//     the water; the lifeguard yells if she goes too far (and the water stops her there). Back on the sand she walks again.
//   • MATKOT: ✋ at the free pair's spot → a rally: the ball comes, ✋ at the right moment = TOK; a best score; pays nothing.
//   • WHO'S OUT (ci/polish-away): by day the sunbathers under open umbrellas; after dark (and in the rain) the umbrellas are
//     folded, the day people have gone home block by block, and at night there are couples on the sand, a kumzitz round a
//     fire (✋ SIT BY THE FIRE) and a line of light along the whole sea wall.
// The far hills of the horizon (features/horizon) don't stand in the sea: off while she's here.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { PL, toWorld, toLocal, wH } from "../town/plan.js";
import { Parts, person, SKIN, nearOnly, thin } from "../jerusalem/geo.js";
import { Patches } from "../town/spill.js";
import { fireTick, fireRests, fireGone, FS } from "./fire.js";
import { solid, inTlv, herLocal } from "./index.js";
import { out } from "../town/props.js";
import { Boards } from "./signs.js";
import { boardAtlas, addSeat, tmats } from "./streets.js";
import { tone } from "../interiors/fx.js";
import { useAt } from "../useit/index.js";

export const BEACH = {
    PROM0: 37, PROM1: 67, WALL: 67.3, SHORE: 125, MAXZ: 162, X: 245,
    gaps: [[-10, 10], [-120, -100], [100, 120], [-205, -185], [185, 205], [-62, -54], [54, 62]],
    // swimming: how deep at a metre past the shore (m of her sunk), the wade + swim speed
    DEPTH: 0.085, SWIM_AT: 0.9, WADE: 0.62, SWIM: 0.5,
    // matkot: the ball's first flight (s), how much faster each TOK, the fastest, the window either side of its arrival (s)
    MATKOT: { first: 1.15, faster: 0.94, min: 0.55, win: 0.2 },
};
export const ML = {
    wade: ["SO warm. The Mediterranean is a BATH.", "Okay the sea is perfect. Nobody tell Brooklyn."],
    swim: ["I'm swimming in the Mediterranean! Bubbe, look! (She can't look.)", "Floating. Thinking about nothing. Tel Aviv does that."],
    far: ["📣 Lifeguard: “YOU WITH THE HAIR! YES YOU! COME BACK IN, THAT'S CYPRUS!”", "📣 Lifeguard: “MA'AM! Further than the breakwater is the SEA'S business!”"],
    out: ["Sand in places sand shouldn't be. Worth it.", "Salty. Sunny. Sandy. Perfect."],
    farNight: ["Too dark to see where the sea ends. Back. Back back back."],
    pull: ["Three pull-ups on the Tayelet. In front of everyone. Iconic.", "The gym guys nodded at me. I'm one of them now."],
    shower: ["Rinsed! Mostly. There's always more sand.", "Cold shower, hot sand, zero regrets."],
    matkotStart: ["Okay. Matkot. Tok, tok, tok. How hard can it be.", "The matkot guy says 'never miss, never move'. Got it."],
    matkotOk: ["Tok-tok-tok! I'm basically Israeli now.", "{n} in a row! The guy nodded. That's huge."],
    matkotMiss: ["Into the sea. The ball's in Cyprus now.", "Missed. The guy says it happens to everyone. It doesn't happen to him."],
};
const pick = a => a[Math.floor(Math.random() * a.length)];
export const MS = store("telaviv", { best: 0, rallies: 0, swims: 0 });

// ── textures (drawn once) ──
let TEX = null;
function textures() {
    if (TEX) return TEX;
    const mk = (w, h, draw, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
    // the Tayelet's waves: pale paving with long wavy bands of two tones
    const wave = mk(256, 256, (g, w, h) => {
        g.fillStyle = "#ECE6DA"; g.fillRect(0, 0, w, h);
        const band = (y0, col, th) => { g.strokeStyle = col; g.lineWidth = th; g.beginPath(); for (let x = 0; x <= w; x += 4) { const y = y0 + Math.sin(x / w * Math.PI * 2) * 22; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); };
        band(40, "#C9BBA3", 18); band(104, "#D9A88A", 12); band(168, "#C9BBA3", 18); band(232, "#E0D6C4", 10);
        g.strokeStyle = "rgba(0,0,0,0.06)"; g.lineWidth = 1; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); }
    }, 500 / 12, 30 / 12);
    // sand: speckles
    const sand = mk(256, 256, (g, w, h) => {
        g.fillStyle = "#EAD9B0"; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 2400; i++) { const v = Math.random(); g.fillStyle = v < 0.5 ? "rgba(190,160,110,0.35)" : v < 0.8 ? "rgba(255,248,225,0.5)" : "rgba(140,115,80,0.3)"; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
        for (let i = 0; i < 30; i++) { g.strokeStyle = "rgba(170,140,95,0.18)"; g.lineWidth = 2; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 8, w * 2 / 3, y - 8, w, y); g.stroke(); }
    }, 3000 / 14, 60 / 14);
    // the sea's ripples (multiplied over its vertex colours)
    const sea = mk(256, 256, (g, w, h) => {
        g.fillStyle = "#D2DEE4"; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 160; i++) { const x = Math.random() * w, y = Math.random() * h, l = 10 + Math.random() * 30; g.strokeStyle = Math.random() < 0.5 ? "rgba(255,255,255,0.55)" : "rgba(120,150,170,0.35)"; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 3, x + l, y); g.stroke(); }
    }, 4000 / 30, 1600 / 30);
    // foam: broken white lines on clear
    const foam = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d");
        for (let i = 0; i < 90; i++) { const x = Math.random() * 256, y = 10 + Math.random() * 44, l = 14 + Math.random() * 40; g.strokeStyle = `rgba(255,255,255,${0.5 + Math.random() * 0.5})`; g.lineWidth = 2 + Math.random() * 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + 4, x + l, y); g.stroke(); }
        const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3000 / 40, 1); return t; })();
    TEX = { wave, sand, sea, foam };
    return TEX;
}

// ── figures on the beach ──
const _m = new THREE.Matrix4(), _r = new THREE.Matrix4();
const SUITS = ["#E53935", "#1E88E5", "#FDD835", "#43A047", "#212121", "#EC407A", "#00ACC1", "#FF7043", "#FFFFFF", "#7E57C2"];
/** A sunbather lying on her back (head toward −z before ry), at height y — ~150 triangles into P. */
function lying(P, x, y, z, ry, seed) {
    _m.makeRotationY(ry).premultiply(_r.makeTranslation(x, y, z));
    const skin = SKIN[seed % SKIN.length], suit = SUITS[(seed * 7) % SUITS.length], hair = ["#3E2723", "#212121", "#C49A6C", "#8D6E63"][seed % 4];
    const bx = (w, h, d, px, py, pz, hex) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(px, py, pz); g.applyMatrix4(_m); P.add(g, hex); };
    bx(0.4, 0.2, 0.6, 0, 0.12, -0.1, suit);
    bx(0.38, 0.17, 0.25, 0, 0.11, 0.3, skin);
    for (const s of [-0.1, 0.1]) bx(0.15, 0.14, 0.85, s, 0.09, 0.85, skin);
    for (const s of [-0.27, 0.27]) bx(0.1, 0.1, 0.55, s, 0.1, -0.05, skin);
    const hd = new THREE.SphereGeometry(0.14, 7, 5); hd.translate(0, 0.16, -0.55); hd.applyMatrix4(_m); P.add(hd, skin);
    const hr = new THREE.SphereGeometry(0.15, 7, 4, 0, Math.PI * 2, 0, Math.PI * 0.55); hr.rotateX(-Math.PI / 2); hr.translate(0, 0.16, -0.58); hr.applyMatrix4(_m); P.add(hr, hair);
}
/** A sunbed (white plastic), its back raised at −z (before ry). */
function sunbed(P, x, z, ry, hex = "#F5F5F5") {
    _m.makeRotationY(ry).premultiply(_r.makeTranslation(x, 0, z));
    const bx = (w, h, d, px, py, pz, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); g.translate(px, py, pz); g.applyMatrix4(_m); P.add(g, hex); };
    bx(0.66, 0.08, 1.4, 0, 0.32, 0.25);
    bx(0.66, 0.08, 0.7, 0, 0.52, -0.68, -0.62);
    for (const [a, b] of [[-0.28, 0.85], [0.28, 0.85], [-0.28, -0.4], [0.28, -0.4]]) bx(0.06, 0.32, 0.06, a, 0.16, b);
}
function umbrella(P, x, z, col) {
    P.cyl(0.04, 0.04, 2.5, x, 1.25, z, "#ECEFF1", 4);
    P.cone(1.7, 0.55, x, 2.5, z, col, 10);
    P.cyl(0.06, 0.06, 0.12, x, 2.82, z, "#ECEFF1", 4);
}
function palm(P, x, z, k) {
    const lean = 0.08 + (k % 3) * 0.05, dir = k % 2 ? 1 : -1;
    let px = x, py = 0;
    for (let i = 0; i < 6; i++) { thin(P.cyl(0.2 - i * 0.012, 0.24 - i * 0.012, 1.25, px, py + 0.62, z, i % 2 ? "#8D7355" : "#7C6448", 6, { rz: -dir * lean })); px += dir * Math.sin(lean) * 1.25; py += Math.cos(lean) * 1.22; }
    for (let f = 0; f < 8; f++) {
        const a = f * Math.PI / 4 + k, g = new THREE.BoxGeometry(0.5, 0.05, 2.6);
        g.translate(0, 0, 1.2); g.rotateX(0.5 + (f % 2) * 0.2); g.rotateY(a); g.translate(px, py + 0.2, z);
        thin(P.add(g, f % 2 ? "#4E8F3A" : "#3F7A2E"));
    }
    P.sphere(0.35, px, py - 0.05, z, "#6D5B2E", { seg: 6 });
    solid(x, z, 0.45, "tree");
}

/** An umbrella shut for the night: the pole in a tight sleeve of its own cloth. */
function folded(P, x, z, col) { P.cyl(0.04, 0.04, 1.2, x, 0.6, z, "#ECEFF1", 4); P.cone(0.2, 1.75, x, 2.0, z, col, 6); }

// ── who's out on the sand ──
const rainNow = () => !!(ctx.atmos && /rain|snow|storm/.test(ctx.atmos.weather || ""));
const nightNow = () => (ctx.atmos && +ctx.atmos.night) || 0;
/** "day" | "night" | "rain" */
export const beachMode = () => (nightNow() > 0.45 ? "night" : rainNow() ? "rain" : "day");
/** Has this block of the sand packed up for the night yet? (each at its own moment of the dusk: the beach empties bit by bit) */
/** The people on the sand (and the fire) are as solid as they look, while they're out: their block of the beach, by day or by night. */
const BODIES = []; let bodyT = 0;
function body(when, x, z, r) { const c = solid(x, z, r, "person"); if (c) { c.off = true; BODIES.push({ when, c, m: { userData: { cell: [Math.floor(x / 60), Math.floor(z / 60)] } } }); } }
function bodies() { if (bodyT++ % 6) return; for (const b of BODIES) out(b.c, b.when === "day" ? !packed(b.m) : packed(b.m) && !rainNow() && !fireRests()); }
function packed(m) { const c = m.userData.cell || [0, 0], h = Math.abs(Math.sin(c[0] * 12.9898 + c[1] * 78.233) * 43758.5453) % 1; return rainNow() || nightNow() > 0.22 + h * 0.3; }
/** Stretches of sand another feature keeps clear of umbrellas + towels: fn(x, z) → true (features/ilbeach: her rows). */
export const KEEP = [];
const kept = (x, z) => KEEP.some(f => { try { return f(x, z); } catch (e) { return false; } });
export const FIRE = { x: 34, z: 109 };
const burning = () => beachMode() === "night" && !fireRests();

// ── the piece ──
const B = { built: false, wet: false, deep: false, slow: 1, said: { far: 0 }, ring: null, balls: null, pairs: [], sea: null, foam: [], mk: null, t: 0, hz: null, shower: null };
export function buildBeach(group) {
    const T = textures(), P = new Parts(), Bd = new Boards(boardAtlas()), own = [];
    BODIES.length = 0; bodyT = 0;
    // (P: what always stands there · S: the sunbeds · D: the day's people + open umbrellas + towels · F: umbrellas folded · E: the
    //  evening's people · Fl: the fire + the wall's line of light · L: the light they throw)
    const S = new Parts(), D = new Parts(), F = new Parts(), E = new Parts(), Fl = new Parts(), L = new Patches(), Lf = new Patches();
    Lf.disc(FIRE.x, FIRE.z, 7.5, { k: 1.5, hex: "#ff9440" });
    // (in pieces of 60 m, like Coney's: a triangle kilometres long loses its depth where the lens cuts it, and the ground shows through)
    const flat = (w, d, x, z, y, mat) => { const g = new THREE.PlaneGeometry(w, d, Math.ceil(w / 60), Math.ceil(d / 60)); g.rotateX(-Math.PI / 2); g.translate(x, y, z); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m); own.push(g, mat); return m; };
    // the Tayelet's paving (the whole street + its sidewalks), the sand, the wet sand
    flat(500, BEACH.PROM1 - BEACH.PROM0, 0, (BEACH.PROM0 + BEACH.PROM1) / 2, 0.075, new THREE.MeshStandardMaterial({ map: T.wave, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -8 }));
    // (the sand keeps a warm glow of the promenade's lamps at night — under the night sky's green-blue fill it read as a lawn)
    const sandWarm = { emissive: new THREE.Color("#5A4128"), emissiveMap: T.sand, emissiveIntensity: 0 };
    B.sandMats = [new THREE.MeshStandardMaterial(Object.assign({ map: T.sand, roughness: 1, color: "#FFFFFF", polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -6 }, sandWarm)),       // (ci/il-trouble: the city's paving came up through the sand from some angles)
        new THREE.MeshStandardMaterial(Object.assign({ map: T.sand, roughness: 0.6, color: "#BFA878", polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -7 }, sandWarm, { emissive: new THREE.Color("#3A2A1A") }))];
    flat(3000, BEACH.SHORE - BEACH.PROM1 + 1, 0, (BEACH.PROM1 + BEACH.SHORE) / 2, 0.04, B.sandMats[0]);
    flat(3000, 12, 0, BEACH.SHORE - 5, 0.05, B.sandMats[1]);
    // the land along the coast beyond the town's ends (sand-coloured, under the promenade line)
    for (const s of [-1, 1]) flat(1300, 120, s * 900, 10, 0.03, new THREE.MeshStandardMaterial({ color: "#D9D2C4", roughness: 1 }));
    // the SEA: shallow turquoise at the shore → deep blue far out (vertex colours), the ripple map scrolls
    const sg = new THREE.PlaneGeometry(4000, 1600, 60, 16); sg.rotateX(-Math.PI / 2); sg.translate(0, 0.06, BEACH.SHORE - 2 + 800);
    const cols = new Float32Array(sg.attributes.position.count * 3), cA = new THREE.Color("#3FC1C9"), cB = new THREE.Color("#1F6FA8"), cC = new THREE.Color("#174E86"), c = new THREE.Color();
    for (let i = 0; i < sg.attributes.position.count; i++) { const dz = sg.attributes.position.getZ(i) - BEACH.SHORE; const u = Math.min(1, Math.max(0, dz / 60)), v = Math.min(1, Math.max(0, (dz - 60) / 600)); c.copy(cA).lerp(cB, u).lerp(cC, v); cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
    sg.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    const seaMat = new THREE.MeshStandardMaterial({ map: T.sea, vertexColors: true, roughness: 0.18, metalness: 0.25, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    B.sea = new THREE.Mesh(sg, seaMat); B.sea.receiveShadow = true; B.sea.matrixAutoUpdate = false; B.sea.name = "Tlv_sea"; group.add(B.sea); own.push(sg, seaMat);
    // two foam strips washing in + out (low: a flat sea, no foam)
    const low = ctx.gfx && ctx.gfx.tier === "low";
    B.foam = [];
    if (!low) for (let k = 0; k < 2; k++) {
        const fm = new THREE.MeshBasicMaterial({ map: T.foam, transparent: true, depthWrite: false, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 });
        const m = flat(3000, 3.2 + k, 0, BEACH.SHORE - 0.5 + k * 3.5, 0.075 + k * 0.004, fm); m.matrixAutoUpdate = true; m.renderOrder = 2; B.foam.push(m);
    }
    // the sea wall, its gaps, people sitting on it; palms; the beach's board
    const inGap = x => BEACH.gaps.some(([a, b]) => x > a && x < b);
    for (let x = -BEACH.X; x < BEACH.X; x += 1.5) {
        if (inGap(x) || inGap(x + 1.5)) continue;
        P.box(1.5, 0.55, 0.55, x + 0.75, 0.275, BEACH.WALL, "#F3F0E8");
        solid(x + 0.75, BEACH.WALL, 0.35, "wall");
    }
    let k = 0;
    for (let x = -BEACH.X + 8; x < BEACH.X; x += 15) {
        if (inGap(x) || Math.abs(x - 60) < 6) continue;
        palm(P, x, 63.5, k++);
        // people on the wall, facing the sea (and a few seats for her)
        if (k % 3 === 0) addSeat(x + 4.2, BEACH.WALL - 0.1, 0, "🧱 SIT ON THE SEA WALL", "bench", { seat: 0.25, y: 0.3 });
        else for (let i = 0; i < 1 + (k % 2); i++) person(P, x + 3.4 + i * 0.7, BEACH.WALL - 0.05, 0, { sit: true, y: 0.12, seed: 600 + k * 3 + i, skirt: i % 2 === 0 });
    }
    P.box(0.25, 3.6, 0.25, -12, 1.8, 66.4, "#ECEFF1"); P.box(0.25, 3.6, 0.25, -6.5, 1.8, 66.4, "#ECEFF1");
    Bd.add("beach", 5.6, 1.4, -9.25, 3.2, 66.5, Math.PI); Bd.add("beach", 5.6, 1.4, -9.25, 3.2, 66.56, 0);
    // the outdoor gym (x −62…−54 is the wall's gap there): pull-up bars, parallel bars, a sit-up bench
    const GX = -66;
    P.box(0.12, 2.6, 0.12, GX - 1.2, 1.3, 72, "#455A64"); P.box(0.12, 2.6, 0.12, GX + 1.2, 1.3, 72, "#455A64"); P.cyl(0.04, 0.04, 2.5, GX, 2.5, 72, "#B0BEC5", 6, { rz: Math.PI / 2 });
    for (const dz of [-0.35, 0.35]) { P.cyl(0.03, 0.03, 2.2, GX + 4, 1.1, 72 + dz, "#B0BEC5", 6, { rx: Math.PI / 2, ry: Math.PI / 2 }); for (const dx of [-0.9, 0.9]) P.box(0.08, 1.1, 0.08, GX + 4 + dx, 0.55, 72 + dz, "#455A64"); }
    P.box(0.5, 0.45, 1.6, GX - 4, 0.25, 72, "#263238");
    P.box(0.2, 2.2, 0.2, GX + 7.5, 1.1, 70.5, "#455A64"); Bd.add("gym", 3.2, 0.8, GX + 7.5, 2.3, 70.62, 0); Bd.add("gym", 3.2, 0.8, GX + 7.5, 2.3, 70.38, Math.PI);
    solid(GX - 1.2, 72, 0.25, "post"); solid(GX + 1.2, 72, 0.25, "post"); solid(GX + 4, 72, 1.0, "bars"); solid(GX - 4, 72, 0.6, "bench");
    person(D, GX + 4, 72, Math.PI / 2, { arms: "up", seed: 640, top: "#212121" });                       // (the gym's regular)
    person(D, GX - 4.4, 73.6, Math.PI, { seed: 641, top: "#FFEB3B" });
    // showers: a steel post + its rose, by the wall's gaps
    const SHOWERS = [[-15, 69.5], [62.5, 69.5], [124, 69.5]];
    for (const [x, z] of SHOWERS) { P.cyl(0.07, 0.07, 2.6, x, 1.3, z, "#B0BEC5", 6); P.box(0.6, 0.06, 0.08, x + 0.25, 2.55, z, "#B0BEC5"); P.cyl(0.14, 0.1, 0.1, x + 0.5, 2.48, z, "#B0BEC5", 8); P.cyl(0.6, 0.6, 0.02, x + 0.4, 0.06, z, "#90A4AE", 10); solid(x, z, 0.2, "post"); }
    // the lifeguard hut on its stilts + the flags
    const LX = 8, LZ = 100;
    for (const [a, b] of [[-1.5, -1.3], [1.5, -1.3], [-1.5, 1.3], [1.5, 1.3]]) P.box(0.25, 3.4, 0.25, LX + a, 1.7, LZ + b, "#ECEFF1");
    P.box(3.8, 0.2, 3.2, LX, 3.4, LZ, "#ECEFF1");
    P.box(3.6, 2.4, 3.0, LX, 4.7, LZ, "#FFFFFF");
    P.box(3.65, 0.8, 3.05, LX, 5.0, LZ + 0.02, "#1E3A4C");                 // (its window band, all round)
    P.box(4.4, 0.25, 3.8, LX, 6.0, LZ, "#C62828");
    for (let i = 0; i < 6; i++) P.box(1.0, 0.12, 0.5, LX - 2.4, 0.3 + i * 0.55, LZ - 1.0 - i * 0.62, "#ECEFF1", { rx: 0 });
    Bd.add("lifeguard", 3.2, 0.8, LX, 4.1, LZ - 1.53, Math.PI);
    P.box(0.08, 7.5, 0.08, LX + 2.6, 3.75, LZ - 1.6, "#9E9E9E"); P.box(1.2, 0.8, 0.03, LX + 3.2, 7.0, LZ - 1.6, "#FFFFFF");     // (the white flag: swimming's fine)
    for (const [a, b] of [[-1.5, -1.3], [1.5, -1.3], [-1.5, 1.3], [1.5, 1.3]]) solid(LX + a, LZ + b, 0.3, "post");
    solid(LX - 2.4, LZ - 2.5, 0.8, "steps");
    // the volleyball game (x 70…90, z 80…104)
    const VX = 80, VZ = 92;
    for (const dz of [-6, 6]) P.cyl(0.06, 0.06, 2.6, VX, 1.3, VZ + dz, "#ECEFF1", 6);
    P.box(0.04, 0.9, 12, VX, 2.1, VZ, "#263238"); P.box(0.06, 0.08, 12, VX, 2.55, VZ, "#FFFFFF");
    for (const [dx, dz, up] of [[-4, -3, true], [-5.5, 3, false], [4.5, -2, false], [3.5, 3.4, true]]) person(D, VX + dx, VZ + dz, dx < 0 ? Math.PI / 2 : -Math.PI / 2, { arms: up ? "up" : "down", seed: 660 + dx * 3 | 0, top: dx < 0 ? "#FFFFFF" : "#1E88E5", bottom: "#212121" });
    solid(VX, VZ - 6, 0.25, "post"); solid(VX, VZ + 6, 0.25, "post");
    // umbrellas + sunbeds + sunbathers in rows facing the sea (a lane kept clear to the lifeguard + the water)
    const UMB = ["#FFFFFF", "#0288D1", "#FF7043", "#FDD835", "#00897B", "#FFFFFF", "#E91E63", "#26C6DA"];
    let n = 0;
    const busy = [];
    for (const rz of [78, 86, 94, 102, 110]) for (let x = -BEACH.X + 3 + (rz % 16 ? 3 : 0); x < BEACH.X - 3; x += 6.6) {
        if (Math.abs(x - LX) < 9 || (x > 66 && x < 94 && rz < 108) || (x > -74 && x < -40 && rz < 84) || (x > -154 && x < -116 && rz < 104) || inGap(x) && rz === 78 || kept(x, rz)) continue;   // (… the beach bar + its dance floor: night.js)
        n++;
        const jx = x + ((n * 37) % 10) / 10 - 0.5;
        umbrella(D, jx, rz, UMB[n % UMB.length]); folded(F, jx, rz, UMB[n % UMB.length]);
        for (const s of [-1, 1]) {
            const bx = jx + s * 0.55, kind = (n * 3 + (s > 0 ? 1 : 0)) % 5;
            sunbed(S, bx, rz, 0);
            if (kind <= 2) lying(D, bx, 0.38, rz + 0.25, 0, n * 2 + (s > 0 ? 1 : 0));
            else if (kind === 3) person(D, bx, rz + 0.1, 0, { sit: true, y: 0.12, seed: 700 + n, top: SUITS[n % SUITS.length], bottom: SUITS[(n + 3) % SUITS.length] });
            else if (Math.abs(bx) < 70 && busy.length < 18) { busy.push(1); addSeat(bx, rz + 0.1, 0, () => (beachMode() === "day" ? "🏖️ LIE IN THE SUN" : beachMode() === "rain" ? "🌧️ LIE IN THE RAIN" : "🌙 LIE UNDER THE STARS"), "bench", { seat: 0.1, y: 0.12 }); }
        }
        solid(jx, rz, 1.1, "sunbed");
    }
    // towels near the water with people on them, + a few standing by the water's edge / kids at the edge
    for (let i = 0; i < 46; i++) {
        const x = -230 + i * 10.2 + ((i * 53) % 7), z = 113 + ((i * 29) % 5);
        if (Math.abs(x - LX) < 6 || (x > -112 && x < -88) || (x > 186 && x < 214) || (x > -52 && x < -28)) continue;
        D.box(0.9, 0.02, 1.9, x, 0.06, z, UMB[(i + 2) % UMB.length]);
        if (i % 3) { body("day", x, z - 0.35, 0.26); body("day", x, z + 0.4, 0.22); } else body("day", x, z - 0.1, 0.34);          // (a towel is walked on; whoever is on it isn't)
        if (i % 3) lying(D, x, 0.08, z + 0.1, 0, 200 + i); else person(D, x, z - 0.2, 0, { sit: true, y: 0.02, seed: 800 + i, top: SUITS[i % SUITS.length], bottom: SUITS[(i + 5) % SUITS.length] });
    }
    for (let i = 0; i < 22; i++) { const x = -220 + i * 21 + ((i * 17) % 9); if (Math.abs(x + 100) < 14 || Math.abs(x - 200) < 14) continue; body("day", x, BEACH.SHORE - 2 + (i % 3), i % 5 ? 0.26 : 0.18); person(D, x, BEACH.SHORE - 2 + (i % 3), i % 2 ? Math.PI * 0.9 : 0.1, { seed: 900 + i, top: SUITS[(i + 1) % SUITS.length], bottom: SUITS[(i + 4) % SUITS.length], s: i % 5 === 0 ? 0.6 : 1 }); }
    // swimmers' heads + shoulders out in the water
    for (let i = 0; i < 26; i++) { const x = -200 + i * 16 + ((i * 31) % 11), z = BEACH.SHORE + 8 + ((i * 13) % 22); D.sphere(0.15, x, 0.2, z, SKIN[i % SKIN.length]); D.box(0.4, 0.12, 0.2, x, 0.08, z, SUITS[i % SUITS.length]); }
    // matkot pairs on the wet sand (their balls are instanced, flying — see tick) + the free pair she can join
    B.pairs = [[-100, 118.5], [-40, 119], [140, 118], [200, 119.5]].map(([x, z], i) => {
        const a = { x: x - 3.6, z }, b = { x: x + 3.6, z };
        const free = i === 3; body("day", b.x, b.z, 0.26); if (!free) body("day", a.x, a.z, 0.26);
        person(D, b.x, b.z, -Math.PI / 2, { seed: 950 + i, top: "#FFFFFF", bottom: "#1565C0" });
        D.cyl(0.18, 0.18, 0.03, b.x - 0.28, 1.25, b.z + 0.1, "#8D6E63", 10, { rz: Math.PI / 2 });
        if (!free) { person(D, a.x, a.z, Math.PI / 2, { seed: 960 + i, top: "#FF7043", bottom: "#212121" }); D.cyl(0.18, 0.18, 0.03, a.x + 0.28, 1.25, a.z + 0.1, "#8D6E63", 10, { rz: Math.PI / 2 }); }
        else D.cyl(0.18, 0.18, 0.03, a.x, 0.07, a.z + 0.6, "#8D6E63", 10);            // (her paddle, waiting on the sand)
        return { a, b, free, t: i * 0.37, dur: 0.9 + i * 0.07 };
    });
    // the breakwater (the bay's arm), sailboats, Jaffa to the south
    for (let i = 0; i < 90; i++) { const x = -170 + i * 3.8 + ((i * 7) % 5) * 0.4, z = 232 + ((i * 11) % 7) * 0.6; const g = new THREE.IcosahedronGeometry(1.4 + ((i * 13) % 9) / 9, 0); g.translate(x, 0.2, z); P.add(g, i % 3 ? "#8A8780" : "#6E6B65"); }
    for (const [x, z, s] of [[-320, 520, 1], [140, 700, 1.3], [520, 420, 0.9], [-80, 900, 1.6]]) {
        P.box(3.2 * s, 0.6 * s, 1.0 * s, x, 0.3 * s, z, "#FFFFFF");
        const sl = new THREE.ConeGeometry(1.4 * s, 5.5 * s, 3); sl.scale(1, 1, 0.12); sl.translate(x, 3.4 * s, z); P.add(sl, "#FAFAFA");
    }
    jaffa(P);
    evening(E, Fl);
    // the sea wall's line of light, both sides (and what it throws on the promenade + the sand)
    for (let x = -BEACH.X; x < BEACH.X; x += 6) { if (inGap(x) || inGap(x + 6)) continue; for (const s of [-1, 1]) Fl.box(5.9, 0.05, 0.04, x + 3, 0.5, BEACH.WALL + s * 0.29, "#FFE2A8"); }
    for (let x = -BEACH.X, x0 = null; x <= BEACH.X; x += 6) { const gap = inGap(x) || inGap(x + 6) || x + 6 > BEACH.X; if (!gap && x0 == null) x0 = x; if (gap && x0 != null) { if (x - x0 > 6) L.strip(x0, BEACH.WALL, x, BEACH.WALL, 5.5, { k: 0.75 }); x0 = null; } }
    const meshes = P.build(group, tmats(), { cell: 90 }), M = tmats();
    const lens = () => ctx.camera && ctx.camera.position, day = D.build(group, M, { cell: 60 }), beds = S.build(group, M, { cell: 60 }), shut = F.build(group, M, { cell: 60 }), eve = E.build(group, M, { cell: 60 });
    const seen = [nearOnly(beds, 170, lens), nearOnly(day, () => (ctx.gfx && ctx.gfx.tier === "low" ? 125 : 170), lens, m => !packed(m)), nearOnly(shut, 170, lens, packed), nearOnly(eve, 170, lens, m => packed(m) && !rainNow() && !fireRests())];          // (nobody out there on Shabbos: no fire, no guitar)
    const fireMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: new THREE.Color("#FF9A3C"), emissiveIntensity: 0 });
    const flames = Fl.build(group, { solid: fireMat, flame: fireMat }, { cell: 90 }); for (const m of flames) m.castShadow = false;
    const spill = L.build(group), glow = Lf.build(group, { y: 0.08 }); own.push(fireMat, spill.material, glow.material);
    B.out = { day, shut, eve, beds, spill, flames, tick(n) { for (const f of seen) f(); bodies(); fireMat.emissiveIntensity = n * (1.5 + 0.25 * Math.sin(B.t * 11) * Math.sin(B.t * 7.3)); spill.userData.night(n); glow.userData.night(burning() ? n * (0.92 + 0.08 * Math.sin(B.t * 9) * Math.sin(B.t * 5.1)) : 0); for (const m of flames) if (/flame/.test(m.name)) m.visible = n > 0.4 && !rainNow() && !fireRests(); fireTick(B.dt || 0, burning(), FIRE, herLocal()); } };
    const boards = Bd.build(group);
    // the matkot balls (one instanced draw) + her ring on the water
    const bm = new THREE.MeshStandardMaterial({ color: "#FFEB3B", roughness: 0.5 });
    B.balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 4), bm, B.pairs.length); B.balls.frustumCulled = false; group.add(B.balls); own.push(B.balls.geometry, bm);
    const rg = new THREE.RingGeometry(0.55, 0.75, 20); rg.rotateX(-Math.PI / 2);
    const rm = new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.6, depthWrite: false });
    B.ring = new THREE.Mesh(rg, rm); B.ring.visible = false; B.ring.renderOrder = 3; ctx.scene.add(B.ring); own.push(rg, rm);
    const sc = new THREE.ConeGeometry(0.5, 2.3, 8, 1, true); sc.translate(0, -1.15, 0);
    const sm = new THREE.MeshBasicMaterial({ color: "#E1F5FE", transparent: true, opacity: 0.45, depthWrite: false });
    B.shower = new THREE.Mesh(sc, sm); B.shower.visible = false; group.add(B.shower); own.push(sc, sm);
    B.SHOWERS = SHOWERS;
    // the horizon's far hills don't stand in the sea
    const HZ = ctx.horizon;
    if (HZ && B.hz == null) { B.hz = HZ.on; HZ.on = false; if (HZ.mesh) HZ.mesh.visible = false; }
    B.built = true; B.t = 0;
    return { meshes, boards, tick, dispose() {
        for (const o of own) { try { o.dispose(); } catch (e) { /* */ } }
        if (B.ring) B.ring.removeFromParent();
        if (HZ && B.hz != null) { HZ.on = B.hz; B.hz = null; }
        endSwim(); B.built = false; B.balls = null; B.sea = null; B.foam = []; B.sandMats = null; B.out = null; fireGone();
    } };
}
/** The beach after dark: a kumzitz round a fire, couples on the sand, feet in the water. */
function evening(E, Fl) {
    const { x: X, z: Z } = FIRE; body("eve", X, Z, 0.75);
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; E.cyl(0.07, 0.08, 1.0, X + Math.cos(a) * 0.22, 0.32, Z + Math.sin(a) * 0.22, "#5D4037", 6, { rz: Math.cos(a) * 0.75, rx: -Math.sin(a) * 0.75 }); }
    for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9; E.sphere(0.14, X + Math.cos(a) * 0.72, 0.08, Z + Math.sin(a) * 0.72, "#7A746C", { seg: 5 }); }
    for (const [dx, dz, h, r, c] of [[0, 0, 1.15, 0.26, "#FF8A2B"], [0.16, 0.08, 0.8, 0.2, "#FFB13D"], [-0.15, 0.05, 0.75, 0.2, "#FF6D1F"], [0.02, -0.12, 0.6, 0.18, "#FFE07A"]]) Fl.cone(r, h, X + dx, 0.3 + h / 2, Z + dz, c, 6, "flame");
    
    // (the ring: eleven who know different words; one gap, on the town's side, is hers)
    for (let i = 0; i < 11; i++) { const a = Math.PI * 1.5 + (i + 1) * Math.PI * 2 / 12, r = 2.35 + (i % 2) * 0.25; person(E, X + Math.cos(a) * r, Z + Math.sin(a) * r, Math.atan2(-Math.cos(a), -Math.sin(a)), { sit: true, y: -0.3, seed: 1500 + i * 3, skirt: i % 2 === 0, arms: i === 4 ? "guitar" : i === 7 ? "up" : "down" }); }
    addSeat(X, Z - 2.45, 0, "🔥 SIT BY THE FIRE", "bench", { seat: -0.2, y: 0, when: burning });
    for (let i = 0; i < 15; i++) {
        const x = -214 + i * 30 + ((i * 17) % 9), z = 104 + ((i * 7) % 5) * 3;
        if (Math.abs(x - X) < 9 || (x > -156 && x < -114)) continue;
        E.box(1.6, 0.02, 1.8, x, 0.06, z, ["#8E3B46", "#2F5D73", "#C9A227", "#4F6D4A"][i % 4]);
        for (const s of [-0.36, 0.36]) body("eve", x + s, z - 0.2, 0.28);
        for (const s of [-0.36, 0.36]) person(E, x + s, z - 0.3, 0.12 * s, { sit: true, y: -0.32, seed: 1560 + i * 2 + (s > 0 ? 1 : 0), skirt: s > 0 });
    }
    for (let i = 0; i < 8; i++) body("eve", -170 + i * 47, BEACH.SHORE - 1 + (i % 2), 0.26);
    for (let i = 0; i < 8; i++) person(E, -170 + i * 47, BEACH.SHORE - 1 + (i % 2), i % 3 ? 0 : 1.4, { seed: 1600 + i, skirt: i % 2 === 0 });
}
/** Jaffa to the south (+x): the old town's hill of sandstone houses, the clock tower, the port's lighthouse — far + cheap. */
function jaffa(P) {
    P.box(260, 3, 150, 470, 1.4, 150, "#C9B58E");
    P.sphere(62, 470, 0, 150, "#C2AC82", { sy: 0.32, seg: 12 });
    const HS = ["#D8C39A", "#CDB487", "#E1CFA8", "#C8AD80", "#D2BC92"];
    for (let i = 0; i < 46; i++) {
        const a = i * 2.4, r = 8 + (i % 7) * 7, x = 470 + Math.cos(a) * r, z = 150 + Math.sin(a) * r * 0.8;
        const ground = 20 * Math.max(0, 1 - (r / 62) ** 2) ** 0.5 - 1, w = 6 + (i % 4) * 2, h = 5 + (i % 3) * 3;
        P.box(w, h, w * 0.8, x, ground + h / 2, z, HS[i % HS.length]);
        if (i % 5 === 0) P.sphere(w * 0.3, x, ground + h, z, "#BFA77C", { sy: 0.7, seg: 6 });
    }
    // the clock tower (Ottoman, by the old port's entrance) + the lighthouse on the old port's tip
    const CX = 420, CZ = 108;
    P.box(4, 16, 4, CX, 10, CZ, "#D9C49C"); P.box(4.6, 1, 4.6, CX, 18.4, CZ, "#C8B088"); P.box(3.2, 3, 3.2, CX, 20.4, CZ, "#D9C49C");
    P.cyl(1.0, 1.0, 0.15, CX, 20.4, CZ + 1.65, "#FFFFFF", 12, { rx: Math.PI / 2 }); P.cyl(1.0, 1.0, 0.15, CX - 1.65, 20.4, CZ, "#FFFFFF", 12, { rz: Math.PI / 2 });
    P.cone(2.4, 2.6, CX, 23.2, CZ, "#B79E74", 4);
    P.cyl(1.4, 1.8, 14, 520, 7, 232, "#F5F5F5", 10); P.cyl(1.6, 1.6, 2, 520, 15, 232, "#C62828", 10);
    for (let i = 0; i < 26; i++) { const g = new THREE.IcosahedronGeometry(2.4, 0); g.translate(400 + i * 5, 0.5, 226 + (i % 3)); P.add(g, "#7A766E"); }
}

// ── per frame: the sea, the foam, the balls, her swim ──
const _b = new THREE.Object3D();
function tick(dt) {
    B.t += dt;
    B.dt = dt; if (B.out) B.out.tick(nightNow());
    if (B.sandMats) { const k = ((ctx.atmos && ctx.atmos.night) || 0) * 0.75; for (const m of B.sandMats) m.emissiveIntensity = k; }
    const T = TEX;
    if (T) { T.sea.offset.x = (T.sea.offset.x + dt * 0.006) % 1; T.sea.offset.y = (T.sea.offset.y + dt * 0.004) % 1; T.foam.offset.x = (T.foam.offset.x + dt * 0.01) % 1; }
    if (ctx.life && ctx.life.sea) { const q = (ctx.foot && ctx.foot.active && ctx.foot.pos) || ctx.car.pos, l = toLocal(q.x, q.z, {}), a = B.t * 0.55, w = toWorld(l.x, BEACH.SHORE + Math.sin(a) * 1.6, {}); ctx.life.sea(w.x, w.z, Math.max(0, -Math.cos(a))); }      // (heard as the first strip runs up)
    B.foam.forEach((m, k) => { const s = Math.sin(B.t * 0.55 + k * 1.9); m.position.z = s * 1.6; m.material.opacity = 0.45 + 0.4 * (0.5 + 0.5 * Math.sin(B.t * 0.55 + k * 1.9 + 1.2)); });
    // the pairs' balls: an arc from one paddle to the other and back
    if (B.balls) {
        B.balls.visible = MK.on || beachMode() === "day";
        B.pairs.forEach((p, i) => {
            if (p.free && MK.on) { const q = MK.ball; _b.position.set(q.x, q.y, q.z); }
            else if (p.free) { _b.position.set(p.a.x, -5, p.a.z); }
            else {
                p.t += dt;
                const u = (p.t % (p.dur * 2)) / p.dur, f = u < 1 ? u : 2 - u, x = p.a.x + 0.3 + (p.b.x - p.a.x - 0.6) * f;
                _b.position.set(x, 1.3 + Math.sin(f * Math.PI) * 1.1, p.a.z + 0.1);
                const L = herLocal();
                if (L && Math.hypot(L.x - p.a.x, L.z - p.a.z) < 14 && Math.floor(p.t / p.dur) !== p.n) { p.n = Math.floor(p.t / p.dur); tone(820 + (p.n % 2) * 120, 0.05, "square", 0.04); }
            }
            _b.updateMatrix(); B.balls.setMatrixAt(i, _b.matrix);
        });
        B.balls.instanceMatrix.needsUpdate = true;
    }
    swimTick(dt);
    if (MK.on) matkotTick(dt);
}

// ── 🌊 swimming ──
function F_() { return ctx.foot && ctx.foot.debug && ctx.foot.debug.F; }
function endSwim() { B.wet = false; B.deep = false; B.slow = 1; if (B.ring) B.ring.visible = false; }
/** How far down somebody is `past` metres into the sea (and how far she leans into the swim). */
function sunk(past) {
    const depth = Math.min(1.25, past * BEACH.DEPTH), bob = Math.sin(B.t * 2.4) * 0.05;
    return depth >= BEACH.SWIM_AT ? { y: -0.67 + bob, rx: 1.05 } : { y: -depth * 0.75 + bob * 0.4, rx: 0 };
}
// (…her friends too: party/remote.js asks this for every walker it draws, else a friend having a swim stood on top of the water)
const _sk = {};
ctx.sinkAt = (x, z) => { if (!B.built || !inTlv()) return null; const past = toLocal(x, z, _sk).z - BEACH.SHORE; return past > 0.5 && Math.abs(_sk.x) < 1500 ? sunk(past) : null; };
function swimTick(dt) {
    const F = F_(), L = herLocal();
    if (!F || !L || !F.lulu || ctx.state !== "footRun" || F.phase !== "walk") { if (B.wet) endSwim(); return; }
    const past = L.z - BEACH.SHORE;
    if (past <= 0.5) {
        if (B.wet) { if (B.deep && ctx.foot.say) ctx.foot.say(F.lulu.obj, pick(ML.out), 2.4); endSwim(); }
        return;
    }
    // the water stops her a little past the breakwater's line (the lifeguard sees to it)
    if (L.z > BEACH.MAXZ) {
        const back = L.z - BEACH.MAXZ;
        F.pos.x -= Math.sin(PL.ROT) * back; F.pos.z -= Math.cos(PL.ROT) * back;
        if (F.vel) { F.vel.x *= 0.5; F.vel.z *= 0.5; }
        if (ctx.time - (B.said.far || -99) > 12) { B.said.far = ctx.time; H.toast(pick(beachMode() === "night" ? ML.farNight : ML.far), "", { key: "tlvLifeguard", prio: 2 }); }
    }
    const depth = Math.min(1.25, past * BEACH.DEPTH);
    if (!B.wet) { B.wet = true; if (ctx.foot.say) ctx.foot.say(F.lulu.obj, pick(ML.wade), 2.4); tone(320, 0.18, "sine", 0.05, 160); }
    const deep = depth >= BEACH.SWIM_AT;
    if (deep && !B.deep) { MS.swims = (MS.swims | 0) + 1; saveSoon(); emit("telaviv:swim", {}); emit("stat", { id: "tlvSwims", n: 1 }); if (ctx.foot.say) ctx.foot.say(F.lulu.obj, pick(ML.swim), 2.6); }
    B.deep = deep;
    B.slow = deep ? BEACH.SWIM : 1 - (1 - BEACH.WADE) * Math.min(1, depth / BEACH.SWIM_AT);
    // her figure: sunk to the waist, then to the shoulders and pitched forward into a swim, bobbing on the swell
    const o = F.lulu.obj, w = sunk(past);
    if (deep) o.rotation.x = w.rx;
    o.position.y = 0.05 + w.y;
    // the ring she makes on the water
    if (B.ring) { B.ring.visible = true; B.ring.position.set(o.position.x, 0.1, o.position.z); const s = 1 + 0.25 * Math.sin(B.t * 3); B.ring.scale.set(s, 1, s); }
}

// ── 🏓 matkot ──
export const MK = { on: false, n: 0, phase: "", t: 0, dur: 1, ball: { x: 0, y: 0, z: 0 }, hitAt: -1, pair: null, rest: 0, last: null };
function matkotSpot() {
    return {
        r: 2.0, short: "PLAY",
        pos() {
            const p = B.pairs.find(q => q.free);
            if (!p || !inTlv() || !B.built || MK.on || beachMode() !== "day" || ctx.state !== "footRun") return null;
            const L = herLocal();
            if (!L || Math.hypot(L.x - p.a.x, L.z - p.a.z) > 12) return null;
            const w = toWorld(p.a.x, p.a.z, {});
            return { x: w.x, z: w.z };
        },
        label: () => `🏓 MATKOT — PLAY A RALLY${MS.best ? ` · best ${MS.best}` : ""}`,
        act: () => startMatkot(),
    };
}
/** Start a rally: she takes the free paddle opposite the matkot guy (a foot script — the ✋ is her swing). */
export function startMatkot() {
    const p = B.pairs.find(q => q.free), F = F_();
    if (!p || !F || MK.on || !ctx.foot.script) return false;
    Object.assign(MK, { on: true, n: 0, phase: "in", t: 0, dur: BEACH.MATKOT.first, pair: p, hitAt: -1, rest: 0, last: null });
    const stand = toWorld(p.a.x, p.a.z, {}), look = toWorld(p.b.x, p.b.z, {});
    const ok = ctx.foot.script({
        hand: false,
        tap: true,      // (a tap anywhere is her swing — foot's scriptTap; the ✋ stays up too)
        update(dt, P, FF) {
            if (!MK.on) return false;          // (the rally's over: let go of her where she stands)
            const o = FF.lulu.obj;
            o.position.x += (stand.x - o.position.x) * Math.min(1, dt * 6); o.position.z += (stand.z - o.position.z) * Math.min(1, dt * 6);
            FF.pos.set(o.position.x, 0, o.position.z);
            FF.lulu.face(look.x, look.z, dt, 8);
            FF.lulu.update(dt, { walk: 0, point: MK.swingT > 0 });
            if (MK.swingT > 0) MK.swingT -= dt;
            if (P && (P.interact || P.confirm)) swing();
            return MK.on;
        },
        abort() { MK.on = false; },
    });
    if (!ok) { MK.on = false; return false; }
    if (ctx.foot.say) ctx.foot.say(F.lulu.obj, pick(ML.matkotStart), 2.4);
    H.prompt("🏓 ✋ when the ball reaches you — TOK!");
    emit("telaviv:matkot", { ev: "start" });
    return true;
}
/** Her swing (the ✋ button): a TOK if the ball is arriving now, else nothing (a swing at air). */
export function swing() {
    if (!MK.on || MK.phase !== "in") return false;
    MK.swingT = 0.25;
    const left = MK.dur - MK.t;
    if (left <= BEACH.MATKOT.win && left >= -BEACH.MATKOT.win) {
        MK.n++; MK.phase = "out"; MK.t = 0; MK.dur = Math.max(BEACH.MATKOT.min, MK.dur * BEACH.MATKOT.faster);
        tone(900, 0.05, "square", 0.08); H.prompt(`🏓 TOK! ${MK.n}`);
        if (MK.n === 5 && ctx.foot.say) { const F = F_(); if (F && F.lulu) ctx.foot.say(F.lulu.obj, pick(ML.matkotOk).replace("{n}", MK.n), 2.2); }
        return true;
    }
    return false;
}
function matkotTick(dt) {
    const p = MK.pair;
    if (!p) { MK.on = false; return; }
    MK.t += dt;
    const from = MK.phase === "in" ? p.b : p.a, to = MK.phase === "in" ? p.a : p.b;
    const u = Math.min(1.25, MK.t / MK.dur);
    MK.ball.x = from.x + (to.x - from.x) * u + (MK.phase === "in" ? 0.3 : -0.3); MK.ball.z = from.z + 0.1;
    MK.ball.y = MK.phase === "rest" ? Math.max(0.06, MK.ball.y - dt * 4) : 1.3 + Math.sin(Math.min(1, u) * Math.PI) * 1.1 - Math.max(0, u - 1) * 4;
    if (MK.phase === "out" && MK.t >= MK.dur) { MK.phase = "in"; MK.t = 0; tone(780, 0.05, "square", 0.06); }
    else if (MK.phase === "in" && MK.t > MK.dur + BEACH.MATKOT.win) {
        // missed: the rally's over
        MK.phase = "rest"; MK.t = 0;
        const best = MK.n > (MS.best | 0);
        MK.last = { n: MK.n, best };
        if (best) MS.best = MK.n;
        MS.rallies = (MS.rallies | 0) + 1; saveSoon();
        emit("telaviv:matkot", { ev: "end", n: MK.n, best });
        emit("stat", { id: "tlvMatkot", n: 1 });
        H.prompt(`🏓 ${MK.n} in a row${best ? " — a new best!" : ` · best ${MS.best}`}`);
        const F = F_(); if (F && F.lulu && ctx.foot.say) ctx.foot.say(F.lulu.obj, MK.n >= 5 ? pick(ML.matkotOk).replace("{n}", MK.n) : pick(ML.matkotMiss), 2.4);
    } else if (MK.phase === "rest" && MK.t > 1.6) { MK.on = false; MK.phase = ""; H.prompt(""); }
}

// ── the gym + the showers (useit's short uses: walk up, a beat, a line — nothing pays) ──
function gymSpot() {
    return {
        r: 1.8, short: "USE",
        pos() { if (!inTlv() || !B.built || MK.on) return null; const L = herLocal(); if (!L || Math.hypot(L.x + 66, L.z - 72) > 6) return null; const w = toWorld(-66, 72.6, {}); return { x: w.x, z: w.z }; },
        label: () => "🏋️ PULL-UPS ON THE BAR",
        act() {
            const c = toWorld(-66, 72.35, {}), lk = toWorld(-66, 70, {});
            useAt({ x: c.x, z: c.z, px: lk.x, pz: lk.z }, { cheer: 0.01, dur: 2.6, beat: (t, o) => { o.position.y = 0.05 + Math.max(0, Math.sin(t * 5)) * 0.45; },
                end: o => { if (o) { o.position.y = 0.05; const F = F_(); if (F && F.lulu && ctx.foot.say) ctx.foot.say(F.lulu.obj, pick(ML.pull), 2.4); emit("stat", { id: "tlvPullups", n: 1 }); } } });
        },
    };
}
function showerSpot() {
    let cur = null;
    return {
        r: 1.6, short: "USE",
        pos() {
            cur = null;
            if (!inTlv() || !B.built || MK.on) return null;
            const L = herLocal();
            if (!L) return null;
            for (const [x, z] of B.SHOWERS || []) if (Math.hypot(L.x - x, L.z - z) < 5) { cur = [x, z]; const w = toWorld(x + 0.45, z, {}); return { x: w.x, z: w.z }; }
            return null;
        },
        label: () => "🚿 RINSE OFF THE SAND",
        act() {
            if (!cur) return;
            const [x, z] = cur, c = toWorld(x + 0.45, z + 0.05, {}), lk = toWorld(x + 0.45, z + 2, {});
            B.shower.position.set(x + 0.5, 2.45, z); B.shower.visible = true;
            tone(2000, 1.2, "sawtooth", 0.006);
            useAt({ x: c.x, z: c.z, px: lk.x, pz: lk.z }, { dur: 1.8, talk: false, end: o => { B.shower.visible = false; if (o) { const F = F_(); if (F && F.lulu && ctx.foot.say) ctx.foot.say(F.lulu.obj, pick(ML.shower), 2.2); } } });
        },
    };
}
let spotsOn = false;
export function beachSpots() {
    if (spotsOn || !ctx.foot || !ctx.foot.addSpot) return;
    spotsOn = true;
    ctx.foot.addSpot(matkotSpot());
    ctx.foot.addSpot(gymSpot());
    ctx.foot.addSpot(showerSpot());
    // the water slows her (wading / swimming); the beach + the sea are open ground (no fence nudge out there)
    if (ctx.foot.bounds) {
        if (ctx.foot.bounds.slow) ctx.foot.bounds.slow.push(() => (B.wet && inTlv() ? B.slow : 1));
        if (ctx.foot.bounds.free) ctx.foot.bounds.free.push((x, z) => { if (!inTlv()) return false; const l = toLocal(x, z, {}); return l.z > BEACH.PROM0 - 4 && Math.abs(l.x) < 1500; });
    }
}
export const beachDebug = { B, BEACH, mode: beachMode, FIRE, FS, MK, MS, swing, startMatkot, endSwim, wH };
