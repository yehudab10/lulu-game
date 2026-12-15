// features/pets/names.js — 🐾 a TYPED pet name and the server (the owner 2026-12-13: "pet names should be typed by the
// player"). Other players read a pet's name, so it is treated exactly like a username or a plaque:
//   • HER screen shows what she typed at once (rules.js › checkName: the username blocklists, 1–14 characters);
//   • OTHER players see the pet's LIST name until the relay has said yes to the typed one. The text itself never rides
//     the wire: her update only says "pet 3 has a typed name" (rules.js › toWire "~3") and each viewer asks the relay for
//     it with her name ticket (`lookup` — the same way a username is read), so a patched client can't show a name the
//     server never passed;
//   • offline / the relay asleep / an older relay (404): nothing is lost, her name waits and is offered again later;
//   • refused by the server → her pet goes back to its list name, with ONE calm line;
//   • 🚩 a report on a player covers her pet's name (the relay counts it with the username's reports; on the reporter's
//     screen the typed name is gone at once).
// Routes (server/petnames.mjs): POST /pets/name { pid, sec, no, name } → { ok, name } | { ok: false, why: "text" | "reported" (→ the list
//                               name) | "wait" | "no" (→ it waits), w }
//                               POST /pets/names { q: [[room, rid, ticket, no], …] } → { n: [name | null, …] }
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { req, call } from "../accounts/index.js";
import { S, isOn } from "./index.js";
import * as R from "./rules.js";

const Q = { verified: false, busy: new Set(), at: 0, cache: new Map(), queue: new Map(), hidden: new Set(), flushing: false, log: [] };
const now = () => Date.now();
const roomKey = room => String(room || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);

/** Offer every typed name that has no answer yet to the server (quietly; again later if it can't be asked). */
export async function offer() {
    if (!isOn()) return;
    // (once a session the names the relay already passed are offered AGAIN: the same name = yes again; names that were
    //  reported away since answer "reported" — so she never believes others still see a name they don't)
    const again = !Q.verified;
    for (const p of S.list.slice()) {
        if (!p.cn || (p.cnOk && !again) || Q.busy.has(p.id)) continue;
        const text = p.cn, no = R.petNo(p);
        Q.busy.add(p.id);
        let r = { st: 0, j: null };
        try { r = await call("/pets/name", { no, name: text }); } catch (e) { /* offline */ }
        Q.busy.delete(p.id);
        Q.log.push({ no, text, st: r.st, ok: !!(r.j && r.j.ok) });
        if (r.st !== 200 || !r.j) continue;                              // (can't be asked now: it waits)
        Q.verified = true;
        if (r.j.ok && r.j.name === text) { if (!p.cnOk && R.nameAnswer(S, p.id, text, true)) { saveSoon(); emit("pets:named", { id: p.id, ok: true }); } }
        else if (r.j.ok === false && (r.j.why === "text" || r.j.why === "reported")) {
            const list = R.listName(p);
            if (R.nameAnswer(S, p.id, text, false)) {
                saveSoon(); emit("pets:named", { id: p.id, ok: false }); emit("pets:active", { pet: ctx.pets.active() });
                H.toast(`That name can't be used. It's ${list} for now.`, "", { key: "petname", prio: 2 });   // (the answer to HER name: never dropped as chatter — a street bubble just before had swallowed it)
            }
        }
    }
}
on("pets:named", e => { if (!e || e.ok == null) offer(); });
on("accounts:me", () => offer());
on("boot", () => setTimeout(offer, 4000));
setInterval(() => { if (now() - Q.at > 5 * 60000) { Q.at = now(); offer(); } }, 30000);
setTimeout(offer, 1500);                                                 // (this module loads after boot)

/** Another player's typed pet name: the server's answer (cached), or null (not yet / none / reported by me).
 *  who = { room, rid, t } — her relay room, relay id and name ticket. */
export function lookup(who, no) {
    if (!who || !no || typeof who.t !== "string" || !ctx.accounts || !ctx.accounts.on || Q.hidden.has(who.t)) return null;
    const k = roomKey(who.room) + "|" + who.rid + "|" + who.t + "|" + no, c = Q.cache.get(k);
    if (c && now() - c.at < (c.n ? 10 * 60000 : 60000)) return c.n;
    if (!Q.queue.has(k)) Q.queue.set(k, [roomKey(who.room), String(who.rid), who.t, no]);
    return c ? c.n : null;
}
async function flush() {
    if (Q.flushing || !Q.queue.size || !isOn()) return;
    Q.flushing = true;
    const batch = [...Q.queue].slice(0, 20);
    for (const [k] of batch) Q.queue.delete(k);
    let r = { st: 0, j: null };
    try { r = await req("/pets/names", { q: batch.map(([, v]) => v) }); } catch (e) { /* offline */ }
    const ns = r.st === 200 && r.j && Array.isArray(r.j.n) ? r.j.n : null;
    batch.forEach(([k], i) => { const n = ns ? ns[i] : null; Q.cache.set(k, { n: typeof n === "string" && !R.checkName(n) ? n : null, at: now() }); });
    if (Q.cache.size > 300) for (const k of [...Q.cache.keys()].slice(0, 100)) Q.cache.delete(k);
    Q.flushing = false;
}
setInterval(flush, 700);
// 🚩 she reported that player's name: the pet's typed name is gone from HER screen at once (the relay counts the report)
on("accounts:report", e => { const w = e && e.who; if (w && w.t) Q.hidden.add(w.t); });

export const namesDebug = () => ({ log: Q.log.slice(-10), cache: [...Q.cache].map(([k, v]) => [k.split("|").pop(), v.n]), hidden: Q.hidden.size, clear() { Q.cache.clear(); Q.queue.clear(); } });
