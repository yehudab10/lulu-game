// features/telaviv/night.js — 🌙 THE CITY THAT DOESN'T STOP (ci/telaviv landing 3). Tel Aviv after dark, by the game's own sky
// (ctx.atmos.night) and ISRAEL's clock (ctx.il — jerusalem/clock.js):
//   • THE SANDY SHEKEL, a beach bar on the sand (a parody name): a deck, a thatched counter, stools, string lights, a DJ booth;
//     open all day — ✋ → the shop kit's one buy card: limonana + watermelon-and-feta for everyone, and behind THE 18+ SWITCH
//     (ctx.adult) a beer + an arak-and-grapefruit. Every good is a perk (ctx.perks); nothing pays coins.
//   • Rothschild's kiosk turns into a bar-kiosk at night (iced coffee + a sabich by day; a cold one after dark, 18+ only).
//   • after dark: a crowd dancing on the sand in front of the bar (two merged groups bobbing — none on LOW), the lights on,
//     a beat she hears from the sand, Dizengoff's fountain lit from below.
//   • THURSDAY is the big night (Israel's Thursday, after dark till Friday's small hours): twice the dancers, a queue at the
//     kiosk, a louder beat. Friday afternoon + Shabbos the beach fills up (an extra group of sunbathers) — Tel Aviv stays open.
// Cheap: everything is built once with the beach and only shown / hidden; the glow is one shared material's emissive.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { toWorld } from "../town/plan.js";
import { Parts, person, SKIN } from "../jerusalem/geo.js";
import { inTlv, herLocal } from "./index.js";
import { Patches } from "../town/spill.js";
import { Boards } from "./signs.js";
import { boardAtlas, tmats, cafeTable } from "./streets.js";
import { tone } from "../interiors/fx.js";
import { GOODS, STOCK, KIT } from "../shops/data.js";
import { FROM } from "../perks/data.js";
import * as kit from "../shops/kit.js";
import { openCard, cardTick, cardOpen, closeCard } from "../shops/card.js";

