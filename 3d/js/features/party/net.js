// features/party — the party session over the Shared Road relay (protocol v1,
// MULTIPLAYER.md): a dumb relay that fans out `d` verbatim, ≤ 8 state msgs/s
// per client, ≤ 2 KB frames, ids per connection. Everything party-specific
// rides inside `d`; the server needs no changes.
//
//  • identity  — a stable uid per tab (sessionStorage) + a session id per page
//                load; the relay's join `name` carries "Rider name|uid" so a
//                peer is known the instant it joins. A reconnect gets a new
//                relay id but keeps its uid → same slot, same car.
//  • snapshots — ~7 Hz while driving (4 Hz in menus): seq number + sender's
//                party clock + pose along the ROAD (s, d, speeds in m per
//                party-second) + profile + flags. Client-side sliding window
//                keeps us under the relay's 8/s limit.
//  • clock     — NTP-style echo against the host (cq → cr in the host's next
//                snapshot, hold time subtracted, min-RTT filter); the client
//                slews ≤ 5 % so the party clock never jumps or runs backwards.
//                The host's clock IS the party clock; a new host keeps the
//                timeline it was synced to.
//  • host      — the host's snapshot carries H = { e: epoch, r: roster, A:
//                activity state, ak: acks, cr: clock replies }. State, not
//                deltas: every host snapshot is the whole truth, so a lost
//                packet costs nothing and a late joiner is current at once
//                (the relay's hello replays everyone's last `d`).
//  • events    — client → host "reliable" events ride in `ev` in every
//                snapshot until the host acks them (ak[uid] = highest nonce);
//                handlers are idempotent so a new host may safely re-run them.
//                Ephemeral broadcasts (emotes, chat, waves) ride in `bc` for
//                ~1.5 s and are de-duplicated per sender.
//  • election  — host silent > 4 s AND for 20 of my own frames (one long stall
//                of a crawling page isn't a dead host) → the first FRESH uid in
//                the roster order claims epoch + 1; higher epoch wins, ties go to
//                roster order. The old host steps down if it comes back.
//                A race / trip that has just started has more patience (startGrace): every page builds its road then, a phone can stand
//                still for seconds, and nobody needs the host before the first finish. Whoever takes over still handles what SHE had told
//                the silent one, and a host who is replaced tells the new one what only she knew (N.own): a finish is never lost.
//  • heartbeat — a page whose frames don't come (the graphics chip is busy building shaders) still says "I'm here" once a second,
//                without a pose (beat), for at most 15 s.
import { ctx, emit } from "../../core/ctx.js";
import { shared } from "../../core/save.js";
import { watch } from "../../core/line.js";
import { shiftSnap, shiftA } from "./laps.js";

const QS = new URLSearchParams(location.search);
export const RELAY = (ctx.TEST && QS.get("mpurl")) || "wss://lulu-shared-road.lulu-boats-1f4cdd.workers.dev";
export const CODE_ABC = "ABCDEFGHJKMNPQRTWXYZ";      // 20 letters nobody misreads (no I L O S U V)
export const CODE_LEN = 4;
export const MAX_PLAYERS = 8;
const ROOM_PREFIX = "LP3";                            // a digit inside → never a Shared Road friend room (letters only)
const PV = 1;
export const NAMES = [
    "Cholent Boy", "Rugelach Queen", "Bubby's Favorite", "Kugel Kid",
    "Shabbos Racer", "Babka Baron", "Gefilte Ghost", "Mitzvah Machine",
    "Sheitel Slayer", "Dreidel Daredevil", "Latke Legend", "Schmaltz Speedster",
];

export const now = () => performance.now();
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function randId(n) { let s = ""; for (let i = 0; i < n; i++) s += "abcdefghjkmnpqrstuvwxyz23456789"[rint(0, 30)]; return s; }
export function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

/** Allowed to touch the network at all? (test runs must opt in with &enable=party) */
/** (a ?test page only ever talks to a relay the test points it at — &mpurl= — never the real one) */
export function allowed() { return typeof WebSocket !== "undefined" && !!RELAY && (!ctx.TEST || (ctx.enabled("party") && !!QS.get("mpurl"))); }
export function validCode(c) { return typeof c === "string" && c.length === CODE_LEN && [...c].every(ch => CODE_ABC.includes(ch)); }
export function worldSeed() { return hashStr("world:" + N.code); }
export function newCode() { let c = ""; for (let i = 0; i < CODE_LEN; i++) c += CODE_ABC[rint(0, CODE_ABC.length - 1)]; return c; }

// ── identity (stable per tab: a reload rejoins as the same player) ───────
function loadUid() {
    try { const u = sessionStorage.getItem("luluPartyUid"); if (u && /^[a-z0-9]{6,10}$/.test(u)) return u; } catch (e) { /* private mode */ }
    const u = randId(8);
    try { sessionStorage.setItem("luluPartyUid", u); } catch (e) { /* fine */ }
    return u;
}

