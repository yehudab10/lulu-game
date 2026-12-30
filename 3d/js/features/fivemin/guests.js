// features/fivemin/guests.js — THE EIGHT WHO COME TO EAT (season 2, chapter 2), what they sit on and what they sit at. Only bodies and things: who belongs beside whom, what's said and when is somebody else's. Not used by the game yet.
// What they can do, name by name: guests.md beside this script.
//   await needGuests("dina", "lulu");  const g = guest("zaidy")          names: GUESTS, and "lulu"
//   WHERE somebody is, and when, is the scene's: it moves and turns g.obj and the chairs. HOW the body does it is ours. Every call says what's so from now on; none waits for another, none has to be finished, and nothing jumps:
//     g.sits(chair)  at once, on that chair, wherever it stands · g.sits(chair, secs)  down onto it, g.obj stays where it is (the chair comes in under them) · g.rises(secs)  up, with the plate in one hand (push the chair 0.30 back)
//     g.walks(v)  metres a second; 0: stands          g.carries(true | false | thing): a plate, nothing, something in both hands          g.brings(thing) what they arrive with, g.puts() it's put down
//     g.lifted(k)  0 … 1: somebody has them a hand's breadth up, chair and all          g.does(what, secs, amount)  one of ACTS          g.side = 1 | -1: the one they like is at their left | right          g.look(guest | point | null)
//     g.takesPlace(table, i): whose plate that is · g.up: on their feet · g.p: the Folk · g.obj · g.update(dt), every frame
//   chair(i) → an Object3D that looks along +z, its foot at 0; .userData.seat: how high it is. No two alike (CHAIRS, nine of them; OWN: Mrs. Adler's)
//   table() → { obj, top (its height), plates, glasses, bowl, lay(places), served(on), gone(i, on), shake(k, t), rings(t, first, k) }: two folding tables pushed together, laid for nine
//   seats(wide) → nine places { x, z, ry } round it: the table lies across the picture when that lies down, and goes into it when it stands. PLACES(wide): one good order
//   laughs(list, …), hushes(list, …): the laugh that runs along the table and back; and how it stops. spoon(lulu), dina(table)
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import * as PP from "./people.js";
import { readyMarisol, marisol } from "./marisol.js";
import { ownChair, trumpet } from "./homethings.js";
const V = THREE.Vector3, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k, sin = Math.sin, cos = Math.cos, PI = Math.PI, near = (to, from) => Math.atan2(sin(to - from), cos(to - from));
export const GUESTS = ["bubbe", "zaidy", "adler", "six", "marisol", "robe", "kaminer", "ima"];
/** more: "dina", "lulu" */
export const needGuests = (...more) => Promise.all([PP.ready("bubbe", "zaidy", "adler", "six", "bathrobe", "kaminer", "ima", "homeThings", ...more), readyMarisol()]);
export const TOP = 0.745, ACTS = ["sit", "away", "toward", "eat", "tell", "roar", "quiet", "notme", "eatUp", "chat", "window"];

// ───────────── how each of them is ─────────────
// lean: how far forward at a table · back: how far they throw themselves back when they laugh · loud: how big · hand: where the one that isn't busy is · beat: how fast they laugh · v: how fast they walk · plate: the hand it's in (the other one has the fork; six has his leg there, the bathrobe his trumpet)
const HOW = {
    bubbe: { lean: 0.10, back: 0.10, loud: 1.0, hand: "chest", beat: 9.5, v: 0.80 }, zaidy: { lean: 0.16, back: 0.02, loud: 0.45, hand: "knee", beat: 6.0, v: 0.62 }, adler: { lean: 0.06, back: 0.16, loud: 0.95, hand: "table", beat: 11, v: 0.95 }, six: { lean: 0.10, back: 0.20, loud: 0.9, hand: "belly", beat: 7.5, v: 1.0, plate: "R", full: true },
    marisol: { lean: 0.08, back: 0.12, loud: 0.7, hand: "table", beat: 8.5, v: 1.05 }, robe: { lean: 0.05, back: 0.05, loud: 0.5, hand: "knee", beat: 7.0, v: 0.95, full: true }, kaminer: { lean: 0.10, back: 0.0, loud: 0.12, hand: "belly", beat: 6.5, v: 0.80 }, ima: { lean: 0.09, back: 0.09, loud: 0.85, hand: "chest", beat: 9.0, v: 1.0 },
    lulu: { lean: 0.08, back: 0.20, loud: 1.0, hand: "belly", beat: 10, v: 1.2 },
};
const MOOD = {
    bubbe: ["warm", { laugh: 1, squint: 0.55, blink: 0.2, browL: 0.5, browR: 0.5 }], zaidy: ["kind", { laugh: 0.55, smile: 0.5, squint: 0.7, sad: 0.35, browL: 0.4, browR: 0.4 }], adler: ["pleased", { laugh: 0.95, squint: 0.35, browL: 0.8, browR: 0.8 }], six: ["friendly", { laugh: 0.85, sad: 0.7, squint: 0.6, browL: 0.4, browR: 0.4 }],
    marisol: ["calm", { laugh: 0.7, smile: 0.5, squint: 0.4, browL: 0.4, browR: 0.25 }], robe: ["eats", { smile: 0.8, laugh: 0.35, wide: 0.15, browL: 0.8, browR: 0.6 }], kaminer: ["flat", { smirk: 0.7, press: 0.5, squint: 0.3, browL: 0.5, browR: 0.2 }], ima: ["warm", { laugh: 1, squint: 0.5, blink: 0.25, browL: 0.55, browR: 0.55 }], lulu: ["smile", "laugh"],
}, AWAY = { bubbe: { press: 0.6, heavy: 0.3, browL: 0.5, browR: 0.5, head: [-0.05, 0, 0] }, six: "thinks", ima: "worried" };
// (it's quiet all of a sudden: each of them in their own way, too)
const HUSH = { zaidy: { sad: 0.45, browL: 0.35, browR: 0.45 }, adler: { wide: 0.45, browL: 0.7, browR: 0.7, press: 0.2 }, kaminer: { heavy: 0.15, browL: 0.55, browR: 0.05, press: 0.35 }, robe: { wide: 0.5, browL: 0.8, browR: 0.6 } }, HUSHED = { wide: 0.40, browL: 0.45, browR: 0.50, open: 0.10 };
const OUT = { wide: 0.60, sad: 0.80, browL: 0.55, browR: 0.60, open: 0.12 };
const CAUGHT = { wide: 0.75, browL: 0.95, browR: 0.60, press: 0.10, oo: 0.18 };          // (they don't know what it is, only that something is)
/** where the mouth is, as they stand in the file: the middle of what moves when it opens */
const mouth = p => { const g = p.faceMesh.geometry, m = g.morphAttributes.position[p.faceMesh.morphTargetDictionary.open], a = g.attributes.position, c = new V(); let n = 0; for (let i = 0; i < a.count; i++) { const w = Math.abs(m.getX(i)) + Math.abs(m.getY(i)) + Math.abs(m.getZ(i)); if (w > 0.006) { n += w; c.x += a.getX(i) * w; c.y += a.getY(i) * w; c.z += a.getZ(i) * w; } } return n ? c.multiplyScalar(1 / n) : c.copy(p.at0.head).add(new V(0, 0.05, 0.2)); };

