// features/drlulu/chair.js — 🫳 HER HANDS IN SOMEBODY'S FACE. They sit, the picture they brought hangs from the lamp, and a finger (a mouse, the stick with ✋ held) takes hold of the nearest
// place and pulls. The clay brings its neighbours along, gets warm under a hand that stays too long (it gives more, and then it comes down by itself), and somebody has to sneeze.
// No meter and no number: the picture is right there, and so is the face.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { models } from "../../models.js";
import { input } from "../../input.js";
import * as H from "../../hud.js";
import { canvasPlane, tone, noise } from "../interiors/fx.js";
import { spawnPerson } from "../../core/people.js";
import { ZONES, N, zi, holdAt, pull, sag, close } from "./clay.js";
import { wear } from "./face.js";
import { CHAIR } from "./words.js";

export const CH = { x: -2.2, z: 0.85, y: 0.1 }, HINT = "Pull the face till it's the picture", HINT_PAD = "Hold and pull the face till it's the picture";
const WIDE = { chin: 0.35, top: 0.42, hair: 0.6, smile: 0.12 };      // how far to each side of its middle a place can be taken
const pick = a => a[Math.floor(Math.random() * a.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v));
const _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), H3 = [0, 0, 0];

/** The picture they brought: somebody who looks just like them, with the face they want, photographed against a colored card. → a canvas */
export function photograph(rt, c, f, rows = 1) {
    const cv = document.createElement("canvas"); cv.width = 280; cv.height = 350; const g = cv.getContext("2d"); g.fillStyle = "#FFFDF7"; g.fillRect(0, 0, 280, 350); g.fillStyle = c.want.card; g.fillRect(14, 14, 252, 268);
    const R = ctx.renderer; let p = null, F = null, card = null;
    try {
        p = c.spawn ? c.spawn() : spawnPerson(c.key, { colors: c.colors }); p.idleOn = false; p.obj.position.set(0.4, 0, 0.3); p.obj.rotation.y = Math.PI;      // (in the middle of the room, in the room's own light, the card right behind)
        rt.set.scene.add(p.obj); p.update(0, { idle: false }); p.obj.updateMatrixWorld(true); F = wear(p, f, { template: models[c.key], colors: c.colors, rows }); if (p.doll) { p.doll.lod(0); p.doll.face(0, 8); } if (p.handOff) p.handOff(); if (p.cloth) p.cloth(0.03); p.obj.updateMatrixWorld(true);
        card = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: c.want.card })); card.position.set(0.4, 1.5, 0.95); card.rotation.y = Math.PI; rt.set.scene.add(card);
        const cam = new THREE.PerspectiveCamera(24, 252 / 268, 0.1, 8); cam.position.set(0.4, 1.6, -1.48); cam.lookAt(0.4, 1.575, 0.3); cam.updateMatrixWorld();
        const pr = R.getPixelRatio(), D = R.domElement, h = Math.min(268, Math.floor(D.height / pr), Math.floor(D.width / pr)), w = Math.floor(h * 252 / 268), vp = new THREE.Vector4(), sc = new THREE.Vector4(), st = R.getScissorTest(), rtg = R.getRenderTarget(); R.getViewport(vp); R.getScissor(sc);
        const bg = rt.set.scene.background, fog = rt.set.scene.fog; rt.set.scene.fog = null;
        R.setRenderTarget(null); R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setScissorTest(true);
        try { ctx.drawCorner(rt.set.scene, cam, Math.round(h * pr)); g.drawImage(D, 0, D.height - Math.round(h * pr), Math.round(w * pr), Math.round(h * pr), 14, 14, 252, 268); } finally { rt.set.scene.background = bg; rt.set.scene.fog = fog; R.setViewport(vp); R.setScissor(sc); R.setScissorTest(st); R.setRenderTarget(rtg); }
        if (ctx.uncorner) ctx.uncorner();
    } catch (e) { console.error("[drlulu] picture", e); } finally { if (F) F.drop(); if (p) p.obj.removeFromParent(); if (card) { card.removeFromParent(); card.geometry.dispose(); card.material.dispose(); } }
    g.fillStyle = "#4E342E"; g.textAlign = "center"; g.textBaseline = "middle"; let s = 34; do g.font = `700 ${s}px Fredoka, Arial, sans-serif`; while (g.measureText(c.want.cap).width > 240 && --s > 10); g.fillText(c.want.cap, 140, 317);
    return cv;
}
/** A point of the head (clay.js units) in the world, wherever they sit and however they lean. */
export function headWorld(F, u, out) { if (F.toWorld) return F.toWorld(out.set(u[0] * F.frame.r, u[1] * F.frame.r + F.frame.y, u[2] * F.frame.r));
    const B = F.p.limbs.Body, b = B.userData.basePos, H = F.frame; B.updateWorldMatrix(true, false); return out.set(u[0] * H.r + H.x - b.x, u[1] * H.r + H.y - b.y, u[2] * H.r + H.z - b.z).applyMatrix4(B.matrixWorld); }

