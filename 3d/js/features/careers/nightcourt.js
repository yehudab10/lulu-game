// features/careers/nightcourt.js — 👩‍⚖️ NIGHT COURT: she sits as the judge (plan §6.3; the row, the docket, the lines:
// roles/judge.js). The courthouses are features/places': this file builds her sitting as one of ITS OWN courtroom scenes
// (`ctx.civic.courts.addCase`, launched the way the 2B doors are: `sitIn`) and dresses law's courtroom set for the
// NIGHT while it runs — the windows dark, the room lit by the lamps, a banker's lamp on the bench, a NIGHT COURT plate
// on its front, a thin late crowd — and puts everything back when the scene is left. Nothing in places/ or law/ is edited.
//
// What a player SEES: over her shoulder from the bench — her robe, the gavel, the two tables — the bailiff asleep on his
// feet by the wall (z's drifting up); he wakes, reads the claim, the two sides WALK IN through the gate to their tables;
// each has a say; she asks each ONE question (her face, on the bench, looking over the room); "Approach." — they come up
// to the bench; she rules; the gavel comes down, SO ORDERED! on the wall above her; the two of them take it (a nod, a
// cheer, a face in a hand), one says so, and they walk out together or apart. Three claims; then the lobby: paid by rank
// inside the career cap. NPC small claims only: nothing here hears, fines or rules on another player.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { say as dlgSay, choose as dlgChoose } from "../../core/dialog.js";
import { ui } from "../../core/uisfx.js";
import { walkTo } from "../law/scene.js";
import JUDGE from "./roles/judge.js";
import { take as takeBent } from "./bent.js";
import * as R from "./rules.js";
import { S, K, endShift, pushResult, INDOOR, ledger, now } from "./engine.js";
import { word, pause, verdictOf } from "./lawshift.js";

const ID = "judge", CASE_ID = "careers_night";
export const NC = { active: false, pending: false, last: null, force: {}, beat: "", stats: { sittings: 0, claims: 0, words: 0, walked: 0 }, night: null };
const MODEL = { woman: "npcWoman", man: "npcMan", kid: "npcKid" };
const wide = () => innerWidth > innerHeight;
const BENCH = [0, 1.32, -6.6, 0];                                    // (law/court.js › POS.judge)
const SEATED = [0, 1.22, -6.6, 0];                                   // (her, a little lower than the judge's mark: the bench's edge hides her robe below the waist)
const TABLE = { p: [-1.95, 0, -0.35], d: [1.95, 0, -0.35] };         // (behind their chairs, facing the bench)
const BAR = { p: [-0.62, 0, -3.5], d: [0.62, 0, -3.5] };             // ("Approach": in front of the bench)
const DOOR = { p: [-0.45, 0, 5.2], d: [0.45, 0, 6.3] }, GATE = { p: [-0.45, 0, 1.3], d: [0.45, 0, 1.3] };
/** The shots (from, look, lens), sideways and upright: the dialogue box covers the bottom of a sideways phone, so those
 *  look a little DOWN and the faces sit in the band above it. */
