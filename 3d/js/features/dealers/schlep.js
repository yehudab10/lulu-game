// features/dealers/schlep.js — ⚡ FULL SCHLEP DRIVING (a parody subscription for the Tushla cars).
//   THE SUBSCRIPTION: 100 coins per 30 REAL days (data.js SUB), bought at Tushla's tablet. It shows "renews in N days";
//   cancel any time (it runs to the end of what she paid, then stops); at the end it renews ONCE if she isn't cancelled and
//   has the coins — otherwise it lapses quietly. Never a debt, never below 0 (garage/buy.js buyExtra).
//   THE DRIVING: in a Tushla car on the highway, the ⚡ AUTO button (where NITRO sits — an electric car has none; RB /
//   R1 / Shift; ❚❚ › "⚡ Let the car drive" still works) → it holds a lane of OUR side at the mode's
//   speed, never over the limit (law/data.js SPEED_LIMIT; a camera / a trooper never sees a speeder), keeps its gap,
//   overtakes (Normal / Meshuga) when the next lane is clear. Steering, braking, the handbrake or AUTO again take over at once.
//   It HANDS BACK with a chime: a chase, a work zone ahead, a job (💼 hustle), a town, getting out, a crash. It earns no
//   close-call / style bonus (ctx.G.selfDriving — core/driving.js + moves/common.js) and pays nothing. Quirks now and then.
//   WITH A 📍 PING (route.js): it takes the place's exit, follows the town's streets (stop signs, the limits, school zones,
//   whatever's in the way) and pulls up by the door. In town without a ping it hands back (it only drives where it's sent).
import { ctx, on, emit, hook, css, MPH, wrapAngle, addMenuItem } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { resume } from "../../core/screens.js";
import { autoDrive } from "../../core/driving.js";
import { input } from "../../input.js";
import * as H from "../../hud.js";
import { LANES_OURS } from "../../world.js";
import { buyExtra } from "../garage/buy.js";
import { SPEED_LIMIT } from "../law/data.js";
import { zoneAhead } from "../roadevents/construction.js";
import { SUB, EV_IDS } from "./data.js";
import { DS } from "./perks.js";
import { NAV, buildExit, buildTown, exitFor, follow } from "./route.js";
import { TAPER0 } from "../town/exit.js";

const DAY = 86400000;
const now = () => (ctx.schlepNow ? ctx.schlepNow() : Date.now());          // (tests move the clock)
const pick = a => a[Math.floor(Math.random() * a.length)];
const SD = { on: false, lane: 0, changeT: 0, quirkT: 30, brakeT: 0, last: "", route: null, replans: 0, noPass: false, log: [] };

// ── the subscription ──
function sub() { return DS.sub || null; }
export const subActive = () => { const s = sub(); return !!(s && !s.lapsed && s.until > now()); };
export const daysLeft = () => { const s = sub(); return s ? Math.max(0, Math.ceil((s.until - now()) / DAY)) : 0; };
/** Subscribe (or un-cancel). → { ok, why? } */
export function subscribe() {
    const s = sub();
    if (s && !s.lapsed && s.until > now()) { if (s.cancelled) { s.cancelled = false; saveSoon(); emit("dealers:sub", { act: "resume" }); return { ok: true, resumed: true }; } return { ok: false, why: "active" }; }
    const r = buyExtra("subscription", "schlep", SUB.price);
    if (!r.ok) return r;
    DS.sub = { until: now() + SUB.days * DAY, cancelled: false, since: now() };
    saveSoon();
    emit("dealers:sub", { act: "start", price: SUB.price });
    return { ok: true };
}
/** Cancel: it runs to the end of what she paid, then stops. Never a refund, never a debt. */
export function cancel() {
    const s = sub();
    if (!s || s.cancelled) return false;
    s.cancelled = true; saveSoon();
    emit("dealers:sub", { act: "cancel" });
    return true;
}
/** At the end of a period: renew ONCE if not cancelled and she has the coins, else lapse quietly. */
export function renewCheck() {
    const s = sub();
    if (!s || s.until > now() || s.lapsed) return;
    if (!s.cancelled) {
        const r = buyExtra("subscription", "schlep", SUB.price);
        if (r.ok) { s.until = now() + SUB.days * DAY; saveSoon(); emit("dealers:sub", { act: "renew", price: SUB.price }); H.toast(`⚡ Full Schlep Driving renewed — ${SUB.price} 💰 for ${SUB.days} more days`, "", { key: "schlepSub" }); return; }
    }
    s.lapsed = true; saveSoon();
    if (SD.on) handBack("lapsed");
    emit("dealers:sub", { act: "lapse" });
    H.toast("⚡ Full Schlep Driving has ended. Renew any time at Tushla's tablet.", "", { key: "schlepSub" });
}
on("run:start", () => renewCheck());
let subT = 0;
hook("hud", dt => { if ((subT -= dt) <= 0) { subT = 30; renewCheck(); } });

