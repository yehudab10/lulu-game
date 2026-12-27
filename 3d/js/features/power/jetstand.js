// features/power/jetstand.js — ✈️ THE PRIVATE STAND at JFK (roadmap 58 landing 4): a small cartoon business jet parked on
// the apron past Terminal 4½'s east end, seen through the runway fence from the landside. Hers (owned): N-LULU, white with
// her pink cheatline, a red carpet to the airstair, a hangar behind it with HER NAME over the door. Not hers: a plain white
// charter jet (N-SHMR, Shmear Jet Charter), no hangar sign. ✋ at the private gate in the fence: Officer Gluckstern's desk —
// the documents (passport, law's file: jet.js › flyWhy), then a short menu (fly / charter / buy / not now — golden rule 13);
// flying = she walks through the gate, across the apron, to the stairs (a foot script), and boards (jet.js › board).
// Built only near the airport, while power is on (anyone: golden rule 14); ~6 draws (merged by material + two
// canvas signs). Placed through the airport's public frame (`ctx.airport.at(f, r)`) — features/airport is not touched.
// Friends: each player's stand is their own (one stand, one jet a screen) — no room note for it (see ci-power.md).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, on, hook } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { JET, JET_LINES as JL, STAND } from "./data.js";
import { live, herName } from "./index.js";

export const JS = { g: null, kind: "", owned: null, rm: null, stairs: null, walking: false, log: [] };
const slog = (ev, d = {}) => { JS.log.push(Object.assign({ ev, t: Date.now() }, d)); if (JS.log.length > 30) JS.log.shift(); };
let api = null;                                   // jet.js hands its API in (no import cycle)
export const bindJet = a => { api = a; };

const at = (f, r) => { try { return ctx.airport && ctx.airport.at ? ctx.airport.at(f, r) : null; } catch (e) { return null; } };
const wanted = () => live() && !!api && !!(ctx.airport && ctx.airport.ready) && !(ctx.region && ctx.region.abroad);   // (ci/highlife: for anyone — the charter takes whoever pays)

function canvasSign(lines, w, h, { bg, fg, font = 96, sub = 0 }) {
    const c = document.createElement("canvas"); c.width = 512; c.height = Math.round(512 * h / w);
    const g = c.getContext("2d");
    g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = fg;
    const fit = lines.length === 1 ? 1 : Math.min(1, c.height * 0.86 / ((font + (sub || font * 0.5)) * 1.02));          // (two lines ran into each other on the hangar's low board)
    lines.forEach((t, i) => {
        let s = (i === 0 ? font : sub || font * 0.5) * fit;
        g.font = `800 ${s}px Arial, sans-serif`;
        while (g.measureText(t).width > c.width * 0.9 && s > 14) { s -= 4; g.font = `800 ${s}px Arial, sans-serif`; }
        g.fillText(t, c.width / 2, c.height * (lines.length === 1 ? 0.5 : i === 0 ? 0.33 : 0.77));
    });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
}

