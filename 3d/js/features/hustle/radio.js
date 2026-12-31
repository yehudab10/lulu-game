// features/hustle — 📻 THE CAR RADIO.
//
//   LULU FM (default: whatever the game plays — each Story leg's music, the Cruise track)
//   🕺 SIMCHA 101.3 · 🍸 SMOOTH 88.8 · 🎙️ KVETCH 1450 AM (talk: three recorded shows, a call-in between them, no music: data.js › SHOWS) ·
//   🎤 DOVID DOV FM (the whole of 'I Don't Wanna Be Frum', on a loop) · 🤠 ROUTE 9 COUNTRY 99.9 · 📴 off
//
// The first three started on the music the game already ships and now have songs of their own too
// (3d/assets/music — see data.js › SONGS); ROUTE 9 COUNTRY is all its own songs; DOVID DOV FM has its own
// song (the mystery singer is Lulu's brother — she says so, quietly, when it comes
// on; the DJ has no idea). A station plays a song to its END, then the next one from its start; the first time
// she tunes in it's on whichever song is "on" (a random one — on Chanukah SIMCHA's Chanukah song). DJ chatter,
// parody ads and call-in shows appear as a small, short-lived TICKER under the pause
// button (top right: sky, never the road); Settings › Lulu's chatter → Quiet means
// fewer ads and less talk, HUD style Clean hides the ticker (.hud-secondary).
// The station is remembered in the save (store("hustle").station).
//
// It only steers the music while Lulu is IN the car (driving states, not on foot);
// scenes (court, the salon, the ER…) still set their own music, and we take over
// again when she's back behind the wheel.
import { ctx, on, emit } from "../../core/ctx.js";
import { save3d, saveSoon, store } from "../../core/save.js";
import * as A from "../../audio.js";
import * as H from "../../hud.js";
import { STATIONS, SONGS, SHOWS, ADS, NEWS, CHATTER, RADIO, DOVID } from "./data.js";
import { tickerShow, tickerHide, tickerGone, tickerLayout, ticker, esc } from "./ui.js";
import { rand, pick } from "./util.js";
import * as SFX from "./sfx.js";
import { say as voiceSay } from "./voice.js";

/** 📣 Ticker lines that are also HEARD (voice.js): [who matches, the line starts with, the clip]. */
const VOICED = [
    [/DR\. FEH/, "Caller, you're on the air.", "feh.onair"], [/DR\. FEH/, "Next caller.", "feh.next"], [/DR\. FEH/, "Go ahead, caller.", "feh.goahead"],
    [/DR\. FEH/, "Hello, you're on Kvetch.", "feh.goahead"], [/DR\. FEH/, "First-time caller?", "feh.first"], [/DR\. FEH/, "Ma'am, this is a talk show.", "feh.maam"],
    [/^IMA/, "Lulu, if you're listening", "ima.call"], [/^BUBBE/, "Is this the radio?", "bubbe.slow"],
    [/Tex/, "Tex Teitelbaum here.", "dj.tex"], [/Yossi/, "Lean back.", "dj.yossi"], [/Shloimy/, "Request line's open!", "dj.shloimy"],
];
const voiced = q => { const v = VOICED.find(([who, start]) => who.test(q.who || "") && String(q.text || "").startsWith(start)); return v ? v[2] : /sixty dollars is sixty dollars/.test(q.text || "") ? "tow.sixty" : null; };

export const S = store("hustle", { station: "auto" });
if (!STATIONS.some(s => s.id === S.station)) S.station = "auto";
const BY_ID = Object.fromEntries(STATIONS.map(s => [s.id, s]));
const IN_CAR = new Set(["playing", "intro", "wrecked", "arriving", "hustleResult", "hustleHeist"]);
const DEFAULT_SRC = "../luludriving.mp3";

const R = {
    idx: {},              // station id → current track index
    songT: 0,             // seconds left in the current song
    msgT: rand(...RADIO.firstMsg),
    showT: 0,             // seconds the ticker stays up
    queue: [],            // pending ticker lines (a talk segment plays line by line)
    ov: { on: false, src: null, gameSrc: null },
    fade: null,           // { t, dur, from, to, then }
    lastAd: -99, news: {},
    dovT: 0, dovCool: 0,  // Lulu's "that's my brother" aside: seconds until she says it / until she may again
    log: [],              // the last few ticker lines (tests)
};

