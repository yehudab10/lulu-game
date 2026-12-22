// features/bigidea/signs.js — 🪧 A LAW HAS A SIGN (roadmap 88, step 2): a player who froze the rents SEES that the rents are
// frozen. A board on two posts at the kerb for each of her ideas in the town she's in: a question while people fight over it, the
// law once it stands (feel.js › signOf). An idea about one street stands on that street; one about the whole town on six of them.
// Cheap: ≤ MAX ideas, each one InstancedMesh (its own little canvas) + the posts and the ice for all of them; built when she's in
// that town, nothing at all without an idea. SG.sites = where they stand: street.js puts the people there.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, on, hook } from "../../core/ctx.js";
import { toWorld, streetPoint, PL } from "../town/plan.js";
import * as I from "./ideas.js";
import * as E from "./engine.js";
import { STREET } from "./notice.js";
import { signs } from "./world.js";

export const TUNE = { max: 3, town: 6, street: 2, out: 0.95, w: 2.0, h: 1.2, y: 1.72, turn: 0.62, clear: 1.5 };
export const SG = { key: "", town: null, group: null, sites: [], built: 0 };
const LOOK = {      // [board, words, edge] by what it does
    on: ["#FFF8E1", "#1A237E", "#1A237E"], freeze: ["#E3F6FF", "#0D4F8B", "#4FB3E8"], cut: ["#FFFDE7", "#1B6B2E", "#43A047"], free: ["#E8F8E4", "#1B6B2E", "#E91E63"], raise: ["#FFF3E0", "#B23C00", "#F57C00"],
    ban: ["#FFFFFF", "#B71C1C", "#D32F2F"], tax: ["#FFF8E1", "#5D4037", "#8D6E63"], any: ["#1E6B52", "#FFFFFF", "#FFFFFF"],
};
/** The board: a drawn emblem over nothing fancy — the big line as large as it goes, the small line under it. */
function face(lines, what) {
    const c = document.createElement("canvas"), W = c.width = 512, H = c.height = Math.round(512 * TUNE.h / TUNE.w), g = c.getContext("2d"), L = LOOK[what] || LOOK.any;
    g.fillStyle = L[2]; g.fillRect(0, 0, W, H); g.fillStyle = L[0]; g.fillRect(11, 11, W - 22, H - 22);
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = L[1];
    const words = lines[0].split(" "), font = s => { g.font = `700 ${s}px Fredoka, Arial, sans-serif`; };
    let best = null;
    for (let n = 1; n <= 3; n++) for (let s = 104; s >= 34; s -= 6) {      // (the fewest rows that let the letters be biggest)
        font(s); const rows = []; let row = "";
        for (const w of words) { const t = row ? row + " " + w : w; if (g.measureText(t).width > W - 56 && row) { rows.push(row); row = w; } else row = t; }
        rows.push(row);
        if (rows.length <= n && rows.length * s * 0.98 <= H - 96 && rows.every(r => g.measureText(r).width <= W - 48)) { if (!best || s > best.s) best = { s, rows }; break; }
    }
    if (!best) best = { s: 34, rows: [lines[0]] };
    font(best.s); const y0 = (H - 62) / 2 + 12;
    best.rows.forEach((r, i) => g.fillText(r, W / 2, y0 + (i - (best.rows.length - 1) / 2) * best.s * 0.98, W - 44));
    if (what === "ban") { g.strokeStyle = "rgba(211,47,47,.2)"; g.lineWidth = 26; g.beginPath(); g.arc(W / 2, H / 2 - 14, 108, 0, 7); g.moveTo(W / 2 - 76, H / 2 - 90); g.lineTo(W / 2 + 76, H / 2 + 62); g.stroke(); }
    g.fillStyle = L[2]; g.fillRect(11, H - 62, W - 22, 51); g.fillStyle = what === "any" ? "#1E6B52" : "#FFFFFF";
    let s = 27; g.font = `600 ${s}px Fredoka, Arial, sans-serif`; while (s > 15 && g.measureText(lines[1]).width > W - 44) g.font = `600 ${--s}px Fredoka, Arial, sans-serif`;
    g.fillText(lines[1], W / 2, H - 36, W - 40);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
}
const part = (w, h, d, x, y, z, hex, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateZ(rx); g.translate(x, y, z); const n = g.attributes.position.count, k = new THREE.Color(hex), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; };
const merged = list => { const g = mergeGeometries(list, false); list.forEach(x => x.dispose()); return g; };
const W2 = TUNE.w / 2;
const GEO = {};
const geo = () => (GEO.board ? GEO : Object.assign(GEO, {
    board: new THREE.PlaneGeometry(TUNE.w, TUNE.h).translate(0, TUNE.y, 0.05), back: new THREE.PlaneGeometry(TUNE.w, TUNE.h).rotateY(Math.PI).translate(0, TUNE.y, -0.05),
    posts: merged([part(0.075, 2.36, 0.075, -W2 + 0.12, 1.18, 0, "#8D6E63"), part(0.075, 2.36, 0.075, W2 - 0.12, 1.18, 0, "#8D6E63"), part(TUNE.w + 0.06, TUNE.h + 0.06, 0.06, 0, TUNE.y, 0, "#6D4C41"), part(0.34, 0.09, 0.34, -W2 + 0.12, 0.045, 0, "#9E9E9E"), part(0.34, 0.09, 0.34, W2 - 0.12, 0.045, 0, "#9E9E9E")]),
    // a cap of ice along the top, icicles off the bottom edge (one of them has given up)
    ice: merged([part(TUNE.w + 0.16, 0.12, 0.2, 0, TUNE.y + TUNE.h / 2 + 0.06, 0, "#FFFFFF"), part(0.5, 0.1, 0.24, -0.4, TUNE.y + TUNE.h / 2 + 0.14, 0, "#F4FBFF"), part(0.36, 0.09, 0.22, 0.42, TUNE.y + TUNE.h / 2 + 0.13, 0, "#F4FBFF")]
        .concat([[-0.72, 0.2], [-0.5, 0.32], [-0.31, 0.16], [-0.05, 0.27], [0.2, 0.4], [0.44, 0.18], [0.7, 0.3]].map(([x, l]) => part(0.055, l, 0.055, x, TUNE.y - TUNE.h / 2 - l / 2, 0, "#CDEEFF", 0)))),
    // balloons on a free one
    party: (() => { const L = []; for (const [x, y, r, c] of [[-W2 + 0.05, 2.78, 0.17, "#E91E63"], [-W2 - 0.16, 2.6, 0.15, "#FFC107"], [-W2 + 0.26, 2.62, 0.14, "#29B6F6"], [W2 - 0.05, 2.76, 0.17, "#7E57C2"], [W2 + 0.17, 2.58, 0.15, "#66BB6A"]]) { const g = new THREE.SphereGeometry(r, 9, 7).toNonIndexed(); g.translate(x, y, 0); const n = g.attributes.position.count, k = new THREE.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); L.push(g); } return merged(L); })(),
}));
let paint = null;
const paintMat = () => paint || (paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }));

