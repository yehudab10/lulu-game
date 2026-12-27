// features/computer/store.js — 💻 DREIDEL, the computer store on Kings Hwy (roadmap 93 b): a papered front that opened, one bright room, and GETZEL, who owns it, sells it and
// shouts it, and has never used one. He ASKS (golden rule 13); a buy is two presses on the shops' card; he takes one back for less than he sold it for.
import * as THREE from "three";
import { ctx, on, emit, hook, setState } from "../../core/ctx.js";
import { models } from "../../models.js";
import * as H from "../../hud.js";
import { defineInterior } from "../interiors/engine.js";
import { canvasPlane, drawLines, tone } from "../interiors/fx.js";
import { bakeBoxes, wallTrim } from "../interiors/dress.js";
import { openAt, nextOpen } from "../storefronts/hours.js";
import * as kit from "../shops/kit.js";
import { openCard, cardTick, cardOpen, closeCard } from "../shops/card.js";
import { laptop, deskComputer, drawTop } from "./model.js";
import { SV, R, GONE, buy, sell, putOnDesk, put, bag } from "./state.js";
import { P, E, live as raidOn } from "./raid.js";
import { RW } from "./raidwords.js";
import { BAILA } from "./nudnikwords.js";
import { wallet, saveSoon } from "../../core/save.js";

export const STORE = { id: "dreidelStore", hours: "0-4 10-20; 5 10-14; 6 20.5-24", f: null, force: null };
const live = () => !!(ctx.computer && ctx.computer.on), pick = a => a[Math.floor(Math.random() * a.length)], NAME = "Getzel";
export const shopOpen = () => (STORE.force != null ? STORE.force : openAt(STORE.hours));
const the = m => (/^the /i.test(m.name) ? m.name : `The ${m.name}`);
const LN = {
    hi: ["COMPUTERS! …Sorry. It's a big room and I'm by myself.", "Welcome to Dreidel! You spin it, you win it. You pay for it, but you win it.",
        "You're looking for the Getzel with the CAMERA? Under the movie theater? My cousin. Our bubbe had one name and she used it."],
    ask: ["Talk to me. What are we computing?", "What'll it be? They're all great. That's not a promise, that's a mood."],
    orange: ["What's that in your bag? Is that… ORANGE? In MY store? …It's fine. I'm fine. How much did they take from you?", "A Kumquat. Very nice. One button. My light switch has one button. I paid four coins for it."], orangeBack: "I'll take it, but I'll keep it in the back. People eat here.",
    tapeAsk: (m, n) => `${the(m)} is cracked? I have tape. ${n} coins. It's very good tape.`, tapeYes: n => `Tape it for ${n} coins`, glassYes: n => `New glass for ${n} coins`, tapeNo: "Leave it", taped: ["There. Now it's stronger than when it was new. Don't tell anybody.", "Tape! They laugh. Then they come back for tape."], glass: "New glass! Same crumbs. I kept your crumbs.", tapeRow: "🩹 One of mine is cracked", takeRow: "🎒 Take one along",
    never: ["Me? I never used one. A baker doesn't eat bread. …He does? Huh.", "My nephew says they do something with numbers. Good boy. Expensive boy."],
    good: ["Every one of them does everything. The dear ones do it with more room.", "You make apps? Four open at once, on The Kugel. I saw it. I didn't understand it. I cried."],
    bought: ["SOLD! …Sorry. Mazel tov. Don't put it in the oven.", "Good choice! I say that every time, and I mean it every time."],
    desk: "I'll bring it to your desk. Your mother let me in last time. I left with soup.", bag: "In your bag it goes. Sit down when you use it. It gets warm, like a real one.",
    poor: ["It's a little more than that, sweetheart.", "Come back with friends. Coins, I mean. Coins are friends."],
    back: (m, n) => `${the(m)}? I can do ${n}. It's been loved. Loved is used.`, sold: ["Pleasure. Your apps stay yours, they're not in there. I shook it.", "Done. I'll wipe it. With a cloth."],
    none: "You only have the one, and it came with the room. I don't take a girl's first computer.", put: m => `${the(m)} on the desk. I'll tell my back.`, one: "Only one of yours goes on a desk. That was easy.",
    bye: ["Tell your friends! Tell strangers!", "Come again! I'll be here! I live here!"], nothing: ["You looked! Looking is free! For now!", "Go home, think, come back. That's what I do. I live here."],
};