// ── the session ──────────────────────────────────────────────────────────
export const N = {
    uid: loadUid(), si: randId(4),
    want: false, sock: null, connected: false, rid: null, code: "", room: "",
    joinedAt: 0, connectedAt: 0, everConnected: false, reconnectAt: 0, backoff: 500, attempts: 0,
    players: new Map(),          // uid → remote player
    byRid: new Map(),            // relay id → uid
    host: null, epoch: 0, roster: [], A: { v: 0, k: "lobby", id: 0 }, isHost: false,
    seq: 0, sendT: 0, sends: [], urgent: false, lastSendAt: 0,
    evNonce: Math.floor((Date.now() - 1.78e12) / 100),      // (from the time, never from 0: after a reload she has the same uid, and the host drops every number it has already seen: nothing she told it arrived any more)
    pending: [],                 // my reliable events → host
    own: [],                     // …the last few of the game's own, sent or handled by me: told again if a new host never heard them
    silentTicks: 0,              // frames the host's been silent (takeover hysteresis)
    bcNonce: rint(1, 1e6), bcast: [],
    seen: {}, acks: {},          // host: processed nonces per uid
    replies: [],                 // host: clock replies to send
    profile: { n: "", sk: "pink", hn: "beep", hc: "", hs: "", dc: "", rd: 0 },
    mode: 0, flags: 0, pose: null, extra: null,
    xk: {},                      // per-feature extras (presence, foot pose, parked car, cops…) merged into d.x with `extra`
    full: false, lost: false, hostSince: 0,
};
// clock
// 🕐 (ci/partyclock) Two sources, one timeline. With a relay that tells the time (below: SV, its clock measured on the
// party's own socket, on this page and the host's): the party clock IS the relay's clock minus the host's base `wb`
// (H.wb) — server-stamped, one hop to the relay instead of two to the host, and a busy host's frame can't skew it.
// Otherwise (an old relay, ⚙️ online play off): the NTP-style echo against the host, the fastest round trip of the last
// ten. Either way: while nothing timed is running (the lobby) the clock JUMPS to its best estimate; during an activity it
// slews ≤ 5 % (never backwards). `settled` = synced + caught up (+ ≥ 4 echoes on the old path) — every snapshot carries
// it (d.ck) and the host holds a start until every screen says so (index.js "getting everyone in sync…").
const C = { off: 0, target: 0, synced: false, samples: [], nextPing: 0, nonce: 0, pend: new Map(), wb: null, hwb: null, world: false, settled: false, hostLive: false };
export function clock() { return now() + C.off; }
export const clockSynced = () => C.synced;
export const clockSettled = () => C.settled;
export const clockState = C;          // (tests: clockState.hold = true → this page never says it's settled)
export const clockInfo = () => ({ srv: SV.synced, srvRtt: SV.rtt, srvPings: SV.sent, off: C.off, target: C.target, synced: C.synced, settled: C.settled, world: C.world, wb: N.isHost ? C.wb : C.hwb, samples: C.samples.length, rtt: C.samples.length ? Math.min(...C.samples.map(s => s.rtt)) : -1 });
// The RELAY's clock, measured on the party's own socket (the relay answers any socket's "pi" with "po" + `st`, its ms —
// server/world.mjs step 1): the fastest round trip of the last 5 minutes wins. 6 quick pings on each connect, one every
// 0.4 s while this page's party clock hasn't settled, then one a minute (≈ 66 relay messages a player-hour). An older
// relay never answers with `st` → null, and the party keeps the echo against the host.
const SV = { off: 0, synced: false, samples: [], piN: 0, piAt: 0, piWall: 0, quick: 0, nextAt: 0, sent: 0, rtt: -1 };
function srvSample(st, rtt, at) {
    if (typeof st !== "number" || !isFinite(st) || !(rtt >= 0) || rtt > 5000) return;
    const t = Date.now();
    SV.samples.push({ off: st + rtt / 2 - at, rtt, at: t });
    SV.samples = SV.samples.filter(x => t - x.at < 300000).slice(-12);
    let best = null;
    for (const x of SV.samples) if (!best || x.rtt < best.rtt) best = x;
    SV.off = best.off; SV.rtt = best.rtt; SV.synced = true;
}
/** 📶 The line watched (core/line.js): friends are here and it says nothing for 5 s, or the phone changed networks → one ping; no answer → a new socket. */
const LINE = watch({
    open: () => !!N.sock && N.connected,
    ask() { SV.piAt = now(); SV.piWall = Date.now(); SV.sent++; rawSend({ t: "pi", n: "p" + (++SV.piN) }); },
    dead() { const s = N.sock; N.backoff = 500; onClose(); N.reconnectAt = 0; try { s.onclose = s.onmessage = null; s.close(); } catch (e) { /* gone */ } },
    closed() { if (N.want) { N.backoff = 500; N.reconnectAt = 0; } },
});
export const lineInfo = () => ({ asks: LINE.asks, deaths: LINE.deaths });
const company = () => { for (const p of N.players.values()) if (!p.left) return true; return false; };
function srvPing(t) {
    if (!N.connected || (SV.piAt && t - SV.piAt < 3000) || t < SV.nextAt) return;
    SV.piAt = t; SV.piWall = Date.now(); SV.sent++;
    rawSend({ t: "pi", n: "p" + (++SV.piN) });
    SV.nextAt = t + (SV.quick > 0 || !C.settled ? 400 : 60000);
    if (SV.quick > 0) SV.quick--;
}
/** The relay's clock (ms), measured well enough (≥ 3 round trips, the best under 250 ms) — else null. */
function worldNow() {
    if (!SV.synced || SV.samples.length < 3 || !(SV.rtt < 250)) return null;
    return Date.now() + SV.off;
}

export function myName() { const n = shared.get().mpName; return NAMES.includes(n) ? n : NAMES[0]; }
export function setMyName(n) { if (NAMES.includes(n)) shared.update(s => { s.mpName = n; }); N.urgent = true; }

// ── connection ───────────────────────────────────────────────────────────
function sockOpen() { return !!N.sock && N.sock.readyState === 1; }
function rawSend(obj) {
    try { if (sockOpen()) { N.sock.send(JSON.stringify(obj)); return true; } } catch (e) { /* offline is fine */ }
    return false;
}

/** For a page that loads again (a phone throws it away while she sends the link from another app): which group she is in, when she last was, and whether
 *  she was still waiting there for the first friend. (Said again while she plays: it was only the moment she joined, and after a quarter of an hour a reload
 *  took her out of the group.) */