/** what a body does at a table, on a seat of any height (p.high; g.sits sets it), and on its feet with a plate */
function poses(name, p) {
    const A = p.at0, H = HOW[name], hip = A.hips.y, th = p.len.th, sh = p.len.sh, foot = A.footL.y, arm = A.armL, w = arm.x, D = p.def.poses, six = D.sit && D.sit.leg, mine = D.chair && D.chair.has, more = { ...(six ? { leg: six } : {}), ...(mine ? { has: mine } : {}) };
    // hips on the seat, knees over its edge, feet on the floor if they reach it
    const down = (S, p) => { const y = p.high + 0.098, d = y - hip, floor = p.air || 0, k = Math.min(sh, y - 0.02 - foot + floor), out = floor ? 0 : Math.sqrt(Math.max(0, sh * sh - k * k)), up = Math.max(0, y - 0.02 - foot - sh); S.hips[1] += d; for (const [f, g] of [["fL", 1], ["fR", -1]]) S[f] = [g * Math.max(0.062, A.footL.x * 1.02), up, th * 0.94 + out * 0.75 - 0.03 * (g < 0) - A.footL.z + (floor ? 0.075 * sin(p.t * 8 + g * 1.4) : 0), g * 0.16, up > 0 || floor ? 0.25 : 0]; return d; };
    const T = TOP, ax = Math.min(w + 0.05, 0.20), base = { sit: true, hips: [0, 0, 0], spine: [H.lean * 0.6, 0, 0], chest: [H.lean, 0, 0], neck: [0.02, 0, 0], head: [-0.09, 0, 0], fL: [0.08, 0, 0.3, 0.16, 0], fR: [-0.08, 0, 0.3, -0.16, 0], ...more };
    // (hands: on the table's edge · on her chest · on his belly · on a knee, under the table)
    const EDGE = g => ({ h: [g * ax, T + 0.030, 0.300], e: [g, -0.35, -0.5], f: [-0.45 * g, -0.06, 0.90], p: [0, -1, -0.05], g: 0.22, th: 0.2 }), at = (kind, g, d) => ({
        table: EDGE(g), knee: { h: [g * 0.10, p.high + 0.225, 0.20], e: [g, 0.1, -0.6], f: [-0.25 * g, -0.25, 0.9], p: [0, -1, -0.2], g: 0.25 },
        chest: { h: [g * 0.055, arm.y + d - 0.075, 0.185], e: [g, -0.8, -0.1], f: [-0.80 * g, 0.55, 0.05], p: [-0.1 * g, 0, -1], g: 0.12, th: 0.1 }, belly: { h: [g * 0.075, p.high + 0.36, 0.235], e: [g, -0.3, -0.4], f: [-0.85 * g, -0.10, 0.15], p: [0, 0.05, -1], g: 0.15 },
    }[kind]);
    // the fork: down to the plate (`from`), a turn on it, up to her mouth, and back. g.fork aims by itself; p.bite: how near it is
    const fork = (S, t, p, from, g = -1) => { const q = ((t + H.beat) % 4.6) / 4.6, k = q < 0.16 ? ease(q / 0.16) : q < 0.23 ? 1 : 1 - ease((q - 0.23) / 0.13), dig = ease((q - 0.62) / 0.06) * (1 - ease((q - 0.92) / 0.06)), m = p.mouth, s = g > 0 ? "L" : "R"; p.bite = k; S[s] = { h: [lerp(from[0] + g * 0.045, m.x + g * 0.085, k) + 0.012 * dig * sin(t * 13), lerp(from[1] + 0.095, m.y - 0.085, k) - 0.02 * dig, lerp(from[2] - 0.085, m.z + 0.020, k)], e: [g, -0.6, -0.3], f: [-0.62 * g, lerp(-0.35, 0.40, k), lerp(0.66, 0.30, k)], p: [-0.35 * g, lerp(-0.85, -0.10, k), lerp(-0.35, -0.85, k)], g: 0.74, ix: 0.50, th: 0.72 }; S.head[0] += 0.05 + 0.05 * k; const c = q > 0.24 && q < 0.62 ? 1 : 0; p.chews = c * (0.5 + 0.5 * sin(t * 11)); };
    // ── on their feet. The plate lies on one hand; what the other one has is their own
    const st = D.stand, up = { hips: [0, 0, 0], turn: [0, 0, 0], spine: st.spine || [0, 0, 0], chest: st.chest || [0, 0, 0], neck: st.neck || [0, 0, 0], head: st.head || [0, 0, 0], fL: st.fL, fR: st.fR, L: st.L, R: st.R, ...(st.leg ? { leg: st.leg } : {}) }, ph = H.plate || "L", pg = ph === "L" ? 1 : -1, oh = ph === "L" ? "R" : "L", py = arm.y - 0.215 * Math.min(1, arm.y / 1.05);
    const PLATE = (y = 0, x = 0) => ({ h: [pg * (0.115 + x), py + y, 0.215], e: [pg, -0.7, -0.45], f: [-0.52 * pg, 0.02, 0.85], p: [0, 1, 0.02], g: 0.10, th: 0.05 }), arms = (S, t, p, y = 0) => { if (p.arms === "plate") { S[ph] = PLATE(y); S.head[0] += 0.03; } else if (p.arms === "both") for (const [k, g] of [["L", 1], ["R", -1]]) S[k] = { h: [g * 0.135, py + 0.02, 0.225], e: [g, -0.6, -0.5], f: [-0.55 * g, 0.05, 0.82], p: [-0.62 * g, 0.66, -0.35], g: 0.28, th: 0.2 }; };
    const nibble = (S, t) => { const q = ((t + H.beat) % 4.4) / 4.4, k = q < 0.2 ? ease(q / 0.2) : q < 0.3 ? 1 : 1 - ease((q - 0.3) / 0.16); S[ph] = PLATE(0.13 * k, -0.04 * k); S.head[0] += 0.14 * k; p.chews = q > 0.3 && q < 0.7 ? 0.5 + 0.5 * sin(t * 11) : 0; };
    // side: +1 the one she likes is at her left, -1 at her right
    const P = {
        sit: { ...base, live(S, t, p) { down(S, p); S.L = EDGE(1); S.R = EDGE(-1); } },
        // turned away: a shoulder, folded arms, her eyes somewhere else
        away: { ...base, live(S, t, p) { const d = down(S, p), s = p.side || 1, y = arm.y + d - 0.155; S.spine[0] = 0.02; S.chest[0] = 0.01; S.chest[1] = -0.16 * s; S.head[1] = -0.26 * s; S.head[0] = -0.11; S.L = { h: [-0.055, y + 0.012, 0.232], e: [1, -0.7, 0], f: [-0.96, 0.10, 0.05], p: [0, 0, -1], g: 0.25 }; S.R = { h: [0.050, y - 0.030, 0.205], e: [-1, -0.7, 0], f: [0.96, 0.05, 0.02], p: [0, 0, -1], g: 0.25 }; } },
        // turned to somebody, an elbow on the table
        toward: { ...base, live(S, t, p) { const d = down(S, p), s = p.side || 1; S.chest[1] = 0.17 * s; S.chest[2] = -0.05 * s; S.head[1] = 0.20 * s; S.head[2] = -0.07 * s; const n = s > 0 ? "L" : "R", f = s > 0 ? "R" : "L"; S[n] = at(H.hand, s, d); S[f] = EDGE(-s); S[f].h[0] += 0.05 * s; S[f].h[2] += 0.03; } },
        eat: { ...base, live(S, t, p) { down(S, p); S.L = EDGE(1); fork(S, t, p, [0, T, 0.43]); } },
        // the story needs both hands (or one, whoever is quiet)
        tell: { ...base, live(S, t, p) { const d = down(S, p), s = p.side || 1, L = Math.max(H.loud, p.gr || 0), a = sin(t * 2.6), y = Math.max(T + 0.13, arm.y + d - 0.10), big = (p.gr || 0) ; S.chest[1] = 0.12 * s + 0.05 * a; S.head[1] = 0.14 * s; for (const [k, g] of [["L", 1], ["R", -1]]) S[k] = L < 0.4 && g < 0 ? EDGE(g) : { h: [g * (0.17 + 0.09 * L * (0.5 + 0.5 * a) + 0.14 * big), y + 0.05 * L * sin(t * 3.4 + g) + 0.07 * big, 0.285], e: [g, -0.9, -0.3], f: [-0.15 * g, 0.62, 0.70], p: [-0.75 * g, 0.55, 0.15], g: 0.10, th: 0.15 }; } },
        // the whole table laughs, each of them in their own way. p.big: 0 (it's over) … 0.4 (a giggle) … 1
        roar: { ...base, live(S, t, p) { const d = down(S, p), big = p.big, L = H.loud * (0.35 + 0.65 * big), b = Math.abs(sin(t * H.beat * 0.5)) * big, sway = sin(t * 1.3 + H.beat); S.spine[0] = H.lean * 0.4 - H.back * 0.9 * big; S.chest[0] = H.lean * 0.5 - H.back * 0.9 * big + 0.05 * L * b; S.head[0] = -0.10 - 0.24 * L * big + 0.06 * b * L; S.chest[2] = 0.07 * L * sway; S.head[2] = 0.06 * sway; S.hips[1] += 0.010 * L * b;
            const a = at(H.hand, 1, d), e = EDGE(1); S.L = { ...a, h: a.h.map((q, i) => lerp(e.h[i], q, ease(big * 1.6))) }; S.R = H.loud > 0.8 && big > 0.6 ? { h: [-0.17, T + 0.032 + 0.055 * Math.max(0, sin(t * 7)) ** 2, 0.330], e: [-1, -0.1, -0.5], f: [0.30, 0, 0.95], p: [0, -1, 0], g: 0.05, th: 0.2 } : at(H.loud < 0.2 ? "belly" : "table", -1, d); for (const k of ["L", "R"]) S[k].h[1] += 0.008 * L * b; } },
        // it stops: a hand still where it was, nothing moves but her eyes
        quiet: { ...base, spine: [0.02, 0, 0], chest: [0.03, 0, 0], head: [-0.04, 0, 0], live(S, t, p) { const d = down(S, p); S.L = H.hand === "chest" ? at("chest", 1, d) : EDGE(1); S.R = EDGE(-1); if (H.hand !== "chest") S.L.h[1] += 0.03; } },
        // "That's not me."
        notme: { ...base, spine: [-0.03, 0, 0], chest: [0.0, 0, 0], head: [-0.06, 0, 0.06], live(S, t, p) { const d = down(S, p); for (const [k, g] of [["L", 1], ["R", -1]]) S[k] = { h: [g * (w + 0.075), arm.y + d + 0.055, 0.170], e: [g, -0.9, -0.2], f: [0.16 * g, 0.96, 0.10], p: [0.05 * g, -0.10, 0.98], g: 0.04, th: 0.05 }; } },
        // a hand's breadth up, chair and all, and they don't know it: their feet look for the floor, one hand has hold of the seat, the fork is still in the air, and they look round
        hangs: { ...base, spine: [-0.03, 0, 0], chest: [0.03, 0, 0], head: [-0.06, 0, 0], live(S, t, p) { down(S, p); const a = sin(t * 2.6 + 0.6), g = H.plate ? 1 : -1, f = g > 0 ? "L" : "R", o = g > 0 ? "R" : "L"; S.head[1] = 0.55 * a; S.head[2] = -0.08 * a; S.chest[2] = 0.09 * sin(t * 4.3); S[o] = { h: [-g * (w + 0.085), p.high + 0.060, 0.03], e: [-g, 0.1, -0.7], f: [0.10 * g, -0.75, 0.55], p: [0.95 * g, -0.10, 0], g: 0.66, th: 0.3 }; S[f] = H.full ? { ...S[o], h: [g * (w + 0.085), p.high + 0.060, 0.03], e: [g, 0.1, -0.7], f: [-0.10 * g, -0.75, 0.55], p: [-0.95 * g, -0.10, 0] } : { h: [g * (w + 0.13), arm.y - hip + p.high + 0.098 + 0.02 + 0.02 * a, 0.200], e: [g, -0.7, -0.4], f: [-0.30 * g, 0.62, 0.70], p: [-0.60 * g, 0.10, -0.75], g: 0.74, ix: 0.50, th: 0.72 }; } },
        // half up, over the plate
        rises: { ...base, spine: [0.24, 0, 0], chest: [0.20, 0, 0], head: [-0.32, 0, 0], live(S, t, p) { down(S, p); S.hips[1] += 0.03; S.hips[2] += 0.06; S.L = EDGE(1); S.R = EDGE(-1); } },
        // on their feet: whatever their arms have (p.arms: "plate", "both", null)
        up: { ...up, live(S, t, p) { arms(S, t, p); } },
        eatUp: { ...up, live(S, t, p) { arms(S, t, p, 0.03); if (p.arms === "plate") { if (H.full) nibble(S, t); else fork(S, t, p, [pg * 0.055, py + 0.05, 0.32]); } } },
        // a plate in one hand, a story in the other
        chat: { ...up, live(S, t, p) { arms(S, t, p); const s = p.side || 1; S.chest[1] = 0.10 * s; S.head[1] = 0.20 * s; if (!H.full && p.arms !== "both") { const a = sin(t * 2.9 + H.beat); S[oh] = { h: [-pg * (0.19 + 0.05 * a), py + 0.09 + 0.05 * sin(t * 4.1), 0.24], e: [-pg, -0.8, -0.4], f: [0.12 * pg, 0.55, 0.78], p: [0.70 * pg, 0.60, 0.15], g: 0.20, th: 0.2 }; } } },
        roarUp: { ...up, live(S, t, p) { arms(S, t, p); const big = p.big, L = H.loud * (0.35 + 0.65 * big), b = Math.abs(sin(t * H.beat * 0.5)) * big, sway = sin(t * 1.3 + H.beat); S.spine[0] -= H.back * 0.7 * big; S.chest[0] += -H.back * 0.7 * big + 0.05 * L * b; S.head[0] -= 0.20 * L * big - 0.06 * b * L; S.chest[2] = 0.06 * L * sway; S.head[2] = 0.06 * sway; for (const k of ["L", "R"]) S[k].h[1] += 0.010 * L * b; } },
        quietUp: { ...up, live(S, t, p) { arms(S, t, p); } },
        // at the window: her nose nearly on it, a hand on the sill
        window: { ...up, hips: [0, -0.01, 0.03], spine: [(up.spine[0] || 0) + 0.10, 0, 0], chest: [(up.chest[0] || 0) + 0.10, 0, 0], live(S, t, p) { arms(S, t, p); if (!H.full && p.arms !== "both") S[oh] = { h: [-pg * (w + 0.02), Math.min(arm.y - 0.10, 1.02), 0.30], e: [-pg, -0.5, -0.4], f: [0.25 * pg, 0.35, 0.90], p: [0, -0.90, 0.40], g: 0.12, th: 0.1 }; } },
    };
    return Object.fromEntries(Object.entries(P).map(([k, v]) => ["g_" + k, v]));
}
// ───────────── one guest ─────────────
const _a = new V(), UP = new V(0, 1, 0), MAKE = { marisol: () => marisol().guest(), robe: () => PP.bathrobe() };
/** (on their feet, the same thing looks like this) */
const FEET = { sit: "up", roar: "roarUp", quiet: "quietUp", eat: "eatUp", tell: "chat", toward: "chat", away: "up", notme: "quietUp" }, FACE = { roarUp: "roar", quietUp: "quiet" };
/** name: one of GUESTS, or "lulu" (o: what people.js' lulu() takes). robe: the man in the bathrobe, trumpet and all */
export function guest(name, o) {
    const p = MAKE[name] ? MAKE[name]() : PP[name](o), H = HOW[name], [calm, roar] = MOOD[name]; if (name === "robe") { p.soaked(false); p.takes(trumpet(), 0); } if (name === "marisol") p.has(0); if (name === "bubbe") p.wear({ coat: false }); Object.assign(p, { high: 0.46, side: 1, big: 1, grand: 0, gr: 0, air: 0, arms: null, t: p.t || 0 }); const m0 = mouth(p).sub(p.at0.head); p.mouth = m0.clone().add(p.at0.head); Object.assign(p.def.poses, poses(name, p));
    let want = 1, speed = 0, plate = null, prong = null, thing = null, tb = null, slot = -1, plan = null, was = "sit", hung = false; const from = new V();
    /** where the plate goes: "hand", "table" (and there it becomes one of the nine again) */
    const sends = to => { if (!plate) { plate = plateMesh(); p.obj.add(plate); plate.visible = false; } const u = plate.userData; if (u.to === to) return; if (to === "hand" && !plate.visible) { if (tb && slot >= 0) { tb.gone(slot, true); const [x, z] = tb.at[slot]; plate.position.copy(p.obj.worldToLocal(tb.obj.localToWorld(_a.set(x, TOP, z)))); } else plate.position.set(0, TOP, 0.43); plate.visible = true; } u.to = to; u.k = 0; from.copy(plate.position); };
    const put = (what, secs) => { p.pose(p.def.poses["g_" + what] ? "g_" + what : what, secs); p.chews = p.bite = 0; };
    const G = { name, p, obj: p.obj, chair: null, how: H, up: false, get side() { return p.side; }, set side(s) { if (s !== p.side) { p.side = s; p.snap(0.35); } }, get plate() { return plate; }, get thing() { return thing; },
        /** one of ACTS, or a pose of their own. secs: how long it takes to get there. roar: how much (0.15 a giggle … 1) */
        does(what, secs = 0.45, amount = 1) {
            const same = G.now === what; G.now = what; want = amount; if (!secs) p.big = amount; if (hung) { was = what; return G; } const w = G.up && FEET[what] || what; if (!plan) put(w, secs);
            const f = FACE[w] || w; if (!same || f === "roar") p.feel(f === "roar" ? roar : f === "quiet" ? HUSH[name] || HUSHED : f === "notme" ? (name === "adler" ? "notme" : HUSHED) : f === "window" ? OUT : f === "away" ? AWAY[name] || calm : f === "door" ? "seen" : f === "bites" ? "chewing" : calm, f === "roar" ? 0.35 + 0.65 * amount : 1); return G; },
        /** on that chair: at once, wherever it stands and however it's turned; or in secs, down onto it, right where they are */
        sits(c, secs = 0) { G.chair = c; G.up = false; p.high = c.userData.seat; speed = 0; const w = ACTS.includes(G.now) && !["eatUp", "chat", "window"].includes(G.now) ? G.now : "sit"; if (!secs) { plan = null; p.obj.position.copy(c.position); p.obj.rotation.y = c.rotation.y; if (plate) { plate.visible = false; plate.userData.to = "table"; if (tb && slot >= 0) tb.gone(slot, false); } p.arms = null; return G.does(w, 0).update(0); } plan = [secs * 0.42, () => { p.arms = null; put(G.now, secs * 0.58); if (plate && plate.visible) sends("table"); }]; put("rises", secs * 0.45); G.now = null; G.does(w); return G; },
        /** up, right where they are, and the plate comes along (plate: false: it stays) */
        rises(secs = 0.9, withPlate = true) { if (G.up) return G; G.up = true; if (hung) { hung = false; G.now = was; } plan = [secs * 0.40, () => { if (withPlate) { sends("hand"); p.arms = "plate"; } put(FEET[G.now] || "up", secs * 0.60); }]; put("rises", secs * 0.42); const w = G.now; G.now = null; G.does(w === "eat" ? "sit" : w); return G; },
        /** whose plate that is: place i of that table */
        takesPlace(t, i) { tb = t; slot = i; return G; }, get place() { return slot; },
        /** metres a second; the legs go as fast as the scene moves them. 0: stands */
        walks(v = 0) { speed = v; return G; },
        /** true: a plate · false: nothing · an Object3D: that, in both hands. → what they had in both hands until now */
        carries(x) { const old = thing; if (x === true) { sends("hand"); p.arms = "plate"; } else { if (plate) { plate.visible = false; plate.userData.to = null; } p.arms = x ? "both" : null; } if (old && old !== x) { if (old.parent === p.obj) old.removeFromParent(); thing = null; } if (x && x !== true) { thing = x; p.obj.attach(x); x.userData.k = 0; x.userData.from = x.position.clone(); x.userData.turn = x.quaternion.clone(); } p.snap(0.35); return old; },
        /** what they arrive with. thing: Bubbe's bowl (table().bowl, or bowl()). Mrs. Adler has her own chair (g.p.thing), the man from six his leg, Marisol a sandwich, the bathrobe his trumpet; the others nothing */
        brings(x) { G.up = true; plan = null; if (x) { G.carries(x); G.does("sit", 0); } else if (name === "adler") { p.brings("chair"); G.now = "chair"; } else if (name === "marisol") { p.has("sub"); G.does("bites", 0); } else if (name === "robe") G.does("door", 0); else G.does("sit", 0); return G; },
        /** and it's out of their hands. → the bowl (it hangs nowhere: put it on the table) · Mrs. Adler: the scene's chair takes over from hers */
        puts() { const x = thing ? G.carries(false) : null; if (name === "adler" && p.thing) p.brings(null); if (name === "marisol") p.has(0); G.now = null; G.does("sit"); return x; },
        /** k: 0 … 1, how far up somebody has them. The height and the chair are the scene's */
        lifted(k) { p.air = k * 0.17; if (k > 0.02 && !hung && !G.up) { hung = true; was = G.now; plan = null; put("hangs", 0.13); p.feel(CAUGHT); } else if (k <= 0.02 && hung) { hung = false; const w = was; G.now = null; G.does(w, 0.30); } return G; },
        /** what the eyes are on: a guest, an Object3D, a point of the world, null */
        look(x) { p.look(x && x.p ? x.p.socket("head") : x || null); return G; },
        update(dt) {
            if (plan && (plan[0] -= dt) <= 0) { const f = plan[1]; plan = null; f(); } p.big += (want - p.big) * (1 - Math.exp(-dt * 5)); p.gr += (p.grand - p.gr) * (1 - Math.exp(-dt * 2.5));
            const n = p.cur.name, e = n === "g_eat" || n === "g_eatUp" && !H.full && p.arms === "plate" || n === "g_hangs" && !H.full; if (e && !prong) p.obj.add(prong = forkMesh()); if (prong) prong.visible = e;
            p.update(dt, { walk: p.sitting ? 0 : speed, sit: p.sitting, talk: G.now === "tell" || G.now === "chat" }); const W = p.world(), D = p.faceMesh.morphTargetDictionary, I = p.faceMesh.morphTargetInfluences, more = (q, v) => { if (q in D) I[D[q]] = Math.max(I[D[q]], v); }; p.mouth.copy(m0).applyQuaternion(W.head.q).add(W.head.p);
            // plate, fork and bowl go where the hands are
            const g = H.plate ? -1 : 1, inHand = out => { const h = W["prop" + (H.plate || "L")]; return out.copy(h.p).add(_p.set(-g * 0.022, 0.030, 0.050)); };
            if (plate && plate.visible) { const u = plate.userData; u.k = Math.min(1, u.k + dt / 0.40); if (u.to === "table") { if (tb && slot >= 0) { const [x, z] = tb.at[slot]; p.obj.worldToLocal(tb.obj.localToWorld(_a.set(x, TOP, z))); } else _a.set(0, TOP, 0.43); } else inHand(_a); plate.position.copy(from).lerp(_a, ease(u.k)); if (u.to === "table" && u.k >= 1 && tb && slot >= 0) { plate.visible = false; tb.gone(slot, false); } }
            if (prong && prong.visible) { const h = W["prop" + (H.plate ? "L" : "R")], k = p.bite || 0; if (n === "g_hangs") _a.copy(h.p).add(_p.set(g * 0.03, 0.10, 0.04)); else { if (n === "g_eat") _a.set(0, TOP + 0.03, 0.43); else inHand(_a).y += 0.02; _a.lerp(p.mouth, k); } prong.position.copy(h.p); prong.quaternion.setFromUnitVectors(UP, _a.sub(h.p).normalize()); }
            if (thing && thing.parent === p.obj) { const u = thing.userData; u.k = Math.min(1, u.k + dt / 0.35); const k = ease(u.k); _a.copy(W.propL.p).add(W.propR.p).multiplyScalar(0.5).add(_p.set(0, -0.005, 0.035)); thing.position.copy(u.from).lerp(_a, k); thing.quaternion.copy(u.turn).slerp(_q.identity(), k); }
            if (p.chews) { more("press", 0.25 + 0.35 * p.chews); more("open", 0.10 * p.chews); } if (p.bite > 0.7) more("open", (p.bite - 0.7) * 1.9); return G; },
        dispose() { p.obj.removeFromParent(); if (p.own) p.own.dispose(); } };
    G.does("sit", 0); return G;
}
const _p = new V(), _q = new THREE.Quaternion();

