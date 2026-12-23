// features/world/depart.js — A RUN STARTS AT HOME, ON FOOT (roadmap step 2).
//
// Picking Cruise, the Story Trip's first leg or the 🕯️ Shabbos Rush from the title doesn't
// play a cutscene or a 3-2-1 any more: the camera pushes in from the title shot to behind
// Lulu at the bottom of her porch steps, and she's yours at once (the on-foot game,
// features/foot). Ima is in the doorway with one line, Dina waves from the step, the pink
// car waits nose-out in the driveway with a little bobbing marker over it. Walk over, ✋
// GET IN (foot's hop-in: the camera glides, no cut) — and driving off IS the run.
// First-ever play gets a gentler hint (how to walk + ✋); standing about, Ima chimes in once.
//
// Wired through one core hook: a runStart hook sets G.introStart (startRun calls it instead of
// setting "intro"). Only for a run started from the title (or the pause menu's Restart) at the
// start of the road, outside a party, not with opts.quick — tests, checkpoints and parties keep
// the plain countdown. The old pull-out cutscene state ("worldDepart") is gone.
import { coachOn, coachOff } from "../../core/coach.js";
import * as THREE from "three";
import { ctx, on, emit, hook, registerState, setState, wrapAngle } from "../../core/ctx.js";
import { updateDriving } from "../../core/driving.js";
import { CAMS, UPRIGHT_TOWN } from "../../core/camera.js";
import { save3d, store, saveSoon } from "../../core/save.js";
import { input, glyph, rumble } from "../../input.js";
import * as A from "../../audio.js";
import * as H from "../../hud.js";
import { ONEGAME } from "../onegame/switches.js";
import { LANE } from "../town/plan.js";
import { home, luluSpots, placeParked, peopleTick, titleShot, nearHome, homeEdge, enterHomeTown } from "./home.js";

const HS = store("worldHome", { starts: 0, drives: 0, wayHint: 0 });
const D = { live: false, t: 0, idleT: 0, said: 0, moved: false, first: false, marker: null, imaLine: "", left: false };
const spots = {};

const IMA = {
    // (a first-time player: the car AND the road trip — her suitcase by the car, features/onegame)
    first: ["Lulu! Your suitcase is by the car 🧳 — Bubbe's expecting you! Or just hop in and go for a spin 🚗"],
    // (…while the Story Trip is hidden — onegame/switches.js: just the car and the town)
    firstOpen: ["Lulu! The car's all yours — go for a spin! 🚗 And be home for DINNER!"],
    // (🕖 the middle of the night, by the same clock as the house: decor/hours.js)
    firstLate: ["Lulu! The car's all yours — go for a spin! 🚗 It's the middle of the night, so go QUIETLY."],
    late: ["At THIS hour? …take a sweater. And lock the car.", "Shh, Dina's sleeping. Where are you GOING at this hour?", "I'll leave the light on. I always leave the light on.", "Nothing good happens after midnight. Bring back milk."],
    any: ["Drive safe! Text me when you get there! 💕", "Your KEYS— oh, they're in the car. Of course they are.",
        "Seatbelt! And take a SWEATER!", "Go, go — and drive SLOW, you hear me?", "Don't forget Dina's snacks! ...Fine, go.",
        "Call Bubbe from the road! Hands-FREE!"],
    story: ["Bubbe's expecting you for Shabbos! Don't make her wait!", "Give Bubbe a kiss from me! And DRIVE SAFE!"],
    shabbos: ["Lulu! Candle-lighting is SOON! GO, GO, GO! 🕯️", "The cholent won't wait and neither will the sun! GO!"],
    nudge: ["The CAR, Lulu! It's not going to drive ITSELF!", "Mamele, the car. Over there. In the driveway. 🚗", "Nu? You're waiting for an engraved invitation?"],
};
/** The middle of the night at Ima's? */
const isLate = () => { try { return !!ctx.houseHours && ctx.houseHours.part() === "late"; } catch (e) { return false; } };
const pick = a => a[Math.floor(Math.random() * a.length)];
/** Friday's ask, turned down: she walks away from the car instead of getting in (once a day). [Lulu, Ima] */
const NOT_THIS_WEEK = [
    ["Not this week, Ima!", "Not this week?! Bubbe is making CHOLENT! …Fine. Be home before candle-lighting."],
    ["I'll go next Friday, Ima, promise!", "Next Friday, next Friday. Your Bubbe counts, you know. 🕯️"],
    ["Ima, I have plans today!", "Plans! On EREV Shabbos! Oy. Wear a sweater, at least."],
];
let declinedDay = "";

/** Should a run that's starting now begin at home on foot? */
export function wantsDeparture(G, opts) {
    // (from the title, the pause menu's Restart, or back home from inside the world — opts.home: features/onegame)
    if (!home.ready || (ctx.state !== "title" && !(opts && (opts.restart || opts.home))) || (opts && opts.quick)) return false;
    if (!ctx.enabled("world")) return false;
    // (a group on her OWN run starts at home too — features/onegame home({ via: "group" }) from the title / a link:
    //  ci/friends-stage2, "a group forms where the players are, never on the highway")
    if (((ctx.party && ctx.party.active) && !(opts && opts.homeVia === "group")) || G.mode === "party") return false;
    if (!ctx.foot || typeof ctx.foot.start !== "function") return false;
    const s0 = opts && opts.s != null ? opts.s : 12;
    return s0 < 60;
}

