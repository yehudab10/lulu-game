// features/space/ways/training.js: 🌀 Coach Springer's yard: the chair that spins, the soup in the dark, the wall of forty buttons, the long suit in the small closet. Yitta Zeiger does each of them next to her, with a binder.
import * as THREE from "three";
import { ctx } from "../../../core/ctx.js";
import { play, snd, clamp, mix, ease, toward, pick, tall, board, font, calm, X } from "./stage.js";
import { PLACES } from "./ways-data.js";
import { SPIN, SOUP, WALL, SUIT, YITTA } from "./scene-lines.js";
import { PAINT } from "../data.js";
import { meld } from "./props.js";

const _v = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), say3 = (o, L, g) => o.say(L[g >= 0.66 ? "well" : g >= 0.34 ? "okay" : "bad"], 3.4);
/** The yard's own ground: a round mat with rings, so each thing stands somewhere. */
const mat = (S, r, a, b) => S.thing(k => { k.cyl(r, r, 0.03, b, 0, 0.015, 0, {}, 48); k.cyl(r * 0.86, r * 0.86, 0.032, a, 0, 0.018, 0, {}, 48); k.torus(r * 0.5, 0.03, b, 0, 0.034, 0, { rx: Math.PI / 2, sz: 0.2 }, 6.2832, 48); }, "YardMat");