function remember() { N.memAt = now(); try { sessionStorage.setItem("luluParty", JSON.stringify({ code: N.code, at: Date.now(), w: N.expect ? 0 : 1 })); } catch (e) { /* fine */ } }
/** Start (or rejoin) party `code`. host = true: I'm creating it. back = { w }: I was in it a moment ago, the page loaded again (w: nobody had come yet). */
export function start(code, host, back = null) {
    if (!allowed() || !validCode(code)) return false;
    const over = N.want || N.justLeft;          // (straight from one group into another: also ▶ Join, which leaves and joins in one breath)
    stop(false);
    if (!shared.get().mpName || !NAMES.includes(shared.get().mpName)) shared.update(s => { s.mpName = NAMES[rint(0, NAMES.length - 1)]; });
    // (expect: a joiner expects friends there — a group of one she joined dissolves by itself, index.js › soloTick; the
    //  one who hosts may wait alone for her first friend)
    Object.assign(N, { want: true, expect: back ? !back.w : !host, back: !!back, code, room: ROOM_PREFIX + code + (ctx.region && ctx.region.abroad ? "IL" : ""), connected: false, rid: null, joinedAt: now(), connectedAt: 0, everConnected: false,
        reconnectAt: 0, backoff: 500, attempts: 0, host: null, epoch: 0, roster: [], A: { v: 0, k: "lobby", id: 0 }, isHost: false,
        pending: [], own: [], bcast: [], seen: {}, acks: {}, replies: [], full: false, lost: false, xk: over ? N.xk : {} });
    // (xk: every feature says a thing once and then only when it changes. Straight from one group into the next none of them sees a moment
    //  without a group, so an empty line stayed empty: her new friends saw no clothes, no pet, no home of hers until she changed something.
    //  Whoever forgets on "party:status" what it has sent takes it off the line there itself)
    N.players.clear(); N.byRid.clear();
    C.synced = false; C.samples.length = 0; C.pend.clear(); C.nextPing = 0; C.hostLive = false;
    if (host) becomeHost(1, true);
    remember();
    openSocket();
    emit("party:status", { want: true });
    return true;
}

/** Leave the party (forget = don't auto-rejoin on reload). */
export function stop(forget = true) {
    const was = N.want;
    if (was) { N.justLeft = true; setTimeout(() => { N.justLeft = false; }, 0); }
    N.want = false; N.connected = false;
    if (N.sock) { const s = N.sock; N.sock = null; try { s.onclose = null; s.onmessage = null; s.close(); } catch (e) { /* gone */ } }
    N.players.clear(); N.byRid.clear(); N.isHost = false; N.host = null; N.roster = []; N.pending = []; N.silentTicks = 0; N.bcast = [];
    if (forget) { try { sessionStorage.removeItem("luluParty"); } catch (e) { /* fine */ } }
    if (was) emit("party:status", { want: false });
}

/** Test hook: drop the socket as if the network blinked (we reconnect by ourselves). */
export function blink() { if (N.sock) { try { N.sock.close(); } catch (e) { /* gone */ } } }

function openSocket() {
    if (!N.want) return;
    try {
        const ws = new WebSocket(RELAY + "/room/" + N.room);
        N.sock = ws;
        ws.onopen = () => { if (ws === N.sock) rawSend({ t: "j", v: 1, room: N.room, name: ((N.profile.n || myName()) + "|" + N.uid).slice(0, 40), sk: N.profile.sk || "pink" }); };
        ws.onmessage = ev => { if (ws !== N.sock) return; try { onMessage(ev); } catch (e) { console.error("[party] message", e); } };
        ws.onclose = () => { if (ws !== N.sock) return; onClose(); };
        ws.onerror = () => { };
    } catch (e) { N.sock = null; scheduleReconnect(); }
}
function onClose() {
    N.sock = null; N.connected = false; N.rid = null; N.drops = (N.drops || 0) + 1;
    if (N.want) { scheduleReconnect(); emit("party:status", { connected: false }); }
}
function scheduleReconnect() { N.attempts++; N.reconnectAt = now() + N.backoff; N.backoff = Math.min(N.backoff * 2, 4000); }

function onMessage(ev) {
    let m;
    try { m = JSON.parse(ev.data); } catch (e) { return; }
    if (!m || !m.t) return;
    LINE.heard(m.t === "po");
    if (m.t === "r") { relIn(m); return; }
    if (m.t === "vt") { emit("party:vt", m); return; }                 // (features/voice: the helper server's answer)
    if (m.t === "h") {
        N.rid = m.id; N.connected = true; N.connectedAt = now(); N.everConnected = true; N.backoff = 500; N.attempts = 0;
        N.byRid.clear();
        for (const p of m.peers || []) { peerJoined(p.id, p.name); if (p.d) applySnap(p.id, p.d, true); }
        N.urgent = true;
        emit("party:status", { connected: true });
        SV.quick = 6; SV.nextAt = 0; SV.piAt = 0;                   // (a few quick pings to learn the relay's clock)
        if (Array.isArray(m.r)) for (const e of m.r) relIn(e);
    } else if (m.t === "po") {
        if (SV.piAt && m.n === "p" + SV.piN) { const rtt = now() - SV.piAt; SV.piAt = 0; srvSample(m.st, rtt, SV.piWall + rtt); }
    } else if (m.t === "+") peerJoined(m.id, m.name);
    else if (m.t === "s") applySnap(m.id, m.d, false);
    else if (m.t === "-") {
        const uid = N.byRid.get(m.id);
        N.byRid.delete(m.id);
        const p = uid && N.players.get(uid);
        if (p && p.rid === m.id) { p.left = true; p.leftAt = now(); emit("party:player", { p, left: true }); }
    }
}

