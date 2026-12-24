// features/ilstreet/rooms.js — 🚪 the six rooms behind the doors (words: shoplines.js; the things to do: games.js). ONE room def on
// the interiors engine, built per shop as she walks in: its own walls, its own furniture, one person, and a table where the one
// thing happens. Code-built and baked (abroad/kit.js): a shell, a dressing, a sign. In the room `u` = to the RIGHT of the picture,
// `v` = away from the lens (the door at the near end), y = up.
import * as THREE from "three";
import { models } from "../../models.js";
import { ctx, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { defineInterior, pick } from "../interiors/engine.js";
import { kit as boxKit } from "../abroad/kit.js";
import { tone } from "../interiors/fx.js";
import { signTex } from "../ilhotel/outside.js";
import * as shopKit from "../shops/kit.js";
import { SHOPS } from "./shoplines.js";
import { GAMES, stopAll } from "./games.js";
import { SS } from "./shopsave.js";

export const CUR = { id: null, room: null };
const DOOR = { x: 0, z: -2.9 };
if (!models.ilstreet_roomkit) {
    const g = new THREE.Group(); g.name = "IlStreetRoomKit";
    for (const [n, z, ry] of [["Spot_door", DOOR.z, 0], ["Spot_lulu", DOOR.z + 0.9, 0]]) { const o = new THREE.Object3D(); o.name = n; o.position.set(0, 0, z); o.rotation.y = ry; g.add(o); }
    models.ilstreet_roomkit = g;
}
const W = 7.4, D = 6, HGT = 3.0;
const shade = (hex, f) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, f); return "#" + c.getHexString(); };

