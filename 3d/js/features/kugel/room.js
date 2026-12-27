// features/kugel/room.js — 🥧 INSIDE TUNKEL'S. By day: a table, a man who hums, the best kugel of her life, a customer who can't pay, a little paper. After closing the same room with
// the chairs up, and behind the swinging doors the kitchen: she may move while he hums. (The set: set.js · downstairs: cellar.js)
import * as THREE from "three";
import { ctx, on, registerState, setState } from "../../core/ctx.js";
import { models } from "../../models.js";
import * as H from "../../hud.js";
import { rumble } from "../../input.js";
import { defineInterior, sliced } from "../interiors/engine.js";
import { tone, noise } from "../interiors/fx.js";
import { Film } from "../interiors/filmcam.js";
import { Bag, board } from "../works/parts.js";
import { put } from "../bunker/walls.js";
import * as Set_ from "./set.js";
import { ROOM, CELLAR, TUNKEL, CREW, T, HER, PRICE, crewById } from "./data.js";
import { S, R, night, live, pick, fmt, fill, spend, did, seen, wallet, saveSoon } from "./state.js";

const { TABLES, HERS, HERSH, POT, ISLAND, GRIND, FREEZER, RECIPE, DOWN, DOOR, ZW, Z0, Z1, W, KW } = Set_, P2 = Math.PI / 2;
export const CUR = { dark: false };
models.kugel_roomkit = (() => { const g = new THREE.Group(); g.name = "KugelRoomKit"; for (const [n, z] of [["Spot_door", Z1 - 0.45], ["Spot_lulu", Z1 - 1.25]]) { const o = new THREE.Object3D(); o.name = n; o.position.set(0, 0, z); o.rotation.y = Math.PI; g.add(o); } return g; })();

// ── him ──
/** His tune: his own, eleven notes, never finished. */
const TUNE = [220, 262, 247, 220, 196, 220, 294, 262, 247, 196, 165], BEAT = 0.42;
function hum(rt, dt, vol) { const X = rt.data; X.humT = (X.humT || 0) - dt; if (X.humT > 0) return; const i = X.humI = ((X.humI == null ? -1 : X.humI) + 1) % TUNE.length; X.humT = BEAT * (i === 6 || i === 10 ? 2 : 1); tone(TUNE[i], X.humT * 1.15, "sine", 0.075 * vol, TUNE[i] * 0.985); tone(TUNE[i] / 2, X.humT * 1.1, "triangle", 0.03 * vol, 0); X.note = 1; }
const opts = p => ({ emoji: TUNKEL.emoji, color: TUNKEL.color, person: p });
const tell = (rt, t) => rt.say(TUNKEL.name, t, opts(rt.byId.tunkel)), ask = (rt, q, a) => rt.choose(TUNKEL.name, q, a, opts(rt.byId.tunkel));
/** Somebody walks a path: [[x, z], …] → a promise. speed in m/s. */
export function walk(rt, rec, path, speed = 1.35) {
    return new Promise(res => { const P = path.slice(), was = rec.post; rec.pose = Object.assign({}, rec.pose, { sit: false }); rec.faceLulu = false; rec.collide = false;
        rec.post = (p, dt) => { const o = p.obj.position, g = P[0]; if (!g) return; const dx = g[0] - o.x, dz = g[1] - o.z, d = Math.hypot(dx, dz), s = Math.min(d, dt * speed); if (d > 1e-4) { o.x += dx / d * s; o.z += dz / d * s; p.obj.rotation.y = turn(p.obj.rotation.y, Math.atan2(dx, dz), dt * 9); } if (d - s < 0.05) { P.shift(); if (!P.length) { rec.pose = Object.assign({}, rec.pose, { walk: 0 }); rec.post = was; res(); return; } } rec.pose = Object.assign({}, rec.pose, { walk: speed }); }; });
}
const turn = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * Math.min(1, k); };
const swing = (rt, v = 1) => { rt.data.swingV += 3.2 * v; tone(130, 0.2, "triangle", 0.06, 105); noise(0.16, 0.05, 420); };
/** The thing she eats, redrawn as it goes. */
function plate(rt, q, eaten) { const X = rt.data; if (X.plate) { X.plate.removeFromParent(); } const b = new Bag(); Set_.kugel(b, 0, 0, 0, eaten); X.plate = put(rt, b, "KugelPlate", "other"); X.plate.position.set(q.x, 0.785, q.z + 0.3); }

function* build(rt) {
    if (ctx.G) ctx.G.hint = null; rt.cols.length = 0; const X = rt.data, dark = X.dark = CUR.dark; yield* Set_.build(rt, dark);
    X.film = new Film(rt, { ceil: 2.95, pad: 0.1 });
    if (dark) after(rt); else day(rt);
}