hook("runStart", (G, opts) => {
    if (!wantsDeparture(G, opts)) return;
    if (ctx.region && ctx.region.abroad) return;            // (✈️ overseas: features/abroad starts her where she sleeps)
    // a house she owns, picked as where her day starts (ctx.home.startAt — features/realestate): there, on foot by its door
    // (dinner / anything asking for the FAMILY house still means Ima's)
    const alt = altStart(opts);
    if (alt && enterAlt(alt)) { G.introStart = () => startAtHome(opts, alt); return; }
    // home is a house on a Midwood street (roadmap 14): the day starts IN that town — no town, no home start (the plain countdown)
    if (!enterHomeTown()) return;
    placeParked();                       // the car in the driveway, Lulu by the porch, whatever the title was doing
    G.introStart = () => startAtHome(opts);
}, -100);

/** ctx.home.startAt, when a day may start there: { town, door: {x, z}, face, label, car?: {x, z, h}, exitS } | null. */
function altStart(opts = {}) {
    const H = ctx.home, a = H && H.startAt;
    if (!a || opts.family || opts.homeVia === "dinner" || !ctx.town || typeof ctx.town.warp !== "function") return null;
    const T = ctx.town, town = a.town || (H.town || "midwood");
    // (the first lap's exit — the same one realestate's startAtFor() places the door in: T.exits may also list laps behind her)
    const exitS = town === home.town ? home.exitS : T.exitOf ? T.exitOf(town, 0) : ((T.exits || []).find(e => e.id === town) || {}).s;
    if (exitS == null || !a.door) return null;
    return Object.assign({}, a, { town, exitS });
}
/** Warp to that house's town with her car at its kerb (its own `car`, else the nearest free kerb to the door). */
function enterAlt(a) {
    const T = ctx.town;
    const car0 = a.car && Number.isFinite(a.car.x) ? a.car : { x: a.door.x, z: a.door.z, h: a.face || 0 };
    try { T.warp({ town: a.town, exitS: a.exitS, at: { x: car0.x, z: car0.z, h: car0.h || 0 }, speed: 0, quiet: true }); } catch (e) { console.error("[world] start at", e); return false; }
    if (!(T.active && T.id === a.town)) return false;
    if (!a.car && T.curbSpot) {
        const k = T.curbSpot({ near: { x: a.door.x, z: a.door.z }, minD: 0, maxD: 40, len: 6 });
        if (k) { ctx.car.place(k.x, k.z, k.h); ctx.car.s = k.s; ctx.car.d = k.d; }
    }
    ctx.car.vx = ctx.car.vz = ctx.car.vF = 0;
    ctx.car.showDriver(false);
    return true;
}

// (the pull-out + the dinner beat play IN a town too — any other state sends her back to the highway first)
on("boot", () => { if (ctx.town && ctx.town.allowState) { ctx.town.allowState("worldPullOut"); ctx.town.allowState("worldHomeBeat"); } });

// ── the marker over the car: a small pink arrow, bobbing (a nudge, not a tutorial) ──
function marker() {
    if (D.marker) return D.marker;
    const g = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({ color: "#FF4F9A", emissive: "#FF4F9A", emissiveIntensity: 0.6, roughness: 0.4 });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 14), m);
    cone.rotation.x = Math.PI;           // pointing down at the car
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 8, 20), m);
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.42;
    g.add(cone, ring);
    g.name = "HomeCarMarker";
    g.visible = false;
    home.group.add(g);
    D.marker = g;
    return g;
}

/** Dina, from the step, before Lulu's first drive ever. */
const DINA_FIRST = ["If you crash it, can I have your room?", "Drive slow. I'm in your will. I checked.", "I told everybody you know how to drive. Don't make me a liar."];
// (while Ima sends her off for the first time, nobody else on the street has the floor)
on("boot", () => { if (ctx.foot && ctx.foot.hushSay) ctx.foot.hushSay((a, own) => !own && D.live && D.first && D.t < 16.5 && ctx.state === "footRun" && !D.left && a !== (home.people.ima || {}).obj && a !== (home.people.dina || {}).obj); });
function imaSay(text, dur = 3.2) {
    const ima = home.people.ima;
    if (!text || !ima || !ima.obj.visible) return false;
    if ((save3d.settings.chatter || "normal") === "quiet" && D.said > 0) return false;
    D.said++;
    D.imaLine = text;
    // (on foot her own bubbles show; banter's only while driving)
    if (ctx.state === "footRun" && ctx.foot && ctx.foot.bubble) return !!ctx.foot.bubble(ima.obj, text, dur, { y: 2.0, own: D.first || (D.sent && D.t < 5), edge: D.first || D.t < 8 });      // (heard with her out of the picture too: upright the car is in the middle and the door off the side, so the first line was never seen) (the very first words of the game are hers: "The Q! It stops! Everywhere!" had taken the turn)
    if (ctx.banter && ctx.banter.bubble) return ctx.banter.bubble(text, ima.obj, { dur, y: 1.9, cls: "nice" });
    H.toast(`👩 Ima: ${text}`, "pink");
    return true;
}

/** The walk-to-the-car hint: gentle and longer the first time ever. */
function hint() {
    const touch = input.device === "touch";
    // (touch: no sentence — a drawn thumb walks the WALK pad, then taps the ✋ button, right on those controls: hud hook
    //  below, core/coach.js; ci/artpass — the old strip sat across Lulu herself and stayed up while she climbed in)
    if (D.first) return touch ? "" : `Walk to your car 🚗 (${glyph("move") || "left stick"}) · ${glyph("interact")} to hop in`;
    return touch ? "" : `${glyph("interact")} at the car to hop in 🚗`;
}

