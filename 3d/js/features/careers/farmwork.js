// features/careers/farmwork.js — 🚜 THE FARMER AT WORK (plan §6.10; the rules are farming.js, the numbers roles/farmer.js).
// Kugel Acres is features/farm's (the place, Yankel, the 12 tilled beds): this file plugs the career into its hooks and
// never edits it — ctx.farm.plots() (the beds), farm/live.js › YANKEL_ROWS (his menu: rent, sell), the live copy's own
// Object3D (everything here is a child of it, in the farm's own metres, so it leaves with the farm's chunk).
//
// What a player SEES (golden rule 12 — work is done, not read):
//   • her beds carry what she planted, drawn: seeds → sprouts → leaves → the crop with its fruit, six crops, each its
//     own shape (cucumber vines, potato bushes, sunflowers over her head, apple saplings, pumpkins, strawberries);
//     watered soil is dark; a small picture floats over a bed that wants something (a seed, a drop, a basket);
//   • ✋ at a bed = she WORKS it: walks the row with the trowel and digs the seeds in (they come up behind her), tips
//     the watering can (water falls, the soil darkens), picks into the basket on her arm (the plants leave the bed);
//   • her crates stand by the gate with what's in them; at the stand they go up on Yankel's counter and he pays;
//   • the day's prices are painted on a board by the stand (the same for everyone on a world date);
//   • the straw hat + overalls go on when she starts work and come off when she leaves the farm.
// Other players at the farm (golden rule 11): they see her walk the rows and bend to the beds (foot's poses, 0
// messages) and her crops on the beds — one small `farmer` event with 12 beds in ≤ 24 characters when she arrives /
// changes something, at most one per 30 s; their own beds stay theirs (a guest's crops are drawn on beds she isn't
// using). Coins: seeds + the lease are sinks (wallet.spend); the stand pays through the engine's career cap
// (payCareer: CAREER_DAY for ALL careers a real day; Yankel keeps the crates he can't pay for until tomorrow).
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { ui } from "../../core/uisfx.js";
import { YANKEL_ROWS } from "../farm/live.js";
import { YARDS, STAND, PLOTS_SIGN } from "../farm/data.js";
import FARMER from "./roles/farmer.js";
import * as FM from "./farming.js";
import { S, K, now, live, hire, payCareer, addSp, dressFor, undress, ledger } from "./engine.js";
import { CAREER_DAY, SP } from "./data.js";

const ID = "farm";                       // data.js › SWITCH.farm
const on_ = () => live(ID) && !!(ctx.farm && ctx.farm.on);
const CROPS = FARMER.crops, LN = FARMER.L;
// (the board by the beds' gate — the farm's own texture — says they're for rent where the farmer career is on)
const SIGN_OFF = PLOTS_SIGN.line;
PLOTS_SIGN.line = () => (live(ID) ? "beds for rent. ask at the stand.  — Yankel" : SIGN_OFF);
export const W = { spot: null, G: null, inst: null, key: "", anim: new Map(), ghost: new Map(), job: null, marks: [], guests: new Map(), sentAt: -99, due: false,
    dress: null, awayT: 0, crates: null, crateKey: "", board: null, boardKey: "", counter: null, counterT: 0, t: 0, stats: { planted: 0, watered: 0, picked: 0, sold: 0, sent: 0 }, force: {} };

