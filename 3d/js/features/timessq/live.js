// features/timessq/live.js — 🎥 HER FACE ON THE SCREEN. A yellow star on the plaza; whoever stands on it (she, a friend, a stranger) is LIVE on the big
// screen across the avenue, over a moving background, with whoever happens to be behind them. It borrows the screen `w3-big` while somebody is on the star:
// the ad underneath carries on and is back the moment they step off (nothing of features/adspend's is touched). ✋ there: a print of it for her wall (a few
// coins, one read-back, her own save, never sent anywhere: decor's `art` / "tsq_photo").
//   How: a small second picture (448 × 208, a few times a second) that sees only what stands within a few metres of the star: the lights, the people. The
//   square itself is hidden for it, so it costs a handful of draws; its shaders are warmed as she walks up. Every screen makes its own: 0 messages.
//   LIVE = { on, who, picture(), printNo() }
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { toast } from "../../hud.js";
import { addPiece, secs, night, T } from "./state.js";
import { on as onWall, SEGS } from "./layout.js";
import { sfx } from "./sfx.js";
import { L } from "./data.js";

export const STAR = { x: -104.5, z: 249.5, r: 1.35 };
export const SCREEN = { seg: "westS", u0: 60.4, u1: 87.6, y0: 8.2, y1: 20.8 };
export const PRICE = 4;
const W = 448, H = 208, FPS = { low: 7, medium: 12, high: 20 };
const S = store("timessqPhoto", { print: "", n: 0 }), P = { img: null, of: "" };
const ok = s => typeof s === "string" && s.length < 90000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s);
export const LIVE = {
    on: false, who: "", renders: 0,
    /** Her print, ready to draw, or null. */
    picture() { if (!ok(S.print)) return null; if (P.of !== S.print) { P.of = S.print; P.img = new Image(); P.img.src = S.print; } return P.img.complete && P.img.naturalWidth ? P.img : null; },
    printNo: () => S.n | 0,
};

