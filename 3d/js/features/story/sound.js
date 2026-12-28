// features/story/sound.js — what is heard: one bed under a scene (made in code, or a file of the chapter), and single sounds (a knock, a door, steps). A chapter's bed:
// { kind: "wind" | "room" | "fire" | "murmur" | "rain", vol } or { file: "x.mp3", vol }. No sound is ever the only way something is said.
const own = new Set(); let AL = {}; let LINES = null, said = null, talks = true, turnV = 0, turnS = 0, still = false, AC = null, master = null, on = true, bed = null, noise = null; const files = new Map(), LAY = new Map();      // name → AudioBuffer, this map's
const F = { wind: [320, 0.6, 0.13, 0.5], room: [150, 0.4, 0.08, 0.1], fire: [900, 0.7, 0.05, 2.4], murmur: [420, 2.2, 0.16, 1.3], rain: [2400, 0.3, 0.09, 0.2] };
function brown() { if (noise) return noise; const n = AC.sampleRate * 4, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < n; i++) { v = (v + 0.04 * (Math.random() * 2 - 1)) / 1.02; d[i] = v * 3.2; } for (let i = 0; i < 2000; i++) d[i] = d[i] * i / 2000 + d[n - 2000 + i] * (1 - i / 2000); return (noise = b); }
export const sound = {
    get ready() { return !!AC && AC.state === "running"; }, get layers() { return [...LAY.keys()]; }, get bedId() { return bed && bed.id; },
    /** From inside a tap or a key: the browser wants one before it plays anything. */
    wake() { if (!on) return; try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; if (!AC) { AC = new C(); master = AC.createGain(); master.gain.value = still ? 0 : 1; master.connect(AC.destination); for (const [k, l] of [...LAY]) if (l.wait) this.layer(k, l.wait); if (this._want) { const w = this._want; this._want = null; this.bed(...w); } } if (AC.state !== "running") AC.resume().catch(() => { }); } catch (e) { /* silent, then */ } },
    enable(v) { on = v; if (!v) this.speak(null); if (master) master.gain.setTargetAtTime(v && !still ? 1 : 0, AC.currentTime, 0.05); if (v && AC) this.wake(); },
    /** Not a sound, whatever plays under it, until it's taken back (the page's black moments). */
    still(v) { still = v; if (master) { if (v) { master.gain.cancelScheduledValues(0); master.gain.value = 0; } else master.gain.setTargetAtTime(on ? 1 : 0, AC.currentTime, 0.4); } }, get isStill() { return still; },
    hush(v) { if (AC) v ? AC.suspend().catch(() => { }) : on && AC.resume().catch(() => { }); },
    keep(name, buf) { files.set(name, buf); }, async decode(name, ab) { try { const C = window.OfflineAudioContext; if (!C) return; files.set(name, await new C(1, 1, 32000).decodeAudioData(ab)); } catch (e) { console.warn("[story] sound", name, e); } },
    mb() { let n = 0; for (const b of files.values()) n += b.length * b.numberOfChannels * 4; return +(n / 1048576).toFixed(2); },
    bed(id, d, secs = 1.5) {
        if (!AC) { this._want = d ? [id, d, secs] : null; bed = d ? { id } : null; return; } const t = AC.currentTime; if (bed && bed.g) { const o = bed; o.g.gain.setTargetAtTime(0, t, secs / 3); setTimeout(() => { try { for (const s of o.src) s.stop(); o.g.disconnect(); } catch (e) { /* gone */ } }, secs * 1000 + 400); }
        bed = null; if (!d) return; const g = AC.createGain(), src = []; g.gain.value = 0; g.connect(master); const s = AC.createBufferSource(); s.loop = true; src.push(s);
        if (d.file) { const b = files.get(d.file); if (!b) return; s.buffer = b; s.connect(g); } else { const [hz, q, amp, wob] = F[d.kind] || F.room, f = AC.createBiquadFilter(), l = AC.createOscillator(), lg = AC.createGain(); s.buffer = brown(); f.type = d.kind === "room" ? "lowpass" : "bandpass"; f.frequency.value = hz; f.Q.value = q; l.frequency.value = wob; lg.gain.value = hz * 0.25; l.connect(lg); lg.connect(f.frequency); l.start(); src.push(l); s.connect(f); const a = AC.createGain(); a.gain.value = amp * 6; f.connect(a); a.connect(g); }
        s.start(); g.gain.setTargetAtTime(d.vol ?? 0.6, t, secs / 3); bed = { id, g, src, vol: d.vol ?? 0.6 };
    },
    /** Small noises of a room, each on its own, so that each can stop: { kind, vol, hz } or { tick: seconds, hz }. */
    layer(id, d) {
        const o = LAY.get(id); if (o) { LAY.delete(id); if (o.g) o.g.gain.setTargetAtTime(0, AC.currentTime, 0.12); clearInterval(o.t); if (o.src) setTimeout(() => { for (const s of o.src) try { s.stop(); } catch (e) { /* gone */ } }, 700); } if (!d) return; if (!AC) { LAY.set(id, { wait: d }); return; } const L = { def: d }; LAY.set(id, L);
        if (d.tick) { L.t = setInterval(() => { if (on && AC.state === "running") { const v = AC.createOscillator(), g = AC.createGain(); v.frequency.value = d.hz || 1900; g.gain.setValueAtTime(d.vol ?? 0.05, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.0005, AC.currentTime + 0.05); v.connect(g); g.connect(master); v.start(); v.stop(AC.currentTime + 0.06); } }, d.tick * 1000); return; }
        const g = AC.createGain(), v = AC.createOscillator(), src = [v]; g.gain.value = 0; g.connect(master); v.type = d.wave || "sine"; v.frequency.value = d.hz || 98; v.connect(g); if (d.tune) { let i = 0; L.t = setInterval(() => { v.frequency.setTargetAtTime(d.tune[i++ % d.tune.length], AC.currentTime, 0.02); }, (d.beat || 0.28) * 1000); } v.start(); g.gain.setTargetAtTime(d.vol ?? 0.03, AC.currentTime, 0.2); L.g = g; L.src = src;
    },
    /** The crowd closes over her (1) or there is a hole in the noise with her in it (0). */
    near(k) { if (AC && bed && bed.g && Math.abs((bed.k ?? 1) - k) > 0.03) { bed.k = k; bed.g.gain.setTargetAtTime(bed.vol * (0.15 + 0.85 * k), AC.currentTime, 0.2); } },
    /** One sound: a file of the chapter by name, or knock · door · step · cloth. */
    one(name, vol = 0.6) {
        const L = [].concat(AL[name] || []).filter(k => files.has(k)); if (L.length) name = L[turnS++ % L.length];
        if (!AC || !on) return; const t = AC.currentTime, hit = (at, hz, len, amp, q = 1.5) => { const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = brown(); f.type = "bandpass"; f.frequency.value = hz; f.Q.value = q; g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(amp * vol, t + at + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + at + len); s.connect(f); f.connect(g); g.connect(master); s.start(t + at, Math.random() * 3); s.stop(t + at + len + 0.05); };
        const b = files.get(name); if (b) { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g); g.connect(master); s.start(); return; }
        if (name === "knock") for (const k of [0, 0.24, 0.5]) { hit(k, 170, 0.13, 9, 3); hit(k, 620, 0.05, 2); } else if (name === "door") { hit(0, 240, 0.5, 2.2, 5); hit(0.45, 120, 0.25, 8); } else if (name === "cry") {      // (one voice, through a wall: a stand-in until somebody has recorded it)
            const v = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(); v.type = "sawtooth"; v.frequency.setValueAtTime(330, t); v.frequency.linearRampToValueAtTime(470, t + 0.35); v.frequency.linearRampToValueAtTime(300, t + 1.6); f.type = "lowpass"; f.frequency.value = 520; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09 * vol, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0008, t + 1.7); v.connect(f); f.connect(g); g.connect(master); v.start(t); v.stop(t + 1.75);
        } else if (name === "gather" || name === "strawdrop") { hit(0, 3200, 0.22, 0.9, 0.6); hit(0.08, 1700, 0.18, 0.5, 0.7); } else if (name === "rockon" || name === "rockoff") hit(0, 190, 0.2, 1.1); else if (name === "tug") hit(0, 300, 0.12, 0.9); else if (name === "through") hit(0, 1900, 0.03, 3, 5); else if (name === "rasp" || name === "raspback") { hit(0, 700, 0.42, 1.5, 0.7); hit(0.05, 2400, 0.3, 0.4, 1); } else if (name === "squeak") { hit(0, 2600, 0.16, 2.2, 9); hit(0, 800, 0.2, 0.8, 0.8); } else if (name === "tk") { hit(0, 1500, 0.035, 5, 4); hit(0, 420, 0.05, 2, 2); } else if (name === "breath") hit(0, 900, 1.1, 0.35, 0.4); else if (name === "scratch") for (const k of [0, 0.3, 0.75, 1.0]) hit(k, 2100, 0.2, 0.9, 1.2); else if (name === "cloth") hit(0, 1800, 0.25, 0.9, 0.5); else if (name === "step") hit(0, 210, 0.07, 1.6);          // (a name nobody made a sound for is silent)
    },
    // ── voices: one file for a scene, and which piece of it is which line: { "ima-1k2x9f": [start, end], … } (seconds). No file, no piece, sound or voices off: nothing, the words are there ──
    /** What this scene's people sound like (null = nothing, and what was there is let go). */
    voices(ab, map) { this.speak(null); files.delete("(voice)"); LINES = null; const n = ++turnV; if (!ab) return null; return this.decode("(voice)", ab).then(() => { if (n !== turnV) return files.delete("(voice)"); if (files.has("(voice)")) LINES = map || {}; }); },
    /** Who `her` is in this scene. A line of hers may have a piece of its own for each who can be her: "miri-<hash>" goes before "her-<hash>" (the hash is the same: that of `her` and the words). */
    me: "her", piece(id, map = LINES) { return (id && map && (id.startsWith("her-") && map[this.me + id.slice(3)] || map[id])) || null; },
    get voiced() { return !!LINES; }, get speaking() { return said ? said.id : null; },
    /** Say that line (and stop the one before); null = be quiet. → how long it is, 0 = it has no voice. */
    speak(id) {
        if (said) { const { s, g } = said; said = null; try { g.gain.setTargetAtTime(0, AC.currentTime, 0.03); s.stop(AC.currentTime + 0.15); } catch (e) { /* over already */ } }
        const p = this.piece(id), b = files.get("(voice)"); if (!p || !b || !AC || !on || !talks || !(p[1] > p[0])) return 0; const s = AC.createBufferSource(), g = AC.createGain(), me = said = { id, s, g }; s.buffer = b; s.connect(g); g.connect(master); s.start(0, p[0], p[1] - p[0]); s.onended = () => { if (said === me) said = null; }; return p[1] - p[0];
    },
    // ── a scene's own sounds: only this scene's are kept (decoded a second is 128 KB). alias: { tk: "stone-falls", rasp: ["drill-1", "drill-3"] } = what is played for a built-in name when it is there ──
    scene(names) { const N = new Set(names || []); for (const k of [...own]) if (!N.has(k)) { files.delete(k); own.delete(k); } return [...N].filter(k => !own.has(k)); },
    async own(name, ab) { own.add(name); if (ab) await this.decode(name, ab); if (!own.has(name)) files.delete(name); }, alias(map) { AL = map || {}; },
    voicesOn(v) { talks = v; if (!v) this.speak(null); },
    /** The end of a map: its bed and its files go. */
    clear() { this.voices(null); own.clear(); AL = {}; for (const k of [...LAY.keys()]) this.layer(k, null); this.bed("", null, 0.3); this._want = null; files.clear(); },
};
