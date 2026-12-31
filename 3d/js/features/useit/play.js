// features/useit — 🛝 NEW THINGS TO PLAY ON (the owner approved, 2026-11-29: "Yes approved for all that"). Code-built and light,
// one group per town visit, cartoon, nothing pays beyond earn firsts, friends see each other on them (ctx.foot.pose):
//   🛝 SWING        a two-seat swing set in each school yard (beside Lakewood's cheder, beside Midwood's school): she sits, it
//                   swings; tap ✋ to pump higher; up she gets when she moves
//   ⚖️ SEE-SAW      next to it: she sits on one end — alone, a kid from the street runs over for the other end
//   🟨 HOPSCOTCH    chalked on three of Midwood's sidewalks: ten hops on a beat, tap ✋ on each; the best on that court is
//                   chalked beside it for everyone there (ctx.roomMemory — online, a room note; no new server piece)
//   🏀 FREE THROWS  a half-court on the open ground past Lakewood's bus depot: 30 seconds of free throws
// The yards are static props: nothing blocks the school-hours scenes inside. One ✋ each (addUse), doors still win.
import * as THREE from "three";
import { ctx, on, hook, emit, pick } from "../../core/ctx.js";
import { input } from "../../input.js";
import { spawnPerson } from "../../core/people.js";
import { models } from "../../models.js";
import { store, saveSoon } from "../../core/save.js";
import { toWorld } from "../town/plan.js";
import { oneDraw } from "../../core/onedraw.js";
import { keep, freeTree } from "../../core/kept.js";
import { addUse, facing, U, footF, pose, cue, TUNE } from "./index.js";

const say = (o, text, dur = 2.4) => { if (o && ctx.foot.say) ctx.foot.say(o, text, dur); };
const first = (id, text) => { if (ctx.earn && ctx.earn.first) ctx.earn.first(id, text); };
const SAVE = store("useitPlay", { hopBest: 0, ftBest: 0, pumpTip: 0 });
// where each town has what: a spot (ctx.town.spot, world, with its axes) + u along the face, b back from the sidewalk
// (side: the yard is the narrow strip beside the building, so the 10.4 m of it run back from the street and it looks at the side
//  street. Along the front it lay across that street's whole sidewalk, its edge on the roadway, in both towns. wall: how far behind the swings the building begins)
// (court: its fence stood at the kerb of the street beside it, over the whole sidewalk; at u 57.6 the sidewalk is free — the trees there are the town's `noTrees`)
const SITES = {
    lakewood: { yard: { spot: "yeshiva", u: -18.4, b: 10.7, side: true, wall: 2.9 }, court: { spot: "buses", u: 57.6, b: 11 } },
    midwood: { yard: { spot: "school", u: -20.5, b: 10.7, side: true, wall: 5 }, hop: 3 },
};
// seat ids other screens get (ctx.foot.pose 11; 0–4095): swings 3800 + town × 4 + i, see-saw ends 3810 + town × 2 + end
const TOWN_I = { lakewood: 0, midwood: 1 };

// ── the frame: a site's point → world, and its build axes (x along the face, z toward the street) ──
function frame(sp, u, b, side) {
    const s = (sp.ux * sp.nz - sp.uz * sp.nx) >= 0 ? 1 : -1;        // (is the face's u the group's +x or −x?)
    if (side) return { x: sp.x + sp.ux * u - sp.nx * b, z: sp.z + sp.uz * u - sp.nz * b, rot: Math.atan2(-sp.ux, -sp.uz), s: -s, sp };          // (the swings toward the front)
    return { x: sp.x + sp.ux * u - sp.nx * b, z: sp.z + sp.uz * u - sp.nz * b, rot: Math.atan2(sp.nx, sp.nz), s, sp };
}
/** A point in a site's own frame (lx along the face, lz toward the street) → world. */
function at(F, lx, lz) { const c = Math.cos(F.rot), n = Math.sin(F.rot), x = lx * F.s; return { x: F.x + x * c + lz * n, z: F.z - x * n + lz * c }; }

let MAT = null;
const mats = () => MAT || (MAT = {
    steel: new THREE.MeshStandardMaterial({ color: "#E53935", metalness: 0.3, roughness: 0.5 }),
    blue: new THREE.MeshStandardMaterial({ color: "#1E88E5", roughness: 0.6 }),
    yellow: new THREE.MeshStandardMaterial({ color: "#FDD835", roughness: 0.6 }),
    chain: new THREE.MeshStandardMaterial({ color: "#9E9E9E", metalness: 0.6, roughness: 0.4 }),
    wood: new THREE.MeshStandardMaterial({ color: "#8D6E63", roughness: 0.8 }),
    mulch: new THREE.MeshStandardMaterial({ color: "#A1887F", roughness: 1 }),
    court: new THREE.MeshStandardMaterial({ color: "#7E8C8D", roughness: 0.95 }),
    line: new THREE.MeshBasicMaterial({ color: "#FFFFFF" }),
    board: new THREE.MeshStandardMaterial({ color: "#FAFAFA", roughness: 0.6 }),
    rim: new THREE.MeshStandardMaterial({ color: "#FF6D00", roughness: 0.4 }),
}, Object.values(MAT).forEach(m => keep(m, "shared")), MAT);
const box = (g, m, w, h, d, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
const cyl = (g, m, r, h, x, y, z) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 8), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };

