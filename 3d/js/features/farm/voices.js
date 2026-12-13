// features/farm/voices.js — 🐐 the farm's VOICES: a moo, a bray, a baa, a goat's meh, a cluck, the rooster, a peep, a
// quack, the goose, a purr. Synthesised here (cartoon voices: a gliding tone, a wobble, a little breath) and played
// through the game's positional sound (audio.js › spatial: `define` + `play`), so a voice comes from its animal.
import * as A from "../../audio.js";

const TAU = Math.PI * 2;
/** One note: a tone whose pitch follows `f(u)` (u 0 → 1 through it). */
function note(sr, dur, f, { wave = "saw", vib = 0, vibHz = 5, trem = 0, tremHz = 10, breath = 0, attack = 0.02, release = 0.12, vol = 1, soft = 0.3 } = {}) {
    const n = Math.max(1, Math.floor(sr * dur)), out = new Float32Array(n);
    let ph = 0, y = 0;
    for (let i = 0; i < n; i++) {
        const t = i / sr, u = t / dur;
        ph += f(u) * (1 + vib * Math.sin(TAU * vibHz * t)) / sr;
        const p = ph % 1;
        let s = wave === "saw" ? 2 * p - 1 : wave === "square" ? (p < 0.5 ? 1 : -1) : Math.sin(TAU * p);
        s = s * (1 - breath) + (Math.random() * 2 - 1) * breath;
        const env = Math.min(1, t / attack) * Math.min(1, (dur - t) / release) * (1 - trem * (0.5 + 0.5 * Math.sin(TAU * tremHz * t)));
        y += soft * (s * env * vol - y);                 // (a one-pole low-pass: rounder, less of a buzzer)
        out[i] = y;
    }
    return out;
}
const rest = (sr, dur) => new Float32Array(Math.floor(sr * dur));
function join(...parts) { const out = new Float32Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; }
const glide = (a, b, bend = 1) => u => a + (b - a) * Math.pow(u, bend);

const GEN = {
    moo: sr => note(sr, 1.15, u => (u < 0.18 ? 128 + 150 * u : 155 - 52 * ((u - 0.18) / 0.82)), { vib: 0.02, vibHz: 5, soft: 0.12, release: 0.35, vol: 1.6 }),
    bray: sr => join(note(sr, 0.3, glide(520, 880), { breath: 0.12, soft: 0.3 }), note(sr, 0.6, glide(255, 165), { trem: 0.35, tremHz: 9, soft: 0.2, release: 0.25, vol: 1.3 })),
    baa: sr => note(sr, 0.75, glide(430, 370), { trem: 0.75, tremHz: 11, soft: 0.22, release: 0.2, vol: 1.2 }),
    meh: sr => note(sr, 0.5, glide(620, 520), { wave: "square", trem: 0.8, tremHz: 15, soft: 0.2, vol: 0.9 }),
    cluck: sr => join(note(sr, 0.07, glide(500, 760), { soft: 0.4 }), rest(sr, 0.05), note(sr, 0.07, glide(480, 720), { soft: 0.4 }), rest(sr, 0.05), note(sr, 0.14, glide(660, 420), { soft: 0.4 })),
    crow: sr => join(note(sr, 0.15, glide(520, 790), { soft: 0.35 }), note(sr, 0.16, glide(760, 850), { soft: 0.35 }), note(sr, 0.6, glide(860, 460, 1.6), { vib: 0.03, vibHz: 9, soft: 0.35, release: 0.3 })),
    peep: sr => join(note(sr, 0.075, glide(2400, 3050), { wave: "sine", soft: 0.8, vol: 0.9 }), rest(sr, 0.06), note(sr, 0.075, glide(2550, 3150), { wave: "sine", soft: 0.8, vol: 0.9 })),
    quack: sr => join(note(sr, 0.14, glide(520, 350), { breath: 0.18, trem: 0.5, tremHz: 42, soft: 0.3 }), rest(sr, 0.05), note(sr, 0.16, glide(490, 320), { breath: 0.18, trem: 0.5, tremHz: 42, soft: 0.3 })),
    honk: sr => join(note(sr, 0.22, glide(410, 385), { trem: 0.3, tremHz: 48, soft: 0.3, vol: 1.1 }), rest(sr, 0.07), note(sr, 0.26, glide(500, 430), { trem: 0.3, tremHz: 48, soft: 0.3, vol: 1.1 })),
    purr: sr => note(sr, 1.1, () => 62, { trem: 1, tremHz: 24, breath: 0.25, soft: 0.1, attack: 0.15, release: 0.3, vol: 2.2 }),
};
/** How far each carries: [full volume within (m), silent past (m), gain]. */
const REACH = { moo: [7, 60, 0.75], bray: [7, 60, 0.7], baa: [5, 40, 0.6], meh: [5, 40, 0.5], cluck: [3.5, 26, 0.5], crow: [8, 70, 0.6], peep: [2.5, 16, 0.4], quack: [4, 30, 0.5], honk: [6, 45, 0.6], purr: [1.6, 7, 0.9] };
let defined = false;
function define() {
    if (defined || !A.spatial || !A.spatial.define) return;
    defined = true;
    for (const k of Object.keys(GEN)) if (!(A.spatial.has && A.spatial.has("farm_" + k))) A.spatial.define("farm_" + k, { gen: GEN[k], ref: REACH[k][0], max: REACH[k][1], gain: REACH[k][2], prio: 1 });
}
/** An animal's voice, from where it stands (`at`: an Object3D or { x, y, z } in the world). Quiet while a scene is skipped. */
export function voice(kind, at, gain = 1) {
    if (!kind || !GEN[kind] || !at) return false;
    try {
        define();
        if (!A.spatial || !A.spatial.ready || !A.spatial.play) return false;
        A.spatial.play("farm_" + kind, at, { gain });
        return true;
    } catch (e) { return false; }
}
export const voicesDebug = { GEN, REACH, kinds: Object.keys(GEN) };