/** By the sea there's no street: Coney Island's own places (its local x, z and which way is the sea; people stand on the land side). */
const SHORE = { ci_walk: [[-22, 93.4], [44, 93.4]], ci_beach: [[-14, 116]], ci_pier: [[-54.6, 132, 1, 0]] };
/** Where the boards of an idea stand (world): on its street, or on six of the town's (the ones with shops first). */
export function placesFor(idea, k = 0) {
    const B = ctx.town && ctx.town.built, P = I.WHERE[idea.where]; if (!B || !PL.STREETS.length) return [];
    const shore = SHORE[idea.where], C = ctx.coney;
    if (shore && C && C.toWorld) return shore.map(([x, z, nx = 0, nz = 1], i) => { const w = C.toWorld(x, z), o = C.toWorld(0, 0), q = C.toWorld(nx, nz), n = Math.hypot(q.x - o.x, q.z - o.z) || 1; return { x: w.x, z: w.z, nx: (q.x - o.x) / n, nz: (q.z - o.z) / n, street: P.card, h: Math.atan2(q.x - o.x, q.z - o.z) + TUNE.turn * (i % 2 ? -0.5 : 0.5) }; });
    const long = PL.STREETS.filter(s => s.a1 - s.a0 > 60), own = STREET[idea.where] && PL.byName[STREET[idea.where]];
    const list = P.kind === "town" || !own ? long.map(s => [Object.values(STREET).includes(s.name) ? 0 : 1, I.roll(idea.seed, s.name), s]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, TUNE.town).map(x => x[2]) : Array(TUNE.street).fill(own), out = [];
    const o = {}, w = {};
    list.forEach((st, i) => {
        for (let t = 0; t < 14; t++) {
            const side = I.roll(idea.seed, st.name, i, t, "s") < 0.5 ? -1 : 1, a = st.a0 + 14 + I.roll(idea.seed, k, st.name, i, t) * (st.a1 - st.a0 - 28);
            if (st.cross.some(c => Math.abs(c.a - a) < 15) || (st.walk || 0) - st.outer < 1.6) continue;
            streetPoint(st, a, side * (st.outer + TUNE.out), o); toWorld(o.x, o.z, w);
            if ((B.near(w.x, w.z) || []).some(c => Math.hypot(c.x - w.x, c.z - w.z) < (c.r || 0.3) + TUNE.clear) || SG.sites.concat(out).some(s => Math.hypot(s.x - w.x, s.z - w.z) < 14)) continue;
            const c0 = streetPoint(st, a, 0, {}), m = toWorld(c0.x, c0.z, {}), nx = (m.x - w.x), nz = (m.z - w.z), n = Math.hypot(nx, nz) || 1;
            out.push({ x: w.x, z: w.z, nx: nx / n, nz: nz / n, street: st.name, h: Math.atan2(nx, nz) + TUNE.turn * (I.roll(idea.seed, i, "t") < 0.5 ? -1 : 1) });
            break;
        }
    });
    return out;
}
function drop() {
    if (SG.group) { SG.group.removeFromParent(); SG.group.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.material && o.material.map) { o.material.map.dispose(); o.material.dispose(); } }); }
    SG.group = null; SG.sites = []; SG.key = ""; SG.town = null;
}
const _m = new THREE.Matrix4(), _y = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3();
function build(L) {
    const G = geo(), g = SG.group = new THREE.Group(); g.name = "BigIdeaSigns";
    const all = [], ice = [], party = [];
    for (const [k, s] of L.entries()) {
        const at = placesFor(s.run.idea, k), what = s.run.st === "on" ? "on" : LOOK[s.run.idea.do] ? s.run.idea.do : "any";
        if (!at.length) continue;
        const tex = face(s.lines, what), mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.28 });      // (a law can be read in the shade and at night)
        for (const gm of [G.board, G.back]) { const im = new THREE.InstancedMesh(gm, mat, at.length); at.forEach((p, i) => im.setMatrixAt(i, put(p))); im.frustumCulled = false; g.add(im); }
        for (const p of at) { p.run = s.run.id; p.lines = s.lines; SG.sites.push(p); all.push(p); if (what === "freeze") ice.push(p); if (what === "free") party.push(p); }
    }
    for (const [gm, list] of [[G.posts, all], [G.ice, ice], [G.party, party]]) if (list.length) { const im = new THREE.InstancedMesh(gm, paintMat(), list.length); list.forEach((p, i) => im.setMatrixAt(i, put(p))); im.frustumCulled = false; im.castShadow = gm === G.posts; g.add(im); }
    ctx.scene.add(g); SG.built++;
}
const put = p => _m.compose(_p.set(p.x, 0, p.z), _q.setFromAxisAngle(_y, p.h), _s);
let t = 0;
/** Twice a second: the right boards for the town she's in. */
export function signTick(dt) {
    if ((t -= dt) > 0) return; t = 0.5;
    const T = ctx.town, on_ = E.all().length > 0 && T && T.active && T.built && E.live();
    if (!on_) { if (SG.key) drop(); return; }
    const L = signs(T.id).sort((a, b) => (a.run.st === "stands" ? 1 : 0) - (b.run.st === "stands" ? 1 : 0)).slice(0, TUNE.max);
    const key = L.length ? `${T.id}@${Math.round(PL.ORIGIN.x)},${Math.round(PL.ORIGIN.z)}|` + L.map(s => s.run.id + s.run.st + s.lines[0] + (s.run.pn || "")).join("|") : "";
    if (key === SG.key) return;
    drop(); SG.key = key; SG.town = T.id;
    if (key) build(L);
}
hook("hud", signTick);
on("town:leave", drop); on("title", drop);