// ───────────── all of them at once ─────────────
/** THE LAUGH. list: whoever is there, in the order they sit; teller: the one who tells it (the bathrobe). It runs from the first to the last and comes back bigger. → { t, update(dt), done, secs }; tells: how long he tells before anybody laughs · short: only there, not back (Ima and Mrs. Adler have sorted them) · spoon: Lulu's (spoon()), it falls when it comes back past her */
export function laughs(list, { teller = list.find(g => g.name === "robe") || list[0], tells = 1.5, short = false, spoon = null } = {}) {
    const n = list.length, gap = 0.17, turn = tells + n * gap + 0.25, back = turn + n * gap, end = short ? turn + 1.4 : back + 3.0, S = { t: 0, done: false, secs: end + 1.2, stage: list.map(() => 0) }, him = teller; him.p.grand = 1; him.does("tell", 0.5);
    for (const g of list) if (g !== him) g.look(him);
    S.update = dt => { S.t += dt; const t = S.t; list.forEach((g, i) => { const a = tells + i * gap, b = turn + (n - 1 - i) * gap * 0.8, s = S.stage[i], ease_ = end + (i * 7 % n) * 0.13; if (s < 1 && t >= a) { S.stage[i] = 1; if (g !== him) g.does("roar", 0.30, 0.45); } else if (s === 1 && !short && t >= b) { S.stage[i] = 2; g.does("roar", 0.25, 1); if (i % 3 === 1) g.look(null); if (g.name === "lulu" && spoon) S.drop = t + 0.7; } else if (s < 3 && s > 0 && t >= ease_) { S.stage[i] = 3; g.does("roar", 0.4, 0.15); } }); if (S.drop && t > S.drop) { S.drop = 0; spoon.falls(); } if (t > S.secs && !S.done) { S.done = true; him.p.grand = 0; } return S; };
    return S;
}
/** THE HUSH, into the middle of it. list: everybody · tb: the table · first: which glass begins (a place) · adler: the one they all look at, at last. → the same. S.rung: 0 … 1, how far the ringing has got · S.quiet: true when nobody laughs any more · S.eyes: true when they're all on her */
export function hushes(list, { tb, first = 0, adler = list.find(g => g.name === "adler"), gap = 0.30 } = {}) {
    const at = tb.at[first], w = tb.obj.localToWorld(new V(at[0], TOP + 0.05, at[1])), root = tb.obj.parent, d = g => Math.hypot(g.obj.position.x - at[0], g.obj.position.z - at[1]) + (g.name === "bubbe" ? 9 : g === adler ? 7 : 0), order = [...list].sort((a, b) => d(a) - d(b)), n = order.length, q = 0.9 + n * gap, S = { t: 0, done: false, secs: q + 3.4, rung: 0, quiet: false, eyes: false }, st = new Map();
    S.update = dt => { S.t += dt; const t = S.t; S.rung = clamp(t / 2.2); tb.rings(t, first, S.rung); order.forEach((g, i) => { const s = st.get(g) || 0, a = 0.7 + i * gap; if (!s && t >= a) { st.set(g, 1); g.p.grand = 0; g.does("quiet", 0.28); g.look(w); } else if (s === 1 && g !== adler && t >= q + 0.55 + (i * 5 % n) * 0.055) { st.set(g, 2); g.look(adler); } });
        if (t > q) S.quiet = true; if (t > q + 1.2 && !S.eyes) { S.eyes = true; const o = order.filter(g => g !== adler); adler.look(o[0]); S.o = o; } if (S.eyes && !S.no && t > q + 1.75) { S.no = 1; adler.look(S.o[S.o.length - 1]); } if (S.no === 1 && t > q + 2.15) { S.no = 2; adler.look(null); adler.does("notme", 0.30); } if (t > S.secs) S.done = true; return S; };
    return S;
}
/** At the window they stand like this: { name: [x, z, ry] }: the small ones in front, the tall ones in the gaps behind. x: along the glass, 0 its middle; z: how far from it (they look along +z, at the glass). per: how many in a row (4; upright 3) */
export function atWindow(names, per = 4, gap = 0.50) {
    const size = ["dina", "bubbe", "adler", "zaidy", "marisol", "lulu", "ima", "six", "kaminer", "robe"], l = [...names].sort((a, b) => size.indexOf(a) - size.indexOf(b)), out = {}; l.forEach((n, i) => { const r = Math.floor(i / per), k = Math.min(per, l.length - r * per), x = (i % per - (k - 1) / 2) * gap + (k === per ? (r % 2 ? gap / 4 : -gap / 4) : 0); out[n] = [x, -0.34 - r * 0.42, -x * 0.10]; }); return out;
}
/** Lulu's: a wooden one, in her hair since the soup. .falls(): out of it, onto whatever is under it (floor: how high that is, by default the table) */
export function spoon(lu, floor = TOP) {
    const L = lu.p || lu, b = new Bag(); b.rod([0, -0.13, 0], [0, 0.09, 0], 0.0065, "#c89a5e").ball(0.026, 0.036, 0.009, "#c89a5e", 0, 0.122, 0, 10); const m = b.done("Spoon"), h = L.socket("head"), hc = L.info.headc, y0 = L.at0.head.y; m.position.set(0.115, hc[1] - y0 + 0.215, 0.045); m.rotation.set(0.25, 0, -0.95); h.add(m); const v = new V(), w = new V(); let on = false, hits = 0;
    return { obj: m, floor, falls() { lu.obj.parent.attach(m); on = true; hits = 0; v.set(0.25, 0.75, 0.42).applyQuaternion(lu.obj.quaternion); w.set(5, 1.5, -6); return this; }, update(dt) { if (!on) return; v.y -= 9.8 * dt; m.position.addScaledVector(v, dt); m.rotation.x += w.x * dt; m.rotation.y += w.y * dt; m.rotation.z += w.z * dt; const X = LONG / 2, over = Math.abs(m.position.x) < X && Math.abs(m.position.z) < WIDE / 2, f = over ? this.floor : 0; if (m.position.y < f + 0.012 && v.y < 0) { m.position.y = f + 0.012; v.y *= -0.38; v.x *= 0.5; v.z *= 0.5; w.multiplyScalar(0.45); if (++hits > 3) { on = false; m.rotation.set(PI / 2, 0, m.rotation.z); } } } };
}
/** Dina, 5: under the table, and up again somewhere else. .pops(x, z, ry): she crawls there, and her head comes over the edge between two chairs (where: SPOTS(wide)); .ducks(): under it, and stays. .walks(v): on her feet, the scene moves her; .balances(): along the curb, arms out */
export function dina() {
    const p = PP.dina(), D = p.def.poses, w = p.at0.armL.x, a0 = p.at0.armL.y, d0 = { ...D.stand }; delete d0.live;
    D.g_peek = { ...d0, hips: [0, -0.155, -0.02], head: [-0.13, 0, 0], ...Object.fromEntries([["L", 1], ["R", -1]].map(([k, g]) => [k, { h: [g * (w + 0.03), TOP + 0.022, 0.190], e: [g, -0.6, -0.5], f: [-0.15 * g, -0.05, 0.98], p: [0, -1, 0], g: 0.20, th: 0.1 }])), live(S, t) { S.head[1] = 0.30 * sin(t * 1.7); S.head[2] = 0.05 * sin(t * 2.3); } };
    D.g_crawl = { ...d0, hips: [0, -0.340, -0.16], spine: [0.92, 0, 0], chest: [0.62, 0, 0], neck: [0, 0, 0], head: [-0.95, 0, 0], fL: [0.07, 0, -0.10, 0.1, 0.5], fR: [-0.07, 0, -0.16, -0.1, 0.5], live(S, t, p) { for (const [k, g] of [["L", 1], ["R", -1]]) { const c = sin(p.crept * 11 + g * 1.57); S[k] = { h: [g * 0.11, 0.075 + 0.05 * Math.max(0, c), 0.30 + 0.05 * cos(p.crept * 11 + g * 1.57)], e: [g, 0.2, -0.5], f: [0, -0.3, 0.95], p: [0, -1, -0.3], g: 0.1 }; } } };
    D.g_balance = { ...d0, live(S, t) { const a = sin(t * 2.3) * 0.7 + sin(t * 3.7) * 0.3; for (const [k, g] of [["L", 1], ["R", -1]]) S[k] = { h: [g * (w + 0.27), a0 + 0.03 + g * 0.10 * a, 0.02], e: [g * 0.2, -0.3, -1], f: [g, 0.10 + 0.25 * g * a, 0], p: [0, -1, 0], g: 0.05, th: 0.1 }; S.chest[2] = -0.10 * a; S.head[2] = 0.08 * a; S.hips[0] += 0.012 * a; } };
    let path = [], to = null, wait = 0, speed = 0; p.crept = 0; p.pose("g_crawl", 0); const G = { name: "dina", p, obj: p.obj, under: true, look(o) { p.look(o && o.p ? o.p.socket("head") : o || null); return G; }, does(what, secs = 0.35) { p.pose(p.def.poses["g_" + what] ? "g_" + what : what, secs); return G; },
        pops(x, z, ry) { const P = p.obj.position, in_ = (x, z) => [clamp(x, -LONG / 2 + 0.3, LONG / 2 - 0.3), clamp(z, -0.12, 0.12)]; to = [x, z, ry]; path = [in_(P.x, P.z), in_(x, z), [x, z]]; wait = G.under ? 0 : 0.22; G.under = true; p.pose("g_crawl", 0.24); return G; }, ducks() { const P = p.obj.position; G.pops(P.x, P.z, 0); path.length = 2; to = null; return G; },
        walks(v) { speed = v; G.under = false; to = null; path = []; if (p.cur.name === "g_crawl" || p.cur.name === "g_peek") p.pose("stand", 0.3); return G; }, balances(on = true) { return G.does(on ? "balance" : "stand", 0.3); },
        update(dt) { if (path.length && (wait -= dt) < 0) { const [x, z] = path[0], P = p.obj.position, dx = x - P.x, dz = z - P.z, l = Math.hypot(dx, dz), v = Math.min(l, 1.5 * dt), last = path.length === 1; if (l > 1e-4) { P.x += dx / l * v; P.z += dz / l * v; p.crept += v; if (l > 0.05) p.obj.rotation.y += near(last && to ? to[2] + PI : Math.atan2(dx, dz), p.obj.rotation.y) * Math.min(1, dt * (last ? 0 : 10)); } if (l < 0.02) { path.shift(); if (!path.length && to) { G.under = false; p.obj.position.set(to[0], 0, to[1]); p.pose("g_peek", 0.30); p.feel("smile"); wait = -1; } } }
            if (!path.length && to) p.obj.rotation.y += near(to[2], p.obj.rotation.y) * Math.min(1, dt * 14); p.update(dt, { walk: speed }); return G; } };
    return G;
}
/** where there's room for her head between two chairs: [x, z, ry] */
export const SPOTS = wide => (wide ? [[-0.84, -0.53, 0], [0.84, -0.53, 0], [0, 0.53, PI], [0.28, -0.53, 0], [-0.28, -0.53, 0]] : [[0.03, -0.53, 0.4], [-0.59, 0.53, PI - 0.5], [0.66, 0.53, PI - 0.4], [-0.59, -0.53, 0.5]]);

