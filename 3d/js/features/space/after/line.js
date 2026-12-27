// features/space/after/line.js: 🧺 what stays. The Kneidel comes home under three tablecloths, they fall in Getzel's field, and he washes them: a clothesline along the back of the field, three more cloths for every trip of hers (six trips' worth hang, the newest nearest
// the road's end), with a sign. Seen from the highway, counted in her save, there every time she drives by. One draw for the cloths and posts (they move in the wind), one for the sign; stands within 450 m, put away at 560.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, on, hook } from "../../../core/ctx.js";
import { save3d } from "../../../core/save.js";
import { canvasTex } from "../../../world.js";
import { sayAt } from "../../world/places.js";
import { fieldDebug } from "../../roadster/field.js";
import { home } from "../place.js";
import { HOME } from "../data.js";
import { TUNE, WASH } from "./after-data.js";
import { P } from "./people.js";

const L = TUNE.line, V = { g: null, base: null, n: 0, U: null, sign: null, look: 0 };
/** Tablecloths: [the check, the ground, how many checks]. */
const CLOTH = [["#D8432E", "#F8F2E4", 1], ["#3E78B2", "#F8F2E4", 1], ["#F2B93B", "#F8F2E4", 1], ["#2F8F8B", "#F4EFE2", 1], ["#8E5AA8", "#F8F2E4", 1], ["#E89AA8", "#F8F2E4", 1]];
const C = new THREE.Color();
const paint = (g, f) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3), w = new Float32Array(n), p = g.attributes.position; for (let i = 0; i < n; i++) { const t = Math.floor(i / 6), c = f(t, i); C.set(c[0]); a.set([C.r, C.g, C.b], i * 3); w[i] = c[1] ? c[1](p.getX(i), p.getY(i)) : 0; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.setAttribute("aW", new THREE.BufferAttribute(w, 1)); g.deleteAttribute("uv"); return g; };
/** One cloth, w × h, hanging from y0; checks are its own squares. */
function cloth(i, u, w, h, y0) {
    const [a, b] = CLOTH[i % CLOTH.length], nx = 8, ny = 7, g = new THREE.PlaneGeometry(w, h, nx, ny); const q = paint(g, t => { const x = t % nx, y = Math.floor(t / nx), c = x === 0 || y === ny - 1 || x === nx - 1 ? a : (x + y) % 2 ? a : b; return [c, (_, py) => Math.max(0, (h / 2 - py) / h)]; }); return q.translate(u, y0 - h / 2, 0);
}
function build(base, n) {
    drop(); const parts = [], N = Math.min(L.max, n), g = V.g = new THREE.Group(); g.name = "Space_wash"; const post = "#8A5A3B", solid = (q, c) => parts.push(paint(q, () => [c]));
    for (let i = 0; i <= N; i++) { const u = i * L.span; solid(new THREE.CylinderGeometry(0.07, 0.09, 3.3, 6).translate(u, 1.65, 0), post); solid(new THREE.BoxGeometry(0.09, 0.09, 1.1).translate(u, 3.15, 0), post); }
    for (let i = 0; i < N; i++) {
        const trip = n - 1 - i, u = i * L.span; for (const s of [0, 1, 2, 3]) { const k = (s + 0.5) / 4, sag = -0.16 * (1 - Math.pow(2 * k - 1, 2)); solid(new THREE.BoxGeometry(L.span / 4 + 0.02, 0.022, 0.022).rotateZ((s < 2 ? -1 : 1) * (s % 3 ? 0.013 : 0.045)).translate(u + k * L.span, 3.12 + sag, 0), "#EDE6D6"); }
        for (let c = 0; c < 3; c++) { const x = u + 1.65 + c * 2.85; parts.push(cloth(trip * 3 + c, x, 2.5, 2.05 + ((trip + c) % 3) * 0.12, 3.0)); for (const q of [-1.1, 1.1]) solid(new THREE.BoxGeometry(0.05, 0.16, 0.07).translate(x + q, 3.02, 0), "#D9B65C"); }
    }
    { const u = N * L.span + 1.6; solid(new THREE.BoxGeometry(0.5, 0.5, 0.5).translate(u, 0.42, 0), "#D9B65C"); solid(new THREE.BoxGeometry(0.44, 0.1, 0.44).translate(u, 0.7, 0), "#F8F2E4"); }      // (the basket)
    const geo = mergeGeometries(parts); for (const p of parts) p.dispose(); const p = geo.attributes.position, o = {}, hw = ctx.world.highway; for (let i = 0; i < p.count; i++) { hw.point(base + L.u + p.getX(i), L.d + p.getZ(i), o); p.setX(i, o.x); p.setZ(i, o.z); } geo.computeVertexNormals(); geo.computeBoundingSphere(); geo.boundingSphere.radius += 1;
    const at = hw.point(base + L.u, L.d, {}), U = V.U = { uT: { value: 0 }, uDir: { value: new THREE.Vector2(Math.cos(at.h), -Math.sin(at.h)) }, uK: { value: 1 }, uSun: { value: 0.3 } }, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, name: "SpaceWash" });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aW; uniform float uT, uK; uniform vec2 uDir;").replace("#include <begin_vertex>", "#include <begin_vertex>\n{ float q = dot(position.xz, vec2(uDir.y, -uDir.x)), a = (0.34 + 0.2 * sin(uT * 0.7 + q * 0.21)) * uK; float s = aW * aW * a * (1.0 + 0.55 * sin(uT * 2.6 + q * 1.3 - aW * 2.2)); transformed.xz += uDir * s; transformed.y += s * 0.34 * aW; }").replace("void main() {", "varying float vW;\nvoid main() { vW = step(0.001, aW);"); s.fragmentShader = s.fragmentShader.replace("void main() {", "varying float vW; uniform float uSun;\nvoid main() {").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vW * uSun;"); };      // (thin cotton: the sun comes through it) m.customProgramCacheKey = () => "spacewash";
    const mesh = new THREE.Mesh(geo, m); mesh.castShadow = ctx.gfx && ctx.gfx.tier !== "low"; mesh.receiveShadow = true; g.add(mesh);
    const t = canvasTex(256, 128, (c, w, h) => { c.fillStyle = "#F4EFE2"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8A5A3B"; c.lineWidth = 9; c.strokeRect(4, 4, w - 8, h - 8); c.textAlign = "center"; const [a, b, d] = WASH.sign(n); c.fillStyle = "#D8432E"; c.font = "700 34px Fredoka, Arial, sans-serif"; c.fillText(a, w / 2, 44, w - 30); c.fillStyle = "#23303A"; c.font = "600 22px Fredoka, Arial, sans-serif"; c.fillText(b, w / 2, 76, w - 26); c.fillText(d, w / 2, 106, w - 30); }, false), s = V.sign = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.95), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })), f = hw.point(base + L.u - 1.35, L.d - 0.12, {}), r = hw.point(base + L.u - 1.35, L.d - 20, {});
    s.position.set(f.x, 1.55, f.z); s.lookAt(r.x, 1.55, r.z); g.add(s); V.base = base; V.n = n; V.at = { x: f.x, z: f.z }; ctx.scene.add(g);
}
function drop() { if (!V.g) return; V.g.removeFromParent(); V.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); V.g = V.U = V.sign = V.at = null; V.base = null; V.n = 0; }
function tick() {
    const S = P.S, w = ctx.world; if (!S) return; const ok = S.hung > 0 && ctx.space.live() && w && w.highway && !w.district && !(ctx.town && ctx.town.active) && ["cruise", "party"].includes((ctx.G && ctx.G.mode) || "") && ctx.car && ctx.state !== "title"; if (!ok) return drop();
    const H = home(ctx.car.s), base = H.s - HOME.u, D = Math.abs(ctx.car.s - base); if (V.g && (D > 560 || Math.abs(V.base - base) > 50 || V.n !== S.hung)) drop(); if (!V.g && D < 450) build(base, S.hung); if (!V.g) return;
    V.U.uT.value = (ctx.time || 0) % 3600; { const d = 1 - ((ctx.atmos && ctx.atmos.night) || 0); V.U.uSun.value = 0.34 * d * d; } V.U.uK.value = save3d.settings && save3d.settings.calm ? 0.55 : 1;
}
/** She looks at the wash. Getzel, if he hears it, has an explanation. */
function look() { const F = ctx.foot, S = P.S; F.say(F.obj, WASH.look[V.look % WASH.look.length], 4); if (V.look++ === 0) { const m = fieldDebug.B.man && fieldDebug.B.man.obj; if (m && m.visible) setTimeout(() => { try { sayAt(WASH.getzel, m, { who: "Getzel", dur: 5, y: 2.2 }); } catch (e) { /* he's gone in */ } }, 2600); } return S.hung; }
export function wire() { hook("hud", tick); on("title", drop); on("run:start", drop); on("town:enter", drop); if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ r: 2.6, short: "LOOK", pos: () => (V.at && ctx.state === "footRun" ? V.at : null), label: () => WASH.spot, act: look }); }
export const lineDebug = { V, build, drop, tick, look };