// ── time, rest, her farm ──
const farmL = () => (ctx.farm && ctx.farm.debug && ctx.farm.debug.live) || null;
const restToday = () => { if (W.force.rest != null) return !!W.force.rest; const f = farmL(); try { return !!(f && f.isRest && f.isRest()); } catch (e) { return false; } };
/** Rest for a day number: today from the real calendar (Shabbos + Yom Tov), other days by the weekday. */
const rest = d => (d === FM.dayNo(now()) ? restToday() : FM.saturday(d));
const dateKey = () => { const d = K.clock != null || !ctx.worldDate ? new Date(now()) : ctx.worldDate(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const F = () => S().farm;
const rec = () => S().roles.farmer || null;
const myBeds = () => { const r = rec(); return r && FM.leased(F(), now()) ? FM.bedsFor(r.rank) : 0; };
const sound = n => { try { if (ctx.usables && ctx.usables.sound) ctx.usables.sound(n); } catch (e) { /* no audio */ } };

// ── the beds, drawn: four instanced shapes for every plant on the farm (4 draws, whatever she grows) ──
const CAP = { leaf: 700, stem: 320, fruit: 1100, disc: 160, wet: 12, tag: 12 };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
function makeInst(parent) {
    const std = o => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.82, metalness: 0 }, o));
    const mk = (name, geo, n, mat) => { const m = new THREE.InstancedMesh(geo, mat, n); m.name = "Farmer_" + name; m.count = 0; m.castShadow = name !== "wet"; m.receiveShadow = false; m.frustumCulled = false; m.userData.n = 0; parent.add(m); return m; };
    const stemGeo = new THREE.CylinderGeometry(1, 1, 1, 6); stemGeo.translate(0, 0.5, 0);
    const discGeo = new THREE.CylinderGeometry(1, 1, 0.22, 12); discGeo.rotateX(Math.PI / 2);
    const wetGeo = new THREE.PlaneGeometry(1, 1); wetGeo.rotateX(-Math.PI / 2);
    return {
        leaf: mk("leaf", new THREE.IcosahedronGeometry(1, 1), CAP.leaf, std({ flatShading: true })),
        stem: mk("stem", stemGeo, CAP.stem, std({})),
        fruit: mk("fruit", new THREE.SphereGeometry(1, 10, 8), CAP.fruit, std({ roughness: 0.5 })),
        disc: mk("disc", discGeo, CAP.disc, std({ roughness: 0.7 })),
        wet: mk("wet", wetGeo, CAP.wet, new THREE.MeshBasicMaterial({ color: "#1c1008", transparent: true, opacity: 0.42, depthWrite: false })),
        tag: mk("tag", new THREE.BoxGeometry(1, 1, 1), CAP.tag, std({ roughness: 0.6 })),
    };
}
function put(kind, x, y, z, sx, sy, sz, color, ry = 0, rx = 0) {
    const m = W.inst[kind], i = m.userData.n;
    if (i >= CAP[kind]) return;
    _e.set(rx, ry, 0, "YXZ"); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(sx, sy, sz);
    m.setMatrixAt(i, _m.compose(_p, _q, _s));
    if (color != null) m.setColorAt(i, _c.set(color));
    m.userData.n = i + 1;
}
const h2 = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const TOP = 0.25;                         // the ridges' tops (farm/build.js › plots)
/** One plant of `crop` at stage 0–3, grown to k (0–1: the pop when it comes up / the pull when it's picked). */
function plant(crop, stage, x, z, k, seed) {
    const C = CROPS[crop], [leaf, fruit] = C.col, r = h2(seed, 1), ry = r * 6.28, j = 0.86 + h2(seed, 2) * 0.28;
    if (k <= 0.01) return;
    if (stage === 0) { put("leaf", x, TOP + 0.02, z, 0.07 * k, 0.035 * k, 0.07 * k, "#4a3324", ry); put("leaf", x, TOP + 0.05, z, 0.028 * k, 0.04 * k, 0.028 * k, "#9CCC65", ry); return; }
    const g = (stage === 1 ? 0.38 : stage === 2 ? 0.74 : 1) * k * j;
    if (crop === "sunflower") {
        const hgt = 1.42 * g;
        put("stem", x, TOP, z, 0.03, hgt, 0.03, "#5E8C3A");
        put("leaf", x + Math.sin(ry) * 0.12, TOP + hgt * 0.45, z + Math.cos(ry) * 0.12, 0.15 * g, 0.045 * g, 0.2 * g, leaf, ry);
        put("leaf", x - Math.sin(ry) * 0.12, TOP + hgt * 0.62, z - Math.cos(ry) * 0.12, 0.13 * g, 0.04 * g, 0.18 * g, leaf, ry + 1.4);
        if (stage === 3) { put("disc", x, TOP + hgt + 0.06, z + 0.05, 0.24, 0.24, 0.24, fruit, 0, -0.35); put("fruit", x, TOP + hgt + 0.045, z + 0.085, 0.115, 0.115, 0.06, "#5D3A1A", 0, -0.35); }
        else if (stage === 2) put("fruit", x, TOP + hgt + 0.03, z, 0.06, 0.07, 0.06, "#8BC34A");
        return;
    }
    if (crop === "apple") {
        const hgt = 1.05 * g;
        put("stem", x, TOP, z, 0.05 * g + 0.012, hgt, 0.05 * g + 0.012, "#7A5536");
        put("leaf", x, TOP + hgt + 0.3 * g, z, 0.5 * g, 0.46 * g, 0.5 * g, leaf, ry);
        if (stage === 3) for (let a = 0; a < 5; a++) { const an = ry + a * 1.257, rr = 0.42 * g; put("fruit", x + Math.sin(an) * rr, TOP + hgt + (0.12 + h2(seed, 10 + a) * 0.36) * g, z + Math.cos(an) * rr, 0.075, 0.075, 0.075, fruit); }
        return;
    }
    if (crop === "pumpkin") {
        put("leaf", x, TOP + 0.09 * g, z, 0.4 * g, 0.1 * g, 0.4 * g, leaf, ry);
        put("leaf", x + Math.sin(ry) * 0.3 * g, TOP + 0.13 * g, z + Math.cos(ry) * 0.3 * g, 0.2 * g, 0.07 * g, 0.24 * g, "#6FA046", ry + 1);
        if (stage === 3) { const px = x - Math.sin(ry) * 0.2, pz = z - Math.cos(ry) * 0.2; put("fruit", px, TOP + 0.2, pz, 0.27 * j, 0.21 * j, 0.27 * j, fruit, ry); put("stem", px, TOP + 0.38 * j, pz, 0.025, 0.09, 0.025, "#5B7A2E"); }
        else if (stage === 2) put("fruit", x - Math.sin(ry) * 0.18, TOP + 0.1, z - Math.cos(ry) * 0.18, 0.09, 0.08, 0.09, "#C5D85A");
        return;
    }
    if (crop === "potato") {
        put("leaf", x, TOP + 0.18 * g, z, 0.27 * g, 0.2 * g, 0.27 * g, leaf, ry);
        put("leaf", x + Math.sin(ry) * 0.14 * g, TOP + 0.3 * g, z + Math.cos(ry) * 0.14 * g, 0.16 * g, 0.13 * g, 0.16 * g, "#5FA046", ry + 2);
        if (stage === 3) { for (let a = 0; a < 3; a++) put("fruit", x + Math.sin(ry + a * 2.1) * 0.13, TOP + 0.4 + h2(seed, 20 + a) * 0.06, z + Math.cos(ry + a * 2.1) * 0.13, 0.032, 0.032, 0.032, "#F4EFE4"); put("fruit", x + Math.sin(ry) * 0.24, TOP + 0.03, z + Math.cos(ry) * 0.24, 0.085, 0.06, 0.07, fruit, ry); }
        return;
    }
    if (crop === "strawberry") {
        put("leaf", x, TOP + 0.1 * g, z, 0.2 * g, 0.11 * g, 0.2 * g, leaf, ry);
        if (stage === 3) for (let a = 0; a < 4; a++) { const an = ry + a * 1.6; put("fruit", x + Math.sin(an) * 0.17, TOP + 0.07, z + Math.cos(an) * 0.17, 0.045, 0.055, 0.045, fruit); }
        else if (stage === 2) put("fruit", x, TOP + 0.22 * g, z, 0.03, 0.03, 0.03, "#FFFFFF");
        return;
    }
    // cucumber: a low vine, the cucumbers lying beside it, a yellow flower
    // (a vine SPRAWLS: three flat leaves along the ridge, yellow flowers, and the cucumbers lying out in the open)
    for (let a = 0; a < 3; a++) { const an = ry + a * 2.1, d = (0.05 + a * 0.1) * g; put("leaf", x + Math.sin(an) * d, TOP + (0.05 + a * 0.015) * g, z + Math.cos(an) * d * 1.6, (0.2 - a * 0.03) * g, 0.045 * g, (0.24 - a * 0.03) * g, a === 1 ? "#7DBB54" : leaf, an); }
    if (stage >= 2) for (let a = 0; a < 2; a++) put("fruit", x + Math.sin(ry + a * 3) * 0.16 * g, TOP + 0.11 * g, z + Math.cos(ry + a * 3) * 0.2 * g, 0.034, 0.03, 0.034, "#FFE14D");
    if (stage === 3) for (let a = 0; a < 3; a++) { const an = ry + 1.0 + a * 2.1; put("fruit", x + Math.sin(an) * 0.27, TOP + 0.06, z + Math.cos(an) * 0.3, 0.052, 0.052, 0.19, "#2F6B2A", an); }
}
/** The plant spots of a bed: along its six ridges (farm/build.js), 4 a ridge — fewer, bigger for trees + pumpkins. */
function spotsOf(b, crop) {
    const out = [], w = b.x1 - b.x0, big = crop === "apple" || crop === "pumpkin";
    for (let r = 0; r < 6; r++) {
        if (big && r % 2 === 0) continue;
        const x = b.x0 + 0.5 + r * (w - 1) / 5, n = big ? 2 : crop === "sunflower" ? 3 : 4;
        for (let k = 0; k < n; k++) out.push({ x, z: b.z0 + 0.9 + (k + 0.5 - (r % 2) * 0.15) * (b.z1 - b.z0 - 1.8) / n });
    }
    // (the order she works them in: front of the bed → back, so they come up / leave row by row behind her)
    return out.sort((a, c) => c.z - a.z || a.x - c.x);
}
/** What each of the 12 beds shows: hers, then guests' crops on the beds she isn't using. → [{ crop, stage, wet, mine }] */
function bedStates() {
    const out = Array(FM.BEDS).fill(null), f = F(), d = FM.dayNo(now()), n = myBeds();
    for (let i = 0; i < n; i++) { const b = f.beds[i]; if (b) { const st = FM.bedAt(b, d, rest); out[i] = { crop: b.c, stage: st.stage, wet: st.wet, mine: true, ripe: st.ripe, thirsty: st.thirsty }; } }
    let free = FM.BEDS - 1;
    for (const g of W.guests.values()) for (const gb of g.list) {
        if (!gb) continue;
        while (free >= n && out[free]) free--;
        if (free < n) break;
        out[free--] = { crop: gb.crop, stage: gb.stage, wet: gb.wet, mine: false };
    }
    for (const [i, gh] of W.ghost) out[i] = Object.assign({ mine: true }, gh);
    return out;
}
function redraw() {
    const I = W.inst;
    if (!I) return;
    for (const m of Object.values(I)) m.userData.n = 0;
    const beds = ctx.farm.plots(), st = bedStates();
    for (const b of beds) {
        const s = st[b.i];
        if (!s) continue;
        const a = W.anim.get(b.i), sp = spotsOf(b, s.crop);
        sp.forEach((p, k) => {
            let g = 1;
            if (a) { const u = a.k * sp.length - k; g = a.kind === "pick" ? 1 - Math.max(0, Math.min(1, u)) : Math.max(0, Math.min(1, u)); g = g * g * (3 - 2 * g); if (a.kind !== "pick" && g < 1 && g > 0) g *= 1 + Math.sin(g * Math.PI) * 0.25; }
            plant(s.crop, s.stage, p.x, p.z, g, b.i * 97 + k);
        });
        const wetK = a && a.kind === "water" ? a.k : 1;
        if (s.wet || (a && a.kind === "water")) put("wet", b.x, 0.262, b.z0 + (b.z1 - b.z0) * (1 - wetK / 2) , b.x1 - b.x0 - 0.06, 1, (b.z1 - b.z0 - 0.06) * wetK, null);
        // the seed packet on the row stake (the bed's blank label in farm/build.js)
        put("tag", b.x0 + 0.28, 0.61, b.z1 - 0.285, 0.3, 0.18, 0.03, CROPS[s.crop].col[1]);
    }
    for (const m of Object.values(I)) { m.count = m.userData.n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
}
const stateKey = () => JSON.stringify(bedStates()) + W.anim.size;

// ── the little pictures over a bed that wants something (drawn, never an emoji) ──
let markTex = null;
function markTexture() {
    if (markTex) return markTex;
    const c = document.createElement("canvas"); c.width = 384; c.height = 128;
    const g = c.getContext("2d");
    const disc = (cx, col) => { g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(cx, 64, 58, 0, 7); g.fill(); g.strokeStyle = col; g.lineWidth = 8; g.beginPath(); g.arc(cx, 64, 54, 0, 7); g.stroke(); };
    // 0: a seedling (plant here)
    disc(64, "#7CB342"); g.strokeStyle = "#558B2F"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(64, 100); g.lineTo(64, 58); g.stroke();
    g.fillStyle = "#7CB342"; g.beginPath(); g.ellipse(44, 50, 22, 12, -0.6, 0, 7); g.fill(); g.beginPath(); g.ellipse(84, 44, 22, 12, 0.6, 0, 7); g.fill();
    // 1: a drop (water me)
    disc(192, "#29B6F6"); g.fillStyle = "#29B6F6"; g.beginPath(); g.moveTo(192, 22); g.bezierCurveTo(232, 70, 226, 106, 192, 106); g.bezierCurveTo(158, 106, 152, 70, 192, 22); g.fill();
    g.fillStyle = "#E1F5FE"; g.beginPath(); g.ellipse(180, 78, 7, 12, 0.5, 0, 7); g.fill();
    // 2: a basket (pick me)
    disc(320, "#EF6C00"); g.fillStyle = "#A1662F"; g.beginPath(); g.moveTo(282, 62); g.lineTo(358, 62); g.lineTo(346, 102); g.lineTo(294, 102); g.closePath(); g.fill();
    g.strokeStyle = "#7A4A1E"; g.lineWidth = 7; g.beginPath(); g.arc(320, 62, 30, Math.PI, 0); g.stroke();
    for (const [x, y, col] of [[302, 56, "#E53935"], [322, 50, "#FBC02D"], [340, 57, "#7CB342"]]) { g.fillStyle = col; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); }
    markTex = new THREE.CanvasTexture(c); markTex.colorSpace = THREE.SRGBColorSpace;
    return markTex;
}
function makeMarks(parent) {
    const out = [];
    for (let i = 0; i < FM.BEDS; i++) {
        const t = markTexture().clone(); t.needsUpdate = true; t.repeat.set(1 / 3, 1); t.offset.set(0, 0);
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
        s.scale.setScalar(0.62); s.visible = false; s.name = "Farmer_mark";
        parent.add(s); out.push(s);
    }
    return out;
}
/** What her bed i wants now: "plant" | "water" | "pick" | null. */
function wantOf(i) {
    if (i >= myBeds() || restToday() || W.anim.has(i)) return null;
    const b = F().beds[i];
    if (!b) return "plant";
    const st = FM.bedAt(b, FM.dayNo(now()), rest);
    return st.ripe ? "pick" : st.thirsty ? "water" : null;
}

