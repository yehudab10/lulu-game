// features/adspend/mordy.js — 📺 MORDY, who sells the screens: a man, a folding table and a very bright board at the south end of the plaza. One ✋ that asks
// what she came for (golden rule 13); the ad itself is put together in studio.js. Gone on Shabbos / Yom Tov.
import { readBoth } from "../../core/twoway.js";
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { spawnPerson } from "../../core/people.js";
import { models } from "../../models.js";
import { Geo } from "../farm/geo.js";
import { addPiece, T, shut, night } from "../timessq/state.js";
import { SCREENS, on as onWall } from "../timessq/layout.js";
import { face, words } from "../timessq/art.js";
import { L, STYLES, FACE } from "./data.js";
import * as R from "./rules.js";
import * as AD from "./index.js";
import { openStudio, openBoard } from "./studio.js";

/** Where he stands (town-local metres), facing the way people come: up from Canal St. */
export const AT = { x: -92.5, z: 229.5, h: Math.PI * 0.86 };
export const M = { p: null, seen: 0, shot: null, n: 0 };
const O = { emoji: "📺", color: "#D81B60" };

function board() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 384; const g = c.getContext("2d");
    const k = g.createLinearGradient(0, 0, 0, 384); k.addColorStop(0, "#D81B60"); k.addColorStop(1, "#6A1B9A"); g.fillStyle = k; g.fillRect(0, 0, 256, 384);
    g.save(); g.translate(128, 196); g.fillStyle = "rgba(255,255,255,.16)"; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-34, 300); g.lineTo(34, 300); g.fill(); } g.restore();
    words(g, "YOUR SHOP UP THERE", 128, 74, 226, 116, "#FFFFFF", 2); g.save(); g.translate(0, 126); face(g, { art: "star", name: "", line: "" }, "tall", 256, 200); g.restore(); words(g, "ASK MORDY", 128, 336, 226, 60, "#FFEB3B", 1);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// (first: the crowd reads what stands on the plaza before it takes its places)
addPiece("mordy", root => {
    if (!AD.live()) return null;
    const grp = new THREE.Group(); grp.name = "AdspendMordy"; grp.position.set(AT.x, 0.06, AT.z); grp.rotation.y = AT.h; root.add(grp);
    const G = new Geo(85), leg = "#8D99A6";
    // the table (in front of him), its cloth, a cash box, a stack of forms, a coffee; the board on its easel beside it
    G.box(-0.85, 0.85, 0.72, 0.78, 0.62, 1.26, "#F5F5F5"); G.box(-0.88, 0.88, 0.34, 0.76, 1.24, 1.28, "#D81B60"); for (const x of [-0.87, 0.85]) G.box(x, x + 0.02, 0.34, 0.76, 0.62, 1.28, "#D81B60"); G.box(-0.88, 0.88, 0.34, 0.4, 1.27, 1.3, "#FFD54F");
    for (const x of [-0.78, 0.74]) for (const z of [0.66, 1.18]) G.box(x, x + 0.04, 0, 0.72, z, z + 0.04, leg);
    G.box(-0.7, -0.36, 0.78, 0.92, 0.8, 1.06, "#37474F"); G.box(-0.57, -0.49, 0.92, 0.95, 0.9, 0.96, "#FFD54F"); G.rbox(0.1, 0.78, 0.94, 0.25, 0.3, 0.06, 0.22, "#FFFFFF"); G.rbox(0.1, 0.84, 0.94, -0.12, 0.3, 0.012, 0.22, "#FFF59D"); G.prim("cyl12", 0.6, 0.78, 1.0, 0, 0.045, 0.13, 0.045, "#1565C0"); G.prim("cyl12", 0.6, 0.905, 1.0, 0, 0.048, 0.015, 0.048, "#FFFFFF");
    for (const x of [1.16, 1.98]) G.stick(x, 0, 0.98, x + (x < 1.5 ? 0.08 : -0.08), 2.12, 0.72, 0.05, "#5D4037"); G.stick(1.57, 0, 0.34, 1.57, 1.9, 0.74, 0.05, "#5D4037"); G.box(1.08, 2.06, 0.62, 0.68, 0.86, 0.98, "#5D4037");
    const body = new THREE.Mesh(G.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true })); body.name = "AdspendMordy_table"; body.castShadow = body.receiveShadow = true; grp.add(body);
    const tex = board(), lit = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.38), readBoth(new THREE.MeshStandardMaterial({ map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.25, roughness: 0.6, side: THREE.DoubleSide }))); lit.name = "AdspendMordy_board"; lit.position.set(1.57, 1.38, 0.85); lit.rotation.x = -0.11; grp.add(lit);
    const c = Math.cos(AT.h), s = Math.sin(AT.h), w = (x, z) => [AT.x + x * c + z * s, AT.z - x * s + z * c];
    for (const [x, z, r] of [[-0.45, 0.95, 0.55], [0.45, 0.95, 0.55], [1.57, 0.8, 0.55], [0, 0, 0.45]]) { const p = w(x, z), q = ctx.manhattan.toWorld(p[0], p[1]); T.P.cols.push([p[0], p[1], r + 0.35]); ctx.town.addCollider({ x: q.x, z: q.z, r, kind: "wall", manhattan: true }); }
    // (nobody parks in front of his table: only the crowd reads these)
    for (const z of [2.2, 4.4]) { const p = w(0.3, z); T.P.cols.push([p[0], p[1], 1.5]); }
    M.grp = grp; let was = null;
    return {
        tick(dt, t, her) {
            const here = !shut() && AD.live(); if (here !== was) { was = here; grp.visible = here; }
            if (!here) return;
            lit.material.emissiveIntensity = 0.22 + 0.6 * night();
            if (!M.p) { if (!models.npcMan) return; M.p = spawnPerson("npcMan", { colors: { Top: "#D81B60", Shirt: "#D81B60", Bottom: "#263238", Hair: "#424242" } }); M.p.obj.position.set(0, 0, 0); grp.add(M.p.obj); }
            const d = her ? Math.hypot(her.x - AT.x, her.z - AT.z) : 99; M.p.obj.visible = d < 90; if (d >= 90) return;
            const want = d < 9 ? Math.atan2(her.x - AT.x, her.z - AT.z) - AT.h : 0, a = Math.max(-1, Math.min(1, Math.atan2(Math.sin(want), Math.cos(want)))); M.p.obj.rotation.y += (a - M.p.obj.rotation.y) * Math.min(1, dt * 5);
            M.p.update(dt, { talk: d < 6 || t % 14 < 5 }); if (d >= 6 && t % 14 < 5 && M.n !== Math.floor(t / 14)) { M.n = Math.floor(t / 14); try { M.p.act(["point", "wave", "look"][M.n % 3]); } catch (e) { /* */ } }
            if (M.shot) look(dt);
        },
        dispose() { if (M.p) { M.p.obj.removeFromParent(); M.p = null; } M.shot = null; M.grp = null; body.geometry.dispose(); body.material.dispose(); lit.geometry.dispose(); lit.material.dispose(); tex.dispose(); grp.removeFromParent(); },
    };
}, true);