// ── the self-driving ──
// (a BORROWED ride is its own car — its body rides on hers, foot's `G.borrowed` — so her Tushla underneath doesn't count:
//  the owner, 2026-12-07: "FSD seems to be replacing the boost for even gas cars")
const evCar = () => !!(ctx.car && EV_IDS.includes(ctx.car.skinKey) && !(ctx.car.stats && ctx.car.stats.luft) && !(ctx.G && ctx.G.borrowed));
const mode = () => SUB.modes[DS.sdMode] ? DS.sdMode : "normal";
/** +1 up the lap, −1 down it: the far carriageway is hers too (it used to turn round in the road and drive back up). */
const way = () => (ctx.world && ctx.world.dir === -1 && !ctx.world.district ? -1 : 1);
/** Why it can't drive right now ("" = it can). */
function blocker() {
    if (!subActive()) return "sub";
    if (!evCar()) return "car";
    if (ctx.state !== "playing") return "state";
    if (ctx.G && ctx.G.mode === "dina") return "dina";
    if (ctx.town && ctx.town.active && !(SD.route && SD.route.kind === "town") && !pingHere()) return pingAway() ? "away" : "town";
    if (ctx.foot && ctx.foot.active) return "foot";
    if (ctx.law && (ctx.law.chasing || ctx.law.fugitive)) return "chase";      // (a warrant on file alone isn't a chase)
    if (ctx.hustle && ctx.hustle.job) return "job";
    if (ctx.fuel && ctx.fuel.dry && ctx.fuel.dry()) return "dry";
    if (ctx.car && way() > 0 && zoneAhead(ctx.car.s, 150)) return "construction";
    return "";
}
const BACK = {
    you: "🫱 You've got it.", chase: "🚨 Police! Your car, your problem — you drive.", construction: "🚧 Work zone ahead — the car says it's your turn.",
    job: "💼 A job? The car doesn't do jobs. You drive.", town: "🏘️ Town streets: 📍 ping a place on the 🗺️ Map and it'll take you there. For now: you drive.",
    away: "🏘️ It only knows the way INTO a town, for now. You drive out.", arrived: "📍 You have arrived. Probably.",
    lost: "🤷 The car got confused. Your turn.", stuck: "🚧 Something's in the way and the car won't argue with it. Your turn.",
    near: "📍 Almost there — the pull-off's yours.", noping: "📍 No destination. Your turn.",
    street: "🛣️ Point it down a street first — then it'll take it from there.",
    dry: "🔋 Out of charge. The car has feelings about it. You coast.",
    foot: "", state: "", crash: "💥 Bump! The car gave the wheel back. Sulking.", lapsed: "⚡ The subscription ended. You drive.", car: "", dina: "",
};
function chime(up) {
    import("../parking/sfx.js").then(m => { m.tone(up ? 660 : 880, 0.08, "sine", 0.12); setTimeout(() => m.tone(up ? 880 : 660, 0.12, "sine", 0.12), 110); }).catch(() => {});
}
/** Engage. → started? (a toast says why not) */
export function engage() {
    const b = blocker();
    SD.why = b;
    if (b) {
        H.toast(b === "sub" ? `⚡ Self-driving is Full Schlep Driving: ${SUB.price} 💰 for ${SUB.days} days. ❚❚ › Subscribe.` : b === "car" ? "⚡ Only a Tushla can drive itself" : BACK[b] || "⚡ Not now", "", { key: "schlep" });
        return false;
    }
    const d = ctx.car.d * way();
    SD.route = null; SD.replans = 0; SD.noPass = false; SD.lowPinged = false;
    SD.on = true; SD.lane = d > 0 && Math.abs(d - LANES_OURS[1]) < Math.abs(d - LANES_OURS[0]) ? 1 : 0;
    SD.changeT = 2; SD.quirkT = 25 + Math.random() * 40; SD.brakeT = 0;
    ctx.G.selfDriving = true;
    chime(true);
    H.toast(`⚡ Full Schlep Driving: ${SUB.modes[mode()].name} — steer or brake to take over`, "gold", { key: "schlep" });
    emit("dealers:selfdrive", { on: true, mode: mode() });
    return true;
}
/** Hand the wheel back (why: a key of BACK). */
export function handBack(why = "you") {
    if (!SD.on) return;
    SD.on = false; SD.last = why; SD.route = null; SD.noPass = false;
    if (ctx.G) ctx.G.selfDriving = false;
    chime(false);
    if (BACK[why]) H.toast(BACK[why], why === "you" ? "" : "gold", { key: "schlep" });
    emit("dealers:selfdrive", { on: false, why });
}
/** The speed it drives at (m/s): Bubbe / Normal never over the limit (a mile under, so no radar ever flags it);
 *  Meshuga OVER it (a camera / a trooper sees a speeder — that's the price). */