// ── her crates by the gate, the crates on Yankel's counter, the price board ──
const boxMat = new Map();
const bm = hex => { let m = boxMat.get(hex); if (!m) { m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.8 }); boxMat.set(hex, m); } return m; };
const BOX = new THREE.BoxGeometry(1, 1, 1), BALL = new THREE.SphereGeometry(1, 8, 6);
function crate(crop, fill = 1) {
    const g = new THREE.Group(), w = "#C49A5E", d = "#A67C45";
    const add = (geo, hex, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(geo, bm(hex)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; };
    add(BOX, d, 0, 0.02, 0, 0.62, 0.04, 0.42);
    for (const s of [-1, 1]) { add(BOX, w, 0, 0.17, s * 0.2, 0.62, 0.1, 0.03); add(BOX, w, 0, 0.3, s * 0.2, 0.62, 0.1, 0.03); add(BOX, w, s * 0.3, 0.2, 0, 0.03, 0.36, 0.42); }
    const C = CROPS[crop], n = Math.max(3, Math.round(9 * fill));
    for (let k = 0; k < n; k++) {
        const x = -0.2 + (k % 3) * 0.2 + (h2(k, 3) - 0.5) * 0.06, z = -0.1 + (Math.floor(k / 3) % 2) * 0.2 + (h2(k, 4) - 0.5) * 0.06, y = 0.2 + Math.floor(k / 6) * 0.11 + h2(k, 5) * 0.04;
        if (crop === "cucumber") add(BALL, C.col[1], x, y, z, 0.05, 0.05, 0.15).rotation.y = h2(k, 6) * 3;
        else if (crop === "pumpkin") add(BALL, C.col[1], x * 0.7, y + 0.06, z, 0.15, 0.12, 0.15);
        else if (crop === "sunflower") { add(BALL, C.col[1], x, y + 0.02, z, 0.1, 0.03, 0.1); add(BALL, "#5D3A1A", x, y + 0.035, z, 0.05, 0.02, 0.05); }
        else add(BALL, C.col[1], x, y, z, crop === "strawberry" ? 0.05 : 0.085, crop === "potato" ? 0.065 : crop === "strawberry" ? 0.06 : 0.085, crop === "strawberry" ? 0.05 : 0.085);
    }
    return g;
}
const CRATES_AT = { x: YARDS.plots.x1 - 1.6, z: YARDS.plots.gate[1] + 4.6 };
function syncCrates() {
    const f = F(), key = FM.CROP_IDS.map(c => f.crates[c] | 0).join(",");
    if (!W.G || key === W.crateKey) return;
    W.crateKey = key;
    if (W.crates) W.crates.removeFromParent();
    W.crates = new THREE.Group(); W.crates.name = "Farmer_crates";
    let k = 0;
    for (const c of FM.CROP_IDS) {
        const n = f.crates[c] | 0; if (!n) continue;
        const g = crate(c, Math.min(1, n / CROPS[c].units));
        g.position.set(CRATES_AT.x - (k % 2) * 0.7, Math.floor(k / 2) * 0.37, CRATES_AT.z + (k % 2) * 0.08); g.rotation.y = (k % 2 ? 0.12 : -0.08);
        W.crates.add(g); k++;
    }
    W.G.add(W.crates);
}
/** The crates go up on Yankel's counter, one by one, and he takes them. */
function showCounter(by) {
    if (!W.G) return;
    if (W.counter) W.counter.removeFromParent();
    W.counter = new THREE.Group(); W.counter.name = "Farmer_counter";
    const ct = ctx.farm.stand.counter; let k = 0;
    for (const c of Object.keys(by)) {
        const g = crate(c, 1);
        g.position.set(STAND.yankel.x + 0.75 + k * 0.72, 1.08, ct.z + 0.12); g.scale.setScalar(0.001); g.userData.k = k;
        W.counter.add(g); k++;
    }
    W.G.add(W.counter); W.counterT = 0;
    const y = farmL() && farmL().L.yankel;
    if (y && y.act) setTimeout(() => { try { y.act("take"); } catch (e) { /* */ } }, 500);
}
function tickCounter(dt) {
    if (!W.counter) return;
    W.counterT += dt;
    const n = W.counter.children.length, life = 2.6 + n * 0.25;
    for (const g of W.counter.children) {
        const a = Math.max(0, Math.min(1, (W.counterT - g.userData.k * 0.22) / 0.3)), out = Math.max(0, Math.min(1, (W.counterT - life + 0.4) / 0.4));
        const s = a * a * (3 - 2 * a) * (1 + Math.sin(a * Math.PI) * 0.15) * (1 - out);
        g.scale.setScalar(Math.max(0.001, s));
    }
    if (W.counterT > life) { W.counter.removeFromParent(); W.counter = null; }
}
const BOARD_AT = { x: STAND.x1 + 1.15, z: STAND.z1 + 0.5 };
function syncBoard() {
    const key = dateKey();
    if (!W.G || (W.board && key === W.boardKey)) return;
    W.boardKey = key;
    const c = document.createElement("canvas"); c.width = 320; c.height = 420;
    const g = c.getContext("2d");
    g.fillStyle = "#2F3B2F"; g.fillRect(0, 0, 320, 420);
    g.strokeStyle = "#B08A5C"; g.lineWidth = 14; g.strokeRect(7, 7, 306, 406);
    g.fillStyle = "#F6F3EA"; g.font = "900 34px system-ui, sans-serif"; g.textAlign = "center"; g.fillText("TODAY I PAY", 160, 58);
    const m = new Date(now()).getMonth() + 1;
    const list = FM.CROP_IDS.filter(id => FM.inSeason(id, m));
    list.forEach((id, k) => {
        const C = CROPS[id], y = 112 + k * (290 / Math.max(4, list.length));
        g.fillStyle = C.col[1]; g.beginPath();
        if (id === "cucumber") g.ellipse(52, y - 10, 30, 12, -0.3, 0, 7); else if (id === "pumpkin") g.ellipse(52, y - 10, 26, 20, 0, 0, 7); else g.arc(52, y - 10, id === "strawberry" ? 15 : 20, 0, 7);
        g.fill();
        if (id === "sunflower") { g.fillStyle = "#5D3A1A"; g.beginPath(); g.arc(52, y - 10, 9, 0, 7); g.fill(); }
        if (id === "apple" || id === "pumpkin" || id === "strawberry") { g.fillStyle = "#5E9C3F"; g.fillRect(49, y - 36, 6, 10); }
        g.fillStyle = "#F6F3EA"; g.font = "700 26px system-ui, sans-serif"; g.textAlign = "left"; g.fillText(C.name, 96, y);
        g.fillStyle = "#FFD54F"; g.font = "900 32px system-ui, sans-serif"; g.textAlign = "right"; g.fillText(String(FM.marketPrice(id, key)), 296, y + 2);
    });
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    if (!W.board) {
        W.board = new THREE.Group(); W.board.name = "Farmer_board";
        const face = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 1.5), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
        face.position.set(0, 1.05, 0.045); face.rotation.x = -0.16;
        const back = new THREE.Mesh(BOX, bm("#8A6A47")); back.scale.set(1.2, 1.56, 0.05); back.position.set(0, 1.05, 0); back.rotation.x = -0.16; back.castShadow = true;
        const leg = new THREE.Mesh(BOX, bm("#6B4F33")); leg.scale.set(1.0, 1.5, 0.05); leg.position.set(0, 0.74, -0.42); leg.rotation.x = 0.42;
        W.board.add(back, face, leg); W.board.userData.face = face;
        W.board.position.set(BOARD_AT.x, 0, BOARD_AT.z); W.board.rotation.y = -0.35;
        W.G.add(W.board);
    } else { const f = W.board.userData.face; if (f.material.map) f.material.map.dispose(); f.material.map = tex; f.material.needsUpdate = true; }
}