// ── the front (storefronts: `reserved: "dreidel"`) ──
const say = t => { const o = ctx.foot && ctx.foot.obj; if (o && ctx.foot.say) ctx.foot.say(o, t, 3.4); };
function claim() {
    const SF = ctx.storefronts, f = ctx.town && ctx.town.active && SF && SF.debug ? SF.debug.F.list.find(x => x.st && x.st.reserved === "dreidel" && x.door) || null : null;
    if (STORE.f && (!live() || !f || f.id !== STORE.f.id)) { if (SF && SF.release) SF.release(STORE.f.id); STORE.f = null; } if (!f || !live() || STORE.f === f || !SF.claim) return; STORE.f = f;
    SF.claim(f.id, { get label() { return shopOpen() ? "💻 Go into Dreidel" : `💻 Dreidel · closed, ${nextOpen(STORE.hours) || "back soon"}`; }, get walkIn() { return shopOpen() ? { id: STORE.id } : null; }, enter: () => enter(f) });
    if (f.dlx != null && ctx.pins && ctx.pins.add) try { ctx.pins.add({ id: "dreidel", name: "Dreidel", icon: "💻", cat: "shops", town: ctx.town.id, local: [+f.dlx.toFixed(1), +f.dlz.toFixed(1)], sub: "computers · Getzel buys back too", hidden: () => !live() }); } catch (e) { /* no pins */ }
}
export function enter(f) {
    if (!live()) return false;
    if (!shopOpen()) { say(`"WE'RE SPINNING. BACK SOON." ${nextOpen(STORE.hours) || ""}`); if (ctx.doors && f.door) ctx.doors.rattle(f.door.x, f.door.z); return true; }
    const reg = ctx.interiors && ctx.interiors[STORE.id]; if (!reg) return false; const n = ctx.world.road.nearest(f.door.x, f.door.z, ctx.car.s, {}), ref = { id: "dreidel:" + f.id, s: n.s, d: n.d, side: Math.sign(n.d) || 1 };
    emit("stat", { id: "footInteriors", n: 1 }); if (ctx.pins && ctx.pins.discover) try { ctx.pins.discover("dreidel"); } catch (e) { /* */ }
    return reg.enter({ exit: () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door: ref }); }, door: STORE.id, from: "foot" });
}
on("town:built", claim); on("town:enter", claim); on("town:leave", () => { STORE.f = null; });
let t = 0; hook("hud", dt => { t -= dt || 0.033; if (t > 0) return; t = 1.5; if (ctx.town && ctx.town.active) claim(); });

