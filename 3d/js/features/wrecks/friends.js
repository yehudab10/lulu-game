// features/wrecks/friends.js — 👯 HER GROUP SEES IT (golden rule 11). No server change, no message of its own: out in a town together, the wreck she's working on rides as one
// short text in her own snapshot (d.x.wk: the door + how it stands, ≈ 45 bytes, only when it changes). A friend sees the house from outside with her name on the
// sign, and joins her inside while she's in: the same rooms, the same state, nothing to press but the things to look at. Whoever isn't in her group sees her own street.
import { ctx, hook } from "../../core/ctx.js";
import { S, party, town, live } from "./state.js";
import { JOBS, KINDS, ROOMS, SLOTS, THINGS, COLORS } from "./data.js";
import * as R from "./rules.js";
import { done01 } from "./street.js";
import { CUR } from "./room.js";
import { addShared } from "../together/rooms.js";

const FR = { sent: "", cache: [], at: 0 }, CK = Object.keys(COLORS), J = Object.keys(JOBS), TL = { midwood: "m", lakewood: "l" }, LT = { m: "midwood", l: "lakewood" };
const ways = j => (JOBS[j].ways ? Object.keys(JOBS[j].ways) : []);
/** The house as one text, and back (null = not one). */
export const encode = r => { const [t, x, z] = r.id.split(":"); return `${TL[t]}${x},${z}.${r.kind}${r.good}${r.pond ? 1 : 0}.${J.map(j => { const i = ways(j).indexOf(r.ways[j]); return i < 0 ? "-" : i; }).join("")}.${ROOMS.map(m => (r.paint[m] ? CK.indexOf(r.paint[m][0]) : "-")).join("")}.${SLOTS.map(s => (r.put[s] ? Object.keys(THINGS[s].o).indexOf(r.put[s]) : "-")).join("")}.${Math.round(done01(r) * 9)}`; };
export function decode(s) {
    const m = typeof s === "string" && s.length < 64 && /^([ml])(-?\d{1,4}),(-?\d{1,4})\.([0-3])([01])([01])\.([-\d]{7})\.([-\d]{3})\.([-\d]{5})\.(\d)$/.exec(s); if (!m) return null;
    const id = `${LT[m[1]]}:${+m[2]}:${+m[3]}`, r = Object.assign(R.blank(id, id), { id, town: LT[m[1]], kind: +m[4], good: +m[5], pond: +m[6], ways: {}, p: +m[10] / 9 });
    J.forEach((j, i) => { const w = ways(j)[+m[7][i]]; if (m[7][i] !== "-" && w && KINDS[r.kind].jobs.includes(j)) { r.ways[j] = w; r.marks[j] = 1; } });
    ROOMS.forEach((q, i) => { const c = CK[+m[8][i]]; if (m[8][i] !== "-" && c) r.paint[q] = [c, 1]; });
    SLOTS.forEach((q, i) => { const o = Object.keys(THINGS[q].o)[+m[9][i]]; if (m[9][i] !== "-" && o) r.put[q] = o; });
    r.out = r.junk.slice(); return r;
}
/** One room for her group, by the door; on her own (or among strangers) it's hers alone. */
addShared("wreckroom", () => (party() ? CUR.id : null));
/** The wrecks of whoever is in her group: [{ …the house, who, uid, inside }] */
export const theirs = () => FR.cache;
hook("hud", dt => {
    if ((FR.at -= dt) > 0) return; FR.at = 1;
    if (!party() || !live()) { FR.cache = []; FR.sent = ""; return; }
    const w = Object.values(S.mine).filter(r => r.town === town())[0], v = w ? encode(w) : ""; if (v !== FR.sent) { FR.sent = v; try { ctx.party.setX("wk", v || null); } catch (e) { /* not connected */ } }
    FR.cache = ctx.party.members().filter(u => u !== ctx.party.uid).map(u => { const p = ctx.party.peer(u), r = p && p.x && ctx.party.fresh(p, 8000) ? decode(p.x.wk) : null; return r && Object.assign(r, { uid: u, who: ctx.party.displayName(u) || "A friend", inside: !!(ctx.together && ctx.together.friendIn && ctx.together.friendIn("wreckroom", r.id)) }); }).filter(Boolean);
});
ctx.wrecks.debug.friends = { theirs, encode, decode, FR };