// ── BY DAY ───────────────────────────────────────────────────────────────
function day(rt) {
    const X = rt.data, end = S.end, tk = rt.person("tunkel", TUNKEL.key, { x: -1.0, z: ZW + 1.55, ry: 0.2 }, { name: TUNKEL.name, colors: TUNKEL.look, collide: true });
    apron(rt, tk);
    X.day = 1; const h = TABLES[HERSH];
    // who sits here: before anybody knows, one man with a bill coming; afterwards, people who are going home later
    const guest = (id, c, q, s, name) => rt.person(id, c.key, { x: q.x, z: q.z + s * 0.72, ry: s > 0 ? Math.PI : 0 }, { name, colors: c.look, pose: { sit: true }, collide: false, faceLulu: false });
    if (!end || end === "quiet") { if (!S.saw) { const c = Object.assign({}, crewById("hersh"), { look: Object.assign({}, crewById("hersh").look, { Top: "#B0713A", Shirt: "#B0713A" }) }); X.hersh = guest("hersh", c, h, -1, "Mr. Hersh"); const b = new Bag(); Set_.kugel(b, h.x, 0.785, h.z - 0.28, 0.75); Set_.kugel(b, h.x + 0.3, 0.785, h.z + 0.05, 1); put(rt, b, "KugelHersh", "other"); } }
    else { const vis = [["g1", { key: "npcWoman", look: { Top: "#26808A", Bottom: "#2F3A46", Hair: "#5A3A28" } }, TABLES[1], 1], ["g2", { key: "npcMan", look: { Top: "#6A7FA8", Bottom: "#33363F", Hair: "#3E2D22" } }, TABLES[1], -1], ["g3", crewById(end === "told" ? "vogel" : "pinkas"), TABLES[2], -1]]; const b = new Bag(); for (const [id, c, q, s] of vis) { guest(id, Object.assign({}, c, { look: Object.assign({}, c.look, { Top: c.look.Top === "#EFEAE0" ? "#7A8F5A" : c.look.Top }) }), q, s, c.name || "A customer"); Set_.kugel(b, q.x + (s > 0 ? 0.12 : -0.1), 0.785, q.z + s * 0.3, 0.4); } put(rt, b, "KugelGuests", "other"); }
    const q = TABLES[HERS]; rt.hot({ id: "kg_sit", x: q.x + 0.75, z: q.z + 0.9, r: 1.25, label: () => (S.end === "quiet" ? "🥧 Sit at your table. For life" : "🥧 Sit down"), action: () => dinner(rt) });
    rt.hot({ id: "kg_tunkel", x: -1.0, z: ZW + 1.55, r: 1.6, who: "tunkel", track: true, label: "💬 Mr. Tunkel", action: () => talk(rt) });
    rt.hot({ id: "kg_doors", x: DOOR.x, z: ZW + 0.8, r: 0.95, label: "🚪 Look into the kitchen", action: () => kitchenDoor(rt) });
    rt.hot({ id: "kg_umb", x: W - 1.05, z: -2.2, r: 1.1, label: "🌂 Look at the umbrellas", action: () => { rt.lulu.act("reach"); noise(0.1, 0.05, 1900); rt.bubble(S.end && S.end !== "quiet" ? HER.standAfter : HER.stand[seen("umbrellas") % HER.stand.length], rt.lulu.obj, 3.2); } });
    if (S.down) { rt.hot({ id: "kg_down", x: DOOR.x + 1.6, z: ZW + 0.95, r: 0.9, label: "🧽 Down to the basement", action: () => down(rt) }); }
    rt.every(7, 13, r => { if (!r.busy && !r.mode && !ctx.dialogOpen) r.bubble(pick(end === "told" || end === "own" ? T[end] : T.hi), r.byId.tunkel.p.obj, 3.2); }, { first: 2.4 });
}
/** His apron: white, and a key on a string. */
function apron(rt, rec) { const b = new Bag(); b.box(0.4, 0.62, 0.03, "#F4EFE2", 0, 0.86, 0.165); b.box(0.44, 0.05, 0.36, "#F4EFE2", 0, 1.12, 0); b.box(0.1, 0.05, 0.02, "#C98A2E", 0.08, 0.8, 0.185); const g = put(rt, b, "Apron", "other", false); g.removeFromParent(); rec.p.obj.add(g); rt.data.apron = g; if (!S.key || rt.data.dark) { const k = new Bag(); k.cyl(0.008, 0.008, 0.18, "#D9CDB4", 0.16, 0.92, -0.2, {}, 5); k.torus(0.03, 0.009, "#F2C14E", 0.16, 0.81, -0.2, {}, Math.PI * 2, 12); k.box(0.015, 0.1, 0.012, "#F2C14E", 0.16, 0.73, -0.2); k.box(0.035, 0.015, 0.012, "#F2C14E", 0.175, 0.69, -0.2); const o = put(rt, k, "Key", "other", false); o.removeFromParent(); rec.p.obj.add(o); rt.data.key = o; } }

async function kitchenDoor(rt) {
    if (S.end === "own" || S.end === "told") { swing(rt); rt.lulu.act("open"); await rt.wait(0.5); return rt.bubble(S.end === "own" ? "My kitchen. It smells like my kitchen should." : "Pots. Potatoes. A mop. I was scared of a MOP.", rt.lulu.obj, 3); }
    const t = rt.byId.tunkel; swing(rt, 0.4); rt.lulu.act("open"); const from = t.p.obj.position; await walk(rt, t, [[from.x + 0.6, ZW + 1.6], [DOOR.x - 0.55, ZW + 1.25]], 2.6); t.faceLulu = true; if (rt.disposed) return; await tell(rt, T.kitchen[S.ate ? 1 : 0]); await walk(rt, t, [[-1.0, ZW + 1.55]], 1.4); t.faceLulu = true;
}

