// features/kugel/friends.js — 👯 DISHES, SIDE BY SIDE (DARK.md › Friends can JOIN). She asks from the sink (the group's one quiet invitation, ctx.group.invitable); whoever says yes comes
// down to HER basement and takes the bowl beside hers. Every plate they finish comes off the bill SHE is washing for: a running count in their own snapshot (d.x.kw), read by her
// game, so a lost packet loses nothing. The friend's own story isn't touched: nothing is saved, nothing is told, nothing is paid. No relay change, no message of its own.
//   hers:   d.x.kg = [who is still down there (bits of CREW), whose bill (index | −1), what's left on it, how it ended (0 · 1 quiet · 2 told · 3 own)]
//           d.x.kj = [which jam] while her dish lift is stuck (lift.js)
//   theirs: d.x.kw = [her uid, plates so far]
import { ctx, on, hook } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { addShared } from "../together/rooms.js";
import { CELLAR, CREW, TOWN, FR } from "./data.js";
import { S, R, live, rest, onFoot, herSay, did } from "./state.js";
import * as Street from "./street.js";

const ENDS = ["", "quiet", "told", "own"], PACE = 1.1;          // (s a plate, at the very fastest: what a friend's count may grow by)
/** help: { uid, name, bill } while she's a friend's guest down there · bill: whose bill is on her own sink */
export const G = { help: null, jam: -1, bill: "", n: 0, got: new Map(), sent: "", t: 0, gone: 0 };
const party = () => { try { return !!(ctx.party && ctx.party.active); } catch (e) { return false; } };
const peer = uid => { const p = ctx.party.peer(uid); return p && p.x && ctx.party.fresh(p, 8000) ? p.x : null; };
const nameOf = uid => ctx.party.displayName(uid) || "A friend";
export const helping = () => G.help;
/** Her basement as [bits, bill, left, end], and back. */
export const encode = (s, bill) => { const low = R.below(Object.assign({}, s, { down: 1 })), i = CREW.findIndex(c => c.id === bill); return [low.reduce((m, c) => m | (1 << CREW.indexOf(c)), 0), i, i < 0 ? 0 : R.owes(s, bill), Math.max(0, ENDS.indexOf(s.end))]; };
export function decode(a) { if (!Array.isArray(a) || a.length !== 4 || !a.every(Number.isInteger) || a[0] < 0 || a[0] >= 1 << CREW.length || a[1] < -1 || a[1] >= CREW.length || a[2] < 0 || a[2] > 999 || a[3] < 0 || a[3] > 3) return null; return { low: CREW.filter((c, i) => a[0] & (1 << i)), bill: a[1] < 0 ? "" : CREW[a[1]].id, left: a[2], end: ENDS[a[3]] }; }
/** What the guest's copy of the room is built from: her friend's, never her own save. */
export const theirs = () => (G.help ? decode((peer(G.help.uid) || {}).kg) : null);
/** Which time her friend's lift is stuck now, or −1. */
export const jamOf = () => { const a = G.help && (peer(G.help.uid) || {}).kj; return Array.isArray(a) && a.length === 1 && Number.isInteger(a[0]) && a[0] >= 0 && a[0] < 1e6 ? a[0] : -1; };
addShared(CELLAR, () => (party() ? "kg:" + (G.help ? G.help.uid : ctx.party.uid) : null));

export const wash = id => { G.bill = id || ""; G.t = 0; };
export const plate = () => { G.n++; G.t = 0; };
const canStart = () => { const rt = current(); return !live() ? "Not today." : !rt || rt.def.id !== CELLAR || G.help ? "Ask them from the sink under Tunkel's." : ""; };
/** They said yes: down to her friend's sink. */
function start({ me, by }) {
    if (me === by || !live()) return; const I = ctx.interiors[CELLAR]; if (!I || rest()) return; if (!onFoot() || !ctx.town || !ctx.town.active || ctx.town.id !== TOWN) { herSay(FR.far); return; }
    I.warm(); let n = 0; const go = () => { if (!party() || !onFoot()) return; if (!decode((peer(by) || {}).kg)) { if (n++ < 30) setTimeout(go, 150); return; } G.help = { uid: by, name: nameOf(by) }; G.n = 0; G.gone = 0; if (!Street.join()) G.help = null; }; go();
}
on("boot", () => { try { ctx.group.invitable({ id: "kugel.dishes", icon: "🧽", title: "Dishes, side by side", blurb: "A friend's washing somebody out of a basement. There's a second bowl.", max: 4, canStart, start }); } catch (e) { /* no friends */ } });
on("interior:leave", e => { if (e && e.id === CELLAR) { G.help = null; G.jam = -1; G.bill = ""; G.t = 0; } });

hook("hud", dt => {
    if ((G.t -= dt || 0.03) > 0) return; G.t = 0.5; if (!party()) { if (G.sent) { G.sent = ""; } G.got.clear(); return; }
    const rt = current(), down = !!rt && rt.def.id === CELLAR && rt.ready && live(), a = down && !G.help ? encode(S, G.bill) : null, b = down && G.help ? [G.help.uid, G.n] : null, j = a && G.jam >= 0 ? [G.jam] : null, k = JSON.stringify([a, b, j]);
    if (k !== G.sent) { G.sent = k; try { ctx.party.setX("kg", a); ctx.party.setX("kw", b); ctx.party.setX("kj", j); } catch (e) { /* not connected */ } }
    if (G.help && down) { const x = peer(G.help.uid); if (!x || !x.kg) { if (G.gone++ === 6) rt.bubble(FR.left.replace("{who}", G.help.name), rt.lulu.obj, 3.4); } else G.gone = 0; return; }
    if (!a) { G.got.clear(); return; }
    // the plates her friends have done since she last looked: hers to take off the bill
    for (const uid of ctx.party.members()) { if (uid === ctx.party.uid) continue; const x = peer(uid), w = x && x.kw; if (!Array.isArray(w) || w[0] !== ctx.party.uid || !Number.isInteger(w[1]) || w[1] < 0) continue; const q = G.got.get(uid); if (!q || w[1] < q.n) { G.got.set(uid, { n: w[1], at: performance.now(), room: 1 }); continue; }
        const now = performance.now(); q.room = Math.min(4, q.room + (now - q.at) / 1000 / PACE); q.at = now; let n = Math.min(w[1] - q.n, Math.floor(q.room)); q.room -= n; q.n += n; let id = G.bill || (CREW.find(c => R.below(S).includes(c) && R.owes(S, c.id)) || {}).id, k2 = 0;
        for (; n > 0 && id && R.owes(S, id); n--) { R.plate(S, id); k2++; } if (k2) { did("plate", { id, left: R.owes(S, id), by: uid }); rt.data.helped = (rt.data.helped || 0) + k2; if (!R.owes(S, id)) rt.data.freed = id; } }
});
