// features/storefronts/room.js — THE one-joke shop: ONE small room on the interiors engine, built from boxes (no Blender
// set — like places/roadrooms.js), dressed from the shop's data row (data.js › SHOPS) as she walks in: its colours, the
// sign over the counter, one person behind it with a few lines, and her ONE thing to do (a taste, a browse, a seat — or a
// 5-coin thing, a coin sink through features/garage/buy.js). Every shop uses this same room: nearly free on a phone.
import * as THREE from "three";
import { models } from "../../models.js";
import { ctx, emit } from "../../core/ctx.js";
import { defineInterior, pool } from "../interiors/engine.js";
import { canvasPlane, drawLines, tone } from "../interiors/fx.js";
import { buyExtra } from "../garage/buy.js";
import { titleCase } from "./data.js";
import * as kit from "../shops/kit.js";
import { bakeBoxes } from "../interiors/dress.js";
import { dressShop, shopKind } from "./room-set.js";

// (the door on the −z side and the shop toward +z: the engine's fixed room camera (yaw 0) looks +z from behind her)
const DOOR = { x: 0, z: -2.9 };
function roomKit() {
    const g = new THREE.Group(); g.name = "StorefrontRoomKit";
    const d = new THREE.Object3D(); d.name = "Spot_door"; d.position.set(DOOR.x, 0, DOOR.z); d.rotation.y = 0; g.add(d);
    const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(DOOR.x, 0, DOOR.z + 0.9); l.rotation.y = 0; g.add(l);
    return g;
}
models.storefront_roomkit = models.storefront_roomkit || roomKit();
const W = 8, D = 6, WALL = 3.0;

/** The shop she's walking into (index.js sets it just before the door opens): { id, row } */
export const CUR = { id: null, row: null, said: 0, dark: false };
/** ci/freedom: who adds things to the shop when she's broken in after hours (ci/robbery: the till / back office / safe) —
 *  fns (rt, info) run once the dark room is built (backdoor.js › ctx.storefronts.breakIn.onEnter). */
export const DARK_HOOKS = [];

// a tiny deterministic hash → 0..1 (the goods on the shelves differ per shop, the same every visit)
function rnd(seed) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; }
function shade(hex, f) { const c = new THREE.Color(hex); c.offsetHSL(0, 0, f); return "#" + c.getHexString(); }

