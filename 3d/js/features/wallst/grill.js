// features/wallst/grill.js — 🥩 THE GEVALDIK GRILL (roadmap 77 B, the culture as a parody: the steakhouse where Gelt Street
// eats what it made today) and 🐐 THE STUBBORN GOAT (the after-work bar named for the bronze goat on Kugel Green, with its
// back room). Two rooms on the interiors engine, box-built + baked like the others (a few draws each). The business at the
// tables is other features': ci/highlife seats the investors' dinner at the Grill's round table and the after-work crowd in
// the Goat's back room through `addRoomHook("grill" | "goat", fn)` / `addDesk(…)` and the named spots below. The doors:
// a side door on the bank tower's lot (the Grill) and on the regulator's (the Goat) — street.js; with Manhattan off the
// rooms still open (a town car drops her at the door: ctx.highlife). Cartoon; soft drinks + ctx.buzz's made-up "something
// stronger" only at the bar; no real restaurant, bar, person or brand; nothing sexual; shut on Shabbos / Yom Tov (street).
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { defineInterior, pool } from "../interiors/engine.js";
import { drawLines, tone } from "../interiors/fx.js";
import { SHARED } from "../together/rooms.js";
import { kit, shell, sign } from "./kit.js";
import { board } from "./clock.js";
import { ROOMS, NAMES } from "./data.js";
import { runHooks, askGate, SPOTS } from "./hooks.js";
import { lineFor } from "./who.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
ROOMS.grill = "wallstGrill"; ROOMS.goat = "wallstGoat";
NAMES.grill = "the Gevaldik Grill"; NAMES.goat = "the Stubborn Goat";
SHARED[ROOMS.grill] = () => "wallst"; SHARED[ROOMS.goat] = () => "wallst";

// ── 🥩 THE GEVALDIK GRILL ────────────────────────────────────────────────────────────────────────────────────────────
export const GRL = { W: 14, D: 11, H: 4.2 };
kit("wallst_grillkit", GRL.D);
/** The round table at the back (the investors' dinner): its middle + five chairs (each faces the middle). */
const TBL = { x: 0.6, z: 2.4, r: 1.25 };
const SEATS = [0, 1, 2, 3, 4].map(i => { const a = Math.PI * (0.15 + i * 0.35); return { x: TBL.x + Math.cos(a) * 1.65, z: TBL.z - Math.sin(a) * 1.65 + 0.2, ry: Math.atan2(TBL.x - (TBL.x + Math.cos(a) * 1.65), TBL.z - (TBL.z - Math.sin(a) * 1.65 + 0.2)) }; });
SPOTS.grill = { maitre: { x: 2.6, z: -3.1, ry: Math.PI }, table: { x: TBL.x, z: TBL.z, r: TBL.r }, seats: SEATS.map(s => Object.assign({}, s)),
    her: { x: TBL.x, z: TBL.z - 2.2, ry: 0 }, booth: { x: -5.4, z: -1.6 }, door: { x: 0, z: -GRL.D / 2 + 0.6 } };
const PLATES = ["\"THE BEST STEAK. THE WORST PARKING.\" — a man who sold a bridge twice", "\"I came for the steak. I stayed for the bill.\" — a hedge fund's mother",
    "\"Medium rare, like my honesty.\" — a regular, now abroad", "\"They know my order. They also know my lawyer.\" — table 6"];
const DINERS = ["My bonus? Let's just say I'm getting the big potato.", "I told my analyst: buy. He said why. I said: STEAK.", "This is my third dinner today. Lunch doesn't count, lunch was a meeting.",
    "Waiter! The wine list! No — the OTHER wine list! The grape juice one, it's a weekday.", "I'm up forty percent. On what? On SPIRIT.", "My accountant says I can't afford this. I said: then I can't afford you."];