const P = { town: null, group: null, swings: [], saw: null, court: null, hops: [], kid: null, peerSeat: {} };
function drop() {
    if (P.kid) { P.kid.obj.removeFromParent(); P.kid = null; }
    freeTree(P.group);
    Object.assign(P, { town: null, group: null, swings: [], saw: null, court: null, hops: [] });
}

// ── the school yard: the swing set + the see-saw ──
const PIV = 2.35, ROPE = 1.85, SWX = -3.0, SAWX = 3.0;
function buildYard(root, F, ti) {
    const M = mats(), g = new THREE.Group();
    g.position.set(F.x, 0, F.z); g.rotation.y = F.rot;
    const X = v => v * F.s;
    // (centred on the site: the swings at x −3, the see-saw at +3 — 10.4 m in all)
    const pad = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.04, 5.0), M.mulch); pad.position.set(0, 0.02, 0); pad.receiveShadow = true; g.add(pad);
    // the A-frames + the top bar
    for (const sx of [-2.3, 2.3]) for (const sz of [-0.7, 0.7]) { const l = cyl(g, M.steel, 0.05, 2.5, X(SWX + sx), 1.2, sz * 0.5); l.rotation.x = sz > 0 ? 0.28 : -0.28; }
    const bar = cyl(g, M.steel, 0.06, 4.8, X(SWX), PIV, 0); bar.rotation.z = Math.PI / 2;
    const swings = [];
    [SWX - 1.05, SWX + 1.05].forEach((sx, i) => {
        const pv = new THREE.Group(); pv.position.set(X(sx), PIV, 0); g.add(pv);
        for (const cx of [-0.22, 0.22]) box(pv, M.chain, 0.025, ROPE, 0.025, cx, -ROPE / 2, 0);
        box(pv, M.blue, 0.55, 0.06, 0.28, 0, -ROPE, 0);
        swings.push({ i, pv, th: 0, om: 0, busy: false, id: 3800 + ti * 4 + i, lx: sx });
    });
    // the see-saw: a beam along the face on a little stand
    const sw = new THREE.Group(); sw.position.set(X(SAWX), 0.55, 0); g.add(sw);
    box(g, M.steel, 0.3, 0.55, 0.4, X(SAWX), 0.27, 0);
    const beam = new THREE.Group(); sw.add(beam);
    box(beam, M.yellow, 4.0, 0.08, 0.32, 0, 0, 0);
    for (const e of [-1, 1]) { box(beam, M.blue, 0.4, 0.06, 0.4, e * 1.75, 0.07, 0); box(beam, M.steel, 0.05, 0.35, 0.3, e * 1.45, 0.25, 0); }
    root.add(g);
    return { g, swings, saw: { beam, lx: SAWX, a: 0, busy: false, ids: [3810 + ti * 2, 3811 + ti * 2] } };
}

// ── the half-court ──
// the court's half-width (12 m wide: it fits the open strip past the depot's back lot) + its fence's
const CW = 6, FW = 6.4;
let _fence = null;
/** The chain-link: a small diamond pattern on a canvas, see-through between the wires. */
function fenceMat() {
    if (_fence) return _fence;
    const c = document.createElement("canvas"); c.width = c.height = 32;
    const x = c.getContext("2d"); x.strokeStyle = "#B0BEC5"; x.lineWidth = 2;
    x.beginPath(); x.moveTo(0, 0); x.lineTo(32, 32); x.moveTo(32, 0); x.lineTo(0, 32); x.stroke();
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(36, 6); if ("colorSpace" in t) t.colorSpace = THREE.SRGBColorSpace;
    _fence = new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, metalness: 0.4, roughness: 0.6 });
    keep(_fence, "shared"); keep(t, "shared");
    return _fence;
}
function buildCourt(root, F) {
    const M = mats(), g = new THREE.Group();
    g.position.set(F.x, 0, F.z); g.rotation.y = F.rot;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(CW * 2, 0.05, 13), M.court); pad.position.y = 0.025; pad.receiveShadow = true; g.add(pad);
    const ln = (w, d, x, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, 0.01, d), M.line); o.position.set(x, 0.055, z); g.add(o); };
    ln(CW * 2, 0.08, 0, 6.46); ln(CW * 2, 0.08, 0, -6.46); ln(0.08, 13, CW, 0); ln(0.08, 13, -CW, 0);         // the edges
    ln(3.6, 0.08, 0, -6.5 + 5.8); ln(0.08, 5.8, -1.8, -6.5 + 2.9); ln(0.08, 5.8, 1.8, -6.5 + 2.9);   // the key + the free-throw line
    cyl(g, M.steel, 0.07, 3.3, 0, 1.65, -6.9);
    box(g, M.board, 1.8, 1.05, 0.06, 0, 3.35, -6.45);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.02, 6, 16), M.rim); rim.rotation.x = Math.PI / 2; rim.position.set(0, 3.05, -6.1); g.add(rim);
    // a chain-link fence round its sides + back (the way in is the street side; the block's back gardens stay out of reach)
    const link = fenceMat(), FH = 2.4;
    for (const [w, x, z, ry] of [[FW * 2, 0, -7.3, 0], [14.6, -FW, 0, Math.PI / 2], [14.6, FW, 0, Math.PI / 2]]) {
        const f = new THREE.Mesh(new THREE.PlaneGeometry(w, FH), link); f.position.set(x, FH / 2, z); f.rotation.y = ry; g.add(f);
        const rail = cyl(g, M.steel, 0.03, w, x, FH, z); rail.rotation.z = Math.PI / 2; rail.rotation.y = ry;
        for (let k = -3; k <= 3; k++) { const o = k * w / 6; cyl(g, M.steel, 0.04, FH, x + (ry ? 0 : o), FH / 2, z + (ry ? o : 0)); }
    }
    root.add(g);
    return { g, rim: { lx: 0, y: 3.05, lz: -6.1 }, line: { lx: 0, lz: -6.5 + 5.8 + 0.5 } };
}

