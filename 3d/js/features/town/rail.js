// features/town — a RAILWAY ON AN EMBANKMENT (def.rail): Midwood's B/Q, the BMT Brighton Line.
// A long earth berm runs mid-block along the grid's z axis; every street that crosses it passes
// UNDER on a short steel girder bridge (the berm stops, concrete abutments, LOW CLEARANCE); the
// stations sit on top straddling their avenue (side platforms + canopies over four tracks) with a
// brick station house tucked under the bridge; and the trains run on top — the Q stopping
// everywhere, the B (weekdays only) flying past express on the middle tracks.
//
//   buildRail(B)          static: berm, bridges, tracks, fences, stations (into the build's merge)
//                         + the trains (one merged group each, moved per frame)
//   tickRail(T, dt, …)    the trains: run, brake for the station, dwell, chime, rumble overhead
import * as THREE from "three";
import { CAR_U } from "./carshape.js";
import { skyUniforms } from "./nearcars.js";
import { ctx } from "../../core/ctx.js";
import { models } from "../../models.js";
import { Merger } from "./kit.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { PL, toLocal, toWorld } from "./plan.js";
import * as SFX from "./sfx.js";
import { shared, clock, h01 } from "./shared.js";

export const RAIL_MODELS = ["town_mw_station", "town_mw_train", "town_mw_pigeon"];
const CAR_LEN = 15.2, PIECE = 40;