// ── the tools in her hand ──
function tool(kind) {
    const g = new THREE.Group(); g.name = "Farmer_tool";
    const add = (geo, hex, x, y, z, sx, sy, sz, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, bm(hex)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, 0, rz); g.add(m); return m; };
    if (kind === "trowel") { add(BOX, "#7A5536", 0, -0.5, 0.05, 0.035, 0.035, 0.16); add(BOX, "#B8C0C8", 0, -0.5, 0.2, 0.08, 0.016, 0.16); }
    else if (kind === "can") {
        add(new THREE.CylinderGeometry(1, 1, 1, 12), "#3E8E6E", 0, -0.56, 0.08, 0.1, 0.2, 0.1);
        add(new THREE.CylinderGeometry(1, 1, 1, 8), "#3E8E6E", 0, -0.5, 0.26, 0.022, 0.26, 0.022, 1.15);
        add(new THREE.CylinderGeometry(1, 0.6, 1, 10), "#2F6E55", 0, -0.445, 0.385, 0.045, 0.03, 0.045, 1.15);
        add(new THREE.TorusGeometry(1, 0.16, 6, 12, Math.PI), "#2F6E55", 0, -0.47, 0.02, 0.09, 0.1, 0.09, 0, Math.PI / 2).rotation.set(0, Math.PI / 2, 0);
    } else if (kind === "basket") {
        add(new THREE.CylinderGeometry(1, 0.8, 1, 12, 1, true), "#B07A3E", 0.06, -0.5, 0.04, 0.17, 0.16, 0.17).material.side = THREE.DoubleSide;
        add(new THREE.CylinderGeometry(0.8, 0.8, 1, 12), "#8A5A2B", 0.06, -0.575, 0.04, 0.17, 0.02, 0.17);
        g.userData.fill = [];
        for (let k = 0; k < 6; k++) { const m = add(BALL, "#fff", 0.06 + (h2(k, 7) - 0.5) * 0.16, -0.47 + h2(k, 8) * 0.05, 0.04 + (h2(k, 9) - 0.5) * 0.16, 0.055, 0.055, 0.055); m.visible = false; g.userData.fill.push(m); }
    }
    return g;
}
/** Water falling from the can: a few drops looping from the rose to the soil while she pours. */
function drops(parent) {
    const g = new THREE.Group(); g.name = "Farmer_drops";
    const mat = new THREE.MeshBasicMaterial({ color: "#7FD4FF", transparent: true, opacity: 0.85 });
    for (let k = 0; k < 10; k++) { const m = new THREE.Mesh(BALL, mat); m.scale.set(0.022, 0.04, 0.022); g.add(m); }
    parent.add(g);
    return g;
}

