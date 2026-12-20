// features/secrets/house.js — 🔦 a find INSIDE a house (roadmap 71 e). The house is ci/insides' (features/homes/): this
// file never builds a room. It asks homes' placement service for one free footprint with clearance in the right room
// (`ctx.homes.onDress(fn(P))`, P.spot({ room, w, d, wall, key }) — stable for the door id) and stages the find there:
//   THE TELL   a thing she can see that is a little wrong (a wardrobe shut tight, a rug with a lump, a padlock where nothing
//              else locks, a purple line of light under a door, a shoe box too heavy for shoes, a blanket too short) — its
//              ✋ shows only close (TUNE.near) and says what's odd, in her words
//   THE KEEPER one grown-up of the household changes near it: their "?" fills faster within TUNE.keeperR and they say a
//              line ("That's the linen closet. Nothing in there."); a guest is steered away
//   THE REVEAL her ✋ → the cover moves (doors swing, the rug slides, the lid lifts), the camera holds on it, and SHE says
//              what it is (her own bubble — never a pop-up). Then it's in her 📱 notes and the choice is hers.
// Props are decor's Kit (shared vertex-coloured materials: no new shader, 1–3 draw calls + one moving part); a sign is a
// small canvas texture. Every prop is made up: nothing holy, nothing real, no child's room (rooms are data.js › FINDS.room).
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { Kit } from "../decor/props.js";
import * as A from "../../audio.js";
import { FINDS, TRAILS, TUNE } from "./data.js";

/** Footprints (w × d m) and whether the thing stands against a wall. */
export const FOOT = {
    fence: { w: 1.2, d: 0.6, wall: true }, press: { w: 0.9, d: 0.7, wall: false, s: 0.7 }, ledger: { w: 1.0, d: 0.55, wall: true },
    lab: { w: 0.8, d: 0.62, wall: true, s: 0.72 }, blackmail: { w: 0.6, d: 0.6, wall: true }, payroll: { w: 0.7, d: 0.45, wall: true },
    crates: { w: 1.6, d: 0.7, wall: false },
};
export const HV = { cur: null, log: [] };

function label(lines, bg = "#5D4037", ink = "#FFF3E0", w = 256, h = 96) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach(([t, sz], i) => { g.font = `900 ${sz}px Arial, sans-serif`; g.fillText(t, w / 2, h * (i + 1) / (lines.length + 1)); });
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
/** The blackmail file's two photos on one small canvas: the inspector (grey coat, a clipboard, INSP. on his cap) taking a
 *  white envelope across a counter · a car parked right on a red hydrant, a NO PARKING sign. Cartoon, labelled, dated. */