// ── hopscotch: a chalk decal on the sidewalk (ten squares, numbers, the court's best) ──
function chalk(hp) {
    const c = hp.can, g = c.getContext("2d");
    g.clearRect(0, 0, c.width, c.height);
    g.strokeStyle = "rgba(255,255,255,0.92)"; g.lineWidth = 5; g.fillStyle = "rgba(255,255,255,0.92)"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    // 1 · 2 · 3 · 4|5 · 6 · 7|8 · 9 · 10 along the strip (one square = 64 px; the canvas is 2 squares wide, 8 long)
    const rows = [[1], [2], [3], [4, 5], [6], [7, 8], [9], [10]];
    rows.forEach((r, k) => r.forEach((n, j) => {
        const w = 128 / r.length, x = j * w, y = 512 - (k + 1) * 64;
        g.strokeRect(x + 3, y + 3, w - 6, 58); g.fillText(String(n), x + w / 2, y + 32);
    }));
    const best = hp.best;
    if (best) { g.save(); g.translate(150, 256); g.rotate(-Math.PI / 2); g.font = "bold 22px sans-serif"; g.fillText(`BEST ${best.n}/10 ${best.who ? "— " + String(best.who).slice(0, 12) : ""}`, 0, 0); g.restore(); }
    hp.tex.needsUpdate = true;
}
function buildHops(root) {
    const T = ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T;
    if (!T || !T.homes || !T.homes.length) return [];
    // three seeded homes along the residential streets (the same three for everyone: every 47th, by index)
    const out = [];
    for (let k = 0; k < SITES.midwood.hop; k++) {
        const h = T.homes[(17 + k * 47) % T.homes.length];
        if (!h || h.nx == null) continue;
        // (on the sidewalk, 2.2 m out from the lot line, 5 m along from the front path — clear of the door's ✋)
        const lx = h.lotX + h.nx * 2.2 + h.ux * 5.0, lz = h.lotZ + h.nz * 2.2 + h.uz * 5.0;
        const p = toWorld(lx, lz, {}), q = toWorld(lx + h.ux, lz + h.uz, {});
        const ux = q.x - p.x, uz = q.z - p.z;
        const can = document.createElement("canvas"); can.width = 160; can.height = 512;
        const tex = new THREE.CanvasTexture(can); if ("colorSpace" in tex) tex.colorSpace = THREE.SRGBColorSpace;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 4.0), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
        m.rotation.order = "YXZ"; m.rotation.set(-Math.PI / 2, Math.atan2(ux, uz), 0);       // (the "1" end at the start, the "10" end along)
        // (the strip runs along the sidewalk: its "1" end at the start, the "10" end 4 m along)
        m.position.set(p.x + ux * 2.0, 0.035, p.z + uz * 2.0);
        root.add(m);
        const hp = { k, m, can, tex, x0: p.x, z0: p.z, ux, uz, room: `hop:${ctx.town.id}:${k}`, best: null };
        const r = ctx.roomMemory && ctx.roomMemory.recall ? ctx.roomMemory.recall(hp.room, "best") : null;
        if (r && r.data) hp.best = r.data;
        chalk(hp);
        out.push(hp);
    }
    return out;
}
on("room:mem", e => { for (const hp of P.hops) if (e && e.room === hp.room && e.key === "best") { hp.best = e.data || null; chalk(hp); } });

/** A town's block is solid behind its lot line (town/build.js: an unseen ring); the yard is open to the side street, and its
 *  other sides are the building and a row at the back: she walks in and out the way she sees it. Once per built town. */