export const station = () => BY_ID[S.station] || BY_ID.auto;
// 🕯️ the Three Weeks / Nine Days (features/seasons): the music stations (SIMCHA, SMOOTH, DOVID DOV FM, ROUTE 9 COUNTRY) stay on air but
// play no music — their DJs just talk (with the talk station's babble). LULU FM (the game's own soundtrack) and KVETCH
// 1450 AM are unchanged.
const quiet = () => { try { return !!(ctx.seasons && ctx.seasons.radioQuiet && ctx.seasons.radioQuiet()); } catch (e) { return false; } };
const silenced = st => (st.id === "simcha" || st.id === "lounge" || st.id === "dovid" || st.id === "country") && quiet();
const QUIET_LINES = {
    simcha: ["SIMCHA 101.3 — no music till after Tisha B'Av. DJ Shloimy's still here to keep you company. Quietly.",
        "It's the Three Weeks, so no hora remix today. Here's the traffic instead, read nice and slow.",
        "Request line's open! We can't play it — ask me again after Tisha B'Av.",
        "Still here, still talking. Drive safe, be kind to the guy merging."],
    lounge: ["Smooth 88.8 — no music for the Three Weeks. Just Velvet Yossi. Lean back.",
        "Breathe in. Breathe out. In the quiet weeks we talk, smoothly.",
        "Velvet Yossi here. No songs till after Tisha B'Av — a slow merge is still a classy merge."],
    dovid: ["DOVID DOV FM — no songs till after Tisha B'Av. Even the mystery singer takes the Three Weeks off.",
        "DJ Ploni here. No music, no clues. Same as usual, really — minus the music."],
    country: ["Route 9 Country — no songs till after Tisha B'Av. Tex Teitelbaum's still here. So is the traffic.",
        "No music in the Three Weeks, folks. Here's the Route 9 traffic report instead: yes."],
};
/** Providers of topical DJ lines: fn(station) → a line | null (radio.topical(fn) — features/life's weather + sunset). */
const TOPICAL = [];
const chatter = () => CHATTER[(save3d.settings && save3d.settings.chatter) || "normal"] || CHATTER.normal;
/** How loud: a recorded show (data.js › SHOWS) like a song (a station may set a quieter `bed`). */
const vol = st => (SHOWS[track(st)] ? RADIO.showVol : st.bed || 0.32);
/** How long a track may run before the next one: a show to its end, a song to its end or RADIO.songLen, the talk
 *  station's open phones (a "" track: no music at all) RADIO.breakLen. */
const songSecs = src => (SHOWS[src] ? SHOWS[src] + 6 : !src ? rand(...RADIO.breakLen) : rand(...RADIO.songLen));
export function inCar() { return IN_CAR.has(ctx.state) && !(ctx.foot && ctx.foot.active) && !ctx.view; }
/** A station's playlist right now: a seasonal song first (data.js `seasonal` — SIMCHA's Chanukah song on Chanukah), then its own. */
const SEASON = { at: -1e9, on: {} };       // (the calendar is asked every few seconds, not every frame)
function seasonOn(id) {
    const now = performance.now();
    if (now - SEASON.at > 4000) { SEASON.at = now; SEASON.on = {}; }
    if (!(id in SEASON.on)) { try { SEASON.on[id] = !!(ctx.seasons && ctx.seasons.is && ctx.seasons.is(id)); } catch (e) { SEASON.on[id] = false; } }
    return SEASON.on[id];
}
function tracksOf(st) {
    if (!st.tracks || !st.tracks.length) return [];
    if (st.seasonal) for (const id in st.seasonal) if (seasonOn(id)) return st.seasonal[id].concat(st.tracks);
    return st.tracks;
}
function track(st) {
    const list = tracksOf(st);
    if (!list.length || silenced(st)) return null;
    // the first time she tunes in this session the station is on whichever song is "on": any of its songs (a seasonal one first)
    // (a talk station opens on one of its recorded shows — the even entries; the odd ones are the open phones)
    if (R.idx[st.id] == null) R.idx[st.id] = list.length > st.tracks.length ? 0 : st.talk ? 2 * Math.floor(Math.random() * list.length / 2) : Math.floor(Math.random() * list.length);
    return list[R.idx[st.id] % list.length];
}
const musicSrc = () => (typeof A.musicSrc === "function" ? A.musicSrc() : R.ov.src);

/** Make the music match the station (cheap when nothing changed). */
export function apply() {
    if (!inCar()) { R.ov.on = false; return; }
    const st = station(), ov = R.ov;
    const cur = musicSrc();
    if (st.id === "auto") {
        if (ov.on) {
            ov.on = false;
            if (cur === ov.src) A.setMusic(ov.gameSrc || ctx.G.music || DEFAULT_SRC);
            A.duckMusic(ctx.paused ? 0.12 : 0.32);
        }
        return;
    }
    const want = st.id === "off" ? null : (track(st) || null);       // (null: no music — off, or the talk station's open phones)
    if (ov.on && cur === want) return;
    if (cur !== ov.src) ov.gameSrc = cur;          // someone else picked this music: that's the game's choice
    ov.on = true;
    ov.src = want;
    A.setMusic(want);
    if (want) A.duckMusic(ctx.paused ? 0.12 : vol(st));
    R.songT = songSecs(want);
}

