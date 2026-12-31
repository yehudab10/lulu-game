// features/hustle — 📣 VOICES: short spoken lines (the owner, 2026-12-07: "introduce short phrases ideally in different
// voices… one download only, cut them up… use them wherever it would enhance the game").
//
// ONE sound file (3d/assets/voice/lines.mp3, ~2¾ min, 64k mono) holds every line; voicecues.js says where each one is.
// Two performers doing characters: a man — a radio announcer's station idents, Dr. Feh and the DJs, a police megaphone,
// City Hall's clerk, a pilot, a bus driver, a soldier, a judge, Uncle Moishe — and (the owner, later that day: "feel free
// to do a woman's voice as well") a woman — Ima and Bubbe on the phone, the car's autopilot voice, the airport's and the
// hotel's announcements, the lift, the tram, Dvorah at dispatch, the mayor's secretary — with the megaphone /
// loudspeaker / phone sound baked in. Nobody the player KNOWS by face speaks (Lulu never does): a voice is a radio, a
// megaphone, a loudspeaker or a phone line.
//
//   say(id, { cool, cut, delay, vol })  → true when the line was asked for (heard: Sound on, not skipping, not Dina's mode)
//   one line at a time: a new one waits its turn unless `cut` (the radio's ident cuts the last ident)
//
// WHERE (data below; the radio's own lines are in radio.js › VOICED): tuning the radio · a chase starting · the bust ·
// a warning · walking into City Hall · the mayor's door · the coach leaving for Lakewood · a soldier · a gutter ball · a
// dismissed case · boarding, the cabin + landing in Israel · the terminal · AUTO on / off, running on fumes, home · a
// hotel wake-up call, room service, the lift · the tram's bell · Ima / Bubbe / Uncle Moishe / Dvorah on the phone.
// Lines in the sprite with no hook yet (judge.order, cop.pink, clerk.next, gps.recalc, gps.exit, gps.camera, airport.ny,
// sec.serving…) are there to be used: ctx.hustle.voice.say("<id>").
import { ctx, on } from "../../core/ctx.js";
import { save3d } from "../../core/save.js";
import { CUES } from "./voicecues.js";
import { sharedAudio, sharedOut } from "../../audio.js";

const SRC = "assets/voice/lines.mp3";
export const VOICE = { on: true, vol: 0.9, log: [] };      // (log: tests + "did the hook fire" — the last 30 lines asked for)
let ac = null, out = null, file = null, loading = null, cur = null, busyTill = 0, turn = 0;
const last = {};
const pick = a => a[Math.floor(Math.random() * a.length)];
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
const quiet = () => !VOICE.on || save3d.sound === false || !!ctx.skipping || dina();

// The file stays packed (1.3 MB) and only the line that's said is unpacked, for as long as it sounds: the whole of it was 29 MB, for the rest of
// the game. An .mp3 is a row of frames of 26 ms, each of which can be found without unpacking; a piece is cut a few of them early (a frame leans on the ones before it).
const EARLY = 10;
/** Where each frame begins; `lead` = the seconds the maker put before the sound (who unpacks a whole file takes them off, who unpacks a piece doesn't). */
function frames(ab) {
    const b = new Uint8Array(ab), at = [], hz = 44100, n = 1152, kbps = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
    let i = 0, lead = 0;
    if (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) i = 10 + ((b[6] & 127) << 21 | (b[7] & 127) << 14 | (b[8] & 127) << 7 | b[9] & 127);
    while (i + 4 <= b.length) {
        const br = kbps[b[i + 2] >> 4];
        if (b[i] !== 0xff || (b[i + 1] & 0xfe) !== 0xfa || (b[i + 2] & 0x0c) || !br) { i++; continue; }      // (MPEG 1, layer 3, 44.1 kHz)
        const size = Math.floor(144000 * br / hz) + (b[i + 2] >> 1 & 1);
        if (i + size > b.length) break;
        if (!at.length && !lead) {                                  // the first one only holds what the maker wrote about the file
            const s = String.fromCharCode(...b.subarray(i, i + 60)), x = Math.max(s.indexOf("Xing"), s.indexOf("Info"));
            if (x > 0) { const k = i + x + 141; lead = ((b[k] << 4 | b[k + 1] >> 4) + 529) / hz; i += size; continue; }
        }
        at.push(i); i += size;
    }
    if (at.length < 100) throw new Error("voice: not the .mp3 we know");
    at.push(i);
    return { ab, at, lead, secs: n / hz };
}
/** The seconds from … to of the file, unpacked → { buf, off: where `from` is in it } */
function piece(from, to) {
    const { ab, at, lead, secs } = file, a = Math.max(0, Math.floor((from + lead) / secs) - EARLY), z = Math.min(at.length - 1, Math.ceil((to + lead) / secs) + 2);
    return new Promise((ok, no) => ac.decodeAudioData(ab.slice(at[a], at[z]), ok, no)).then(buf => ({ buf, off: from + lead - a * secs }));
}

function audio() {
    if (!ac) {
        const AC = sharedAudio();
        if (!AC) return null;
        ac = AC;
        out = ac.createGain();
        out.gain.value = VOICE.vol;
        out.connect(sharedOut());
    }
    if (ac.state === "suspended") ac.resume().catch(() => {});
    if (!file && !loading) {
        loading = fetch(SRC).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("voice " + r.status))))
            .then(b => { file = frames(b); }).catch(() => { loading = null; });
    }
    return ac.state === "running" ? ac : null;
}
// (the file is fetched on the first tap / key, so the first line isn't late)
const unlock = () => { if (!quiet()) audio(); };
window.addEventListener("pointerdown", unlock, { passive: true });
window.addEventListener("keydown", unlock, { passive: true });

