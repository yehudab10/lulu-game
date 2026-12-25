// features/space/ways/crookplay.js: 🕶️ going up without being asked, played: the crew's stretching in somebody else's suit, a thumb on Mr. Presser's papers, twelve jars out of a soup crate, a call from the Library of Elbows, kugel up a sleeve for Getsh, and the run when somebody looks twice (a person first, then the law the game has: ctx.law).
import * as THREE from "three";
import { ctx } from "../../../core/ctx.js";
import { saveSoon } from "../../../core/save.js";
import { PAINT } from "../data.js";
import { X, play, snd, clamp, mix, ease, toward, pick, tall, board, font } from "./stage.js";
import { PLACES, CROOK, PARCEL } from "./ways-data.js";
import { SHADY, STEP, PAPER, CRATE, VOICE, STUFF, RUN } from "./crook-lines.js";
import { CK, odds, warm } from "./crook.js";
import { mind } from "./power.js";
import { need, tell, ask } from "./talk.js";
import { word } from "./rules.js";
import { dress, wearOnHead } from "./training.js";
import { goTo } from "./shift.js";

const WOOD = "#A9743F", STEEL = "#8D969D", INK = "#23303A", rnd = (a, b) => a + Math.random() * (b - a);
const sign = (text, w, h, bg = PAINT.cream, ink = PAINT.ink) => { const m = board(w, h, 384, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "middle"; g.font = font(H * 0.68, 800); g.fillText(text, W / 2, H * 0.55, W * 0.92); }); m.userData.flat = bg; return m; };
const list = c => c.hold(k => { k.box(0.2, 0.3, 0.016, "#8A5A3B", 0, 0, 0); k.box(0.17, 0.25, 0.018, "#FFFDF4", 0, -0.01, 0.003); for (let i = 0; i < 5; i++) k.box(0.11, 0.008, 0.02, STEEL, -0.01, 0.07 - i * 0.04, 0.004); });
/** One push in one direction, once a push: a swipe, the stick, the arrows. → 0 up · 1 left · 2 right · 3 down | -1 */
function push(S, I) { const on = Math.hypot(I.x, I.y) > 0.5; if (!on) { S.pushed = false; return -1; } if (S.pushed) return -1; S.pushed = true; return Math.abs(I.y) > Math.abs(I.x) ? (I.y > 0 ? 0 : 3) : I.x < 0 ? 1 : 2; }

/** What the one who looks at her makes of it, there and then: he waves her on, or he looks twice (o.fate rolls it; without it, only how it went). */
function verdict(S, who, g, lines) { const v = S.o.fate ? S.o.fate(g) : null, ok = v ? !v.seen : g > 0.5; who.say(v && !v.seen ? v.line : lines, 3); who.act(ok ? "nod" : "look"); (ok ? snd.done : snd.bad)(); S.tell(""); S.end({ grade: g, fate: v }); }

// ══ 🧑‍🚀 THE SUIT ══ the crew loosens up before it goes. She's the one at the end, in the one that says MOISH. Whatever they do, she does.
const LEAN = 0.4, bend = (o, m, k) => { o.rotation.z = m === 1 ? LEAN * k : m === 2 ? -LEAN * k : 0; return m === 0 ? Math.sin(Math.min(1, k) * Math.PI / 2) * 0.16 : 0; }, pose = (m, k) => (k > 0.1 && m === 0 ? { cheer: true } : k > 0.1 && m < 3 ? { stop: true } : {}), swell = t => (t < 0 || t > 1.05 ? 0 : t < 0.25 ? ease(t / 0.25) : t < 0.7 ? 1 : 1 - ease((t - 0.7) / 0.35));
export function step(o = {}) {
    return play({
        id: "laundry", fate: o.fate, at: PLACES.laundry, wear: dress, hang: 1.8, cut: true,
        build(S) {
            const up = tall(); S.un = [];
            S.thing(k => {      // the laundry: a bag on wheels as big as a car, sleeves waving out of it
                k.box(1.9, 0.12, 1.0, WOOD, 0, 0.3, -2.5); for (const s of [-1, 1]) for (const z of [-2.85, -2.15]) { k.cyl(0.13, 0.13, 0.08, INK, s * 0.75, 0.13, z, { rz: Math.PI / 2 }, 12); k.cyl(0.05, 0.05, 0.09, PAINT.mustard, s * 0.75, 0.13, z, { rz: Math.PI / 2 }, 8); } for (const s of [-1, 1]) k.cyl(0.035, 0.035, 1.7, STEEL, s * 0.92, 1.15, -2.95, {}, 8); k.cyl(0.035, 0.035, 1.84, STEEL, 0, 1.98, -2.95, { rz: Math.PI / 2 }, 8);
                k.ball(0.82, "#E8DCC0", 0, 0.98, -2.5, { sy: 0.86, sz: 0.62 }, 16); k.ball(0.5, "#DDCFAE", -0.5, 0.75, -2.35, { sz: 0.7 }, 12); k.torus(0.42, 0.05, PAINT.teal, 0, 1.6, -2.5, { rx: Math.PI / 2 }, 6.283, 16); for (const [x, r, l, c] of [[-0.3, 0.7, 0.62, "#F6F2E8"], [0.05, -0.15, 0.72, "#F6F2E8"], [0.32, -0.8, 0.55, "#F6F2E8"]]) { k.cyl(0.075, 0.095, l, c, x - Math.sin(r) * l / 2, 1.62 + Math.cos(r) * l / 2, -2.5, { rz: r }, 9); k.torus(0.08, 0.02, PAINT.tomato, x - Math.sin(r) * l * 0.8, 1.62 + Math.cos(r) * l * 0.8, -2.5, { rx: Math.PI / 2, ry: 0, rz: r }, 6.283, 10); k.ball(0.09, STEEL, x - Math.sin(r) * (l + 0.05), 1.62 + Math.cos(r) * (l + 0.05), -2.5, {}, 8); } k.cyl(0.09, 0.1, 0.34, INK, 0.72, 0.52, -2.05, { rx: 0.5 }, 12);
            }, "LaundryCart"); const g = sign(STEP.sign, 1.0, 0.26); g.position.set(0, 0.92, -1.98); S.add(g);
            const a = S.person("moish", { x: up ? -0.72 : -1.25, z: up ? -0.95 : -0.55, h: 0.08 }), b = S.person("berel", { x: up ? 0.6 : -0.35, z: up ? -0.8 : -0.35, h: 0.02 }); S.crew = [a, b]; for (const c of S.crew) S.un.push(dress(c.p, { lite: true }));
            S.z = list(S.person("zanvil", { x: up ? 1.2 : 1.75, z: up ? -1.95 : -0.75, h: up ? -0.4 : -0.75 })); S.her = { x: up ? -0.06 : 0.55, z: up ? 0.35 : -0.15, y: 0, h: 0, opts: {} };
        },
        start(S) { S.i = -1; S.next = 1.4; S.hits = 0; S.mv = []; S.did = null; S.herT = -9; S.herM = 0; let was = -1; for (let i = 0; i < 9; i++) { let m; do m = Math.floor(Math.random() * 4); while (m === was); S.mv.push(was = m); } },
        step(S, dt, I) {
            S.tell(STEP.how); if (S.i < 9 && S.t >= S.next) {
                if (S.i >= 0 && !S.did) this.miss(S); S.i++; S.did = null; S.at = S.t; S.T = mix(2.3, 1.55, S.i / 8); S.next = S.t + S.T; if (S.i < 9) { snd.tick(0.3 + S.mv[S.i] * 0.15); snd.whoosh(); if (S.i % 3 === 1) S.z.say(STEP.hum, 1.8); } else { const g = clamp(S.hits / 9, 0, 1); verdict(S, S.z, g, g > 0.75 ? STEP.good : g > 0.4 ? STEP.off : STEP.bad); return; }
            }
            const m = I.bot != null ? I.bot : push(S, I); if (m >= 0 && S.i >= 0 && S.i < 9 && S.t - S.herT > 0.35) { S.herM = m; S.herT = S.t; if (m === 3) S.me.act("bow"); if (!S.did) { if (m === S.mv[S.i]) { S.did = 1; S.hits++; snd.pop(); } else { this.miss(S); } } }
        },
        miss(S) { S.did = 2; snd.bad(); S.z.say(STEP.off, 1.7); S.z.act("look"); S.z.at.h = tall() ? -0.6 : -1.2; },
        late(S) { const k = S.i >= 0 && S.i < 9 ? swell(S.t - S.at) : 0, m = S.mv[Math.min(8, Math.max(0, S.i))]; S.crew.forEach((c, i) => { const kk = k || i ? swell(S.t - S.at - i * 0.09) * (S.i < 9 ? 1 : 0) : 0; c.at.y = bend(c.p.obj, m, kk); c.opts = pose(m, kk); if (m === 3 && c.bowed !== S.i && kk > 0) { c.bowed = S.i; c.act("bow"); } }); const hk = swell(S.t - S.herT); S.her.y = bend(S.me.obj, S.herM, hk); S.her.opts = pose(S.herM, hk); S.z.p.lookAt(S.her.x, S.her.z + 0.4, 0.4); },
        end(S) { for (const u of S.un.splice(0)) u(); S.me.obj.rotation.set(0, S.me.obj.rotation.y, 0); },
        cam(S, up) { const c = Math.sin(S.t * 0.4) * 0.03; return up ? { from: [0.1 + c, 1.5, 4.5], look: [0.06, 1.16, -0.4], fov: 50, rate: 4 } : { from: [0.2 + c, 1.45, 3.9], look: [0.2, 1.08, -0.5], fov: 44, rate: 4 }; },
        bot(S, I, q) { I.bot = null; if (S.i >= 0 && S.i < 9 && !S.did && S.t - S.at > 0.5 && S.t - S.herT > 1) { I.bot = Math.random() < 0.1 + q * 0.92 ? S.mv[S.i] : (S.mv[S.i] + 1) % 4; } },
    });
}