// ── the data ──────────────────────────────────────────────────────────────
export const NIGHT = {
    at: 0.45,                                   // ctx.atmos.night above this = night here
    bar: { x: -135, z: 78 }, floor: { x: -135, z: 93 }, kiosk: { x: 0, z: -172 },
    goods: {
        tlvLimonana: { icon: "🥤", name: "Frozen limonana (lemon + mint)", price: 6, perk: "coffee", mins: 10, does: "☕ walks + runs 15% faster for 10 min", look: "cup" },
        tlvWatermelon: { icon: "🍉", name: "Watermelon + salty white cheese", price: 7, perk: "fed", mins: 30, does: "🍽️ Fed for 30 min — a lost heart comes back every minute", look: "slice" },
        tlvBeer: { icon: "🍺", name: "A cold beer from the tap", price: 9, perk: "charm", mins: 15, does: "😎 Charm for 15 min — 10% off anything she buys", look: "cup", adult: true },
        tlvArak: { icon: "🥃", name: "Arak with grapefruit, lots of ice", price: 12, perk: "lowkey", mins: 20, does: "🕶️ low profile for 20 min — she blends right into the crowd", look: "cup", adult: true },
        tlvIceCoffee: { icon: "🧋", name: "Ice coffee (the Tel Aviv kind: a slushie)", price: 5, perk: "coffee", mins: 10, does: "☕ walks + runs 15% faster for 10 min", look: "cup" },
        tlvSabich: { icon: "🥙", name: "A sabich in a pita", price: 8, perk: "fed", mins: 30, does: "🍽️ Fed for 30 min — a lost heart comes back every minute", look: "slice" },
    },
    places: {
        tlv_beachbar: { title: "🍹 The Sandy Shekel", label: "🍹 THE SANDY SHEKEL", day: ["tlvLimonana", "tlvWatermelon"], adult: ["tlvBeer", "tlvArak"], from: "the beach bar",
            hello: ["Shalom shalom! Sit, sit, the sand is free.", "You want the limonana. Everyone wants the limonana. Trust the limonana."],
            buy: ["Lechaim — to the sea!", "Enjoy, motek. Don't feed the cats, they have a better life than us."], poor: ["No money? The view's free. Sit, look at the sea."] },
        tlv_kiosk: { title: "🌳 Kiosk 172", label: "🌳 KIOSK 172", day: ["tlvIceCoffee", "tlvSabich"], adult: ["tlvBeer"], from: "the Rothschild kiosk",
            hello: ["Ahlan! Ice coffee? Of course ice coffee.", "Tel Aviv runs on two things: ice coffee and opinions. I sell one."],
            buy: ["Yalla, enjoy the boulevard.", "B'teavon — sit under a tree, they're the best seats in the city."], poor: ["Short? Next time. The tree's free."] },
    },
    lines: {
        night: ["Tel Aviv at night. The whole city's outside. Does anyone here sleep?", "The beach has a DJ now. The sea doesn't mind."],
        thursday: ["Thursday night in Tel Aviv — the BIG one. Everyone's out. Everyone.", "Thursday. The weekend starts tonight here. Nobody told my legs."],
        friday: ["Friday afternoon: the whole city's at the beach before Shabbos dinner.", "Friday on the beach. Half of Tel Aviv, one towel each."],
        shabbos: ["Shabbos in Tel Aviv: the beach is full, the cafés are full, and the sea's doing its thing.", "Shabbos here is a beach day. Ima would have opinions."],
        dance: ["I'm dancing. On sand. It's harder than it looks.", "The DJ nodded at me. We're basically friends now."],
    },
};
for (const [id, g] of Object.entries(NIGHT.goods)) GOODS[id] = g;
for (const [id, p] of Object.entries(NIGHT.places)) {
    STOCK[id] = { goods: p.day.slice(), special: [p.day[0]] };
    KIT.hours[id] = { all: "0-6 0-24" };           // (its own clock: below)
    KIT.keeper[id] = { buy: p.buy, poor: p.poor, enter: p.hello };
    FROM[id] = p.from;
}
const pick = a => a[(Math.random() * a.length) | 0];
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };

// ── the clock: night here (the sky), Thursday + Friday + Shabbos (Israel's calendar) ──
export const N = { built: false, state: "", groups: {}, glow: null, sqGlow: null, beatT: 0, beatN: 0, said: {}, t: 0, cur: null };
const IL = () => ctx.il || null;
export const isNight = () => ((ctx.atmos && ctx.atmos.night) || 0) > NIGHT.at;
export function bigNight() {
    const il = IL(); if (!il) return false;
    return isNight() && il.thursdayNight();          // (dark by the sky, Thursday by the calendar: jerusalem/clock.js)
}
const kippur = () => { const il = IL(); return !!(il && il.kippurIL && il.kippurIL()); };          // (nobody dances, nobody sells, the beach is only a beach)
export function beachDay() {
    const il = IL(); if (!il || isNight()) return false;
    const d = il.ilDay(), h = il.ilHour();
    return (d === 5 && h >= 11) || il.shabbosIL();
}
/** "day" | "night" | "thursday" | "friday" (a full beach: Friday afternoon / Shabbos) */
export function nightState() { return kippur() ? "day" : bigNight() ? "thursday" : isNight() ? "night" : beachDay() ? "friday" : "day"; }
/** What a bar sells now: its day goods + (18+ only, never in Dina's mode) its drinks — the kiosk's only after dark. */
export function barGoods(id, adult = !!ctx.adult && !dina()) {
    const p = NIGHT.places[id]; if (!p) return [];
    const drinks = adult && (id !== "tlv_kiosk" || isNight());
    return drinks ? p.day.concat(p.adult) : p.day.slice();
}

