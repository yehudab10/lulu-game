// Shared Road — networking + party logic (port of src/10f-multiplayer.js).
//
// Same relay, same protocol v1 as the 2D game (MULTIPLAYER.md), so 2D and 3D
// riders share one road. A presence layer: tiny state heartbeats (≤5 Hz) and
// emoji events; ghosts never collide (except the comedy BONK in friend rooms).
//
// ── 2D ↔ 3D mapping (documented scale) ──────────────────────────────────
//   distance  di (2D px of road, scrollOffset)  = s (3D metres) × DI_PER_M
//             DI_PER_M = 56000 / 4800 ≈ 11.67  (Bubbe's house: 56,000 px in 2D = 4,800 m in 3D)
//   lateral   x (2D canvas px, road 100…380, centre 240) = 240 + d × 20
//             i.e. the 3D asphalt (|d| ≤ 7 m, 4 lanes) spans the 2D road (280 px, 3 lanes);
//             shoulders / sidewalks fall on the 2D grass edges.
//   speed     sp (px/s) = m/s × DI_PER_M
//   parking   pk {x, y, r} in 2D LOT pixels (see parking/lot.js: 17 px per metre, curb at y 150)
//   ring      positions wrap on a 60,000 px "highway ring" (≈ 5.1 km) — relative distance only.
//
// Everything is a silent no-op unless the player joins (or cruise auto-joins
// the EVERYONE lobby), and in ?test runs nothing connects unless the test opts
// in with &enable=multiplayer (and points &mpurl= at a local relay).
import { ctx, emit } from "../../core/ctx.js";
import { save3d, shared } from "../../core/save.js";
import { tone } from "../parking/sfx.js";
import * as WC from "./worldclock.js";
import { LAP } from "../../world.js";
import * as PL from "./place.js";        // 🌍 step 3: rooms by place (only when the relay's flag says so)   // 🌍 the world clock + the relay's kill switches (ci/oneserver)
import { watch } from "../../core/line.js";

const QS = new URLSearchParams(location.search);
export const MP_URL_LIVE = "wss://lulu-shared-road.lulu-boats-1f4cdd.workers.dev";
export const MP_URL = (ctx.TEST && QS.get("mpurl")) || MP_URL_LIVE;
export const CURATED_NAMES = [
    "Cholent Boy", "Rugelach Queen", "Bubby's Favorite", "Kugel Kid",
    "Shabbos Racer", "Babka Baron", "Gefilte Ghost", "Mitzvah Machine",
    "Sheitel Slayer", "Dreidel Daredevil", "Latke Legend", "Schmaltz Speedster",
];
export const EMOTES = ["😂", "❤️", "😱", "🏁", "🐢", "🔥"];
// one emote system: the party's 8 gestures (party/emotes.js: hi · follow · wait · cheer · dance · facepalm · mazel · gg) ride
// the same emote event + d.em, with the gesture's number beside the nearest old emoji (2D / older 3D players see that)
const GESTURE_EMOJI = [1, 3, 4, 5, 5, 2, 1, 0];
/** A gesture number she may send (0–7), or -1. */
export const gestureOf = g => Number.isInteger(g) && g >= 0 && g < GESTURE_EMOJI.length ? g : -1;
export const RING = 60000;
export const DI_PER_M = 56000 / 4800;
export const X_PER_M = 20, X_MID = 240;
export const VIS_PX = 900;               // 2D's ghost range (px)
export const VIS_M = 320;                // 3D shows ghosts much further up the road
export const RACE_GOAL = 200000;         // px of road (≈ 17 km in 3D)
export const TAG_DUR = 90;
// EVERYONE is sharded: the relay caps a room at 24 (close 4001), so a full LOBBY sends us to LOBBY2…LOBBY8
// (client-side only; the 2D game stays in LOBBY, so cross-play happens in the first shard).
export const SHARDS = 8;
/** A stranger's harmless label: their car's colour + a number from the relay's random id (nothing they typed). */
const COLOUR = { pink: "Pink", purple: "Purple", orange: "Orange", blue: "Blue", green: "Green", red: "Red", gold: "Gold", ninja: "Black",
    mint: "Mint", teal: "Teal", white: "White", silver: "Silver", rainbow: "Rainbow", lilac: "Lilac", sky: "Sky", yellow: "Yellow", black: "Black" };
const VKS = new Set(["car", "borrowed", "cop", "bus", "ambulance", "dozer"]);
const SK_RE = /^[a-z0-9_]{1,16}$/, CO_RE = /^#[0-9a-fA-F]{6}$/, ZONE_RE = /^(~|[a-z0-9_]{0,16})$/;
const fin = (v, lo, hi) => typeof v === "number" && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null;

export const MP = {
    sock: null, want: false, connected: false, ever: false, room: "lobby", roomKind: "everyone",
    myId: null, peers: {}, clock: 0, sendT: 0, pingT: 0, reconnectAt: 0, reconnectDelay: 1, wantSince: 0,
    sid: Math.random().toString(36).slice(2, 10).padEnd(8, "0"), alias: {},
    piN: 0, piWall: 0, quickPings: 0, quickAt: 0, gotHello: false, failRun: 0, relOut: new Map(), relSeen: new Set(), pend: {},   // 🌍 ci/oneserver
    switchTo: null, forceSends: 0,
    codeSlots: [0, 0, 0, 0].map(() => Math.floor(Math.random() * 26)),
    race: null, raceSeq: Math.floor(Math.random() * 1e6) + 1,
    convoy: { t: 0, grace: 0, active: false },
    draft: { t: 0, grace: 0, active: false },
    tag: null, tagBanner: null, tagDur: TAG_DUR,
    emoteNonce: Math.floor(Math.random() * 1e6) + 1, myEmote: null, myBurst: null,
    recordNonce: 0, myRecord: null, recordAt: -1e9, toasts: [],
    scorePosted: false, wantedCache: { t: -1e9, data: [], loading: false }, scoresCache: { t: -1e9, data: [], ok: false, loading: false },
    chipPulse: 0, lastRiders: -1,
    me: { s: 0, d: 0, di: 0, x: X_MID, foot: false, driving: false },
    shard: 0,                 // EVERYONE shard (0 = LOBBY, the one the 2D game uses)
    recv: 0,                  // receiver-side flood guards dropped this many stranger events (tests)
};

/** Allowed to touch the network at all? (test runs must opt in) */
/** Allowed to touch the network at all? A ?test page only ever talks to a relay the test points it at (&mpurl=):
 *  never the real one, even with &enable=all. */
export function allowed() { return !ctx.native?.ota?.solo && !!MP_URL && typeof WebSocket !== "undefined" && (!ctx.TEST || (ctx.enabled("multiplayer") && !!QS.get("mpurl"))); }
export function myName() { return shared.get().mpName || CURATED_NAMES[0]; }
export function setName(n) { if (CURATED_NAMES.includes(n)) shared.update(s => { s.mpName = n; }); }
export function peerCount() { return Object.keys(MP.peers).length; }
export function riderCount() { return peerCount() + (MP.connected ? 1 : 0); }
export function wrap(v) { v %= RING; if (v < -RING / 2) v += RING; else if (v >= RING / 2) v -= RING; return v; }
export function roomLabel(room) { return room === "lobby" ? "EVERYONE" : String(room).toUpperCase(); }
export function targetRoom() {
    if (MP.roomKind !== "friend") return "lobby";
    return MP.codeSlots.map(c => String.fromCharCode(65 + c)).join("");
}
export function friendRoom() { return MP.connected && MP.roomKind === "friend"; }   // (a place room is strangers, like the lobby)
/** The relay room I'm actually in (EVERYONE shards to lobby2… when the first is full). */
// (✈️ features/abroad: the EVERYONE room is per region — overseas she's in "ILlobby", strangers in Israel only; ctx.region)
const abroad = () => !!(ctx.region && ctx.region.abroad);
const lobbyName = () => (abroad() ? "ILlobby" : "lobby");
export function roomPath() { return MP.room === "lobby" ? (MP.shard ? lobbyName() + (MP.shard + 1) : lobbyName()) : MP.room.toUpperCase(); }
function hash(s) { let h = 5381; s = String(s || ""); for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h >>> 0; }
/** A party's tag in EVERYONE (a hash of its code — tells nobody the code): members don't draw each other twice. */
export function partyTag(code) { return (hash("pt:" + code) % 1679616).toString(36); }
export function strangerLabel(id, sk) { return `${COLOUR[sk] || "Rider"} ${10 + hash(id) % 90}`; }
/** What I show for a peer: friends (a code room) by their curated name, everyone else by a generated label. */
export function labelFor(p) {
    const fr = MP.roomKind !== "friend" && ctx.friends && ctx.friends.byMp ? ctx.friends.byMp(p.id, p.sid) : null;   // (features/friends: a friend told me which ghost she is — sealed)
    if (fr) return "👯 " + fr;
    // (features/accounts: a USERNAME — never the text they sent: the server tells me whose ticket this is; ⚙️ can hide it)
    const un = p.un && ctx.accounts && ctx.accounts.ghostName ? ctx.accounts.ghostName(p.room || roomPath(), p.id, p.un) : null;
    if (un) return ctx.accounts.tagged ? ctx.accounts.tagged(un) : un;      // (+ her 🏅 badge, if her name has one)
    if (MP.roomKind === "friend" && CURATED_NAMES.includes(p.raw)) return p.raw;
    return strangerLabel(p.sid || p.id, p.sk);
}
/** Labels again (features/friends learnt which ghost a friend is). */
export function relabel() { for (const id in MP.peers) MP.peers[id].name = labelFor(MP.peers[id]); }
/** features/friends: my friend-handshake entries for the room I'm in (null = none). */
export function setFr(list) { MP.fr = list && list.length ? list : null; }
export function rerollCode() { MP.codeSlots = MP.codeSlots.map(() => Math.floor(Math.random() * 26)); }