// ══ 📄 THE PAPERS ══ he reads with a finger's worth of light, line by line, never in order. Where it's silly, there's a thumb.
const LY = i => 1.22 - i * 0.098;
export function papers(o = {}) {
    return play({
        id: "papers", fate: o.fate, at: PLACES.gate, hang: 1.8, cut: true,
        build(S) {
            const up = tall(), L = PAPER.lines; S.z = S.person("zanvil", { x: up ? 0.32 : 0.42, z: -0.42, h: -0.12 }); S.z.sayY = 2.06; S.her = { x: up ? -0.42 : -0.56, z: -0.12, y: 0, h: 0.16, opts: {} };
            const p = S.page = board(0.86, 0.96, 768, (g, W, H) => {
                g.fillStyle = "#FBF3DC"; g.fillRect(0, 0, W, H); g.strokeStyle = PAINT.teal; g.lineWidth = 12; g.strokeRect(16, 16, W - 32, H - 32); g.fillStyle = PAINT.teal; g.textAlign = "left"; g.textBaseline = "middle"; g.font = font(H * 0.085, 800); g.fillText(PAPER.title, W * 0.07, H * 0.1);
                L.forEach(([t, s], i) => { g.fillStyle = s ? "#D6336C" : INK; g.font = `${s ? 700 : 600} ${H * (s ? 0.066 : 0.058)}px ${s ? "'Comic Sans MS', 'Chalkboard SE', Fredoka, cursive" : "Fredoka, Arial, sans-serif"}`; const y = H * (0.5 - (LY(i) - 0.99) / 0.96); g.save(); g.translate(W * 0.07, y); if (s) g.rotate(-0.018); g.fillText(t, 0, 0, W * 0.84); g.restore(); g.fillStyle = "rgba(35,48,58,.16)"; g.fillRect(W * 0.07, y + H * 0.042, W * 0.86, 2); });
                // the stamp was a potato, the picture is a duck
                g.save(); g.translate(W * 0.6, H * 0.875); g.rotate(-0.2); g.strokeStyle = g.fillStyle = "#6A3E8E"; g.lineWidth = 8; g.beginPath(); g.ellipse(0, 0, W * 0.13, H * 0.062, 0, 0, 7); g.stroke(); g.font = font(H * 0.045, 800); g.textAlign = "center"; g.fillText("YES", 0, 3); g.restore(); g.fillStyle = "#CFE3EE"; g.fillRect(W * 0.8, H * 0.79, W * 0.14, H * 0.15); g.fillStyle = PAINT.mustard; g.beginPath(); g.ellipse(W * 0.87, H * 0.89, W * 0.05, H * 0.03, 0, 0, 7); g.arc(W * 0.895, H * 0.85, W * 0.024, 0, 7); g.fill(); g.fillStyle = PAINT.tomato; g.fillRect(W * 0.915, H * 0.848, W * 0.022, 6);
            }, { double: true }); p.position.set(0, 0.99, 0.22); p.rotation.x = -0.06; p.material.emissive.set("#ffffff"); p.material.emissiveMap = p.material.map; p.material.emissiveIntensity = 0.22; S.add(p);
            S.eye = board(0.8, 0.12, 128, (g, W, H) => { g.save(); g.translate(W / 2, H / 2); g.scale(1, H / W); const q = g.createRadialGradient(0, 0, 0, 0, 0, W / 2); q.addColorStop(0, "rgba(255,206,64,.55)"); q.addColorStop(0.7, "rgba(255,206,64,.38)"); q.addColorStop(1, "rgba(255,206,64,0)"); g.fillStyle = q; g.fillRect(-W / 2, -W / 2, W, W); g.restore(); }, { glow: true, clear: true }); S.eye.material.depthWrite = false; S.eye.position.set(0, LY(0), 0.235); S.add(S.eye);
            S.th = S.thing(k => { k.ball(0.056, "#FFD9BC", 0, 0, 0, { sx: 2.6, sz: 0.55 }, 18); k.ball(0.066, "#FFE3CB", -0.185, -0.004, 0.006, { sz: 0.7 }, 16); k.ball(0.033, "#F28CA8", 0.095, 0.004, 0.022, { sx: 1.25, sz: 0.5 }, 12); }, "SpaceHeld");
            S.th.traverse(m => { m.receiveShadow = false; });
            S.sp = S.thing(k => { for (const s of [-1, 1]) k.torus(0.045, 0.008, INK, s * 0.055, 0, 0, {}, 6.283, 20); k.box(0.03, 0.008, 0.008, INK, 0, 0.004, 0); }, "SpaceHeld");
        },
        start(S) { S.ty = LY(5); S.gy = LY(0); S.i = -1; S.ok = 0; S.all = 0; S.run = 0; S.ord = [0, 1, 2, 3, 5, 4, 1, 5, 0, 3]; S.n = -1; S.next = 0.6; S.k = 0; },
        step(S, dt, I) {
            S.tell(PAPER.how); const u = S.under("z", 0.25); if (I.bot != null) S.ty = toward(S.ty, I.bot, dt, 9); else if (I.stick) S.ty += I.y * dt * 0.95; else if (u && I.on) S.ty = toward(S.ty, u.y, dt, 18); S.ty = clamp(S.ty, LY(6.6), LY(-1));
            if (S.t >= S.next) { S.n++; if (S.n >= S.ord.length) { const g = clamp((S.ok / Math.max(0.1, S.all) - 0.35) / 0.6, 0, 1); verdict(S, S.z, g, PAPER.end[word(g)]); return; } S.i = S.ord[S.n]; S.D = mix(2.1, 1.45, S.n / 9); S.next = S.t + S.D; S.at = S.t; S.told = 0; S.seen = 0; snd.tick(0.1); }
            const silly = PAPER.lines[S.i] && PAPER.lines[S.i][1], over = Math.abs(S.ty - LY(S.i)) < 0.055; S.gy = toward(S.gy, LY(Math.max(0, S.i)), dt, 11); if (S.i < 0 || S.t - S.at < 0.55) return;
            const good = silly ? over : !over; S.her.opts = !good ? { mood: "wow" } : {}; S.me.lookAt(good && !silly ? 0.2 : S.z.at.x, good && !silly ? 3 : 0.3, 0.3); S.all += dt; if (good) S.ok += dt; else S.seen += dt; if (S.said !== S.n && (S.t - S.at > 0.75)) { S.said = S.n; const t = silly ? (over ? PAPER.cover : PAPER.silly[(S.i - 1) / 2]) : over ? PAPER.thumb : PAPER.reads[S.i]; if (t) S.z.say(t, 1.5); if (!good) { snd.bad(); S.z.act("look"); } else if (silly) snd.pop(); }
        },
        late(S) { wearOnHead(S, S.sp, 1.565, S.z.p); S.eye.position.y = S.gy; S.th.position.set(-0.13 + Math.sin(S.t * 2) * 0.004, S.ty, 0.262); S.hand(-0.3, S.ty - 0.02, 0.28, 1, false, 0.05); S.z.p.lookAt(0, 0.6, 0.4); S.page.rotation.z = Math.sin(S.t * 1.1) * 0.006; },
        cam(S, up) { const c = Math.sin(S.t * 0.4) * 0.015; return up ? { from: [-0.03 + c, 1.62, 2.75], look: [-0.03, 1.1, 0], fov: 50, rate: 4 } : { from: [-0.06 + c, 1.52, 2.2], look: [-0.06, 1.18, 0], fov: 46, rate: 4 }; },
        bot(S, I, q) { const s = S.i >= 0 && PAPER.lines[S.i][1]; I.bot = s && (q > 0.6 || S.n % 2) ? LY(S.i) : LY(q > 0.6 ? 6.4 : 2); },
    });
}