// (she gets in: the game asks for its driving song, her station a frame later. Asked before any song starts, not one bar of the other is heard)
if (typeof A.onSong === "function") A.onSong(apply);

/** Next station (dir ±1). Static, the ticker, the save. */
export function cycle(dir = 1) {
    const i = STATIONS.findIndex(s => s.id === S.station);
    const next = STATIONS[(i + dir + STATIONS.length) % STATIONS.length];
    tune(next.id);
    return next;
}
export function tune(id) {
    if (!BY_ID[id]) return false;
    S.station = id;
    saveSoon();
    if (!A.audio.musicOn && id !== "off" && id !== "auto") { save3d.music = A.toggleMusic(); }
    SFX.radioStatic();
    R.fade = null;
    R.queue.length = 0;
    apply();
    const st = station();
    // 📣 the announcer says which station this is (not over a recorded show, not in the quiet weeks)
    if (id !== "off" && !silenced(st) && !SHOWS[track(st)]) voiceSay("id." + id, { cool: 0, cut: true, delay: 0.3 });
    const song = st.tracks && st.tracks.length ? SONGS[track(st)] : "";
    const list = tracksOf(st), after = list.length ? list[((R.idx[st.id] || 0) + 1) % list.length] : null;
    say(st, silenced(st) ? "🕯️ No music till after Tisha B'Av — just talk"
        : SHOWS[track(st)] ? `🎙️ ${esc(song)}`
        : SHOWS[after] ? `📞 the phones are open · next: ${esc(SONGS[after])}`
        : song ? `🎵 ${song}` : esc(st.tag), 3.2, true);
    R.msgT = Math.max(R.msgT, 7);
    R.dovT = id === "dovid" ? 3.4 : 0;
    if (document.body.classList.contains("hud-clean")) H.toast(`📻 ${st.name}`, "", { key: "hs-radio" });
    emit("hustle:radio", { station: id });
    return true;
}

/** Put a line on the ticker for `secs` (game time). */
function say(st, html, secs, force = false) {
    if (!force && (!inCar() || ctx.state !== "playing" || ctx.paused)) return false;
    tickerShow(st, html, st.id === "simcha" ? "#FF80AB" : st.id === "lounge" ? "#B39DDB" : st.id === "talk" ? "#FFD54F" : st.id === "dovid" ? "#A5D6A7" : st.id === "country" ? "#FFCC80" : st.id === "off" ? "#90A4AE" : "#80DEEA");
    R.showT = secs;
    R.log.push({ st: st.id, text: html.replace(/<[^>]+>/g, ""), t: +ctx.time.toFixed(1) });
    if (R.log.length > 20) R.log.shift();
    return true;
}
const secsFor = text => Math.min(9, 4.2 + text.length / 24);

/** What the station says next: a DJ line, an ad, a talk segment, live news. */
function nextMessage(st) {
    const ch = chatter();
    if (st.id === "off" || st.id === "auto") return null;
    if (silenced(st)) return { lines: [[st.dj || "DJ", pick(QUIET_LINES[st.id])]] };
    // live news beats everything (once per event)
    const law = ctx.law;
    if (law && law.chasing && !R.news.chase && Math.random() < 0.8) { R.news.chase = true; return { lines: [["NEWS", pick(NEWS.chase)]] }; }
    if (ctx.hustle && ctx.hustle.job && ctx.hustle.job.id === "getaway" && ctx.hustle.job.heisted && !R.news.heist) { R.news.heist = true; return { lines: [["NEWS", NEWS.heist[0]]] }; }
    // something topical another feature offers (features/life: the weather turning, the sunset) — the DJ says that instead
    for (const fn of TOPICAL) { let t = null; try { t = fn(st); } catch (e) { t = null; } if (t) return { lines: [[st.dj || "DJ", t]] }; }
    if (SHOWS[track(st)]) return null;          // a recorded show is talking: the text call-ins, ads and filler wait
    const phones = !!st.talk && !track(st);          // between two shows: a call, not an ad
    const adOdds = (st.id === "talk" ? 0.45 : 0.3) * ch.ads;
    if (!phones && Math.random() < adOdds && ctx.time - R.lastAd > 25) { R.lastAd = ctx.time; return { ad: pick(ADS) }; }
    if (st.id === "talk" && st.segments && (phones || Math.random() < 0.6)) return { lines: pick(st.segments) };
    return { lines: [[st.dj || "DJ", pick(st.lines)]] };
}
function showNext(st) {
    const q = R.queue.shift();
    if (!q) return false;
    const html = q.ad ? `<b>AD</b> ${esc(q.ad)}` : `<b>${esc(q.who)}:</b> ${esc(q.text)}`;
    const ok = say(st, html, secsFor(q.ad || q.text));
    const clip = ok && !SHOWS[track(st)] ? (q.ad ? "radio.sponsors" : voiced(q)) : null;
    if (clip && voiceSay(clip, { cool: q.ad ? 120 : 20 })) return ok;          // 📣 heard: no babble under it
    if (ok && (st.id === "talk" || silenced(st)) && !q.ad && !SHOWS[track(st)]) SFX.babble(Math.min(14, 5 + Math.floor((q.text || "").length / 9)), /BUBBE|UNCLE|DR/.test(q.who || ""));
    return ok;
}