export function targetSpeed() {
    const m = SUB.modes[mode()];
    if (m.over) return (SPEED_LIMIT + m.over) / MPH;
    const mph = Math.min(m.mph || SPEED_LIMIT, SPEED_LIMIT) - 1;
    return mph / MPH;
}
/** What the town route may do in this mode (route.js follow opts). */
function townRules() {
    const m = SUB.modes[mode()];
    return m.town ? { townMph: m.town, school: false, margin: 2.2 } : {};
}
/** 🌶️ Meshuga leans on the horn at whoever's in its way (a short beep; the world reacts as to any honk). */
let honkT = 0;
function honk() {
    if (ctx.time < honkT) return;
    honkT = ctx.time + 3 + Math.random() * 3;
    emit("honk", { selfDrive: true });
    import("../parking/sfx.js").then(m => { m.tone(415, 0.16, "square", 0.08); m.tone(523, 0.16, "square", 0.06); }).catch(() => {});
}
// ── 📍 to the ping (route.js) ──
const pinged = () => { const P = ctx.pins, id = P && P.current; return id ? P.get(id) : null; };
/** Is the pinged place in the town she's in? / in some other town? */
function pingHere() { const p = pinged(); return !!(p && ctx.town && ctx.town.active && p.town === ctx.town.id); }
function pingAway() { const p = pinged(); return !!(p && ctx.town && ctx.town.active && p.town !== ctx.town.id); }
function note(ev, d = {}) { SD.log.push(Object.assign({ ev, t: +(ctx.time || 0).toFixed(1) }, d)); if (SD.log.length > 40) SD.log.shift(); emit("dealers:selfdrive", Object.assign({ on: true, nav: ev }, d)); }
/** One frame of navigation → the controls (it's driving a route), null (no route: hold the lane), false (it handed back). */
function navTick(dt) {
    const inTown = !!(ctx.town && ctx.town.active);
    if (inTown) {
        if (!SD.route || SD.route.kind !== "town" || SD.route.town !== ctx.town.id) {
            const p = pinged(), t = p && ctx.pins.target(p.id);
            if (!p) { handBack("noping"); return false; }
            if (!t || t.kind !== "at") { handBack("away"); return false; }
            SD.route = buildTown(t.x, t.z, townRules());
            if (!SD.route || SD.route.fail) { const why = SD.route && SD.route.fail; SD.route = null; handBack(why || "lost"); return false; }
            SD.route.name = p.name;
            if (SD.replans === 0) H.toast(`⚡ Navigating to 📍 ${p.name}`, "", { key: "schlep" });
            note("town", { to: p.id, street: SD.route.street, m: Math.round(SD.route.cum[SD.route.cum.length - 1]) });
        }
        const r = follow(SD.route, dt, townRules());
        if (!r.done) { if (r.blocked && SUB.modes[mode()].honk) honk(); return r; }
        if (r.done === "off" && SD.replans < 3) { SD.replans++; SD.route = null; note("replan"); return { steer: 0, throttle: 0, brake: 0.6, hold: true, handbrake: false, analog: true }; }
        note(r.done, { stops: SD.route.stops });
        handBack(r.done === "arrived" ? "arrived" : r.done === "stuck" ? "stuck" : "lost");
        return false;
    }
    if (SD.route && SD.route.kind === "exit") {
        const r = follow(SD.route, dt, { cap: targetSpeed() });
        if (!r.done) return r;
        if (r.done === "stuck") { handBack("stuck"); return false; }
        if (r.done === "ran-out" && ctx.car.speed > 1) return { steer: 0, throttle: 0, brake: 0.5, hold: true, handbrake: false, analog: true };   // (the town's about to take over)
        handBack("lost"); return false;
    }
    if (SD.route) SD.route = null;
    // low battery and nowhere to go: ping the nearest charger once and drive there (features/fuel)
    if (!SD.lowPinged && ctx.fuel && ctx.fuel.level() < 0.15 && !(ctx.pins && ctx.pins.current)) {
        SD.lowPinged = true;
        const id = ctx.fuel.nearestPump && ctx.fuel.nearestPump(true);
        if (id && ctx.pins.ping(id, { from: "schlep" })) { H.toast("⚡ Low battery — heading to the nearest charger. (Clear the 📍 ping to stop it.)", "", { key: "schlep" }); note("lowCharge", { to: id }); }
    }
    // a ping in a town: its exit, when it's next and close enough to make
    const p = pinged();
    SD.noPass = false;
    if (!p) return null;
    if (p.town) {
        const x = way() > 0 ? exitFor(p.town) : null;            // (an exit is taken from the up-the-lap side only)
        if (x && x.ahead < NAV.EXIT_FROM && x.ahead > -TAPER0 + 40) {
            SD.route = buildExit(x, targetSpeed());
            SD.replans = 0;
            note("exit", { town: p.town, s: Math.round(x.e.s) });
            H.toast(`⚡ Taking the ${x.b.town.highway && x.b.town.highway.short || x.b.town.name} exit for 📍 ${p.name}`, "", { key: "schlep" });
            return follow(SD.route, dt, { cap: targetSpeed() });
        }
        if (x && x.ahead < NAV.EXIT_FROM + 900) SD.noPass = true;
        return null;
    }
    // a place on the highway (a rest area, a showroom, JFK): it drives on, and hands back as she gets there
    const t = ctx.pins.target(p.id);
    if (t && t.kind === "at" && t.d < 320) { handBack("near"); return false; }
    return null;
}
on("pins:ping", () => { if (SD.route) { SD.route = null; SD.replans = 0; } });
on("pins:clear", e => { if (SD.route && !(e && e.why === "arrived")) SD.route = null; });