// ══ 🥣 THE CRATE ══ a scale, a crate, a man with his back to it. It has to say forty. She isn't forty, so the soup has to go.
const JARS = 11;
export function crate(o = {}) {
    return play({
        id: "crate", fate: o.fate, at: PLACES.crate, word: CRATE.word, hang: 2.4, cut: true,
        build(S) {
            const up = tall(); S.thing(k => {
                k.box(1.3, 0.1, 1.05, STEEL, 0, 0.06, 0); k.box(1.16, 0.05, 0.92, INK, 0, 0.13, 0); k.cyl(0.05, 0.06, 1.75, PAINT.teal, up ? -0.62 : -0.9, 0.9, -0.72, {}, 12); k.cyl(0.34, 0.34, 0.09, PAINT.mustard, up ? -0.62 : -0.9, 1.92, -0.72, { rx: Math.PI / 2 }, 30);      // the scale and its clock
                for (const s of [-1, 1]) { k.box(0.05, 0.82, 0.76, WOOD, s * 0.47, 0.56, 0); k.box(0.99, 0.82, 0.05, "#B98650", 0, 0.56, s * 0.38); } for (const s of [-1, 1]) for (const z of [-1, 1]) k.box(0.09, 0.86, 0.09, "#8A5A3B", s * 0.46, 0.57, z * 0.38); for (const y of [0.24, 0.88]) k.box(1.0, 0.07, 0.02, "#8A5A3B", 0, y, 0.415);
            }, "CrateBox"); const L = sign(CRATE.label, 0.62, 0.3, PAINT.tomato, PAINT.cream); L.position.set(0, 0.57, 0.412); S.add(L);
            const dx = up ? -0.62 : -0.9, d = board(0.6, 0.6, 256, (g, W, H) => { g.fillStyle = PAINT.cream; g.beginPath(); g.arc(W / 2, H / 2, W / 2, 0, 7); g.fill(); g.strokeStyle = "#3E9B5C"; g.lineWidth = 26; g.beginPath(); g.arc(W / 2, H / 2, W * 0.37, -Math.PI / 2 - 0.22, -Math.PI / 2 + 0.22); g.stroke(); g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.font = font(H * 0.17, 800); g.fillText("40", W / 2, H * 0.3); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.arc(W / 2 + Math.sin(a) * W * 0.45, H / 2 - Math.cos(a) * W * 0.45, 4, 0, 7); g.fill(); } }, { clear: true }); d.userData.round = 0.3; d.position.set(dx, 1.92, -0.67); S.add(d);
            S.nd = S.thing(k => { k.box(0.022, 0.24, 0.01, PAINT.tomato, 0, 0.1, 0); k.cyl(0.03, 0.03, 0.02, INK, 0, 0, 0, { rx: Math.PI / 2 }, 14); }, "SpaceHeld"); S.nd.position.set(dx, 1.92, -0.655);
            S.jars = []; for (let i = 0; i < JARS; i++) { const j = S.thing(k => { k.cyl(0.075, 0.075, 0.15, ["#E8A33D", "#D9682E", "#C9B25A"][i % 3], 0, 0.075, 0, {}, 16); k.cyl(0.078, 0.078, 0.035, PAINT.teal, 0, 0.165, 0, {}, 16); k.box(0.09, 0.06, 0.004, PAINT.cream, 0, 0.08, 0.075); }, "SpaceHeld"); j.visible = false; S.jars.push({ g: j, t: -1 }); }
            S.lid = S.thing(k => { k.cyl(0.2, 0.225, 0.035, STEEL, 0, 0, 0, { m: "shiny" }, 26); k.ball(0.2, STEEL, 0, 0.005, 0, { sy: 0.32, m: "shiny" }, 22); k.ball(0.034, PAINT.tomato, 0, 0.085, 0, {}, 12); }, "SpaceHeld");
            S.fv = S.person("faivish", { x: up ? 0.62 : 1.25, z: up ? -1.0 : -0.75, h: 2.6 }); S.fv.sayY = 2.02; S.her = { x: 0, z: 0, y: -0.52, h: 0.1, opts: {} };
        },
        start(S) { S.n = 0; S.seen = 0; S.up = 0; S.dn = 0; S.kg = 1; S.ph = "away"; S.pt = -1.6; S.away = 2.6; S.fv.say(CRATE.weigh, 2.6); S.lastUp = -9; },
        step(S, dt, I) {
            S.pt += dt; S.tell(CRATE.how); const f = S.fv;
            if (S.ph === "away" && S.pt > S.away) { S.ph = "turn"; S.pt = 0; f.say(CRATE.turn, 1.0); snd.tick(0.6); } else if (S.ph === "turn" && S.pt > 0.75) { S.ph = "look"; S.pt = 0; S.stare = rnd(1.1, 1.9); } else if (S.ph === "look" && S.pt > S.stare) { S.ph = "away"; S.pt = 0; S.away = rnd(1.3, 2.6); S.held = 0; if (Math.random() < 0.7) f.say(CRATE.back, 1.9); f.act("rummage"); }
            f.at.h = S.ph === "look" ? (tall() ? -0.5 : -0.9) : S.ph === "turn" ? mix(2.6, tall() ? -0.5 : -0.9, ease((S.pt - 0.3) / 0.45)) : 2.6;
            if (I.press && S.t - S.lastUp > 0.5 && S.n < JARS) { S.lastUp = S.t; const j = S.jars[S.n]; j.t = S.t; S.n++; snd.clank(); if (S.ph === "look" && !S.held) { S.seen++; S.held = 1; f.say(CRATE.seen, 1.7); f.act("look"); snd.bad(); S.pt = Math.min(S.pt, 0.3); } }
            if (S.n >= JARS && S.t - S.lastUp > 1.0 && !S.fin) { S.fin = 1; S.ph = "turn"; S.pt = -9; const g = clamp(1 - S.seen * 0.25 - Math.max(0, S.t - 34) * 0.012, 0, 1); S.g = g; f.at.h = tall() ? -0.5 : -0.9; verdict(S, f, g, g > 0.5 ? CRATE.end : CRATE.late); }
            if (S.t > 75 && !S.fin) { S.fin = 1; S.g = 0; verdict(S, f, 0, CRATE.late); }
        },
        late(S, dt) {
            wearOnHead(S, S.lid, 1.8); const k = clamp(1 - (S.t - S.lastUp - 0.3) / 0.25, 0, 1) * clamp((S.t - S.lastUp) / 0.12, 0, 1); S.up = S.lastUp > 0 ? k : 0; const peek = S.ph === "look" ? -0.16 : S.ph === "turn" ? -0.06 : 0; S.her.y = toward(S.her.y, -0.58 + peek + S.up * 0.42, dt, 22);
            const e = S.fin ? (S.g > 0.5 ? 0 : 0.24) : (1 - S.n / JARS) * 1.5 + 0.06; S.kg = toward(S.kg, e, dt, 6); S.nd.rotation.z = -S.kg - Math.sin(S.t * 9) * 0.05 * (S.up + 0.15);
            S.jars.forEach((j, i) => { if (j.t < 0) return; const u = clamp((S.t - j.t) / 0.5, 0, 1), c = i % 4, r = Math.floor(i / 4), side = tall() ? 0.72 : 0.78, tx = side + (c % 2) * 0.17, tz = 0.12 + Math.floor(c / 2) * 0.18, ty = r * 0.185; j.g.visible = true; j.g.position.set(mix(0.28, tx, u), mix(1.05, ty, u) + Math.sin(u * Math.PI) * 0.32, mix(0.1, tz, u)); j.g.rotation.z = -Math.sin(u * Math.PI) * 0.7; if (u >= 1 && !j.d) { j.d = 1; snd.tick(0.2); } });
            if (S.up > 0.05) S.hand(0.42, 1.12, 0.16, S.up, false, 0.02); else S.noHand();
        },
        cam(S, up) { const c = Math.sin(S.t * 0.35) * 0.02; return up ? { from: [0.12 + c, 1.6, 3.75], look: [0.05, 1.0, -0.1], fov: 50, rate: 4 } : { from: [0.2 + c, 1.5, 3.2], look: [0.15, 1.0, -0.15], fov: 46, rate: 4 }; },
        bot(S, I, q) { S.bw = (S.bw || 0) + 1 / 30; if (S.bw > 1 - q * 0.42 && (S.ph === "away" || Math.random() < (1 - q) * 0.1)) { S.bw = 0; I.press = true; } },
    });
}

