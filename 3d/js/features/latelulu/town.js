// features/latelulu/town.js — 🏙️ THE TOWN WITHOUT HER: while she's somebody else, the places she knew say so: a file stamped CLOSED, her stool, her desk, a stranger's price; people on the street tell the man in the
// raincoat stories about Lulu, some of them true. What is said about her things comes from features/estate (`says`), and only when there was such a thing (it's in the snapshot). Lines only, no coins, once each till all are used.
import { ctx, on, hook } from "../../core/ctx.js";
import { shared } from "../../core/save.js";
import { S, gone, holy, note } from "./index.js";
import { TOWN as T } from "./data.js";

/** Which of her saved things a room would talk about: [room id, namespaces, the place's own lines]. */
const PLACES = [[/^police$|precinct/i, ["feds", "heist", "cameras", "robbery", "memory"], "police"], [/^court/i, ["courts", "richcrime"], "court"], [/bank|broker|fund|trader/i, ["bank", "highlife", "stocks", "finance"], "bank"], [/^bar$|hotel|casino/i, ["hotel", "casino", "regulars"], "bar"],
    [/^corp|secretar/i, ["careers", "corporate", "secretary"], "office"], [/cityhall|mayor/i, ["power", "cityhall"], "city"], [/dmv/i, ["dmv"], "dmv"], [/shops|playershop|market|gas|bakery|clothes/i, ["playershops", "regulars", "shopsLift"], "shop"], [/realt/i, ["realestate", "landlady"], "realty"], [/hospital/i, [], "hospital"]];
const NEVER = /shul|kotel|mikva|yeshiva|school|sem|luluHome|late|realestateHouse|gala/i, had = k => !!(S.snap && S.snap.f && S.snap.f[k]), used = () => (S.met.said = Array.isArray(S.met.said) ? S.met.said : []);
/** The next line nobody has said to her yet; when all are used, from the top. */
function next(list) { const L = list.filter(Boolean); if (!L.length) return ""; let l = L.filter(t => !used().includes(t)); if (!l.length) { S.met.said = used().filter(t => !L.includes(t)); l = L; } const t = l[Math.floor(Math.random() * l.length)]; used().push(t); if (S.met.said.length > 60) S.met.said.shift(); return t; }
export function lineFor(room) { if (NEVER.test(room)) return ""; const P = PLACES.find(([r]) => r.test(room)); return next(P ? [...P[1].filter(had).map(k => ctx.estate && ctx.estate.says(k)), ...T[P[2]]] : T.any); }
/** Something she really did, told to her by somebody who wasn't there. */
export function tale() { const s = shared.get().stats || {}; return next(T.tales.filter(x => !x.if || x.if(s)).map(x => x.t)); }

on("interior:enter", e => {
    if (!e || !gone() || holy()) return; const rt = window.__interiors && window.__interiors.room; if (!rt || !rt.timers) return;
    rt.timers.push({ once: true, t: 2.2, gate: false, fn: () => { const q = rt.people.find(p => p.p.obj.visible && !p.pose.lie && p.p !== rt.lulu); if (rt.disposed || !q || rt.busy || ctx.dialogOpen || !gone()) return; const t = lineFor(e.id); if (!t) return; rt.bubble(t, q.p.obj, 4.2); note("town", { room: e.id, t }); } });
});
let wait = 40; hook("hud", dt => {
    if ((wait -= dt || 0) > 0) return; wait = 4; if (!gone() || holy() || ctx.state !== "footRun" || ctx.dialogOpen || ctx.paused || !ctx.foot || ctx.foot.phase !== "walk" || ctx.foot.chasing || !ctx.homes || !ctx.homes.pedNear) return;
    const me = ctx.foot.pos, q = me && ctx.homes.pedNear(me.x, me.z, 6, p => p.look !== "kid" && !/dog|scooter|stroller|bike|mail/.test(p.type || "")); if (!q) return; const o = q.obj || (q.p && q.p.obj); wait = 75 + Math.random() * 50;
    const t = Math.random() < 0.55 ? tale() : next(T.street); note("street", { t }); if (o) ctx.foot.say(o, t, 4.4); else ctx.foot.say(ctx.foot.obj, `"${t}"`, 4.4);
});
export const townDebug = { PLACES, NEVER, soon: () => { wait = 0; }, lineFor, tale };
