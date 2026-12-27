// features/friends — 🪪 THE FRIENDS LIST ON THE SERVER (ci/accounts, stage 2; the owner, 2026-11-26: "make the friends
// thing work even if a player is offline"). The list, friend REQUESTS and blocks live on the relay per account
// (server/accounts.mjs); this file keeps the device's list (store.js — what presence / JOIN / missions use) in step.
//
//  • ➕ Add a friend by USERNAME (or from Nearby when the driver has a name): a request that WAITS on the server for a
//    player who is offline. She sees it next time she opens the game (a quiet badge on 👯), says yes / no later.
//  • A friendship made on the server has no doorbell yet: each side seals its card ({ f, n, sk, b } — the same card the
//    in-person handshake sends) with the secret both can derive from their long-term keys (ECDH P-256: my private key,
//    kept in this store and in the 💾 save code, + their PUBLIC key from the server), and posts it on the friendship;
//    the other side opens it at its next hello. The server only ever holds the sealed note.
//  • MIGRATION (friends made before accounts): every on-device friend is "claimed" at hello; when the other side
//    claims back (they updated too) the server has the friendship. Nothing is lost if one side updates first — the
//    device list keeps working through the doorbells as before; a friend the SERVER once confirmed and then dropped
//    (they removed or blocked me) leaves my list too.
//  • remove / block / unblock and "who can send me requests" go to the server as well as the device.
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { b64, unb64, sharedSecret, seal, open, B64_RE } from "./crypto.js";
import * as ST from "./store.js";
import { myCard } from "./handshake.js";

const subtle = (globalThis.crypto && globalThis.crypto.subtle) || null;
const V = { busy: false, again: false, lastSig: "", keyP: null };
const acc = () => ctx.accounts || null;
/** Is her block list whole? The one on this device is there from the first moment; the server may know more (a block made on another device): false until it has
 *  answered once on this page. An answer that never comes stays a "no" (whoever asks keeps asking: askBlocks). She has no online account: this device's list is all there is. */
export const blocksReady = () => { const a = acc(); return !!V.merged || !a || !!a.off; };
export const askBlocks = () => { const a = acc(); if (a && !blocksReady()) a.hello(); };
export const serverOn = () => !!(acc() && acc().on && !acc().off);

// ── my long-term key pair (made once; JWK in the store, so the save code carries it) ──
async function myKeys() {
    if (V.keyP) return V.keyP;
    V.keyP = (async () => {
        const S = ST.S;
        if (S.ek && S.ek.jwk && S.ek.pub) {
            try {
                const priv = await subtle.importKey("jwk", S.ek.jwk, { name: "ECDH", namedCurve: "P-256" }, false, ["deriveBits"]);
                return { priv, pub: S.ek.pub };
            } catch (e) { /* remake below */ }
        }
        const kp = await subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
        const jwk = await subtle.exportKey("jwk", kp.privateKey), pub = b64(await subtle.exportKey("raw", kp.publicKey));
        S.ek = { jwk: { kty: jwk.kty, crv: jwk.crv, d: jwk.d, x: jwk.x, y: jwk.y }, pub };
        saveSoon();
        return { priv: await subtle.importKey("jwk", S.ek.jwk, { name: "ECDH", namedCurve: "P-256" }, false, ["deriveBits"]), pub };
    })().catch(e => { V.keyP = null; throw e; });
    return V.keyP;
}

// ── what my hello carries: my public key, the friends I still claim, my sealed cards ──
const due = new Map();           // fid → sealed card to post next hello
if (ctx.accounts && ctx.accounts.addHelloExtra) install(); else on("boot", install);
function install() {
    if (!ctx.accounts || !ctx.accounts.addHelloExtra || V.installed) return;
    V.installed = true;
    ctx.accounts.addHelloExtra(async () => {
        if (!subtle) return {};
        const out = { pk: (await myKeys()).pub };
        const claims = ST.S.list.filter(f => !f.sv).map(f => f.f);
        if (claims.length) out.claims = claims.slice(0, 40);
        if (due.size) { out.cards = Object.fromEntries(due); due.clear(); }
        return out;
    });
}