// ══ 🌀 THE CHAIR ══ hold = faster. The longer she lasts the better, then she gets off and has to read a card that won't hold still.
const CARDS = ["KUGEL", "MITTENS", "PICKLE", "NAPKIN", "NOODLE", "BUTTON"];
export function spin() {
    return play({
        id: "spin", wear: overalls, ask: ["springer", SPIN.ask], at: PLACES.spin, word: SPIN.word, hang: 2.2,
        build(S) {
            mat(S, 1.75, "#F1E4C8", PAINT.teal); S.thing(k => { k.cyl(0.42, 0.55, 0.16, PAINT.steel, 0, 0.1, 0, {}, 28); k.cyl(0.11, 0.11, 0.34, "#8D969D", 0, 0.32, 0, { m: "shiny" }, 16); for (let i = 0; i < 8; i++) k.ball(0.03, "#D9A441", Math.sin(i * 0.785) * 0.46, 0.19, Math.cos(i * 0.785) * 0.46, { m: "shiny" }, 8); }, "SpinBase");
            const C = S.chair = new THREE.Group(); S.add(C); C.add(S.thing(k => { k.box(0.66, 0.1, 0.6, PAINT.tomato, 0, 0.52, 0); k.box(0.66, 0.82, 0.1, PAINT.tomato, 0, 0.97, -0.3, { rx: -0.08 }); k.box(0.5, 0.18, 0.12, "#F6EEDC", 0, 1.34, -0.33, { rx: -0.08 }); for (const s of [-1, 1]) { k.box(0.09, 0.07, 0.5, "#F6EEDC", s * 0.37, 0.8, 0.02); k.box(0.06, 0.26, 0.06, "#8D969D", s * 0.37, 0.65, 0.18); k.ball(0.05, "#D9A441", s * 0.37, 0.84, 0.25, { m: "shiny" }, 10); } k.box(0.5, 0.05, 0.2, "#8D969D", 0, 0.16, 0.42); for (const s of [-1, 1]) k.box(0.04, 0.4, 0.04, "#8D969D", s * 0.2, 0.33, 0.36, { rx: -0.25 }); }, "SpinChair"));
            const DX = tall() ? 0.98 : 1.5, DY = tall() ? 1.98 : 1.7;
            // the dial on its post: a needle that wants to be in the green
            S.thing(k => { k.cyl(0.05, 0.06, 1.7, PAINT.teal, DX, 0.85, -0.9, {}, 12); }, "SpinPost"); const d = board(0.86, 0.86, 256, (g, W, H) => { g.fillStyle = "#23303A"; g.beginPath(); g.arc(W / 2, H / 2, W / 2, 0, 7); g.fill(); g.fillStyle = "#FBF5E6"; g.beginPath(); g.arc(W / 2, H / 2, W * 0.45, 0, 7); g.fill(); const A = [[0, 0.45, "#DCE6EA"], [0.45, 0.8, "#5FB36A"], [0.8, 1, "#F2B93B"]]; for (const [a, b, c] of A) { g.strokeStyle = c; g.lineWidth = W * 0.12; g.beginPath(); g.arc(W / 2, H / 2, W * 0.35, Math.PI * (0.8 + a * 1.4), Math.PI * (0.8 + b * 1.4)); g.stroke(); } g.fillStyle = "#23303A"; g.textAlign = "center"; g.font = font(H * 0.09, 700); g.fillText("OY", W * 0.82, H * 0.84); g.fillText("EH", W * 0.18, H * 0.84); }, { clear: true }); d.position.set(DX, DY, -0.85); d.userData.round = 0.43; S.add(d); S.needle = S.thing(k => { k.box(0.025, 0.32, 0.02, PAINT.tomato, 0, 0.14, 0); k.cyl(0.05, 0.05, 0.03, "#23303A", 0, 0, 0, { rx: Math.PI / 2 }, 14); }, "SpinNeedle"); S.needle.position.set(DX, DY, -0.82);
            S.coach = coach(S, { x: tall() ? -1.35 : -1.9, z: tall() ? -1.2 : -0.4, h: 0.7 }); S.yitta = rival(S, { x: tall() ? 0.1 : -1.0, z: tall() ? -2.0 : -2.3, h: tall() ? -0.1 : 0.5 }); S.her = { x: 0, z: 0, y: 0.08, h: 0, opts: { sit: true } }; S.a = 0; S.sp = 0; S.ok = 0; S.ph = "spin"; S.dz = 0; S.word = SPIN.word;
            // the card, twice: her two eyes don't agree
            S.word3 = pick(CARDS); S.card = [0, 1].map(i => { const c = board(0.74, 0.36, 512, (g, W, H) => { g.fillStyle = "#FFFDF4"; g.fillRect(0, 0, W, H); g.strokeStyle = PAINT.teal; g.lineWidth = 14; g.strokeRect(10, 10, W - 20, H - 20); g.fillStyle = PAINT.ink; g.textAlign = "center"; g.textBaseline = "middle"; g.font = font(H * 0.42, 800); g.fillText(S.word3, W / 2, H * 0.54); }, { glow: true, clear: true }); c.material.opacity = i ? 0.55 : 0.72; c.material.depthWrite = false; c.renderOrder = 8 + i; c.visible = false; S.add(c); return c; });
        },
        step(S, dt, I) {
            const hold = I.bot != null ? I.bot : I.hold || I.y > 0.4;
            if (S.ph === "spin") {
                S.tell(SPIN.how); const T = S.t; S.sp = clamp(S.sp + (hold ? 0.36 : -0.3) * dt + Math.sin(T * 1.9) * 0.05 * dt, 0, 1); S.a += S.sp * 9 * dt; const inG = S.sp > 0.45 && S.sp < 0.8; if (inG) S.ok += dt; if (S.sp > 0.8) S.over2 = (S.over2 || 0) + dt; S.dz = Math.min(1, S.dz + S.sp * dt * 0.09);
                if ((S.tk = (S.tk || 0) - S.sp * dt * 9) < 0) { S.tk = 1.57; snd.tick(S.sp); } if (S.sp > 0.8 && !S.o1) { S.o1 = 1; S.coach.say(SPIN.fast, 2); S.coach.act("panic"); } if (T > 5 && !S.y1) { S.y1 = 1; S.yitta.say(YITTA.spin, 2.6); }
                if (S.ok > 9 || T > 26) { S.ph = "stop"; S.coach.say(SPIN.stop, 2.2); snd.bell(); }
            } else if (S.ph === "stop") { S.tell(""); S.sp = Math.max(0, S.sp - dt * 0.55); S.a += S.sp * 9 * dt; if (S.sp <= 0) { const r = Math.round(S.a / (Math.PI * 2)) * Math.PI * 2; S.a = toward(S.a, r, dt, 6); if (Math.abs(S.a - r) < 0.03) { S.ph = "read"; S.a = r; S.t2 = S.t; S.sep = 1; S.off = { x: 0.62, y: 0.12 }; S.p = { x: 0, y: 0 }; S.near = 0; S.her.opts = { sit: true }; S.coach.go(-0.75, 0.55, { v: 1.8, h: 0.9 }); S.me.act("dizzy"); } } }
            else if (S.ph === "read") {
                // two cards that drift; her hand brings the one over the other and holds it
                S.tell(SPIN.read); const t = S.t - S.t2, k = 1 - clamp(t / 22, 0, 0.7), amp = (0.34 + 0.2 * (1 - S.ok / 9)) * k; S.off.x = Math.sin(t * 1.15) * amp * 1.35 + Math.sin(t * 2.7) * amp * 0.35; S.off.y = Math.cos(t * 0.93) * amp * 0.7; const T = I.bot2 || { x: I.x * 0.62, y: I.y * 0.42 }; S.p.x = toward(S.p.x, T.x, dt, 6); S.p.y = toward(S.p.y, T.y, dt, 6); S.sep = Math.hypot(S.off.x + S.p.x, S.off.y + S.p.y); S.near = clamp(S.near + (S.sep < 0.15 ? dt : -dt * 0.35), 0, 2); for (const c of S.card) c.visible = true;
                if (S.near >= 1.25 || t > 24) { const got = S.near >= 1.25; S.ph = "over"; for (const c of S.card) { c.position.x = 0; } const g = clamp((S.ok / 9) * 0.62 + (got ? 0.38 * (1 - clamp((t - 5) / 22, 0, 0.6)) : 0) - Math.min(0.15, (S.over2 || 0) * 0.05), 0.05, 1); S.say("lulu", got ? S.word3[0] + S.word3.slice(1).toLowerCase() + "!" : SPIN.guess, 2); snd.done(); setTimeout(() => S.coach && X.on === S && say3(S.coach, SPIN, g), X.quick ? 0 : 900); S.coach.act(g > 0.6 ? "clap" : "shrug"); S.end({ grade: g }); }
            }
        },
        after: true,
        late(S, dt) {
            S.chair.rotation.y = S.a; S.her.h = S.a; S.me.obj.rotation.y = S.G.rotation.y + S.a; const lean = calm() ? 0 : S.sp * 0.16; S.me.obj.rotation.x = -lean * 0.4; S.needle.rotation.z = -(Math.PI * (0.8 + S.sp * 1.4) - Math.PI * 1.5); if (S.ph === "read" || S.ph === "over") { S.me.obj.rotation.z = Math.sin(S.t * 2.2) * 0.07 * (S.ph === "over" ? 0.3 : 1); const x = 0, y = 1.02, z = 0.72; S.card[0].position.set(x - (S.ph === "over" ? 0 : (S.off.x + S.p.x) / 2), y - (S.ph === "over" ? 0 : (S.off.y + S.p.y) / 2), z); S.card[1].position.set(x + (S.ph === "over" ? 0 : (S.off.x + S.p.x) / 2), y + (S.ph === "over" ? 0 : (S.off.y + S.p.y) / 2), z + 0.02); if (S.ph === "over") { S.card[0].material.opacity = 1; S.card[1].visible = false; } }
            if (S.ph === "spin" && S.sp > 0.3) S.me.hand = null; void dt;
        },
        cam(S, up) {
            const r = S.ph === "read" || S.ph === "over"; const s = r ? { from: up ? [0.12, 1.62, 3.9] : [0.1, 1.55, 3.0], look: [0, up ? 1.16 : 1.16, 0.3], fov: up ? 44 : 40, rate: 3 } : { from: up ? [0.45, 2.3, 6.1] : [0.5, 1.75, 4.3], look: up ? [0.06, 1.05, -0.2] : [0.25, 1.02, -0.2], fov: up ? 50 : 44, rate: 3 }; if (r && S.ph !== "over" && !calm()) { const t = S.t; s.from[0] += Math.sin(t * 1.3) * 0.22; s.from[1] += Math.sin(t * 0.9) * 0.1; } return s;
        },
        bot(S, I, q) { if (S.ph === "spin") I.bot = S.sp < 0.56 + (1 - q) * 0.35; if (S.ph === "read") I.bot2 = { x: -S.off.x * (0.4 + q * 0.6), y: -S.off.y * (0.4 + q * 0.6) }; },
    });
}

