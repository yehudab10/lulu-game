// features/phonestore/room.js — INSIDE KUMQUAT: one room on the interiors engine, built from boxes (like storefronts/room.js —
// nearly free on a phone: the shell, the tables and the bar each bake into ONE mesh). A white glass box: a pale stone floor,
// light strips, two long pale-wood tables of phones on little stands (the left one = the PHONES table, one per model — the
// one she looks at on the card lifts off its stand and turns), the logo wall, the MAVEN BAR at the back (stools, Dovi behind
// it), a wall of cases. ✋ the left table → the phones card; ✋ Dovi → he ASKS what she needs (golden rule 13); ✋ the right
// table → she plays with a demo phone (a joke, nothing to buy).
import * as THREE from "three";
import { models } from "../../models.js";
import { ctx, emit } from "../../core/ctx.js";
import { defineInterior, pool } from "../interiors/engine.js";
import { canvasPlane, drawLines, tone } from "../interiors/fx.js";
import { bakeBoxes, wallTrim } from "../interiors/dress.js";
import * as kit from "../shops/kit.js";
import { openCard, cardTick, cardOpen, closeCard, cardSay } from "../shops/card.js";
import * as H from "../../hud.js";
import { PHONES, BY_ID, ADDS, CASES, L, SIGN, LOGO } from "./data.js";
import * as R from "./rules.js";
import { SV, buyPhone, getCase, model, caseHex } from "./state.js";
import { drawKumquat, drawScreen, svgPhone } from "./art.js";

export const ROOM_ID = "phonestore";
const W = 10, D = 9, WALL = 4.6;          // (tall and airy — and the from-above camera of a card stays under the light strips)
const DOOR = { x: 0, z: -D / 2 + 0.2 };
function roomKit() {
    const g = new THREE.Group(); g.name = "PhonestoreRoomKit";
    const d = new THREE.Object3D(); d.name = "Spot_door"; d.position.set(DOOR.x, 0, DOOR.z); g.add(d);
    const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(DOOR.x, 0, DOOR.z + 1.0); g.add(l);
    return g;
}
models.phonestore_roomkit = models.phonestore_roomkit || roomKit();
const pick = a => a[Math.floor(Math.random() * a.length)];
const DEMO = [
    "She opens the camera. It's facing her. She closes the camera.",
    "She types 'hi' and the phone suggests 'Hi Ima, I'm on my way' — it's never been more right.",
    "The demo phone has 4,000 photos of the same latte. Somebody here loves that latte.",
    "She swipes. She swipes again. She is now in the settings of the settings.",
];

