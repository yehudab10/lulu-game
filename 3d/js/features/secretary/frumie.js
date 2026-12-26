// features/secretary/frumie.js — 🧶 AUNT FRUMIE, THE DON'S SECRETARY (roadmap 66, ci/smallthings; plan 3d/docs/next/ci-scandal.md).
// Seated by the counter at Shpilkis Appetizing (careers' herring shop), knitting. Loyal and sharp (data.js › DOORS.frumie).
//   🎩 "I need to see Zalman": after the Sunday delivery (a played day or two), or 180 to the knitting fund today — a gamble:
//      the cop across the street writes it down → a story about HER and a warmer street. Under fire (features/scandal) he's
//      "resting"; if she TALKED in court (careers' family), he never knew her.
//   Then ONE thing from the Don: 🧊 the street cools (underworld's heat; each ask is worth less, that wears off) · 🕴️ a word
//      in the family (a member: careers' points) · 🐟 just hello. Never coins.
//   🗞️ the Kishke brothers (dirt → features/scandal; never about Zalman) · 👀 her bag (she notices) · 🧶 hold the wool.
// The scarf on the floor gets longer with every envelope. Shut on Shabbos / Yom Tov like the shop.
import { restWord } from "../seasons/restword.js";
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { CUR, ROOM_ID } from "../storefronts/room.js";
import { live as roleLive, addSp } from "../careers/engine.js";
import { DOORS, FRUMIE as L } from "./data.js";
import { kit } from "./doors.js";

const F = DOORS.frumie, AT = { x: -1.85, z: 1.35 };
const { D, S, roll, pick, h01, oddsWords, crookOdds, log } = kit;
const fam = () => (ctx.careers && ctx.careers.family) || null;
const wait = () => F.wait[0] + Math.floor(h01(`frumie:${Math.floor((S().played | 0) / 7)}`) * (F.wait[1] - F.wait[0] + 1));
const heat = () => { try { return ctx.underworld ? +ctx.underworld.heat || 0 : 0; } catch (e) { return 0; } };

