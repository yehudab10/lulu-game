// features/gallery/opening.js — 🥂 AN OPENING: some evenings (about two in five, the same ones for everybody: the world's clock) NU. stays open till eleven. People stand
// with a cup and their backs to the art, one artist is there in person, the critic is, Leopold Plotz III is, Mr. Nu makes a speech, and there is one olive.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { DAY_S } from "../../core/daytime.js";
import { holyNow, worldNow } from "../storefronts/hours.js";
import { crowd, standPose } from "../wallst/kit.js";
import { applause } from "../broadway/sound.js";
import { tone } from "../interiors/fx.js";
import { ARTISTS, ARTIST_SAYS, BLECH, NU, PLOTZ, L, C, PIECE } from "./data.js";
import { S } from "./own.js";
import { latest, sayNews, works, short } from "./market.js";
import { sellable, toPlotz } from "./sell.js";
import { envelope } from "./crook.js";
import { press, missing } from "./theft.js";
import { CROOK } from "./rules.js";
export const OP = { force: null, on: null, rt: null, sets: null, folk: [], by: null, t: 0, i: 0, err: null };
const h01 = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; return (h >>> 0) / 4294967296; }, pick = a => a[Math.floor(Math.random() * a.length)];
const T = () => (ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on() && ctx.worldClock ? ctx.worldClock.now() : Date.now()), LIVE = Object.keys(ARTIST_SAYS);
/** The evening's number, or null (no opening now). It lasts the evening it began, whatever the day's number does at midnight. */
export function tonight() { if (OP.force != null) return OP.force || null; if (holyNow()) return (OP.on = null); const d = worldNow(), h = d.getHours() + d.getMinutes() / 60; if (h < 18.5 || h >= 23) return (OP.on = null); if (OP.on && T() - OP.on.at < 15 * 60000) return OP.on.n; const n = Math.floor(T() / (DAY_S * 1000)); if (h01("nu:" + n) >= 0.42) return null; OP.on = { n, at: T() }; return n; }
export const artistOf = n => LIVE[Math.floor(h01("who:" + n) * LIVE.length)];

