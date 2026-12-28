// features/story/music.js — MUSIC UNDER A CHAPTER: one long piece, going round, and from one piece into the next without a hole. Decoded whole, two minutes would be 30 MB; so a file stays packed (about 1 MB a minute)
// and is unpacked seven seconds at a time, just ahead of the ear: cut where a frame of the .mp3 begins, a little early (a frame leans on the ones before it), each piece laid over the end of the one before it.
// It isn't an <audio> element on purpose: that one plays on a phone whose switch says "silent".
//   const m = makeMusic(ac, out) · m.keep("family", ab) · m.play("family", { vol, loop: [from, to], seam }, secs) · m.play(null, null, secs) · m.under(true) while somebody speaks · m.mb() · m.end()
const LEN = 7, EARLY = 0.25, LAP = 0.2, AHEAD = 4, RATE = 32000;
const KBPS = [[0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]], HZ = [44100, 48000, 32000];
/** Where every frame of an .mp3 begins: { at: [bytes], hz, n: samples in a frame, secs }, or null */
export function frames(ab) {
    const b = new Uint8Array(ab), at = []; let i = 0, hz = 0, n = 0, skip = 0; if (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) i = 10 + ((b[6] & 127) << 21 | (b[7] & 127) << 14 | (b[8] & 127) << 7 | b[9] & 127);
    while (i + 4 <= b.length) {
        const ver = b[i + 1] >> 3 & 3, rate = b[i + 2] >> 2 & 3, br = b[i + 2] >> 4; if (b[i] !== 0xff || (b[i + 1] & 0xe6) !== 0xe2 || ver === 1 || rate === 3 || !br || br === 15) { i++; continue; }
        const one = ver === 3, f = HZ[rate] / (one ? 1 : ver === 2 ? 2 : 4), size = Math.floor((one ? 144000 : 72000) * KBPS[one ? 0 : 1][br] / f) + (b[i + 2] >> 1 & 1); if (hz && f !== hz) { i++; continue; } if (i + size > b.length) break;
        // (the first one may only hold what the maker wrote about the file: it isn't music, and with it the first piece would be cut otherwise than the rest)
        if (!at.length) { const s = String.fromCharCode(...b.subarray(i + 4, i + 44)); if (/Xing|Info|VBRI/.test(s)) { /* (how much silence the maker put before it: whoever unpacks the whole file takes it off, whoever unpacks a piece doesn't) */ const k = i + 4 + Math.max(s.indexOf("Xing"), s.indexOf("Info")) + 141; if (/Xing|Info/.test(s) && (b[k - 21] === 0x4c)) skip = (b[k] << 4 | b[k + 1] >> 4) + 529; i += size; continue; } } hz = f; n = one ? 1152 : 576; at.push(i); i += size;
    }
    return at.length > 8 ? { at, end: i, hz, n, secs: at.length * n / hz, lead: skip / hz } : null;
}
/** That stretch of a packed file, cut where a frame begins and a little early (a frame leans on the ones before it). t0 = the second at which the piece begins */
export function piece(ab, f, from, to) { const a = Math.max(0, Math.floor((from - EARLY) * f.hz / f.n)), z = Math.min(f.at.length, Math.ceil(to * f.hz / f.n) + 2); return { t0: a * f.n / f.hz, ab: ab.slice(f.at[a], z < f.at.length ? f.at[z] : f.end) }; }
export function makeMusic(ac, out) {
    const tunes = new Map(), alive = new Set(), low = ac.createGain(); low.connect(out); let cur = null, timer = null, talking = 0;
    async function next(P) {
        P.busy = true; const T = P.T, d = P.def, [A, B] = d.loop || [0, T.f.secs], seam = Math.min(d.seam ?? 1.5, (B - A) / 4); let q = P.pos + LEN, lap = LAP, to = null; if (B - q < seam + 1) { q = B; lap = seam; to = A; }
        const c = piece(T.ab, T.f, P.pos, q); let buf = null; try { buf = await new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, RATE).decodeAudioData(c.ab); } catch (e) { console.warn("[story] music", P.id, e); }
        P.busy = false; if (P.over) return; if (!buf) return stop(P, 0.1); const now = ac.currentTime + 0.03, late = P.at === null || P.at < now, at = late ? now : P.at, s = ac.createBufferSource(), g = ac.createGain(), len = q - P.pos, up = P.at === null ? 0.02 : P.lap;
        s.buffer = buf; s.connect(g); g.connect(P.g); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(1, at + up); g.gain.setValueAtTime(1, at + len - lap); g.gain.linearRampToValueAtTime(0, at + len); s.start(at, Math.max(0, P.pos - c.t0), len + 0.02); if (late && P.at !== null) P.gaps++;
        const S = { s, g, mb: buf.length * buf.numberOfChannels * 4 / 1048576 }; P.on.add(S); s.onended = () => { P.on.delete(S); g.disconnect(); }; P.at = at + len - lap; P.lap = lap; P.pos = to === null ? q - lap : to; if (to !== null) P.rounds++; P.pieces++;
    }
    function stop(P, secs) { if (P.over) return; P.over = true; if (cur === P) cur = null; const t = ac.currentTime; P.g.gain.cancelScheduledValues(t); P.g.gain.setTargetAtTime(0, t, secs / 3); P.gone = t + secs * 1.6; }
    function tick() { for (const P of [...alive]) { if (P.over) { if (ac.currentTime > P.gone) { for (const S of P.on) try { S.s.stop(); } catch (e) { /* over */ } P.g.disconnect(); alive.delete(P); } } else if (!P.busy && (P.at === null || P.at - ac.currentTime < AHEAD)) next(P); } if (!alive.size) { clearInterval(timer); timer = null; } for (const k of [...tunes.keys()]) if (!tunes.get(k).wanted && ![...alive].some(P => P.id === k)) tunes.delete(k); }
    return {
        get id() { return cur && cur.id; }, get playing() { return [...alive].map(P => ({ id: P.id, over: !!P.over, pos: P.pos, pieces: P.pieces, rounds: P.rounds, gaps: P.gaps })); }, has: id => tunes.has(id), get low() { return talking > 0; },
        keep(id, ab) { if (tunes.has(id)) return true; const f = frames(ab); if (!f) { console.warn("[story] music: no .mp3", id); return false; } tunes.set(id, { ab, f, wanted: true }); return true; },
        /** another piece (or none): the old one goes while the new one comes. The same one goes on where it is. */
        play(id, def, secs = 4) {
            if (id && cur && cur.id === id) { cur.g.gain.setTargetAtTime(def.vol ?? 0.4, ac.currentTime, secs / 3); return true; } for (const T of tunes.values()) T.wanted = false; const T = id && tunes.get(id); if (T) T.wanted = true; if (cur) stop(cur, secs); if (!T) return !id;
            const P = { id, def, T, g: ac.createGain(), pos: (def.loop && def.start !== 0 ? def.start ?? def.loop[0] : def.start) || 0, at: null, lap: 0, on: new Set(), pieces: 0, rounds: 0, gaps: 0 }; P.g.gain.value = 0; P.g.gain.setTargetAtTime(def.vol ?? 0.4, ac.currentTime, secs / 3); P.g.connect(low); alive.add(P); cur = P; if (!timer) timer = setInterval(tick, 300); tick(); return true;
        },
        /** somebody speaks: it steps back, and comes again a moment after the last word */
        under(on) { talking = Math.max(0, talking + (on ? 1 : -1)); const t = ac.currentTime; low.gain.cancelScheduledValues(t); if (talking) low.gain.setTargetAtTime(0.42, t, 0.18); else low.gain.setTargetAtTime(1, t + 0.7, 0.6); },
        mb() { let n = 0; for (const T of tunes.values()) n += T.ab.byteLength / 1048576; for (const P of alive) for (const S of P.on) n += S.mb; return n; },
        end() { for (const P of alive) { P.over = true; for (const S of P.on) try { S.s.stop(); } catch (e) { /* over */ } P.g.disconnect(); } alive.clear(); tunes.clear(); cur = null; clearInterval(timer); timer = null; },
    };
}