function buildGrill(rt) {
    const { W, D, H } = GRL, S = shell(rt, { W, D, H, floor: ["#4e342e", "#3e2723"], wall: "#5d1f1a", side: "#4a1814", front: "#3e2723", frontGlass: false, shine: false, strips: false, checker: "#5d4037", tileM: 1.2 });
    S.group("wood");
    // the wainscot all round (dark wood to waist height) + a brass rail
    S.box("#3e2723", -W / 2, W / 2, 0, 1.2, D / 2 - 0.06, D / 2); S.box("#3e2723", -W / 2, -W / 2 + 0.06, 0, 1.2, -D / 2, D / 2); S.box("#3e2723", W / 2 - 0.06, W / 2, 0, 1.2, -D / 2, D / 2);
    S.box("#c9a227", -W / 2, W / 2, 1.2, 1.25, D / 2 - 0.09, D / 2 - 0.05);
    // the booths down the left wall: red leather + a table each
    S.group("booths");
    for (const z of [-2.6, -0.4, 1.8]) {
        S.box("#8e1c1c", -W / 2 + 0.06, -W / 2 + 0.7, 0.42, 1.35, z - 0.95, z + 0.95); S.box("#8e1c1c", -W / 2 + 0.06, -W / 2 + 1.35, 0, 0.45, z - 0.95, z + 0.95);
        S.box("#4e342e", -W / 2 + 1.5, -W / 2 + 2.6, 0.72, 0.78, z - 0.6, z + 0.6); S.box("#3e2723", -W / 2 + 2.0, -W / 2 + 2.1, 0, 0.72, z - 0.05, z + 0.05);
        S.box("#fafafa", -W / 2 + 1.55, -W / 2 + 2.55, 0.78, 0.785, z - 0.55, z + 0.55);
        S.col("booth" + z, -W / 2, -W / 2 + 2.7, z - 1.0, z + 1.0);
    }
    // the round table at the back (white cloth, five leather chairs) — the investors' dinner
    S.group("table");
    S.cyl("#fafafa", TBL.x, TBL.z, TBL.r, TBL.r, 0.72, 0.78, 24); S.cyl("#eeeeee", TBL.x, TBL.z, TBL.r + 0.04, TBL.r + 0.06, 0.45, 0.72, 24); S.cyl("#3e2723", TBL.x, TBL.z, 0.12, 0.3, 0, 0.45, 10);
    S.cyl("#c9a227", TBL.x, TBL.z, 0.08, 0.1, 0.78, 1.05, 8); S.cyl("#fff8e1", TBL.x, TBL.z, 0.05, 0.05, 1.05, 1.2, 8);                         // the candle
    for (const s of SEATS) { S.box("#6d1b1b", s.x - 0.26, s.x + 0.26, 0.42, 0.5, s.z - 0.26, s.z + 0.26); for (const a of [-0.2, 0.2]) for (const b of [-0.2, 0.2]) S.box("#3e2723", s.x + a - 0.025, s.x + a + 0.025, 0, 0.42, s.z + b - 0.025, s.z + b + 0.025); const bx = s.x - Math.sin(s.ry) * 0.27, bz = s.z - Math.cos(s.ry) * 0.27; S.box("#6d1b1b", bx - 0.2, bx + 0.2, 0.5, 1.05, bz - 0.2, bz + 0.2); }
    S.col("table", TBL.x - TBL.r - 0.4, TBL.x + TBL.r + 0.4, TBL.z - TBL.r - 0.3, TBL.z + TBL.r + 0.4);
    // the maître d's stand by the door + the velvet rope
    S.group("stand");
    S.box("#3e2723", 2.2, 3.0, 0, 1.15, -3.9, -3.5); S.box("#c9a227", 2.15, 3.05, 1.15, 1.2, -3.95, -3.45); S.col("stand", 2.1, 3.1, -4.0, -3.4);
    for (const x of [0.9, 2.0]) S.cyl("#c9a227", x, -2.6, 0.04, 0.07, 0, 0.95, 8);
    S.box("#b71c1c", 0.9, 2.0, 0.82, 0.88, -2.63, -2.57);
    // the dry-ageing locker on the right wall (a lit window of steaks — the room's showpiece) + a bar shelf
    S.group("locker");
    S.box("#e8c4b8", W / 2 - 0.35, W / 2 - 0.06, 0.4, 2.9, -1.4, 1.6); S.box("#c9a227", W / 2 - 0.4, W / 2 - 0.3, 0.35, 2.95, -1.45, -1.38); S.box("#c9a227", W / 2 - 0.4, W / 2 - 0.3, 0.35, 2.95, 1.58, 1.65); S.col("locker", W / 2 - 0.5, W / 2, -1.5, 1.7);
    for (let i = 0; i < 6; i++) S.box("#8d2a2a", W / 2 - 0.34, W / 2 - 0.3, 0.9 + Math.floor(i / 3) * 0.9, 1.35 + Math.floor(i / 3) * 0.9, -1.0 + (i % 3) * 0.9, -0.5 + (i % 3) * 0.9);
    S.box("#4e342e", W / 2 - 0.5, W / 2 - 0.06, 0, 1.0, 2.4, 4.6); S.box("#3e2723", W / 2 - 0.55, W / 2, 1.0, 1.06, 2.35, 4.65); S.col("shelf", W / 2 - 0.6, W / 2, 2.3, 4.7);
    for (let i = 0; i < 7; i++) S.cyl(["#1b5e20", "#4a148c", "#bf360c"][i % 3], W / 2 - 0.25, 2.6 + i * 0.3, 0.05, 0.06, 1.06, 1.38, 8);
    rt.pointLight("grill", "#ffcf8a", 5.5, 13).position.set(0, H - 0.8, 0.5);
    rt.pointLight("locker", "#ff9e80", 2.2, 4).position.set(W / 2 - 0.9, 1.6, 0.1);
    S.bake();
    // the chandelier over the round table (slowly turning crystal ring: the room's moving thing)
    { const g = new THREE.Group(); g.position.set(TBL.x, H - 0.7, TBL.z); const m = S.M("#ffe082", { emissive: "#ffca28", emissiveIntensity: 0.6, metalness: 0.6, roughness: 0.3 });
      g.add(new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.7, 0.05, 8, 24)), m)); for (let k = 0; k < 8; k++) { const d = new THREE.Mesh(rt.own(new THREE.OctahedronGeometry(0.09)), m); d.position.set(Math.cos(k * Math.PI / 4) * 0.7, -0.18, Math.sin(k * Math.PI / 4) * 0.7); g.add(d); }
      g.children[0].rotation.x = Math.PI / 2; g.name = "Chandelier"; rt.add(g); rt.data.chand = g; }
    sign(rt, 5.2, 1.0, -0.6, 3.3, D / 2 - 0.08, Math.PI, (g, w, h) => { g.fillStyle = "#2b0d0b"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c9a227"; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); drawLines(g, "THE GEVALDIK GRILL", w / 2, h * 0.4, h * 0.3, "#ffd54f", { weight: 700 }); drawLines(g, "since whenever · well done is a crime", w / 2, h * 0.76, h * 0.12, "#f5e6c8"); });
    sign(rt, 3.4, 1.4, -W / 2 + 0.08, 2.6, -0.4, Math.PI / 2, (g, w, h) => { g.fillStyle = "#f5e6c8"; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const cx = w * (0.14 + i * 0.24), cy = h * 0.4; g.fillStyle = "#fff"; g.beginPath(); g.arc(cx, cy, h * 0.26, 0, 7); g.fill(); g.strokeStyle = "#c9a227"; g.lineWidth = 5; g.stroke(); g.fillStyle = ["#6d4c41", "#455a64", "#8d6e63", "#5d4037"][i]; g.beginPath(); g.arc(cx, cy - h * 0.04, h * 0.11, 0, 7); g.fill(); g.fillRect(cx - h * 0.12, cy + h * 0.06, h * 0.24, h * 0.1); } drawLines(g, "THE REGULARS (signed plates)", w / 2, h * 0.86, h * 0.1, "#5d1f1a"); });
    sign(rt, 1.2, 0.55, 2.6, 1.55, -3.48, 0, (g, w, h) => { g.fillStyle = "#1b1b1b"; g.fillRect(0, 0, w, h); drawLines(g, "PLEASE WAIT", w / 2, h * 0.36, h * 0.26, "#ffd54f"); drawLines(g, "to be judged", w / 2, h * 0.74, h * 0.18, "#bdbdbd"); });
    sign(rt, 2.6, 0.7, W / 2 - 0.08, 3.25, 0.1, -Math.PI / 2, (g, w, h) => { g.fillStyle = "#3e2723"; g.fillRect(0, 0, w, h); drawLines(g, "AGED 40 DAYS", w / 2, h * 0.38, h * 0.3, "#ffccbc"); drawLines(g, "(the steaks, not the waiters)", w / 2, h * 0.75, h * 0.16, "#ffe0b2"); });
    // the people: the maître d', a waiter, two booths of diners who TALK like it
    rt.person("maitre", "npcMan", { x: 2.6, z: -3.1, ry: Math.PI * 0.85 }, { name: "Mr. Faivel (the maître d')", colors: { Top: "#212121", Bottom: "#212121", Hair: "#e0e0e0" } });
    rt.person("waiter", "npcMan", { x: -2.0, z: 0.6, ry: -Math.PI / 2 }, { name: "Shimmy (a waiter)", colors: { Top: "#fafafa", Bottom: "#212121", Hair: "#4e342e" } });
    rt.person("diner1", "npcMan", { x: -W / 2 + 0.95, z: -2.6, ry: Math.PI / 2 }, { name: "a man in braces with a very loud watch", pose: { sit: true }, y: 0.02, faceLulu: false, collide: false, colors: { Top: "#e3f2fd", Bottom: "#263238" } });
    rt.person("diner2", "npcWoman", { x: -W / 2 + 0.95, z: 1.8, ry: Math.PI / 2 }, { name: "a fund manager on her third phone", pose: { sit: true }, y: 0.02, faceLulu: false, collide: false, colors: { Top: "#4a148c", Bottom: "#212121" } });
    rt.every(9, 15, r2 => { const s = r2.byId[pick(["diner1", "diner2"])]; if (s && !r2.busy) r2.bubble(pick(DINERS), s.p.obj, 2.8); });
    const nextPlate = pool(PLATES);
    rt.hot({ id: "plates", x: -W / 2 + 2.9, z: -0.4, r: 1.0, label: "🍽️ Read the signed plates", action: r2 => r2.say("", nextPlate(), { emoji: "🍽️", color: "#5d1f1a" }) });
    rt.hot({ id: "locker", x: W / 2 - 1.3, z: 0.1, r: 1.2, label: "🥩 Look in the aging locker", action: r2 => { tone(180, 0.3, "sine", 0.03); return r2.say("", pick(["Forty days in a fridge with a window. The steaks look proud. They earned it.", "A little brass plate on each one. One says RESERVED: MR. FEINBERG. It's been reserved since spring."]), { emoji: "🥩", color: "#8d2a2a" }); } });
    // Mr. Faivel at the stand: a table is "always full" — unless she is somebody (ci/highlife's hook answers first)
    //  (gate("grill", rt → { act(rt) } | { line }) answers first — ci/highlife's invitation, the slip in his hand)
    const faivel = r2 => { const g = askGate("grill", r2); if (g && typeof g.act === "function") return g.act(r2); if (g && g.line) return r2.say("Mr. Faivel (the maître d')", g.line, { emoji: "🤵", color: "#212121", person: r2.byId.maitre }); return r2.say("Mr. Faivel (the maître d')", lineFor({ mayor: ["Madam Mayor. Your table is the one with the candle. It's always the one with the candle."], ceo: ["For you, a booth. A good booth. Not by the kitchen. Never by the kitchen."], crook: ["We are… full. Very full. Full for the rest of the year. Good evening."], any: ["We are full tonight. And tomorrow. We are full in a philosophical sense.", "Do you have a reservation? Do you have a reason? Do you have a famous uncle?"] }), { emoji: "🤵", color: "#212121", person: r2.byId.maitre }); };
    rt.hot({ id: "maitreTalk", x: 2.0, z: -2.0, r: 1.2, who: "maitre", label: () => { const g = askGate("grill", rt); return (g && g.label) || "🤵 Ask for a table"; }, action: faivel });
    runHooks("grill", rt);
}
defineInterior({
    id: ROOMS.grill, name: "the Gevaldik Grill", short: "the Grill", emoji: "🥩", title: "🥩 THE GEVALDIK GRILL", tagline: "steaks · booths · a bill you'll remember",
    model: "wallst_grillkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#2b0d0b", ceil: GRL.H - 0.4,
    bounds: { x0: -GRL.W / 2 + 0.35, x1: GRL.W / 2 - 0.35, z0: -GRL.D / 2 + 0.4, z1: GRL.D / 2 - 0.35 },
    cam: { dist: 6.4, height: 3.8, lookY: 0.4 },
    build(rt) { buildGrill(rt); },
    tick(rt, dt) { if (rt.data.chand) rt.data.chand.rotation.y += dt * 0.25; },
});

