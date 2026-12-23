// features/richcrime/office.js — 🤫 MR. FEIFER, who arranges things for people with too much money. A front on Avenue M that says MAILBOXES: one
// small room, four hundred brass doors (every one of them a company), a desk far too big for it, and a man who whispers. He ASKS (golden rule 13).
//   somewhere quiet for her money → a name for the company, one sheet of paper, a seaplane (island.js) · send · bring home · have another look
import * as THREE from "three";
import { ctx, on, emit, hook, setState } from "../../core/ctx.js";
import { addGoneSign } from "../storefronts/assign.js";
import { defineInterior } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { kit, shell, sign } from "../wallst/kit.js";
import { S, live, here, holy, wallet, pick } from "./state.js";
import { FEIFER as F, ISLE, SWITCH } from "./data.js";
import * as M from "./hidden.js";
import * as R from "./rules.js";
import { fly, step } from "./island.js";
import * as J from "./run.js";

export const ROOM = "richOffice", TAG = "richcrime", RM = { W: 6.6, D: 7.4, H: 3.3 };
/** Other pieces of his business (cousin.js): fn(rt) → [{ label, run }] */
export const ROWS = [];
kit("rich_officekit", RM.D);
const hashed = (i, n = 1) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
const FIRMS = ["NOT A BOAT LLC", "KUGEL & NO KUGEL", "THIRD COUSIN INC", "HE'S NOT IN", "BOX 212 (HORSE)", "SHH LTD", "A DENTIST", "ALSO A DENTIST", "SAME DENTIST", "UMBRELLAS", "WHO WANTS TO KNOW", "PLAIN ENVELOPES", "NOBODY & SONS", "HERRING HOLDINGS", "DON'T CALL CO"];
/** A wall of little brass doors, drawn once: a number each, a name on some, a keyhole, a slot. */
function wall(g, w, h, seed) {
    g.fillStyle = "#4A3420"; g.fillRect(0, 0, w, h); const cw = w / Math.round(w / 74), ch = h / Math.round(h / 58); let i = 0;
    for (let y = 0; y < h - 4; y += ch) for (let x = 0; x < w - 4; x += cw, i++) {
        const a = hashed(i, seed), c = ["#C99A3F", "#BE8D35", "#D4A84E", "#B5832E"][Math.floor(a * 4)], G = g.createLinearGradient(x, y, x, y + ch); G.addColorStop(0, "#E9C878"); G.addColorStop(0.18, c); G.addColorStop(1, "#8E6522");
        g.fillStyle = G; g.beginPath(); g.roundRect(x + 3, y + 3, cw - 6, ch - 6, 5); g.fill(); g.strokeStyle = "rgba(60,38,12,.75)"; g.lineWidth = 2; g.stroke();
        g.fillStyle = "#3A2710"; g.font = "800 13px Arial, sans-serif"; g.textAlign = "left"; g.fillText(String(seed * 100 + i + 1), x + 9, y + 18); g.beginPath(); g.arc(x + cw - 14, y + ch * 0.62, 4, 0, 7); g.fill(); g.fillRect(x + cw - 15.5, y + ch * 0.62, 3, 9);
        if (a > 0.45) { g.fillStyle = "#FFF6DC"; g.fillRect(x + 8, y + ch * 0.5, cw - 32, 15); g.fillStyle = "#3A2710"; g.font = "700 8.5px Arial, sans-serif"; g.fillText(FIRMS[Math.floor(hashed(i, seed + 7) * FIRMS.length)], x + 10, y + ch * 0.5 + 11, cw - 36); }
    }
}
function build(rt) {
    const { W, D, H } = RM, K = shell(rt, { W, D, H, floor: ["#7B5B3F", "#6B4D33"], wall: "#4A3420", side: "#4A3420", front: "#5D4037", frontGlass: false, strips: false, shine: false, dado: false, tone: "#2E1D0E", tileM: 1.1 });
    sign(rt, W - 0.1, H - 0.3, 0, H / 2 - 0.02, D / 2 - 0.05, Math.PI, (g, w, h) => wall(g, w, h, 1), false, 1024); for (const s of [-1, 1]) sign(rt, D - 0.3, H - 0.3, s * (W / 2 - 0.05), H / 2 - 0.02, 0, -s * Math.PI / 2, (g, w, h) => wall(g, w, h, s > 0 ? 2 : 3), false, 1024);
    // some of them are open: a little door swung out, an envelope that won't fit
    K.group("boxes"); for (const [x, y, a] of [[-2.1, 1.9, 0.5], [1.7, 2.3, 0.7], [2.5, 1.35, 0.3], [-1.2, 2.55, 0.9]]) { K.box("#D4A84E", x - 0.02, x + 0.0, y - 0.09, y + 0.09, D / 2 - 0.28, D / 2 - 0.06); K.box("#2A1B0C", x, x + 0.24, y - 0.09, y + 0.09, D / 2 - 0.075, D / 2 - 0.05); K.box("#F6EFDD", x + 0.05, x + 0.21, y - 0.05 + a * 0.02, y - 0.02 + a * 0.02, D / 2 - 0.3, D / 2 - 0.06); }
    // the desk: it came in before the walls did
    K.group("desk"); K.box("#3B2314", -2.15, 2.15, 0, 0.72, 0.75, 1.75); K.box("#5A3820", -2.3, 2.3, 0.72, 0.8, 0.62, 1.88); K.box("#1E5B3E", -1.1, 1.1, 0.8, 0.806, 0.78, 1.6); for (const x of [-1.6, 0, 1.6]) { K.box("#4A2D18", x - 0.42, x + 0.42, 0.1, 0.62, 0.725, 0.755); K.cyl("#C99A3F", x, 0.715, 0.03, 0.03, 0.34, 0.4, 8); } K.col("desk", -2.4, 2.4, 0.55, 2.0);
    // the lamp, the stamps, the pen, a globe with one island on it in felt pen
    K.group("things"); K.cyl("#C99A3F", -1.55, 1.2, 0.1, 0.13, 0.8, 0.84, 14); K.cyl("#C99A3F", -1.55, 1.2, 0.015, 0.015, 0.84, 1.18, 6); K.box("#1E7A4C", -1.77, -1.33, 1.16, 1.28, 1.1, 1.3); K.box("#FFF1B8", -1.74, -1.36, 1.145, 1.162, 1.12, 1.28);
    for (const [x, c] of [[0.75, "#8E2A2A"], [0.9, "#2A4A8E"], [1.05, "#2A7A3A"]]) { K.cyl(c, x, 1.05, 0.045, 0.045, 0.8, 0.83, 10); K.cyl("#3B2314", x, 1.05, 0.02, 0.028, 0.83, 0.92, 8); } K.box("#F6EFDD", -0.35, 0.2, 0.806, 0.815, 0.95, 1.4); K.box("#F6EFDD", 0.3, 0.55, 0.806, 0.83, 1.2, 1.5);
    K.cyl("#3B2314", 1.6, 1.25, 0.13, 0.16, 0.8, 0.85, 14); K.cyl("#C99A3F", 1.6, 1.25, 0.018, 0.018, 0.85, 0.95, 6);
    { const gl = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.21, 22, 16)), rt.own(new THREE.MeshStandardMaterial({ map: rt.own(globe()), roughness: 0.5 }))); gl.position.set(1.6, 1.15, 1.25); gl.rotation.z = 0.3; gl.castShadow = true; rt.add(gl); rt.data.globe = gl; }
    // two chairs that don't match, a plastic palm, a filing cabinet with a teapot, a clock with no hands
    K.group("chairs"); for (const [x, c] of [[-0.75, "#8E2A2A"], [0.75, "#2E5E4E"]]) { K.box(c, x - 0.25, x + 0.25, 0.4, 0.48, -0.75, -0.27); K.box(c, x - 0.25, x + 0.25, 0.5, 1.0, -0.79, -0.73); for (const [a, b] of [[-0.2, -0.7], [0.2, -0.7], [-0.2, -0.32], [0.2, -0.32]]) K.box("#3B2314", x + a - 0.02, x + a + 0.02, 0, 0.4, b - 0.02, b + 0.02); K.col("chair" + x, x - 0.3, x + 0.3, -0.85, -0.25); }
    K.group("palm"); K.cyl("#B5532E", -2.75, -2.6, 0.2, 0.15, 0, 0.34, 12); K.cyl("#8D6E4B", -2.75, -2.6, 0.035, 0.05, 0.34, 1.3, 7); for (let i = 0; i < 7; i++) { const a = i * 0.9, m = K.cyl("#3FA36B", -2.75 + Math.cos(a) * 0.22, -2.6 + Math.sin(a) * 0.22, 0.02, 0.07, 1.2, 1.75, 5); m.rotation.set(Math.sin(a) * 1.05, 0, -Math.cos(a) * 1.05); } K.col("palm", -3.1, -2.4, -2.9, -2.3);
    K.group("files"); K.box("#6E7B74", 2.35, 3.0, 0, 1.25, -2.95, -2.35); for (const y of [0.32, 0.72, 1.1]) { K.box("#5D6962", 2.33, 2.36, y - 0.15, y + 0.13, -2.9, -2.4); K.box("#C9CFCB", 2.3, 2.34, y - 0.02, y + 0.02, -2.72, -2.58); } K.cyl("#EDE3D0", 2.66, -2.65, 0.1, 0.12, 1.25, 1.42, 12); K.cyl("#EDE3D0", 2.66, -2.65, 0.03, 0.03, 1.42, 1.47, 8); K.col("files", 2.25, 3.1, -3.05, -2.25);
    K.bake(); sign(rt, 0.62, 0.62, -2.05, 2.72, -D / 2 + 0.09, 0, (g, w, h) => { g.fillStyle = "#4A3420"; g.fillRect(0, 0, w, h); g.fillStyle = "#F6EFDD"; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.lineWidth = w * 0.05; g.strokeStyle = "#C99A3F"; g.stroke(); g.fillStyle = "#3A2710"; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(w / 2 + Math.cos(i * 0.5236) * w * 0.36, h / 2 + Math.sin(i * 0.5236) * w * 0.36, w * 0.022, 0, 7); g.fill(); } }, false, 256);
    rt.pointLight("lamp", "#FFD48A", 5, 6).position.set(-1.4, 1.75, 0.9); rt.pointLight("room", "#FFC98A", 5.5, 10).position.set(0.4, H - 0.5, -0.9);
    rt.person("feifer", "npcMan", { x: 0, z: 2.45, ry: Math.PI }, { name: F.name, colors: { Top: "#6D5B45", Bottom: "#3E3226", Hair: "#B9B2A6" }, scale: 0.9 });
    rt.hot({ id: "feifer", x: 0, z: 0.05, r: 1.45, who: "feifer", label: `💬 ${F.name}`, action: r => ask(r) });
    rt.every(9, 17, r => { const p = r.byId.feifer; if (p && !r.busy) r.bubble(pick(F.bubble), p.p.obj, 2.8); });
    if (S.run && S.run.state !== "out") rt.timers.push({ once: true, t: 0.8, gate: false, fn: () => { if (!rt.disposed) J.settle(rt).catch(e => console.error("[richcrime] settle", e)); } });
    else rt.timers.push({ once: true, t: 1.2, gate: false, fn: () => { const p = rt.byId.feifer; if (p && !rt.disposed && !rt.busy) rt.bubble(pick(F.hi), p.p.obj, 3.4); } });
}
function globe() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#6FA8C9"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#C9B47A";
    for (const [x, y, w, h] of [[30, 34, 34, 22], [44, 72, 16, 28], [122, 30, 40, 18], [128, 58, 24, 30], [176, 32, 48, 26], [206, 84, 20, 12]]) { g.beginPath(); g.ellipse(x, y, w / 2 + 6, h / 2 + 4, 0.2, 0, 7); g.fill(); }
    g.strokeStyle = "#D32F2F"; g.lineWidth = 3; g.beginPath(); g.arc(88, 60, 8, 0, 7); g.stroke(); g.fillStyle = "#D32F2F"; g.beginPath(); g.arc(88, 60, 2.4, 0, 7); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ── he asks ──