/** The jet + stand, in its own frame: nose +z, the door on the side `s` (toward the landside). → a Group (~6 draws) */
export function buildJet(owned, s = 1) {
    const parts = { white: [], dark: [], accent: [], red: [], grey: [], silver: [] };
    const add = (k, g, x, y, z, rx = 0, ry = 0, rz = 0) => { if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))); g.translate(x, y, z); parts[k].push(g); };
    const box = (k, w, h, d, x, y, z, rx, ry, rz) => add(k, new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz);
    const Y = 1.9;
    // the fuselage: a tube, a rounded nose, a tail cone that lifts
    add("white", new THREE.CylinderGeometry(1.05, 1.05, 8.4, 18), 0, Y, 0.2, Math.PI / 2);
    add("white", new THREE.SphereGeometry(1.05, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 2.1, 1), 0, Y, 4.4, Math.PI / 2);
    add("white", new THREE.CylinderGeometry(1.05, 0.28, 3.6, 18), 0, Y + 0.35, -5.6, -Math.PI / 2 - 0.1);
    // the cockpit glass + a row of oval cabin windows each side
    box("dark", 1.5, 0.34, 0.9, 0, Y + 0.62, 5.0, -0.5);
    for (let z = -2.6; z <= 2.6; z += 1.05) for (const sx of [-1, 1]) { const g = new THREE.SphereGeometry(0.2, 10, 8).scale(0.25, 1.25, 1); add("dark", g, sx * 1.03, Y + 0.25, z); }
    // her cheatline (owned): a pink stripe down both sides
    if (owned) for (const sx of [-1, 1]) box("accent", 0.06, 0.16, 8.8, sx * 1.04, Y - 0.12, 0.3);
    // the wings (a little swept) + the winglets
    for (const sx of [-1, 1]) {
        box("white", 5.6, 0.16, 1.9, sx * 3.6, Y - 0.6, -0.6, 0, sx * -0.18, sx * 0.06);
        box("white", 0.12, 0.9, 0.9, sx * 6.35, Y - 0.15, -1.6, 0, 0, sx * -0.2);
    }
    // the T-tail: the fin + the stabilizer on top
    box("white", 0.18, 2.6, 2.1, 0, Y + 1.9, -6.2, -0.38);
    box("white", 4.2, 0.14, 1.2, 0, Y + 3.15, -6.9);
    if (owned) box("accent", 0.2, 0.5, 1.7, 0, Y + 1.15, -5.95, -0.38);
    // the two engines on the tail + their intakes
    for (const sx of [-1, 1]) {
        add("silver", new THREE.CylinderGeometry(0.5, 0.44, 2.4, 14), sx * 1.6, Y + 0.55, -3.9, Math.PI / 2);
        add("dark", new THREE.CircleGeometry(0.42, 14), sx * 1.6, Y + 0.55, -2.69);
        box("grey", 0.6, 0.14, 0.5, sx * 1.2, Y + 0.55, -3.9);
    }
    // the landing gear (short struts + wheels)
    for (const [x, z] of [[0, 3.6], [-1.5, -0.9], [1.5, -0.9]]) { box("grey", 0.12, Y - 1.1, 0.12, x, (Y - 1.1) / 2 + 0.35, z); add("dark", new THREE.CylinderGeometry(0.35, 0.35, 0.3, 12), x, 0.35, z, 0, 0, Math.PI / 2); }
    // the airstair down from the door (on side s) + its rails, and the red carpet to the foot of it
    const dz = 3.0, x0 = s * 1.05;
    box("white", 0.06, 1.45, 0.9, x0 + s * 0.01, Y + 0.1, dz);                                  // the door's frame
    box("dark", 0.04, 1.3, 0.76, x0 + s * 0.03, Y + 0.1, dz);                                   // the open doorway
    for (let i = 0; i < 6; i++) box("grey", 0.34, 0.08, 0.9, x0 + s * (0.25 + i * 0.34), Y - 0.62 - i * 0.24 + 0.1, dz);
    for (const zz of [dz - 0.45, dz + 0.45]) { const len = 2.35; box("silver", len, 0.05, 0.05, x0 + s * 1.1, Y - 0.05, zz, 0, 0, s * 0.62); }
    box("red", 4.2, 0.04, 1.0, x0 + s * (2.0 + 2.1), 0.09, dz);                                   // (over the apron's surface: no flicker)
    // her hangar behind (owned): an open-fronted shed
    if (owned) {
        const H = STAND.hangar, hw = 9;
        box("grey", 18, 0.3, 14, 0, 7.6, 0, 0, 0, 0); parts.grey[parts.grey.length - 1].translate(-s * H, 0, 0);
        for (const zz of [-7, 7]) { box("grey", 14, 7.6, 0.3, -s * H, 3.8, zz); }
        box("grey", 0.3, 7.6, 14, -s * (H + hw - 2), 3.8, 0);
    }
    const g = new THREE.Group();
    const MAT = {
        white: new THREE.MeshStandardMaterial({ color: "#F7F7F4", roughness: 0.45, metalness: 0.05 }),
        dark: new THREE.MeshStandardMaterial({ color: "#22303D", roughness: 0.3 }),
        accent: new THREE.MeshStandardMaterial({ color: "#E91E63", roughness: 0.5 }),
        red: new THREE.MeshStandardMaterial({ color: "#C62828", roughness: 0.9 }),
        grey: new THREE.MeshStandardMaterial({ color: "#9EA7AF", roughness: 0.8 }),
        silver: new THREE.MeshStandardMaterial({ color: "#C9CED3", roughness: 0.35, metalness: 0.4 }),
    };
    for (const k of Object.keys(parts)) {
        if (!parts[k].length) continue;
        const m = new THREE.Mesh(mergeGeometries(parts[k]), MAT[k]);
        for (const p of parts[k]) p.dispose();
        m.castShadow = k === "white"; g.add(m);
    }
    // the tail number on both sides of the fin + (owned) her name over the hangar door
    const tailTex = canvasSign([owned ? JET.tail : JET.charterTail], 2, 0.6, { bg: "#F7F7F4", fg: owned ? "#AD1457" : "#37474F", font: 150 });
    for (const sx of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.45), new THREE.MeshStandardMaterial({ map: tailTex, roughness: 0.5 }));
        p.position.set(sx * 0.1, Y + 1.75, -6.1); p.rotation.set(0, sx * Math.PI / 2, 0); g.add(p);
    }
    if (owned) {
        const nm = canvasSign([`${herName().toUpperCase()}'S HANGAR`, JET.tail], 12, 2.4, { bg: "#263238", fg: "#FFE082", font: 92, sub: 60 });
        const p = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.4), new THREE.MeshStandardMaterial({ map: nm, roughness: 0.6, emissive: "#ffffff", emissiveMap: nm, emissiveIntensity: 0.25 }));
        p.position.set(-s * (STAND.hangar - 9.2), 6.2, 0); p.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; p.name = "hangar"; g.add(p);
    }
    return g;
}