// who stands where: [x, z, how many] in little rings in the middle of the room (the first four metres inside the door are hers), backs to the walls' ✋ spots; and two on their own, each looking at something [x, z, at x, at z]
const HAIR = ["#3E2723", "#5D4037", "#8E8A84", "#212121", "#A1662F"], RINGS = [[-4.2, -0.9, 3], [5.0, 1.3, 3], [-3.2, 3.1, 3], [1.4, 3.5, 2]], ALONE = [[-2.0, -2.9, 0, -2.1], [3.3, -2.9, 0.3, 0.9]], TOPS = ["#22222A", "#37474F", "#5D4037", "#7A1F2B", "#263238", "#C9A227", "#455A64"];
const near = (it, side) => { const p = PIECE[it.id], nx = Math.sin(it.ry), nz = Math.cos(it.ry), d = p.kind === "wall" ? 1.0 : (p.d || p.w) / 2 + 0.6; return { x: it.x + nx * d + nz * side, z: it.z + nz * d - nx * side, ry: Math.atan2(nx, nz) }; };
/** Walks in with the room (room.js, at the end of its build). layout: where the pieces are. */
export function setup(rt, layout) {
    const n = tonight(); Object.assign(OP, { rt, n, t: 0, i: 0, by: null, folk: [], sets: null, clap: 0, crowdT: 4 }); if (n == null) { if (missing().some(o => o.gone.by === "plotz") || (sellable().length && Math.random() < 0.4)) plotz(rt); return; } const low = ctx.gfx && ctx.gfx.tier === "low", by = OP.by = artistOf(n);
    const guest = (x, z, ry, look) => { const k = OP.folk.length; OP.folk.push({ x, z, ry, look, c: { top: new THREE.Color(TOPS[(k * 3 + n) % TOPS.length]), bot: new THREE.Color("#1E1E24"), hair: new THREE.Color(HAIR[(k + n) % HAIR.length]) }, id: k }); rt.cols.push({ id: "nuFolk" + (k + 1), x0: x - 0.24, x1: x + 0.24, z0: z - 0.24, z1: z + 0.24, on: true }); };
    for (const [x, z, tx, tz] of ALONE) guest(x, z, Math.atan2(tx - x, tz - z), x < 0 ? "man" : "woman"); for (const [cx, cz, k] of low ? RINGS.slice(0, 3) : RINGS) for (let i = 0; i < k; i++) { const a = i / k * 6.283 + cx + i * 0.25, r = 0.76 + (i % 2) * 0.14, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; guest(x, z, Math.atan2(cx - x, cz - z), (i + k) % 2 ? "man" : "woman"); }
    OP.sets = crowd(rt, OP.folk.length + 1, "nu-opening"); const B = rt.person("blech", "npcWoman", { x: 3.4, z: -0.3, ry: Math.PI }, { name: BLECH.name, colors: { Top: "#7A1F2B", Bottom: "#1B1B21", Hair: "#D8D4CC" } }); void B; rt.hot({ id: "blech", who: "blech", track: true, r: 1.2, label: "💬 The critic", action: async r => { const q = latest(null, 20), i = await r.choose(BLECH.name, L.blechNone[0], ["What do you think?", C.envelope(CROOK.envelope.n.toLocaleString("en-US")), C.never], { emoji: BLECH.emoji, color: BLECH.color, person: r.byId.blech }); if (i === 1) return envelope(r, r.byId.blech); if (i !== 0) return; return r.say(BLECH.name, q && Math.random() < 0.7 ? sayNews(q) : pick(L.blechNone.slice(1)), { emoji: BLECH.emoji, color: BLECH.color, person: r.byId.blech }); } });
    const it = layout.find(i => PIECE[i.id].by === by), q = near(it, 1.15); rt.person("nuArtist", ["fishbein", "void", "zilch", "tzimmes", "gantz", "nosh"].includes(by) ? "npcWoman" : "npcMan", q, { name: ARTISTS[by].name, colors: { Top: "#2F5667", Bottom: "#3E2F2A", Hair: "#8E8A84" } }); rt.hot({ id: "nuArtist", who: "nuArtist", track: true, r: 1.15, label: `💬 ${ARTISTS[by].name}`, action: r => r.say(ARTISTS[by].name, ARTIST_SAYS[by][OP.i++ % 2], { emoji: "🎨", person: r.byId.nuArtist }) }); plotz(rt); olive(rt, n); emit("gallery:opening", { n, by });
}
function plotz(rt) { rt.person("plotz", "npcMan", { x: -4.6, z: -5.6, ry: 0.7 }, { name: PLOTZ.name, colors: { Top: "#5E35B1", Bottom: "#D8D4CC", Hair: "#F5F5F5" }, scale: 0.98 }); rt.hot({ id: "plotz", who: "plotz", track: true, r: 1.2, label: `💬 ${PLOTZ.name}`, action: async r => { if (missing().some(o => o.gone.by === "plotz")) { const i = await r.choose(PLOTZ.name, L.plotzWhy[0], [C.plotzHas, "I'm selling one", C.never], { emoji: PLOTZ.emoji, color: PLOTZ.color, person: r.byId.plotz }); if (i === 0) return press(r, r.byId.plotz); if (i !== 1) return; } return toPlotz(r, r.byId.plotz); } }); }
/** One olive, on a plate, on a plinth, under a lamp. */
function olive(rt, n) {
    const X = 2.6, Z = -6.4, m = (g, c, x, y, z, r = 0.6) => { const o = new THREE.Mesh(rt.own(g), rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: r }))); o.position.set(x, y, z); rt.set.add(o); return o; }; m(new THREE.BoxGeometry(0.42, 1.02, 0.42), "#F4F2EE", X, 0.51, Z); m(new THREE.CylinderGeometry(0.17, 0.12, 0.022, 24), "#FFFFFF", X, 1.035, Z, 0.25); m(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 6), "#D8B47A", X, 1.12, Z); const o = m(new THREE.SphereGeometry(0.032, 14, 10), "#7C8F3A", X, 1.09, Z, 0.35); o.scale.y = 1.25; o.visible = S.olive !== n; rt.cols.push({ id: "olive", x0: X - 0.22, x1: X + 0.22, z0: Z - 0.22, z1: Z + 0.22, on: true });
    rt.hot({ id: "olive", x: X, z: Z + 0.75, r: 0.9, label: () => (S.olive === n ? "Look at the toothpick" : L.olive), action: async r => { const w = { emoji: "🫒" }; if (S.olive === n) return r.say("", L.oliveGone, w); if (r.lulu.act) r.lulu.act("eat"); S.olive = n; S.olives = (S.olives | 0) + 1; saveSoon(); tone(300, 0.06, "square", 0.05, 160); await r.wait(0.7); if (r.disposed) return; o.visible = false; await r.say("", L.oliveAte[0], w); applause(1.6, 0.4); OP.clap = 2; await r.say(NU.name, L.oliveAte[1], { emoji: NU.emoji, color: NU.color, person: r.byId.nu }); emit("gallery:olive", {}); } });
}
export function tick(rt, dt, looking) {
    if (OP.rt !== rt || !OP.sets) return; OP.t += dt; OP.clap = Math.max(0, OP.clap - dt); for (const X of Object.values(OP.sets)) X.begin(); if (!looking) { const c = rt.set.camera.position; for (const f of OP.folk) { const X = OP.sets[f.look] || OP.sets.man; if (X) standPose(X, f, f.c, f.x, f.z, f.ry + Math.sin(OP.t * 0.4 + f.id) * 0.18, OP.clap > 0 ? 0.55 : 0, OP.t + f.id * 1.7, 0, Math.hypot(c.x - f.x, c.z - f.z) > 5.5); } } for (const X of Object.values(OP.sets)) X.end();
    const nu = rt.byId.nu, quiet = !ctx.dialogOpen && !rt.busy && !(rt.bubbles && rt.bubbles.list.length); if (!nu || !quiet) return; const k = OP.said | 0; if (OP.saidFor !== OP.n) { OP.said = 0; OP.saidFor = OP.n; OP.next = 7; return; }
    if (k < 3 && OP.t > OP.next) { const l = L.speech[k]; if (k === 0) { nu.p.obj.position.set(1.7, 0, 0.2); nu.p.obj.rotation.y = Math.PI; rt.data.nuBack = 14; for (let i = 0; i < 3; i++) tone(1900, 0.5, "sine", 0.05, 0, i * 0.28); } rt.bubble(typeof l === "function" ? l(ARTISTS[OP.by].name) : l, nu.p.obj, 3.6, { hold: true }); OP.said = k + 1; OP.next = OP.t + 4.4; if (k === 1) { OP.clap = 2.4; applause(2.2, 0.35); } rt.data.nuBack = 8; return; }
    if (k >= 3 && (OP.crowdT -= dt) < 0) { OP.crowdT = 7 + Math.random() * 7; const f = pick(OP.folk), at = new THREE.Object3D(); at.position.set(f.x, 1.6, f.z); at.userData.atHead = true; rt.set.add(at); rt.bubble(pick(L.crowd), at, 2.6); rt.wait(3).then(() => at.removeFromParent()); }
}
export function drop() { if (OP.sets) for (const X of Object.values(OP.sets)) X.dispose(); OP.sets = OP.rt = null; OP.folk = []; }
void short; void works;
