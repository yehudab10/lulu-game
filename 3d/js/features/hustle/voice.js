// features/hustle — 📣 VOICES: short spoken lines (the owner, 2026-12-07: "introduce short phrases ideally in different
// voices… one download only, cut them up… use them wherever it would enhance the game").
//
// ONE sound file (3d/assets/voice/lines.mp3, ~100 s, 64k mono) holds every line; voicecues.js says where each one is.
// The lines are one performer doing characters — a radio announcer's station idents, Dr. Feh and the DJs, a police
// megaphone, City Hall's clerk, a pilot, a bus driver, a soldier, a judge, callers on the phone — with the megaphone /
// loudspeaker / phone sound baked in. Nobody the player KNOWS by face speaks (Lulu never does): a voice is a radio, a
// megaphone, a loudspeaker or a phone line.
//
//   say(id, { cool, cut, delay, vol })  → true when the line was asked for (heard: Sound on, not skipping, not Dina's mode)
//   one line at a time: a new one waits its turn unless `cut` (the radio's ident cuts the last ident)
//
// WHERE (data below; the radio's own lines are in radio.js › VOICED): tuning the radio · a chase starting · the bust ·
// a warning · walking into City Hall · the coach leaving for Lakewood · a soldier · a gutter ball · a dismissed case ·
// the cabin + landing in Israel · Ima / Bubbe / Uncle Moishe picking up the phone. Lines in the sprite with no hook yet
// (judge.order, cop.pink, clerk.next, ima.call…) are there to be used: ctx.hustle.voice.say("<id>").
import { ctx, on } from "../../core/ctx.js";
import { save3d } from "../../core/save.js";
import { CUES } from "./voicecues.js";

const SRC = "assets/voice/lines.mp3";
export const VOICE = { on: true, vol: 0.9, log: [] };      // (log: tests + "did the hook fire" — the last 30 lines asked for)
let ac = null, out = null, buf = null, loading = null, cur = null, busyTill = 0;
const last = {};
const pick = a => a[Math.floor(Math.random() * a.length)];
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
const quiet = () => !VOICE.on || save3d.sound === false || !!ctx.skipping || dina();

function audio() {
    if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try { ac = new AC(); } catch (e) { return null; }
        out = ac.createGain();
        out.gain.value = VOICE.vol;
        out.connect(ac.destination);
    }
    if (ac.state === "suspended") ac.resume().catch(() => {});
    if (!buf && !loading) {
        loading = fetch(SRC).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("voice " + r.status))))
            .then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no)))
            .then(b => { buf = b; }).catch(() => { loading = null; });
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
    if (!a || !buf) return true;                 // (asked for; the sound isn't ready or allowed yet — nothing to hear)
    try {
        if (cut && cur) { try { cur.stop(); } catch (e) { /* already over */ } }
        const s = a.createBufferSource(), g = a.createGain();
        s.buffer = buf;
        g.gain.value = vol;
        s.connect(g); g.connect(out);
        s.start(a.currentTime + delay, Math.max(0, cue[0] - 0.02), cue[1] + 0.06);
        cur = s;
    } catch (e) { /* no sound: fine */ }
    return true;
}
export const voice = {
    say, VOICE, ids: () => Object.keys(CUES), has: id => !!CUES[id],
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
const CALLERS = { "IMA": ["ima.drive", "ima.sweater"], "BUBBE": ["bubbe.eat"], "UNCLE MOISHE": ["moishe.job"] };
on("phone:answer", e => { const ids = e && CALLERS[String(e.from || "").toUpperCase()]; if (ids) say(pick(ids), { cool: 90, delay: 0.25 }); });
