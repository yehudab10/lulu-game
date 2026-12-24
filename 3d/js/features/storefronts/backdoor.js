// features/storefronts/backdoor.js — 🚪 IN THROUGH THE BACK (ci/freedom, golden rule 14; split with ci/robbery: this file is
// the WAY IN — the door, the alarm, the charge, the chase — and a hook; what is taken inside is ci/robbery's).
//   • a CLOSED shop (never on Shabbos / Yom Tov — those stay simply shut) has a second ✋ beside its front: "🚪 TRY THE SIDE DOOR".
//   • played (ci/seenplay, foot/lockplay.js): she walks up to the shop's brown side door and works the lock
//     by feel: three clicks. Every rattle makes the alarm likelier, two bring a voice from the window upstairs; she can step back
//     (nothing happened, nothing counts) — friends see the reach (pose 12, 0 messages).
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
import { makeLock, voice } from "../foot/lockplay.js";
import { MULT } from "./lockrules.js";
import { dayKey } from "../shops/kit.js";
import { holyNow, clock } from "./hours.js";
import { opens } from "./afterhours.js";
import { DARK_HOOKS } from "./room.js";

export const BACK = {
    alarm: 0.35, more: 0.15, quiet: 0.1, calm: 0.15, min: 0.2, max: 0.9,   // the alarm's odds (see the header)
    wall: 3.98,                // m from the ✋ line back to the shop's own wall: the side door is in it
    upstairs: "The window upstairs",
    charge: "BURGLARY (BREAKING & ENTERING)",
    her: ["*jiggle* *jiggle*", "*click*… *CLICK*.", "Hairpin. Credit card. Determination."],
    rings: ["🔔 BRRRRRRING — the alarm!", "🚨 *the alarm goes off — loud, and getting louder*"],
    label: name => `🚪 TRY THE SIDE DOOR — ${name}`,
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
/** Where the back way starts for a front: at its end, by the side door. */
export function backAt(front) {
    const d = front && front.door;
    if (!d) return null;
    const ux = front.ux || 0, uz = front.uz || 0, w = (front.w || 2.4) / 2;
    return { x: d.x - ux * w, z: d.z - uz * w };
}

/** ✋ "TRY THE BACK" at a closed front. host = { enter(front, opts), name } → true when it started. */
export function tryBack(front, host) {
    if (holyNow() || BI.inside || !ctx.foot || !ctx.foot.script) return false;
    const at = backAt(front), D = doorAt(front);
    let went = false, asked = false;
    const lock = makeLock({ x: D.x + front.nx * 0.62, z: D.z + front.nz * 0.62, y: 0.05, nx: front.nx, nz: front.nz, locked: true, pins: 3,
        onLocked: () => { if (ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, pick(BACK.her), 1.6); ctx.foot.pose(12, { secs: 1 }); },
        onRattle: (n, L) => {
            if (n < 2 || asked) return;
            asked = true; L.pause(true);
            const h = hour(); voice(BACK.upstairs, { night: h < 7 || h >= 20, force: BI.voice }).then(ok => { if (ok) L.pause(false); else { S.n++; saveSoon(); L.end("heard"); } }).catch(() => L.end("back"));
        } });
    const ok = ctx.foot.script({
        tap: true, camera: dt => lock.camera(dt), abort() { lock.end("gone"); },
        update(dt, P, F) {
            if (lock.tick(dt, P, F)) return true;
            if (lock.res.how === "open" && !went) { went = true; goIn(front, host, lock.res.rattles, at); }
            // (open: she's through the door the next moment — held here till the room has her)
            return went && (lock.S.out = (lock.S.out || 0) + dt) < 1;
        },
    });
    if (!ok) lock.end("gone");
    return ok;
}
const hour = () => { const d = clock(); return d.getHours(); };
/** The shop's brown side door (the models: 0.3 of the width off the middle; the wall is BACK.wall m behind the ✋ line). */
export function doorAt(front) {
    // (Midwood's shutter comes down over that door: the lock is on the shutter)
    const d = front.door, mw = front.key === "town_mw_store", u = (front.w || 2.4) * (mw ? 0.27 : 0.31), wall = BACK.wall - (mw ? 0.1 : 0);
    return { x: d.x - front.ux * u - front.nx * wall, z: d.z - front.uz * u - front.nz * wall };
}
/** It's open. The alarm's one roll, at the front's odds × how cleanly she did it (lockrules.js › MULT). */
function goIn(front, host, rattles, at) {
    const p = Math.min(0.95, alarmChance(front) * MULT(rattles)), alarm = BI.force != null ? !!BI.force : Math.random() < p;
    S.n++; saveSoon();
    BI.log.push({ id: front.id, ev: "in", alarm, rattles, p: Math.round(p * 100) / 100 });
    setTimeout(() => {
        tone(1400, 0.04, "sine", 0.05);                         // (the click)
        BI.inside = { id: front.id, town: ctx.town && ctx.town.id, shop: front.st && front.st.shop, alarm, since: Date.now(), rt: null,
            out: front.door ? { x: front.door.x + (front.nx || 0) * 6, z: front.door.z + (front.nz || 0) * 6 } : at };
        emit("stat", { id: "breakIns", n: 1 });
        emit("storefronts:breakin", { id: front.id, phase: "in", alarm });
        try { if (ctx.react && ctx.react.did) ctx.react.did("breakin", { crooked: 2 }, [], alarm ? "street" : ""); } catch (e) { /* no react */ }
        host.enter(front, { after: true, dark: true });
        if (alarm) setTimeout(() => ring("door"), 1800);
    }, 120);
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