hook("controls", (ctl, dt) => {
    if (!SD.on) return;
    if (Math.abs(input.steer) > 0.35 || input.brake > 0.35 || input.handbrake) { handBack("you"); return; }      // (the ⚡ AUTO button is its own switch: autoButton below)
    const b = blocker();
    if (b) { handBack(b); return; }
    const nav = navTick(dt);
    if (nav === false) return;                                  // (it handed back)
    if (nav) { Object.assign(ctl, nav); return; }
    const car = ctx.car, M = SUB.modes[mode()], T = ctx.traffic;
    let v = targetSpeed();
    if (SD.noPass) SD.lane = 1;                                 // (its exit's coming up: the right lane, no passing)
    // the car ahead in our lane: follow it (the mode's gap), or pull out when the next lane is clear
    let lead = null;
    const D = way(), lanes = LANES_OURS.map(x => x * D), d0 = lanes[SD.lane];
    if (T && T.cars) for (const c of T.cars) {
        if (c.hit || (c.dir || 1) !== D || Math.abs(c.d - d0) > 1.6) continue;
        const ds = (c.s - car.s) * D;
        if (ds > 2 && ds < M.gap * 2 && (!lead || ds < (lead.s - car.s) * D)) lead = c;
    }
    SD.changeT -= dt;
    if (lead) {
        const ds = (lead.s - car.s) * D;
        const other = 1 - SD.lane;
        // (Meshuga CUTS IN: it pulls out with a few metres to spare behind, and leans on the horn first)
        const back = M.cut ? [car.s - D * 3, 4] : [car.s - D * 8, 12];
        if (M.honk && ds < M.gap * 1.4 && (lead.speed || 0) < v - 2) honk();
        if (M.lanes && !SD.noPass && SD.changeT <= 0 && ds < M.gap * 1.6 && T.laneFree(car.s + D * 10, lanes[other], D, M.gap) && T.laneFree(back[0], lanes[other], D, back[1])) {
            SD.lane = other; SD.changeT = mode() === "meshuga" ? 3 : 6;
            emit("dealers:selfdrive", { on: true, lane: SD.lane });
        } else if (ds < M.gap) v = Math.min(v, Math.max(0, (lead.speed || 0) - (ds < M.gap * 0.6 ? 3 : 0.5)));
    }
    // a quirk now and then (a phantom brake is a real tap of the brake)
    if ((SD.quirkT -= dt) <= 0) {
        SD.quirkT = 40 + Math.random() * 50;
        const q = pick(SUB.quirks);
        if (/Phantom/.test(q)) SD.brakeT = 0.6;
        H.toast(q, "", { key: "schlepQuirk" });
        emit("dealers:selfdrive", { on: true, quirk: q });
    }
    const c = autoDrive(dt, d0, v, D);
    c.hold = true;
    if (car.speed > v + 0.6) { c.throttle = 0; c.brake = Math.max(c.brake, Math.min(0.6, (car.speed - v) * 0.15)); }
    if (SD.brakeT > 0) { SD.brakeT -= dt; c.throttle = 0; c.brake = 0.5; }
    // (a slight wobble back to the heading — autoDrive aims 14 m ahead; a lane change eases over)
    c.steer = Math.max(-0.6, Math.min(0.6, c.steer));
    Object.assign(ctl, c);
}, -90);
on("crash", () => { if (SD.on) handBack("crash"); });
on("state", ({ to }) => { if (SD.on && to !== "playing") handBack("state"); });
on("run:start", () => { if (SD.on) handBack("state"); });

