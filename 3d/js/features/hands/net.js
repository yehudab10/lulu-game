// features/hands/net.js — 🙌 who else has her hands on it. No message of its own while they work: her own number rides on the update she already sends
// (`d.mh`, and `d.x.mh` in a group's snapshot; ≈ 30 bytes, only while her hands are on something). One small reliable event when it's done, one when she takes hold.
import { ctx, on } from "../../core/ctx.js";
import * as R from "./rules.js";

const ABC = "abcdefghijklmnopqrstuvwxyz0123456789";
/** This page's id in the sum: random, says nothing about her. */
export const ME = Array.from({ length: 5 }, () => ABC[Math.floor(Math.random() * 36)]).join("");
/** heard: key → Map uid → { uid, grip, w, q, at (ms), name, mp, pt } · sums: key → { at, w: Map uid → w } (kept a while: the thing may be built on this screen later) */
export const N = { heard: new Map(), sums: new Map(), mine: null, sentX: "", ends: new Map(), sent: 0, onEnd: null };
const wall = () => performance.now();
/** The grip of somebody who has just let go (her last number still rides along for a moment: it counts, her hands don't). */
export const OFF = 11;

/** Her own field right now (multiplayer/index.js asks at every tick), or null. */
export const wireNow = () => N.mine;
export function setMine(o) {
    N.mine = o ? R.encode(o) : null; const k = N.mine ? N.mine.join() : "";
    if (k !== N.sentX) { N.sentX = k; try { if (ctx.party && ctx.party.active && ctx.party.setX) ctx.party.setX("mh", N.mine); } catch (e) { /* not in a group */ } }
}
const clean = s => String(s || "").replace(/^[👯\s]+/u, "").slice(0, 18);
function hear(a, src, id, name, rid = null) {
    const m = R.decode(a); if (!m || m.uid === ME) return;
    let H = N.heard.get(m.key); if (!H) { if (N.heard.size > 24) N.heard.delete(N.heard.keys().next().value); N.heard.set(m.key, H = new Map()); }
    const t = wall(), was = H.get(m.uid); if (!was && H.size >= 24) return;
    H.set(m.uid, { uid: m.uid, grip: m.grip, w: Math.max(m.w, was ? was.w : 0), q: m.q, at: t, name: clean(name) || (was && was.name) || "Somebody", mp: src === "mp" ? id : was && was.mp || null, rid: rid || (was && was.rid) || null, pt: src === "pt" ? id : was && was.pt || null });
    let S = N.sums.get(m.key); if (!S) { if (N.sums.size > 40) N.sums.delete(N.sums.keys().next().value); N.sums.set(m.key, S = { at: t, w: new Map() }); }
    S.at = t; const put = (u, w) => { if (w > (S.w.get(u) || 0) && (S.w.has(u) || S.w.size < 60)) S.w.set(u, w); }; put(m.uid, m.w); for (const [u, w] of m.rest) if (u !== ME) put(u, w);
}
const SEEN = new Map();      // peer → the packet we read last (a frozen line repeats itself: that is not hearing from her)
/** Look at everybody's last update (a few times a second). */
export function listen() {
    const peers = ctx.mp && ctx.mp._debug && ctx.mp._debug.peers;
    if (peers) for (const id in peers) { const p = peers[id]; if (!p.mh || p.left) { SEEN.delete(id); continue; } if (SEEN.get(id) === p.lastPacket) continue; SEEN.set(id, p.lastPacket); hear(p.mh, "mp", id, p.name, p.id); }
    if (ctx.party && ctx.party.active && ctx.party.members) for (const u of ctx.party.members()) {
        const uid = u && u.uid || u; if (!uid || uid === ctx.party.uid) continue; const p = ctx.party.peer(uid), a = p && p.x && p.x.mh; if (a && ctx.party.fresh(p, 2500)) hear(a, "pt", uid, ctx.party.displayName(uid));
    }
    if (SEEN.size > 200) SEEN.clear();
}
/** Whoever has her hands on `key` now: [{ uid, grip, w, q, name, mp, pt }] */
export function onIt(key) { const H = N.heard.get(key), t = wall(), out = []; if (H) for (const h of H.values()) if (t - h.at < R.TUNE.fresh && h.grip < OFF) out.push(h); return out; }
export const nameOf = (key, uid) => { const H = N.heard.get(key), h = H && H.get(uid); return h ? h.name : null; };
export const sumOf = key => { const S = N.sums.get(key); return S ? S.w : null; };

/** It's done: everybody hears it once (whoever finished it says so). */
export function sayEnd(key) { N.sent++; N.ends.set(key, wall()); try { if (ctx.mp && ctx.mp.event) ctx.mp.event("hands", { k: key }); } catch (e) { /* alone */ } try { if (ctx.party && ctx.party.active) ctx.party.broadcast("mhe", key); } catch (e) { /* alone */ } }
const end = key => { if (typeof key !== "string" || !/^[a-z0-9]{1,8}$/.test(key)) return; if (N.ends.size > 60) N.ends.delete(N.ends.keys().next().value); N.ends.set(key, wall()); if (N.onEnd) N.onEnd(key); };
on("mp:event", e => { if (e && e.k === "hands" && e.d) end(e.d.k); });
on("party:bc", e => { if (e && e.k === "mhe" && e.a) end(e.a[0]); });
// (left the group: what she had her hands on isn't told to the next one. Her extras go along when she steps from one group straight into another)
on("party:status", e => { if (e && e.want === false) { N.sentX = ""; ctx.party.setX("mh", null); } });
