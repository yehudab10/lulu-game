// features/corporate/share.js — 👥 TWO PLAYERS IN ONE OFFICE (golden rule 11; the owner: "another player could work there
// as a corporate employee… their work meets"). No new message, no new relay field:
//   • the office is a SHARED room (together/rooms.js › SHARED — registered from here): friends and strangers in the same
//     company's office see each other walk, sit and work, as in every shared room (one copy per company: CUR.co)
//   • HER WORK ON HIS BOARD rides on the room's existing scene-cast field (`def.shareCast` → d.x.rc / d.ic, ≤ 8 rows, each
//     `[who ≤ 24 chars, x, z, y, facing, bits]`). We send up to two rows whose `who` is a board code, never a person:
//       "cbt:<mask>:<name>"  she's a technician here: the families (bits of the board's rows) that are hers
//       "cbm:<mark>"          she's the scheduler and set the board this visit (fit | ok | push)
//     On the other screen `def.castOf(who)` is asked for each row: a board code is RECORDED (and nothing is drawn), and the
//     case board shows her name in her families' slots / her Tuesday — "her schedule is his case board". Gone 4 s after
//     she stops sending (she left the room).
import { ctx, hook } from "../../core/ctx.js";
import { SHARED } from "../together/rooms.js";
import { DEF, CUR } from "./room.js";
import { current } from "../interiors/engine.js";

export const SH = { friends: new Map(), stats: { sent: 0, got: 0 }, force: {} };
let API = null;
/** index.js hands over: { live, abaRole, myFamilies() → mask, mark() → "" | fit | ok | push, redraw(rt) } */
export function bind(api) { API = api; }

SHARED.corpOffice = () => CUR.co || "aba";
const nameOf = () => { try { return String((ctx.player && ctx.player.name && ctx.player.name()) || "").replace(/[^A-Za-z0-9 ]/g, "").trim().slice(0, 10) || "FRIEND"; } catch (e) { return "FRIEND"; } };

DEF.shareCast = rt => {
    if (!API || !API.live() || !rt || rt.disposed) return [];
    const out = [];
    if (CUR.co === "aba" && API.abaRole()) { const m = API.myFamilies() | 0; if (m) out.push([`cbt:${m}:${nameOf()}`.slice(0, 24), 0, 0, 0, 0, 0]); }
    const mk = API.mark();
    if (mk) out.push([`cbm:${mk}`, 0, 0, 0, 0, 0]);
    SH.stats.sent += out.length ? 1 : 0;
    return out;
};
const prevCastOf = DEF.castOf;
DEF.castOf = who => {
    const w = String(who || "");
    let m = /^cbt:(\d{1,2}):([A-Za-z0-9 ]{0,12})$/.exec(w);
    if (m) { SH.friends.set("t:" + m[2], { kind: "t", mask: +m[1] & 31, name: (m[2] || "FRIEND").toUpperCase().slice(0, 8), at: Date.now() }); SH.stats.got++; return null; }
    m = /^cbm:(fit|ok|push)$/.exec(w);
    if (m) { SH.friends.set("m", { kind: "m", mark: m[1], at: Date.now() }); SH.stats.got++; return null; }
    return prevCastOf ? prevCastOf(who) : null;
};
/** The friends' board facts right now (fresh within 4 s). */
export function friendFacts() {
    const now = Date.now(), out = [];
    for (const [k, f] of SH.friends) { if (now - f.at > 4000) SH.friends.delete(k); else out.push(f); }
    return out.concat(SH.force.facts || []);
}
/** Lay the friends' work over a board's rows (the agency's case board). */
export function mergeBoard(board) {
    const facts = friendFacts();
    if (!facts.length || !board || !board.rows) return board;
    const rows = board.rows.map(r => Object.assign({}, r, { slots: r.slots.slice() }));
    for (const f of facts) {
        if (f.kind === "t") rows.forEach((r, i) => { if (f.mask & (1 << i)) { for (const d of [(i + 1) % 5, (i + 3) % 5]) if (r.slots[d] !== "LULU") r.slots[d] = f.name; } });
        if (f.kind === "m") { const P = { fit: ["CHANI", "ROCHEL", "DOVI K."], ok: ["NEW", "NEW", "NEW"], push: ["", "", ""] }[f.mark]; rows.forEach((r, i) => { if (i < 3 && r.slots[1] !== "LULU") r.slots[1] = P[i]; }); }
    }
    const mark = board.mark || (facts.find(f => f.kind === "m") || {}).mark || "";
    return Object.assign({}, board, { rows, mark, shared: facts.length });
}
// redraw her board when what friends send changes (once a second, only in the agency's office)
let t = 0, key = "";
hook("hud", dt => {
    if ((t += dt || 0.016) < 1) return;
    t = 0;
    const rt = current();
    if (!API || !rt || rt.disposed || !rt.def || rt.def.id !== "corpOffice" || CUR.co !== "aba") return;
    const k = friendFacts().map(f => f.kind + (f.mask || "") + (f.name || "") + (f.mark || "")).join("|");
    if (k !== key) { key = k; try { API.redraw(rt); } catch (e) { /* */ } }
});
