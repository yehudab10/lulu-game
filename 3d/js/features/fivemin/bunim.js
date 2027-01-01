// features/fivemin/bunim.js — BUNIM, 84, NUMBER 38 (chapters 4 to 6). Small, careful, kind. People.js hands him out; how he's made: 3d/blender/fivemin/bunim.py.
//   const b = bunim(); as he comes by night: pajamas, the cardigan open, brown shoes, the right one open.   bunim({ suit: true }) or .dress("suit") · .dress("night")
//   by night: .wear({ loose: false, tied: true }) when Lulu has tied it · .button("open" | "right" | "wrong"): the cardigan; wrong: by one button · .ticket(true | false): 38, in his right hand · .letter(true | false): between his hands (pose "letter")
//   in the suit: .hat("head" | "knee" | "hands" | null)
//   .obj stands on the ground, sitting too, 0.13 m behind the front edge of his seat (he sits on the edge). It is 0.54 m high (a bench of 0.50 and his cushion); .seat(0.46): a chair. .rise(secs), .settle(secs): up and down again, .obj goes the 0.28 m along by itself; both are promises.
//   poses, sitting: sit · puff (out of breath) · thatsme (it says 38!) · back (oh. never mind) · pat (sit, sit: the place on his left) · lace (his right foot out, he looks over her head) · letter · hatknee
//          standing: stand · walk · glass (close to a door, his fingers on it, looking out) · window (the same, his hands behind his back) · hair · button · hathands · shoes (he looks at them)
//          the kerb (6.10), .obj in the street, not on the kerb: wipes (his handkerchief over the stone: he faces it, its edge 0.42 in front of him, its top 0.115 high; .hanky(true) first) · kerb (sitting low, his feet in the street; the edge of the kerb is 0.05 behind .obj, as with Lulu's "kerb")
//          .low(secs): down onto it, from standing with his back to it, 0.35 from the edge to .obj's middle · .rise2(secs): up again. Both promises, .obj goes the 0.30 along
//          shoe (standing, his left shoe pushed out: its tip 0.37 in front of him; against a wheel of radius 0.31 that is its hub 0.57 in front of him; the hat in his hands)
//   moods: kind · breath · sorry · itsme · relieved · ashamed · hopes · polite
import * as THREE from "three";
import { Folk } from "./acting.js";
import { models } from "../../models.js";
const sin = Math.sin, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), at = { L: 1, R: -1 }, both = f => ({ L: f("L", 1), R: f("R", -1) });
const OFF = 0.280, LOW = 0.300, B0 = { spine: [0.07, 0, 0], chest: [0.13, 0, 0], neck: [0.03, 0, 0], head: [-0.19, 0, 0], fL: [0.058, 0, 0.022, 0.24, 0], fR: [-0.058, 0, -0.004, -0.24, 0] };
const SIDES = both((s, g) => ({ h: [g * 0.232, 0.758, 0.060], e: [g * 0.6, 0, -1], g: 0.35, free: true })), S0 = { sit: true, hips: [0, -0.066, -0.020], spine: [0.05, 0, 0], chest: [0.12, 0, 0], neck: [0.03, 0, 0], head: [-0.16, 0, 0], fL: [0.062, 0.082, 0.262, 0.10, 0.52], fR: [-0.062, 0.082, 0.248, -0.12, 0.52] };
// (the ticket lives in his right hand; the left one lies on the other knee)
const KNEES = { L: { h: [0.092, 0.698, 0.232], e: [1, -0.2, -0.6], f: [-0.30, -0.20, 0.90], p: [-0.06, -0.97, -0.20], g: 0.28 }, R: { h: [-0.082, 0.728, 0.226], e: [-1, -0.3, -0.5], f: [0.35, -0.05, 0.90], p: [0.75, -0.62, 0.05], g: 0.62, ix: 0.52, th: 0.95 } };
const breathe = (S, t, a, w = 6.4) => { const b = sin(t * w); S.chest[0] -= 0.050 * b * a; S.head[0] += 0.036 * b * a; for (const s of "LR") S[s].h[1] += 0.005 * b * a; };
const BUNIM = {
    name: "Bunim", still: "stand", seat: "sit", mood: "kind", eager: 0.95, step: { stride: 0.36, lift: 0.026, bob: 0.007, sway: 0.014, roll: 0.030, wide: 0.052, out: 0.20, long: 0.45 }, 
    moods: {
        kind: { smile: 0.42, squint: 0.22, sad: 0.22, browL: 0.20, browR: 0.20, head: [0, 0, 0.05] }, polite: { smile: 0.35, press: 0.25, sad: 0.15, browL: 0.35, browR: 0.35, head: [0.03, 0, 0.02] },
        // (sad, gently: about somebody else)
        sorry: { sad: 0.80, smile: 0.12, heavy: 0.20, browL: 0.25, browR: 0.25, head: [0.05, 0, 0.09] },
        breath: { open: 0.38, sad: 0.35, wide: 0.20, browL: 0.35, browR: 0.35, head: [-0.02, 0, 0] }, itsme: { wide: 0.85, open: 0.45, smile: 0.55, browL: 0.95, browR: 0.95, head: [-0.08, 0, 0] },
        // (never mind: the shoulders come down, he's nearly glad)
        relieved: { smile: 0.55, heavy: 0.36, sad: 0.42, browL: 0.10, browR: 0.10, head: [0.03, 0, 0.07] },
        // he knows what he did, and looks at the floor in front of him (LOW)
        ashamed: { sad: 0.92, heavy: 0.16, press: 0.40, frown: 0.26, head: [0.16, 0.05, 0.05] },
        // it could still come. One mustn't look at it too hard
        hopes: { sad: 0.72, wide: 0.34, browL: 0.72, browR: 0.58, smile: 0.30, open: 0.05, head: [-0.05, 0, 0.07] },
    },
    poses: {
        stand: { ...B0, ...SIDES }, walk: { ...B0, spine: [0.09, 0, 0], ...SIDES },
        sit: { ...S0, ...KNEES },
        puff: { ...S0, spine: [0.10, 0, 0], chest: [0.16, 0, 0], head: [-0.24, 0, 0], ...KNEES, L: { h: [0.030, 0.985, 0.145], e: [1, -0.8, 0], f: [-0.93, 0.25, 0.02], p: [-0.05, 0, -1], g: 0.06, th: 0.15 }, live(S, t) { breathe(S, t, 0.45 + 0.55 * Math.exp(-t * 0.12), 7.2); } },
        // up before he knows it, the ticket in the air
        thatsme: { hips: [0, -0.050, 0.120], turn: [0.10, 0, 0], spine: [0.05, 0, 0], chest: [-0.01, 0.06, 0], neck: [-0.02, 0, 0], head: [-0.20, -0.04, 0], fL: [0.070, 0, 0.215, 0.14, 0], fR: [-0.070, 0, 0.170, -0.16, 0], L: { h: [0.240, 0.790, 0.080], e: [0.8, 0.2, -1], f: [0.30, -0.35, 0.88], p: [-0.10, -0.90, -0.30], g: 0.12 }, R: { h: [-0.292, 1.350, 0.225], e: [-0.9, -0.8, 0.1], f: [-0.10, 0.97, 0.20], p: [0.30, -0.18, 0.93], g: 0.70, ix: 0.10, th: 0.85 }, live(S, t) { S.R.h[0] += 0.018 * sin(t * 12) * Math.exp(-t * 0.7); } },
        back: { ...S0, hips: [0, -0.066, -0.045], spine: [-0.02, 0, 0], chest: [0.07, 0, 0], head: [-0.06, 0, 0.02], ...KNEES, live(S, t) { const k = Math.exp(-t * 0.8); S.chest[0] += 0.07 * k * sin(Math.min(t, 1.2) * 2.6); } },
        pat: { ...S0, spine: [0.05, 0.10, -0.07], chest: [0.10, 0.12, -0.07], head: [-0.10, 0.22, 0.04], ...KNEES, L: { h: [0.330, 0.625, 0.110], e: [0.8, 0.4, -1], f: [0.45, -0.12, 0.86], p: [0, -1, -0.12], g: 0.10 }, live(S, t) { const q = t < 1.3 ? Math.max(0, sin(t * 9.6)) : 0; S.L.h[1] += 0.045 * q; } },
        lace: { ...S0, hips: [0, -0.066, 0.010], spine: [-0.09, 0, 0], chest: [0.05, 0, 0], head: [-0.10, 0, 0], fR: [-0.072, 0.050, 0.440, -0.08, -0.16], ...KNEES, R: { ...KNEES.R, h: [-0.100, 0.730, 0.170] }, L: { h: [0.120, 0.660, 0.140], e: [1, -0.1, -0.7], f: [0.10, -0.30, 0.94], p: [-0.10, -0.94, -0.30], g: 0.22 } },
        // soft like cloth; he knows it by heart, so he looks over it
        letter: { ...S0, chest: [0.09, 0, 0], head: [-0.12, 0, 0.03], L: { h: [0.092, 0.850, 0.262], e: [1, -0.9, -0.3], f: [-0.45, 0.45, 0.72], p: [-0.60, 0.42, -0.62], g: 0.50, ix: 0.40, th: 0.80 }, R: { h: [-0.092, 0.850, 0.262], e: [-1, -0.9, -0.3], f: [0.45, 0.45, 0.72], p: [0.60, 0.42, -0.62], g: 0.50, ix: 0.40, th: 0.80 }, live(S, t) { S.L.h[1] += 0.004 * sin(t * 2.3); S.R.h[1] += 0.004 * sin(t * 2.3 + 0.7); } },
        lean: { ...S0, hips: [0, -0.075, 0.060], fL: [0.062, 0, 0.270, 0.10, 0], fR: [-0.062, 0, 0.262, -0.12, 0], spine: [0.24, 0, 0], chest: [0.20, 0, 0], head: [-0.36, 0, 0], ...both((s, g) => ({ h: [g * 0.120, 0.690, 0.235], e: [g, 0.4, -0.7], f: [-0.10 * g, -0.45, 0.88], p: [0, -0.9, -0.45], g: 0.22 })) },
        up: { ...B0, stiff: true, hips: [0, -0.012, OFF - 0.012], fL: [0.058, 0, OFF + 0.012, 0.20, 0], fR: [-0.058, 0, OFF - 0.004, -0.20, 0], ...both((s, g) => ({ ...SIDES[s], h: [g * 0.232, 0.758, 0.060 + OFF], free: false })) },
        // the glass door: out there, a pink car, a small head in it
        glass: { ...B0, hips: [0, -0.004, 0.020], spine: [0.12, 0, 0], chest: [0.14, 0, 0], head: [-0.22, 0, 0], R: SIDES.R, L: { h: [0.190, 1.060, 0.300], e: [1, -0.9, 0], f: [-0.05, 0.96, 0.25], p: [0, -0.22, 0.97], g: 0.05, th: 0.1 }, live(S, t) { S.L.h[2] += 0.004 * sin(t * 1.4); } },
        window: { ...B0, chest: [0.09, 0, 0], head: [-0.17, 0, 0], ...both((s, g) => ({ h: [g * 0.060, s === "L" ? 0.735 : 0.765, s === "L" ? -0.225 : -0.200], e: [g, -0.2, -0.55], f: [-0.80 * g, -0.45, -0.10], p: [0, 0.10, g > 0 ? -0.98 : -0.98], g: 0.35, th: 0.3 })) },
        hair: { ...B0, chest: [0.09, 0, 0], head: [-0.10, -0.06, -0.05], R: SIDES.R, L: { in: "head", h: [0.190, 1.500, 0.135], e: [1, -0.6, 0.1], f: [-0.62, 0.62, -0.45], p: [-0.55, -0.70, -0.45], g: 0.12, th: 0.2 }, live(S, t) { const q = t % 1.1 / 1.1, k = ease(q / 0.6) * (1 - ease((q - 0.72) / 0.28)); S.L.h[0] += 0.012 * k; S.L.h[1] -= 0.020 * k; S.L.h[2] -= 0.120 * k; } },
        button: { ...B0, chest: [0.17, 0, 0], head: [0.16, 0, 0], ...both((s, g) => ({ h: [g * 0.062, 0.872, 0.222], e: [g, -0.5, -0.2], f: [-0.78 * g, 0.22, 0.32], p: [-0.35 * g, 0, -0.95], g: 0.45, ix: 0.55, th: 0.7 })), live(S, t) { const d = -0.090 * Math.min(2, Math.floor(t / 0.65)); for (const s of "LR") S[s].h[1] += d; S.R.h[1] += 0.008 * sin(t * 13); S.R.h[2] += 0.006 * sin(t * 13 + 1); S.head[0] -= d * 0.4; } },
        hatknee: { ...S0, ...both((s, g) => ({ h: [g * 0.155, 0.700, 0.240], e: [g, -0.3, -0.6], f: [-0.25 * g, -0.25, 0.92], p: [-0.30 * g, -0.92, -0.15], g: 0.22, th: 0.3 })) },
        hathands: { ...B0, ...both((s, g) => ({ h: [g * 0.222, 0.840, 0.190], e: [g, -0.3, -0.8], f: [-0.20 * g, -0.10, 0.95], p: [-0.95 * g, 0.10, -0.20], g: 0.55, ix: 0.50, th: 0.8 })), live(S, t) { const a = 0.010 * sin(t * 1.1); S.L.h[1] += a; S.R.h[1] -= a; } },
        shoes: null, shoe: null,
        // (on one knee: from any bow his hand would end 0.30 above the stone)
        wipes: { ...B0, stiff: true, knee: [0, 0.5, 1], hips: [0, -0.360, 0.050], spine: [1.05, 0, 0], chest: [0.70, 0.45, -0.36], neck: [-0.10, 0, 0], head: [-0.62, -0.20, 0.10], fL: [0.095, 0, 0.300, 0.14, 0], fR: [-0.080, 0.075, -0.285, -0.05, 1.05], L: { h: [0.115, 0.455, 0.330], e: [1, 0.3, -0.5], f: [-0.35, -0.20, 0.90], p: [-0.10, -0.95, -0.20], g: 0.26 }, R: { h: [-0.060, 0.130, 0.470], e: [-1, 0.2, -0.4], f: [0.22, -0.30, 0.92], p: [0.05, -0.97, -0.20], g: 0.20, th: 0.3 },
            // (there and back, there and back; a corner once more; and he looks whether it's good)
            live(S, t) { const q = t % 4.2, on = 1 - ease((q - 2.7) / 0.4) * (1 - ease((q - 3.7) / 0.5)), a = sin(q * 5.2) * on; S.R.h[0] += 0.095 * a; S.R.h[2] += 0.018 * sin(q * 10.4 + 1) * on; S.R.h[1] += 0.050 * (1 - on); S.R.f[0] += 0.25 * a; S.chest[2] += 0.035 * a; S.chest[1] += 0.05 * a; S.head[0] += 0.06 * (1 - on); } },
        // going down: one hand looks for the stone behind him (kup: on his feet, seen from where he'll sit)
        kup: { ...B0, stiff: true, hips: [0, 0, LOW], fL: [0.062, 0, LOW + 0.022, 0.18, 0], fR: [-0.062, 0, LOW - 0.004, -0.18, 0], ...both((s, g) => ({ ...SIDES[s], h: [g * 0.232, 0.758, 0.060 + LOW], free: false })) },
        low1: { stiff: true, hips: [0, -0.255, 0.110], spine: [0.36, 0, 0], chest: [0.28, 0, 0], neck: [0.03, 0, 0], head: [-0.34, 0, 0], fL: [0.070, 0, LOW + 0.030, 0.14, 0], fR: [-0.070, 0, LOW + 0.004, -0.16, 0], L: { h: [0.112, 0.505, 0.330], e: [1, 0.2, -0.6], f: [-0.20, -0.45, 0.86], p: [-0.10, -0.86, -0.48], g: 0.24 }, R: { h: [-0.262, 0.440, 0.060], e: [-0.8, 0.3, -1], f: [-0.10, -0.93, -0.34], p: [0.20, 0.30, -0.92], g: 0.15 } },
        kerb: { sit: true, stiff: true, knee: [0, 1, 0.5], hips: [0, -0.548, -0.050], spine: [0.16, 0, 0], chest: [0.20, 0, 0], neck: [0.03, 0, 0], head: [-0.28, 0, 0], fL: [0.075, 0, 0.350, 0.12, 0], fR: [-0.075, 0, 0.320, -0.14, 0], L: { h: [0.080, 0.455, 0.250], e: [1, -0.2, -0.5], f: [-0.62, -0.30, 0.72], p: [-0.15, -0.92, -0.35], g: 0.30 }, R: { h: [-0.080, 0.455, 0.226], e: [-1, -0.2, -0.5], f: [0.62, -0.30, 0.72], p: [0.15, -0.92, -0.35], g: 0.30 }, live(S, t) { const a = sin(t * 1.3); S.chest[0] += 0.012 * a; S.head[0] -= 0.010 * a; } },
    },
    acts: { hair: { pose: "hair", face: "hopes", secs: 2.2, in: 0.4 }, pat: { pose: "pat", face: "kind", secs: 1.8, in: 0.35 } },
};
BUNIM.poses.shoe = { ...BUNIM.poses.hathands, stiff: true, hips: [-0.022, -0.008, -0.020], turn: [0, -0.05, -0.02], chest: [0.12, 0, 0], neck: [0.05, 0, 0], head: [0.06, 0.08, 0.02], fL: [0.075, 0.022, 0.235, 0.10, -0.24], fR: [-0.062, 0, -0.020, -0.34, 0] };
BUNIM.poses.shoes = { ...BUNIM.poses.hathands, chest: [0.16, 0, 0], neck: [0.10, 0, 0], head: [0.24, 0, 0.03] };