// ── her corner: the chair, the bag, the needles, the scarf ──
function knit() {
    const c = document.createElement("canvas"); c.width = 64; c.height = 128;
    const g = c.getContext("2d");
    for (let y = 0; y < 128; y += 8) { g.fillStyle = Math.floor(y / 32) % 2 ? "#6A1B9A" : "#8E44AD"; g.fillRect(0, y, 64, 8); g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = 2; for (let x = 0; x < 64; x += 8) { g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x + 4, y + 6); g.lineTo(x + 8, y + 1); g.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
/** The scarf's length on the floor (metres): every envelope adds a bit less floor (it folds back on itself after the wall). */
export const scarfLen = n => 0.7 + 2.6 * (1 - Math.exp(-Math.max(0, n | 0) / 5));
function corner(rt) {
    const M = (c, o = {}) => rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o)));
    const mesh = (geo, m, x, y, z, p) => { const q = new THREE.Mesh(rt.own(geo), m); q.position.set(x, y, z); q.castShadow = true; p.add(q); return q; };
    const g = new THREE.Group(); g.name = "FrumieCorner"; g.position.set(AT.x, 0, AT.z);
    const wood = M("#5D4037"), pad = M("#4A148C");
    mesh(new THREE.BoxGeometry(0.52, 0.07, 0.5), pad, 0, 0.42, 0.02, g);
    mesh(new THREE.BoxGeometry(0.52, 0.62, 0.05), wood, 0, 0.78, 0.29, g);
    for (const [x, z] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.25], [0.22, 0.25]]) mesh(new THREE.BoxGeometry(0.05, 0.4, 0.05), wood, x, 0.2, z, g);
    // the bag with two balls of wool, on the floor by her
    mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.26, 14), M("#C9A227"), -0.5, 0.13, 0.05, g);
    mesh(new THREE.SphereGeometry(0.1, 12, 10), M("#6A1B9A"), -0.54, 0.3, 0.02, g); mesh(new THREE.SphereGeometry(0.09, 12, 10), M("#E91E63"), -0.43, 0.3, 0.1, g);
    // the needles + the piece she's on
    const hands = new THREE.Group(); hands.position.set(0, 0.86, -0.34); g.add(hands);
    const steel = M("#CFD8DC", { metalness: 0.5, roughness: 0.35 });
    const n1 = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 6), steel, -0.05, 0.03, 0, hands), n2 = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 6), steel, 0.05, 0.03, 0, hands);
    n1.rotation.z = 0.9; n2.rotation.z = -0.9;
    const tex = rt.own(knit()), cloth = M("#ffffff", { map: tex, side: THREE.DoubleSide });
    mesh(new THREE.BoxGeometry(0.24, 0.8, 0.02), cloth, 0, -0.42, -0.03, hands);
    // the scarf on the floor: out from her feet toward the door
    const t2 = rt.own(tex.clone()); t2.needsUpdate = true;
    const run = mesh(new THREE.BoxGeometry(0.24, 0.015, 1), M("#ffffff", { map: t2 }), 0, 0.012, 0, g);
    run.castShadow = false;
    const grow = () => { const len = scarfLen(D().uses.fund); run.scale.z = len; run.position.z = -0.37 - len / 2; t2.repeat.set(1, len * 1.6); };
    grow(); rt.add(g);
    rt.data.frumie = { n1, n2, hands, grow, t: 0 };
}
hook("hud", dt => {
    const rt = current(), K = rt && !rt.disposed && rt.data && rt.data.frumie;
    if (!K) return;
    K.t += dt;
    const a = Math.sin(K.t * 7) * 0.16;
    K.n1.rotation.z = 0.9 + a; K.n2.rotation.z = -0.9 + a; K.hands.position.y = 0.86 + Math.abs(a) * 0.05;
});
on("interior:enter", e => {
    if (!e || e.id !== ROOM_ID || CUR.id !== "shpilkis" || CUR.dark || !kit.live() || !roleLive("mafia")) return;
    const rt = current();
    if (!rt || !rt.hot || rt.data.frumie) return;
    try { corner(rt); } catch (er) { console.error("[secretary] frumie", er); return; }
    rt.person("frumie", "npcWoman", { x: AT.x, z: AT.z - 0.02, ry: Math.PI }, { name: F.name, colors: { Top: "#6A1B9A", Bottom: "#37274d", Hair: "#CFD8DC" }, pose: { sit: true }, y: 0.02, faceLulu: false });
    rt.hot({ id: "frumie", x: AT.x + 0.35, z: AT.z - 1.0, r: 1.1, who: "frumie", label: "🧶 Talk to Aunt Frumie", action: r => talk(r) });
});