/** memory.js hands in its handlers (it imports from here: no import cycle). */
export const MEMH = { hello: null, in: null };
// ── connection ───────────────────────────────────────────────────────────
function sockOpen() { return !!MP.sock && MP.sock.readyState === 1; }
/** The heartbeat ("pi" → the relay's "po"), timed: MP.rtt = the last round trip in ms (features/netping's 📶 readout). */
/** 📶 The line watched (core/line.js): the phone changed networks, or people are here and it has gone quiet → one ping; no answer → a new socket. */
const LINE = watch({
    open: () => sockOpen() && MP.connected,
    ask() { pingRelay(); },
    dead() { const s = MP.sock; onClose(s, null); MP.reconnectDelay = 1; MP.reconnectAt = MP.clock; try { s.close(); } catch (e) { /* gone */ } },
    closed() { if (MP.want) { MP.reconnectDelay = 1; MP.reconnectAt = MP.clock; } },
});
export const lineInfo = () => ({ asks: LINE.asks, deaths: LINE.deaths });
export function pingRelay() { if (!sockOpen()) return false; MP.piAt = performance.now(); MP.piWall = Date.now(); send({ t: "pi", n: "c" + (++MP.piN) }); return true; }
export function send(obj) {
    try {
        if (!sockOpen()) return;
        MP.sock.send(JSON.stringify(obj));
        // (what she sends, counted — the free plan: tests measure messages per player-hour)
        MP.sentN = (MP.sentN || 0) + 1; if (obj && obj.t === "r") MP.relN = (MP.relN || 0) + 1;
    } catch (e) { /* offline is fine */ }
}

export function connect(room, kind) {
    if (!allowed()) return;
    if (room) { MP.room = room; MP.roomKind = kind || (room === "lobby" ? "everyone" : "friend"); }
    if (MP.room === "lobby" && MP.roomKind === "everyone" && WC.flag("place") && !abroad()) { const pr = PL.roomFor(MP.me.w); if (pr) { MP.room = pr; MP.roomKind = "place"; } }   // 🌍 step 3
    if (!shared.get().mpName) shared.update(s => { s.mpName = CURATED_NAMES[Math.floor(Math.random() * CURATED_NAMES.length)]; });
    MP.want = true; MP.wantSince = MP.clock; MP.ever = true; MP.shard = 0;
    MP.connected = false; MP.peers = {}; MP.reconnectDelay = 1; MP.reconnectAt = MP.clock;
    openSocket();
    emit("mp:status", { want: true });
}

export function disconnect(optOut = true) {
    if (stopProbe) stopProbe();
    MP.want = false; MP.connected = false; MP.myId = null; MP.peers = {};
    MP.race = null; MP.forceSends = 0; MP.tag = null; MP.tagBanner = null; MP.switchTo = null;
    MP.convoy.active = false; MP.convoy.t = MP.convoy.grace = 0;
    MP.draft.active = false; MP.draft.t = MP.draft.grace = 0;
    if (MP.sock) { try { MP.sock.onclose = null; MP.sock.close(); } catch (e) { } MP.sock = null; }
    placeStop();
    if (optOut) shared.update(s => { s.mpAutoOff = true; });   // explicit solo: cruise won't auto-join
    emit("mp:status", { want: false });
}

/** Hop rooms without opting out (MULTIPLAYER.md "Switch rooms while connected"). */
export function switchRoom(room, kind) {
    if (!allowed()) return;
    if (MP.race) { const live = MP.race.state !== "done"; MP.race = null; MP.forceSends = 0; if (live) emit("mp:toast", { text: "🏁 race cancelled — left the room" }); }
    MP.convoy.active = false; MP.convoy.t = MP.convoy.grace = 0;
    MP.tag = null; MP.tagBanner = null;
    MP.draft.active = false; MP.draft.t = MP.draft.grace = 0;
    if (MP.sock) { try { MP.sock.onclose = null; MP.sock.close(); } catch (e) { } MP.sock = null; }
    MP.connected = false; MP.myId = null;
    if (!(kind === "place" && MP.roomKind === "place")) MP.peers = {};   // (place → place: keep who we hear; pruned on the hello)
    if (kind !== "place") placeStop();
    MP.room = room; MP.roomKind = kind; MP.want = true; MP.ever = true; MP.shard = 0;
    MP.wantSince = MP.clock; MP.reconnectDelay = 1; MP.reconnectAt = MP.clock;
    MP.switchTo = roomLabel(room);
    openSocket();
}

/** Cruise silently joins the EVERYONE lobby (non-blocking) unless she opted out. */
export function autoConnect() {
    if (!allowed() || MP.connected || MP.want || MP.sock) return;
    if (shared.get().mpAutoOff) return;
    try { connect("lobby", "everyone"); } catch (e) { /* silent solo */ }
}

function openSocket() {
    if (stopProbe) stopProbe();
    if (!allowed() || !MP.want) return;
    try {
        if (MP.sock) { try { MP.sock.onclose = null; MP.sock.close(); } catch (e) { } MP.sock = null; }
        const ws = new WebSocket(MP_URL + "/room/" + encodeURIComponent(roomPath()));
        MP.sock = ws;
        heardAt = Date.now(); MP.piAt = 0;
        ws.onopen = () => { if (MP.sock !== ws) return; try { onOpen(); } catch (e) { } };
        ws.onmessage = ev => { if (MP.sock !== ws) return; try { onMessage(ev); } catch (e) { console.error("[mp]", e); } };
        ws.onclose = ev => { try { onClose(ws, ev); } catch (e) { } };
        ws.onerror = () => { };
    } catch (e) {
        MP.sock = null;
        scheduleReconnect();
    }
}
function onOpen() {
    MP.reconnectDelay = 1; MP.pingT = 0; MP.sendT = 0;
    MP.quickPings = WC.flag("clock") ? 6 : 0; MP.quickAt = MP.clock + 0.3;   // 🌍 step 1: a few quick pings to learn the server's clock
    send({ t: "j", v: 1, room: roomPath(), name: myName(), sk: ctx.car ? ctx.car.skinKey : "pink" });
}
function onClose(ws, ev) {
    if (ws !== MP.sock) return;
    if (stopProbe) stopProbe();
    MP.sock = null; MP.connected = false;
    if (MP.roomKind !== "place") MP.peers = {};
    if (!MP.want) return;
    // 🌍 step 3: a full place room → its next split, straight away
    if (ev && ev.code === 4001 && MP.roomKind === "place") { const nx = PL.nextSplit(MP.room); if (nx) { MP.room = nx; MP.reconnectAt = MP.clock; return; } }
    // EVERYONE is full (close 4001): straight on to the next shard — no waiting, no message
    if (ev && ev.code === 4001 && MP.room === "lobby" && MP.shard < SHARDS - 1) { MP.shard++; MP.reconnectAt = MP.clock; return; }
    // On a lost connection (or after trying every split), start at the primary again.
    if (MP.roomKind === "place") MP.room = PL.baseOf(MP.room);
    if (MP.roomKind === "everyone") MP.shard = 0;
    // 🌍 the relay keeps refusing: if it's the free daily allowance, say so once (worldclock.js) — play goes on solo
    if (!MP.gotHello && ++MP.failRun === 4) WC.checkResting();
    MP.gotHello = false;
    scheduleReconnect();
}
// Keep playing in overflow until the relay actually admits us to the primary.
let heardAt = 0;
let probeAt = Infinity, stopProbe = null;
function compactRoom() {
    if (!MP.connected || !MP.want || MP.clock < probeAt || stopProbe || !allowed()) return;
    const primary = MP.roomKind === "place" ? PL.baseOf(MP.room) :
        MP.roomKind === "everyone" && MP.shard ? lobbyName() : null;
    if (!primary || primary === roomPath()) return;
    probeAt = MP.clock + 75 + Math.random() * 30;
    const previous = MP.sock;
    let ws;
    try { ws = new WebSocket(MP_URL + "/room/" + encodeURIComponent(primary)); }
    catch (_) { return; }
    const finish = () => { clearTimeout(timer); stopProbe = null; };
    const cancel = () => { finish(); ws.onopen = ws.onmessage = ws.onclose = null; ws.close(); };
    const timer = setTimeout(cancel, 10000);
    stopProbe = cancel;
    ws.onclose = finish;
    ws.onopen = () => {
        if (MP.sock !== previous || !MP.want) return cancel();
        ws.send(JSON.stringify({ t: "j", v: 1, room: primary, name: myName(), sk: ctx.car ? ctx.car.skinKey : "pink" }));
    };
    ws.onmessage = ev => {
        if (MP.sock !== previous || !MP.want) return cancel();
        let msg;
        try { msg = JSON.parse(ev.data); } catch (_) { return; }
        if (!msg || msg.t !== "h") return;
        finish();
        MP.room = primary; MP.shard = 0; MP.sock = ws;
        previous.close();
        ws.onmessage = event => { if (MP.sock === ws) onMessage(event); };
        ws.onclose = event => onClose(ws, event);
        handle(msg, mainSrc());
        MP.sendT = 1;
    };
}
function scheduleReconnect() { MP.reconnectAt = MP.clock + MP.reconnectDelay; MP.reconnectDelay = Math.min(MP.reconnectDelay * 2, 10); }