// ══ 🥣 THE SOUP ══ a cloth over her eyes, a table that rocks. The spoon goes up; keep it level against the rocking.
export function soup() {
    return play({
        id: "soup", wear: overalls, ask: ["springer", SOUP.ask], at: PLACES.soup, word: SOUP.word, hang: 2.2,
        build(S) {
            mat(S, 1.75, "#F1E4C8", PAINT.tomato); S.table = new THREE.Group(); S.add(S.table); S.table.add(S.thing(k => { k.box(1.35, 0.06, 0.72, "#A9743F", 0, 0.76, 0.42); k.box(1.25, 0.012, 0.62, "#F6EEDC", 0, 0.796, 0.42); for (let i = 0; i < 6; i++) k.box(0.1, 0.014, 0.62, "#E9A3A0", -0.5 + i * 0.2, 0.797, 0.42); k.cyl(0.19, 0.12, 0.11, "#FFFFFF", 0.02, 0.86, 0.36, {}, 28); k.cyl(0.165, 0.165, 0.01, "#EBAE45", 0.02, 0.908, 0.36, {}, 28); for (let i = 0; i < 3; i++) k.ball(0.036, "#F6E6BC", 0.02 + Math.cos(i * 2.1) * 0.08, 0.912, 0.36 + Math.sin(i * 2.1) * 0.08, {}, 10); }, "SoupTable")); S.thing(k => { k.cyl(0.09, 0.09, 0.5, "#8D969D", 0, 0.3, 0.42, { m: "shiny" }, 16); k.cyl(0.2, 0.3, 0.1, PAINT.teal, 0, 0.07, 0.42, {}, 26); for (let i = 0; i < 5; i++) k.torus(0.13, 0.022, PAINT.steel, 0, 0.18 + i * 0.1, 0.42, { rx: Math.PI / 2 }, 6.2832, 20); k.ball(0.12, PAINT.steel, 0, 0.7, 0.42, {}, 16); k.box(0.46, 0.06, 0.42, PAINT.teal, 0, 0.44, -0.32); for (const x of [-0.18, 0.18]) for (const z of [-0.16, 0.16]) k.cyl(0.02, 0.02, 0.44, PAINT.teal, x, 0.22, -0.32 + z, {}, 8); }, "SoupStand");
            S.spoon = new THREE.Group(); S.add(S.spoon); S.spoon.add(S.thing(k => { k.cyl(0.012, 0.012, 0.24, "#C9D0D6", 0.13, 0.0, 0, { rz: Math.PI / 2, m: "shiny" }, 8); k.ball(0.055, "#C9D0D6", 0, 0, 0, { sy: 0.4, m: "shiny" }, 14); k.ball(0.045, "#EBAE45", 0, 0.012, 0, { sy: 0.4 }, 12); k.ball(0.028, "#F6E6BC", 0.005, 0.03, 0, {}, 10); }, "SoupSpoon"));
            // the cloth, and the eyes she drew on it herself so nobody worries
            const C = S.cloth = new THREE.Group(); const b = board(0.5, 0.115, 512, (g, W, H) => { g.fillStyle = "#6A3E8E"; g.fillRect(0, 0, W, H); for (const x of [0.33, 0.67]) { g.fillStyle = "#FFFFFF"; g.beginPath(); g.ellipse(W * x, H * 0.5, W * 0.075, H * 0.38, 0, 0, 7); g.fill(); g.fillStyle = "#23303A"; g.beginPath(); g.arc(W * x + (x < 0.5 ? 9 : -9), H * 0.56, W * 0.034, 0, 7); g.fill(); } }); b.geometry.dispose(); b.geometry = new THREE.CylinderGeometry(0.212, 0.212, 0.115, 36, 1, true, -1.18, 2.36); C.add(b); C.add(S.thing(k => { k.cyl(0.207, 0.207, 0.113, "#6A3E8E", 0, 0, 0, {}, 36); for (const s of [-1, 1]) k.box(0.05, 0.19, 0.02, "#6A3E8E", s * 0.045, -0.08, -0.215, { rz: -s * 0.4 }); k.ball(0.035, "#6A3E8E", 0, 0, -0.215, {}, 10); }, "SoupCloth", false)); S.hide = []; S.me.obj.traverse(m => { if (m.isMesh && [].concat(m.material)[0].name === "Shades" && m.visible) { m.visible = false; S.hide.push(m); } }); S.add(C);
            S.coach = coach(S, { x: tall() ? -0.98 : -1.55, z: -0.75, h: 0.8 }); S.yitta = rival(S, { x: tall() ? 0.95 : 1.55, z: -0.95, h: -0.6 }); S.her = { x: 0, z: -0.32, y: 0.03, h: 0, opts: { sit: true } }; S.n = 0; S.ph = "dip"; S.pt = 0; S.level = 0; S.lv = 0; S.k = 0; S.keep = 1; S.sum = 0; S.drops = [];
        },
        step(S, dt, I) {
            S.pt += dt; const T = S.t, hard = 0.75 + S.n * 0.28; S.rock = Math.sin(T * 1.25) * 0.55 + Math.sin(T * 2.35 + 1) * 0.35;
            if (S.ph === "dip") { S.k = 0; S.level *= 0.9; if (S.pt > 0.7) { S.ph = "lift"; S.pt = 0; S.keep = 1; snd.pop(); } }
            else if (S.ph === "lift") {
                S.tell(S.n < 2 ? SOUP.how : ""); const push = I.bot != null ? I.bot : I.x; S.lv += (S.rock * 1.9 * hard + Math.sin(S.level) * 2.2 + push * 5.2) * dt; S.lv *= Math.exp(-1.7 * dt); S.level += S.lv * dt; if (Math.abs(S.level) > 1.15) { S.level = Math.sign(S.level) * 1.15; S.lv *= -0.2; } S.k = Math.min(1, S.k + dt / 3.3);
                const bad = Math.max(0, Math.abs(S.level) - 0.36); if (bad > 0) { const d = bad * dt * 1.5; S.keep = Math.max(0, S.keep - d); if (Math.random() < bad * dt * 26 && S.keep > 0) { S.spill = 1; S.w(...S.at0, _v); const fx = ctx.car && ctx.car.fx; if (fx) fx.emit(_v.x, _v.y, _v.z, (Math.random() - 0.5) * 0.5, 0.2, (Math.random() - 0.5) * 0.5, 0.12, 0.6, [0.95, 0.7, 0.25]); snd.wet(); S.coach.wince(); S.yitta.wince("no"); } }
                if (S.k >= 1) { S.ph = "eat"; S.pt = 0; S.sum += S.keep; S.n++; S.me.act("eat"); snd.good(); S.say("lulu", S.keep > 0.6 ? SOUP.yum : SOUP.nose, 1.4); if (S.n === 1) S.yitta.say(YITTA.soup, 2.4); if (S.n === 2 && S.sum < 1.2) S.coach.say(SOUP.tie, 2.2); }
            } else if (S.ph === "eat") { S.level = toward(S.level, 0, dt, 8); S.lv = 0; if (S.pt > 0.85) { if (S.n >= 4) { const g = clamp(S.sum / 4 * 1.08 - 0.06, 0.03, 1); S.ph = "over"; snd.done(); say3(S.coach, SOUP, g); S.coach.act(g > 0.6 ? "clap" : "facepalm"); S.end({ grade: g }); } else { S.ph = "back"; S.pt = 0; } } }
            else if (S.ph === "back") { S.k = Math.max(0, S.k - dt * 3); if (S.k <= 0) { S.ph = "dip"; S.pt = 0; } }
        },
        at0: null, after: true, end(S) { for (const m of S.hide || []) m.visible = true; },
        late(S, dt) {
            S.table.rotation.z = calm() ? S.rock * 0.03 : S.rock * 0.09; const k = ease(S.k), x = mix(0.04, 0.0, k), y = mix(0.95, 1.13, k) + Math.sin(k * Math.PI) * 0.05, z = mix(0.36, 0.0, k); S.at0 = [x, y, z]; S.spoon.position.set(x, y, z); S.spoon.rotation.set(0, 0, S.level * 0.75); if (S.ph !== "over") S.hand(x + 0.2, y + Math.sin(S.level * 0.75) * 0.2 - 0.01, z + 0.02, 1, false, 0.04); else { S.noHand(); S.spoon.visible = false; }
wearOnHead(S, S.cloth, 1.565); void dt;
        },
        cam(S, up) { return up ? { from: [0.0, 1.42, 3.15], look: [0, 1.06, 0], fov: 46, rate: 4 } : { from: [0.18, 1.38, 2.3], look: [0, 1.08, 0], fov: 42, rate: 4 }; },
        bot(S, I, q) { I.bot = clamp(-(S.level * 1.6 + S.lv * 0.9 + (S.rock || 0) * 0.34) * (q < 0.5 ? q * 0.6 : 0.35 + q * 0.75), -1, 1); },
    });
}
const _m = new THREE.Matrix4(), _n = new THREE.Matrix4();
/** A thing on her head, moving with it: `y` = how high it sits on her standing (her eyes are at 1.56). */
export function wearOnHead(S, o, y, person = S.me) {
    if (!S.hb) { S.hb = {}; person.obj.traverse(m => { if (m.isSkinnedMesh && !S.hb.b) { const i = m.skeleton.bones.findIndex(b => b === person.limbs.Head || /head/i.test(b.name)); if (i >= 0) S.hb = { b: m.skeleton.bones[i], inv: m.skeleton.boneInverses[i] }; } }); }
    if (!S.hb.b) { o.visible = false; return; } S.hb.b.updateWorldMatrix(true, false); _m.copy(S.G.matrixWorld).invert().multiply(S.hb.b.matrixWorld).multiply(S.hb.inv).multiply(_n.makeTranslation(0, y, 0)); _m.decompose(o.position, o.quaternion, o.scale);
}