const O = rt => ({ emoji: F.emoji, color: F.color, person: rt.byId.feifer });
async function ask(rt) {
    for (let g = 0; g < 6 && !rt.disposed; g++) {
        const o = O(rt), I = M.isle(), rows = [];
        if (SWITCH.isle) {
            if (!I) rows.push([F.rows.isle, () => sell(rt, o)]);
            else if (I.found || I.frozen) rows.push([F.rows.more, () => rt.say(F.name, F.frozen, o)]);
            else if (I.paper === "hand") rows.push(["\"I still have the paper\"", () => go(rt, 0)]);
            else if (I.paper === "gone") rows.push([F.rows.home, () => paper(rt, o)]);
            else { rows.push([F.rows.more, () => more(rt, o)]); if (I.n) rows.push([F.rows.home, () => back(rt, o)]); rows.push([F.rows.visit(ISLE.trip), () => go(rt, ISLE.trip, o)]); }
        }
        for (const r of J.rows(rt, () => carry(rt))) rows.push([r.label, () => r.run(rt, o)]);
        for (const f of ROWS) for (const r of f(rt) || []) rows.push([r.label, () => r.run(rt, o)]);
        const joke = rt.data.joke ? "loud" : "boxes"; rows.push([F.rows[joke], async () => { rt.data.joke = 1; if (joke === "loud") tone(180, 0.1, "square", 0.05); await rt.say(F.name, pick([].concat(F[joke])), o); return true; }]);
        rows.push([F.rows.no, null]);
        const i = await rt.choose(F.name, F.ask, rows.map(r => r[0]), o), run = i >= 0 ? rows[i][1] : null; if (!run || rt.disposed) return; if (!(await run())) return;
    }
}
async function sell(rt, o) {
    const p = rt.byId.feifer.p; p.act("look"); await rt.say(F.name, F.money, o); await rt.say(F.name, F.pitch, o);
    for (let g = 0; g < 3; g++) {
        const i = await rt.choose(F.name, F.offer(ISLE.open), F.offerOpts(ISLE.open), o); if (i === 1) { p.act("laugh"); await rt.say(F.name, F.legal, o); continue; } if (i !== 0) return true;
        if (wallet.coins < ISLE.open) { p.act("shrug"); await rt.say(F.name, F.broke, o); return true; }
        const j = await rt.choose(F.name, F.nameAsk, F.names, o), name = F.names[Math.max(0, j)]; if (rt.disposed || !M.buy(name)) return true; tone(520, 0.08, "triangle", 0.1, 330);
        p.act("write"); await rt.say(F.name, F.named(name), o); await rt.say(F.name, F.outBack, o); return go(rt, 0);
    }
    return true;
}
async function more(rt, o) {
    const n = wallet.coins, L = ISLE.sums.filter(x => x <= n); if (n >= ISLE.least && !L.includes(n)) L.push(n); if (!L.length) { await rt.say(F.name, F.broke, o); return true; }
    const i = await rt.choose(F.name, F.how(M.amount() ? M.fmt(M.amount()) : 0), L.map(x => `${F.sums[ISLE.sums.indexOf(x)] || F.all} · ${x}`).concat(["Not now"]), o); if (i < 0 || i >= L.length) return true;
    const k = M.send(L[i]); if (!k) { await rt.say(F.name, F.broke, o); return true; } tone(300, 0.2, "sine", 0.06, 140); rt.byId.feifer.p.act("pocket"); await rt.say(F.name, F.sent(M.fmt(k)), o); return true;
}
async function back(rt, o) {
    const h = M.amount(), b = R.home(h), i = await rt.choose(F.name, F.homeAsk(M.fmt(h), M.fmt(b)), F.homeOpts(M.fmt(b)), o); if (i !== 0) return true;
    M.bring(); tone(660, 0.1, "triangle", 0.1); rt.byId.feifer.p.act("give"); await rt.say(F.name, F.homeDone, o); return true;
}
async function paper(rt, o) {
    const c = Math.ceil(M.amount() * ISLE.newPaper), i = await rt.choose(F.name, F.noPaper, F.paperOpts(c), o); if (i === 0) { M.reprint(true); rt.byId.feifer.p.act("show"); await rt.say(F.name, F.paperNew, o); return true; }
    if (i === 1) { M.reprint(false); return go(rt, 0); } return true;
}
/** Out to the island with somebody's envelope, and back into this very room. */
function carry(rt) { const f = STORE.f, back = () => step(ROOM, { exit: () => street(f), door: ROOM, from: "office" }, () => street(f)); rt.opts.exit = () => fly({ back }); rt.leave(); return false; }
async function go(rt, price, o) {
    if (price && !wallet.spend(price)) { await rt.say(F.name, F.broke, o || O(rt)); return true; }
    const f = STORE.f; rt.opts.exit = () => fly({ back: () => street(f) }); rt.leave(); return false;
}

