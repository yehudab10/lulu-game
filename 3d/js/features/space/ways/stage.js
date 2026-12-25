// features/space/ways/stage.js: 🎬 one played scene, in the real place: her hands on a thing, a person beside it, one shot. Every game of the ways stands on this: play({ at, build, start, step, cam, … }) → a promise of what step
// returned, or null when she walked away. The scene's own metres: x right, y up, z toward the lens' side; the group G carries them. A finger on the picture, the stick, the keys and a pad all arrive as one hand (I).
import * as THREE from "three";
import { ctx } from "../../../core/ctx.js";
import * as H from "../../../hud.js";
import { input, glyph, addTouchButton, rumble } from "../../../input.js";
import { spawnPerson } from "../../../core/people.js";
import { ensureModels, models } from "../../../models.js";
import { say as dlgSay, choose } from "../../../core/dialog.js";
import { Kit, disposeObj } from "../../decor/props.js";
import { coachOff } from "../../../core/coach.js";
import { save3d } from "../../../core/save.js";
import { tone, noise } from "../../interiors/fx.js";
import { WHO } from "../data.js";
import { siteDebug } from "../site/index.js";
import { ZEV } from "../../dealers/data.js";
import { MORE, UI } from "./ways-lines.js";

/** on: the scene she is in · bot: 0…1 = somebody plays it for her that well (tests, pictures) · quick: no waiting between lines (tests) · mute: nobody explains first (pictures) */
export const X = { on: null, bot: null, quick: false, mute: false, pick: null, last: null };
export const PEOPLE = Object.assign({ zev: { name: ZEV.name, emoji: ZEV.emoji, key: "npcMan", colors: { Top: "#1B1D22", Bottom: "#20242B", Hair: "#3B2A20" } } }, WHO, MORE);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, toward = (a, b, dt, r) => a + (b - a) * (1 - Math.exp(-r * dt));
export const pick = a => (Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a);
export const tall = () => !!ctx.camera && ctx.camera.aspect < 1;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/** 🔊 One place for every sound of the ways (features/space/after may take it over). */
export const snd = {
    good() { tone(784, 0.1, "triangle", 0.1); tone(1175, 0.16, "triangle", 0.1, 0, 0.09); }, bad() { tone(210, 0.2, "sawtooth", 0.05, 140); rumble(0.3, 0.2, 90); }, tick(k = 0) { tone(520 + k * 420, 0.035, "square", 0.035); },
    clank() { tone(640, 0.09, "triangle", 0.09, 300); tone(1480, 0.05, "sine", 0.05, 900); rumble(0.25, 0.35, 70); }, whoosh() { noise(0.25, 0.05, 900); }, wet() { noise(0.14, 0.07, 1700); tone(300, 0.08, "sine", 0.05, 160); }, brush() { noise(0.09, 0.028, 2600); }, bell() { tone(1318, 0.5, "sine", 0.12); tone(2637, 0.3, "sine", 0.05); },
    pop() { tone(420, 0.06, "sine", 0.12, 820); }, thud() { tone(90, 0.16, "sine", 0.2, 45); noise(0.08, 0.06, 300); rumble(0.5, 0.2, 90); }, hum(f = 110, v = 0.03) { tone(f, 0.12, "sawtooth", v, f); }, done() { [659, 784, 988, 1318].forEach((f, i) => tone(f, 0.14, "triangle", 0.09, 0, i * 0.08)); },
};