function build(rt) {
    if (ctx.G) ctx.G.hint = null;
    const mats = new Map();
    const M = (c, o) => { const k = c + (o ? JSON.stringify(o) : ""); if (!mats.has(k)) mats.set(k, rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6 }, o || {})))); return mats.get(k); };
    const groups = new Map();
    let grp = "shell";
    const box = (c, x0, x1, y0, y1, z0, z1, keep = false) => {
        const g = rt.own(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0));
        const m = new THREE.Mesh(g, typeof c === "string" ? M(c) : c);
        m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.receiveShadow = true; rt.add(m);
        if (!keep && typeof c === "string") { if (!groups.has(grp)) groups.set(grp, []); groups.get(grp).push(m); }
        return m;
    };
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 };
    rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    // ── the shell: a pale stone floor (a canvas grid), white walls, a low glass sill on the street side, light strips ──
    const tile = canvasPlane(rt.set, 2, 2, (g, w) => { g.fillStyle = "#E9E6E1"; g.fillRect(0, 0, w, w); g.strokeStyle = "#D6D1CA"; g.lineWidth = 3; g.strokeRect(0, 0, w, w); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(w * 0.08, w * 0.08, w * 0.4, w * 0.4); }, { px: 128 });
    const ft = tile.mesh.material.map; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(W / 1.5, D / 1.5);
    box(rt.own(new THREE.MeshStandardMaterial({ color: "#ffffff", map: ft, roughness: 0.35, metalness: 0.05 })), -W / 2, W / 2, -0.06, 0, -D / 2, D / 2, true);
    wallTrim(box, { W, D, H: WALL, wall: "#F7F8FA", dado: false, tone: "#5E6A72" });
    box("#F7F8FA", -W / 2, W / 2, 0, WALL, D / 2, D / 2 + 0.14);
    box("#F4F5F7", -W / 2 - 0.14, -W / 2, 0, WALL, -D / 2, D / 2);
    box("#F4F5F7", W / 2, W / 2 + 0.14, 0, WALL, -D / 2, D / 2);
    box("#DDE3E8", -W / 2, DOOR.x - 0.8, 0, 0.45, -D / 2 - 0.06, -D / 2 + 0.06); box("#DDE3E8", DOOR.x + 0.8, W / 2, 0, 0.45, -D / 2 - 0.06, -D / 2 + 0.06);
    col("back", -W, W, D / 2 - 0.1, D / 2 + 0.5); col("f1", -W, DOOR.x - 0.8, -D / 2 - 1, -D / 2 + 0.12); col("f2", DOOR.x + 0.8, W, -D / 2 - 1, -D / 2 + 0.12);
    // the light strips (an emissive white: not baked, they glow)
    const strip = M("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.9, roughness: 1 });
    for (const x of [-2.8, 0, 2.8]) box(strip, x - 0.08, x + 0.08, WALL - 0.08, WALL - 0.02, -D / 2 + 0.6, D / 2 - 0.6, true);
    // ── the two long tables (pale wood on white legs) ──
    const wood = "#E2CDA6", leg = "#F2F2F2";
    const tables = [[-3.6, -2.1], [2.1, 3.6]], tz0 = -2.4, tz1 = 1.6;
    for (const [x0, x1] of tables) {
        grp = "table" + x0;
        box(wood, x0, x1, 0.86, 0.92, tz0, tz1);
        for (const z of [tz0 + 0.15, tz1 - 0.15]) box(leg, x0 + 0.1, x1 - 0.1, 0, 0.86, z - 0.04, z + 0.04);
        col("table" + x0, x0 - 0.05, x1 + 0.05, tz0 - 0.05, tz1 + 0.05);
    }
    // ── the phones: one stand per model on the LEFT table (they lift when she looks at them on the card); demo units right ──
    rt.data.phones = {};
    const scrTex = (k) => {
        const p = canvasPlane(rt.set, 0.075, 0.15, (g, w, h) => drawScreen(g, 0, 0, w, h, k), { px: 64, lit: true });
        return p.mesh;
    };
    const stand = M("#CFD8DC", { metalness: 0.4, roughness: 0.35 });
    const phoneObj = (p, k, cs = null) => {
        const g = new THREE.Group();
        const body = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.085, 0.165, 0.012)), M(p.finish[0], { metalness: 0.35, roughness: 0.3 }));
        g.add(body);
        const s = scrTex(k); s.position.z = 0.0065; g.add(s);
        if (cs) { const c = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.095, 0.175, 0.01)), M(cs)); c.position.z = -0.006; g.add(c); }
        return g;
    };
    PHONES.forEach((p, i) => {
        const z = tz0 + 0.55 + i * 0.95, x = -2.85;
        grp = "stands";
        box(stand, x - 0.05, x + 0.05, 0.92, 0.95, z - 0.06, z + 0.06, true);
        const ph = phoneObj(p, i);
        // (on its stand, leaning back a little; the holder turns the screen toward +x: the aisle she walks down)
        const holder = new THREE.Group(); holder.position.set(x, 1.03, z); holder.rotation.y = Math.PI / 2;
        ph.rotation.set(-0.38, 0, 0); holder.add(ph);
        rt.add(holder);
        rt.data.phones[p.id] = { obj: holder, y0: 1.03, lift: 0, spin: 0 };
        // the little price card in front of it (its name + what it adds)
        const card = canvasPlane(rt.set, 0.34, 0.16, (g, w, h) => {
            g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h);
            drawLines(g, p.name.replace("Kumquat ", ""), w / 2, h * 0.34, h * 0.22, "#263238");
            drawLines(g, p.adds ? ADDS[p.adds].short : "Every app you have", w / 2, h * 0.72, h * 0.16, "#E8590C");
        }, { px: 256 });
        card.mesh.position.set(x + 0.34, 0.925, z); card.mesh.rotation.set(-Math.PI / 2, 0, Math.PI / 2); rt.add(card.mesh);
    });
    const PC = ctx.computer && ctx.computer.on && ctx.computer.shelf;          // (💻 Kumquat's computers take the back half of the demo table: features/computer/kumquatstore.js)
    for (let i = 0; i < (PC ? 4 : 8); i++) {
        const p = PHONES[(i % 3) + 1], z = tz0 + 0.35 + (i >> 1) * 0.95 + (i & 1) * 0.35, x = 2.85 + ((i & 1) ? 0.25 : -0.25);
        const ph = phoneObj(p, i + 2, i % 4 === 1 ? CASES[1 + (i % 5)].hex : null);
        const holder = new THREE.Group(); holder.position.set(x, 0.935, z); holder.rotation.set(-Math.PI / 2, 0, (i & 1) ? 0.25 : -0.2);
        holder.add(ph); rt.add(holder);
    }
    // ── the logo wall: the kumquat + KUMQUAT, lit ──
    const logo = canvasPlane(rt.set, 4.2, 2.2, (g, w, h) => {
        g.fillStyle = "#F7F8FA"; g.fillRect(0, 0, w, h);
        drawKumquat(g, w / 2, h * 0.4, h * 0.62);
        drawLines(g, SIGN[0], w / 2, h * 0.86, h * 0.13, "#37474F", { weight: 600 });
    }, { px: 512, lit: true });
    logo.mesh.position.set(0, 3.25, D / 2 - 0.07); logo.mesh.rotation.y = Math.PI; rt.add(logo.mesh);   // (high: the letters stay out of Dovi's talking portrait)
    // ── the case wall (the right wall, toward the back): a pegboard of cases in every colour ──
    const caseWall = canvasPlane(rt.set, 2.6, 1.4, (g, w, h) => {
        g.fillStyle = "#ECEFF1"; g.fillRect(0, 0, w, h);
        g.fillStyle = "#CFD8DC"; for (let y = 10; y < h; y += 16) for (let x = 10; x < w; x += 16) g.fillRect(x, y, 2, 2);
        const cols = CASES.filter(c => c.hex).map(c => c.hex);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) {
            const x = 14 + c * (w - 28) / 9, y = 14 + r * (h - 20) / 3, cw = (w - 28) / 9 - 10, ch = (h - 20) / 3 - 12;
            g.fillStyle = cols[(r * 9 + c) % cols.length]; g.beginPath(); g.roundRect(x, y, cw, ch, 8); g.fill();
            g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.roundRect(x + cw * 0.12, y + ch * 0.06, cw * 0.32, ch * 0.2, 4); g.fill();
        }
        drawLines(g, "CASES", w / 2, h - 8, 10, "#90A4AE");
    }, { px: 512 });
    caseWall.mesh.position.set(W / 2 - 0.07, 1.75, 2.6); caseWall.mesh.rotation.y = -Math.PI / 2; rt.add(caseWall.mesh);
    // ── the Maven Bar: a long white bar with a wood top, four stools ──
    grp = "bar";
    box("#FAFAFA", -2.3, 2.3, 0, 1.0, 3.0, 3.5); box(wood, -2.4, 2.4, 1.0, 1.06, 2.9, 3.6);
    for (const x of [-1.5, -0.5, 0.5, 1.5]) { box("#B0BEC5", x - 0.03, x + 0.03, 0, 0.72, 2.43, 2.49); box("#FAFAFA", x - 0.2, x + 0.2, 0.72, 0.78, 2.26, 2.66); }
    col("bar", -2.45, 2.45, 2.85, 3.65);
    const barSign = canvasPlane(rt.set, 1.4, 0.26, (g, w, h) => { g.fillStyle = "#FF8A3D"; g.fillRect(0, 0, w, h); drawLines(g, "THE MAVEN BAR", w / 2, h / 2, h * 0.5, "#ffffff"); }, { px: 256, lit: true });
    barSign.mesh.position.set(0, 0.6, 2.88); barSign.mesh.rotation.y = Math.PI; rt.add(barSign.mesh);
    // a tablet on the bar (the Maven's), a box of phones
    box(M("#263238"), 0.7, 1.0, 1.06, 1.075, 3.1, 3.3, true);
    rt.pointLight("store", "#ffffff", 7, 13).position.set(0, 3.1, -0.5);
    rt.pointLight("bar", "#fff4e6", 4, 8).position.set(0, 2.8, 2.6);
    for (const [name, list] of groups) bakeBoxes(rt, list, name === "shell");
    // ── the people: Dovi behind the bar, Rivky the Maven at the phones table, a shopper at the demo table ──
    const tee = { Top: "#FF8A3D", Bottom: "#37474F" };
    rt.person("maven", "npcMan", { x: 0, z: 4.0, ry: Math.PI }, { name: L.maven, colors: tee });
    rt.person("maven2", "npcWoman", { x: -4.25, z: -0.3, ry: Math.PI / 2 }, { name: "Rivky the Maven", colors: { Top: "#FF8A3D", Bottom: "#455A64" } });
    rt.person("shopper", "npcMan", PC ? { x: 4.12, z: -1.1, ry: -Math.PI / 2 } : { x: 1.6, z: 0.2, ry: Math.PI / 2 }, { name: "a man trying every phone", colors: { Top: "#37474F", Bottom: "#212121" } });
    kit.bell();
    rt.data.did = false;
    rt.timers.push({ once: true, t: 1.1, gate: false, fn: () => { const o = rt.byId.maven; if (o && !rt.disposed) kit.react(o.p, "phonestore", "enter", t => rt.bubble(t, o.p.obj, 2.8), { enter: L.hi }); } });
    rt.every(9, 15, rt2 => { const s = rt2.byId.shopper; if (s && !rt2.busy) rt2.bubble(pick(["This one's faster. I can feel it.", "Is this the new one or the old new one?", "*taps* …*taps harder*"]), s.p.obj, 2.4); });
    // ── what she can do ──
    if (PC) PC(rt);
    rt.hot({ id: "phones", x: -1.75, z: -0.4, r: 1.5, label: L.table, action: rt2 => phonesCard(rt2) });
    rt.hot({ id: "maven", x: 0, z: 2.25, r: 1.3, who: "maven", label: L.talk, action: rt2 => ask(rt2) });
    rt.hot({ id: "demo", x: 1.75, z: -1.2, r: 1.2, label: "📱 Try a demo phone", action: rt2 => { tone(880, 0.05, "sine", 0.06); rt2.data.did = true; return rt2.say("", pick(DEMO), { emoji: "📱", color: "#FF8A3D" }); } });
}

