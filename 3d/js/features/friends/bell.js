// features/friends — THE DOORBELL: presence + join across rooms with the existing relay (no server change).
//
// Every player has a private relay room named by a long random secret (store.js me().bell) that only her friends
// know. While she plays — with at least one friend, not "appear offline", not in Dina's mode — her game sits quietly
// in it (one idle socket) with the state { o: 1 }. A friend's game KNOCKS for a moment (👯 opened, once at boot):
//   knock  → { k: { f: their friend id, c: sealed({ q: "where" | "join", ts, nn: nonce, n, sk, w, nb? }) } }
//   answer ← { o: 1, r: [{ to: their peer id, c: sealed({ on, w, i, j, code?, u?, wait?, no? }) }] }
// sealed = AES-GCM with that friendship's own secret: anyone else at the doorbell (or the relay) reads nothing.
// A knock that isn't from a current friend, doesn't open, is stale (> 10 min) or replays a nonce gets no answer.
// Knocking also tells HER that the friend is on (and where) — presence both ways, no extra traffic.
// Both sides also say which ghost they are in the EVERYONE room (`m`: the relay's random connection id there) — sealed,
// so only a friend can tell that "Pink 42" is really her friend: her ghost is labelled 👯 + the friend's name
// (multiplayer's labelFor ← byMp). Strangers see the same random label as ever.
import { ctx, emit } from "../../core/ctx.js";
import { seal, open, randStr } from "./crypto.js";
import { openRoom } from "./room.js";
import { S, me, bellRoom, friend, isBlocked, BELL_RE, validName, labelOf, ready } from "./store.js";
import { myName } from "../multiplayer/net.js";
import { keySecret } from "./server.js";
import { saveSoon, tab } from "../../core/save.js";

const SKEW = 10 * 60000, REPLY_LIFE = 30000, KNOCK_MS = 6000, JOIN_MS = 30000, PARALLEL = 3;
// A knock carries the time (a stale one gets no answer). The DEVICE's clock was used for it: a phone / a car screen whose
// clock is more than 10 minutes off never got an answer and showed every friend as "not playing", both ways. The
// relay's clock (the world clock, when it has been measured) is the same on every screen; a knock is fresh when it is
// fresh by EITHER clock, so a copy of the game from before this still gets its answer.
const relayNow = () => (ctx.worldClock && ctx.worldClock.synced ? ctx.worldClock.now() : Date.now());
const fresh = ts => Math.abs(Date.now() - ts) <= SKEW || Math.abs(relayNow() - ts) <= SKEW;
/** What I know about each friend right now: fid → { on, w, i, j, at, from: "knock" | "knocked", why?, ok? }
 *  (ci/presence) a friend who isn't on says WHY, so the 👯 row can tell the truth: why "away" (nobody at their doorbell:
 *  not playing) · "quiet" (someone is at their doorbell but no answer came: couldn't reach them) · "net" (I couldn't reach
 *  the relay) · "card" (a friendship made by name whose sealed card hasn't come yet). ok = when they last answered me. */
export const seen = new Map();
const nonces = new Map();                // fid → recent nonces (replays get nothing)
const B = { room: null, bell: "", replies: [], asks: [], backAt: 0 };      // my doorbell; asks = friends waiting for "ask me"