/** The server's view → my device list. */
async function reconcile(view) {
    if (!view || !subtle) return;
    if (V.busy) { V.again = true; return; }
    V.busy = true;
    try {
        const S = ST.S, mine = ST.me();
        let changed = false, needHello = false;
        const onServer = new Set(), arrived = [];
        for (const F of view.friends || []) {
            if (!ST.FID_RE.test(F.f) || F.f === mine.fid) continue;
            if ((S.rm || []).includes(F.f)) continue;             // (I removed them; the server hears it below)
            onServer.add(F.f);
            let f = ST.friend(F.f);
            if (!f) {
                if (ST.isBlocked(F.f)) continue;                     // (the block reaches the server below)
                if (S.list.length >= ST.CAP) continue;
                f = { f: F.f, n: "Cholent Boy", sk: "pink", at: F.at || Date.now() };
                S.list.push(f); changed = true;
                emit("friends:made", { f: F.f, n: f.n, result: "server" });
            }
            if (!f.sv) { f.sv = 1; changed = true; }
            if (F.n !== (f.u || null)) { if (F.n) f.u = F.n; else delete f.u; changed = true; }
            const pk = typeof F.pk === "string" && B64_RE.test(F.pk) ? F.pk : "";
            if (pk && pk !== f.pk) { f.pk = pk; changed = true; }
            if (!f.s && pk) {
                const s = await sharedSecret((await myKeys()).priv, pk);
                if (s) { f.s = s; f.ks = pk; changed = true; }
            }
            // (ci/presence) their key changed since I made our secret from it (a new phone without the save code, a lost
            // key): make it again from the new one — and my card for them is sealed again below
            if (f.s && f.ks && pk && f.ks !== pk) {
                const s = await sharedSecret((await myKeys()).priv, pk);
                if (s && s !== f.s) { f.s = s; f.ks = pk; delete f.cin; f.pb = ""; changed = true; } else if (s) { f.ks = pk; changed = true; }
            }
            if (f.s && typeof F.c === "string" && F.c !== f.cin) {
                let card = await open(f.s, F.c);
                // (ci/presence) their card doesn't open with our secret: the two sides hold DIFFERENT secrets (one made in
                // person, the other from the keys after a remove + add by name; or one made from an old key) — each side
                // could only ever read nothing from the other: "not playing" for good. The secret from our keys opens it
                // → both sides use that one from now on (mine for them is sealed again with it below).
                if (!card && pk) {
                    const s2 = await sharedSecret((await myKeys()).priv, pk);
                    const c2 = s2 && s2 !== f.s ? await open(s2, F.c) : null;
                    if (c2) { card = c2; f.s = s2; f.ks = pk; f.pb = ""; changed = true; }
                }
                const c = ST.cleanCard(card);
                if (c && c.f === f.f) { const first = !ST.ready(f); f.b = c.b; f.n = c.n; f.sk = c.sk; f.cin = F.c; changed = true; if (first) arrived.push(f.f); }
                else if (f.cbad !== F.c) { f.cbad = F.c; changed = true; }          // (the friends check: "their card doesn't open")
            }
            // my card for them: not on the server yet, or my doorbell changed since I posted it
            if (f.s && (!F.mine || f.pb !== mine.bell)) {
                due.set(f.f, await seal(f.s, myCard()));
                f.pb = mine.bell; needHello = true; changed = true;
            }
        }
        // a friend the server confirmed once and doesn't list any more: they removed / blocked me
        for (const f of S.list.slice()) if (f.sv && !onServer.has(f.f)) { S.list.splice(S.list.indexOf(f), 1); changed = true; emit("friends:gone", { f: f.f }); }
        // blocks: the server's + mine (a block made before accounts goes up once)
        const sb = new Map((view.blocks || []).map(b => [b.f, typeof b.n === "string" ? b.n : ""]));
        // (an unblock the server never heard of goes up now: its list brought the block back)
        for (const fid of (S.ub || []).slice()) { if (sb.has(fid)) sendUnblock(fid); else S.ub = S.ub.filter(x => x !== fid); }
        for (const b of view.blocks || []) if (!ST.isBlocked(b.f) && ST.FID_RE.test(b.f) && !(S.ub || []).includes(b.f)) { S.blocked.push({ f: b.f, n: "", u: b.n || "", at: b.at || Date.now() }); changed = true; }
        V.merged = true; ST.blocksChanged();
        // (sent until the server's own list has it, not once: a block made while it couldn't be reached was marked as sent and never got there.
        //  sv = it had it once: gone from there since means she lifted it on another device)
        // (u = their username: `n` is what their card said, which may be another name; the moon knows people by username)
        for (const b of S.blocked) { if (sb.has(b.f)) { if (sb.get(b.f) && b.u !== sb.get(b.f)) { b.u = sb.get(b.f); changed = true; } if (!b.sv) { b.sv = 1; changed = true; } } else if (!b.sv) acc().call("/acct/block", { f: b.f }); }
        // removals made while the server couldn't be reached go up now
        for (const fid of (S.rm || []).slice()) acc().call("/acct/remove", { f: fid }).then(r => { if (r.st === 200) { S.rm = (S.rm || []).filter(x => x !== fid); saveSoon(); } });
        if (changed) saveSoon();
        const sig = JSON.stringify([(view.inReq || []).map(r => r.f), (view.outReq || []).map(r => r.f), [...onServer]]);
        if (changed || sig !== V.lastSig) { V.lastSig = sig; emit("friends:server", { view }); }
        if (needHello) setTimeout(() => acc() && acc().hello(true), ctx.TEST ? 200 : 1200);
        // her card just came: we can ring her doorbell now — index.js knocks at once (she shows as playing in a second,
        // and the knock tells HER game that I'm on)
        for (const fid of arrived) emit("friends:ready", { f: fid });
        if (ST.S.list.some(f => f.sv && !ST.ready(f))) quicken();
    } finally {
        V.busy = false;
        if (V.again) { V.again = false; reconcile(acc() && acc().view); }
    }
}
on("accounts:view", e => { reconcile(e && e.view).catch(err => console.warn("[friends] sync", err)); });
// a friendship made in person (Nearby / a party / a code) → the server learns it at the next hello (a claim from each side)
on("friends:made", e => { if (e && e.result !== "server" && serverOn()) setTimeout(() => acc().hello(true), ctx.TEST ? 300 : 1500); });
// she deleted her online account: the friends list went with it
on("accounts:deleted", () => { ST.S.list.length = 0; ST.newBell(); saveSoon(); emit("friends:server", {}); });

