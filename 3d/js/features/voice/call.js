// features/voice/call.js — THE CALLS THEMSELVES (loaded when a group forms, never before). A mesh: one audio-only connection per friend who has ALSO joined
// voice, browser to browser. The relay is only the postman for setting them up:
//   • every snapshot says my voice state (net.js › setVoice): "-" not joined · "<call id>:<0 muted / 1 microphone on / 2 only listening>";
//   • two who have both joined swap fresh keys ("vk": my public key, my friends-id so that a block works), and everything else ("v": how to reach me — that is
//     her internet address) is sealed for that one friend: the others in the group and the relay see letters;
//   • the one whose id sorts first calls. A failed call: once more through the helper server (server/voice.mjs), then calmly now and then.
// Nothing here can change what somebody else's microphone does, and nothing is kept, recorded or measured beyond "how loud, right now".
import { ctx, emit } from "../../core/ctx.js";
import * as NET from "../party/net.js";
import { N } from "../party/net.js";
import * as A from "../../audio.js";
import { keyPair, sharedSecret, seal, open } from "../friends/crypto.js";
import { isBlocked, blockHooks } from "../friends/store.js";
import { blocksReady, askBlocks } from "../friends/server.js";
import { pack, check, unpack } from "./sdp.js";
import { allowed, can } from "./gate.js";
import { prefs, person } from "./prefs.js";

const STUN = "stun:stun.cloudflare.com:3478";
const TICK = 100, GAP = 270, PART = 330;                 // ms · ms between two events (the relay takes 4 a second) · characters of a sealed message per event
const ANSWER_MS = 12000, HICCUP_MS = 4000, LEFT_MS = 20000;
const SID = /^[a-z0-9]{6}$/, PUB = /^[A-Za-z0-9_-]{87}$/, SEALED = /^[A-Za-z0-9_-]{1,400}$/, UID = /^[a-z0-9]{6,10}$/, FID = /^[A-Za-z0-9_-]{4,40}$/;
const now = () => performance.now(), wall = () => Date.now();

export const V = {
    on: false, sid: "", key: null, code: "",
    mic: "off",                    // off (muted) · opening · live · denied · none · busy · never (this browser has no microphone for pages)
    stream: null, track: null, micSrc: null, micAn: null, micTok: 0,
    q: 0, keys: new Map(), told: new Map(), askedBl: -1e9, peers: new Map(), out: [], parts: new Map(), lastOut: 0,
    turn: { ice: null, until: 0, nextAt: 0, asked: 0 }, duck: 1, timer: 0, pcN: 0, sig: "", me: { lvl: 0, till: 0 },
};
const buf = new Float32Array(2048);
const rnd = n => { let s = ""; const b = crypto.getRandomValues(new Uint8Array(n)); for (const x of b) s += "abcdefghjkmnpqrstuvwxyz23456789"[x % 31]; return s; };
const voOf = p => { const v = p && typeof p.vo === "string" && p.vo.length > 1 ? p.vo : ""; return v ? { sid: v.slice(0, 6), st: +v[7] } : null; };
// ── WHO MAY BE HEARD AND REACHED: one rule, `may(uid)`, asked wherever a key, a message, a connection or a sound is about to exist. ─────────
// Her friends-id is on every message of hers, and in her snapshots once they are complete. Until it is known the answer is NO ("not on my list" said about
// somebody without a name was a hole: a blocked player whose id came a second late got a whole call). Every id a player ever showed counts.
const IDS = new Map();                      // uid → Set of friends-ids (kept over a leave: the uid is hers for as long as her tab lives)
function note(uid, f) { if (typeof f !== "string" || !FID.test(f)) return; let s = IDS.get(uid); if (!s) { IDS.set(uid, s = new Set()); if (IDS.size > 200) IDS.delete(IDS.keys().next().value); } if (s.size < 8) s.add(f); }
const idsOf = uid => { const p = N.players.get(uid); if (p && p.x) note(uid, p.x.fid); return IDS.get(uid) || null; };
/** Somebody she blocked. */
export const blocked = uid => { const s = idsOf(uid); if (s) for (const f of s) if (isBlocked(f)) return true; return false; };
/** Nobody is blocked in either direction, and we know that: my list is whole, her id is known, and she hasn't said no (`rec.no`). */
export function may(uid) { const k = V.keys.get(uid); return V.on && allowed() && blocksReady() && !!idsOf(uid) && !blocked(uid) && !(k && k.no); }
const myFid = () => { const p = ctx.player; return p && p.id ? p.id() : ""; };
/** Her block came (or was there): everything between us ends now, what was still waiting to be sent to her is thrown away, and if she already has a key of mine her page is
 *  told, so that it stops calling (sealed; it shows "can't reach", as with any call that fails). */