// ── where am I (a few words, for my friends only) ─────────────────────────
export function where() {
    const pr = ctx.party && ctx.party.presenceOf ? ctx.party.presenceOf() : null;
    const town = ctx.town && ctx.town.id, T = ctx.town && ctx.town.towns;
    const place = town ? `in ${(T && T[town] && T[town].name) || town}` : "on the highway";
    let label = pr && pr.label ? pr.label : "playing";
    if (pr && pr.mode === "drive" && pr.icon === "🚗") label = "";
    let w = label && pr.mode === "in" ? label : label ? `${place} · ${label}` : place;
    // (✈️ features/abroad: overseas she shows as "✈️ in Israel" — and the knock carries her region, rg)
    const R = ctx.region, rg = R && R.abroad ? R.id : "us";
    if (rg !== "us") w = `✈️ in ${R.label(rg)}${town ? ` · ${(T && T[town] && T[town].name) || town}` : ""}`;
    const out = { w: String(w).slice(0, 48), i: String(rg !== "us" ? "✈️" : (pr && pr.icon) || "🚗").slice(0, 8), rg };
    const M = ctx.mp;
    if (M && M.connected && M.room === "lobby" && validM(M.myId)) out.m = M.myId;        // (which ghost I am in EVERYONE)
    // …and my SESSION TAG there (the relay id above changes with every room — every 2 km of highway, every town — so a
    // friend's 👯 name fell off her car at each boundary until the next knock; the tag is the same all the way. It's
    // already in my public state; sealed here it only tells a FRIEND that this one is me. 🙈 / a block make a new one.)
    const sid = ctx.mpNet && ctx.mpNet.MP && ctx.mpNet.MP.sid;
    if (M && M.connected && M.room === "lobby" && validS(sid)) out.ms = sid;
    return out;
}
/** A knock's / an answer's region ("us" when an older copy of the game didn't say). */
export const rgOf = q => (q && typeof q.rg === "string" && /^[a-z]{2}$/.test(q.rg) ? q.rg : "us");
const M_RE = /^[A-Za-z0-9_-]{1,24}$/;
const validM = m => typeof m === "string" && M_RE.test(m);
const validS = m => typeof m === "string" && /^[a-z0-9]{8}$/.test(m);
const mine = (v, id, sid) => (validM(id) && v.m === id) || (validS(sid) && v.ms === sid);
/** A ghost in the EVERYONE room → my friend's label if it's one of my friends (they told me, sealed), else null. */
export function byMp(id, sid) {
    if (!validM(id) && !validS(sid)) return null;
    const t = Date.now();
    for (const [fid, v] of seen) if (v.on && mine(v, id, sid) && t - v.at < 45 * 60000) { const f = friend(fid); if (f) return labelOf(f); }
    return null;
}
/** …and that friend's id (features/together's ✋ RIDE WITH on her car). */
export function fidByMp(id, sid) {
    if (!validM(id) && !validS(sid)) return null;
    const t = Date.now();
    for (const [fid, v] of seen) if (v.on && mine(v, id, sid) && t - v.at < 45 * 60000 && friend(fid)) return fid;
    return null;
}
const dinaMode = () => /^dina/.test(ctx.state || "") || !!(ctx.G && ctx.G.mode === "dina");
/** Out in the open world (where a friend can land next to her). */
// (ci/friendsfix: inside a room counts — a friend in a shop / a house answered "busy" and nobody could join her)
// (…and on her own open run — a Story Trip, the Shabbos Rush or a parking challenge has its own goal: a friend's "always" join
//  ended it on the spot and dropped her on the old lobby screen. Those answer "busy"; a group's Road Trip is fine.)
const openMode = () => !!ctx.G && !ctx.G.ended && (ctx.G.mode === "cruise" || ctx.G.mode === "party");
const inWorld = () => { const d = ctx.states[ctx.state] || {}; return !!(d.driving || ctx.state === "footRun" || ctx.state === "interior") && openMode() && !ctx.dialogOpen; };