export function* buildRail(B) {
    const { def, T, merge, col, sign, place, atlas, addColored, own, root } = B;
    const RL = def.rail, x = RL.x, top = RL.top, hb = RL.base / 2, hd = RL.deck / 2;
    if (RL.level === "street") { yield* buildTramway(B); return; }
    // where streets pass under: every street that crosses the line x = RL.x
    const gaps = [];
    for (const st of PL.STREETS) {
        if (st.axis === "ns" || Math.abs(st.ux) < 0.2) continue;
        const a = (x - st.px) / st.ux;
        if (a < st.a0 - 0.1 || a > st.a1 + 0.1) continue;
        // (a diagonal street's edges climb across the berm's width: open the gap wide enough at both sides of it)
        const zc = st.pz + st.uz * a, half = (st.walk + 0.7) / Math.abs(st.rz) + hb * Math.abs(st.uz / st.ux);
        gaps.push({ st, a, zc, z0: zc - half, z1: zc + half });
    }
    gaps.sort((p, q) => p.zc - q.zc);
    T.rail = { gaps, x, top, stations: [] };
    const box = (w, h, d, cx, cy, cz, color, look = "solid") => {
        const g = new THREE.BoxGeometry(w, h, d); g.translate(cx, cy, cz); addColored(merge, g, color, cx, cz, look);
    };
    // the berm between the gaps, in short pieces (each its own cluster, so culling works)
    let zPrev = RL.z0;
    for (const g of [...gaps, { z0: RL.z1, z1: RL.z1 }]) {
        yield "rail";
        for (let za = zPrev; za < g.z0 - 0.1; za += PIECE) {
            const zb = Math.min(g.z0, za + PIECE);
            addColored(merge, bermGeo(x, za, zb, hb, hd, top), "#6F8F45", x, (za + zb) / 2);
            box(RL.deck, 0.12, zb - za, x, top + 0.06, (za + zb) / 2, "#7D776E");
            for (let z = za; z < zb; z += 2.2) { col(x - hb + 0.6, z, 1.0, "wall"); col(x + hb - 0.6, z, 1.0, "wall"); }
        }
        zPrev = g.z1;
    }
    for (const g of gaps) {
        yield "rail";
        // concrete abutments where the berm stops, a girder bridge between them
        for (const zz of [g.z0 - 0.5, g.z1 + 0.5]) {
            box(RL.base, top, 1.0, x, top / 2, zz, "#9E9A90");
            for (let xx = x - hb + 0.8; xx <= x + hb - 0.8; xx += 1.6) col(xx, zz, 0.85, "wall");
        }
        const len = g.z1 - g.z0 + 2;
        for (const gx of [-hd + 0.35, -hd / 3, hd / 3, hd - 0.35]) box(0.45, 1.5, len, x + gx, top - 0.8, g.zc, "#2F4F3E");
        box(RL.deck, 0.35, len, x, top - 0.12, g.zc, "#3A4A40");
        for (const s of [-1, 1]) box(0.3, 1.0, len, x + s * (hd - 0.1), top + 0.5, g.zc, "#2F4F3E");     // the parapets
        // LOW CLEARANCE on both faces of the bridge (the street comes at it along x)
        if (def.lines.SIGNS.lowClearance) for (const s of [-1, 1]) {
            sign({ lines: def.lines.SIGNS.lowClearance, bg: "#F9C623", fg: ["#111111", "#5D4037"], w: 720, h: 150 }, x + s * (hd + 0.02), top - 0.8, g.zc, s > 0 ? Math.PI / 2 : -Math.PI / 2, 4.4, 0.9);
        }
    }
    // tracks + tie beds + the fences along the top, in pieces
    for (let za = RL.z0; za < RL.z1; za += PIECE) {
        yield "rail";
        const zb = Math.min(RL.z1, za + PIECE), zm = (za + zb) / 2, L = zb - za;
        for (const t of RL.tracks) {
            box(2.4, 0.08, L, x + t, top + 0.16, zm, "#5A4A3C", "flat");
            for (const r of [-0.72, 0.72]) box(0.09, 0.14, L, x + t + r, top + 0.27, zm, "#8D8D8D", "flat");
        }
        for (const s of [-1, 1]) {
            box(0.05, 1.7, L, x + s * (hd - 0.15), top + 0.95, zm, "#8E9AA3", "flat");
            for (let z = za; z < zb; z += 4) box(0.08, 1.9, 0.08, x + s * (hd - 0.15), top + 0.95, z, "#6B7780", "flat");
        }
    }
    // stations: platforms + canopies on top, a brick station house under the bridge, green globes, the B/Q bullets
    const bullets = atlas.sign({ key: "BQ", w: 512, h: 256, draw: (g, w, h) => {
        for (const [cx, col2, ch] of [[w * 0.3, "#FF6319", "B"], [w * 0.7, "#FCCC0A", "Q"]]) {
            g.fillStyle = col2; g.beginPath(); g.arc(cx, h / 2, h * 0.42, 0, Math.PI * 2); g.fill();
            g.fillStyle = ch === "Q" ? "#111111" : "#FFFFFF"; g.font = `800 ${h * 0.5}px Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, cx, h / 2 + 4);
        }
    } });
    for (const sd of RL.stations || []) {
        yield "rail";
        const g = gaps.find(q => q.st.name === sd.street);
        if (!g) continue;
        place("town_mw_station", x, g.zc, 0);
        const nameSpec = { lines: [sd.name], bg: "#111111", fg: "#FFFFFF", w: 768, h: 110, radius: 4 };
        for (const s of [-1, 1]) for (const dz of [-14, 14]) sign(nameSpec, x + s * 6.35, top + 3.1, g.zc + dz, s > 0 ? -Math.PI / 2 : Math.PI / 2, 4.6, 0.66);
        if (def.lines.SIGNS.bqMaybe) sign({ lines: def.lines.SIGNS.bqMaybe, bg: "#1B1B1B", fg: ["#FFB300", "#FF7043"], w: 640, h: 150 }, x + 6.35, top + 3.9, g.zc, -Math.PI / 2, 3.0, 0.7, true);
        // the station house: in the abutment on one side of the street
        const hz = sd.house > 0 ? g.z1 - 0.4 : g.z0 + 0.4, face = sd.house > 0 ? Math.PI : 0, fz = Math.cos(face);     // it faces the street
        box(12, 3.8, 0.8, x, 1.9, hz, "#8E3F33");
        box(12.6, 0.4, 1.2, x, 3.9, hz, "#D7CFC2");
        for (const dx of [-3, 3]) box(2.2, 2.4, 0.2, x + dx, 1.2, hz + fz * 0.42, "#1E2A2E");
        for (let xx = x - 5.6; xx <= x + 5.6; xx += 1.4) col(xx, hz, 0.6, "wall");
        const sz = hz + fz * 0.46;
        sign({ lines: [sd.name, sd.express ? "B · Q (B: weekdays)" : "Q only (the B waves)"], bg: "#111111", fg: ["#FFFFFF", "#BDBDBD"], w: 768, h: 200 }, x, 3.15, sz, face, 4.4, 1.15);
        atlas.quad(bullets, x + 4.6, 3.15, sz, face, 1.6, 0.8);
        for (const dx of [-5.6, 5.6]) {      // the green globes: subway this way
            const p = new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6); p.translate(x + dx, 1.3, sz + fz * 0.4); addColored(merge, p, "#2E3B33", x + dx, sz, "flat");
            const gl = new THREE.SphereGeometry(0.26, 10, 8); gl.translate(x + dx, 2.75, sz + fz * 0.4); addColored(merge, gl, "#43A047", x + dx, sz, "lit");
        }
        const spot = { x: x + 4.2, z: sz + fz * 2.4, rot: face, ux: fz, uz: 0, nx: 0, nz: fz };
        T.rail.stations.push({ name: sd.name, zc: g.zc, express: !!sd.express, spot });
        if (!T.spots.station) T.spots.station = spot;
    }
    // under one bridge: the pigeons' office
    const pg = gaps.find(q => q.st.name === RL.pigeons) || gaps[Math.floor(gaps.length / 2)];
    if (pg) {
        const zs = pg.zc + (pg.st.walk - 1.5) / Math.abs(pg.st.rz);
        T.spots.pigeons = { x, z: zs, z0: zs - 0.8, z1: zs + 0.8, x0: x };
        T.spots.underpass = { x, z: pg.zc };
    }
    // the trains: each one merged group (a few draw calls), moved every frame
    if (models.town_mw_train) for (const tc of RL.trains || []) {
        // (the B is BUILT every day and runs only on a weekday — railAt asks each time: a town built offline on the device's
        //  date then shared on New York's would otherwise disagree with a friend's about whether it runs)
        const half = tc.cars * CAR_LEN / 2, first = tc.twin && T.trains.find(o => o.cfg.line === tc.line && !o.cfg.twin && o.cfg.cars === tc.cars), grp = first ? first.obj.clone() : new THREE.Group();          // (a twin: the same geometry again, nothing new in memory)
        if (!first) {
        const m = new Merger(1e6);
        for (let k = 0; k < tc.cars; k++) m.add(models.town_mw_train, new THREE.Matrix4().makeTranslation(0, 0, (k - (tc.cars - 1) / 2) * CAR_LEN), { Bullet: tc.color });
        grp.name = "Train:" + tc.line;
        for (const mesh of m.build(B.mats)) { mesh.matrixAutoUpdate = false; grp.add(mesh); own.push(mesh.geometry); }
        // the route bullet on both ends
        const tex = bulletTex(tc.line, tc.color);
        const bm = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
        own.push(tex, bm);
        for (const s of [-1, 1]) {
            const q = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), bm);
            q.position.set(0, 3.0, s * (half + 0.06)); q.rotation.y = s > 0 ? 0 : Math.PI;
            grp.add(q); own.push(q.geometry);
        }
        }
        grp.position.set(x + tc.track, top + 0.3, 0);
        root.add(grp);
        const stops = (T.rail.stations || []).filter(s => tc.local || s.express).map(s => s.zc);
        const z0 = RL.z0 - half - 30, z1 = RL.z1 + half + 30;
        T.trains.push({ obj: grp, cfg: tc, half, z: tc.dir > 0 ? z0 : z1, z0, z1, v: tc.local ? 13 : 19, vmax: tc.local ? 14 : 21,
            state: "wait", t: tc.local ? 3 : 14, stops, nextStop: null, seen: false });
        grp.visible = false;
    }
}
// ── 🚋 A LIGHT RAIL AT STREET LEVEL (def.rail.level "street" — ci/jerusalem: the tram down the middle of Yaffo St) ──
// The same timetable engine as the B/Q (railProfile / railAt / railEta, the stations' boards + ✋ RIDE in useit/station.js);
// none of the berm: two tracks set in the paving, an island platform + shelter at each stop (`stations: [{ z, name, sub }]`),
// a code-built two-car tram (two draw calls each). The west end runs on past the town's edge (out of sight); the east end
// is a TERMINUS: the eastbound tram's run ends at the last stop and the westbound one starts there, their timetables paired
// so one leaves as the other stops (each on its own track: the turn-back is the one place a tram pops in).
function* buildTramway(B) {
    const { def, T, merge, sign, addColored, own, root } = B;
    const RL = def.rail, x = RL.x;
    const box = (w, h, d, cx, cy, cz, color, look = "flat") => { const g = new THREE.BoxGeometry(w, h, d); g.translate(cx, cy, cz); addColored(merge, g, color, cx, cz, look); };
    const zEnd = RL.z1, zW = RL.zWest != null ? RL.zWest : RL.z0;
    T.rail = { gaps: [], x, top: 0, stations: [], street: true };
    // the tracks: a smooth concrete bed + two steel rails each, in pieces (culling)
    for (let za = zW; za < zEnd + 6; za += PIECE) {
        yield "tram";
        const zb = Math.min(zEnd + 6, za + PIECE), zm = (za + zb) / 2, L = zb - za;
        for (const t of RL.tracks) {
            box(2.0, 0.02, L, x + t, 0.046, zm, RL.bed || "#A39C90");
            for (const r of [-0.72, 0.72]) box(0.1, 0.03, L, x + t + r, 0.06, zm, "#6E6E6E");
        }
    }
    // (the buffer stops at the terminus — ci/jlm3: past where the tram's NOSE stops, not 6 m on from its middle: the tram
    //  drove through them)
    const bufZ = zEnd + (RL.bufferAt || 19);
    for (const t of RL.tracks) { box(2.2, 0.5, 0.5, x + t, 0.25, bufZ, "#C62828"); for (const e of [-0.9, 0.9]) box(0.12, 0.9, 0.12, x + t + e, 0.45, bufZ + 0.3, "#37474F"); }
    T.rail.bufZ = bufZ;
    // 🛤️ the trackway's right of way (ci/jlm3, RL.trackway): the tracks run in a band of darker basalt between two white lines
    //  and a row of low bollards each side (gaps at the stops + the crossings) — what's on it is the tram's
    const TW = RL.trackway;
    if (TW) {
        const half = TW.half || 4.4, gapsZ = (RL.stations || []).map(s => [s.z - 16, s.z + 16]).concat((TW.cross || []).map(c => (Array.isArray(c) ? [c[0] - c[1], c[0] + c[1]] : [c - 5, c + 5])));
        const open = z => gapsZ.some(([a, b]) => z > a && z < b);
        for (let za = zW; za < bufZ + 2; za += PIECE) {
            yield "tram";
            const zb = Math.min(bufZ + 2, za + PIECE), zm = (za + zb) / 2, L = zb - za;
            box(half * 2, 0.012, L, x, 0.038, zm, TW.color || "#8E8679");
            for (const s of [-1, 1]) box(0.14, 0.014, L, x + s * half, 0.041, zm, "#F3EEE4");
            for (let z = za + 2; z < zb; z += TW.every || 7) if (!open(z) && z > (TW.from != null ? TW.from : -1e9)) for (const s of [-1, 1]) {
                const g = new THREE.CylinderGeometry(0.11, 0.13, 0.85, 8); g.translate(x + s * (half + 0.25), 0.43, z); addColored(merge, g, "#5B5F63", x, z, "flat");
                const c = new THREE.SphereGeometry(0.12, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2); c.translate(x + s * (half + 0.25), 0.85, z); addColored(merge, c, "#D9D3C7", x, z, "flat");
                if (B.col) B.col(x + s * (half + 0.25), z, 0.16, "bollard");
            }
        }
    }
    // the stops: an island platform between the tracks, a shelter with the stop's name (Hebrew over English) both ways
    const pw = RL.platform || 2.4, PL2 = 30;
    for (const sd of RL.stations || []) {
        yield "tram";
        const zc = sd.z;
        box(pw, 0.14, PL2, x, 0.07, zc, "#D9CFBC", "solid");
        for (const s of [-1, 1]) box(0.12, 0.16, PL2, x + s * (pw / 2 - 0.06), 0.08, zc, "#F2C230");      // the yellow edge
        // the shelter: two posts, a roof, a glass-ish back panel
        for (const dz of [-3.2, 3.2]) box(0.12, 2.6, 0.12, x, 1.37, zc + dz, "#37474F");
        box(1.9, 0.12, 7.6, x, 2.72, zc, "#455A64", "solid");
        box(0.06, 1.7, 6.2, x - 0.1, 1.25, zc, "#BFDCE8", "glass");      // (ci/jlm3: glass — she stood behind an opaque panel and vanished)
        const nameSpec = { lines: [sd.he || sd.name, sd.name], bg: RL.signBg || "#F5F1E6", fg: RL.signFg || ["#1F2D63", "#1F2D63"], border: RL.signBorder, w: 640, h: 220, radius: 12 };
        for (const s of [-1, 1]) sign(nameSpec, x + s * 0.08, 2.35, zc + 1.4, s > 0 ? Math.PI / 2 : -Math.PI / 2, 2.4, 0.82);
        // (ci/jerusalem2: a name totem at each end of the platform, read from along the street — the tram stop's shot frames it)
        const totems = [];
        for (const e of [-1, 1]) {
            const tz = zc + e * (PL2 / 2 - 0.6);
            box(0.14, 3.2, 0.14, x, 1.6, tz, "#37474F");
            box(2.3, 0.95, 0.08, x, 2.75, tz, "#37474F", "solid");
            sign(nameSpec, x, 2.75, tz + e * 0.05, e > 0 ? 0 : Math.PI, 2.2, 0.76);
            totems.push({ x, y: 2.75, z: tz, e });
        }
        // (useit/station.js: the departures board on the shelter's back panel, a bench under it, ✋ RIDE at the platform's middle)
        const spot = { x: x + pw / 2 + 0.2, z: zc - 0.5, rot: Math.PI / 2, ux: 0, uz: 1, nx: 1, nz: 0 };
        T.rail.stations.push({ name: sd.name, he: sd.he, zc, express: true, spot, totems, pw,
            board: { x: x + 0.0, z: zc + 1.4, y: 1.55, rot: Math.PI / 2 }, bench: { x: x + 0.45, z: zc - 2.2, rot: Math.PI / 2 } });
        if (!T.spots.station) T.spots.station = spot;
    }
    // the trams: code-built (white body, dark glass band, a coloured stripe, a pantograph), one merged group each
    const trams = [];
    for (const tc of RL.trains || []) {
        const { grp, half } = tramGroup(tc, own, RL);
        grp.position.set(x + tc.track, 0, 0);
        root.add(grp);
        const stopsZ = T.rail.stations.map(s => s.zc);
        const tr = { obj: grp, cfg: tc, half, z: 0, z0: zW - half - 30, z1: zEnd + 0.3, v: 12, vmax: tc.vmax || 12, state: "wait", t: 3, stops: stopsZ, nextStop: null, seen: false,
            dwell: RL.dwell || null, doors: grp.userData.doors || null, street: true };
        tr.z = tc.dir > 0 ? tr.z0 : tr.z1;
        T.trains.push(tr); trams.push(tr);
        grp.visible = false;
    }
    // pair the timetables: one period for both; the westbound starts as the eastbound ends at the terminus
    const east = trams.find(t => t.cfg.dir > 0), west = trams.find(t => t.cfg.dir < 0);
    if (east && west) {
        const pe = railProfile(east), pw2 = railProfile(west), P = Math.max(pe.dur, pw2.dur) + (RL.wait || 24);
        pe.P = pw2.P = P;
        pw2.off = ((pe.off % P) - pe.dur + P * 2) % P;
        pe.off = pe.off % P;
        east.prof = pe; west.prof = pw2;
    }
}
/** 🪟 Big dark windows with the sky in them (ci/glowup6): beside the lens a tram's plain dark band was a black hole across half the picture. The street and the sky as
 *  the kerb cars' glass has them (carshape.js › CAR_U, by the hour), more of it the flatter she looks along it, and people's heads behind it, a hint. */
function skyGlass(m) {
    m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, { uSkyHi: CAR_U.uSkyHi, uSkyLo: CAR_U.uSkyLo, uGround: CAR_U.uGround, uLamp: CAR_U.uLamp });
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vGl;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvGl = position;");
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vGl; uniform vec3 uSkyHi, uSkyLo, uGround; uniform float uLamp;").replace("#include <opaque_fragment>", `{
        vec3 V = normalize(vViewPosition), Rw = inverseTransformDirection(reflect(-V, normal), viewMatrix);
        vec3 sky = Rw.y > 0.0 ? mix(uSkyLo, uSkyHi, smoothstep(0.0, 0.75, Rw.y)) : mix(uSkyLo * 0.55, uGround, smoothstep(0.0, 0.3, -Rw.y));
        float fr = 0.16 + 0.5 * pow(1.0 - clamp(dot(normal, V), 0.0, 1.0), 3.0);
        float seat = smoothstep(0.32, 0.26, length(vec2(mod(vGl.z, 1.1) - 0.55, (vGl.y - 1.72) * 0.8))) + step(vGl.y, 1.5) * step(abs(mod(vGl.z, 1.1) - 0.55), 0.36);
        outgoingLight += sky * fr * (1.0 - 0.45 * min(1.0, seat));
        outgoingLight += vec3(1.0, 0.8, 0.5) * 0.5 * clamp((uLamp - 0.24) * 2.1, 0.0, 1.0) * mix(0.75, 1.0, smoothstep(1.3, 2.7, vGl.y)) * (1.0 - 0.82 * min(1.0, seat));          // (at night the lights are on inside, whoever sits there is dark against them)
    }
    #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => "tramGlass2"; return m;
}
/** A long, low, silver-white tram (local: +z forward, centred) — ci/jerusalem2: big dark windows, a rounded nose at
 *  each end, the doors, a pantograph; merged with vertex colours into TWO draws (body + glass). → { grp, half } */
function tramGroup(tc, own, RL = {}) {
    const cars = tc.cars || 2, CL = tc.carLen || 15, W = 2.65, gap = 0.5, NOSE = 1.5, body = tc.body || "#E4E7EA";
    const len = cars * CL + (cars - 1) * gap, half = len / 2 + NOSE * 0.7;
    const parts = [], glass = [], shut = [], open = [];
    // (ci/jlm3: the doors on the PLATFORM side — the island is between the tracks — are their own two meshes, shut / open,
    //  one shown at a time: open while it stands at a stop, so she can see she can get on)
    const ps = (tc.track || 0) < 0 ? 1 : -1;
    const doorZ = [];
    const add = (list, g, color) => { if (g.index) g = g.toNonIndexed(); g.deleteAttribute("uv"); const c = new THREE.Color(color); const n = g.attributes.position.count, cols = new Float32Array(n * 3); for (let i = 0; i < n; i++) { cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; } g.setAttribute("color", new THREE.BufferAttribute(cols, 3)); list.push(g); };
    const bx = (list, w, h, d, cx, cy, cz, color, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); g.translate(cx, cy, cz); add(list, g, color); };
    // (a rounded end: half a squashed cylinder facing s = ±1, between y0 and y1)
    const nose = (list, r, y0, y1, zz, s, color, squash = NOSE / (W / 2)) => {
        const g = new THREE.CylinderGeometry(r, r, y1 - y0, 14, 1, false, -Math.PI / 2, Math.PI);
        g.scale(1, 1, squash); if (s < 0) g.rotateY(Math.PI); g.translate(0, (y0 + y1) / 2, zz); add(list, g, color);
    };
    const Y0 = 0.22, YW0 = 1.2, YW1 = 2.75, YT = 3.15, YN = 1.5;      // (YN: the windscreen's foot — the nose is white below it)           // (floor · the window band · the roof: a LOW tram)
    for (let k = 0; k < cars; k++) {
        const zc = -len / 2 + CL / 2 + k * (CL + gap), first = k === 0, last = k === cars - 1;
        bx(parts, W - 0.1, Y0 + 0.1, CL - 0.4, 0, (Y0 + 0.1) / 2, zc, "#4A5258");               // the skirt (shadow under it)
        bx(parts, W, YW0 - Y0, CL, 0, (Y0 + YW0) / 2, zc, body);                                 // below the windows
        bx(glass, W + 0.02, YW1 - YW0, CL - 0.3, 0, (YW0 + YW1) / 2, zc, "#151D24");              // the big dark windows
        bx(parts, W, YT - YW1, CL, 0, (YW1 + YT) / 2, zc, body);                                 // above them
        bx(parts, W - 0.5, 0.18, CL - 1.2, 0, YT + 0.09, zc, "#C9CED2");                         // the roof fairing
        bx(parts, W + 0.03, 0.07, CL, 0, 0.95, zc, tc.color || "#B71C1C");                        // a thin stripe
        // the doors, both sides: pale panels with a window each (they cut the dark band like the real ones)
        for (const sx of [-1, 1]) for (const dz of [-CL * 0.3, CL * 0.3]) {
            const P0 = sx === ps ? shut : parts, G0 = sx === ps ? shut : glass;
            bx(P0, 0.05, YW1 - Y0 - 0.1, 1.4, sx * (W / 2 + 0.015), (Y0 + YW1) / 2, zc + dz, "#AEB6BC");
            bx(G0, 0.06, 1.2, 0.5, sx * (W / 2 + 0.03), 1.95, zc + dz - 0.33, "#1D262E"); bx(G0, 0.06, 1.2, 0.5, sx * (W / 2 + 0.03), 1.95, zc + dz + 0.33, "#1D262E");
            if (sx === ps) {
                doorZ.push(zc + dz);
                // open: the lit doorway (a warm floor + the inside wall) and the two leaves slid aside along the body
                bx(open, 0.04, YW1 - Y0 - 0.1, 1.36, sx * (W / 2 - 0.12), (Y0 + YW1) / 2, zc + dz, "#F4E7C6");
                bx(open, 0.5, 0.04, 1.36, sx * (W / 2 - 0.3), Y0 + 0.08, zc + dz, "#9EA4A8");
                bx(open, 0.06, 0.08, 1.5, sx * (W / 2 + 0.02), YW1 - 0.02, zc + dz, "#37474F");
                for (const e of [-1, 1]) {
                    bx(open, 0.05, YW1 - Y0 - 0.1, 0.62, sx * (W / 2 + 0.06), (Y0 + YW1) / 2, zc + dz + e * 1.0, "#AEB6BC");
                    bx(open, 0.06, 1.2, 0.4, sx * (W / 2 + 0.09), 1.95, zc + dz + e * 1.0, "#1D262E");
                }
            }
        }
        for (const s of [first ? -1 : 0, last ? 1 : 0]) if (s) {
            const zz = zc + s * CL / 2;
            nose(parts, W / 2, Y0, YN, zz, s, body);                                            // the rounded nose
            nose(glass, W / 2 - 0.04, YN, YW1 - 0.05, zz, s, "#22313C", (NOSE - 0.05) / (W / 2));   // its wrap-round windscreen
            bx(parts, 0.12, YW1 - YN, 0.1, 0, (YN + YW1) / 2, zz + s * (NOSE - 0.04), body);       // (its centre pillar)
            nose(parts, W / 2, YW1 - 0.05, YT, zz, s, body, (NOSE - 0.25) / (W / 2));
            nose(parts, W / 2 - 0.35, 0.02, Y0 + 0.02, zz, s, "#4A5258", (NOSE - 0.3) / (W / 2));
            bx(glass, 1.5, 0.22, 0.05, 0, YW1 + 0.15, zz + s * (NOSE - 0.32), "#FFB300");           // the destination display
            for (const lx of [-0.8, 0.8]) bx(parts, 0.34, 0.12, 0.05, lx, 0.85, zz + s * (NOSE - 0.12) - s * Math.abs(lx) * 0.35, "#FFF6D5");    // the lamps
        }
        if (k < cars - 1) bx(parts, W - 0.35, YT - Y0 - 0.3, gap + 0.2, 0, (Y0 + YT) / 2, zc + CL / 2 + gap / 2, "#3E4A52");     // the bellows
    }
    // the pantograph on the first car: a folded diamond + its pan
    const pz = -len / 2 + CL * 0.4;
    bx(parts, 0.6, 0.16, 0.6, 0, YT + 0.26, pz, "#5A6268");
    bx(parts, 0.06, 0.06, 1.3, 0, YT + 0.62, pz - 0.3, "#3C3C3C", 0.75); bx(parts, 0.06, 0.06, 1.3, 0, YT + 0.62, pz + 0.3, "#3C3C3C", -0.75);
    bx(parts, 1.5, 0.06, 0.14, 0, YT + 1.0, pz, "#3C3C3C");
    const grp = new THREE.Group();
    grp.name = "Tram:" + (tc.line || "L1");
    const mk = (list, mat) => { const g = mergeGeometries(list, false); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.matrixAutoUpdate = false; grp.add(m); own.push(g, mat); for (const x of list) x.dispose(); };
    // (a little lift of its own: silver-white stays silver-white on the shady side of the street)
    mk(parts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.05, emissive: new THREE.Color("#2B2E31") }));
    mk(glass, skyGlass(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.1, metalness: 0.3 })));
    grp.children[grp.children.length - 1].onBeforeRender = skyUniforms;      // (this hour's sky: a town without kerb cars keeps yesterday's)
    const dm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.05, emissive: new THREE.Color("#2B2E31") });
    mk(shut, dm); mk(open, dm);
    const [mShut, mOpen] = grp.children.slice(-2);
    mShut.name = "TramDoorsShut"; mOpen.name = "TramDoorsOpen"; mOpen.visible = false;
    grp.userData.doors = { shut: mShut, open: mOpen, side: ps, z: doorZ, w: W, set(o) { mOpen.visible = !!o; mShut.visible = !o; } };
    return { grp, half };
}

