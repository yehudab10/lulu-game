// features/jerusalem/shuk.js — 🧺 THE SHUK, Machane Yehuda (ci/jerusalem batch 2). Its covered lane runs off Yaffo St down
// Machane Yehuda St to Agrippas: ~55 stalls both sides with their produce heaped up, a corrugated roof on steel arches,
// Hebrew + English boards, the entrance arch. CODE-BUILT + merged: the frame, the produce and the shutters are one mesh
// each (geo.js), the boards one atlas (one more) — about 5 draw calls for the whole market.
//   4 real buys at 4 vendors (the shop kit: shops/kit.js goodsTiles → the one buy card → ctx.perks): rugelach → 🍽️ Fed,
//   halva → 😎 Charm, pomegranate juice → ☕ Coffee, za'atar → 🕶️ Low profile. They cost coins, never pay any.
//   Vendors (a person each, only while she's close) call out and react; Friday morning is THE CRUSH (a merged crowd,
//   louder); on Shabbos the shutters are down — all by ISRAEL'S clock (clock.js › shukState).
import * as THREE from "three";
import { Patches } from "../town/spill.js";
import { serve } from "../shops/goods.js";
import { ctx, on, hook } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import * as H from "../../hud.js";
import { PL, toWorld, toLocal } from "../town/plan.js";
import { drawLines } from "../town/kit.js";
import { GOODS, STOCK, KIT } from "../shops/data.js";
import { FROM } from "../perks/data.js";
import * as kit from "../shops/kit.js";
import { openCard, cardTick, cardOpen, closeCard } from "../shops/card.js";
import { Parts, mats } from "./geo.js";
import { solid } from "./index.js";
import { shukState, shukShut, shukSign, restSay, ilDay } from "./clock.js";

