// features/careers/advtown.js — 🕳️🪧 THE ADVISOR'S MARKS ON THE TOWN (ci/careers-world; plan §6.6: "which pothole gets fixed,
// the welcome sign's small line"). Two of her briefing's questions (roles/advisor.js › calls `pothole` / `sign`, the data in
// its `town`) pick something that then EXISTS in the town — her own world's town (the shared world's is the elected mayor's):
//   • THE POTHOLES: each town has three, out on its streets (a dark ragged hole in the near lane by a landmark — the welcome
//     sign, the courthouse, the precinct). The one she picks gets cones + a ROAD WORK sawhorse today, and is a fresh black
//     patch once the crew's been: FIX_H real hours, divided by the town's road crews (ctx.policy.of(town, "roads") — the
//     elected mayor's lever, 1 when nobody set it). Filled ones stay filled; all three filled → "winter brings new ones".
//   • THE WELCOME SIGN'S SMALL LINE: a little board staked in the welcome sign's flower bed with her line on it (the town's
//     own sign is the town's — nothing in features/town is edited; its `welcome` spot says where the sign stands).
// Saved in S.advx { holes: { town: { id, at, fix, done } }, signs: { town: line } } (rules.js keeps it). Local props only,
// a handful of draws; nothing pays, nothing is sent.
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { S, live, now } from "./engine.js";
import { ROLES } from "./roles/index.js";

export const ADV = { FIX_H: 20, LANE: 1.9, group: null, sig: "", tick: 0, stats: { built: 0, holes: 0, signs: 0 } };
const A = () => ROLES.advisor;
const X = () => { const s = S(); return s.advx || (s.advx = { holes: {}, signs: {} }); };
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const doneOf = h => new Set(((h && h.done) || "").split(",").filter(Boolean));
const roads = town => { try { const k = ctx.policy && ctx.policy.of ? +ctx.policy.of(town, "roads") : 1; return k > 0 ? k : 1; } catch (e) { return 1; } };
/** A hole's state in its town: "hole" · "works" (picked, the crew not yet been) · "patched". */
export function holeState(town, id) {
    const h = X().holes[town];
    if (!h) return "hole";
    if (doneOf(h).has(id)) return "patched";
    if (h.id === id) return h.fix <= now() ? "patched" : "works";
    return "hole";
}
/** The briefing's rows: the holes still open (not the one already in works). */
export function holeOpts(r, town) {
    const T = r.town && r.town[town];
    if (!T) return [];
    return T.holes.filter(h => holeState(town, h.id) === "hole").map(h => ({ t: `🕳️ ${cap(h.name)}`, q: h.q || "okay", say: r.L.holeSay(cap(h.name)), hole: h.id }));
}
export function signOpts(r, town) {
    const T = r.town && r.town[town];
    if (!T) return [];
    return T.signs.map(x => ({ t: `🪧 "${x.line}"`, q: x.q || "okay", say: x.say || r.L.signSay(x.line), line: x.q === "bad" ? null : x.line }));
}
/** Her pick goes on the town. */
export function pickTown(town, opt) {
    const x = X(), t = now();
    if (opt.hole) {
        const prev = x.holes[town], done = doneOf(prev);
        if (prev && prev.id && prev.fix <= t) done.add(prev.id);
        x.holes[town] = { id: opt.hole, at: t, fix: t + ADV.FIX_H * 3600000 / roads(town), done: [...done].join(",") };
        ADV.stats.holes++;
        emit("careers:advisor", { a: "pothole", what: opt.hole, town });
    }
    if (opt.line) { x.signs[town] = opt.line; ADV.stats.signs++; emit("careers:advisor", { a: "sign", what: opt.line, town }); }
    saveSoon();
    ADV.sig = "";
}
/** All three filled: winter (the briefing says so) — they're potholes again. */
export function resetHoles(town) { X().holes[town] = { id: "", at: 0, fix: 0, done: "" }; saveSoon(); ADV.sig = ""; }

