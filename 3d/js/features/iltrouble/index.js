// ─────────────────────────────────────────────────────────────────────────
//  features/iltrouble — 🚓 THE STATION AND THE JUDGE (roadmap 108, ci/il-trouble; 3d/docs/next/ISRAEL2.md › 10). Trouble in Israel ends at one small tired police
//  station on Yaffo, not on the next flight: Sergeant Mizrahi asks (and remembers), and there are four ways out, each played.
//    data.js numbers + every word · rules.js the arithmetic, pure · state.js the save · go.js in and out · front.js the building on Yaffo
//    room.js the room · ask.js the questions + the ways out · judge.js · scrub.js the crates in the shuk · vouch.js whoever signs for her · cake.js · street.js "CAKE GIRL!"
//
//  ctx.iltrouble.caught({ what, kind?, where?, who?, cost?, back? }) → true: the station takes it from here (from the street, a room, a drive). THE one call for trouble over there:
//      what  what she did, as somebody would say it ("selling Row A of a free beach") · kind "beach" | "stand" | "building" | "paper" | "road" | "bump" | "spy" (else read from `what`)
//      who   who called it in ("Nachum") · cost  what a full fine is (20…400; default 60) · where  the place (a destination id; default: where she is)
//      back  where the lift takes her afterwards { dest, x, z, h } (local metres; default: where she stood)
//  → false only when it's off / she isn't over there: then `ctx.abroad.deport(why)` is the caller's. The plane is the LAST resort (rules.js › weary).
//  ctx.iltrouble = { on, caught, held, wanted, visits, slips, debug } · events iltrouble:caught { kind, what } · iltrouble:free { how: "free" | "fined" | "scrubbed" | "vouched" |
//  "slipped" | "plane" | "flew", kind, cost } · nothing in Dina's mode; nobody is questioned on Shabbos. `?iltrouble=0` off; tests &enable=…iltrouble.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { closeDialog } from "../../core/dialog.js";
import { ID, SWITCH, LOT, RIDE, MOODS, PIN, TEXTS, TUNE } from "./data.js";
import * as R from "./rules.js";
import { S, V, save, log, pick, live, inJlm, free, herLocal, tire, weary, stage, shabbos, text, W, herSay } from "./state.js";
import { goStation, toStreet } from "./go.js";
import { luluSay } from "../town/life.js";
import { DEF, ROOM } from "./room.js";
import { held } from "./ask.js";
import { debug as scrub } from "./scrub.js";
import { debug as vouch, vouchTick } from "./vouch.js";
import { debug as street } from "./street.js";
import "./front.js";

export function caught(o = {}) {
    if (!live()) return false;
    if (V.rt && held()) return true;                       // (she's sitting right there)
    if (typeof o === "string") o = { what: o };
    const A = ctx.abroad.debug.S, l = herLocal(), what = String(o.what || "making trouble").slice(0, 90), kind = R.kindOf(what, o.kind), was = S.case;
    const dest = o.where && ctx.abroad.destinations().some(d => d.id === o.where) ? o.where : A.at || "jerusalem", back = o.back || (dest !== "jerusalem" ? { dest, x: l ? +l.x.toFixed(1) : null, z: l ? +l.z.toFixed(1) : null, h: 0 } : null);
    const moods = Object.keys(MOODS).filter(m => m !== S.out.mood), mood = V.force.mood || pick(moods);
    S.n++; tire("caught"); S.out.mood = mood;
    S.case = { what, kind, where: dest, who: String(o.who || "").slice(0, 60), cost: Math.min(TUNE.fine.max, R.fineOf(o.cost) + (was ? Math.round((was.cost || 0) * 0.5) : 0) + (S.slip && S.slip.case ? 20 : 0)), at: Date.now(), back, phase: "ask", facts: [], word: 0, mood, more: (was ? (was.more | 0) + 1 : 0) };
    if (S.slip) { S.case.cake = true; S.slip = null; } if (was && was.phase === "scrub") tire("skipped");
    save(); log("caught", { kind, what }); emit("iltrouble:caught", { kind, what, who: S.case.who }); emit("stat", { id: "ilStation", n: 1 });
    try { if (ctx.dialogOpen) closeDialog(); if (ctx.phone && ctx.phone.closePhone) ctx.phone.closePhone(); } catch (e) { /* */ }
    const ride = RIDE.again[S.n % RIDE.again.length]; goStation(S.n <= 1 ? RIDE.first[0] : ride[0], dest !== "jerusalem" ? RIDE.far : S.n <= 1 ? RIDE.first[1] : ride[1]); return true;
}