// ══ 📞 THE CALL ══ Yitta on one side of the washing, the Library of Elbows on the other.
const THINGS = ["lid", "spoon", "fan", "duck"], NOISE = { lid() { snd.thud(); snd.clank(); }, spoon() { for (let i = 0; i < 4; i++) setTimeout(() => snd.tick(0.95), i * 110); }, fan() { snd.whoosh(); setTimeout(snd.whoosh, 160); setTimeout(snd.whoosh, 330); }, duck() { snd.quack(); setTimeout(snd.quack, 230); } };
const PROP = {
    lid(k) { k.cyl(0.13, 0.145, 0.022, STEEL, 0, 0.012, 0, { m: "shiny" }, 26); k.ball(0.13, STEEL, 0, 0.02, 0, { sy: 0.4, m: "shiny" }, 20); k.ball(0.026, INK, 0, 0.085, 0, {}, 10); }, spoon(k) { k.cyl(0.055, 0.045, 0.15, "#BFD9DE", 0, 0.075, 0, {}, 18); k.cyl(0.048, 0.04, 0.09, "#B5622A", 0, 0.052, 0.012, {}, 16); k.cyl(0.007, 0.007, 0.24, "#E3E7E4", 0.02, 0.16, 0, { rz: -0.28, m: "shiny" }, 8); },
    fan(k) { for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.2; k.box(0.034, 0.22, 0.006, i % 2 ? "#F28CA8" : "#FBE3EA", Math.sin(a) * 0.12, 0.02 + Math.cos(a) * 0.12, 0, { rz: -a }); } k.ball(0.016, WOOD, 0, 0.012, 0.004, {}, 8); }, duck(k) { k.ball(0.085, "#F7C93E", 0, 0.065, 0, { sx: 1.25, sy: 0.8 }, 18); k.ball(0.055, "#F7C93E", 0.065, 0.155, 0, {}, 16); k.cone(0.024, 0.055, "#E9722E", 0.13, 0.15, 0, { rz: -Math.PI / 2 }, 10); for (const s of [-1, 1]) k.ball(0.009, INK, 0.095, 0.172, s * 0.035, {}, 8); k.cone(0.035, 0.07, "#F7C93E", -0.115, 0.095, 0, { rz: 0.9 }, 8); },
};
export function voice() {
    return play({
        id: "voice", at: PLACES.call, word: VOICE.word, hang: 2.6, cut: true,
        build(S) {
            const up = tall(), w = S.w0 = up ? 0.225 : 0.3; S.x = i => (i - 1.5) * w;
            S.thing(k => { k.box(up ? 1.02 : 1.36, 0.05, 0.4, WOOD, 0, 0.82, 0.5); for (const s of [-1, 1]) k.box(0.06, 0.8, 0.3, "#8A5A3B", s * (up ? 0.42 : 0.58), 0.4, 0.5); k.box(up ? 1.04 : 1.38, 0.06, 0.02, PAINT.teal, 0, 0.81, 0.71);
                const l = up ? -1.0 : -1.7, r = up ? 0.06 : 0.15; for (const x of [l, r + 2.6]) k.cyl(0.04, 0.05, 2.2, WOOD, x, 1.1, -0.75, {}, 8); k.box(r + 2.6 - l, 0.012, 0.012, PAINT.cream, (r + 2.6 + l) / 2, 2.1, -0.75); const n = 9; for (let i = 0; i < n; i++) k.box((r - l) / n + 0.01, 1.62, 0.03, i % 2 ? "#F28CA8" : PAINT.cream, l + (r - l) * (i + 0.5) / n, 1.28, -0.75 + Math.sin(i * 1.3) * 0.035); for (const x of [l + 0.15, r - 0.15]) k.box(0.03, 0.09, 0.05, WOOD, x, 2.11, -0.75); }, "VoiceTable");
            S.pr = THINGS.map((id, i) => { const g = S.thing(k => PROP[id](k), "SpaceHeld"); g.position.set(S.x(i), 0.845, 0.5); if (id === "duck") g.rotation.y = 0.5; return { g, id, t: -9 }; }); S.ring = S.thing(k => k.torus(0.115, 0.012, PAINT.mustard, 0, 0, 0, { rx: Math.PI / 2 }, 6.283, 30), "SpaceHeld"); S.ring.position.y = 0.852;
            S.y = S.person("yitta", { x: up ? 0.52 : 1.05, z: up ? -1.75 : -1.7, h: -0.35 }).hold(k => { k.box(0.055, 0.13, 0.016, INK, 0, 0, 0); k.box(0.046, 0.11, 0.018, "#9FD3E6", 0, 0, 0.001); }, { x: 0.13, y: 1.5, z: 0.14, rx: -0.2 }); S.y.sayY = 2.05; S.her = { x: up ? -0.42 : -0.62, z: -0.05, y: 0, h: 0.55, opts: {} };
        },
        start(S) { S.i = -1; S.c = 1; S.right = 0; S.ph = "open"; S.pt = 0; S.say("lulu", VOICE.open, 2.6); S.q = VOICE.asks.slice(); },
        step(S, dt, I) {
            S.pt += dt; const y = S.y; S.tell(S.ph === "ask" ? VOICE.how : ""); if (S.ph === "open" && S.pt > 2.4) { if (!S.h) { S.h = 1; y.say(VOICE.hello, 2.4); y.act("cheer"); } if (S.pt > 4.9) { S.ph = "ask"; this.next(S); } return; }
            if (S.ph === "wait") { if (S.pt > 1.7) { if (S.i >= S.q.length - 1) { const g = clamp(S.right / S.q.length, 0, 1); S.g = g; S.ph = "end"; S.pt = 0; if (g > 0.5) { y.say(VOICE.win, 3.2); y.act("cheer"); snd.done(); y.go(tall() ? 1.9 : 3.4, -3.2, { v: 2.6 }); S.fly = 1; } else { y.say(VOICE.lose, 3); y.act("look"); snd.bad(); S.me.act("facepalm"); } S.end({ grade: g }); } else { S.ph = "ask"; this.next(S); } } return; }
            if (S.ph !== "ask") return; const go = I.stick && Math.abs(I.x) > 0.5 ? (S.held ? 0 : Math.sign(I.x)) : 0; S.held = I.stick && Math.abs(I.x) > 0.3; if (go) S.c = clamp(S.c + go, 0, 3); let hit = I.bot != null ? I.bot : I.ok ? S.c : -1; const u = S.under("z", 0.55); if (I.tap && !I.ok && u && u.y < 1.2) { let d = 0.2; THINGS.forEach((_, i) => { const e = Math.abs(u.x - S.x(i)); if (e < d) { d = e; hit = i; } }); }
            if (hit >= 0) { S.c = hit; const p = S.pr[hit]; p.t = S.t; NOISE[p.id](); const ok = p.id === S.q[S.i][1]; if (ok) S.right++; setTimeout(() => { if (S.res !== undefined && !S.pr) return; if (ok) { y.say(VOICE.yes[p.id], 1.6); y.act("nod"); snd.good(); } else { y.say(VOICE.no, 1.6); y.act("look"); snd.bad(); } }, 480); S.ph = "wait"; S.pt = 0; }
            else if (S.pt > 6.5) { y.say(VOICE.no[2], 1.6); snd.bad(); S.ph = "wait"; S.pt = 0; }
        },
        next(S) { S.i++; S.pt = 0; S.y.say(S.q[S.i][0], 3.4); },
        late(S) { S.pr.forEach((p, i) => { const k = clamp(1 - (S.t - p.t) / 0.6, 0, 1); p.g.position.y = 0.845 + Math.abs(Math.sin((S.t - p.t) * 16)) * 0.09 * k; p.g.rotation.z = Math.sin((S.t - p.t) * 26) * 0.24 * k; void i; }); S.ring.position.x = S.x(S.c); S.ring.position.z = 0.5; S.ring.visible = S.ph === "ask"; const p = S.pr[S.c]; S.hand(clamp(S.x(S.c) - 0.06, -0.6, 0.12), 0.98, 0.42, S.ph === "ask" || S.t - p.t < 0.7 ? 1 : 0, false, 0.08); if (!S.fly) S.y.p.lookAt(0.3, 1.5, 0.4); },
        cam(S, up) { const c = Math.sin(S.t * 0.4) * 0.02; return up ? { from: [0.02 + c, 1.72, 2.95], look: [0.02, 1.2, -0.3], fov: 50, rate: 4 } : { from: [0.15 + c, 1.6, 2.75], look: [0.12, 1.14, -0.4], fov: 46, rate: 4 }; },
        bot(S, I, q) { I.bot = null; if (S.ph === "ask" && S.pt > 1.5) { const k = THINGS.indexOf(S.q[S.i][1]); I.bot = Math.random() < 0.08 + q * 0.95 ? k : (k + 1) % 4; } },
    });
}

