// features/wallst/rooms.js — GELT STREET's smaller rooms (interiors, box-built + baked like Kumquat's): NICKEL & DIME
// BROKERAGE (beginners: a waiting row, a ticker in the window, the broker's desk — the broker + the trade are ci/stocks', at
// SPOTS.broker.desk through ctx.wallst.addDesk("broker", …)), CHUTZPAH CAPITAL (the hedge fund: a lobby with a receptionist who
// decides who goes up — gate("fund", …) first — and its quiet floor upstairs with too many screens, where ci/finance stages its
// work), THE FAIRNESS COMMISSION (the regulator's dull office: a counter, a filing wall, the hotline poster) and THE FIRST
// MINIVAN TOWER (the town bank's head office — features/bank's ONE bank: the concierge reads her account, never a second one).
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { defineInterior, pool } from "../interiors/engine.js";
import { drawLines, tone } from "../interiors/fx.js";
import { SHARED } from "../together/rooms.js";
import { kit, shell, sign } from "./kit.js";
import { bell, board, inWords, isShut } from "./clock.js";
import { ROOMS, NAMES, L } from "./data.js";
import { whoIs, lineFor } from "./who.js";
import { runHooks, askGate, DESKS, SPOTS } from "./hooks.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
for (const k of ["broker", "fund", "fundFloor", "regulator", "bank"]) SHARED[ROOMS[k]] = () => "wallst";
/** A ceiling fan (every small room has one thing that turns: the `alive` check). */
function fan(rt, S, x, z, y) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    g.add(new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 10)), S.M("#5d4037")));
    for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(rt.own(new THREE.BoxGeometry(1.1, 0.03, 0.18)), S.M("#8d6e63")); b.position.set(Math.cos(k * Math.PI / 2) * 0.6, -0.05, Math.sin(k * Math.PI / 2) * 0.6); b.rotation.y = -k * Math.PI / 2; g.add(b); }
    g.name = "Fan"; rt.add(g); return g;
}
/** n chairs in a row along x; `back` = the side the backrest is on (+1: +z, the sitter faces −z · −1: −z, faces +z). */
const chairs = (S, x0, z, n, c, back = 1, dx = 0.7) => { for (let i = 0; i < n; i++) { const x = x0 + i * dx, b0 = z + back * 0.2, b1 = z + back * 0.26; S.box(c, x - 0.25, x + 0.25, 0.42, 0.48, z - 0.25, z + 0.25); S.box(c, x - 0.25, x + 0.25, 0.48, 0.95, Math.min(b0, b1), Math.max(b0, b1)); S.box("#616161", x - 0.03, x + 0.03, 0, 0.42, z - 0.03, z + 0.03); } };