// ── the finger ──
const ptr = { down: false, px: 0, py: 0, x0: 0, y0: 0, tap: false, moved: 0, hover: false, t: 0 };
const free = e => !(e.target && e.target.closest && e.target.closest("button, a, input, #stickZone, #dialog"));
addEventListener("pointerdown", e => { if (!X.on || ctx.dialogOpen || !free(e)) return; ptr.down = true; ptr.px = ptr.x0 = e.clientX; ptr.py = ptr.y0 = e.clientY; ptr.moved = 0; ptr.t = 0; }, true);
addEventListener("pointermove", e => { if (!X.on) return; if (ptr.down) ptr.moved = Math.max(ptr.moved, Math.hypot(e.clientX - ptr.x0, e.clientY - ptr.y0)); if (ptr.down || e.pointerType === "mouse") { ptr.px = e.clientX; ptr.py = e.clientY; if (!ptr.down) ptr.hover = true; } }, true);
for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { if (ptr.down && ptr.moved < 14 && ptr.t < 0.45 && n === "pointerup") ptr.tap = true; ptr.down = false; }, true);
addTouchButton({ id: "spaceStop", emoji: "↩️", label: UI.stop, action: "back", visible: () => !!X.on && !X.on.stay && ctx.state === "footRun" && !ctx.dialogOpen });

// (in a scene the whole picture is hers to touch: no stick, no JUMP)
const css = document.createElement("style"); css.textContent = "body.space-way #stickZone, body.space-way #footPad { display: none !important; }"; document.head.appendChild(css);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Quaternion(), _ray = new THREE.Raycaster(), _pl = new THREE.Plane(), _n2 = new THREE.Vector2();

/** A person of the scene: stands, turns, talks, walks where he is told. In the scene's metres. */
class Cast {
    constructor(S, id, at) { const d = this.d = PEOPLE[id]; this.id = id; this.S = S; this.p = spawnPerson(d.key, { colors: d.colors, scale: d.scale || 1 }); this.at = { x: at.x, z: at.z, h: at.h || 0, y: at.y || 0 }; this.opts = {}; this.walk = null; this.talkT = 0; this.p.obj.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.G.add(this.p.obj); this.place(0); this.back = away(id); }
    place(dt) { const o = this.p.obj; let v = 0; if (this.walk) { const w = this.walk, dx = w.x - this.at.x, dz = w.z - this.at.z, l = Math.hypot(dx, dz); if (l < 0.06) { this.walk = null; if (w.h != null) this.at.h = w.h; if (w.then) w.then(); } else { v = Math.min(w.v || 1.5, l / Math.max(dt, 1e-3)); this.at.x += dx / l * v * dt; this.at.z += dz / l * v * dt; this.at.h = Math.atan2(dx, dz); } } o.position.set(this.at.x, this.at.y, this.at.z); if (dt > 0) o.rotation.y += wrap(this.at.h - o.rotation.y) * Math.min(1, dt * 8); else o.rotation.y = this.at.h; return v; }
    /** Something in the left hand, held before them (the right one talks): kit → void. `o`: { x, y, z, rx } in front of them. */
    hold(fn, o = {}) { this.prop = this.S.thing(fn, "SpaceHeld"); this.po = Object.assign({ x: 0.1, y: 1.12, z: 0.33, rx: -0.55 }, o); return this; }
    /** What they do while nothing is asked of them. */
    busy(...list) { this.does = list; this.doT = 1.5 + Math.random() * 3; return this; }
    /** A thing happened that nobody can watch calmly (not twice in the same breath). */
    wince(g = "flinch") { if ((this.winT || 0) > this.S.t) return; this.winT = this.S.t + 1.8; this.act(g); this.doT = 3; }
    held() { if (!this.prop) return; const q = this.po, a = this.p.obj.rotation.y, s = Math.sin(a), c = Math.cos(a), x = this.at.x + c * q.x + s * q.z, z = this.at.z - s * q.x + c * q.z; this.prop.position.set(x, this.at.y + q.y + Math.sin(this.S.t * 1.7 + this.at.x) * 0.008, z); this.prop.rotation.set(q.rx, a, 0, "YXZ"); this.S.G.localToWorld(_b.set(x, this.at.y + q.y - 0.05, z)); this.p.hand = { x: _b.x, y: _b.y, z: _b.z, w: 1, lean: 0, left: true }; }
    tick(dt) { const v = this.place(dt); this.talkT -= dt; if (this.does && !v && (this.doT -= dt) < 0) { this.doT = 3 + Math.random() * 3.5; this.act(pick(this.does)); } this.held(); this.p.update(dt, Object.assign({ walk: v, talk: this.talkT > 0 }, this.opts)); }
    say(t, sec = 2.4) { this.talkT = sec * 0.7; this.S.quiet(); try { ctx.foot.say(this.p.obj, pick(t), sec, this.sayY ? { own: true, y: this.sayY } : { own: true }); } catch (e) { /* no bubbles */ } }
    act(g, d) { this.p.act(g, d); }
    go(x, z, o = {}) { this.walk = Object.assign({ x, z }, o); }
    off() { this.back(); this.p.obj.removeFromParent(); }
}

