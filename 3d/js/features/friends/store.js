// features/friends — what's kept on the device (save3d.f.friends, so it rides in the scrapbook's 💾 save code with
// everything else: restore the code on a new phone and the friends are back, and they find her again).
//   me       { bell }        — her doorbell's secret room name (her friend id is ctx.player.id(): ONE identity, core/player.js)
//   list     [{ f, n, sk, b, s, at, nb }]  — a friend: their id, curated name, car skin, THEIR doorbell, our shared
//            secret (from the key exchange), when, and nb = "I still owe them my new doorbell" (after a block)
//   blocked  [{ f, n, at }]   — never again (they can't knock: the doorbell they knew is gone)
//   join     "always" | "ask" | "nobody"   — who can hop in next to her
//   hidden   true = appear offline (no doorbell at all)
//   (ci/accounts) a friend may also carry u (their username, from the server), sv (the server has this friendship),
//            pk-derived s + no b yet (made on the server: their card arrives sealed at the next hello), cin / pb (the
//            card I opened / the doorbell my posted card holds); ek = my long-term key pair; rm = removals to send
import { store, saveSoon } from "../../core/save.js";
import { randStr, B64_RE } from "./crypto.js";
import { CURATED_NAMES } from "../multiplayer/net.js";
import { player, tagOf as tagOfId, ID_RE } from "../../core/player.js";
import { tagged } from "../accounts/badges.js";          // (🏅 a badge beside a friend's USERNAME — it came from the server)

export const CAP = 30, BLOCK_CAP = 50;
export const FID_RE = ID_RE, BELL_RE = /^[A-Z0-9]{11}$/;
export const JOIN = ["always", "ask", "nobody"];
export const S = store("friends", { me: null, list: [], blocked: [], join: "ask", hidden: false });

/** Her identity: the player id (core/player.js) + her doorbell, made once. (The player's SECRET never goes here.) */
export function me() {
    if (!S.me || !BELL_RE.test(S.me.bell)) { S.me = { bell: randStr(11, "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789") }; saveSoon(); }
    if (S.me.fid !== player.id()) { S.me.fid = player.id(); saveSoon(); }
    return S.me;
}
export const bellRoom = bell => "B" + bell;
/** A new doorbell (after a remove / block): every friend left is owed the new name the next time we meet. */
export function newBell() {
    me().bell = randStr(11, "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789");
    for (const f of S.list) f.nb = 1;
    saveSoon();
}

export const validName = n => CURATED_NAMES.includes(n);
const SKIN_RE = /^[a-z0-9_]{1,24}$/;
/** A friend record from the wire (the sealed card they sent): checked field by field, nothing free-form kept. */
export function cleanCard(c) {
    if (!c || typeof c !== "object") return null;
    if (!FID_RE.test(c.f) || !BELL_RE.test(c.b) || !validName(c.n)) return null;
    return { f: c.f, n: c.n, sk: SKIN_RE.test(c.sk) ? c.sk : "pink", b: c.b };
}

export const friend = fid => S.list.find(x => x.f === fid) || null;
export const isBlocked = fid => S.blocked.some(x => x.f === fid);
export const full = () => S.list.length >= CAP;

/** Add (or refresh) a friend. → "added" | "updated" | "full" | "blocked" | "me" | null */
export function addFriend(card, secret) {
    const c = cleanCard(card);
    if (!c || !B64_RE.test(secret || "")) return null;
    if (c.f === me().fid) return "me";
    if (isBlocked(c.f)) return "blocked";
    const old = friend(c.f);
    if (old) { Object.assign(old, c, { s: secret }); saveSoon(); return "updated"; }
    if (full()) return "full";
    S.list.push(Object.assign(c, { s: secret, at: Date.now() }));
    saveSoon();
    return "added";
}
/** Remove a friend (and change her doorbell: the one they knew stops answering). */
export function removeFriend(fid) {
    const i = S.list.findIndex(x => x.f === fid);
    if (i < 0) return false;
    S.list.splice(i, 1);
    newBell();
    return true;
}
/** fn() after every change of who is blocked, also one that came from the server (features/voice ends a call that moment). */
export const blockHooks = [];
export function blocksChanged() { for (const f of blockHooks) { try { f(); } catch (e) { console.error("[friends] block", e); } } }
/** Block: removed, and a request from them is never shown again. */
export function block(fid, name) {
    const f = friend(fid);
    if (f) removeFriend(fid);
    if (FID_RE.test(fid) && !isBlocked(fid)) { S.blocked.push({ f: fid, n: validName(name) ? name : (f && f.n) || "", at: Date.now() }); if (S.blocked.length > BLOCK_CAP) S.blocked.shift(); }
    saveSoon(); blocksChanged();
}
export function unblock(fid) { const i = S.blocked.findIndex(x => x.f === fid); if (i >= 0) { S.blocked.splice(i, 1); saveSoon(); blocksChanged(); } }
export function setJoin(v) { if (JOIN.includes(v)) { S.join = v; saveSoon(); } }
// (onHide: features/friends/index.js — going 🙈 offline takes a fresh ghost in the everyone world, so a friend's screen can't
//  keep putting her name over the car it saw a minute ago)
export const hideHooks = [];
export function setHidden(v) { const was = !!S.hidden; S.hidden = !!v; saveSoon(); if (S.hidden !== was) for (const f of hideHooks) { try { f(S.hidden); } catch (e) { console.error("[friends] hide", e); } } }

/** "Kugel Kid #37" — 12 curated names are shared by many players, so the list adds a stable little number. */
export const tagOf = tagOfId;              // (the same "#37" as ctx.player.label())
export const labelOf = f => (f.u && /^[A-Za-z][A-Za-z0-9_]{2,15}$/.test(f.u) ? tagged(f.u) : `${f.n} #${tagOf(f.f)}`);   // (ci/accounts: their username first)
/** Can we reach them at a doorbell yet? (a friendship made on the server waits for their sealed card) */
export const ready = f => !!(f && f.s && f.b && BELL_RE.test(f.b));