// Where a message came from: the main socket (src.main), or 🌍 step 3's listener / bridge. A peer's KEY is src.prefix +
// its relay id: "" for the lobby / a friend room (exactly as before), "ROOM:" in place mode (so a player heard by the
// listener keeps the same key once she's in the main room — no blink), "L:" for an old copy heard in the lobby bridge.
const LEGACY = { prefix: "", room: null, main: true };
function mainSrc() { if (MP.roomKind !== "place") return LEGACY; const r = roomPath(); return { prefix: r + ":", room: r, main: true }; }
function onMessage(ev) {
    let msg;
    try { msg = JSON.parse(ev.data); } catch (e) { return; }
    if (!msg || !msg.t) return;
    handle(msg, mainSrc());
}
// 🌍 a player's relay id changes with every room she joins; in place mode her state carries a session tag (`sid`, made
// once per page load) and she's kept under "S:" + sid — the SAME entry (and the same car on screen) as she crosses rooms.
const SID_RE = /^[a-z0-9]{6,12}$/;
const pkey = (src, id) => (src.prefix && MP.alias[src.prefix + id]) || src.prefix + id;
function handle(msg, src) {
    if (src.main) { heardAt = Date.now(); LINE.heard(msg.t === "po"); }
    const key = id => pkey(src, id);
    if (msg.t === "h") {
        if (src.main) {
            probeAt = MP.clock + 45 + Math.random() * 15;
            MP.myId = msg.id; MP.connected = true; MP.switchTo = null;
            if (src.prefix) placePrune(); else MP.peers = {};
            MP.gotHello = true; MP.failRun = 0; WC.clearResting();
        }
        // (place mode: a player is only kept once her first state says who she is — her session tag — never as an empty entry)
        for (const pp of msg.peers || []) { if (!src.prefix || pp.d) addPeer(pp.id, pp.name, pp.sk, src); if (pp.d) applyState(pp.id, pp.d, true, src); }
        if (src.main) emit("mp:status", { connected: true });
        if (Array.isArray(msg.r)) for (const e of msg.r.slice(-32)) relIn(e, true, src);    // 🌍 step 2: what happened just before I came
        if (src.main && MEMH.hello) MEMH.hello(msg);                                          // 🌍 steps 4 + 5: the room's claims + notes (memory.js)
    } else if (msg.t === "+") { if (!src.prefix) addPeer(msg.id, msg.name, msg.sk, src); else pendSet(src.prefix + msg.id, msg.name, msg.sk); }
    else if (msg.t === "s") { MP.inSt = typeof msg.st === "number" ? msg.st : null; applyState(msg.id, msg.d, false, src); MP.inSt = null; const p = MP.peers[key(msg.id)]; if (p && typeof msg.st === "number") p.st = msg.st; }   // 🌍 st: when the relay got it
    else if (msg.t === "r") relIn(msg, false, src);
    else if (msg.t === "ra") { if (src.main) MP.relOut.delete(msg.id); }
    else if (msg.t === "e") peerEvent(key(msg.id), msg.e);
    else if ((msg.t === "c" || msg.t === "ca" || msg.t === "m" || msg.t === "ma") && src.main && MEMH.in) MEMH.in(msg);
    else if (msg.t === "-") {
        const k = key(msg.id), p = MP.peers[k];
        if (src.prefix) delete MP.alias[src.prefix + msg.id];
        // (a player kept by her session tag is mid-move most of the time she says goodbye to a room: her next room's
        //  state follows within seconds — so she's only let go by the usual "nothing heard for 6 s" rule)
        if (p && !k.startsWith("S:")) p.dropping = true, p.left = true;
    }
    if (!src.main) return;
    if (msg.t === "po" && MP.piAt) {
        const rtt = performance.now() - MP.piAt;
        MP.rtt = Math.round(rtt); MP.piAt = 0;
        if (typeof msg.st === "number" && msg.n === "c" + MP.piN) WC.addSample(msg.st, rtt, MP.piWall + rtt);   // 🌍 step 1
    }
}

function addPeer(id, name, sk, src = LEGACY) {
    if (!id || (src.main && id === MP.myId) || typeof id !== "string" || id.length > 24) return null;
    sk = typeof sk === "string" && SK_RE.test(sk) ? sk : null;
    const k = pkey(src, id);
    let p = MP.peers[k];
    if (!p) {
        p = MP.peers[k] = { id, key: k, room: src.room, raw: "", name: "", sk: sk || "pink", m: 0, vk: "car", ct: 0, co: null,
            x: X_MID, tx: X_MID, di: 0, sp: 0, seen: false, lastPacket: MP.clock, honkT: 0, waveT: 0, emT: 0,
            rel: 0, vis: 0, dropping: false, bonkCd: 0, bonkOverlap: false, evAt: -9, emAt: -9, pbAt: -999, w: null };
    } else if (sk) p.sk = sk;
    if (typeof name === "string") p.raw = name.slice(0, 24);
    p.name = labelFor(p);                 // (never a string a stranger typed)
    return p;
}