// One-time events straight through the relay (its "r": passed on once, ≤ 512 bytes, ≤ 4 a second, kept 20 s for whoever arrives late). Nothing in a snapshot
// carries them: features/voice sets up its calls with them. In: emit("party:rel", { uid, k, d }), each one once.
const REL = { seen: [], n: 0 };
function relIn(m) {
    if (!m || typeof m.k !== "string" || typeof m.id !== "string" || !m.d || typeof m.d !== "object" || Array.isArray(m.d)) return;
    const uid = N.byRid.get(m.from), key = m.from + ":" + m.id;
    if (!uid || uid === N.uid || REL.seen.includes(key)) return;
    REL.seen.push(key); if (REL.seen.length > 80) REL.seen.shift();
    emit("party:rel", { uid, k: m.k, d: m.d });
}
/** → false when there is no line right now (the caller keeps the pace and tries again). */
export function sendRel(k, d) { return N.connected && rawSend({ t: "r", id: N.si + (++REL.n).toString(36), k, d }); }
/** Ask the relay for a credential for the helper server (server/voice.mjs; an older relay never answers). */
export function askHelper(pid, sec) { return N.connected && rawSend({ t: "vt", pid, sec }); }
/** My voice in every snapshot (features/voice): "-" = I could but haven't joined · "ab12cd:0" muted · ":1" the microphone is on · ":2" only listening · null = none (the app). */
export function setVoice(v) { if (N.vo !== v) { N.vo = v; N.urgent = true; } }
const VO_RE = /^(-|[a-z0-9]{6}:[0-2])$/;

function parseUid(name) { const i = String(name || "").lastIndexOf("|"); return i >= 0 ? name.slice(i + 1) : null; }
function peerJoined(rid, name) {
    const uid = parseUid(name);
    if (!uid || uid === N.uid) return;
    N.byRid.set(rid, uid);
    const nm = String(name).slice(0, String(name).lastIndexOf("|")), p = player(uid, nm);          // (her name first: "A friend joined" was all anybody read)
    if (p.left) emit("party:player", { p, back: true });
    p.rid = rid; p.left = false;
    if (!p.n) p.n = nm;
}

/** A remote player record (created on first sight). */
function player(uid, name = "") {
    let p = N.players.get(uid);
    if (!p) {
        p = { uid, rid: null, si: "", q: -1, n: name, sk: "pink", hn: "beep", hc: "", rd: 0, m: 0, f: 0, cs: false,
            lastRecv: now(), firstRecv: now(), left: false, leftAt: 0, samples: [], bcSeen: -1, aid: 0, rs: 0, data: {} };
        N.players.set(uid, p);
        emit("party:player", { p, joined: true });
    }
    return p;
}

// ── receiving a snapshot ─────────────────────────────────────────────────
let FRAME = null;
/** fn(p, d) → { k, V }: how many laps a friend's update is moved by to be on MY lap (laps.js; party/index.js says). */
export const setFrame = fn => { FRAME = fn; };
/** Her update as it is seen from my lap (in place), and whatever was heard before in the old one forgotten when that changes. */
function onMyLap(p, d) {
    const was = p.lk | 0; let k = was, V = null;
    try { const r = FRAME(p, d); k = r.k | 0; V = r.V; } catch (e) { console.error("[party] lap", e); }
    if (k !== was) { p.lk = k; p.samples.length = 0; p.respawn = true; }
    p.lV = V; if (k && V) shiftSnap(d, k, V);
}
function applySnap(rid, d, hello) {
    if (!d || d.pv !== PV || typeof d.u !== "string" || d.u === N.uid) return;
    const p = player(d.u, typeof d.n === "string" ? d.n : "");
    if (p.rid !== rid) { p.rid = rid; N.byRid.set(rid, d.u); }
    p.left = false;
    if (d.si !== p.si) {   // a new page load (or first sight): forget per-session state
        p.si = d.si; p.q = -1; p.bcSeen = hello ? Infinity : -1; p.samples.length = 0; p.rs = -1;
    }
    if (typeof d.q === "number") { if (d.q <= p.q) return; p.q = d.q; }
    if (!hello) p.lastRecv = now();
    else p.lastRecv = now() - 1500;   // a hello replay may be old: not "fresh" until a live packet arrives
    if (FRAME) onMyLap(p, d);
    p.cs = !!d.cs;
    p.ck = d.ck === 1 ? 1 : d.ck === 0 ? 0 : null;              // (her clock settled; null = an older page that doesn't say)
    if (typeof d.n === "string" && NAMES.includes(d.n)) p.n = d.n;
    if (typeof d.sk === "string") p.sk = d.sk.slice(0, 16);
    if (typeof d.hn === "string") p.hn = d.hn.slice(0, 16);
    if (typeof d.hc === "string") p.hc = d.hc.slice(0, 9);
    p.hs = typeof d.hs === "string" && /^[a-z]{1,12}$/.test(d.hs) ? d.hs : null;   // (her salon hairdo; none = the default)
    p.dc = typeof d.dc === "string" && /^[a-z0-9_]{1,16}$/.test(d.dc) ? d.dc : null;   // (her bling decoration; none = none)
    p.rd = d.rd ? 1 : 0;
    p.vo = typeof d.vo === "string" && VO_RE.test(d.vo) ? d.vo : null;
    p.m = d.m | 0; p.f = d.f | 0;
    p.aid = d.a | 0;
    p.x = d.x || null;            // activity extras (finish, score, cop…) – read by the activities
    // pose → the interpolation buffer (party-clock stamped)
    if (Array.isArray(d.p) && d.p.length >= 6 && !hello) {
        const t = d.cs && typeof d.t === "number" ? d.t : clock() - 60;
        const rs = d.p[7] | 0;
        if (rs !== p.rs) { p.samples.length = 0; p.rs = rs; p.respawn = true; }
        pushSample(p, { t, s: d.p[0] / 10, d: d.p[1] / 100, vs: d.p[2] / 100, vd: d.p[3] / 100, yaw: d.p[4] / 1000, steer: d.p[5] / 100, y: (d.p[6] | 0) / 100, f: p.f });
    } else if (Array.isArray(d.p) && hello) {
        p.helloPose = { s: d.p[0] / 10, d: d.p[1] / 100 };
    }
    // host state
    if (d.H && typeof d.H.e === "number") { p.lastH = now(); hostSnap(p, d.H, hello); }
    // reliable events → me if I host
    if (N.isHost && Array.isArray(d.ev)) for (const e of d.ev) hostEvent(d.u, e);
    // broadcasts
    if (Array.isArray(d.bc)) for (const b of d.bc) {
        if (!Array.isArray(b) || typeof b[0] !== "number") continue;
        if (b[0] <= p.bcSeen) { if (N.bcLog) N.bcLog.push(["dup", d.u, b[0], b[1], p.bcSeen]); continue; }
        if (N.bcLog) { N.bcLog.push([d.u, b[0], b[1]]); if (N.bcLog.length > 16) N.bcLog.shift(); }
        p.bcSeen = Math.max(p.bcSeen === Infinity ? -1 : p.bcSeen, b[0]);
        emit("party:bc", { p, k: b[1], a: b.slice(2) });
    }
    if (hello && Array.isArray(d.bc) && d.bc.length) p.bcSeen = Math.max(...d.bc.map(b => b[0] || 0));
    else if (hello && p.bcSeen === Infinity) p.bcSeen = -1;
    // clock pings → me if I host
    if (N.isHost && Array.isArray(d.cq) && !hello) N.replies.push([d.u, d.cq[0], d.cq[1], Math.round(clock() * 10) / 10]);
}