function refuse(uid) {
    V.out = V.out.filter(o => o.no || o.d.to !== uid);          // (a "no" that is still waiting goes out)
    for (const id of [...V.parts.keys()]) if (id.startsWith(uid)) V.parts.delete(id);
    drop(uid);
    const k = V.keys.get(uid);
    if (k && k.secret && now() - (k.saidNo || -1e9) > 4000) { k.saidNo = now(); send(uid, k, { t: "x" }); }
}
/** The rule over everybody, at once: when the list changes, and ten times a second. */
function enforce() {
    if (!V.on) return;
    for (const uid of new Set([...V.peers.keys(), ...V.keys.keys()])) {
        if (blocked(uid)) { const k = V.keys.get(uid); if (V.peers.has(uid) || (k && !k.saidNo)) refuse(uid); }
        else { const Q = V.peers.get(uid); if (Q && Q.pc && !may(uid)) { shut(Q); Q.st = "fail"; } const k = V.keys.get(uid); if (k && k.saidNo) V.keys.delete(uid); }      // (she lifted her block: from the start, with fresh words)
    }
    changed();
}
blockHooks.push(enforce);
const fidOf = uid => { const p = N.players.get(uid), k = V.keys.get(uid); return (p && p.x && typeof p.x.fid === "string" && p.x.fid) || (k && k.f) || ""; };

// ── joining, leaving ─────────────────────────────────────────────────────
export async function join() {
    if (V.on || !allowed() || !can().call || !N.want) return V.on;
    V.on = true; V.sid = rnd(6); V.code = N.code; V.q = 0;
    if (V.mic !== "live" && V.mic !== "opening") V.mic = can().mic ? "off" : "never";
    say();
    const sid = V.sid;
    let k = null;
    try { k = await keyPair(); } catch (e) { /* below */ }
    if (V.sid !== sid) return false;
    if (!k) { leave(); return false; }
    V.key = k;
    if (!V.timer) V.timer = setInterval(tick, TICK);
    tick();
    return true;
}
/** Every connection ends and the microphone is let go of, now. */
export function leave() {
    closeMic();
    for (const uid of [...V.peers.keys()]) drop(uid);
    V.on = false; V.sid = ""; V.key = null; V.keys.clear(); V.told.clear(); V.out.length = 0; V.parts.clear();
    V.turn.ice = null; V.turn.until = 0; V.turn.asked = 0; V.turn.nextAt = 0;
    clearInterval(V.timer); V.timer = 0; V.duck = 1; A.duckVoice(1);
    say(); changed();
}
/** What my friends' screens read. (Joined or not, a website that could join says so: a friend in the app has nothing there.) */
export function say() {
    NET.setVoice(!allowed() || prefs.off || !can().call ? null : !V.on ? "-" : `${V.sid}:${V.mic === "live" ? 1 : V.mic === "off" || V.mic === "opening" ? 0 : 2}`);
}

