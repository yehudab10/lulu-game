// features/voice — 🎙️ VOICE CHAT IN A GROUP (ci/voice; the owner, 2026-12-27: "if friends are in the same party there will be a voice chat button that's
// push to mute"). This file is the part a player sees: the round microphone beside 📱 (only with somebody else in the group), the key (K · hold L3
// on a controller), the marks in 👯, the settings. The calls are in call.js and are loaded when a group forms.
//   • WEBSITE ONLY: gate.js. In the iPhone app none of this exists.
//   • Nothing connects before her first tap. That tap JOINS, muted: she hears them, they don't hear her. Only the next one opens the microphone (and brings the
//     browser's question). After that the choice is kept on this device: she joins muted. Tap = the microphone is on, tap again = it's really off (given back).
//   • NOBODY IS EVER HEARD WITHOUT A TAP THAT MEANS EXACTLY THAT. A reload, her line to the relay lost, a new leader, the page put away, a phone call, another
//     microphone chosen: always back to muted (`quiet`), and she taps again.
//   • Kill switches: `?voice=0`, gate.js › VOICE.
//   ctx.voice = { available, joined, mic, tap(), leave(), talking(uid), state(uid), mark(uid), myRow(), friendRows(uid), wire(el, api), debug() }
import { ctx, on, emit, addMenuItem, css } from "../../core/ctx.js";
import { icon } from "../../core/icons.js";
import { ui } from "../../core/uisfx.js";
import { input, glyph } from "../../input.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import * as NET from "../party/net.js";
import { N } from "../party/net.js";
import { allowed, can } from "./gate.js";
import { prefs, keep, person, setPerson } from "./prefs.js";

let C = null, coming = null, asleep = false;                  // (the calls: call.js once it's here)
const load = () => coming || (coming = import("./call.js").then(m => (C = m)).catch(e => { coming = null; console.warn("[voice] load", e); return null; }));
const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const others = () => { if (!N.want) return 0; let n = 0; for (const p of N.players.values()) if (!p.left && N.roster.includes(p.uid)) n++; return n; };
/** With somebody else in the group, on the website, not switched off. */
const available = () => allowed() && !prefs.off && others() > 0;
const joined = () => !!(C && C.V.on);
const micNow = () => (C ? C.V.mic : "off");
const nameOf = uid => { const p = ctx.party && ctx.party.players.find(x => x.uid === uid); return p ? p.name : "your friend"; };
const pid = uid => { const p = N.players.get(uid); return (p && p.x && typeof p.x.fid === "string" && p.x.fid) || uid; };