function pushSample(p, s) {
    const S = p.samples;
    if (S.length && s.t <= S[S.length - 1].t) s.t = S[S.length - 1].t + 1;   // keep time strictly increasing
    S.push(s);
    if (S.length > 12) S.shift();
    p.lastSampleWall = now();
}

function rosterIndex(uid) { const i = N.roster.indexOf(uid); return i < 0 ? 99 : i; }

function hostSnap(p, H, hello) {
    const e = H.e | 0;
    // who wins? higher epoch; same epoch → earlier in the roster
    const better = e > N.epoch || (e === N.epoch && (N.host == null || N.host === p.uid || rosterIndex(p.uid) < rosterIndex(N.host)));
    if (!better) return;
    if (N.isHost && p.uid !== N.uid) {   // someone outranks me: step down
        N.isHost = false;
        emit("party:host", { host: p.uid, stepDown: true });
    }
    const was = N.host;
    N.host = p.uid; N.epoch = e;
    if (Array.isArray(H.r)) N.roster = H.r.filter(u => typeof u === "string").slice(0, MAX_PLAYERS);
    if (H.A && typeof H.A === "object" && (H.A.v | 0) !== (N.A.v | 0) || (H.A && was !== p.uid)) {
        const prev = N.A;
        N.A = shiftA(H.A, p.lk | 0, p.lV); N.Ak = p.lk | 0;
        emit("party:act", { A: N.A, prev });
    } else if (H.A && typeof H.A === "object" && (N.Ak | 0) !== (p.lk | 0)) { N.A = shiftA(H.A, p.lk | 0, p.lV); N.Ak = p.lk | 0; }          // (I'm on another lap than when I heard it: the same state, its places on this one)
    if (H.ak && typeof H.ak === "object") {
        N.acks = H.ak;   // remembered: a new host starts from these
        const mine = H.ak[N.uid];
        if (typeof mine === "number") N.pending = N.pending.filter(ev => ev.n > mine);
    }
    C.hwb = typeof H.wb === "number" && isFinite(H.wb) ? H.wb : null;      // (the host's world base: online, the party clock is the world's)
    if (!hello) C.hostLive = true;          // (a LIVE packet from the host — not the relay's hello replay of an old one)
    if (!hello && Array.isArray(H.cr) && typeof H.ct === "number") {
        const t1 = now();
        for (const r of H.cr) {
            if (!Array.isArray(r) || r[0] !== N.uid) continue;
            const t0 = C.pend.get(r[1]);
            if (t0 == null) continue;
            C.pend.delete(r[1]);
            clockSample(t0, r[3], H.ct, t1);
        }
    }
    if (was !== p.uid) {
        // (what the last host took and never passed on — she stood still, and so did what she knew: with its own number, so
        //  nothing is counted twice. Only the game's own events: a chase isn't started again)
        const got = (H.ak && H.ak[N.uid]) | 0, t = now();
        for (const o of N.own) if (o.ev.n > got && t - o.at < 90000 && !N.pending.includes(o.ev)) N.pending.push(o.ev);
        N.pending.sort((x, y) => x.n - y.n);
        C.samples.length = 0; C.nextPing = 0; C.pend.clear(); C.settled = false; C.hostLive = !hello;   // re-sync against the new host's clock (we keep slewing meanwhile)
        N.replies = [];
        emit("party:host", { host: p.uid });
    }
}