// ── the microphone ───────────────────────────────────────────────────────
/** Open it (the browser asks, the first time) → "" or why not. ONLY index.js › tap() calls this: nothing else may ever make her heard. */
export async function openMic() {
    if (!V.on || !allowed()) return "off";
    if (V.mic === "live" || V.mic === "opening") return "";
    if (!can().mic) { V.mic = "never"; say(); changed(); return "never"; }
    V.mic = "opening"; changed();
    const tok = ++V.micTok, base = { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 };
    let st = null, why = "";
    try {
        try { st = await navigator.mediaDevices.getUserMedia({ audio: prefs.micId ? { ...base, deviceId: { exact: prefs.micId } } : base }); }
        catch (e) { if (!prefs.micId || !/Overconstrained|NotFound/.test(e && e.name)) throw e; st = await navigator.mediaDevices.getUserMedia({ audio: base }); }          // (that one is unplugged: any)
    } catch (e) { const n = (e && e.name) || ""; why = /NotAllowed|Security|Permission/.test(n) ? "denied" : /NotFound|Overconstrained/.test(n) ? "none" : "busy"; }
    if (tok !== V.micTok || !V.on || !allowed()) { if (st) for (const t of st.getTracks()) t.stop(); return "off"; }          // (muted again, or gone, while the browser was asking)
    if (why || !st || !st.getAudioTracks()[0]) { V.mic = why || "none"; say(); changed(); wake(); return V.mic; }
    V.stream = st; V.track = st.getAudioTracks()[0]; V.mic = "live";
    V.track.onended = () => { if (V.track && V.track.readyState === "ended") lost(); };          // (unplugged, a phone call took it: she is muted, and sees it)
    // (an iPhone only silences it for a phone call and gives it back afterwards by itself: not here. Muted, until she taps)
    V.track.onmute = () => { const t = V.track; setTimeout(() => { if (t && t === V.track && t.muted) lost(); }, 600); };
    session("play-and-record");
    const ac = A.sharedAudio();
    if (ac) try { V.micSrc = ac.createMediaStreamSource(st); V.micAn = ac.createAnalyser(); V.micAn.fftSize = 2048; V.micSrc.connect(V.micAn); } catch (e) { V.micSrc = V.micAn = null; }
    for (const Q of V.peers.values()) feed(Q);
    say(); changed(); wake();
    return "";
}
/** Muted: nothing is sent and the microphone is given back (the browser's recording light goes out). */
export function closeMic() {
    V.micTok++;
    const t = V.track, was = V.mic;
    V.track = null;
    if (t) { t.onended = t.onmute = null; t.enabled = false; }
    for (const Q of V.peers.values()) feed(Q);
    if (V.stream) for (const x of V.stream.getTracks()) x.stop();
    if (V.micSrc) try { V.micSrc.disconnect(); } catch (e) { /* gone */ }
    V.stream = V.micSrc = V.micAn = null; V.me.lvl = 0; V.me.till = 0;
    if (was === "live" || was === "opening") { V.mic = "off"; session("auto"); wake(); }
}
/** The microphone went away by itself: muted, and index.js says so. */
function lost() { mute(); emit("voice:lost", {}); }
export function mute() { closeMic(); say(); changed(); }
function feed(Q) { if (Q.sender) Q.sender.replaceTrack(may(Q.uid) ? V.track : null).catch(() => { /* the call just ended */ }); }
/** An iPhone changes the way its sound goes when a page opens or closes the microphone, and may leave the game's own sound asleep: woken, now and a moment later. */
function wake() { for (const ms of [0, 350, 1200]) setTimeout(() => { if (A.audio.started && !document.hidden && !A.audioHeld()) A.unlockAudio(); }, ms); }
function session(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) { /* only Safari has it */ } }

// ── one friend's call ────────────────────────────────────────────────────
function peer(uid, sid) {
    const Q = { uid, sid, pc: null, n: 0, theirN: 0, g: 0, sender: null, st: "wait", since: now(), at: 0, tries: 0, keyAt: 0, keyGap: 3000, downAt: 0, askAt: 0, helped: false, v: 1,
        el: null, src: null, gain: null, an: null, track: null, lvl: 0, till: 0, chain: Promise.resolve() };
    V.peers.set(uid, Q);
    return Q;
}
function shut(Q) {
    if (Q.pc) { const pc = Q.pc; Q.pc = null; pc.onconnectionstatechange = pc.ontrack = null; try { pc.close(); } catch (e) { /* gone */ } }
    for (const k of ["src", "gain", "an"]) { if (Q[k]) try { Q[k].disconnect(); } catch (e) { /* gone */ } Q[k] = null; }
    if (Q.el) { try { Q.el.pause(); Q.el.srcObject = null; } catch (e) { /* gone */ } Q.el = null; }
    Q.track = Q.sender = null; Q.lvl = 0; Q.till = 0; Q.downAt = 0;
}
function drop(uid) { const Q = V.peers.get(uid); if (Q) { shut(Q); Q.dead = true; V.peers.delete(uid); } }
const caller = uid => N.uid < uid;
const secretOf = Q => { const k = V.keys.get(Q.uid); return k && k.s === Q.sid ? k.secret : null; };
const inLine = (Q, fn) => { Q.chain = Q.chain.then(() => (Q.dead || !V.on ? null : fn())).catch(e => { if (!Q.dead && V.on) { Q.err = String((e && e.message) || e).slice(0, 120); Q.at = Math.min(Q.at || Infinity, now() + 3000); } }); return Q.chain; };