// ── 1. NICKEL & DIME BROKERAGE ─────────────────────────────────────────────────────────────────────────────────────────
const BRK = { W: 11, D: 9, H: 4 };
kit("wallst_brokerkit", BRK.D);
SPOTS.broker = { desk: { x: 0, z: 3.3, ry: Math.PI, hz: -1.7 }, client: { x: 0, z: 1.7, ry: 0 }, waiting: [{ x: -4.6, z: -1.4 }, { x: -4.6, z: 0.6 }] };
const PAMPHLETS = [
    "INVESTING FOR BEGINNERS. Step 1: Don't panic. Step 2: Panic a little. Step 3: Ask the broker.",
    "A pamphlet: 'WHAT IS A STOCK?' Inside: 'A tiny piece of a company. Not the piece with the cookies.'",
    "A pamphlet: 'THE FEE.' It's one page. The page says: 'There is a fee.'",
    "A pamphlet: 'NOT ADVICE.' It's blank. That's the joke. That's also the advice.",
];
function buildBroker(rt) {
    const { W, D, H } = BRK, S = shell(rt, { W, D, H, tone: "#2F6B4A", floor: ["#e9e3d7", "#d9d1c1"], wall: "#f3efe6", side: "#efe9dd" });
    S.group("desk");
    S.box("#8d6e63", -1.3, 1.3, 0, 0.78, 2.7, 3.5); S.box("#6d4c41", -1.4, 1.4, 0.78, 0.84, 2.6, 3.6); S.col("desk", -1.4, 1.4, 2.6, 3.6);
    S.box("#263238", -0.35, 0.35, 0.84, 1.3, 3.25, 3.32); S.box("#212121", -0.1, 0.1, 0.84, 0.9, 3.2, 3.4);
    chairs(S, 0, 1.75, 1, "#455a64", -1); chairs(S, 0, 4.0, 1, "#37474f", 1);
    S.group("waiting");
    for (const z of [-2.2, -0.2, 1.4]) chairs(S, -4.9, z, 1, "#2e7d32");
    S.col("wait", -W / 2, -4.3, -3, 2);
    S.box("#cfd8dc", 3.9, 4.6, 0, 1.3, -2.6, -2.0); S.box("#e53935", 4.0, 4.5, 1.3, 1.5, -2.5, -2.1);            // the take-a-number machine
    S.box("#d7ccc8", W / 2 - 0.4, W / 2, 0.8, 2.2, 0.2, 2.4);                                                    // the pamphlet rack
    for (let i = 0; i < 6; i++) S.box(["#43a047", "#fdd835", "#1e88e5"][i % 3], W / 2 - 0.42, W / 2 - 0.38, 0.95 + Math.floor(i / 3) * 0.6, 1.35 + Math.floor(i / 3) * 0.6, 0.4 + (i % 3) * 0.65, 0.85 + (i % 3) * 0.65);
    S.col("rack", W / 2 - 0.5, W / 2, 0.1, 2.5);
    rt.pointLight("broker", "#fff6e8", 5, 11).position.set(0, H - 0.9, 0.5);
    S.bake();
    rt.data.fan = fan(rt, S, 0, -0.5, H - 0.25);
    sign(rt, 4.2, 1.1, 0, 2.7, D / 2 - 0.07, Math.PI, (g, w, h) => { g.fillStyle = "#1b5e20"; g.fillRect(0, 0, w, h); drawLines(g, "NICKEL & DIME", w / 2, h * 0.36, h * 0.3, "#ffd54f"); drawLines(g, "a brokerage for beginners · small steps, small fees", w / 2, h * 0.76, h * 0.13, "#ffffff"); });
    sign(rt, 2.0, 1.1, -W / 2 + 0.08, 2.2, 2.9, Math.PI / 2, (g, w, h) => { g.fillStyle = "#fffde7"; g.fillRect(0, 0, w, h); drawLines(g, "WE DON'T GIVE ADVICE.", w / 2, h * 0.36, h * 0.13, "#b71c1c"); drawLines(g, "WE GIVE PAMPHLETS.", w / 2, h * 0.66, h * 0.13, "#1b5e20"); });
    // the ticker in the window (its letters scroll — the texture slides; the fan turns)
    const B = board();
    rt.data.win = sign(rt, 6, 0.32, 0, 2.95, -D / 2 + 0.12, 0, (g, w, h) => { g.fillStyle = "#0d1110"; g.fillRect(0, 0, w, h); g.font = `700 ${h * 0.7}px "Courier New", monospace`; g.textBaseline = "middle"; let x = 6; for (const r of B.rows) { const s = `${r.sym} ${r.price.toFixed(2)} ${r.chg >= 0 ? "▲" : "▼"}  `; g.fillStyle = r.chg >= 0 ? "#7cff8a" : "#ff6e6e"; g.fillText(s, x, h / 2); x += g.measureText(s).width; } }, false, 1024);
    rt.data.win.mesh.material.map.wrapS = THREE.RepeatWrapping;
    rt.data.number = 41 + Math.floor(Math.random() * 20);
    rt.person("wait1", "npcMan", { x: -4.9, z: -2.2, ry: Math.PI }, { name: "a man holding a pamphlet upside down", pose: { sit: true }, y: 0.02, faceLulu: false, collide: false, colors: { Top: "#8d6e63" } });
    rt.person("wait2", "npcWoman", { x: -4.9, z: -0.2, ry: Math.PI }, { name: "a lady who wants to buy 'the internet'", pose: { sit: true }, y: 0.02, faceLulu: false, collide: false, colors: { Top: "#5c6bc0" } });
    rt.every(10, 16, r2 => { const s = r2.byId[pick(["wait1", "wait2"])]; if (s && !r2.busy) r2.bubble(pick(["Number 52? I'm 61. I'll be here till Pesach.", "My grandson says buy the kumquat.", "What's a dividend? Is it a kind of herring?", "I'm just here for the free mint."]), s.p.obj, 2.4); });
    // the broker's desk: ci/stocks' broker (Mendy Gelbart — his conversation is ctx.stocks.broker.desk(rt, who); we draw him),
    // or a desk another feature put here (addDesk("broker", …)); with neither, the chair is empty and the sign says so
    const C = ctx.stocks, mendy = !!(C && C.on && C.broker && typeof C.broker.desk === "function");
    if (mendy && !(DESKS.broker || []).length) {
        rt.person("broker", "npcMan", { x: 0, z: 4.0, ry: Math.PI }, { name: "Mendy Gelbart (your broker)", pose: { sit: true }, y: 0.02, colors: { Top: "#1b5e20", Bottom: "#263238" } });
        rt.hot({ id: "broker", x: 0, z: 1.6, r: 1.3, who: "broker", label: "💼 Talk to the broker", action: r2 => C.broker.desk(r2, r2.byId.broker) });
    }
    if (!mendy && !(DESKS.broker || []).length) rt.hot({ id: "desk", x: 0, z: 1.6, r: 1.3, label: "💼 Look at the broker's desk", action: r2 => r2.say("", "An empty chair. A sign on the desk: BACK IN 5 MINUTES. The sign looks like it's been back in 5 minutes since Tuesday.", { emoji: "💼", color: "#1b5e20" }) });
    rt.hot({ id: "number", x: 4.25, z: -3.2, r: 1.1, label: "🎫 Take a number", action: r2 => { tone(700, 0.05, "square", 0.04); const n = rt.data.number++; return r2.say("", `You're number ${n}. The screen says NOW SERVING: 38. The man next to you sighs like it's personal.`, { emoji: "🎫", color: "#e53935" }); } });
    const nextP = pool(PAMPHLETS);
    rt.hot({ id: "pamphlets", x: W / 2 - 1.2, z: 1.3, r: 1.2, label: "📄 Take a pamphlet", action: r2 => r2.say("", nextP(), { emoji: "📄", color: "#1b5e20" }) });
    runHooks("broker", rt);
}
defineInterior({
    id: ROOMS.broker, name: NAMES.broker, short: "the brokerage", emoji: "💼", title: "💼 NICKEL & DIME BROKERAGE", tagline: "for beginners · small steps · small fees",
    model: "wallst_brokerkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#f3efe6", ceil: BRK.H - 0.4,
    bounds: { x0: -BRK.W / 2 + 0.35, x1: BRK.W / 2 - 0.35, z0: -BRK.D / 2 + 0.4, z1: BRK.D / 2 - 0.35 },
    cam: { dist: 6.2, height: 3.6, lookY: 0.4 },
    build(rt) { buildBroker(rt); },
    tick(rt, dt) { if (rt.data.fan) rt.data.fan.rotation.y += dt * 2.4; if (rt.data.win) rt.data.win.mesh.material.map.offset.x = ((rt.t || 0) * 0.05) % 1; },
});