function startAtHome(opts = {}, alt = null) {
    const G = ctx.G;
    if (alt) return startAtAlt(opts, alt);
    luluSpots(spots);
    const L = home.people.lulu;
    // (opts.homeAt {x, z, face}: she's already somewhere on her street — the road trip from the suitcase starts right there)
    const at = opts.homeAt && Number.isFinite(opts.homeAt.x) ? opts.homeAt : null;
    // (in town: she faces into her own lot — the house, the car on her right — so the camera behind her stays over her
    //  lot + the sidewalk, never over the neighbour's yard past the hedge)
    const lot = home.site === "town" && home.lotSpot;
    const lotFace = lot ? Math.atan2(lot.ux * 0.38 - lot.nx * 0.92, lot.uz * 0.38 - lot.nz * 0.92) : null;
    const face = at && at.face != null ? at.face : lotFace != null ? lotFace : L ? L.obj.rotation.y : 0;
    if (L) L.obj.visible = false;
    D.first = !HS.starts;
    HS.starts++; saveSoon();
    D.live = true; D.dinaSaid = false; D.t = 0; D.idleT = 0; D.said = 0; D.moved = false; D.walkT = 0; D.left = false; D.pendingLine2 = null; D.fri = false; D.declined = false;
    const ima = home.people.ima;
    if (ima) { ima.obj.visible = true; ima.obj.position.copy(home.anchors.door); ima.obj.rotation.y = home.house.rotation.y; }
    const ok = ctx.foot.start("home", {
        at: at ? { x: at.x, z: at.z } : { x: spots.idle.x, z: spots.idle.z }, face, noIntro: true, drivable: true,
        camBlend: opts.camBlend != null ? opts.camBlend : ctx.state === "title" ? 1.1 : 0, line: "",
        home: {
            hazards: false,
            hint, hintT: D.first ? 60 : 6,      // (the first time ever: the hint stays up till she's found the car — ci/sweep-phone)
            quiet: () => !!ctx.foot.pos && nearHome(ctx.foot.pos.x, ctx.foot.pos.z, 90),     // no random townsfolk / busking / "get in a car" nudges on her own street
            onOwnCar: drove, driveState: "worldPullOut",
            // (in town, on her own lot: the walking frame + camera face into the lot, so the camera stays over her yard + the
            //  sidewalk — not the neighbour's yard past the hedge; off the lot, the town's own street frame)
            frame: lotFace != null ? (F, h, dt) => (nearHome(F.pos.x, F.pos.z, 13) ? lotFace : ctx.town && ctx.town.active && ctx.town.footYaw ? ctx.town.footYaw(F, h, dt) : h) : undefined,
        },
    });
    if (!ok) { D.live = false; if (ima) ima.obj.visible = false; return false; }
    // (the free camera on foot keeps the direction it starts from: point it into her lot, behind her)
    // (…unless her CAR is off the picture: on a phone held upright the view is narrow and the car, parked beside the house,
    //  was past the edge of the screen while the hint said "drag the WALK pad to your car" — then the camera looks at
    //  the car from behind her, so the car is in the middle and up on the stick walks straight to it; ci/sweep-phone)
    if (ctx.cam && ctx.cam.free && ctx.cam.free.recentre) {
        let yaw = lotFace != null ? lotFace : face;
        const c = ctx.foot.parkedCar, me = at || spots.idle, cam = ctx.camera;
        if (c && me && cam) {
            const half = Math.atan(Math.tan((58 + (cam.aspect < 1 ? 14 : 0)) * Math.PI / 360) * cam.aspect) * 0.75;
            const d = wrapAngle(Math.atan2(c.x - me.x, c.z - me.z) - yaw);
            if (Math.abs(d) > half) yaw = wrapAngle(yaw + d);
        }
        if (lotFace != null || yaw !== face) ctx.cam.free.recentre(yaw);
    }
    H.setBoost(G.boost, input.device === "touch" ? "" : glyph("boost"));
    G.lastS = G.startS = ctx.car.s;
    // (a Cruise with features/day: Ima reads out today's list instead — after the first-ever "the car's right there")
    // (a real Friday afternoon: the Erev Shabbos Rush is what Ima asks for — getting in the car starts it; features/shabbos)
    const friday = G.mode === "cruise" && ctx.shabbos && ctx.shabbos.atDoor ? ctx.shabbos.atDoor() : false;
    const dayLine = G.mode === "cruise" && !friday && ctx.day && ctx.day.imaLine ? ctx.day.imaLine(D.first) : null;
    const lateLine = isLate() ? pick(IMA.late) : null;
    const line = G.mode === "shabbos" || friday ? pick(IMA.shabbos) : D.first ? (ONEGAME.story ? IMA.first[0] : isLate() ? IMA.firstLate[0] : IMA.firstOpen[0]) : G.mode === "story" ? pick(IMA.story) : opts.homeLine || lateLine || dayLine || pick(IMA.any);
    D.pendingLine = line;
    D.sent = opts.homeVia === "dinner" && !!opts.homeLine;      // (up from dinner, sent somewhere: said even with the coins still counting up, and nothing after it)
    D.fri = friday;
    D.pendingLine2 = D.sent ? null : D.first && dayLine ? dayLine : (opts.homeLine || lateLine) && dayLine && line !== dayLine ? dayLine : null;
    emit("world:homeStart", { mode: G.mode, first: D.first, friday, via: opts.home ? "world" : opts.restart ? "restart" : "title" });
    return true;
}

/** A day that starts at a house she owns (ctx.home.startAt): on foot by its door, her car at the kerb — no Ima (she's at the
 *  family house: dinner's still there). */