// ── the data: goods, vendors, boards, lines ──────────────────────────────
export const SHUK = {
    street: "Machane Yehuda St",
    goods: {
        jrug:     { icon: "🥐", name: "Shuk rugelach (still warm)", price: 6, perk: "fed", mins: 30, does: "🍽️ Fed for 30 min — a lost heart comes back every minute", look: "rugelach" },
        halva:    { icon: "🍯", name: "A slab of halva", price: 8, perk: "charm", mins: 15, does: "😎 Charm for 15 min — 10% off anything she buys", look: "babka" },
        pomjuice: { icon: "🧃", name: "Fresh pomegranate juice", price: 5, perk: "coffee", mins: 10, does: "☕ walks + runs 15% faster for 10 min", look: "cup" },
        zaatar:   { icon: "🌿", name: "A bag of za'atar", price: 7, perk: "lowkey", mins: 20, does: "🕶️ low profile for 20 min — she smells like the whole shuk; cops look right past her", look: "bag" },
    },
    // x = along the lane (local; Yaffo is 0, Agrippas −112), s = which side (+1 north / −1 south)
    vendors: [
        { id: "shuk_juice", good: "pomjuice", board: 5, x: -14, s: -1, title: "🧃 Moshe's Juice", label: "🧃 MOSHE'S JUICE", key: "npcMan", colors: { Top: "#FFFFFF", Bottom: "#37474F", Hair: "#212121" },
          hello: ["Rimonim! Fresh! I squeezed it while you were walking over!", "Achoti, you look thirsty. You look EXACTLY thirsty."],
          buy: ["Drink, drink! Fast, before it becomes wine.", "B'te'avon! …That's for food. Drink anyway."], poor: ["No money? Smell it. Smelling is free."] },
        { id: "shuk_rug", good: "jrug", board: 4, x: -30, s: 1, title: "🥐 Bracha's Rugelach", label: "🥐 BRACHA'S RUGELACH", key: "npcWoman", colors: { Top: "#8D3B2E", Bottom: "#263238", Hair: "#4E342E" },
          hello: ["Rugelach! Chocolate! Still warm! Like my heart!", "Motek, taste. TASTE. You're too thin. Everyone's too thin."],
          buy: ["Eat in good health! Come back for the Shabbos box.", "I put in one extra. Don't tell my husband."], poor: ["Not enough? Take a crumb. Crumbs are on me."] },
        { id: "shuk_halva", good: "halva", board: 3, x: -50, s: -1, title: "🍯 Halva Kingdom", label: "🍯 THE HALVA KINGDOM", key: "npcMan", colors: { Top: "#B8860B", Bottom: "#212121", Hair: "#3E2723" },
          hello: ["Halva! Forty flavors! Pistachio, coffee, chocolate, and one I can't explain!", "Taste from the knife, achoti — no charge for the knife."],
          buy: ["With this halva you can talk anybody down. Trust me, I'm a halva man.", "Sweet like a deal. Go, bargain somewhere!"], poor: ["Short? I'll cut a thinner slice — no, I won't. Come back."] },
        { id: "shuk_spice", good: "zaatar", board: 2, x: -72, s: 1, title: "🌿 Spice Hill", label: "🌿 THE SPICE HILL", key: "npcWoman", colors: { Top: "#2E7D32", Bottom: "#5D4037", Hair: "#212121" },
          hello: ["Za'atar, sumac, cumin, hawaij — smell! Breathe! It's free to breathe!", "You want spice? You came to the right hill."],
          buy: ["Now you smell like the shuk. Nobody will ever find you.", "Za'atar on everything. On toast. On eggs. On problems."], poor: ["No coins? Breathe in deep. That one's on the house."] },
    ],
    callers: ["Achi! Two kilo, ten shekel! TEN!", "Tomatoes! Like candy! Better than candy!", "Cheap, cheap, cheap — the cheapest in the WORLD!", "Strawberries! Who wants strawberries? You want!",
        "Last box! Last box! …Okay, there's another box.", "Bourekas! Hot! Hotter than the bus!", "Lady! Lady! You — yes, you! Look at these cucumbers!"],
    crush: ["Friday. All of Jerusalem is buying challah at the same time. I'm in it now.", "It's the Friday crush — hold your bag, keep your elbows friendly."],
    enter: ["The shuk. Everything smells like cinnamon and someone's shouting a price at me. I love it here."],
    shabbos: ["Shutters down — it's Shabbos in the shuk. Even the pigeons look calmer.", "Closed for Shabbos. The quietest this lane will be all week."],
    closed: ["Everyone's gone home. The cats run the shuk at night.", "Closed. In the morning the shouting starts again."],
    friday: ["Shutters down already. It's almost Shabbos, and everybody's home cooking.", "Closed early. On Friday the whole shuk runs home to its mother."],
    sunday: ["Shabbos is out, but the shuk sleeps till Sunday. It shouted all week.", "Shut till Sunday. Even the tomatoes are resting."],
    // the stalls' boards: [Hebrew, English] — real Hebrew
    boards: [["שוק מחנה יהודה", "MACHANE YEHUDA MARKET"], ["פירות וירקות", "FRUIT & VEG"], ["תבלינים", "SPICES"], ["חלבה", "HALVA"],
        ["רוגלך", "RUGELACH"], ["מיץ רימונים", "POMEGRANATE JUICE"], ["פיצוחים", "NUTS & SEEDS"], ["גבינות", "CHEESES"]],
    shutter: ["שבת שלום", "SHABBAT SHALOM"],
    // the produce heaps by stall type (colours)
    produce: [["#C62828", "#E53935", "#2E7D32"], ["#F57C00", "#FFB300", "#FDD835"], ["#7CB342", "#558B2F", "#9CCC65"], ["#6A1B9A", "#8E24AA", "#C62828"],
        ["#8D6E63", "#A1887F", "#D7CCC8"], ["#D84315", "#BF360C", "#6D4C41"], ["#FBC02D", "#F9A825", "#8D6E63"], ["#E0E0E0", "#FFF8E1", "#FFECB3"]],
};
// the kit's rows for the shuk (one place per vendor: its own punch card + daily special) and where a boost came from
for (const [id, g] of Object.entries(SHUK.goods)) GOODS[id] = g;
for (const v of SHUK.vendors) {
    STOCK[v.id] = { goods: [v.good], special: [v.good] };
    KIT.hours[v.id] = { all: "0-6 0-24" };          // (the shuk's own clock gates it: Israel's, below)
    KIT.keeper[v.id] = { buy: v.buy, poor: v.poor, enter: v.hello };
    FROM[v.id] = "the shuk";
}