// ══ 🔘 THE WALL ══ forty buttons, one of them matters. Coach says what it isn't; the others all do something.
const COL = [["tomato", PAINT.tomato], ["mustard", "#F2B93B"], ["teal", PAINT.teal], ["cream", "#FFF8E6"], ["pink", "#F28CA8"]], SHP = ["round", "square", "star", "long"];
export function wall() {
    return play({
        id: "wall", wear: overalls, ask: ["springer", WALL.ask], at: PLACES.wall, word: WALL.word, hang: 2.4,
        build(S) {
            const up = tall(), C = S.C = up ? 5 : 8, R = S.R = up ? 8 : 5, G = S.gap = up ? 0.245 : 0.27, y0 = S.y0 = up ? 0.42 : 0.62; mat(S, 1.9, "#F1E4C8", PAINT.steel); const w = C * G + 0.22, h = R * G + 0.24; S.wx = i => (i - (C - 1) / 2) * G; S.wy = j => y0 + (R - 1 - j) * G + 0.08;
            S.thing(k => { k.box(w + 0.1, h + 0.1, 0.18, PAINT.teal, 0, y0 + (R - 1) * G / 2 + 0.08, -0.5); k.box(w, h, 0.2, "#DFE5E2", 0, y0 + (R - 1) * G / 2 + 0.08, -0.49); for (const s of [-1, 1]) { k.box(0.1, 2.2, 0.1, PAINT.teal, s * (w / 2 - 0.1), 1, -0.68, { rx: 0.05 }); k.box(0.12, 0.08, 0.9, PAINT.teal, s * (w / 2 - 0.1), 0.05, -0.7); } }, "WallBoard");
            const all = []; for (const [c] of COL) for (const s of SHP) for (const b of [0, 1]) all.push({ c, s, big: b }); all.sort(() => Math.random() - 0.5); S.b = all.map((o, i) => Object.assign(o, { i: i % C, j: Math.floor(i / C), k: 0, dead: 0 })); const star = S.star = pick(S.b.filter(b => b.i > 0 && b.i < C - 1 && b.j > 0 && b.j < R - 1));
// (one draw a shape, not one a button: b.g is only where the button is, late() writes it down)
            const R0 = 0.088, unit = { round: new THREE.CylinderGeometry(R0, R0, 0.07, 22).rotateX(Math.PI / 2), square: new THREE.BoxGeometry(R0 * 1.8, R0 * 1.8, 0.07), long: new THREE.BoxGeometry(R0 * 2.2, R0 * 0.9, 0.07), star: starGeo(R0 * 1.32) };
            S.im = SHP.map(s => { const l = S.b.filter(b => b.s === s), im = new THREE.InstancedMesh(unit[s], new THREE.MeshStandardMaterial({ roughness: 0.55 }), l.length); im.userData.own = im.userData.still = true; im.frustumCulled = false; l.forEach((b, n) => { b.im = im; b.n = n; im.setColorAt(n, new THREE.Color(COL.find(q => q[0] === b.c)[1])); const k = b.big ? 1 : 0.68; b.g = new THREE.Object3D(); b.g.scale.set(k, k, 1); b.g.position.set(S.wx(b.i), S.wy(b.j), -0.365); b.g.updateMatrix(); im.setMatrixAt(n, b.g.matrix); }); S.add(im); return im; });
            // what it isn't, four times: each line leaves fewer
            const not = (n, f, t) => ({ n, f, t }), cl = []; const cs = COL.map(q => q[0]).filter(c => c !== star.c).sort(() => Math.random() - 0.5), ss = SHP.filter(s => s !== star.s).sort(() => Math.random() - 0.5); cl.push(not(1, b => b.c !== cs[0] && b.c !== cs[1], WALL.color(cs[0], cs[1])), not(2, b => b.s !== ss[0] && b.s !== ss[1], WALL.shape(ss[0], ss[1])), not(3, b => !!b.big === !!star.big, star.big ? WALL.big : WALL.small), not(4, b => b.c === star.c, WALL.last(star.c)));
            S.clues = cl; S.ci = -1; S.ct = 0; S.cur = { x: S.wx(0), y: S.wy(R - 1) }; S.sel = S.b[0]; S.miss = 0; S.sil = 0; S.coach = coach(S, up ? { x: 0.16, z: -1.15, y: 1.2, h: 0 } : { x: 1.75, z: 0.1, h: -0.9 }); S.yitta = rival(S, { x: up ? 2.1 : -2.45, z: -0.35, h: up ? -0.9 : 0.9 });
            // (upright there's no room beside it: she is up her ladder behind the board and looks over the top)
            if (up) { S.coach.sayY = 2.0; S.thing(k => { for (const s of [-1, 1]) { k.box(0.07, 1.25, 0.07, "#F2B93B", 0.16 + s * 0.3, 0.62, -1.02, { rx: -0.12 }); k.box(0.07, 1.25, 0.07, "#D9A02E", 0.16 + s * 0.3, 0.62, -1.5, { rx: 0.12 }); } k.box(0.7, 0.06, 0.5, PAINT.tomato, 0.16, 1.17, -1.2); }, "SpaceHeld"); } S.side = -(w / 2 + (up ? 0.27 : 0.42)); S.her = { x: S.side, z: 0.02, y: 0, h: 2.2, opts: {} }; S.stick = S.thing(k => { k.cyl(0.011, 0.016, 1, "#A9743F", 0, 0.5, 0, {}, 8); k.ball(0.024, PAINT.tomato, 0, 1, 0, {}, 10); }, "WallPointer");
            S.ring = S.thing(k => k.torus(0.118, 0.011, "#23303A", 0, 0, 0, {}, 6.2832, 26), "WallRing", false); S.lamp = S.thing(k => k.ball(0.09, "#FFF3B0", 0, 0, 0, { m: "glow" }, 16), "WallLamp", false); S.lamp.visible = false; S.lamp.position.set(0, y0 + (R - 1) * G + 0.4, -0.45); S.confetti = 0; S.brolly = null;
        },
        step(S, dt, I) {
            S.ct -= dt; if (S.ct <= 0 && S.ci < 3 && !S.fin) { S.ci++; S.ct = S.ci ? 7 : 5.5; S.coach.say(S.clues[S.ci].t, 5); S.coach.act("point"); if (S.ci === 1) S.yitta.say(YITTA.wall, 2.4); }
            const u = S.under("z", -0.36); let pickd = null; if (I.bot) { S.cur = { ...I.bot }; } else if (I.stick) { S.cur.x = clamp(S.cur.x + I.x * dt * 1.1, S.wx(0), S.wx(S.C - 1)); S.cur.y = clamp(S.cur.y + I.y * dt * 1.1, S.wy(S.R - 1), S.wy(0)); } else if (u && I.on) { S.cur = { x: u.x, y: u.y }; }
            let m = 9; for (const b of S.b) { const d = Math.hypot(S.wx(b.i) - S.cur.x, S.wy(b.j) - S.cur.y); if (d < m) { m = d; pickd = b; } } S.sel = m < 0.2 ? pickd : S.sel; S.tell(S.t < 12 ? WALL.how : ""); S.noWord = false;
            if ((I.press || I.go) && S.sel && !S.fin) { I.go = false; const b = S.sel; b.k = 1; S.me.act; if (b === S.star) { S.fin = 1; S.lamp.visible = true; snd.good(); snd.bell(); const g = clamp(1 - S.miss * 0.17 - Math.max(0, S.t - 26) * 0.012 + (S.ci < 3 ? 0.08 : 0), 0.08, 1); say3(S.coach, WALL, g); S.coach.act("clap"); S.end({ grade: g, miss: S.miss }); } else if (b.dead) snd.tick(0); else { b.dead = 1; S.miss++; silly(S, b); if (S.miss >= 7) { S.fin = 1; S.coach.say(WALL.bad, 3); S.end({ grade: 0.1, miss: S.miss }); } } }
            if (S.t > 75 && !S.fin) { S.fin = 1; S.coach.say(WALL.bad, 3); S.end({ grade: 0.12, miss: S.miss }); }
        },
        after: true,
        late(S, dt) {
            for (const b of S.b) { b.k = Math.max(0, b.k - dt * 3); const p = Math.sin(clamp(b.k, 0, 1) * Math.PI) * 0.045; b.g.position.z = -0.365 - p - (b.dead ? 0.025 : 0); b.g.updateMatrix(); b.im.setMatrixAt(b.n, b.g.matrix); } for (const im of S.im) im.instanceMatrix.needsUpdate = true;
            const b = S.sel, x = b ? S.wx(b.i) : 0, y = b ? S.wy(b.j) : 1; S.ring.position.x = toward(S.ring.position.x, x, dt, 22); S.ring.position.y = toward(S.ring.position.y, y, dt, 22); S.ring.position.z = -0.34; S.ring.visible = !S.fin; const hx = S.side + 0.24, hy = clamp(S.ring.position.y * 0.55 + 0.52, 0.8, 1.45), hz = -0.02; S.hand(hx, hy, hz, 1, false, 0.05); _v.set(S.ring.position.x - hx, S.ring.position.y - hy, -0.33 - (b ? b.k * 0.04 : 0) - hz); S.stick.position.set(hx, hy, hz); S.stick.scale.y = _v.length(); S.stick.quaternion.setFromUnitVectors(UP, _v.normalize()); for (const f of S.fun || []) f(dt);
        },
        cam(S, up) { return up ? { from: [0.0, 1.6, 5.45], look: [-0.14, 1.36, -0.3], fov: 50, rate: 4 } : { from: [0.35, 1.5, 3.1], look: [0.04, 1.12, -0.3], fov: 46, rate: 4 }; },
        bot(S, I, q) { const w = 5.5 + (1 - q) * 4, ok = S.ci >= 3 || S.t > w * 3; if (S.t - (S.bt || 0) < 1.2) return; if (ok) { I.bot = { x: S.wx(S.star.i), y: S.wy(S.star.j) }; if (S.sel === S.star) { S.bt = S.t; I.go = true; } } else if (q < 0.7 && S.t > 3 && S.miss < (1 - q) * 5) { S.bt = S.t + 1.5; const b = pick(S.b.filter(z => z !== S.star && !z.dead)); I.bot = { x: S.wx(b.i), y: S.wy(b.j) }; S.sel = b; I.go = true; } },
    });
}
const starGeo = r => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? r * 0.5 : r; s[i ? "lineTo" : "moveTo"](Math.sin(a) * q, Math.cos(a) * q); } return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 }).translate(0, 0, -0.02); };
/** What a wrong button does. Never the same thing twice in a row. */
function silly(S, b) {
    S.fun = S.fun || []; const n = S.sil++ % 6, x = S.wx(b.i), y = S.wy(b.j), t = { v: 0 }; snd.bad(); S.yitta.wince("facepalm");
    if (n === 0) { S.coach.say(WALL.silly[0], 2.6); snd.whoosh(); for (let i = 0; i < 16; i++) S.dust(x, y, -0.2, 1, [[0.95, 0.4, 0.3], [0.95, 0.75, 0.25], [0.2, 0.6, 0.55]][i % 3], 2.4, 0.16); }
    else if (n === 1) { const h = S.thing(k => { k.cyl(0.13, 0.13, 0.1, "#23303A", 0, 0.05, 0, {}, 18); k.cyl(0.21, 0.21, 0.015, "#23303A", 0, 0, 0, {}, 22); k.cyl(0.132, 0.132, 0.03, "#D8432E", 0, 0.02, 0, {}, 18); }, "WallHat"); let vy = 3.1, z = -0.3; h.position.set(x, y, z); S.fun.push(dt => { t.v += dt; vy -= 7 * dt; z += dt * 0.6; h.position.y = Math.max(0.03, h.position.y + vy * dt); h.position.z = Math.min(0.9, z); h.rotation.x += dt * (h.position.y > 0.05 ? 6 : 0); if (h.position.y <= 0.03) { h.rotation.x = 0; } }); S.coach.say(WALL.silly[1], 2.4); snd.pop(); }
    else if (n === 2) { S.coach.say(WALL.silly[2], 2.4); for (let i = 0; i < 5; i++) setTimeout(() => X.on === S && snd.tick(i / 5), i * 90); let r = 0; S.fun.push(dt => { r += dt; if (r < 2.2) for (const q of S.b) q.g.rotation.z = r * 5.7; else for (const q of S.b) q.g.rotation.z = 0; }); }
    else if (n === 3) { S.coach.say(WALL.silly[3], 2.4); snd.whoosh(); const g = S.thing(k => { k.cyl(0.012, 0.012, 0.5, "#8D969D", 0, -0.2, 0, {}, 6); k.cone(0.42, 0.2, "#F28CA8", 0, 0.12, 0, {}, 10); }, "WallBrolly"); g.position.set(S.coach.at.x, 1.95, S.coach.at.z); let k = 0; S.fun.push(dt => { k = Math.min(1, k + dt * 4); g.scale.set(0.15 + 0.85 * ease(k), 1, 0.15 + 0.85 * ease(k)); }); S.coach.act("look"); }
    else if (n === 4) { S.coach.say(WALL.silly[4], 2.4); snd.hum(180, 0.09); setTimeout(() => X.on === S && snd.hum(140, 0.09), 160); S.shake = 0.12; }
    else { S.coach.say(WALL.silly[5], 2.6); S.yitta.act("panic"); snd.bell(); }
}