function build(rt) {
    const id = CUR.id, R = CUR.row;
    if (!R) return;
    const [wallC, shelfC, accent] = R.pal || ["#efe6d2", "#8d6e63", "#1a237e"];
    const mats = new Map();
    const M = c => mats.get(c) || (mats.set(c, rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }))), mats.get(c));
    // (every plain box goes into a group — the shell, the back shelves, the counter, the table — merged into ONE mesh each at
    //  the end: ~100 boxes → 4 draws; ci/roomdress)
    let grp = "shell";
    const groups = new Map();
    const box = (c, x0, x1, y0, y1, z0_, z1_) => { const z0 = -z1_, z1 = -z0_; const g = rt.own(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0)); const m = new THREE.Mesh(g, typeof c === "string" ? M(c) : c); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.receiveShadow = true; rt.add(m);
        if (typeof c === "string") { if (!groups.has(grp)) groups.set(grp, []); groups.get(grp).push(m); } return m; };
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 };
    rt.cols.length = 0;
    const col = (cid, x0, x1, z0, z1) => rt.cols.push({ id: cid, x0, x1, z0: -z1, z1: -z0, on: true });      // (the layout below is written door-at-+z: mirrored here, like box())
    // floor, three walls, the shop window's low wall with the door, a trim line
    const f0 = shade(shelfC, 0.25), f1 = shade(shelfC, 0.18);
    const tile = canvasPlane(rt.set, 2, 2, (g, w) => { const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? f0 : f1; g.fillRect(i * s, j * s, s, s); } }, { px: 128 });
    const ft = tile.mesh.material.map; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(W / 2, D / 2);
    box(rt.own(new THREE.MeshStandardMaterial({ color: "#ffffff", map: ft, roughness: 0.9 })), -W / 2, W / 2, -0.06, 0, -D / 2, D / 2);
    box(wallC, -W / 2, W / 2, 0, WALL, -D / 2 - 0.14, -D / 2);
    box(wallC, -W / 2 - 0.14, -W / 2, 0, WALL, -D / 2, D / 2);
    box(wallC, W / 2, W / 2 + 0.14, 0, WALL, -D / 2, D / 2);
    box(accent, -W / 2, W / 2, WALL - 0.3, WALL, -D / 2 + 0.02, -D / 2 + 0.1);
    box(accent, -W / 2, DOOR.x - 0.75, 0, 0.6, D / 2 - 0.06, D / 2 + 0.06);
    box(accent, DOOR.x + 0.75, W / 2, 0, 0.6, D / 2 - 0.06, D / 2 + 0.06);
    col("back", -W, W, -D / 2 - 0.5, -D / 2 + 0.1);
    col("f1", -W, DOOR.x - 0.75, D / 2 - 0.12, D / 2 + 1); col("f2", DOOR.x + 0.75, W, D / 2 - 0.12, D / 2 + 1);
    // the back shelves + their goods (colours from the shop's palette, a different pattern per shop)
    const r = rnd(id || "shop"), kind = shopKind(R);
    rt.data.kind = kind;
    for (const [x0, x1] of [[-3.7, -1.2], [1.2, 3.7]]) {
        grp = "shelf" + x0;          // (one merged mesh per shelf UNIT: furniture-sized, so the room camera fades it like any
                                     //  piece of furniture — one long baked run was too big to fade and stood in front of the lens)
        // (an OPEN shelf unit — a back panel, two sides, a top, a plinth: it was one solid block, the goods buried inside it)
        box(shade(shelfC, -0.08), x0, x1, 0, 2.3, -D / 2 + 0.02, -D / 2 + 0.08);
        box(shelfC, x0, x0 + 0.06, 0, 2.3, -D / 2 + 0.02, -D / 2 + 0.52); box(shelfC, x1 - 0.06, x1, 0, 2.3, -D / 2 + 0.02, -D / 2 + 0.52);
        box(shelfC, x0, x1, 2.24, 2.32, -D / 2 + 0.02, -D / 2 + 0.55); box(shade(shelfC, -0.15), x0, x1, 0, 0.12, -D / 2 + 0.02, -D / 2 + 0.52);
        for (const y of [0.55, 1.15, 1.75]) {
            box(shade(shelfC, -0.12), x0, x1, y - 0.04, y, -D / 2 + 0.02, -D / 2 + 0.52);
            // (general goods: boxes in the shop's colours; every other kind is stocked by room-set.js — books, jars, loaves…)
            if (kind === "goods") for (let x = x0 + 0.12; x < x1 - 0.2; x += 0.22 + r() * 0.18) {
                const h = 0.18 + r() * 0.28, c = r() < 0.5 ? accent : shade(accent, (r() - 0.5) * 0.5);
                box(c, x, x + 0.14 + r() * 0.1, y, y + h, -D / 2 + 0.12, -D / 2 + 0.4);
            }
        }
    }
    col("shelvesL", -3.8, -1.1, -D / 2, -D / 2 + 0.6); col("shelvesR", 1.1, 3.8, -D / 2, -D / 2 + 0.6);
    // the counter (the person stands behind it) + a display table on the left (her ONE thing)
    grp = "counter";
    box(shade(shelfC, -0.05), -1.1, 1.1, 0, 1.0, -1.65, -1.15); box(shade(accent, 0.35), -1.15, 1.15, 1.0, 1.05, -1.7, -1.1);
    col("counter", -1.15, 1.15, -1.75, -1.05);
    grp = "table";
    box(shade(shelfC, 0.05), -3.6, -2.2, 0, 0.8, -0.2, 0.7); box(accent, -3.65, -2.15, 0.8, 0.84, -0.25, 0.75);
    // (what's ON the table — the shop's own wares, modelled by kind — is room-set.js's: five random dark blocks here read as
    //  nothing at all; ci/lookpass3)
    col("table", -3.7, -2.1, -0.3, 0.8);
    // the shop's own sign over the counter
    const sign = (R.sign || [id]).slice(0, 2);
    // (each line sized to fit the board — a long tagline ran off its ends: "…older th"; ci/lookpass3)
    const p = canvasPlane(rt.set, 3.0, 0.75, (g, w, h) => { g.fillStyle = shade(wallC, -0.05); g.fillRect(0, 0, w, h); g.fillStyle = accent; g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6);
        // (the second line hangs low enough that the two shelf units in front hide the board's ends — it keeps to the
        //  middle 3/4, the gap between them)
        const fit = (t, sz, wt, k) => { g.font = `${wt} ${sz}px Fredoka, Arial, sans-serif`; const m = g.measureText(t).width; return m > w * k ? Math.floor(sz * w * k / m) : sz; };
        const s0 = fit(sign[0], Math.round(h * 0.3), 700, 0.9), s1 = sign[1] ? fit(sign[1], Math.round(h * 0.2), 700, 0.74) : 0;
        drawLines(g, sign[0], w / 2, sign[1] ? h * 0.36 : h / 2, s0, accent);
        if (sign[1]) drawLines(g, sign[1], w / 2, h * 0.72, s1, shade(accent, 0.1)); }, { px: 512 });
    p.mesh.position.set(0, 2.45, D / 2 - 0.06); p.mesh.rotation.y = Math.PI; rt.add(p.mesh);
    // (after hours, in through the back: the night light only — a blue-ish glow from the street, nobody here)
    rt.pointLight("shop", CUR.dark ? "#8fa8d8" : "#fff4e0", CUR.dark ? 1.6 : 6, 10).position.set(0, 2.7, CUR.dark ? 2.2 : 0);
    try { dressShop(rt, { wallC, shelfC, accent, W, D, WALL, seed: id || "shop", kind, sig: R.sig, rnd: rnd(id || "shop") }); } catch (e) { console.error("[storefronts] dress", e); }
    for (const [name, list] of groups) bakeBoxes(rt, list, name === "shell");
    if (CUR.dark) {
        rt.data.did = false;
        // (night in here: the room's own lights turned down to a street-lamp glow through the window — the set may have been
        //  warmed in daylight as she walked up, so its lights are set here, every time)
        const st = rt.set;
        if (st) { if (st.hemi) { st.hemi.color.set("#5a6aa0"); st.hemi.groundColor.set("#202030"); st.hemi.intensity = 0.55; } if (st.sun) { st.sun.color.set("#9fb0ff"); st.sun.intensity = 0.35; } st.keyLevel = 0.5; }
        for (const f of DARK_HOOKS) { try { f(rt, { id, row: R }); } catch (e) { console.error("[storefronts] dark hook", e); } }
        return;
    }
    // the person + the two things to do
    const who = R.who || { key: "npcMan", name: "the owner" };
    // (a child behind the counter stands on a crate: only the eyes showed over it)
    const up = who.key === "npcKid" ? 0.42 : 0;
    if (up) { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.62, up, 0.5)), M("#a1764a")); m.position.set(0, up / 2, 2.1); rt.add(m); }
    rt.person("owner", who.key, { x: 0, z: 2.1, ry: Math.PI }, { name: who.name, colors: who.colors, y: up });
    const hi = pool(R.hi || ["Hello!"]);
    // (ci/shops3 — the shop kit: the bell on the door, the owner looks up with one of their lines, follows her with their
    //  head, and has a word when she heads out — "bye" after her one thing, "just looking?" without it)
    kit.bell();
    rt.data.did = false;
    rt.timers.push({ once: true, t: 1.1, gate: false, fn: () => { const o = rt.byId.owner; if (o && !rt.disposed) kit.react(o.p, "storefront", "enter", t => rt.bubble(t, o.p.obj, 2.8), { enter: R.hi || ["Hello!"] }); } });
    rt.hot({ id: "owner", x: 0, z: 0.6, who: "owner", r: 1.3, label: `${R.emoji || "💬"} Talk to ${who.name}`,
        action: rt => { tone(520, 0.06, "sine", 0.08); CUR.said++; rt.data.did = true; return rt.say(who.name, hi(), { emoji: R.emoji, color: accent, person: rt.byId.owner }); } });
    if (R.act) {
        const A = R.act, next = pool(A.lines);
        rt.hot({ id: "act", x: -2.9, z: -1.3, r: 1.3, label: A.label,
            action: async rt => {
                if (A.cost) {
                    const res = buyExtra("storefront", id, A.cost);
                    if (!res.ok) return rt.say(who.name, res.why === "poor" ? "Five coins, sweetie. Come back when you've got five coins. I'll be here. I'm always here." : "Hm. Not today.", { emoji: R.emoji, color: accent, person: rt.byId.owner });
                }
                tone(660, 0.07, "triangle", 0.08);
                if (A.cost) kit.till();
                rt.data.did = true;
                emit("storefronts:act", { id, cost: A.cost || 0 });
                emit("stat", { id: "storefrontActs", n: 1 });
                return rt.say("", next(), { emoji: R.emoji, color: accent });
            } });
    }
}

