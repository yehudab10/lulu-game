// features/hands/bonus.js — 🙌 what doing it TOGETHER is worth: everybody's arms go up, she and whoever stands nearest slap hands, the person there says their names (words.js), somebody takes
// a picture of all of them, the picture is on the Shmooze's front page ("FOUR WOMEN AND A COUCH"), people talk about it. The coins are small and the same for each, with one pair of hands
// or six (rules.js › share): together is quicker, and that is all it adds. Nothing goes from one player to another. The picture stays on this device.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { GESTURES } from "../../core/people.js";
import { addCoins } from "../../core/driving.js";
import { dayLedger } from "../earn/common.js";
import { FRONT } from "../careers/newsboard.js";
import { CHAT_EXTRA } from "../react/index.js";
import { tone } from "../parking/sfx.js";
import { share, HEAD, headline } from "./rules.js";

const S = store("hands", { done: [], n: 0 }); if (!S.best || typeof S.best !== "object") S.best = null;          // best: { m, n, at (ms), pic }: the last thing done together
const ok = s => typeof s === "string" && s.length < 60000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s), DAY = 864e5, wall = () => (ctx.worldDate ? ctx.worldDate().getTime() : Date.now());
const holy = () => { try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; } };
/** One arm up and forward, a slap at the top. */
GESTURES.highfive = { dur: 1.1, beat: 0.45, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.92) * Math.PI), hit = Math.max(0, 1 - Math.abs(k - 0.45) / 0.09); g.armR = -2.35 * u - hit * 0.12; g.armRz = -0.05; g.lean = 0.1 * u + hit * 0.1; g.armL = 0.2 * u; g.armLz = 0.3 * u; } };

/** Everybody who was at it, glad. */
function cheer(r, m) {
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, figs = r.figures.map(f => f[1]).filter(p => p && p.obj && p.obj.parent), glad = m && m.dance ? "dance" : "hop"; let near = null, bd = 3.4; const a = new THREE.Vector3(), b = new THREE.Vector3();
    if (r.mine && F && F.lulu) { F.lulu.obj.getWorldPosition(a); for (const p of figs) { p.obj.getWorldPosition(b); const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < bd) { bd = d; near = p; } } }
    // (after the arms have come off the thing)
    setTimeout(() => {
        for (const p of figs) if (p !== near) p.act(glad, glad === "dance" ? 4 : 0); if (!r.mine || !F || !F.lulu || ctx.foot.debug.F !== F || F.phase !== "walk") { if (near) near.act(glad); return; }
        if (!near) { F.lulu.act(glad, glad === "dance" ? 4 : 0); return; }
        near.obj.getWorldPosition(b); let t = 0, hit = false; const y = F.y; near.act("highfive"); F.lulu.act("highfive");
        ctx.foot.script({ netAnim: 0, update(dt) { t += dt; const o = F.lulu.obj, w = Math.atan2(b.x - o.position.x, b.z - o.position.z); o.rotation.y += Math.atan2(Math.sin(w - o.rotation.y), Math.cos(w - o.rotation.y)) * Math.min(1, dt * 14); F.h = w; F.vel.set(0, 0, 0); F.lulu.update(dt, { walk: 0 }); F.y = F.ground = y; if (!hit && t > 0.5) { hit = true; tone(900, 0.05, "square", 0.12, 400); emit("hands:five", {}); } if (t > 1.05) { F.lulu.act(glad, glad === "dance" ? 4 : 0); near.act(glad, glad === "dance" ? 4 : 0); return false; } return true; } });
    }, 260);
}