// ── the work itself: she walks the row and does it (a foot script: her figure is ours for a few seconds) ──
const WORK = {
    plant: { g: "dig", tool: "trowel", arm: "Arm_R", pose: 14, per: 1.0, snd: "rustle" },
    water: { g: "spray", tool: "can", arm: "Arm_R", pose: 12, per: 1.05, snd: "water" },
    pick: { g: "take", tool: "basket", arm: "Arm_L", pose: 14, per: 0.95, snd: "plop" },
};
/** Do `kind` on bed i (the rule is applied when the work is DONE; cut short = nothing happened). → started? */
function work(i, kind, crop) {
    if (W.job || !W.spot || !ctx.foot || !ctx.foot.active || ctx.state !== "footRun") return false;
    const Fo = ctx.foot.debug && ctx.foot.debug.F, P = Fo && Fo.lulu;
    if (!P) return false;
    const at = ctx.farm.at(400); if (!at) return false;
    const b = ctx.farm.plots()[i], me = at.toLocal(ctx.foot.pos.x, ctx.foot.pos.z), wk = WORK[kind];
    // the path beside the bed on her side; two stops along it, the nearer end first
    const side = me.x < b.x ? -1 : 1, px = side < 0 ? b.x0 - 0.55 : b.x1 + 0.55;
    let zs = [b.z0 + 1.6, b.z1 - 1.6];
    if (Math.abs(me.z - zs[1]) < Math.abs(me.z - zs[0])) zs.reverse();
    const stops = zs.map(z => ({ l: { x: px, z }, w: at.toWorld(px, z), f: at.toWorld(b.x, z) }));
    wear();
    try { if (ctx.G && ctx.G.hint) ctx.G.hint = null; } catch (e) { /* the street's walk hint has no business over her work */ }
    const arm = P.obj.getObjectByName(wk.arm), tl = arm ? tool(wk.tool) : null;
    if (tl) arm.add(tl);
    const dr = kind === "water" && W.G ? drops(W.G) : null;
    if (kind === "plant") W.ghost.set(i, { crop, stage: 0, wet: false });
    const a = { kind, k: 0 }; W.anim.set(i, a);
    const job = { i, kind, crop, n: 0, t: 0, acted: false, done: false, side, dirZ: Math.sign(zs[1] - zs[0]) || 1, bx: b.x, bz: (b.z0 + b.z1) / 2, px, z1: b.z1, z0: b.z0 };
    W.job = job;
    const finish = ok => {
        if (job.done) return; job.done = true;
        if (tl) tl.removeFromParent();
        if (dr) dr.removeFromParent();
        W.anim.delete(i); W.ghost.delete(i); W.job = null;
        try { ctx.foot.pose(0); } catch (e) { /* */ }
        if (ok) apply(i, kind, crop);
        W.key = "";
    };
    const ok = ctx.foot.script({
        update(dt) {
            const o = P.obj, s = stops[job.n];
            const dx = s.w.x - o.position.x, dz = s.w.z - o.position.z, m = Math.hypot(dx, dz);
            if (!job.acted && m > 0.12) {                     // walk to the stop
                const v = Math.min(m, 2.6 * dt);
                o.position.x += dx / m * v; o.position.z += dz / m * v;
                P.face(o.position.x + dx, o.position.z + dz, dt, 10);
                P.update(dt, { walk: 2.6 });
            } else {                                          // work the row from here
                if (!job.acted) { job.acted = true; job.t = 0; if (P.act) P.act(wk.g); try { ctx.foot.pose(wk.pose); } catch (e) { /* */ } sound(wk.snd); }
                job.t += dt;
                P.face(s.f.x, s.f.z, dt, 9);
                P.update(dt, {});
                if (job.t > 0.5 && job.t - dt <= 0.5 && kind !== "water") sound(wk.snd);
                if (job.t >= wk.per) { job.n++; job.acted = false; }
            }
            a.k = Math.min(1, (job.n + (job.acted ? Math.min(1, job.t / wk.per) : 0)) / stops.length);
            if (dr) {
                const on2 = job.acted && job.t > 0.25, hand = _p.set(0, -0.445, 0.4);
                if (tl) tl.localToWorld(hand); W.G.worldToLocal(hand);
                dr.visible = on2;
                dr.children.forEach((d, k) => { const u = ((W.t * 2.2 + k / 10) % 1), bx = hand.x + (b.x - hand.x) * 0.38 * u + (h2(k, 1) - 0.5) * 0.16; d.position.set(bx, hand.y + (0.3 - hand.y) * u * u, hand.z + (h2(k, 2) - 0.5) * 0.16); });
            }
            if (tl && tl.userData.fill) tl.userData.fill.forEach((f, k) => { f.visible = a.k * 6 > k; f.material = bm(CROPS[crop].col[1]); });
            Fo.pos.set(o.position.x, 0, o.position.z);
            if (job.n < stops.length) return true;
            finish(true);
            return false;
        },
        abort() { finish(false); },
    });
    if (!ok) { finish(false); return false; }
    return true;
}
/** The work is done: the rule, the coins (seeds were paid at the packet), the points, the news for other players. */
function apply(i, kind, crop) {
    const f = F(), t = now(), r = rec();
    if (!r) return;
    if (kind === "plant") {
        if (FM.canPlant(f, i, crop, t, r.rank, rest)) return;
        if (!wallet.spend(CROPS[crop].seed)) { H.toast(`🌱 ${LN.poor(CROPS[crop].seed)}`, "", { key: "careers:farm" }); return; }
        FM.plant(f, i, crop, t); W.stats.planted++;
        emit("careers:farm", { a: "plant", i, crop });
    } else if (kind === "water") {
        if (!FM.water(f, i, t, rest)) return;
        W.stats.watered++;
        emit("careers:farm", { a: "water", i });
    } else if (kind === "pick") {
        const h = FM.harvest(f, i, t, r.rank, rest);
        if (h.why) { if (h.why === "full") H.toast(`🧺 ${LN.full}`, "", { key: "careers:farm" }); return; }
        W.stats.picked++;
        try { ui("pickup"); } catch (e) { /* */ }
        H.toast(`${CROPS[h.crop].emoji} +${h.units} in the crates`, "gold", { key: "careers:farm" });
        addSp("farmer", FM.harvestSp(f, h.q, t, SP));
        emit("careers:farm", { a: "pick", i, crop: h.crop, units: h.units, q: h.q });
        emit("stat", { id: "careersHarvests", n: 1 });
    }
    saveSoon();
    W.due = true;
}
/** The straw hat + overalls go on for the work and come off when she leaves the farm. */
function wear() {
    if (W.dress || !ctx.clothes || !ctx.clothes.current) return;
    if (ctx.clothes.current().acc === "farm_hat") return;
    W.dress = { wear: null };
    try { dressFor(FARMER, W.dress); } catch (e) { W.dress = null; }
}
function unwear() { if (W.dress) { const d = W.dress; W.dress = null; try { undress(d); } catch (e) { /* */ } } }