/** 🍽️ The whole dinner: she sits, he brings it, she eats it with her own fork, somebody can't pay, and then the little paper. */
export async function dinner(rt) {
    const X = rt.data, q = TABLES[HERS], o = rt.lulu.obj, t = rt.byId.tunkel, sx = q.x, sz = q.z + 0.78; let bites = 0, taken = !S.saw && X.hersh ? 0 : 2; rt.lock = true;
    try {
        await rt.walkTo(q.x + 0.75, sz + 0.05, 2); if (rt.disposed) return; const upd = rt.updateLulu; rt.updateLulu = function (dt) { o.position.set(sx, 0, sz); o.rotation.y = Math.PI; this.vel.set(0, 0, 0); this.lulu.update(dt, Object.assign({ sit: true }, X.eatPose || {})); }; void upd;
        X.film.shot((r, tall) => (tall ? { eye: [q.x + 0.5, 1.6, q.z - 1.45], look: [q.x + 0.22, 0.98, q.z + 0.5], fov: 62 } : { eye: [q.x + 0.35, 1.5, q.z - 1.3], look: [q.x + 0.18, 1.0, q.z + 0.5], fov: 50 }));
        await walk(rt, t, [[0.1, -1.6], [q.x + 1.05, q.z + 0.1]], 1.9); if (rt.disposed) return; t.p.obj.rotation.y = -P2; t.p.act("place"); await rt.wait(0.35); plate(rt, q, 0); tone(1400, 0.05, "triangle", 0.05, 1200);
        await tell(rt, S.end === "quiet" ? T.quiet[0] : pick(T.serve)); if (rt.disposed) return; walk(rt, t, [[0.2, -1.4], [-1.0, ZW + 1.55]], 1.5); if (!S.ate) rt.bubble(HER.first, o, 2.4);
        const N = 5; for (; bites < N;) {
            await rt.runMode({ tap: true, up: "PUT THE FORK DOWN", prompt: () => ["Try it", "Another bite", "One more", "Just the corner", "Lick the plate"][bites], update(r, dt, P) { this.t = (this.t || 0) + dt; if (P.back) { bites = 99; return true; } if ((P.interact || P.confirm) && this.t > 0.3) return true; return false; } });
            if (rt.disposed) return; if (bites >= 99) break;
            rt.lulu.act("eat"); await rt.wait(0.5); if (rt.disposed) return; bites++; plate(rt, q, bites / N); tone(520 + bites * 40, 0.05, "triangle", 0.05, 380); noise(0.07, 0.05, 1600); rt.bubble(HER.bite[Math.min(bites, HER.bite.length) - 1], o, 1.7); await rt.wait(0.65);
            if (bites === 2 && taken === 0) { taken = 1; await gone(rt); if (rt.disposed) return; X.film.shot((r, tall) => (tall ? { eye: [q.x + 0.5, 1.6, q.z - 1.45], look: [q.x + 0.22, 0.98, q.z + 0.5], fov: 62 } : { eye: [q.x + 0.35, 1.5, q.z - 1.3], look: [q.x + 0.18, 1.0, q.z + 0.5], fov: 50 })); }
        }
        if (bites !== 99) { S.ate++; try { if (ctx.perks && ctx.perks.once("meal")) ctx.perks.give("fed", { from: "Tunkel's kugel" }); } catch (e) { /* no perks */ } did("ate", { n: S.ate }); }
        const where = await paper(rt, t, q); if (rt.disposed) return; if (where === "down") return down(rt, true);
    } finally { if (!rt.disposed) { delete rt.updateLulu; o.position.set(q.x + 0.8, 0, sz + 0.1); X.film.cut(); if (X.plate) { X.plate.removeFromParent(); X.plate = null; } rt.lock = false; } }
}
/** Two tables over: a man, a paper, an arm round a shoulder, two doors that swing. */
export async function gone(rt) {
    const X = rt.data, h = X.hersh, t = rt.byId.tunkel, q = TABLES[HERSH]; if (!h) return; const hO = { emoji: "🧥", color: "#B0713A", person: h };
    X.film.shot((r, tall) => (tall ? { eye: [-0.1, 1.55, 1.35], look: [q.x + 0.35, 1.05, q.z - 0.3], fov: 60 } : { eye: [0.2, 1.45, 1.0], look: [q.x + 0.4, 1.05, q.z - 0.3], fov: 44 }), { rate: 2.4 });
    await walk(rt, t, [[q.x + 0.95, q.z - 0.62]], 1.6); if (rt.disposed) return; t.p.obj.rotation.y = -P2; await tell(rt, T.hersh[0]); if (rt.disposed) return; h.p.act("pocket"); await rt.say("Mr. Hersh", T.hersh[1], hO); if (rt.disposed) return; h.pose = {}; h.p.act("pocket"); await tell(rt, T.hersh[2]); if (rt.disposed) return; t.p.act("pat"); await rt.say("Mr. Hersh", T.hersh[3], hO); if (rt.disposed) return; await tell(rt, T.hersh[4]); if (rt.disposed) return;
    X.film.shot((r, tall) => (tall ? { eye: [-0.55, 1.5, 0.9], look: [DOOR.x - 0.1, 1.15, ZW], fov: 58 } : { eye: [-0.9, 1.4, 0.6], look: [DOOR.x - 0.15, 1.2, ZW], fov: 40 }), { rate: 1.8 });
    walk(rt, h, [[q.x + 0.75, q.z - 0.85], [DOOR.x - 0.3, ZW + 0.9], [DOOR.x - 0.25, ZW - 0.9]], 1.15); await walk(rt, t, [[q.x + 1.25, q.z - 0.4], [DOOR.x + 0.25, ZW + 1.0], [DOOR.x + 0.25, ZW - 0.9]], 1.15); if (rt.disposed) return; h.p.obj.visible = t.p.obj.visible = false; swing(rt, 1.4); S.saw = 1; saveSoon();
    X.dim = 1; await rt.wait(1.3); if (rt.disposed) return; for (let i = 0; i < 9; i++) rt.wait(i * 0.17).then(() => { if (!rt.disposed) noise(0.15, 0.09 + (i % 3) * 0.02, 240 + (i % 2) * 90); }); rt.bubble(HER.doors, rt.lulu.obj, 2.6); await rt.wait(2.6); if (rt.disposed) return; tone(70, 0.3, "sine", 0.16, 40); rumble(0.3, 0.2, 180); await rt.wait(0.9); if (rt.disposed) return;
    X.humNow = 2.6; await rt.wait(1.4); if (rt.disposed) return; t.p.obj.visible = true; swing(rt); await walk(rt, t, [[DOOR.x, ZW + 0.8], [-0.2, ZW + 1.7]], 1.2); if (rt.disposed) return; t.p.act("wipe"); X.dim = 0; rt.bubble(T.back[0], t.p.obj, 2.4, { hold: true }); rt.people = rt.people.filter(p => p !== h); h.p.obj.removeFromParent(); X.hersh = null; did("saw", {}); await rt.wait(1.7); if (!rt.disposed) rt.bubble(HER.noneOut, rt.lulu.obj, 2.2);
}
/** The little paper. → "down" when she can't (or won't) pay it. */
async function paper(rt, t, q) {
    const X = rt.data, n = R.dinner(S); await walk(rt, t, [[q.x + 1.15, q.z - 0.2], [q.x + 1.2, q.z + 0.8]], 1.9); if (rt.disposed) return ""; t.p.obj.rotation.y = -P2 - 0.35; if (!n) { await tell(rt, T.quiet[1]); return ""; }
    if (S.end) { const ok = spend(n); await tell(rt, ok ? T.own[0] && pick(T[S.end]) : T.poor); if (ok) S.paid++; saveSoon(); return ""; }
    const b = board(0.54, 0.8, 420, (g, w, h) => Set_.billPic(g, w, h, n)); b.name = "KugelBill"; rt.add(b); rt.own(b.geometry, b.material, b.material.map); const tall = innerHeight > innerWidth; const eye = tall ? [q.x + 0.6, 1.5, q.z - 1.25] : [q.x + 0.6, 1.45, q.z - 1.0]; b.position.set(q.x + 0.02, tall ? 1.3 : 1.36, q.z + 0.02); if (tall) b.scale.setScalar(0.88); b.lookAt(new THREE.Vector3(...eye)); b.material.emissiveIntensity = 0.35;
    X.film.shot((r, up) => ({ eye, look: up ? [q.x + 0.08, 1.08, q.z + 0.05] : [q.x + 0.16, 1.17, q.z + 0.05], fov: up ? 56 : 56 })); noise(0.12, 0.06, 2400); let k = 0;
    try { for (; ;) { const i = await ask(rt, T.bill, T.billMenu.map(x => fill(x, { n }))); if (rt.disposed) return ""; if (i === 1) { await tell(rt, T.what[k++ % T.what.length]); continue; }
        if (i === 0) { if (!spend(n)) { await tell(rt, T.poor); return "down"; } const first = !S.paid; S.paid++; did("paid", { n }); await tell(rt, T.paid[first ? 0 : 1]); return ""; }
        if (i === 2) { await tell(rt, T.poor); return "down"; } return ""; } } finally { b.removeFromParent(); }
}
/** 💬 Mr. Tunkel, at his counter. */
async function talk(rt) {
    const know = S.down > 0, i = await ask(rt, S.end ? pick(T[S.end]) : know ? T.know[0] : pick(T.hi), know && S.end !== "own" && S.end !== "told" ? T.menu : ["What's in it?", "One kugel", "‹ Nothing"]); if (rt.disposed) return;
    if (i === 1) return dinner(rt); if (i !== 0) return; if (!know || S.end === "own" || S.end === "told") return tell(rt, S.end === "own" ? T.why[3] : S.end === "told" ? T.told[1] : T.talk[seen("talk") % T.talk.length]);
    await tell(rt, T.know[1]);
    for (; ;) {
        const L = S.end === "quiet" ? T.knowMenu.slice(1) : T.knowMenu, j = await ask(rt, "So.", L.map(x => fill(x, { n: fmt(PRICE.place) }))), k = L === T.knowMenu ? j : j + 1; if (rt.disposed || j < 0) return;
        if (k === 0) { R.hush(S); did("hush", {}); await tell(rt, T.secret[0]); return tell(rt, T.secret[1]); }
        if (k === 1) { const n = seen("go"); await tell(rt, T.go[n % 2]); continue; }
        if (k === 2) { const c = R.buy(S, wallet.coins); if (c < 0) { await tell(rt, fill(T.poorBuy, { have: fmt(wallet.coins) })); return; } spend(c); did("bought", { n: c }); return why(rt); }
        return;
    }
}
/** Hers now. So he sits down, for once, and tells her why. */
export async function why(rt) {
    const X = rt.data, t = rt.byId.tunkel, q = TABLES[HERS], o = rt.lulu.obj; rt.lock = true;
    try {
        [392, 494, 587].forEach((f, i) => tone(f, 0.2, "triangle", 0.07, 0, i * 0.14)); walk(rt, t, [[0.1, -1.4], [q.x + 0.7, q.z - 0.9], [q.x, q.z - 0.78]], 1.4).then(() => { if (rt.disposed) return; t.p.obj.rotation.y = 0; t.pose = { sit: true }; X.apron.position.y = -0.34; }); await rt.walkTo(q.x + 0.75, q.z + 0.85, 4); if (rt.disposed) return; rt.updateLulu = function (dt) { o.position.set(q.x, 0, q.z + 0.78); o.rotation.y = Math.PI; this.vel.set(0, 0, 0); this.lulu.update(dt, { sit: true }); }; await rt.wait(1.2); if (rt.disposed) return;
        X.film.shot((r, tall) => (tall ? { eye: [q.x + 2.35, 1.5, q.z + 0.35], look: [q.x, 0.98, q.z - 0.05], fov: 60 } : { eye: [q.x + 2.2, 1.4, q.z + 0.3], look: [q.x, 0.98, q.z], fov: 46 }));
        for (const l of T.why) { await tell(rt, l); if (rt.disposed) return; } const i = await ask(rt, "So now you know.", T.whyMenu); if (rt.disposed) return; await tell(rt, T.whyR[i === 1 ? 1 : 0]);
    } finally { if (!rt.disposed) { delete rt.updateLulu; o.position.set(q.x + 0.8, 0, q.z + 0.95); t.pose = {}; X.apron.position.y = 0; X.film.cut(); walk(rt, t, [[q.x + 0.7, q.z - 0.9], [0.1, -1.4], [-1.0, ZW + 1.55]], 1.4).then(() => { t.faceLulu = true; }); rt.lock = false; } }
}
/** (between two rooms: the engine closes a room when its state is entered again) */
registerState("kugelStairs", { hud: false, touch: false, world: false, driving: false });
on("boot", () => { if (ctx.town && ctx.town.allowState) ctx.town.allowState("kugelStairs"); });       // (the town stays up behind it: without this she came out of the basement on a country road, miles from Midwood)
/** Through the doors and down: he shows her the way himself (led), or she knows it. */
export async function down(rt, led = false) {
    const I = ctx.interiors[CELLAR]; if (!I || rt.goingDown) return; rt.goingDown = true; const ex = rt.opts.exit; rt.opts.exit = () => { setState("kugelStairs"); I.enter({ exit: ex, from: "foot", led }); }; I.warm(); if (rt.data.film) rt.data.film.cut(); delete rt.updateLulu; swing(rt); rt.leave();
}