const SHOTS = {
    // from above and behind the bench (her head below the frame: never the back of it), the well, both tables, the gate —
    // the two of them walk in facing the lens; upright the gavel in her hand at the bottom corner
    // (ci/polish4: from just over the bench's FRONT edge — from behind it the empty bench top filled the bottom half of
    //  the picture, the people small and dark beyond it; now the well, the tables, the gate and the door fill it)
    seat: () => (wide() ? [[0.95, 3.25, -5.55], [-0.2, 1.15, 1.2], 40] : [[0.6, 2.75, -5.45], [-0.1, 1.3, 3.2], 56]),
    // (ci/polish4) the two of them walking in: low, from the well, down the aisle — they come toward the lens with the
    // gallery doors behind them, about a third of the picture's height by the gate
    aisle: () => (wide() ? [[0.3, 1.6, -2.8], [0, 1.1, 3.0], 42] : [[0.2, 1.6, -2.4], [0, 1.0, 3.0], 54]),
    // the room, from the aisle: her on the bench under the seal, the lamp, the NIGHT COURT plate, the dark windows
    room: () => (wide() ? [[0, 2.6, -0.2], [0, 2.3, -6.6], 36] : [[0, 2.9, 1.6], [0, 2.0, -6.6], 30]),
    // her on the bench from the well: her face, the gavel in her hand, the lamp, clear wall above her for the word (the eye
    // about level with her: the bench's edge hides the robe below her waist — from above it read as a tub)
    bench: () => (wide() ? [[0.45, 2.8, -3.3], [0.1, 2.55, -6.6], 28] : [[0.4, 2.8, -2.6], [0.12, 2.55, -6.6], 36]),
    // the blow and the word: a little higher, so there is clear wall over her head for SO ORDERED!
    gavel: () => (wide() ? [[0.45, 2.95, -3.3], [0.1, 2.85, -6.6], 32] : [[0.4, 2.9, -2.5], [0.12, 2.75, -6.6], 40]),
    p: () => (wide() ? [[-0.85, 1.75, -3.0], [-1.95, 1.15, -0.35], 38] : [[-0.95, 1.85, -3.9], [-1.95, 1.42, -0.35], 44]),
    d: () => (wide() ? [[0.85, 1.75, -3.0], [1.95, 1.15, -0.35], 38] : [[0.95, 1.85, -3.9], [1.95, 1.42, -0.35], 44]),
    // the two of them at the bar, from beside her on the bench (their faces up at her; her head and the gavel out of
    // the way: over her shoulder they hid one side)
    // (from her gavel side: the lamp stands on the other)
    // (ci/polish4: over the bench's front edge, not from behind it — the empty bench top was half the picture)
    // (upright from the gavel side of the bench: over its front edge the two were cut by the sides of the narrow picture)
    bar: () => (wide() ? [[0.8, 2.75, -5.55], [-0.05, 1.3, -3.4], 50] : [[2.6, 2.5, -4.6], [0.0, 0.95, -3.5], 56]),
    // the bailiff, head-on (he faces the room): the night in the windows either side of him
    // (ci/polish4: a MEDIUM shot — waist up, the window either side — his face filled the phone before)
    bailiff: () => (wide() ? [[-2.0, 1.7, -3.55], [-5.7, 1.35, -3.6], 32] : [[-1.7, 1.75, -3.55], [-5.7, 1.3, -3.6], 44]),
};
const _box = new THREE.Box3();
const pickOf = (list, dice) => list[Math.floor(dice() * list.length)];
/** Her three picks in the claim's own order (the data lists the fair one first: she must not learn "always the top row"). */
const mixed = (list, dice) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(dice() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gone = () => ctx.state !== "placesHearing";
const GONE = { gone: true };
const live = () => { if (gone()) throw GONE; };

// ── the room at night (put back when the scene is left) ──
function plate() {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 112;
    const g = cv.getContext("2d");
    g.fillStyle = "#141A33"; g.fillRect(0, 0, 512, 112);
    g.strokeStyle = "#E8C766"; g.lineWidth = 6; g.strokeRect(7, 7, 498, 98);
    g.fillStyle = "#F2D680"; g.font = "900 50px Georgia, 'Times New Roman', serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("NIGHT COURT", 298, 60, 372);
    // a crescent moon at the left (clear of the N)
    g.beginPath(); g.arc(60, 56, 24, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#141A33"; g.beginPath(); g.arc(71, 48, 21, 0, Math.PI * 2); g.fill();
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.376), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    m.position.set(0, 1.5, -5.405);
    return m;
}
function lamp() {
    const g = new THREE.Group(), brass = new THREE.MeshStandardMaterial({ color: "#C9A227", metalness: 0.7, roughness: 0.35 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.03, 14), brass); base.position.y = 0.015;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 8), brass); stem.position.y = 0.16;
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 14, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: "#1E7A4A", emissive: "#2E9E62", emissiveIntensity: 0.7, roughness: 0.4, side: THREE.DoubleSide }));
    shade.rotation.z = Math.PI / 2; shade.rotation.y = Math.PI / 2; shade.position.y = 0.3;
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: "#FFE9B0" })); glow.position.y = 0.285;
    const light = new THREE.PointLight("#FFD9A0", 5.5, 6, 1.6); light.position.y = 0.42;
    g.add(base, stem, shade, glow, light);
    g.position.set(-0.85, 2.3, -5.95);
    return g;
}
/** Four brass pendant lamps hung from the courtroom's own ceiling over the pews (measured: the set comes from law's
 *  courtroom), each a warm globe that lights the pews, the carpet and the walls round it. */