// ── the button ───────────────────────────────────────────────────────────
const SAY = {
    joined: "🎙️ You're in. You hear them, they don't hear you. Tap to talk.",
    first: "🎙️ Your group can hear you. Tap again to mute.",
    again: "🎙️ You're muted again. Tap to talk.",
    denied: "🎙️ The browser said no to the microphone. You can still listen.",
    none: "🎙️ There's no microphone here. You can still listen.",
    busy: "🎙️ Something else is using the microphone. Try again.",
    never: "🎙️ This browser can't use a microphone. You can still listen.",
    cant: "🎙️ This browser can't do voice chat.",
};
const tell = k => H.toast(SAY[k], "", { prio: 3, key: "voice", last: true });
let busy = false;
/** The one thing the button, the key and the controller do. */
async function tap() {
    if (!available() || busy) return;
    A.unlockAudio();
    if (!can().call) { tell("cant"); return; }
    if (joined() && (micNow() === "live" || micNow() === "opening")) { C.mute(); ui("back"); paint(); return; }
    ui("pick");
    busy = true;
    try {
        if (!await load()) return;
        prefs.joined = true; keep();
        if (!joined()) { if (await C.join()) tell(micNow() === "never" ? "never" : "joined"); return; }          // (this tap was for joining: nobody hears her yet)
        busy = false;
        const why = await C.openMic();
        if (why && why !== "off") tell(why); else if (!why && !prefs.talked) { prefs.talked = true; keep(); tell("first"); }
        if (!why) named();
    } finally { busy = false; paint(); }
}
/** She was on, and something happened that wasn't her tap: muted, and one line says so. */
function quiet(say = true) { if (!C || !C.V.on || (micNow() !== "live" && micNow() !== "opening")) return; C.mute(); if (say) tell("again"); paint(); }
let btn = null, shown = "", lit = -1;
function build() {
    if (btn || !allowed()) return;
    const ph = document.getElementById("phoneBtn") || document.getElementById("pauseBtn");
    if (!ph) return;
    btn = document.createElement("button");
    btn.id = "voiceBtn"; btn.className = "round-btn"; btn.type = "button";
    btn.addEventListener("click", e => { e.stopPropagation(); tap(); });
    ph.parentNode.insertBefore(btn, ph.parentNode.firstChild);
}
/** What the button says: off (not joined) · muted · opening · live · none (no microphone) + somebody else is talking. */
function look() {
    if (!can().call) return "none";
    if (!joined()) return "off";
    const m = micNow();
    return m === "live" || m === "opening" ? m : m === "off" ? "muted" : "none";
}
const LABEL = { off: "Voice chat: tap to join. You start muted", muted: "Muted. Tap to talk", opening: "Turning the microphone on", live: "Your group can hear you. Tap to mute", none: "No microphone. You can listen" };
function paint() {
    if (!btn) return;
    const vis = available(), l = vis ? look() : "", talk = vis && joined() && anyoneTalks(), key = l === "off" && !prefs.joined && input.device !== "touch" ? glyph("voice") : ""          /* (which key: until she has found it) */, k = l + talk + key;
    if (k !== shown) {
        const was = shown; shown = k;
        document.body.classList.toggle("vc-on", vis);
        if (vis) {
            btn.dataset.st = l; btn.classList.toggle("talk", talk);
            btn.setAttribute("aria-label", LABEL[l]); btn.setAttribute("aria-pressed", String(l === "live")); btn.title = LABEL[l];
            btn.innerHTML = `<i class="vc-ring"></i>${icon(l === "none" ? "mic-none" : l === "live" || l === "opening" ? "mic" : "mic-off")}<i class="vc-wave"><b></b><b></b><b></b></i>${key ? `<small class="vc-key">${key}</small>` : ""}`;
        }
        if (!was !== !k) H.refit();
    }
    if (l === "live") { const v = Math.min(1, C.V.me.lvl * 9), q = Math.round(v * 8) / 8; if (q !== lit) { lit = q; btn.style.setProperty("--vc", q); } }
}
const anyoneTalks = () => { for (const u of C.V.peers.keys()) if (C.talking(u) && !person(pid(u)).mute) return true; return false; };