// ══ 📦 KUGEL UP A SLEEVE ══ a suit on a rack, a basket, a man with a blanket. Every one of them shows a little.
const BUMP = [[0.15, 0.58, 0.115, 0.2], [-0.3, 1.14, 0.075, -0.35], [0.0, 0.98, 0.17, 0.12], [-0.13, 0.42, 0.12, -0.25], [0.32, 1.06, 0.08, 0.3], [-0.14, 0.7, 0.11, 0.1], [0.13, 0.36, 0.12, -0.1], [0.16, 0.99, 0.13, -0.4]];
export function stuff() {
    return play({
        id: "stuff", at: PLACES.stuff, ask: ["getsh", STUFF.ask], word: STUFF.word, hang: 1.6, cut: true,
        build(S) {
            const up = tall(); S.thing(k => { k.cyl(0.03, 0.03, 1.72, WOOD, 0, 0.86, -0.12, {}, 10); k.cyl(0.24, 0.28, 0.05, "#8A5A3B", 0, 0.03, -0.12, {}, 22); k.cyl(0.025, 0.025, 0.62, WOOD, 0, 1.42, -0.06, { rz: Math.PI / 2 }, 8); const bx = up ? 0.36 : 0.55; k.cyl(0.23, 0.18, 0.26, "#B98650", bx, 0.14, 0.62, {}, 20); k.torus(0.23, 0.022, "#8A5A3B", bx, 0.27, 0.62, { rx: Math.PI / 2 }, 6.283, 22); }, "StuffRack");
            S.suit = S.thing(k => { const W = "#F6F2E8", T = PAINT.tomato; k.ball(0.25, W, 0, 1.12, 0, { sy: 1.25, sz: 0.62 }, 24); k.torus(0.1, 0.026, PAINT.teal, 0, 1.45, 0, { rx: Math.PI / 2 }, 6.283, 20); k.torus(0.22, 0.02, T, 0, 0.84, 0, { rx: Math.PI / 2, sy: 0.68 }, 6.283, 24); for (const s of [-1, 1]) { k.cyl(0.085, 0.095, 0.56, W, s * 0.31, 1.13, 0, { rz: s * 0.22 }, 14); k.torus(0.095, 0.018, T, s * 0.365, 0.88, 0, { rx: Math.PI / 2 }, 6.283, 16); k.ball(0.075, STEEL, s * 0.375, 0.8, 0, {}, 12); k.cyl(0.115, 0.125, 0.62, W, s * 0.125, 0.52, 0, {}, 16); k.ball(0.125, "#D7DEDF", s * 0.125, 0.16, 0.05, { sy: 0.65, sz: 1.45 }, 16); } k.box(0.2, 0.09, 0.02, PAINT.cream, 0.02, 1.28, 0.155); }, "SpaceHeld"); const n = sign("MOISH", 0.19, 0.075); n.position.set(0.02, 1.28, 0.168); S.suit.add(n);
            S.par = Array.from({ length: PARCEL.room }, (_, i) => { const g = S.thing(k => { k.box(0.17, 0.11, 0.13, ["#C98F4E", "#D9A35C", "#B97F42"][i % 3], 0, 0, 0); k.box(0.175, 0.115, 0.03, PAINT.cream, 0, 0, 0); k.box(0.03, 0.116, 0.135, PAINT.cream, 0, 0, 0); }, "SpaceHeld"), b = S.thing(k => { k.box(0.17, 0.115, 0.09, "#EDE6D6", 0, 0, 0); k.box(0.145, 0.09, 0.11, "#F6F2E8", 0, 0, 0); k.box(0.05, 0.035, 0.1, "#C98F4E", 0.07, 0.052, 0.004, { rz: 0.5 }); for (const q of [-1, 0, 1]) k.box(0.006, 0.03, 0.004, PAINT.teal, q * 0.045, -0.052, 0.056); }, "SpaceHeld"); S.suit.add(b); b.position.set(BUMP[i][0], BUMP[i][1], BUMP[i][2]); b.rotation.z = BUMP[i][3]; b.scale.setScalar(0.01); const bx = up ? 0.36 : 0.55; g.position.set(bx + ((i % 3) - 1) * 0.1, 0.3 + Math.floor(i / 3) * 0.1, 0.62 + ((i % 2) - 0.5) * 0.12); g.rotation.y = i * 1.3; return { g, b, t: -1, from: g.position.clone() }; });
            S.g = S.person("getsh", { x: up ? 0.62 : 1.15, z: -0.45, h: -0.45 }); S.g.sayY = 2.04; S.her = { x: up ? -0.52 : -0.72, z: 0.2, y: 0, h: 1.0, opts: {} };
        },
        start(S) { S.n = 0; S.at = -9; },
        step(S, dt, I) {
            S.tell(STUFF.how); const more = I.bot || (I.tap && !I.ok) || (I.stick && I.x > 0.5 && !S.held); S.held = I.stick && I.x > 0.3; if (more && S.t - S.at > 0.45 && S.n < PARCEL.room) { const p = S.par[PARCEL.room - 1 - S.n]; p.t = S.t; p.k = S.n; S.at = S.t; S.n++; snd.whoosh(); S.g.say(STUFF.more[S.n - 1], 2); S.g.act(S.n > 5 ? "panic" : "nod"); }
            if ((I.ok && S.t > 0.5) || (I.stop && S.n)) { S.g.say(STUFF.end, 2); S.g.act("clap"); snd.good(); S.end({ n: S.n, grade: 1 }); }
        },
        late(S) { let j = 0; for (const p of S.par) { if (p.t < 0) continue; const u = clamp((S.t - p.t) / 0.45, 0, 1), b = BUMP[p.k]; p.g.visible = u < 1; p.g.position.set(mix(p.from.x, b[0], ease(u)), mix(p.from.y, b[1], ease(u)) + Math.sin(u * Math.PI) * 0.35, mix(p.from.z, b[2] + 0.05, ease(u))); p.g.rotation.y += 0.2; const q = S.par[p.k].b, k = clamp((S.t - p.t - 0.4) / 0.25, 0, 1); q.scale.setScalar(Math.max(0.01, k * (1 + Math.sin((S.t - p.t) * 18) * 0.12 * Math.exp(-(S.t - p.t) * 3)))); j = Math.max(j, Math.exp(-(S.t - p.t - 0.4) * 4) * (S.t > p.t + 0.4 ? 1 : 0)); if (u >= 1 && !p.d) { p.d = 1; snd.pop(); } } S.suit.rotation.z = Math.sin(S.t * 15) * 0.05 * j; S.suit.scale.set(1 + S.n * 0.022, 1, 1 + S.n * 0.05); const w = clamp(1 - (S.t - S.at - 0.1) / 0.7, 0, 1); if (w > 0.02) S.hand(-0.1, 1.05, 0.28, w, false, 0.06); else S.noHand(); },
        cam(S, up) { const c = Math.sin(S.t * 0.4) * 0.02; return up ? { from: [0.05 + c, 1.5, 3.3], look: [0.02, 1.02, 0], fov: 50, rate: 4 } : { from: [0.2 + c, 1.4, 2.9], look: [0.18, 0.98, 0], fov: 46, rate: 4 }; },
        bot(S, I) { S.bw = (S.bw || 0) + 1 / 30; I.bot = false; if (S.bw > 0.8 && S.n < (S.o.n || 3)) { S.bw = 0; I.bot = true; } I.stop = S.n >= (S.o.n || 3) && S.t - S.at > 1.2; },
    });
}