// ══ 🧑‍🚀 THE SUIT ══ a closet the size of a closet. In she goes in her own clothes; it rocks, it thumps, an arm comes out, and then she comes out, eventually.
export function suit() {
    return play({
        id: "suit", wear: overalls, ask: ["springer", SUIT.ask], at: PLACES.suit, word: SUIT.word, hang: 2.6,
        build(S) {
            mat(S, 1.75, "#F1E4C8", "#6A3E8E"); S.box = new THREE.Group(); S.add(S.box); S.box.add(S.thing(k => { k.box(1.0, 0.08, 0.9, PAINT.teal, 0, 0.08, 0); k.box(1.0, 0.08, 0.9, PAINT.teal, 0, 2.12, 0); k.box(1.0, 2.0, 0.06, "#2A7E7A", 0, 1.1, -0.43); for (const s of [-1, 1]) k.box(0.06, 2.0, 0.9, PAINT.teal, s * 0.48, 1.1, 0); for (const s of [-1, 1]) for (const z of [-0.35, 0.35]) k.ball(0.06, "#D9A441", s * 0.4, 0.05, z, { m: "shiny" }, 8); k.cyl(0.018, 0.018, 0.9, "#8D969D", 0, 1.98, 0.38, { rz: Math.PI / 2, m: "shiny" }, 8); }, "SuitCloset")); const sg = board(0.7, 0.16, 256, (g, W, H) => { g.fillStyle = "#F6EEDC"; g.fillRect(0, 0, W, H); g.fillStyle = PAINT.ink; g.textAlign = "center"; g.font = font(H * 0.6, 700); g.fillText("SUITS (1)", W / 2, H * 0.72); }); sg.position.set(0, 2.2, 0.47); S.box.add(sg);
            // the curtain: strips that swing
            S.strip = []; for (let i = 0; i < 9; i++) { const g = S.thing(k => k.box(0.108, 1.82, 0.03, i % 2 ? "#F6EEDC" : PAINT.tomato, 0, -0.91, 0), "SuitCurtain"); g.position.set(-0.41 + i * 0.1025, 1.97, 0.4); S.box.add(g); S.strip.push(g); } S.elbow = S.thing(k => { k.ball(0.13, "#F4F1E8", 0, 0, 0.06, { sz: 1.3 }, 14); k.torus(0.11, 0.025, PAINT.tomato, 0, 0, 0.02, {}, 6.2832, 18); }, "SuitElbow"); S.elbow.visible = false; S.box.add(S.elbow);
            S.coach = coach(S, { x: tall() ? -1.02 : -1.5, z: tall() ? -0.6 : 0, h: 0.8 }); S.yitta = rival(S, { x: tall() ? 1.02 : 1.6, z: tall() ? -0.7 : 0, h: -0.7 }); S.her = { x: 0, z: 1.25, y: 0, h: Math.PI, opts: {} }; S.ph = "in"; S.k = 0; S.side = 1; S.tilt = 0; S.tv = 0; S.err = 0; S.good = 0; S.par = 14; S.beat = 0;
        },
        step(S, dt, I) {
            if (S.walk && S.ph === "in" && !S.go1) return;
            if (S.ph === "in") { if (!S.go1) { S.go1 = 1; S.go(0, 0.1, 1.3, 0); snd.whoosh(); } else if (!S.walk) { S.ph = "pull"; S.t0 = S.t; S.hidden = true; } return; }
            if (S.ph === "pull") {
                // it leans one way, she pulls the other: left, right, left; a pull with the lean gets her stuck
                S.tell(SUIT.how); S.beat += dt; const want = S.side, lean = Math.sin(clamp(S.beat / 0.8, 0, 1) * Math.PI / 2); S.want = want; S.aim = want * lean * 0.55; let p = 0; if (I.bot) { p = I.bot; I.bot = 0; } else { const x = I.x; if (Math.abs(x) > 0.55 && Math.sign(x) !== S.lastX) { p = Math.sign(x); S.lastX = p; } if (Math.abs(x) < 0.25) S.lastX = 0; if (I.press && Math.abs(x) < 0.3) p = -want; }
                if (p) { if (p === -want && S.beat > 0.28) { S.k = Math.min(1, S.k + 0.085 + 0.045 * lean); S.good++; S.tv += p * 5; snd.thud(); S.side = -S.side; S.beat = 0; S.pop = 1; S.px = p; S.py = 0.6 + Math.random() * 0.9; if (S.good === 3) S.yitta.say(YITTA.suit, 2.6); if (S.good === 5) { S.coach.say(SUIT.foot, 2.4); } S.shake = 0.05; S.dust(p * 0.5, 0.2, 0.3, 3); } else { S.err++; S.tv += p * 8; snd.bad(); S.k = Math.max(0, S.k - 0.07); S.me; S.coach.say(pick(SUIT.stuck), 1.6); S.beat = 0; } }
                if (S.beat > 2.2) { S.k = Math.max(0, S.k - dt * 0.05); } if (S.k >= 1 || S.t - S.t0 > 45) { S.ph = "out"; S.t2 = S.t; S.tv += 6; snd.whoosh(); S.hidden = false; if (S.undress) { S.undress(); S.undress = null; } S.dressed = dress(S.me); S.her.x = 0; S.her.z = 0.1; S.her.h = 0; S.go(0, 1.35, 1.0, 0); }
            } else if (S.ph === "out" && !S.walk && S.t - S.t2 > 1.2) { S.ph = "over"; const g = clamp(1 - S.err * 0.13 - Math.max(0, S.t2 - S.t0 - S.par) * 0.025, 0.05, 1) * (S.k >= 1 ? 1 : 0.4); S.me.act(g > 0.5 ? "twirl" : "shrug") || S.me.act("wave"); snd.done(); S.say("lulu", SUIT.her, 2.2); setTimeout(() => X.on === S && say3(S.coach, SUIT, g), X.quick ? 0 : 700); S.coach.act(g > 0.5 ? "clap" : "facepalm"); S.end({ grade: g }); }
        },
        after: true,
        late(S, dt) {
            S.tv += (-(S.tilt - (S.aim || 0) * 0.16) * 60 - S.tv * 7) * dt; S.tilt += S.tv * dt * 0.3; S.box.rotation.z = clamp(-S.tilt, -0.16, 0.16); const part = S.ph === "pull" ? 0 : clamp(1 - Math.abs(S.her.z - 0.5) / 0.7, 0, 1); S.strip.forEach((g, i) => { const s = i < 4.5 ? -1 : 1; g.rotation.z = -S.tilt * 1.1 + Math.sin(S.t * 6 + i) * 0.03; g.rotation.x = -part * 0.75 * (1 - Math.abs(i - 4) / 6) + Math.sin(S.t * 9 + i * 0.7) * (S.ph === "pull" ? 0.05 : 0); void s; }); S.pop = Math.max(0, (S.pop || 0) - dt * 2.6); S.elbow.visible = S.pop > 0; if (S.pop > 0) S.elbow.position.set((S.px || 1) * 0.24, S.py || 1, 0.36 + Math.sin(S.pop * Math.PI) * 0.17);
        },
        end(S) { if (S.dressed) S.dressed(); },
        cam(S, up) { return up ? { from: [0.25, 1.65, 4.9], look: [0, 1.12, 0], fov: 48, rate: 4 } : { from: [0.35, 1.6, 4.1], look: [0, 1.15, 0], fov: 42, rate: 4 }; },
        bot(S, I, q) { if (S.ph === "pull" && S.beat > 0.42 + (1 - q) * 0.7) { I.bot = Math.random() < 0.45 + q * 0.55 ? -S.side : S.side; } },
    });
}