// ───────────── what they sit on ─────────────
const C_ = new THREE.Color(); let MAT = null; const mat = () => MAT || (MAT = Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }), { name: "GuestThings" }));
class Bag {
    constructor() { this.l = []; }
    add(g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { g.applyMatrix4(new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V(1, 1, 1))); const n = g.attributes.position.count, a = new Float32Array(n * 3); C_.set(col); for (let i = 0; i < n; i++) a.set([C_.r, C_.g, C_.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.deleteAttribute("uv"); this.l.push(g.index ? g.toNonIndexed() : g); return this; }
    box(w, h, d, c, x, y, z, rx, ry, rz) { return this.add(new THREE.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz); }
    cyl(a, b, h, c, x, y, z, rx, ry, rz, n = 10) { return this.add(new THREE.CylinderGeometry(a, b, h, n), c, x, y, z, rx, ry, rz); }
    /** a stick from a to b */
    rod(a, b, r, c, n = 6) { const A = new V(...a), B = new V(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.normalize())); return this.add(g, c, ...A.add(B).multiplyScalar(0.5).toArray()); }
    ball(rx, ry, rz, c, x, y, z, n = 10) { return this.add(new THREE.SphereGeometry(1, n, Math.ceil(n * 0.7)).scale(rx, ry, rz), c, x, y, z); }
    done(name) { const g = mergeGeometries(this.l, false); this.l.forEach(q => q.dispose()); const m = new THREE.Mesh(g, mat()); m.name = name; m.castShadow = m.receiveShadow = true; return m; }
}
const four = (b, w, d, h, r, c, lean = 0.03) => { for (const x of [-1, 1]) for (const z of [-1, 1]) b.rod([x * w, h, z * d], [x * (w + lean), 0, z * (d + lean)], r, c); return b; };
/** nine chairs: [name, how high its seat is, what it's made of] */
export const CHAIRS = [
    ["Kitchen", 0.46, b => { four(b, 0.18, 0.17, 0.44, 0.017, "#8a5a36").box(0.42, 0.035, 0.40, "#9c6840", 0, 0.443, 0); for (const x of [-1, 1]) b.rod([x * 0.18, 0.44, -0.18], [x * 0.19, 0.94, -0.25], 0.017, "#8a5a36"); for (const y of [0.62, 0.76, 0.90]) b.box(0.36, 0.055, 0.018, "#9c6840", 0, y, -0.205 - (y - 0.44) * 0.13, -0.14); }],
    ["Folding", 0.45, b => { for (const x of [-1, 1]) b.rod([x * 0.20, 0.0, 0.20], [x * 0.20, 0.88, -0.24], 0.012, "#8b9299").rod([x * 0.185, 0.0, -0.22], [x * 0.185, 0.44, 0.17], 0.012, "#8b9299"); b.box(0.39, 0.022, 0.38, "#5e7f8f", 0, 0.44, 0).box(0.40, 0.17, 0.016, "#5e7f8f", 0, 0.79, -0.21, -0.45); }],
    ["Bar", 0.56, b => { four(b, 0.11, 0.11, 0.53, 0.015, "#c9a227", 0.07); b.cyl(0.185, 0.185, 0.055, "#b23b3b", 0, 0.535, 0, 0, 0, 0, 20).cyl(0.19, 0.19, 0.016, "#c9a227", 0, 0.508, 0, 0, 0, 0, 20); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; b.rod([Math.cos(a) * 0.155, 0.20, sin(a) * 0.155], [Math.cos(a + Math.PI / 2) * 0.155, 0.20, sin(a + Math.PI / 2) * 0.155], 0.009, "#c9a227"); } }],
    ["Office", 0.48, b => { for (let i = 0; i < 5; i++) { const a = i * 1.2566; b.rod([0, 0.10, 0], [Math.cos(a) * 0.25, 0.055, sin(a) * 0.25], 0.017, "#3a3d42").ball(0.026, 0.026, 0.026, "#2a2c30", Math.cos(a) * 0.25, 0.028, sin(a) * 0.25, 6); } b.rod([0, 0.08, 0], [0, 0.42, 0], 0.024, "#6a6e74").ball(0.24, 0.05, 0.23, "#6b7a4a", 0, 0.44, 0, 14).rod([0, 0.42, -0.14], [0, 0.78, -0.27], 0.016, "#3a3d42").ball(0.20, 0.15, 0.045, "#6b7a4a", 0, 0.82, -0.25, 14); }],
    ["Beach", 0.36, b => { for (const x of [-1, 1]) b.rod([x * 0.27, 0.0, 0.24], [x * 0.27, 0.78, -0.33], 0.013, "#e8e4da").rod([x * 0.27, 0.0, -0.28], [x * 0.27, 0.54, 0.24], 0.013, "#e8e4da").box(0.045, 0.022, 0.46, "#c98a4b", x * 0.27, 0.55, 0.02); for (let i = 0; i < 6; i++) b.box(0.52, 0.010, 0.062, i % 2 ? "#e2803a" : "#f0b84a", 0, 0.345 - i * 0.004, 0.19 - i * 0.072); for (let i = 0; i < 6; i++) b.box(0.52, 0.066, 0.010, i % 2 ? "#e2803a" : "#f0b84a", 0, 0.40 + i * 0.066, -0.205 - i * 0.024, -0.35); }],
    ["Piano", 0.51, b => { four(b, 0.20, 0.13, 0.42, 0.022, "#33241d", 0.01).box(0.50, 0.06, 0.34, "#3b2a22", 0, 0.43, 0).ball(0.25, 0.045, 0.17, "#7b3550", 0, 0.468, 0, 14); }],
    ["Crate", 0.44, b => { for (const y of [0.03, 0.17, 0.31]) for (const s of [-1, 1]) b.box(0.36, 0.055, 0.018, "#2f6ea5", 0, y + 0.03, s * 0.17).box(0.018, 0.055, 0.36, "#2f6ea5", s * 0.17, y + 0.03, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(0.035, 0.36, 0.035, "#2a6394", x * 0.165, 0.18, z * 0.165); b.box(0.35, 0.02, 0.35, "#2a6394", 0, 0.36, 0).ball(0.20, 0.050, 0.20, "#d98aa0", 0, 0.40, 0, 14); }],
    ["Own", 0.465, null],
    ["Garden", 0.45, b => { four(b, 0.17, 0.17, 0.43, 0.016, "#4f8f6a", 0.05).cyl(0.23, 0.22, 0.022, "#5da37b", 0, 0.437, 0, 0, 0, 0, 20); for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.30; b.rod([sin(a) * 0.21, 0.44, -Math.cos(a) * 0.21], [sin(a) * 0.23, 0.84 - 0.10 * Math.abs(i - 3) / 3, -Math.cos(a) * 0.27], 0.009, "#5da37b", 5); if (i) { const c = (i - 4) * 0.30; b.rod([sin(c) * 0.23, 0.84 - 0.10 * Math.abs(i - 4) / 3, -Math.cos(c) * 0.27], [sin(a) * 0.23, 0.84 - 0.10 * Math.abs(i - 3) / 3, -Math.cos(a) * 0.27], 0.013, "#4f8f6a", 5); } } }],
];
export const OWN = 7;
export function chair(i) { const [name, h, f] = CHAIRS[i]; let m; if (f) { const b = new Bag(); f(b); m = b.done("Chair_" + name); } else m = ownChair(); m.userData.seat = h; m.userData.at = 0; return m; }