function pendants(room) {
    const out = [];
    try {
        const b = new THREE.Box3().setFromObject(room); if (b.isEmpty()) return out;
        const top = Math.min(b.max.y, 6), cx = (b.min.x + b.max.x) / 2, hw = (b.max.x - b.min.x) / 2, y = Math.max(2.6, top - 1.0);
        const brass = new THREE.MeshStandardMaterial({ color: "#B08A3E", roughness: 0.4, metalness: 0.6 });
        const glass = new THREE.MeshStandardMaterial({ color: "#FFF1D6", emissive: "#FFD58A", emissiveIntensity: 1.15, roughness: 0.3 });
        for (const x of [cx - hw * 0.45, cx + hw * 0.45]) for (const z of [1.4, 4.6]) {
            const g = new THREE.Group(); g.name = "NightPendant";
            const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, top - y, 6), brass); rod.position.y = (top - y) / 2;
            const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.08, 12), brass); cap.position.y = 0.17;
            const globe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), glass);
            const light = new THREE.PointLight("#FFD39A", 3.4, 8, 1.3); light.position.y = -0.1;
            g.add(rod, cap, globe, light); g.position.set(x, y, z); out.push(g);
        }
    } catch (e) { /* */ }
    return out;
}
/** Dress the courtroom for the night. → what to undo. */
function dress(H) {
    const C = H.C, set = C.set, undo = [];
    const keep = (o, k, v) => { const was = o[k] && o[k].clone ? o[k].clone() : o[k]; undo.push(() => { if (was && was.clone && o[k] && o[k].copy) o[k].copy(was); else o[k] = was; }); if (v !== undefined) { if (o[k] && o[k].set && typeof v === "string") o[k].set(v); else o[k] = v; } };
    // (ci/polish4: night is OUTSIDE — inside, warm lamp-light: the wood reads as wood, the carpet as carpet, nobody floats in the dark)
    try { keep(set.sun, "intensity", 0.1); keep(set.sun, "color", "#8FA8FF"); keep(set.hemi, "intensity", 0.62); keep(set.hemi, "color", "#FFE6C4"); if (set.key) keep(set.key, "intensity", 0.3); } catch (e) { /* a set without them */ }
    // the room's two big ceiling lights down to lamp-light: pools under the globes, the corners dark
    try { for (const o of set.scene.children) if (o.isPointLight) { keep(o, "intensity", 4.2); keep(o, "color", "#FFD9A8"); } } catch (e) { /* */ }
    try { if (set.scene.background && set.scene.background.isColor) keep(set.scene, "background", new THREE.Color("#0B1024")); } catch (e) { /* */ }
    // the tall windows: night outside (their glass stops glowing like noon)
    const seen = new Set();
    C.room.traverse(o => {
        const ms = o.isMesh ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        for (const m of ms) if (m && /WindowLight/i.test(m.name || "") && !seen.has(m)) { seen.add(m); keep(m, "color", "#16224A"); if (m.emissive) keep(m, "emissive", "#22357A"); keep(m, "emissiveIntensity", 0.55); }
    });
    // no judge (she is), no prosecutor (small claims), a thin late gallery
    for (const p of [C.judge, C.prosecutor, ...(C.jurors || [])]) if (p && p.obj) { keep(p.obj, "visible", false); }
    // (the gavel is in her hand tonight: the room's own stays in its drawer)
    if (C.gavel) keep(C.gavel, "visible", false);
    // (a thin late gallery, in the back rows: nobody's head behind the two at their tables; no children at this hour)
    let late = 0;
    const tall = o => { try { _box.setFromObject(o); return _box.max.y - _box.min.y > 1.3; } catch (e) { return true; } };
    (C.crowd || []).forEach(p => { if (!p.obj) return; const stay = p.obj.position.z > 5.5 && late < 4 && tall(p.obj); if (stay) late++; else keep(p.obj, "visible", false); });
    // a low light over the well: the two sides' faces read at their tables
    const well = new THREE.PointLight("#FFD9A0", 5.0, 8, 1.4); well.position.set(0, 3.3, -1.4);
    // (…and one over the bar, where they stand for the ruling: the carpet there reads as blue carpet, not a void)
    const barL = new THREE.PointLight("#FFE0B0", 3.6, 6, 1.3); barL.position.set(0, 3.1, -3.4);
    // (…and a soft one over the gallery's aisle: the two of them walk in out of the dark, not as silhouettes)
    const aisle = new THREE.PointLight("#FFE2B8", 2.0, 8, 1.6); aisle.position.set(0, 3.3, 3.2);
    const extra = [plate(), lamp(), well, barL, aisle, ...pendants(C.room)];
    for (const o of extra) { set.scene.add(o); H.extra.push(o); }       // (H.extra: the scene removes them itself)
    return () => { for (const f of undo.reverse()) try { f(); } catch (e) { /* */ } };
}
function undress() { if (NC.night) { try { NC.night(); } catch (e) { /* */ } NC.night = null; } clearZ(); share(null); }

// ── 🌍 a friend watches (golden rule 11): the sitting's cast, shared ──
// The sitting is a set scene, not a room, so together/rooms.js's room cast can't carry it: it rides in its own snapshot
// extra, d.x.nc = { z: her town, r: rows } — the same rows as rooms.js › shareCast ([who, x×10, z×10, y×10, facing×10,
// bits]), ids and poses only, never lines. who: "lulu" · "bailiff" · "p:<claim>" / "d:<claim>". bits: 8 walking ·
// 4 cheering · 128 a face in a hand · 16 asleep (the bailiff) · 32 the gavel up · 64 the gavel down (hers).
// A friend in that courthouse's lobby gets "👀 Watch Night Court" at 2B (nightwatch.js): her own copy of the night
// courtroom with these people in it.
const SHARE = { t: 0, last: "" };
function share(rows) {
    const on = !!(ctx.party && ctx.party.active && ctx.party.setX);
    const v = on && rows ? { z: ctx.town && ctx.town.active ? ctx.town.id || "" : "", r: rows } : null;
    const k = v ? JSON.stringify(v) : "";
    if (k === SHARE.last) return;
    SHARE.last = k;
    try { if (ctx.party && ctx.party.setX) ctx.party.setX("nc", v); } catch (e) { /* */ }
}
const row = (who, o, bits) => [who, Math.round(o.position.x * 10), Math.round(o.position.z * 10), Math.round(o.position.y * 10), Math.round(Math.atan2(Math.sin(o.rotation.y), Math.cos(o.rotation.y)) * 10), bits | 0];
on("state", e => { if (e && e.from === "placesHearing") undress(); });

