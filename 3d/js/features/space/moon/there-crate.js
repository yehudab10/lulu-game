// features/space/moon/there-crate.js: 🧀 the crate behind the hangar that says CHEESE, played: six holes, one face, and Zanvil, who checks cheese with a pencil. Comes with what she plays on the site (ways.js › LD.then), stands where it stands.
import * as THREE from "three";
import { ctx, hook } from "../../../core/ctx.js";
import { disposeObj } from "../../decor/props.js";
import { PAINT } from "../data.js";
import { X, play, snd, clamp, mix, ease, toward, board, font } from "../ways/stage.js";
import { CK, odds, warm } from "../ways/crook.js";
import { caught } from "../ways/crookplay.js";
import { sketch } from "../ways/yard.js";
import { need } from "../ways/talk.js";
import { SHADY } from "../ways/crook-lines.js";
import { WAY } from "./there-data.js";
import { MW, cheese } from "./ways.js";

/** Behind the hangar, out in the sun (the site's metres). */
export const AT = { x: -56, z: -31, h: 0 };
export const LINE = {
    how: { touch: "Keep your face away from the pencil. Swipe: ↑ ← → ↓", key: "Keep your face away from the pencil: ↑ ← → ↓" }, label: "CHEESE", to: "MOON. THIS SIDE UP. MOSTLY.",
    open: ["Cheese, I check with a pencil. My father checked with a pencil.", "To the moon they send cheese. It's MADE of… never mind. I check."],
    air: ["Hollow. Good. Holes are what you pay for.", "Nothing. Very nice.", "That's a hole. That's also a hole.", "It's quiet, for a cheese.", "Soft. No. That's air."],
    ow: [["Ow.", "Cheese says ow?"], ["I'm sharp!", "…Sharp. All right."], ["I'm aging!", "Who isn't."], ["Moo.", "It's fresh."], ["That's my nose!", "It has a NOSE?"]], feint: ["No. That one.", "Wait. This one.", "Not there. HERE."],
};
const N = 9, COL = [-0.27, 0.27], ROW = [1.02, 0.7, 0.38], R = 0.125, Z = 0.44, rnd = (a, b) => a + Math.random() * (b - a);
/** One push, once a push. → 0 up · 1 left · 2 right · 3 down | -1 */
function push(S, I) { if (Math.hypot(I.x, I.y) <= 0.5) { S.pushed = false; return -1; } if (S.pushed) return -1; S.pushed = true; return Math.abs(I.y) > Math.abs(I.x) ? (I.y > 0 ? 0 : 3) : I.x < 0 ? 1 : 2; }
/** What is behind the holes: her forehead, two eyes, most of a nose. */
function face() {
    const g = new THREE.Group(), add = (geo, c, x, y, z, sx = 1, sy = 1, sz = 1, rough = 0.7) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: rough })); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.userData.own = true; g.add(m); return m; }, ball = (r, s = 18) => new THREE.SphereGeometry(r, s, Math.round(s * 0.7));
    add(ball(0.17, 26), "#F2C6A0", 0, 0, 0, 1, 1.08, 0.5); add(ball(0.175, 24), "#5B3423", 0, 0.075, -0.02, 1.04, 0.86, 0.5); const e = []; for (const s of [-1, 1]) { const w = add(ball(0.043), "#FFFFFF", s * 0.052, 0.012, 0.075, 1, 1.18, 0.5, 0.25), p = add(ball(0.021, 12), "#2A1C18", s * 0.052, 0.012, 0.094, 1, 1.1, 0.5, 0.2), l = add(ball(0.047), "#E9B690", s * 0.052, 0.012, 0.074, 1, 1.2, 0.54); e.push({ w, p, l }); }
    add(ball(0.02, 12), "#EBAF8C", 0, -0.045, 0.092); g.name = "SpaceHeld"; return { g, look(x, y, shut) { for (const q of e) { q.p.position.x = q.w.position.x + clamp(x, -1, 1) * 0.017; q.p.position.y = 0.012 + clamp(y, -1, 1) * 0.02; q.l.visible = shut; q.w.visible = q.p.visible = !shut; } } };
}
export function crate(o = {}) {
    return play({
        id: "cheese", fate: o.fate, at: AT, hang: 2.6, cut: true,
        build(S) {
            const Y = "#EFC04A", W = "#A9743F", D = "#8A5A3B"; S.thing(k => { for (const s of [-1, 1]) k.box(0.05, 1.36, 0.8, W, s * 0.585, 0.74, 0); k.box(1.2, 1.36, 0.05, W, 0, 0.74, -0.4); k.box(1.24, 0.06, 0.88, D, 0, 0.05, 0); k.box(1.26, 0.06, 0.9, W, 0, 1.45, 0); for (const s of [-1, 1]) { k.box(0.08, 1.42, 0.06, D, s * 0.585, 0.74, 0.44); k.box(0.04, 0.05, 0.92, D, s * 0.42, 1.5, 0); } k.box(1.1, 1.3, 0.02, "#17100C", 0, 0.74, -0.16); }, "CheeseBox");
            const sh = new THREE.Shape(); sh.moveTo(-0.56, 0.08); sh.lineTo(0.56, 0.08); sh.lineTo(0.56, 1.42); sh.lineTo(-0.56, 1.42); for (const x of COL) for (const y of ROW) { const h = new THREE.Path(); h.absarc(x, y, R, 0, Math.PI * 2, true); sh.holes.push(h); } const g = new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 20 }), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: Y, roughness: 0.75 })); m.position.z = 0.385; m.castShadow = m.receiveShadow = true; m.userData.own = true; m.name = "CheeseFront"; S.add(m);
            const sign = board(1.02, 0.17, 512, (c, w, h) => { c.fillStyle = PAINT.tomato; c.fillRect(0, 0, w, h); c.fillStyle = PAINT.cream; c.textAlign = "center"; c.textBaseline = "middle"; c.font = font(h * 0.86, 800); c.fillText(LINE.label, w / 2, h * 0.55, w * 0.9); }); sign.userData.flat = PAINT.tomato; sign.position.set(0, 1.29, 0.434); S.add(sign); const to = board(0.9, 0.085, 512, (c, w, h) => { c.fillStyle = Y; c.fillRect(0, 0, w, h); c.fillStyle = "#6B4417"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = font(h * 0.7, 700); c.fillText(LINE.to, w / 2, h * 0.55, w * 0.98); }); to.userData.flat = Y; to.position.set(0, 0.165, 0.434); S.add(to);
            S.face = face(); S.add(S.face.g); S.pen = S.thing(k => { k.cyl(0.016, 0.016, 0.6, PAINT.mustard, 0, 0, 0.42, { rx: Math.PI / 2 }, 6); k.cyl(0.004, 0.016, 0.07, "#F1DDB8", 0, 0, 0.085, { rx: -Math.PI / 2 }, 8); k.ball(0.007, PAINT.ink, 0, 0, 0.05, {}, 6); k.cyl(0.0175, 0.0175, 0.05, PAINT.steel, 0, 0, 0.73, { rx: Math.PI / 2 }, 8); k.ball(0.019, "#F28CA8", 0, 0, 0.765, {}, 8); }, "SpaceHeld");
            S.z = S.person("zanvil", { x: 1.0, z: 0.9, h: -1.95 }); S.z.sayY = 2.02; S.hidden = true; S.her = { x: 0, z: -0.1, y: 0, h: 0, opts: {} };
        },
        start(S) { S.c = 0; S.r = 1; S.fx = COL[0]; S.fy = ROW[1]; S.n = -1; S.hits = 0; S.ow = 0; S.ph = "wait"; S.pt = -1.4; S.tip = new THREE.Vector3(0.4, 0.8, 0.95); S.aim = [1, 1]; S.z.say(LINE.open, 3); S.blink = 2; S.jab = 0; S.hv = new THREE.Vector3(); },
        next(S) { S.n++; S.ph = "aim"; S.pt = 0; S.D = mix(1.55, 0.85, S.n / (N - 1)); S.aim = Math.random() < 0.62 ? [S.c, S.r] : [Math.floor(rnd(0, 2)), Math.floor(rnd(0, 3))]; S.fake = S.n >= 4 && S.n % 2 === 0 ? 1 : 0; S.bd = null; },
        step(S, dt, I) {
            S.tell(S.fin ? "" : LINE.how); S.pt += dt; if (S.fin) return;
            const m = I.bot != null ? I.bot : push(S, I), c0 = S.c, r0 = S.r; if (m === 1) S.c = 0; else if (m === 2) S.c = 1; else if (m === 0) S.r = Math.max(0, S.r - 1); else if (m === 3) S.r = Math.min(2, S.r + 1);
            if (I.tap) { const u = S.under("z", Z); if (u) COL.forEach((x, c) => ROW.forEach((y, r) => { if (Math.hypot(u.x - x, u.y - y) < 0.16) { S.c = c; S.r = r; } })); } if (S.c !== c0 || S.r !== r0) snd.brush();
            if (S.ph === "wait") { if (S.pt > 0.35) { if (S.n >= N - 1) this.done(S); else this.next(S); } }
            else if (S.ph === "aim") { if (S.fake && S.pt > S.D * 0.55) { S.fake = 0; S.D += 0.28; let q; do q = [Math.floor(rnd(0, 2)), Math.floor(rnd(0, 3))]; while (q[0] === S.aim[0] && q[1] === S.aim[1]); if (Math.random() < 0.6 && !(S.c === S.aim[0] && S.r === S.aim[1])) q = [S.c, S.r]; S.aim = q; S.bd = null; S.z.say(LINE.feint, 1.1); } if (S.pt > S.D) { S.ph = "poke"; S.pt = 0; snd.whoosh(); } }
            else if (S.ph === "poke" && S.pt > 0.11) {
                S.ph = "wait"; S.pt = -0.32; const hit = Math.hypot(S.fx - COL[S.aim[0]], S.fy - ROW[S.aim[1]]) < 0.16;
                if (hit) { S.hits++; S.ouch = S.t; S.jab = 1; const q = LINE.ow[S.ow++ % LINE.ow.length]; snd.bad(); try { ctx.foot.say(S.face.g, q[0], 1.3, { own: true, cls: "pink", y: 0.35 }); } catch (e) { /* no bubbles */ } S.pt = -1.75; S.later = [0.75, q[1]]; S.z.act("look"); } else { snd.tick(0.2); if (S.n % 3 === 1) S.z.say(LINE.air, 1.6); }
            }
            if (S.later && (S.later[0] -= dt) < 0) { S.z.say(S.later[1], 1.7); S.later = null; }
        },
        done(S) { S.fin = 1; const g = clamp(1 - S.hits / 5.5, 0, 1), v = S.o.fate ? S.o.fate(g) : null, ok = v ? !v.seen : g > 0.5; S.g = g; S.z.say(ok ? SHADY.pass.cheese : LINE.ow[4][1], 3); S.z.act(ok ? "nod" : "look"); (ok ? snd.done : snd.bad)(); S.tell(""); S.end({ grade: g, fate: v }); },
        late(S, dt) {
            const k = 1 - Math.exp(-15 * dt); S.fx += (COL[S.c] - S.fx) * k; S.fy += (ROW[S.r] - S.fy) * k; const sq = S.ouch != null && S.t - S.ouch < 0.9; S.jab *= Math.exp(-7 * dt); S.face.g.position.set(S.fx + (sq ? Math.sin(S.t * 46) * 0.006 : 0), S.fy, 0.3 - S.jab * 0.09); if ((S.blink -= dt) < -0.12) S.blink = rnd(1.6, 3.6); S.face.look((S.tip.x - S.fx) * 3, (S.tip.y - S.fy) * 3, sq || S.blink < 0);
            const ax = COL[S.aim[0]], ay = ROW[S.aim[1]], w = S.ph === "aim" ? clamp(S.pt / S.D, 0, 1) : 0, tx = S.fin ? 0.62 : ax + Math.sin(S.t * 17) * 0.012 * w, ty = S.fin ? 1.2 : ay + Math.cos(S.t * 13) * 0.012 * w, tz = S.fin ? 1.0 : S.ph === "poke" ? mix(0.62, Z - 0.1, ease(S.pt / 0.09)) : S.ph === "aim" ? mix(0.78, 0.6, ease(w * 2)) + (w > 0.8 ? (w - 0.8) * 0.5 : 0) : 0.8;
            S.tip.x = toward(S.tip.x, tx, dt, 13); S.tip.y = toward(S.tip.y, ty, dt, 13); S.tip.z = S.ph === "poke" ? tz : toward(S.tip.z, tz, dt, 14); const dx = 0.58, dy = 0.5, dz = 0.52, l = Math.hypot(dx, dy, dz); S.pen.position.copy(S.tip); S.pen.rotation.set(-Math.asin(dy / l), Math.atan2(dx, dz), 0, "YXZ"); S.pen.position.addScaledVector(S.v || (S.v = new THREE.Vector3(dx / l, dy / l, dz / l)), -0.045);
            S.z.at.x = toward(S.z.at.x, 0.84 + S.tip.x * 0.85, dt, 6); const hw = S.w(S.tip.x + dx / l * 0.62, S.tip.y + dy / l * 0.62, S.tip.z + dz / l * 0.62, S.hv || (S.hv = new THREE.Vector3())); S.z.p.hand = { x: hw.x, y: hw.y, z: hw.z, w: 1, lean: S.tip.y < 0.6 ? 0.4 : 0.15 }; const lv = S.lv || (S.lv = new THREE.Vector3()); S.G.localToWorld(lv.copy(S.tip)); S.z.p.lookAt(lv.x, lv.z, 0.6);
        },
        cam(S, up) { const c = Math.sin(S.t * 0.35) * 0.02; return up ? { from: [0.22 + c, 1.4, 5.1], look: [0.3, 0.84, 0], fov: 48, rate: 4 } : { from: [0.1 + c, 1.3, 3.5], look: [0.28, 0.98, 0], fov: 42, rate: 4 }; },
        bot(S, I, q) { I.bot = null; if (S.ph !== "aim" || S.pt < 0.3) return; if (S.bd == null) S.bd = Math.random() < 0.08 + q * 0.94; if (S.bd && S.c === S.aim[0] && S.r === S.aim[1]) I.bot = S.c ? 1 : 2; },
        end(S) { S.hidden = false; const w = S.w(-0.1, 0, 1.2, S.hv); S.F.pos.x = w.x; S.F.pos.z = w.z; S.me.obj.position.set(w.x, 0.02, w.z); },
    });
}
/** The whole of it: in, past the pencil, and up; or out, and running. */
export async function cheeseDay(fly) {
    await need("npcMan", "npcWoman"); const S = CK.S, n = S.sewn, r = await crate({ fate: g => ({ seen: CK.rnd() < odds("cheese", g), line: SHADY.pass.cheese }) }); if (!r) return null;
    if (r.fate && r.fate.seen) return caught("cheese", "zanvil", { why: n && CK.rnd() < 0.5 ? "parcels" : "cheese" }); warm(0.5); CK.note("crooked", "aboard", { trick: "cheese", n, to: "moon" }); return fly({ way: "crooked", trick: "cheese", role: "stow", n });
}

