// features/fivemin/voice.js — THE LINES, SPOKEN. One recording a line (3d/assets/fivemin/voice/<key>.mp3), made by docs/story/sound/make/five-voice.py out of lines.js; which there are, how long they
// are and which words they say is voices.js, written by the same script. A recording is only played while its line still says what it said when it was made: change a line and it's silent until it's made again.
// The strip (talk.js) stays, for everybody. Whatever is missing here (a file, the sound, the net) leaves the line as it is without a voice: nothing waits for it.
import { ctx, hook, addMenuItem } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { synth } from "../interiors/fx.js";
import { mark, keyOf, keysOf, soon, PLACE } from "./spoken.js";
import { S } from "./state.js";
import { VOICES } from "./voices.js";
import { far } from "../../core/far.js";
const BASE = new URL("../../../assets/fivemin/voice/", import.meta.url).href, UP = 1 / 0.55;      // (interiors/fx.js turns everything down to .55; a line comes out at −18 LUFS, as sound.js expects it)
/** Another season's list and folder (athome/voices.js) */
const AT = new Map(); export function more(list, base) { for (const k in list) { VOICES[k] = list[k]; AT.set(k, base); } }
/** where it comes out; a test puts its own in */
export const io = { get: synth, fetch: k => fetch(far(`${AT.get(k) || BASE}${k}.mp3`)).then(r => (r.ok ? r.arrayBuffer() : null), () => null), log: null };

const fits = (key, text) => !!VOICES[key] && VOICES[key][0] === mark(text);
// ── which of them now: the scene she's in and the two after it (and where it may jump to) ──
const bufs = new Map(); let want = new Set();
function env(b) { const d = b.getChannelData(0), n = Math.round(b.sampleRate / 25), o = new Float32Array(Math.ceil(d.length / n)); for (let i = 0; i < o.length; i++) { let s = 0, m = Math.min(d.length, (i + 1) * n); for (let j = i * n; j < m; j++) s += d[j] * d[j]; o[i] = Math.sqrt(s / Math.max(1, m - i * n)); } const top = [...o].sort((x, y) => x - y)[Math.floor(o.length * 0.9)] || 1; return o.map(v => Math.min(1, v / top)); }
/** Fetch what's said in this scene and the next ones, let go of the rest. Nobody waits for it. */
export const scene = (beats, i) => lines(soon(beats, i).flatMap(keysOf));
/** The same for a list of lines (season 2) */
export function lines(keys) {
    want = new Set(keys.filter(k => VOICES[k])); for (const k of [...bufs.keys()]) if (!want.has(k)) bufs.delete(k);
    const C = window.OfflineAudioContext; if (!C || S.voices === false) return Promise.resolve();
    return Promise.all([...want].map(async k => { if (bufs.has(k)) return; bufs.set(k, null); try { const ab = await io.fetch(k), b = ab && await new C(1, 1, 24000).decodeAudioData(ab); if (b && want.has(k)) bufs.set(k, { b, env: env(b) }); else if (!bufs.get(k)) bufs.delete(k); } catch (e) { bufs.delete(k); } }));
}
export const mem = () => [...bufs.values()].reduce((s, q) => s + (q ? q.b.length * 4 : 0), 0);
export const has = k => !!bufs.get(k);

// ── saying it ──
let cur = null;      // cur: { q, at: seconds into it, t0: when (audio clock) it began, h: what's sounding, null while it's paused or muted }
function off(h, s = 0.05) { try { h.g.gain.setTargetAtTime(0, h.ac.currentTime, s / 3); h.s.stop(h.ac.currentTime + s * 2); } catch (e) { /* over already */ } }
function on_() {
    const c = cur, o = io.get(); if (!c || !o || c.at >= c.q.b.duration - 0.03) return; const s = o.ac.createBufferSource(), g = o.ac.createGain(); s.buffer = c.q.b; g.gain.value = UP; const P = PLACE[c.key]; let to = g; if (P) { const f = o.ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = P.hz; f.Q.value = 0.5; g.gain.value *= P.vol; to = g.connect(f); } s.connect(g); to.connect(o.out); s.start(o.ac.currentTime, c.at);
    c.h = { s, g, ac: o.ac }; c.t0 = o.ac.currentTime - c.at; const h = c.h; s.onended = () => { g.disconnect(); to.disconnect(); if (cur === c && c.h === h) { c.h = null; c.at = c.q.b.duration; } };
}
/** Will somebody say it aloud? */
export const will = (id, n, text) => { const key = keyOf(id, n); return !!bufs.get(key) && S.voices !== false && fits(key, text) && !!io.get(); };
/** This line begins (talk.js). → how many seconds it is, 0 = nobody says it aloud */
export function say(id, n, text) {
    stop(); const key = keyOf(id, n), q = bufs.get(key); if (!q || S.voices === false || !fits(key, text) || !io.get()) return 0;
    cur = { q, at: 0, t0: 0, h: null, key }; on_(); if (!cur.h) { cur = null; return 0; } if (io.log) io.log.push(key); return q.b.duration;
}
export function stop() { if (cur && cur.h) off(cur.h); cur = null; }
/** How far open a mouth is just now, 0 to 1; null = this line has no voice (then the mouth makes up its own) */
export function level() { const c = cur; if (!c) return null; if (!c.h) return 0; const t = c.h.ac.currentTime - c.t0; return c.q.env[Math.floor(t * 25)] || 0; }
/** What's being said (its key), and whether one hears it just now */
export const now = () => (cur ? cur.key : null), sounding = () => !!(cur && cur.h && cur.h.ac.state === "running");
// (the pause menu, the game's sound switch, and this one: the voice holds its breath and goes on where it was)
hook("tick", () => {
    const c = cur; if (!c) return; const go = !ctx.paused && S.voices !== false && !!io.get();
    if (!go && c.h) { c.at = Math.max(0, c.h.ac.currentTime - c.t0); const h = c.h; c.h = null; off(h); } else if (go && !c.h && c.at < c.q.b.duration - 0.03) on_();
});
addMenuItem("settings", { id: "voices", order: 1, label: () => `🗣️ Voices <b class="set-sw${S.voices === false ? "" : " on"}">${S.voices === false ? "OFF" : "ON"}</b>`, action: () => { S.voices = S.voices === false; saveSoon(); const r = ctx.five && ctx.five.run; if (S.voices && r && r.beat) scene(r.ch.beats, r.ch.beats.indexOf(r.beat)); } });