/** The scene's kit for the game that runs in it. */
export class Stage {
    constructor(o, F) {
        this.o = o; this.F = F; this.me = F.lulu; this.site = ctx.space.site; this.t = 0; this.over = 0; this.res = undefined; this.cast = []; this.junk = []; this.stay = !!o.stay; this.shake = 0; this.her = { x: 0, z: 1, y: 0, h: Math.PI, opts: {}, v: 0 };
        const f = this.f = ctx.space.frame(), a = o.at, w = f.w(a.x, a.y || 0, a.z), G = this.G = new THREE.Group(); G.name = "SpaceWay_" + o.id; G.position.copy(w); G.rotation.y = f.h + (a.h || 0); G.updateMatrixWorld(true); ctx.scene.add(G);
        this.from = new THREE.Vector3(); this.look = new THREE.Vector3(); this.shot = { from: [0, 2, 4], look: [0, 1, 0], fov: 50, rate: 4 }; this.was = this.local(F.pos.x, F.pos.z); this.cold = true;
        this.I = { x: 0, y: 0, press: false, hold: false, down: false, on: false, px: 0, py: 0 };
    }
    local(x, z) { _a.set(x, 0, z); this.G.worldToLocal(_a); return { x: _a.x, z: _a.z }; }
    /** the scene's point in the world */
    w(x, y, z, out = new THREE.Vector3()) { return this.G.localToWorld(out.set(x, y, z)); }
    person(id, at) { const c = new Cast(this, id, at); this.cast.push(c); return c; }
    /** things: kit => void → a mesh in the scene (thrown away with it) */
    thing(fn, name = "SpaceThing", shadow = true) { const k = new Kit(); fn(k); const g = k.build(name, { shadow }); this.G.add(g); this.junk.push(g); return g; }
    add(o) { this.G.add(o); this.junk.push(o); return o; }
    /** Her hand (left: the other) goes to a point of the scene. */
    hand(x, y, z, w = 1, left = false, lean = 0.06) { this.G.localToWorld(_b.set(x, y, z)); this.me.hand = { x: _b.x, y: _b.y, z: _b.z, w, left, lean }; }
    /** One voice at a time: whoever speaks next has the air. */
    quiet() { if (ctx.foot.clearSay) { for (const c of this.cast) ctx.foot.clearSay(c.p.obj); if (this.t - (this.herSaid || -9) > 1.2) ctx.foot.clearSay(this.me.obj); } }
    noHand() { this.me.hand = null; }
    /** Where her palm is, in the scene. */
    palm(out = new THREE.Vector3(), left = false) { this.me.palm(out, left); return this.G.worldToLocal(out); }
    /** She walks there (or stands there now). */
    go(x, z, v = 2.2, h = null) { this.walk = { x, z, v, h }; }
    say(who, t, sec = 2.4) { if (who === "lulu" || !who) { this.herSaid = this.t; for (const c of this.cast) if (ctx.foot.clearSay) ctx.foot.clearSay(c.p.obj); try { ctx.foot.say(this.me.obj, pick(t), sec, { own: true, cls: "pink" }); } catch (e) { /* */ } } else who.say(t, sec); }
    /** What her hands do here: { touch, key, pad } or one text. */
    tell(o) { const t = !o ? "" : typeof o === "string" ? o : input.device === "touch" ? o.touch : o.key; if (t !== this.told) { this.told = t; H.prompt(t ? t.replace("{e}", glyph("interact")) : ""); } }
    dust(x, y, z, n = 3, c = [0.8, 0.76, 0.7], v = 0.5, size = 0.35) { const fx = ctx.car && ctx.car.fx; if (!fx) return; this.G.localToWorld(_b.set(x, y, z)); for (let i = 0; i < n; i++) fx.emit(_b.x + (Math.random() - 0.5) * 0.2, _b.y, _b.z + (Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * v, 0.3 + Math.random() * v, (Math.random() - 0.5) * v, size, 0.7, c); }
    /** The point under the finger on a plane of the scene (n: "y" = a floor at height d, "z" = a wall at depth d), or null. */
    under(n, d) {
        if (!(ptr.down || ptr.hover)) return null; const r = (ctx.renderer && ctx.renderer.domElement || document.querySelector("canvas")).getBoundingClientRect(); _n2.set((ptr.px - r.left) / r.width * 2 - 1, -(ptr.py - r.top) / r.height * 2 + 1); _ray.setFromCamera(_n2, ctx.camera);
        _d.set(n === "x" ? 1 : 0, n === "y" ? 1 : 0, n === "z" ? 1 : 0).applyQuaternion(this.G.getWorldQuaternion(_q)); this.G.localToWorld(_c.set(n === "x" ? d : 0, n === "y" ? d : 0, n === "z" ? d : 0)); _pl.setFromNormalAndCoplanarPoint(_d, _c); const hit = _ray.ray.intersectPlane(_pl, _c); return hit ? this.G.worldToLocal(_c).clone() : null;
    }
    end(v) { if (this.res === undefined) { this.res = v; this.over = this.o.hang != null ? this.o.hang : 0.6; if (X.quick) this.over = 0; } }
}

function read(S, dt, P) {
    const I = S.I; ptr.t += dt; const drag = ptr.down && ptr.moved > 6; I.down = ptr.down; I.on = ptr.down || ptr.hover; const r = 70; I.x = clamp((input.moveX || 0) + (drag ? (ptr.px - ptr.x0) / r : 0), -1, 1); I.y = clamp(-(input.moveY || 0) + (drag ? (ptr.y0 - ptr.py) / r : 0), -1, 1); I.stick = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.12; if (I.stick) ptr.hover = false;
    I.press = !!(P && (P.interact || P.confirm)) || ptr.tap; ptr.tap = false; I.hold = !!input.interactHeld || ptr.down; I.left = !!(P && (P.navLeft || P.left)); return I;
}

/** Take a scene apart: its own pictures and shapes go first (disposeObj takes things off S.G, and what is off it isn't found any more). */
export function strip(S) {
    const own = m => { if (!m.isMesh || !m.userData.own) return; m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); for (const t of [].concat(m.material)) { if (t.map) t.map.dispose(); t.dispose(); } };
    S.G.traverse(own); for (const g of S.junk) g.traverse(own); for (const c of S.cast) { c.p.obj.traverse(own); c.off(); } for (const g of S.junk) disposeObj(g); S.G.removeFromParent();
}