// ───────────── what they sit at ─────────────
const cloth = (a, b, n) => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); x.fillStyle = a; x.fillRect(0, 0, 64, 64); if (b) { x.globalAlpha = 0.55; x.fillStyle = b; x.fillRect(0, 0, 32, 64); x.fillRect(0, 0, 64, 32); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(n, n); t.anisotropy = 4; return t; };
/** a cloth over a table: flat, and hanging down all round in soft folds */
function drape(w, d, top, fall, M, seed) {
    const per = 2 * (w + d), rows = 4, n = 80, pos = [], uv = [], ix = [], ring = u => { let s = u * per; if (s < w) return [s - w / 2, d / 2, 0, 1]; s -= w; if (s < d) return [w / 2, d / 2 - s, 1, 0]; s -= d; if (s < w) return [w / 2 - s, -d / 2, 0, -1]; s -= w; return [-w / 2, s - d / 2, -1, 0]; };
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) { const u = (i % n) / n, [x, z, a, b] = ring(u), k = j / rows, f = k * (0.012 + 0.014 * sin(u * per * 21 + seed) + 0.008 * sin(u * per * 9 + seed * 2)), y = top - fall * k * (1 + 0.05 * sin(u * per * 7 + seed)); pos.push(x + a * f, y, z + b * f); uv.push(x + a * k * fall, z + b * k * fall); if (j < rows && i < n) { const q = j * (n + 1) + i; ix.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); } }
    const o = pos.length / 3; for (const [x, z] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { pos.push(x * w / 2, top, z * d / 2); uv.push(x * w / 2, z * d / 2); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, M); m.castShadow = m.receiveShadow = true; return m;
}
export const LONG = 2.44, WIDE = 0.76;
const lathe = (b, r, c, x = 0, y = 0, z = 0, n = 18) => b.add(new THREE.LatheGeometry(r.map(q => new THREE.Vector2(...q)), n), c, x, y, z), RIM = [[0.001, 0.004], [0.068, 0.004], [0.106, 0.016], [0.109, 0.020], [0.070, 0.011], [0.001, 0.010]];
let KEEP = null; /** what's laid nine times: made once */
const things = () => { if (KEEP) return KEEP; const dish = food => { const b = new Bag(); lathe(b, RIM, "#f7f3ea"); if (food) { b.ball(0.026, 0.020, 0.024, "#ecca7c", 0.036, 0.026, 0.018, 7).ball(0.024, 0.019, 0.026, "#e2ba66", 0.046, 0.025, -0.022, 7).ball(0.044, 0.013, 0.024, "#c9824a", -0.026, 0.022, 0.026, 8); for (let i = 0; i < 5; i++) b.ball(0.019, 0.010, 0.014, ["#6fae4c", "#8cc25e", "#d9503f"][i % 3], -0.030 + 0.022 * cos(i * 2.4), 0.022 + 0.004 * (i % 2), -0.030 + 0.018 * sin(i * 2.4), 5); } const g = b.done("x").geometry; return g; };
    const s = new Bag(); lathe(s, [[0.001, 0.0], [0.026, 0.0], [0.046, 0.022], [0.054, 0.042], [0.050, 0.042], [0.042, 0.030]], "#4a83b8", 0, 0, 0, 14); s.cyl(0.047, 0.047, 0.002, "#eebf55", 0, 0.034, 0, 0, 0, 0, 14).ball(0.017, 0.011, 0.017, "#fff0c8", 0.012, 0.037, 0.008, 6); const f = new Bag(); f.rod([0, -0.075, 0], [0, 0.055, 0], 0.0032, "#d5dade", 5).box(0.018, 0.018, 0.003, "#d5dade", 0, 0.062, 0); for (const x of [-1, 0, 1]) f.box(0.0032, 0.034, 0.0028, "#d5dade", x * 0.0072, 0.086, 0);
    return KEEP = { empty: dish(false), full: dish(true), soup: s.done("x").geometry, fork: f.done("x").geometry.scale(1.35, 1.25, 1.35), glass: new THREE.CylinderGeometry(0.032, 0.026, 0.105, 12, 1, true), ring: new THREE.RingGeometry(0.80, 1, 20).rotateX(-PI / 2) }; };