// (place mode: what a "+" said — her name + car colour — until her first state says who she is)
function pendSet(k, name, sk) { MP.pend[k] = [name, sk]; const ks = Object.keys(MP.pend); if (ks.length > 120) delete MP.pend[ks[0]]; }
function applyState(id, d, snap, src = LEGACY) {
    if (!id || (src.main && id === MP.myId) || !d) return;
    // 🌍 my own state heard through a room I only listen to (I've just crossed into it, or it's the one I'm leaving): that's me
    if (src.prefix && d.sid && d.sid === MP.sid) { delete MP.peers[src.prefix + id]; return; }
    if (src.bridge && d.pl) { delete MP.peers[src.prefix + id]; return; }   // 🌍 a new copy in the lobby bridge: we see her in her place room
    if (src.prefix && !src.bridge && typeof d.sid === "string" && SID_RE.test(d.sid)) {
        const raw = src.prefix + id, sk = "S:" + d.sid;
        if (MP.alias[raw] !== sk) {
            const tmp = MP.peers[raw];
            if (tmp && !MP.peers[sk]) { MP.peers[sk] = tmp; tmp.key = sk; }
            if (tmp) delete MP.peers[raw];
            MP.alias[raw] = sk;
        }
        const q = MP.peers[sk];
        if (q) { q.id = id; q.room = src.room; q.left = false; if (q.un && q.unRoom !== src.room) { q.un = null; } q.unRoom = src.room; }
    }
    let p = MP.peers[pkey(src, id)];
    if (!p) { const pe = MP.pend[src.prefix + id]; p = addPeer(id, pe ? pe[0] : null, pe ? pe[1] : null, src); }
    if (!p) return;
    if (src.prefix) delete MP.pend[src.prefix + id];
    if (src.prefix && !src.bridge && typeof d.sid === "string" && SID_RE.test(d.sid) && p.sid !== d.sid) { p.sid = d.sid; p.name = labelFor(p); }   // (her stranger label stays the same in every room)
    p.lastPacket = MP.clock; p.dropping = false;
    if (d.m === 0 || d.m === 1) p.m = d.m;
    const x = fin(d.x, 0, 480); if (x !== null) p.tx = x;
    if (typeof d.vk === "string" && VKS.has(d.vk)) p.vk = d.vk;
    const ct = fin(d.ct, 0, 40); if (ct !== null) p.ct = ct | 0;
    if (typeof d.co === "string" && CO_RE.test(d.co)) p.co = d.co;
    const sp = fin(d.sp, -2000, 4000); if (sp !== null) p.sp = sp;
    const di = fin(d.di, -1e9, 1e9);
    if (di !== null) {
        if (!p.seen) { p.di = di; p.x = p.tx; p.seen = true; }
        else { const err = di - p.di; if (Math.abs(err) > 250) p.di = di; else p.di += err * 0.4; }
    }
    applyWorld(p, d.w, MP.inSt);
    p.pt = typeof d.pt === "string" && /^[a-z0-9]{1,4}$/.test(d.pt) ? d.pt : null;
    p.hc = typeof d.hc === "string" && CO_RE.test(d.hc) ? d.hc : null;                       // (her hair colour)
    p.f = Array.isArray(d.f) && (d.f.length === 3 || d.f.length === 4) && d.f.every(Number.isFinite)   // (her foot move / look / height [/ prop])
        ? [Math.max(0, Math.min(16, d.f[0] | 0)), Math.max(0, Math.min(3, d.f[1] | 0)), Math.max(0, Math.min(120, d.f[2] | 0)), d.f.length === 4 ? Math.max(-1, Math.min(4095, d.f[3] | 0)) : -1] : null;
    p.hs = typeof d.hs === "string" && /^[a-z]{1,12}$/.test(d.hs) ? d.hs : null;              // (her salon hairdo)
    // (her world claims still standing: [key, T0, L×10, dS×10, hail] × ≤ 2 → party applies them, idempotently)
    if (Array.isArray(d.cl) && d.cl.length <= 10 && d.cl.length % 5 === 0 && ctx.party && ctx.party.applyWorldClaims) {
        const k = d.cl.join(","); if (k !== p.clKey) { p.clKey = k; try { ctx.party.applyWorldClaims(p.id || "", d.cl); } catch (e) { /* not mine to fix */ } }
    }
    p.ch = Number.isFinite(d.ch) ? Math.max(0, Math.min(5, d.ch | 0)) : 0;                    // (in a police chase: her heat)
    p.ec = validEc(d.ec);
    // (🐾 her pet — features/pets/net.js: [wire form, state letter, dx×10, dz×10, heading×100] from where she is; never trusted)
    p.az = Array.isArray(d.az) && d.az.length > 1 && d.az.length <= 19 && d.az.length % 3 === 1 && d.az.every(v => Number.isInteger(v) && Math.abs(v) < 10000) ? d.az : null;
    p.pe = Array.isArray(d.pe) && d.pe.length === 5 && typeof d.pe[0] === "string" && /^[a-z0-9.~]{4,16}$/.test(d.pe[0]) && typeof d.pe[1] === "string" && /^[a-z]$/.test(d.pe[1]) && Number.isInteger(d.pe[2]) && Number.isInteger(d.pe[3]) && Number.isInteger(d.pe[4]) && Math.abs(d.pe[2]) <= 400 && Math.abs(d.pe[3]) <= 400 && d.pe[4] >= 0 && d.pe[4] <= 700 ? d.pe : null;
    p.dm = ctx.drlulu && ctx.drlulu.mineOk && ctx.drlulu.mineOk(d.dm) ? d.dm : null;
    p.dl = ctx.drlulu && ctx.drlulu.wireOk && ctx.drlulu.wireOk(d.dl) ? d.dl : null;
    // (🎳 her game in the alley — public, watch-only for strangers: [lane, gid, frames, her balls, Shimmy's balls] — lanes/net.js)
    p.mh = Array.isArray(d.mh) && d.mh.length >= 5 && d.mh.length <= 6 ? d.mh : null;            // (🙌 her hands on something: read + checked in hands/rules.js › decode)
    p.cr = Array.isArray(d.cr) && d.cr.length === 2 && Number.isInteger(d.cr[0]) && Math.abs(d.cr[0]) < 2e9 && Number.isInteger(d.cr[1]) && d.cr[1] >= -1 && d.cr[1] < 1e6 ? d.cr : null;
    p.tt = ctx.pingpong && ctx.pingpong.wireOk ? ctx.pingpong.wireOk(d.tt) : null;          // (🏓 her game at a table: the last ball + the score, watch-only — pingpong/net.js)
    p.bw = Array.isArray(d.bw) && d.bw.length === 5 && Number.isInteger(d.bw[0]) && d.bw[0] >= 1 && d.bw[0] <= 4 && typeof d.bw[1] === "string" && /^[a-z0-9]{1,8}$/.test(d.bw[1])
        && (d.bw[2] === 3 || d.bw[2] === 10) && typeof d.bw[3] === "string" && /^[a-z0-9]{0,126}$/.test(d.bw[3]) && typeof d.bw[4] === "string" && /^[a-z0-9]{0,126}$/.test(d.bw[4]) ? d.bw : null;                                                                            // (her encounter's cars, as puppets)
    p.dc = typeof d.dc === "string" && /^[a-z0-9_]{1,16}$/.test(d.dc) ? d.dc : null;          // (her bling decoration)
    p.hn = typeof d.hn === "string" && /^[a-z0-9_]{1,16}$/.test(d.hn) ? d.hn : null;          // (her horn)
    p.ot = typeof d.ot === "string" && d.ot.length <= 160 && /^[a-z0-9_,-]*$/i.test(d.ot) ? d.ot : null;   // (her outfit: ids only)
    p.in = validIn(d.in);                                                                            // (inside a public room)
    p.ic = p.in ? validIc(d.ic) : null;                                                              // (…the people of her scene in there)
    p.hi = typeof d.hi === "string" && /^[a-z0-9_]{1,24}$/.test(d.hi) ? d.hi : null;               // (her hand item / worn item)
    p.hw = typeof d.hw === "string" && /^[a-z0-9_]{1,24}$/.test(d.hw) ? d.hw : null;
    p.ha = Array.isArray(d.ha) && d.ha.length === 2 && Number.isInteger(d.ha[0]) && d.ha[0] >= 0 && d.ha[0] < 64 && Number.isInteger(d.ha[1]) && d.ha[1] >= 0 && d.ha[1] < 1000 ? d.ha : null;
    if (typeof d.sk === "string" && SK_RE.test(d.sk)) p.sk = d.sk;                                // (her car now)
    p.jy = Number.isFinite(d.jy) ? Math.max(0, Math.min(90, d.jy | 0)) / 10 : 0;
    p.ev = Array.isArray(d.ev) && d.ev.length === 3 && d.ev.every(x => typeof x === "string" && /^[a-z0-9_]{1,16}$/.test(x)) ? d.ev : null;
    p.cc = Array.isArray(d.cc) && (d.cc.length === 2 || d.cc.length === 3) && d.cc.every(Number.isFinite) ? [Math.max(0, Math.min(10, d.cc[0] | 0)), Math.max(0, Math.min(3, d.cc[1] | 0)), Math.max(0, Math.min(4, d.cc[2] | 0))] : null;          // (…, 1–4 = gold plated, how rubbed: ci/chopper)
    p.fr = Array.isArray(d.fr) && d.fr.length <= 3 ? d.fr : null;      // (features/friends: a ➕ friend handshake — read + checked there)
    const un = typeof d.un === "string" && d.un.length <= 60 ? d.un : null;   // (features/accounts: a name ticket — the server reads it)
    if (un !== (p.un || null)) { p.un = un; p.name = labelFor(p); }
    if (!friendRoom()) {
        // EVERYONE: a stranger can't start anything on my screen (no races, no tag, no lot), and their
        // emotes / record toasts are flood-guarded here, whatever their client sends
        if (d.em && d.em.length === 2 && typeof d.em[0] === "number") {
            if (snap) p.emNonce = d.em[0];
            else if (p.emNonce !== d.em[0]) {
                p.emNonce = d.em[0];
                if (MP.clock - p.emAt >= 1.5) { p.emAt = MP.clock; p.emT = 1.1; p.emEmoji = EMOTES[d.em[1] | 0] || "❤️"; p.emG = gestureOf(d.eg); p.emSeq = (p.emSeq || 0) + 1; } else MP.recv++;
            }
        }
        if (d.pb && d.pb.length === 2 && typeof d.pb[0] === "number") {
            if (snap) p.pbNonce = d.pb[0];
            else if (p.pbNonce !== d.pb[0]) {
                p.pbNonce = d.pb[0];
                // (ci/calm: a stranger's record is never a pop-up — it's a line in 📍 Nearby while they're around)
                if (MP.clock - p.pbAt >= 90) { p.pbAt = MP.clock; p.rec = { score: fin(d.pb[1], 0, 2e6) || 0, at: MP.clock }; } else MP.recv++;
            }
        }
        return;
    }
    // race fields: a hello snapshot's nonce is stale; any live new nonce is an invite
    if (typeof d.rn === "number") {
        if (snap) { p.rn = d.rn; p.rnInit = true; }
        else if (!p.rnInit || d.rn !== p.rn) { p.rn = d.rn; p.rnInit = true; raceJoin(d.rn); }
    }
    if (typeof d.rp === "number") p.raceProg = d.rp;
    if (d.pk) { p.pk = d.pk; p.pkT = MP.clock; } else p.pk = null;
    if (typeof d.rw === "number" && MP.race && d.rw === MP.race.id && MP.race.state !== "done") raceWon(p.name || "A rider");
    if (d.pb && d.pb.length === 2 && typeof d.pb[0] === "number") {
        if (snap) p.pbNonce = d.pb[0];
        else if (p.pbNonce !== d.pb[0]) { p.pbNonce = d.pb[0]; pushRecordToast(p.name, d.pb[1]); }
    }
    if (d.em && d.em.length === 2 && typeof d.em[0] === "number") {
        if (snap) p.emNonce = d.em[0];
        else if (p.emNonce !== d.em[0]) { p.emNonce = d.em[0]; p.emT = 1.1; p.emEmoji = EMOTES[d.em[1]] || "❤️"; p.emG = gestureOf(d.eg); p.emSeq = (p.emSeq || 0) + 1; }
    }
    if (d.it && d.it.length === 2 && typeof d.it[0] === "number" && !snap) tagApplyMarker(id, d.it[0], d.it[1]);
    if (typeof d.tgo === "number" && !snap) tagLearn(id, d.tgo);
    if (d.tgr && d.tgr.length === 2 && typeof d.tgr[0] === "number" && !snap && MP.tag && MP.tag.gid === d.tgr[0]) {
        MP.tag.results[id] = { name: p.name, secs: Math.max(0, d.tgr[1] || 0) };
        MP.tag.participants[id] = 1;
        if (!MP.tag.over) { MP.tag.over = true; MP.tag.resultsT = 0; if (MP.tag.resultsSentAt < 0) tagBroadcastResults(); }
    }
}

/** A 3D rider's place in the 3D world (`d.w` = [zone, a, b, h]): zone "" the highway (a = s, b = d), a town id
 *  (a, b = metres from the town's origin — the same on every screen), "~" somewhere nobody else can see (indoors, a scene). */
/** d.in = [room id, instance, x×100, z×100, facing×100, pose bits] — checked, or null. */
function validIn(a) {
    if (!Array.isArray(a) || a.length !== 6 || typeof a[0] !== "string" || !/^[A-Za-z0-9_]{1,24}$/.test(a[0])) return null;
    if (typeof a[1] !== "string" || a[1].length > 40 || !/^[A-Za-z0-9_:.\-]*$/.test(a[1])) return null;
    for (let i = 2; i < 6; i++) if (!Number.isFinite(a[i]) || Math.abs(a[i]) > 100000) return null;
    return a;
}
/** d.ic = the people of the scene she's in, inside that public room: ≤ 8 rows [who, x×10, z×10, y×10, facing×10, bits] —
 *  ids + poses (together/rooms.js › shareCast; the room resolves `who` to a look locally), checked, or null. */