function startAtAlt(opts, a) {
    const G = ctx.G;
    D.first = false;
    HS.starts++; saveSoon();
    D.live = true; D.t = 0; D.idleT = 0; D.said = 0; D.moved = false; D.left = true; D.pendingLine = D.pendingLine2 = null;
    if (home.people.ima) home.people.ima.obj.visible = false;
    const ok = ctx.foot.start("home", {
        at: { x: a.door.x, z: a.door.z }, face: a.face != null ? a.face : 0, noIntro: true, drivable: true,
        camBlend: opts.camBlend != null ? opts.camBlend : ctx.state === "title" ? 1.1 : 0, line: "",
        home: { hazards: false, hint, hintT: 6, quiet: () => !!ctx.foot.pos && Math.hypot(ctx.foot.pos.x - a.door.x, ctx.foot.pos.z - a.door.z) < 40, onOwnCar: drove, driveState: "playing" },
    });
    if (!ok) { D.live = false; return false; }
    H.setBoost(G.boost, input.device === "touch" ? "" : glyph("boost"));
    G.lastS = G.startS = ctx.car.s;
    emit("world:homeStart", { mode: G.mode, first: false, friday: false, via: "startAt", at: a.label || a.key || "" });
    return true;
}

/** She hopped into her own car at home: the run is on (no countdown — she's already rolling her own way). */
function drove() {
    const G = ctx.G, car = ctx.car;
    D.live = false;
    HS.drives++; saveSoon(); D.droveAt = ctx.time;
    if (D.marker) D.marker.visible = false;
    G.lastS = car.s;
    G.hint = null;
    coachOff(); G.coaching = false; D.coach = false;
    if (G.music) A.setMusic(G.music);
    if (G.goText) H.banner(`<b>Let's go!</b><small>${G.goText}</small>`, 1800, { key: "countdown" });
    if (!ctx.skipping) A.sfxCloseCall(6);
    rumble(0.3, 0.6, 200, true);
    if (!D.left) imaSay(pick(["Bye, mamele! Drive SAFE! 💕", "Text me when you get there!", "Love you! SLOW DOWN!"]), 2.4);
    // home is on a town street now: the first time she drives off, one line on how to get out to the highway
    if (home.site === "town" && !HS.wayHint && ctx.town && typeof ctx.town.wayOut === "function") {
        let w = null;
        try { w = ctx.town.wayOut(); } catch (e) { w = null; }
        // (ci/artpass: a road-sign chip, one line — "🛣️ → Avenue P"; was a four-line paragraph on the right edge)
        if (w) { HS.wayHint = 1; saveSoon(); H.toast(`🛣️ → ${w.street || "the highway"}`, "sign", { prio: 2 }); }
    }
    emit("world:depart", { mode: G.mode, left: D.left });
}

// (back on the title or into another driving state: the home start is over)
on("state", ({ to }) => {
    if (!D.live) return;
    if (to !== "footRun") coachOff();
    if (to === "footRun" || to === "playing") return;
    if (to === "title" || ctx.states[to] && ctx.states[to].driving) { D.live = false; if (D.marker) D.marker.visible = false; }
});
on("foot:end", () => { if (D.marker) D.marker.visible = false; });

hook("hud", dt => {
    if (!home.ready) return;
    const ima = home.people.ima;
    if (ima && ima.obj.visible) {
        ima.update(dt, { wave: ctx.state === "playing" || (Math.sin(ctx.time * 0.8) > 0.5), talk: !!D.imaLine && D.t < 3 });
        if (ctx.state === "playing") ima.face(ctx.car.pos.x, ctx.car.pos.z, dt, 3);
    }
    if (!D.live || ctx.state !== "footRun") {
        if (D.coach) { D.coach = false; coachOff(); }
        if (ctx.G && ctx.G.coaching) ctx.G.coaching = false;
        if (ctx.state === "playing" && home.group && home.group.visible && nearHome(ctx.car.pos.x, ctx.car.pos.z, 140)) peopleTick(dt, "go");
        return;
    }
    D.t += dt;
    peopleTick(dt, "bye");
    if (D.pendingLine && D.t > 0.6) { imaSay(D.pendingLine, D.first || D.sent ? 4.5 : 4); D.pendingLine = null; }
    if (D.pendingLine2 && D.t > 5.4) { imaSay(D.pendingLine2, D.first ? 6 : 5); D.pendingLine2 = null; D.idleT = Math.min(D.idleT, 0); }
    // (…and one from Dina, once, before the first drive: she was waving in silence)
    if (D.first && !D.dinaSaid && D.t > 12.2 && !D.left) {
        D.dinaSaid = true;
        const dina = home.people.dina;
        if (dina && dina.obj.visible && ctx.foot && ctx.foot.bubble) ctx.foot.bubble(dina.obj, pick(DINA_FIRST), 4, { y: 1.5, own: true, edge: true });
    }
    const car = ctx.foot && ctx.foot.parkedCar;
    const P = home.park, m = marker();
    const lulu = ctx.car.pos;          // (on foot, core's car anchor follows her)
    const dist = Math.hypot((car ? car.x : P.x) - lulu.x, (car ? car.z : P.z) - lulu.z);
    if (dist > 60 || !nearHome(lulu.x, lulu.z, 120)) D.left = true;      // she wandered off: no more nudging    // Friday: she turned the ask down and walks off (not into the car): "not this week, Ima" — one little exchange, once a day
    if (D.fri && !D.declined && !D.left && dist > 14 && !D.pendingLine) {
        D.declined = true;
        const day = new Date().toDateString();
        if (declinedDay !== day) {
            declinedDay = day;
            const [her, hers] = pick(NOT_THIS_WEEK);
            if (ctx.foot.bubble && ctx.foot.obj) ctx.foot.bubble(ctx.foot.obj, her, 2.4, { y: 2.0 });
            D.pendingLine2 = hers; D.t = 3.6;      // (Ima answers a beat later: the hud's timer shows it at D.t > 5.4)
        }
    }
    // (at the car the walk hint is done — "Walk to your car (L) · A to hop in" stayed up at the door; ci/artpass;
    //  and somebody who walked off to the avenue has decided: it followed her to the bakery's door)
    if ((dist <= 3.6 || dist > 30) && D.first && ctx.G.hint && input.device !== "touch") ctx.G.hint = null;
    // (lookpass6 G: never a big pink cone across the picture — hidden while the walking camera is right by it)
    const cp = ctx.camera && ctx.camera.position, mx = car ? car.x : P.x, mz = car ? car.z : P.z;
    m.visible = !D.left && dist > 2.6 && !(cp && Math.hypot(cp.x - mx, cp.z - mz) < 3.6);
    if (m.visible) m.position.set(car ? car.x : P.x, 2.3 + Math.sin(ctx.time * 3.2) * 0.18, car ? car.z : P.z), m.rotation.y += dt * 1.6;
    // moved yet? if she just stands there a while, Ima says something (once)
    if (input.moveX * input.moveX + input.moveY * input.moveY > 0.04) { D.moved = true; D.walkT = (D.walkT || 0) + dt; }
    // 👆 the first start on a touch screen: SHOW the two moves on the controls themselves — a thumb on the WALK pad until
    //  she's walked a moment, then (at the car) a thumb on the ✋ button — no words (ci/artpass)
    const coachKind = !(D.first && input.device === "touch" && !D.left) || (ctx.dialogOpen) ? null
        : dist <= 3.6 ? "tap" : (D.walkT || 0) < 1.6 ? "walk" : null;
    if (coachKind === "walk") D.coach = coachOn("stickBase", "walk");
    else if (coachKind === "tap") D.coach = coachOn("tx_foot_hand", "tap");
    else if (D.coach) { D.coach = false; coachOff(); }
    ctx.G.coaching = !!D.coach || (D.first && !D.left && input.device === "touch");       // (foot's own tips wait till she's off — one thing to do at a time)
    D.idleT = D.moved ? 0 : D.idleT + dt;
    if (!D.left && D.said < 3 && D.idleT > (D.first ? 12 : 9)) { D.idleT = -99; imaSay(pick(IMA.nudge), 3); }
});