// Dovi asks what she's after (she gets what she came for: one short menu, "not now" goes back out)
async function ask(rt) {
    const o = rt.byId.maven;
    const X = ctx.computer && ctx.computer.on && ctx.computer.mavenRows ? ctx.computer.mavenRows() : [], T = ["📱 A new phone", "🎨 A case", "💬 Just saying hi", "Not now"]; T.splice(2, 0, ...X.map(x => x[0]));
    let i = await rt.choose(L.maven, pick(["What can I do for you?", "What are we upgrading today?", "Phone? Case? Existential advice?"]),
        T, { emoji: "🍊", color: "#FF8A3D", person: o });
    if (X[i - 2]) return X[i - 2][1](rt); if (i > 1) i -= X.length;
    if (i === 0) return phonesCard(rt);
    if (i === 1) return casesCard(rt);
    if (i === 2) { rt.data.did = true; return rt.say(L.maven, pick(L.hi), { emoji: "🍊", color: "#FF8A3D", person: o }); }
    return null;
}

/** A model's "what it adds" on the phones card: its headline + any `also` whose feature is live (a gated one — "needs" —
 *  only while features/purpose's errands layer is on). */
export function effLine(p) {
    const live = k => { const A = ADDS[k]; return !!A && (A.gate !== "purpose" || !!(ctx.purpose && ctx.purpose.needsOn)); };
    if (!p.adds) return `<span class="sp-eff">Every app you have now</span>`;
    return [p.adds].concat(p.also || []).filter(live).map(k => `<span class="sp-eff">${ADDS[k].icon} ${ADDS[k].name}</span>`).join(" ");
}
const svgFor = (p, cs) => `<span class="pst-ph">${svgPhone(p, cs, 46)}</span>`;
function phoneTiles(rt) {
    const say = t => { const o = rt.byId.maven; if (o && !rt.disposed) rt.bubble(t, (rt.byId.maven2 || o).p.obj, 3.2); };
    return PHONES.map(p => ({
        id: p.id, kind: "phone", icon: svgFor(p, null), name: p.name.replace("Kumquat ", ""),
        price: () => (SV.owned.includes(p.id) ? null : R.priceFor(SV, p.id)),
        was: () => (R.tradeIn(SV, p.id) > 0 ? p.price : null),
        state: () => (SV.model === p.id ? "placed" : SV.owned.includes(p.id) ? "owned" : R.whyNot(SV, p.id) === "lower" ? "na" : "buy"),
        tag: () => (SV.model === p.id ? L.yours : R.whyNot(SV, p.id) === "lower" ? "Older" : ""),
        desc: () => `<b>${p.name}</b> ${effLine(p)}${R.tradeIn(SV, p.id) > 0 ? ` <span class="sp-has">${L.trade.replace("{off}", R.tradeIn(SV, p.id))}</span>` : ""}<br><small>${p.line}</small>`,
        act: () => { if (SV.owned.includes(p.id) && SV.model !== p.id) { R.use(SV, p.id); emit("phonestore:model", { id: p.id }); } },
        buy: () => {
            const r = buyPhone(p.id);
            if (r.ok) {
                kit.till(); rt.data.did = true;
                const ph = rt.data.phones[p.id];
                if (ph) { ph.spin = 1.2; rt.burst({ x: ph.obj.position.x, y: 1.3, z: ph.obj.position.z }, ["#FF8A3D", "#FFFFFF", "#43A047"], 16, 1.8, 0.05); }
                say(pick(L.bought));
                H.toast(`📱 ${p.name} — ${p.adds ? ADDS[p.adds].name : ""}`, "gold", { prio: 3, key: "phonestore" });
            }
            return r;
        },
    }));
}
export function phonesCard(rt) {
    return rt.runMode({
        start() {
            rt.focusAt = FOCUS.phones;
            openCard({
                title: `<span class="pst-brand">KUMQUAT</span> · Phones`, tiles: phoneTiles(rt), focus: nextUp(),
                head: () => `In your hand: <b>${model().name}</b>`,
                onFocus: id => { rt.data.focus = id; },
                onPoor: () => { const o = rt.byId.maven2 || rt.byId.maven; if (o) rt.bubble(L.poor, o.p.obj, 2.6); },
            });
        },
        update(r, dt, P) { return !cardTick(P); },
        stop() { if (cardOpen()) closeCard(true); rt.data.focus = null; rt.focusAt = null; },
    });
}
const nextUp = () => { const t = model().tier, n = PHONES.find(p => p.tier === t + 1); return n ? n.id : model().id; };