// ── the door on Yaffo ──
const D = { x: 0, z: 0 };
const doorAt = () => { if (!inJlm() || !free()) return null; const a = W(LOT.door.x + 0.5, LOT.door.z), b = W(LOT.door.x + 1.5, LOT.door.z); D.x = a.x; D.z = a.z; D.nx = b.x - a.x; D.nz = b.z - a.z; const p = ctx.foot.pos, d = Math.hypot(p.x - D.x, p.z - D.z); if (d < 18) ctx.interiors[ROOM].warm(); return d < 7 ? D : null; };
export const enter = () => ctx.interiors[ROOM].enter({ from: "foot", exit: toStreet });
on("boot", () => {
    if (ctx.town && ctx.town.allowState) ctx.town.allowState("interior");
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ pos: doorAt, r: 2.6, door: true, short: "GO IN", walkIn: { id: () => ROOM, n: 0.4 }, label: () => "GO INTO THE POLICE STATION", act: enter });
    if (ctx.pins && ctx.pins.add && !ctx.pins.get(PIN.id)) { ctx.pins.add({ id: PIN.id, name: PIN.name, icon: PIN.icon, cat: "town", town: LOT.town, local: [LOT.door.x + 3, LOT.door.z], essential: true, hidden: () => !inJlm() }); if (ctx.pins.good) ctx.pins.good(PIN.id, PIN.good); }
    // a run that starts over there with a case open starts where it was left: on Mizrahi's chair
    if (ctx.abroad && ctx.abroad.addBed) ctx.abroad.addBed(() => { if (!live() || !S.case || S.case.wait || (S.case.phase !== "ask" && S.case.phase !== "ways")) return false; goStation("🚓 The station", "your tea's still warm"); return true; }, true);
});
// soldiers don't arrest anybody. The third time in a day they make a phone call.
on("soldiers:cool", e => { if (e && e.third && live() && !S.case && !shabbos()) V.call = 9; });
// she flew home with something open: it's still there next time, and they're a little hurt
on("region", e => { if (!e || e.id !== "us") return; if (S.case || S.vouch) { tire("skipped"); log("flew"); if (S.case) emit("iltrouble:free", { how: "flew", kind: S.case.kind, cost: S.case.cost }); } S.case = null; S.vouch = null; save(); });
on("iltrouble:free", e => { if (e && e.how === "slipped") V.scarf = 75; });
// one voice at a time: while Mizrahi or Shimon has the floor nothing she'd only say to herself shows; the town's hello, if that's what it was, comes after
on("town:enter", () => { V.hello = S.play + 8; });
on("boot", () => { if (ctx.foot && ctx.foot.hushSay) ctx.foot.hushSay((a, own) => { if (own || !(S.play < (V.floor || 0)) || !ctx.foot.obj || a !== ctx.foot.obj) return false; if (S.play < (V.hello || 0)) V.owed = 1; return true; }); });
const voices = () => { if (S.play < (V.floor || 0)) return; if (V.reply && S.play >= V.reply.at) { const r = V.reply; V.reply = null; herSay(r.t, r.sec); V.floor = S.play + r.sec; return; } if (V.owed && !V.reply && free() && !scrub.G.sc) { V.owed = 0; if (inJlm()) luluSay("enter", true); } };
let slow = 0;
hook("hud", dt => {
    if (!live()) return; const onIt = ctx.state === "footRun" && !ctx.paused; if (onIt) S.play += dt; if ((slow += dt) < 0.4) return; const step = slow; slow = 0;
    try {
        // (gone in the middle of it some other way — the sherut from her phone, a friend's group: that's walking out on them)
        if (S.case && !S.case.wait && (S.case.phase === "ask" || S.case.phase === "ways") && !V.rt && !V.going && (onIt || ctx.state === "interior") && (V.out = (V.out || 0) + step) > 3) { V.out = 0; const c = S.case; S.case = null; S.slip = { case: { what: c.what, kind: c.kind, cost: c.cost, who: c.who, where: c.where }, at: S.play }; tire("slipped"); log("gone"); emit("iltrouble:free", { how: "slipped", kind: c.kind, cost: c.cost }); }
        voices(); vouchTick();
        if (V.scarf && onIt && (V.scarf -= step) <= 0) { V.scarf = 0; text(TEXTS.slip); }
        if (V.call && onIt && (V.call -= step) <= 0) { if (free()) { V.call = 0; if (!caught({ what: "running into half of Yaffo", kind: "bump", who: "Two very tired nineteen-year-olds" })) V.call = 0; } else V.call = 1.5; }
    } catch (err) { console.error("[iltrouble]", err); }
});
on("title", () => { V.floor = 0; V.reply = null; V.owed = 0; V.going = 0; V.out = 0; V.call = 0; V.scarf = 0; V.busy = false; });

ctx.iltrouble = {
    get on() { return live(); }, caught, get held() { return !!S.case; }, get wanted() { return !!S.slip; }, get visits() { return S.n; }, get slips() { return S.slips; },
    debug: { S, V, R, TUNE, SWITCH, DEF, ROOM, LOT, held, enter, scrub, vouch, street, weary, stage, shabbos, herSay,
        reset() { Object.assign(S, { case: null, said: {}, n: 0, visits: 0, slips: 0, slip: null, vouch: null, vn: {}, w: 0, wt: 0, last: { points: [], styles: [] }, bench: 0, play: 0, out: {} }); V.log.length = 0; V.force = {}; V.busy = false; save(); return true; } },
};
void ID;