/** The coach with her clipboard and whistle, Yitta with the binder: they've got hands, they use them. */
const coach = (S, at) => { const c = S.person("springer", at); c.hold(k => { k.box(0.24, 0.32, 0.018, "#8A5A3B", 0, 0, 0); k.box(0.2, 0.26, 0.02, "#FFFDF4", 0, -0.012, 0.003); k.box(0.1, 0.035, 0.034, "#8D969D", 0, 0.15, 0.003, { m: "shiny" }); for (let i = 0; i < 5; i++) k.box(0.13, 0.012, 0.022, i % 2 ? "#D8432E" : "#9AA6AE", 0.01, 0.07 - i * 0.045, 0.004); }).busy("point", "nod", "write", "look"); if (c.p.limbs && c.p.limbs.Body) { const w = c.wh = meld([[new THREE.TorusGeometry(0.115, 0.009, 6, 22).rotateX(1.15).translate(0, 1.27, 0.09), PAINT.tomato], [new THREE.SphereGeometry(0.032, 12, 8).translate(0, 1.16, 0.2), "#E3B341"], [new THREE.BoxGeometry(0.06, 0.028, 0.03).translate(0.035, 1.172, 0.2), "#E3B341"]], { rough: 0.35, name: "CoachWhistle", shadow: false }); c.p.limbs.Body.add(w); S.junk.push(w); } return c; };
const rival = (S, at) => S.person("yitta", at).hold(k => { k.box(0.27, 0.33, 0.07, "#6A3E8E", 0, 0, 0); k.box(0.25, 0.3, 0.05, "#FFFDF4", 0.018, 0, 0.004); for (let i = 0; i < 6; i++) k.box(0.035, 0.03, 0.012, [PAINT.tomato, "#F2B93B", PAINT.teal][i % 3], 0.15, 0.12 - i * 0.047, 0); }, { z: 0.29, rx: -0.2, y: 1.08 }).busy("nod", "look", "read", "think");
/** Training overalls: her own body in loose teal cloth to the ankles, a belt, a collar. Nothing that spins, tips or floats her is done in a skirt. */
export const overalls = person => dress(person, { kind: "overalls" });
/** 🧑‍🚀 The long suit on her: her own skinned body, puffed out and white (sleeves, trousers, boots bend as she does), the skirt out of the picture, and the hard parts on her back, chest, neck and wrists. → takes it off again. (The flight's own suit is orbit/'s.) */
export function dress(person, o = {}) {
    const N = !!o.lite, M = !N && ctx.gfx && ctx.gfx.tier !== "high", work = o.kind === "overalls", W = o.white || (work ? "#3C8F96" : "#F6F2E8"), T = o.trim || (work ? "#F2B93B" : PAINT.tomato), back = [], put = [], mats = [], later = [], puff = (m, k, hex) => { const mt = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.82 }); mt.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n{ float fold = 0.75 + 0.25 * sin(position.y * 62.0); transformed += normalize(objectNormal) * ${k.toFixed(3)} * fold; }`); }; mt.customProgramCacheKey = () => "spacesuit" + k; mats.push(mt); back.push([m, m.material, m.visible]); m.material = mt; };
    person.obj.traverse(m => { if (!m.isSkinnedMesh) return; const n = [].concat(m.material)[0].name; if (n === "Top") puff(m, work ? 0.014 : 0.045, W); else if (n === "Tights") puff(m, work ? 0.04 : 0.055, W); else if (n === "Shoes") puff(m, work ? 0.012 : 0.03, work ? "#23303A" : "#D7DEDF"); else if (n === "Bottom") { back.push([m, m.material, m.visible]); m.visible = false; } });
    const L = person.limbs || {}, on = (limb, list, name) => { if (!limb) return; const m = meld(list, { rough: 0.7, name }); limb.add(m); put.push(m); }, tor = (r, t, y, sx = 1, sz = 1) => new THREE.TorusGeometry(r, t, N ? 5 : M ? 6 : 8, N ? 16 : M ? 20 : 26).rotateX(Math.PI / 2).scale(sx, 1, sz).translate(0, y, 0), y0 = 0.03;
    if (work) on(L.Body, [[new THREE.SphereGeometry(0.2, 22, 14).scale(0.98, 0.72, 0.8).translate(0, 0.87 + y0, 0), W], [tor(0.196, 0.02, 0.955 + y0, 1, 0.78), T], [tor(0.118, 0.018, 1.35 + y0), T], [new THREE.BoxGeometry(0.1, 0.06, 0.02).translate(-0.08, 1.2 + y0, 0.172), "#F6EEDC"], [new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8).translate(0, 1.15 + y0, 0.172), "#E3E7E4"]], "Overalls");
    else on(L.Body, [[new THREE.SphereGeometry(0.205, N ? 14 : M ? 18 : 22, N ? 9 : M ? 11 : 14).scale(1.02, 0.72, 0.84).translate(0, 0.87 + y0, 0), W], [tor(0.2, 0.024, 0.955 + y0, 1, 0.8), T], [new THREE.CylinderGeometry(0.212, 0.248, 0.36, N ? 18 : 28, 1, true).scale(1.02, 1, 0.92).translate(0, 0.785 + y0, 0), W], [tor(0.246, 0.022, 0.605 + y0, 1.02, 0.92), T], [tor(0.125, 0.026, 1.36 + y0), PAINT.teal], [new THREE.BoxGeometry(0.2, 0.12, 0.05).translate(0, 1.17 + y0, 0.185), "#D7DEDF"], [new THREE.CylinderGeometry(0.018, 0.018, 0.03, N ? 8 : 12).rotateX(Math.PI / 2).translate(-0.055, 1.185 + y0, 0.215), T], [new THREE.CylinderGeometry(0.018, 0.018, 0.03, N ? 8 : 12).rotateX(Math.PI / 2).translate(0, 1.185 + y0, 0.215), "#F2B93B"], [new THREE.CylinderGeometry(0.018, 0.018, 0.03, N ? 8 : 12).rotateX(Math.PI / 2).translate(0.055, 1.185 + y0, 0.215), PAINT.teal], [new THREE.BoxGeometry(0.3, 0.36, 0.13).translate(0, 1.12 + y0, -0.21), "#E3E7E4"], [new THREE.BoxGeometry(0.31, 0.05, 0.135).translate(0, 1.24 + y0, -0.21), T]], "SuitHard");
    if (!work) for (const n of ["Arm_R", "Arm_L"]) on(L[n], [[tor(0.078, 0.02, -0.06), T]], "SuitBand");
    // (over each knee a soft band, on the knee itself: whoever has no knees of her own has no seam there either)
    if (!work) { const seen = new Set(); person.obj.traverse(m => { if (!m.isSkinnedMesh) return; m.skeleton.bones.forEach((b, i) => { if (!/^Shin/.test(b.name) || seen.has(b)) return; seen.add(b); const g = meld([[tor(0.1, 0.036, 0.0, 1, 1.05), W]], { rough: 0.8, name: "SuitKnee" }), inv = m.skeleton.boneInverses[i], p = _v.setFromMatrixPosition(_m.copy(inv).invert()); g.applyMatrix4(_m.copy(inv).multiply(_n.makeTranslation(p.x, p.y, p.z))); put.push(g); later.push([b, g]); }); }); for (const [b, g] of later) b.add(g); }
    return () => { for (const [m, mt, v] of back) { m.material = mt; m.visible = v; } for (const m of put) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } for (const m of mats) m.dispose(); };
}