/** Does the DJ talk? hustle's on — or she's driving in a TOWN (the town switches hustle's highway jobs off, not the car
 *  radio: before ci/calmphone his chatter clock stood still in town, so the weather / sunset lines only played on the
 *  highway). In town he talks less often and takes the road's one shared speech turn (hud.js bubbleOk via ctx.calm). */
const inTown = () => !!(ctx.town && ctx.town.active);
const talkOn = () => ctx.enabled("hustle") || (inTown() && !!ctx.enabledBase && ctx.enabledBase("hustle"));
const TOWN_GAP = 1.6;

const DJ_WHO = { dj: true };
/** In town: the road's shared speech turn for the radio (one line at a time with every bubble / ambient line). */
function turn(st, text) {
    try { return !(ctx.calm && ctx.calm.ambient) || !!ctx.calm.ambient({ text: "📻" + st.id + ":" + text, who: DJ_WHO, dur: 4 }); } catch (e) { return true; }
}

/** Every driving frame (from index.js). */
export function radioTick(dt, P) {
    if (P && P.radio && ctx.state === "playing" && inCar()) cycle(1);
    apply();
    // volume fades between songs
    if (R.fade) {
        const f = R.fade;
        f.t += dt;
        const k = Math.min(1, f.t / f.dur);
        A.duckMusic(f.from + (f.to - f.from) * k);
        if (k >= 1) { R.fade = null; if (f.then) f.then(); }
    }
    // the ticker's own clock
    if (R.showT > 0) { R.showT -= dt; tickerLayout(dt); if (R.showT <= 0) { if (!R.queue.length) tickerHide(); } }
    const st = station();
    if (ctx.state !== "playing" || !inCar() || ctx.paused) return;
    if (st.id === "auto" || st.id === "off") return;
    // her brother's song is on: Lulu lets it slip (once in a while, never over the DJ)
    if (R.dovCool > 0) R.dovCool -= dt;
    if (st.id === "dovid" && !silenced(st) && R.dovT > 0 && (R.dovT -= dt) <= 0 && R.dovCool <= 0 && !ctx.dialogOpen && ctx.banter && ctx.banter.say) {
        try { if (ctx.banter.say(pick(DOVID.lulu))) R.dovCool = DOVID.every; } catch (e) { /* no bubble: fine */ }
    }
    // song rotation: a song plays to its end (or RADIO.songLen for a very long track), then: fade out, the next track from
    // its start, the DJ says what's on
    const list = tracksOf(st);
    if (list.length > 1 && !silenced(st)) {
        R.songT -= dt;
        const left = R.ov.on && musicSrc() === R.ov.src && typeof A.musicLeft === "function" ? A.musicLeft() : null;
        if ((R.songT <= 0 || (left != null && left < 1.5)) && !R.fade) {
            R.songT = rand(...RADIO.songLen);
            const v = vol(st);
            R.fade = { t: 0, dur: 1.2, from: v, to: 0.02, then: () => {
                R.idx[st.id] = ((R.idx[st.id] || 0) + 1) % tracksOf(st).length;
                apply();
                if (typeof A.restartMusic === "function") A.restartMusic();
                A.duckMusic(0.02);
                R.fade = { t: 0, dur: 1.4, from: 0.02, to: vol(st) };
                const on = track(st);
                if (SHOWS[on]) R.queue.length = 0;                 // a show starts: the call that was on is over
                if (!on) R.msgT = Math.min(R.msgT, 1.2);           // the phones are open: Dr. Feh takes a call right away
                if (on && talkOn() && (!inTown() || turn(st, SONGS[track(st)] || "up next"))) say(st, `<b>${esc(st.dj)}:</b> up next — ${esc(SONGS[track(st)] || "a classic")}`, 4.5);
            } };
        }
    }
    // a line plays out (talk segments line by line), then the next message is a while away
    if (R.showT <= 0.15 && R.queue.length) { showNext(st); return; }
    if (!talkOn()) return;              // random chatter: tests opt in
    R.msgT -= dt;
    if (R.msgT > 0 || R.showT > 0) return;
    const ch = chatter();
    R.msgT = rand(...RADIO.gap) * ch.gap * (inTown() ? TOWN_GAP : 1);
    if (ctx.dialogOpen || H.screenOpen()) return;
    // (in town: not over someone's line — the shared turn; no turn now → he tries again in a few seconds)
    if (inTown() && !turn(st, "dj")) { R.msgT = 4; return; }
    const m = nextMessage(st);
    if (!m) return;
    if (m.ad) R.queue.push({ ad: m.ad });
    else for (const [who, text] of m.lines) R.queue.push({ who, text });
    showNext(st);
}