// ── pulling out of the driveway: she drives (it's "playing" in all but name), the camera looks up the street ──
// The car is nose-out in front of the garage, so the chase cam would sit IN the garage: until she's out on the
// road this state frames her from the lawn side, along the road — which IS the chase cam's view once she turns
// onto the street, so the hand-over to "playing" doesn't move the picture.
const PO = { yaw: 0, pos: new THREE.Vector3(), look: new THREE.Vector3(), v: new THREE.Vector3(), w: new THREE.Vector3(), f: new THREE.Vector3() };

// ── THE FIRST PULL-OUT IS DRAWN (ci/lookpass6-drive; the coordinator, 2026-12-16) ──
// A brand-new player's first instinct is to hold GAS — and the car waits nose-out, so GAS went straight across the
// street into the house opposite (a heart, a red flash, then a scene: lookpass6 item 2). The FIRST time she drives off
// from home in town the car eases out on its own along a drawn curve (a cubic from the driveway onto her lane, heading
// down the street toward the way out), at a walking pace, and hands her the wheel IN the lane, lined up, rolling.
// Physics stays real (a steered ctl on updateDriving — the wheels turn, the camera is the pull-out's own); damage can't
// happen here anyway (core: only "playing" takes hearts). Every later pull-out is hers as before. `?pullout=0` = off.
export const PULL = { ahead: 15, speed: 4.2, ramp: 1.1, look: 3.4, steerK: 2.8, hand: 1.2, lined: 0.14, laneTol: 0.7, maxT: 9, N: 24 };
const PA = { on: false, done: false, i: 0, total: 0, dir: 1, lane: 0, he: 0, xs: new Float32Array(PULL.N + 1), zs: new Float32Array(PULL.N + 1), len: new Float32Array(PULL.N + 1),
    n: {}, e: {}, ctl: { steer: 0, throttle: 0, brake: 0, handbrake: false, analog: true }, at: 0, endD: 0 };