/** c: people.js › customer · o: { rows, target (instead of the picture's), only (zones she may touch), card: false = no picture, judge(f) → 0…1 } → { f, q, pulls, quit } */
export async function shape(rt, c, q, F, o = {}) {
    const want = o.target || c.target, f = (o.start || c.base).slice(), shown = f.slice(), vel = new Array(N).fill(0), judge = o.judge || (g => close(g, c.base, want)), L = rt.lulu.obj, cam = rt.set.camera, fov0 = cam.fov, zones0 = o.only || ZONES;
    const pic = o.card === false ? null : canvasPlane(rt.set, 0.44, 0.55, () => { }, { px: 280, lit: true }); let shot = null;
    if (pic) { shot = (o.snap || photograph)(rt, o.photo || c, want); pic.redraw && 0; const m = pic.mesh.material, tex = new THREE.CanvasTexture(shot); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; rt.own(tex); m.map = tex; if (m.emissiveMap) m.emissiveMap = tex; m.needsUpdate = true; rt.add(pic.mesh); pic.mesh.rotation.y = Math.PI; }
    const ring = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.036, 0.0075, 8, 24)), rt.own(new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false, depthTest: false, transparent: true }))); ring.renderOrder = 9; ring.visible = false; rt.add(ring);
    const S = { zones: zones0, t: 0, z: null, side: 0, warm: 0, pulls: 0, went: 0, cur: { x: 0.35, y: -0.2 }, pad: false, down: false, over: 0, said: {}, sayT: 0, sneeze: c.sneeze ? 7 + c.sneeze * 16 : 0, ah: 0, quit: false, tap: 0, press: false, last: null, f, want, F, look: new THREE.Vector3(), dirty: true, squeak: 0 };
    rt.data.clay = S; q.p.idleOn = false; const staged = rt.staged; rt.staged = true; try { H.roomSignHide(); } catch (e) { /* no sign up */ }
    const mouth = new THREE.Object3D(); rt.add(mouth);
    const C = new THREE.Vector3(), from = new THREE.Vector3(), look = new THREE.Vector3(); headWorld(F, [0, 0.05, 0], C); const rad = F.frame.r;
    const say = (l, k = "x", s = 2) => { if (S.sayT > S.t && k !== "ah") return; S.sayT = S.t + s + 1.2; rt.bubble(l, mouth, s, { hold: true }); };
    // ── where the lens stands: straight in front; the picture over the head on a phone held upright, beside it otherwise ──
    const lens = (r, dt, snap) => {
        const asp = innerWidth / Math.max(1, innerHeight), tall = asp < 0.9, k = snap ? 1 : 1 - Math.exp(-dt * 4.5), fov = 38, T = Math.tan(fov * Math.PI / 360), wd = tall ? 1.0 : 1.12 * asp, d = Math.min(3.3, wd / asp / 2 / T);
        from.set(C.x + (tall ? 0 : 0.1), C.y + (tall ? 0.3 : 0.12), C.z - d); look.set(C.x + (tall ? 0 : 0.1), C.y + (tall ? 0.16 : 0.03), C.z); cam.position.lerp(from, k); r.camLook.lerp(look, k); cam.lookAt(r.camLook); cam.fov += (fov - cam.fov) * k; cam.updateProjectionMatrix();
        if (pic) { const e = 1 - Math.exp(-dt * 6), s = tall ? 1.2 : 1.12; pic.mesh.position.lerp(_v.set(C.x + (tall ? 0.16 : 0.78), C.y + (tall ? 0.72 : 0.06), C.z - 0.05), snap || S.t < 0.05 ? 1 : e); pic.mesh.scale.setScalar(s); pic.mesh.rotation.z = Math.sin(S.t * 1.1) * 0.015; }
        mouth.position.set(C.x, tall ? C.y - 2.95 : C.y - 1.0, C.z - 0.35);      // (upright: on the chest; over the head it lay on the picture she copies)
        S.perPx = 2 * d * T / innerHeight / rad; return true;
    };
    rt.camFn = lens;
    // ── the finger ──
    const holds = {}, spotOf = z => { holdAt(z, shown, H3); (holds[z] || (holds[z] = { u: [0, 0, 0], v: new THREE.Vector3(), p: new THREE.Vector3() })).u = H3.slice(); headWorld(F, H3, holds[z].v); holds[z].p.copy(holds[z].v).project(cam); return holds[z]; };
    /** The place nearest to a point: at(h) → [dx, dy] from a hold, in head units. The chin, the forehead and the hair are broad: they can be taken by an end. null = nobody's face. */
    const nearest = (at, max) => { let b = null, bd = max; for (const z of S.zones) { const [x, y] = at(spotOf(z)), d = Math.hypot(Math.max(0, Math.abs(x) - (WIDE[z] || 0)), y) * (/brow|smile/.test(z) ? 0.85 : 1); if (d < bd) { bd = d; b = z; S.rel = x; } } return b; };
    const near = (x, y) => nearest(h => [(x - (h.p.x + 1) / 2 * innerWidth) * S.perPx, -(y - (1 - h.p.y) / 2 * innerHeight) * S.perPx], 0.62), nearCur = () => nearest(h => [S.cur.x - h.u[0], S.cur.y - h.u[1]], 0.7);
    const grab = z => { S.z = z; S.side = /brow/.test(z) ? cl(S.rel * (/L$/.test(z) ? -1 : 1) / 0.215, -1, 1) : Math.abs(S.rel) < 0.17 ? 0 : S.rel < 0 ? -1 : 1;      // (taken in the middle: whichever way she pulls, it gets wider)
        S.went = 0; S.squeak = 0; tone(190, 0.09, "sine", 0.09, 240); if (rt.lulu.act && S.pulls === 0) say(pick(CHAIR.sit)); };
    const move = (dx, dy) => { if (!S.side && !/[LR]$/.test(S.z) && dx) S.side = dx < 0 ? -1 : 1; const w = pull(f, S.z, dx, dy, S.side, 1 + S.warm * 0.9); S.went += w; S.dirty = true; if ((S.squeak += w) > 0.22) { S.squeak = 0; tone(150 + 260 * Math.random(), 0.07, "sine", 0.07, 120 + 300 * Math.random()); noise(0.05, 0.03, 700); } };
    const drop = () => { if (!S.z) return; if (S.went > 0.05) { S.pulls++; const k = S.z.replace(/[LR]$/, ""); if (!S.said[k] && CHAIR.pull[k] && S.sayT < S.t) { S.said[k] = 1; say(pick(CHAIR.pull[k])); } tone(300, 0.06, "sine", 0.06, 170); if (ctx.G && /^(Hold and p|P)ull the face/.test(ctx.G.hint || "")) ctx.G.hint = ""; } S.z = null; };
    const pd = e => { if (S.over || ctx.dialogOpen || (e.target && e.target.closest && e.target.closest("button"))) return; const z = near(e.clientX, e.clientY); if (!z) return; S.down = true; S.pad = false; S.last = [e.clientX, e.clientY]; grab(z); e.preventDefault(); e.stopPropagation(); };
    const pm = e => { if (S.over) return; if (!S.down) { if (e.pointerType === "mouse") { S.hover = near(e.clientX, e.clientY); S.pad = false; } return; } if (S.z) move((e.clientX - S.last[0]) * S.perPx, -(e.clientY - S.last[1]) * S.perPx); S.last = [e.clientX, e.clientY]; e.stopPropagation(); };
    const pu = () => { if (S.down) { S.down = false; drop(); } };
    const EV = [["pointerdown", pd], ["pointermove", pm], ["pointerup", pu], ["pointercancel", pu]]; for (const [n, h] of EV) addEventListener(n, h, true); rt.onGone(() => { for (const [n, h] of EV) removeEventListener(n, h, true); });
    if (o.hint) { if (ctx.G) ctx.G.hint = o.hint; } else if (ctx.G) ctx.G.hint = input.device === "gamepad" || input.device === "keyboard" ? HINT_PAD : HINT;
    const sd = o.side || -1, home = { x: CH.x + 0.52 * sd, z: CH.z - 0.24 };
    await rt.runMode({
        up: "ENOUGH", prompt: () => (S.over || S.pulls < 1 || o.quiet ? "" : "That's a face"),
        update(r, dt, P) {
            S.t += dt; q.p.obj.rotation.y = Math.PI; q.p.gaze = null; q.p.lookTurn = 0; L.position.set(home.x, 0, home.z); L.rotation.y = Math.atan2(CH.x - home.x, CH.z - home.z);
            // the stick: a hand that wanders over the face; ✋ held takes hold, a tap of it (nothing pulled) is "that's a face"
            const mx = input.moveX || 0, my = input.moveY || 0, on = Math.hypot(mx, my) > 0.15, held = !!input.interactHeld;
            if (!S.over && !S.down) {
                if (on || held) S.pad = S.pad || on;
                if (S.pad && held) { if (!S.z && !S.press) { const b = nearCur(); S.press = true; S.tap = S.t; if (b) grab(b); } if (S.z && on) { move(mx * dt * 0.62, -my * dt * 0.62); S.cur.x = holds[S.z].u[0]; S.cur.y = holds[S.z].u[1]; } }
                else { if (S.z) { const quick = S.t - S.tap < 0.3 && S.went < 0.03; drop(); if (quick && S.pulls > 0) S.finish = true; } S.press = false; if (S.pad && on) { S.cur.x = cl(S.cur.x + mx * dt * 1.5, -1.35, 1.35); S.cur.y = cl(S.cur.y - my * dt * 1.5, -1.5, 1.6); } }
            }
            // warm hands
            S.warm = cl(S.warm + (S.z ? dt * 0.3 : -dt * 0.45), 0, 1); if (S.warm > 0.7) { sag(f, dt * 0.22 * (S.warm - 0.6) / 0.4); S.dirty = true; if (!S.said.warm) { S.said.warm = 1; S.sayT = 0; say(pick(CHAIR.warm)); } }
            // Ah… ah…
            if (S.sneeze && S.pulls > 0 && !S.over && (S.sneeze -= dt) <= 0) { S.sneeze = 0; S.ah = 1.5; say(pick(CHAIR.ah), "ah", 1.3); if (q.p.act) q.p.act("sniff", 1.4); tone(420, 0.5, "sine", 0.05, 560); }
            if (S.ah && (S.ah -= dt) <= 0) { S.ah = 0; const z = S.z; say(pick(CHAIR.choo), "ah", 1); noise(0.28, 0.2, 1500); if (z) { pull(f, z, (S.side || 1) * 0.16, (Math.random() < 0.5 ? -1 : 1) * 0.2, S.side); S.hit = z; } for (let i = 0; i < N; i++) vel[i] += (Math.random() - 0.5) * 9; S.dirty = true; r.burst({ x: C.x, y: C.y, z: C.z - 0.25 }, ["#FFFFFF", "#E0F2F1", "#D7CCC8"], 14, 2.2, 0.03); }
            // the clay: it wobbles after her hand
            let move_ = 0; for (let i = 0; i < N; i++) { vel[i] += (f[i] - shown[i]) * 420 * Math.min(dt, 0.033); vel[i] *= Math.exp(-dt * 17); shown[i] = cl(shown[i] + vel[i] * Math.min(dt, 0.033), -1.12, 1.12); move_ += Math.abs(vel[i]) * 0.02 + Math.abs(f[i] - shown[i]); }
            if (S.dirty || move_ > 0.004) { F.set(shown, o.rows || 1); S.dirty = false; }
            // her hand, and the ring that says where it would take hold
            const z = S.z || (S.over ? null : S.pad ? nearCur() : S.hover);
            ring.visible = !!z; if (z) { const h = spotOf(z); ring.position.copy(h.v); ring.position.z -= 0.03; ring.scale.setScalar(S.z ? 0.8 : 1 + Math.sin(S.t * 6) * 0.07); ring.material.color.setRGB(1, 1 - S.warm * 0.55, S.z ? 0.35 : 1); }
            const hp = z && spotOf(z).v, B = S.h || (S.h = { x: C.x - 0.35, y: C.y - 0.35, z: C.z - 0.3, w: 1, lean: 0.12, left: sd < 0 }), e = 1 - Math.exp(-dt * 12); if (hp) { B.x += (hp.x - 0.03 - B.x) * e; B.y += (hp.y - B.y) * e; B.z += (hp.z - 0.05 - B.z) * e; } else { B.x += (C.x - 0.33 - B.x) * e * 0.4; B.y += (C.y - 0.4 - B.y) * e * 0.4; B.z += (C.z - 0.3 - B.z) * e * 0.4; } B.w = S.over ? Math.max(0, B.w - dt * 3) : 1; rt.lulu.hand = B;
            if (S.over) return (S.over += dt) > 0.35;
            if (P.back && S.t > 0.5) { if (S.pulls < 1 || o.quiet) { S.quit = true; return true; } S.finish = true; }
            if ((S.finish || (P.interact && !o.quiet && !S.pad && !S.down)) && (S.pulls > 0 || S.finish === 2) && S.t > 0.8) { drop(); S.over = 0.001; ring.visible = false; tone(520, 0.08, "triangle", 0.1); tone(780, 0.14, "triangle", 0.1, 0, 0.08); }
            return false;
        },
    });
    for (const [n, h] of EV) removeEventListener(n, h, true); if (ctx.G && (/pull the face|Pull the face/.test(ctx.G.hint || "") || ctx.G.hint === o.hint)) ctx.G.hint = ""; rt.lulu.hand = null; ring.removeFromParent(); if (rt.disposed) return { quit: true };
    F.set(f, o.rows || 1); q.p.idleOn = true;
    return { f, q: judge(f), pulls: S.pulls, quit: S.quit, pic, mouth, off() { mouth.removeFromParent(); rt.staged = staged; if (pic) pic.mesh.removeFromParent(); if (rt.camFn === lens) rt.camFn = null; cam.fov = fov0; cam.updateProjectionMatrix(); } };
}