export function validIc(a) {
    if (!Array.isArray(a) || !a.length || a.length > 8) return null;
    for (const r of a) {
        if (!Array.isArray(r) || r.length !== 6 || typeof r[0] !== "string" || !/^[A-Za-z0-9_:.\-]{1,24}$/.test(r[0])) return null;
        for (let i = 1; i < 6; i++) if (!Number.isInteger(r[i]) || Math.abs(r[i]) > 10000) return null;
    }
    return a;
}
/** Other players inside room `id` / `inst` in my zone (together/rooms.js draws them) — never a friend my party draws. */
export function peersIn(id, inst, zone) {
    const out = [];
    for (const k in MP.peers) {
        const p = MP.peers[k];
        if (!p.in || p.in[0] !== id || p.in[1] !== String(inst) || MP.clock - p.lastPacket > 6) continue;
        if ((p.w ? p.w.z : "") !== zone) continue;
        if (p.pt && MP.me.pt && p.pt === MP.me.pt) continue;
        out.push(p);
    }
    return out;
}
function applyWorld(p, w, st = null) {
    if (!Array.isArray(w) || w.length < 3 || typeof w[0] !== "string" || !ZONE_RE.test(w[0])) return;
    const a = fin(w[1], -1e7, 1e7), b = fin(w[2], -1e7, 1e7), h = fin(w[3], -10, 10);
    if (a === null || b === null) return;
    const W = p.w || (p.w = { z: "", a, b, h: 0, va: 0, vb: 0, ca: a, cb: b, at: MP.clock });
    const dt = MP.clock - W.at;
    if (W.z !== w[0] || dt > 2 || Math.hypot(a - W.a, b - W.b) > 60) { W.va = W.vb = 0; W.ca = a; W.cb = b; }
    else if (dt > 0.05) { W.va = (a - W.a) / dt; W.vb = (b - W.b) / dt; }
    if (W.z !== w[0] || Math.hypot(a - W.a, b - W.b) > 60) W.buf = null;      // (a new frame / a warp: start the track over)
    W.z = w[0]; W.a = a; W.b = b; W.h = h || 0; W.at = MP.clock;
    // 🌍 the relay's timestamp (step 2): kept so she's drawn ~150 ms in the past, between two real updates (smooth, no guessing)
    if (typeof st === "number" && isFinite(st)) {
        const B = W.buf || (W.buf = []);
        if (!B.length || st > B[B.length - 1].t) { B.push({ t: st, a, b }); if (B.length > 10) B.shift(); }
    }
}
/** Where peer track W is at world time T (ms) from its timestamped updates → writes W.ca / W.cb, true; or false (too few / too old). */
const DELAY = 150;
function trackAt(W, T) {
    const B = W.buf;
    if (!B || B.length < 2 || T - B[B.length - 1].t > 1500) return false;
    W.T = T;                                          // (the world-clock moment she's drawn at — tests judge the glide by it)
    let i = B.length - 1;
    while (i > 0 && B[i].t > T) i--;
    const s0 = B[i], s1 = B[Math.min(B.length - 1, i + 1)];
    if (s1 === s0) {                                  // past the newest: extrapolate ≤ 0.3 s on the last step's speed, then hold
        const p = B[B.length - 2], dtm = Math.max(1, s0.t - p.t), k = Math.min(300, T - s0.t) / dtm;
        W.ca = s0.a + (s0.a - p.a) * k; W.cb = s0.b + (s0.b - p.b) * k;
        if (T - s0.t > 300) W.T = 0;                  // (holding — her next update is late: this frame is off the track; when it
                                                      //  lands she moves on to where she really is — tests judge that step by direction)
        return true;
    }
    const u = Math.max(0, Math.min(1, (T - s0.t) / Math.max(1, s1.t - s0.t)));
    W.ca = s0.a + (s1.a - s0.a) * u; W.cb = s0.b + (s1.b - s0.b) * u;
    return true;
}

function peerEvent(id, e) {
    const p = MP.peers[id];
    if (!p) return;
    if (MP.clock - p.evAt < 0.8) { MP.recv++; return; }   // one honk / wave a beat per rider (a flood is dropped here)
    p.evAt = MP.clock;
    if (e === "honk") { p.honkT = 1.1; emit("mp:honk", { peer: p }); }
    else if (e === "wave") { p.waveT = 1.1; }
}

/** Tell the room I honked / waved. */
export function sendEvent(e) {
    if (MP.connected) send({ t: "e", e });
    if (PS.bridge && PS.bridge.connected && legacyNear()) PS.bridge.send({ t: "e", e });   // (🌍 an old copy in the lobby hears my honk too)
}

// ── 🌍 step 2: RELIABLE one-time events (ci/oneserver) ────────────────────
// sendRel(k, d) → the relay passes it on ONCE to everyone else in the room, acks it, and keeps it 20 s for players who
// arrive late. Receivers get the event `mp:event` { from, peer, k, d, st, late } exactly once (deduplicated by from +
// id). Use it INSTEAD of repeating a one-time thing inside the 5-a-second state (emotes, a bump, a ping, entering a
// room) — that's no extra messages on the free plan, and nothing "expires before it was sent". k: [a-z0-9_]{1,12},
// d: a small object (≤ ~450 bytes). ≤ 4 a second. Returns the id, or null (offline / an older relay — then fall back).
const REL_K = /^[a-z0-9_]{1,12}$/;
export function sendRel(k, d = null) {
    if (!MP.connected || !WC.flag("reliable") || !REL_K.test(k)) return null;
    const id = (Date.now() % 1e8).toString(36) + Math.floor(Math.random() * 1296).toString(36);
    const msg = { t: "r", id, k, d: d && typeof d === "object" ? d : null };
    if (JSON.stringify(msg).length > 480) return null;
    MP.relOut.set(id, { msg, at: MP.clock, tries: 1 });
    send(msg);
    return id;
}
function relIn(e, late, src = LEGACY) {
    if (!e || typeof e.from !== "string" || typeof e.id !== "string" || !REL_K.test(e.k) || (src.main && e.from === MP.myId)) return;
    const pk = pkey(src, e.from), key = pk + ":" + e.id;
    if (MP.relSeen.has(key)) return;
    MP.relSeen.add(key);
    if (MP.relSeen.size > 400) MP.relSeen.delete(MP.relSeen.values().next().value);
    emit("mp:event", { from: pk, peer: MP.peers[pk] || null, k: e.k, d: e.d && typeof e.d === "object" ? e.d : null, st: e.st, late: !!late });
}
function relTick() {
    for (const [id, o] of MP.relOut) {
        if (MP.clock - o.at < 2) continue;
        if (o.tries >= 2 || !MP.connected) { MP.relOut.delete(id); continue; }
        o.tries++; o.at = MP.clock; send(o.msg);            // (same id: receivers drop a duplicate)
    }
}

// ── my state → 2D format ─────────────────────────────────────────────────
function sendState() {
    const me = MP.me;
    const d = { m: me.foot ? 1 : 0, x: me.x, di: Math.round(me.di), sp: Math.round(me.sp || 0), vk: me.vk || "car" };
    if (d.vk === "borrowed") { d.ct = me.ct || 0; d.co = me.co || "#E53935"; }
    if (me.w) d.w = me.w;
    if (me.pt) d.pt = me.pt;                          // (3D riders: where in the 3D world — the 2D game ignores it)
    if (me.hc) d.hc = me.hc;                          // (stage 3: her hair colour + outfit — everyone sees her look; old clients ignore it)
    if (me.ot) d.ot = me.ot;
    if (me.hs) d.hs = me.hs;
    if (me.dc) d.dc = me.dc;                          // (her bling decoration / her horn — garage ids; the defaults aren't sent)
    if (me.hn) d.hn = me.hn;
    if (me.cl) d.cl = me.cl;                          // (her world claims still standing — party/index.js worldClaimList)
    if (me.ch) d.ch = me.ch;                          // (a police chase: her heat — the cops on her tail are drawn by each screen)
    if (me.ec) d.ec = me.ec;
    if (me.az) d.az = me.az;                          // (🐑 loose animals nearest to her, ≤ 5: ~10 bytes each, only while she herds)
    if (me.pe) d.pe = me.pe;                          // (🐾 her pet, ~30 bytes on this same update — features/pets/net.js)
    if (me.mh) d.mh = me.mh;                          // (🙌 what she has her hands on together with others, ~30 bytes, only while she does — features/hands)
    if (me.dm) d.dm = me.dm;                          // (🪞 the clay face she has on herself for a while, 24 bytes — features/drlulu/mine.js)
    if (me.dl) d.dl = me.dl;                          // (🩺 faces she made out of clay, walking by her, ≤ 2 × ~40 bytes — features/drlulu/net.js)
    if (me.dm) d.dm = me.dm;                          // (🪞 the clay face she has on herself for a while, 24 bytes — features/drlulu/mine.js)
    if (me.dl) d.dl = me.dl;                          // (🩺 faces she made out of clay, walking by her, ≤ 2 × ~40 bytes — features/drlulu/net.js)
    if (me.mh) d.mh = me.mh;                          // (🙌 what she has her hands on together with others, ~30 bytes, only while she does — features/hands)
    if (me.tt) d.tt = me.tt;                          // (🏓 the last ball of her game + the score, ~50 bytes, only while she plays — features/pingpong)
    if (me.bw) d.bw = me.bw;
    if (me.cr) d.cr = me.cr;                          // (🎡 the casino's roulette: [joined, the spin with her bet | −1])                          // (🎳 her own game in the alley, while she's bowling — watch-only for strangers)                          // (her business near her — a registered kind, dx×10, dz×10, heading×100 — ≤ 3)
    if (me.f) d.f = me.f;                             // (on foot: her move / look / height — the friends' foot code, party/remote.js)                          // (her salon hairdo — the default sheitel is never sent)
    if (me.in) d.in = me.in;
    if (me.in && me.ic) d.ic = me.ic;                 // (…and her scene's people in there: ≤ 8 × ~30 bytes)
    if (me.hi) d.hi = me.hi;                          // (what's in her hand on foot / worn on her head — houseitems ids)
    if (me.hw) d.hw = me.hw;
    if (me.ha) d.ha = me.ha;                          // (a prop action just now: [code, seq] — houseitems act.js WIRE; ~1 s, 8 bytes)
    if (me.sk) d.sk = me.sk;                          // (the car she's in now · a Tushla's [paint, wheels, interior] · [dirt 0..10, dents])
    if (me.ev) d.ev = me.ev;
    if (me.jy) d.jy = me.jy;                          // (🛸 her car's height in tenths of a metre, only while it's up — features/roadster)
    if (me.cc && (me.cc[0] || me.cc[1] || me.cc[2])) d.cc = me.cc;                          // (stage 3: inside a public room — [room, instance, x×100, z×100, facing×100, pose bits])
    if (MP.fr) d.fr = MP.fr;                          // (features/friends: my ➕ friend handshake entries, ≤ 3)
    const un = MP.myId && ctx.accounts && ctx.accounts.ticketFor ? ctx.accounts.ticketFor(roomPath(), MP.myId) : null;
    if (MP.roomKind === "place") d.sid = MP.sid;      // (🌍 step 3: the same me across rooms — net.js › pkey)
    if (un) d.un = un;                                // (features/accounts: "this connection is account X", signed by the server)
    const pk = ctx.parking && ctx.parking.pose ? ctx.parking.pose() : null;
    if (pk) d.pk = pk;
    if (MP.race) {
        d.rn = MP.race.id;
        if (MP.race.state === "go") d.rp = Math.round(MP.race.prog || 0);
        if (MP.race.state === "done" && MP.race.winner === "me") d.rw = MP.race.id;
    }
    if (MP.myRecord && MP.clock - MP.recordAt < 4) d.pb = [MP.myRecord.n, MP.myRecord.v];
    if (MP.myEmote && MP.clock - MP.myEmote.at < 2) { d.em = [MP.myEmote.n, MP.myEmote.idx]; if (MP.myEmote.g != null) d.eg = MP.myEmote.g; }
    if (MP.tag) {
        if (MP.tag.itIsMe && !MP.tag.over) d.it = [MP.tag.n, MP.tag.gid];
        if (!MP.tag.over && MP.clock - MP.tag.tgoAt < 4) d.tgo = MP.tag.gid;
        if (MP.tag.over && MP.tag.resultsSentAt >= 0 && MP.clock - MP.tag.resultsSentAt < 4) d.tgr = [MP.tag.gid, Math.round(MP.tag.myItTime)];
    }
    send({ t: "s", d });
    MP.lastD = d;                                     // (🌍 step 3: the lobby bridge repeats it once a second)
}

