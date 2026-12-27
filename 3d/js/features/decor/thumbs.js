// features/decor/thumbs.js — the PICTURE of each decoration in the catalogue card (ci/cardui2): the real code-built prop
// (props.js › buildOption) rendered once to a small PNG (the main renderer → a render target → a data URL, like the
// scrapbook's portraits), a paint as a swatch of its colour, a wallpaper as a swatch of its pattern. Lazy + cached;
// anything that fails keeps its emoji. → thumbFor(slot, opt): Promise<{ img } | { css } | null>
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { buildOption, disposeObj } from "./props.js";

const cache = new Map();
let chain = Promise.resolve();

/** A paint / a wallpaper: a CSS background for the disc (no render). */
export function swatchOf(o) {
    if (o.swatch) return o.swatch;
    if (o.wall) {
        const w = o.wall, a = w.color, b = w.ink || a;
        if (w.pat === "stripes") return `repeating-linear-gradient(90deg, ${a} 0 7px, ${b} 7px 13px)`;
        if (w.pat === "checks") return `conic-gradient(${b} 25%, ${a} 0 50%, ${b} 0 75%, ${a} 0) 0 0 / 14px 14px`;
        if (w.pat === "clouds") return `radial-gradient(circle at 30% 40%, ${b} 0 6px, transparent 7px), radial-gradient(circle at 68% 62%, ${b} 0 8px, transparent 9px), ${a}`;
        if (w.pat === "glitter") return `radial-gradient(circle at 25% 30%, ${b} 0 1.6px, transparent 2px) 0 0 / 9px 9px, radial-gradient(circle at 70% 70%, ${b} 0 1.2px, transparent 1.6px) 0 0 / 7px 7px, ${a}`;
        return a;
    }
    if (o.color) return o.metal ? `radial-gradient(circle at 35% 30%, #fff8, transparent 45%), ${o.color}` : o.color;
    return null;
}

export function thumbFor(slot, o, size = 112) {
    const sw = swatchOf(o);
    if (sw) return Promise.resolve({ css: sw });
    const id = slot.where + "|" + slot.id + "|" + o.id + "|" + size + (o.id === "coney_photo" && ctx.coneypark ? "|" + ctx.coneypark.printNo() : o.id === "tsq_photo" && ctx.timessq ? "|" + ctx.timessq.printNo() : o.id === "tsq_caricature" && ctx.timessq && ctx.timessq.caricatureNo ? "|" + ctx.timessq.caricatureNo() : o.id === "dent_poster" && ctx.cinema ? "|" + ctx.cinema.pictureNo() : "");          // (her own print: a new one, a new thumbnail)
    if (cache.has(id)) return cache.get(id);
    const p = (chain = chain.then(() => render(slot, o, size)).catch(e => { console.warn("[decor] thumb", id, e); return null; }));
    cache.set(id, p);
    return p;
}

async function render(slot, o, size) {
    const r = ctx.renderer;
    if (!r) return null;
    const obj = slot.build ? slot.build(o.id) : buildOption(slot.where, slot.id, o.id, "DecorThumb");
    if (!obj) return null;
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight("#fff6e8", "#7a6a5a", 1.7));
    const key = new THREE.DirectionalLight("#fff1dc", 2.2);
    key.position.set(-2, 4, 3);
    scene.add(key, key.target);
    scene.add(obj);
    obj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(obj);
    if (box.isEmpty()) { disposeObj(obj); return null; }
    const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
    const rad = Math.max(0.15, s.length() / 2);
    const cam = new THREE.PerspectiveCamera(30, 1, 0.02, 200);
    const d = rad / Math.sin(THREE.MathUtils.degToRad(15)) * 1.02;
    const dir = new THREE.Vector3(0.55, 0.5, 1).normalize();          // (a 3/4 view from the front, a little above)
    cam.position.copy(c).addScaledVector(dir, d);
    cam.lookAt(c);
    const S = size * 2;
    const rt = new THREE.WebGLRenderTarget(S, S, { colorSpace: THREE.SRGBColorSpace });
    const prev = r.getRenderTarget(), cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha();
    const buf = new Uint8Array(S * S * 4);
    try {
        r.setRenderTarget(rt); r.setClearColor(0x000000, 0); r.clear(); r.render(scene, cam);
        r.readRenderTargetPixels(rt, 0, 0, S, S, buf);
    } finally {
        r.setRenderTarget(prev); r.setClearColor(cc, ca); rt.dispose();
        scene.remove(obj); disposeObj(obj);
    }
    const cv = document.createElement("canvas"); cv.width = cv.height = S;
    const g = cv.getContext("2d"), img = g.createImageData(S, S);
    for (let y = 0; y < S; y++) img.data.set(buf.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4);
    g.putImageData(img, 0, 0);
    const out = document.createElement("canvas"); out.width = out.height = size;
    const og = out.getContext("2d"); og.imageSmoothingQuality = "high"; og.drawImage(cv, 0, 0, size, size);
    return { img: out.toDataURL("image/png") };
}