// ══ 🏃 SEEN THROUGH ══ forty yards of grass, a man of sixty-one with a list, and things to hop over. He only wants to talk.
const LONG = 42, HOPS = [7, 12.5, 17.5, 22, 27, 31, 35.5];
export function run(o = {}) {
    const who = o.who || "zanvil";
    return play({
        id: "run", at: PLACES.chase, wear: o.suit === false ? null : dress, word: RUN.word, hang: 2.8, cut: true,
        build(S) {
            S.thing(k => { HOPS.forEach((z, i) => { if (i % 3 === 0) { k.cyl(0.2, 0.15, 0.3, PAINT.tomato, 0, 0.15, z, {}, 18); k.torus(0.2, 0.016, STEEL, 0, 0.3, z, { rx: Math.PI / 2 }, 6.283, 20); k.cyl(0.18, 0.18, 0.01, "#7CC3DE", 0, 0.27, z, {}, 18); } else if (i % 3 === 1) { for (const s of [-1, 1]) k.box(0.07, 0.34, 0.07, PAINT.teal, s * 0.55, 0.17, z); for (let q = 0; q < 6; q++) k.box(0.19, 0.09, 0.05, q % 2 ? PAINT.cream : PAINT.tomato, -0.475 + q * 0.19, 0.3, z); } else { k.torus(0.24, 0.06, "#F2B93B", 0, 0.07, z, { rx: Math.PI / 2 }, 6.283, 24); k.torus(0.19, 0.06, "#E0A42E", 0.03, 0.17, z, { rx: Math.PI / 2 }, 6.283, 24); k.cyl(0.035, 0.055, 0.2, STEEL, 0.28, 0.1, z + 0.16, { rx: 1.2 }, 12); } }); }, "RunThings");
            S.z = S.person(who, { x: 0.25, z: -3.4, h: 0 }); if (who === "zanvil") list(S.z); S.her = { x: -0.15, z: 0, y: 0, h: 0, opts: { run: true } };
        },
        start(S) { S.v = 0; S.vy = 0; S.gap = 3.4; S.trips = 0; S.slow = 0; S.nx = 0; S.sayT = 1.2; S.z.say(RUN.see[o.why || "suit"], 2.2); snd.bad(); },
        step(S, dt, I) {
            const H = S.her; S.tell(RUN.how); S.slow = Math.max(0, S.slow - dt); S.v = toward(S.v, S.slow > 0 ? 1.7 : 4.7, dt, 5); H.z += S.v * dt; H.vv = S.v; if ((I.press || I.hop) && H.y <= 0.001) { S.vy = 3.15; snd.whoosh(); } S.vy -= 9.4 * dt; H.y = Math.max(0, H.y + S.vy * dt); if (H.y <= 0) S.vy = Math.max(0, S.vy);
            const t = HOPS[S.nx]; if (t != null && H.z > t - 0.12) { if (H.y < 0.16) { S.trips++; S.slow = 0.75; S.shake = 0.05; snd.thud(); S.say("lulu", ["Oof!", "Sorry, bucket!", "Ow. OW."][S.trips % 3], 1.1); setTimeout(() => S.z && !S.fin && S.z.say(RUN.trip, 1.4), 500); } S.nx++; }
            S.gap = clamp(S.gap + (S.slow > 0 ? -1.75 : 0.1) * dt, 0.55, 5); S.z.at.z = H.z - S.gap; S.z.at.x = toward(S.z.at.x, S.gap < 1.4 ? 0.42 : 0.25, dt, 4); S.z.opts = { walk: S.v }; if ((S.sayT -= dt) < 0) { S.sayT = 2.6; S.z.say(RUN.puff[(S.pn = (S.pn || 0) + 1) % RUN.puff.length], 2); }
            if (S.gap <= 0.8 || H.z >= LONG) { const away = S.gap > 0.8; S.fin = S.t; S.won = away; S.noWord = true; if (ctx.foot.clearSay) ctx.foot.clearSay(S.me.obj); H.vv = away ? 3.2 : 0; H.y = 0; S.z.opts = {}; S.z.say(away ? RUN.away : RUN.got, 3); if (away) S.z.act("cheer"); (away ? snd.done : snd.bad)(); S.tell(""); S.end({ away, grade: away ? 1 : 0, trips: S.trips }); if (!away && o.talk) { S.over = 1e9; setTimeout(() => { S.quiet(); o.talk().catch(e => console.error("[space] caught", e)).then(() => { S.over = 0.3; }); }, X.quick ? 0 : 2300); } }
        },
        late(S, dt) { const H = S.her; if (S.fin) { H.y = 0; if (S.won) H.z += 3.2 * dt; else {      // she stands there and looks innocent; he stands a step away, bent over the list, and has to breathe first
            const T = S.t - S.fin, Z = S.z; H.h = 0.5; Z.at.x = toward(Z.at.x, H.x + (tall() ? 0.86 : 1.1), dt, 6); Z.at.z = toward(Z.at.z, H.z - 0.1, dt, 6); Z.at.h = toward(Z.at.h, -0.5, dt, 7); if (T > (S.pf || 0.2)) { S.pf = T + 1.35; Z.act(T < 4.5 ? "sigh" : "look"); } if (T > 0.7 && !S.inno) { S.inno = 1; S.me.act("innocent"); } S.me.lookAt(Z.at.x, Z.at.z + 0.4, 0.4); Z.p.lookAt(H.x, H.z + 0.6, 0.4);
        } } },
        cam(S, up) { const z = S.fin ? (S.won ? LONG - 1 : S.her.z) : S.her.z; return S.fin && !S.won ? { from: [up ? 0.95 : 1.35, 1.5, z + (up ? 3.35 : 2.75)], look: [up ? 0.3 : 0.38, 1.12, z - 0.1], fov: 50, rate: 6 } : { from: [up ? 0.7 : 1.7, up ? 1.75 : 1.5, z + (up ? 5.0 : 4.2)], look: [0.05, 1.0, z - 0.9], fov: up ? 52 : 50, rate: 14 }; },
        bot(S, I, q) { const t = HOPS[S.nx]; I.hop = t != null && t - S.her.z < 0.95 && t - S.her.z > 0 && (q > 0.6 || S.nx % 3 === 0); },
    });
}