// ── lifecycle ─────────────────────────────────────────────────────────────
on("state", ({ to }) => {
    if (IN_CAR.has(to)) apply();
    else { R.ov.on = false; R.queue.length = 0; R.fade = null; }      // (out of the car between two songs: the next time she gets in, nothing is left half faded)
    if (to !== "playing") { R.queue.length = 0; R.showT = 0; tickerHide(true); }     // the ticker is a driving thing
});
on("run:start", () => { R.news = {}; R.queue.length = 0; R.msgT = rand(...RADIO.firstMsg); R.dovT = S.station === "dovid" ? 9 : 0; tickerHide(true); });
on("pause", ({ paused }) => {
    if (paused) { tickerHide(true); return; }
    const st = station();
    if (R.ov.on && st.id !== "off" && st.id !== "auto") A.duckMusic(vol(st));
});
on("cop:chase", ({ active }) => { if (!active) R.news.chase = false; });
on("settings", () => { if (document.body.classList.contains("hud-clean")) tickerGone(); });
// the ticker is a tap target too (touch: tap it to change the station)
on("boot", () => {
    const t = ticker();
    t.addEventListener("click", e => { e.stopPropagation(); if (ctx.state === "playing" && inCar()) cycle(1); });
});

export const radio = {
    get station() { return S.station; },
    get name() { return station().name; },
    stations: STATIONS.map(s => s.id),
    cycle, tune,
    /** Another feature offers topical DJ lines: fn(station) → a line | null, asked when a station picks what to say next. */
    topical(fn) { if (typeof fn === "function" && !TOPICAL.includes(fn)) TOPICAL.push(fn); return true; },
    /** What the radio is doing (tests). */
    state() { return { station: S.station, quiet: silenced(station()), dovT: +R.dovT.toFixed(1), dovCool: +R.dovCool.toFixed(1), override: R.ov.on, src: musicSrc(), gameSrc: R.ov.gameSrc, msgT: +R.msgT.toFixed(1), showT: +R.showT.toFixed(1), queue: R.queue.length, log: R.log.slice() }; },
    /** Tests: say something now. */
    debugSay(kind = "dj") {
        const st = station();
        if (st.id === "auto" || st.id === "off") return false;
        R.queue.length = 0;
        if (kind === "ad") R.queue.push({ ad: ADS[0] });
        else if (kind === "talk" && st.segments) for (const [who, text] of st.segments[0]) R.queue.push({ who, text });
        else R.queue.push({ who: st.dj, text: st.lines[0] });
        R.showT = 0;
        return showNext(st);
    },
    /** A station's playlist right now (its seasonal song first when it's that time of year). */
    playlist(id) { const st = BY_ID[id]; return st ? tracksOf(st).slice() : []; },
    /** Tests: the song is over — on to the next one now. */
    debugNextSong() { R.songT = 0; return true; },
    /** Tests: put a station on its n-th track now. */
    debugTrack(id, n) { if (!BY_ID[id]) return false; R.idx[id] = n; R.fade = null; apply(); return true; },
    /** How loud the station is right now (tests: a show is heard like a song). */
    volume() { return vol(station()); },
    /** Tests: forget what the calendar said (after a season preview changes). */
    debugSeason() { SEASON.at = -1e9; R.idx = {}; return true; },
    /** Tests: fast-forward the message clock. */
    debugMsgT(v) { R.msgT = v; return true; },
};