// ── a NEW friendship settles in seconds (owner 2026-12-15: two players added each other and each showed the other as
//    "not playing" — they were both right there). A friendship made on the server needs each side's sealed card before
//    a doorbell can be rung, and cards only travel with a hello: boot, every 5 minutes, 👯 opened. So A learnt of B's yes
//    up to 5 minutes late, and B got A's card up to 5 minutes after that. Now, while something is still on its way
//    (I just asked / answered, a friend's card hasn't come, an ask of mine from the last hour is waiting), the hello
//    runs every few seconds — and stops by itself. The server allows a hello every 0.4 s per account. ──
const QUICK = { until: 0, at: 0, fast: 5000, slow: 45000, span: 180000, looking: 8000, app: "" };
if (ctx.TEST) { QUICK.fast = 400; QUICK.slow = 2500; QUICK.span = 8000; QUICK.looking = 1200; }
// (times that are compared with the SERVER's — an ask's `at` — use the relay's clock: a device whose own clock is wrong
//  must not fall out of the lane)
const relayNow = () => (ctx.worldClock && ctx.worldClock.synced ? ctx.worldClock.now() : Date.now());
// while she is LOOKING at 👯 the list keeps itself fresh: an ask a friend sent a moment ago shows up while the screen is
// open (it used to need the screen closed and opened again, 20 s after the last hello)
on("phone:app", e => { QUICK.app = (e && e.app) || ""; });
on("phone:close", () => { QUICK.app = ""; });
const looking = () => (QUICK.app === "friends" || QUICK.app === "owparty") && !!(ctx.phone && ctx.phone.isOpen);
/** Something just changed between me and a friend: hello every few seconds for a while. */
export function quicken(ms = QUICK.span) { QUICK.until = Math.max(QUICK.until, Date.now() + ms); }
function quickGap(t = Date.now()) {
    if (t < QUICK.until) return QUICK.fast;
    if (looking()) return QUICK.looking;
    if (ST.S.list.some(f => f.sv && !ST.ready(f))) return QUICK.slow;                       // a card still owed
    const rt = relayNow();
    if (requests().outReq.some(r => rt - (r.at || 0) < 3600000)) return QUICK.slow;       // she may say yes any minute
    return 0;
}
setInterval(() => {
    if (!serverOn() || !subtle || (typeof document !== "undefined" && document.hidden)) return;
    const t = Date.now(), gap = quickGap(t);
    if (!gap || t - QUICK.at < gap) return;
    QUICK.at = t;
    acc().hello(true);
}, ctx.TEST ? 200 : 1000);
export const quickDebug = () => ({ gap: quickGap(), until: QUICK.until });

