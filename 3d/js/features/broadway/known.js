// features/broadway/known.js — 🌟 WHAT IT'S LIKE TO BE KNOWN: a table at the Gevaldik Grill, and police who have seen her. Both read her fame (0 … 100, career.js).
// A cop who knows her is a coin with two sides: a fan lets something go, a man who paid for row D doesn't. The pure part is `sees`; Node's test plays it.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { heal } from "../../core/driving.js";

const S = store("broadwayKnown", { day: "", let: 0, plate: 0, i: 0 });
const pick = a => a[(S.i = (S.i | 0) + 1) % a.length];
export const COP = { from: 20, most: 0.6, fan: 0.6, tired: 0.6, less: 0.5, more: 1.5 };
/** Does this officer know her, and is that good? f = her fame, let = how often today somebody already let it go (each time the next one is less charmed), a + b = two
 *  dice (0 … 1). → "fan" | "critic" | null */
export function sees(f, let_, a, b) { if (f < COP.from) return null; if (a >= COP.most * Math.min(1, f / 80)) return null; return b < COP.fan * Math.pow(COP.tired, let_) ? "fan" : "critic"; }
const SAYS = {
    fan: ["You're the RADIATOR! My mother cried. Go. GO. Slowly.", "I know you! From the thing! …I didn't see anything. I saw a STAR.", "My wife will never believe this. Drive nicely, she'll ask."],
    critic: ["I know you. I paid sixty coins for row D.", "It's you. I sat behind a HAT for four minutes because of you.", "My wife made me see it twice. TWICE."],
    ticketFan: ["For Lulu, with love. HALF. My mother has your picture.", "Sign here. No, for the TICKET. And here. That's for my mother."],
    ticketCritic: ["Name? I KNOW the name. I fell asleep to it.", "You held that note so long, I held this one longer."],
};
const roll = () => { const d = new Date().toDateString(); if (S.day !== d) { S.day = d; S.let = 0; } const f = ctx.broadway && ctx.broadway.on ? ctx.broadway.fame() : 0, k = force.k !== undefined ? force.k : sees(f, S.let, Math.random(), Math.random()); if (k === "fan") S.let++; if (k) saveSoon(); return k; };
export const force = { k: undefined };
/** 🚓 A cop on the road saw something small. second = she has had her warning. → { k, line } : a fan makes the second one a warning again; a critic makes the first
 *  one weigh more (it drains off slower). null = he has no idea who she is. (law/cops.js › notice) */
export function cop(second) { const k = roll(); if (!k || (second && k === "critic")) return null; emit("broadway:cop", { k }); return { k, line: pick(SAYS[k]) }; }
/** 👮 Officer Tuchman's ticket: → { k, by (× the fine), line } (timessq/agent.js) */
export function ticket() { const k = roll(); if (!k) return null; emit("broadway:cop", { k, ticket: true }); return { k, by: k === "fan" ? COP.less : COP.more, line: pick(SAYS[k === "fan" ? "ticketFan" : "ticketCritic"]) }; }