const pick = a => a[Math.floor(Math.random() * a.length)];
const SH = { st: null, built: false, state: "", near: false, said: {}, K: {}, cur: null, callT: 3, meshes: {}, crowd: null, group: null };
// (the shutters' paint: the shuk's own bright colours — ci/jlm3 landing 2)
const SHUTTER = ["#1F5E8C", "#C62828", "#F9A825", "#2E7D32", "#6A1B9A", "#00838F", "#EF6C00", "#AD1457", "#283593"];
const inJlm = () => !!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem");
const openNow = () => { const s = shukState(); return s === "open" || s === "crush"; };

/** The lane's geometry (local): x0..x1 along, half-width to the stall fronts. */
function lane() {
    const st = PL.byName[SHUK.street];
    if (!st) return null;
    // (the stalls stop short of the cross streets' sidewalks: Yaffo's is wide)
    const yaf = PL.byName["Yaffo St"], agr = PL.byName["Agrippas St"];
    return { z: st.c, x0: st.a0 + (agr ? agr.outer : 6) + 1, x1: st.a1 - (yaf ? yaf.outer : 6) - 1.5, front: st.outer + 0.9, back: st.outer + 3.4 };
}
const vendorAt = (v, L, inset = 0) => ({ x: v.x, z: L.z + v.s * (L.front + inset) });