// ── the room ──
const W = 9, D = 8, WALL = 4.2, DOOR = { x: 0, z: -D / 2 + 0.2 };
models.dreidel_roomkit = (() => { const g = new THREE.Group(); g.name = "DreidelRoomKit"; for (const [n, z] of [["Spot_door", DOOR.z], ["Spot_lulu", DOOR.z + 1]]) { const o = new THREE.Object3D(); o.name = n; o.position.set(0, 0, z); g.add(o); } return g; })();
const OURS = R.MODELS.filter(m => m.sys === "dreidel");
/** Where each stands in the store: on the two round tables, The Kugel on its own. */
const STAND = { l14: [-2.9, -1.3], l16: [-2.9, 0.9], togo: [2.9, -1.3], kugel: [2.9, 0.9] };
function build(rt) {
    if (ctx.G) ctx.G.hint = null; const mats = new Map(), M = (c, o) => { const k = c + (o ? JSON.stringify(o) : ""); if (!mats.has(k)) mats.set(k, rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.65 }, o || {})))); return mats.get(k); }, groups = new Map(); let grp = "shell";
    const mesh = (geo, c, x, y, z, keep) => { const m = new THREE.Mesh(rt.own(geo), typeof c === "string" ? M(c) : c); m.position.set(x, y, z); m.receiveShadow = true; rt.add(m); if (!keep && typeof c === "string") { if (!groups.has(grp)) groups.set(grp, []); groups.get(grp).push(m); } return m; };
    const box = (c, x0, x1, y0, y1, z0, z1, keep = false) => mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, keep), col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 }; rt.cols.length = 0;
    // a checkered floor, blue walls with a gold stripe, a low sill on the street side
    const tile = canvasPlane(rt.set, 2, 2, (g, w) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? "#E9EBFA" : "#C9CEF2"; g.fillRect(i * w / 2, j * w / 2, w / 2, w / 2); } }, { px: 128 }), ft = tile.mesh.material.map; tile.mesh.removeFromParent(); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(W / 1.6, D / 1.6);
    box(rt.own(new THREE.MeshStandardMaterial({ map: ft, roughness: 0.5 })), -W / 2, W / 2, -0.06, 0, -D / 2, D / 2, true); wallTrim(box, { W, D, H: WALL, wall: "#5E6CC8", dado: false, tone: "#2F3670" });
    box("#5E6CC8", -W / 2, W / 2, 0, WALL, D / 2, D / 2 + 0.14); box("#6F7CD6", -W / 2 - 0.14, -W / 2, 0, WALL, -D / 2, D / 2); box("#6F7CD6", W / 2, W / 2 + 0.14, 0, WALL, -D / 2, D / 2);
    box("#FFC62B", -W / 2, W / 2, 1.25, 1.33, D / 2 - 0.02, D / 2); box("#FFC62B", -W / 2, -W / 2 + 0.02, 1.25, 1.33, -D / 2, D / 2); box("#FFC62B", W / 2 - 0.02, W / 2, 1.25, 1.33, -D / 2, D / 2);
    for (const [a, b] of [[-W / 2, DOOR.x - 0.8], [DOOR.x + 0.8, W / 2]]) { box("#4553A8", a, b, 0, 0.45, -D / 2 - 0.06, -D / 2 + 0.06); col("f" + a, a, b, -D / 2 - 1, -D / 2 + 0.12); } col("back", -W, W, D / 2 - 0.1, D / 2 + 0.5);
    // the tables, and on each the real thing with its screen lit
    rt.data.show = {};
    for (const m of OURS) {
        const [x, z] = STAND[m.id]; grp = "t" + m.id; mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.06, 20), "#F5F0EA", x, 0.86, z); mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.84, 10), "#4553A8", x, 0.42, z); mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.05, 16), "#2F3670", x, 0.025, z); col("t" + m.id, x - 0.72, x + 0.72, z - 0.72, z + 0.72);
        const C = m.kind === "laptop" ? laptop(rt, m) : deskComputer(rt, m), h = new THREE.Group(); C.light(true); if (C.lid) C.lid.rotation.x = C.open; C.g.scale.multiplyScalar(1.45); h.add(C.g); h.position.set(x, 0.89, z); h.rotation.y = x < 0 ? Math.PI / 2 + 0.5 : -Math.PI / 2 - 0.5; rt.add(h); rt.data.show[m.id] = { h, r0: h.rotation.y, y0: 0.89, k: 0 };
        const tag = canvasPlane(rt.set, 0.72, 0.28, (g, w, hh) => { g.fillStyle = "#FFF9E8"; g.fillRect(0, 0, w, hh); drawLines(g, m.name.toUpperCase(), w / 2, hh * 0.36, hh * 0.27, "#2F3670", { maxW: w * 0.94 }); drawLines(g, m.does, w / 2, hh * 0.75, hh * 0.19, "#8A5418", { maxW: w * 0.94 }); }, { px: 320 }); tag.mesh.position.set(x + (x < 0 ? 0.75 : -0.75), 0.72, z); tag.mesh.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; rt.add(tag.mesh);
    }
    // boxes to the ceiling, the counter with an old till, the big gold top turning over it
    grp = "stock"; const colors = OURS.map(m => m.color); for (const x of [-3.7, -3.05, 3.05, 3.7]) for (let i = 0; i < 4; i++) { const s = 0.29 - (i % 2) * 0.02; box(colors[(i + Math.round(x * 2 + 9)) % 4], x - s, x + s, i * 0.42, i * 0.42 + 0.4, 3.2, 3.75); box("#FFF9E8", x - 0.12, x + 0.12, i * 0.42 + 0.13, i * 0.42 + 0.27, 3.185, 3.2); } col("st1", -4.1, -2.7, 3.1, 4); col("st2", 2.7, 4.1, 3.1, 4);
    grp = "counter"; box("#4553A8", -1.7, 1.7, 0, 0.98, 2.1, 2.6); box("#F5F0EA", -1.8, 1.8, 0.98, 1.05, 2.0, 2.7); box("#C9A646", 0.9, 1.35, 1.05, 1.32, 2.25, 2.55); box("#8A5418", 0.95, 1.3, 1.32, 1.42, 2.4, 2.52); col("counter", -1.85, 1.85, 1.95, 2.75);
    const top = new THREE.Group(), gold = M("#FFC62B", { metalness: 0.35, roughness: 0.35 }), part = (geo, y, rx = 0) => { const m = new THREE.Mesh(rt.own(geo), gold); m.position.y = y; m.rotation.x = rx; m.rotation.y = Math.PI / 4; top.add(m); }; part(new THREE.CylinderGeometry(0.05, 0.05, 0.34, 10), 0.52); part(new THREE.CylinderGeometry(0.42, 0.42, 0.5, 4), 0.12); { const c = new THREE.Mesh(rt.own(new THREE.ConeGeometry(0.42, 0.42, 4)), gold); c.rotation.set(Math.PI, Math.PI / 4, 0); c.position.y = -0.34; top.add(c); } top.position.set(0, 3.35, 2.7); top.rotation.z = 0.16; rt.add(top); rt.data.top = top;
    const sign = canvasPlane(rt.set, 3.4, 0.8, (g, w, h) => { g.fillStyle = "#2F3670"; g.fillRect(0, 0, w, h); drawTop(g, h * 0.55, h * 0.5, h * 0.62); drawTop(g, w - h * 0.55, h * 0.5, h * 0.62); drawLines(g, "DREIDEL", w / 2, h * 0.42, h * 0.5, "#FFC62B"); drawLines(g, "EVERYTHING MUST GO (HOME WITH YOU)", w / 2, h * 0.82, h * 0.14, "#E9EBFA"); }, { px: 512, lit: true }); sign.mesh.position.set(0, 2.35, D / 2 - 0.03); sign.mesh.rotation.y = Math.PI; rt.add(sign.mesh);
    rt.pointLight("store", "#FFF4DC", 8, 13).position.set(0, 3.4, -0.6); rt.pointLight("counter", "#FFE7B0", 4, 7).position.set(0, 2.9, 1.4); for (const [n, l] of groups) bakeBoxes(rt, l, n === "shell");
    rt.person("getzel", "npcMan", { x: 0, z: 3.05, ry: Math.PI }, { name: NAME, colors: { Top: "#FFC62B", Bottom: "#2F3670" } }); kit.bell(); rt.data.did = false;
    rt.timers.push({ once: true, t: 1.1, gate: false, fn: () => { const o = rt.byId.getzel; if (o && !rt.disposed) rt.bubble(raidOn() && P.raids && P.t - P.last < 3 * E.DAY ? RW.getz.after : bag().some(id => R.BY_ID[id].sys === "kumquat") ? pick(LN.orange) : pick(LN.hi), o.p.obj, 4); } });
    rt.hot({ id: "getzel", x: 0, z: 1.35, r: 1.35, who: "getzel", label: "💬 Getzel", action: r => ask(r) }); rt.hot({ id: "tables", x: 0, z: -1.2, r: 1.3, label: "💻 Look at the computers", action: r => card(r) });
}
const who = rt => ({ emoji: "💻", color: "#4553A8", person: rt.byId.getzel });
async function ask(rt) {
    const o = who(rt), G = RW.getz, x = !raidOn() ? "" : P.held ? "back" : P.stage > 0 && !P.box ? "hold" : P.box && P.box.ids.length && !P.floor && !SV.own.some(id => !GONE.is(id) && R.where(SV, id) === "home") ? "floor" : "", X = x === "floor" ? G.floor(E.WAYS.floor) : G[x];
    const L = ["💻 A new one", "Sell you one of mine", "Which one is on my desk", "Which one is good?", "Not now"]; const more = []; if (SV.own.some(id => SV.hurt[id] === 1 && !GONE.is(id) && !R.gone(SV, id))) more.push([LN.tapeRow, tape]); if (SV.own.some(id => R.BY_ID[id].goes && R.where(SV, id) === "home" && !GONE.is(id))) more.push([LN.takeRow, along]); L.splice(4, 0, ...more.map(m => m[0])); let i = await rt.choose(NAME, pick(LN.ask), x ? [X].concat(L.filter((t, n) => n !== 2)) : L, o); if (x) { if (i === 0) return raidRow(rt, x, o); if (i > 0) i = i < 3 ? i - 1 : i; }
    if (i >= 4 && more[i - 4]) return more[i - 4][1](rt, o); if (i === 0) return card(rt); if (i === 1) return back(rt); if (i === 2) return desk(rt); if (i === 3) { rt.data.did = true; await rt.say(NAME, pick(LN.good), o); if (ctx.computer.nudnik.heard("getzel")) return rt.say(NAME, BAILA.getzel, o); return rt.say(NAME, pick(LN.never), o); } return null;
}
/** 📦 While somebody is asking about her: he holds a box for a night (he may talk), gives it back, or lends her the one from the floor. */
async function raidRow(rt, x, o) {
    const G = RW.getz; rt.data.did = true; if (x === "hold") { await rt.say(NAME, G.holdSay, o); if (P.stage === 0 || P.box) return null; E.getzel(P); saveSoon(); return rt.say(NAME, G.ok, o); } if (x === "back") { P.held = ""; saveSoon(); return rt.say(NAME, G.backSay, o); }
    if (!wallet.spend(E.WAYS.floor)) return rt.say(NAME, pick(LN.poor), o); P.floor = true; saveSoon(); kit.till(); return rt.say(NAME, G.floorSay, o);
}
async function back(rt) {
    const o = who(rt), L = SV.own.filter(id => R.canSell(SV, id) && !GONE.is(id)).map(id => R.BY_ID[id]); if (!L.length) return rt.say(NAME, LN.none, o);
    const i = await rt.choose(NAME, "Which one? I'm sitting down.", L.map(m => `${m.name}: ${R.backFor(m.id)} 💰`).concat(["I'll keep them"]), o), m = L[i]; if (!m) return null;
    const j = await rt.choose(NAME, LN.back(m, R.backFor(m.id)), [`Sell it for ${R.backFor(m.id)} 💰`, "No, I'll keep it"], o); if (j !== 0) return null;
    const n = sell(m.id); if (!n) return null; rt.data.did = true; kit.till(); H.toast(`+${n} 💰`, "gold"); return rt.say(NAME, m.sys === "kumquat" ? LN.orangeBack : pick(LN.sold), o);
}
/** It's cracked: tape (any of them), or new glass (a Dreidel: he can't open the other kind). */
async function tape(rt, o) {
    const id = SV.own.find(x => SV.hurt[x] === 1 && !GONE.is(x) && !R.gone(SV, x)), m = R.BY_ID[id], n = R.CARRY.tape, d = m.sys === "dreidel", i = await rt.choose(NAME, LN.tapeAsk(m, n), [LN.tapeYes(n)].concat(d ? [LN.glassYes(n * 6)] : [], [LN.tapeNo]), o); if (i < 0 || i > (d ? 1 : 0)) return null;
    if (!wallet.spend(i ? n * 6 : n)) return rt.say(NAME, pick(LN.poor), o); if (i) delete SV.hurt[id]; else SV.hurt[id] = 2; saveSoon(); rt.data.did = true; kit.till(); return rt.say(NAME, i ? LN.glass : pick(LN.taped), o);
}
/** One that is at home and may go along: he sends the boy for it. */
async function along(rt, o) {
    const L = SV.own.filter(id => R.BY_ID[id].goes && R.where(SV, id) === "home" && !GONE.is(id)), i = L.length < 2 ? 0 : await rt.choose(NAME, "Which one goes with you?", L.map(id => R.BY_ID[id].name).concat(["None"]), o), id = L[i]; if (!id) return null; put(id, "bag"); SV.cur = id; saveSoon(); return rt.say(NAME, `The ${R.BY_ID[id].name}, in your bag. The boy ran to your mother for it. He also has soup now.`, o);
}
async function desk(rt) {
    const o = who(rt), L = SV.own.filter(id => !GONE.is(id)).map(id => R.BY_ID[id]).filter(m => !R.gone(SV, m.id)); if (L.length < 2) return rt.say(NAME, LN.one, o);
    const i = await rt.choose(NAME, "Which one goes on your desk?", L.map(m => (SV.desk === m.id ? "✓ " : "") + m.name + (R.where(SV, m.id) === "bag" ? " (it's in your bag)" : "")).concat(["Leave it"]), o), m = L[i]; if (!m || m.id === SV.desk) return null; putOnDesk(m.id); return rt.say(NAME, LN.put(m), o);
}
/** A computer as a little picture (the card's tile). */
const svg = m => `<svg viewBox="0 0 48 40" aria-hidden="true">${m.kind === "laptop" ? `<rect x="8" y="5" width="32" height="22" rx="3" fill="${m.color}" stroke="#2b1b2e" stroke-width="1.6"/><rect x="11" y="8" width="26" height="16" rx="1.5" fill="#39408F"/><path d="M11 20q8-5 14-1t12-2v7H11z" fill="#C65B9B"/><path d="M3 29h42l-3 5H6z" fill="${m.dark}" stroke="#2b1b2e" stroke-width="1.6" stroke-linejoin="round"/>` : `<rect x="4" y="3" width="31" height="22" rx="3" fill="${m.color}" stroke="#2b1b2e" stroke-width="1.6"/><rect x="7" y="6" width="25" height="16" rx="1.5" fill="#39408F"/><path d="M7 18q8-5 13-1t12-2v7H7z" fill="#C65B9B"/><path d="M17 25h5v6h6v3H11v-3h6z" fill="${m.dark}" stroke="#2b1b2e" stroke-width="1.4"/><rect x="37" y="12" width="9" height="22" rx="2" fill="#F2D489" stroke="#2b1b2e" stroke-width="1.4"/><rect x="37" y="12" width="9" height="4" rx="1.6" fill="${m.dark}"/>`}</svg>`;
function card(rt) {
    const say = t => { const o = rt.byId.getzel; if (o && !rt.disposed) rt.bubble(t, o.p.obj, 3.2); };
    return rt.runMode({
        start() {
            rt.focusAt = new THREE.Vector3(0, 0.95, 0);
            openCard({ title: "DREIDEL · Computers", focus: (OURS.find(m => !SV.own.includes(m.id)) || OURS[0]).id, head: () => `On your desk: <b>${R.BY_ID[SV.desk].name}</b>`, onFocus: id => { rt.data.focus = id; }, onPoor: () => say(pick(LN.poor)),
                tiles: OURS.map(m => ({ id: m.id, kind: "computer", icon: svg(m), name: m.name, price: () => (SV.own.includes(m.id) ? null : m.price), state: () => (SV.own.includes(m.id) ? (SV.desk === m.id || R.where(SV, m.id) === "bag" ? "placed" : "owned") : "buy"),
                    desc: () => `<span class="sp-eff">${m.does}</span> <span class="sp-has">room for ${m.room} apps</span><br><small>${m.line}</small>`, act: () => { if (SV.own.includes(m.id) && SV.desk !== m.id && putOnDesk(m.id)) { tone(660, 0.06, "triangle", 0.07); say(LN.put(m)); } },
                    buy: () => { const r = buy(m.id); if (r.ok) { kit.till(); rt.data.did = true; const s = rt.data.show[m.id]; rt.burst({ x: s.h.position.x, y: 1.5, z: s.h.position.z }, ["#FFC62B", "#6C7BD9", "#FFFFFF"], 18, 1.9, 0.05); say(m.where === "bag" ? LN.bag : LN.desk); H.toast(`💻 ${m.name}: ${m.does}`, "gold", { prio: 3, key: "dreidel" }); } return r; } })) });
        },
        update(r, dt, P) { return !cardTick(P); }, stop() { if (cardOpen()) closeCard(true); rt.data.focus = null; rt.focusAt = null; },
    });
}
defineInterior({
    id: STORE.id, name: "Dreidel", short: "Dreidel", emoji: "💻", title: "💻 DREIDEL", tagline: "computers · we spin for you", model: "dreidel_roomkit", models: ["npcMan"], music: "../story-relax.mp3", light: "indoor", sky: "#c9cef2", ceil: WALL - 0.2,
    bounds: { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 }, cam: { dist: 6.2, height: 3.6, yaw: Math.PI, lookY: 0.35 }, build,
    tick(rt, dt) {
        if (rt.data.top) rt.data.top.rotation.y += dt * 1.1;
        for (const id of Object.keys(rt.data.show || {})) { const s = rt.data.show[id]; s.k += ((rt.data.focus === id ? 1 : 0) - s.k) * Math.min(1, dt * 7); s.h.position.y = s.y0 + s.k * 0.12; s.h.rotation.y = s.r0 + s.k * Math.sin((rt.t || 0) * 1.5) * 0.35; }
        const o = rt.byId.getzel, L = rt.lulu && rt.lulu.obj.position; if (!o || !L) return; if (!rt.busy && !rt.mode) kit.watch(o.p, L.x, L.z, dt, 2.5);
        const d = rt.spots.door; if (d && !rt.data.bye && rt.t > 3 && Math.hypot(L.x - d.x, L.z - d.z) < 1.3) { rt.data.bye = true; rt.bubble(pick(rt.data.did ? LN.bye : LN.nothing), o.p.obj, 2.4); }
    },
});
export const storeDebug = { claim, enter, card, ask, back, desk, LN, shopOpen };