// ── AFTER CLOSING ────────────────────────────────────────────────────────
export const NIGHT = { hum: [4.6, 8.2], still: [2.0, 3.1], warn: 0.7, free: 0.45, fill: 1.25, ease: 0.35, near: 1.25 };
function after(rt) {
    const X = rt.data, st = rt.set; st.hemi.color.set("#51608F"); st.hemi.groundColor.set("#17131C"); st.hemi.intensity = 0.42; st.sun.color.set("#8FA2E8"); st.sun.intensity = 0.3; st.keyLevel = 0.16; if (st.fill) st.fill.intensity = 0.16;
    const t = rt.person("tunkel", TUNKEL.key, { x: POT.x, z: Z0 + 1.35, ry: Math.PI }, { name: TUNKEL.name, colors: TUNKEL.look, faceLulu: false }); apron(rt, t);
    X.N = { phase: "hum", t: 6, alarm: 0, look: 0, caught: 0, steps: 0 }; X.near = 0;
    rt.timers.push({ once: true, t: 1.0, gate: false, fn: () => { if (!rt.disposed && !rt.busy) rt.bubble(HER.night[S.seen.dark ? 1 : 0], rt.lulu.obj, 3.4); } }, { once: true, t: 6.5, gate: false, fn: () => { if (!rt.disposed && !rt.busy && !seen("dark")) rt.bubble(HER.night[1], rt.lulu.obj, 4); } });
    const clue = c => { if (!S.clues.includes(c)) { S.clues.push(c); did("clue", { id: c, n: S.clues.length }); } };
    rt.hot({ id: "kn_umb", x: W - 1.05, z: -2.2, r: 1.05, label: "🌂 Look at the umbrellas", action: async () => { X.film.shot((r, tall) => ({ eye: [W - (tall ? 2.1 : 1.8), 1.4, -2.2 - (tall ? 1.35 : 1.25)], look: [W - 0.5, 0.7, -2.75], fov: tall ? 62 : 50 })); X.lit = [W - 1.1, 1.5, -2.4]; rt.lulu.act("reach"); await rt.wait(1.1); if (rt.disposed) return; rt.bubble(HER.umbrellas[0], rt.lulu.obj, 2.8); await rt.wait(3); if (rt.disposed) return; rt.bubble(HER.umbrellas[1], rt.lulu.obj, 3); await rt.wait(2.8); clue("umbrellas"); X.lit = null; X.film.cut(); } });
    rt.hot({ id: "kn_recipe", x: -KW + 0.95, z: RECIPE.z, r: 1.05, label: "📜 Read the recipe", action: async () => { X.film.shot((r, tall) => ({ eye: [-KW + (tall ? 2.1 : 1.7), 1.66, RECIPE.z - (tall ? 0.75 : 0.8)], look: [-KW, 1.58, RECIPE.z - 0.05], fov: tall ? 60 : 52 })); X.lit = [-KW + 1.1, 1.75, RECIPE.z]; rt.lulu.act("look"); await rt.wait(1.1); if (rt.disposed) return; rt.bubble(HER.recipe[0], rt.lulu.obj, 2.8); await rt.wait(3); if (rt.disposed) return; rt.bubble(HER.recipe[1], rt.lulu.obj, 3); await rt.wait(2.8); clue("recipe"); X.lit = null; X.film.cut(); } });
    rt.hot({ id: "kn_grind", x: GRIND.x, z: ISLAND.z1 + 0.6, r: 0.95, label: "⚙️ Look at the grinder", action: async () => { X.film.shot((r, tall) => ({ eye: [0.62, 1.62, GRIND.z + (tall ? 1.45 : 1.15)], look: [0.12, 1.25, GRIND.z + 0.1], fov: tall ? 56 : 46 })); X.lit = [0.5, 1.7, GRIND.z + 0.9]; rt.lulu.act("lurk", 2); await rt.wait(1.3); if (rt.disposed) return; rt.bubble(HER.grinder[0], rt.lulu.obj, 2.8); await rt.wait(2.2); if (rt.disposed) return; clue("tie");
        // (the crank gives a quarter turn on its own: loud)
        X.crankV = 5; noise(0.35, 0.16, 520); tone(210, 0.35, "sawtooth", 0.05, 150); rumble(0.4, 0.3, 160); stop(rt, 3.2); await rt.wait(1.4); X.lit = null; X.film.cut(); } });
    rt.hot({ id: "kn_freeze", x: -KW + 0.95, z: FREEZER.z, r: 1.0, label: "🧊 Open the freezer", action: () => freezer(rt, clue) });
    rt.hot({ id: "kn_key", x: POT.x, z: Z0 + 1.35, r: NIGHT.near, who: "tunkel", track: true, label: () => (X.N.phase === "hum" ? "🔑 Take the key. Slowly" : "🤫 Don't. Move"), enabled: () => !X.gotKey && X.tried, action: () => takeKey(rt) });
    rt.hot({ id: "kn_down", x: KW - 0.75, z: DOWN.z, r: 1.0, label: () => (X.gotKey ? "🔑 Try the key" : X.tried ? "🚪 Rattle it. The key's on his apron" : "🚪 Try the door with the light under it"), action: () => theDoor(rt) });
}
/** He stops humming, for `s` seconds. */
function stop(rt, s) { const N = rt.data.N; if (!N || N.phase === "quiet") { if (N) N.t = Math.max(N.t, s); return; } N.phase = "warn"; N.t = NIGHT.warn; N.long = s; }
async function freezer(rt, clue) {
    const X = rt.data; rt.lulu.act("open"); X.coldWant = 1; X.meat.visible = true; noise(0.5, 0.09, 260); tone(95, 0.5, "sawtooth", 0.03, 70); X.lit = [-KW + 1.3, 1.6, FREEZER.z + 0.1];
    X.film.shot((r, tall) => ({ eye: [-KW + (tall ? 1.9 : 1.65), 1.55, FREEZER.z - (tall ? 1.15 : 1.05)], look: [-KW + 0.25, 1.22, FREEZER.z - 0.08], fov: tall ? 56 : 48 })); for (let i = 0; i < 3; i++) rt.wait(0.2 + i * 0.3).then(() => { if (!rt.disposed) tone(2100 - i * 180, 0.12, "sine", 0.03, 1900); });
    await rt.wait(1.6); if (rt.disposed) return; rt.bubble(HER.freezer[0], rt.lulu.obj, 2.6); await rt.wait(2.4); if (rt.disposed) return; X.film.shot(() => ({ eye: [-KW + 1.25, 1.28, FREEZER.z - 0.32], look: [-KW + 0.4, 1.08, FREEZER.z - 0.3], fov: 40 }), { rate: 2 }); await rt.wait(1.2); if (rt.disposed) return; rt.bubble(HER.freezer[1], rt.lulu.obj, 2.6); clue("names"); await rt.wait(2.2); if (rt.disposed) return; X.coldWant = 0; noise(0.18, 0.13, 300); X.lit = null; X.film.cut(); stop(rt, 2.6); rt.wait(0.8).then(() => { X.meat.visible = false; });
}
async function theDoor(rt) {
    const X = rt.data, o = rt.lulu.obj; rt.faceTo = { x: KW, z: DOWN.z }; const low = () => X.film.shot((r, tall) => ({ eye: [KW - (tall ? 2.5 : 2.4), 1.45, DOWN.z + (tall ? 1.1 : 1.35)], look: [KW - 0.4, 1.1, DOWN.z], fov: tall ? 62 : 48 }));
    if (!X.gotKey) { rt.lulu.act("reach"); noise(0.12, 0.11, 380); X.rattle = 1; if (!X.tried) { low(); await rt.wait(0.9); if (rt.disposed) return; X.tried = true; rt.bubble(HER.push, o, 3.6); for (const [t, f] of [[0.6, 900], [1.1, 1300], [1.7, 760]]) rt.wait(t).then(() => { if (!rt.disposed) noise(0.22, 0.05, f); }); await rt.wait(3); X.film.cut(); } else rt.bubble("It's on his apron. On a string. By his BACK.", o, 2.6); return; }
    // the key doesn't turn. He stops humming. And then she reads the sign
    low(); X.end = true; rt.lock = true; rt.lulu.act("fiddle", 2.4); for (let i = 0; i < 5; i++) rt.wait(i * 0.3).then(() => tone(700 + (i % 2) * 140, 0.04, "square", 0.05, 500)); await rt.wait(1.2); if (rt.disposed) return; rt.bubble(HER.keyNo, o, 2); await rt.wait(1.5); if (rt.disposed) return;
    X.N.phase = "quiet"; X.N.t = 99; X.N.look = 1; X.note = 0; await rt.wait(1.1); if (rt.disposed) return; rt.bubble(HER.quiet, o, 1.6); const t = rt.byId.tunkel; for (let i = 0; i < 7; i++) rt.wait(0.9 + i * 0.52).then(() => { if (!rt.disposed) { tone(64, 0.14, "sine", 0.17, 44); rumble(0.12, 0.05, 60); } }); walk(rt, t, [[0.6, -11.0], [1.6, -11.0]], 0.62); await rt.wait(1.5); if (rt.disposed) return;
    let pulled = false; await rt.runMode({ tap: true, prompt: () => "PULL", update(r, dt, P) { this.t = (this.t || 0) + dt; X.rattle = 0.6; if ((P.interact || P.confirm) && this.t > 0.2) { pulled = true; return true; } return this.t > 5; } }); if (rt.disposed) return; void pulled;
    X.downWant = 1; tone(160, 0.6, "triangle", 0.08, 260); noise(0.5, 0.06, 500); rt.bubble(HER.pull, o, 1.6, { cap: true }); S.key = 1; saveSoon(); await rt.wait(1.25); if (rt.disposed) return; rt.lock = false; down(rt);
}
async function takeKey(rt) {
    const X = rt.data; if (X.N.phase !== "hum") { X.N.alarm += 0.5; return; } const sd = rt.lulu.obj.position.x >= POT.x ? -1 : 1; X.film.shot((r, tall) => ({ eye: [POT.x + sd * 1.55, 1.45, Z0 + (tall ? 2.9 : 2.5)], look: [(POT.x + rt.lulu.obj.position.x) / 2, 1.08, (Z0 + 1.35 + rt.lulu.obj.position.z) / 2], fov: tall ? 66 : 50 }), { rate: 9, inS: 0.35 }); rt.lulu.act("take", 1.5); X.N.t = Math.max(X.N.t, 1.7); await rt.wait(0.95); if (rt.disposed) return; if (X.key) X.key.visible = false; tone(1800, 0.05, "sine", 0.05, 2100); X.gotKey = true; did("key", {}); await rt.wait(0.4); if (rt.disposed) return; X.film.cut(); rt.bubble(HER.key, rt.lulu.obj, 2.6); await rt.wait(0.3); stop(rt, 3.0);
}
/** He heard. And he is SO glad. */
export async function caught(rt) {
    const X = rt.data, t = rt.byId.tunkel, o = rt.lulu.obj; X.end = true; rt.lock = true; rt.busy = true; X.N.phase = "quiet"; X.N.t = 99;
    try {
        rt.vel.set(0, 0, 0); rt.lulu.act("flinch"); tone(55, 0.9, "sawtooth", 0.05, 48); const L = o.position, dx = t.p.obj.position.x - L.x, dz = t.p.obj.position.z - L.z, d = Math.hypot(dx, dz) || 1, to = [L.x + dx / d * 0.95, L.z + dz / d * 0.95]; X.lit = [L.x + dx / d * 0.5, 1.9, L.z + dz / d * 0.5];
        const nx = dz / d, nz = -dx / d, room = q => { const x = L.x + dx / d * 0.5 + nx * q * 1.9, z = L.z + dz / d * 0.5 + nz * q * 1.9, top = L.z < ZW ? ZW - 0.35 : Z1; return [Math.max(-3.2, Math.min(3.2, x)), Math.max(Z0 + 1.2, Math.min(top, z))]; }, far = q => { const p = room(q); return Math.hypot(p[0] - L.x, p[1] - L.z) - (p[0] > ISLAND.x0 && p[0] < ISLAND.x1 && p[1] < ISLAND.z1 ? 1 : 0); }, side = room(far(1) >= far(-1) ? 1 : -1);
        X.film.shot((r, tall) => ({ eye: [side[0], 1.6, side[1]], look: [L.x + dx / d * 0.48, 1.22, L.z + dz / d * 0.48], fov: tall ? 68 : 52 }), { rate: 6 });
        const blocked = Math.abs(L.x) < 1.6 && L.z > ISLAND.z0 && t.p.obj.position.z < ISLAND.z0; await walk(rt, t, blocked ? [[L.x > 0 ? 1.7 : -1.7, ISLAND.z0 - 0.4], [L.x > 0 ? 1.7 : -1.7, L.z + 0.2], to] : [to], 2.3); if (rt.disposed) return; t.p.face(L.x, L.z, 1, 60); o.rotation.y = Math.atan2(dx, dz); for (const l of T.caught) { await tell(rt, l); if (rt.disposed) return; }
        const b = new Bag(); Set_.kugel(b, 0, 0, 0, 0); const g = put(rt, b, "KugelSnack", "other"); g.position.set(L.x + dx / d * 0.42, 1.0, L.z + dz / d * 0.42); t.p.act("give"); rt.lulu.act("eat", 2.6); for (let i = 0; i < 4; i++) { await rt.wait(0.55); if (rt.disposed) return; noise(0.07, 0.05, 1500); } g.removeFromParent(); rt.bubble(pick(HER.bite), o, 2.2); seen("caught"); try { if (ctx.perks && ctx.perks.once("meal")) ctx.perks.give("fed", { from: "Tunkel's kugel, 3 am" }); } catch (e) { /* no perks */ } await tell(rt, T.fed); did("caught", {});
    } finally { rt.busy = false; if (!rt.disposed) { rt.lock = false; rt.leave(); } }
}
function nightTick(rt, dt) {
    const X = rt.data, N = X.N, o = rt.lulu.obj, L = o.position, t = rt.byId.tunkel, sp = Math.hypot(rt.vel.x, rt.vel.z), d = Math.hypot(L.x - t.p.obj.position.x, L.z - t.p.obj.position.z);
    // the flashlight: her hand over it whenever he stops
    const on = N.phase !== "quiet" || X.lit; X.torchK = (X.torchK == null ? 1 : X.torchK) + ((on ? 1 : 0.07) - (X.torchK == null ? 1 : X.torchK)) * Math.min(1, dt * 9); X.torch.intensity = 6 * X.torchK; const f = X.lit || [L.x + Math.sin(o.rotation.y) * 1.15, 1.35, L.z + Math.cos(o.rotation.y) * 1.15]; X.torch.position.lerp(TV.set(...f), Math.min(1, dt * 7));
    X.fire.intensity = 4.2 + Math.sin(rt.t * 9) * 0.35 + Math.sin(rt.t * 23) * 0.25; const u = Math.sin(rt.t * 2.6); X.shadow.position.x = POT.x + 1.9 + (N.look ? 0.35 : u * 0.07); X.shadow.rotation.z = N.look ? 0 : u * 0.035; X.shadow.scale.setScalar(N.look ? 1.12 : 1);
    X.leak.intensity = 1.3 + Math.sin(rt.t * 5.1) * 0.35; X.under.scale.x += ((X.downWant ? 1 : 0.25) - X.under.scale.x) * Math.min(1, dt * 3);
    X.cold += (X.coldWant - X.cold) * Math.min(1, dt * 4); X.freezer.rotation.y = X.cold * 1.75; X.downK += (X.downWant - X.downK) * Math.min(1, dt * 3.2); X.down.rotation.y = -X.downK * 1.5; X.rattle = Math.max(0, (X.rattle || 0) - dt * 2); if (!X.downWant) X.down.rotation.y = Math.sin(rt.t * 60) * 0.012 * X.rattle;
    if (X.crankV) { X.crank.rotation.z += X.crankV * dt; X.crankV = Math.max(0, X.crankV - dt * 6); }
    const inside = L.z < ZW - 0.1; if (inside !== X.inside) { X.inside = inside; if (inside || X.was) swing(rt, 0.9); X.was = true; if (inside && !X.wallSaid) { X.wallSaid = true; rt.wait(3.2).then(() => { if (!rt.disposed && !rt.busy && N.phase === "hum") rt.bubble(HER.wall, o, 2.8); }); } }
    const vol = Math.max(0.14, 1 - d / 17) * (inside ? 1 : 0.55);
    if (N.phase === "hum") { hum(rt, dt, vol); if (!t.p.acting && !X.end) t.p.act("stir"); if (X.note) { X.note = 0; if (Math.random() < 0.6) rt.burst(new THREE.Vector3(t.p.obj.position.x + 0.2, 1.95, t.p.obj.position.z), ["#F2B84B", "#FFE3A1"], 1, 0.35, 0.09, 1.5, 0.5, -0.05); } if ((N.t -= dt) <= 0) { N.phase = "warn"; N.t = NIGHT.warn; N.long = 0; } }
    else if (N.phase === "warn") { if ((N.t -= dt) <= 0) { N.phase = "quiet"; N.look = 1; N.t = N.long || NIGHT.still[0] + Math.random() * (NIGHT.still[1] - NIGHT.still[0]); if (inside) { tone(48, 0.5, "sine", 0.1, 44); if (!X.end) { if (!seen("stopped")) H.toast("🤫 He stopped. Don't move"); rt.bubble("…", t.p.obj, 1.1); } } } }
    else if (!X.end) { N.look = 1; if ((N.t -= dt) <= 0) { N.phase = "hum"; N.look = 0; N.q = 0; N.t = NIGHT.hum[0] + Math.random() * (NIGHT.hum[1] - NIGHT.hum[0]); } }
    if (!X.end) { const want = N.phase === "quiet" ? (inside ? Math.atan2(L.x - t.p.obj.position.x, L.z - t.p.obj.position.z) : Math.PI - 0.8) : Math.PI; t.p.obj.rotation.y = turn(t.p.obj.rotation.y, want, dt * (N.phase === "quiet" ? 1.6 : 4)); }
    // moving while it's quiet: he hears it (nearer is louder; running is running)
    const loud = inside && !X.end && !rt.busy && !rt.mode ? (N.phase === "quiet" && sp > NIGHT.free && (N.q = (N.q || 0) + dt) > 0.3 ? (0.55 + Math.min(1, sp / 3.6)) * (d < 3 ? 1.5 : 1) : N.phase === "hum" && sp > 4.2 && d < 5 ? 0.5 : 0) : 0;
    N.alarm = Math.max(0, N.alarm + (loud ? loud * dt / NIGHT.fill : -NIGHT.ease * dt)); if (loud && !X.heard) { X.heard = true; rt.bubble("?", t.p.obj, 1.2); tone(330, 0.12, "sine", 0.07, 420); rumble(0.2, 0.3, 120); } if (!loud && N.phase === "hum") X.heard = false;
    const m = N.alarm > 0.02 && !X.end; if (m) { if (!X.meter) { rt.extraEl.innerHTML = `<div class="int-meter">👂<div class="bar"><i></i></div></div>`; X.meter = rt.extraEl.querySelector("i"); } X.meter.style.width = Math.min(100, N.alarm * 100) + "%"; } else if (X.meter) { rt.extraEl.innerHTML = ""; X.meter = null; }
    if (N.alarm >= 1 && !X.end) caught(rt).catch(e => console.error("[kugel] caught", e));
}
const TV = new THREE.Vector3();
function tick(rt, dt) {
    const X = rt.data; if (!X.doors) return; X.swingV += (-X.swing * 34 - X.swingV * 3.1) * dt; X.swing += X.swingV * dt; for (const g of X.doors) g.rotation.y = g.userData.s * X.swing; if (X.dark) {
        // (an open doorway: whoever stands in it holds them open)
        const L = rt.lulu.obj.position, by = Math.abs(L.z - ZW) < 0.9 && Math.abs(L.x - DOOR.x) < 0.9 ? 1 : 0; X.held = (X.held || 0) + (by - (X.held || 0)) * Math.min(1, dt * 7); for (const g of X.doors) g.rotation.y += g.userData.s * X.held * 1.35; nightTick(rt, dt); return; }
    X.dimK = (X.dimK || 0) + ((X.dim ? 1 : 0) - (X.dimK || 0)) * Math.min(1, dt * 2.5); X.lampL.forEach((l, i) => { l.intensity = 7.5 * (1 - X.dimK * (i ? 0.85 : 0.6)) * (X.dimK > 0.3 ? 0.9 + Math.sin(rt.t * 17 + i) * 0.1 : 1); });
    const t = rt.byId.tunkel; if (t && t.p.obj.visible && !ctx.dialogOpen && (X.humNow > 0 || (!rt.busy && !S.end))) hum(rt, dt, 0.35); if (X.humNow > 0) X.humNow -= dt;
}
export const DEF = defineInterior({
    id: ROOM, name: "Tunkel's Hot Kugel", short: "Tunkel's", emoji: "🥧", get title() { return CUR.dark ? "🌙 TUNKEL'S, AFTER CLOSING" : "🥧 TUNKEL'S HOT KUGEL"; }, tagline: () => (CUR.dark ? "it isn't locked" : S.end === "own" ? "half yours" : S.end === "told" ? "you can also leave" : "everybody stays"),
    model: "kugel_roomkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#1a100e", ceil: 2.95, sharedLife: false, get noWalkOut() { return false; },
    get bounds() { return CUR.dark ? { x0: -W + 0.35, x1: W - 0.35, z0: Z0 + 1.2, z1: Z1 - 0.35 } : { x0: -W + 0.35, x1: W - 0.35, z0: ZW + 0.35, z1: Z1 - 0.35 }; }, cam: { dist: 5, height: 3 }, build: sliced(build), tick, dispose(rt) { if (rt.data.film) rt.data.film.drop(); },
});
export const debug = { dinner, gone, why, down, caught, stop, NIGHT, CUR, takeKey, theDoor, freezer };
void CREW; void night; void live; void HERS;