// ── in 👯: who has voice, who is talking, mute this person, how loud ──────
const kind = uid => {
    const p = N.players.get(uid), vo = p && p.vo;
    if (!vo) return "no";                                                     // (the app, an older page, switched off, a browser that can't)
    if (person(pid(uid)).mute) return "mute";
    if (vo === "-") return "out";
    if (!joined()) return "in";
    const s = C.stateOf(uid);
    return C.talking(uid) ? "talk" : s === "fail" ? "fail" : s === "on" ? (vo[7] === "1" ? "live" : "in") : "wait";
};
const PIC = { no: "", out: "", mute: "mic-off", in: "mic-off", wait: "mic-off", live: "mic", talk: "mic", fail: "mic-none" };
const markIn = k => (PIC[k] ? icon(PIC[k]) : "") + (k === "talk" ? `<i class="vc-wave"><b></b><b></b><b></b></i>` : "");
function mark(uid) { if (!available()) return ""; const k = kind(uid); return `<span class="vc-mk" data-vc="${esc(uid)}" data-k="${k}">${markIn(k)}</span>`; }
const line = (uid, k = kind(uid)) => { const n = esc(nameOf(uid)); return { no: `${n} has no voice chat`, out: `${n} hasn't joined the voice chat`, mute: `You've silenced ${n}`, in: "Muted, but listening", wait: "Connecting", live: "Microphone on", talk: "Talking", fail: `Can't reach ${n}'s voice right now` }[k]; };
const row = (id, pic, title, sub, data = "", dis = false) => `<button class="btn lp-row" id="${id}"${data}${dis ? " disabled" : ""}><span class="lp-av">${pic}</span><span class="lp-tx"><b>${title}</b><small>${sub}</small></span></button>`;
const MY = { off: ["Join the voice chat", "You start muted. Privacy: see Settings"], muted: ["You're muted", "Tap to talk"], opening: ["Turning the microphone on", "The browser may ask you"], live: ["Your group can hear you", "Tap to mute"], none: ["You can listen", "No microphone here. Tap to try again"] };
const myRow = () => { if (!available()) return ""; const l = look(), t = MY[l]; return row("vcMe", icon(l === "live" || l === "opening" ? "mic" : l === "none" ? "mic-none" : "mic-off"), t[0], t[1], ` data-vcme="${l}"`); };
const VOL = [0.5, 1, 1.6], VN = ["Quiet", "Normal", "Loud"], near = (list, v) => list.reduce((b, x, i) => (Math.abs(x - v) < Math.abs(list[b] - v) ? i : b), 0);
function friendRows(uid) {
    if (!available()) return "";
    const k = kind(uid), p = person(pid(uid)), n = esc(nameOf(uid));
    if (k === "no") return row("vcNo", icon("mic-none"), "No voice chat", `${n} can't hear or talk right now`, "", true);
    return row("vcMute", icon(p.mute ? "mic-off" : "mic"), p.mute ? `Hear ${n} again` : `Silence ${n}`, `<span data-vcl="${esc(uid)}">${line(uid, k)}</span>`, ` data-u2="${esc(uid)}"`)
        + (p.mute ? "" : row("vcVol", icon("sound"), `${n}'s volume: ${VN[near(VOL, p.vol)]}`, "Only for you", ` data-u2="${esc(uid)}"`));
}
function wire(el, api) {
    const go = (sel, fn) => { const b = el.querySelector(sel); if (b) b.addEventListener("click", () => fn(b.dataset.u2)); };
    go("#vcMe", () => tap().then(() => api.refresh()));
    go("#vcMute", u => { setPerson(pid(u), { mute: !person(pid(u)).mute }); if (C) C.relevel(); api.refresh(); });
    go("#vcVol", u => { setPerson(pid(u), { vol: VOL[(near(VOL, person(pid(u)).vol) + 1) % 3] }); if (C) C.relevel(); api.refresh(); });
}
/** What is on the page already keeps up: no new page for a friend who starts to talk. */
function refreshMarks() {
    for (const e of document.querySelectorAll("[data-vc]")) { const k = kind(e.dataset.vc); if (e.dataset.k !== k) { e.dataset.k = k; e.innerHTML = markIn(k); } }
    for (const e of document.querySelectorAll("[data-vcl]")) { const t = line(e.dataset.vcl); if (e.dataset.t !== t) { e.dataset.t = t; e.innerHTML = t; } }
    const me = document.getElementById("vcMe"), l = me && look();
    if (me && me.dataset.vcme !== l) { me.dataset.vcme = l; me.querySelector("b").textContent = MY[l][0]; me.querySelector("small").textContent = MY[l][1]; me.querySelector(".lp-av").innerHTML = icon(l === "live" || l === "opening" ? "mic" : l === "none" ? "mic-none" : "mic-off"); }
}

// ── settings ─────────────────────────────────────────────────────────────
let mics = [];
/** The microphones by name (a browser tells the names only once she has allowed one). */
async function named() { try { mics = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === "audioinput" && d.deviceId && d.label && d.deviceId !== "communications").map(d => ({ id: d.deviceId === "default" ? "" : d.deviceId, name: d.label.replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)$/i, "") })); } catch (e) { mics = []; } }
const micName = () => { const m = mics.find(x => x.id === prefs.micId) || mics[0]; return m ? m.name : "the usual one"; };
const small = t => `<small style="opacity:.75">${t}</small>`;
const LOUD = [0.4, 0.8, 1.3];
addMenuItem("settings", { id: "voice", order: 59.2, visible: () => allowed(),
    label: () => `🎙️ Voice chat <b>${prefs.off ? "OFF" : "ON"}</b> ${small(prefs.off ? "Nobody hears you, and you hear nobody" : "Talk to friends in your group. It goes straight to them, so their computers see your internet address")}`,
    action: () => { prefs.off = !prefs.off; keep(); if (prefs.off && C) C.leave(); step(); emit("settings", { id: "voice" }); } });