// ── the build ────────────────────────────────────────────────────────────
export function buildShuk(group) {
    const L = lane();
    if (!L) return {};
    const frame = new Parts(), goods = new Parts(), shut = new Parts(), crowd = new Parts();
    // (its own paint: after dark the stalls stand in the light of their own bulbs, not in the blue of the night — tick)
    const M = SH.mats = Object.assign({}, mats(), { solid: mats().solid.clone(), glow: mats().glow.clone() });
    const STEP = 3.4;
    let n = 0;
    // (ci/jerusalem2: fruit heaped in MOUNDS — a squashed sphere instanced a few hundred times in its colours, ONE draw)
    const fruit = [], _c = new THREE.Color();
    const SPICE = ["#C62828", "#F9A825", "#6D8B3A", "#8D5524", "#B71C1C", "#E65100"];
    for (const s of [-1, 1]) {
        for (let x = L.x1 - 1.7; x >= L.x0 + 1.7; x -= STEP, n++) {
            const zf = L.z + s * L.front, zb = L.z + s * L.back;
            const k = n % SHUK.produce.length, cols = SHUK.produce[k];
            // counter + the back shelves + the posts
            frame.box(3.1, 0.85, 1.1, x, 0.43, zf + s * 0.55, "#8D6E63");
            frame.box(3.2, 2.6, 0.2, x, 1.3, zb, "#D8C6A2");
            frame.box(3.0, 0.08, 0.9, x, 1.55, zb - s * 0.5, "#6D4C41");
            frame.box(0.12, 3.2, 0.12, x + 1.6, 1.6, zf, "#455A64");
            // produce: three mounds on the counter (a low heap + fruit piled on it) — or, every third stall, spices: open
            // sacks with a cone of each in them
            if (n % 3 === 2) for (let i = 0; i < 4; i++) {
                const sx = x - 1.12 + i * 0.75, sz = zf + s * 0.55;
                goods.cyl(0.3, 0.27, 0.42, sx, 1.06, sz, "#B59A72", 8, { open: true });
                goods.cyl(0.32, 0.32, 0.06, sx, 1.27, sz, "#A1886A", 8);
                goods.cone(0.29, 0.34, sx, 1.44, sz, SPICE[(n + i) % SPICE.length], 8);
            }
            else for (let i = 0; i < 3; i++) {
                const hx = x - 1 + i, hz = zf + s * 0.55, c = cols[i];
                goods.sphere(0.4, hx, 0.88, hz, c, { sy: 0.4, seg: 6 });
                for (let k = 0; k < 9; k++) {
                    const ring = k < 6 ? 0 : k < 8 ? 1 : 2, a = k * 2.4 + i, r = [0.27, 0.13, 0][ring];
                    fruit.push([hx + Math.cos(a) * r, 0.98 + ring * 0.12, hz + Math.sin(a) * r * 0.8, c, (k * 37 + n) % 7]);
                }
            }
            // (the vendors behind the counters + the shoppers are the crowd's own people — people.js, ci/jlm3)
            goods.box(0.7, 0.35, 0.5, x - 0.8, 1.77, zb - s * 0.5, cols[(n + 1) % 3]);
            goods.box(0.7, 0.35, 0.5, x + 0.6, 1.77, zb - s * 0.5, cols[(n + 2) % 3]);
            // the shutter: a ribbed metal sheet over the stall front — PAINTED, as the shuk's are (ci/jlm3 landing 2): a
            // ground colour, a broad band + a disc of another (no faces, no words); rolled up into its drum while open
            const sc = SHUTTER[n % SHUTTER.length], sb = SHUTTER[(n * 3 + 2) % SHUTTER.length];
            shut.box(3.15, 2.9, 0.08, x, 1.45, zf - s * 0.05, sc);
            shut.box(3.16, 0.7, 0.09, x, 1.0 + (n % 3) * 0.35, zf - s * 0.055, sb);
            shut.cyl(0.55, 0.55, 0.1, x + ((n % 5) - 2) * 0.3, 1.8, zf - s * 0.1, SHUTTER[(n + 4) % SHUTTER.length], 12, { rx: Math.PI / 2 });
            for (let r = 0; r < 6; r++) shut.box(3.17, 0.03, 0.1, x, 0.3 + r * 0.45, zf - s * 0.08, "#4E5A60");
            frame.cyl(0.2, 0.2, 3.15, x, 3.05, zf - s * 0.05, sc, 8, { rz: Math.PI / 2 });
        }
    }
    // the counters as a wall of colliders (circles every 1.4 m along both rows: she walks the lane, not through a stall.
    // r 0.8: the size from which the lens too counts a thing as a wall — a hair less and it stood behind the stall she turned her back to, nothing but boards in the picture)
    for (const s of [-1, 1]) for (let x = L.x0 + 1; x <= L.x1 - 1; x += 1.4) { solid(x, L.z + s * (L.front + 0.8), 0.8, "stall"); solid(x, L.z + s * (L.back - 0.7), 0.8, "stall"); }      // (…and their back boards, from behind)
    // (…and the row's last stall to its very end: the circles above stop short of it, and she stood among the oranges)
    for (const s of [-1, 1]) for (let d = L.front + 0.8; d < L.back; d += 0.8) solid(L.x1 - 1.55, L.z + s * d, 0.55, "stall");          // (…and no further: the crowd's line down the sidewalk runs along its end)
    // the roof: steel arches every 8 m + corrugated panels (a shallow gable at 6–7 m)
    const half = L.back + 0.4;
    for (let x = L.x0; x <= L.x1; x += 8) {
        for (const s of [-1, 1]) frame.box(0.22, 6, 0.22, x, 3, L.z + s * half, "#37474F");
        frame.box(0.2, 0.2, half * 2 + 0.4, x, 6.25, L.z, "#37474F");
    }
    for (const s of [-1, 1]) frame.box(L.x1 - L.x0, 0.06, half + 0.3, (L.x0 + L.x1) / 2, 6.45 + 0.0, L.z + s * (half / 2), s > 0 ? "#B0BEC5" : "#A7B4BA", { rx: s * 0.12 });
    // a few hanging lamps
    for (let x = L.x0 + 4; x < L.x1; x += 12) { frame.cyl(0.01, 0.01, 1.2, x, 5.6, L.z, "#212121", 3); frame.cone(0.35, 0.3, x, 4.95, L.z, "#FFE082", 7, "glow"); }
    // strings of bulbs under the roof: two lines down the lane, sagging between the arches
    for (const zs of [-1.3, 1.3]) for (let x = L.x0; x < L.x1 - 0.5; x += 0.9) {
        const f = ((x - L.x0) % 8) / 8, y = 5.35 - Math.sin(f * Math.PI) * 0.45;
        frame.box(0.9, 0.015, 0.015, x + 0.45, y - 0.02, L.z + zs, "#212121");
        frame.sphere(0.06, x, y - 0.08, L.z + zs, "#FFE7A3", { seg: 4, look: "glow" });
    }
    // the entrance arch at Yaffo
    const ex = L.x1 + 0.6;
    for (const s of [-1, 1]) frame.box(0.6, 6.8, 0.6, ex, 3.4, L.z + s * (half - 0.2), "#C9B48D");
    frame.box(0.7, 1.4, half * 2 + 0.4, ex, 7.3, L.z, "#C9B48D");

    const g = { frame: frame.build(group, M), goods: goods.build(group, M), shut: shut.build(group, M), crowd: crowd.build(group, M) };
    if (fruit.length) {
        const geo = new THREE.SphereGeometry(0.12, 6, 4); geo.scale(1, 0.8, 1);
        const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.55 }), fruit.length);
        const m4 = new THREE.Matrix4();
        fruit.forEach(([fx, fy, fz, c, v], i) => {
            m4.makeTranslation(fx, fy, fz); im.setMatrixAt(i, m4);
            _c.set(c).offsetHSL(0, 0, (v - 3) * 0.025); im.setColorAt(i, _c);
        });
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
        im.matrixAutoUpdate = false; im.name = "Jlm_shukFruit"; im.castShadow = false; im.receiveShadow = true;
        group.add(im); g.goods.push(im); im.computeBoundingSphere(); SH.fruit = im; SH.fruitMat = im.material;
    }
    // the bulbs' light on the lane + the counters' foot
    const P = new Patches();
    P.strip(L.x0, L.z, L.x1, L.z, L.front + 0.6, { k: 0.66 });
    for (let x = L.x0 + 4; x < L.x1; x += 12) P.disc(x, L.z, 4.4, { k: 0.5 });
    P.disc(L.x1 + 2, L.z, 6, { k: 0.7 });
    SH.spill = P.build(group);
    // the boards: one atlas (Hebrew over English), one mesh
    g.boards = [boardsMesh(group, L, half)];
    SH.meshes = g; SH.built = true; SH.state = "";
    SH.group = group;
    applyState(true);
    return { tick, dispose };
}