// ── the bailiff's z's (he sleeps on his feet between claims) ──
const Z = { list: [], t: 0, tex: null };
function zTex() {
    if (Z.tex) return Z.tex;
    const cv = document.createElement("canvas"); cv.width = cv.height = 64;
    const g = cv.getContext("2d"); g.font = "900 54px 'Fredoka','Baloo 2',system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 8; g.strokeStyle = "#1B2550"; g.strokeText("z", 32, 30); g.fillStyle = "#FFFFFF"; g.fillText("z", 32, 30);
    Z.tex = new THREE.CanvasTexture(cv); Z.tex.colorSpace = THREE.SRGBColorSpace;
    return Z.tex;
}
function clearZ() { for (const z of Z.list) if (z.parent) z.parent.remove(z); Z.list.length = 0; }
function tickZ(H, dt, asleep) {
    const b = H.C.bailiff;
    if (!b || !b.obj) return;
    Z.t -= dt;
    if (asleep && Z.t <= 0 && Z.list.length < 4) {
        Z.t = 0.7;
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex(), transparent: true, depthWrite: false }));
        // (they start beside his cap, on the side away from the SKIP chip, and drift up and off that way)
        s.userData.k = 0; s.position.copy(b.obj.position); s.position.y += 1.72; s.position.x += 0.15; s.position.z += 0.2;
        H.C.set.scene.add(s); Z.list.push(s);
    }
    for (let i = Z.list.length - 1; i >= 0; i--) {
        const s = Z.list[i], k = (s.userData.k += dt / 2.4);
        s.position.y += dt * 0.2; s.position.z += dt * (0.04 + Math.sin(k * 9) * 0.08);
        const sc = 0.1 + k * 0.12; s.scale.set(sc, sc, sc);          // (small z's: a doze, not a headline) s.material.opacity = k < 0.15 ? k / 0.15 : Math.max(0, 1 - (k - 0.5) / 0.5);
        if (k >= 1) { s.parent && s.parent.remove(s); Z.list.splice(i, 1); }
    }
}

/** Closed eyes for a townsperson (the bailiff): two lids over his eyes, found on his own baked figure — the dark
 *  ovals at eye height — with a lash line under each. They ride his Body node; hidden while he's awake. */
function lids(p) {
    const B = p && p.limbs && p.limbs.Body;
    if (!B) return null;
    let x = 0.072, y = 1.572, z = 0.19, col = new THREE.Color("#E0A878");
    try {
        const sk = p.obj.getObjectByName("NpcSkin"), P = sk && sk.geometry.attributes.position, Cc = sk && sk.geometry.attributes.color;
        if (P && Cc) {
            let x0 = 9, x1 = -9, y0 = 9, y1 = -9, z1 = -9, n = 0, zs = -9;
            for (let i = 0; i < P.count; i++) {
                const vx = P.getX(i), vy = P.getY(i), vz = P.getZ(i);
                if (vy < 1.5 || vy > 1.63 || vz < 0.1) continue;
                const dark = Cc.getX(i) + Cc.getY(i) + Cc.getZ(i) < 0.12;
                if (dark && vx > 0.02) { n++; x0 = Math.min(x0, vx); x1 = Math.max(x1, vx); y0 = Math.min(y0, vy); y1 = Math.max(y1, vy); z1 = Math.max(z1, vz); }
                else if (!dark && Math.abs(vx) < 0.02 && vz > zs) { zs = vz; col.setRGB(Cc.getX(i), Cc.getY(i), Cc.getZ(i)); }      // (between the eyes: his skin)
            }
            if (n >= 6) { x = (x0 + x1) / 2; y = (y0 + y1) / 2 + 0.008; z = z1 - 0.005; }
        }
    } catch (e) { /* the plain figure: the usual place */ }
    const piv = (p.piv && p.piv.Body) || { x: 0, y: 0, z: 0 };
    const skin = new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 }), lash = new THREE.MeshBasicMaterial({ color: "#2A1A12" });
    const g = new THREE.Group();
    for (const sx of [-1, 1]) {
        const e = new THREE.Group();
        const lid = new THREE.Mesh(new THREE.SphereGeometry(0.037, 14, 10), skin); lid.scale.set(1, 1.5, 0.55);
        const ln = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0055, 6, 14, Math.PI), lash); ln.rotation.z = Math.PI; ln.position.set(0, -0.022, 0.021);
        e.add(lid, ln); e.position.set(sx * x - piv.x, y - piv.y, z - piv.z); g.add(e);
    }
    g.visible = false; B.add(g);
    return g;
}

/** The gavel in her hand (the room's own is put away for the night). */
function gavelFor() {
    const G = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: "#6B3F22", roughness: 0.55 }), brass = new THREE.MeshStandardMaterial({ color: "#D4AF37", metalness: 0.6, roughness: 0.35 });
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.36, 10), wood); handle.position.y = 0.13;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.2, 14), wood); head.rotation.z = Math.PI / 2; head.position.y = 0.31;
    for (const sx of [-1, 1]) { const band = new THREE.Mesh(new THREE.CylinderGeometry(0.061, 0.061, 0.03, 14), brass); band.rotation.z = Math.PI / 2; band.position.set(sx * 0.06, 0.31, 0); G.add(band); }
    G.add(handle, head);
    G.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return G;
}
// her arms on the bench — [upper arm forward, forearm, upper arm out, the gavel's turn in her hand (x, z)]: the gavel
// held up at rest · wound up over her shoulder · down on the block (its head lands on the room's sounding block)
const ARM = { rest: [-0.5, -1.25, 0.4, 1.0, -0.5], up: [-1.5, -1.3, 0.5, 2.6, 0], down: [-0.95, -0.1, 0.55, 2.3, 0] };
const GAVEL = { up: 0.34, hit: 0.46, back: 0.4 };      // (seconds: the wind-up · the blow lands · the way back to rest)
const _pe = new THREE.Euler(), _pq = new THREE.Quaternion(), _pq2 = new THREE.Quaternion();
/** Pose a bone of hers from its rest by a model-space turn (lulu/person.js › poseBone). */
function poseBone(b, x, z = 0) {
    if (!b || !b.userData.rest || !b.userData.restW) return;
    _pq.setFromEuler(_pe.set(x, 0, z, "XYZ"));
    _pq2.copy(b.userData.restW).invert().multiply(_pq).multiply(b.userData.restW);
    b.quaternion.copy(b.userData.rest).multiply(_pq2);
}
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), ease = k => k * k * (3 - 2 * k);