// ── the props ──
const MAT = {};
const mat = (k, o) => MAT[k] || (MAT[k] = new THREE.MeshStandardMaterial(o));
/** Where hole h is: in the near lane at its landmark, `ahead` metres along the street → { x, z, h } | null. */
export function holeAt(h) {
    const base = h.civic ? (ctx.civic && ctx.civic.spot ? ctx.civic.spot(h.civic) : null) : (ctx.town && ctx.town.spot ? ctx.town.spot(h.at) : null);
    const rd = ctx.world && ctx.world.road;
    if (!base || !rd || !rd.nearest || !rd.point) return null;
    const n = rd.nearest(base.x, base.z, ctx.car ? ctx.car.s : 0, {}), side = Math.sign(n.d) || 1;
    const p = rd.point(n.s + (h.ahead || 0), side * ADV.LANE, {});
    return { x: p.x, z: p.z, h: p.h };
}
function holeMesh(seed) {
    const g = new THREE.Group();
    const pts = [];
    let r = seed;
    const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2, d = 0.5 + rnd() * 0.22; pts.push(new THREE.Vector2(Math.cos(a) * d * 1.25, Math.sin(a) * d)); }
    const sh = new THREE.Shape(pts);
    // (a broken, lighter rim — crumbled asphalt — so the hole reads on a dark street at night too; above the town's asphalt
    //  strip, y 0.03 + its polygon offset: these lie a little higher and pulled further forward)
    const rim = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat("rim", { color: "#8A857B", roughness: 1, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    rim.rotation.x = -Math.PI / 2; rim.scale.setScalar(1.22); rim.position.y = 0.045; g.add(rim);
    for (let i = 0; i < 6; i++) {
        const a = rnd() * Math.PI * 2, d = 0.85 + rnd() * 0.35, b = new THREE.Mesh(new THREE.BoxGeometry(0.09 + rnd() * 0.07, 0.04, 0.07 + rnd() * 0.06), mat("rubble", { color: "#9A958A", roughness: 1 }));
        b.position.set(Math.cos(a) * d * 1.25, 0.05, Math.sin(a) * d); b.rotation.y = rnd() * 3; g.add(b);
    }
    const hole = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat("hole", { color: "#141414", roughness: 1, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
    hole.rotation.x = -Math.PI / 2; hole.position.y = 0.05; g.add(hole);
    g.name = "AdvPothole";
    return g;
}
function patchMesh() {
    // fresh black asphalt with its pale sealant edge (how a filled pothole looks on any street)
    const g = new THREE.Group(); g.name = "AdvPatch";
    const seal = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 1.55), mat("seal", { color: "#9C978C", roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    seal.rotation.x = -Math.PI / 2; seal.position.y = 0.045; g.add(seal);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.4), mat("patch", { color: "#121215", roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.05; g.add(m);
    return g;
}
function cone() {
    const g = new THREE.Group();
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.56, 10), mat("cone", { color: "#FF6D00", roughness: 0.6 })); c.position.y = 0.3; g.add(c);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 10), mat("band", { color: "#FAFAFA", roughness: 0.5 })); b.position.y = 0.36; g.add(b);
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.4), mat("foot", { color: "#212121", roughness: 0.9 })); f.position.y = 0.02; g.add(f);
    return g;
}
/** A board with a line (canvas texture; disposed with the group). */
function board(lines, w, h, bg, fg) {
    const c = document.createElement("canvas"); c.width = 512; c.height = Math.round(512 * h / w);
    const g = c.getContext("2d");
    g.fillStyle = "#6D4C41"; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = bg; g.fillRect(8, 8, c.width - 16, c.height - 16);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    const fs = Math.round(c.height * (lines.length > 1 ? 0.32 : 0.42));
    lines.forEach((l, i) => { g.font = `700 ${fs}px Fredoka, "Baloo 2", Arial, sans-serif`; g.fillText(l, c.width / 2, c.height * (lines.length > 1 ? 0.32 + i * 0.38 : 0.53), c.width - 40); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }));
    m.userData.own = true;
    return m;
}
function drop() {
    const G = ADV.group;
    ADV.group = null;
    if (!G) return;
    G.removeFromParent();
    G.traverse(o => { if (o.isMesh) { if (o.geometry) o.geometry.dispose(); if (o.userData.own && o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } } });
}
function build(town) {
    const T = A().town[town], G = new THREE.Group();
    G.name = "AdvisorMarks";
    T.holes.forEach((h, i) => {
        const p = holeAt(h);
        if (!p) return;
        const st = holeState(town, h.id), g = new THREE.Group();
        g.position.set(p.x, 0, p.z); g.rotation.y = p.h; g.name = "AdvHole:" + h.id;
        g.userData.state = st;
        if (st === "patched") g.add(patchMesh());
        else g.add(holeMesh(1000 + i * 7919 + h.id.length * 131));
        if (st === "works") {
            for (const [x, z] of [[0.95, 1.0], [-0.95, 1.0], [0.95, -1.0], [-0.95, -1.0]]) { const c = cone(); c.position.set(x, 0, z); g.add(c); }
            const sb = board(["ROAD WORK", "THIS WEEK (PROBABLY)"], 1.2, 0.5, "#FFB300", "#212121");
            sb.position.set(0, 0.72, -1.45); sb.rotation.y = Math.PI; g.add(sb);
            for (const x of [-0.5, 0.5]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), mat("leg", { color: "#FAFAFA", roughness: 0.7 })); l.position.set(x, 0.25, -1.45); g.add(l); }
        }
        G.add(g);
    });
    const line = X().signs[town], W = ctx.town && ctx.town.spot ? ctx.town.spot("welcome") : null;
    if (line && W) {
        // (a little board staked in the welcome sign's flower bed, under the town's own sign: model-local z +1.45, facing out)
        const rot = W.rot || 0, fx = Math.sin(rot), fz = Math.cos(rot);
        const g = new THREE.Group(); g.position.set(W.x + fx * 1.5, 0, W.z + fz * 1.5); g.rotation.y = rot; g.name = "AdvSignLine";
        const b = board([line], 3.0, 0.5, "#F6EEDC", "#1F5E3B"); b.position.y = 0.72; g.add(b);
        for (const x of [-1.2, 1.2]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.06), mat("stake", { color: "#6D4C41", roughness: 0.9 })); l.position.set(x, 0.25, -0.02); g.add(l); }
        g.userData.line = line;
        G.add(g);
    }
    ctx.scene.add(G);
    ADV.group = G; ADV.stats.built++;
}
hook("hud", dt => {
    if ((ADV.tick -= dt) > 0) return;
    ADV.tick = 1;
    const town = ctx.town && ctx.town.active ? ctx.town.id : null;
    let on = false;
    try { on = !!town && live("advisor") && !!A() && !!A().town && !!A().town[town]; } catch (e) { on = false; }
    if (!on) { if (ADV.group) drop(); ADV.sig = ""; return; }
    const T = A().town[town], sig = town + "|" + T.holes.map(h => holeState(town, h.id)).join(",") + "|" + (X().signs[town] || "") + "|" + (ctx.town.spot("welcome") ? 1 : 0);
    if (sig === ADV.sig && ADV.group) return;
    drop();
    try { build(town); ADV.sig = sig; } catch (e) { console.error("[careers] advisor marks", e); drop(); }
});
on("town:leave", () => { drop(); ADV.sig = ""; });
on("title", () => { drop(); ADV.sig = ""; });

export const advtownDebug = { ADV, holeState, holeOpts, signOpts, pickTown, resetHoles, holeAt, drop };
