// features/storefronts/backdoor.js — 🚪 IN THROUGH THE BACK (ci/freedom, golden rule 14; split with ci/robbery: this file is
// the WAY IN — the door, the alarm, the charge, the chase — and a hook; what is taken inside is ci/robbery's).
//   • a CLOSED shop (never on Shabbos / Yom Tov — those stay simply shut) has a second ✋ beside its front: "🚪 TRY THE BACK".
//   • the beat (foot.script, ~1.3 s): she slips to the side, jimmies the lock (the reach, the rattle, a click) — friends see the
//     reach (pose 12, 0 messages).
//   • the ALARM: BACK.alarm + BACK.more × how many she's done lately (they decay a played day), − BACK.quiet for a shop whose
//     owner is a soft touch today (afterhours.js' mood), clamped BACK.min…BACK.max — a risk every time.
//   • inside: the same storefront room, DARK — the night light only, nobody behind the counter (room.js › CUR.dark), and
//     whatever another feature put there (DARK_HOOKS = ctx.storefronts.breakIn.onEnter).
//   • the alarm rang → when she steps back out, a cop is on the step (a foot chase with BURGLARY — homes' charge: court
//     already has its lines); no alarm → nobody knew (react: a deed with no witness).
// Hook (ctx.storefronts.breakIn): inside() → { id, town, shop, alarm, since, rt } | null · onEnter(fn(rt, info)) · alarm(why)
// (trip it from inside: a till, a safe) · events storefronts:breakin { id, phase: in · alarm · out · caught }.
import * as THREE from "three";
import { ctx, on, emit, css } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { tone } from "../interiors/fx.js";
import { dayKey } from "../shops/kit.js";
import { holyNow } from "./hours.js";
import { opens } from "./afterhours.js";
import { DARK_HOOKS } from "./room.js";

export const BACK = {
    alarm: 0.35, more: 0.15, quiet: 0.1, calm: 0.15, min: 0.2, max: 0.9,   // the alarm's odds (see the header)
    side: 1.4,                 // m past the front's edge: where the back way starts
    charge: "BURGLARY (BREAKING & ENTERING)",
    her: ["*jiggle* *jiggle*", "*click*… *CLICK*.", "Hairpin. Credit card. Determination."],
    rings: ["🔔 BRRRRRRING — the alarm!", "🚨 *the alarm goes off — loud, and getting louder*"],
    label: name => `🚪 TRY THE BACK — ${name}`,
};
const S = store("storefrontsBack", { n: 0, day: "" });
/** What's going on: the front she's at the back of / inside · the alarm · when. */
export const BI = { at: null, inside: null, force: null, log: [], waiting: null };
const pick = a => a[Math.floor(Math.random() * a.length)];

function calm() { const k = dayKey(); if (S.day && S.day !== k) S.n = Math.max(0, S.n - BACK.calm * 6); S.day = k; }
/** The chance the alarm trips on this front now. */
export function alarmChance(front) {
    calm();
    const quiet = (() => { try { return opens(front); } catch (e) { return false; } })();
    return Math.max(BACK.min, Math.min(BACK.max, BACK.alarm + BACK.more * S.n - (quiet ? BACK.quiet : 0)));
}
/** Where the back way starts for a front: beside it, along the street (u) past its edge. */
export function backAt(front) {
    const d = front && front.door;
    if (!d) return null;
    const ux = front.ux || 0, uz = front.uz || 0, w = (front.w || 2.4) / 2 + BACK.side;
    return { x: d.x + ux * w, z: d.z + uz * w };
}

