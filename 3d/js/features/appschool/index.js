// ─────────────────────────────────────────────────────────────────────────
//  features/appschool — 🌱 LEARNING TO MAKE AN APP, in the game (roadmap 82, ci/appschool; the plan: 3d/docs/next/ci-appschool.md)
//
//  The owner: "this should be taught in game in a cute way as well". Pip (the phones' tiny language) is a kumquat's seed, so Kumquat Park
//  has a GREENHOUSE: Mrs. Kern teaches, Yanky the intern tries what comes up. Each lesson leaves an app of her own on her phone, runs in the
//  real Workshop (features/apps) and takes a few minutes; she can stop anywhere and go on from her phone wherever she is.
//
//   data.js      THE SWITCH, the save's shape, what people say
//   lessons.js   the lessons as data: beats that look at what her app HAS (pure)
//   friendly.js  plainer cards + blanks for the Workshop's Steps (pure; plugged into steps.js › FRIENDLY, for every app)
//   coach.js     the lesson beside the Workshop (workshop.js › COACH): Mrs. Kern's bar, what glows, the page of lessons
//   faces.js     the drawn faces + pots
//   room.js      the greenhouse (a room on the interiors engine, a door of features/campus), the shelf with her pots
//
//  A phone for it: apps need a Kumquat 7. Without one Mrs. Kern lends the classroom's (S.loan): it runs the apps she makes, nothing else.
//  Never a coin in or out (golden rule 5). Not in Dina's mode (features/apps isn't there).
//  ctx.appschool = { on, met(), done(id), lessons(), next(), start(id), loan(), debug }
//  events  appschool:start { les } · appschool:beat { les, beat } · appschool:done { les, first, app }     stat: appLessons
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { STATIONS } from "../hustle/data.js";
import { SWITCH, ID, SAVE } from "./data.js";
import { plug, PICKS } from "./friendly.js";
import { LESSONS, lesson } from "./lessons.js";
import { wire, start, next, coachDebug } from "./coach.js";
import { openDoor, roomDebug } from "./room.js";

export const live = () => SWITCH.on && ctx.enabled(ID) && !!ctx.apps && ctx.apps.on && !(ctx.G && ctx.G.mode === "dina");
const S = store(ID, JSON.parse(JSON.stringify(SAVE)));
// (an old or a broken save: every part is there and of its kind)
for (const k of ["done", "apps"]) if (!S[k] || typeof S[k] !== "object" || Array.isArray(S[k])) S[k] = {};
if (S.at && (typeof S.at !== "object" || !lesson(S.at.les))) S.at = null;

if (SWITCH.on && ctx.enabled(ID) && ctx.apps) {
    plug();
    // what a step can be pointed at: her home, the places of hers, a few everybody needs · the radio's stations
    PICKS.places = () => {
        const out = [{ v: "home:ima", label: "Ima's house" }], P = ctx.pins; let list = [];
        try { list = (P.list ? P.list() : []).filter(p => p && p.id !== "home:ima" && (p.cat === "mine" || /:(pizza|gas|bakery|bank|cityhall|coach)$/.test(p.id)) && String(p.name).length <= 22).slice(0, 5); } catch (e) { /* no map here */ }
        return out.concat(list.map(p => ({ v: p.id, label: String(p.name).slice(0, 26) })));
    };
    PICKS.stations = () => STATIONS.filter(s => s.id !== "off").slice(0, 8).map(s => ({ v: s.id, label: String(s.name).slice(0, 26) }));
    wire(S, ctx.apps.debug);
    openDoor();
}


on("boot", () => { if (live()) try { if (ctx.meta && ctx.meta.addBadge) ctx.meta.addBadge({ id: "greenThumb", icon: "🌱", name: "Green thumb", desc: "Grow an app from every one of Mrs. Kern's lessons", prog: s => [Math.min(LESSONS.length, (s.stats && s.stats.appLessons) || 0), LESSONS.length] }); } catch (e) { /* */ } });

ctx.appschool = {
    get on() { return live(); },
    met: () => !!S.met, done: id => !!S.done[id], loan: () => !!S.loan,
    lessons: () => LESSONS.map(l => ({ id: l.id, name: l.name, done: !!S.done[l.id] })),
    next: () => { const n = next(); return n ? n.id : null; },
    /** Start (or go on with) a lesson on her phone: the phone opens on it. → bool */
    start: id => !!(live() && lesson(id) && ctx.phone && ctx.phone.openPhone && ctx.phone.openPhone("apps", { school: id })),
    debug: { S, SWITCH, LESSONS, start, coach: coachDebug, PICKS, saveSoon, room: roomDebug },
};
