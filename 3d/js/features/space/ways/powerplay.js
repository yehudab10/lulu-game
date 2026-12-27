// features/space/ways/powerplay.js: ✂️ 📸 🏷️ three favors done to her because she's somebody: a bench wants its ribbon cut, the paper wants a picture that ends rather high up, and a name comes off a seat. Somebody is sore about each (power.js).
import * as THREE from "three";
import { ctx } from "../../../core/ctx.js";
import { saveSoon } from "../../../core/save.js";
import { play, snd, clamp, mix, ease, toward, pick, tall, board, font, calm } from "./stage.js";
import { PLACES, RIB, TAPE as T$ } from "./ways-data.js";
import { RIBBON, PHOTO, TAPE } from "./scene-lines.js";
import { POWER } from "./ways-lines.js";
import { tell, need } from "./talk.js";
import { PW, mind, even } from "./power.js";
import { PAINT } from "../data.js";
import { word } from "./rules.js";
import * as Floor from "./floor.js";

const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), COLS = [PAINT.tomato, PAINT.mustard, PAINT.teal, "#F28CA8", "#8FC7E8"];

/** The bench itself, with its little plate (it stays, once it's open: yard.js). */
export function bench(k) { for (const s of [-1, 1]) { k.box(0.08, 0.46, 0.44, PAINT.teal, s * 0.78, 0.23, 0); k.box(0.08, 0.6, 0.07, PAINT.teal, s * 0.78, 0.74, -0.2, { rx: -0.12 }); } for (let i = 0; i < 3; i++) k.box(1.8, 0.05, 0.12, "#C98A4B", 0, 0.48, -0.13 + i * 0.145); for (let i = 0; i < 2; i++) k.box(1.8, 0.14, 0.045, "#C98A4B", 0, 0.72 + i * 0.19, -0.2 - i * 0.03, { rx: -0.12 }); k.box(0.42, 0.12, 0.02, PAINT.mustard, 0, 0.92, -0.19, { rx: -0.12 }); }