/** ✋ "TRY THE BACK" at a closed front. host = { enter(front, opts), name } → true when it started. */
export function tryBack(front, host) {
    if (holyNow() || BI.inside || !ctx.foot || !ctx.foot.script) return false;
    const p = alarmChance(front);
    const alarm = BI.force != null ? !!BI.force : Math.random() < p;
    let t = 0, reached = false, said = false;
    const at = backAt(front);
    const ok = ctx.foot.script({
        update(dt, P, F) {
            t += dt;
            if (F.lulu && front.door) F.lulu.face(front.door.x, front.door.z, dt, 6);
            if (F.lulu) F.lulu.update(dt, { walk: 0 });
            if (!reached && t > 0.15) { reached = true; if (F.lulu && F.lulu.act) F.lulu.act("reach", 0.8); ctx.foot.pose(12, { secs: 1 }); }
            if (!said && t > 0.35) { said = true; if (ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, pick(BACK.her), 1.2); tone(220, 0.05, "square", 0.06); tone(260, 0.05, "square", 0.06, 0, 0.2); }
            return t < 1.3;
        },
    });
    if (!ok) return false;
    S.n++; saveSoon();
    BI.log.push({ id: front.id, ev: "in", alarm, p: Math.round(p * 100) / 100 });
    setTimeout(() => {
        tone(1400, 0.04, "sine", 0.05);                         // (the click)
        BI.inside = { id: front.id, town: ctx.town && ctx.town.id, shop: front.st && front.st.shop, alarm, since: Date.now(), rt: null,
            out: front.door ? { x: front.door.x + (front.nx || 0) * 6, z: front.door.z + (front.nz || 0) * 6 } : at };
        emit("stat", { id: "breakIns", n: 1 });
        emit("storefronts:breakin", { id: front.id, phase: "in", alarm });
        try { if (ctx.react && ctx.react.did) ctx.react.did("breakin", { crooked: 2 }, [], alarm ? "street" : ""); } catch (e) { /* no react */ }
        host.enter(front, { after: true, dark: true });
        if (alarm) setTimeout(() => ring("door"), 1800);
    }, 1350);
    return true;
}
/** The alarm goes off (the door's, or something inside tripped it — ctx.storefronts.breakIn.alarm). */
function ring(why) {
    const B = BI.inside;
    if (!B) return false;
    const first = !B.rang;
    B.alarm = true; B.rang = true;
    if (first) {
        emit("storefronts:breakin", { id: B.id, phase: "alarm", why });
        const rt = B.rt;
        try { if (rt && !rt.disposed && rt.lulu) rt.bubble(pick(BACK.rings), rt.lulu.obj, 2.6, { own: true }); } catch (e) { /* */ }
        for (let i = 0; i < 6; i++) tone(1760 - (i % 2) * 220, 0.18, "square", 0.05, 0, i * 0.22);
    }
    return true;
}
// (the shop's boxes are baked flat colours — the night is drawn over the picture instead: a street-lamp blue, darker at the
//  edges, UNDER the HUD (inserted just before #hud: no z-index, page order); it eases in and out)
css("storefronts-night", `#bdNight { position: fixed; inset: 0; pointer-events: none; opacity: 0; transition: opacity .6s;
  background: radial-gradient(ellipse at 50% 45%, rgba(20,30,70,.38) 0%, rgba(10,14,40,.72) 70%, rgba(5,8,24,.86) 100%); }
#bdNight.on { opacity: 1; }`);
let nightEl = null;
function night(on) {
    if (on && !nightEl) {
        nightEl = document.createElement("div"); nightEl.id = "bdNight";
        // (right after the game's canvas: everything else — the bubbles, the HUD — stacks above it in page order)
        const cv = (ctx.renderer && ctx.renderer.domElement) || document.querySelector("canvas");
        if (cv && cv.parentNode) cv.after(nightEl); else document.body.prepend(nightEl);
        requestAnimationFrame(() => nightEl && nightEl.classList.add("on"));
    } else if (!on && nightEl) { const el = nightEl; nightEl = null; el.classList.remove("on"); setTimeout(() => el.remove(), 700); }
}
// the dark room built: remember the room, hand it to the hooks
DARK_HOOKS.unshift((rt, info) => { night(true); if (BI.inside) { BI.inside.rt = rt; if (BI.inside.alarm && BI.inside.rang) ring("door"); } });
// back out on the street: an alarm that rang = a cop on the step
on("state", ({ to } = {}) => {
    const B = BI.inside;
    if (to !== "interior") night(false);
    if (!B || to !== "footRun") return;
    BI.inside = null;
    emit("storefronts:breakin", { id: B.id, phase: "out", alarm: !!B.alarm });
    BI.log.push({ id: B.id, ev: "out", alarm: !!B.alarm });
    if (B.alarm && B.out) BI.waiting = { at: B.out, t: 0, id: B.id };
});
export function tick(dt) {
    const W = BI.waiting;
    if (!W) return;
    if (ctx.state !== "footRun") { if ((W.t += dt) > 10) BI.waiting = null; return; }
    if ((W.t += dt) < 0.8) return;
    if (W.t > 6 || !ctx.foot || !ctx.foot.startChase) { BI.waiting = null; return; }
    if (ctx.foot.startChase(W.at, { charges: [BACK.charge] })) {
        BI.waiting = null;
        emit("storefronts:breakin", { id: W.id, phase: "caught" });
        BI.log.push({ id: W.id, ev: "chase" });
    }
}
on("title", () => { BI.inside = null; BI.waiting = null; night(false); });

/** The hook ci/robbery (and anyone) builds on. */
export const API = {
    inside: () => (BI.inside ? Object.assign({}, BI.inside) : null),
    onEnter(fn) { if (typeof fn === "function") DARK_HOOKS.push((rt, info) => fn(rt, Object.assign({}, info, BI.inside || {}))); },
    alarm: why => ring(why || "inside"),
    backAt,
    BACK, BI,
};