function photos() {
    const c = document.createElement("canvas"); c.width = 512; c.height = 200;
    const g = c.getContext("2d");
    const frame = x => { g.fillStyle = "#FFFFFF"; g.fillRect(x, 6, 240, 188); g.fillStyle = "#CFD8DC"; g.fillRect(x + 10, 16, 220, 140); };
    frame(8); frame(264);
    // photo 1: a counter, a hand out, the inspector in grey with his cap, the envelope between them
    g.fillStyle = "#8D6E63"; g.fillRect(18, 110, 220, 46);
    g.fillStyle = "#455A64"; g.fillRect(150, 52, 46, 60); g.beginPath(); g.arc(173, 42, 16, 0, Math.PI * 2); g.fillStyle = "#F2C9A6"; g.fill();
    g.fillStyle = "#37474F"; g.fillRect(155, 22, 36, 10); g.fillStyle = "#FFEB3B"; g.font = "bold 9px Arial"; g.fillText("INSP.", 158, 31);
    g.fillStyle = "#F2C9A6"; g.fillRect(70, 88, 70, 12);
    g.save(); g.translate(120, 82); g.rotate(-0.15); g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 40, 24); g.strokeStyle = "#90A4AE"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(20, 13); g.lineTo(40, 0); g.stroke(); g.restore();
    // photo 2: a car parked on a red hydrant + the sign
    g.fillStyle = "#9E9E9E"; g.fillRect(274, 128, 220, 28);
    g.fillStyle = "#1E88E5"; g.fillRect(300, 92, 110, 34); g.fillRect(320, 74, 64, 22); g.fillStyle = "#212121"; g.beginPath(); g.arc(320, 128, 12, 0, Math.PI * 2); g.arc(392, 128, 12, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#E53935"; g.fillRect(414, 104, 16, 26); g.fillRect(410, 100, 24, 6);
    g.fillStyle = "#ECEFF1"; g.fillRect(450, 40, 40, 30); g.fillStyle = "#C62828"; g.font = "bold 10px Arial"; g.fillText("NO", 461, 53); g.fillText("PARKING", 451, 65); g.fillStyle = "#616161"; g.fillRect(468, 70, 4, 58);
    // the dates, in pen
    g.fillStyle = "#283593"; g.font = "italic bold 16px Arial"; g.fillText("Tues. 4:10", 24, 182); g.fillText("Thurs. 9:45", 280, 182);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
const plane = (tex, w, h, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; m.userData.ownGeometry = true; return m; };

/** The find's props: { g (the group), cover (the moving part), open(t 0..1), focus } — in the spot's frame (+z = into the
 *  room from the wall, x along it). */
function buildFind(kind) {
    const k = new Kit(), c = new Kit();
    let open = () => { };
    let faceCam = null;          // (a part that turns to the camera once it's up: the blackmail photos)
    const kids = [];
    if (kind === "fence") {
        // a wardrobe shut tight; inside: shelves of phones still in the plastic + car stereos, price tags in marker
        k.box(1.2, 2.1, 0.06, "#6D4C41", 0, 1.05, 0.03); k.box(0.06, 2.1, 0.6, "#6D4C41", -0.6, 1.05, 0.3); k.box(0.06, 2.1, 0.6, "#6D4C41", 0.6, 1.05, 0.3); k.box(1.2, 0.06, 0.6, "#6D4C41", 0, 2.1, 0.3);
        for (const y of [0.45, 1.0, 1.55]) { k.box(1.14, 0.03, 0.55, "#8D6E63", 0, y, 0.3); for (let i = 0; i < 6; i++) { k.box(0.14, 0.22, 0.1, "#FFFFFF", -0.45 + i * 0.18, y + 0.13, 0.35, { m: "shiny" }); k.ball(0.025, "#FF9800", -0.45 + i * 0.18, y + 0.16, 0.41); } }
        k.box(0.3, 0.1, 0.2, "#212121", -0.3, 0.12, 0.4); k.box(0.3, 0.1, 0.2, "#212121", 0.25, 0.12, 0.4); k.box(0.1, 0.05, 0.01, "#FFEB3B", 0.25, 0.14, 0.51);
        const L = new Kit(), R = new Kit();
        L.box(0.6, 2.06, 0.05, "#795548", 0.3, 1.05, 0); L.ball(0.03, "#FFD54F", 0.52, 1.05, 0.04);
        R.box(0.6, 2.06, 0.05, "#795548", -0.3, 1.05, 0); R.ball(0.03, "#FFD54F", -0.52, 1.05, 0.04);
        kids.push({ kit: L, at: [-0.6, 0, 0.6], open: (o, t) => { o.rotation.y = -t * 1.9; } }, { kit: R, at: [0.6, 0, 0.6], open: (o, t) => { o.rotation.y = t * 1.9; } });
    } else if (kind === "press") {
        // a rug with a lump; under it a hatch; the Dubbel-O-Matic's crank and green sheets rise out of it
        k.box(0.9, 0.02, 0.9, "#3E2723", 0, 0.005, 0);
        c.box(1.3, 0.03, 1.0, "#8E24AA", 0, 0.03, 0); c.box(1.05, 0.035, 0.75, "#BA68C8", 0, 0.035, 0); c.ball(0.22, "#8E24AA", 0.1, 0.02, 0.05, { sy: 0.35 });
        const P = new Kit();
        P.box(0.7, 0.5, 0.5, "#546E7A", 0, 0.25, 0, { m: "shiny" }); P.cyl(0.18, 0.18, 0.08, "#B0BEC5", 0.42, 0.4, 0, { rz: Math.PI / 2 }); P.box(0.03, 0.03, 0.25, "#B0BEC5", 0.47, 0.4, 0.12);
        P.box(0.02, 0.02, 1.2, "#9E9E9E", 0, 0.9, 0); for (let i = 0; i < 5; i++) P.box(0.24, 0.12, 0.005, "#81C784", 0, 0.82, -0.48 + i * 0.24);
        kids.push({ kit: c, at: [0, 0, 0], open: (o, t) => { o.position.x = t * 1.1; o.rotation.z = t * 0.05; } }, { kit: P, at: [0, -1.0, 0], open: (o, t) => { o.position.y = -1.0 + t * 0.98; } });
    } else if (kind === "ledger" || kind === "blackmail") {
        const desk = kind === "ledger";
        if (desk) { k.box(1.0, 0.05, 0.55, "#6D4C41", 0, 0.74, 0.28); k.box(0.05, 0.72, 0.5, "#5D4037", -0.47, 0.36, 0.28); k.box(0.4, 0.62, 0.5, "#5D4037", 0.28, 0.36, 0.28); }
        else { k.box(0.55, 1.3, 0.55, "#78909C", 0, 0.65, 0.28, { m: "shiny" }); }
        const D = new Kit();
        const dw = desk ? 0.36 : 0.5, dy = desk ? 0.55 : 0.95, dx = desk ? 0.28 : 0;
        D.box(dw, 0.16, 0.48, desk ? "#4E342E" : "#90A4AE", 0, 0, 0); D.box(dw * 0.4, 0.03, 0.02, "#FFD54F", 0, 0.02, 0.25);
        if (desk) { D.box(0.12, 0.07, 0.16, "#78909C", 0.11, 0.1, 0.12, { m: "shiny" }); D.box(0.03, 0.01, 0.01, "#FFC107", 0.11, 0.14, 0.2);      // (his grey cash box + its brass key)
            D.box(0.28, 0.04, 0.36, "#B71C1C", -0.04, 0.1, 0); D.box(0.26, 0.01, 0.34, "#FFF8E1", 0, 0.125, 0); D.box(0.16, 0.012, 0.012, "#C62828", 0.05, 0.135, 0.02, { ry: 0.6 }); }
        else {       // the photos say exactly what they are: an envelope changing hands at a counter · a car parked on a hydrant
            for (let i = 0; i < 4; i++) D.box(0.14, 0.18, 0.005, ["#FFFFFF", "#ECEFF1", "#FFF8E1"][i % 3], -0.17 + i * 0.05, 0.1, -0.14 + i * 0.02, { rx: -0.3 });
            // (the two photos rise up out of the cabinet as the drawer opens — above her shoulder, tilted to the room, readable)
            const ph = new THREE.Group(); ph.add(plane(photos(), 0.95, 0.37, 0, 0, 0, 0));
            kids.push({ obj: ph, at: [0, 1.0, 0.3], open: (o, t) => { o.position.y = 1.0 + t * 0.62; o.visible = t > 0.02; } });
            faceCam = ph;
        }
        const lock = new Kit(); lock.box(0.08, 0.09, 0.04, "#FFC107", 0, 0, 0, { m: "shiny" }); lock.torus(0.035, 0.008, "#B0BEC5", 0, 0.06, 0, {});
        kids.push({ kit: D, at: [dx, dy, 0.32], open: (o, t) => { o.position.z = 0.32 + t * 0.34; } }, { kit: lock, at: [dx, dy + 0.02, 0.57], open: (o, t) => { o.position.y = dy + 0.02 - t * 0.12; o.rotation.z = t * 0.9; } });
    } else if (kind === "lab") {
        // a door on the wall with a purple line of light under it; behind it a candy-floss drum spitting purple pills
        k.box(1.1, 0.05, 0.9, "#4A148C", 0, 0.01, 0.45, { m: "glow" });
        k.cyl(0.32, 0.32, 0.5, "#CFD8DC", 0, 0.75, 0.32, { m: "shiny" }); k.box(0.7, 0.5, 0.5, "#90A4AE", 0, 0.25, 0.32);
        for (let i = 0; i < 9; i++) k.ball(0.035, "#CE93D8", -0.2 + (i % 3) * 0.2, 1.02 + Math.floor(i / 3) * 0.04, 0.2 + (i % 2) * 0.12, { m: "glow" });
        k.box(0.22, 0.12, 0.14, "#FFEB3B", 0.42, 0.56, 0.55);
        const Dr = new Kit(); Dr.box(0.95, 2.0, 0.05, "#ECEFF1", 0.475, 1.0, 0); Dr.ball(0.03, "#9E9E9E", 0.85, 1.0, 0.04); Dr.box(0.95, 0.015, 0.06, "#E040FB", 0.475, 0.008, 0.03, { m: "glow" });
        kids.push({ kit: Dr, at: [-0.48, 0, 0.88], open: (o, t) => { o.rotation.y = -t * 1.7; } });
    } else if (kind === "payroll") {
        k.box(0.7, 0.04, 0.45, "#8D6E63", 0, 0.62, 0.23); for (const x of [-0.32, 0.32]) k.box(0.04, 0.6, 0.04, "#6D4C41", x, 0.3, 0.23);
        k.box(0.42, 0.14, 0.3, "#E0E0E0", 0, 0.71, 0.23);
        for (let i = 0; i < 5; i++) k.box(0.2, 0.01, 0.11, "#FFF8E1", -0.08 + i * 0.04, 0.79 + i * 0.008, 0.2 + i * 0.02, { ry: 0.2 * i - 0.4 });
        const Lid = new Kit(); Lid.box(0.44, 0.04, 0.32, "#BDBDBD", 0, 0, 0.16); Lid.box(0.1, 0.005, 0.06, "#E91E63", 0.1, 0.022, 0.2);
        kids.push({ kit: Lid, at: [0, 0.8, 0.07], open: (o, t) => { o.rotation.x = -t * 1.6; } });
    } else if (kind === "crates") {
        for (const [x, z] of [[-0.42, 0], [0.42, 0]]) { k.box(0.78, 0.55, 0.62, "#A1887F", x, 0.28, z); for (const y of [0.1, 0.46]) k.box(0.8, 0.05, 0.64, "#8D6E63", x, y, z); }
        k.extra(plane(label([["JFK · NO STAMP", 26], ["NOT CHEESE", 34]], "rgba(0,0,0,0)", "#263238"), 0.7, 0.26, -0.42, 0.3, 0.315));
        k.extra(plane(label([["FRAGILE:", 26], ["VERY", 40]], "rgba(0,0,0,0)", "#B71C1C"), 0.6, 0.22, 0.42, 0.3, 0.315));
        c.box(1.5, 0.04, 0.7, "#6A1B9A", 0, 0.58, 0); c.box(1.5, 0.3, 0.03, "#6A1B9A", 0, 0.44, 0.34);
        kids.push({ kit: c, at: [0, 0, 0], open: (o, t) => { o.position.z = -t * 0.55; o.position.y = t * 0.02; o.rotation.x = -t * 0.25; } });
    }
    const g = k.build("SecretFind");
    const parts = kids.map(q => { const o = q.obj || q.kit.build("SecretFindPart"); o.position.set(q.at[0], q.at[1], q.at[2]); g.add(o); return { o, open: q.open }; });
    open = t => { for (const p of parts) p.open(p.o, t); };
    open(0);
    g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.userData.fadeOk = true; } });
    return { g, open, faceCam };
}