// ── clock ────────────────────────────────────────────────────────────────
function clockSample(t0, tRecv, tSend, t1) {
    const rtt = (t1 - t0) - (tSend - tRecv);
    if (!(rtt >= 0) || rtt > 5000) return;
    const off = ((tRecv - t0) + (tSend - t1)) / 2;
    C.samples.push({ rtt, off, at: now() });
    while (C.samples.length > 10) C.samples.shift();
    let best = null;
    for (const s of C.samples) if (now() - s.at < 60000 && (!best || s.rtt < best.rtt)) best = s;
    if (C.world) return;                                        // (the world clock leads: the echoes are only the fallback)
    C.target = best.off;
    if (!C.synced) { C.off = C.target; C.synced = true; emit("party:synced", {}); }
}
/** Each frame: pick the source, set the target, catch up (a jump while nothing timed runs, else a ≤ 5 % slew). */
function slewClock(dtMs) {
    const w = worldNow();
    if (N.isHost) {
        // the host's timeline: online, pinned to the world clock by a base taken from its own clock (no jump)
        if (w != null && C.wb == null && C.synced) C.wb = Math.round(w - clock());
        C.world = w != null && C.wb != null;
        if (C.world) C.target = w - C.wb - now(); else C.target = C.off;
    } else {
        // (only once a LIVE packet from the host is in: synced on the hello's replay alone, she followed an old activity state
        //  before the host's live one arrived — the echo path never could: its reply rides a live packet)
        C.world = w != null && C.hwb != null && C.hostLive;
        if (C.world) {
            C.target = w - C.hwb - now();
            if (!C.synced) { C.off = C.target; C.synced = true; emit("party:synced", {}); }
        }
    }
    if (!C.synced) { C.settled = false; return; }
    const err = C.target - C.off;
    const free = !N.A || N.A.k === "lobby";                     // nothing timed is running: catch up at once
    if (free || Math.abs(err) > 1500) C.off = C.target;         // (> 1.5 s: a stranger host clock — jump once)
    else {
        const max = Math.max(0.5, dtMs * 0.05);                 // ≤ 5 % slew: monotonic, invisible
        C.off += Math.max(-max, Math.min(max, err));
    }
    C.settled = !C.hold && Math.abs(C.target - C.off) < 3 && (N.isHost || C.world || C.samples.length >= 4);   // (C.hold: tests)
}
/** Every screen in the party says its clock has settled (an older page that doesn't say counts as settled). */
export function allSettled() {
    if (!C.settled) return false;
    for (const u of members()) { if (u === N.uid) continue; const p = N.players.get(u); if (p && p.ck === 0) return false; }
    return true;
}

// ── host ─────────────────────────────────────────────────────────────────
function becomeHost(epoch, fresh) {
    N.isHost = true; N.host = N.uid; N.epoch = epoch; N.hostSince = now();
    C.wb = null;                                                   // (re-based on the world clock next frame, from MY timeline)
    if (fresh) {
        C.off = 1000 - now(); C.target = C.off; C.synced = true;   // party time starts at 1 s
        N.roster = [N.uid];
        N.A = { v: 1, k: "lobby", id: 0, seed: hashStr(N.code + ":" + N.uid) };
    } else {
        C.target = C.off; C.synced = true;                           // keep the timeline we were synced to
        if (!N.roster.includes(N.uid)) N.roster.unshift(N.uid);
        N.seen = Object.assign({}, N.acks);                          // don't re-run what the old host already did
        N.A = Object.assign({}, N.A, { v: (N.A.v | 0) + 1 });
    }
    N.urgent = true;
    emit("party:host", { host: N.uid, me: true, fresh: !!fresh });
    if (!fresh) { const mine = N.pending; N.pending = []; for (const ev of mine) hostEvent(N.uid, [ev.n, ev.k, ...ev.a]); }      // (what I had told the silent one is mine to handle now)
}

/** Host: change the activity state (bumps the version; goes out in the next snapshot). */
export function setA(next) {
    if (!N.isHost) return;
    const prev = N.A;
    N.A = Object.assign({}, next, { v: (prev.v | 0) + 1 });
    N.urgent = true;
    emit("party:act", { A: N.A, prev });
}

const eventHandlers = [];
/** Host side: fn(uid, kind, args) handles a reliable event (must be idempotent). */
export function onHostEvent(fn) { eventHandlers.push(fn); }
function hostEvent(uid, e) {
    if (!Array.isArray(e) || typeof e[0] !== "number") return;
    if (e[0] <= (N.seen[uid] | 0)) return;
    N.seen[uid] = e[0];
    N.acks[uid] = e[0];
    for (const fn of eventHandlers) { try { fn(uid, e[1], e.slice(2)); } catch (err) { console.error("[party] host event", err); } }
    N.urgent = true;
}

/** Send a reliable event to the host (re-sent in every snapshot until acked). */
export function sendEvent(kind, ...args) { queueEvent(kind, args); }
// (NOT re-sent on a host change: a reliable event is only de-duplicated by its nonce — re-running one later under a new
//  nonce (a chase started, a race finished, a claim) replays the game, e.g. a crew that shook the cops chased again.)
const GAME_EVENTS = new Set(["fin", "arr", "claim", "tag", "in"]);      // (each names its game's id and is counted once: safe to tell a new host)
function queueEvent(kind, args) {
    const ev = { n: ++N.evNonce, k: kind, a: args };
    if (GAME_EVENTS.has(kind)) { N.own.push({ ev, at: now() }); if (N.own.length > 24) N.own.shift(); }
    if (N.isHost) { hostEvent(N.uid, [ev.n, kind, ...args]); return; }
    N.pending.push(ev);
    if (N.pending.length > 12) N.pending.shift();
    N.urgent = true;
}
/** Broadcast an ephemeral event to everyone (emote, chat, wave): repeated ~1.5 s, de-duplicated. */
export function broadcast(kind, ...args) {
    N.bcast.push({ n: ++N.bcNonce, k: kind, a: args, at: now() });
    if (N.bcast.length > 10 && !N.bcast.shift().sent) N.bcLost = (N.bcLost | 0) + 1;
    N.urgent = true;
}

// ── who's here ───────────────────────────────────────────────────────────
/** Fresh = heard from recently (an away tab says so before going quiet). */
export function fresh(p, ms = 2500) {
    if (!p || p.left) return false;
    const age = now() - p.lastRecv;
    return age < ms || ((p.f & 16) && age < 60000);
}
/** A line that goes and is back in a second or two (wifi to mobile, a tunnel) isn't somebody leaving. The list dropped her that instant, and whatever looked at
 *  it just then was over for good: Cops & Robbers for everybody, a chase together, her place in a game that was starting, a job she had offered. (After 5 s: "X left".) */