function helperReady() { return !!V.turn.ice && V.turn.until > wall() + 20000; }
function servers(Q) {
    const out = ctx.TEST ? [] : [{ urls: STUN }];          // (a test never talks to the world outside)
    if (Q.helped && helperReady()) { out.push(...V.turn.ice); Q.until = V.turn.until; }
    return out;
}
function newPc(Q) {
    shut(Q);
    if (!may(Q.uid)) throw new Error("may not");          // (no connection object, whoever asked for it)
    const pc = Q.pc = new RTCPeerConnection({ iceServers: servers(Q), bundlePolicy: "max-bundle", rtcpMuxPolicy: "require", iceTransportPolicy: Q.helped && ctx.voiceRelayOnly ? "relay" : "all" });
    pc.ontrack = e => { if (Q.pc !== pc || !e.track || e.track.kind !== "audio") return; if (!may(Q.uid)) { enforce(); return; } Q.track = e.track; hear(Q); };
    pc.onconnectionstatechange = () => {
        if (Q.pc !== pc) return;
        const s = pc.connectionState;
        if (s === "connected") { Q.st = "on"; Q.tries = 0; Q.downAt = 0; Q.at = 0; Q.since = now(); }
        else if (s === "disconnected") Q.downAt = Q.downAt || now();
        else if (s === "failed") Q.downAt = Q.downAt || now() - HICCUP_MS;
        changed();
    };
    return pc;
}
function gathered(pc, ms) {
    return new Promise(res => {
        if (pc.iceGatheringState === "complete") { res(); return; }
        const done = () => { clearTimeout(t); pc.removeEventListener("icegatheringstatechange", look); res(); }, look = () => { if (pc.iceGatheringState === "complete") done(); }, t = setTimeout(done, ms);
        pc.addEventListener("icegatheringstatechange", look);
    });
}
/** The calling side: a new call, or (again) the same one on a new road after a hiccup. */
function call(Q, again = false) {
    return inLine(Q, async () => {
        const secret = secretOf(Q);
        if (!secret) return;
        again = again && !!Q.pc && Q.st !== "wait" && Q.pc.signalingState !== "closed";
        let pc = Q.pc;
        if (!again) {
            pc = newPc(Q); Q.n = (V.pcN = Math.max(V.pcN + 1, Math.floor(wall() / 100) % 1e9)); Q.g = 0; if (Q.st !== "fail") Q.st = "call";
            Q.sender = pc.addTransceiver("audio", { direction: "sendrecv" }).sender; feed(Q);
        } else if (Q.helped) try { pc.setConfiguration({ ...pc.getConfiguration(), iceServers: servers(Q) }); } catch (e) { /* the old ones will do */ }
        if (pc.signalingState === "have-local-offer") await pc.setLocalDescription({ type: "rollback" });
        const g = ++Q.g;
        Q.at = now() + ANSWER_MS;
        await pc.setLocalDescription(await pc.createOffer(again ? { iceRestart: true } : undefined));
        await gathered(pc, Q.helped ? 3500 : 1800);
        const o = Q.pc === pc && pack(pc.localDescription.sdp);
        if (o) post(Q, { t: "o", p: Q.n, g, r: again ? 1 : 0, o });
        Q.at = now() + ANSWER_MS;
        changed();
    });
}
function onOffer(Q, m) {
    return inLine(Q, async () => {
        const o = check(m.o);
        if (!o || !Number.isInteger(m.p) || !Number.isInteger(m.g) || o.s !== "b" || (m.p === Q.theirN && m.g <= Q.g)) return;
        const fresh = m.p !== Q.theirN || !Q.pc;
        if (fresh && m.r) { post(Q, { t: "n", p: m.p }); return; }                     // (her side holds a call mine no longer has: from the start, please)
        const pc = fresh ? newPc(Q) : Q.pc;
        if (fresh) { Q.theirN = m.p; Q.v = 1; if (Q.st !== "fail") Q.st = "call"; Q.since = Q.since || now(); }
        else if (Q.helped) try { pc.setConfiguration({ ...pc.getConfiguration(), iceServers: servers(Q) }); } catch (e) { /* the old ones will do */ }
        Q.g = m.g; Q.at = now() + ANSWER_MS;
        await pc.setRemoteDescription({ type: "offer", sdp: unpack(o, ++Q.v) });
        const tr = pc.getTransceivers()[0];
        if (tr) { tr.direction = "sendrecv"; Q.sender = tr.sender; feed(Q); }
        await pc.setLocalDescription(await pc.createAnswer());
        await gathered(pc, Q.helped ? 3500 : 1800);
        const a = Q.pc === pc && pack(pc.localDescription.sdp);
        if (a) post(Q, { t: "a", p: m.p, g: m.g, o: a });
        changed();
    });
}
function onAnswer(Q, m) {
    return inLine(Q, async () => {
        const o = check(m.o);
        if (!o || o.s === "b" || !Q.pc || m.p !== Q.n || m.g !== Q.g || Q.pc.signalingState !== "have-local-offer") return;
        await Q.pc.setRemoteDescription({ type: "answer", sdp: unpack(o, ++Q.v) });
        Q.at = Q.pc.connectionState === "connected" ? 0 : now() + ANSWER_MS;
    });
}
/** It didn't work: the helper server if we may, and patience that grows. */
function failed(Q) {
    Q.tries++; Q.downAt = 0;
    if (Q.tries >= 2) { Q.st = "fail"; changed(); }
    helper().then(ok => {
        if (Q.dead || !V.on) return;
        if (ok) Q.helped = true;
        const first = ok && Q.tries <= 2;
        if (caller(Q.uid)) { if (first) call(Q); else { shut(Q); Q.at = now() + Math.min(60000, 4000 * 2 ** Q.tries); } }
        else { shut(Q); Q.at = now() + Math.min(90000, ANSWER_MS + 4000 * 2 ** Q.tries); if (ok || Q.tries > 1) please(Q); }
    });
    Q.at = now() + ANSWER_MS;
}
/** The calling side is asked for one: it didn't work for her, so it didn't work. (Her asking doesn't jump my growing patience, unless she brings the helper server.) */
function asked(Q, helped) {
    if (now() - Q.askAt < 4000 || (Q.pc && Q.st === "call" && now() < Q.at - 4000) || (!helped && Q.tries > 2)) return;
    Q.askAt = now();
    if (Q.st !== "on" && Q.st !== "again") { Q.tries++; if (Q.tries >= 2) Q.st = "fail"; changed(); }
    call(Q, Q.st === "on" && !helped);
}
/** The answering side can't start a call: it asks for one. */
function please(Q, keepOn = false) { if (now() - Q.askAt < 5000) return; Q.askAt = now(); post(Q, keepOn ? { t: "r", k: 1 } : { t: "r", h: Q.helped ? 1 : 0 }); }