const YARD = 7.4;
function openYard(F, wall) {
    const T = ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T; if (!T || !T.colliders || T.yardOpen) return; T.yardOpen = true;
    const c = Math.cos(F.rot), n = Math.sin(F.rot);
    for (const k of T.colliders) { if (k.kind !== "house") continue; const dx = k.x - F.x, dz = k.z - F.z, lx = (dx * c - dz * n) * F.s, lz = dx * n + dz * c; if (Math.abs(lx) < YARD && lz > 0 && lz < 5) k.off = true; }
    const add = (lx, lz) => { const w = at(F, lx, lz); ctx.town.addCollider({ x: w.x, z: w.z, r: 1.25, kind: "house" }); }, deep = lx => { const w = at(F, lx, 0); return -((w.x - F.x) * F.sp.nx + (w.z - F.z) * F.sp.nz); }, back = deep(1) > 0 ? 1 : -1;
    for (let lx = -YARD - 1.2; lx <= YARD + 1.3; lx += 2) add(lx, -wall - 1.2);
    for (let lz = -wall; lz < 4; lz += 2) add(back * (YARD + 0.1), lz);
}
function ensure() {
    const id = ctx.town && ctx.town.active && ctx.town.spot && ctx.town.id;
    if (!id || !SITES[id] || !ctx.enabled("useit")) { if (P.group) drop(); return false; }
    if (P.town === id && P.group) return true;
    drop();
    const S = SITES[id], root = new THREE.Group(); root.name = "useit_play";
    const ti = TOWN_I[id] || 0;
    if (S.yard) { const sp = ctx.town.spot(S.yard.spot); if (sp && sp.ux != null) { const F = frame(sp, S.yard.u, S.yard.b, S.yard.side), y = buildYard(root, F, ti); if (S.yard.side) openYard(F, S.yard.wall); P.yardF = F; P.swings = y.swings; P.saw = y.saw; } }
    if (S.court) { const sp = ctx.town.spot(S.court.spot); if (sp && sp.ux != null) { const F = frame(sp, S.court.u, S.court.b); P.court = Object.assign(buildCourt(root, F), { F }); } }
    if (S.hop) P.hops = buildHops(root);
    ctx.scene.add(root); oneDraw(root);          // (swings, see-saw, hoop, hopscotch: one draw — core/onedraw.js)
    P.group = root; P.town = id;
    return true;
}
hook("prerender", (dt) => {
    if (!ensure()) return;
    // idle swings settle; a free see-saw rests on one end
    for (const s of P.swings) if (!s.busy) { s.om += (-9.8 / ROPE * Math.sin(s.th) - s.om * 0.9) * Math.min(0.05, dt || 0.016); s.th += s.om * Math.min(0.05, dt || 0.016); s.pv.rotation.x = s.th; }
    if (P.saw && !P.saw.busy) { P.saw.a += (0.22 - P.saw.a) * Math.min(1, (dt || 0.016) * 3); P.saw.beam.rotation.z = P.saw.a; }
});
on("town:leave", drop);

// (friends' screens: a swing / see-saw seat id → where it is here)
if (ctx.useit && ctx.useit.spot) ctx.useit.spot(id => {
    if (!P.yardF) return null;
    P.peerSeat[id] = ctx.time;           // (a friend's figure asks every frame she sits there — the see-saw reads it)
    const s = P.swings.find(q => q.id === id);
    if (s) { const w = at(P.yardF, s.lx, 0); return { x: w.x, y: 0, z: w.z, h: P.yardF.rot }; }
    if (P.saw && P.saw.ids.includes(id)) { const e = id === P.saw.ids[0] ? -1 : 1, w = at(P.yardF, P.saw.lx + e * 1.75, 0); return { x: w.x, y: 0.1, z: w.z, h: P.yardF.rot + (e < 0 ? Math.PI / 2 : -Math.PI / 2) * P.yardF.s }; }
    return null;
});

// a ✋ tap this frame: the input's own edge (keys, touch, pad), or the held state rising (a tap shorter than a frame shows only there)
const pressed = (() => { let was = false, lastT = -1; return () => { const edge = !!(input.pressed && input.pressed.interact); const now = !!input.interactHeld; const r = (edge || (now && !was)) && ctx.time !== lastT; was = now; if (r) lastT = ctx.time; return r; }; })();
const moved = () => Math.hypot(input.moveX || 0, input.moveY || 0) > TUNE.STICK || U.wantUp || !!(input.pressed && input.pressed.back && !ctx.dialogOpen);          // (○ / Esc too, as in every room)