const PULL_OFF = /[?&]pullout=0/.test(location.search);
function planPullOut() {
    const car = ctx.car, road = ctx.world.road;
    const n = road.nearest(car.pos.x, car.pos.z, car.s, PA.n);
    const rfx = Math.sin(n.h), rfz = Math.cos(n.h);
    let w = null;
    try { w = ctx.town && ctx.town.wayOut ? ctx.town.wayOut() : null; } catch (e) { w = null; }
    PA.dir = w ? ((w.x - car.pos.x) * rfx + (w.z - car.pos.z) * rfz >= 0 ? 1 : -1) : (Math.sin(car.h) * rfx + Math.cos(car.h) * rfz >= 0 ? 1 : -1);
    PA.lane = PA.dir * LANE;
    PA.s0 = n.s; PA.side = n.d >= 0 ? 1 : -1;
    const e = road.point(n.s + PA.dir * PULL.ahead, PA.lane, PA.e);
    PA.he = wrapAngle(n.h + (PA.dir < 0 ? Math.PI : 0));
    const x0 = car.pos.x, z0 = car.pos.z, x3 = e.x, z3 = e.z;
    const k = Math.hypot(x3 - x0, z3 - z0) * 0.42;
    const x1 = x0 + Math.sin(car.h) * k, z1 = z0 + Math.cos(car.h) * k;
    const x2 = x3 - Math.sin(PA.he) * k, z2 = z3 - Math.cos(PA.he) * k;
    let L = 0;
    for (let i = 0; i <= PULL.N; i++) {
        const t = i / PULL.N, u = 1 - t;
        const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
        PA.xs[i] = a * x0 + b * x1 + c * x2 + d * x3; PA.zs[i] = a * z0 + b * z1 + c * z2 + d * z3;
        if (i) L += Math.hypot(PA.xs[i] - PA.xs[i - 1], PA.zs[i] - PA.zs[i - 1]);
        PA.len[i] = L;
    }
    PA.total = L; PA.i = 0; PA.on = true; PA.done = false; PA.at = 0;
}
/** One frame of the drawn pull-out: the ctl that keeps her on the curve (no allocations). */
function pullCtl() {
    const car = ctx.car;
    // (progress: the nearest sample, searched a few ahead of the last — the curve only ever moves forward)
    let bi = PA.i, bd = 1e9;
    for (let i = PA.i, m = Math.min(PULL.N, PA.i + 5); i <= m; i++) {
        const dd = (PA.xs[i] - car.pos.x) ** 2 + (PA.zs[i] - car.pos.z) ** 2;
        if (dd < bd) { bd = dd; bi = i; }
    }
    PA.i = bi;
    PA.at = PA.len[bi];
    // the point PULL.look metres further along (past the end: straight on along the lane)
    const want = PA.at + PULL.look;
    let tx, tz;
    if (want >= PA.total) { const over = want - PA.total; tx = PA.xs[PULL.N] + Math.sin(PA.he) * over; tz = PA.zs[PULL.N] + Math.cos(PA.he) * over; }
    else {
        let j = bi; while (j < PULL.N && PA.len[j + 1] < want) j++;
        const seg = PA.len[j + 1] - PA.len[j] || 1, f = (want - PA.len[j]) / seg;
        tx = PA.xs[j] + (PA.xs[j + 1] - PA.xs[j]) * f; tz = PA.zs[j] + (PA.zs[j + 1] - PA.zs[j]) * f;
    }
    const diff = wrapAngle(Math.atan2(tx - car.pos.x, tz - car.pos.z) - car.h);
    const target = PULL.speed * Math.min(1, ctx.stateT / PULL.ramp);
    const c = PA.ctl, sp = car.speed;
    c.steer = Math.max(-1, Math.min(1, -diff * PULL.steerK));
    c.throttle = sp < target ? 0.45 : 0;
    c.brake = sp > target + 1.2 ? 0.3 : 0;
    c.handbrake = false;
    return c;
}
/** Handed over yet? In the lane, lined up with the street, near the curve's end. */
function pullDone() {
    const car = ctx.car;
    PA.endD = Math.abs(car.d - PA.lane);
    return PA.at >= PA.total - PULL.hand && Math.abs(wrapAngle(car.h - PA.he)) < PULL.lined * 2.5 && PA.endD < PULL.laneTol * 1.6
        || PA.at >= PA.total - 0.2 || ctx.stateT > PULL.maxT;
}
/** The pull-out camera: k0 / h0 = the chase cam's distance / height share at the driveway (eased to 1 by the curve's end),
 *  ease = how fast the lens follows its pose (1/s). */
export const PULLCAM = { k0: 0.6, k0Up: 0.95, h0: 0.66, ease: 6, easeIn: 2.2, inT: 1.2 };      // (k0Up: upright — a narrow picture: further back, or her car beside the lens ran off its edge; camfix)
function pullCamPose(portrait, dt) {
    const car = ctx.car, S = ctx.cam && ctx.cam.state, cfg = CAMS[S && CAMS[S.mode] && !CAMS[S.mode].fp ? S.mode : 0];
    const U = portrait ? UPRIGHT_TOWN : null, sp = car.speed;
    const f = PA.total > 0 ? Math.min(1, PA.at / PA.total) : 1, u = f * f * (3 - 2 * f);
    const k0 = portrait ? PULLCAM.k0Up : PULLCAM.k0, k = k0 + (1 - k0) * u, hk = PULLCAM.h0 + (1 - PULLCAM.h0) * u;
    const Y = PA.he, fx = Math.sin(Y), fz = Math.cos(Y);
    let dist = (cfg.dist * (U ? U.dist : 1) + Math.min(sp, 45) * 0.025) * k;
    const height = cfg.height * (U ? U.height : 1) * hk;
    // (the town's walls — a neighbour's house beside the driveway: the lens comes in on this side, like the chase cam)
    const clip = ctx.cam && ctx.cam.carClip;
    if (clip) { try { PO.f.set(car.pos.x, 1.4, car.pos.z); const hz = Math.hypot(dist, height - 1.4) || 1, r = clip(PO.f, -fx * dist / hz, (height - 1.4) / hz, -fz * dist / hz, hz); const lim = r == null ? hz : typeof r === "number" ? r : r.d; if (lim < hz) dist *= Math.max(0.35, lim / hz); } catch (e) { /* no clip */ } }
    PO.v.set(car.pos.x - fx * dist, height, car.pos.z - fz * dist);
    const ahead = (U ? U.ahead : 4) * u;      // (at the driveway it looks AT her car — leading down the street pushed it off the side)
    PO.w.set(car.pos.x + fx * ahead, cfg.look + (U ? U.look : 0), car.pos.z + fz * ahead);
    PO.fov = cfg.fov + Math.min(sp, 50) * 0.3 + (U ? U.fov : 0);
}
/** Test / debug: the drawn pull-out. */
export const pullInfo = () => ({ on: PA.on, done: PA.done, at: PA.at, total: PA.total, dir: PA.dir, lane: PA.lane, he: PA.he, endD: PA.endD });