/**
 * Play one scene. o: { id, at: { x, z, h } (the site's metres), build(S), start?(S), step(S, dt, I) → sets S.end(result), cam(S, tall) → { from: [x,y,z], look, fov, rate },
 *   bot(S, I, q): a pair of hands of quality q (writes I), word: the ✋'s one word, stay: no walking away, hang: how long the last picture stays, end?(S) }
 * → the result | null (she left)
 */
export function play(o) {
    if (X.sketch) { X.sketch(o); return Promise.resolve(null); }      // (yard.js asks what stands there, nobody plays)
    return new Promise(done => {
        const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F; if (!F || X.on || ctx.state !== "footRun") return done(null);
        const S = X.on = new Stage(o, F); X.last = S; document.body.classList.add("space-way"); F.coached = false; coachOff(); Object.assign(ptr, { down: false, tap: false, hover: false, moved: 0 }); let shut = false; if (ctx.G) ctx.G.hint = null; F.hintT = 0; if (ctx.foot.clearSay) ctx.foot.clearSay(F.lulu.obj);
        const quit = v => {
            if (shut) return; shut = true; if (v === undefined || v === null) S.quiet(); if (X.on === S) { X.on = null; document.body.classList.remove("space-way"); } H.prompt(""); try { if (o.end) o.end(S); } catch (e) { console.error("[space] scene end", e); } S.noHand(); if (S.undress) { S.undress(); S.undress = null; } if (S.me.obj) { S.me.obj.visible = true; S.me.obj.rotation.x = S.me.obj.rotation.z = 0; }
strip(S); done(v === undefined ? null : v);
        };
        if (o.wear) S.undress = o.wear(S.me);
        try { o.build(S); if (o.start) o.start(S); } catch (e) { console.error("[space] scene", o.id, e); quit(null); return; }
        const her = () => {
            const b = S.her, w = S.w(b.x, b.y, b.z, _a), L = S.me.obj; F.pos.x = w.x; F.pos.z = w.z; F.vel.set(0, 0, 0); if (S.hidden) { L.visible = false; return; } L.visible = true; L.position.set(w.x, w.y + 0.02, w.z);
        };
        const turn = (dt) => { const L = S.me.obj, want = S.G.rotation.y + S.her.h; L.rotation.y += wrap(want - L.rotation.y) * (S.cold ? 1 : Math.min(1, dt * 9)); };
        // she walks into the scene from where she stood (never a jump): a few metres at most, else she is simply there
        const from = S.was, far = Math.hypot(from.x - S.her.x, from.z - S.her.z); if (far > 0.3 && far < 6 && !X.quick) { const to = { x: S.her.x, z: S.her.z, h: S.her.h }; S.her.x = from.x; S.her.z = from.z; S.her.h = wrap(S.me.obj.rotation.y - S.G.rotation.y); S.walk = { x: to.x, z: to.z, v: 3, h: to.h }; S.enter = true; }
        // whoever asks for it says so first, standing there; her hands wait for the last word
        if (o.ask && !X.quick && !X.mute) { S.asking = true; const d = PEOPLE[o.ask[0]]; setTimeout(() => { if (shut) return; dlgSay(d.name, pick(o.ask[1]), { emoji: d.emoji, color: d.colors.Top }).then(() => { S.asking = false; S.t0 = S.t; ptr.tap = false; }, () => { S.asking = false; }); }, 450); }
        const frame = (dt, P) => {
            const I = read(S, dt, P); if (P && P.back && !S.stay && !S.asking && S.res === undefined) return false;
            if (S.walk) { const b = S.her, w = S.walk, dx = w.x - b.x, dz = w.z - b.z, l = Math.hypot(dx, dz); if (l < 0.05) { b.v = 0; if (w.h != null) b.h = w.h; S.walk = null; S.enter = false; } else { b.v = Math.min(w.v, l / Math.max(dt, 1e-3)); b.x += dx / l * b.v * dt; b.z += dz / l * b.v * dt; b.h = Math.atan2(dx, dz); } }
            if (!S.asking) for (let left = Math.min(dt, 0.4); left > 1e-5;) { const h = Math.min(left, 1 / 30); left -= h; S.t += h; if (X.bot != null && o.bot && S.res === undefined) o.bot(S, I, X.bot); if (S.res === undefined || o.after) o.step(S, h, I); I.press = false; }
            if (S.res !== undefined) { S.over -= dt; if (S.over <= 0) return false; }
            her(); turn(dt); for (const c of S.cast) c.tick(dt); S.me.update(dt, Object.assign({ walk: S.her.v }, S.walk ? {} : S.her.opts)); if (o.late) o.late(S, dt); S.cold = false; if (!S.walk) S.her.v = S.her.vv || 0; return true;
        };
        const ok = ctx.foot.script({
            get hand() { return !!o.word && !S.noWord; }, get handWord() { return S.word || o.word; }, noPickups: true,
            update(dt, P) { if (shut) return false; let go = false; try { go = frame(Math.min(dt, 0.4), P); } catch (e) { console.error("[space] scene", o.id, e); } if (!go) { quit(S.res); return false; } return true; },
            camera(dt) {
                const c = o.cam ? o.cam(S, tall()) : S.shot; if (!c) return false; S.w(c.from[0], c.from[1], c.from[2], S.from); S.w(c.look[0], c.look[1], c.look[2], S.look); if (S.shake > 0.001 && !calm()) { S.look.x += (Math.random() - 0.5) * S.shake; S.look.y += (Math.random() - 0.5) * S.shake; } S.shake = Math.max(0, S.shake - dt * S.shake * 5);
                if (S.cut) { ctx.cam.snap(); S.cut = false; } ctx.cam.cinematic(S.from, S.look, dt, c.rate || 4, c.fov || 50, { see: S.look }); if (Math.abs(ctx.camera.fov - (c.fov || 50)) > 0.1) { ctx.camera.fov += ((c.fov || 50) - ctx.camera.fov) * Math.min(1, dt * 4); ctx.camera.updateProjectionMatrix(); } return true;
            },
            abort() { quit(null); },
        });
        if (!ok) { quit(null); return; } if (far < 6 && !o.cut && ctx.cam.blend) ctx.cam.blend(0.8); else ctx.cam.snap();
    });
}
/** ⚙️ Calm screen, or a phone that asks for less motion. */
export const calm = () => { try { return !!(save3d.settings && save3d.settings.calm) || matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };

/** Models that a scene needs, there before it opens. */
export async function need(...keys) { const k = keys.filter(q => !models[q]); if (k.length) try { await ensureModels(k); } catch (e) { /* it comes later */ } }

// ── a line said to her, face to face (the talk camera frames them when the person stands there) ──
/** Whoever has a place on the site stands there for everybody (site/folk.js); ours: Yitta and Getsh (folk.js). */
export const stands = id => { try { const s = ctx.space.site, r = (s.person && s.person(id)) || (siteDebug.R.folk && siteDebug.R.folk.p[id]); if (r) return r; } catch (e) { /* */ } return OURS[id] || null; };
/** Nobody is in two places: while a scene has its own copy of somebody, the one who stands about is gone. → put them back */
function away(id) { const k = siteDebug.R.folk; if (k && k.p[id]) { k.off = k.off || {}; k.off[id] = (k.off[id] || 0) + 1; k.p[id].obj.visible = false; return () => { k.off[id]--; }; } const o = OURS[id] && OURS[id].obj; if (!o || !o.visible) return () => {}; o.visible = false; return () => { o.visible = true; }; }
const close = id => { const p = stands(id), me = ctx.foot && ctx.foot.debug.F.pos; return p && p.obj && p.obj.visible && me && Math.hypot(p.obj.position.x - me.x, p.obj.position.z - me.z) < 7 ? p : null; };
export const OURS = {};
const how = id => { const d = PEOPLE[id]; return { emoji: d.emoji, color: d.colors.Top, person: close(id) || undefined }; };
export const tell = async (id, t, act) => { const p = close(id); if (act && p && p.act) p.act(act); return X.quick ? 0 : dlgSay(PEOPLE[id].name, pick(t), how(id)); };
export const ask = (id, t, list) => X.pick != null ? Promise.resolve(X.pick) : choose(PEOPLE[id].name, pick(t), list, how(id));

/** A flat picture made by a drawing function (thrown away with the scene). */
export function board(w, h, px, draw, o = {}) {
    const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w); const g = c.getContext("2d"); draw(g, c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.glow ? new THREE.MeshBasicMaterial({ map: t, transparent: !!o.clear, side: o.double ? 2 : 0 }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, transparent: !!o.clear, side: o.double ? 2 : 0 })); m.userData.own = true; m.userData.redraw = f => { f(g, c.width, c.height); t.needsUpdate = true; }; return m;
}
export const font = (px, w = 700) => `${w} ${px}px Fredoka, Arial, sans-serif`;