// ── 2. CHUTZPAH CAPITAL — the lobby (the receptionist decides) ────────────────────────────────────────────────────────
const FND = { W: 12, D: 10, H: 5 };
kit("wallst_fundkit", FND.D);
const SHAYNA = "Shayna (reception)";
SPOTS.fund = { desk: { x: 0, z: 2.4, ry: Math.PI, hz: -1.4 }, lift: { x: 4.6, z: 4.2 }, sofa: { x: -4.2, z: -1.0 } };
function buildFund(rt) {
    const { W, D, H } = FND, S = shell(rt, { W, D, H, tone: "#33475C", floor: ["#f4f4f2", "#e4e4e0"], wall: "#fafafa", side: "#f0f0ee", front: "#cfd8dc" });
    S.group("desk");
    S.box("#ffffff", -1.8, 1.8, 0, 1.05, 1.8, 2.5); S.box("#212121", -1.9, 1.9, 1.05, 1.1, 1.7, 2.6); S.col("desk", -1.9, 1.9, 1.7, 2.6);
    S.box("#90a4ae", 3.6, 5.6, 0, 3.0, D / 2 - 0.3, D / 2 - 0.05); S.box("#78909c", 4.58, 4.62, 0, 2.7, D / 2 - 0.35, D / 2 - 0.3); S.col("lift", 3.5, 5.7, D / 2 - 0.6, D / 2);
    S.group("sofa");
    S.box("#263238", -5.4, -3.0, 0, 0.45, -1.6, -0.4); S.box("#263238", -5.4, -3.0, 0.45, 1.0, -0.55, -0.4); S.col("sofa", -5.5, -2.9, -1.7, -0.3);
    S.box("#b0bec5", -4.6, -3.8, 0, 0.4, -2.6, -2.0);
    S.cyl("#eceff1", 3.8, -1.6, 0.55, 0.6, 0, 0.8, 16); S.col("plinth", 3.2, 4.4, -2.2, -1.0);
    rt.pointLight("lobby", "#ffffff", 6, 12).position.set(0, H - 1, 0);
    S.bake();
    // the "art" on the plinth: a slow-turning steel loop (a sculpture nobody understands, which is the point)
    { const g = new THREE.Group(); g.position.set(3.8, 1.55, -1.6); const m = S.M("#b0bec5", { metalness: 0.8, roughness: 0.25 });
      const t = new THREE.Mesh(rt.own(new THREE.TorusKnotGeometry(0.42, 0.09, 64, 8, 2, 3)), m); g.add(t); g.name = "Sculpture"; rt.add(g); rt.data.art = g; }
    sign(rt, 4.4, 1.3, 0, 3.3, D / 2 - 0.07, Math.PI, (g, w, h) => { g.fillStyle = "#111"; g.fillRect(0, 0, w, h); drawLines(g, "CHUTZPAH CAPITAL", w / 2, h * 0.42, h * 0.28, "#e0e0e0", { weight: 600 }); drawLines(g, "we'd tell you what we do, but then you'd do it", w / 2, h * 0.78, h * 0.1, "#9e9e9e"); });
    rt.person("shayna", "npcWoman", { x: 0, z: 3.1, ry: Math.PI }, { name: SHAYNA, colors: { Top: "#212121", Bottom: "#212121" } });
    rt.person("waiting", "npcMan", { x: -4.2, z: -1.0, ry: Math.PI }, { name: "a man in a very expensive vest", pose: { sit: true }, y: 0.02, faceLulu: false, collide: false, colors: { Top: "#546e7a", Bottom: "#263238" } });
    rt.every(11, 17, r2 => { const s = r2.byId.waiting; if (s && !r2.busy) r2.bubble(pick(["I've been waiting forty minutes. That's how you know it's a good fund.", "My vest costs more than your car. It's a vest.", "They said 'disruptive'. I said 'sure'."]), s.p.obj, 2.5); });
    rt.hot({ id: "reception", x: 0, z: 1.0, r: 1.4, who: "shayna", label: "🛎️ Talk to Shayna", action: r2 => askShayna(r2) });
    rt.hot({ id: "art", x: 3.8, z: -0.6, r: 1.1, label: "🌀 Look at the sculpture", action: r2 => r2.say("", pick(["A plaque: 'UNTITLED (ALPHA)'. It turns. Nobody knows why. That's what makes it expensive.", "It's either a pretzel or a strategy."]), { emoji: "🌀", color: "#546e7a" }) });
    rt.hot({ id: "lift", x: 4.6, z: 3.6, r: 1.2, label: "🛗 Try the elevator", action: r2 => r2.say("", "The elevator has no button. Just a little camera. It looks at you. You look at it. Shayna clears her throat.", { emoji: "🛗", color: "#546e7a" }) });
    runHooks("fund", rt);
}
/** Up to the floor (the lobby's exit becomes the floor's way in; the floor's exit is the street again). */
function upstairs(rt) {
    const out = rt.opts && rt.opts.exit, from = rt.opts && rt.opts.from, R = ctx.interiors[ROOMS.fundFloor];
    if (!R) return null;
    // (the old room finishes leaving first — its exit puts her back on the street — then the floor opens, a beat later)
    rt.opts.exit = () => { if (typeof out === "function") out(); setTimeout(() => R.enter({ exit: out, from, door: "wallstFund" }), 60); };
    emit("wallst:upstairs", { room: ROOMS.fundFloor });
    return rt.leave();
}
async function askShayna(rt) {
    const o = rt.byId.shayna, S = { emoji: "🛎️", color: "#212121", person: o }, who = whoIs();
    const hi = lineFor({ mayor: ["Madam Mayor. They said you might come. They said it nervously."], ceo: ["Oh! You're… the CEO. Of course. Go right up — they love a CEO."], crook: ["Mm. I've seen your picture. In the Shmooze. Not the good section."], any: ["Welcome to Chutzpah Capital. Do you have an appointment?", "Hi. Who are you here to see? And please don't say 'the money'."] }, who);
    if (who === "ceo") { await rt.say(SHAYNA, hi, S); return upstairs(rt); }
    const i = await rt.choose(SHAYNA, hi, ["📅 I have an appointment", "👀 Just looking", "Not now"], S);
    if (i !== 0) return i === 1 ? rt.say(SHAYNA, "Look all you like. The lobby is free. Everything above the lobby costs two and twenty.", S) : null;
    const g = askGate("fund", rt);
    if (g && g.ok) { await rt.say(SHAYNA, g.line || "Ah — yes, they're expecting you. The elevator knows.", S); return upstairs(rt); }
    tone(240, 0.12, "square", 0.05);
    return rt.say(SHAYNA, (g && g.line) || "I don't see you in the book. Nobody's in the book unless somebody upstairs wants them. Have a mint.", S);
}
defineInterior({
    id: ROOMS.fund, name: NAMES.fund, short: "the fund's lobby", emoji: "🛎️", title: "🛎️ CHUTZPAH CAPITAL", tagline: "a lobby · a receptionist · an elevator with opinions",
    model: "wallst_fundkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#fafafa", ceil: FND.H - 0.4,
    bounds: { x0: -FND.W / 2 + 0.35, x1: FND.W / 2 - 0.35, z0: -FND.D / 2 + 0.4, z1: FND.D / 2 - 0.35 },
    cam: { dist: 6.4, height: 3.8, lookY: 0.4 },
    build(rt) { buildFund(rt); },
    tick(rt, dt) { if (rt.data.art) rt.data.art.rotation.y += dt * 0.5; },
});