registerState("worldPullOut", {
    hud: true, touch: true, pausable: true, driving: true,
    enter() {
        PO.yaw = ctx.world.road.at(ctx.car.s).h; PO.snap = true;
        PA.on = false;
        if (!PULL_OFF && home.site === "town" && !HS.drives && ctx.town && ctx.town.active) {
            planPullOut();
            // (no cut: glide on from wherever the get-in shot left the lens)
            PO.snap = false; PO.pos.copy(ctx.camera.position); PO.look.set(ctx.car.pos.x, 1.0, ctx.car.pos.z);
        }
    },
    exit() { if (PO.hint && ctx.G && ctx.G.hint === PO.hint) ctx.G.hint = null; PO.hint = null; if (PO.coach) { PO.coach = false; coachOff("gas"); } },
    update(dt, P) {
        if (PA.on && !PA.done) {
            updateDriving(dt, P, true, pullCtl());
            if (!pullDone()) return;
            PA.done = true;
            emit("world:pulledOut", { first: true });
            // (the lens is already where the chase cam puts it: hand it over as it is — no blend, no jump)
            const st = ctx.cam && ctx.cam.state;
            if (st) { st.yaw = PA.he; st.pos.copy(ctx.camera.position); st.snap = false; }
            setState("playing");
            return;
        }
        updateDriving(dt, P, true);
        const car = ctx.car, rh = ctx.world.road.at(car.s).h;
        // (sitting still in the driveway: the one thing to do — a first-time player sat at 0 MPH with nothing on screen
        //  until the state gave up after 15 s; ci/sweep-phone)
        const G = ctx.G, still = ctx.stateT > 2 && car.speed < 1;
        // (touch: a thumb pressing the GAS pedal itself, no words — core/coach.js; ci/artpass)
        if (input.device === "touch") { if (still) PO.coach = coachOn("tGas", "gas"); else if (PO.coach) { PO.coach = false; coachOff("gas"); } }
        const want = still && input.device !== "touch" ? `Hold ${glyph("gas")} to pull out 🚗` : null;
        if (want && !G.hint) { G.hint = want; PO.hint = want; }
        else if (!want && PO.hint && G.hint === PO.hint) { G.hint = null; PO.hint = null; }
        const lined = Math.abs(wrapAngle(car.h - rh)) < 0.7;
        const edge = homeEdge(), P0 = home.park, gone = Math.hypot(car.pos.x - P0.x, car.pos.z - P0.z);
        const onRoad = Math.abs(car.d) < edge + 0.6;
        if ((onRoad && lined) || Math.abs(car.d) < edge - 1.5 || gone > 30 || ctx.stateT > 15) {
            const st = ctx.cam && ctx.cam.state;
            if (st) { st.yaw = PO.yaw; st.pos.copy(ctx.camera.position); st.snap = false; }
            // (lined up along the road, the chase cam is where this one already is; at an angle, glide over)
            // (town: one glide ROUND her car — core/camera.js arcAt, ≤ ~0.6 m a frame; the straight chord dipped in at her
            //  and back out: ci/fixes7)
            if ((!lined || home.site === "town") && ctx.cam && ctx.cam.blend) ctx.cam.blend(home.site === "town" ? 1.0 : 0.8, home.site === "town" ? () => PO.f.set(ctx.car.pos.x, 1.2, ctx.car.pos.z) : null);
            if (PO.hint && G.hint === PO.hint) G.hint = null;
            PO.hint = null;
            setState("playing");
        }
    },
    camera(dt) {
        const car = ctx.car, cam = ctx.camera, rh = ctx.world.road.at(car.s).h;
        // along the road's heading, eased toward the car's once she's turning onto it
        const al = Math.abs(wrapAngle(car.h - rh));
        PO.yaw += wrapAngle((al < 1.2 ? car.h : rh) - PO.yaw) * Math.min(1, dt * (al < 1.2 ? 3 : 6));
        const portrait = cam.aspect < 1;
        if (PA.on && !PA.done) {
            // the drawn pull-out's camera (the coordinator, 2026-12-16: "a chase-style swing … the car big, no jump at the
            // hand-over"): the chase cam's own pose, looking down the street the way she'll go — so at the driveway it sits
            // BESIDE her car, close (her car big in the picture), and as she turns into the lane the car comes round in front
            // of it while it eases back to the chase cam's distance + height: when she gets the wheel, it IS the chase cam
            pullCamPose(portrait, dt);
            if (PO.snap) { PO.pos.copy(PO.v); PO.look.copy(PO.w); PO.snap = false; }
            // (out of the get-in shot: a slower glide for the first moment, then it holds the pose tight)
            const e = ctx.stateT < PULLCAM.inT ? PULLCAM.easeIn + (PULLCAM.ease - PULLCAM.easeIn) * (ctx.stateT / PULLCAM.inT) : PULLCAM.ease;
            PO.pos.lerp(PO.v, Math.min(1, dt * e));
            PO.look.lerp(PO.w, Math.min(1, dt * e * 1.6));
            cam.position.copy(PO.pos);
            cam.lookAt(PO.look);
            cam.fov += (PO.fov - cam.fov) * Math.min(1, dt * 3);
            cam.updateProjectionMatrix();
            if (ctx.cam) { ctx.cam.state.pos.copy(cam.position); ctx.cam.state.yaw = PA.he; }
            return true;
        }
        if (home.site === "town") {
            // a town lot (neighbours' houses either side, the porch roof behind): from out by the kerb, looking back at her
            // car, the house and Ima in the doorway as she pulls out — then the chase cam glides in once she's on the street
            const P = home.park, fx = Math.sin(P.h), fz = Math.cos(P.h), xx = Math.cos(P.h), xz = -Math.sin(P.h);
            const out = portrait ? 11 : 9.5, side = portrait ? 1.5 : 3, hi = portrait ? 4.2 : 3.2;
            PO.v.set(P.x + fx * out + xx * side, hi, P.z + fz * out + xz * side);
            // (her car's middle, held in the picture — eased, the car slid off a phone's narrow side as she pulled out: ci/fixes7)
            PO.w.set(car.pos.x, 1.1, car.pos.z);
            if (PO.snap) { PO.pos.copy(PO.v); PO.look.copy(PO.w); PO.snap = false; }
            PO.pos.lerp(PO.v, Math.min(1, dt * 4));
            PO.look.lerp(PO.w, Math.min(1, dt * 12));
            cam.position.copy(PO.pos);
            cam.lookAt(PO.look);
            cam.fov += (55 + (portrait ? 16 : 0) - cam.fov) * Math.min(1, dt * 3);
            cam.updateProjectionMatrix();
            if (ctx.cam) ctx.cam.state.pos.copy(cam.position);
            return true;
        }
        const dist = 7.2 * (portrait ? 1.25 : 1), up = 3.4 * (portrait ? 1.2 : 1);
        const rx = -Math.cos(rh), rz = Math.sin(rh);            // (toward the road from her lawn: −d)
        const side = Math.max(0, Math.min(3, Math.abs(car.d) - homeEdge())) * 0.9;
        PO.v.set(car.pos.x - Math.sin(PO.yaw) * dist - rx * side * Math.sign(car.d || 1), up, car.pos.z - Math.cos(PO.yaw) * dist - rz * side * Math.sign(car.d || 1));
        PO.w.set(car.pos.x + Math.sin(PO.yaw) * 4, 1.2, car.pos.z + Math.cos(PO.yaw) * 4);
        if (PO.snap) { PO.pos.copy(PO.v); PO.look.copy(PO.w); PO.snap = false; }
        PO.pos.lerp(PO.v, Math.min(1, dt * 5));
        PO.look.lerp(PO.w, Math.min(1, dt * 6));
        cam.position.copy(PO.pos);
        cam.lookAt(PO.look);
        const fov = 60 + (portrait ? 16 : 0) + Math.min(car.speed, 20) * 0.3;
        cam.fov += (fov - cam.fov) * Math.min(1, dt * 3);
        cam.updateProjectionMatrix();
        if (ctx.cam) ctx.cam.state.pos.copy(cam.position);
        return true;
    },
});