/** ci/insides' shape (ctx.homes.addInside(id, fn(H)) — agreed 2026-12-20) → the one this file reads. H: { key, home, type,
 *  mode, rooms, D, wall, rng, spot({ w, d, room, against, clear, tag }), add(obj, at, { solid, view }), look({ id, at, label,
 *  r, action, enabled }), bubble(text, who), noise, seen, rt?, V? }. */
export function fromInside(H) {
    return {
        doorId: H.key, type: H.type, rooms: H.rooms, D: H.D, wall: H.wall, home: Object.assign({ key: H.key }, H.home), rt: H.rt || null,
        V: (H.rt && H.rt.data && H.rt.data.V) || { mode: H.mode },
        // (every room the find likes, a roomy front first, then the service's own minimum)
        spot: o => H.spot({ w: o.w, d: o.d, room: o.rooms || o.room, against: o.wall ? "wall" : "floor", clear: 0.65, tag: o.key })
            || H.spot({ w: o.w, d: o.d, room: o.rooms || o.room, against: "any", clear: 0.45, tag: o.key + ":2" }),
        H,
    };
}
/** onDress: is there a find behind this door this month? → stage it. `api` = index.js' { findAt, saw, live }. */
export function dress(P, api) {
    try {
        if (!api.live()) return null;
        const f = api.findAt(P.doorId);
        if (!f) return null;
        const F = FINDS[f.kind];
        const rooms = (P.rooms || []).map(r => r.type);
        const room = F.room.find(r => rooms.includes(r));
        if (!room) return null;
        const fp = FOOT[f.kind];
        const sp = P.spot({ room, rooms: F.room.filter(r => rooms.includes(r)), w: fp.w, d: fp.d, wall: fp.wall, key: "secrets:" + f.kind });
        if (!sp) { HV.log.push({ ev: "nofit", door: P.doorId, kind: f.kind }); return null; }
        const rt = P.rt, V = P.V, H = P.H || null;
        const B = buildFind(f.kind);
        B.g.position.set(sp.x, 0, sp.z); B.g.rotation.y = sp.ry || 0;
        if (fp.s) B.g.scale.setScalar(fp.s);              // (a basement's small rooms: the same thing, a size down)
        if (H && H.add) H.add(B.g, sp, { solid: f.kind !== "press", view: f.kind === "fence" || f.kind === "lab" ? "tall" : "low" });
        else rt.add(B.g);
        if (!H && P.solid) try { P.solid(sp, f.kind === "press" ? "floor" : "low"); } catch (e) { /* homes */ }
        const keeper = (P.home && P.home.cast || []).find(k => k === "dad" || k === "mom" || k === "bubbe" || k === "zeidy") || null;
        const C = HV.cur = { rt, V, P, f, F, B, sp, t: -1, keeper, said: false, revealed: false, home: P.home };
        // the ✋: only close; it says what's odd
        // (she stands in front of it and a little to one side, so the camera sees the thing past her, not her back)
        const ry = sp.ry || 0, out = fp.d / 2 + 0.6, side = fp.w / 2 + 0.25;
        const front = { x: sp.x + Math.sin(ry) * out + Math.cos(ry) * side, z: sp.z + Math.cos(ry) * out - Math.sin(ry) * side };
        // (one ✋: the tell → the reveal; then, where there's a stash, "help yourself" — golden rule 14: the crooked way is there)
        const robbed = () => { const r = api.rec && api.rec(f.key); return !!(r && r.robbed); };
        const look = { id: "secret_tell", x: front.x, z: front.z, r: TUNE.near,
            label: () => (!C.revealed ? `${F.tellLine} · ${F.look}` : `💰 Take ${F.stash}`),
            enabled: () => !C.revealed || (!!F.stash && C.t >= 1 && !robbed()),
            action: () => (!C.revealed ? reveal(C, api) : take(C, api)) };
        // (homes' look() puts the ✋ at.d / 2 + 0.45 m along +z from `at`: hand it the point that lands exactly on `front`)
        C.hot = H && H.look ? H.look({ id: "tell", at: { x: front.x, z: front.z - 0.65, d: 0.4 }, label: look.label, r: TUNE.near, enabled: look.enabled, action: look.action })
            : rt.hot(look);
        C.fp = fp; C.checked = false;
        HV.log.push({ ev: "dress", door: P.doorId, kind: f.kind, room });
        return C;
    } catch (e) { console.error("[secrets] dress", e); return null; }
}
function reveal(C, api) {
    if (C.revealed) return;
    C.revealed = true; C.t = 0;
    const rt = C.rt;
    A.sfxCloseCall(4);
    // she turns to it; the camera holds on the thing (the room's use-shot)
    if (rt) try { const L = rt.lulu.obj; L.rotation.y = Math.atan2(C.sp.x - L.position.x, C.sp.z - L.position.z); } catch (e) { /* room */ }
    if (rt) rt.useShot = { t: 4.2, u: { obj: C.B.g } };
    // (how she got IN: a household that catches her may turn her into a guest — she still sneaked in to see it)
    const sneaked = !!(C.V && ((C.V.hm && C.V.hm.mode) || C.V.mode) === "sneak");
    // (she UNDERSTANDS after it opens: her line, then — a thread — what it points to)
    const say = (text, at, secs) => { try { if (rt && rt.bubble) rt.bubble(text, at, secs); else if (C.P.H && C.P.H.bubble) C.P.H.bubble(text, "lulu"); } catch (e) { /* room gone */ } };
    setTimeout(() => {
        if (rt && rt.disposed) return;
        say(C.F.see, rt ? rt.lulu.obj : null, 3.4);
        api.saw(C.P.doorId, C.f, { sneaked, fam: C.home && C.home.name });
        if (C.f.thread && TRAILS[C.f.thread]) setTimeout(() => { if (!rt || !rt.disposed) say(TRAILS[C.f.thread].steps[0].see, rt ? rt.lulu.obj : null, 3.6); }, 3600);
    }, 900);
    HV.log.push({ ev: "reveal", kind: C.f.kind, sneaked });
}
/** Is anyone standing in the find or within arm's reach of it (residents are placed after us)? */
const REACH = 0.45;
function crowded(C, sp) {
    const hw = C.fp.w / 2 + REACH, hd = C.fp.d / 2 + REACH;
    return (C.V.res || []).some(r => { const o = r.p && r.p.obj; if (!o) return false; const dx = o.position.x - sp.x, dz = o.position.z - sp.z, c = Math.cos(sp.ry || 0), s = Math.sin(sp.ry || 0);
        const lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < hw && Math.abs(lz) < hd; });
}
/** After the residents are in: someone in the way → the service's next spot; none free → no find in this house this visit. */
function clearOfPeople(C) {
    if (!crowded(C, C.sp)) return;
    const H = C.P.H, rt = C.rt;
    const cols = () => rt.cols.filter(c => /^sx_secrets/.test(c.id || ""));
    let sp2 = null;
    try { if (H && H.spot) for (let i = 1; i <= 3 && !sp2; i++) { const q = H.spot({ w: C.fp.w, d: C.fp.d, room: C.F.room, against: "any", clear: 0.5, tag: `secrets:${C.f.kind}:move${i}` }); if (q && !crowded(C, q)) sp2 = q; } } catch (e) { /* homes */ }
    if (sp2) {
        const dx = sp2.x - C.sp.x, dz = sp2.z - C.sp.z;
        C.B.g.position.set(sp2.x, 0, sp2.z); C.B.g.rotation.y = sp2.ry || 0;
        for (const c of cols()) { if (/:move/.test(c.id)) continue; c.x0 += dx; c.x1 += dx; c.z0 += dz; c.z1 += dz; }
        if (C.hot) { C.hot.x += dx; C.hot.z += dz; }
        C.sp = sp2;
        HV.log.push({ ev: "moved", kind: C.f.kind });
    } else {
        C.dropped = true; C.revealed = true;
        if (C.B.g.parent) C.B.g.parent.remove(C.B.g);
        for (const c of cols()) c.on = false;
        if (C.hot) C.hot.enabled = () => false;
        HV.log.push({ ev: "dropped", kind: C.f.kind });
    }
}
/** She helps herself to the stash (once a find): seen by anyone → they yell + it's a charge; either way the ring knows. */
function take(C, api) {
    const seen = !!((C.P.H && C.P.H.seen && C.P.H.seen()) || (C.V && C.V.spotted));
    const res = api.choose(C.f.key, "rob", { inside: true, seen });
    if (!res || !res.ok) return;
    A.sfxCloseCall(9);
    try { if (C.P.H && C.P.H.noise) C.P.H.noise(2.2); } catch (e) { /* homes */ }
    const say = (text, at) => { try { if (C.rt && C.rt.bubble) C.rt.bubble(text, at, 2.8); } catch (e) { /* room */ } };
    if (seen) { const q = C.V && C.V.res && C.V.res.find(r => /^(dad|mom|bubbe|zeidy)$/.test(r.kind)); say(res.line, q ? q.p.obj : C.rt.lulu.obj); }
    else say(res.line, C.rt.lulu.obj);
    HV.log.push({ ev: "rob", kind: C.f.kind, seen });
}
/** Each frame while she's in a house with a find: the reveal's motion + the keeper. */
export function tick(dt) {
    const C = HV.cur;
    if (!C) return;
    if (C.rt ? C.rt.disposed : !(ctx.homes && ctx.homes.inside)) { HV.cur = null; return; }
    // (the reveal is HER moment: for ~4 s anyone standing within 1.3 m of the find eases back out of the shot — the picture
    //  rule: the find clear of people; a resident chasing her mid-reveal steps round it instead of standing in front)
    if (C.t >= 0 && (C.held = (C.held || 0) + dt) < 4.2 && C.rt && C.V && C.V.res) {
        for (const q of C.V.res) {
            const o = q.p && q.p.obj; if (!o) continue;
            const dx = o.position.x - C.sp.x, dz = o.position.z - C.sp.z, d = Math.hypot(dx, dz);
            if (d < 1.3 && d > 0.01) { const k = Math.min(1.3 - d, 1.6 * dt) / d; o.position.x += dx * k; o.position.z += dz * k; }
        }
    }
    // (the photos turn to whoever is looking — the room's camera — so what they show is read, not guessed)
    if (C.B.faceCam && C.t > 0 && C.rt && C.rt.set && C.rt.set.camera) {
        const cam = C.rt.set.camera.position, o = C.B.faceCam, gp = C.B.g.position;
        o.rotation.y = Math.atan2(cam.x - gp.x, cam.z - gp.z) - C.B.g.rotation.y;
    }
    if (C.t >= 0 && C.t < 1) { C.t = Math.min(1, C.t + dt / 0.85); const e = C.t < 0.5 ? 2 * C.t * C.t : 1 - (-2 * C.t + 2) ** 2 / 2; C.B.open(e); }
    if (!C.rt || !C.V || !C.V.res) return;
    if (!C.checked) { C.checked = true; clearOfPeople(C); if (C.dropped) return; }
    // (the keeper: the household's grown-up who is HOME in this scene — the dad may be at work)
    const res = C.V.res.find(r => r.kind === C.keeper) || C.V.res.find(r => /^(dad|mom|bubbe|zeidy)$/.test(r.kind));
    if (!res || !res.p || !res.p.obj) return;
    const L = C.rt.lulu.obj.position, d = Math.hypot(L.x - C.sp.x, L.z - C.sp.z);
    if (d < TUNE.keeperR) {
        // (sneaking: their "?" fills faster here — this is the one spot they watch)
        if (C.V.mode === "sneak" && !res.friendly && res.meter != null && res.meter > 0) res.meter = Math.min(1, res.meter + dt * 0.25 * (TUNE.keeperX - 1));
        if (!C.said && !C.revealed) {
            C.said = true;
            const line = C.F.keeper[(C.P.doorId.length + (C.V.mode === "guest" ? 1 : 0)) % C.F.keeper.length];
            try { C.rt.bubble(line, res.p.obj, 2.8); } catch (e) { /* room */ }
            HV.log.push({ ev: "keeper", kind: C.f.kind });
        }
    }
}