function drop() {
    if (!JS.g) return;
    JS.g.parent && JS.g.parent.remove(JS.g);
    JS.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); const m = o.material; if (m.map) m.map.dispose(); if (m.emissiveMap && m.emissiveMap !== m.map) m.emissiveMap.dispose(); m.dispose(); } });
    JS.g = null; JS.stairs = null; JS.owned = null;
    if (JS.rm) { JS.rm(); JS.rm = null; }
    slog("drop");
}
/** Where things are (world): the stand, the gate, the stairs' foot. → null until the airport is built. */
export function where() {
    const c = at(STAND.f, STAND.r), c2 = at(STAND.f + 1, STAND.r), rd = at(STAND.f, STAND.r - 1), gate = at(STAND.gate.f, STAND.gate.r);
    if (!c || !c2 || !rd || !gate) return null;
    const fx = c2.x - c.x, fz = c2.z - c.z, th = Math.atan2(fx, fz);
    const lx = Math.cos(th), lz = -Math.sin(th);                     // local +x in the world
    const s = lx * (rd.x - c.x) + lz * (rd.z - c.z) > 0 ? 1 : -1;    // the door faces the landside
    const local = (x, z) => ({ x: c.x + x * Math.cos(th) + z * Math.sin(th), z: c.z - x * Math.sin(th) + z * Math.cos(th) });
    return { c, th, s, gate, foot: local(s * 5.6, 3.0), door: local(s * 1.1, 3.0) };
}
function build() {
    const w = where();
    if (!w) return;
    const owned = !!api.jet.owned;
    JS.g = buildJet(owned, w.s);
    JS.g.position.set(w.c.x, 0, w.c.z); JS.g.rotation.y = w.th;
    ctx.scene.add(JS.g);
    JS.owned = owned; JS.stairs = w.foot;
    if (ctx.foot && ctx.foot.addSpot) JS.rm = ctx.foot.addSpot({
        r: 2.4, short: "PRIVATE GATE",
        pos: () => (JS.walking ? null : { x: w.gate.x, z: w.gate.z }),
        label: () => `✈️ Go to the private gate · ${owned ? JET.tail : "charter"}`,
        act: () => { gate(); },
    });
    slog("build", { owned });
}
// keep it up only near the airport (checked twice a second; nothing per frame)
let tT = 0;
hook("hud", dt => {
    if ((tT += dt) < 0.5) return;
    tT = 0;
    const want = wanted();
    if (!want) { if (JS.g) drop(); return; }
    const me = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    const w = JS.g ? null : where();
    const c = JS.g ? JS.g.position : w && w.c;
    const near = !!(me && c && Math.hypot(me.x - c.x, me.z - c.z) < STAND.near);
    if (!near) { if (JS.g && !JS.walking) drop(); return; }
    if (JS.g && JS.owned !== !!api.jet.owned) drop();               // (bought one: the hangar + her name appear)
    if (!JS.g) build();
});
on("run:start", () => drop());

