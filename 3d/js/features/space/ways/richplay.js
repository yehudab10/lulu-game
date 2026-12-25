// features/space/ways/richplay.js: 💺 Reb Zev in person: the bargain (he watches her face, the price is chalk on a slate, she holds her cheeks), and the little rocket she paints so the big one gets painted.
import * as THREE from "three";
import { ctx } from "../../../core/ctx.js";
import { wallet, saveSoon } from "../../../core/save.js";
import { play, snd, clamp, mix, ease, toward, pick, tall, board, font, calm } from "./stage.js";
import { PLACES, FACE, SEAT, OWN, HULLS, NOSES, NAMES } from "./ways-data.js";
import * as R from "./rules.js";
import { SEATQ, OWNQ } from "./scene-lines.js";
import { RICH } from "./ways-lines.js";
import { tell, ask, need } from "./talk.js";
import { RB, fmt } from "./rich.js";
import { PAINT } from "../data.js";
import { grin } from "./props.js";
import { wearOnHead } from "./training.js";
import { makeShip, hullR } from "../site/rocket.js";

const _v = new THREE.Vector3(), UP$ = new THREE.Vector3(0, 1, 0), rnd = (a, b) => a + Math.random() * (b - a);

// ══ 💺 THE BARGAIN ══ five lovely things come out of his box. The gladness has to go somewhere: out, while he isn't looking; in, while he is.
const THINGS = {
    window(k) { k.torus(0.13, 0.03, PAINT.mustard, 0, 0, 0, {}, 6.283, 26); k.cyl(0.125, 0.125, 0.015, "#8FD0F0", 0, 0, 0, { rx: Math.PI / 2 }, 24); k.ball(0.035, "#FFFFFF", -0.03, 0.02, 0.01, { sz: 0.4 }); k.ball(0.028, "#FFFFFF", 0.02, 0.012, 0.01, { sz: 0.4 }); k.box(0.1, 0.24, 0.012, "#F28CA8", -0.12, 0, 0.03, { rz: 0.08 }); k.box(0.1, 0.24, 0.012, "#F28CA8", 0.12, 0, 0.03, { rz: -0.08 }); k.cyl(0.008, 0.008, 0.36, PAINT.mustard, 0, 0.135, 0.03, { rz: Math.PI / 2 }, 6); },
    cushion(k) { k.ball(0.17, PAINT.tomato, 0, 0, 0, { sy: 0.42, sz: 0.8 }, 18); k.ball(0.022, PAINT.mustard, 0, 0.07, 0.02); for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { k.cone(0.02, 0.07, PAINT.mustard, x * 0.145, -0.02, z * 0.1, { rz: x * 1.9 }, 6); } },
    spoon(k) { k.ball(0.055, "#D7DCE0", 0, 0.12, 0, { sz: 0.35, sy: 1.3, m: "shiny" }, 14); k.cyl(0.011, 0.015, 0.24, "#D7DCE0", 0, -0.05, 0, { m: "shiny" }, 8); k.torus(0.1, 0.004, "#BFE3F2", 0, 0.02, 0, { rx: 1.4 }, 6.283, 22); k.torus(0.14, 0.004, "#BFE3F2", 0, -0.03, 0, { rx: 1.4 }, 6.283, 22); },
    button(k) { k.box(0.26, 0.09, 0.2, PAINT.teal, 0, -0.05, 0); k.cyl(0.085, 0.095, 0.03, PAINT.cream, 0, 0.005, 0, {}, 20); k.ball(0.072, PAINT.tomato, 0, 0.025, 0, { sy: 0.62 }, 18); k.box(0.12, 0.035, 0.004, PAINT.cream, 0, -0.05, 0.102); },
    earth(k) { k.ball(0.15, "#3F8FD0", 0, 0, 0, {}, 26); for (const [a, b, r] of [[0.2, 0.3, 0.075], [-0.5, -0.1, 0.06], [0.75, -0.35, 0.05], [2.4, 0.2, 0.08], [3.6, -0.2, 0.07]]) k.ball(r, "#6FAE4E", Math.sin(a) * Math.cos(b) * 0.1, Math.sin(b) * 0.1, Math.cos(a) * Math.cos(b) * 0.1, {}, 12); k.ball(0.05, "#FFFFFF", 0, 0.115, 0, { sy: 0.7 }); k.torus(0.158, 0.012, "#FFFFFF", 0, 0.03, 0, { rx: 1.2 }, 2.2, 14); },
};
const ORDER = ["window", "cushion", "spoon", "button", "earth"];
export function bargain(o = {}) {
    const up = tall();
    return play({
        id: "bargain", at: PLACES.zev, ask: o.quiet ? null : ["zev", o.again ? SEATQ.again : SEATQ.ask], hang: 1.4,
        build(S) {
            const D = up ? 0.46 : 0.62; S.D = D; S.her = { x: -D, z: 0, y: 0, h: 0.62, opts: {} }; S.zev = S.person("zev", { x: D, z: 0, h: -0.5 });
            // a card table with a cloth, his box, the slate on its little easel in front
            S.thing(k => {
                k.cyl(0.4, 0.4, 0.035, "#8A5A3B", 0, 0.86, 0.36, {}, 28); k.cyl(0.42, 0.45, 0.13, PAINT.teal, 0, 0.8, 0.36, {}, 28); k.torus(0.445, 0.018, PAINT.mustard, 0, 0.74, 0.36, { rx: Math.PI / 2 }, 6.283, 28); k.cyl(0.035, 0.05, 0.76, "#8A5A3B", 0, 0.38, 0.36, {}, 10); k.cyl(0.22, 0.26, 0.05, "#6E4A35", 0, 0.025, 0.36, {}, 18);
                k.box(0.2, 0.11, 0.17, PAINT.tomato, 0.2, 0.935, 0.2, { ry: -0.35 }); k.box(0.21, 0.02, 0.18, PAINT.mustard, 0.21, 1.03, 0.11, { ry: -0.35, rx: -1.1 }); k.cyl(0.035, 0.03, 0.09, "#C98A3E", -0.27, 0.925, 0.3, {}, 12); k.torus(0.037, 0.005, "#EDE6D6", -0.27, 0.97, 0.3, { rx: Math.PI / 2 }, 6.283, 14);
            }, "BargainTable");
            S.slate = board(0.46, 0.27, 512, () => {}, {}); S.slate.position.set(0, 1.015, 0.56); S.slate.rotation.x = -0.18; S.slate.userData.flat = "#2C4038"; S.add(S.slate); S.thing(k => { k.box(0.5, 0.31, 0.02, "#A9743F", 0, 0, -0.014); }, "BargainFrame").position.copy(S.slate.position); S.G.children[S.G.children.length - 1].rotation.x = -0.18;
            S.items = ORDER.map(id => { const g = S.thing(THINGS[id], "SpaceHeld"); g.visible = false; return g; }); S.face = grin(); S.add(S.face.g); S.joy = 0; S.air = 1; S.glad = 0; S.n = -1; S.ph = "next"; S.pt = 0; S.eye = 0; S.smile = 0; S.shown = R.seatPrice(0, o.flown); S.price = S.shown; slate(S, S.shown);
        },
        step(S, dt, I) {
            S.pt += dt; const F = FACE, hold = I.bot != null ? !!I.bot : I.hold, Z = S.zev; if (S.ph !== "deal") S.tell(SEATQ.how);
            // her cheeks: in while she holds (as long as the air lasts), out by itself
            const keep = hold && !S.puff && S.ph !== "deal"; if (keep) { S.air -= dt / F.hold; if (S.air <= 0) { S.puff = 1; S.pfT = 0.9; S.joy = Math.max(S.joy, 0.8); S.me.act("cheer", 0.9); S.say("lulu", SEATQ.burst, 1.1); snd.pop(); } } else S.air = Math.min(1, S.air + dt / F.rest); if (S.puff && (S.pfT -= dt) < 0) S.puff = 0;
            S.joy = toward(S.joy, S.ph === "show" ? 1 : S.ph === "deal" ? 0 : 0.5, dt, keep ? 0.4 : F.joy); S.keep = keep; S.smile = toward(S.smile, keep ? 0 : S.joy, dt, 14); const teeth = !keep && S.joy > F.shown && S.ph !== "deal";
            S.her.opts = teeth ? { mood: "laugh" } : {}; if (teeth && S.joy > 0.6 && !S.yay && !S.eyeOn) { S.yay = 1; S.say("lulu", SEATQ.joy[ORDER[S.n]], 1.1); S.me.act("clap", 0.9); }
            // his eyes: down at the thing in his hands, a breath of warning, up at her
            if (S.ph === "show") {
                if (S.next > 0 && (S.next -= dt) <= 0) { S.warn = F.warn; } if (S.warn > 0 && (S.warn -= dt) <= 0) { S.eyeOn = rnd(...F.look); S.seen = S.gr = 0; S.looks++; if (!S.sayAt || S.t > S.sayAt) { Z.say(SEATQ.look, 1.2); S.sayAt = S.t + 3; } snd.tick(0.4); }
                if (S.eyeOn > 0) {
                    S.eyeOn -= dt; if (teeth && !S.seen && (S.gr = (S.gr || 0) + dt) > 0.22) { S.seen = 1; S.glad++; S.price = R.seatPrice(S.glad, o.flown); Z.say(SEATQ.caught, 2); Z.act("point"); snd.bad(); S.eyeOn = 0.7; S.sayAt = S.t + 2.6; } if (!teeth) S.gr = 0;
                    if (S.eyeOn <= 0) { if (!S.seen) { S.cool = (S.cool || 0) + 1; if (S.cool % 3 === 0) Z.say(SEATQ.calm, 1.8); } S.eyeOn = 0; S.next = rnd(...F.gap); }
                }
                if (S.looks >= F.looks && !S.eyeOn && S.pt > 3.2) { S.ph = "next"; S.pt = 0; }
            }
            if (S.ph === "next" && S.pt > (S.n < 0 ? 0.2 : 0.55)) {
                S.n++; S.pt = 0; if (S.n >= F.things) { S.ph = "deal"; S.eyeOn = 0; Z.say(SEATQ.end[S.glad === 0 ? "calm" : S.glad < 4 ? "some" : "much"], 3.6); snd.bell(); return; }
                S.ph = "show"; S.looks = 0; S.next = rnd(1.0, 1.9); S.yay = 0; Z.say(SEATQ.show[ORDER[S.n]], 2.6); S.sayAt = S.t + 2.2; snd.pop();
            }
            if (S.shown !== S.price) { const d = Math.max(500, Math.abs(S.price - S.shown) * dt * 5); S.shown = Math.abs(S.price - S.shown) <= d ? S.price : S.shown + Math.sign(S.price - S.shown) * d; slate(S, S.shown); if ((S.ck = (S.ck || 0) - dt) < 0) { S.ck = 0.07; snd.tick(0.7); } }
            if (S.ph === "deal") { S.tell(S.pt > 0.7 ? SEATQ.deal : ""); if (S.pt > 0.7 && (I.press || (I.bot != null && S.pt > 1.4))) { S.shook = S.t; snd.thud(); setTimeout(snd.thud, 350); setTimeout(snd.done, 500); S.end({ glad: S.glad, price: S.price, grade: clamp(1 - S.glad / 6, 0, 1) }); } }
        },
        start(S) { S.next = 9; },
        after: true,
        late(S, dt) {
            const D = S.D, Z = S.zev, H = S.her, t = S.t; S.items.forEach((g, i) => { const on = i === S.n && S.ph === "show"; g.visible = on || (i === S.n && S.pt < 0.3); if (!g.visible) return; const k = S.ph === "show" ? ease(S.pt / 0.45) : 1 - ease(S.pt / 0.3), float = ORDER[i] === "spoon" ? Math.sin(t * 1.3) * 0.05 : 0; g.position.set(mix(0.2, -0.01, k), mix(0.98, 1.3, k) + Math.sin(t * 2) * 0.012 + float, 0.3); g.scale.setScalar(0.3 + 0.7 * k); g.rotation.set(0.1, ORDER[i] === "earth" ? t * 0.7 : Math.sin(t * 0.9) * 0.45, ORDER[i] === "spoon" ? Math.sin(t) * 0.8 : 0); });
            // where he looks is the whole game: head and shoulders, not a sign over him
            const look = S.eyeOn > 0, warn = S.warn > 0; Z.at.h = toward(Z.at.h, look ? -0.8 : warn ? -0.6 : S.ph === "deal" ? -0.7 : -0.15, dt, 9); if (look || S.ph === "deal") Z.p.lookAt(-D * 0.7, 0.32, 0.4); else if (S.ph === "show") Z.p.lookAt(0.2, 0.9, 0.3); Z.at.x = toward(Z.at.x, D - (look ? 0.1 : 0), dt, 7);
            if (S.ph === "show" && !Z.p.act0) { S.G.localToWorld(_v.set(0.1, 1.2, 0.3)); Z.p.hand = { x: _v.x, y: _v.y, z: _v.z, w: 1, lean: 0.02 }; } else if (S.ph === "deal") { S.G.localToWorld(_v.set(0.2, 0.93, 0.34)); Z.p.hand = { x: _v.x, y: _v.y + (S.shook ? Math.abs(Math.sin((t - S.shook - 0.3) * 9)) * 0.09 * clamp(1.1 - (t - S.shook), 0, 1) : 0), z: _v.z, w: 1, lean: 0.05 }; } else Z.p.hand = null;
            // her: the hand goes over her mouth when it's nearly out, and she shakes with it
            const tight = S.keep ? clamp(1.25 - S.air * 1.25, 0, 1) : 0; H.x = -D + (tight > 0.4 && !calm() ? Math.sin(t * 46) * 0.006 * tight : 0); H.y = !S.keep && S.joy > 0.5 && S.ph === "show" && !calm() ? Math.abs(Math.sin(t * 9)) * 0.05 * S.joy : 0;
            if (S.shook) S.hand(-0.18, 0.93 + Math.abs(Math.sin((t - S.shook) * 9)) * 0.1 * clamp(0.9 - (t - S.shook), 0, 1), 0.34, 1, true, 0.05); else if (S.keep && tight > 0.75) S.hand(-D + 0.16, 1.3, 0.24, 1, false, 0.03); else S.noHand();
            S.face.set(S.shook ? 0.9 : S.smile > 0.3 ? S.smile : 0, S.keep ? 0.25 + 0.75 * (1 - S.air) : 0, t); wearOnHead(S, S.face.g, 0);
        },
        cam(S, up) { const k = S.eyeOn > 0 && !calm() ? 0.12 : 0, c = Math.sin(S.t * 0.4) * 0.03; return up ? { from: [c, 1.62, 3.35 - k], look: [0, 1.22, 0.1], fov: 50, rate: 5 } : { from: [c + 0.05, 1.56, 2.75 - k], look: [0, 1.27, 0.1], fov: 42, rate: 5 }; },
        bot(S, I, q) { if (S.eyeOn > 0 || S.warn > 0) { if (!S.dec) { S.dec = 1; S.good = Math.random() < q; } } else S.dec = 0; I.bot = S.dec && S.good && !S.seen; },
    });
}
/** The price, in chalk. */
const slate = (S, n) => S.slate.userData.redraw((g, W, Hh) => { g.fillStyle = "#2C4038"; g.fillRect(0, 0, W, Hh); g.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(W * (0.2 + i * 0.16), Hh * (0.3 + (i % 3) * 0.2), W * 0.16, Hh * 0.1, -0.3, 0, 7); g.fill(); } g.textAlign = "center"; g.fillStyle = "#F3EFE2"; g.font = font(Hh * 0.17, 600); g.fillText("ONE SEAT", W / 2, Hh * 0.26); g.font = font(Hh * 0.42, 800); g.fillText(fmt(Math.round(n / 500) * 500), W / 2, Hh * 0.68); g.fillStyle = "#F2B93B"; g.font = font(Hh * 0.12, 600); g.fillText(S.glad ? `she smiled ${S.glad === 1 ? "once" : S.glad === 2 ? "twice" : S.glad + " times"}` : "by the window", W / 2, Hh * 0.9); });