// ══ ✂️ THE RIBBON ══ three of them, each livelier than the one before; the scissors are as long as her arm; he hasn't finished talking.
export function ribbon(o = {}) {
    const up = tall();
    return play({
        id: "ribbon", at: PLACES.ribbon, ask: o.quiet ? null : ["zev", RIBBON.ask], word: "Cut", hang: 2.4,
        build(S) {
            const W = S.W = up ? 0.92 : 1.3; S.thing(bench, "RibbonBench").position.set(0, 0, -1.35);
            S.thing(k => { for (const s of [-1, 1]) { k.cyl(0.035, 0.035, 1.45, "#A9743F", s * W, 0.72, 0.1, {}, 10); k.cyl(0.13, 0.15, 0.06, "#8A5A3B", s * W, 0.03, 0.1, {}, 16); k.ball(0.065, PAINT.mustard, s * W, 1.48, 0.1, {}, 14); } }, "RibbonPosts");
            // three ribbons: strips whose corners are moved by hand
            S.rib = [PAINT.tomato, PAINT.teal, "#D6336C"].map((c, i) => { const n = 28, g = new THREE.PlaneGeometry(1, 0.075, n, 1), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, side: 2 })); m.userData.own = true; m.castShadow = true; m.frustumCulled = false; m.userData.i = i; m.name = "SpaceHeld"; S.add(m); return m; });
            // the scissors: two blades on a pin, two big rings
            S.sc = new THREE.Group(); S.G.add(S.sc); S.junk.push(S.sc); S.blade = [-1, 1].map(s => { const g = S.thing(k => { k.box(0.055, 0.46, 0.014, "#DDE3E7", s * 0.008, 0.25, s * 0.009, { m: "shiny" }); k.cone(0.036, 0.12, "#DDE3E7", s * 0.008, 0.53, s * 0.009, { sz: 0.25, m: "shiny" }, 4); k.box(0.045, 0.2, 0.03, PAINT.mustard, 0, -0.09, s * 0.009); k.torus(0.085, 0.022, PAINT.mustard, s * -0.05, -0.27, s * 0.009, {}, 6.283, 18); }, "SpaceHeld"); S.sc.add(g); return g; }); S.thing(k => k.cyl(0.024, 0.024, 0.05, PAINT.tomato, 0, 0, 0, { rx: Math.PI / 2 }, 12), "SpaceHeld"); S.sc.add(S.G.children[S.G.children.length - 1]);
            const n = 90, im = S.conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.03), new THREE.MeshStandardMaterial({ side: 2, roughness: 0.7 }), n); im.userData.own = true; im.frustumCulled = false; im.name = "SpaceHeld"; im.count = 0; S.add(im); S.cf = [];
            S.her = { x: up ? -0.52 : -0.42, z: 0.62, y: 0, h: Math.PI * 0.86, opts: {} }; S.zev = S.person("zev", { x: up ? 0.52 : 0.95, z: -0.42, h: -0.12 }); S.besen = S.person("besen", { x: up ? 0.02 : -1.85, z: -0.85, h: up ? 0.05 : 0.5 }); if (up) S.besen.sayY = 2.05; else { S.person("faivish", { x: 0.2, z: -0.95, h: 0.02 }); S.person("tzenner", { x: 1.75, z: -0.95, h: -0.4 }); }
        },
        start(S) { S.y = 1.1; S.k = 0; S.nth = 0; S.bad = 0; S.pt = 0; S.snip = 0; S.talk = 1.2; S.open = 1; S.gone = [0, 0, 0]; },
        ry(S, i) { return 1.1 + Math.sin(S.t * RIB.speed[i] + i * 1.7) * RIB.amp[i] + Math.sin(S.t * RIB.speed[i] * 2.3) * RIB.amp[i] * 0.3; },
        step(S, dt, I) {
            S.pt += dt; const u = S.under("z", 0.1); let ty = S.y; if (I.bot) ty = I.bot.y; else if (I.stick) ty = S.y + I.y * dt * 1.6; else if (u && (I.down || I.on)) ty = u.y; S.y = toward(S.y, clamp(ty, 0.6, 1.6), dt, 16); S.snip = Math.max(0, S.snip - dt * 3.2);
            const go = I.ok || (S.wasDown && !I.down) || (I.bot && I.bot.cut); S.wasDown = I.down; S.tell(RIBBON.how); if ((S.talk -= dt) < 0 && S.nth < 3) { S.talk = 4.4; S.sp = ((S.sp ?? -1) + 1) % RIBBON.speech.length; S.zev.say(RIBBON.speech[S.sp], 3); S.zev.act("explain") || S.zev.act("point"); }
            if (go && S.snip <= 0 && S.nth < 3 && S.pt > 0.5) {
                S.snip = 1; snd.clank(); const i = S.nth, d = Math.abs(S.y - this.ry(S, i));
                if (d < RIB.catch) { S.gone[i] = S.t; S.nth++; snd.good(); S.talk = 2.2; S.zev.say(RIBBON.hit[i], 1.6); for (const c of S.cast) if (c.id !== "besen") c.act("clap"); if (S.nth === 3) { const g = clamp(1 - S.bad * 0.17, 0.1, 1); S.pop = S.t; snd.done(); S.me.act("cheer"); setTimeout(() => S.besen && S.cast.length && !S.done && (S.done = 1, S.besen.say(RIBBON.confetti, 2.6), S.besen.act("facepalm")), 1000); S.end({ grade: g, miss: S.bad }); } }
                else { S.bad++; snd.whoosh(); const tie = S.bad === 2; S.zev.say(RIBBON.miss[(S.bad - 1) % 3], 1.8); S.talk = 2.6; if (tie) S.zev.act("panic"); if (S.bad >= 9) { S.gone[i] = S.t; S.nth++; if (S.nth === 3) { S.pop = S.t; S.end({ grade: 0.1, miss: S.bad }); } } }
            }
        },
        after: true,
        late(S, dt) {
            const W = S.W; for (const m of S.rib) { const i = m.userData.i, g = S.gone[i], shown = i === S.nth || g; m.visible = !!shown; if (!m.visible) continue; const p = m.geometry.attributes.position, n = 28; const base = this.ry(S, i), fall = g ? S.t - g : 0; for (let j = 0; j <= n; j++) { const k = j / n, x0 = mix(-W, W, k), side = k < 0.5 ? -1 : 1, near = 1 - Math.min(1, Math.abs(k - 0.5) * 2); let x = x0, y = mix(1.32, base, Math.sin(k * Math.PI)) + Math.sin(S.t * 5 + k * 9) * 0.012 * near, z = 0.1 + Math.sin(S.t * 3.1 + k * 7) * 0.05 * near; if (g) { const f = ease(fall / 0.75), l = near * W, sw = Math.sin(fall * 5) * Math.exp(-fall * 1.6) * 0.35; x = mix(x0, side * (W - 0.02) - side * l * (0.1 + sw * 0.5), f); y = mix(y, 1.32 - l * 0.97, f); z = 0.1 + i * 0.03 + l * sw * 0.4; } for (const r of [0, 1]) p.setXYZ(r * (n + 1) + j, x, y + (r ? -0.0375 : 0.0375), z); } if (g && !m.userData.two) { m.userData.two = 1; m.geometry.setIndex([...m.geometry.index.array].filter((_, q) => { const c = Math.floor(q / 6); return c !== 13 && c !== 14; })); } p.needsUpdate = true; m.geometry.computeVertexNormals(); }
            // she holds them out before her, a hand in each ring
            const a = 0.34 * (S.snip > 0 ? Math.abs(1 - Math.sin(clamp((1 - S.snip) * 1.6, 0, 1) * Math.PI)) : 1), sx = S.her.x + (tall() ? 0.4 : 0.42), sy = S.y - 0.02; S.sc.visible = !S.pop || S.t - S.pop < 0.5; S.sc.position.set(sx, sy - 0.12, 0.42); S.sc.rotation.set(-1.18, 0, 0); S.blade[0].rotation.z = a; S.blade[1].rotation.z = -a; if (S.sc.visible) { S.hand(sx + 0.08 + a * 0.3, sy - 0.2, 0.66, 1, false, 0.05); S.me.hand2 = null; } else S.noHand();
            if (S.pop && !S.cf.length) for (let i = 0; i < 90; i++) S.cf.push({ x: (Math.random() - 0.5) * 0.4, y: 1.5, z: -0.2, vx: (Math.random() - 0.5) * 3, vy: 2.2 + Math.random() * 2.4, vz: (Math.random() - 0.3) * 2, a: Math.random() * 6, w: 3 + Math.random() * 8 }); if (S.cf.length) { const im = S.conf; im.count = S.cf.length; S.cf.forEach((c, i) => { c.vy = Math.max(-0.9, c.vy - 6 * dt); c.vx *= Math.exp(-1.2 * dt); c.vz *= Math.exp(-1.2 * dt); c.x += c.vx * dt; c.y = Math.max(0.02, c.y + c.vy * dt); c.z += c.vz * dt; if (c.y > 0.03) c.a += c.w * dt; im.setMatrixAt(i, _m.compose(_v.set(c.x, c.y, c.z), _q.setFromEuler(_e.set(c.y > 0.03 ? c.a : -Math.PI / 2, c.a, 0)), _s.set(1, 1, 1))); if (!S.col) im.setColorAt(i, new THREE.Color(COLS[i % 5])); }); S.col = 1; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
        },
        cam(S, up) { const c = Math.sin(S.t * 0.4) * 0.03; return up ? { from: [0.62 + c, 1.95, 3.95], look: [0.02, 1.02, -0.2], fov: 48, rate: 4 } : { from: [0.3 + c, 1.7, 3.3], look: [0.1, 1.05, -0.2], fov: 44, rate: 4 }; },
        bot(S, I, q) { const y = this.ry(S, Math.min(2, S.nth)); S.bw = (S.bw || 0) + 1 / 30; I.bot = { y: y + (q < 0.7 ? Math.sin(S.t * 3) * 0.2 * (1 - q) : 0), cut: S.bw > 1.3 && (S.bw = 0, true) }; },
    });
}