/** A credential for the helper server (it lives half an hour) → true when there is one. */
let asking = null;
function helper(fresh = false) {
    const T = V.turn, p = ctx.player;
    if (helperReady() && !fresh) return Promise.resolve(true);
    if (asking) return asking;
    if (wall() < T.nextAt || !p || !p.id || !NET.askHelper(p.id(), p.secret())) return Promise.resolve(helperReady());
    T.asked++;
    return (asking = new Promise(res => { T.res = res; setTimeout(() => { if (T.res === res) { T.nextAt = wall() + 600000; res(helperReady()); } }, 15000); }).then(ok => { asking = null; T.res = null; return ok; }));
}
export function helperAnswer(m) {
    const T = V.turn;
    if (!T.res) return;
    const ice = m.ok === 1 && Array.isArray(m.ice) ? m.ice.slice(0, 2).filter(s => s && Array.isArray(s.urls) && s.urls.length && s.urls.length <= 4 && s.urls.every(u => typeof u === "string" && (/^turns?:[a-z0-9.-]+\.cloudflare\.com:\d+(\?transport=(udp|tcp))?$/.test(u) || (ctx.TEST && /^turn:127\.0\.0\.1:\d+(\?transport=udp)?$/.test(u))))
        && typeof s.username === "string" && typeof s.credential === "string").map(s => ({ urls: s.urls, username: s.username, credential: s.credential })) : [];
    if (ice.length) { T.ice = ice; T.until = wall() + Math.max(60, Math.min(1800, +m.ttl || 0)) * 1000; T.nextAt = wall() + 30000; }
    else T.nextAt = wall() + (/^(wait|alone|down)$/.test(m.why) ? 30000 : 900000);
    T.res(helperReady());
}