// ── 🥩 the Grill ──
const WHO = "Mr. Faivel (the maître d')";
/** From how known on · what the steak costs her · where he puts her · what he says. */
export const TABLES = [
    { f: 12, price: 24, label: "🥩 The table by the kitchen", hi: "You're… somebody. I can feel it. I have a table by the kitchen. You'll hear everything.", eat: ["The kitchen door hits your chair eleven times. The steak is worth nine of them."] },
    { f: 35, price: 16, label: "🥩 Your booth", hi: "From the THEATER! Of course. A booth. The man who was in it is finishing in the car.", eat: ["A man in the next booth hums your number. Badly. All of it."] },
    { f: 65, price: 0, label: "🥩 Your table", hi: "LULU! Your table! It was always your table. Those people were keeping it warm.", eat: ["Nobody brings a bill. Mr. Faivel only turns you a little, so the window can see you.", "The whole room isn't looking at you. All of them, at the same time."] },
];
export const tableFor = f => TABLES.filter(t => f >= t.f).pop() || null;
const B = { x: -5.62, z: -0.4 };          // (the middle booth: the only one nobody sits in)
function plate(rt) {                   // a white plate, a steak with its bone, a potato that knows what it's worth
    const g = new THREE.Group(), add = (geo, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(rt.own(geo), rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }))); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); return m; };
    add(new THREE.CylinderGeometry(0.24, 0.17, 0.03, 22), "#FFFFFF", 0, 0.015, 0); const s = add(new THREE.SphereGeometry(0.13, 14, 10), "#7A3B22", -0.03, 0.05, 0.02, 1.15, 0.32, 0.85); add(new THREE.CapsuleGeometry(0.018, 0.14, 3, 8), "#F3E6CF", -0.17, 0.055, 0.02).rotation.z = 1.4; add(new THREE.SphereGeometry(0.06, 12, 8), "#E3B565", 0.13, 0.06, -0.05, 1.2, 0.8, 0.9); add(new THREE.SphereGeometry(0.03, 8, 6), "#4E8F3A", 0.1, 0.05, 0.1); g.userData.steak = s; return g;
}
const _e = new THREE.Vector3();
async function dine(rt) {
    const T = tableFor(ctx.broadway.fame()); if (!T || rt.busy) return; const P = { emoji: "🤵", color: "#212121", person: rt.byId.maitre };
    if (await rt.choose(WHO, T.hi, [T.price ? `The steak · ${T.price} 💰` : "The steak, please", "Another time"], P) !== 0) return; if (T.price && !rt.pay(T.price)) return rt.say(WHO, "The potato alone is more than that. The potato has a waiting list.", P);
    const o = rt.lulu.obj, back = o.position.clone(), yaw = o.rotation.y, pl = plate(rt), cols = rt.cols.filter(c => /^booth/.test(c.id) && c.on); rt.busy = true;
    try {
        for (const c of cols) c.on = false; o.position.set(B.x, 0.06, B.z); o.rotation.y = Math.PI / 2; rt.luluPose = { sit: true }; rt.camFn = (r, dt, snap) => { const c = rt.set.camera, up = window.innerWidth < window.innerHeight; _e.set(B.x + (up ? 4.3 : 3.1), up ? 2.1 : 1.75, B.z - (up ? 1.5 : 1.3)); if (snap) c.position.copy(_e); else c.position.lerp(_e, Math.min(1, dt * 3.2)); c.lookAt(B.x + 0.35, 1.0, B.z); return true; }; pl.position.set(B.x + 0.62, 0.79, B.z); rt.add(pl); await rt.wait(1.1); for (let i = 0; i < 4 && !rt.disposed; i++) { if (rt.lulu.act) rt.lulu.act("eat"); await rt.wait(0.8); pl.userData.steak.scale.x *= 0.72; } if (rt.disposed) return; pl.userData.steak.visible = false;
        if (ctx.G && ctx.G.hearts < ctx.G.maxHearts) heal(1); await rt.say("", pick(T.eat), { emoji: "🥩", color: "#5d1f1a" }); emit("broadway:grill", { f: T.f });
        if (T.f >= 35 && !S.plate) { S.plate = 1; saveSoon(); await rt.say(WHO, "Sign the plate. Big. The fork goes round you, not through you. …You're on the wall, next to a man who's now abroad.", P); if (rt.data.bwPlate) rt.data.bwPlate(); }
    } finally { for (const c of cols) c.on = true; if (!rt.disposed) { pl.removeFromParent(); rt.luluPose = null; rt.camFn = null; o.position.copy(back); o.rotation.y = yaw; } rt.busy = false; }
}
/** The Grill's own hook (wallst/hooks.js › addRoomHook): built each time she walks in. */
export function grill(rt) {
    if (!ctx.broadway || !ctx.broadway.on) return; const f = ctx.broadway.fame(), T = tableFor(f);
    // (her signed plate, beside the others)
    rt.data.bwPlate = () => { const g = new THREE.Group(), c = document.createElement("canvas"); c.width = c.height = 128; const q = c.getContext("2d"); q.fillStyle = "#fff"; q.fillRect(0, 0, 128, 128); q.strokeStyle = "#D9A93A"; q.lineWidth = 7; q.beginPath(); q.arc(64, 64, 57, 0, 7); q.stroke(); q.fillStyle = "#C2185B"; q.font = "italic 900 40px Fredoka, Arial, sans-serif"; q.textAlign = "center"; q.translate(64, 76); q.rotate(-0.16); q.fillText("Lulu!", 0, 0); const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(rt.own(new THREE.CircleGeometry(0.34, 26)), rt.own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }))); m.name = "LuluPlate"; m.rotation.y = Math.PI / 2; g.add(m); g.position.set(-6.88, 2.55, 1.85); rt.add(g); rt.data.bwPlate = null; };
    if (S.plate) rt.data.bwPlate(); if (!T) return;
    rt.hot({ id: "bwTable", x: -3.7, z: 0.75, r: 1.15, label: T.label, action: r => dine(r) }); let once = false; rt.every(2, 3, r => { if (once || r.busy) return; once = true; const m = r.byId.maitre; if (m) { r.bubble(T.f >= 65 ? "LULU! Everybody pretend you don't see her!" : T.f >= 35 ? "It's her. From the THING. Shimmy! The booth!" : "I know you from somewhere. Don't tell me. It'll cost you.", m.p.obj, 3.2); if (m.p.act) m.p.act("point"); } });
}
export const debug = { S, force, dine };