/** A kit whose x is the picture's right. */
export function roomK(rt) {
    const K = boxKit(rt), X = {
        box: (w, h, d, c, u, y, v, ry = 0) => K.box(w, h, d, c, -u, y, v, ry), cyl: (r, h, c, u, y, v, seg = 12) => K.cyl(r, h, c, -u, y, v, seg),
        col: (id, u0, u1, v0, v1) => rt.cols.push({ id, x0: -u1, x1: -u0, z0: v0, z1: v1, on: true }), bake: () => K.bake(),
        sign(lines, u, y, v, w, h, o = {}, ry = Math.PI) { const t = rt.own(signTex(lines, w, h, o)), m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(w, h)), rt.own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: o.glow || 0.12 }))); m.position.set(-u, y, v); m.rotation.y = ry; rt.add(m); return m; },
        mesh(g, c, u, y, v, o = {}) { const m = new THREE.Mesh(rt.own(g), c.isMaterial ? c : rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, o)))); m.position.set(-u, y, v); rt.add(m); return m; },
    };
    return X;
}
function build(rt) {
    const id = CUR.id, S = SHOPS[id]; if (!S) return; CUR.room = rt; const P = S.pal, K = roomK(rt), d = rt.data; d.id = id; d.K = K; d.did = false;
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 }; rt.cols.length = 0;
    if (rt.set) { rt.set.hemi.color.set("#FFF7E8"); rt.set.hemi.groundColor.set(P.floor); rt.set.hemi.intensity = 1.35; rt.set.sun.intensity = 1.05; } rt.pointLight("shop", "#FFE9C4", 5, 11).position.set(0, 2.6, 0.4);
    // the shell: a tiled floor, three walls with a painted dado, the low front with the doorway
    K.box(W, 0.06, D, P.floor, 0, -0.03, 0); for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) K.box(W / 7 - 0.02, 0.008, D / 6 - 0.02, shade(P.floor, 0.055), -W / 2 + (i + 0.5) * W / 7, 0.002, -D / 2 + (j + 0.5) * D / 6);
    K.box(W, HGT, 0.14, P.wall, 0, HGT / 2, D / 2 + 0.07); for (const s of [-1, 1]) K.box(0.14, HGT, D, shade(P.wall, -0.02), s * (W / 2 + 0.07), HGT / 2, 0);
    K.box(W, 0.95, 0.03, shade(P.trim, 0.04), 0, 0.475, D / 2 - 0.015); for (const s of [-1, 1]) K.box(0.03, 0.95, D, shade(P.trim, 0.04), s * (W / 2 - 0.015), 0.475, 0);
    K.box(W, 0.05, 0.06, P.trim, 0, 0.97, D / 2 - 0.02); for (const s of [-1, 1]) { K.box(0.06, 0.05, D, P.trim, s * (W / 2 - 0.02), 0.97, 0); K.box(W / 2 - 0.75, 0.55, 0.12, P.trim, s * (W / 4 + 0.375), 0.275, -D / 2); }
    K.col("back", -W, W, D / 2 - 0.1, D); K.col("f1", -W, -0.75, -D, -D / 2 + 0.1); K.col("f2", 0.75, W, -D, -D / 2 + 0.1);
    DRESS[id](rt, K, P, S); K.bake();
    // the person
    const w = S.who, at = d.owner || { u: 0, v: 2.1 }; rt.person("owner", models[w.key] ? w.key : "npcMan", { x: -at.u, z: at.v, ry: at.ry != null ? at.ry : Math.PI }, { name: w.name, colors: w.colors });
    const say = t => rt.say(w.name, t, { emoji: w.emoji, color: w.color, person: rt.byId.owner }); d.say = async a => { for (const t of [].concat(a)) { if (rt.disposed) return; await say(t); } }; d.pop = (t, s = 2.2) => { const o = rt.byId.owner; if (o && !rt.disposed) rt.bubble(t, o.p.obj, s); };
    shopKit.bell(); rt.timers.push({ once: true, t: 1.0, gate: false, fn: () => { if (!rt.disposed && !rt.busy) d.pop(pick(S.hi), 3); } });
    const T = d.table || { u: 0, v: 0.6 };
    rt.hot({ id: "owner", x: -(at.hu != null ? at.hu : at.u), z: at.hv != null ? at.hv : at.v - 1.5, r: 1.35, who: "owner", label: `Talk to ${w.name}`, action: () => talk(rt) });
    if (Math.hypot((at.hu != null ? at.hu : at.u) - T.u, (at.hv != null ? at.hv : at.v - 1.5) - T.v) > 1.6) rt.hot({ id: "do", x: -T.u, z: T.v, r: 1.2, label: S.go.replace(/^\S+\s/, ""), action: () => play(rt) });
    GAMES[id].set && GAMES[id].set(rt, K, d);
}
async function talk(rt) {
    const d = rt.data, S = SHOPS[d.id], w = S.who, o = { emoji: w.emoji, color: w.color, person: rt.byId.owner }; tone(520, 0.06, "sine", 0.08);
    const i = await rt.choose(w.name, S.ask, [`${S.go}${S.price ? ` · ${S.price} 💰` : ""}`, `💬 ${S.small}`, "👋 Just looking"], o); if (rt.disposed || i < 0 || i === 2) return;
    if (i === 1) { const r = SS.shops[d.id] || (SS.shops[d.id] = { n: 0, best: 0 }); r.chat = ((r.chat | 0) + 1) % S.chat.length; saveSoon(); await d.say(S.chat[r.chat]); return; }
    await play(rt, true);
}
/** The one thing: paid at the start, played, and then they tell her what they think. */
async function play(rt) {
    const d = rt.data, id = d.id, S = SHOPS[id]; if (d.playing) return; if (S.price && !wallet.spend(S.price)) { await d.say(["You're short. It happens. Come back when you're tall."]); return; } if (S.price) shopKit.till();
    d.playing = true; let q = 0; try { q = await GAMES[id].play(rt, d); } catch (e) { console.error("[ilstreet] shop", id, e); } finally { d.playing = false; rt.camFn = null; } if (rt.disposed) return;
    if (q == null) { if (S.price) wallet.add(S.price); d.pop("Changed your mind? Good. A mind should move.", 2.6); return; }          // (she got up before it began: nothing taken)
    d.did = true; const k = q > 0.84 ? 2 : q > 0.5 ? 1 : 0, r = SS.shops[id] || (SS.shops[id] = { n: 0, best: 0 }), first = !r.done && k > 0; r.n++; r.best = Math.max(r.best, Math.round(q * 100)); if (k > 0) r.done = 1; saveSoon();
    const o = rt.byId.owner; if (o && o.p.act) o.p.act(k === 2 ? "clap" : k ? "nod" : "facepalm"); tone(k === 2 ? 784 : k ? 587 : 220, 0.12, "triangle", 0.1); if (k === 2) tone(1175, 0.22, "triangle", 0.1, 0, 0.1);
    emit("ilstreet:shop", { id, q, k, first }); emit("stat", { id: "ilShopsDone", n: 1 }); await d.say(S.end[k]); if (rt.disposed) return; reward(rt, id, k, first); if (first && S.gift) await d.say(S.gift);
}
function reward(rt, id, k, first) {
    const give = (b, mins) => { try { ctx.perks.give(b, { from: SHOPS[id].en.split(" · ")[0].toLowerCase(), mins }); } catch (e) { /* no boosts */ } };
    if (k > 0) { if (id === "hummus") give("fed"); if (id === "socket") give("coffee"); if (id === "optics") give("lowkey"); if (id === "plants" || id === "zipper" || id === "buttons") give("charm", 8); }
    const wear = { zipper: "il_puffer", optics: "il_frames" }[id]; if (k === 2 && wear && ctx.clothes && ctx.clothes.give && ctx.clothes.give(wear)) H.toast("In your closet: " + (wear === "il_puffer" ? "The coat nobody picked up" : "Zerach's frames"), "gold", { prio: 3, key: "ilshop" });
    if (first && ["hummus", "buttons", "plants"].includes(id) && !SS.home.includes(id) && !(SS.given || {})[id]) { SS.home.push(id); saveSoon(); H.toast({ hummus: "A jar of hummus for Ima", buttons: "A button for Ima's gray coat", plants: "A little cactus, coming home" }[id], "pink", { prio: 2, key: "ilshop" }); }
}