// ── 🛝 swing ──
function swingSpot() {
    if (!ensure() || !P.yardF) return null;
    const Pp = ctx.foot.pos;
    for (const s of P.swings) {
        if (s.busy) continue;
        const seat = at(P.yardF, s.lx, 0), st = at(P.yardF, s.lx, 1.0);
        if (Math.hypot(st.x - Pp.x, st.z - Pp.z) > 2.0 || !facing(seat.x, seat.z, 0.2)) continue;
        return { x: st.x, z: st.z, px: seat.x, pz: seat.z, s };
    }
    return null;
}
function swing(c) {
    const Fd = footF(), L = Fd && Fd.lulu;
    if (!L) return;
    const s = c.s, F = P.yardF;
    U.busy = true; s.busy = true; U.sitting = { kind: "swing" }; U.wantUp = false;
    let t = 0, up = -1, peak = 0, wheee = false;
    s.th = 0; s.om = 1.1;
    pressed();
    ctx.foot.script({
        hand: true, handWord: "PUMP",          // (📱 a script hides the walk's ✋: there was nothing to pump with)
        update(dt) {
            t += dt;
            const o = L.obj, base = at(F, s.lx, 0);
            if (t < 0.6) {
                o.position.x += (base.x - o.position.x) * Math.min(1, dt * 6); o.position.z += (base.z - o.position.z) * Math.min(1, dt * 6);
                L.face(base.x + Math.sin(F.rot) * 3, base.z + Math.cos(F.rot) * 3, dt, 10);
                L.update(dt, { walk: 1.2 });
                if (t + dt >= 0.6) {
                    pose(11, { prop: s.id }); cue("creak");
                    if (!SAVE.pumpTip) { SAVE.pumpTip = 1; saveSoon(); say(o, "Tap ✋ to pump! Walk off to stop.", 2.6); }
                    emit("useit:swing", {}); first("swing", "Your first go on the swings");
                }
            } else {
                // a pendulum: tap to pump (a push the way it's going), a little friction; getting off waits for a low swing
                const k = Math.min(0.05, dt);
                if (up < 0 && pressed()) s.om += Math.sign(s.om || 1) * 0.55;
                if (up < 0 && t > 1.2 && moved()) { up = t; U.wantUp = false; }
                s.om += (-9.8 / ROPE * Math.sin(s.th) - s.om * (up >= 0 ? 1.6 : 0.12)) * k;
                s.th = Math.max(-1.05, Math.min(1.05, s.th + s.om * k));
                s.pv.rotation.x = s.th;
                peak = Math.max(peak, Math.abs(s.th));
                if (!wheee && peak > 0.75) { wheee = true; say(o, pick(["Wheee!", "I'm FLYING!", "Higher than Heshy's fence!"]), 2); }
                // she rides the seat (the swing moves toward / away from the street: the group's z)
                const lz = -Math.sin(s.th) * ROPE, w = at(F, s.lx, lz);        // (rotation.x = th swings the seat to z = −L·sin th)
                o.position.set(w.x, PIV - Math.cos(s.th) * ROPE - 0.45, w.z);
                o.rotation.y = F.rot;
                L.update(dt, { sit: true });
                if (up >= 0 && Math.abs(s.th) < 0.12 && t - up > 0.5) {
                    const st = at(F, s.lx, 1.0);
                    o.position.set(st.x, 0, st.z);
                    Fd.pos.set(st.x, 0, st.z);
                    finish();
                    return false;
                }
            }
            Fd.pos.set(o.position.x, 0, o.position.z);
            return true;
        },
        abort() { L.obj.position.y = 0; finish(); },
    });
    function finish() { L.obj.position.y = 0; s.busy = false; U.busy = false; U.sitting = null; pose(0); emit("useit:stand", { kind: "swing" }); }
}
addUse({ id: "swing", short: "SWING", label: "🛝 SWING", find: swingSpot, act: swing });