function caseTiles(rt) {
    const o = () => rt.byId.maven;
    return CASES.map(c => ({
        id: c.id, kind: "phonecase", icon: svgFor(model(), c.hex), name: c.name,
        price: () => (SV.cases.includes(c.id) ? null : c.price),
        state: () => (SV.case === c.id ? "placed" : SV.cases.includes(c.id) ? "owned" : "buy"),
        desc: () => (c.id === "none" ? "<b>No case</b> <small>Living dangerously.</small>" : `<b>${c.name}</b> <small>On your phone + in your hand.</small>`),
        act: () => { if (SV.cases.includes(c.id) && SV.case !== c.id) { getCase(c.id); tone(660, 0.06, "triangle", 0.07); } },
        buy: () => { const r = getCase(c.id); if (r.ok) { kit.till(); rt.data.did = true; const p = o(); if (p) rt.bubble(pick(L.caseOn), p.p.obj, 2.8); } return r; },
    }));
}
export function casesCard(rt) {
    return rt.runMode({
        start() { rt.focusAt = FOCUS.bar; openCard({ title: `<span class="pst-brand">KUMQUAT</span> · Cases`, tiles: caseTiles(rt), focus: SV.case, head: () => `On your <b>${model().name}</b>` }); },
        update(r, dt, P) { return !cardTick(P); },
        stop() { if (cardOpen()) closeCard(true); rt.focusAt = null; },
    });
}
// (where a card's camera looks: the phones on the left table · the Maven Bar + the case wall)
const FOCUS = { phones: new THREE.Vector3(-2.85, 1.0, -0.3), bar: new THREE.Vector3(1.2, 1.1, 3.0) };