// ── what's in each room ──
const DRESS = {
    // blue-and-white plates on the wall, the big copper pot, formica tables, a fan
    hummus(rt, K, P) {
        const d = rt.data; d.owner = { u: -0.2, v: 2.35, hv: 1.25, hu: -0.2 }; d.table = { u: 1.7, v: 0.3 };
        K.box(3.4, 1.0, 0.6, "#F7F2E4", -0.6, 0.5, 1.72); K.box(3.5, 0.06, 0.7, "#C9CED1", -0.6, 1.02, 1.72); for (let i = 0; i < 8; i++) K.box(0.4, 0.3, 0.02, i % 2 ? "#3E7CB1" : "#FFFFFF", -2.08 + i * 0.42, 0.55, 1.41); K.col("counter", -2.35, 1.15, 1.35, 2.1);
        K.cyl(0.36, 0.5, "#B87333", -1.7, 1.3, 1.75, 20); K.cyl(0.33, 0.02, "#E9D3A2", -1.7, 1.56, 1.75, 20); K.cyl(0.025, 0.6, "#5D4037", -1.55, 1.75, 1.7, 6); for (let k = 0; k < 5; k++) K.cyl(0.2, 0.03, k % 2 ? "#FFFFFF" : "#DCE7EE", 0.45, 1.07 + k * 0.035, 1.72, 18); for (let k = 0; k < 7; k++) K.cyl(0.17, 0.03, k % 2 ? "#E3C48F" : "#D7B274", -0.45, 1.07 + k * 0.033, 1.7, 14);
        for (const [u, v] of [[1.7, 0.3], [-2.4, -0.7], [-2.4, 0.75]]) { K.cyl(0.52, 0.05, "#E9EEF0", u, 0.75, v, 22); K.cyl(0.54, 0.03, "#8FA3AC", u, 0.725, v, 22); K.cyl(0.05, 0.72, "#6C7A80", u, 0.36, v, 8); K.cyl(0.26, 0.03, "#6C7A80", u, 0.02, v, 14); for (const s of [-1, 1]) { K.cyl(0.18, 0.05, "#2E6B5E", u + s * 0.74, 0.46, v, 12); K.cyl(0.03, 0.44, "#54636A", u + s * 0.74, 0.22, v, 6); } K.col("t" + u + v, u - 0.45, u + 0.45, v - 0.45, v + 0.45); }
        for (let i = 0; i < 6; i++) { const u = -3.0 + i * 0.62; const m = K.mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.03, 20), i % 3 ? "#FFFFFF" : "#3E7CB1", u, 2.0 + (i % 2) * 0.32, 2.96); m.rotation.x = Math.PI / 2; }
        K.sign(["חומוס · פול · שקט", "HUMMUS · FUL · QUIET"], 2.2, 2.2, 2.95, 1.9, 0.62, { bg: "#2E6B5E", fg: ["#FFF3D6"] }); d.wallPlate = K.mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.035, 24), "#FFD54F", 0.55, 2.64, 2.95); d.wallPlate.rotation.x = Math.PI / 2; d.wallPlate.visible = ((SS.shops.hummus || {}).best | 0) > 84;
    },
    // a clinic: a white table under a lamp, coats on drips, a heart monitor
    zipper(rt, K, P) {
        const d = rt.data; d.owner = { u: 0.95, v: 1.5, hu: 0, hv: -0.35, ry: Math.PI * 0.85 }; d.table = { u: 0, v: 0.35 };
        K.box(1.9, 0.08, 0.95, "#FFFFFF", 0, 0.86, 0.8); K.box(1.7, 0.05, 0.8, "#A9C6CE", 0, 0.91, 0.8); for (const u of [-0.8, 0.8]) for (const v of [0.45, 1.15]) K.box(0.06, 0.84, 0.06, "#90A4AE", u, 0.42, v); K.col("table", -0.95, 0.95, 0.35, 1.25);
        K.cyl(0.04, 1.2, "#90A4AE", -1.35, 2.4, 1.3, 8); K.box(1.0, 0.05, 0.05, "#90A4AE", -0.85, 2.05, 1.1); K.cyl(0.34, 0.12, "#FFFFFF", -0.3, 2.0, 0.9, 20); K.cyl(0.28, 0.02, "#FFF3C4", -0.3, 1.93, 0.9, 20);
        for (let i = 0; i < 6; i++) { const u = -3.1 + i * 0.42, c = ["#1F5E8C", "#8D3B2E", "#455A64", "#EF6C00", "#6A1B9A", "#2E7D32"][i]; K.box(0.34, 0.95, 0.18, c, u, 1.35, 2.6); K.box(0.02, 0.9, 0.2, "#E0E0E0", u, 1.35, 2.6); K.box(0.1, 0.02, 0.02, "#BDBDBD", u, 1.86, 2.6); } K.box(2.7, 0.04, 0.04, "#90A4AE", -2.05, 1.92, 2.6);
        K.box(1.5, 1.5, 0.35, "#F4F8F9", 2.6, 0.75, 2.7); for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) { K.box(0.32, 0.24, 0.03, "#DCE7EA", 2.05 + x * 0.37, 0.2 + y * 0.29, 2.51); K.box(0.08, 0.03, 0.04, "#B23A48", 2.05 + x * 0.37, 0.2 + y * 0.29, 2.49); } K.col("chest", 1.8, 3.4, 2.4, 3);
        for (const u of [-2.6, -2.05]) { K.box(0.45, 0.06, 0.45, "#B23A48", u, 0.45, -0.9); K.box(0.45, 0.45, 0.05, "#B23A48", u, 0.7, -0.68); K.box(0.4, 0.42, 0.4, "#CFD8DC", u, 0.22, -0.9); } K.col("wait", -2.9, -1.8, -1.15, -0.6);
        K.sign(["נא לא למשוך", "PLEASE DO NOT YANK"], -2.1, 2.45, 2.95, 1.9, 0.5, { bg: "#FFFFFF", fg: ["#B23A48", "#37474F"] }); K.box(0.7, 0.5, 0.1, "#263238", 1.3, 1.75, 2.9);
    },
    // walls of frames, the chart, a heavy green chair, the dial on its arm
    optics(rt, K, P) {
        const d = rt.data; d.owner = { u: 1.35, v: 2.0, hu: 0.6, hv: 0.55, ry: Math.PI * 0.9 }; d.table = { u: -0.4, v: -0.2 };
        for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { K.box(0.12, 0.04, 3.6, "#C9B79A", s * 3.6, 1.15 + j * 0.38, 0.6); for (let i = 0; i < 8; i++) { const c = ["#212121", "#8D3B2E", "#1F2D63", "#B8860B", "#2E7D32"][(i + j) % 5], v = -1.0 + i * 0.44; K.box(0.05, 0.1, 0.13, c, s * 3.55, 1.23 + j * 0.38, v); K.box(0.05, 0.1, 0.13, c, s * 3.55, 1.23 + j * 0.38, v + 0.17); K.box(0.05, 0.02, 0.06, c, s * 3.55, 1.25 + j * 0.38, v + 0.085); } }
        K.box(0.75, 0.12, 0.7, "#2F5240", -0.4, 0.5, -0.55); K.box(0.75, 0.8, 0.12, "#2F5240", -0.4, 0.95, -0.9); for (const s of [-1, 1]) K.box(0.1, 0.08, 0.6, "#5D4037", -0.4 + s * 0.42, 0.74, -0.55); K.cyl(0.08, 0.45, "#616161", -0.4, 0.23, -0.55, 10); K.cyl(0.34, 0.05, "#424242", -0.4, 0.03, -0.55, 18); K.col("chair", -0.85, 0.05, -1.0, -0.2);
        K.box(1.3, 0.9, 0.5, "#8D6E63", 2.5, 0.45, 1.5); K.box(1.4, 0.05, 0.6, "#5D4037", 2.5, 0.92, 1.5); K.col("desk", 1.8, 3.3, 1.2, 1.8); K.box(1.5, 1.7, 0.05, "#3E2723", -0.4, 1.9, 2.93);
        K.cyl(0.25, 0.04, "#37474F", 2.35, 0.97, 1.5, 16);
    },
    // plants, a brick wall, five little tables, ONE socket with a halo of envy
    socket(rt, K, P) {
        const d = rt.data; d.owner = { u: -2.3, v: 1.75, hu: -1.5, hv: 0.55, ry: Math.PI * 1.1 }; d.table = { u: 1.75, v: 0.35 };
        for (let r = 0; r < 9; r++) for (let i = 0; i < 12; i++) K.box(0.5, 0.15, 0.02, ["#C98A6B", "#BD7C5E", "#D29A7C"][(r + i) % 3], -W / 2 + 0.3 + i * 0.62 + (r % 2) * 0.3, 1.12 + r * 0.2, D / 2 - 0.02);
        K.box(1.9, 1.05, 0.6, "#5D4037", -2.6, 0.52, 1.1); K.box(2.0, 0.06, 0.7, "#D7B98E", -2.6, 1.07, 1.1); K.col("bar", -3.7, -1.6, 0.75, 1.45); K.box(0.8, 0.5, 0.45, "#CFD8DC", -2.9, 1.35, 1.15); K.box(0.6, 0.08, 0.3, "#263238", -2.9, 1.63, 1.15); for (let k = 0; k < 4; k++) K.cyl(0.05, 0.1, "#FFFFFF", -2.05 + (k % 2) * 0.13, 1.15 + Math.floor(k / 2) * 0.1, 1.0, 10);
        for (const [u, v] of [[1.75, 0.35], [0.1, 1.9], [2.7, 1.95], [-2.4, -1.1]]) { K.box(0.75, 0.05, 0.75, "#D7B98E", u, 0.75, v); K.cyl(0.04, 0.72, "#263238", u, 0.37, v, 8); K.cyl(0.24, 0.03, "#263238", u, 0.02, v, 14); K.col("t" + u + v, u - 0.4, u + 0.4, v - 0.4, v + 0.4); for (const s of [-1, 1]) if (!(u === 1.75 && s > 0)) { K.box(0.4, 0.05, 0.4, "#00897B", u + s * 0.68, 0.46, v); K.box(0.05, 0.42, 0.4, "#00897B", u + s * 0.88, 0.68, v); K.box(0.32, 0.44, 0.32, "#37474F", u + s * 0.68, 0.22, v); } }
        for (const [u, v, s] of [[-3.3, 2.5, 1], [3.3, -1.2, 0.8]]) { K.cyl(0.24 * s, 0.4 * s, "#ECEFF1", u, 0.2 * s, v, 12); for (let k = 0; k < 8; k++) K.box(0.1, 0.9 * s, 0.03, k % 2 ? "#4E8A3A" : "#6AAE4E", u + Math.cos(k * 0.8) * 0.16, 0.8 * s, v + Math.sin(k * 0.8) * 0.16, k * 0.8); }
        K.box(0.16, 0.16, 0.03, "#FFFFFF", 3.6 - 0.02, 0.62, 0.35, Math.PI / 2); K.sign(["THE SOCKET"], 3.66, 1.35, 0.35, 0.9, 0.24, { bg: "#FFF59D", fg: ["#37474F"] }, Math.PI / 2); K.sign(["קפה אחד = שעה אחת", "ONE COFFEE = ONE HOUR"], -2.4, 2.35, 2.93, 1.9, 0.56, { bg: "#00897B", fg: ["#FFFFFF"] });
        rt.person("done", "npcMan", { x: 2.4 - 0.68, z: -1.1, ry: Math.PI / 2 * 3 }, { pose: { sit: true }, colors: { Top: "#90A4AE", Bottom: "#37474F", Hair: "#5D4037" } });
    },
    // drawers to the ceiling, a brass lamp, the tray on the counter
    buttons(rt, K, P) {
        const d = rt.data; d.owner = { u: 0.75, v: 1.95, hu: 0, hv: 0.35, ry: Math.PI }; d.table = { u: 0, v: 0.35 };
        for (let y = 0; y < 9; y++) for (let x = 0; x < 17; x++) { const u = -3.42 + x * 0.428, c = ["#A1764A", "#94693F", "#B08456"][(x * 3 + y) % 3]; K.box(0.4, 0.27, 0.04, c, u, 0.2 + y * 0.31, 2.93); K.cyl(0.045, 0.05, ["#C2185B", "#1F5E8C", "#F9A825", "#FFFFFF", "#2E7D32", "#212121", "#EF6C00"][(x * 5 + y * 2) % 7], u, 0.2 + y * 0.31, 2.9, 8); }
        K.box(3.2, 0.9, 0.7, "#7B5E4A", 0, 0.45, 1.15); K.box(3.35, 0.06, 0.82, "#5D4037", 0, 0.93, 1.15); K.col("counter", -1.65, 1.65, 0.75, 1.55); for (const u of [-1.35, 1.35]) for (let k = 0; k < 3; k++) { K.cyl(0.12, 0.26, "#DCEBEF", u + (k - 1) * 0.02, 1.09, 1.0 + k * 0.22, 12); K.cyl(0.105, 0.18, ["#C2185B", "#F9A825", "#1F5E8C"][k], u + (k - 1) * 0.02, 1.07, 1.0 + k * 0.22, 12); }
        K.cyl(0.03, 0.8, "#B8860B", -1.0, 1.35, 1.4, 8); K.cyl(0.2, 0.16, "#2E7D32", -0.85, 1.72, 1.3, 16);
        for (const s of [-1, 1]) { K.box(0.5, 1.45, 0.3, ["#8D3B2E", "#1F5E8C"][s > 0 ? 1 : 0], s * 3.0, 1.0, 0.2); K.cyl(0.14, 0.2, "#D7B98E", s * 3.0, 1.85, 0.2, 12); K.cyl(0.04, 0.4, "#5D4037", s * 3.0, 0.2, 0.2, 8); K.cyl(0.24, 0.04, "#5D4037", s * 3.0, 0.02, 0.2, 12); for (let k = 0; k < 4; k++) if (!(s < 0 && k === 2)) K.cyl(0.035, 0.04, "#FFD54F", s * 3.0, 0.65 + k * 0.28, 0.03, 8); K.col("m" + s, s * 3 - 0.35, s * 3 + 0.35, -0.1, 0.5); }
    },
    // shelves of green, names on ribbons, a watering can, an interview chair
    plants(rt, K, P) {
        const d = rt.data; d.owner = { u: -2.0, v: 1.4, hu: -1.2, hv: 0.0, ry: Math.PI * 1.15 }; d.table = { u: 0.9, v: 0.15 };
        const pot = (u, y, v, s, n) => { K.cyl(0.13 * s, 0.22 * s, ["#C1693C", "#ECEFF1", "#4FA3B8", "#E0A458"][n % 4], u, y + 0.11 * s, v, 10); for (let k = 0; k < 6; k++) { const a = k * 1.05 + n; K.box(0.07 * s, (0.3 + (k % 3) * 0.12) * s, 0.03, ["#4E8A3A", "#6AAE4E", "#8BC34A"][(k + n) % 3], u + Math.cos(a) * 0.08 * s, y + 0.36 * s, v + Math.sin(a) * 0.08 * s, a); } };
        for (let j = 0; j < 3; j++) { K.box(5.4, 0.05, 0.4, "#B08D68", 0.6, 1.15 + j * 0.62, 2.7); for (let i = 0; i < 9; i++) pot(-1.8 + i * 0.6, 1.17 + j * 0.62, 2.68, 0.85, i * 3 + j); } for (const u of [-2.0, 3.2]) K.box(0.06, 2.5, 0.4, "#8D6E4F", u, 1.25, 2.7);
        K.box(2.7, 0.07, 0.8, "#C9A77C", 0.9, 0.86, 0.95); for (const u of [-0.3, 2.1]) for (const v of [0.65, 1.25]) K.box(0.07, 0.84, 0.07, "#8D6E4F", u, 0.42, v); K.col("bench", -0.45, 2.25, 0.55, 1.35);
        for (const [u, v, s, n] of [[-3.2, 2.4, 2.2, 1], [3.2, 0.2, 2.4, 2], [-3.1, -1.2, 1.8, 0], [3.1, -1.6, 1.6, 3]]) { pot(u, 0, v, s, n); K.col("p" + u + v, u - 0.3, u + 0.3, v - 0.3, v + 0.3); }
        K.box(0.45, 0.06, 0.45, "#FFFFFF", -2.4, 0.45, 0.0); K.box(0.06, 0.5, 0.45, "#FFFFFF", -2.62, 0.7, 0.0); for (const a of [-0.18, 0.18]) for (const b of [-0.18, 0.18]) K.box(0.04, 0.44, 0.04, "#CFD8DC", -2.4 + a, 0.22, b); K.sign(["ראיון אימוץ", "ADOPTION INTERVIEWS"], -2.75, 2.25, 2.94, 1.5, 0.5, { bg: "#FFFFFF", fg: ["#3C6A2B"] });
    },
};
const DEF = defineInterior({
    needs: () => !!CUR.id,          // (nobody told it which shop: it stays shut)
    id: "ilShop", name: "a shop", short: "the shop", emoji: "🚪", title: "A SHOP", tagline: "", model: "ilstreet_roomkit", models: ["npcMan", "npcWoman", "town_local", "town_mom", "town_agent", "town_mw_bubby"], music: "../story-relax.mp3", light: "indoor", sky: "#e8e2d4",
    bounds: { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 }, cam: { dist: 6.2, height: 4.0 }, build, dispose() { stopAll(); CUR.room = null; },
    tick(rt, dt) {
        const o = rt.byId.owner, L = rt.lulu && rt.lulu.obj.position, d = rt.spots.door; if (!o || !L) return; if (!rt.busy && !rt.mode) shopKit.watch(o.p, L.x, L.z, dt, 2.5); if (GAMES[rt.data.id] && GAMES[rt.data.id].idle) GAMES[rt.data.id].idle(rt, rt.data, dt);
        if (d && !rt.data.bye && rt.t > 3 && Math.hypot(L.x - d.x, L.z - d.z) < 1.4) { rt.data.bye = true; rt.data.pop(pick(SHOPS[rt.data.id].bye), 2.2); }
    },
});
/** Which shop the one room is, before she walks in. */
export function dress(id) {
    CUR.id = id; const S = SHOPS[id], n = S.en.split(" · ")[0], nice = n.replace(/\w\S*/g, w => w[0] + w.slice(1).toLowerCase()); DEF.name = nice; DEF.short = nice; DEF.emoji = S.icon; DEF.title = `${S.icon} ${n}`; DEF.tagline = S.street; const r = ctx.interiors.ilShop; if (r) { r.name = nice; r.emoji = S.icon; }
}
export const roomsDebug = { CUR, DEF, talk: () => CUR.room && talk(CUR.room), play: () => CUR.room && play(CUR.room) };