// ── requests ──
/** → the server's waiting requests: { inReq: [{ f, n, at }], outReq: [...] } */
export function requests() { const v = acc() && acc().view; return { inReq: (v && v.inReq) || [], outReq: (v && v.outReq) || [] }; }
export const badge = () => (serverOn() ? requests().inReq.filter(r => !ST.isBlocked(r.f)).length : 0);
const after = async r => { await acc().hello(true); return r; };
/** ➕ Ask by username (`{ to }`) or a ghost's ticket (`{ t, room, rid }`). → the server's why: sent | friends | none | self | closed | full | outfull | busy | slow | offline */
export async function ask(who) {
    if (!serverOn()) return "offline";
    const r = await acc().call("/acct/ask", who);
    if (r.st === 429) return "slow";
    if (r.st !== 200 || !r.j) return "offline";
    if (r.j.f && ST.S.rm) ST.S.rm = ST.S.rm.filter(x => x !== r.j.f);
    quicken();
    return after(r.j.why || (r.j.ok ? "sent" : "none"));
}
export async function answer(fid, yes) {
    if (!serverOn()) return "offline";
    if (yes && ST.S.rm) ST.S.rm = ST.S.rm.filter(x => x !== fid);
    const r = await acc().call("/acct/answer", { f: fid, yes: !!yes });
    if (r.st !== 200 || !r.j) return "offline";
    if (yes) quicken();
    return after(r.j.why || "gone");
}
export async function cancel(fid) { if (!serverOn()) return false; await acc().call("/acct/cancel", { f: fid }); await after(0); return true; }
export function removed(fid) {
    const S = ST.S;
    S.rm = (S.rm || []).filter(x => x !== fid).concat(fid).slice(-40); saveSoon();
    if (serverOn()) acc().call("/acct/remove", { f: fid }).then(r => { if (r.st === 200) { S.rm = S.rm.filter(x => x !== fid); saveSoon(); } acc().hello(true); });
}
const sendUnblock = fid => acc().call("/acct/unblock", { f: fid }).then(r => { if (r.st === 200) { ST.S.ub = (ST.S.ub || []).filter(x => x !== fid); saveSoon(); } return r; });
export function blocked(fid) { ST.S.ub = (ST.S.ub || []).filter(x => x !== fid); if (serverOn()) acc().call("/acct/block", { f: fid }).then(() => acc().hello(true)); }
export function unblocked(fid) { ST.S.ub = (ST.S.ub || []).filter(x => x !== fid).concat(fid).slice(-40); saveSoon(); if (serverOn()) sendUnblock(fid).then(() => acc().hello(true)); }
export const WHO = ["everyone", "fof", "nobody"];
export const who = () => { const v = acc() && acc().view; return WHO[(v && v.me && v.me.who) || 0]; };
export async function setWho(w) {
    const i = WHO.indexOf(w);
    if (i < 0 || !serverOn()) return false;
    const r = await acc().call("/acct/set", { who: i });
    if (r.st === 200 && acc().view) acc().view.me.who = i;
    emit("friends:server", {});
    return r.st === 200;
}
/** (ci/presence) The secret our long-term keys make with this friend (null when the server never told me their key). */
export async function keySecret(f) {
    if (!subtle || !f || typeof f.pk !== "string" || !B64_RE.test(f.pk)) return null;
    try { return await sharedSecret((await myKeys()).priv, f.pk); } catch (e) { return null; }
}
export { reconcile, myKeys };