// ── my doorbell ───────────────────────────────────────────────────────────
export function bellWanted() { return tab.mine && !S.hidden && S.list.length > 0 && !dinaMode() && !!(ctx.mp && ctx.mp.allowed); }
export function tickBell() {
    const want = bellWanted(), bell = me().bell;
    if (B.room && (!want || B.bell !== bell)) { B.room.close(); B.room = null; B.replies = []; }
    if (!want || B.room) return;
    B.bell = bell;
    // (onBack — ci/presence: my doorbell was dropped (a silent socket after sleep / a network handoff) and is open again:
    //  knock at my friends' doors, which also tells THEM I'm on — they had me as "not playing" meanwhile)
    B.room = openRoom(bellRoom(bell), { stay: true, name: "Friend", onPeer: onKnock, onLeave: (r, pid) => dropAsk(pid),
        onBack: () => { if (Date.now() - B.backAt < 15000) return; B.backAt = Date.now(); setTimeout(() => checkAll(), 300); } });
    B.room.state({ o: 1 });
}
export const bellOpen = () => !!(B.room && B.room.connected);
/** My doorbell, for the friends check: { want, open, heard (ms ago), drops } */
export const bellInfo = () => ({ want: bellWanted(), open: bellOpen(), heard: B.room && B.room.heard ? Date.now() - B.room.heard : -1, drops: B.room ? B.room.drops : 0 });
function reply(pid, c) {
    const t = Date.now();
    B.replies = B.replies.filter(x => x.to !== pid && t - x.at < REPLY_LIFE).slice(-3);
    B.replies.push({ to: pid, c, at: t });
    if (B.room) B.room.state({ o: 1, r: B.replies.map(x => ({ to: x.to, c: x.c })) });
}
async function onKnock(r, pid, d) {
    const k = d && d.k;
    if (!k || typeof k.f !== "string" || typeof k.c !== "string") return;
    const f = friend(k.f);
    if (!f || !f.s || isBlocked(k.f)) return;
    let q = await open(f.s, k.c);
    // (ci/presence) sealed with the secret from our long-term keys, not the one I hold: they moved to it (server.js) —
    // so do I, or we'd never hear each other again
    if (!q) { const s2 = await keySecret(f); const q2 = s2 && s2 !== f.s ? await open(s2, k.c) : null; if (q2) { q = q2; f.s = s2; f.ks = f.pk; f.pb = ""; saveSoon(); } }
    if (!q || typeof q.ts !== "number" || !fresh(q.ts) || typeof q.nn !== "string") return;
    const seenN = nonces.get(f.f) || [];
    if (seenN.includes(q.nn)) return;
    seenN.push(q.nn); if (seenN.length > 24) seenN.shift(); nonces.set(f.f, seenN);
    // they're on: refresh what I know (their name / car may have changed; they reached my CURRENT doorbell)
    if (validName(q.n)) f.n = q.n;
    if (typeof q.sk === "string" && /^[a-z0-9_]{1,24}$/.test(q.sk)) f.sk = q.sk;
    if (typeof q.nb === "string" && BELL_RE.test(q.nb)) f.b = q.nb;
    f.nb = 0;
    seen.set(f.f, { on: true, w: typeof q.w === "string" ? q.w.slice(0, 48) : "", i: typeof q.i === "string" ? q.i.slice(0, 8) : "🚗", m: validM(q.m) ? q.m : "", ms: validS(q.ms) ? q.ms : "", rg: rgOf(q), at: Date.now(), from: "knocked", ok: Date.now() });
    emit("friends:presence", { f: f.f });
    const base = Object.assign({ on: 1, j: S.join, re: q.nn }, where());
    if (q.q !== "join") { reply(pid, await seal(f.s, base)); return; }
    // a friend wants to hop in next to me
    if (S.join === "nobody") { reply(pid, await seal(f.s, Object.assign(base, { no: "nobody" }))); return; }
    // (a JOIN is a teleport: never across an ocean — features/abroad)
    if (rgOf(q) !== base.rg) { reply(pid, await seal(f.s, Object.assign(base, { no: "overseas" }))); return; }
    if (!inWorld()) { reply(pid, await seal(f.s, Object.assign(base, { no: "busy" }))); return; }
    if (S.join === "always") { await letIn(f, pid, base); return; }
    // ask me: one quiet chip + the 👯 app; they wait (≤ 30 s)
    B.asks = B.asks.filter(a => a.f !== f.f);
    B.asks.push({ f: f.f, pid, at: Date.now(), base });
    reply(pid, await seal(f.s, Object.assign({}, base, { wait: 1 })));
    emit("friends:joinAsk", { f: f.f, n: labelOf(f) });
}
function dropAsk(pid) { const n = B.asks.length; B.asks = B.asks.filter(a => a.pid !== pid); if (n !== B.asks.length) emit("friends:joinAsk", {}); }
/** Friends waiting for my yes: [{ f, at }] (fresh ones). */
export function joinAsks() { const t = Date.now(); B.asks = B.asks.filter(a => t - a.at < JOIN_MS && friend(a.f)); return B.asks.map(a => ({ f: a.f, at: a.at })); }
/** ✓ / ✗ on a friend's join ask. */
export async function answerJoin(fid, yes) {
    const a = B.asks.find(x => x.f === fid), f = friend(fid);
    B.asks = B.asks.filter(x => x.f !== fid);
    emit("friends:joinAsk", {});
    if (!a || !f) return false;
    if (!yes) { reply(a.pid, await seal(f.s, Object.assign({}, a.base, { no: "ask" }))); return true; }
    if (!inWorld()) { reply(a.pid, await seal(f.s, Object.assign({}, a.base, { no: "busy" }))); return false; }
    await letIn(f, a.pid, a.base);
    return true;
}
/** Make sure I'm in a party (a silent 🌍 Free Roam if not) and hand the friend its code + my seat. */
async function letIn(f, pid, base) {
    const P = ctx.party;
    if (!P) return;
    if (!P.active) {
        if (!P.hostRoam || P.hostRoam() === false) { reply(pid, await seal(f.s, Object.assign(base, { no: "busy" }))); return; }
        // (opening my group takes a moment — up to 12 s below — but a knock gives up after KNOCK_MS (6 s): on a slow
        //  phone / a slow link "always" came back as "isn't playing right now" and she was left standing by my car.
        //  "One moment" first — the same wait an ask-me answer sends, so her knock waits JOIN_MS — then the code)
        reply(pid, await seal(f.s, Object.assign({}, base, { wait: 1, open: 1 })));
    }
    const t0 = Date.now();
    while (!(P.connected && P.code && P.uid) && Date.now() - t0 < 12000) await new Promise(r => setTimeout(r, 200));
    if (!(P.connected && P.code)) { reply(pid, await seal(f.s, Object.assign(base, { no: "busy" }))); return; }
    reply(pid, await seal(f.s, Object.assign(base, { code: P.code, u: P.uid })));
    emit("friends:letIn", { f: f.f });
}