// ── records / emotes ─────────────────────────────────────────────────────
export function noteRecord(score) {
    MP.recordNonce++;
    MP.myRecord = { v: Math.floor(score || 0), n: MP.recordNonce };
    MP.recordAt = MP.clock;
    if (MP.forceSends < 3) MP.forceSends = 3;
}
function pushRecordToast(name, score) {
    MP.toasts.push({ name: name || "A rider", score: Math.floor(score || 0), t: 0 });
    while (MP.toasts.length > 4) MP.toasts.shift();
    tone(880, 0.09, "triangle", 0.14, 1180);
}
/** Fire one of the six 2D emotes (idx 0–5) — or 6 = 👋 wave (sent as the "wave" event). */
/** Send my state on the next tick, whatever the usual rate (a moment that only lasts a few frames — her door code 8 as she
 *  gets out / in: at 5 sends a second it could fall between two of them, and nobody saw her door swing). */
export function flush(n = 1) { if (MP.forceSends < n) MP.forceSends = n; }
export function sendEmote(idx) {
    if (idx === 6) { sendEvent("wave"); MP.myBurst = { emoji: "👋", t: 1.1 }; tone(700, 0.1, "triangle", 0.14, 950); return; }
    MP.emoteNonce++;
    MP.myEmote = { n: MP.emoteNonce, idx, at: MP.clock };
    // (🌍 a reliable one-time event where the relay has them — it can't be lost in a dropped packet; the state's d.em
    //  stays for old clients, and carries the same nonce so nobody sees it twice)
    sendRel("em", { n: MP.emoteNonce, i: idx });
    if (MP.forceSends < 2) MP.forceSends = 2;
    MP.myBurst = { emoji: EMOTES[idx] || "❤️", t: 1.1 };
    tone(660, 0.1, "triangle", 0.16, 900);
}

/** One of the party's 8 gestures to the room (the wheel is party/emotes.js; it shows her own bubble + pose). */
export function sendGesture(g) {
    g = gestureOf(g);
    if (g < 0) return;
    MP.emoteNonce++;
    MP.myEmote = { n: MP.emoteNonce, idx: GESTURE_EMOJI[g], g, at: MP.clock };
    sendRel("em", { n: MP.emoteNonce, i: GESTURE_EMOJI[g], g });
    if (MP.forceSends < 2) MP.forceSends = 2;
}

// ── FRIEND RACE ──────────────────────────────────────────────────────────
export function raceStart() {
    if (!friendRoom()) return;
    MP.raceSeq += 1 + Math.floor(Math.random() * 7);
    raceBegin(MP.raceSeq);
    MP.forceSends = 4;
}
function raceJoin(id) { if (!MP.race || MP.race.id !== id) raceBegin(id); }
function raceBegin(id) {
    MP.race = { id, state: "count", t: 0, lastBeep: 4, lastDi: 0, prog: 0, winner: null, winName: "", started: false };
    tone(392, 0.12, "square", 0.16);
    emit("mp:race", { state: "count" });
}
function raceWon(name) {
    if (!MP.race || MP.race.state === "done") return;
    Object.assign(MP.race, { state: "done", winner: "peer", winName: name, t: 0 });
    tone(392, 0.14, "triangle", 0.16); tone(523, 0.2, "triangle", 0.16, 0, 0.14);
    emit("mp:race", { state: "done", winner: name });
}
function raceUpdate(dt) {
    const R = MP.race;
    if (!R) return;
    R.t += dt;
    if (R.state === "count") {
        const n = Math.ceil(3 - R.t);
        if (n < R.lastBeep && n > 0) { R.lastBeep = n; tone(440, 0.09, "square", 0.16); }
        // racers waiting on the title hop into a fresh cruise, timed so the 3-2-1 lands on GO
        if (!R.started && R.t >= 0.6 && ctx.state === "title") { R.started = true; emit("mp:raceRun", {}); }
        if (R.t >= 3) {
            R.state = "go"; R.t = 0; R.lastDi = MP.me.di; R.prog = 0;
            tone(660, 0.16, "triangle", 0.2, 880);
            emit("mp:race", { state: "go" });
        }
    } else if (R.state === "go") {
        const dd = MP.me.di - R.lastDi;
        if (dd > 0 && dd < 3000) R.prog += dd;     // cumulative: crashes cost time, not progress
        R.lastDi = MP.me.di;
        if (R.prog >= RACE_GOAL) {
            Object.assign(R, { state: "done", winner: "me", winName: myName(), t: 0 });
            MP.forceSends = 5;
            tone(523, 0.12, "triangle", 0.2); tone(784, 0.14, "triangle", 0.2, 0, 0.12); tone(1047, 0.2, "triangle", 0.2, 0, 0.26);
            emit("mp:race", { state: "done", winner: "me" });
            emit("stat", { id: "mpRaceWins", n: 1 });
        }
        if (R.t > 1500) MP.race = null;
    } else if (R.state === "done" && R.t > 6) MP.race = null;
}

