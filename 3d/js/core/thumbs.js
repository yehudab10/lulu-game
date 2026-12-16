// core/thumbs.js — A PICTURE OF THE THING (lookpass4, 2026-12-16; golden rule 12: "drawn art, not emoji"). A buy card's
// car, a pet, a prop: the real model drawn ONCE into a small off-screen target, copied to an <img>-ready data URL and
// cached for the session. Never per frame: a card asks for its pictures when it opens; they're drawn one a frame (a few
// ms each on a phone) and swap in as they land; the next open is free. (pets/store/animals.js › portrait is the same
// recipe for the adoption pens.)
//
//   thumbUrl(key, build, opts?, onReady?) → the data URL now (cached) or "" (queued; onReady(url) when it's drawn)
//     build() → an Object3D (a fresh clone: it's dropped after the shot; opts.dispose(obj) to free what it made)
//     opts: { px = 192, yaw = 0.62 (rad, round from the front), elev = 0.32, fit = 1.0, light = 2.2 }
//   TS — counts for tests: { drawn, cached, queued, ms (total draw time) }
import * as THREE from "three";
import { ctx } from "./ctx.js";

const cache = new Map();          // key → data URL
const queue = [];                 // { key, build, opts, cbs: [] }
export const TS = { drawn: 0, cached: 0, queued: 0, failed: 0, ms: 0 };
let pumping = false;

export function thumbUrl(key, build, opts = {}, onReady = null) {
    const u = cache.get(key);
    if (u) { TS.cached++; return u; }
    let q = queue.find(x => x.key === key);
    if (!q) { q = { key, build, opts, cbs: [] }; queue.push(q); TS.queued++; pump(); }
    if (onReady) q.cbs.push(onReady);
    return "";
}
export const thumbCached = key => cache.get(key) || "";

function pump() {
    if (pumping || !queue.length) return;
    pumping = true;
    requestAnimationFrame(() => {
        pumping = false;
        const q = queue.shift();
        if (!q) return;
        let url = "";
        try { url = draw(q.build, q.opts); } catch (e) { console.error("[thumbs]", q.key, e); }
        if (url) { cache.set(q.key, url); for (const f of q.cbs) { try { f(url); } catch (e) { console.error("[thumbs] ready", e); } } }
        else TS.failed++;
        pump();
    });
}

const _b = new THREE.Box3(), _c = new THREE.Vector3(), _s = new THREE.Vector3(), _col = new THREE.Color(), _vp = new THREE.Vector4();
function draw(build, o) {
    const r = ctx.renderer;
    if (!r || !r.readRenderTargetPixels || typeof document === "undefined") return "";
    const now = () => (window.__luluRealNow || performance.now.bind(performance))(); const t0 = now();
    const px = o.px || 192, obj = build();
    if (!obj) return "";
    // (the game patches its materials' shaders — the see-through cut, the near-lens dither — against the LIVE camera and
    //  her position; in a shot of its own that cuts the thing away. The shot draws with plain copies, freed after.)
    const plain = [];
    obj.traverse(m => {
        if (!m.isMesh || !m.material) return;
        const swap = x => { if (!x.onBeforeCompile || x.onBeforeCompile === THREE.Material.prototype.onBeforeCompile) return x; const c = x.clone(); c.onBeforeCompile = THREE.Material.prototype.onBeforeCompile; c.customProgramCacheKey = THREE.Material.prototype.customProgramCacheKey; plain.push(c); return c; };
        m.material = Array.isArray(m.material) ? m.material.map(swap) : swap(m.material);
    });
    const scene = new THREE.Scene(), target = new THREE.WebGLRenderTarget(px, px);
    const prev = r.getRenderTarget(), alpha = r.getClearAlpha(), auto = r.autoClear;
    r.getClearColor(_col); r.getViewport(_vp);
    try {
        const L = o.light || 2.2;
        scene.add(obj, new THREE.HemisphereLight("#ffffff", "#c9b8c4", L));
        const sun = new THREE.DirectionalLight("#fff6ea", L); sun.position.set(2, 3.5, 3); scene.add(sun);
        const rim = new THREE.DirectionalLight("#ffe3f0", L * 0.45); rim.position.set(-3, 1.5, -2); scene.add(rim);
        obj.updateMatrixWorld(true);
        _b.setFromObject(obj); _b.getCenter(_c); _b.getSize(_s);
        const R = Math.max(0.05, _s.length() / 2), fov = 26, cam = new THREE.PerspectiveCamera(fov, 1, R * 0.05, R * 20);
        const yaw = o.yaw == null ? 0.62 : o.yaw, el = o.elev == null ? 0.32 : o.elev;
        const d = R / Math.sin(THREE.MathUtils.degToRad(fov / 2)) * (o.fit || 1.0);
        cam.position.set(_c.x + Math.sin(yaw) * Math.cos(el) * d, _c.y + Math.sin(el) * d, _c.z + Math.cos(yaw) * Math.cos(el) * d);
        cam.lookAt(_c);
        r.setRenderTarget(target); r.setClearColor("#000000", 0); r.autoClear = true; r.clear();
        r.render(scene, cam);
        const buf = new Uint8Array(px * px * 4);
        r.readRenderTargetPixels(target, 0, 0, px, px, buf);
        const cv = document.createElement("canvas"); cv.width = cv.height = px;
        const g = cv.getContext("2d"), img = g.createImageData(px, px);
        const lut = new Uint8Array(256); for (let i = 0; i < 256; i++) lut[i] = Math.round(255 * Math.pow(i / 255, 1 / 2.2));
        for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
            const i = ((px - 1 - y) * px + x) * 4, k = (y * px + x) * 4;
            img.data[k] = lut[buf[i]]; img.data[k + 1] = lut[buf[i + 1]]; img.data[k + 2] = lut[buf[i + 2]]; img.data[k + 3] = buf[i + 3];
        }
        g.putImageData(img, 0, 0);
        TS.drawn++;
        return cv.toDataURL("image/png");
    } finally {
        r.setRenderTarget(prev); r.setViewport(_vp); r.setClearColor(_col, alpha); r.autoClear = auto;
        target.dispose();
        scene.remove(obj);
        for (const c of plain) c.dispose();
        if (o.dispose) { try { o.dispose(obj); } catch (e) { /* */ } }
        TS.ms += now() - t0;
    }
}