// ── 3. CHUTZPAH CAPITAL — the floor (quiet, too many screens; ci/finance stages its work here) ─────────────────────────
const FLR = { W: 16, D: 12, H: 4.2 };
kit("wallst_fundfloorkit", FLR.D);
SPOTS.fundFloor = { desk1: { x: -4, z: 0, ry: Math.PI }, desk2: { x: 0, z: 0, ry: Math.PI }, desk3: { x: 4, z: 0, ry: Math.PI }, corner: { x: 5.6, z: 4.2, ry: Math.PI, hz: -1.4 }, window: { x: -6.5, z: 4.4 } };
function buildFundFloor(rt) {
    const { W, D, H } = FLR, S = shell(rt, { W, D, H, dado: false, tone: "#33475C", floor: ["#2b2f33", "#25292d"], wall: "#cfe3ec", side: "#e8eef1", front: "#cfd8dc", shine: false, strips: false });
    // a wall of glass at the back: the harbour, the bridges, a lot of sky
    sign(rt, W - 0.4, H - 0.4, 0, H / 2, D / 2 - 0.05, Math.PI, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#90caf9"); gr.addColorStop(0.65, "#e3f2fd"); gr.addColorStop(0.66, "#607d8b"); gr.addColorStop(1, "#455a64"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#78909c"; for (let i = 0; i < 14; i++) { const x = i * w / 14, bh = h * (0.12 + ((i * 37) % 10) / 30); g.fillRect(x + 4, h * 0.66 - bh, w / 16, bh); } g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 6; for (let x = 0; x <= w; x += w / 6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }, false);
    S.group("desks");
    rt.data.screens = [];
    for (const x of [-4, 0, 4]) {
        S.box("#eceff1", x - 1.5, x + 1.5, 0.74, 0.78, -0.5, 0.5); S.box("#9e9e9e", x - 1.4, x - 1.35, 0, 0.74, -0.4, 0.4); S.box("#9e9e9e", x + 1.35, x + 1.4, 0, 0.74, -0.4, 0.4);
        S.col("d" + x, x - 1.55, x + 1.55, -0.55, 0.55);
        for (let k = 0; k < 6; k++) { const sx = x - 1.25 + (k % 3) * 1.25, sy = 1.05 + Math.floor(k / 3) * 0.5; S.box("#111", sx - 0.32, sx + 0.32, sy - 0.2, sy + 0.2, 0.3, 0.36); S.box(["#7cff8a", "#ff6e6e", "#ffcc66", "#4fc3f7"][(k + x) & 3], sx - 0.29, sx + 0.29, sy - 0.17, sy + 0.17, 0.29, 0.3); }
        chairs(S, x, -0.95, 1, "#212121", -1);
    }
    S.group("corner");
    S.box("#4e342e", 4.6, 6.8, 0, 0.78, 3.6, 4.6); S.col("corner", 4.5, 6.9, 3.5, 4.7);
    S.box("#263238", 3.0, 7.6, 0.6, 2.9, D / 2 - 0.25, D / 2 - 0.18);
    rt.pointLight("floor", "#e3f2fd", 5, 14).position.set(0, H - 0.8, 0);
    S.bake();
    // the big screen over the corner office: the board (C's prices — the same rows as the exchange)
    const B = board();
    rt.data.wall = sign(rt, 4.4, 2.1, 5.3, 1.75, D / 2 - 0.3, Math.PI, (g, w, h) => { g.fillStyle = "#0d1110"; g.fillRect(0, 0, w, h); g.textBaseline = "middle"; B.rows.slice(0, 7).forEach((r, i) => { const y = h * (0.1 + i * 0.13); g.font = `700 ${h * 0.09}px "Courier New", monospace`; g.textAlign = "left"; g.fillStyle = "#ffcc66"; g.fillText(r.sym, w * 0.05, y); g.textAlign = "right"; g.fillStyle = r.chg >= 0 ? "#7cff8a" : "#ff6e6e"; g.fillText(r.price.toFixed(2), w * 0.95, y); }); }, false);
    // a desk toy that never stops (the clacking balls): the moving thing
    { const g = new THREE.Group(); g.position.set(5.7, 0.78, 3.9); const ball = rt.own(new THREE.SphereGeometry(0.045, 10, 8)), m = S.M("#cfd8dc", { metalness: 0.9, roughness: 0.2 });
      rt.data.balls = []; for (let k = 0; k < 5; k++) { const p = new THREE.Group(); p.position.set(-0.18 + k * 0.09, 0.32, 0); const b = new THREE.Mesh(ball, m); b.position.y = -0.24; p.add(b); g.add(p); rt.data.balls.push(p); }
      g.name = "Clacker"; rt.add(g); }
    rt.person("quant1", "npcMan", { x: -4, z: -0.95, ry: 0 }, { name: "a quant who hasn't blinked since Tuesday", pose: { sit: true }, y: 0.02, faceLulu: false, collide: false, colors: { Top: "#eceff1", Bottom: "#263238" } });
    rt.person("quant2", "npcWoman", { x: 4, z: -0.95, ry: 0 }, { name: "an analyst with three phones", pose: { sit: true }, y: 0.02, faceLulu: false, collide: false, colors: { Top: "#37474f", Bottom: "#212121" } });
    rt.every(12, 18, r2 => { const s = r2.byId[pick(["quant1", "quant2"])]; if (s && !r2.busy) r2.bubble(pick(["*whispers* the algorithm says… lunch.", "Shh. The market can hear you.", "Nobody here shouts. Shouting is for the exchange. We PLOT.", "If Feldstein gets the contract, I get a boat."]), s.p.obj, 2.4); });
    rt.hot({ id: "screens", x: 0, z: -1.6, r: 1.2, label: "🖥️ Look at the screens", action: r2 => r2.say("", "Eighteen screens. Seventeen show numbers. One shows a cat. Nobody will say whose cat.", { emoji: "🖥️", color: "#37474f" }) });
    rt.hot({ id: "window", x: -6.2, z: 4.4, r: 1.3, label: "🌉 Look out the window", action: r2 => r2.say("", "The whole harbor. From up here every car on the bridge looks like a rounding error.", { emoji: "🌉", color: "#1e88e5" }) });
    runHooks("fundFloor", rt);
}
defineInterior({
    id: ROOMS.fundFloor, name: NAMES.fundFloor, short: "the fund's floor", emoji: "🖥️", title: "🖥️ CHUTZPAH CAPITAL · THE FLOOR", tagline: "quiet · glass · too many screens",
    model: "wallst_fundfloorkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#e3f2fd", ceil: FLR.H - 0.4,
    bounds: { x0: -FLR.W / 2 + 0.35, x1: FLR.W / 2 - 0.35, z0: -FLR.D / 2 + 0.4, z1: FLR.D / 2 - 0.35 },
    cam: { dist: 6.4, height: 3.7, lookY: 0.4 },
    build(rt) { buildFundFloor(rt); },
    tick(rt, dt) { const t = rt.t || 0, s = Math.sin(t * 5), B = rt.data.balls; if (B) { B[0].rotation.z = s < 0 ? s * 0.5 : 0; B[4].rotation.z = s > 0 ? s * 0.5 : 0; } },
});

// ── 4. THE FAIRNESS COMMISSION (the regulator) ─────────────────────────────────────────────────────────────────────────
const REG = { W: 11, D: 9, H: 3.6 };
kit("wallst_regkit", REG.D);
const CLERK = "Mr. Gornisht (the window)";
SPOTS.regulator = { counter: { x: 0, z: 2.6, ry: Math.PI, hz: -1.2 }, files: { x: -4.6, z: 2.0 }, bench: { x: 3.8, z: -1.6 } };
function buildRegulator(rt) {
    const { W, D, H } = REG, S = shell(rt, { W, D, H, tone: "#5F6B52", floor: ["#cfc8b8", "#bdb5a3"], wall: "#e6e2d6", side: "#dcd7c9", front: "#bdb5a3", shine: false });
    S.group("counter");
    S.box("#9e9e8e", -3, 3, 0, 1.1, 2.0, 2.4); S.box("#7a7a6c", -3.1, 3.1, 1.1, 1.16, 1.95, 2.45); S.col("counter", -3.1, 3.1, 1.9, D / 2);
    const glass = rt.own(new THREE.MeshStandardMaterial({ color: "#d7eef7", transparent: true, opacity: 0.25, depthWrite: false, roughness: 0.1 }));
    S.box(glass, -3, 3, 1.16, 2.3, 2.18, 2.22, true);
    S.group("files");
    for (let i = 0; i < 6; i++) { const x = -W / 2 + 0.5 + i * 0.62; S.box("#8d8d7d", x, x + 0.55, 0, 2.2, D / 2 - 0.7, D / 2 - 0.05); for (let k = 0; k < 4; k++) S.box("#6f6f60", x + 0.18, x + 0.37, 0.3 + k * 0.5, 0.36 + k * 0.5, D / 2 - 0.73, D / 2 - 0.7); }
    S.group("bench");
    S.box("#6d4c41", 2.8, 4.8, 0.42, 0.5, -2.0, -1.4); S.box("#5d4037", 2.9, 3.0, 0, 0.42, -1.9, -1.5); S.box("#5d4037", 4.6, 4.7, 0, 0.42, -1.9, -1.5); S.col("bench", 2.7, 4.9, -2.1, -1.3);
    S.box("#90caf9", -4.9, -4.5, 0, 1.2, -2.4, -2.0); S.col("cooler", -5, -4.4, -2.5, -1.9);                   // the water cooler
    rt.pointLight("reg", "#f1f8e9", 4, 10).position.set(0, H - 0.6, 0);
    S.bake();
    rt.data.fan = fan(rt, S, 0, -1.0, H - 0.2);
    sign(rt, 2.4, 1.6, W / 2 - 0.07, 1.8, 0.4, -Math.PI / 2, (g, w, h) => { g.fillStyle = "#fff8e1"; g.fillRect(0, 0, w, h); drawLines(g, "SEE SOMETHING\nFISHY?", w / 2, h * 0.3, h * 0.13, "#b71c1c"); drawLines(g, "TELL US.\n1-800-NU-SHOYN", w / 2, h * 0.72, h * 0.11, "#1a237e"); });
    sign(rt, 4.0, 0.8, 0, 2.9, D / 2 - 0.07, Math.PI, (g, w, h) => { g.fillStyle = "#37474f"; g.fillRect(0, 0, w, h); drawLines(g, "THE FAIRNESS COMMISSION", w / 2, h * 0.38, h * 0.26, "#eceff1"); drawLines(g, "window 1 of 1 · please take a seat · take two", w / 2, h * 0.76, h * 0.14, "#b0bec5"); });
    rt.person("clerk", "npcMan", { x: 0, z: 3.0, ry: Math.PI }, { name: CLERK, colors: { Top: "#9e9e8e", Bottom: "#5d5d50", Hair: "#9e9e9e" } });
    rt.person("bench1", "npcWoman", { x: 3.6, z: -1.7, ry: 0 }, { name: "a woman with a very thick folder", pose: { sit: true }, y: 0.02, faceLulu: false, collide: false, colors: { Top: "#5E8C7A" } });
    rt.every(12, 20, r2 => { const s = r2.byId.bench1; if (s && !r2.busy) r2.bubble(pick(["I filed in the spring. Which spring, they didn't say.", "Form 7-B. Then 7-C. There's always a C.", "The cooler bubbled. That's the most that's happened today."]), s.p.obj, 2.5); });
    rt.hot({ id: "window", x: 0, z: 1.4, r: 1.3, who: "clerk", label: "🪟 Ask at the window", action: r2 => askClerk(r2) });
    rt.hot({ id: "poster", x: W / 2 - 1.2, z: 0.4, r: 1.1, label: "📞 Read the hotline poster", action: r2 => r2.say("", L.regulatorPoster + " — underneath, in pen: 'they do pick up. eventually.'", { emoji: "📞", color: "#b71c1c" }) });
    rt.hot({ id: "files", x: -3.6, z: 3.4, r: 1.2, label: "🗄️ Look at the filing wall", action: r2 => r2.say(CLERK, "Those are the files. Don't touch the files. I don't touch the files. NOBODY touches the files.", { emoji: "🗄️", color: "#6f6f60", person: r2.byId.clerk }) });
    runHooks("regulator", rt);
}
/** More business at Mr. Gornisht's window (features/secretary/doors.js — the Commission's secretary): fns(rt) → [{ label,
 *  run(rt, S) → true = stay }] — joins his one menu (golden rule 13). */
export const CLERK_ROWS = [];
async function askClerk(rt) {
    const o = rt.byId.clerk, S = { emoji: "🪟", color: "#6f6f60", person: o };
    const extra = [];
    for (const f of CLERK_ROWS) { try { for (const r of f(rt) || []) extra.push(r); } catch (e) { console.error("[wallst] clerk row", e); } }
    const hi = lineFor({ mayor: ["The mayor. At my window. I'll need you to fill out form 1. It's a long form. It's for mayors."], ceo: ["A CEO. We have a whole drawer about CEOs. Don't look at the drawer."], crook: ["You. I have a file. I have a file for EVERYBODY, but yours is thicker."], any: ["Next. … Oh, it's you. You're next. There's nobody else. Next."] });
    const i = await rt.choose(CLERK, hi, ["📝 What do you do here?", "🐟 I saw something fishy"].concat(extra.map(r => r.label), ["Not now"]), S);
    if (i >= 2 && i < 2 + extra.length) { const stay = await extra[i - 2].run(rt, S); return stay && !rt.disposed ? askClerk(rt) : null; }
    if (i === 0) return rt.say(CLERK, "We make sure the market is fair. Fairly fair. We have a form for unfair. It's form 12. We're out of form 12.", S);
    if (i === 1) return rt.say(CLERK, "Fishy. Write it down. Not here — at home. Then bring it back. Then wait. We'll call you. We will. Probably.", S);
    return null;
}
defineInterior({
    id: ROOMS.regulator, name: NAMES.regulator, short: "the Fairness Commission", emoji: "🪟", title: "🪟 THE FAIRNESS COMMISSION", tagline: "one window · many forms · no hurry",
    model: "wallst_regkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#e6e2d6", ceil: REG.H - 0.4,
    bounds: { x0: -REG.W / 2 + 0.35, x1: REG.W / 2 - 0.35, z0: -REG.D / 2 + 0.4, z1: REG.D / 2 - 0.35 },
    cam: { dist: 6.2, height: 3.4, lookY: 0.4 },
    build(rt) { buildRegulator(rt); },
    tick(rt, dt) { if (rt.data.fan) rt.data.fan.rotation.y += dt * 1.6; },
});

// ── 5. THE FIRST MINIVAN TOWER (the town bank's head office: features/bank's one bank) ─────────────────────────────────
const BNK = { W: 16, D: 12, H: 7 };
kit("wallst_bankkit", BNK.D);
const CONCIERGE = "Mr. Pinchas (the concierge)";
SPOTS.bank = { desk: { x: 0, z: 3.2, ry: Math.PI, hz: -1.4 }, lift: { x: 6, z: 4.8 }, door: { x: 0, z: -BNK.D / 2 + 0.6 } };
function buildBank(rt) {
    const { W, D, H } = BNK, S = shell(rt, { W, D, H, tone: "#6B4630", floor: ["#efe9df", "#d9cfbf"], wall: "#f2ede4", side: "#ebe4d8", front: "#c8bca6", frontGlass: true });
    S.group("marble");
    for (const x of [-5, -2, 2, 5]) { S.cyl("#e8e2d6", x, 1.5, 0.45, 0.5, 0, H - 0.6, 16); S.col("c" + x, x - 0.5, x + 0.5, 1.0, 2.0); }
    S.box("#3e2723", -2.4, 2.4, 0, 1.1, 3.0, 3.7); S.box("#c9a227", -2.5, 2.5, 1.1, 1.16, 2.9, 3.8); S.col("desk", -2.5, 2.5, 2.9, 3.8);
    S.box("#b0a28a", 5.0, 7.4, 0, 3.2, D / 2 - 0.3, D / 2 - 0.05); S.box("#c9a227", 6.18, 6.22, 0, 2.9, D / 2 - 0.35, D / 2 - 0.3); S.col("lift", 4.9, 7.5, D / 2 - 0.6, D / 2);
    rt.pointLight("hall", "#fff3da", 7, 16).position.set(0, H - 1.5, 0);
    S.bake();
    // the revolving door at the front (it turns all day: people come and go with their money)
    { const g = new THREE.Group(); g.position.set(-4, 0, -D / 2 + 0.9); const m = rt.own(new THREE.MeshStandardMaterial({ color: "#d7eef7", transparent: true, opacity: 0.3, depthWrite: false, roughness: 0.1 })), f = S.M("#c9a227", { metalness: 0.7, roughness: 0.3 });
      for (let k = 0; k < 4; k++) { const p = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.75, 2.2, 0.04)), m); p.position.set(Math.cos(k * Math.PI / 2) * 0.4, 1.1, Math.sin(k * Math.PI / 2) * 0.4); p.rotation.y = -k * Math.PI / 2; g.add(p); }
      const post = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.05, 0.05, 2.3, 8)), f); post.position.y = 1.15; g.add(post);
      g.name = "RevolvingDoor"; rt.add(g); rt.data.rev = g; S.col("rev", -4.9, -3.1, -D / 2, -D / 2 + 1.8); }
    sign(rt, 5.2, 1.4, 0, 4.4, D / 2 - 0.07, Math.PI, (g, w, h) => { g.fillStyle = "#2e3b2f"; g.fillRect(0, 0, w, h); drawLines(g, "THE FIRST MINIVAN TOWER", w / 2, h * 0.4, h * 0.24, "#e6c766"); drawLines(g, "head office · the same bank as your branch, just taller", w / 2, h * 0.78, h * 0.1, "#eeeeee"); });
    sign(rt, 2.0, 0.4, 6.2, 3.5, D / 2 - 0.32, Math.PI, (g, w, h) => { g.fillStyle = "#2e3b2f"; g.fillRect(0, 0, w, h); drawLines(g, "PRIVATE BANKING · BY APPOINTMENT", w / 2, h / 2, h * 0.36, "#e6c766"); });
    rt.person("concierge", "npcMan", { x: 0, z: 4.1, ry: Math.PI }, { name: CONCIERGE, colors: { Top: "#2e3b2f", Bottom: "#212121" } });
    rt.person("guard", "npcMan", { x: -6.4, z: -3.6, ry: Math.PI / 4 }, { name: "the lobby guard", colors: { Top: "#37474f", Bottom: "#263238" } });
    rt.every(12, 20, r2 => { const s = r2.byId.guard; if (s && !r2.busy) r2.bubble(pick(["Revolving door. One at a time. ONE.", "No skateboards in the lobby. That means you, sir. Yes, at your age.", "I've guarded this lobby twenty years. Nobody's ever stolen the lobby."]), s.p.obj, 2.4); });
    rt.hot({ id: "concierge", x: 0, z: 2.1, r: 1.4, who: "concierge", label: "🏦 Talk to the concierge", action: r2 => askConcierge(r2) });
    rt.hot({ id: "lift", x: 6.2, z: 4.6, r: 1.2, label: "🛗 Ask about private banking", action: r2 => r2.say(CONCIERGE, "Private banking is by appointment, and the appointment is by private banking. It's a circle. A very exclusive circle.", { emoji: "🛗", color: "#2e3b2f", person: r2.byId.concierge }) });
    runHooks("bank", rt);
}
async function askConcierge(rt) {
    const o = rt.byId.concierge, S = { emoji: "🏦", color: "#2e3b2f", person: o }, B = ctx.bank;
    const hi = lineFor({ mayor: ["Madam Mayor. The town's account is upstairs. Your account is… also upstairs. Everything's upstairs."], ceo: ["Welcome back. Well — welcome. The big accounts get a mint. Here's a mint."], crook: ["The vault is NOT on this floor. I'm just saying. For no reason."], any: ["Welcome to the First Minivan Tower. How may I direct your money?"] });
    const i = await rt.choose(CONCIERGE, hi, ["💳 My account", "🏧 Open an account", "Not now"], S);
    if (i === 0) {
        if (B && B.open) return rt.say(CONCIERGE, `One moment… Yes. ${Math.round(B.balance)} coins, safe and sound, at your branch in town. Same bank, just a shorter building.`, S);
        return rt.say(CONCIERGE, "I don't see an account. The teller at your branch in town opens them — we just count them up here.", S);
    }
    if (i === 1) return rt.say(CONCIERGE, B && B.open ? "You already have one! One's plenty. Two is how people lose track." : "The teller at your branch in town does that. Up here we only do the counting and the carpets.", S);
    return null;
}
defineInterior({
    id: ROOMS.bank, name: NAMES.bank, short: "the bank tower", emoji: "🏦", title: "🏦 THE FIRST MINIVAN TOWER", tagline: "marble · a revolving door · the same bank, taller",
    model: "wallst_bankkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#f2ede4", ceil: 5.6,
    bounds: { x0: -BNK.W / 2 + 0.35, x1: BNK.W / 2 - 0.35, z0: -BNK.D / 2 + 0.4, z1: BNK.D / 2 - 0.35 },
    cam: { dist: 6.6, height: 4.0, lookY: 0.5 },
    build(rt) { buildBank(rt); },
    tick(rt, dt) { if (rt.data.rev) rt.data.rev.rotation.y += dt * 0.7; },
});
export const roomsDebug = { BRK, FND, FLR, REG, BNK, upstairs };
