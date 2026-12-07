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