// ── what they come to ──
const rest = async id => { if (!ctx.space.clock.rest()) return false; await tell(id, SHADY.rest, "shrug"); return true; };
/** She's seen through: the run, a man out of breath, what he thinks of it, and then the law the game has. */
export async function caught(way, who, o = {}) {
    const S = CK.S, L = [CROOK.charge[way]], things = S.sewn > 0; if (things) L.push(CROOK.charge.parcels); S.sewn = 0; S.caught++; warm(1.6); saveSoon(); CK.note("crooked", "caught", { charge: L[0], trick: way, who });
    try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant(L); } catch (e) { console.warn("[space] law", e); }      // (her name goes on the list as he sees her, so shutting the game in the middle of the run is no way out; an arrest takes the list along)
    X.with = who; const talk = async () => { const i = await ask(who, RUN.ask[who], [RUN.sorry, RUN.soupy]); await tell(who, i === 1 ? RUN.said.mistake : RUN.said.sorry); await tell(who, RUN.list); }, r = await run({ who, suit: way === "suit", why: o.why || way, talk }); if (!r && ctx.state === "footRun") await talk(); X.with = null;      // (↩️ in the middle of it: she stops, and he has her)
    if (r && r.away) { CK.note("crooked", "away", { trick: way }); saveSoon(); return "away"; }
    try { const F = ctx.foot.debug.F; if (ctx.law && ctx.law.arrest) ctx.law.arrest(L, { onFoot: true, x: F.pos.x, z: F.pos.z, h: ctx.foot.facing || 0 }); } catch (e) { console.warn("[space] law", e); } return "caught";
}
/** One trick, whichever: her hands, the odds, and either the tower or Zanvil. */
async function trick(way, who, scene, tk) {
    if (await rest(who)) return null; const S = CK.S; await need("npcMan", "npcWoman"); const n = S.sewn, r = await scene({ fate: g => ({ seen: CK.rnd() < odds(way, g), line: SHADY.pass[way] }) }); if (!r) return null;
    if (r.fate && r.fate.seen) return caught(way, who, { why: n && CK.rnd() < 0.5 ? "parcels" : way }); if (way !== "papers") S[way]++; warm(0.5); CK.note("crooked", "aboard", { trick: way, n });
    const out = await CK.board(Object.assign({ way: "crooked", trick: way }, tk)); if (out && out.how === "home" && n) { S.been += n; S.sewn = 0; saveSoon(); } if (!out && way === "papers") { S.papers = 1; saveSoon(); } return out;      // (it never left: what she has with her she still has)
}
export const suitDay = () => trick("suit", "zanvil", step, { role: "guest", suit: "long" });
export const papersDay = () => trick("papers", "zanvil", async o => { const r = await papers(o); if (r) { CK.S.papers = 0; saveSoon(); } return r; }, { role: "guest" });
export const soupDay = () => trick("soup", "faivish", crate, { role: "stow" });
export async function stuffDay() { if (await rest("getsh")) return null; await need("npcMan"); const r = await stuff(); if (!r || !r.n) return null; CK.S.sewn = r.n; saveSoon(); CK.note("parcels", "sewn", { n: r.n }); return r; }
/** The prank: she has a lovely afternoon, and a cake. The seat is empty. The bill finds its way back (crook.js › cake). */
export async function callDay() {
    if (await rest("getsh")) return null; const S = CK.S; await tell("getsh", VOICE.ask, "point"); if (!(await goTo("call", "Go behind the washing, by the yard"))) return null; await need("npcWoman"); const r = await voice(); if (!r) return null;
    if (CK.rnd() < odds("call", r.grade) || r.grade <= 0.5) { mind("yitta", "call"); await tell("getsh", VOICE.failed, "shrug"); return r; } S.called++; S.bill = 1; S.tk = { way: "call", role: "guest" }; mind("yitta", "call"); warm(0.3); saveSoon(); CK.note("call", "seat", { role: "guest" }); await tell("getsh", VOICE.after, "point"); return r;
}
export { X, pick };