// ── ✋ the private gate: the documents first (Gluckstern), then she says what she needs ──
const G = { emoji: "👮", color: "#37474F" };
export async function gate() {
    if (ctx.dialogOpen || JS.walking || !api) return;
    try { if (ctx.highlife && ctx.highlife.apron && await ctx.highlife.apron()) return; } catch (e) { console.warn("[power] apron", e); }   // (ci/highlife: the leasing company's man at the gate)
    const why = api.flyWhy("out", { gate: true });
    if (why === JL.noPassport) { await say("Officer Gluckstern", JL.gateNoPassport, G); return; }
    if (why) { const b = /^Captain Bracha: /.test(why); await say(b ? JET.pilot : "Officer Gluckstern", why, b ? { emoji: "✈️", color: "#1A237E" } : G); return; }
    await say("Officer Gluckstern", JL.gateOk, G);
    const rows = api.jetRows({ gate: true });
    const opts = rows.map(r => (r.ok ? r.label : `${r.label} — ${r.why}`)).concat([JL.rows.nah]);
    const i = await choose(JET.pilot, JL.ask, opts, { emoji: "✈️", color: "#1A237E" });
    const r = rows[i];
    if (!r) return;
    if (!r.ok) { await say(JET.pilot, r.why, { emoji: "✈️", color: "#1A237E" }); return; }
    if (r.id === "buy") { await say(JET.pilot, api.buyJet(), { emoji: "✈️", color: "#1A237E" }); return; }
    const line = api.fly(r.id, { walk: true });
    if (line) await say(JET.pilot, line, { emoji: "✈️", color: "#1A237E" });
}
/** Through the gate, across the apron, to the foot of the stairs (a foot script — she walks it; ~7 s), then `then()`. */
export function walkToStairs(then) {
    const w = where();
    if (!w || !ctx.foot || !ctx.foot.script || !ctx.foot.active) { then(); return false; }
    JS.walking = true;
    const pts = [{ x: w.gate.x, z: w.gate.z }, w.foot, w.door];
    let i = 0, t = 0;
    const ok = ctx.foot.script({
        noPickups: true,
        update(dt, P, F) {
            t += dt;
            const tgt = pts[Math.min(i, pts.length - 1)];
            const dx = tgt.x - F.pos.x, dz = tgt.z - F.pos.z, dl = Math.hypot(dx, dz);
            const sp = i === 2 ? 1.2 : 2.6;
            if (dl < 0.3 || t > STAND.walk * 2.5) { i++; if (i >= pts.length || t > STAND.walk * 2.5) { JS.walking = false; then(); return false; } return true; }
            const k = Math.min(1, (sp * dt) / dl);
            F.pos.x += dx * k; F.pos.z += dz * k; F.vel.set(0, 0, 0);
            if (F.lulu) { F.lulu.obj.position.set(F.pos.x, i === 2 ? 0.9 * (1 - dl / 5) : 0, F.pos.z); F.lulu.obj.rotation.y = Math.atan2(dx, dz); F.lulu.update(dt, { walk: sp / 3 }); }
            F.h = Math.atan2(dx, dz);
            return true;
        },
        abort() { JS.walking = false; },
    });
    if (!ok) { JS.walking = false; then(); }
    slog("walk", { ok });
    return ok;
}
