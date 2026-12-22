// features/timessq/corners.js — 🥨 SHMIEL'S PRETZEL CART, who prices by accent, and 🤠 THE SINGING COWBOY in six coats. Two small sinks with a joke in
// them: a pretzel is a heart back if she's missing one; a song is a song. Both stand in the same place on every phone; what they say to her is hers.
// None of it on Shabbos / Yom Tov; both are packed in on December 31's evening.
import * as THREE from "three";
import { Geo } from "../farm/geo.js";
import { ctx, emit } from "../../core/ctx.js";
import { wallet, store, saveSoon } from "../../core/save.js";
import { heal } from "../../core/driving.js";
import { choose, say as talk } from "../../core/dialog.js";
import { sayAt } from "../world/places.js";
import { addPiece, secs, night, T } from "./state.js";
import { makeSuit } from "./costumes.js";
import { PRETZEL as P, COWBOY as C } from "./lines.js";
import { CROWD } from "./crowd.js";
import { sfx } from "./sfx.js";

export const CART = { x: -106, z: 231.5, h: 0.15 }, STAGE = { x: -91.6, z: 267.6, h: -1.9 }, SONG = 2;
const S = store("timessqPretzel", { day: "", used: [], n: 0 });
/** What way k of asking costs her now: he remembers a face. Every change of voice today adds two; the same voice again stays what it was. */
export function priceOf(k) { const d = new Date().toDateString(); if (S.day !== d) { S.day = d; S.used = []; } const others = S.used.filter(u => u !== k).length; return P.ways[k].price + 2 * others; }
const line = a => a[Math.floor(Math.random() * a.length)];