// ── hearing ──────────────────────────────────────────────────────────────
function hear(Q) {
    const ac = A.sharedAudio();
    if (!Q.track || Q.src || !ac || !may(Q.uid)) return;                                          // (no sound before her first tap on the page: tick() tries again)
    try {
        const st = new MediaStream([Q.track]);
        Q.el = new Audio(); Q.el.muted = true; Q.el.srcObject = st; Q.el.play().catch(() => { /* it only has to be there: some browsers hand out no sound otherwise */ });
        Q.src = ac.createMediaStreamSource(st); Q.gain = ac.createGain(); Q.an = ac.createAnalyser(); Q.an.fftSize = 2048;
        Q.gain.gain.value = 0;
        Q.src.connect(Q.an); Q.src.connect(Q.gain); Q.gain.connect(ac.destination);          // (beside the game's sound, not in it: with the sound off, or stepped back, a friend stays as loud)
        loud(Q);
    } catch (e) { Q.err = "sound: " + String((e && e.message) || e).slice(0, 80); Q.src = null; }
}
function loud(Q) { if (Q.gain) { const p = person(fidOf(Q.uid) || Q.uid), ac = A.sharedAudio(); Q.gain.gain.setTargetAtTime(p.mute || !may(Q.uid) ? 0 : 1.5 * prefs.vol * p.vol, ac.currentTime, 0.03); } }
export function relevel() { for (const Q of V.peers.values()) loud(Q); changed(); }
function level(an) { an.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; return Math.sqrt(s / buf.length); }
const TALK = 0.012, HOLD = 380;

// ── the post ─────────────────────────────────────────────────────────────
function post(Q, body) { const k = V.keys.get(Q.uid); if (secretOf(Q) && may(Q.uid)) send(Q.uid, k, body, Q); }
function send(uid, k, body, Q = null) {
    const my = V.sid, sid = k.s;
    seal(k.secret, { a: my, b: sid, q: ++V.q, ...body }).then(x => {
        if (V.sid !== my || (Q && (Q.dead || !may(uid)))) return;
        const g = rnd(4), n = Math.ceil(x.length / PART);
        for (let i = 0; i < n; i++) V.out.push({ k: "v", no: body.t === "x", d: { to: uid, s: my, g, i, n, x: x.slice(i * PART, (i + 1) * PART) } });
    });
}
/** My key, for ONE friend, and only when the rule allows her: with it she could call. (It went to the whole group at once: a blocked player got it too, and her page called.) */
function sendKey(to, want) { const f = myFid(); if (V.key && may(to) && FID.test(f)) { V.told.set(to, now()); V.out.unshift({ k: "vk", d: { to, s: V.sid, k: V.key.pub, f, ...(want ? { w: 1 } : {}) } }); } }
/** "Who are you?": my friends-id for hers, before anything else. */
function askWho(to, want) { const f = myFid(); if (FID.test(f)) V.out.unshift({ k: "vf", d: { to, s: V.sid, f, ...(want ? { w: 1 } : {}) } }); }
/** "party:rel" (net.js): what came for me. */
export function onRel({ uid, k, d }) {
    if (!V.on || !V.key || (k !== "vk" && k !== "v" && k !== "vf") || !UID.test(uid) || (d.to != null && d.to !== N.uid) || !SID.test(d.s)) return;
    note(uid, d.f);
    if (k === "vf") { if (d.w === 1 && !blocked(uid) && now() - (V.told.get("?" + uid) || -1e9) > 1500) { V.told.set("?" + uid, now()); askWho(uid, false); } return; }
    if (k === "vk") {
        if (typeof d.k !== "string" || !PUB.test(d.k)) return;
        const old = V.keys.get(uid), f = typeof d.f === "string" && FID.test(d.f) ? d.f : "";
        if (blocked(uid)) { refuse(uid); return; }                    // (no key back)
        if (old && old.s === d.s) old.no = false;                     // (she asks again: her block is lifted)
        if (!old || old.s !== d.s || old.k !== d.k) {
            const rec = { s: d.s, k: d.k, f, secret: null, last: 0, said: old && old.s === d.s ? old.said : 0 }, my = V.key.priv;
            V.keys.set(uid, rec);
            sharedSecret(my, d.k).then(sec => { if (V.keys.get(uid) === rec) { rec.secret = sec; tick(); } });
        }
        const rec = V.keys.get(uid);
        if (d.w === 1 && now() - (rec.said || -1e9) > 1500 && now() - (V.told.get(uid) || -1e9) > 2500) { rec.said = now(); sendKey(uid, false); }
        return;
    }
    if (d.to !== N.uid || typeof d.g !== "string" || !/^[a-z0-9]{4}$/.test(d.g) || !Number.isInteger(d.n) || d.n < 1 || d.n > 5 || !Number.isInteger(d.i) || d.i < 0 || d.i >= d.n || typeof d.x !== "string" || !SEALED.test(d.x)) return;
    const id = uid + d.s + d.g;
    let P = V.parts.get(id);
    if (!P) { P = { at: now(), n: d.n, x: [] }; V.parts.set(id, P); if (V.parts.size > 40) V.parts.delete(V.parts.keys().next().value); }
    if (P.n !== d.n) return;
    P.x[d.i] = d.x;
    for (let i = 0; i < P.n; i++) if (!P.x[i]) return;
    V.parts.delete(id);
    const key = V.keys.get(uid);
    if (!key || !key.secret || key.s !== d.s) return;
    if (blocked(uid)) { refuse(uid); return; }                        // (she still calls: told once more)
    open(key.secret, P.x.join("")).then(m => {
        if (!m || m.a !== d.s || m.b !== V.sid || !Number.isInteger(m.q) || m.q <= key.last || !V.on) return;          // (not hers, not for this call of mine, or said before)
        key.last = m.q;
        const Q = V.peers.get(uid);
        if (m.t === "x") { key.no = true; if (Q) { Q.st = "fail"; shut(Q); } V.out = V.out.filter(o => o.d.to !== uid); changed(); return; }          // (she doesn't want a call with me: none, until she asks for one)
        if (!Q || Q.sid !== d.s) return;
        if (!may(uid)) { enforce(); return; }
        if (m.t === "o" && !caller(uid)) onOffer(Q, m);
        else if (m.t === "a" && caller(uid)) onAnswer(Q, m);
        else if (m.t === "n" && caller(uid)) { if (m.p === Q.n) call(Q); }
        else if (m.t === "r" && caller(uid)) asked(Q, m.h === 1);
    });
}