// ── ⚖️ see-saw ──
function sawSpot() {
    if (!ensure() || !P.saw || P.saw.busy) return null;
    const Pp = ctx.foot.pos;
    for (const e of [-1, 1]) {
        const seat = at(P.yardF, P.saw.lx + e * 1.75, 0), st = at(P.yardF, P.saw.lx + e * 2.6, 0);
        if (Math.hypot(st.x - Pp.x, st.z - Pp.z) > 2.0 || !facing(seat.x, seat.z, 0.2)) continue;
        return { x: st.x, z: st.z, px: seat.x, pz: seat.z, e };
    }
    return null;
}
function seesaw(c) {
    const Fd = footF(), L = Fd && Fd.lulu, S = P.saw, F = P.yardF;
    if (!L) return;
    U.busy = true; S.busy = true; U.sitting = { kind: "seesaw" }; U.wantUp = false;
    let t = 0, up = -1, kidT = -1, said = false;
    const e = c.e, other = -e, faceIn = Math.atan2(at(F, S.lx, 0).x - at(F, S.lx + e, 0).x, at(F, S.lx, 0).z - at(F, S.lx + e, 0).z);
    ctx.foot.script({
        get hand() { return t > 1.4 && up < 0; }, handWord: "GET OFF",
        update(dt, Pd) {
            t += dt;
            if (Pd && Pd.interact && t > 1.4 && up < 0) U.wantUp = true;
            const o = L.obj;
            if (t < 0.6) {
                const seat = at(F, S.lx + e * 1.75, 0);
                o.position.x += (seat.x - o.position.x) * Math.min(1, dt * 6); o.position.z += (seat.z - o.position.z) * Math.min(1, dt * 6);
                o.rotation.y = faceIn; L.update(dt, { walk: 1.2 });
                if (t + dt >= 0.6) { pose(11, { prop: S.ids[e < 0 ? 0 : 1] }); cue("creak"); emit("useit:seesaw", {}); first("seesaw", "Your first see-saw"); }
            } else {
                // a real player on the other end (her figure sits there on this screen) → the street kid steps off; alone → he runs over
                const peer = ctx.time - (P.peerSeat[S.ids[other < 0 ? 0 : 1]] || -9) < 0.6;
                if (peer && P.kid && kidT < 99) { const k = P.kid; P.kid = null; kidT = 99; ctx.foot.say(k.obj, "Oh — you've got someone. Bye!", 1.6); setTimeout(() => k.obj.removeFromParent(), 1200); }
                if (!peer && kidT < 0 && !P.kid && models.npcKid) {
                    try { P.kid = spawnPerson("npcKid", { colors: { Shirt: pick(["#E91E63", "#43A047", "#FB8C00", "#5E35B1"]) } }); const k0 = at(F, S.lx + other * 6, 3); P.kid.obj.position.set(k0.x, 0, k0.z); P.group.add(P.kid.obj); kidT = 0; } catch (err) { kidT = 99; }
                }
                const kid = P.kid;
                const kseat = at(F, S.lx + other * 1.75, 0);
                if (kid && kidT >= 0 && kidT < 99) {
                    kidT += dt;
                    const ko = kid.obj, d = Math.hypot(kseat.x - ko.position.x, kseat.z - ko.position.z);
                    if (kidT < 2.5 && d > 0.15) { ko.position.x += (kseat.x - ko.position.x) * Math.min(1, dt * 2.2); ko.position.z += (kseat.z - ko.position.z) * Math.min(1, dt * 2.2); kid.face(kseat.x, kseat.z, dt, 8); kid.update(dt, { walk: 2.2 }); }
                    else { ko.rotation.y = faceIn + Math.PI; kid.update(dt, { sit: true, cheer: Math.sin(t * 2.6) > 0.8 }); }
                    if (!said && kidT > 1.2) { said = true; ctx.foot.say(ko, pick(["Can I go on the other side?", "Me! Me! I'll do the other end!"]), 2.2); }
                }
                const going = ((kid && kidT >= 2.5 && kidT < 99) || peer) && up < 0;
                S.a = going ? Math.sin((t - 0.6) * 2.6) * 0.3 : S.a + (-e * F.s * 0.22 - S.a) * Math.min(1, dt * 3);     // (alone: her end rests down)
                S.beam.rotation.z = S.a;
                const myY = Math.sin(S.a) * 1.75 * e;            // (her end's height: the beam tilts round its pivot)
                const seat = at(F, S.lx + e * 1.75 * Math.cos(S.a), 0);
                o.position.set(seat.x, Math.max(0, 0.1 + myY * F.s), seat.z); o.rotation.y = faceIn;
                L.update(dt, { sit: true, cheer: going && Math.sin(t * 2.6) > 0.9 });
                if (kid) kid.obj.position.y = Math.max(0, 0.1 - myY * F.s);
                if (up < 0 && t > 1.4 && moved()) { up = t; U.wantUp = false; }
                if (up >= 0 && t - up > 0.4) {
                    const st = at(F, S.lx + e * 2.6, 0);
                    o.position.set(st.x, 0, st.z); Fd.pos.set(st.x, 0, st.z);
                    if (kid) ctx.foot.say(kid.obj, "Bye! Thanks!", 1.6);
                    finish(); return false;
                }
            }
            Fd.pos.set(o.position.x, 0, o.position.z);
            return true;
        },
        abort() { finish(); },
    });
    function finish() {
        L.obj.position.y = 0; S.busy = false; U.busy = false; U.sitting = null; pose(0);
        if (P.kid) { const k = P.kid; P.kid = null; setTimeout(() => k.obj.removeFromParent(), 1200); }
        emit("useit:stand", { kind: "seesaw" });
    }
}
addUse({ id: "seesaw", short: "SEE-SAW", label: "⚖️ SEE-SAW", find: sawSpot, act: seesaw });