// ── the front on Avenue M (one that was CLOSED for good: nobody loses a shop to it) ──
export const STORE = { f: null };
addGoneSign((f, memo) => { if (!live() || !SWITCH.isle || f.town !== "midwood" || f.list !== "avem" || memo.richcrime) return null; memo.richcrime = true; return { tag: TAG, lines: F.sign, style: { bg: "#EFE6D2", fg: ["#4A3420", "#8D6E4B"] } }; });
const openNow = () => !holy();
function claim() {
    const SF = ctx.storefronts, f = here() && SF && SF.debug ? SF.debug.F.list.find(x => x.st && x.st.reserved === TAG && x.door) || null : null; if (!f || STORE.f && STORE.f.id === f.id || !SF.claim) return; STORE.f = f;
    SF.claim(f.id, { get label() { return openNow() ? F.label : "🤫 Mailboxes · closed"; }, get walkIn() { return openNow() ? { id: ROOM } : null; }, enter: () => enter(f) });
    if (f.dlx != null && ctx.pins && ctx.pins.add) try { ctx.pins.add({ id: "richcrime:feifer", name: "Mailboxes", icon: "📮", cat: "town", town: ctx.town.id, local: [+f.dlx.toFixed(1), +f.dlz.toFixed(1)], sub: "keys cut, nothing else", hidden: () => !live() }); } catch (e) { /* no map */ }
}
export const street = f => { const n = f && f.door ? ctx.world.road.nearest(f.door.x, f.door.z, ctx.car.s, {}) : null; setState("footRun", { resume: "interior", door: n ? { id: "feifer:" + f.id, s: n.s, d: n.d, side: Math.sign(n.d) || 1 } : null }); };
export function enter(f = STORE.f) {
    if (!live()) return false; if (!openNow()) { const o = ctx.foot && ctx.foot.obj; if (o) ctx.foot.say(o, F.shut, 3.2); return true; }
    const reg = ctx.interiors && ctx.interiors[ROOM]; if (!reg) return false; emit("stat", { id: "feiferVisits", n: 1 }); if (ctx.pins && ctx.pins.discover) try { ctx.pins.discover("richcrime:feifer"); } catch (e) { /* */ }
    return reg.enter({ exit: () => street(f), door: ROOM, from: "foot" });
}
on("town:built", claim); on("town:enter", claim); on("town:leave", () => { STORE.f = null; });
let t = 0; hook("hud", dt => { t -= dt || 0.033; if (t > 0) return; t = 1.5; if (ctx.town && ctx.town.active) claim(); });
defineInterior({
    id: ROOM, name: "Mailboxes", short: "the mailboxes", emoji: "🤫", title: F.title, tagline: F.tagline, model: "rich_officekit", models: ["npcMan"], music: "../story-relax.mp3", light: "indoor", sky: "#2A1B0C", ceil: RM.H - 0.2,
    bounds: { x0: -RM.W / 2 + 0.35, x1: RM.W / 2 - 0.35, z0: -RM.D / 2 + 0.4, z1: RM.D / 2 - 0.35 }, cam: { dist: 5.4, height: 3 }, build,
    tick(rt, dt) { if (rt.data.globe) rt.data.globe.rotation.y += dt * 0.35; const o = rt.byId.feifer, L = rt.lulu && rt.lulu.obj.position; if (o && L && !rt.busy) o.p.lookAt(L.x, L.z, 0.5); },
});