// ── "there it is": the camera goes up to the screen she bought for a moment, and comes back by itself (the game's camera sets itself again every frame) ──
const _p = new THREE.Vector3(), _l = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
export function showOff(id) { const S = SCREENS.find(s => s.id === id); if (S) M.shot = { S, t: 0, dur: 5.2 }; }
function look(dt) {
    const s = M.shot, S = s.S, cam = ctx.camera; s.t += dt; if (s.t > s.dur || !ctx.foot || !ctx.foot.active) { M.shot = null; return; }
    const part = S.parts[Math.floor((S.parts.length - 1) / 2)], y = (S.y0 + S.y1) / 2, hgt = S.y1 - S.y0, wide = S.parts.reduce((a, p) => a + p[2] - p[1], 0), up = cam.aspect < 1;
    const f = Math.tan(cam.fov * Math.PI / 360), back = Math.max(hgt / f, wide / (f * cam.aspect)) * (up ? 0.8 : 0.72), u = S.parts.length > 1 ? (part[1] < 1 ? part[1] : part[2]) : (part[1] + part[2]) / 2;
    const a = onWall(part[0], u, 0), b = onWall(part[0], u, Math.min(26, back)), o = ctx.manhattan.origin; _p.set(o.x + b.x, Math.max(2.4, y - 5), o.z + b.z); _l.set(o.x + a.x, y, o.z + a.z);
    const e = x => x * x * (3 - 2 * x), k = e(Math.min(1, s.t / 0.9)) * e(Math.min(1, (s.dur - s.t) / 0.8)); _m.lookAt(_p, _l, UP); _q.setFromRotationMatrix(_m);
    cam.position.lerp(_p, k); cam.quaternion.slerp(_q, k); cam.updateMatrixWorld();
}

// ── the talk ──
const pick = a => a[M.seen++ % a.length];
export async function talk() {
    emit("adspend:mordy", {}); AD.S.met = 1;
    for (let hi = pick(L.hi), n = 0; n < 8; n++) {
        const B = AD.business(), mine = AD.mineUp().filter(a => !a.co), rows = [];
        rows.push([L.rowNew, async () => { if (!B.kinds.length) { await say(L.who, L.noShop, O); return true; } openStudio(); return false; }]);
        if (mine.length) rows.push([L.rowMine, async () => { const a = mine[mine.length - 1]; await say(L.who, a.told ? L.result[a.kind || R.verdict(a.q)](AD.percent()) : `The numbers come in two days after it goes up. Till then they just… look. Orders pay ${AD.percent()}% more so far.`, O); return true; }]);
        const fo = AD.faceOffer();
        if (fo) rows.push([FACE.row, async () => { const p = await choose(L.who, FACE.offer(fo.name, fo.pay), FACE.poses.concat(L.not), O); if (p == null || p < 0 || p > 2) return true; const r = AD.faceDone(p); if (!r) return true; await say(L.who, `${pick(r.good ? FACE.good : FACE.bad)} ${r.pay} coins.`, O); showOff(AD.V.show.screen); setTimeout(() => { try { ctx.banter.say(FACE.up); } catch (e) { /* */ } }, 1400); return false; }]);
        rows.push([L.rowWho, async () => { openBoard(); return false; }]);
        rows.push([L.rowTaste, async () => { const t = R.tasteOf(R.weekOf(AD.now())); await say(L.who, L.taste[t[0]] + L.tasteNot[t[STYLES.length - 1]], O); return true; }]);
        const i = await choose(L.who, n ? "What else?" : hi, rows.map(r => r[0]).concat(L.not), O);
        if (i == null || i < 0 || i >= rows.length || !await rows[i][1]()) return;
    }
}
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ r: 2.6, short: "ASK", label: () => L.spot, act: () => talk(),
        pos: () => { if (!M.grp || !M.grp.visible || !AD.live()) return null; const p = ctx.manhattan.toWorld(AT.x + Math.sin(AT.h) * 1.7, AT.z + Math.cos(AT.h) * 1.7); return { x: p.x, z: p.z }; } });
});
