// features/yeshiva/hum.js — 🔊 the hum of a hundred arguments (no words — nothing anyone could make out, nothing said):
// band-passed noise in four "voice" bands whose loudness wanders like a crowd's, plus a murmur of short wordless
// syllables (a saw through a formant filter, too low and too short to be speech). Synthesised — no sound file.
// level(k) eases the whole room toward k: the reaction to Lulu HUSHES it (≈ 0.12), the mashgiach settling it brings it
// back (1). Off when the game's sound is off; stops when she leaves.
import { save3d } from "../../core/save.js";
import { ctx as game } from "../../core/ctx.js";
import { audio as coreAudio } from "../../audio.js";

const H = { ac: null, out: null, nodes: [], bands: [], want: 1, k: 1, t: 0, on: false, sylT: 0, vol: 0.05 };

function actx() {
    if (save3d.sound === false || game.skipping || !coreAudio.ready) return null;
    if (!H.ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try { H.ac = new AC(); } catch (e) { return null; }
    }
    if (H.ac.state === "suspended") H.ac.resume().catch(() => { });
    return H.ac;
}

/** Start the room's hum (idempotent). `vol` = its loudness at full (a quiet bed under the music). */
export function start(vol = 0.05) {
    const a = actx();
    if (!a || H.on) return !!H.on;
    H.on = true; H.vol = vol; H.k = H.want = 1;
    H.out = a.createGain(); H.out.gain.value = 0; H.out.connect(a.destination);
    H.out.gain.linearRampToValueAtTime(vol, a.currentTime + 1.2);
    const len = a.sampleRate * 3, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    let b = 0;
    for (let i = 0; i < len; i++) { b = (b + (Math.random() * 2 - 1) * 0.06) * 0.985; d[i] = b * 3; }      // (brown-ish: no hiss)
    for (const [f, q] of [[220, 2.2], [420, 2.6], [760, 3.0], [1250, 3.4]]) {
        const s = a.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = Math.random() * 2;
        const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = q;
        const g = a.createGain(); g.gain.value = 0.5;
        s.connect(bp).connect(g).connect(H.out);
        s.start(0, Math.random() * 2);
        H.nodes.push(s); H.bands.push(g);
    }
    return true;
}
export function stop() {
    if (!H.on) return;
    H.on = false;
    const a = H.ac, o = H.out, ns = H.nodes.splice(0);
    H.bands.length = 0; H.out = null;
    try { o.gain.cancelScheduledValues(a.currentTime); o.gain.setValueAtTime(o.gain.value, a.currentTime); o.gain.linearRampToValueAtTime(0, a.currentTime + 0.6); } catch (e) { /* closed */ }
    setTimeout(() => { for (const n of ns) { try { n.stop(); } catch (e) { /* done */ } } try { o.disconnect(); } catch (e) { /* done */ } }, 800);
}
/** The room's loudness, 0…1 (eased). */
export function level(k) { H.want = Math.max(0, Math.min(1, k)); }
export const now = () => H.k;

/** Per frame: the crowd's loudness wanders, the hush / the return eases, and now and then a wordless syllable. */
export function tick(dt) {
    H.t += dt;
    H.k += (H.want - H.k) * Math.min(1, dt * (H.want < H.k ? 2.4 : 0.7));       // (a hush is quick, the hum comes back slowly)
    if (!H.on || !H.ac) return;
    const a = H.ac, T = a.currentTime;
    try { H.out.gain.setTargetAtTime(H.vol * (0.08 + 0.92 * H.k), T, 0.15); } catch (e) { return; }
    H.bandT = (H.bandT || 0) - dt;
    if (H.bandT <= 0) { H.bandT = 0.35; for (const g of H.bands) g.gain.setTargetAtTime(0.25 + Math.random() * 0.7, T, 0.25); }
    // the murmur: a short wordless "syllable" somewhere in the room (fewer as it hushes)
    H.sylT -= dt * (0.2 + H.k);
    if (H.sylT <= 0) {
        H.sylT = 0.08 + Math.random() * 0.22;
        const o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain();
        o.type = "sawtooth"; o.frequency.value = 95 + Math.random() * 90;
        o.frequency.linearRampToValueAtTime(o.frequency.value * (0.85 + Math.random() * 0.3), T + 0.18);
        f.type = "bandpass"; f.frequency.value = 500 + Math.random() * 700; f.Q.value = 4;
        const v = 0.05 + Math.random() * 0.08, d = 0.07 + Math.random() * 0.14;
        g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, T + d);
        o.connect(f).connect(g).connect(H.out);
        o.start(T); o.stop(T + d + 0.05);
    }
}
export const humDebug = H;