// ── what does she need? (golden rule 13: one menu) ──
export async function talk(rt) {
    const o = { emoji: "🧶", color: "#6A1B9A", person: rt.byId.frumie }, say = t => rt.say(F.name, t, o);
    if (kit.holy()) return say(restWord("Shabbos, bubbele. The needles are resting. So is everybody."));
    const d = D(), p = S().played | 0, ready = d.meet.zalman && d.meet.zalman.day <= p;
    const rows = [[ready ? L.rows.now : L.rows.see, see], [L.rows.kishke, kishke], [L.rows.bag, bag], [L.rows.wool, async () => { log("wool"); await say(pick(L.wool)); }]];
    const i = await rt.choose(F.name, d.cold.frumie ? L.cross : pick(L.hello), rows.map(r => r[0]).concat([L.rows.nah]), o);
    if (i >= 0 && i < rows.length) await rows[i][1](rt, say, o);
}
async function see(rt, say, o) {
    const d = D(), p = S().played | 0, m = d.meet.zalman, C = fam();
    if (C && C.talked && C.talked()) { log("neverKnew"); return say(L.talked); }
    const u = ctx.scandal && ctx.scandal.under ? ctx.scandal.under("zalman") : "";
    if (u) return say(u.replace(/^Aunt Frumie: "(.*)"$/, "$1"));
    if (m) return m.day > p ? say(L.notYet(m.day - p)) : don(rt);
    const w = wait(), odds = crookOdds(F.fund, d.uses.fund);
    const i = await rt.choose(F.name, L.ask(w, F.fund.price), L.opts(w, F.fund.price, oddsWords(odds)), o);
    if (i === 0) { d.meet.zalman = { day: p + w }; saveSoon(); log("book", { co: "zalman", day: p + w }); return say(L.booked); }
    if (i !== 1) return;
    if ((wallet.coins | 0) < F.fund.price || !wallet.spend(F.fund.price)) return say(L.broke(F.fund.price));
    const out = roll() < odds;
    d.uses.fund = (d.uses.fund | 0) + 1; saveSoon();
    if (rt.data.frumie) rt.data.frumie.grow();
    log("fund", { out }); emit("secretary:door", { door: "frumie", how: "fund", out });
    await say(L.fund);
    if (out) {
        kit.storyHer(L.head(kit.herName().toUpperCase()));
        try { if (ctx.underworld && ctx.underworld.addHeat) ctx.underworld.addHeat(F.fund.heat, "family"); } catch (e) { /* */ }
        await say(L.out);
    }
    return don(rt);
}
/** What the Don's word is worth now: each ask leaves him with fewer people who owe him; that wears off by the played day. */
export function coolNow() {
    const c = D().cool, n = c ? c.n * Math.pow(F.coolBack, Math.max(0, (S().played | 0) - c.day)) : 0;
    return { n, off: Math.max(1, Math.round(F.cool * Math.pow(F.coolKeep, n))) };
}
async function don(rt) {
    const d = D(), C = fam(), O = L.donOpts, o = { emoji: "🐟", color: "#263238", person: rt.byId.owner }, say = t => rt.say("Don Zalman", t, o);
    delete d.meet.zalman; saveSoon();
    const rows = [[O.cool, "cool"]];
    if (C && C.member && C.member()) rows.push([O.word, "word"]);
    rows.push([O.hi, "hi"]);
    const i = await rt.choose("Don Zalman", L.don, rows.map(r => r[0]), o), k = i >= 0 ? rows[i][1] : "hi";
    emit("secretary:door", { door: "frumie", how: "met", ask: k });
    if (k === "cool") {
        const h = heat();
        if (h < 1) { log("cold"); return say(L.cold); }
        const { n, off } = coolNow();
        d.cool = { n: n + 1, day: S().played | 0 }; saveSoon();
        try { ctx.underworld.addHeat(-Math.min(off, h), "the Don's word"); } catch (e) { /* */ }
        log("cooled", { off });
        return say(off < F.cool * 0.75 ? L.coolThin : L.cooled);
    }
    if (k === "word") { try { addSp("mafia", F.word); } catch (e) { /* */ } log("word", { co: "zalman" }); return say(L.word); }
    try { if (ctx.react && ctx.react.did) ctx.react.did("secretary:met", { trusted: 1 }, [], "bar"); } catch (e) { /* */ }
    log("hi", { co: "zalman" });
    return say(L.hi);
}
async function kishke(rt, say) {
    const d = D();
    if (d.cold.frumie) return say(L.cross);
    if (d.spilled.frumie) return say(L.said);
    if (!(roll() < F.leak)) return say(pick(L.loyal));
    const h = ctx.scandal && ctx.scandal.learn ? ctx.scandal.learn("kishke", "secretary") : null;
    if (!h) return say(L.dry);
    d.spilled.frumie = 1; saveSoon();
    log("spill", { id: "frumie", key: h.key }); emit("secretary:spill", { door: "frumie", key: h.key });
    return say(L.spill(h.what));
}
async function bag(rt, say) {
    const d = D();
    if (d.cold.frumie) return say(L.cross);
    if (roll() < F.sharp * 0.75) {
        d.cold.frumie = 1; saveSoon();
        log("caught", { id: "frumie" });
        try { if (ctx.react && ctx.react.did) ctx.react.did("secretary:peek", { crooked: 1, trusted: -1 }, [], "bar"); } catch (e) { /* */ }
        return say(L.bagCaught);
    }
    const h = ctx.scandal && ctx.scandal.learn ? ctx.scandal.learn("kishke", "file") : null;
    log("peek", { id: "frumie", key: h ? h.key : "" });
    return rt.say("Lulu", h ? L.bagOk(h.what) : "Wool. More wool. A spare herring.", { emoji: "👀" });
}
export const frumieDebug = { F, AT, talk, coolNow, scarfLen, wait };