// ── 🐐 THE STUBBORN GOAT (the bar) + its back room ────────────────────────────────────────────────────────────────────
export const GOT = { W: 12, D: 10, H: 3.6 };
kit("wallst_goatkit", GOT.D);
/** The back room: behind a partition at the back left (x < −1, z > 1.6), its doorway at x −1 … 0.2. */
const BACK = { x0: -GOT.W / 2, x1: -1.2, z0: 1.6, z1: GOT.D / 2 };
SPOTS.goat = { bar: { x: 3.6, z: 0.2, ry: -Math.PI / 2, hz: -0.4 }, back: { x: -3.6, z: 3.4 }, backTable: { x: -3.6, z: 3.5, r: 0.9 },
    backSeats: [0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + Math.PI / 4; return { x: -3.6 + Math.cos(a) * 1.25, z: 3.5 + Math.sin(a) * 1.25, ry: Math.atan2(-Math.cos(a), -Math.sin(a)) }; }),
    bench: { x: -4.6, z: -2.6 }, tv: { x: 0.8, z: GOT.D / 2 - 0.1 }, door: { x: 0, z: -GOT.D / 2 + 0.6 } };
const AFTER = ["4:55! FOUR FIFTY-FIVE! Sell! No — it closed. Never mind. Drink.", "I made more today than my father made in a year. My father makes pickles.", "Don't ask me how I did. Ask me how I FEEL. I feel… leveraged.",
    "My broker said 'diversify'. So I lost money in TWO places.", "Who's buying? Not me. I'm buying TOMORROW. Tomorrow I'm rich.", "I shorted the knish cart. The knish cart is doing great."];