/** The boards atlas: 8 boards, 4 × 2 cells of 512 × 160 on one canvas; planes over the stalls + the arch. */
function boardsMesh(group, L, half) {
    const cw = 512, ch = 160, cols = 2, rows = Math.ceil((SHUK.boards.length + 1) / cols);
    const cv = document.createElement("canvas"); cv.width = cw * cols; cv.height = ch * rows;
    const g2 = cv.getContext("2d");
    const all = [...SHUK.boards, SHUK.shutter];
    all.forEach((lines, i) => {
        const cx = (i % cols) * cw, cy = Math.floor(i / cols) * ch;
        g2.save(); g2.translate(cx, cy);
        g2.fillStyle = i === 0 ? "#1F2D63" : i === all.length - 1 ? "#5D6D75" : ["#F4EDE0", "#FFF3D6", "#E8F1E4"][i % 3];
        g2.fillRect(4, 4, cw - 8, ch - 8);
        drawLines(g2, lines, cw, ch, i === 0 || i === all.length - 1 ? "#FFFFFF" : "#1F2D63");
        g2.restore();
    });
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const geos = [];
    const quad = (i, w, h, x, y, z, ry) => {
        const p = new THREE.PlaneGeometry(w, h), u0 = (i % cols) / cols, v1 = 1 - Math.floor(i / cols) / rows, u1 = u0 + 1 / cols, v0 = v1 - 1 / rows;
        p.setAttribute("uv", new THREE.Float32BufferAttribute([u0, v1, u1, v1, u0, v0, u1, v0], 2));
        p.rotateY(ry); p.translate(x, y, z); geos.push(p);
    };
    // the arch at Yaffo (both faces) + inside, a board every ~10 m over the stalls
    const ex = L.x1 + 0.6;
    quad(0, 6, 1.9, ex + 0.37, 7.3, L.z, Math.PI / 2); quad(0, 6, 1.9, ex - 0.37, 7.3, L.z, -Math.PI / 2);
    quad(0, 6, 1.9, L.x0 - 0.2, 5.4, L.z, Math.PI / 2);
    let i = 1;
    for (const s of [-1, 1]) for (let x = L.x1 - 6; x > L.x0 + 4; x -= 10.2) {
        const v = SHUK.vendors.find(v => v.s === s && Math.abs(v.x - x) < 5.2);
        const b = v ? v.board : 1 + (i++ % (SHUK.boards.length - 1));
        quad(b, 2.8, 0.88, v ? v.x : x, 3.25, L.z + s * (L.front + 0.1), s > 0 ? Math.PI : 0);
    }
    // (ci/jerusalem2: banners hung ACROSS the lane — read from down it, both faces)
    let j = 0;
    for (let x = L.x1 - 14; x > L.x0 + 6; x -= 16) { const b = 1 + (j++ * 3) % (SHUK.boards.length - 1); quad(b, 3.4, 1.06, x, 4.55, L.z, Math.PI / 2); quad(b, 3.4, 1.06, x - 0.02, 4.55, L.z, -Math.PI / 2); }
    const geo = mergeAll(geos);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
    m.matrixAutoUpdate = false; m.name = "Jlm_shukBoards";
    group.add(m);
    SH.tex = tex; SH.boardMat = m.material;
    return m;
}
function mergeAll(geos) {
    let n = 0; for (const g of geos) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [];
    let o = 0;
    for (const g of geos) {
        pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2);
        for (const i of g.index.array) idx.push(i + o);
        o += g.attributes.position.count; g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(pos, 3)); out.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); out.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    out.setIndex(idx);
    return out;
}