// ── ✋ a bed ──
let cur = null;
const bedSpot = {
    r: 1.2, short: "BED",
    pos() {
        cur = null;
        if (!on_() || !W.spot || W.job || !ctx.foot || !ctx.foot.active || ctx.state !== "footRun" || ctx.dialogOpen) return null;
        const n = myBeds(); if (!n) return null;
        const at = ctx.farm.at(400); if (!at) return null;
        const me = at.toLocal(ctx.foot.pos.x, ctx.foot.pos.z), beds = ctx.farm.plots();
        let best = null, bd = 1.5;
        for (let i = 0; i < n; i++) {
            const w = wantOf(i); if (!w) continue;
            const b = beds[i], cx = Math.max(b.x0, Math.min(b.x1, me.x)), cz = Math.max(b.z0, Math.min(b.z1, me.z)), d = Math.hypot(me.x - cx, me.z - cz);
            if (d < bd) { bd = d; best = { i, want: w, x: cx, z: cz }; }
        }
        if (!best) return null;
        cur = best;
        // (the spot is where she stands: the prompt shows while she's at the bed's edge)
        return { x: ctx.foot.pos.x, z: ctx.foot.pos.z };
    },
    label() {
        if (!cur) return null;
        const b = F().beds[cur.i], nm = b ? CROPS[b.c].name.toUpperCase() : "";
        return cur.want === "plant" ? "🌱 PLANT THIS BED" : cur.want === "water" ? `💧 WATER THE ${nm}` : `🧺 PICK THE ${nm}`;
    },
    act() { if (cur) doBed(cur.i, cur.want); },
};
async function doBed(i, want) {
    if (want !== "plant") return void work(i, want, F().beds[i] && F().beds[i].c);
    // the seed box on the fence: one small card of packets (what's in season), the price on each
    const m = new Date(now()).getMonth() + 1, list = FM.CROP_IDS.filter(id => FM.inSeason(id, m));
    const pick = W.force.crop ? list.indexOf(W.force.crop) : await choose("🌱 The seed box", "What goes in this bed?", list.map(id => { const C = CROPS[id]; return `${C.emoji} ${C.name} · ${C.days} day${C.days > 1 ? "s" : ""} · ${C.seed} 💰`; }).concat(["Not now"]), { emoji: "🌱", color: FARMER.color });
    if (pick == null || pick < 0 || pick >= list.length) return;
    const crop = list[pick];
    if (wallet.coins < CROPS[crop].seed) { H.toast(`🌱 ${LN.poor(CROPS[crop].seed)}`, "", { key: "careers:farm" }); return; }
    work(i, "plant", crop);
}