/** (theirs are shared: nobody but us throws them away) */
const plateMesh = () => { const m = new THREE.Mesh(things().full, mat()); m.name = "Plate"; m.castShadow = true; return m; }, forkMesh = () => { const m = new THREE.Mesh(things().fork, mat()); m.name = "Fork"; return m; };
export function table() {
    const K = things(), obj = new THREE.Group(), own = []; obj.name = "GuestTable"; const M = [["#5f86a8", "#f3ead8", 8], ["#d9a13c", null, 1]].map(([a, b, n]) => { const t = cloth(a, b, n), m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: THREE.DoubleSide }); own.push(t, m); return m; });
    // (two tables: one is a finger lower than the other, and nobody minds)
    const a = drape(LONG / 2 + 0.02, WIDE, TOP, 0.20, M[0], 1), c = drape(LONG / 2 + 0.02, WIDE + 0.03, TOP - 0.010, 0.17, M[1], 4); a.position.x = -LONG / 4; c.position.x = LONG / 4; obj.add(a, c); own.push(a.geometry, c.geometry);
    const T = TOP, b = new Bag(); for (const s of [-1, 1]) for (const x of [0.10, LONG / 2 - 0.10]) for (const z of [-1, 1]) b.rod([s * x, T - 0.03, z * 0.31], [s * x, 0, z * 0.33], 0.014, "#8b9299");
    // what's on it: bread, the pot, a salad, pickles. And the bowl, once Bubbe is there with it
    b.box(0.34, 0.018, 0.15, "#8a5a36", -0.16, T + 0.009, 0, 0, 0.12).ball(0.145, 0.055, 0.060, "#b9702f", -0.16, T + 0.062, 0, 12); for (let i = 0; i < 4; i++) b.ball(0.034, 0.018, 0.056, "#cf8a43", -0.25 + i * 0.062, T + 0.100, 0, 7);
    lathe(b, [[0.001, 0.0], [0.09, 0.0], [0.112, 0.010], [0.116, 0.125], [0.110, 0.125], [0.10, 0.02], [0.001, 0.014]], "#a9b0b8", 0.28, T, 0); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.026 * Math.sqrt(i); b.ball(0.024, 0.020, 0.024, i % 3 ? "#fff3cf" : "#ffe39a", 0.28 + r * cos(a), T + 0.130 + 0.012 * (i % 3) - r * 0.12, r * sin(a), 5); } for (const s of [-1, 1]) b.box(0.05, 0.016, 0.03, "#2b2c31", 0.28 + s * 0.135, T + 0.10, 0);
    lathe(b, [[0.001, 0.004], [0.06, 0.004], [0.10, 0.052], [0.094, 0.052], [0.05, 0.016], [0.001, 0.014]], "#efe6d2", 0.68, T, 0); for (let i = 0; i < 11; i++) b.ball(0.031, 0.018, 0.024, ["#6fae4c", "#8cc25e", "#d9503f"][i % 3], 0.68 + 0.050 * cos(i * 2.4), T + 0.054 + 0.012 * (i % 3), 0.050 * sin(i * 2.4), 6); b.cyl(0.034, 0.034, 0.10, "#7fa15a", 0.90, T + 0.05, 0.02, 0, 0, 0, 12).cyl(0.036, 0.036, 0.013, "#d9b23c", 0.90, T + 0.107, 0.02, 0, 0, 0, 12); const food = b.done("Food"); own.push(food.geometry); obj.add(food);
    const w = new Bag(); lathe(w, [[0.001, 0.004], [0.065, 0.004], [0.100, 0.040], [0.126, 0.085], [0.120, 0.085], [0.088, 0.045], [0.001, 0.040]], "#4a83b8"); for (let i = 0; i < 9; i++) w.ball(0.031, 0.029, 0.031, ["#e8c06a", "#ddb158"][i % 2], 0.066 * cos(i * 0.785) * (i < 8), 0.076 + (i === 8) * 0.032, 0.066 * sin(i * 0.785) * (i < 8), 7); const bowl = w.done("Bowl"); own.push(bowl.geometry); bowl.position.set(-0.60, T, 0); obj.add(bowl);
    // nine plates, nine soups, nine glasses
    const gm = new THREE.MeshStandardMaterial({ color: "#e7a94e", roughness: 0.12, transparent: true, opacity: 0.55, side: THREE.DoubleSide }), rm = new THREE.MeshBasicMaterial({ color: "#fff3cf", transparent: true, opacity: 0.55, depthWrite: false }); own.push(gm, rm); const many = (g, m, n = 9) => { const q = new THREE.InstancedMesh(g, m, n); q.frustumCulled = false; q.receiveShadow = true; obj.add(q); own.push(q); return q; }, plates = many(K.full, mat()), soups = many(K.soup, mat()), glasses = many(K.glass, gm), rings = many(K.ring, rm, 18); plates.castShadow = true; rings.visible = false; rings.renderOrder = 3;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new V(1, 1, 1), none = new V(1e-6, 1e-6, 1e-6), at = [], left = [], off = (a, r, f) => { const c = cos(a), s = sin(a); return [r * c + f * s, -r * s + f * c]; };
    const O = { obj, top: TOP, long: LONG, plates, glasses, bowl, at, BOWL: [-0.60, TOP, 0],
        /** where the nine places are, in the table's own metres: [x, z, which way the one who sits there looks (radians)] */
        lay(l) { at.length = 0; for (const [x, z, a] of l) at.push([x, z, a]); left.length = 0; at.forEach((_, i) => O.gone(i, false)); at.forEach(([x, z, a], i) => { const [u, v] = off(a, 0.115, 0.095); soups.setMatrixAt(i, m.makeTranslation(x + u, TOP, z + v)); }); soups.instanceMatrix.needsUpdate = true; return O.shake(0); },
        /** that plate has got up and gone (or it's back) */
        gone(i, on = true) { left[i] = on; const [x, z] = at[i]; plates.setMatrixAt(i, m.compose(new V(x, TOP, z), q.identity(), on ? none : one)); plates.instanceMatrix.needsUpdate = true; return O; },
        /** nothing on them yet */
        served(on = true) { plates.geometry = on ? K.full : K.empty; return O; },
        /** the trucks are coming. k: 0 … 1, or (i) => 0 … 1 for each glass */
        shake(k, t = 0) { at.forEach(([x, z, a], i) => { const n = typeof k === "function" ? k(i) : k, [u, v] = off(a, -0.120, 0.075); glasses.setMatrixAt(i, m.compose(new V(x + u + n * 0.003 * sin(t * 53 + i), TOP + 0.053 + n * 0.004 * Math.abs(sin(t * 47 + i * 1.7)), z + v), q.setFromEuler(e.set(n * 0.07 * sin(t * 61 + i * 2.1), 0, n * 0.07 * sin(t * 57 + i))), one)); }); glasses.instanceMatrix.needsUpdate = true; return O; },
        /** one glass begins, and then the one beside it; rings in the soup. t: since it began, first: which place, k: how much altogether */
        rings(t, first = 0, k = 1) { const f = at[first], on = i => k <= 0 ? 0 : clamp((t - Math.hypot(at[i][0] - f[0], at[i][1] - f[1]) * 0.85) / 0.7) * (0.45 + 0.55 * k); O.shake(on, t); rings.visible = k > 0; if (k > 0) { at.forEach(([x, z, a], i) => { const [u, v] = off(a, 0.115, 0.095), n = on(i); for (const j of [0, 1]) { const g = (t * 1.5 + j * 0.5 + i * 0.13) % 1, r = n > 0.05 ? 0.006 + 0.038 * g : 1e-6; rings.setMatrixAt(i * 2 + j, m.compose(new V(x + u, TOP + 0.0395, z + v), q.identity(), new V(r, 1, r))); } }); rings.instanceMatrix.needsUpdate = true; } return O; },
        dispose() { obj.removeFromParent(); own.forEach(o => o.dispose()); } };
    return O;
}
/** Nine places. wide: the table lies across the picture, five behind it, one at each end, two in front, far out. Upright it goes into the picture, four and four, all turned a little our way, and the ninth at its far end, looking at us. { x, z, ry } in the table's own metres; the ninth is Lulu's */
export function seats(wide) {
    const S = WIDE / 2 + 0.27, L = LONG / 2; if (!wide) { const x = [-0.90, -0.28, 0.35, 0.98], a = [0.58, 0.52, 0.48, 0.50]; return [...x.map((q, i) => ({ x: q, z: S, ry: PI - a[i] })), ...x.map((q, i) => ({ x: q, z: -S, ry: a[i] })), { x: -L - 0.27, z: 0, ry: PI / 2 }]; }
    return [...[-1.12, -0.56, 0, 0.56, 1.12].map(q => ({ x: q, z: -S, ry: 0 })), { x: -L - 0.29, z: 0, ry: PI / 2 }, { x: L + 0.29, z: 0, ry: -PI / 2 }, { x: 0.84, z: S + 0.04, ry: PI + 0.12 }, { x: -0.84, z: S + 0.04, ry: PI - 0.12 }];
}
/** Who sits where so that every face is free, Mrs. Adler's above all: the tall ones far away, or behind somebody's back; and on which chair (Lulu has the low one). [name, chair] for each of seats(wide) */
export const PLACES = wide => (wide ? [["six", 0], ["bubbe", 1], ["adler", OWN], ["marisol", 2], ["ima", 3], ["robe", 8], ["kaminer", 5], ["zaidy", 6], ["lulu", 4]] : [["ima", 3], ["marisol", 2], ["bubbe", 1], ["adler", OWN], ["six", 0], ["robe", 8], ["kaminer", 5], ["zaidy", 6], ["lulu", 4]]);
/** The same, in the order the laugh runs: from the bathrobe's end round to the other */
export const ORDER = wide => (wide ? ["robe", "lulu", "six", "bubbe", "adler", "marisol", "zaidy", "ima", "kaminer"] : ["robe", "six", "lulu", "ima", "marisol", "bubbe", "adler", "zaidy", "kaminer"]);
/** The middle of a place on the table, before a seat: for table().lay */
export const before = s => [s.x + sin(s.ry) * 0.43, s.z + cos(s.ry) * 0.43, s.ry];