// ── ten times a second ───────────────────────────────────────────────────
function tick() {
    if (!V.on) return;
    if (!allowed() || prefs.off || !N.want || N.code !== V.code) { leave(); return; }
    if (!V.key) return;
    const t = now();
    enforce();
    if (!blocksReady() && t - V.askedBl > 5000) { V.askedBl = t; askBlocks(); }
    // who is there to talk to
    for (const [uid, Q] of V.peers) {
        const p = N.players.get(uid), vo = voOf(p);
        if ((p && (!vo || vo.sid !== Q.sid)) || (p && p.left && t - p.leftAt > LEFT_MS) || (!p && !(Q.pc && Q.pc.connectionState === "connected" && !N.connected))) drop(uid);
    }
    for (const [uid, p] of N.players) { const vo = voOf(p); if (vo && !p.left && !V.peers.has(uid) && UID.test(uid) && !blocked(uid)) peer(uid, vo.sid); }
    let talk = false;
    for (const Q of V.peers.values()) {
        if (!idsOf(Q.uid)) { if (t >= Q.keyAt) { askWho(Q.uid, true); Q.keyAt = t + 2500; } if (t - Q.since > 25000) Q.st = "fail"; continue; }
        if (!may(Q.uid)) { if (t - Q.since > 25000) Q.st = "fail"; continue; }
        if (!Q.known) { Q.known = true; Q.keyAt = 0; }
        const key = V.keys.get(Q.uid), secret = secretOf(Q);
        if (!secret) { if (t >= Q.keyAt && !(key && key.s === Q.sid && !key.secret && key.k)) { sendKey(Q.uid, true); Q.keyAt = t + Q.keyGap; Q.keyGap = Math.min(20000, Q.keyGap * 1.6); } if (Q.st === "wait" && t - Q.since > 25000) Q.st = "fail"; continue; }
        const pc = Q.pc, st = pc ? pc.connectionState : "";
        if (st === "connected") Q.st = "on";
        if (!pc && caller(Q.uid) && !Q.busy && t >= Q.at) { Q.busy = true; call(Q).then(() => { Q.busy = false; }); }
        else if (Q.downAt && t - Q.downAt > HICCUP_MS && Q.st === "on") {              // (a hiccup that stays: the same call, another road)
            Q.downAt = 0; Q.st = "again"; Q.at = t + ANSWER_MS;
            if (caller(Q.uid)) call(Q, true); else please(Q);
        } else if (Q.st !== "on" && Q.st !== "wait" && Q.at && t > Q.at && (pc || !caller(Q.uid))) failed(Q);
        else if (st === "failed" && Q.st !== "on" && Q.at && t > Q.at - ANSWER_MS + 1500) failed(Q);          // (it knows already: no need to wait for the clock)
        else if (Q.st === "wait" && !caller(Q.uid) && t - Q.since > ANSWER_MS) { Q.st = "call"; Q.at = t; }
        if (Q.track && !Q.src) hear(Q);
        if (Q.an) { Q.lvl = level(Q.an); if (Q.lvl > TALK) Q.till = t + HOLD; if (Q.till > t && !person(fidOf(Q.uid) || Q.uid).mute) talk = true; }
        if (Q.helped && Q.st === "on" && Q.until && Q.until - wall() < 300000 && t > (Q.renewAt || 0)) {          // (its half hour is nearly over: a new credential, the call moves over without a gap)
            Q.renewAt = t + 60000; helper(V.turn.until - wall() < 300000).then(() => { if (!Q.dead && Q.st === "on" && V.turn.until - wall() > 300000) { if (caller(Q.uid)) call(Q, true); else please(Q, true); } });
        }
    }
    if (V.micAn) { V.me.lvl = level(V.micAn); if (V.me.lvl > TALK) V.me.till = t + HOLD; }
    // the game steps back under a voice, and comes back slower than it went
    const want = talk ? 0.5 : 1;
    if (V.duck !== want) { V.duck += (want - V.duck) * (talk ? 0.45 : 0.18); if (Math.abs(want - V.duck) < 0.02) V.duck = want; A.duckVoice(V.duck); }
    // the post, at the relay's pace
    while (V.out.length && !V.out[0].no && blocked(V.out[0].d.to)) V.out.shift();          // (the last door: nothing but "no" ever leaves for her)
    if (V.out.length && t - V.lastOut >= GAP && N.connected) { if (NET.sendRel(V.out[0].k, V.out[0].d)) V.out.shift(); V.lastOut = t; }
    for (const [id, P] of V.parts) if (t - P.at > 15000) V.parts.delete(id);
    changed();
}
/** Something a screen shows is different → one event. */
function changed() {
    let s = V.on + V.mic + (V.me.till > now());
    for (const Q of V.peers.values()) s += Q.uid + Q.st + (Q.till > now());
    if (s !== V.sig) { V.sig = s; emit("voice:change", {}); }
}

