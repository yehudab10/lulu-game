// features/fivemin/rows.js — THE STORY'S COINS (chapter 1.1; engine.md 3). The game's own coin, in rows somebody laid on purpose: they ring up a scale, they come to her, and a row takes the car along.
// Which ones she has is purse.js' business: a coin that can't be written down stays on the road.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { coinParts } from "../../world.js";
import { rumble } from "../../input.js";
import { COINS } from "./data.js";
import { pick, balance } from "./purse.js";

/** How near she has to come (m) · how long a coin flies to her (s) · how much of the wheel a row takes (0…1), how far ahead it looks (m) · what each one adds to her speed, up to where (m/s). */
export const FEEL = { reach: 2.5, fly: 0.34, pull: 0.62, ahead: 15, push: 0.45, top: 39 };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _to = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/** What the sparks are drawn with. */
export const glitter = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { px: { value: 1 } }, vertexShader: "attribute float k; uniform float px; varying float a; void main(){ a = k; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = px * k * 0.34 / max(0.5, -m.z); }", fragmentShader: "varying float a; void main(){ vec2 p = abs(gl_PointCoord - 0.5) * 2.0; float s = max(0.0, 1.0 - length(p)); float x = max(0.0, 1.0 - p.x * 7.0) * (1.0 - p.y) + max(0.0, 1.0 - p.y * 7.0) * (1.0 - p.x); gl_FragColor = vec4(vec3(1.0, 0.72, 0.22) * s * 1.2 + vec3(1.0, 0.9, 0.6) * x, 1.0) * min(1.0, a * 1.6); }" });
/** list: [{ id, from, n, gap, d: i => metres from the middle }], in the order of data.js › COINS[beat]. */
export function makeRows(beat, list) {
    const road = ctx.world.highway, coins = [], rows = {}; for (const r of list) { const R = rows[r.id] = { id: r.id, from: r.from, to: r.from + (r.n - 1) * r.gap, n: r.n, arch: r.arch, got: 0, missed: 0, on: false, over: false }; for (let i = 0; i < r.n; i++) { const s = r.from + i * r.gap, d = r.d(i), p = road.point(s, d, {}); coins.push({ num: coins.length, R, i, s, d, x: p.x, z: p.z, v: COINS[beat][coins.length] || 1, t: -1, wait: 0, gone: false }); } }
    if (coins.length !== COINS[beat].length) console.error("[story] coins", beat, coins.length, COINS[beat].length);
    const G = coinParts(), mesh = new THREE.InstancedMesh(G.geo, G.mat, coins.length); mesh.castShadow = true; mesh.frustumCulled = false; mesh.count = 0; ctx.scene.add(mesh);
    let arch = null, T = 0, last = null, lastT = -9; const purse = makePurse();
    // sparks: little gold stars that go with the car and fall behind it
    const SN = 120, sg = new THREE.BufferGeometry(), sp = new Float32Array(SN * 3), sv = [], sk = new Float32Array(SN); let si = 0; for (let i = 0; i < SN; i++) { sv.push([0, 0, 0, 9]); sp[i * 3 + 1] = -50; } sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sg.setAttribute("k", new THREE.BufferAttribute(sk, 1));
    const sparks = new THREE.Points(sg, glitter()); sparks.frustumCulled = false; ctx.scene.add(sparks);
    function spark(c, n, w = 1) { const car = ctx.car, vx = Math.sin(car.h) * car.speed, vz = Math.cos(car.h) * car.speed; for (let i = 0; i < n; i++) { const j = si++ % SN, a = Math.random() * 6.28, q = (1.4 + Math.random() * 2.6) * w; sp[j * 3] = c.x; sp[j * 3 + 1] = 1.15; sp[j * 3 + 2] = c.z; sv[j] = [vx * 0.82 + Math.cos(a) * q, 1.2 + Math.random() * 3.2 * w, vz * 0.82 + Math.sin(a) * q, 0, 0.45 + Math.random() * 0.5 * w]; } }
    function sparkle(dt) { for (let i = 0; i < SN; i++) { const v = sv[i]; if (v[3] >= (v[4] || 0)) { sk[i] = 0; continue; } v[3] += dt; v[1] -= 6.5 * dt; sp[i * 3] += v[0] * dt; sp[i * 3 + 1] = Math.max(0.06, sp[i * 3 + 1] + v[1] * dt); sp[i * 3 + 2] += v[2] * dt; sk[i] = Math.max(0, 1 - v[3] / v[4]); } sg.attributes.position.needsUpdate = sg.attributes.k.needsUpdate = true; sparks.material.uniforms.px.value = ctx.renderer.domElement.height / Math.tan((ctx.camera.fov || 60) * Math.PI / 360) / 2; }
    /** A coin: its place in the row is the note, a whole row has an end of its own (sound.js). */
    function ring(c) { const E = api.ears, whole = c.i === c.R.n - 1 && !c.R.missed; if (E) { E.coin(c.i, c.v); if (whole) E.row(); } rumble(0, 0.22, 36); if (whole) rumble(0.25, 0.4, 160); }
    function take(c) {
        const r = pick(beat, c.num); if (!r) { c.wait = T + 1.5; return; }      // (no room to write: it stays where it is)
        c.t = 0; c.gone = true; c.R.got++; last = c; lastT = T; ring(c); purse.show(r === "new"); const car = ctx.car; if (car.speed > 8 && car.speed < FEEL.top) car.speed = car.speed + FEEL.push;
        spark(c, c.v > 1 ? 12 : 8); if (c.i === c.R.n - 1 && !c.R.missed) { spark(c, 34, 1.7); if (c.R.arch) arch = { t: 0, n: c.R.n }; }
    }
    const api = {
        /** All of a row once more, in an arch over the car (again: only if the last one is over). */
        arch(n = 8) { if (!arch || arch.t > 2.2) arch = { t: 0, n }; },
        coins, rows, mesh, ears: null, get lastT() { return T - lastT; },
        tick(dt) {
            T += dt; const car = ctx.car, P = car.pos, s = car.s; let n = 0; _to.set(P.x, 1.35, P.z);
            for (const c of coins) {
                const R = c.R, a = c.s - s; if (!R.on && a < 60 && a > -40) R.on = true;
                if (!c.gone && T > c.wait && Math.abs(a) < 12) { const dx = c.x - P.x, dz = c.z - P.z, q = FEEL.reach; if (dx * dx + dz * dz < q * q) take(c); }
                if (!c.gone && !c.lost && a < -7) { c.lost = true; R.missed++; } if (!R.over && c.i === R.n - 1 && a < -9) R.over = true;
                if (a > 300 || a < -30 && !c.gone || c.t >= FEEL.fly) continue;
                let k = c.v > 1 ? 1.35 : 1, y = 1.05 + Math.sin(T * 2.6 + c.s) * 0.1, yaw = T * 1.9 + c.s * 0.37; _p.set(c.x, y, c.z);
                if (c.gone) { c.t += dt; const u = Math.min(1, c.t / FEEL.fly), e = u * u; _p.lerp(_to, e); _p.y += Math.sin(u * Math.PI) * 1.1; yaw += u * 14; k *= (1 + 0.35 * Math.sin(u * Math.PI)) * (1 - e * 0.85); }
                mesh.setMatrixAt(n++, _m.compose(_p, _q.setFromAxisAngle(UP, yaw), _s.setScalar(k)));
            }
            // (a whole row somebody will ask about: all of it once more, in an arch over the two of them)
            if (arch) { arch.t += dt; const u = arch.t, fx = Math.sin(car.h), fz = Math.cos(car.h); if (u > 3) arch = null; else for (let i = 0; i < arch.n && n < coins.length; i++) { const w = Math.min(1, Math.max(0, (u - i * 0.05) / 0.4)), o = Math.min(1, Math.max(0, (u - 2.2 - i * 0.04) / 0.4)), e = w * w * (3 - 2 * w) * (1 - o * o), a = Math.PI * (1 - (i + 0.5) / arch.n), x = Math.cos(a) * 2.7 * e; _p.set(P.x - fz * x, 1.35 + Math.sin(a) * 2.5 * e, P.z + fx * x); mesh.setMatrixAt(n++, _m.compose(_p, _q.setFromAxisAngle(UP, car.h + Math.sin(u * 5 + i * 0.5) * 0.7), _s.setScalar(0.15 + 0.85 * e))); } }
            mesh.count = n; mesh.instanceMatrix.needsUpdate = true; purse.tick(dt); sparkle(dt);
        },
        /** The row she's in (or right in front of) leans on the wheel: a gentle hand, less of it the more she steers herself. */
        pull(ctl) {
            const car = ctx.car; if (car.speed < 7) return 0; let b = null; for (const c of coins) { const a = c.s - car.s; if (!c.gone && a > 5 && (!b || c.s < b.s)) b = c; if (b && b.s < car.s + FEEL.ahead && c.s > b.s && c.R === b.R && c.s < car.s + FEEL.ahead + 6) b = c; }
            if (!b || b.s - car.s > 34) return 0; const inIt = last && last.R === b.R && T - lastT < 1.4, side = Math.abs(b.d - car.d); if (!inIt && side > 2.4) return 0;
            const w = FEEL.pull * (inIt ? 1 : 0.5) * (1 - Math.min(1, Math.abs(ctl.steer)) * 0.75), want = Math.atan2(b.x - car.pos.x, b.z - car.pos.z), to = Math.max(-1, Math.min(1, -wrap(want - car.h) * 3)); ctl.steer = Math.max(-1, Math.min(1, ctl.steer + to * w)); return w;
        },
        dispose() { mesh.removeFromParent(); mesh.dispose(); sparks.removeFromParent(); sg.dispose(); sparks.material.dispose(); purse.dispose(); },
    }; return api;
}
/** What she has, in the corner, only while coins come in: her own wallet and what the story adds. */
export function makePurse() {
    let el = null, n = 0, t = 0, shown = -1; const box = () => { if (el) return el; el = document.createElement("div"); el.id = "smPurse"; el.className = "pill"; el.innerHTML = '<span class="coin"></span><b></b>'; el.style.cssText = "position:fixed;left:calc(env(safe-area-inset-left,0px) + 14px);top:calc(env(safe-area-inset-top,0px) + 14px);z-index:24;opacity:0;transition:opacity .35s;pointer-events:none"; document.body.appendChild(el); n = shown = balance(); return el; };
    const put = v => { el.lastChild.textContent = Math.round(v).toLocaleString("en-US"); };
    return { show(more) { box(); if (more) n = balance(); t = 2.6; el.style.opacity = 1; if (shown > n) shown = n; }, tick(dt) { if (!el) return; if ((t -= dt) < 0) el.style.opacity = 0; if (shown < n) shown = Math.min(n, shown + Math.max(6, (n - shown) * 9) * dt); put(shown); }, dispose() { if (el) el.remove(); el = null; } };
}