// (🌍 online: New York's weekday from the world clock — two players on the platform agree whether the B runs)
export const weekday = () => { const d = (shared() && ctx.worldDate ? ctx.worldDate() : new Date()).getDay(); return d >= 1 && d <= 5; };

function bermGeo(x, za, zb, hb, hd, h) {
    // the two grassy slopes (the top is a ballast slab, the ends are abutments or open)
    const P = [], N = [];
    const quad = (a, b, c, d, n) => { P.push(...a, ...c, ...b, ...a, ...d, ...c); for (let i = 0; i < 6; i++) N.push(...n); };
    const sl = Math.hypot(hb - hd, h);
    quad([x - hb, 0, za], [x - hd, h, za], [x - hd, h, zb], [x - hb, 0, zb], [-h / sl, (hb - hd) / sl, 0]);
    quad([x + hb, 0, zb], [x + hd, h, zb], [x + hd, h, za], [x + hb, 0, za], [h / sl, (hb - hd) / sl, 0]);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
    return g;
}
function bulletTex(letter, color) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    g.fillStyle = color; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill();
    g.fillStyle = letter === "Q" ? "#111111" : "#FFFFFF"; g.font = "800 80px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(letter, 64, 70);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

// 🌍 ONLINE: A TIMETABLE ON THE WORLD CLOCK (ci/sharedtowns). Each train's run (the same braking for each station, a
// fixed 7.5 s dwell) is worked out once as a profile; a run starts every `P` s (the run + a 31 s wait — the average of
// the old 18–44 s), each train on its own seeded beat — so the Q pulls into Avenue J at the same moment on every screen.
const DT = 0.1, WAIT = 31, DWELL = 7.5;
/** A train's run profile: z / v / dwelling every DT s from leaving its end of the line until past the other. Pure. */
export function railProfile(tr) {
    const dir = tr.cfg.dir, zs = [], vs = [], st = [];
    let z = dir > 0 ? tr.z0 : tr.z1, v = tr.vmax, dwell = 0;
    const DW = tr.dwell || DWELL;      // (a street tram's own dwell — ci/jlm3: Jerusalem's stands 14 s, doors open, so she can get on)
    const served = new Set(), h = 0.025;
    for (let t = 0, k = 0; t < 900; t += h, k++) {
        if (k % 4 === 0) { zs.push(z); vs.push(v); st.push(dwell > 0 ? 1 : 0); }
        if (dwell > 0) { dwell -= h; continue; }
        let next = null, gap = 1e9;
        for (const s of tr.stops) { const g = (s - z) * dir; if (g > -0.5 && g < gap && !served.has(s)) { gap = g; next = s; } }
        let want = tr.vmax;
        if (next != null) want = Math.min(want, Math.sqrt(2 * 1.4 * Math.max(0, gap)) + 0.4);
        v += Math.max(-3.5 * h, Math.min(1.6 * h, want - v));
        z += v * dir * h;
        if (next != null && gap < 0.6) { served.add(next); z = next; v = 0; dwell = DW; }
        if ((dir > 0 && z > tr.z1) || (dir < 0 && z < tr.z0)) break;
    }
    const dur = zs.length * DT, P = dur + WAIT;
    return { zs, vs, st, dur, P, off: h01(tr.cfg.beat ? tr.cfg.beat[0] : `rail:${tr.cfg.line}:${tr.cfg.dir}:${tr.cfg.track}`) * P + (tr.cfg.beat ? tr.cfg.beat[1] * P : 0) + (tr.cfg.twin ? P / 2 : 0) };
}
/** Which departure train tr is on at time t: a number no other train that way has (friends who get on the same one share its car). */
export function railRun(tr, t) { const R = tr.prof || (tr.prof = railProfile(tr)); return Math.floor((t + R.off) / R.P) * 2 + (tr.cfg.twin ? 1 : 0); }
/** The train of `trs` that way that stands at local z zc now, or gets there first → it | null. */
export function railNext(trs, dir, zc, t) { let best = null, e0 = Infinity; for (const tr of trs) if (tr.cfg.local && tr.cfg.dir === dir) { const e = railEta(tr, zc, t); if (!best || e < e0) { best = tr; e0 = e; } } return best; }
/** 🌍 Where train tr is at world time t (s): { on (running), z, v, dwell } — the same on every screen. */
/** Jerusalem's tram keeps Shabbos and Yom Tov by Israel's clock (`rests` in the town's data): "Listen. No tram.", she says there, and one drove past. */
export const rests = tr => { try { return !!(tr.cfg && tr.cfg.rests && ctx.il && ctx.il.shabbosIL()); } catch (e) { return false; } };
export function railAt(tr, t, o = {}) {
    if (tr.cfg && ((tr.cfg.weekdays && !weekday()) || rests(tr))) { o.on = false; return o; }       // (the B: weekdays only)
    const R = tr.prof || (tr.prof = railProfile(tr)), ph = ((t + R.off) % R.P + R.P) % R.P;
    o.on = ph < R.dur;
    if (!o.on) return o;
    const f = ph / DT, i = Math.min(R.zs.length - 1, Math.floor(f)), j = Math.min(R.zs.length - 1, i + 1), u = f - i;
    o.z = R.zs[i] + (R.zs[j] - R.zs[i]) * u; o.v = R.vs[i] + (R.vs[j] - R.vs[i]) * u; o.dwell = R.st[i] === 1;
    return o;
}
const _ra = {};
/** The clock the trains run on (s): the world clock online, the device's clock otherwise. */
let OFFLINE_SKIP = 0;
/** ❄️ (ci/il-street) RAIL.hold: a moment on this clock at which every tram of the town stands still (one centimeter of snow) — null = they run. */
export const RAIL = { hold: null };
export const railNow = () => (RAIL.hold != null ? RAIL.hold : shared() ? clock() : Date.now() / 1000 + OFFLINE_SKIP);
/** Tests: move the OFFLINE timetable on by `sec` (the world clock online is nobody's to move). */
export function railSkip(sec) { OFFLINE_SKIP += +sec || 0; return OFFLINE_SKIP; }
/** Seconds until train tr next stands at the station at local z (0 while it's there), at time t. */
export function railEta(tr, zc, t) {
    const R = tr.prof || (tr.prof = railProfile(tr));
    let i0 = -1;
    for (let i = 0; i < R.zs.length; i++) if (R.st[i] === 1 && Math.abs(R.zs[i] - zc) < 0.8) { i0 = i; break; }
    if (i0 < 0) return Infinity;
    let i1 = i0; while (i1 + 1 < R.zs.length && R.st[i1 + 1] === 1) i1++;
    const ph = ((t + R.off) % R.P + R.P) % R.P, a = i0 * DT, b = (i1 + 1) * DT;
    if (ph >= a && ph < b) return 0;
    return ((a - ph) % R.P + R.P) % R.P;
}