// ── Yankel's menu: the lease, the crates (features/farm's own menu, through its hook) ──
YANKEL_ROWS.push(() => {
    if (!on_()) return [];
    const f = F(), t = now(), r = rec(), rows = [];
    if (!r || !FM.leased(f, t)) rows.push({ label: !r && !f.until ? LN.row : LN.renew, run: lease });
    if (FM.crateCount(f) > 0) { const q = FM.quote(f, t, dateKey()); rows.push({ label: `${LN.sell} · ${q.total} 💰`, run: sellCrates }); }
    return rows;
});
const FOREVER = Date.UTC(2100, 0, 1);
async function lease() {
    const f = F(), t = now(), had = !!rec(), first = !had && !f.until;
    // (her own land — the realtor's deed, farmland.js: back to work, nothing to pay)
    if ((S().n.farmOwned | 0) > 0) {
        if (!had && !hire("farmer", "bought")) return "You've got three jobs already. Quit one, then we talk dirt.";
        f.until = Math.max(f.until, FOREVER); saveSoon(); W.key = ""; W.due = true; emit("careers:farm", { a: "lease", until: f.until });
        return "Your own land! Grab a trowel.";
    }
    if (first) { const i = await choose(FARMER.home.who, LN.pitch, [`🌱 Deal · ${FARMER.lease.coins} 💰`, "Not now"], { emoji: "👨‍🌾", color: "#7CB342" }); if (i !== 0) return null; }
    if (wallet.coins < FARMER.lease.coins) return LN.poor(FARMER.lease.coins);
    if (!had && !hire("farmer", "bought")) return "You've got three jobs already. Quit one, then we talk dirt.";
    if (!wallet.spend(FARMER.lease.coins)) return LN.poor(FARMER.lease.coins);
    FM.payLease(f, t);
    saveSoon(); W.key = ""; W.due = true;
    try { ui("spend"); } catch (e) { /* */ }
    emit("careers:farm", { a: "lease", until: f.until });
    return first ? LN.hired : LN.renewed;
}
async function sellCrates() {
    const f = F(), t = now();
    if (restToday()) return LN.rest;
    if (!FM.crateCount(f)) return LN.empty;
    try { if (ctx.G && ctx.G.hint) ctx.G.hint = null; } catch (e) { /* */ }
    const room = Math.max(0, CAREER_DAY - (ledger().w != null ? ledger().w | 0 : ledger().coins | 0));      // (his cash for the day: the full-pay room — ci/limits)
    const r = FM.sell(f, t, dateKey(), room);
    if (!r.units) return LN.capped;
    const p = payCareer(r.coins, "careers:farm");
    saveSoon(); W.stats.sold += r.units;
    showCounter(r.by); sound("coin");
    emit("careers:farm", { a: "sell", units: r.units, coins: p.n });
    emit("earn:job", { kind: "career", id: "farmer", phase: "done", pay: p.n });
    return r.left ? LN.soldSome(r.units, p.n) : LN.sold(r.units, p.n);
}

// ── other players ──
function send(force = false) {
    if (!ctx.mp || !ctx.mp.event || !ctx.mp.connected) { W.due = false; return; }
    const t = ctx.time || 0;
    if (!force && t - W.sentAt < 30) return;
    const r = rec(); if (!r) { W.due = false; return; }
    W.sentAt = t; W.due = false;
    try { ctx.mp.event("farmer", { w: FM.toWire(F(), r.rank, now(), rest) }); W.stats.sent++; } catch (e) { /* offline */ }
}
on("mp:event", e => {
    if (!e || e.k !== "farmer" || !e.d || !on_()) return;
    const key = String(e.from).slice(0, 24), list = FM.fromWire(e.d.w);
    if (list.some(Boolean)) W.guests.set(key, { list, at: ctx.time || 0 }); else W.guests.delete(key);
    W.key = "";
    if (!e.late && W.spot && rec()) W.due = true;            // (she just arrived: she should see mine too — the 30 s gap holds)
});