// ── TAG ─────────────────────────────────────────────────────────────────
function hashStr(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h >>> 0; }
function tagNewId() {
    const base = Math.floor(MP.clock * 1000) & 0x7fffff;
    const idh = MP.myId ? (hashStr(MP.myId) & 0xff) : ((Math.random() * 256) | 0);
    return (base * 256 + idh) >>> 0;
}
function tagInit(gid) {
    MP.tag = { gid, n: 0, itIsMe: false, itPeer: null, t: 0, dur: MP.tagDur, myItTime: 0, participants: {}, tgoAt: -1e9,
        over: false, resultsSentAt: -1, resultsT: 0, results: {}, wonTone: false, tagGuardUntil: MP.clock + 1.2 };
    return MP.tag;
}
export function tagStart() {
    if (!friendRoom()) return;
    const g = tagInit(tagNewId());
    g.n = 1; g.itIsMe = true; g.tgoAt = MP.clock;
    if (MP.myId) g.participants[MP.myId] = 1;
    MP.forceSends = Math.max(MP.forceSends, 5);
    MP.tagBanner = { text: "🏷 TAG! You're IT", sub: "Bump a friend to pass it — 90s!", t: 0 };
    tone(392, 0.12, "square", 0.16); tone(523, 0.14, "triangle", 0.16, 0, 0.13);
}
function tagLearn(id, gid) {
    if (MP.tag) { if (MP.tag.gid === gid) { MP.tag.participants[id] = 1; if (MP.myId) MP.tag.participants[MP.myId] = 1; } return; }
    tagInit(gid);
    MP.tag.participants[id] = 1; if (MP.myId) MP.tag.participants[MP.myId] = 1;
    MP.tagBanner = { text: "🏷 TAG started!", sub: "Avoid whoever's IT — 90s!", t: 0 };
    tone(440, 0.1, "square", 0.14);
}
function tagApplyMarker(id, n, gid) {
    if (!MP.tag) tagInit(gid);
    else if (MP.tag.gid !== gid) return;
    const T = MP.tag;
    T.participants[id] = 1; if (MP.myId) T.participants[MP.myId] = 1;
    if (n > T.n) { T.n = n; T.itIsMe = false; T.itPeer = id; T.tagGuardUntil = MP.clock + 1.2; }
    else if (n === T.n) {
        if (T.itIsMe) { if (MP.myId && id > MP.myId) { T.itIsMe = false; T.itPeer = id; } }
        else if (T.itPeer !== id) T.itPeer = (T.itPeer && id > T.itPeer) ? id : (T.itPeer || id);
    }
}
export function tagBecomeIt() {
    const T = MP.tag;
    if (!T || T.over || T.itIsMe) return;
    T.n += 1; T.itIsMe = true; T.itPeer = null;
    MP.forceSends = Math.max(MP.forceSends, 5);
    MP.tagBanner = { text: "YOU'RE IT! 🏷", sub: "Pass it back — bump a friend!", t: 0 };
    tone(311, 0.14, "square", 0.2); tone(415, 0.16, "sawtooth", 0.18, 0, 0.12);
}
function tagBroadcastResults() {
    if (!MP.tag) return;
    MP.tag.resultsSentAt = MP.clock;
    if (MP.myId) MP.tag.results[MP.myId] = { name: myName() + " (you)", secs: Math.round(MP.tag.myItTime) };
    MP.forceSends = Math.max(MP.forceSends, 5);
}
function tagUpdate(dt) {
    const T = MP.tag;
    if (!T) return;
    if (!friendRoom()) { MP.tag = null; return; }
    if (!T.over) {
        T.t += dt;
        if (T.itIsMe) T.myItTime += dt;
        if (T.t >= (T.dur || TAG_DUR)) { T.over = true; T.resultsT = 0; tagBroadcastResults(); tone(523, 0.16, "triangle", 0.18); }
    } else {
        T.resultsT += dt;
        if (!T.wonTone && T.resultsT > 0.3) { T.wonTone = true; tone(523, 0.12, "triangle", 0.18); tone(784, 0.16, "triangle", 0.18, 0, 0.12); }
        if (T.resultsT > 8) MP.tag = null;
    }
}
export function tagItName() {
    const T = MP.tag;
    if (!T) return "a rider";
    if (T.itIsMe) return myName();
    const p = MP.peers[T.itPeer];
    return p ? p.name : "a rider";
}
export function tagRows() {
    const T = MP.tag, rows = [];
    if (!T) return rows;
    for (const pid in T.results) rows.push(T.results[pid]);
    for (const q in T.participants) {
        if (T.results[q] || q === MP.myId) continue;
        const pp = MP.peers[q];
        rows.push({ name: pp ? pp.name : "Rider", secs: null });
    }
    rows.sort((a, b) => (a.secs === null ? 1e9 : a.secs) - (b.secs === null ? 1e9 : b.secs));
    return rows;
}

// ── PARTY PARKING ────────────────────────────────────────────────────────
function mulberry(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function parkingRng() { return friendRoom() ? mulberry(hashStr("lot:" + MP.room.toUpperCase())) : null; }
export function parkingSpotIndex() {
    if (!friendRoom() || !MP.myId) return 0;
    const ids = [MP.myId, ...Object.keys(MP.peers)].sort();
    return Math.max(0, ids.indexOf(MP.myId));
}
export function parkingGhosts() {
    if (!friendRoom()) return null;
    const out = [];
    for (const id in MP.peers) {
        const p = MP.peers[id];
        if (p.pk && MP.clock - (p.pkT || -99) <= 3) out.push({ id, name: p.name, sk: p.sk, x: p.pk.x, y: p.pk.y, r: p.pk.r || 0 });
    }
    return out;
}

// ── async board: wanted posters + daily leaderboard ──────────────────────
function httpBase() { return MP_URL.replace(/^ws/, "http"); }
export function postScore(score) {
    if (MP.scorePosted) return;
    MP.scorePosted = true;
    if (!allowed() || !MP.ever || !shared.get().mpName) return;
    try {
        fetch(httpBase() + "/board/score", { method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: shared.get().mpName, score: Math.max(0, Math.round(score || 0)) }) })
            .then(() => { MP.scoresCache.t = -1e9; }).catch(() => { });
    } catch (e) { }
}
export function postWanted(charges) {
    if (!allowed() || !MP.ever || !shared.get().mpName || !charges || !charges.length) return;
    try {
        fetch(httpBase() + "/board/wanted", { method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: shared.get().mpName, charges: charges.slice(0, 3).map(String) }) })
            .then(() => { MP.wantedCache.t = -1e9; }).catch(() => { });
    } catch (e) { }
}
export function wantedList() {
    if (!allowed() || !shared.get().mpName) return [];
    const c = MP.wantedCache;
    if (MP.clock - c.t > 60 && !c.loading) {
        c.t = MP.clock; c.loading = true;
        try { fetch(httpBase() + "/board/wanted").then(r => r.json()).then(j => { c.data = (j && j.list) || []; c.loading = false; }).catch(() => { c.loading = false; }); }
        catch (e) { c.loading = false; }
    }
    return c.data || [];
}
export function scoresList() {
    if (!allowed() || !shared.get().mpName) return null;
    const c = MP.scoresCache;
    if (MP.clock - c.t > 60 && !c.loading) {
        c.t = MP.clock; c.loading = true;
        try {
            fetch(httpBase() + "/board/scores").then(r => r.json())
                .then(j => { c.data = (j && j.list) || []; c.ok = true; c.loading = false; emit("mp:scores", c.data); })
                .catch(() => { c.loading = false; });
        } catch (e) { c.loading = false; }
    }
    return c.ok ? c.data : null;
}

// ── the per-frame tick ───────────────────────────────────────────────────
/** Where a peer is relative to me, in 2D px of road (+ ahead). A 3D rider's exact place wins over the 2D ring
 *  (no ring aliasing: someone 5 km down the road isn't "here"); a rider in another zone is far away. */
/** Highway spot `s` on the lap of `near` (the lap repeats: the same lap metre is the same place — ci/sharedhighway). */
// 🎭 HER BUSINESS, SHOWN (shared everything step B): the things built around ONE player — a road-rager, gang cars, a
// crooked cop, a getaway car, the cab job's mark, Avigail's coupe; Tuvia's tow truck, a job in progress, a crime for two…
// — ride on her update as `d.ec`: ≤ 3 × [kind, dx×10, dz×10, heading×100] relative to her, the nearest within 110 m.
// Whoever's near draws them as puppets (ghosts.js encTick): scenery — no collisions, nothing to earn, nothing a stranger
// can steer. A kind must be REGISTERED (the same name on every screen; an unknown one is skipped, never drawn):
//   ctx.mp.showMine(kind, { model?, colors?, bar?, traffic?, source? })
//     traffic: true → her own ctx.traffic cars of that kind are shown (not shared / claimed / law's / spawner cars)
//     source() → [{ x, z, h }] for things that aren't traffic cars (a tow truck on a hook, a job's prop…)
//     model / colors → what the puppet is (default: the traffic kind's model); bar: true → a flashing light bar
export const ENC_REG = new Map(), ENC_MAX = 128;
export function showMine(kind, def = {}) {
    if (typeof kind !== "string" || !/^[a-z0-9_]{1,24}$/.test(kind)) return false;
    // (a guard against a runaway loop of registrations, not a budget: a kind costs one source() call per update. It was 40
    //  and FULL (64 was, too, on 2026-12-24) — 16 tow_car_<skin> + 4 earn riders + 4 career callers… — so the last ones in were silently never shown:
    //  the careers' bubbe caller, and anything after it. A refusal now says so.)
    if (!ENC_REG.has(kind) && ENC_REG.size >= ENC_MAX) { console.error(`[mp] showMine("${kind}") refused: the table of shown kinds is full (${ENC_MAX})`); return false; }
    ENC_REG.set(kind, Object.assign({ traffic: !def.source }, def));
    return true;
}
for (const k of ["underworld_rager", "underworld_gangcar", "heist_getaway", "hustle_mark", "avigail"]) showMine(k, { traffic: true });
showMine("cop", { traffic: true, bar: true, only: D => !!(D.underworld || D.heist) });     // (only underworld / heist cops: law's own units are d.ch's)
export function validEc(ec) {
    if (!Array.isArray(ec) || !ec.length || ec.length > 12 || ec.length % 4) return null;
    for (let i = 0; i < ec.length; i += 4) {
        if (typeof ec[i] !== "string" || !/^[a-z0-9_]{1,24}$/.test(ec[i])) return null;
        for (let j = 1; j < 4; j++) if (!Number.isInteger(ec[i + j])) return null;
        if (Math.abs(ec[i + 1]) > 1200 || Math.abs(ec[i + 2]) > 1200 || ec[i + 3] < 0 || ec[i + 3] > 700) return null;
    }
    return ec;
}
export const lapNear = (s, near) => s + LAP * Math.round((near - s) / LAP);
function relOf(p, M) {
    if (p.pt && p.pt === M.pt) return RING / 2;          // a friend in my 🎉 party: the party draws them (a real car)
    const W = p.w && MP.clock - p.w.at < 4 ? p.w : null;
    const mz = M.zone == null ? "" : M.zone;
    if (W) {
        if (W.z === "~" || W.z !== mz || mz === "~") return RING / 2;
        if (W.z === "") return (lapNear(W.ca, M.s) - M.s) * DI_PER_M;
        const dx = W.ca - (M.lx || 0), dz = W.cb - (M.lz || 0), ahead = dx * Math.sin(M.h || 0) + dz * Math.cos(M.h || 0);
        return (ahead < 0 ? -1 : 1) * Math.hypot(dx, dz) * DI_PER_M;
    }
    return mz === "" ? wrap(p.di - M.di) : RING / 2;    // a 2D rider is always on the highway
}

