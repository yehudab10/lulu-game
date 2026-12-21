// features/friends — one small relay room (protocol v1, the same relay as Shared Road / parties): a doorbell she sits
// in, a friend's doorbell we knock at for a moment, a friend-code room. Nothing else rides on it.
//   const r = openRoom("BXXXXXXXXXXX", { stay, name, onHello(id, peers), onPeer(id, d), onLeave(id), onClose() });
//   r.state(d) — my state in that room (the relay passes it on as-is and shows it to anyone who joins later)
//   r.close()
// A room that should STAY (her own doorbell, a live code) reconnects by itself with a backoff (≤ 20 s); a knock doesn't.
//
// (ci/presence — the owner, 2026-12-21: "says he's not playing even tho he is") A phone that sleeps, switches app or hands
// over between Wi-Fi and cellular can leave a socket SILENT while it still says OPEN: no close ever comes. The doorbell
// pinged every 25 s but never listened for the answer, so her game sat in a doorbell nobody could reach for the rest of
// the session — every friend saw "not playing", while her own knocks still worked (she saw THEM). The EVERYONE socket got
// this watchdog on 12-18 (multiplayer/net.js); now a room that stays does too: anything heard from the relay counts, a
// quiet minute sends a ping, no answer in WAIT → the socket is dropped and the room opens again at once. Coming back to
// the page (visible / online / pageshow) asks straight away. opts.onBack(r) runs when a dropped room is back.
import { ctx } from "../../core/ctx.js";
import { MP_URL, allowed } from "../multiplayer/net.js";

export const ROOM_RE = /^[A-Z0-9]{1,12}$/;
const OPEN = new Set();
/** Rooms open right now (tests: { id, stay, connected, peers, heard: ms since the relay was last heard, drops }). */
export const openRooms = () => [...OPEN].map(r => ({ id: r.id, stay: r.stay, connected: r.connected, peers: r.peers.size, heard: r.heard ? Date.now() - r.heard : -1, drops: r.drops }));
// (the watchdog's times; a test page runs them shorter)
const DOG = { quiet: 30000, wait: 10000, connect: 20000, every: 2000 };      // (quiet > the 25 s ping: no extra traffic while all is well)
if (ctx.TEST) Object.assign(DOG, { quiet: 4000, wait: 4000, connect: 8000, every: 500 });
const hidden = () => typeof document !== "undefined" && document.hidden;
/** Ask every room that stays whether the relay still hears it (back on the page / back online). */
export function wake() { for (const r of OPEN) if (r.stay && r.connected) poke(r, true); }
if (typeof window !== "undefined" && window.addEventListener) {
    for (const ev of ["online", "pageshow", "focus"]) window.addEventListener(ev, wake);
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (!hidden()) wake(); });
}
function poke(r, now) { if (r.due && !now) return; send(r, { t: "pi" }); r.due = Date.now() + DOG.wait; }

export function openRoom(id, opts = {}) {
    const r = {
        id, stay: !!opts.stay, ws: null, connected: false, closed: false, me: null, peers: new Map(), mine: null,
        tries: 0, timer: 0, ping: 0, dog: 0, heard: 0, due: 0, openAt: 0, drops: 0, was: false,
        state(d) { r.mine = d; if (r.connected) send(r, { t: "s", d }); },
        close() { r.closed = true; clearTimeout(r.timer); clearInterval(r.ping); clearInterval(r.dog); OPEN.delete(r); try { if (r.ws) r.ws.close(); } catch (e) { /* gone */ } r.ws = null; r.connected = false; },
    };
    if (!ROOM_RE.test(id) || !allowed()) { r.closed = true; setTimeout(() => opts.onClose && opts.onClose(r), 0); return r; }
    OPEN.add(r);
    const go = () => {
        if (r.closed) return;
        let ws;
        try { ws = new WebSocket(MP_URL + "/room/" + id); } catch (e) { retry(); return; }
        r.ws = ws; r.openAt = Date.now(); r.due = 0;
        ws.onopen = () => send(r, { t: "j", v: 1, room: id, name: opts.name || "Friend", sk: "pink" });
        ws.onmessage = ev => {
            if (r.ws !== ws) return;
            r.heard = Date.now(); r.due = 0;
            let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
            if (!m || typeof m !== "object") return;
            if (m.t === "h") {
                r.connected = true; r.tries = 0; r.me = m.id; r.peers.clear();
                for (const p of Array.isArray(m.peers) ? m.peers.slice(0, 24) : []) if (p && p.id) r.peers.set(p.id, p.d && typeof p.d === "object" ? p.d : null);
                if (r.mine) send(r, { t: "s", d: r.mine });
                clearInterval(r.ping); r.ping = setInterval(() => send(r, { t: "pi" }), 25000);
                opts.onHello && opts.onHello(r);
                for (const [pid, d] of r.peers) if (d) opts.onPeer && opts.onPeer(r, pid, d);
                if (r.was && opts.onBack) { try { opts.onBack(r); } catch (e) { console.warn("[friends] room back", e); } }
                r.was = true;
            } else if (m.t === "+" && m.id) { r.peers.set(m.id, null); }
            else if (m.t === "s" && m.id && m.d && typeof m.d === "object") { r.peers.set(m.id, m.d); opts.onPeer && opts.onPeer(r, m.id, m.d); }
            else if (m.t === "-" && m.id) { r.peers.delete(m.id); opts.onLeave && opts.onLeave(r, m.id); }
        };
        ws.onclose = () => {
            clearInterval(r.ping);
            if (r.ws !== ws) return;
            r.ws = null; r.connected = false; r.peers.clear();
            if (!r.closed && r.stay) retry();
            else if (!r.closed) { r.closed = true; OPEN.delete(r); opts.onClose && opts.onClose(r); }
        };
        ws.onerror = () => { /* onclose follows */ };
    };
    const retry = () => { if (r.closed) return; r.tries++; r.timer = setTimeout(go, Math.min(20000, 1000 * 2 ** Math.min(5, r.tries)) * (0.7 + Math.random() * 0.6)); };
    // the watchdog (rooms that stay): a silent socket is dropped and opened again
    const drop = () => {
        const ws = r.ws;
        r.ws = null; r.connected = false; r.peers.clear(); r.due = 0; r.drops++;
        clearInterval(r.ping); clearTimeout(r.timer);
        if (ws) { try { ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null; ws.close(); } catch (e) { /* gone */ } }
        r.tries = 0; go();
    };
    if (r.stay) r.dog = setInterval(() => {
        if (r.closed || !r.ws || hidden()) return;
        const t = Date.now();
        if (!r.connected) { if (t - r.openAt > DOG.connect) drop(); return; }       // (stuck opening)
        if (r.due && t > r.due) { drop(); return; }                                 // (asked, and nothing came back)
        if (!r.due && t - r.heard > DOG.quiet) poke(r);                            // (quiet for a while: ask)
    }, DOG.every);
    go();
    return r;
}
function send(r, obj) { try { if (r.ws && r.ws.readyState === 1) r.ws.send(JSON.stringify(obj)); } catch (e) { /* offline is fine */ } }