// ── ⚡ THE AUTO BUTTON (the owner, 2026-12-06: "full self driving on tushla cars should be more accessible and maybe be in
//    place of the boost button instead of digging around in settings menu"). An electric car has no nitro, so in a
//    Tushla the nitro control IS the self-driving switch: the touch button (⚡ AUTO, where 🔥 NITRO sits), RB / R1,
//    Shift. One press → the car drives; again (or steer / brake) → hers. No subscription → one line saying how
//    (❚❚ › Subscribe, below — no trip back to the showroom). The speedo's NITRO label reads AUTO + the button's glyph.
const AUTO = { prev: false, face: "", btn0: null, hinted: false, tap: false, until: 0 };
on("boot", () => {
    const tb = document.getElementById("tBoost");
    if (tb) for (const ev of ["touchstart", "pointerdown"]) tb.addEventListener(ev, () => { if (AUTO.face) AUTO.tap = true; }, { passive: true });
});
css("dealers-auto", `
body.ev-auto #tBoost { display: flex !important; }
body.ev-auto.ev-auto-on #tBoost { background: #2E7D32; color: #fff; box-shadow: 0 0 0 3px rgba(255, 255, 255, .85), 0 0 18px rgba(102, 187, 106, .9); }
body.ev-auto:not(.touch):not(.hud-clean) #hud .boost-label { display: block !important; }
body.ev-auto.ev-auto-on #hud .boost-label { opacity: 1; color: #2E7D32; }
`);
function paintAuto(face) {
    const B = document.body, tb = document.getElementById("tBoost"), lab = document.querySelector("#hud .boost-label");
    B.classList.toggle("ev-auto", !!face); B.classList.toggle("ev-auto-on", face === "on");
    if (tb) {
        if (AUTO.btn0 == null) AUTO.btn0 = tb.innerHTML;
        tb.innerHTML = !face ? AUTO.btn0 : face === "on" ? "🫱<small>MY TURN</small>" : "⚡<small>AUTO</small>";
        tb.setAttribute("aria-label", !face ? "Nitro" : face === "on" ? "Take the wheel back" : "Let the car drive");
    }
    if (lab && lab.firstChild && lab.firstChild.nodeType === 3) lab.firstChild.nodeValue = !face ? "NITRO " : face === "on" ? "AUTO ON " : "AUTO ";
}
hook("hud", () => {
    const can = evCar() && ctx.state === "playing" && !(ctx.foot && ctx.foot.active) && !(ctx.G && ctx.G.mode === "dina");
    const face = !can ? "" : SD.on ? "on" : "off";
    if (face !== AUTO.face) { AUTO.face = face; paintAuto(face); }
    // a press = the control going down (RB / Shift / the button held) OR a finger landing on the button (a quick tap can
    // be shorter than a frame on a slow phone); one press flips once (a held button, or both signals, never flip it back)
    const down = !!input.boost, t = performance.now();
    let press = false;
    if (AUTO.tap) { press = true; if (!down) AUTO.until = t + 350; }                               // (the button's held state follows a frame later: the same press)
    else if (down && !AUTO.prev) { if (t < AUTO.until) AUTO.until = 0; else press = true; }       // (RB / Shift / the held button: a plain edge, no wait between presses)
    AUTO.tap = false; AUTO.prev = down;
    if (can && press) { if (SD.on) handBack("you"); else engage(); }
    // (once, the first time she drives a Tushla with the subscription: what that button is now)
    if (face === "off" && !AUTO.hinted && !DS.autoHint && subActive() && ctx.car && Math.abs(ctx.car.v || 0) > 6) {
        AUTO.hinted = true; DS.autoHint = 1; saveSoon();
        H.toast("⚡ No nitro in a Tushla. That button is AUTO now: press it and the car drives.", "", { key: "schlepHint" });
    }
});
on("state", () => { if (AUTO.face && ctx.state !== "playing") { AUTO.face = ""; paintAuto(""); } });

