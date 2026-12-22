// features/timessq/ball.js — 🎆 THE BALL on the tower, and December 31: the clock on the screens from six in the evening, the sixty seconds
// it comes down, everyone counting, midnight (confetti, fireworks, the year in lights), the day after. drop.js says what time it is — the
// same second on every screen in the world, 0 messages. It is night in the square round midnight whatever the sky says elsewhere.
//   debug: ctx.timessq.debug.ball.at(ms) pretends it is ms now (the clock runs on from there; .at(ms, true): it stands still) · .at(null) the real clock again
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { sfx } from "./sfx.js";
import { TOWER, SCREENS, onPlaza, inSquare } from "./layout.js";
import { L } from "./data.js";
import { addPiece, T, timessqOn, shut } from "./state.js";
import { stateAt, face, next } from "./drop.js";
import { words } from "./art.js";
import { CROWD } from "./crowd.js";

export const B = { off: null, hold: null, S: null, mesh: null, done: null, said: 0, sky: null, last: "", ten: 0, own: null };
export const now = () => B.hold != null ? B.hold : (ctx.worldClock ? ctx.worldClock.now() : Date.now()) + (B.off || 0);
export const state = () => stateAt(now());
const TOP = TOWER.h + 3 + TOWER.pole - 1.2, BOT = TOWER.h + 8.8, BZ = TOWER.z0 + 7, BR = 2.6;
const GIANTS = SCREENS.filter(s => s.size === "giant").map(s => s.id), BIGS = SCREENS.filter(s => s.size !== "small").map(s => s.id);

function yearPicture(year) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 176; const g = c.getContext("2d");
    words(g, String(year), 256, 92, 490, 168, "#FFF6D8", 1, "#D50032");
    // (bulbs in the numbers: holes of light on a grid)
    g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(255,170,40,.55)"; for (let y = 6; y < 176; y += 12) for (let x = 6; x < 512; x += 12) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