const BLINK_MS = 4500;
/** Present party members (in the roster, connected), me included, in roster order. */
export function members() {
    const out = [];
    for (const u of N.roster) {
        if (u === N.uid) { out.push(u); continue; }
        const p = N.players.get(u);
        if (p && (!p.left || now() - p.leftAt < BLINK_MS) && now() - p.lastRecv < 20000) out.push(u);
    }
    if (!out.includes(N.uid)) out.push(N.uid);
    return out;
}
/** Anyone else still with me? (features/party's "a group of one dissolves"): a friend whose connection CLOSED counts for a
 *  short grace (a blip, a reload); one still connected counts while anything came from her lately — a page busy loading a
 *  town's models goes quiet for a while without leaving (members() drops her after 20 s; this mustn't). */
export function othersHere(quietMs = 75000, leftMs = 20000) {
    const t = now();
    for (const p of N.players.values()) {
        if (p.uid === N.uid) continue;
        if (p.left ? t - p.leftAt < leftMs : t - p.lastRecv < quietMs) return true;
    }
    return false;
}
/** How long a host may be silent (ms). A race / a trip that has just begun: her page is building the road, and she's needed for the first
 *  finish, ~50 s away — so she has until START_PATIENCE after GO, and not a second longer: a host who is really gone is replaced
 *  then, before anybody can have finished (a closed connection counts at once, as ever). A dash / tag needs her from the first coin. */
const START_PATIENCE = { race: 22000, trip: 22000, dash: 5000, tag: 5000 };
export function startGrace() {
    const A = N.A, more = A && A.ph === "go" && START_PATIENCE[A.k];
    return more && C.synced && clock() < A.t0 + more ? 30000 : 4000;
}
export function hostAlive() {
    if (N.isHost) return true;
    const h = N.host && N.players.get(N.host);
    // (…and still HOSTING: the host's packets carry H. The host who reloads comes back with the same uid but a blank page that
    //  doesn't host — the others kept waiting for her, she waited for a host: stuck on the lobby screen, nobody leading.
    //  ci/friendsfix — friendshunt)
    // (nothing runs in the lobby yet, everybody waits for her to start it: with her app put away she isn't given the 20 s more)
    const grace = startGrace() + ((h && (h.f & 16) && !(N.A && N.A.k === "lobby")) ? 20000 : 0);
    return !!h && !h.left && now() - h.lastRecv < grace && now() - (h.lastH || 0) < grace && h.lastRecv - (h.lastH || 0) < ((h.f & 16) ? 24000 : 4000);
}

// ── the per-frame tick ───────────────────────────────────────────────────
let lastWall = 0, beatT = 0;
/** No frame for a while (the graphics chip builds shaders: rAF starves, timers run): I'm still here. No pose: nothing new to say about
 *  the car. A hidden page has its own way (flag 16), a loop that has stopped for good goes silent after 15 s. */
function beat() {
    if (!N.want) { clearInterval(beatT); beatT = 0; return; }
    const t = now();
    if (!N.connected || t - lastWall < 700 || t - lastWall > 15000 || t - N.lastSendAt < 900 || !windowOk(t)) return;
    if (typeof document !== "undefined" && document.hidden) return;
    N.beats = (N.beats | 0) + 1;
    sendSnap(t, true);
}
export function tick() {
    const t = now();
    const dtMs = lastWall ? Math.min(250, t - lastWall) : 16;
    lastWall = t;
    if (!N.want) return;
    if (!beatT && typeof setInterval === "function") beatT = setInterval(beat, 500);
    slewClock(dtMs);
    if (!N.sock && t >= N.reconnectAt) openSocket();
    // drop players who left long ago
    for (const [uid, p] of N.players) {
        if ((p.left && t - p.leftAt > 30000) || t - p.lastRecv > 90000) { N.players.delete(uid); emit("party:player", { p, gone: true }); }
    }
    if (!N.connected) return;
    LINE.tick(company() ? 5000 : 0);
    if (!N.connected) return;
    if (t - (N.memAt || 0) > 15000) remember();
    srvPing(t);
    electHost(t);
    if (N.isHost) hostTick(t);
    // clock pings to the host
    if (!N.isHost && N.host && t >= C.nextPing) {
        C.nonce++;
        N.ping = C.nonce;          // stamped when it actually goes out (sendSnap)
        C.nextPing = t + (C.samples.length < 6 || !C.settled ? 400 : 3000);
        N.urgent = true;
    }
    // snapshot schedule
    const interval = (N.mode >= 2 && N.mode <= 5) || N.xk.in ? 1000 / 7 : 250;     // (d.x.in: walking in a room shared with friends — features/together)
    const due = t - N.lastSendAt >= interval || (N.urgent && t - N.lastSendAt >= 60);
    if (due && windowOk(t)) sendSnap(t);
}

function windowOk(t) {
    while (N.sends.length && t - N.sends[0] > 1000) N.sends.shift();
    return N.sends.length < 7;     // the relay allows 8/s; 1 spare for jitter
}