/** Her sitting as one Courtroom-2B "case" (courts.js › addCase): one scene, three claims. */
function caseDef(calls, dice, onDone) {
    const L = JUDGE.L, res = [];
    let view = "seat", M = [], asleep = true, party = { p: null, d: null }, pose = { p: {}, d: {} }, cur = "";
    // the gavel: `gv.t` < 0 = at rest in her hand · else the seconds into a blow (up → down → held down till `gv.held` clears → back)
    const gv = { t: -1, hit: false, held: false, back: 0, obj: null, eyes: null, onHit: null };
    /** Bring the gavel down once; resolves when it lands. `hold`: it stays down on the block until release(). */
    const blow = (hold = false) => new Promise(done => { gv.t = 0; gv.hit = false; gv.held = hold; gv.back = 0; gv.onHit = done; });
    const release = () => { gv.held = false; };
    const LU = H => ({ emoji: "👩‍⚖️", color: JUDGE.color, person: H.cast.lulu });
    const cut = (H, api, v) => { view = v; api.shotOn("lulu"); try { H.C.shot.cut(); } catch (e) { /* */ } };
    const pan = (H, api, v) => { view = v; api.shotOn("lulu"); };
    /** Walk a person along points; resolves when there (or the scene is gone). */
    const walk = (p, pts, face) => new Promise(done => { M.push({ p, pts: pts.slice(), face, done }); });
    const sayAs = async (H, who, name, text, color) => { H.speaker = who; await dlgSay(name, text, { emoji: "🙂", color, auto: 0, person: who === "bailiff" ? H.C.bailiff : party[who] }); H.speaker = null; live(); };
    const act = (p, g) => { try { p && p.act && p.act(g); } catch (e) { /* */ } };
    /** (the pictures: `NC.force.hold = "<beat>"` keeps the scene on a moment until it's cleared) */
    const held = async k => { while (NC.force.hold === k) { await pause(0.1); live(); } };
    const mid = who => who.replace(/^The /, "the ");

    async function claim(H, api, call, n) {
        const C = H.C, P = call.p, D = call.d, PN = P.who.toUpperCase(), DN = D.who.toUpperCase();
        cur = call.id;
        // the bailiff wakes and calls it
        NC.beat = "call"; cut(H, api, n === 0 ? "room" : "bailiff");
        if (n === 0) { await pause(1.8); live(); await held("room"); cut(H, api, "bailiff"); }
        await pause(0.9); live();
        await held("asleep");
        asleep = false; act(C.bailiff, "flinch"); ui("tick");
        await pause(0.45); live();
        if (n === 0) await sayAs(H, "bailiff", "THE BAILIFF", pickOf(L.wake, dice), "#546E7A");
        await sayAs(H, "bailiff", "THE BAILIFF", `${L.call(n)}. ${call.claim}`, "#546E7A");
        // the two sides walk in through the gate to their tables (from over her shoulder)
        NC.beat = "walkin"; cut(H, api, "aisle");
        for (const k of ["p", "d"]) {
            const m = k === "p" ? P : D;
            const q = party[k] = api.add(api.person(MODEL[m.cast] || MODEL.man, m.colors || null, "npcMan"));
            api.place(q, [...DOOR[k], Math.PI]); pose[k] = {};
        }
        await Promise.all([walk(party.p, [GATE.p, TABLE.p], BENCH), pause(0.5).then(() => walk(party.d, [GATE.d, TABLE.d], BENCH))]); live();
        NC.stats.walked++;
        await pause(0.35); live();
        // each has a say
        NC.beat = "sides";
        cut(H, api, "p"); act(party.p, "gab");
        for (const t of P.says) await sayAs(H, "p", PN, t, "#00695C");
        cut(H, api, "d"); act(party.d, "shrug");
        for (const t of D.says) await sayAs(H, "d", DN, t, "#6A1B9A");
        // her two questions: her face on the bench, the pick, the answer at the table
        const qs = [];
        for (const [k, list, name, color] of [["p", mixed(call.askP, dice), PN, "#00695C"], ["d", mixed(call.askD, dice), DN, "#6A1B9A"]]) {
            NC.beat = "ask-" + k; cut(H, api, "bench");
            await pause(0.15); live();
            const i = Math.max(0, await dlgChoose("LULU", `A question for ${mid(k === "p" ? P.who : D.who)}?`, list.map(o => o.t), LU(H))); live();
            const o = list[i] || list[0]; qs.push(o.q);
            act(H.cast.lulu, o.q === "well" ? "point" : o.q === "okay" ? "gab" : "shrug");
            H.speaker = "lulu"; await dlgSay("LULU", o.t.replace(/^\S+\s/, ""), Object.assign({ auto: 0 }, LU(H))); H.speaker = null; live();
            cut(H, api, k); act(party[k], o.q === "well" ? "sigh" : o.q === "okay" ? "gab" : "shrug");
            await sayAs(H, k, name, o.say, color);
        }
        // "Approach." — they come up to the bench; the ruling
        NC.beat = "approach"; cut(H, api, "bar");
        H.speaker = "lulu"; await dlgSay("LULU", "Approach.", Object.assign({ auto: 1.1 }, LU(H))); H.speaker = null; live();
        await Promise.all([walk(party.p, [BAR.p], BENCH), walk(party.d, [BAR.d], BENCH)]); live();
        NC.beat = "bar"; await pause(0.35); live();
        await held("bar");
        NC.beat = "rule"; cut(H, api, "bench");
        await pause(0.15); live();
        const rules = mixed(call.rule, dice);
        // 💼 a bought verdict (bent.js): now and then one side slips an envelope at the bar — a fourth row, for him
        const side = !NC.force.noBribe && (NC.force.bribe || Math.random() < JUDGE.bent.odds) ? (Math.random() < 0.5 ? "p" : "d") : null;
        const bought = side ? rules.find(o => o.for === side) : null;
        if (bought) { await dlgSay(call[side].who, JUDGE.bent.offer, { auto: 0 }); live(); }
        const rows = rules.map(o => o.t).concat(bought ? [`✉️ ${bought.t.replace(/^\S+\s/, "")} · the envelope`] : []);
        const j = NC.force.takeBribe && bought ? rules.length : Math.max(0, await dlgChoose("LULU", "Your ruling, Your Honor?", rows, LU(H))); live();
        const took = !!bought && j === rules.length;
        const rl = took ? bought : rules[j] || rules[0]; qs.push(rl.q);
        H.speaker = "lulu"; await dlgSay("LULU", rl.t.replace(/^\S+\s/, ""), Object.assign({ auto: 0 }, LU(H))); H.speaker = null; live();
        // the gavel: both hands up, down it comes, the word on the wall above her
        NC.beat = "gavel"; cut(H, api, "gavel");
        await blow(true); live();
        try { api.sfx.gavel(); H.C.shot.shake = 0.5; } catch (e) { /* */ }
        act(C.bailiff, "flinch");
        await pause(0.2); live();
        const v = verdictOf(qs);
        if (took) { try { await takeBent("judge", JUDGE, Math.random(), (w, t) => dlgSay(w, t, { auto: 0 })); } catch (e) { console.error("[careers] bent", e); } live(); }
        try { word(L.order, v === "well" ? "#2E7D32" : v === "okay" ? "#EF6C00" : "#C62828", 1.35, H.cast.lulu.obj); NC.stats.words++; } catch (e) { /* */ }
        NC.beat = "word";
        await pause(1.5); live();
        // how the two of them take it (over her shoulder, their faces up at her)
        release();
        NC.beat = "react"; cut(H, api, "bar");
        const w = rl.for, G = { p: w === "both" ? "nod" : w === "p" ? "cheer" : w === "d" ? "facepalm" : "shrug", d: w === "both" ? "nod" : w === "d" ? "cheer" : w === "p" ? "facepalm" : "shrug" };
        for (const k of ["p", "d"]) { if (G[k] === "cheer") pose[k] = { cheer: true }; else if (G[k] === "facepalm") pose[k] = { facepalm: true }; else act(party[k], G[k]); }
        if (w === "none") act(C.bailiff, "facepalm");
        await pause(0.7); live();
        if (rl.by === "bailiff") { cut(H, api, "bailiff"); await sayAs(H, "bailiff", "THE BAILIFF", rl.say, "#546E7A"); }
        else await sayAs(H, rl.by, rl.by === "p" ? PN : DN, rl.say, rl.by === "p" ? "#00695C" : "#6A1B9A");
        if (w === "both") { const o2 = rl.by === "p" ? "d" : "p"; cut(H, api, "bar"); await sayAs(H, o2, o2 === "p" ? PN : DN, pickOf(L.both, dice), o2 === "p" ? "#00695C" : "#6A1B9A"); }
        res.push(v); NC.stats.claims++;
        if (S().shift && S().shift.role === ID) pushResult(v);
        // out they go (together when it was fair, one fast and one slow when it wasn't)
        NC.beat = "walkout"; cut(H, api, "seat"); pose.p = {}; pose.d = {};
        const out = k => walk(party[k], [GATE[k], DOOR[k]], null);
        await Promise.all([out("p"), pause(w === "both" ? 0.25 : 0.9).then(() => out("d"))]); live();
        for (const k of ["p", "d"]) { try { C.set.scene.remove(party[k].obj); } catch (e) { /* */ } party[k] = null; }
        asleep = true;
        await pause(0.5); live();
    }
    async function run(H, api) {
        try {
            for (let n = 0; n < calls.length; n++) await claim(H, api, calls[n], n);
            NC.beat = "adjourn"; cut(H, api, "bench");
            H.speaker = "lulu"; await dlgSay("LULU", L.adjourn, Object.assign({ auto: 0 }, LU(H))); H.speaker = null; live();
            await blow(); if (gone()) return;
            try { api.sfx.gavel(); H.C.shot.shake = 0.5; } catch (e) { /* */ }
            await pause(0.8);
        } catch (e) { if (e !== GONE) console.error("[careers] night court", e); }
    }
    return {
        id: CASE_ID, town: null, title: "NIGHT COURT", priority: 9, oneADay: false, solo: false,
        cast: { lulu: { name: "LULU", emoji: "👩‍⚖️", color: JUDGE.color, seat: "gallery" } },
        label: "👩‍⚖️ Night Court", models: ["npcWoman", "npcMan", "npcKid"],
        available: () => NC.active,
        hearings: [{ title: L.caption, steps: [{ do: run }] }],
        own: ["lulu", "bailiff", "judge"],
        setup(H, api) {
            M = []; asleep = true; view = "seat"; NC.beat = ""; gv.t = -1; gv.held = false; gv.onHit = null;
            undress(); NC.night = dress(H);
            const me = H.cast.lulu;
            api.place(me, SEATED); H.onStand = true;
            // (the courtroom is drawn by its OWN camera: her rig's "is she on screen?" saving would never pose her)
            try { if (me.every) me.every = () => 1; me.update(0, { sit: false }); } catch (e) { /* the plain model */ }
            // the gavel in her left hand (the block is on that side of the bench); the bailiff's closed eyes
            try { gv.obj = gavelFor(); (me.limbs && me.limbs.Arm_L ? me.limbs.Arm_L : me.obj).add(gv.obj); gv.obj.position.set(0, -0.5, 0.05); } catch (e) { gv.obj = null; }
            try { gv.eyes = lids(H.C.bailiff); } catch (e) { gv.eyes = null; }
            const put = NC.night;
            NC.night = () => { try { if (gv.obj && gv.obj.parent) gv.obj.parent.remove(gv.obj); if (gv.eyes && gv.eyes.parent) gv.eyes.parent.remove(gv.eyes); } catch (e) { /* */ } gv.obj = gv.eyes = null; if (put) put(); };
        },
        tick(H, dt, api) {
            const me = H.cast.lulu, C = H.C;
            // (the phone turned: the same moment, framed for the new shape)
            if (NC.force.reshot) { NC.force.reshot = false; try { api.shotOn("lulu"); C.shot.cut(); } catch (e) { /* */ } }      // (the pictures: a shot re-read)
            if (wide() !== gv.wide) { if (gv.wide != null && api) try { api.shotOn("lulu"); C.shot.cut(); } catch (e) { /* */ } gv.wide = wide(); }
            // her: on the bench, talking on her lines, both hands up for the gavel (head + spine from rest each frame: her
            // rig lays the talking nod on top of the bone)
            try { const B = me && me.bones; for (const k of ["Head", "Spine"]) if (B && B[k] && B[k].userData.rest) B[k].quaternion.copy(B[k].userData.rest); } catch (e) { /* */ }
            if (me && me.update) me.update(dt, { talk: H.speaker === "lulu", sit: false });
            // her arms: the right hand resting on the bench (a gesture of hers may take it), the gavel in her left — at
            // rest, or through a blow
            let A = ARM.rest;
            if (gv.t >= 0) {
                if (!(NC.force.hold === "up" && gv.t >= GAVEL.up - 0.02)) gv.t += dt;
                if (gv.t < GAVEL.up) A = mix(ARM.rest, ARM.up, ease(gv.t / GAVEL.up));
                else if (gv.t < GAVEL.hit) { const k = (gv.t - GAVEL.up) / (GAVEL.hit - GAVEL.up); A = mix(ARM.up, ARM.down, k * k); }
                else {
                    A = ARM.down;
                    if (!gv.hit) { gv.hit = true; const f = gv.onHit; gv.onHit = null; if (f) f(); }
                    if (!gv.held && NC.force.hold !== "down") { gv.back += dt; if (gv.back > 0.35) { const k = Math.min(1, (gv.back - 0.35) / GAVEL.back); A = mix(ARM.down, ARM.rest, ease(k)); if (k >= 1) gv.t = -1; } }
                }
            }
            try {
                const B = me && me.bones;
                if (B && B.UpperArmL) {
                    poseBone(B.UpperArmL, A[0], A[2]); poseBone(B.ForeArmL, A[1]);
                    if (!me.action) { poseBone(B.UpperArmR, -0.5, -0.05); poseBone(B.ForeArmR, -1.3); }
                    if (me.snap) me.snap();
                } else if (me && me.limbs && me.limbs.Arm_L) me.limbs.Arm_L.rotation.x += A[0];
                if (gv.obj) gv.obj.rotation.set(A[3], 0, A[4]);
            } catch (e) { /* */ }
            // the bailiff: asleep on his feet (his head down, swaying), awake when he calls a claim
            const b = C.bailiff;
            if (b && b.update) {
                b.update(dt, { talk: H.speaker === "bailiff" });
                NC.nod = (NC.nod || 0) + ((asleep ? 1 : 0) - (NC.nod || 0)) * Math.min(1, dt * (asleep ? 1.6 : 9));
                // (asleep on his feet: his eyes shut, his chin down on his chest, a slow sway — and a start when he wakes)
                try { const bd = b.limbs && b.limbs.Body; if (bd && NC.nod > 0.01) { bd.rotation.x += (0.2 + Math.sin(H.t * 1.3) * 0.035) * NC.nod; bd.rotation.z += Math.sin(H.t * 0.9) * 0.05 * NC.nod; } if (gv.eyes) gv.eyes.visible = NC.nod > 0.5; } catch (e) { /* */ }
            }
            tickZ(H, dt, asleep);
            // the two sides: walking, or standing where they are (a pose held for the ruling)
            for (let i = M.length - 1; i >= 0; i--) {
                const m = M[i], pt = m.pts[0];
                if (!m.p || !m.p.obj.parent) { M.splice(i, 1); m.done(); continue; }
                // (the pictures: held mid-stride in the aisle, one through the gate and one behind)
                if (NC.force.hold === "walkin" && m.p.obj.position.z < (m.p === party.p ? 1.9 : 3.3) && m.p.obj.position.z > 0.5) continue;
                if (walkTo(m.p, pt[0], pt[2], 2.3, dt, { walk: 2.3 })) {
                    m.pts.shift();
                    if (!m.pts.length) { if (m.face) m.p.obj.rotation.y = Math.atan2(m.face[0] - m.p.obj.position.x, m.face[2] - m.p.obj.position.z); M.splice(i, 1); m.done(); }
                }
            }
            for (const k of ["p", "d"]) { const q = party[k]; if (q && q.update && !M.some(m => m.p === q)) q.update(dt, Object.assign({ talk: H.speaker === k }, pose[k])); }
            // 🌍 (10 a second, and only what changed: her friends' copies of the room)
            if ((SHARE.t -= dt) <= 0) {
                SHARE.t = 0.1;
                if (ctx.party && ctx.party.active) {
                    const rows = [];
                    try {
                        rows.push(row("lulu", me.obj, gv.t < 0 ? 0 : gv.t < GAVEL.up ? 32 : 64));
                        if (b && b.obj) rows.push(row("bailiff", b.obj, NC.nod > 0.5 ? 16 : 0));
                        for (const k of ["p", "d"]) { const q = party[k]; if (q && q.obj && q.obj.parent && cur) rows.push(row(k + ":" + cur, q.obj, (M.some(m => m.p === q) ? 8 : 0) | (pose[k].cheer ? 4 : 0) | (pose[k].facepalm ? 128 : 0))); }
                    } catch (e) { /* */ }
                    share(rows);
                } else share(null);
            }
        },
        shot: () => (SHOTS[view] || SHOTS.seat)(),
        done() { share(null); for (const m of M.splice(0)) m.done(); const f = gv.onHit; gv.onHit = null; if (f) f(); onDone(res.slice()); },
    };
}