// ── coming home at the end of a day (features/day): a short beat, then she's on her feet at home again ──
// The car is parked in the driveway, the camera glides back to the house, Lulu climbs out and walks up to the
// porch, Ima waves from the door — and then the camera glides down behind her: a fresh open-world run at home
// (features/onegame's home(); roadmap 10: activities end in the world, not on the title). Without it: the title.
// Skippable (⏭ / ✕). ctx.places.home.comeHome({ line }) starts it.
const HB = { line: "", v: new THREE.Vector3(), w: new THREE.Vector3() };
registerState("worldHomeBeat", {
    hud: true, touch: false, pausable: false, world: true, skip: true,       // (hud: the "home for dinner" banner + the coins ticking up)
    enter(data = {}) {
        HB.line = data.line || ""; HB.next = data.next || "";
        if (ctx.foot && ctx.foot.active && ctx.foot.end) ctx.foot.end("home");
        A.updateEngine(0, 0, 0, 0, false, false);
        placeParked();                                   // (the car in its spot; Lulu climbs out by the driver's door)
        luluSpots(spots);
        const L = home.people.lulu;
        if (L) { L.obj.position.set(spots.door.x, 0, spots.door.z); L.obj.visible = true; home.luluT = 0; }
        const ima = home.people.ima;
        if (ima) { ima.obj.visible = true; ima.obj.position.copy(home.anchors.door); ima.obj.rotation.y = home.house.rotation.y; }
        if (ctx.cam) { if (ctx.cam.blend) ctx.cam.blend(1.0); else ctx.cam.snap(); }
        if (HB.line) H.banner(HB.line, 3400, { prio: 2 });
    },
    update(dt, P) {
        peopleTick(dt);
        const ima = home.people.ima;
        if (ima) ima.update(dt, { wave: true });
        if ((P.confirm && ctx.stateT > 0.6) || ctx.stateT > 4.2) beatDone();
    },
    onSkip() { if (ctx.state === "worldHomeBeat") beatDone(); },
    camera(dt) {
        titleShot(HB.v, HB.w);
        if (ctx.cam) ctx.cam.cinematic(HB.v, HB.w, dt, 1.6, 50);
        return true;
    },
});
function beatDone() {
    if (ctx.onegame && ctx.onegame.home) ctx.onegame.home({ via: "dinner", camBlend: 1.2, line: HB.next || "" });
    else setState("title");
}
export function comeHome(opts = {}) {
    if (!home.ready || !ctx.states.worldHomeBeat) return false;
    setState("worldHomeBeat", opts);
    return true;
}

/** Her very first start, one thing at a time: "still" = she hasn't taken a step (the thumb shows her how; no ✋ is offered yet), "list" = Ima hasn't
 *  read out her list yet (no goal line before she has). */
ctx.firstStart = what => D.live && D.first && !D.left && (what === "still" ? !D.moved && D.t < 20 : D.t < 6.4);

/** The first two minutes she ever drives: she's finding the pedals, and nobody on the block calls a missed stop sign in (it ended in handcuffs before
 *  the first corner). Lulu still says what she just did; everything worse counts as always. */
ctx.firstDrive = () => HS.drives <= 1 && D.droveAt != null && ctx.time - D.droveAt < 120;

/** Test / debug: the home start's live state. */
export const departInfo = () => ({
    live: D.live, phase: D.live ? (ctx.state === "footRun" ? "walk" : ctx.state) : "", t: D.t, first: D.first, line: D.imaLine,
    marker: !!(D.marker && D.marker.visible), ima: !!(home.people.ima && home.people.ima.obj.visible), starts: HS.starts, drives: HS.drives,
});