addPiece("corners", root => {
    const O = ctx.manhattan.origin, g = new THREE.Group(); g.name = "TimesSqCorners"; root.add(g);
    // ── the cart: a steel box on two wheels, a glass case of pretzels, a striped umbrella ──
    const G = new Geo(21), cart = new THREE.Group(); cart.position.set(CART.x, 0.06, CART.z); cart.rotation.y = CART.h; g.add(cart);
    G.box(-0.85, 0.85, 0.32, 1.0, -0.42, 0.42, "#CFD8DC"); G.box(-0.88, 0.88, 0.96, 1.03, -0.46, 0.46, "#ECEFF1"); G.box(-0.8, 0.8, 0.42, 0.9, 0.42, 0.44, "#C62828"); for (const x of [-0.6, 0.6]) { G.prim("cyl12", x, 0.3, 0.44, 0, 0.3, 0.07, 0.3, "#22222A", 0, [Math.PI / 2, 0]); G.prim("cyl12", x, 0.3, 0.5, 0, 0.12, 0.04, 0.12, "#B0BEC5", 0, [Math.PI / 2, 0]); } G.box(0.85, 1.2, 0.86, 0.9, -0.3, 0.3, "#90A4AE");
    for (const x of [-0.78, 0.12]) for (const z of [-0.32, 0.32]) G.box(x - 0.015, x + 0.015, 1.03, 1.62, z - 0.015, z + 0.015, "#90A4AE"); G.box(-0.8, 0.14, 1.6, 1.64, -0.35, 0.35, "#ECEFF1");
    const twist = (x, y, z, s) => { const pts = []; for (let i = 0; i <= 18; i++) { const t = i / 18 * Math.PI * 2; pts.push([x + Math.sin(t) * 0.15 * s * (1 - 0.25 * Math.cos(t * 2)), y + (Math.cos(t) * 0.12 + 0.03 * Math.cos(t * 2)) * s, z]); } for (let i = 0; i < 18; i++) G.stick(...pts[i], ...pts[i + 1], 0.045 * s, i % 3 ? "#8D4B12" : "#A5601C"); G.stick(x - 0.08 * s, y - 0.1 * s, z + 0.01, x + 0.07 * s, y + 0.07 * s, z + 0.01, 0.04 * s, "#8D4B12"); G.stick(x + 0.08 * s, y - 0.1 * s, z + 0.01, x - 0.07 * s, y + 0.07 * s, z + 0.01, 0.04 * s, "#8D4B12"); };
    for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) twist(-0.6 + i * 0.28, 1.18 + r * 0.26, 0.18 - r * 0.1, 0.82); twist(0.0, 2.95, 0.0, 2.3);
    G.stick(0.5, 1.0, 0, 0.5, 2.25, 0, 0.04, "#ECEFF1"); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, b = (i + 1) / 12 * 6.283; G.tri([0.0, 2.72, 0], [Math.cos(b) * 0.98, 2.25, Math.sin(b) * 0.98], [Math.cos(a) * 0.98, 2.25, Math.sin(a) * 0.98], i % 2 ? "#FFF8E1" : "#C62828").tri([0.0, 2.7, 0], [Math.cos(a) * 0.98, 2.24, Math.sin(a) * 0.98], [Math.cos(b) * 0.98, 2.24, Math.sin(b) * 0.98], i % 2 ? "#D8CFB8" : "#8E1F1B"); } G.stick(0, 1.6, 0, 0, 2.7, 0, 0.04, "#ECEFF1");
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), box = new THREE.Mesh(G.geometry(), mat); box.name = "TimesSqCorners_cart"; box.castShadow = !!(ctx.gfx && ctx.gfx.tier !== "low"); cart.add(box);
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 192; { const c = cv.getContext("2d"); c.fillStyle = "#FFF8E1"; c.fillRect(0, 0, 512, 192); c.strokeStyle = "#8D4B12"; c.lineWidth = 12; c.strokeRect(6, 6, 500, 180); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#8D4B12"; c.font = "900 82px Fredoka, Arial, sans-serif"; c.fillText(P.board[0], 256, 70, 460); c.fillStyle = "#C62828"; c.font = "800 50px Fredoka, Arial, sans-serif"; c.fillText(P.board[1], 256, 142, 460); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const sm = new THREE.MeshLambertMaterial({ map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.15 }), sign = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.45), sm); sign.position.set(0, 0.66, 0.455); sign.name = "TimesSqCorners_sign"; cart.add(sign);
    for (const [x, z, r] of [[CART.x - 0.45, CART.z, 0.6], [CART.x + 0.45, CART.z, 0.6]]) { T.P.cols.push([x, z, r + 0.5]); const w = ctx.manhattan.toWorld(x, z); ctx.town.addCollider({ x: w.x, z: w.z, r, kind: "wall", manhattan: true }); }
    // ── the cowboy ──
    const cow = makeSuit("cowboy"); cow.obj.position.set(STAGE.x, 0.06, STAGE.z); cow.obj.rotation.y = STAGE.h; g.add(cow.obj); T.P.cols.push([STAGE.x, STAGE.z, 1.7]);
    const seller = new THREE.Object3D(); seller.position.set(CART.x, 0, CART.z - 1.1); root.add(seller); let busy = false, idle = 3, bar = -1, sing = 0;
    const F = () => ctx.foot && ctx.foot.active && ctx.foot.debug && ctx.foot.debug.F, mine = (s, d = 2.6) => { const f = F(); if (f && f.lulu && ctx.foot.say) ctx.foot.say(f.lulu.obj, s, d); }, bark = (o, s, y, d = 2.6) => { o.updateMatrixWorld(true); sayAt(s, o, { y, dur: d }); };
    const open = () => !T.holy && !/look|count|cheer|party|wait/.test(CROWD.mood) && !(ctx.timessq.corner && ctx.timessq.corner.on), here = () => F() && !busy && !ctx.dialogOpen;
    async function buy() {
        if (busy) return; busy = true; const o = { emoji: P.emoji, color: P.color };
        try {
            const k = await choose(P.who, line(P.ask), P.ways.map(w => w.say), o); if (!(k >= 0) || !F()) return; const p = priceOf(k), known = S.used.some(u => u !== k); if (!S.used.includes(k)) { S.used.push(k); saveSoon(); }
            const j = await choose(P.who, known ? `${line(P.again)} ${p}.` : line(P.ways[k].back), [P.pay(p), P.no], o); if (!F()) return;
            if (j !== 0) { bark(seller, line(P.walk), 2.1); return; } if (!wallet.spend(p)) { await talk(P.who, P.broke, o); return; }
            sfx.coin(); S.n++; saveSoon(); bark(seller, line(P.ok), 2.1); const f = F(), l = f && f.lulu; if (l && l.act) l.act("eat"); if (ctx.G && ctx.G.hearts < ctx.G.maxHearts) heal(1); emit("stat", { id: "timessqPretzels", n: 1 }); emit("timessq:pretzel", { k, p }); if (Math.random() < 0.6) setTimeout(() => mine(line(P.lulu)), 1500);
        } finally { busy = false; }
    }
    function song() { if (busy) return; if (!wallet.spend(SONG)) { bark(cow.obj, C.broke, cow.high + 0.1); return; } sfx.coin(); const s = C.songs[Math.floor(Math.random() * C.songs.length)]; sing = 7; idle = 16; bark(cow.obj, s[0], cow.high + 0.1, 3); emit("timessq:song", {}); setTimeout(() => { if (sing > 0) { bark(cow.obj, s[1], cow.high + 0.1, 3.2); setTimeout(() => mine(line(C.lulu)), 2600); } }, 3200); }
    const rms = ctx.foot && ctx.foot.addSpot ? [ctx.foot.addSpot({ r: 2.3, short: P.short, label: P.label, pos: () => (open() && here() ? { x: CART.x + Math.sin(CART.h) * 1.3 + O.x, z: CART.z + Math.cos(CART.h) * 1.3 + O.z } : null), act() { buy(); return true; } }),
        ctx.foot.addSpot({ r: 2.4, short: C.short, label: () => C.label(SONG), pos: () => (open() && here() && sing <= 0 ? { x: STAGE.x + Math.sin(STAGE.h) * 0.9 + O.x, z: STAGE.z + Math.cos(STAGE.h) * 0.9 + O.z } : null), act() { song(); return true; } })] : [];
    return {
        tick(dt, _t, her) {
            const show = !!her && her.z > 140 && open(); cart.visible = !!her && her.z > 140 && !T.holy; cow.obj.visible = show; sing = Math.max(0, sing - dt); idle -= dt; if (!her) return; const t = secs(); sm.emissiveIntensity = 0.12 + 0.5 * night();
            if (show) CROWD.extra.push({ id: 9500, x: seller.position.x, z: seller.position.z, y: 0.06, h: CART.h + Math.sin(t * 0.33) * 0.4, a: { armR: -1.0 + Math.sin(t * 2.1) * 0.2, elbowR: 0.9, armL: -0.85, elbowL: 0.8, bodyX: 0.08 } });
            if (!show) return; const d = Math.hypot(her.x - STAGE.x, her.z - STAGE.z), b = Math.floor(t / 1.2), s = Math.sin(t * 5.2), big = sing > 0 ? 1 : 0.55;
            cow.pose({ armR: -0.95 + s * 0.22 * big, armRz: 0.62, armL: -1.35, armLz: 0.12, sway: Math.sin(t * 2.6) * 0.05 * big, turn: Math.sin(t * 1.3) * 0.08, headX: sing > 0 ? -0.22 + Math.sin(t * 5.2) * 0.05 : 0.08 + Math.sin(t * 0.7) * 0.05, headZ: Math.sin(t * 2.6) * 0.08, legR: Math.max(0, s) * -0.16, y: Math.abs(Math.sin(t * 2.6)) * 0.015 });
            if (b !== bar) { bar = b; if (d < 22 && her.z > 170) sfx.strum(Math.floor(b / 2) % 4, Math.max(0, 1 - d / 22) * (sing > 0 ? 1 : 0.55)); }
            if (idle < 0 && d < 13 && F() && !busy) { idle = 15; bark(cow.obj, Math.random() < 0.2 ? C.ask : line(C.idle), cow.high + 0.1, 3.2); }
        },
        dispose() { for (const r of rms) r(); cow.dispose(); box.geometry.dispose(); mat.dispose(); sign.geometry.dispose(); sm.dispose(); tex.dispose(); seller.removeFromParent(); g.removeFromParent(); },
    };
}, true);
