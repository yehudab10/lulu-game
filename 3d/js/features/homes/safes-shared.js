// features/homes — 🔐 SAFES, stage 3: THE SAME SAFE FOR EVERYONE (golden rule 11). Offline every call here is a no-op and
// the safe is hers alone.
//   · ONE CRACKER AT A TIME: the dial takes `ctx.mp.claim("sf:<door>")` (held while she turns it, dropped after) — anyone
//     else at the same safe meanwhile: "…someone's already at it."
//   · AN OPEN SAFE STAYS OPEN for whoever walks in later: a room note (`ctx.roomMemory`, "sf:<door>" › "open", 20 min) —
//     they find it open and EMPTY. Never a silent reset: the same record is a 🔑 locksmith's job on `ctx.repairs` (his van at
//     the kerb, he goes to the door, every screen with the record stages the same scene at the same times), and anyone
//     inside the house when the note runs out sees the family find it open and shut it.
//   · FRIENDS IN ONE HOUSE (a 🎉 party in the same room): one safe, ONE pot — split between the friends in there when the
//     cracker walks out (her party state `x.sp = [id, each, uids]`, credited once each). Never multiplied.
import { ctx, on, emit } from "../../core/ctx.js";
import { addCoins } from "../../core/driving.js";
import * as H from "../../hud.js";
import { toLocal, PL } from "../town/plan.js";