// ── the picture ──
const W = 300, HH = 200, CAM = new THREE.PerspectiveCamera(46, W / HH, 0.1, 600), SHOT = { rt: null, img: null, of: "" };
/** One small picture of the scene from in front of them, where the person beside it stands. → a jpeg, or "" */
function snap(x, z, from) {
    const r = ctx.renderer; if (!r) return ""; const rt = SHOT.rt || (SHOT.rt = new THREE.WebGLRenderTarget(W, HH, { samples: 0 })); rt.texture.colorSpace = THREE.LinearSRGBColorSpace; CAM.position.set(from.x, 2.3, from.z); CAM.lookAt(x, 0.95, z); CAM.updateMatrixWorld();
    // (a flash: the sky's own light turned up for this one picture, no lamp added; and nobody's name over her head in it)
    const lamps = [], tags = []; ctx.scene.traverse(o => { if (o.isHemisphereLight || o.isAmbientLight) lamps.push([o, o.intensity, o.color.getHex()]); else if (o.isSprite && o.visible) { tags.push(o); o.visible = false; } }); const sum = lamps.reduce((a, l) => a + l[1], 0); if (sum < 1.9) for (const [o] of lamps) { o.intensity = 2.2 / lamps.length; o.color.set("#FFFFFF"); }
    const old = r.getRenderTarget(), auto = r.shadowMap.autoUpdate; r.info.render.frame++;
    try { r.shadowMap.autoUpdate = false; r.setRenderTarget(rt); r.clear(); (ctx.rawRender || r.render.bind(r))(ctx.scene, CAM); } catch (e) { console.error("[hands] picture", e); return ""; } finally { r.setRenderTarget(old); r.shadowMap.autoUpdate = auto; for (const [o, i, c] of lamps) { o.intensity = i; o.color.setHex(c); } for (const o of tags) o.visible = true; }
    const px = new Uint8Array(W * HH * 4); r.readRenderTargetPixels(rt, 0, 0, W, HH, px); rt.dispose(); SHOT.rt = null; const lut = new Uint8Array(256); for (let i = 0; i < 256; i++) { const l = Math.min(1, i / 255 * 1.25); lut[i] = Math.round(255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055)); }
    const c = document.createElement("canvas"); c.width = W; c.height = HH; const g = c.getContext("2d"), d = g.createImageData(W, HH); for (let y = 0; y < HH; y++) for (let q = 0; q < W; q++) { const a = ((HH - 1 - y) * W + q) * 4, b = (y * W + q) * 4; d.data[b] = lut[px[a]]; d.data[b + 1] = lut[px[a + 1]]; d.data[b + 2] = lut[px[a + 2]]; d.data[b + 3] = 255; }
    g.putImageData(d, 0, 0); const s = c.toDataURL("image/jpeg", 0.72); return ok(s) ? s : "";
}
export const picture = () => { const p = S.best && S.best.pic; if (!ok(p)) return null; if (SHOT.of !== p) { SHOT.of = p; SHOT.img = new Image(); SHOT.img.src = p; } return SHOT.img.complete && SHOT.img.naturalWidth ? SHOT.img : null; };

on("hands:moment", e => {
    if (!e || e.late) return; const M = ctx.hands.debug.MO.up.get(e.key), m = M && M.B; cheer(e, m); if (!e.mine) return;
    const L = dayLedger("hands"), pay = share(L.n); L.n++; L.coins += pay; saveSoon(); setTimeout(() => { try { addCoins(pay, "hands:" + e.moment); } catch (x) { console.error("[hands] pay", x); } }, 1700); emit("hands:paid", { pay, n: e.n });
    if (e.n < 2 || !M) return; S.best = { m: e.moment, n: e.n, at: wall(), pic: "" };
    // (while the hands are still in the air: the person beside it takes the picture)
    setTimeout(() => { if (!ctx.scene || ctx.state !== "footRun") return; const f = M.folk[0], F = ctx.foot.pos, d = Math.hypot(M.x - F.x, M.z - F.z) || 1, cx = (M.x + F.x) / 2, cz = (M.z + F.z) / 2, a = Math.atan2(F.x - M.x, F.z - M.z) + 0.75, R = Math.max(5, d + 3.4); if (f && f.p) f.p.act("show"); tone(2400, 0.05, "square", 0.05); S.best.pic = snap(cx, cz, { x: cx + Math.sin(a) * R, z: cz + Math.cos(a) * R }); saveSoon(); emit("hands:picture", { n: e.n, ok: !!S.best.pic }); }, 1500);
});

// ── the paper, the chat ──
const fresh = () => (S.best && HEAD[S.best.m] && wall() - S.best.at < 3 * DAY && wall() >= S.best.at - DAY && !holy() ? S.best : null);
FRONT.push(() => { const b = fresh(); return b && ctx.hands.on ? { head: headline(b.m, b.n), by: "by Yenta Kvetchman", pic: picture() } : null; });
CHAT_EXTRA.push(day => { const b = fresh(); return b && ctx.hands.on ? [{ day, who: "grossman", text: `🗞️ Page one: ${headline(b.m, b.n)}. With a PICTURE. I'm in the back. That's my elbow.`, paper: true }] : []; });
Object.assign(ctx.hands.debug, { snap, picture, fresh, headline: () => { const b = fresh(); return b ? headline(b.m, b.n) : ""; } });