/** Open / the crush / closed / Shabbos → what shows. */
function applyState(force = false) {
    const s = shukState();
    if (!force && s === SH.state) return;
    SH.state = s;
    const on = s === "open" || s === "crush", vis = (list, v) => { for (const m of list || []) m.visible = v; };
    vis(SH.meshes.goods, on); vis(SH.meshes.shut, !on); vis(SH.meshes.crowd, s === "crush");
    if (!on) for (const id of Object.keys(SH.K)) dropVendor(id);
}

// ── the vendors (a person each, only while she's close) ─────────────────
function vendorTick(v, L, p, dt) {
    const at = vendorAt(v, L, 1.5), w = toWorld(at.x, at.z, {});
    const d2 = p ? (w.x - p.x) ** 2 + (w.z - p.z) ** 2 : 1e9;
    let k = SH.K[v.id];
    if (!openNow() || d2 > 32 * 32) { if (k) dropVendor(v.id); return; }
    if (!k) {
        if (!models[v.key]) { ensureModels([v.key]).catch(() => {}); return; }
        k = SH.K[v.id] = { p: spawnPerson(v.key, { colors: v.colors }), said: false };
        k.p.obj.name = "ShukVendor_" + v.id;
        k.p.obj.position.set(w.x, 0, w.z);
        const f = toWorld(at.x, L.z, {});
        k.p.obj.rotation.y = Math.atan2(f.x - w.x, f.z - w.z);
        ctx.scene.add(k.p.obj);
    }
    const close = d2 < 9 * 9;
    if (close) kit.watch(k.p, p.x, p.z, dt, 4);
    k.p.update(dt, { wave: (close && !k.said) || kit.waving(k.p), talk: cardOpen() && SH.cur === v.id });
    if (close && !k.said && ctx.state === "footRun" && !cardOpen()) { k.said = true; say(k.p.obj, pick(v.hello), 3); }
    if (!close && d2 > 16 * 16) k.said = false;
}
function dropVendor(id) { const k = SH.K[id]; if (!k) return; ctx.scene.remove(k.p.obj); delete SH.K[id]; }
const say = (obj, text, sec = 2.8) => { if (ctx.foot && ctx.foot.say && obj) ctx.foot.say(obj, text, sec); };
const lulu = (text, sec = 3.2) => say(ctx.foot && ctx.foot.obj, text, sec);