// (what a friend's pot has paid her already, kept for the tab: the pot stays on the friend's line for a while, and after a reload it was paid again)
const PAID = "luluSafePaid";
function paidBefore() { try { const a = JSON.parse(sessionStorage.getItem(PAID) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
export const SH = { force: {}, credited: new Set(paidBefore()), log: [], held: null };
const log = (ev, d = {}) => { SH.log.push(Object.assign({ ev }, d)); if (SH.log.length > 40) SH.log.shift(); emit("safes:" + ev, d); };
const ROOM = key => "sf:" + key;
const OPEN_MINS = 20;
const ckey = key => (ctx.mp && ctx.mp.memKey ? ctx.mp.memKey("sf", key) : null);

/** Take the safe for the dial → true (hers, or nobody's watching: offline) | false (someone else is at it). */
export async function claim(key) {
    if (SH.force.claimed) { log("busy", { key }); return false; }
    const k = ckey(key);
    if (!k || !ctx.mp || !ctx.mp.claim) return true;
    let r = null;
    try { r = await ctx.mp.claim(k, "take", { ttl: 60000 }); } catch (e) { r = null; }
    if (r && r.ok === false) { log("busy", { key, by: r.by }); return false; }
    SH.held = r ? { k, t: 0 } : null;
    return true;
}
/** While the dial is up: renew it every 40 s. */
export function hold(dt) {
    if (!SH.held) return;
    SH.held.t += dt;
    if (SH.held.t > 40) { SH.held.t = 0; try { ctx.mp.claim(SH.held.k, "hold", { ttl: 60000 }); } catch (e) { /* */ } }
}
export function drop() { if (!SH.held) return; try { ctx.mp.claim(SH.held.k, "drop"); } catch (e) { /* */ } SH.held = null; }

/** Where the house is, in its town's own frame (so a record is right on every lap's copy of the town). */
export function at(home) {
    const yaw = Math.atan2(home.nx || 0, home.nz || 1), along = Math.atan2(home.ux || 1, home.uz || 0);
    const d = toLocal(home.ap.x, home.ap.z, {}), p = toLocal(home.ap.x + (home.nx || 0) * 4.2, home.ap.z + (home.nz || 0) * 4.2, {});
    return { town: home.town || (ctx.town && ctx.town.id) || "", lx: d.x, lz: d.z, lh: yaw - PL.ROT, park: { lx: p.x, lz: p.z, lh: along - PL.ROT } };
}
/** The record's locksmith (the same scene on every screen that has the record). */
function locksmith(home, since, until) {
    if (!ctx.repairs || !ctx.repairs.note) return null;
    return ctx.repairs.note({ kind: "locksmith", key: ROOM(home.key), since, until, at: at(home), data: { n: home.name || "" } });
}
/** She cracked it: the room remembers it open (20 min) + the locksmith's job. */
export function shareOpen(home) {
    let rec = null;
    try { rec = ctx.roomMemory && ctx.roomMemory.remember(ROOM(home.key), "open", { o: 1 }, { mins: OPEN_MINS }); } catch (e) { rec = null; }
    const t = Date.now(), since = rec ? rec.since : t, until = rec ? rec.until : t + OPEN_MINS * 60000;
    restoreOn(home.key);
    locksmith(home, since, until);
    log("shared", { key: home.key, until });
    return { since, until };
}
/** Someone ELSE cracked it and it's still open (the room's note) → { since, until } | null. */
export function openByOther(home) {
    let r = null;
    try { r = ctx.roomMemory && ctx.roomMemory.recall(ROOM(home.key), "open"); } catch (e) { r = null; }
    if (SH.force.other) r = { since: Date.now(), until: Date.now() + 60000, mine: false };
    if (!r || r.mine) return null;
    restoreOn(home.key);
    locksmith(home, r.since, r.until);
    return { since: r.since, until: r.until };
}
// a note arriving from someone else (or in a hello): the locksmith's record here too
on("room:mem", e => {
    if (!e || !e.data || e.key !== "open" || !String(e.room || "").startsWith("sf:")) return;
    const key = e.room.slice(3), home = ctx.homes && ctx.homes.debug && ctx.homes.debug.byId ? ctx.homes.debug.byId(key) : null;
    if (home) { restoreOn(key); locksmith(home, Date.now(), e.until); }
});
// the way back to normal: whoever's inside sees the family find it open and shut it (outside: the locksmith did it)
const restoring = new Set();
const SHUT = ["Who left the SAFE open?! …*shuts it* NEW CODE. Tonight.", "*finds the safe open* …MOISHE. We're changing the code. AND the locks.", "The safe! Open! …and EMPTY. Oy. OY."];
function restoreOn(key) {
    if (restoring.has(key) || !ctx.roomMemory || !ctx.roomMemory.onRestore) return;
    restoring.add(key);
    ctx.roomMemory.onRestore(ROOM(key), () => {
        restoring.delete(key);
        try { if (SH.onShut) SH.onShut(key, SHUT[Math.floor(Math.random() * SHUT.length)]); } catch (e) { console.error("[safes] shut", e); }
        log("shut", { key });
    });
}

// ── the pot ─────────────────────────────────────────────────────────────────
/** The friends in the same house right now (a 🎉 party sharing the room): their uids. */
function crewHere() {
    if (SH.force.crew) return SH.force.crew.slice();
    try {
        if (!ctx.party || !ctx.party.active || !ctx.together || !ctx.together.debug || !ctx.together.debug.room) return [];
        const r = ctx.together.debug.room();
        return r && r.room === "home" ? r.mates.filter(m => !m.leaving).map(m => m.uid) : [];
    } catch (e) { return []; }
}
/** What SHE keeps of `cash` when she walks out (the rest goes to the friends in there with her, one share each). */
export function pot(key, cash) {
    const crew = crewHere();
    if (!crew.length || !(cash > 0)) return cash;
    const n = crew.length + 1, each = Math.floor(cash / n), mine = cash - each * crew.length;
    const id = `${key}:${Date.now() % 1e8}`;
    try { if (ctx.party && ctx.party.setX) ctx.party.setX("sp", [id, each, crew]); } catch (e) { /* */ }
    log("pot", { key, cash, each, n });
    emit("safes:pot", { key, cash, each, mine, n });
    return mine;
}
// a friend's pot: credit my share once
setInterval(() => {
    const P = ctx.party;
    if (!P || !P.active || !P.members) return;
    for (const uid of P.members()) {
        if (uid === P.uid) continue;
        const q = P.peer(uid), sp = q && q.x && q.x.sp;
        if (!Array.isArray(sp) || typeof sp[0] !== "string" || !Array.isArray(sp[2]) || !sp[2].includes(P.uid) || SH.credited.has(sp[0])) continue;
        SH.credited.add(sp[0]);
        try { sessionStorage.setItem(PAID, JSON.stringify([...SH.credited].slice(-20))); } catch (e) { /* private mode */ }
        const each = Math.max(0, Math.min(320, Math.round(+sp[1] || 0)));
        if (!each) continue;
        addCoins(each, "safe");
        H.toast(`💰 Your share of the safe: ${each}`, "gold", { key: "safes:share" });
        log("share", { from: uid, each });
    }
}, 600);

// ── the locksmith (ctx.repairs recipe) ─────────────────────────────────────
const LOCK = { Shirt: "#5D4037", Pants: "#263238" };
on("boot", () => {
    if (!ctx.repairs || !ctx.repairs.add) return;
    ctx.repairs.add("locksmith", {
        dur: OPEN_MINS * 60, lead: 110,
        vehicle: { model: "van", colors: { Body: "#FBC02D" } }, models: ["npcMan"],
        crew: () => [{ model: "npcMan", colors: LOCK, role: "work" }],
        lines: {
            arrive: r => ctx.repairs.seedPick(r.key, ["Lock & Safe! Somebody had a… visitor?", "Safe guy! Who called the safe guy?", `The ${(r.data && r.data.n) || "family"}s? Again with the anniversary code?`]),
            work: ["New code, new code… don't TELL me, I don't want to know.", "Pick something nobody knows this time. NOT the anniversary.", "*click… click… whirr*"],
            again: ["I'm STANDING here! With my TOOLS!", "Again?! I just set it!"],
            done: ["All set. New code. Write it NOWHERE.", "Safe and sound. Get it? SAFE and sound."],
        },
    });
});

export const SHARED = { SH, claim, hold, drop, shareOpen, openByOther, pot, crewHere };