// ══ 📸 THE PICTURE ══ the lens is Faivish's, and he has a cold. She slides into the frame, she strikes something; what he gets is really what he got.
const POSES = ["wave", "cheer", "show", "salute", "point"];
export function photo(o = {}) {
    return play({
        id: "photo", at: PLACES.photo, ask: o.quiet ? null : ["faivish", PHOTO.ask], word: "Pose", hang: 0.5,
        build(S) {
            S.her = { x: -0.6, z: 0, y: 0, h: 0, opts: {} }; S.thing(k => { k.box(2.4, 0.03, 0.1, PAINT.mustard, 0, 0.03, 0.35); k.box(0.1, 0.031, 0.5, PAINT.mustard, 0, 0.03, 0.1); }, "PhotoMark"); S.tz = S.person("tzenner", tall() ? { x: 0.8, z: -1.2, h: -0.3 } : { x: 1.25, z: -0.7, h: -0.35 });
            S.rt = new THREE.WebGLRenderTarget(384, 384, { samples: 2 }); S.rt.texture.colorSpace = THREE.SRGBColorSpace; const mat = new THREE.MeshBasicMaterial({ map: S.rt.texture, toneMapped: false }); S.card = new THREE.Group(); const back = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.6), new THREE.MeshBasicMaterial({ color: "#FFFDF6" })), pic = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.44), mat); back.userData.own = pic.userData.own = true; pic.position.set(0, 0.05, 0.004); S.card.add(back, pic); S.card.visible = false; S.add(S.card);
            // the frame he looks through: four corners that swim with his hands
            S.fr = new THREE.Group(); const cm = new THREE.MeshBasicMaterial({ color: PAINT.tomato, toneMapped: false }); for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) for (const h of [0, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(h ? 0.03 : 0.2, h ? 0.2 : 0.03, 0.01), cm); m.userData.own = true; m.position.set(x * (0.46 - (h ? 0 : 0.085)), y * (0.66 - (h ? 0.085 : 0)), 0); S.fr.add(m); } S.add(S.fr);
        },
        start(S) { S.n = 0; S.pt = 0; S.ph = "count"; S.fx = 0.4; S.got = 0; S.pose = -9; },
        step(S, dt, I) {
            S.pt += dt; const H = S.her, u = S.under("z", 0); let tx = H.x; if (I.bot) tx = I.bot.x; else if (I.stick) tx = H.x + I.x * 0.6; else if (u && I.down) tx = u.x; const v = clamp((tx - H.x) * 5, -1.9, 1.9); H.x = clamp(H.x + v * dt, -1.1, 1.1); H.vv = Math.abs(v) > 0.25 ? Math.abs(v) : 0; H.h = toward(H.h, clamp(v * 0.7, -1.2, 1.2), dt, 8);
            const sp = 0.8 + S.n * 0.35; S.fx = Math.sin(S.t * sp * 0.9) * 0.55 + Math.sin(S.t * sp * 2.1) * 0.12; S.fy = 1.32 + Math.sin(S.t * 1.3) * 0.04; S.tell(S.ph === "count" ? PHOTO.how : "");
            if (S.ph === "count") {
                if ((I.ok || I.tap || (I.bot && I.bot.pose)) && S.t - S.pose > 0.9) { S.pose = S.t; S.me.act(POSES[(S.n * 2 + (S.np = (S.np || 0) + 1)) % POSES.length], 1.6); snd.pop(); } if (S.pt > 2.4 && !S.c1) { S.c1 = 1; S.tz.say(PHOTO.count[S.n % 3], 1.3); snd.tick(0.2); } if (S.pt > 3.1 && S.c1 === 1) { S.c1 = 2; snd.tick(0.5); }
                if (S.pt > 3.9) { const off = Math.abs(H.x - S.fx), live = S.t - S.pose < 1.7, k = clamp(1.25 - off / 0.42, 0, 1) * (live ? 1 : 0.6); S.got += k; S.snap = 1; S.flash = 1; snd.bell(); snd.clank(); S.ph = "look"; S.pt = 0; S.said = k > 0.75 ? PHOTO.got : off > 0.4 ? PHOTO.half : live ? PHOTO.got : PHOTO.stiff; }
            } else if (S.pt > 0.6 && S.said) { S.tz.say(S.said, 1.9); S.said = null; if (S.n === 2) S.tz.act("clap"); }
            if (S.ph === "look" && S.pt > 2.5) { S.n++; S.pt = 0; S.c1 = 0; if (S.n >= 3) { S.ph = "over"; S.end({ grade: clamp(S.got / 3, 0, 1) }); } else S.ph = "count"; }
        },
        after: true,
        end(S) { S.rt.dispose(); },
        late(S, dt) {
            S.fr.position.set(S.fx, S.fy, 0.45); S.fr.rotation.z = Math.sin(S.t * 1.7) * 0.03; S.fr.visible = S.ph === "count" && !S.snap; S.flash = Math.max(0, (S.flash || 0) - dt * 3);
            if (S.snap) { S.snap = 0; const r = ctx.renderer, c = S.eye || (S.eye = new THREE.PerspectiveCamera(40, 1, 0.1, ctx.camera.far)); S.w(S.fx * 0.9, 1.35, 3.1, c.position); c.up.set(0, 1, 0); c.lookAt(S.w(S.fx, 1.42, 0, _v)); c.updateMatrixWorld(true); S.card.visible = false; const was = r.getRenderTarget(), au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; try { r.setRenderTarget(S.rt); r.render(ctx.scene, c); } finally { r.setRenderTarget(was); r.shadowMap.autoUpdate = au; } S.shotAt = S.t; S.cx = S.her.x < 0.1 ? 0.42 : -0.72; }
            const on = S.shotAt && S.ph !== "count"; S.card.visible = !!on; if (on) { const k = ease((S.t - S.shotAt) / 0.5), up = tall(); S.card.position.set(up ? 0 : S.cx, mix(0.4, up ? 0.92 : 1.2, k), up ? 1.5 : 1.35); S.card.rotation.set(-0.06, up ? 0 : S.cx * -0.3, Math.sin(S.t * 1.4) * 0.03 - 0.05); S.card.scale.setScalar(up ? 1.0 : 1.1); }
            if (S.flash > 0.05 && !calm()) S.shake = 0.02;
        },
        cam(S, up) { const j = calm() ? 0 : 1, a = Math.sin(S.t * 1.9) * 0.03 * j, b = Math.sin(S.t * 2.7) * 0.02 * j; return up ? { from: [a, 1.25 + b, 4.3], look: [0, 1.6, 0], fov: 50, rate: 5 } : { from: [a, 1.3 + b, 3.7], look: [0, 1.5, 0], fov: 46, rate: 5 }; },
        bot(S, I, q) { I.bot = { x: S.fx + Math.sin(S.t * 2) * 0.5 * (1 - q), pose: S.ph === "count" && S.pt > 2.9 && Math.random() < q * 0.4 }; },
    });
}