// ── 🟨 hopscotch ──
function hopSpot() {
    if (!ensure() || !P.hops.length) return null;
    const Pp = ctx.foot.pos;
    for (const hp of P.hops) {
        const st = { x: hp.x0 - hp.ux * 0.7, z: hp.z0 - hp.uz * 0.7 };
        if (Math.hypot(st.x - Pp.x, st.z - Pp.z) > 2.0 || !facing(hp.x0 + hp.ux * 2, hp.z0 + hp.uz * 2, 0.3)) continue;
        return { x: st.x, z: st.z, hp };
    }
    return null;
}
const BEAT = 0.55, WIN = 0.2;
function hopscotch(c) {
    const Fd = footF(), L = Fd && Fd.lulu, hp = c.hp;
    if (!L) return;
    U.busy = true;
    let t = 0, hits = 0, n = 0, lastBeat = -1, hitThis = false;
    pressed();
    const face = Math.atan2(hp.ux, hp.uz);
    ctx.foot.script({
        hand: true, tap: true, handWord: "HOP",          // (📱 one press on the beat: the ✋ stays up, and a tap on the picture is it too)
        update(dt, Pd) {
            t += dt;
            const o = L.obj, b = Math.floor(t / BEAT), f = (t % BEAT) / BEAT;
            if (b !== lastBeat) {
                // a new beat: score the last hop, take the next one
                if (lastBeat >= 1) { if (hitThis) hits++; else if (L.act) L.act("flinch", 0.35); }
                lastBeat = b; hitThis = false;
                if (b >= 1 && b <= 10) { n = b; cue("click"); }
            }
            // a tap near the beat (just before or just after it) counts
            if ((pressed() || (Pd && Pd.interact)) && b >= 1 && b <= 10 && (f < WIN / BEAT || f > 1 - WIN / BEAT)) hitThis = true;
            const along = Math.min(10, Math.max(0, b - 1 + f)) * 0.38 + 0.2;
            o.position.set(hp.x0 + hp.ux * along, b >= 1 && b <= 10 ? Math.sin(f * Math.PI) * 0.28 : 0, hp.z0 + hp.uz * along);
            o.rotation.y = face;
            L.update(dt, { walk: b >= 1 && b <= 10 ? 0.6 : 0 });
            Fd.pos.set(o.position.x, 0, o.position.z);
            if (b <= 11) return true;
            o.position.y = 0; U.busy = false;
            const best = hp.best && hp.best.n || 0, mine = SAVE.hopBest;
            say(o, hits >= 10 ? "PERFECT! Ten for ten!" : hits > best ? `${hits}/10 — new court record!` : `${hits}/10. ${hits >= 7 ? "Not bad!" : "My feet have opinions."}`, 2.4);
            if (hits > mine) { SAVE.hopBest = hits; saveSoon(); }
            if (hits > best && ctx.roomMemory && ctx.roomMemory.remember) {
                const who = (ctx.accounts && ctx.accounts.name) || (ctx.mp && ctx.mp.name) || "Lulu";
                ctx.roomMemory.remember(hp.room, "best", { n: hits, who: String(who).slice(0, 14) }, { mins: 30 });
                hp.best = { n: hits, who }; chalk(hp);
            }
            emit("useit:hop", { hits }); emit("stat", { id: "useitHops", n: 1 });
            first("hopscotch", "Your first hopscotch");
            return false;
        },
        abort() { L.obj.position.y = 0; U.busy = false; },
    });
}
addUse({ id: "hopscotch", short: "HOP", label: "🟨 HOPSCOTCH", find: hopSpot, act: hopscotch });

// ── 🏀 30-second free throws ──
function ftSpot() {
    if (ctx.ball && ctx.ball.on) return null;          // (features/ball: a real ball lies there now, shot by hand. This is what was here before it, `?ball=0`)
    if (!ensure() || !P.court) return null;
    if (ctx.useit.debug.horse && ctx.useit.debug.horse.HZ.g) return null;      // (a H-O-R-S-E game on: its own ✋s)
    const F = P.court.F, Pp = ctx.foot.pos, st = at(F, P.court.line.lx, P.court.line.lz), r = at(F, P.court.rim.lx, P.court.rim.lz);
    if (Math.hypot(st.x - Pp.x, st.z - Pp.z) > 2.4 || !facing(r.x, r.z, 0.3)) return null;
    return { x: st.x, z: st.z, rx: r.x, rz: r.z };
}
let ballGeo = null, ballMat = null;
function freethrows(c) {
    const Fd = footF(), L = Fd && Fd.lulu;
    if (!L) return;
    U.busy = true;
    ballGeo = ballGeo || new THREE.SphereGeometry(0.12, 12, 8); ballMat = ballMat || new THREE.MeshStandardMaterial({ color: "#E65100", roughness: 0.8 });
    const balls = [];
    let t = 0, next = 0.6, shots = 0, made = 0, streak = 0; U.wantUp = false;
    const DUR = 30, face = Math.atan2(c.rx - c.x, c.rz - c.z), RIM = P.court.rim.y;
    ctx.foot.script({
        get hand() { return t > 3; }, handWord: "DONE",
        update(dt, Pd) {
            t += dt;
            if (Pd && Pd.interact && t > 3) U.wantUp = true;
            const o = L.obj;
            o.position.x += (c.x - o.position.x) * Math.min(1, dt * 6); o.position.z += (c.z - o.position.z) * Math.min(1, dt * 6);
            o.rotation.y = face;
            if (t >= next && t < DUR) {
                next = t + 2.5; shots++;
                const ok = Math.random() < Math.min(0.75, 0.5 + streak * 0.04);
                if (ok) { made++; streak++; } else streak = 0;
                if (L.act) L.act("shoot"); pose(13);
                const b = new THREE.Mesh(ballGeo, ballMat); ctx.scene.add(b);
                balls.push({ b, t0: t + 0.45, ok, sx: o.position.x, sz: o.position.z, ph: 0, vx: 0, vy: 0, vz: 0 });
            }
            for (const B of balls) {
                const k = (t - B.t0) / 0.9;
                if (k < 0) { B.b.position.set(B.sx, 1.95, B.sz); continue; }
                if (k <= 1) {
                    const ex = B.ok ? c.rx : c.rx + (Math.random() - 0.5) * 0.02 + 0.2, ez = B.ok ? c.rz : c.rz + 0.15;
                    B.b.position.set(B.sx + (ex - B.sx) * k, 1.95 + (RIM + 0.15 - 1.95) * k + 4 * 1.2 * k * (1 - k), B.sz + (ez - B.sz) * k);
                    continue;
                }
                if (!B.ph) { B.ph = 1; B.vy = B.ok ? -1 : 2; B.vx = B.ok ? 0 : (B.sx - c.rx) * 0.25; B.vz = B.ok ? 0 : (B.sz - c.rz) * 0.25; if (B.ok) cue("click"); }
                const kd = Math.min(0.05, dt);
                B.vy -= 9.8 * kd; B.b.position.x += B.vx * kd; B.b.position.y += B.vy * kd; B.b.position.z += B.vz * kd;
                if (B.b.position.y < 0.12) { B.b.position.y = 0.12; if (B.vy < -1.5) cue("bounce"); B.vy = Math.abs(B.vy) * 0.5; B.vx *= 0.7; B.vz *= 0.7; }
                if (t - B.t0 > 3.2) { B.b.removeFromParent(); B.dead = true; }
            }
            for (let i = balls.length - 1; i >= 0; i--) if (balls[i].dead) balls.splice(i, 1);
            L.update(dt, {});
            Fd.pos.set(o.position.x, 0, o.position.z);
            // a word now and then (the clock)
            if (Math.abs(t - 15) < dt) say(o, `Fifteen seconds! ${made} so far.`, 1.6);
            if (t < DUR + 3 && !(moved() && t > 3)) return true;
            for (const B of balls) B.b.removeFromParent();
            U.busy = false; U.wantUp = false;
            const best = SAVE.ftBest;
            say(o, made > best ? `${made} for ${shots}! A personal best!` : `${made} for ${shots}.${made >= 8 ? " Call the Nets." : ""}`, 2.6);
            if (made > best) { SAVE.ftBest = made; saveSoon(); }
            emit("useit:freethrows", { made, shots }); emit("stat", { id: "useitFreeThrows", n: 1 });
            first("halfCourt", "Your first free throws at the depot court");
            return false;
        },
        abort() { for (const B of balls) B.b.removeFromParent(); U.busy = false; },
    });
}
addUse({ id: "freethrows", short: "SHOOT", label: "🏀 30-SECOND FREE THROWS", find: ftSpot, act: freethrows });

