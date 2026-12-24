// features/latelulu/town.js — 🏙️ THE TOWN WITHOUT HER: while she's somebody else, the places she knew say so: a file stamped CLOSED, her stool, her desk, a stranger's price; people on the street tell the man in the
// raincoat stories about Lulu, some of them true. What is said about her things comes from features/estate (`says`), and only when there was such a thing (it's in the snapshot). Lines only, no coins, once each till all are used.
import { ctx, on, hook } from "../../core/ctx.js";
import { save3d, shared, saveSoon } from "../../core/save.js";
import { tone, noise } from "../interiors/fx.js";
import { film } from "../interiors/film.js";
import { S, gone, holy, note, letter } from "./index.js";
import { TOWN as T } from "./data.js";

/** Which of her saved things a room would talk about: [room id, namespaces, the place's own lines]. */
const PLACES = [[/^police$|precinct/i, ["feds", "heist", "cameras", "robbery", "memory"], "police"], [/^court/i, ["courts", "richcrime"], "court"], [/bank|broker|fund|trader/i, ["bank", "highlife", "stocks", "finance"], "bank"], [/^bar$|hotel|casino/i, ["hotel", "casino", "regulars"], "bar"],
    [/^corp|secretar/i, ["careers", "corporate", "secretary"], "office"], [/cityhall|mayor/i, ["power", "cityhall"], "city"], [/dmv/i, ["dmv"], "dmv"], [/shops|playershop|market|gas|bakery|clothes/i, ["playershops", "regulars", "shopsLift"], "shop"], [/realt/i, ["realestate", "landlady"], "realty"], [/hospital/i, [], "hospital"]];
const NEVER = /shul|kotel|mikva|yeshiva|school|sem|luluHome|late|realestateHouse|gala/i, had = k => (k === "ipo" ? !!(save3d.f.ipo && save3d.f.ipo.listed) : !!(S.snap && S.snap.f && S.snap.f[k])), used = () => (S.met.said = Array.isArray(S.met.said) ? S.met.said : []);
/** The next line nobody has said to her yet; when all are used, from the top. */
function next(list) { const L = list.filter(Boolean); if (!L.length) return ""; let l = L.filter(t => !used().includes(t)); if (!l.length) { S.met.said = used().filter(t => !L.includes(t)); l = L; } const t = l[Math.floor(Math.random() * l.length)]; used().push(t); if (S.met.said.length > 60) S.met.said.shift(); return t; }
export function lineFor(room) { if (NEVER.test(room)) return ""; const P = PLACES.find(([r]) => r.test(room)); return next(P ? [...P[1].filter(had).map(k => ctx.estate && ctx.estate.says(k)), ...T[P[2]]] : T.any); }
/** Something she really did, told to her by somebody who wasn't there. */
export function tale() { const s = shared.get().stats || {}; return next(T.tales.filter(x => !x.if || x.if(s)).map(x => x.t)); }

/** 📬 Her phone is still hers, and people still write to it. The morning after: the paper, by who saw it; then one a night: the ones that are true of her first. */
export function morning() {
    if (S.night === 1) { const h = T.paper[S.witness] || T.paper.raya; letter("The Midwood Shmooze", h, "🗞️", "#37474F"); return; }
    const L = T.mail.filter(m => (!m.had || had(m.had)) && !used().includes(m.t)), m = L.find(q => q.had) || L[0]; if (!m) return; used().push(m.t); letter(m.who, m.t, m.emoji, m.color); saveSoon();
}
/** 📁 The first time the man in the raincoat walks into the precinct: Knish and the stamp. */
function stamp(rt, q0) { const q = rt.people.find(p => /knish/i.test(p.name || "") && p.p.obj.visible) || q0; S.met.stamp = 1; saveSoon(); q.p.act("write"); const o = q.p.obj.position, a = q.p.obj.rotation.y, sn = Math.sin(a), cs = Math.cos(a), F = film(rt), h = o.y + 1.35; rt.lock = true; F.to({ pos: [o.x + sn * 2.0 + cs * 0.7, h + 0.3, o.z + cs * 2.0 - sn * 0.7], look: [o.x, h, o.z], fov: 46, up: { pos: [o.x + sn * 2.6 + cs * 0.5, h + 0.35, o.z + cs * 2.6 - sn * 0.5], look: [o.x, h + 0.1, o.z], fov: 52 } }, { k: 4 }); rt.timers.push({ once: true, t: 5.2, gate: false, fn: () => { if (!rt.disposed) { F.off(); rt.lock = false; } } }); [0, 0.7, 1.4].forEach((t, i) => rt.timers.push({ once: true, t: 0.7 + t, gate: false, fn: () => { if (rt.disposed) return; noise(0.06, 0.4, 220); tone(110, 0.07, "square", 0.18, 70); rt.bubble(T.stamp[i], q.p.obj, i < 2 ? 0.6 : 4.4, { hold: true }); townDebug.stamped = i === 2; townDebug.who = q.name; } })); note("town", { room: "police", t: "stamp" }); }

on("interior:enter", e => {
    if (!e || !gone() || holy()) return; const rt = window.__interiors && window.__interiors.room; if (!rt || !rt.timers) return;
    rt.timers.push({ once: true, t: 2.2, gate: false, fn: () => { const q = rt.people.find(p => p.p.obj.visible && !p.pose.lie && p.p !== rt.lulu); if (rt.disposed || !q || rt.busy || ctx.dialogOpen || !gone()) return; if (e.id === "police" && !S.met.stamp && ["feds", "heist", "cameras", "robbery", "memory"].some(had)) return stamp(rt, q); const t = lineFor(e.id); if (!t) return; rt.bubble(t, q.p.obj, 4.2); note("town", { room: e.id, t }); } });
});
let wait = 40; hook("hud", dt => {
    if ((wait -= dt || 0) > 0) return; wait = 4; if (!gone() || holy() || ctx.state !== "footRun" || ctx.dialogOpen || ctx.paused || !ctx.foot || ctx.foot.phase !== "walk" || ctx.foot.chasing || !ctx.homes || !ctx.homes.pedNear) return;
    const me = ctx.foot.pos, q = me && ctx.homes.pedNear(me.x, me.z, 6, p => p.look !== "kid" && !/dog|scooter|stroller|bike|mail/.test(p.type || "")); if (!q) return; const o = q.obj || (q.p && q.p.obj); wait = 75 + Math.random() * 50;
    const t = Math.random() < 0.55 ? tale() : next(T.street); note("street", { t }); if (o) ctx.foot.say(o, t, 4.4); else ctx.foot.say(ctx.foot.obj, `"${t}"`, 4.4);
});
export const townDebug = { PLACES, NEVER, soon: () => { wait = 0; }, lineFor, tale, morning };