// ───────────── what he carries ─────────────
const paper = (w, h, draw, n = 128) => { const c = document.createElement("canvas"); c.width = n; c.height = Math.round(n * h / w); draw(c.getContext("2d"), c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.10 }); };
/** His own cushion, dark green, sat flat in the middle: 0.42 × 0.38, 0.05 high; its origin is the middle of its underside. */
let CUSH = null;
export function cushion() {
    if (!CUSH) { const g = new THREE.SphereGeometry(1, 20, 10), P = g.attributes.position, sq = v => Math.sign(v) * Math.abs(v) ** 0.45; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x), k = r ** 0.7, X = sq(Math.cos(a)) * k, Z = sq(sin(a)) * k; P.setXYZ(i, X * 0.21, 0.027 + sq(y) * 0.024 * (1 - 0.35 * Math.max(0, y) * Math.exp(-3 * (X * X + Z * Z))) * (1 + 0.12 * Math.abs(X * Z)), Z * 0.19); } g.computeVertexNormals(); CUSH = [g, new THREE.MeshStandardMaterial({ color: "#2f5a43", roughness: 0.95 })]; }
    const m = new THREE.Mesh(...CUSH); m.name = "Cushion"; m.castShadow = m.receiveShadow = true; return m;
}
let LET = null; const TN = {};
/** A number on paper: 38 is his. */
export function ticket(n = 38) { const T38 = TN[n] ||= paper(0.052, 0.082, (x, w, h) => { x.fillStyle = "#f6e9cf"; x.fillRect(0, 0, w, h); x.strokeStyle = "#b23a34"; x.lineWidth = 5; x.strokeRect(9, 9, w - 18, h - 18); x.fillStyle = "#b23a34"; x.font = "bold 74px Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(n), w / 2, h * 0.54); x.strokeStyle = "rgba(90,70,40,.35)"; x.lineWidth = 2; x.beginPath(); x.moveTo(0, h * 0.34); x.lineTo(w, h * 0.30); x.stroke(); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.052, 0.082), T38); m.name = "Ticket" + n; m.castShadow = true; return m; }
function letter() {
    LET ||= paper(0.165, 0.205, (x, w, h) => { x.fillStyle = "#efe3c4"; x.fillRect(0, 0, w, h); x.strokeStyle = "rgba(52,64,110,.75)"; x.lineWidth = 2; for (let i = 0; i < 11; i++) { const y = h * (0.12 + i * 0.072), e = w * (i === 10 ? 0.5 : 0.80 + 0.10 * sin(i * 2.3)); x.beginPath(); for (let q = w * (i ? 0.09 : 0.40); q < e; q += 3) x.lineTo(q, y + 3.4 * sin(q * 0.55 + i * 1.7) * sin(q * 0.13 + i)); x.stroke(); } x.strokeStyle = "rgba(120,96,56,.55)"; x.lineWidth = 3; for (const y of [0.335, 0.665]) { x.beginPath(); x.moveTo(0, h * y); x.lineTo(w, h * y); x.stroke(); } x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); }, 256);
    // (folded so often that it hangs)
    const g = new THREE.PlaneGeometry(0.165, 0.205, 8, 6), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) / 0.0825, y = P.getY(i) / 0.1025; P.setZ(i, 0.010 * (1 - x * x) * (y > 0 ? 0.6 : 1) + 0.006 * Math.abs(sin(y * 4.7)) - 0.010 * Math.max(0, y) ** 2); P.setY(i, P.getY(i) - 0.012 * (1 - x * x) * Math.max(0, y)); } g.computeVertexNormals(); const m = new THREE.Mesh(g, LET); m.name = "Letter"; m.castShadow = true; return m;
}
let HANK = null;
function hanky() {
    if (!HANK) {
        const m = new THREE.MeshStandardMaterial({ color: "#9dbbe0", roughness: 1, side: THREE.DoubleSide }), f = new THREE.PlaneGeometry(0.175, 0.150, 12, 10), P = f.attributes.position; f.rotateX(-PI / 2); for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z) / 0.10; P.setY(i, 0.004 + 0.022 * Math.exp(-r * r * 3) + 0.007 * Math.max(0, sin(x * 70 + z * 40)) * clamp(r) + 0.005 * Math.max(0, sin(z * 95 - x * 30))); P.setX(i, x * (1 + 0.10 * sin(z * 60))); } f.computeVertexNormals();
        // (out of his fist, hanging: one soft bunch: no tails, no fringe)
        const h = new THREE.CylinderGeometry(0.012, 0.040, 0.150, 20, 6, true), H = h.attributes.position; for (let i = 0; i < H.count; i++) { const x = H.getX(i), y = H.getY(i), z = H.getZ(i), a = Math.atan2(z, x), d = (0.075 - y) / 0.150, k = 1 + 0.16 * d * sin(a * 3 + 0.6); H.setXYZ(i, x * k, y - 0.050 - 0.010 * d * sin(a + 1), z * k * 0.62); } h.computeVertexNormals(); for (const g of [f, h]) g.userData.kept = true; HANK = [f, h, m];
    }
    const g = new THREE.Group(); g.name = "Handkerchief"; for (const q of [0, 1]) { const o = new THREE.Mesh(HANK[q], HANK[2]); o.castShadow = o.receiveShadow = true; g.add(o); } return g;
}
const BOTH = new Set(["button", "letter", "hatknee", "hathands", "shoes", "window"]);
class Old extends Folk {
    /** how high the seat is, in metres: a bench with his cushion on it 0.54 (his feet don't quite reach the floor), a chair 0.46, a kerb no */
    seat(h = 0.54) { this.sh = h - 0.54; return this; }
    bend(S) { const low = this.face_.name === "ashamed" ? -0.26 : 0; this.gaze = (this.gaze || 0) + (low - (this.gaze || 0)) * 0.12; const d = this.sh; if (!d || !this.sitting) return; S.hips[1] += d; for (const s of "LR") { S[s].h[1] += d; const f = S["f" + s], k = clamp(1 + d / 0.08); if (f[1] > 0.02) { f[1] *= k; f[4] *= k; f[2] += 0.04 * (1 - k); } } }
    dress(what) { const n = what !== "suit"; this.suited = !n; this.wear({ pajamas: n, legdown: n, legup: false, knit: n, open: n, right: false, shut: false, brown: n, loose: n, tied: false, suit: !n, hat: false, kippah: true }); if (!n) { this.ticket(false); this.letter(false); } else if (this.cap) this.hat(null); return this; }
    /** the cardigan: "open" · "right" · "wrong" (one button) */
    button(how = "wrong") { return this.wear({ open: how === "open", right: how === "right", shut: how === "wrong" }); }
    ticket(on = true) { if (this.t38) this.t38.visible = !!on; this.has38 = !!on; if (!this.t38 && on) { const m = this.t38 = ticket(); m.position.set(-0.004, -0.060, 0.030); this.B.ixR2.add(m); this.hold38(); } return this; }
    /** upright between his thumb and his first finger, its number the way he looks: his own hand's axes, whatever the bone's are */
    hold38() { this.t38.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-0.643, -0.766, 0), new THREE.Vector3(0.766, -0.643, 0))); }
    letter(on = true) { if (on && !this.page) { this.page = letter(); this.obj.add(this.page); } if (this.page) { this.page.visible = !!on; this.after(0, {}); } return this; }
    hat(where) {
        if (!this.cap) { const m = this.loose("hat"), c = this.info.headc; m.position.set(0, -(c[1] + 0.056), -(c[2] - 0.004)); const g = this.cap = new THREE.Group(); g.name = "BunimsHat"; g.add(m); }
        const g = this.cap; this.wear({ hat: where === "head", kippah: where !== "head" }); this.capAt = where; g.removeFromParent(); if (where === "knee") { this.B.shinR.add(g); g.position.set(0.060, 0.088, -0.020); g.rotation.set(-0.04, 0, 0.05); } else if (where === "hands") { this.obj.add(g); this.after(0, {}); } return this;
    }
    /** 0 … 1, a promise for each: from the bench to his feet, and down again (as Mirel does it) */
    async rise(secs = 1.6) { this.pose("lean", secs * 0.42); await this.wait(secs * 0.45); this.pose("up", secs * 0.50); await this.wait(secs * 0.52); this.shift(OFF); return this; }
    async settle(secs = 1.6, into = "sit") { this.shift(-OFF); this.pose("lean", secs * 0.55); await this.wait(secs * 0.56); this.pose(into, secs * 0.42); await this.wait(secs * 0.44); return this; }
    /** the kerb: down onto it and up from it, slowly, and nobody helps (nobody has to) */
    async low(secs = 2.2) { this.shift(-LOW, "kup"); this.pose("low1", secs * 0.52); await this.wait(secs * 0.53); this.pose("kerb", secs * 0.45); await this.wait(secs * 0.47); return this; }
    async rise2(secs = 2.2) { this.pose("low1", secs * 0.46); await this.wait(secs * 0.47); this.pose("kup", secs * 0.50); await this.wait(secs * 0.52); this.shift(LOW, "stand"); return this; }
    /** his handkerchief: big, soft, pale blue, folded once. In his right hand */
    hanky(on = true) { if (on && !this.cloth) { this.cloth = hanky(); this.obj.add(this.cloth); } if (this.cloth) { this.cloth.visible = !!on; this.after(0, {}); } return this; }
    wait(s) { return new Promise(r => { this.due = [s, r]; }); }
    shift(d, into = d > 0 ? "stand" : "up") { const o = this.obj; o.position.x += sin(o.rotation.y) * d * o.scale.z; o.position.z += Math.cos(o.rotation.y) * d * o.scale.z; this.pose(into, 0); this.update(0, {}); }
    update(dt, o) { super.update(dt, o); const a = this.due; if (a && (a[0] -= dt) <= 0) { this.due = null; a[1](); } this.after(dt, o || {}); }
    after() {
        if (this.t38) this.t38.visible = this.has38 && !BOTH.has(this.cur.name);          // (both hands busy: it's in his pocket)
        const p = this.page && this.page.visible && this.page, h = this.capAt === "hands" && this.cap, k = this.cloth && this.cloth.visible && this.cloth; if (!p && !h && !k) return; const W = this.world(), a = W.propL.p, b = W.propR.p;
        if (p) { p.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 - 0.028, (a.z + b.z) / 2 + 0.012); p.rotation.set(-0.62, PI, 0); }
        if (k) { const flat = this.cur.name === "wipes" && this.u > 0.6; k.children[0].visible = flat; k.children[1].visible = !flat; k.position.copy(b); if (flat) { k.position.y = Math.max(0.119, b.y - 0.030); k.rotation.set(0, 0.35 + 0.8 * b.x, 0); } else { k.position.y -= 0.012; k.rotation.set(0, 0.4, 0); } }
        if (h) { h.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2 + 0.010); h.rotation.set(1.05, 0, Math.atan2(a.y - b.y, a.x - b.x)); }
    }
}
export function bunim(o = {}) { const b = new Old(models.fiveBunim, BUNIM); b.dress(o.suit ? "suit" : "night"); if (o.suit) { b.hat("knee"); } else b.ticket(true); b.update(0, {}); return b; }