/** Say a line by id. `cool`: seconds before the SAME line may be said again (default 12). `cut`: stop the line that's on
 *  (else a line that would talk over another is dropped). `delay`: seconds from now. → was it asked for (and not dropped)? */
export function say(id, { cool = 12, cut = false, delay = 0, vol = 1 } = {}) {
    const cue = CUES[id];
    if (!cue || quiet()) return false;
    const now = performance.now() / 1000;
    if (last[id] != null && now - last[id] < cool) return false;
    if (!cut && now < busyTill) return false;
    last[id] = now;
    busyTill = now + delay + cue[1];
    VOICE.log.push({ id, t: +now.toFixed(1) });
    if (VOICE.log.length > 30) VOICE.log.shift();
    const a = audio();
    if (!a || !file) return true;                // (asked for; the sound isn't ready or allowed yet — nothing to hear)
    if (cut && cur) { try { cur.stop(); } catch (e) { /* already over */ } }
    const mine = ++turn, at = a.currentTime + delay, from = Math.max(0, cue[0] - 0.02), len = cue[1] + 0.06;
    piece(from, from + len).then(p => {
        if (mine !== turn || quiet()) return;    // (another line, or silence, since)
        const s = a.createBufferSource(), g = a.createGain();
        s.buffer = p.buf;
        g.gain.value = vol;
        s.connect(g); g.connect(out);
        s.onended = () => { g.disconnect(); if (cur === s) cur = null; };
        s.start(Math.max(at, a.currentTime), p.off, len);
        cur = s;
    }).catch(() => { /* no sound: fine */ });
    return true;
}
export const voice = {
    say, VOICE, ids: () => Object.keys(CUES), has: id => !!CUES[id],
    /** Tests: a stretch of the file as say() unpacks it; what's kept of the file (bytes); what's sounding (seconds of it, unpacked). */
    debugPiece: (from, to) => piece(from, to), debugKept: () => (file ? file.ab.byteLength : 0), debugOn: () => (cur ? cur.buffer.duration : 0),
    /** Tests: forget the cooldowns + the turn. */
    debugReset() { for (const k in last) delete last[k]; busyTill = 0; VOICE.log.length = 0; return true; },
};

// ── the world's hooks (the radio's are in radio.js) ─────────────────────────────────────────────────────────────────
on("cop:chase", e => {
    if (e && e.active) say(pick(["cop.pullover", "cop.stop", "cop.pullover"]), { cool: 25, delay: 0.4 });
    else if (e && e.result === "busted") say("cop.stepout", { cool: 30, delay: 0.3 });
});
on("law:warning", () => say("cop.niceday", { cool: 40, delay: 1.2 }));
on("law:verdict", e => { if (e && /dismiss|acquit|innocent/i.test(e.verdict || "")) say("judge.notguilty", { cool: 30, delay: 0.5 }); });
on("cityhall:enter", () => say("clerk.number", { cool: 90, delay: 0.8 }));
on("coach:depart", e => { if (e && e.to === "lakewood") say("bus.aboard", { cool: 60, delay: 0.3 }); });
on("soldiers:cool", () => say("soldier.easy", { cool: 20 }));
on("soldiers:way", () => say("soldier.shalom", { cool: 45, delay: 0.2 }));
on("lanes:ball", e => { if (e && e.gutter) say("bowl.gutter", { cool: 20, delay: 0.3 }); });
on("abroad:cabin", e => { if (e && e.in) say("pilot.captain", { cool: 120, delay: 1.5 }); });
on("abroad:landed", e => { if (e && e.dir === "out") say("pilot.israel", { cool: 120, delay: 0.6 }); });
on("cityhall:mayor", () => say("sec.mayor", { cool: 60, delay: 0.2 }));
on("abroad:board", () => say("airport.final", { cool: 120, delay: 0.4 }));
on("airport:terminal", e => { if (e && e.in) say("airport.bags", { cool: 240, delay: 2.5 }); });
// the car's own voice: AUTO engaging / letting go (the first, plain form of the event only), fumes, home
on("dealers:selfdrive", e => {
    if (!e || e.nav !== undefined || e.lane !== undefined || e.quirk !== undefined) return;
    if (e.on && e.mode !== undefined) say("gps.on", { cool: 6, cut: true });
    else if (e.on === false) say("gps.off", { cool: 6, cut: true });
});
on("fuel:empty", e => { if (e && e.act === "fumes") say("gps.fuel", { cool: 120, delay: 0.5 }); });
on("onegame:home", () => say("gps.home", { cool: 120, delay: 0.8 }));
on("ilhotel:wake", e => { if (e && e.morning) say("hotel.wake", { cool: 120, delay: 0.6 }); });
on("hotel:wakeCall", () => say("hotel.wake", { cool: 120, delay: 0.6 }));
on("hotel:roomService", () => say("hotel.roomservice", { cool: 60, delay: 0.4 }));
on("ilhotel:lift", e => { if (e && !e.shabbos) say(e.up ? "lift.up" : "lift.down", { cool: 8, delay: 0.2 }); });      // (the Shabbos lift is quiet)
on("town:tramBell", () => say("tram.next", { cool: 90, delay: 1 }));
const CALLERS = [[/^IMA$/, ["ima.mother", "ima.drive", "ima.sweater", "ima.eat", "ima.worried", "ima.text"]], [/^BUBBE/, ["bubbe.eat", "bubbe.fast", "bubbe.kugel"]],
    [/^UNCLE MOISHE/, ["moishe.job"]], [/^DVORAH/, ["dvorah.fare"]]];
on("phone:answer", e => { const c = e && CALLERS.find(([re]) => re.test(String(e.from || "").toUpperCase())); if (c) say(pick(c[1]), { cool: 90, delay: 0.25 }); });