/** 💺 The whole evening of it: the bargain, the handshake, the seat. → { way, price } | null */
export async function seat() {
    const S = RB.S, sp = ctx.space; if (sp.clock.rest()) { await tell("zev", RICH.rest, "shrug"); return null; } if (S.tk) { await tell("zev", SEATQ.have, "point"); return null; }
    await need("npcMan"); const r = await bargain({ flown: S.seats, again: S.seats > 0 }); if (!r) return null;
    if (wallet.coins < r.price || !wallet.spend(r.price)) { await tell("zev", SEATQ.poor, "shrug"); RB.note("rich", "asked", { price: r.price, glad: r.glad }); return null; }
    S.seats++; S.spent += r.price; S.bestSeat = S.bestSeat ? Math.min(S.bestSeat, r.price) : r.price; S.tk = { way: "rich", role: "guest" }; saveSoon(); RB.note("rich", "seat", { price: r.price, glad: r.glad }); await tell("zev", SEATQ.sold, "clap"); return { way: "rich", price: r.price };
}

// ══ 🚀 THE LITTLE ROCKET ══ on a turning table: she dips the brush, rubs the paint on, puts something on the nose, picks the name. The big one is painted from it.
/** What can stand on top, in the ship's own metres (0 = where it stands). */
export const NOSE = {
    kugel(k) { k.cyl(1.25, 1.05, 0.9, "#C98A3E", 0, 0.45, 0, {}, 22); k.cyl(1.2, 1.25, 0.2, "#8A4F22", 0, 0.98, 0, {}, 22); k.cyl(1.4, 1.3, 0.16, "#EDE6D6", 0, 0.02, 0, {}, 24); for (let i = 0; i < 5; i++) k.torus(0.18, 0.05, "#5E3517", Math.sin(i * 1.26) * 0.7, 1.09, Math.cos(i * 1.26) * 0.7, { rx: Math.PI / 2 }, 5, 10); },
    teapot(k) { k.ball(1.25, PAINT.teal, 0, 0, 0, { sy: 0.62 }, 22); k.torus(1.24, 0.12, PAINT.mustard, 0, 0.05, 0, { rx: Math.PI / 2 }, 6.283, 26); k.ball(0.38, PAINT.mustard, 0, 1.0, 0, {}, 14); },
    rooster(k) { k.cyl(0.07, 0.07, 1.5, "#23303A", 0, 0.75, 0, {}, 8); k.box(1.9, 0.09, 0.09, "#23303A", 0, 0.55, 0); k.cone(0.2, 0.4, "#23303A", 1.05, 0.55, 0, { rz: -Math.PI / 2 }, 4); k.ball(0.5, "#D8432E", 0, 1.6, 0, { sz: 0.35, sx: 1.25 }, 14); k.ball(0.25, "#D8432E", 0.55, 2.1, 0, { sz: 0.4 }, 12); k.cone(0.11, 0.3, "#F2B93B", 0.85, 2.08, 0, { rz: -Math.PI / 2, sz: 0.5 }, 8); for (const x of [0.42, 0.56, 0.7]) k.ball(0.1, "#F2B93B", x, 2.36, 0, { sz: 0.5 }, 8); for (const a of [0.2, 0.55, 0.9]) k.ball(0.42, a === 0.55 ? "#2F8F8B" : "#F2B93B", -0.75 - a * 0.1, 1.55 + a * 0.75, 0, { sz: 0.16, sy: 0.42, rz: -a - 0.3 }, 12); },
    bow(k) { for (const s of [-1, 1]) { k.ball(0.72, "#E0527E", s * 0.72, 0.72, 0, { sy: 0.68, sz: 0.4, rz: s * 0.35 }, 16); k.ball(0.4, "#B93A62", s * 0.78, 0.72, 0.16, { sy: 0.6, sz: 0.35, rz: s * 0.35 }, 12); k.box(0.34, 1.0, 0.1, "#E0527E", s * 0.5, -0.1, 0.25, { rz: s * 0.45 }); } k.ball(0.32, "#F28CA8", 0, 0.7, 0.12, {}, 12); },
};
const lum = h => ({ cream: h.cream, tomato: h.trim, teal: h.belt }), hullOf = id => HULLS.find(h => h.id === id) || HULLS[0], TOP = 35.9, tier = () => (ctx.gfx && ctx.gfx.tier) || "medium";
const parts = ship => { const L = []; ship.obj.updateMatrixWorld(true); const inv = ship.obj.matrixWorld.clone().invert(); ship.obj.traverse(m => { if (m.isMesh && !m.isInstancedMesh && m.geometry.attributes.color && m.geometry.attributes.aFx && !/far/.test(m.name) && m.visible) L.push({ m, M: new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld) }); }); return L; };
export function little(o = {}) {
    const up = tall(), S0 = RB.S || {};
    return play({
        id: "little", at: PLACES.little, ask: ["zev", OWNQ.here], word: OWNQ.done, hang: 2.2,
        build(S) {
            const K = S.K = up ? 0.049 : 0.046, B = S.base = 0.62; S.her = { x: up ? -0.62 : -0.95, z: 0.05, y: 0, h: 0.9, opts: {} }; S.zev = S.person("zev", { x: up ? 0.62 : 1.0, z: -0.42, h: -0.6 }); S.kind = o.hull || S0.hull || "schlep"; S.nose = o.nose || S0.nose || "kugel"; S.name = o.name || S0.name || NAMES[0];
            S.thing(k => {
                k.cyl(0.52, 0.52, 0.04, "#8A5A3B", 0, 0.53, 0, {}, 34); k.cyl(0.06, 0.09, 0.5, "#6E4A35", 0, 0.26, 0, {}, 12); k.cyl(0.36, 0.42, 0.05, "#6E4A35", 0, 0.03, 0, {}, 22); k.cyl(0.4, 0.4, 0.05, PAINT.cream, 0, 0.58, 0, {}, 32); k.torus(0.4, 0.014, PAINT.mustard, 0, 0.6, 0, { rx: Math.PI / 2 }, 6.283, 32);
                k.box(1.16, 0.035, 0.24, "#A9743F", 0, 0.5, 0.62); for (const s of [-1, 1]) k.box(0.05, 0.5, 0.18, "#8A5A3B", s * 0.52, 0.25, 0.62); k.box(1.18, 0.05, 0.02, PAINT.teal, 0, 0.485, 0.745);
            }, "LittleTable");
            S.px = i => (i - (HULLS.length - 1) / 2) * 0.215; S.pots = S.thing(k => { HULLS.forEach((h, i) => { const x = S.px(i); k.cyl(0.08, 0.07, 0.14, h.trim, x, 0.59, 0.62, {}, 18); k.torus(0.08, 0.009, "#F6F8F9", x, 0.66, 0.62, { rx: Math.PI / 2 }, 6.283, 18); k.cyl(0.074, 0.074, 0.008, h.cream, x, 0.657, 0.62, {}, 18); k.cyl(0.081, 0.077, 0.036, h.cream, x, 0.636, 0.62, {}, 18); for (const [q, l] of [[-0.03, 0.05], [0.012, 0.075], [0.045, 0.04]]) k.ball(0.014, h.cream, x + q, 0.618 - l / 2, 0.62 + Math.sqrt(0.0062 - q * q), { sy: l / 0.028, sz: 0.5 }, 8); k.cyl(0.0755, 0.074, 0.022, h.belt, x, 0.545, 0.62, {}, 18); }); }, "LittlePots");
            S.nx = i => (i - (NOSES.length - 1) / 2) * 0.27; S.tray = NOSES.map((n, i) => { const g = S.thing(k => NOSE[n.id](k), "LittleNose"); g.scale.setScalar(0.075); g.position.set(S.nx(i), 0.53, 0.62); g.visible = false; return g; });
            S.stick = S.thing(k => { k.cyl(0.013, 0.019, 1, "#B98650", 0, 0.5, 0, {}, 8); }, "SpaceHeld"); S.brush = S.thing(k => { k.cyl(0.02, 0.02, 0.05, "#C9D0D6", 0, 0.045, 0, { m: "shiny" }, 10); k.cone(0.024, 0.075, "#F4EFE2", 0, -0.01, 0, { rx: Math.PI }, 10); }, "SpaceHeld"); S.tip = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 9), new THREE.MeshStandardMaterial({ roughness: 0.3 })); S.tip.userData.own = true; S.tip.scale.set(1, 1.35, 1); S.brush.add(S.tip); S.tip.visible = false;
            S.plate = board(0.86, 0.17, 768, () => {}, {}); S.plate.userData.flat = PAINT.mustard; S.plate.position.set(0, 0.6, 0.62); S.plate.rotation.x = -0.25; S.plate.visible = false; S.add(S.plate);
            S.hub = new THREE.Group(); S.hub.position.set(0, B, 0); S.hub.scale.setScalar(K); S.add(S.hub); S.hats = {}; S.wear = id => { for (const n of NOSES) { if (n.id === id && !S.hats[id]) { const g = S.hats[id] = S.thing(k => NOSE[id](k), "LittleHat"); S.hub.add(g); g.position.y = TOP; } if (S.hats[n.id]) S.hats[n.id].visible = n.id === id; } S.nose = id; S.hatT = S.t; };
            Object.assign(S, PAINTS); S.set(S.kind); S.cov = 0;
        },
        start(S) { S.c = { x: 0.3, y: 1.0 }; S.spin = 0.4; S.ph = "paint"; S.pt = 0; S.wear(S.nose); S.pot = -1; },
        step(S, dt, I) {
            S.pt += dt; const u = S.under("z", S.ph === "paint" ? 0.3 : 0.62), C = S.c; let tx = C.x, ty = C.y, on = false; if (I.bot) { tx = I.bot.x; ty = I.bot.y; on = true; } else if (I.stick) { tx = C.x + I.x * dt * 2; ty = C.y + I.y * dt * 2; on = true; } else if (u) { tx = u.x; ty = u.y; on = I.down; }
            tx = clamp(tx, -0.7, 0.7); ty = clamp(ty, 0.55, 2.5); const px = C.x, py = C.y; C.x = toward(C.x, tx, dt, 20); C.y = toward(C.y, ty, dt, 20); const mv = Math.hypot(C.x - px, C.y - py); S.spin += dt * (S.ph === "paint" ? 0.42 : S.ph === "done" ? 0 : 0.25);
            if (S.ph === "paint") {
                S.tell(OWNQ.how); if (C.y < 0.76 && on) { let i = 0, d = 9; HULLS.forEach((h, j) => { const e = Math.abs(C.x - S.px(j)); if (e < d) { d = e; i = j; } }); if (i !== S.pot && d < 0.11 && (I.down || I.bot || I.press)) { S.dip(i); } }
                const y = (C.y - S.base) / S.K, r = y > 0 && y < 36 ? Math.max(hullR(Math.min(y, 27)), y > 27.4 ? 3.3 : 0) : 0, x = C.x / S.K; S.on = on && S.pot >= 0 && C.y > 0.76 && Math.abs(x) < r + 1.6; S.bz = S.on ? Math.sqrt(Math.max(0.2, r * r - Math.min(x * x, r * r))) * S.K + 0.03 : 0.42;
                if (S.on) { S.rub(clamp(x, -r, r), y, Math.sqrt(Math.max(0, r * r - x * x)), dt); if ((S.sq = (S.sq || 0) - mv - dt * 0.05) < 0) { S.sq = 0.22; snd.brush(); } }
                S.noWord = S.pot >= 0 && S.cov < 0.55; if (!S.h1 && S.cov > 0.5) { S.h1 = 1; S.zev.say(OWNQ.back, 2.6); S.zev.act("nod"); } if ((S.cov > 0.9 && S.pot >= 0) || (I.ok && S.cov >= 0.55) || (I.ok && S.pot < 0) || S.pt > 120) { S.fill = 1; S.ph = "nose"; S.pt = 0; S.noWord = false; S.pots.visible = false; for (const g of S.tray) g.visible = true; S.ni = Math.max(0, NOSES.findIndex(n => n.id === S.nose)); snd.good(); }
                return;
            }
            const go = I.stick && Math.abs(I.x) > 0.5 ? (S.held ? 0 : Math.sign(I.x)) : 0; S.held = I.stick && Math.abs(I.x) > 0.3; const low = u && u.y < 1.0;
            if (S.ph === "nose") {
                S.tell(OWNQ.howNose); let k = S.ni; if (go) k = (k + go + NOSES.length) % NOSES.length; else if (I.tap && low) { let d = 9; NOSES.forEach((n, j) => { const e = Math.abs(u.x - S.nx(j)); if (e < d) { d = e; k = j; } }); S.ni = -1; } if (I.pick != null) { k = I.pick; I.pick = null; }
                if (k !== S.ni) { S.ni = k; S.wear(NOSES[k].id); snd.pop(); S.zev.say(OWNQ.nose[S.nose], 2.2); S.touched = 1; } if (I.ok && S.pt > 0.4) { S.ph = "name"; S.pt = 0; for (const g of S.tray) g.visible = false; S.plate.visible = true; S.letters(); snd.good(); }
            } else if (S.ph === "name") {
                S.tell(OWNQ.howName); if (go || (I.tap && low) || I.pick != null) { S.name = NAMES[(NAMES.indexOf(S.name) + (go || 1) + NAMES.length) % NAMES.length]; I.pick = null; S.letters(); snd.clank(); } if (I.ok && S.pt > 0.4) { S.ph = "done"; S.pt = 0; S.tell(""); S.noWord = true; S.set(S.kind, S.name); S.zev.say(OWNQ.name, 3); S.zev.act("clap"); S.me.act("cheer"); snd.done(); S.end({ hull: S.kind, nose: S.nose, name: S.name }); }
            }
        },
        after: true,
        end(S) { if (S.ship) S.ship.dispose(); S.ship = null; },
        late(S, dt) {
            if (S.fill > 0 && S.fill < 2) { S.fill += dt * 1.4; S.pour((S.fill - 1) * 40); } if (S.ph === "done") S.spin = toward(S.spin, Math.round(S.spin / Math.PI) * Math.PI, dt, 4); S.hub.rotation.y = S.spin; const hat = S.hats[S.nose]; if (hat) { const k = clamp((S.t - S.hatT) / 0.35, 0, 1); hat.position.y = TOP + (1 - ease(k)) * 5; hat.scale.setScalar(k < 1 ? 1 : 1 + Math.max(0, 0.12 - (S.t - S.hatT - 0.35) * 0.4) * Math.sin((S.t - S.hatT) * 26)); }
            const C = S.c, z = S.ph === "paint" ? (S.bz = S.bz || 0.42, S.zz = toward(S.zz || 0.42, C.y < 0.76 ? 0.62 : S.bz, dt, 12)) : 0; S.brush.visible = S.ph === "paint"; if (S.brush.visible) { S.brush.position.set(C.x, C.y, z); const r = S.her.x < 0; S.hand(clamp(C.x - 0.1, -1.1, 0.2), clamp(C.y + 0.12, 0.7, 1.75), z + 0.14, 1, r, 0.1);
                // (a long handle: from the bristles to wherever her hand really is, and a little past it)
                S.palm(_v, r); const P = S.pm = S.pm || _v.clone(); P.lerp(_v, 1 - Math.exp(-24 * dt)); _v.set(P.x - C.x, P.y - C.y + (S.on ? Math.sin(S.t * 14) * 0.02 : 0), P.z - z); const l = Math.max(0.28, _v.length() + 0.09); S.brush.quaternion.setFromUnitVectors(UP$, _v.normalize()); S.stick.quaternion.copy(S.brush.quaternion); S.stick.position.set(C.x, C.y, z).addScaledVector(_v, 0.05); S.stick.scale.set(1, l - 0.05, 1); } else S.noHand(); S.stick.visible = S.brush.visible;
            S.tray.forEach((g, i) => { if (g.visible) { const on = i === S.ni; g.rotation.y = on ? S.t * 1.6 : Math.sin(S.t + i) * 0.2; g.position.y = 0.53 + (on ? 0.05 + Math.sin(S.t * 4) * 0.012 : 0); } }); S.zev.p.lookAt(S.ph === "done" ? 0 : S.her.x, 0, 0.3);
        },
        cam(S, up) { const c = Math.sin(S.t * 0.35) * 0.04, d = S.ph === "done"; return up ? { from: [c, d ? 1.5 : 1.55, d ? 4.1 : 3.35], look: [0, 1.5, 0], fov: 50, rate: 3 } : { from: [c, 1.6, d ? 3.95 : 3.75], look: [0, 1.24, 0], fov: 44, rate: 3 }; },
        bot(S, I, q) { void q; if (S.ph === "paint") { const t = S.pt; I.bot = t < 1 ? { x: S.px(o.pick || 1), y: 0.64 } : { x: Math.sin(t * 7) * 0.16, y: 0.8 + ((t * 0.32) % 1) * 1.6 }; if (t > 9 && S.cov > 0.6) I.ok = true; } else { I.bot = null; if (S.ph === "nose") { if (S.pt > 1 && !S.touched) I.pick = o.top != null ? o.top : 2; if (S.pt > 2.4) I.ok = true; } if (S.ph === "name") { if (S.pt > 0.8 && !S.nm) { S.nm = 1; I.pick = 1; } if (S.pt > 2) I.ok = true; } } },
    });
}
/** The paint itself: each corner of the hull has its color now and the color it is going to. */
const PAINTS = {
    set(kind, name) { if (this.ship) this.ship.dispose(); this.kind = kind; const s = this.ship = makeShip({ tier: tier() === "high" ? "medium" : tier(), paint: Object.assign(lum(hullOf(kind)), name ? { name } : {}) }); this.hub.add(s.obj); this.L = parts(s).map(({ m, M }) => { const p = m.geometry.attributes.position, P = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i).applyMatrix4(M); P.set([_v.x, _v.y, _v.z], i * 3); } return { m, P, W: new Float32Array(p.count).fill(1), to: null }; }); this.cov = 1; this.n0 = this.L.reduce((n, l) => n + l.W.length, 0); },
    dip(i) { this.pot = i; const h = HULLS[i], s = makeShip({ tier: tier() === "high" ? "medium" : tier(), paint: lum(h) }), T = parts(s); this.L.forEach((l, k) => { l.to = T[k].m.geometry.attributes.color.array.slice(); l.W.fill(0); }); s.dispose(); this.kind = h.id; this.cov = 0; this.tip.visible = true; this.tip.material.color.set(h.trim); snd.wet(); },
    rub(x, y, z, dt) { const a = -this.spin, c = Math.cos(a), s = Math.sin(a), X0 = x * c + z * s, Z0 = -x * s + z * c, R = 3.5, k = 1 - Math.exp(-dt * 20); let done = 0; for (const l of this.L) { const C = l.m.geometry.attributes.color, A = C.array, P = l.P, W = l.W; let hit = false; for (let i = 0; i < W.length; i++) { if (W[i] < 1) { const d = Math.hypot(P[i * 3] - X0, P[i * 3 + 1] - y, P[i * 3 + 2] - Z0); if (d < R) { const q = k * Math.min(1, (R - d) / 0.9); hit = true; W[i] = W[i] > 0.94 ? 1 : W[i] + (1 - W[i]) * q; for (let j = 0; j < 3; j++) A[i * 3 + j] += (l.to[i * 3 + j] - A[i * 3 + j]) * (W[i] === 1 ? 1 : q); } } if (W[i] > 0.5) done++; } if (hit) C.needsUpdate = true; } this.cov = done / this.n0; },
    pour(y) { for (const l of this.L) { if (!l.to) continue; const C = l.m.geometry.attributes.color, A = C.array; for (let i = 0; i < l.W.length; i++) if (l.W[i] < 1 && l.P[i * 3 + 1] < y) { l.W[i] = 1; for (let j = 0; j < 3; j++) A[i * 3 + j] = l.to[i * 3 + j]; } C.needsUpdate = true; } },
    letters() { const h = hullOf(this.kind); this.plate.userData.redraw((g, W, H) => { g.fillStyle = PAINT.mustard; g.fillRect(0, 0, W, H); g.strokeStyle = "#8A5A3B"; g.lineWidth = 8; g.strokeRect(10, 10, W - 20, H - 20); g.fillStyle = h.id === "sky" ? "#1E4F8A" : PAINT.ink; g.textAlign = "center"; g.textBaseline = "middle"; g.font = font(H * 0.52, 800); g.fillText(this.name, W / 2, H * 0.54, W * 0.88); }); },
};