addMenuItem("settings", { id: "voiceVol", order: 59.3, visible: () => allowed() && !prefs.off && prefs.joined,
    label: () => `🎙️ How loud friends are <b>${VN[near(LOUD, prefs.vol)].toUpperCase()}</b>`,
    action: () => { prefs.vol = LOUD[(near(LOUD, prefs.vol) + 1) % 3]; keep(); if (C) C.relevel(); emit("settings", { id: "voiceVol" }); } });
addMenuItem("settings", { id: "voiceMic", order: 59.4, visible: () => allowed() && !prefs.off && prefs.joined && mics.length > 1,
    label: () => `🎙️ Microphone ${small(esc(micName()))}`,
    action: () => { const i = mics.findIndex(m => m.id === prefs.micId); prefs.micId = mics[(Math.max(0, i) + 1) % mics.length].id; keep(); quiet(); emit("settings", { id: "voiceMic" }); } });

// ── the group comes and goes ─────────────────────────────────────────────
let timer = 0, tried = 0, hush = false;
function step() {
    if (!allowed()) return;
    const inGroup = N.want;
    if (!C) NET.setVoice(inGroup && !prefs.off && can().call ? "-" : null); else if (!C.V.on) C.say();
    const av = available();
    if (av && !C) load();
    // (she joined once: from then on she is in as soon as there is somebody, muted)
    if (av && C && !C.V.on && prefs.joined && !asleep && can().call && performance.now() - tried > 3000) { tried = performance.now(); C.join().then(ok => { if (ok && prefs.talked) named(); }); }
    input.onStickHold = av ? tap : null;
    // (a screen of the group's own — the lobby, the results — has no HUD: the button stands by itself in the corner there)
    if (btn) { const hud = document.getElementById("hud"), alone = av && !!hud && hud.classList.contains("hidden") && /^party/.test(ctx.state), at = alone ? document.body : document.querySelector("#hud .hud-tr"); if (at && btn.parentNode !== at) { btn.classList.toggle("alone", alone); if (alone) at.appendChild(btn); else at.insertBefore(btn, at.firstChild); } }
    paint();
    if (!inGroup && timer) { clearInterval(timer); timer = 0; }
    else if (inGroup && !timer) timer = setInterval(step, 250);
}
if (allowed()) {
    on("boot", () => { build(); step(); });
    on("party:status", () => { setTimeout(() => { if (!N.want && C && C.V.on) C.leave(); step(); }, 0); });          // (leaving ends every call; flying over leaves and comes back in one breath)
    on("party:player", () => step());
    on("voice:lost", () => tell("again"));
    let led = null;
    on("party:host", () => { const h = N.host; if (led && h && h !== led) quiet(); led = h; });
    on("party:status", e => { if (e && e.connected === false) quiet(); if (e && e.want === false) led = null; });
    on("party:rel", m => { if (C) C.onRel(m); });
    on("party:vt", m => { if (C) C.helperAnswer(m); });
    on("voice:change", () => { paint(); refreshMarks(); });
    addEventListener("keydown", e => {
        if (e.code !== "KeyK" || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !available()) return;
        if (e.target && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable)) return;
        e.preventDefault(); tap();
    });
    // the page goes: every call ends and the microphone is given back. It comes back out of the browser's memory: in again, muted
    addEventListener("pagehide", () => { asleep = true; if (C && C.V.on) C.leave(); });
    addEventListener("pageshow", e => { if (e.persisted) { asleep = false; step(); } });
    document.addEventListener("visibilitychange", () => { if (!C) return; if (document.hidden) { hush = joined() && micNow() === "live"; quiet(false); } else { C.back(); if (hush) tell("again"); hush = false; } });
    if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) navigator.mediaDevices.addEventListener("devicechange", () => { if (joined() && micNow() === "live") named(); });
    setInterval(() => { if (btn && shown && micNow() === "live") paint(); }, 100);
}
ctx.voice = !allowed() ? null : {
    get available() { return available(); }, get joined() { return joined(); }, get mic() { return micNow(); },
    tap, leave: () => { if (C) C.leave(); }, talking: uid => !!C && C.V.on && C.talking(uid) && !person(pid(uid)).mute, state: uid => (C ? C.stateOf(uid) : ""), kind,
    mark, myRow, friendRows, wire, prefs, debug: () => (C ? C.debug() : { on: false, mic: "off", peers: [] }), _c: () => C,
};