const _far = new THREE.Vector3();
function tick(dt) {
    if (!SH.built || !inJlm()) return;
    applyState();
    // (the fruit on the heaps, 37,000 triangles: from over the road only the heaps can be made out)
    if (SH.fruit) { const b = SH.fruit.boundingSphere; _far.copy(b.center).applyMatrix4(SH.fruit.matrixWorld); SH.fruit.visible = (SH.state === "open" || SH.state === "crush") && ctx.camera.position.distanceTo(_far) < b.radius + 45; }
    // after dark the bulbs light the stalls + the fruit (their own paint takes more of the light, and warmer: as the Wall's does)
    const nt = (ctx.atmos && +ctx.atmos.night) || 0;
    if (nt !== SH.nt) {
        SH.nt = nt;
        for (const m of [SH.mats.solid, SH.fruitMat, SH.boardMat]) if (m) m.color.setRGB(1 + nt * 2.3, 1 + nt * 1.45, 1 + nt * 0.3);
        SH.mats.glow.emissiveIntensity = 0.35 + nt * 1.5;
        if (SH.spill) SH.spill.userData.night(nt);
    }
    const L = lane(), F = ctx.foot && ctx.foot.active ? ctx.foot.pos : null;
    if (!L) return;
    // is she in the lane? (local)
    let inLane = false;
    if (F) {
        const { x: lx, z: lz } = toLocal(F.x, F.z);
        inLane = lx > L.x0 - 2 && lx < L.x1 + 4 && Math.abs(lz - L.z) < L.back;
    }
    if (inLane && !SH.near) {
        const s = SH.state, key = "in:" + s;
        if (!SH.said[key]) { SH.said[key] = 1; lulu(pick(s === "crush" ? SHUK.crush : s === "shabbos" ? SHUK.shabbos.map(restSay) : s === "closed" ? SHUK.closed : SHUK.enter), 3.6); }
    }
    SH.near = inLane;
    for (const v of SHUK.vendors) vendorTick(v, L, F, dt);
    // the callers: a stall shouts a price now and then while she's in the lane (twice as often in the crush)
    if (inLane && openNow() && !cardOpen()) {
        SH.callT -= dt * (SH.state === "crush" ? 2 : 1);
        if (SH.callT <= 0) {
            SH.callT = 5 + Math.random() * 4;
            const ks = Object.values(SH.K);
            if (ks.length && Math.random() < 0.5) say(pick(ks).p.obj, pick(SHUK.callers), 2.6);
            else if (ctx.foot && ctx.foot.obj && H.toast) H.toast(`📣 “${pick(SHUK.callers)}”`, "", { prio: 1, key: "shukCall" });
        }
    }
}
function dispose() {
    for (const id of Object.keys(SH.K)) dropVendor(id);
    if (cardOpen()) closeCard(true);
    if (SH.tex) SH.tex.dispose(); if (SH.boardMat) SH.boardMat.dispose(); if (SH.fruitMat) SH.fruitMat.dispose();
    if (SH.mats) { SH.mats.solid.dispose(); SH.mats.glow.dispose(); } if (SH.spill) SH.spill.material.dispose();
    Object.assign(SH, { built: false, state: "", near: false, meshes: {}, tex: null, boardMat: null, group: null, cur: null, mats: null, spill: null, nt: -1 });
}