// ── the build (with the beach: one piece, shown / hidden by the clock) ──
function stringLights(G, x0, z0, x1, z1, y, n) {
    for (let i = 0; i <= n; i++) {
        const u = i / n, sag = Math.sin(u * Math.PI) * 0.35;
        G.sphere(0.09, x0 + (x1 - x0) * u, y - sag, z0 + (z1 - z0) * u, i % 3 === 0 ? "#FFD180" : i % 3 === 1 ? "#FF8A65" : "#FFF59D", { seg: 5 });
    }
}
function dancer(P, x, z, i) {
    const tops = ["#FFFFFF", "#212121", "#E91E63", "#00BCD4", "#FFEB3B", "#7C4DFF", "#FF7043", "#4CAF50"];
    person(P, x, z, ((i * 2.3) % 6.28), { seed: 1200 + i, arms: i % 3 === 0 ? "up" : "down", top: tops[i % tops.length], skirt: i % 4 === 1, skin: SKIN[i % SKIN.length] });
}
export function buildNight(group) {
    const P = new Parts(), G = new Parts(), Bd = new Boards(boardAtlas()), own = [];
    const { x: BX, z: BZ } = NIGHT.bar;
    // the deck, the thatched counter, the back bar, stools, the DJ booth, poles for the lights
    P.box(16, 0.25, 11, BX, 0.14, BZ + 1, "#A1887F");
    for (let i = 0; i < 8; i++) P.box(16, 0.02, 0.06, BX, 0.275, BZ - 4 + i * 1.4, "#8D6E63");
    P.box(8, 1.1, 1.0, BX, 0.8, BZ + 1.2, "#6D4C41"); P.box(8.4, 0.08, 1.3, BX, 1.4, BZ + 1.2, "#D7CCC8");
    for (const s of [-1, 1]) { P.box(1.0, 1.1, 3.2, BX + s * 4.5, 0.8, BZ - 0.4, "#6D4C41"); P.box(1.3, 0.08, 3.5, BX + s * 4.5, 1.4, BZ - 0.4, "#D7CCC8"); }
    P.box(9, 2.2, 0.4, BX, 1.4, BZ - 2.6, "#5D4037");
    // (its back is what she sees first, coming from the promenade: planks, three surfboards leaning on them, crates of limes — it was a blank slab)
    for (let i = 0; i < 12; i++) P.box(0.68, 2.1, 0.05, BX - 4.07 + i * 0.74, 1.38, BZ - 2.83, i % 3 === 1 ? "#A9835A" : i % 3 ? "#93704A" : "#B8936A");
    P.box(9.1, 0.12, 0.09, BX, 2.1, BZ - 2.87, "#6D4C41");
    [["#26C6DA", "#FFFFFF"], ["#FF7043", "#FFF3E0"], ["#FDD835", "#1565C0"]].forEach(([c, st], i) => {
        const sx = BX - 3.1 + i * 0.82;
        P.cyl(0.29, 0.29, 0.07, sx, 1.25, BZ - 3.1, c, 14, { rx: Math.PI / 2 }); P.box(0.58, 1.0, 0.07, sx, 1.25, BZ - 3.1, c);
        P.cyl(0.29, 0.29, 0.07, sx, 1.75, BZ - 3.1, c, 14, { rx: Math.PI / 2 }); P.cyl(0.29, 0.29, 0.07, sx, 0.75, BZ - 3.1, c, 14, { rx: Math.PI / 2 });
        P.box(0.1, 1.5, 0.02, sx, 1.25, BZ - 3.15, st);
    });
    for (const [cx, cy, c] of [[2.2, 0.5, "#8BC34A"], [2.95, 0.5, "#EF5350"], [2.55, 0.98, "#8BC34A"]]) { P.box(0.68, 0.42, 0.5, BX + cx, cy, BZ - 3.2, "#D7B98A"); P.box(0.58, 0.1, 0.4, BX + cx, cy + 0.22, BZ - 3.2, c); }
    const BOT = ["#2E7D32", "#8D6E63", "#FFC107", "#E0E0E0", "#1565C0", "#6D4C41"];
    for (let i = 0; i < 18; i++) P.cyl(0.07, 0.07, 0.34, BX - 4 + i * 0.47, 1.9, BZ - 2.3, BOT[i % BOT.length], 6);
    for (const [px, pz] of [[-5.2, -3.2], [5.2, -3.2], [-5.2, 2.6], [5.2, 2.6]]) P.box(0.22, 3.4, 0.22, BX + px, 1.8, BZ + pz, "#4E342E");
    P.box(11.4, 0.5, 6.6, BX, 3.6, BZ - 0.3, "#C8A96A"); P.box(12, 0.18, 7.2, BX, 3.3, BZ - 0.3, "#B08D50");          // the thatch
    for (let i = 0; i < 7; i++) { const sx = BX - 3.6 + i * 1.2; P.cyl(0.25, 0.22, 0.08, sx, 0.95, BZ + 2.3, "#F5F5F5", 10); P.cyl(0.05, 0.05, 0.75, sx, 0.55, BZ + 2.3, "#9E9E9E", 6); }
    person(P, BX - 1.2, BZ - 1.4, 0, { seed: 1190, top: "#FFFFFF", bottom: "#212121" });                       // the bartender
    person(P, BX + 2.4, BZ - 1.4, 0, { seed: 1191, top: "#000000", bottom: "#212121", skirt: true });
    // a couple of regulars on the stools (by day + night)
    for (const [i, sx] of [[0, -2.4], [1, 1.2]]) person(P, BX + sx, BZ + 2.5, Math.PI, { sit: true, y: 0.5, seed: 1180 + i });
    // the DJ booth on the deck's sea side + two speakers
    P.box(2.4, 1.1, 1.0, BX + 6.6, 0.8, BZ + 5.2, "#212121"); P.box(2.0, 0.08, 0.6, BX + 6.6, 1.4, BZ + 5.2, "#424242");
    for (const s of [-1, 1]) P.box(0.7, 1.6, 0.6, BX + 6.6 + s * 2, 0.95, BZ + 5.2, "#263238");
    person(P, BX + 6.6, BZ + 4.4, 0, { seed: 1192, top: "#7C4DFF", arms: "up" });
    // café tables on the sand in front (sitters by day)
    for (const [dx, dz, n2] of [[-6.5, 4.6, 2], [-3.0, 5.2, 1], [2.5, 5.0, 2]]) cafeTable(P, BX + dx, BZ + dz, n2, 1170 + n2 + (dx | 0), false);
    // lights: strings from the thatch out to two poles on the sand (glow)
    for (const s of [-1, 1]) { P.box(0.14, 4.2, 0.14, BX + s * 7, 2.1, BZ + 13, "#4E342E"); stringLights(G, BX + s * 5.2, BZ + 2.6, BX + s * 7, BZ + 13, 3.4, 12); }
    stringLights(G, BX - 7, BZ + 13, BX + 7, BZ + 13, 4.0, 16);
    stringLights(G, BX - 5.6, BZ + 3.0, BX + 5.6, BZ + 3.0, 3.25, 14);
    Bd.add("beachbar", 4.8, 1.2, BX, 4.25, BZ + 3.06, 0); Bd.add("beachbar", 4.8, 1.2, BX, 4.25, BZ - 3.66, Math.PI);
    // colliders: the counter, the back bar, the booth, the poles
    const cols = [];
    const col = (lx, lz, r, kind) => { const w = toWorld(lx, lz, {}); if (ctx.town && ctx.town.addCollider) cols.push(ctx.town.addCollider({ x: w.x, z: w.z, r, kind })); };
    for (const dx of [-3, -1, 1, 3]) col(BX + dx, BZ + 1.2, 0.9, "bar");
    for (const s of [-1, 1]) { col(BX + s * 4.5, BZ - 0.4, 1.2, "bar"); col(BX + s * 7, BZ + 13, 0.2, "post"); }
    col(BX, BZ - 2.6, 1.0, "bar"); col(BX + 6.6, BZ + 5.2, 1.2, "booth");
    const mats = tmats();
    const meshes = P.build(group, mats);
    const glowMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: new THREE.Color("#FFD27A"), emissiveIntensity: 0.05 });
    own.push(glowMat);
    const glow = G.build(group, { solid: glowMat });
    for (const m of glow) m.castShadow = false;
    N.glow = glowMat;
    const boards = Bd.build(group);
    // the crowds: dancers (night), more dancers + the kiosk queue (Thursday), a fuller beach (Friday / Shabbos) — none on LOW
    const low = ctx.gfx && ctx.gfx.tier === "low";
    N.groups = {};
    const crowd = (name, fill) => { if (low) return; const Q = new Parts(); fill(Q); const g = new THREE.Group(); g.name = "Tlv_" + name; group.add(g); Q.build(g, { solid: mats.solid }); g.visible = false; N.groups[name] = g; };
    const { x: FX, z: FZ } = NIGHT.floor;
    crowd("dance", Q => { for (let i = 0; i < 18; i++) { const a = i * 2.39, r = 1.2 + (i % 6) * 1.05; dancer(Q, FX + Math.cos(a) * r * 1.4, FZ + Math.sin(a) * r * 0.8, i); } });
    crowd("dance2", Q => { for (let i = 0; i < 20; i++) { const a = i * 2.39 + 1.2, r = 1.6 + (i % 7) * 1.0; dancer(Q, FX + Math.cos(a) * r * 1.5, FZ + Math.sin(a) * r * 0.85, 40 + i); } });
    crowd("queue", Q => { const { x: KX, z: KZ } = NIGHT.kiosk; for (let i = 0; i < 9; i++) person(Q, KX - 2.2 - (i % 2) * 0.5, KZ - 3 - i * 0.75, Math.PI, { seed: 1300 + i, skirt: i % 3 === 0 }); });
    crowd("friday", Q => {
        for (let i = 0; i < 40; i++) {
            const x = -200 + i * 10.3 + ((i * 31) % 6), z = 106 + ((i * 17) % 13);
            if ((x > -154 && x < -116) || Math.abs(x - 8) < 7 || (x > 66 && x < 94)) continue;
            Q.box(0.9, 0.02, 1.9, x, 0.065, z, ["#E91E63", "#FFFFFF", "#0288D1", "#FFEB3B"][i % 4]);
            person(Q, x, z - 0.2, (i % 2) * Math.PI * 0.1, { sit: true, y: 0.02, seed: 1400 + i });
        }
    });
    // Dizengoff's fountain, lit from below at night (one additive disc)
    const sg = new THREE.CircleGeometry(4.2, 24); sg.rotateX(-Math.PI / 2); sg.translate(0, 0.6, -110);
    const sm = new THREE.MeshBasicMaterial({ color: "#4FC3F7", transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
    N.sqGlow = new THREE.Mesh(sg, sm); N.sqGlow.visible = false; N.sqGlow.renderOrder = 2; group.add(N.sqGlow); own.push(sg, sm);
    // the bar's bulbs on the sand, and the dance floor's colours (two sets of discs taking turns on the beat)
    const L = new Patches(), C = [new Patches(), new Patches()], HUE = ["#ff4fa3", "#39c6ff", "#ffd23f", "#9b6bff"];
    L.disc(BX, BZ + 2, 10, { k: 1.1 }); L.disc(BX, BZ + 9, 8, { k: 0.7 });
    for (let i = 0; i < 8; i++) { const a = i * 2.39, r = 1.5 + (i % 4) * 1.7; C[i % 2].disc(NIGHT.floor.x + Math.cos(a) * r * 1.4, NIGHT.floor.z + Math.sin(a) * r * 0.8, 3.4, { k: 0.8, hex: HUE[(i >> 1) % 4] }); }
    N.spill = L.build(group, { y: 0.09 }); N.disco = C.map((q, i) => q.build(group, { y: 0.095 + i * 0.002 }));
    for (const m of [N.spill, ...N.disco]) own.push(m.geometry, m.material);
    N.built = true; N.state = ""; N.t = 0;
    return { meshes, glow, boards, cols, tick, dispose() { for (const o of own) { try { o.dispose(); } catch (e) { /* */ } } if (cardOpen()) closeCard(true); N.built = false; N.groups = {}; N.glow = null; N.sqGlow = null; N.spill = null; N.disco = []; N.state = ""; } };
}

function apply(st) {
    const night = st === "night" || st === "thursday";
    const G = N.groups;
    if (G.dance) G.dance.visible = night;
    if (G.dance2) G.dance2.visible = st === "thursday";
    if (G.queue) G.queue.visible = st === "thursday";
    if (G.friday) G.friday.visible = st === "friday";
    if (N.sqGlow) N.sqGlow.visible = night;
    emit("telaviv:night", { state: st });
}
function tick(dt) {
    if (!N.built) return;
    N.t += dt;
    const st = nightState();
    if (st !== N.state) {
        const was = N.state;
        N.state = st; apply(st);
        // her line, once per change while she's here (not on the first look)
        if (was && inTlv() && ctx.foot && ctx.foot.active) { const F = ctx.foot.debug && ctx.foot.debug.F; const il = IL(), k = st === "friday" && il && il.shabbosIL() ? "shabbos" : st;          // (the full beach is Friday's AND Shabbos's: "Friday on the beach" was all she had to say on a Shabbos morning)
            if (F && F.lulu && ctx.foot.say && NIGHT.lines[k]) ctx.foot.say(F.lulu.obj, k === "shabbos" ? il.restSay(pick(NIGHT.lines[k])) : pick(NIGHT.lines[k]), 3); }
    }
    const nt = (ctx.atmos && ctx.atmos.night) || 0;
    if (N.glow) N.glow.emissiveIntensity = 0.05 + nt * 1.6;
    if (N.spill) { N.spill.userData.night(nt); const beat = 0.5 + 0.5 * Math.sin(N.t * Math.PI * 2); N.disco.forEach((m, i) => m.userData.night(nt > NIGHT.at ? nt * (i ? 1 - beat : beat) : 0)); }
    if (N.sqGlow && N.sqGlow.visible) { const h = (N.t * 0.05) % 1; N.sqGlow.material.color.setHSL(0.5 + 0.25 * Math.sin(h * 6.28), 0.8, 0.55); }
    const night = st === "night" || st === "thursday";
    // the dancers bob to the beat (each group as a whole, out of step)
    const bpm = st === "thursday" ? 2.3 : 2.0;
    const G = N.groups;
    if (G.dance && G.dance.visible) { G.dance.position.y = Math.abs(Math.sin(N.t * Math.PI * bpm)) * 0.12; G.dance.rotation.y = Math.sin(N.t * 0.7) * 0.01; }
    if (G.dance2 && G.dance2.visible) G.dance2.position.y = Math.abs(Math.sin(N.t * Math.PI * bpm + 1.3)) * 0.14;
    // the beat she hears from the sand (louder up close; a Thursday's is faster)
    if (night) {
        const L = herLocal();
        const d = L ? Math.hypot(L.x - NIGHT.floor.x, L.z - NIGHT.floor.z) : 999;
        if (d < 45) {
            N.beatT -= dt;
            if (N.beatT <= 0) {
                N.beatT = 1 / bpm; N.beatN++;
                const v = 0.09 * (1 - d / 45);
                tone(70, 0.12, "sine", v, 38);
                if (N.beatN % 2) tone(1900, 0.03, "square", v * 0.25);
                if (N.beatN % 8 === 4) tone(330, 0.18, "triangle", v * 0.5, 392);
            }
        }
    }
}

// ── buying: ✋ at the bar / the kiosk → the one buy card ──
function canShop() {
    if (!inTlv() || ctx.state !== "footRun" || !ctx.foot || !ctx.foot.pos || dina()) return false;
    if ((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || ctx.foot.chasing) return false;
    return true;
}
const AT = { tlv_beachbar: () => ({ x: NIGHT.bar.x, z: NIGHT.bar.z + 2.2, lx: NIGHT.bar.x, lz: NIGHT.bar.z }), tlv_kiosk: () => ({ x: NIGHT.kiosk.x + 1.9, z: NIGHT.kiosk.z + 0.4, lx: NIGHT.kiosk.x, lz: NIGHT.kiosk.z }) };
export function openBar(id) {
    const p = NIGHT.places[id];
    if (!p || !canShop() || cardOpen() || !ctx.foot.script) return false;
    STOCK[id].goods = barGoods(id);
    N.cur = id;
    const a = AT[id](), lk = toWorld(a.lx, a.lz, {});
    const ok = ctx.foot.script({
        update(dt, P, F) {
            if (F.lulu) { F.lulu.face(lk.x, lk.z, dt, 6); F.lulu.update(dt, { walk: 0 }); }
            const open = cardTick(P);
            if (!open) N.cur = null;
            return open;
        },
        abort() { if (cardOpen()) closeCard(true); N.cur = null; },
    });
    if (!ok) return false;
    const T = kit.goodsTiles(id, {
        onBuy: r => { H.toast(`${r.gd.icon} ${r.gd.name}${r.free ? " — FREE (punch card)" : ""}`, "gold", { prio: 3, key: "shopsBuy" }); },
        onFail: () => { },
    });
    kit.bell();
    const st = nightState();
    openCard({ title: p.title, tiles: T, focus: T[0] && T[0].id, head: () => `${kit.punchRow(id)} · <small>${st === "thursday" ? "🎶 Thursday night — packed!" : st === "night" ? "🌙 open late" : "☀️ open all day"}</small>` });
    return true;
}
function barSpot(id) {
    return {
        r: 2.2, short: "BUY",
        pos() {
            if (!N.built || !canShop() || cardOpen() || kippur()) return null;
            const L = herLocal(), a = AT[id]();
            if (!L || Math.hypot(L.x - a.x, L.z - a.z) > 8) return null;
            const w = toWorld(a.x, a.z, {});
            return { x: w.x, z: w.z };
        },
        label: () => `${NIGHT.places[id].label}${id === "tlv_kiosk" && isNight() ? " — LATE" : ""}`,
        act: () => openBar(id),
    };
}
function danceSpot() {
    return {
        r: 2.6, short: "DANCE",
        pos() {
            if (!N.built || !isNight() || !canShop() || kippur()) return null;
            const L = herLocal(); if (!L || Math.hypot(L.x - NIGHT.floor.x, L.z - NIGHT.floor.z) > 7) return null;
            const F = ctx.foot.debug && ctx.foot.debug.F; return F && F.buskT > 0 ? null : { x: ctx.foot.pos.x, z: ctx.foot.pos.z };
        },
        label: () => "💃 DANCE",
        act() {
            const F = ctx.foot.debug && ctx.foot.debug.F;
            if (!F) return;
            F.buskT = 4.5;                 // (foot's own dance pose: she stands + dances for a few seconds)
            if (F.lulu && ctx.foot.say) ctx.foot.say(F.lulu.obj, pick(NIGHT.lines.dance), 2.6);
            emit("stat", { id: "tlvDance", n: 1 });
            if (ctx.earn && ctx.earn.first) ctx.earn.first("tlvDance", "Danced on the beach in Tel Aviv");
        },
    };
}
let spotsOn = false;
export function nightSpots() {
    if (spotsOn || !ctx.foot || !ctx.foot.addSpot) return;
    spotsOn = true;
    for (const id of Object.keys(NIGHT.places)) ctx.foot.addSpot(barSpot(id));
    ctx.foot.addSpot(danceSpot());
}
on("title", () => { N.cur = null; });

export const nightDebug = { N, NIGHT, nightState, bigNight, isNight, beachDay, barGoods, openBar };