addPiece("ball", root => {
    const g = new THREE.Group(); g.name = "TimesSqBall"; root.add(g);
    // the ball: triangles of cut glass, each with its own light, its own beat
    const geo = new THREE.IcosahedronGeometry(BR, 3), n = geo.attributes.position.count, seed = new Float32Array(n), bary = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const t = Math.floor(i / 3); seed[i] = (Math.sin(t * 91.7) * 43758.5) % 1; bary[i * 2] = i % 3 === 0 ? 1 : 0; bary[i * 2 + 1] = i % 3 === 1 ? 1 : 0; }
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1)); geo.setAttribute("aB", new THREE.BufferAttribute(bary, 2));
    const mat = new THREE.ShaderMaterial({ name: "TimesSqBall", uniforms: { uT: { value: 0 }, uOn: { value: 0.5 }, uGo: { value: 0 } },
        vertexShader: "attribute float aSeed; attribute vec2 aB; varying float vS; varying vec3 vN; varying vec2 vB; varying float vY; void main() { vS = floor(aSeed * 997.0 + 0.5) / 997.0; vB = aB; vY = normal.y; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: `uniform float uT, uOn, uGo; varying float vS, vY; varying vec3 vN; varying vec2 vB;
void main() { float s = abs(vS); vec3 h = 0.5 + 0.5 * cos(6.2831 * (vec3(0.0, 0.33, 0.67) + s * 0.55 + vY * 0.35 - uT * (0.08 + 0.35 * uGo)));
    float tw = pow(0.5 + 0.5 * sin(uT * (2.0 + 5.0 * s) + s * 40.0), 6.0), e = min(min(vB.x, vB.y), 1.0 - vB.x - vB.y), f = 0.35 + 0.65 * max(0.0, vN.z);
    vec3 c = mix(vec3(0.28, 0.34, 0.42) * f, (h * h * 1.15 + vec3(0.25)) * f + vec3(1.6) * tw * (0.5 + uGo), uOn); c *= mix(0.55, 1.0, smoothstep(0.02, 0.09, e)); gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}` });
    const ball = new THREE.Mesh(geo, mat); ball.name = "TimesSqBall_ball"; ball.position.set(TOWER.cx, TOP, BZ); g.add(ball);
    // the year on the roof
    let year = 0; const ygeo = new THREE.PlaneGeometry(13, 4.4), ymat = new THREE.MeshBasicMaterial({ transparent: true, side: THREE.FrontSide }), ym = new THREE.Mesh(ygeo, ymat);
    ym.position.set(TOWER.cx, TOWER.h + 3.7, TOWER.z0 - 0.4); ym.rotation.y = Math.PI; ym.name = "TimesSqBall_year"; g.add(ym);
    // confetti: a cloud that falls for ever round her (moved in the shader), a layer that stays on the ground; fireworks over the tower
    const low = ((ctx.gfx && ctx.gfx.tier) || "medium") === "low", NF = low ? 480 : 1500, NG = low ? 380 : 900, conf = flakes(NF), lay = litter(NG), fw = fireworks(low ? 5 : 8);
    g.add(conf, lay, fw);
    B.done = null; B.last = "";
    return {
        tick(dt, t, her) {
            const S = B.S = state(), quiet = shut() || S.phase === "rest", since = S.since;
            if (year !== (S.phase === "party" || S.phase === "down" || S.phase === "lit" ? S.year : S.year - 1)) { year = S.phase === "party" || S.phase === "down" || S.phase === "lit" ? S.year : S.year - 1; if (ymat.map) ymat.map.dispose(); ymat.map = yearPicture(year); ymat.needsUpdate = true; }
            const fresh = S.phase === "party" || S.phase === "down" || S.phase === "lit", n = (ctx.atmos && ctx.atmos.night) || 0;
            const yl = quiet ? 0.25 : fresh ? 1 + 0.25 * Math.sin(t * 6) * (since < 600 ? 1 : 0) : 0.3 + 0.3 * n; ymat.color.setScalar(yl);
            ball.position.y = quiet ? TOP : TOP + (BOT - TOP) * S.k; ball.rotation.y = t * (S.phase === "fall" ? 0.5 : 0.12);
            mat.uniforms.uT.value = t % 600; mat.uniforms.uOn.value = quiet ? 0.12 : S.phase === "up" ? 0.35 + 0.35 * n : 1; mat.uniforms.uGo.value = S.phase === "fall" || S.phase === "party" ? 1 : 0;
            // the clock on the screens
            const X = T.X; if (X) {
                if (quiet || S.phase === "up" || S.phase === "lit" || S.phase === "down") X.count(null);
                else if (S.phase === "eve") X.count(face(S.left), S.left < 600 ? GIANTS : ["tower-1"], 2);
                else if (S.phase === "fall") X.count(face(S.left), S.left <= 10 ? BIGS : GIANTS, S.left <= 10 ? 3 : 2);
                else if (since < 90) X.count(String(S.year), BIGS, 3); else X.count(String(S.year), ["tower-1", "tower-2"], 3);
                X.flash(S.phase === "party" && since < 2.5 ? 1 - since / 2.5 : 0);
            }
            const deep = (S.phase === "party" ? 1 : S.phase === "down" ? Math.max(0, 1 - (since - 600) / 300) : 0) * (quiet ? 0 : 1);
            conf.visible = deep > 0.02; if (conf.visible) { conf.material.uniforms.uT.value = S.since % 3600; conf.material.uniforms.uK.value = Math.min(1, since / 3) * deep; const c = ctx.camera.position, o = ctx.manhattan.origin; conf.position.set(c.x - o.x, 0, c.z - o.z); conf.material.uniforms.uO.value.set(c.x - o.x, c.z - o.z); }
            lay.visible = fresh && !quiet; if (lay.visible) lay.material.opacity = S.phase === "lit" ? Math.max(0.25, 1 - since / 3600 / 18) : Math.min(1, since / 40);
            fw.visible = S.phase === "party" && since < 240 && !quiet; if (fw.visible) fw.material.uniforms.uT.value = since;
            moment(S, her, quiet, t); skyOf(S, her, quiet);
        },
        dispose() { X0(); skyOf({ phase: "up" }, null, true); if (ymat.map) ymat.map.dispose(); for (const m of [ball, ym, conf, lay, fw]) { m.geometry.dispose(); m.material.dispose(); } g.removeFromParent(); },
    };
});
const X0 = () => { if (T.X) { T.X.count(null); T.X.flash(0); } };

/** What people do with it: the crowd's arms + voices, her own line, the sounds, the one event. */
function moment(S, her, quiet, t) {
    const here = !!(her && inSquare(her.x, her.z, 4));
    CROWD.mood = quiet ? "calm" : S.phase === "fall" ? (S.left <= 10.5 ? "count" : "look") : S.phase === "party" ? (S.since < 45 ? "cheer" : "party") : S.phase === "eve" ? (S.left < 3600 ? "look" : "wait") : S.phase === "down" ? "drift" : "";
    if (quiet || !here) { B.ten = 0; return; }
    const F = ctx.foot && ctx.foot.active && ctx.foot.debug && ctx.foot.debug.F, me = F && F.lulu && F.lulu.obj, say = s => { if (me && ctx.foot.say) ctx.foot.say(me, s, 1.6); };
    if (S.phase === "fall" && S.left <= 10) {
        const n = Math.ceil(S.left); if (n !== B.ten && n >= 1) { B.ten = n; const w = L.count.crowd[10 - n]; say(w); CROWD.shout = { text: w, at: ctx.time }; sfx.count(n); }
    } else if (S.phase === "party") {
        if (B.done !== S.year) { B.done = S.year; if (S.since < 6) { say(L.midnight[S.year % L.midnight.length]); sfx.midnight(); emit("timessq:midnight", { year: S.year }); } else say(L.after[0]); }
        if (S.since < 40 && t - B.said > 7) { B.said = t; sfx.roar(0.5); }
    } else if (S.phase === "down" && B.done !== S.year) { B.done = S.year; say(L.after[1]); }
    else if (S.phase === "fall" && B.last !== "fall") { sfx.roar(0.35); }
    B.last = S.phase;
}

/** Midnight is dark: from a quarter of an hour before to a quarter after, the sky over the square is night for whoever stands in it
 *  (eased; the run's own day goes on underneath and is back when she leaves). */
function skyOf(S, her, quiet) {
    const G = ctx.G, want = !quiet && her && her.z > 190 && ((S.phase === "eve" && S.left < 900) || S.phase === "fall" || (S.since > 0 && S.since < 900));
    if (want && G && (!G.atmosClock || G.atmosClock === B.own)) {
        if (!B.own) { const A0 = ctx.atmos, from = A0 && typeof A0.clock === "number" ? A0.clock : 0.7, t0 = ctx.time; let d = 0.7 - from; if (from > 0.57 && from < 0.86) d = 0; B.own = () => { const k = Math.min(1, (ctx.time - t0) / 6), e = k * k * (3 - 2 * k); return from + d * e; }; }
        G.atmosClock = B.own;
    } else if (B.own) { if (G && G.atmosClock === B.own) delete G.atmosClock; B.own = null; }
}
on("run:end", () => { if (B.own && ctx.G && ctx.G.atmosClock === B.own) delete ctx.G.atmosClock; B.own = null; });

// ── small things, one draw each ──
const PAL = ["#FF1744", "#FFD600", "#00E5FF", "#FF80AB", "#76FF03", "#FFFFFF", "#7C4DFF"].map(c => new THREE.Color(c));
const rnd = i => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
function flakes(n) {
    const pos = [], sd = [], col = [];
    for (let i = 0; i < n; i++) { const c = PAL[i % 7]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { pos.push(a, b, 0); sd.push(rnd(i), rnd(i + 0.3), rnd(i + 0.7)); col.push(c.r, c.g, c.b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aS", new THREE.Float32BufferAttribute(sd, 3)); g.setAttribute("aC", new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: "TimesSqConfetti", side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uK: { value: 0 }, uO: { value: new THREE.Vector2() } },
        // (each flake keeps to its own column of the world: the box round her only decides which columns are drawn)
        vertexShader: `attribute vec3 aS, aC; uniform float uT, uK; uniform vec2 uO; varying vec3 vC;
void main() { vec2 w = aS.xy * 56.0; w = mod(w - uO + 28.0, 56.0) - 28.0; float v = 1.3 + aS.z * 1.4, y = mod(aS.z * 397.0 - uT * v, 24.0), a = uT * (1.5 + aS.x * 4.0) + aS.y * 40.0;
    vec3 q = position * vec3(0.1, 0.06, 0.0); float c = cos(a), s = sin(a); q = vec3(q.x * c, q.y * s, q.y * c + q.x * s); vC = aC * (0.62 + 0.38 * abs(s)); w += vec2(sin(uT * 0.9 + aS.x * 30.0), cos(uT * 0.7 + aS.y * 30.0)) * 0.7;
    if (aS.y > uK) q *= 0.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(q + vec3(w.x, y, w.y), 1.0); }`,
        fragmentShader: "varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.0);\n#include <colorspace_fragment>\n}" }));
    m.frustumCulled = false; m.name = "TimesSqBall_confetti"; m.visible = false; return m;
}
function litter(n) {
    const pos = [], col = [];
    for (let i = 0, k = 0; i < n && k < n * 6; k++) { const x = -150 + rnd(k + 0.11) * 90, z = 207 + rnd(k + 0.57) * 220; if (!inSquare(x, z, -1)) continue; i++; const a = rnd(k) * 6.28, c = PAL[i % 7], s = onPlaza(x, z) ? 0.1 : 0.115, y = 0.115 + rnd(k + 0.9) * 0.01, dx = Math.cos(a) * 0.09, dz = Math.sin(a) * 0.09; const P = [[x - dx + dz, z - dz - dx], [x + dx + dz, z + dz - dx], [x + dx - dz, z + dz + dx], [x - dx - dz, z - dz + dx]]; for (const j of [0, 2, 1, 0, 3, 2]) { pos.push(P[j][0], y + s * 0, P[j][1]); col.push(c.r * 0.8, c.g * 0.8, c.b * 0.8); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.name = "TimesSqBall_litter"; m.visible = false; m.renderOrder = 3; return m;
}
function fireworks(n) {
    const pos = [], sd = [], col = [], K = 64;
    for (let b = 0; b < n; b++) for (let i = 0; i < K; i++) { const u = rnd(b * 97 + i) * 2 - 1, a = i * 2.399, r = Math.sqrt(1 - u * u), c = PAL[(b * 3 + (i % 9 === 0 ? 1 : 0)) % 7]; pos.push(r * Math.cos(a), u, r * Math.sin(a)); sd.push(b, rnd(b * 31 + i + 0.5)); col.push(c.r, c.g, c.b); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aS", new THREE.Float32BufferAttribute(sd, 2)); g.setAttribute("aC", new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ name: "TimesSqFireworks", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 } },
        vertexShader: `attribute vec2 aS; attribute vec3 aC; uniform float uT; varying vec3 vC; float h(float n) { return fract(sin(n * 91.3) * 47453.5); }
void main() { float P = 2.6 + aS.x * 0.17, tt = uT + aS.x * 0.71, n = floor(tt / P), t = mod(tt, P), id = n * 13.0 + aS.x; vec3 o = vec3(${TOWER.cx.toFixed(1)} + (h(id) - 0.5) * 70.0, 78.0 + h(id + 0.4) * 26.0, ${(BZ + 26).toFixed(1)} + h(id + 0.7) * 14.0);
    float R = (9.0 + 7.0 * h(id + 0.2)) * (1.0 - exp(-t * 2.4)); vec3 p = o + position * R * (0.85 + 0.15 * aS.y); p.y -= t * t * 1.5; float f = clamp(1.0 - t / 2.1, 0.0, 1.0); vC = (aC + 0.25) * f * (0.7 + 0.6 * step(0.5, fract(t * 9.0 + aS.y * 7.0))); vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = (2.0 + 520.0 / -mv.z) * f; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: "varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(vC * smoothstep(0.5, 0.0, d) * 2.0, 1.0);\n#include <colorspace_fragment>\n}" }));
    m.frustumCulled = false; m.name = "TimesSqBall_fireworks"; m.visible = false; return m;
}

// ── 📱 one line on the day itself: when it drops, in her own time ──
const clock = at => new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
on("boot", () => {
    ctx.timessq.ball = { get now() { return state(); }, next: () => next(now()), clock: at => clock(at) };
    ctx.timessq.debug.ball = { B, at(ms, hold = false) { B.hold = hold ? ms : null; B.off = ms == null ? null : ms - (ctx.worldClock ? ctx.worldClock.now() : Date.now()); B.done = null; B.last = ""; return state().phase; } };
    try {
        if (ctx.phone && ctx.phone.add) ctx.phone.add({ kind: "notice", id: "timessqBall", order: 30,
            visible: () => { if (!timessqOn()) return false; const S = state(); return S.left > 0 && S.left < 14 * 3600 && !shut(); },
            row: () => { const S = state(); return { icon: "🎆", color: "#C2185B", title: `The ball drops at ${clock(S.at)}`, sub: "Times Square-ish: up Broadway, past Canal St" }; } });
    } catch (e) { console.warn("[timessq] phone", e); }
});