/** me = { s, d, sp (m/s), foot, driving, sending, vk } from index.js */
export function tick(dt, me) {
    if (!MP_URL) return;
    MP.clock += dt;
    const M = MP.me;
    Object.assign(M, me);
    M.di = me.s * DI_PER_M;
    M.x = Math.round(Math.max(4, Math.min(476, X_MID + me.d * X_PER_M)));
    M.sp = (me.sp || 0) * DI_PER_M;
    // Mobile handoffs can leave a silent socket marked OPEN indefinitely.
    // Allow two missed 25-second heartbeats before rejoining from the primary.
    if (MP.want && MP.sock && !document.hidden && Date.now() - heardAt > 65000) {
        const stale = MP.sock;
        onClose(stale, null);
        stale.close();
    }
    LINE.tick(peerCount() > 0 ? 20000 : 0);      // (they send every second or so, even standing still; the 25 s heartbeat covers being alone)
    if (MP.want && (!MP.sock || MP.sock.readyState >= 2) && MP.clock >= MP.reconnectAt) openSocket();
    if (sockOpen()) { MP.pingT += dt; if (MP.pingT >= 25) { MP.pingT = 0; pingRelay(); } }
    if (MP.connected && MP.quickPings > 0 && !MP.piAt && MP.clock >= MP.quickAt) { MP.quickPings--; MP.quickAt = MP.clock + 0.4; pingRelay(); }   // 🌍 step 1
    if (MP.relOut.size) relTick();
    placeTick(dt);
    compactRoom();
    raceUpdate(dt);
    if (MP.connected && (me.sending || me.hidden || MP.race)) {
        MP.sendT += dt;
        if (MP.sendT >= (me.sending || MP.race ? 0.2 : 1) || MP.forceSends > 0) { MP.sendT = 0; if (MP.forceSends > 0) MP.forceSends--; sendState(); }
    }
    const fade = dt / 0.4;
    for (const id in MP.peers) {
        const p = MP.peers[id];
        p.di += (p.sp || 0) * dt;
        p.x += (p.tx - p.x) * Math.min(1, dt * 8);
        if (p.w) {
            const W = p.w;
            const pa = W.ca, pb = W.cb;
            if (!(WC.flag("clock") && ctx.worldClock && ctx.worldClock.synced && trackAt(W, WC.now() - DELAY))) {
                // (off the timestamped track — her updates are late / too few: the eased guess draws her. W.T = 0 says so:
                //  this frame isn't on the world clock's track, so nothing judges it against a track time it never had)
                W.T = 0;
                const age = Math.min(1, MP.clock - W.at), k = Math.min(1, dt * 6); W.ca = pa + (W.a + W.va * age - pa) * k; W.cb = pb + (W.b + W.vb * age - pb) * k;
            }
        }
        if (p.honkT > 0) p.honkT -= dt;
        if (p.waveT > 0) p.waveT -= dt;
        if (p.emT > 0) p.emT -= dt;
        if (p.bonkCd > 0) p.bonkCd -= dt;
        if (MP.clock - p.lastPacket > 6) p.dropping = true;
        const target = p.dropping ? 0 : 1;
        p.vis = p.vis < target ? Math.min(target, p.vis + fade) : Math.max(target, p.vis - fade);
        if ((p.dropping && p.vis <= 0.01) || MP.clock - p.lastPacket > 9) { emit("mp:peerGone", { peer: p }); delete MP.peers[id]; }
        else p.rel = relOf(p, M);
    }
    tagUpdate(dt);
    if (MP.tagBanner) { MP.tagBanner.t += dt; if (MP.tagBanner.t > 2.4) MP.tagBanner = null; }
    if (MP.myBurst) { MP.myBurst.t -= dt; if (MP.myBurst.t <= 0) MP.myBurst = null; }
    for (let i = MP.toasts.length - 1; i >= 0; i--) { MP.toasts[i].t += dt; if (MP.toasts[i].t > 3) MP.toasts.splice(i, 1); }
    const rc = riderCount();
    if (rc !== MP.lastRiders) { if (MP.lastRiders >= 0) MP.chipPulse = 1; MP.lastRiders = rc; emit("mp:riders", { n: rc }); }
    if (MP.chipPulse > 0) MP.chipPulse = Math.max(0, MP.chipPulse - dt / 0.6);
}

// debug: shrink the tag game in tests, inspect state
/** A new session tag (features/friends: 🙈 appear offline / a block — the old tag told a friend which player was me). */
// (the player she was is told to vanish first — one last "hidden" state under the OLD tag — or her old entry would stand
//  on everyone's screen, name and all, until the "nothing heard for 6 s" rule let it go)
export function newSid() {
    if (sockOpen() && MP.lastD) send({ t: "s", d: Object.assign({}, MP.lastD, { w: ["~", 0, 0, 0] }) });
    MP.sid = Math.random().toString(36).slice(2, 10).padEnd(8, "0");
    return MP.sid;
}
ctx.mpNet = { MP, connect, disconnect, switchRoom, sendEmote, raceStart, tagStart, noteRecord, newSid };

WC.setBase(MP_URL ? String(MP_URL).replace(/^ws/, "http") : "");   // 🌍 worldclock.js talks to the same relay

// ── 🌍 STEP 3: rooms by place — the main room follows her, a listener near a boundary, a bridge for old copies ─────
// (only when the relay's /world/config says place: 1 — off until the owner is on Cloudflare's Paid plan)
const PS = { at: 0, listen: null, bridge: null, bridgeAt: 0 };
/** An old copy of the game is in the lobby (heard through the bridge — new copies' bridge states are dropped). */
function legacyNear() { for (const k in MP.peers) if (k.startsWith("L:")) return true; return false; }
function placeStop() { if (PS.listen) { PS.listen.close(); PS.listen = null; } if (PS.bridge) { PS.bridge.close(); PS.bridge = null; } }
/** Forget players heard in rooms we no longer follow (on a main hello). */
function placePrune() {
    const keep = new Set([roomPath(), PS.listen && PS.listen.room, PS.bridge && "L"]);
    for (const k in MP.peers) { const p = MP.peers[k]; const r = k.startsWith("L:") ? "L" : p.room; if (!keep.has(r)) delete MP.peers[k]; }
    for (const a in MP.alias) if (!MP.peers[MP.alias[a]]) delete MP.alias[a];
}
function placeSub(room, opts) {
    return new PL.Sub(MP_URL, room, Object.assign({ name: myName(), sk: ctx.car ? ctx.car.skinKey : "pink",
        onMsg: (m, sub) => handle(m, sub.src),
        onDown: sub => { if (sub.src.room === roomPath()) return; for (const k in MP.peers) { const p = MP.peers[k]; if (k.startsWith(sub.src.prefix) || (k.startsWith("S:") && p.room === sub.src.room)) delete MP.peers[k]; } } }, opts));
}
function placeTick(dt) {
    if ((PS.at -= dt) > 0) return;
    PS.at = 0.5;
    if (MP.connected) WC.config();       // (the kill switches never arrived — offline at boot: ask again, every 15 s at most)
    const on = WC.flag("place") && !abroad() && MP.want && (MP.roomKind === "place" || (MP.roomKind === "everyone" && MP.room === "lobby"));
    if (!on) {
        if (MP.roomKind === "place" && MP.want) switchRoom("lobby", "everyone");     // (the kill switch went off: back to the lobby)
        placeStop();
        return;
    }
    const w = MP.me.w, want = PL.roomFor(w);
    if (want && PL.baseOf(MP.room) !== want) { switchRoom(want, "place"); return; }
    if (!MP.connected) return;
    // the listener: the neighbouring segment when she's near it
    const edge = PL.edgeFor(w);
    if (PS.listen && PS.listen.room !== edge) { PS.listen.close(); PS.listen = null; }
    if (edge && !PS.listen) { PS.listen = placeSub(edge, { listen: true }); PS.listen.src = { prefix: edge + ":", room: edge, main: false }; }
    // the lobby bridge: old copies of the game (the classic 2D game, a 3D copy from before step 3) still see her and she
    // sees them. With an old copy in the lobby: every 0.5 s (+ her honks) so the ghost moves smoothly on their screen;
    // with nobody old there: every 10 s, only so the relay's snapshot for a newcomer's hello isn't far off
    // (not while her main room IS the lobby — the title, before she's anywhere: she joined it twice, and stood in her own list as two
    //  strangers with every old copy there doubled)
    if (MP.roomKind !== "place") {
        if (PS.bridge) { PS.bridge.close(); PS.bridge = null; for (const k in MP.peers) if (k.startsWith("L:")) delete MP.peers[k]; }
        return;
    }
    if (!PS.bridge) { PS.bridge = placeSub("LOBBY", {}); PS.bridge.src = { prefix: "L:", room: "LOBBY", main: false, bridge: true }; PS.bridgeAt = -99; }
    if (MP.clock - PS.bridgeAt >= (legacyNear() ? 0.5 : 10) && MP.lastD && PS.bridge.connected) { PS.bridgeAt = MP.clock; const bd = Object.assign({}, MP.lastD, { pl: 1 }); delete bd.un; PS.bridge.send({ t: "s", d: bd }); }   // (no name ticket: hers is for her place room, not the lobby — sweep-health2)
}