export const ROOM_ID = "storefront";
const DEF = defineInterior({
    id: ROOM_ID, name: "a shop", short: "the shop", emoji: "🏪", title: "🏪 A SHOP", tagline: "",
    model: "storefront_roomkit", models: ["npcMan", "npcWoman", "npcKid"], music: "../story-relax.mp3",
    light: "indoor", sky: "#e8e2d4",
    bounds: { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 },
    cam: { dist: 6.4, height: 4.2 },
    build(rt) { build(rt); },
    tick(rt, dt) {
        const o = rt.byId.owner, L = rt.lulu && rt.lulu.obj.position, d = rt.spots.door;
        if (!o || !L) return;
        if (!rt.busy && !rt.mode) kit.watch(o.p, L.x, L.z, dt, 2.5);
        if (d && !rt.data.byeSaid && rt.t > 3 && Math.hypot(L.x - d.x, L.z - d.z) < 1.4) {
            rt.data.byeSaid = true;
            kit.react(o.p, "storefront", rt.data.did ? "bye" : "nothing", t => rt.bubble(t, o.p.obj, 2.4));
        }
    },
});
/** Dress the one room as shop `id` (before she walks in): its row + the lines on its sign outside. */
export function dress(id, row, lines = null, opts = {}) {
    CUR.dark = !!opts.dark;
    DEF.light = CUR.dark ? "night" : "indoor";          // (in through the back after hours: the room at night)
    CUR.id = id; CUR.row = Object.assign({}, row, { sign: row.sign || lines || [id] });
    const name = CUR.row.sign[0];
    const title = titleCase(name);
    DEF.name = title; DEF.short = title; DEF.emoji = row.emoji || "🏪"; DEF.title = `${row.emoji || "🏪"} ${name}`; DEF.tagline = CUR.row.sign[1] || "";
    const reg = ctx.interiors && ctx.interiors[ROOM_ID];
    if (reg) { reg.name = title; reg.emoji = DEF.emoji; }
}