// ══ 🏷️ THE TAPE ══ the back of a seat, a name on it, a name under her arm.
const TY = 0.9, strip = (S, name, ink, bg) => board(T$.w, 0.15, 640, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = "rgba(255,255,255,.25)"; for (let i = 0; i < 9; i++) g.fillRect(i * W / 9, 0, 3, H); g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "middle"; g.font = font(H * 0.72, 700); g.fillText(name, W / 2, H * 0.55); }, {});
export function tape(o = {}) {
    return play({
        id: "tape", at: PLACES.tape, ask: o.quiet ? null : ["zev", TAPE.ask], hang: 2.6,
        build(S) {
            // the seat on its trolley, its back to her: the back is where a name goes
            S.thing(k => { k.box(0.86, 1.02, 0.16, PAINT.cream, 0, 1.02, -0.12); k.box(0.74, 0.86, 0.04, "#2B7F7B", 0, 1.04, -0.03); for (const s of [-1, 1]) { k.box(0.09, 1.06, 0.2, PAINT.tomato, s * 0.45, 1.02, -0.12); k.cyl(0.055, 0.055, 0.14, "#23303A", s * 0.36, 0.375, 0.02, { rz: Math.PI / 2 }, 14); k.cyl(0.055, 0.055, 0.14, "#23303A", s * 0.36, 0.375, -0.66, { rz: Math.PI / 2 }, 14); } k.ball(0.3, PAINT.tomato, 0, 1.66, -0.14, { sy: 0.55, sz: 0.4 }, 20); k.box(0.98, 0.12, 0.8, PAINT.teal, 0, 0.44, -0.4); k.box(0.3, 0.12, 0.3, "#8D969D", 0, 0.38, -0.35); for (const [x, y] of [[-0.3, 1.4], [0.3, 1.4], [-0.3, 0.68], [0.3, 0.68]]) k.ball(0.022, PAINT.mustard, x, y, -0.005, {}, 8); }, "TapeSeat").position.y = -0.32;
            const g = new THREE.PlaneGeometry(T$.w, 0.15, 40, 1); S.old = strip(S, TAPE.name, "#2B4C7E", "#F4F1E6"); S.old.geometry.dispose(); S.old.geometry = g; S.old.position.set(0, TY, 0.0); S.add(S.old); { const b = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#E3DCC4", side: 1, roughness: 0.9 })); b.userData.own = true; b.name = "SpaceHeld"; S.old.add(b); } S.new = strip(S, TAPE.hers, "#D6336C", "#FFF3B8"); S.new.geometry.dispose(); S.new.geometry = g.clone(); S.new.position.set(0, TY, 0.006); S.new.visible = false; S.add(S.new); S.old.userData.flat = "#F4F1E6";
            S.shaya = S.person("shaya", { x: tall() ? 0.5 : 0.95, z: tall() ? -0.95 : -0.75, h: -0.4 }); S.bag = S.thing(k => { k.box(0.42, 0.34, 0.2, "#7B4B2A", 0, 0.2, 0); k.box(0.43, 0.05, 0.21, "#5E3517", 0, 0.24, 0); k.torus(0.08, 0.014, "#5E3517", 0, 0.38, 0, {}, 3.14, 12); k.box(0.2, 0.2, 0.12, "#EFE6CF", 0.32, 0.12, 0.06); }, "TapeBag"); S.bag.position.set(tall() ? 0.62 : 1.4, 0, tall() ? -0.2 : -0.35);
            S.her = { x: tall() ? -0.5 : -0.56, z: 0.2, y: 0, h: 1.75, opts: {} };
        },
        start(S) { S.k = 0; S.ph = "peel"; S.pt = 0; S.rip = 0; S.hx = -T$.w / 2; S.hot = 0; },
        step(S, dt, I) {
            S.pt += dt; const L = T$.w, u = S.under("z", 0.05); S.tell(S.ph === "peel" ? TAPE.how : S.ph === "stick" ? TAPE.how2 : "");
            let v = 0; if (I.bot != null) v = I.bot; else if (I.stick || (I.x && !I.down)) v = Math.max(0, I.x) * 0.5; else if (I.down && u) { const e = clamp((u.x + L / 2) / L, 0, 1.1) - S.k; v = clamp(e * 3.2, 0, 1.2); }
            if (S.ph === "peel") {
                if (S.stuck > 0) { S.stuck -= dt; v = 0; } S.v = toward(S.v || 0, v, dt, 10); S.k = clamp(S.k + S.v * dt / L * 0.44, 0, 1); S.hot = S.v > T$.fast ? S.hot + dt * (S.v - T$.fast) * 3.4 : Math.max(0, S.hot - dt * 0.7); if (S.v > 0.03 && (S.sq = (S.sq || 0) - S.v * dt) < 0) { S.sq = 0.03; snd.tick(clamp(S.hot * 2, 0, 1)); }
                if (S.hot > T$.tears * 2 && S.k < 0.96) { S.hot = 0; S.rip++; S.k = Math.max(0, S.k - 0.22); S.stuck = 0.8; snd.bad(); snd.whoosh(); S.say("lulu", TAPE.rip[S.rip % 2], 1.7); }
                if (S.k > 0.25 && !S.s1) { S.s1 = 1; S.shaya.say(TAPE.shaya[0], 2.4); S.shaya.act("panic"); } if (S.k > 0.65 && !S.s2) { S.s2 = 1; S.shaya.say(TAPE.shaya[1], 2.4); S.shaya.act("facepalm"); }
                if (S.k >= 1 || S.pt > 60) { S.k = 1; S.off = S.t; S.ph = "stick"; S.pt = 0; S.s = 0; S.v = 0; S.new.visible = true; snd.pop(); S.wasD = true; }
            } else if (S.ph === "stick") {
                if (S.wasD) { if (I.down) v = 0; else S.wasD = false; } if (I.bot == null && I.down && !S.wasD && u) v = clamp((clamp((u.x + L / 2) / L, 0, 1.1) - S.s) * 5, 0, 2); S.s = clamp(S.s + v * dt / L * 0.8, 0, 1); if (v > 0.05 && (S.sq -= v * dt) < 0) { S.sq = 0.06; snd.brush(); }
                if (S.s >= 1 || S.pt > 30) { S.s = 1; S.ph = "done"; const g = clamp(1 - S.rip * 0.24, 0.1, 1); S.shaya.say(TAPE.shaya[2], 3); S.shaya.act("shrug"); snd.done(); S.me.act("clap"); S.end({ grade: g, rip: S.rip }); }
            }
        },
        after: true,
        late(S) {
            const L = T$.w; const bend = (m, k, off) => { const p = m.geometry.attributes.position, n = 40, R = 0.055; for (let j = 0; j <= n; j++) { const s = j / n * L, e = k * L * 1.02 - s; let x = s, z = 0; if (e > 0) { const a = Math.min(e / R, Math.PI * 0.92), r = Math.max(0, e - R * Math.PI * 0.92); x = k * L * 1.02 - Math.sin(a) * R * -1 * 1 - 0; x = k * L * 1.02 + Math.sin(a) * R * 0.2 + r * 0.96; z = R * (1 - Math.cos(a)) + r * 0.28; } for (const q of [0, 1]) p.setXYZ(q * (n + 1) + j, x - L / 2 + off.x, (q ? -0.075 : 0.075) + off.y, z + off.z); } p.needsUpdate = true; m.geometry.computeVertexNormals(); };
            const O = { x: 0, y: 0, z: 0 }; if (S.off) { const t = S.t - S.off; O.x = t * 0.5; O.y = -t * t * 1.6; O.z = t * 0.6; S.old.visible = t < 0.8; } if (S.old.visible) bend(S.old, S.k, O);
            if (S.ph === "peel") { const x = S.k * L * 1.02 - L / 2 + Math.max(0, S.k * L - 0.17) * 0.96; S.hand(clamp(x, -L / 2, 0.12), TY, 0.1 + S.k * 0.14, 1, false, 0.08); } else if (S.ph === "stick") { const p = S.new.geometry.attributes.position, n = 40; for (let j = 0; j <= n; j++) { const s = j / n, a = Math.max(0, s - S.s); for (const q of [0, 1]) p.setXYZ(q * (n + 1) + j, s * L - L / 2, q ? -0.075 : 0.075, a * a * 0.5 + 0.0); } p.needsUpdate = true; S.new.rotation.z = -0.02 * S.rip; S.hand(Math.min(0.14, S.s * L - L / 2), TY, 0.06, 1, false, 0.08); } else S.noHand();
            S.shaya.p.lookAt(0, 0.4, 0.3);
        },
        cam(S, up) { const c = Math.sin(S.t * 0.4) * 0.02; return up ? { from: [c, 1.55, 3.2], look: [0, 1.12, -0.1], fov: 50, rate: 4 } : { from: [0.05 + c, 1.45, 2.5], look: [0.05, 1.08, -0.1], fov: 46, rate: 4 }; },
        bot(S, I, q) { I.bot = S.ph === "peel" ? (q > 0.6 ? 0.27 : 0.27 + (1 - q) * 0.9 * (Math.sin(S.t * 2) > 0 ? 1 : 0)) : 0.8; },
    });
}

// ── what they come to ──
const holy = async id => { if (!ctx.space.clock.rest()) return false; await tell(id, POWER.rest, "shrug"); return true; };
export async function ribbonDay() { if (await holy("zev")) return null; const S = PW.S; await need("npcMan", "npcWoman"); const r = await ribbon(); if (!r) return null; S.ribbon = 1; mind("besen", "ribbon"); saveSoon(); PW.note("ribbon", "cut", r); await tell("zev", RIBBON.end[word(r.grade)], "clap"); return r; }
/** The picture, then one more inside, in the chair. Somebody leans. */
export async function photoDay() {
    if (await holy("tzenner")) return null; const S = PW.S; await need("npcMan", "npcWoman"); const r = await photo(); if (!r) return null; await tell("tzenner", PHOTO.end, "point"); PW.note("photo", "seat", { role: "guest" });
    const out = await PW.board({ way: "photo", role: "guest" }); if (out && out.how === "home") { S.photo = 1; mind("yitta", "photo"); saveSoon(); await tell("faivish", PHOTO.after, "shrug"); } return out;
}
export async function tapeDay() { if (await holy("zev")) return null; const S = PW.S; await need("npcMan"); const r = await tape(); if (!r) return null; S.nephew = 1; S.tk = { way: "nephew", role: "guest" }; mind("shaya", "nephew"); saveSoon(); PW.note("nephew", "seat", { role: "guest" }); await tell("zev", TAPE.end[word(r.grade)], "nod"); return r; }
/** She sweeps up after herself, and Mrs. Besen forgives her. */
export async function sweepUp() { const r = await Floor.sweep({ quiet: true }); if (!r) return null; await even("besen"); return r; }
void pick;