const TAKEOVER_TICKS = 20;
function electHost(t) {
    if (N.isHost) return;
    if (t - N.connectedAt < 1500) return;                       // let the hello + first host snapshot land
    if (hostAlive()) { N.silentTicks = 0; return; }
    // hysteresis: silent for 4 s of wall time AND for TAKEOVER_TICKS of my own frames — one long stall of MY page (a crawling
    // tab, a model load) isn't the host being gone (a takeover flip-flopped the host for ~10 frames on a slow CI page)
    if (++N.silentTicks < TAKEOVER_TICKS) return;
    // (not one whose app is put away: she counts as here for a minute, but can't lead. The others waited for her, with no leader at all)
    const cands = N.roster.filter(u => u !== N.host && (u === N.uid || fresh(N.players.get(u), 2500) && !(N.players.get(u).f & 16)));
    if (!N.roster.length || !N.host) {
        // nobody has ever hosted this room (an empty or brand-new code)
        const here = [...N.players.values()].filter(p => fresh(p));
        // (a group she was in a moment ago isn't a wrong code: it's still hers, she leads it)
        if (t - N.connectedAt > 2500 && !here.length) { if (N.back) { becomeHost(0, true); emit("party:adopted", {}); } else N.lost = true; }
        // two (or more) with the link of a group that's over, or who all reloaded at once: nobody leads, and each of them waited for the other for
        // good ("Joining…"). The first id leads. Epoch 0: a real leader who was only slow to speak outranks her at once
        else if (here.length && t - N.connectedAt > 5000 && here.every(p => !p.lastH && t - p.firstRecv > 4000 && p.uid > N.uid)) { N.lost = false; becomeHost(0, true); emit("party:adopted", {}); }
        return;
    }
    if (cands[0] === N.uid || (!cands.length)) becomeHost(N.epoch + 1, false);
}

function hostTick(t) {
    // the roster: everyone fresh joins (up to 8); long-gone members drop out
    for (const [uid, p] of N.players) {
        if (N.roster.includes(uid) || p.left || !fresh(p)) continue;
        if (N.roster.length < MAX_PLAYERS) { N.roster.push(uid); N.urgent = true; emit("party:roster", {}); }
    }
    const keep = N.roster.filter(u => {
        if (u === N.uid) return true;
        const p = N.players.get(u);
        return p && !(p.left && t - p.leftAt > 20000) && t - p.lastRecv < 45000;
    });
    if (keep.length !== N.roster.length) { N.roster = keep; N.urgent = true; emit("party:roster", {}); }
}

/** Extras a friend can do without for a while, the first to go first: the people in a house she visits, her pictures, her rooms, shelves, homes, … */
const BULKY = ["hv", "gw", "rdc", "ps", "hr", "ya", "wk", "re", "fam", "nc", "da", "pl", "cal"];
function sendSnap(t, noPose = false) {
    N.lastSendAt = t;
    N.sends.push(t);
    N.urgent = false;
    const pr = N.profile;
    const d = { pv: PV, u: N.uid, si: N.si, q: ++N.seq, t: Math.round(clock()), cs: C.synced ? 1 : 0, ck: C.settled ? 1 : 0,
        n: pr.n || myName(), sk: pr.sk, hn: pr.hn, m: N.mode, f: N.flags, a: N.A.id | 0 };
    if (pr.hc) d.hc = pr.hc;
    if (pr.hs) d.hs = pr.hs;
    if (pr.dc) d.dc = pr.dc;
    if (pr.rd) d.rd = 1;
    if (N.vo) d.vo = N.vo;
    if (N.pose && !noPose) d.p = N.pose;
    const xk = N.xk;
    let hasXk = false;
    for (const k in xk) { hasXk = true; break; }
    if (N.extra || hasXk) d.x = hasXk ? Object.assign({}, N.extra, xk) : N.extra;
    if (N.pending.length) d.ev = N.pending.slice(0, 8).map(e => [e.n, e.k, ...e.a]);
    // (a broadcast rides for 1.5 s from the FIRST packet it goes out in — not from when it was made: a long frame on a
    //  slow phone (leaving a room rebuilds the town) used to let a one-off expire before it was ever sent — partners3's
    //  "out clean" that never reached the friend who rang)
    const live = N.bcast.filter(b => !b.sentAt || t - b.sentAt < 1500);
    N.bcast = live;
    if (live.length) d.bc = live.map(b => (b.sentAt = b.sentAt || t, b.sent = true, [b.n, b.k, ...b.a]));
    if (N.ping) {
        const ts = now();
        C.pend.set(N.ping, ts);
        if (C.pend.size > 8) C.pend.delete(C.pend.keys().next().value);
        d.cq = [N.ping, Math.round(ts * 10) / 10]; N.ping = null;
    }
    if (N.isHost) {
        const H = { e: N.epoch, r: N.roster, A: N.A, ak: N.acks };
        if (C.world && C.wb != null) H.wb = C.wb;
        if (N.replies.length) { H.cr = N.replies.splice(0, 8); H.ct = Math.round(clock() * 10) / 10; }
        d.H = H;
    }
    let s = JSON.stringify({ t: "s", d });
    // (too long for the relay: what she owns goes first, one thing after the other, never how she looks and moves. All of it went at once: a rich
    //  player at home who led a game was a car standing in her living room, without clothes or a name)
    if (hasXk) for (const k of BULKY) { if (s.length <= 1900) break; if (d.x[k] != null) { delete d.x[k]; s = JSON.stringify({ t: "s", d }); } }
    if (s.length > 1900 && d.x && hasXk) { d.x = Object.assign({}, N.extra, { pr: xk.pr }); s = JSON.stringify({ t: "s", d }); }   // the bulky extras go first (presence stays)
    // (the one-off broadcasts are the last to go: a ring's "pzs", a claim — repeated extras come back next packet)
    if (s.length > 1900 && d.x) { delete d.x; s = JSON.stringify({ t: "s", d }); N.slim = (N.slim | 0) + 1; }
    if (s.length > 1900) { delete d.bc; s = JSON.stringify({ t: "s", d }); N.bcBig = (N.bcBig | 0) + 1; }
    N.maxLen = Math.max(N.maxLen | 0, s.length);
    try { if (sockOpen()) N.sock.send(s); } catch (e) { /* offline */ }
}

/** A per-feature extras key in my snapshots' `d.x` (null / undefined removes it). Keys are short: pr f pc v cp ws jk. */
export function setX(k, v) { if (v == null) delete N.xk[k]; else N.xk[k] = v; }

/** Send right now (e.g. the tab is about to be hidden), if the rate window allows. */
export function flush() { if (N.connected && windowOk(now())) sendSnap(now()); }

// debug (tests)
export const debugClock = C;