/** THE DAY'S DOCKET: every claim, in an order that belongs to the real day; the day's first sitting hears the first
 *  three, the second the next three — no claim twice in a sitting or in a day (the engine's own draw could repeat one).
 *  A claim with `months` (the snowman, the shovelled spot: Dec–Feb; the leaf blower: Oct–Dec) is on it only then. */
export function docket(r, dayKey, k) {
    const d = R.rng([...String(dayKey)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0x9c0f) || 1);
    const mo = +String(dayKey).split("-")[1] || 0;       // the real month (rules' dayKeyOf: "Y-M-D")
    const ids = r.calls.filter(c => !c.months || !mo || c.months.includes(mo)).map(c => c.id);   // the snow + leaf claims only in season
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(d() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    const n = 3, at = (Math.max(0, k | 0) * n) % Math.max(1, ids.length - n + 1);
    return ids.slice(at, at + n);
}
INDOOR[ID] = async function nightShift(rt, r, o) {
    const sh = S().shift, C = ctx.civic && ctx.civic.courts;
    if (!sh || sh.role !== ID) return;
    if (!C || !C.addCase) { endShift("walked"); return; }
    const want = NC.force.cases || docket(r, R.dayKeyOf(now()), ledger().by[ID] | 0);
    sh.calls = want.map((id, i) => ({ id, pick: (sh.calls[i] && sh.calls[i].pick) | 0 }));
    const calls = want.map(id => r.calls.find(x => x.id === id)).filter(Boolean);
    const dice = R.rng((sh.seed ^ 0x2b7e1516) >>> 0);
    K.indoor = "court"; NC.active = true; NC.pending = false;
    const def = C.addCase(caseDef(calls, dice, res => {
        // the sitting is over (played or skipped): what she ruled on is hers; the pay is said back in the lobby
        NC.last = { res }; NC.stats.sittings++;
        NC.active = false; NC.pending = true;
        setTimeout(settle, 2500);
    }));
    try { const p = C.progress(def); p.n = 0; p.day = ""; } catch (e) { /* */ }
    let ok = false;
    try { const M2 = await import("../places/courts.js"); ok = await M2.sitIn(def, () => !!(ctx.civic && ctx.civic.enter && ctx.civic.enter("court"))); } catch (e) { console.error("[careers] night court", e); }
    if (!ok) { NC.active = false; K.indoor = false; endShift("walked"); }
};
/** Back in the lobby (or 2.5 s after the sitting): the shift ends, paid for the claims she ruled on. */
function settle() {
    if (!NC.pending) return;
    if (ctx.state === "placesHearing") { setTimeout(settle, 800); return; }
    NC.pending = false; K.indoor = false;
    const s = S().shift;
    if (s && s.role === ID) endShift(s.back ? "done" : "walked");
}
on("interior:enter", e => { if (e && e.id === "courthouse" && NC.pending) setTimeout(settle, 600); });

export const nightDebug = { NC, SHOTS, caseDef, settle, undress, docket, SHARE };
/** For nightwatch.js (a friend's copy of the room): the night dressing, the gavel, the bailiff's lids, her arms. */
export const NIGHT = { dress, undress: () => { if (NC.night) { try { NC.night(); } catch (e) { /* */ } NC.night = null; } clearZ(); }, gavelFor, lids, poseBone, ARM, MODEL, SHOTS, BENCH, tickZ, mix, ease };
on("run:start", () => { NC.active = NC.pending = false; });