css("voice", `
#voiceBtn { display: none; position: relative; padding: 0; align-items: center; justify-content: center; }
body.vc-on #voiceBtn { display: inline-flex; }
#voiceBtn.alone { position: fixed; z-index: 30; top: calc(12px + env(safe-area-inset-top, 0px)); right: calc(12px + env(safe-area-inset-right, 0px)); pointer-events: auto; }
#voiceBtn[data-st="off"] .ic { opacity: .62; }
#voiceBtn[data-st="live"] { background: #1f9d57; }
#voiceBtn[data-st="live"] .ic { --ic-a: #fff; }
#voiceBtn[data-st="opening"] .ic { animation: vcOpen .7s ease-in-out infinite alternate; }
#voiceBtn .vc-ring { position: absolute; inset: -3px; border-radius: 50%; border: 3px solid #5BE584; opacity: 0; pointer-events: none; }
#voiceBtn[data-st="live"] .vc-ring { opacity: calc(.35 + .65 * var(--vc, 0)); transform: scale(calc(1 + .16 * var(--vc, 0))); transition: transform .1s linear, opacity .1s linear; }
.vc-wave { display: none; align-items: center; gap: 2px; pointer-events: none; }
.vc-wave b { width: 3px; height: 5px; border-radius: 2px; background: currentColor; animation: vcWave .5s ease-in-out infinite alternate; }
.vc-wave b:nth-child(2) { animation-delay: -.2s; } .vc-wave b:nth-child(3) { animation-delay: -.35s; }
#voiceBtn.talk .vc-wave { display: inline-flex; position: absolute; right: -5px; top: -5px; height: 19px; padding: 0 5px; border-radius: 999px; background: #1f9d57; color: #fff; box-shadow: 0 0 0 2px rgba(255,255,255,.85); }
#voiceBtn .vc-key { position: absolute; top: calc(100% + 4px); left: 50%; transform: translateX(-50%); white-space: nowrap; pointer-events: none; }
#voiceBtn .vc-key .glyph { font-size: 11px; height: 20px; min-width: 20px; }
@media (max-width: 480px) { #voiceBtn .vc-key { display: none; } }
/* (upright, the pills are a row beside the round buttons: with one more of those, the row ends sooner) */
@media (max-aspect-ratio: 1/1) { body.vc-on.touch .hud-tl { max-width: calc(100% - 148px); } body.vc-on.touch.lp-incar .hud-tl { max-width: calc(100% - 200px); } }
@media (max-aspect-ratio: 1/1) and (max-width: 600px) { body.vc-on:not(.touch) .hud-tl { max-width: calc(100% - 148px); } body.vc-on.lp-incar:not(.touch) .hud-tl { max-width: calc(100% - 200px); } }
.vc-mk { display: inline-flex; align-items: center; gap: 4px; margin-left: 7px; vertical-align: -3px; }
.vc-mk .ic { width: 18px; height: 18px; } .vc-mk[data-k="in"] .ic, .vc-mk[data-k="wait"] .ic { opacity: .6; }
.vc-mk .vc-wave { display: inline-flex; color: #1f9d57; }
@keyframes vcWave { to { height: 13px; } } @keyframes vcOpen { to { opacity: .4; } }
@media (prefers-reduced-motion: reduce) { .vc-wave b, #voiceBtn .ic { animation: none !important; } .vc-wave b { height: 10px; } }
`);