// ── knocking at a friend's doorbell ───────────────────────────────────────
/** → { on: false } | { on: true, w, i, j, code?, u?, no? }   (q "where" | "join") */
export function knock(f, q = "where", onWait = null) {
    if (!ready(f)) {                                                    // (a server friendship whose card hasn't come yet)
        const o = seen.get(f.f);
        if (!(o && o.on)) seen.set(f.f, { on: false, at: Date.now(), from: "knock", why: "card", ok: o && o.ok });
        return Promise.resolve({ on: false, why: "card" });
    }
    return new Promise(resolve => {
        let done = false, owner = null, sent = false, nn = randStr(8), waiting = false, why = "net";
        const finish = v => {
            if (done) return; done = true; clearTimeout(timer); r.close();
            const t = Date.now(), o = seen.get(f.f);
            if (v && v.on) seen.set(f.f, { on: true, w: v.w || "", i: v.i || "🚗", j: v.j || "ask", m: validM(v.m) ? v.m : "", ms: validS(v.ms) ? v.ms : "", rg: rgOf(v), at: t, from: "knock", ok: t });
            else if (v) seen.set(f.f, { on: false, at: t, from: "knock", why: "away", ok: o && o.ok });
            // (no answer: one lost knock doesn't flip a friend who answered — or knocked at MY door — in the last 90 s)
            else if (!(o && o.on && t - (o.ok || 0) < 90000)) seen.set(f.f, { on: false, at: t, from: "knock", why, ok: o && o.ok });
            emit("friends:presence", { f: f.f });
            resolve(v || { on: false, why });
        };
        let timer = setTimeout(() => finish(owner ? null : { on: false }), KNOCK_MS);
        const r = openRoom(bellRoom(f.b), {
            name: "Friend",
            onHello: rm => { why = "quiet"; owner = [...rm.peers].find(([, d]) => d && d.o === 1); if (!owner) setTimeout(() => { if (!sent && !done) finish({ on: false }); }, 1500); else go(rm); },
            onPeer: async (rm, pid, d) => {
                if (!d || d.o !== 1) return;
                if (!owner) { owner = [pid, d]; go(rm); }
                const mine = Array.isArray(d.r) ? d.r.find(x => x && x.to === rm.me) : null;
                if (!mine) return;
                const v = await open(f.s, mine.c);
                if (!v || v.re !== nn) return;
                if (v.wait) { if (!waiting) { waiting = true; clearTimeout(timer); timer = setTimeout(() => finish(Object.assign(v, { no: v.open ? "busy" : "ask", wait: 0 })), JOIN_MS); if (onWait && !v.open) onWait(); } return; }      // (v.open: they're opening their group for me — nobody is being asked)
                if (f.nb) f.nb = 0;                 // (my new doorbell went with the knock)
                finish(v);
            },
            onClose: () => finish(null),
        });
        async function go(rm) {
            if (sent) return; sent = true;
            const m = me(), body = Object.assign({ q, ts: relayNow(), nn, n: myName(), sk: (ctx.car && ctx.car.skinKey) || "pink" }, where());
            if (f.nb) body.nb = m.bell;
            rm.state({ k: { f: m.fid, c: await seal(f.s, body) } });
        }
    });
}
/** Knock at every friend's door (a few at a time): who's on, and where. */
let checking = null;
export function checkAll() {
    if (checking) return checking;
    if (!(ctx.mp && ctx.mp.allowed) || S.hidden || dinaMode()) return Promise.resolve();
    const list = S.list.filter(ready);
    checking = (async () => {
        const again = [];
        const run = async () => { while (list.length) { const f = list.shift(); if (friend(f.f)) { const v = await knock(f, "where"); if (v.why === "quiet" || v.why === "net") again.push(f); } } };
        await Promise.all(Array.from({ length: PARALLEL }, run));
        // (ci/presence: someone was at their doorbell but no answer came / the relay didn't answer — knock once more, a
        //  moment later: a slow phone, a socket that was just being replaced)
        if (again.length) { await new Promise(r => setTimeout(r, 1500)); list.push(...again); await Promise.all(Array.from({ length: PARALLEL }, run)); }
    })().finally(() => { checking = null; emit("friends:checked", {}); });
    return checking;
}
export const checkingNow = () => !!checking;
export const debug = () => ({ bell: B.bell, open: bellOpen(), replies: B.replies.length, asks: B.asks.map(a => a.f), seen: [...seen].map(([f, v]) => ({ f, on: v.on, w: v.w })) });