// ── the half-court is open ground inside its block (past the bus depot): never "inside the block" for features/unstuck's
//    rescue, the free camera's walls or the QA watchdog (without this the rescue lifted her off the free-throw line) ──
/** World (x, z) → a frame's own (lx, lz) (the inverse of at()). */
function inFrame(F, x, z) { const c = Math.cos(F.rot), n = Math.sin(F.rot), dx = x - F.x, dz = z - F.z; return { lx: (dx * c - dz * n) * F.s, lz: dx * n + dz * c }; }
// …and a way IN from the sidewalk: the block's frontage circles (a row of r 1.25 "house" circles along its front line) stood
//    right across the court's street side — she couldn't walk onto it. Switched off in front of the pad (re-done whenever
//    the town's colliders are rebuilt: a new copy of the town on another lap)
const GAP = { of: new WeakMap(), n: 0 };          // (of: town → its solids counted · weak: a town that is gone must be able to go)
function openGap() {
    const C = P.court, T = ctx.town && ctx.town.active && ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T;
    if (!C || !C.F || !T || !T.colliders || GAP.of.get(T) === T.colliders.length) return GAP.n;
    if (!GAP.of.has(T)) {
        // the fence's solids (small circles along its three sides, as the town's hedges are), once per copy of the town
        GAP.n = 0;
        for (const [ax, az, bx, bz] of [[-FW, -7.3, FW, -7.3], [-FW, -7.3, -FW, 6.5], [FW, -7.3, FW, 6.5]]) {
            const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.6);
            for (let i = 0; i <= n; i++) { const w = at(C.F, ax + (bx - ax) * i / n, az + (bz - az) * i / n); T.addCollider({ x: w.x, z: w.z, r: 0.35, kind: "house", useitFence: true }); }
        }
    }
    GAP.of.set(T, T.colliders.length);
    for (const k of T.colliders) {
        if (k.useitFence) continue;
        if (k.off || k.kind !== "house" || k.r > 2) continue;
        const q = inFrame(C.F, k.x, k.z);
        if (Math.abs(q.lx) < FW - 0.1 && q.lz > 3.5 && q.lz < 10) { k.off = true; k.useitGap = true; GAP.n++; }
    }
    return GAP.n;
}
hook("prerender", () => { if (P.court) openGap(); });
if (ctx.useit && ctx.useit.lots) ctx.useit.lots((x, z) => {
    const C = P.court;
    if (!C || !C.F || !ctx.town || !ctx.town.active) return false;
    const q = inFrame(C.F, x, z);
    return Math.abs(q.lx) < FW + 0.3 && q.lz > -7.4 && q.lz < 7.2;       // (the pad, 12 × 13, + a little round the edges)
});
export const playDebug = { GAP, openGap, inFrame, P, SAVE, SITES, SWX, SAWX, ensure, at, swingSpot, sawSpot, hopSpot, ftSpot, chalk };
if (ctx.useit && ctx.useit.debug) ctx.useit.debug.play = playDebug;
