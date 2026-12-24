// features/outwork/friends.js — 👯 WHAT HER GROUP SEES (golden rule 11). No server change, no message of its own. The parade rides as one short text in her own snapshot (d.x.op: her cars, how far
// the band and she are, ≈ 25 bytes, once a second while it lasts): whoever of her group is in Midwood sees the whole of it pass, the same cars, the same banner. The helicopter and the ship are
// seen as they always are (chopper/show.js, yacht/friends.js); the passenger, the party and the film are on her own screen: a friend sees her go in at the door.
import { ctx, hook, on } from "../../core/ctx.js";
import { SKINS } from "../../car.js";
import { PARADE } from "./data.js";
import * as P from "./parade.js";
import { S, live, fail } from "./state.js";

const K = Object.keys(SKINS), FR = { t: 0, sent: "", V: null, uid: null, b: 0, c: 0, vb: 0, vc: 0, at: 0, hid: new Set(), scan: 0 };
export const encode = q => `${q.keys.slice(0, 5).map(k => K.indexOf(k)).join(".")}|${Math.max(0, PARADE.reasons.indexOf(S.last.parade))}|${q.b.toFixed(1)}|${q.c.toFixed(1)}`;
export function decode(s) {
    const m = typeof s === "string" && s.length < 48 && /^(\d{1,3}(?:\.\d{1,3}){0,4})\|(\d)\|(-?\d{1,3}\.\d)\|(-?\d{1,3}\.\d)$/.exec(s); if (!m) return null; const keys = m[1].split(".").map(i => K[+i]).filter(Boolean), b = +m[3], c = +m[4];
    return keys.length && PARADE.reasons[+m[2]] && b >= 0 && b < P.ROUTE.len + 40 && c > -60 && c < b ? { keys, reason: PARADE.reasons[+m[2]], b, c } : null;
}
const party = () => { try { return !!(ctx.party && ctx.party.active); } catch (e) { return false; } };
/** Hers, on its way: once a second (null: over). */
ctx.outwork.sendParade = (q, dt = 0) => { if (q && (FR.t -= dt) > 0) return; FR.t = 1; const v = q && party() ? encode(q) : ""; if (v !== FR.sent) { FR.sent = v; try { ctx.party.setX("op", v || null); } catch (e) { /* not connected */ } } };
function gone() { if (!FR.V) return; for (const c of FR.hid) if (c.obj) c.obj.visible = true; FR.hid.clear(); FR.V.dispose(); FR.V = null; FR.uid = null; }
/** A friend's: found among the group once a second, drawn every frame from where it was going. */
export function look(dt, list = null) {
    if (!party() && !list) return gone(); const T = ctx.town, here = live() && T.active && T.id === P.ROUTE.town && !P.PR.on && /^(footRun|playing)$/.test(ctx.state || ""); if (!here) return gone();
    if ((FR.scan -= dt) <= 0) { FR.scan = 0.5; const L = list || ctx.party.members().filter(u => u !== ctx.party.uid).map(u => { const p = ctx.party.peer(u), o = p && p.x && ctx.party.fresh(p, 5000) ? decode(p.x.op) : null; return o && Object.assign(o, { uid: u }); }).filter(Boolean), o = L.find(x => x.uid === FR.uid) || L[0];
        if (!o) { if (FR.V && (FR.miss = (FR.miss || 0) + 1) > 4) gone(); } else { FR.miss = 0; if (!FR.V) { FR.V = P.show(o.keys, o.reason, true);          // (nobody at the first wheel: she stands there herself, as this screen draws her)
            if (!FR.V) return; Object.assign(FR, { uid: o.uid, b: o.b, c: o.c, vb: 2, vc: 2, tb: o.b, tc: o.c, at: 0 }); } if (o.b !== FR.tb || o.c !== FR.tc || FR.at > 1.6) { const s = Math.max(0.5, FR.at); FR.vb = Math.max(0, Math.min(4, (o.b - FR.tb) / s)); FR.vc = Math.max(0, Math.min(5, (o.c - FR.tc) / s)); FR.tb = o.b; FR.tc = o.c; FR.at = 0; } } }
    if (!FR.V) return; FR.at += dt; const ease = (v, to, sp) => { const w = to + sp * Math.min(1.2, FR.at); return v + (w - v) * Math.min(1, dt * 3); }; FR.b = ease(FR.b, FR.tb, FR.vb); FR.c = ease(FR.c, FR.tc, FR.vc); FR.V.update(dt, FR.b, FR.c, { march: FR.vb > 0.6 }); P.clearStreet({ V: FR.V, b: FR.b, hid: FR.hid, F: {} });
}
hook("prerender", dt => { try { look(dt || 0.016); } catch (e) { fail("friends", e); gone(); } });
on("town:leave", gone); on("title", gone);
ctx.outwork.debug.friends = { FR, encode, decode, look, gone };