const BENCH = ["*stares at the floor* I had it all. Then I had some. Now I have a bench.", "It was up. It was UP. Then a man sneezed in Lakewood and it went down.", "Don't buy what I bought. I don't even remember what I bought."];
function buildGoat(rt) {
    const { W, D, H } = GOT, S = shell(rt, { W, D, H, floor: ["#6d4c41", "#5d4037"], wall: "#2e3b2f", side: "#344535", front: "#3e2723", frontGlass: true, shine: false, strips: false, tileM: 0.9 });
    S.group("bar");
    // the long bar down the right side, the stools, the shelves of bottles behind it
    S.box("#4e342e", 3.0, 3.8, 0, 1.08, -3.2, 3.2); S.box("#3e2723", 2.85, 3.95, 1.08, 1.14, -3.3, 3.3); S.box("#c9a227", 2.9, 2.96, 0.2, 0.25, -3.2, 3.2);
    S.col("bar", 2.8, W / 2, -3.4, 3.4);
    for (let z = -2.6; z <= 2.7; z += 1.05) { S.cyl("#8e1c1c", 2.45, z, 0.22, 0.22, 0.7, 0.78, 12); S.cyl("#424242", 2.45, z, 0.04, 0.04, 0, 0.7, 6); }
    S.box("#3e2723", W / 2 - 0.45, W / 2 - 0.06, 0.9, 2.6, -3.0, 3.0);
    for (let i = 0; i < 18; i++) S.cyl(["#1b5e20", "#4a148c", "#bf360c", "#ff8f00"][i % 4], W / 2 - 0.26, -2.7 + (i % 9) * 0.65, 0.05, 0.06, 1.3 + Math.floor(i / 9) * 0.65, 1.62 + Math.floor(i / 9) * 0.65, 8);
    // the back room: a partition with a doorway + a curtain, a round table, four chairs
    S.group("back");
    S.box("#263226", BACK.x0, -1.2, 0, H, BACK.z0 - 0.08, BACK.z0 + 0.08); S.box("#263226", 0.2, 0.36, 0, H, BACK.z0, BACK.z1);
    S.box("#263226", -1.2, 0.36, 2.4, H, BACK.z0 - 0.08, BACK.z0 + 0.08);
    S.col("backA", BACK.x0, -1.2, BACK.z0 - 0.2, BACK.z0 + 0.2); S.col("backB", 0.1, 0.46, BACK.z0, BACK.z1);
    S.cyl("#4e342e", -3.6, 3.5, 0.9, 0.9, 0.72, 0.78, 20); S.cyl("#3e2723", -3.6, 3.5, 0.1, 0.25, 0, 0.72, 8); S.col("backTable", -4.5, -2.7, 2.6, 4.4);
    S.box("#1b5e20", -4.4, -2.8, 0.78, 0.785, 2.7, 4.3);                                    // the green baize
    for (const s of SPOTS.goat.backSeats) { S.box("#5d4037", s.x - 0.22, s.x + 0.22, 0.42, 0.48, s.z - 0.22, s.z + 0.22); for (const a of [-0.17, 0.17]) for (const b of [-0.17, 0.17]) S.box("#4e342e", s.x + a - 0.02, s.x + a + 0.02, 0, 0.42, s.z + b - 0.02, s.z + b + 0.02); }
    // the bench by the window (where the man who lost it all sits) + two little tables
    S.group("floor");
    S.box("#5d4037", -5.6, -3.6, 0.42, 0.5, -3.0, -2.4); S.box("#5d4037", -5.6, -3.6, 0.5, 1.0, -3.0, -2.92); for (const x of [-5.5, -3.8]) S.box("#4e342e", x, x + 0.1, 0, 0.42, -2.95, -2.45); S.col("bench", -5.7, -3.5, -3.1, -2.3);
    for (const [x, z] of [[-1.6, -1.6], [0.4, -0.2]]) { S.cyl("#4e342e", x, z, 0.45, 0.45, 0.7, 0.76, 14); S.cyl("#3e2723", x, z, 0.06, 0.2, 0, 0.7, 8); S.col("t" + x, x - 0.5, x + 0.5, z - 0.5, z + 0.5); }
    rt.pointLight("goat", "#ffd59a", 5, 12).position.set(1, H - 0.6, -0.5);
    rt.pointLight("back", "#ffb74d", 2.6, 6).position.set(-3.6, H - 0.7, 3.5);
    S.bake();
    // the TV over the floor: the board (ci/stocks' real rows when it's on), red and green, always somebody's bad news
    const B = board();
    rt.data.tv = sign(rt, 2.6, 1.3, 1.6, 2.5, D / 2 - 0.1, Math.PI, (g, w, h) => { g.fillStyle = "#050807"; g.fillRect(0, 0, w, h); drawLines(g, "THE CLOSE", w / 2, h * 0.12, h * 0.1, "#ffd54f"); B.rows.slice(0, 6).forEach((r, i) => { g.font = `700 ${h * 0.1}px "Courier New", monospace`; g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = r.chg >= 0 ? "#7cff8a" : "#ff6e6e"; g.fillText(`${r.sym} ${r.price.toFixed(2)} ${r.chg >= 0 ? "▲" : "▼"}${Math.abs(r.chg).toFixed(1)}%`, w * 0.06, h * (0.28 + i * 0.12)); }); });
    sign(rt, 4.0, 0.9, -1.8, 3.0, -D / 2 + 0.1, 0, (g, w, h) => { g.fillStyle = "#1b2a1c"; g.fillRect(0, 0, w, h); drawLines(g, "THE STUBBORN GOAT", w / 2, h * 0.42, h * 0.34, "#e6c766"); drawLines(g, "it doesn't go up · it doesn't go down", w / 2, h * 0.8, h * 0.14, "#f5f0dc"); }, false);
    sign(rt, 2.4, 0.7, W / 2 - 0.08, 2.95, 0, -Math.PI / 2, (g, w, h) => { g.fillStyle = "#3e2723"; g.fillRect(0, 0, w, h); drawLines(g, "HAPPY HOUR 4:00 – 4:55", w / 2, h * 0.38, h * 0.24, "#ffd54f"); drawLines(g, "SAD HOUR 4:55 – CLOSE", w / 2, h * 0.75, h * 0.2, "#ff8a80"); });
    sign(rt, 1.4, 0.5, -1.6, 2.75, BACK.z0 - 0.1, Math.PI, (g, w, h) => { g.fillStyle = "#212121"; g.fillRect(0, 0, w, h); drawLines(g, "BACK ROOM", w / 2, h * 0.38, h * 0.3, "#e6c766"); drawLines(g, "regulars · and the regulars' regulars", w / 2, h * 0.76, h * 0.15, "#bdbdbd"); });
    // a swinging curtain in the back room's doorway (the room's always-moving thing)
    { const c = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(1.3, 2.3)), rt.own(new THREE.MeshStandardMaterial({ color: "#7b1f1f", side: THREE.DoubleSide, roughness: 0.9 })));
      c.position.set(-0.45, 1.25, BACK.z0); c.name = "GoatCurtain"; rt.add(c); rt.data.curtain = c; }
    rt.person("barkeep", "npcMan", { x: 4.6, z: 0.2, ry: -Math.PI / 2 }, { name: "Yossel (behind the bar)", colors: { Top: "#2e7d32", Bottom: "#212121", Hair: "#5d4037" } });
    rt.person("stool1", "npcMan", { x: 2.45, z: -1.55, ry: Math.PI / 2 }, { name: "a trader with his tie round his head", pose: { sit: true }, y: 0.32, faceLulu: false, collide: false, colors: { Top: "#e3f2fd", Bottom: "#263238" } });
    rt.person("stool2", "npcWoman", { x: 2.45, z: 1.6, ry: Math.PI / 2 }, { name: "an analyst explaining a chart to a pretzel", pose: { sit: true }, y: 0.32, faceLulu: false, collide: false, colors: { Top: "#ef6c00", Bottom: "#212121" } });
    rt.person("bench", "npcMan", { x: -4.6, z: -2.6, ry: Math.PI }, { name: "a man who lost it all (on a bench)", pose: { sit: true }, y: 0.02, faceLulu: false, collide: false, colors: { Top: "#78909c", Bottom: "#455a64", Hair: "#9e9e9e" } });
    rt.every(8, 14, r2 => { const s = r2.byId[pick(["stool1", "stool2"])]; if (s && !r2.busy) r2.bubble(pick(AFTER), s.p.obj, 2.8); });
    rt.every(18, 28, r2 => { const s = r2.byId.bench; if (s && !r2.busy) r2.bubble(pick(BENCH), s.p.obj, 3.0); }, { first: 6 });
    rt.hot({ id: "benchMan", x: -4.6, z: -1.6, r: 1.1, who: "bench", label: "🪑 Sit with the man on the bench", action: r2 => r2.say("a man who lost it all", pick(BENCH.concat(["Thanks for sitting. Nobody sits with you on the way down. On the way up, everybody sits on you."])), { emoji: "🪑", color: "#455a64", person: r2.byId.bench }) });
    rt.hot({ id: "tv", x: 1.6, z: D / 2 - 1.2, r: 1.1, label: "📺 Watch the close", action: r2 => r2.say("", pick(["The board goes red, then green, then red. A man at the bar cheers for all three.", "THE CLOSE. Somebody turns the sound up. It's just a man shouting numbers. Everyone nods."]), { emoji: "📺", color: "#263238" }) });
    // the bar: ctx.buzz's drink when it's on (its own spot and line), else a seltzer — a coin sink either way
    rt.hot({ id: "goatBar", x: 2.2, z: 0.2, r: 1.2, who: "barkeep",
        label: () => (ctx.buzz && ctx.buzz.on && ctx.buzz.barLabel ? ctx.buzz.barLabel() || "🍺 Order at the bar" : "🥤 Order a seltzer at the bar"),
        action: r2 => (ctx.buzz && ctx.buzz.on && ctx.buzz.bar ? ctx.buzz.bar(r2) : r2.say("Yossel", "Seltzer. On the house — no, on YOU. Two coins.", { emoji: "🥤", color: "#2e7d32", person: r2.byId.barkeep })) });
    runHooks("goat", rt);
}
defineInterior({
    id: ROOMS.goat, name: "the Stubborn Goat", short: "the Goat", emoji: "🐐", title: "🐐 THE STUBBORN GOAT", tagline: "the after-work bar · a back room · a TV nobody should watch",
    model: "wallst_goatkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#1b2a1c", ceil: GOT.H - 0.4,
    bounds: { x0: -GOT.W / 2 + 0.35, x1: GOT.W / 2 - 0.35, z0: -GOT.D / 2 + 0.4, z1: GOT.D / 2 - 0.35 },
    cam: { dist: 6.0, height: 3.4, lookY: 0.4 },
    build(rt) { buildGoat(rt); },
    tick(rt, dt) { if (rt.data.curtain) rt.data.curtain.rotation.y = Math.sin((rt.t || 0) * 0.9) * 0.12; },
});
export const grillDebug = { GRL, GOT, TBL, BACK };