/** 🤝 The whole rocket. → true | null */
export async function buy() {
    const S = RB.S, p = fmt(OWN.price); if (ctx.space.clock.rest()) { await tell("zev", RICH.rest, "shrug"); return null; } const i = await ask("zev", OWNQ.pitch(p), [OWNQ.yes(p), OWNQ.no]); if (i !== 0) return null;
    if (wallet.coins < OWN.price || !wallet.spend(OWN.price)) { await tell("zev", OWNQ.poor, "shrug"); return null; } S.own = 1; S.late = 0; S.days = 0; S.day = 0; S.spent += OWN.price; saveSoon(); snd.done(); RB.note("own", "bought", { price: OWN.price }); await paint(false); return true;
}
/** 🎨 The little one again (walking away in the middle keeps what it was, and costs nothing). */
export async function paint(pay = true) {
    const S = RB.S; if (S.late) { await tell("zev", OWNQ.lateSay, "shrug"); return null; } if (pay && wallet.coins < OWN.repaint) { await tell("zev", OWNQ.poor, "shrug"); return null; }
    await need("npcMan"); const r = await little({}); if (!r) return null; const same = r.hull === S.hull && r.nose === S.nose && r.name === S.name; if (pay && !same) { if (!wallet.spend(OWN.repaint)) return null; S.spent += OWN.repaint; } Object.assign(S, { hull: r.hull, nose: r.nose, name: r.name }); saveSoon(); RB.note("own", "painted", r); if (pay) await tell("zev", OWNQ.again, "nod"); return r;
}
/** ⛽ Fill it up, and go: her own launch. */
export async function fuel() {
    const S = RB.S; if (S.late) { await tell("zev", OWNQ.lateSay, "shrug"); return null; } if (ctx.space.clock.rest()) { await tell("zev", RICH.rest, "shrug"); return null; }
    if (!S.fuel) { if (wallet.coins < OWN.fuel || !wallet.spend(OWN.fuel)) { await tell("zev", OWNQ.noFuel, "shrug"); return null; } S.fuel = 1; S.spent += OWN.fuel; saveSoon(); } await tell("zev", OWNQ.fuel, "nod");
    const out = await RB.board({ way: "own", role: "owner" }); if (out && out.how === "home") { S.fuel = 0; S.launches++; saveSoon(); RB.note("own", "launch", { n: S.launches, hull: S.hull, name: S.name }); } return out;
}