// ── building / dropping with the farm's live copy, and every frame ──
function build(sp) {
    drop();
    W.spot = sp;
    W.G = new THREE.Group(); W.G.name = "FarmerWork";
    sp.obj.add(W.G);
    W.inst = makeInst(W.G);
    W.marks = makeMarks(W.G);
    W.key = ""; W.crateKey = "#"; W.boardKey = "";
    W.due = !!rec();
}
function drop() {
    if (W.G) {
        W.G.traverse(o => { if (o.isInstancedMesh || o.isSprite) { if (o.geometry && o.isInstancedMesh) o.geometry.dispose(); if (o.material) { if (o.isSprite && o.material.map) o.material.map.dispose(); o.material.dispose(); } } });
        W.G.removeFromParent();
    }
    W.spot = null; W.G = null; W.inst = null; W.marks = []; W.crates = null; W.board = null; W.counter = null; W.anim.clear(); W.ghost.clear(); W.job = null; W.guests.clear();
}
// her work is the objective line at the farm (one put-away-able chip: the street's "find a car" has no business here)
function chip(show) {
    const n = show && rec() ? Array.from({ length: myBeds() }, (_, i) => wantOf(i)).filter(Boolean).length : -1;
    const cr = FM.crateCount(F());
    const txt = n < 0 ? "" : n > 0 ? `🚜 Your beds <span class="ok">${n}</span> want${n === 1 ? "s" : ""} you` : cr > 0 ? `🧺 Your crates <span class="ok">${cr}</span> to Yankel's stand` : W.job ? "🚜 Working the beds" : "";
    if (!txt) { if (W.chip) { W.chip.remove(); W.chip = null; W.chipText = ""; } return; }
    if (!W.chip) { W.chip = document.createElement("div"); W.chip.className = "earn-chip day-chip careers-chip"; H.hudSlot("left").appendChild(W.chip); W.chipText = ""; H.objective(W.chip, { prio: H.OBJ.mission, id: "careers-farm", icon: "🚜", badge: ".ok" }); }
    if (txt !== W.chipText) { W.chipText = txt; W.chip.innerHTML = txt; }
}
on("run:start", drop);
hook("hud", dt => {
    W.t += dt;
    const fl = farmL(), sp = on_() && fl ? fl.L.spot : null;
    if (sp !== W.spot) { if (sp) build(sp); else drop(); }
    if (!W.spot) { chip(false); if (W.dress && (W.awayT += dt) > 2) { W.awayT = 0; unwear(); } return; }
    // her work clothes come off when she's off the farm's grounds
    const p = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    if (W.dress) { if (p && ctx.farm.inside(p.x, p.z) && ctx.foot && ctx.foot.active) W.awayT = 0; else if ((W.awayT += dt) > 2.5) { W.awayT = 0; unwear(); } }
    syncCrates(); syncBoard(); tickCounter(dt);
    const key = W.anim.size ? "" : stateKey();
    if (!key || key !== W.key) { W.key = key; redraw(); }
    // the marks: bob over the beds that want something, only while she's on foot on the grounds
    const showMarks = !!(ctx.foot && ctx.foot.active && ctx.state === "footRun" && p && ctx.farm.inside(p.x, p.z));
    const beds = ctx.farm.plots();
    W.marks.forEach((s, i) => {
        const w = showMarks ? wantOf(i) : null;
        s.visible = !!w;
        if (!w) return;
        const b = beds[i], hi = F().beds[i] && F().beds[i].c === "sunflower" ? 2.3 : F().beds[i] && F().beds[i].c === "apple" ? 2.4 : 1.25;
        s.material.map.offset.x = (w === "plant" ? 0 : w === "water" ? 1 : 2) / 3;
        s.position.set(b.x, hi + Math.sin(W.t * 2.4 + i) * 0.07, b.z);
    });
    chip(showMarks);
    if (W.due) send();
    for (const [k, g] of W.guests) if ((ctx.time || 0) - g.at > 900) { W.guests.delete(k); W.key = ""; }
});
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(bedSpot); });
// 🎬 while she works a bed the camera comes IN (foot's place framing): her a third of the screen, the bed she's working
// under her hands, the tool readable — from the path's far end, a little to the path's side, looking along the bed
const _cf = new THREE.Vector3(), _cl = new THREE.Vector3();
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addFrame) return;
    ctx.foot.addFrame(Fo => {
        const j = W.job;
        if (!j || !W.spot || !on_()) return null;
        const at = ctx.farm.at(400); if (!at) return null;
        const me = at.toLocal(Fo.pos.x, Fo.pos.z), up = innerHeight > innerWidth;
        // (the lens stands out on her side of the bed, past the bed's front end, and looks back at her hands over the rows)
        // upright: the lens is out OVER the bed, across from her — the rows run up the middle of the screen to her hands,
        // her face three-quarters to it; sideways: from the path's end, along the bed
        // (ahead of the way she works down the row: she comes toward the lens, never shows it her back)
        const a = up ? at.toWorld(me.x - j.side * 4.3, me.z + j.dirZ * 2.3) : at.toWorld(me.x + j.side * 2.6, me.z + j.dirZ * 4.4);
        const b2 = up ? at.toWorld(me.x - j.side * 0.75, me.z - 0.15) : at.toWorld(me.x - j.side * 0.9, me.z - 0.3);
        _cf.set(a.x, up ? 2.5 : 2.05, a.z); _cl.set(b2.x, up ? 0.85 : 1.0, b2.z);
        return { from: _cf, look: _cl, fov: up ? 54 : 44, rate: 3.2 };
    });
});

export const farmDebug = { W, FM, FARMER, bedSpot, work, apply, doBed, lease, sellCrates, wantOf, bedStates, send, redraw, rest, dateKey, myBeds, F };