const DEF = defineInterior({
    id: ROOM_ID, name: "Kumquat", short: "Kumquat", emoji: "📱", title: "📱 KUMQUAT", tagline: SIGN[1],
    model: "phonestore_roomkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3",
    light: "indoor", sky: "#eef2f5",
    bounds: { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 },
    // (yaw π: a card's from-above shot looks from the street side IN — at the tables, the bar, the logo; lookY low: the thing
    //  she's buying sits above the card)
    cam: { dist: 6.6, height: 3.9, yaw: Math.PI, lookY: 0.35 },
    build(rt) { build(rt); },
    tick(rt, dt) {
        // the phone she looks at on the card lifts off its stand and turns; a new one spins once
        const ph = rt.data.phones || {};
        for (const id of Object.keys(ph)) {
            const q = ph[id], want = rt.data.focus === id ? 1 : 0;
            q.lift += (want - q.lift) * Math.min(1, dt * 8);
            q.obj.position.y = q.y0 + q.lift * 0.12;
            if (q.spin > 0) { q.spin = Math.max(0, q.spin - dt); q.obj.rotation.y = Math.PI / 2 + (1.2 - q.spin) / 1.2 * Math.PI * 2; }
            else q.obj.rotation.y = Math.PI / 2 + q.lift * Math.sin((rt.t || 0) * 1.6) * 0.25;
        }
        const o = rt.byId.maven, Lp = rt.lulu && rt.lulu.obj.position, d = rt.spots.door;
        if (!o || !Lp) return;
        if (!rt.busy && !rt.mode) kit.watch(o.p, Lp.x, Lp.z, dt, 2.5);
        if (d && !rt.data.byeSaid && rt.t > 3 && Math.hypot(Lp.x - d.x, Lp.z - d.z) < 1.4) {
            rt.data.byeSaid = true;
            rt.bubble(pick(rt.data.did ? L.bye : L.nothing), o.p.obj, 2.4);
        }
    },
});
export { DEF };