/** Per frame: run the trains. listen(x, z) → the camera / Lulu (world); hooks: { onPass(train), onStop(train, station) }. */
export function tickRail(T, dt, cam, hooks = {}) {
    if (!T.trains.length) return;
    const cl = toLocal(cam.x, cam.z, {}), _w = {};
    // (🚇 the timetable runs everywhere — online the world clock, offline the device's own: features/useit's station boards
    //  and the ride to the next station read the same clock through railNow(); the old free-running branch below is unused)
    const sh = true, now = railNow();
    let loud = 0;
    for (const tr of T.trains) {
        const dir = tr.cfg.dir;
        if (sh) {
            // 🌍 on the timetable: the state follows the clock (the station chimes fire on the way in / out, as before)
            const r = railAt(tr, now, _ra);
            if (!r.on) { if (tr.state !== "wait") { tr.state = "wait"; tr.t = 1; tr.obj.visible = false; if (tr.doors) tr.doors.set(false); } continue; }
            if (tr.state === "wait") { tr.state = "run"; tr.served = new Set(); tr.obj.visible = true; }
            if (r.dwell && tr.state !== "dwell") { tr.state = "dwell"; tr.served.add(r.z); if (tr.doors) tr.doors.set(true); if (hooks.onStop) hooks.onStop(tr, r.z); }
            else if (!r.dwell && tr.state === "dwell") { tr.state = "run"; if (tr.doors) tr.doors.set(false); if (hooks.onDepart) hooks.onDepart(tr); }
            tr.z = r.z; tr.v = r.v;
        } else if (tr.state === "wait") {
            tr.t -= dt;
            if (tr.t <= 0) { tr.state = "run"; tr.z = dir > 0 ? tr.z0 : tr.z1; tr.v = tr.vmax; tr.obj.visible = true; tr.served = new Set(); }
            else continue;
        }
        if (sh) { /* (placed from the timetable above) */ } else if (tr.state === "dwell") {
            tr.t -= dt;
            if (tr.t <= 0) { tr.state = "run"; if (hooks.onDepart) hooks.onDepart(tr); }
        } else {
            // the next stop ahead (each served once per run)
            let next = null, gap = 1e9;
            for (const z of tr.stops) { const g = (z - tr.z) * dir; if (g > -0.5 && g < gap && !tr.served.has(z)) { gap = g; next = z; } }
            let want = tr.vmax;
            if (next != null) want = Math.min(want, Math.sqrt(2 * 1.4 * Math.max(0, gap)) + 0.4);
            tr.v += Math.max(-3.5 * dt, Math.min(1.6 * dt, want - tr.v));
            tr.z += tr.v * dir * dt;
            if (next != null && gap < 0.6) {
                tr.served.add(next); tr.z = next; tr.v = 0; tr.state = "dwell"; tr.t = 6 + Math.random() * 3;
                if (hooks.onStop) hooks.onStop(tr, next);
            }
            if ((dir > 0 && tr.z > tr.z1) || (dir < 0 && tr.z < tr.z0)) { tr.state = "wait"; tr.t = 18 + Math.random() * 26; tr.obj.visible = false; continue; }
        }
        tr.obj.position.z = tr.z;
        // heard overhead: a rumble by distance to the nearest car of the train
        toWorld(tr.obj.position.x, Math.max(tr.z - tr.half, Math.min(tr.z + tr.half, cl.z)), _w);
        const dist = Math.hypot(_w.x - cam.x, _w.z - cam.z);
        tr.obj.visible = dist < 320;
        if (tr.v > 0.5) loud = Math.max(loud, Math.max(0, 1 - dist / 150) * Math.min(1, tr.v / 10));
        if (!tr.seen && dist < 60 && hooks.onPass) { tr.seen = true; hooks.onPass(tr); }
    }
    SFX.rumble(loud);
}