// ── it stands there ──
const T = { m: null, s: null, t: 0, spot: null, busy: false }, live = () => ctx.space.moon.live(), here = () => { const f = ctx.space.frame(), w = f && f.w(AT.x, 0, AT.z); return w ? { x: w.x, z: w.z, s: f.s } : null; };
export function stand() {
    if (T.spot) return; T.spot = ctx.foot.addSpot({ r: 2, short: WAY.short, label: () => (MW.S.w.tk && MW.S.w.tk.way === "crooked" ? WAY.crateBack : WAY.crate), pos: () => { if (T.busy || X.on || ctx.dialogOpen || !live() || ctx.space.clock.rest() || ctx.state !== "footRun") return null; const w = here(); return w ? { x: w.x, z: w.z } : null; }, act: () => { T.busy = true; Promise.resolve(cheese()).finally(() => { T.busy = false; }); return true; } });
    hook("tick", dt => { if ((T.t -= dt) > 0) return; T.t = 0.4; const p = !live() ? null : ctx.state === "footRun" ? ctx.foot.pos : ctx.state === "playing" ? ctx.car.pos : null, w = p && here(), near = !!w && Math.hypot(w.x - p.x, w.z - p.z) < 70; if (T.m && (!near || T.s !== w.s)) { if (!p && (X.on || ctx.view)) return; T.m.removeFromParent(); disposeObj(T.m); T.m = null; } if (!T.m && near && ctx.state === "footRun" && !X.on && ctx.foot.debug.F.lulu) { T.m = sketch(crate, "cheese"); T.s = w.s; if (T.m) ctx.scene.add(T.m); } });
    hook("prerender", () => { if (T.m) T.m.visible = !(X.on && X.on.o.id === "cheese"); });
}
export const crateDebug = { T, crate, LINE, N };