function starTex() {
    const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d"); g.translate(256, 256);
    g.fillStyle = "#2B1B2E"; g.beginPath(); g.arc(0, 0, 250, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = "#FFC400"; g.beginPath(); g.arc(0, 0, 236, 0, 7); g.stroke();
    g.fillStyle = "#FFC400"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 62 : 146; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill();
    g.fillStyle = "#FFF8EE"; g.font = `900 40px Fredoka, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; const ring = (s, a0, d) => { [...s].forEach((ch, i) => { g.save(); g.rotate(a0 + i * d); g.translate(0, d > 0 ? -194 : 194); g.fillText(ch, 0, 0); g.restore(); }); };
    ring(L.live.star[0], -(L.live.star[0].length - 1) * 0.0675, 0.135); ring(L.live.star[1], (L.live.star[1].length - 1) * 0.0675, -0.135);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function wordsTex() {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 128 * L.live.lines.length; const g = c.getContext("2d"); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    L.live.lines.forEach((s, i) => { g.font = `900 92px Fredoka, "Arial Rounded MT Bold", Arial, sans-serif`; g.lineWidth = 20; g.strokeStyle = "#2B1B2E"; g.strokeText(s, 512, 64 + i * 128, 980); g.fillStyle = "#FFF8EE"; g.fillText(s, 512, 64 + i * 128, 980); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

addPiece("live", root => {
    const g = new THREE.Group(); g.name = "TimesSqLive"; root.add(g); const O = ctx.manhattan.origin, tier = (ctx.gfx && ctx.gfx.tier) || "medium";
    const st = starTex(), star = new THREE.Mesh(new THREE.CircleGeometry(STAR.r, 32), new THREE.MeshLambertMaterial({ map: st, emissive: "#ffffff", emissiveMap: st, emissiveIntensity: 0.15, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 })); star.rotation.set(-Math.PI / 2, 0, 0); star.position.set(STAR.x, 0.085, STAR.z); star.name = "TimesSqLive_star"; star.receiveShadow = true; g.add(star);
    // the picture, lying on the borrowed screen
    const wt = wordsTex(), mat = new THREE.ShaderMaterial({
        name: "TimesSqLive", transparent: true, uniforms: { tPic: { value: null }, tWords: { value: wt }, uT: { value: 0 }, uOn: { value: 0 }, uLine: { value: 0 }, uN: { value: L.live.lines.length }, uK: { value: 1 } },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `varying vec2 vUv; uniform sampler2D tPic, tWords; uniform float uT, uOn, uLine, uN, uK;
            float h1(float n) { return fract(sin(n * 91.7) * 43758.5); }
            void main() {
                vec2 q = vUv; float edge = min(min(q.x, 1.0 - q.x) * 2.15, min(q.y, 1.0 - q.y));
                float row = floor(q.y * 40.0), open = step(h1(row + 3.0) * 0.7, uOn * 1.05 - 0.02);         // (it comes on in strips, like a screen waking up)
                if (open < 0.5) discard;
                vec2 c = (q - vec2(0.5, 0.35)) * vec2(2.15, 1.0); float a = atan(c.y, c.x) + uT * 0.25, ray = smoothstep(-0.06, 0.06, sin(a * 9.0));
                vec3 bg = mix(vec3(0.86, 0.02, 0.30), vec3(1.0, 0.42, 0.02), ray); bg = mix(bg, vec3(1.0, 0.75, 0.1), smoothstep(0.55, 0.0, length(c)) * 0.55);
                float glitch = uOn < 1.0 ? (h1(row + floor(uT * 24.0)) - 0.5) * 0.06 * (1.0 - uOn) : 0.0;
                vec4 p = texture2D(tPic, vec2(q.x + glitch, q.y)); vec3 col = mix(bg, p.rgb * 1.28 / max(p.a, 0.001), smoothstep(0.4, 0.6, p.a));
                // the words, bottom; LIVE and its dot, top left
                vec2 w = vec2((q.x - 0.03) / 0.94, (q.y - 0.045) / 0.2); if (w.x > 0.0 && w.x < 1.0 && w.y > 0.0 && w.y < 1.0) { vec4 t = texture2D(tWords, vec2(w.x, 1.0 - (uLine + 1.0 - w.y) / uN)); col = mix(col, t.rgb, t.a); }
                vec2 l = (q - vec2(0.115, 0.885)) * vec2(2.15, 1.0); float tag = step(abs(l.x), 0.2) * step(abs(l.y), 0.062); col = mix(col, vec3(0.8, 0.0, 0.05), tag);
                vec2 lw = vec2((q.x - 0.075) / 0.125, (q.y - 0.835) / 0.1); if (lw.x > 0.0 && lw.x < 1.0 && lw.y > 0.0 && lw.y < 1.0) { vec4 t = texture2D(tWords, vec2(lw.x * 0.36 + 0.32, 1.0 - (0.0 + 1.0 - lw.y) / uN)); col = mix(col, vec3(1.0), step(0.5, t.r) * t.a * tag); }
                col = mix(col, vec3(1.0), smoothstep(0.03, 0.022, length(l - vec2(-0.15, 0.0))) * step(0.5, fract(uT * 0.8)));
                vec2 d = fract(q * vec2(224.0, 104.0)) - 0.5; float px = fwidth(q.x) * 224.0; col *= mix(1.0 - 0.55 * smoothstep(0.32, 0.5, length(d)), 0.86, smoothstep(0.3, 0.8, px));
                col = mix(vec3(0.02), col, smoothstep(0.0, 0.012, edge)); gl_FragColor = vec4(col * uK, 1.0);
                #include <colorspace_fragment>
            }`,
    });
    const a = onWall(SCREEN.seg, SCREEN.u0, 1.0), b = onWall(SCREEN.seg, SCREEN.u1, 1.0), geo = new THREE.PlaneGeometry(1, 1), Sg = SEGS[SCREEN.seg], pic = new THREE.Mesh(geo, mat); pic.scale.set(SCREEN.u1 - SCREEN.u0, SCREEN.y1 - SCREEN.y0, 1); pic.position.set((a.x + b.x) / 2, (SCREEN.y0 + SCREEN.y1) / 2, (a.z + b.z) / 2); pic.rotation.y = Math.atan2(Sg.nx, Sg.nz); pic.name = "TimesSqLive_screen"; pic.visible = false; pic.frustumCulled = true; g.add(pic);
    const cam = new THREE.PerspectiveCamera(30, W / H, 0.3, 11), face = Math.atan2(pic.position.x - STAR.x, pic.position.z - STAR.z); let rt = null, k = 0, last = 0, warm = false, stood = 0, said = 0, n = 0, busy = false;
    const F = () => ctx.foot && ctx.foot.active && ctx.foot.debug && ctx.foot.debug.F;
    /** Who stands on the star: she first, else the nearest other player. */
    function who(her) {
        if (F() && her && Math.hypot(her.x - STAR.x, her.z - STAR.z) < STAR.r) return { x: her.x, z: her.z, id: "her" }; let best = null, bd = STAR.r;
        try { const mv = []; if (ctx.party && ctx.party.active && ctx.party.friendMovers) ctx.party.friendMovers(mv); else if (ctx.mp && ctx.mp.drawnPeers) ctx.mp.drawnPeers(mv); for (const p of mv) if (p.foot) { const d = Math.hypot(p.x - O.x - STAR.x, p.z - O.z - STAR.z); if (d < bd) { bd = d; best = { x: p.x - O.x, z: p.z - O.z, id: "peer" }; } } } catch (e) { /* nobody */ } return best;
    }
    // only the lights and whoever stands about is in the picture
    const hid = [], KEEP = /^TimesSq(Crowd|Hustlers)$/; const light = o => o.isLight || (o.userData.tsqLit != null ? o.userData.tsqLit : (o.userData.tsqLit = (() => { let y = false; o.traverse(q => { if (q.isLight) y = true; }); return y; })()));
    const hide = o => { if (o.visible) { o.visible = false; hid.push(o); } };
    function only(fn) {
        const sx = O.x + STAR.x, sz = O.z + STAR.z; let r = root; const up = new Set(); while (r) { up.add(r); r = r.parent; }
        const walk = p => { for (const o of p.children) { if (up.has(o)) { walk(o); continue; } if (o.isLight || KEEP.test(o.name)) continue; if (light(o)) { walk(o); continue; } if (p === ctx.scene && !o.isMesh && !o.isPoints && o.position && Math.hypot(o.position.x - sx, o.position.z - sz) < 9 && Math.abs(o.position.x) + Math.abs(o.position.z) > 1) continue; hide(o); } }; walk(ctx.scene);
        try { fn(); } finally { for (const o of hid) o.visible = true; hid.length = 0; }
    }
    const target = () => rt || (rt = new THREE.WebGLRenderTarget(W, H, { samples: 0 }), rt.texture.name = "TimesSqLive_pic", mat.uniforms.tPic.value = rt.texture, rt);
    function warmUp() { warm = true; const r = ctx.renderer, f = F(); if (!r.compileAsync || !f || !f.lulu) return; const old = r.getRenderTarget(); try { r.setRenderTarget(target()); for (const o of [f.lulu.obj, root.getObjectByName("TimesSqCrowd"), root.getObjectByName("TimesSqHustlers")]) if (o) r.compileAsync(o, cam, ctx.scene).catch(() => {}); } catch (e) { /* the first picture compiles them */ } finally { r.setRenderTarget(old); } }
    const _cc = new THREE.Color(), _l = new THREE.Vector3();
    function film(p) {
        const r = ctx.renderer, s = Math.sin(face), c = Math.cos(face), d = 3.0; cam.position.set(O.x + p.x + s * d, 1.6, O.z + p.z + c * d); cam.lookAt(_l.set(O.x + p.x, 1.36, O.z + p.z)); cam.updateMatrixWorld();
        const old = r.getRenderTarget(), auto = r.shadowMap.autoUpdate, a0 = r.getClearAlpha(), bg = ctx.scene.background; r.getClearColor(_cc);
        only(() => { r.info.render.frame++; try { ctx.scene.background = null; r.setClearColor("#000000", 0); r.shadowMap.autoUpdate = false; r.setRenderTarget(target()); r.clear(); (ctx.rawRender || r.render.bind(r))(ctx.scene, cam); LIVE.renders++; } finally { r.setRenderTarget(old); r.setClearColor(_cc, a0); r.shadowMap.autoUpdate = auto; ctx.scene.background = bg; } });
    }
    /** The picture up there → her save → a frame for her wall. */
    function print() {
        if (busy || !rt || !ctx.decor || !ctx.decor.grant) return false; busy = true;
        try {
            if (wallet.coins < PRICE) { toast(L.live.broke, "", { key: "tsq:print" }); return false; }
            const px = new Uint8Array(W * H * 4); ctx.renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); const c = document.createElement("canvas"); c.width = W; c.height = H; const q = c.getContext("2d");
            const gr = q.createRadialGradient(W / 2, H * 0.6, 10, W / 2, H * 0.6, W * 0.6); gr.addColorStop(0, "#FFC21A"); gr.addColorStop(1, "#F0123F"); q.fillStyle = gr; q.fillRect(0, 0, W, H); q.save(); q.translate(W / 2, H * 0.65); q.fillStyle = "rgba(255,150,20,.55)"; for (let i = 0; i < 9; i++) { q.rotate(Math.PI * 2 / 9); q.beginPath(); q.moveTo(0, 0); q.lineTo(-60, 420); q.lineTo(60, 420); q.fill(); } q.restore();
            const t2 = document.createElement("canvas"); t2.width = W; t2.height = H; const h = t2.getContext("2d"), d = h.createImageData(W, H), lut = new Uint8Array(256); for (let i = 0; i < 256; i++) { const l = Math.min(1, i / 255 * 1.28); lut[i] = Math.round(255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055)); }
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((H - 1 - y) * W + x) * 4, j = (y * W + x) * 4; d.data[j] = lut[px[i]]; d.data[j + 1] = lut[px[i + 1]]; d.data[j + 2] = lut[px[i + 2]]; d.data[j + 3] = px[i + 3]; } h.putImageData(d, 0, 0); q.drawImage(t2, 0, 0);
            q.font = `900 30px Fredoka, Arial, sans-serif`; q.textAlign = "center"; q.lineJoin = "round"; q.lineWidth = 7; q.strokeStyle = "#2B1B2E"; const s = L.live.lines[1 + n % (L.live.lines.length - 1)]; q.strokeText(s, W / 2, H - 16, W - 24); q.fillStyle = "#FFF8EE"; q.fillText(s, W / 2, H - 16, W - 24);
            const out = c.toDataURL("image/jpeg", 0.84); if (!ok(out) || !wallet.spend(PRICE)) return false;
            S.print = out; S.n = (S.n | 0) + 1; saveSoon(); LIVE.picture(); ctx.decor.grant("art", "tsq_photo"); sfx.shutter(); toast(L.live.got, "gold", { key: "tsq:print" }); emit("timessq:print", { n: S.n }); return true;
        } finally { busy = false; }
    }
    LIVE.print = print;
    const rm = ctx.foot && ctx.foot.addSpot ? ctx.foot.addSpot({ r: 1.5, short: "PRINT", pos: () => (LIVE.on && LIVE.who === "her" && stood > 2.2 ? { x: STAR.x + O.x, z: STAR.z + O.z } : null), label: () => L.live.keep(PRICE), act() { print(); return true; } }) : null;
    return {
        tick(dt, _t, her) {
            const near = her && Math.hypot(her.x - STAR.x, her.z - STAR.z) < 120 && !T.holy; star.visible = !!her && her.z > 120 && !T.holy; if (!near) { LIVE.on = false; k = 0; pic.visible = false; return; }
            if (!warm && F() && Math.hypot(her.x - STAR.x, her.z - STAR.z) < 16) warmUp();
            const p = who(her), count = !!T.X && /look|count|cheer/.test((ctx.timessq.debug.crowd || {}).mood || ""), want = !!p && !count; if (want && !LIVE.on) { stood = 0; n++; mat.uniforms.uLine.value = 1 + n % (L.live.lines.length - 1); }
            LIVE.on = want; LIVE.who = want ? p.id : ""; stood = want ? stood + dt : 0; k = Math.max(0, Math.min(1, k + (want ? dt * 1.6 : -dt * 2.6))); pic.visible = k > 0.01; star.material.emissiveIntensity = 0.15 + 0.5 * night() + (want ? 0.25 : 0);
            if (!pic.visible) return; const t = secs(); mat.uniforms.uT.value = t % 600; mat.uniforms.uOn.value = k; mat.uniforms.uK.value = 0.95 + 0.15 * night(); if (stood > 6 && Math.floor(stood / 6) !== said) { said = Math.floor(stood / 6); mat.uniforms.uLine.value = 1 + (n + said) % (L.live.lines.length - 1); }
            if (want && ctx.time - last >= 1 / (FPS[tier] || 12)) { last = ctx.time; film(p); }
            if (want && p.id === "her" && !g.userData.said && stood > 1.2) { g.userData.said = true; const f = F(); if (f && ctx.foot.say) ctx.foot.say(f.lulu.obj, L.live.lulu[n % L.live.lulu.length], 2.6); }
        },
        dispose() { if (rm) rm(); LIVE.on = false; if (rt) rt.dispose(); star.geometry.dispose(); star.material.dispose(); st.dispose(); geo.dispose(); mat.dispose(); wt.dispose(); g.removeFromParent(); },
    };
});