// ── buying: ✋ at a vendor → the one buy card (shops/card.js), its single good ──
function canShop() {
    if (!inJlm() || ctx.state !== "footRun" || !ctx.foot || !ctx.foot.pos) return false;
    if ((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || ctx.foot.chasing) return false;
    return true;
}
export function openVendor(id) {
    const v = SHUK.vendors.find(x => x.id === id), L = lane();
    if (!v || !L || !canShop() || cardOpen() || !ctx.foot.script) return false;
    if (!openNow()) { lulu(restSay(pick(SHUK[shukShut()] || SHUK.closed))); return false; }
    SH.cur = id;
    const k = () => SH.K[id], ksay = t => { const kk = k(); if (kk) say(kk.p.obj, t, 2.8); };
    const lk = toWorld(v.x, L.z + v.s * (L.front + 1), {});
    const ok = ctx.foot.script({
        update(dt, P, F) {
            if (F.lulu) { F.lulu.face(lk.x, lk.z, dt, 6); F.lulu.update(dt, { walk: 0 }); }
            const open = cardTick(P);
            if (!open) SH.cur = null;
            return open;
        },
        abort() { if (cardOpen()) closeCard(true); SH.cur = null; },
    });
    if (!ok) return false;
    const T = kit.goodsTiles(v.id, {
        onBuy: r => { H.toast(`${r.gd.icon} ${r.gd.name}${r.free ? " — FREE (punch card)" : ""}`, "gold", { prio: 3, key: "shopsBuy" }); const kk = k(); kit.react(kk && kk.p, v.id, r.free ? "free" : "buy", ksay);
                      const F = ctx.foot.debug && ctx.foot.debug.F; if (kk && F && F.lulu) serve(kk.p, F.lulu, r.gd.id, { step: 0.5 }); },
        onFail: r => { const kk = k(); kit.react(kk && kk.p, v.id, r.why === "poor" ? "poor" : "sold", ksay); },
    });
    kit.bell();
    openCard({ title: v.title, tiles: T, focus: T[0] && T[0].id, head: () => `${kit.punchRow(v.id)} · <small>🕐 the shuk · ${SH.state === "crush" ? "the Friday crush!" : ilDay() === 5 ? "Friday: closes early" : "open till 9 pm"}</small>`,
        onPoor: () => { const kk = k(); kit.react(kk && kk.p, v.id, "poor", ksay); },
        onClose: bought => { const kk = k(); kit.react(kk && kk.p, v.id, bought ? "bye" : "nothing", ksay); } });
    return true;
}
function vendorSpot(v) {
    return {
        r: 2.0, short: "BUY",
        pos() {
            const L = lane();
            if (!L || !canShop() || cardOpen()) return null;
            const at = vendorAt(v, L, -0.7), w = toWorld(at.x, at.z, {}), p = ctx.foot.pos;
            return (w.x - p.x) ** 2 + (w.z - p.z) ** 2 < 20 * 20 ? { x: w.x, z: w.z } : null;
        },
        label: () => (openNow() ? `${v.label}${SH.state === "crush" ? " — FRIDAY!" : ""}` : `${v.label.split(" ")[0]} ${shukSign()}`),
        act: () => openVendor(v.id),
    };
}
const SPOTS = {};
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) for (const v of SHUK.vendors) ctx.foot.addSpot(SPOTS[v.id] = vendorSpot(v)); });

// (no rain under the lane's tin roof: it fell on the fruit, and on her)
const _lens = {};
on("boot", () => { if (ctx.atmos && ctx.atmos.shelter) ctx.atmos.shelter(c => { if (!inJlm() || c.y > 6.3) return false; const L = lane(); if (!L) return false; const q = toLocal(c.x, c.z, _lens); return q.x > L.x0 && q.x < L.x1 && Math.abs(q.z - L.z) < L.back + 0.4; }); });
export const shukDebug = { SH, SHUK, SPOTS, lane, openVendor, applyState, buy: id => { const v = SHUK.vendors.find(x => x.id === id); return kit.buyGood(v.id, kit.goodOf(v.good)); } };