// ── ❚❚ the pause menu: on / off, the mode — and Subscribe, right from the car ──
addMenuItem("pause", { id: "schlepSub", order: 84, cls: "alt",
    label: () => `⚡ Subscribe: the car drives itself · ${SUB.price} 💰 / ${SUB.days} days`,
    visible: () => ctx.state === "playing" && !subActive() && evCar() && !(ctx.foot && ctx.foot.active) && !(ctx.G && ctx.G.mode === "dina"),
    action: () => {
        const r = subscribe(); resume();
        H.toast(r.ok ? "⚡ Full Schlep Driving is on. Press AUTO and the car drives." : `⚡ ${SUB.price} 💰 for ${SUB.days} days. Not enough coins yet.`, r.ok ? "gold" : "", { key: "schlep" });
    } });
addMenuItem("pause", { id: "schlepOn", order: 84, cls: "alt",
    label: () => (SD.on ? "⚡ Take the wheel back" : `⚡ Let the car drive (${SUB.modes[mode()].name})`),
    visible: () => ctx.state === "playing" && subActive() && evCar() && (!(ctx.town && ctx.town.active) || SD.on || pingHere()) && !(ctx.foot && ctx.foot.active),
    action: () => { const was = SD.on; resume(); if (was) handBack("you"); else engage(); } });
addMenuItem("pause", { id: "schlepMode", order: 85, cls: "alt",
    label: () => `⚡ Driving mode: ${SUB.modes[mode()].name} → ${SUB.modes[nextMode()].name}`,
    visible: () => ctx.state === "playing" && subActive() && evCar(),
    action: () => { setMode(nextMode()); resume(); H.toast(`⚡ Driving mode: ${SUB.modes[mode()].name} — ${SUB.modes[mode()].desc}`, "", { key: "schlep" }); } });
function nextMode() { const k = Object.keys(SUB.modes); return k[(k.indexOf(mode()) + 1) % k.length]; }
export function setMode(m) { if (SUB.modes[m]) { DS.sdMode = m; saveSoon(); return true; } return false; }

export const schlep = {
    subscribe, cancel, renewCheck, active: subActive, daysLeft, engage, handBack, setMode, targetSpeed,
    get on() { return SD.on; }, get mode() { return mode(); }, debug: SD,
};