/** The page came back (from another app, another tab): what broke meanwhile is mended at once. */
export function back() {
    if (!V.on) return;
    wake();
    for (const Q of V.peers.values()) { const s = Q.pc && Q.pc.connectionState; if (s === "disconnected" || s === "failed") Q.downAt = now() - HICCUP_MS; if (Q.el && Q.el.paused) Q.el.play().catch(() => {}); if (Q.st === "fail") Q.at = Math.min(Q.at, now()); }
}
/** Seen from outside: "" (she isn't in voice / can't be) · wait · on · fail. */
export function stateOf(uid) { const Q = V.peers.get(uid); return !Q ? "" : Q.st === "on" || Q.st === "again" ? "on" : Q.st === "fail" ? "fail" : "wait"; }
export const talking = uid => { const Q = V.peers.get(uid); return !!Q && Q.till > now(); };
export const iTalk = () => V.me.till > now();
/** Tests + the 🐞 report's kind of look: no addresses, no keys. */
export const debug = () => ({ on: V.on, mic: V.mic, sid: V.sid, track: V.track ? V.track.readyState : "", asked: V.turn.asked, helper: helperReady(), out: V.out.length, duck: V.duck, me: V.me.lvl,
    peers: [...V.peers.values()].map(Q => ({ uid: Q.uid, sid: Q.sid, st: Q.st, pc: Q.pc ? Q.pc.connectionState : "", n: Q.n || Q.theirN, g: Q.g, lvl: Q.lvl, gain: Q.gain ? Q.gain.gain.value : -1, tries: Q.tries, helped: Q.helped, err: Q.err || "", sending: !!(Q.sender && Q.sender.track) })) });
