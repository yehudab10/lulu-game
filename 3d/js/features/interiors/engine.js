// interiors/engine.js — the shared runtime for every on-foot interior.
//
// An interior is a def (bar.js, school.js…) handed to defineInterior(). This
// file registers it as ctx.interiors[id] = { name, emoji, enter({ exit }) } and,
// when Lulu walks in, builds a Room: the Blender set (with its Spot_/Col_/
// Light_/Fx_ anchors), Lulu in third person, the characters, the hotspots she
// can use with ✕ / E / ✋, a follow camera, particles, speech bubbles, and the
// fade in/out. Leaving disposes everything and calls the caller's exit().
//
// def = {
//   id, name, short, emoji, title, model, models: [...], music, light, sky, fog,
//   bounds: { x0, x1, z0, z1 }, cam: { dist, height } (ci/doors: only a HINT now — see the camera below; cam.fixed:
//   true keeps the old from-above follow), ceil (m, the camera stays under it; default 3.0), ground?(x, z) → y,
//   build(rt), tick?(rt, dt), beforeLeave?(rt) → Promise (e.g. the precinct sneak-out)
// }
import * as THREE from "three";
import { ctx, registerState, setState, emit, on, css, wrapAngle, runHooks } from "../../core/ctx.js";
import { makeSet } from "../../core/sets.js";
import { store, saveSoon, shared, wallet, save3d } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import { dissolve, freeze, melt } from "../../core/transition.js";
import { models, ensureModels, registerModels, findNodes } from "../../models.js";
import { spawnPerson, readableSkirt } from "../../core/people.js";
import { say, choose, isOpen as dialogIsOpen, closeDialog } from "../../core/dialog.js";
import { rayTree, treeHits, instHits } from "../../core/raytree.js";
import { talkRoom } from "../../core/talkcam.js";
import { input, glyph, addTouchButton, fingerPlay } from "../../input.js";
import * as A from "../../audio.js";
import { ui } from "../../core/uisfx.js";
import { roomMusic } from "../../score.js";
import * as H from "../../hud.js";
import { icon, emojiIcon } from "../../core/icons.js";
import { Particles, Bubbles, sfx, tone } from "./fx.js";
import { groundRoom, groundTick, ungroundRoom, groundClone } from "./ground.js";
import { goneClone, goneSet, GONE_MAX } from "./onegone.js";
import { frontWall } from "./frontwall.js";
import { oneDraw } from "./onedraw.js";
import { onePieces } from "./pieces.js";
import { slicing, sliced, dice, runSteps, holdView, askShaders, toCard } from "./slices.js";
import { evenLamps, lampCame, kitMore } from "./roomkit.js";
import "./worldkit.js";
export { sliced };

// Lazy models: every set, the props, and the new cast. Nothing here is needed to drive.
registerModels({
    interiorsBar: "interiors_bar", interiorsSchool: "interiors_school", interiorsHospital: "interiors_hospital",
    interiorsPolice: "interiors_police", interiorsBeach: "interiors_beach", interiorsProps: "interiors_props",
    interiorsBartender: "interiors_bartender", interiorsBouncer: "interiors_bouncer", interiorsMorah: "interiors_morah",
    interiorsChederKid: "interiors_cheder_kid", interiorsDoctor: "interiors_doctor", interiorsPerp: "interiors_perp",
    interiorsLifeguard: "interiors_lifeguard", interiorsIceCream: "interiors_icecream",
});

/** This feature's own save: visit counts and mini-activity bests. */
export const S = store("interiors", { visits: {}, danceBest: 0, castles: 0 });
/** The one-off reward flags (`rt.used`), per interior, for the whole RUN: walking out and back in doesn't refill
 *  the free coffee / seltzer / ice cream (that was an endless coin loop). A new run starts them fresh. */
const RUN_USED = {};
on("run:start", () => { for (const k of Object.keys(RUN_USED)) delete RUN_USED[k]; });
/** …and the one-off COIN rewards (rt.onceToday) are once per REAL day (device-local date), saved: ↺ Restart / a reload /
 *  ⌂ title → ▶ PLAY start a new run, so "once a run" alone was still a coin tap (the precinct's free coffee: +30 a lap). */
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function dailyUsed() {
    if (!S.daily || typeof S.daily !== "object" || S.daily.day !== dayKey() || !S.daily.used) { S.daily = { day: dayKey(), used: {} }; saveSoon(); }
    return S.daily.used;
}

/** 🌍 tests: how many shared beats fired (ci/sharedrooms). */
export const SHARE_STATS = { beats: 0, said: [], fired: [], calls: 0, held: 0, errs: 0 };
/** Run fn with Math.random seeded from `key` (a string) — the same dice on every screen. */
const withSeed = (key, fn) => dice(key)(fn);
// ── 🌍 ONE ROOM FOR EVERYONE (ci/sharedrooms; the owner: "everything should be the same for everyone and friends") ──
// A public room entered online gets a shareKey (its def id + its instance — together/rooms.js says which copies are the same
// room). Its people's ambient life then runs on the WORLD clock: every repeating rt.every() timer fires on the same beat on
// every screen and rolls the same dice (who speaks, which line, where she walks); rooms' own tick code asks rt.beat /
// rt.seeded for the same. Nothing is sent. A timer can stay hers with { mine: true }.
let shareInst = null;
/** together/rooms.js: which instance of a shared room this is (id → string), or null when the room isn't shared. */
export function setShareInst(fn) { shareInst = fn; }
/** The shared clock (ms) — the world clock online, the party clock in a 🎉 party — or null (offline: local timers). */
export function roomClock() {
    const WS = ctx.mp && ctx.mp.worldSky;
    if (WS && WS.on() && ctx.worldClock) return ctx.worldClock.now();
    if (ctx.party && ctx.party.active && ctx.party.synced) return ctx.party.clock();
    return null;
}
const h01 = key => { let h = 2166136261; for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; return (h >>> 0) / 4294967296; };
export const GOLD = ["#FFD700", "#FFE082", "#FFF59D", "#FFB300"];
export const CONFETTI = ["#FF4081", "#40C4FF", "#FFD740", "#7C4DFF", "#69F0AE"];
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** A line pool that never repeats the previous pick (the 2D polPickLine). */
export function pool(lines) {
    let last = -1;
    return () => {
        let i = Math.floor(Math.random() * lines.length);
        if (lines.length > 1 && i === last) i = (i + 1) % lines.length;
        last = i;
        return lines[i];
    };
}

// test-only knobs (scripts/tests3d/interiors.js forces random outcomes through these)
export const force = {};
if (ctx.TEST) window.__interiors = { force, get room() { return cur; }, S };

// ── DOM: fade curtain, title chip ────────────────────────────────────────
css("interiors", `
/* ✋ in a room sits where it sits on the street: under the RIGHT thumb (it used the driving column, beside the stick: one thumb had to walk AND press). USE has its own
   corner, so LEAVE never slides into the place where USE was a moment ago. Shows and shoots keep their own keys at the bottom: there the column stands higher. */
body.lulu-interior.touch:not(.arcade-play) #touchExtra { left: auto; right: max(18px, env(safe-area-inset-right)); bottom: calc(max(22px, env(safe-area-inset-bottom)) + 108px); flex-direction: column-reverse; align-items: flex-end; }
body.lulu-interior.touch:not(.arcade-play) #tx_intTalk { position: absolute; right: 0; bottom: -108px; width: 96px; height: 96px; font-size: 40px; background: rgba(255, 193, 7, 0.92); color: #2b1b2e; }
@media (max-aspect-ratio: 1/1) { body.lulu-interior.touch.bw-seat #touchExtra, body.lulu-interior.touch.bw-play #touchExtra, body.lulu-interior.touch.dentshoot #touchExtra { bottom: calc(max(24px, env(safe-area-inset-bottom)) + 258px); } }
@media (min-aspect-ratio: 1/1) { body.lulu-interior.touch:not(.arcade-play) #touchExtra { right: calc(max(18px, env(safe-area-inset-right)) + 108px); bottom: max(22px, env(safe-area-inset-bottom)); flex-direction: row-reverse; align-items: flex-end; } body.lulu-interior.touch:not(.arcade-play) #tx_intTalk { right: -108px; bottom: 0; }
    body.lulu-interior.bw-play #tx_intUp, body.lulu-interior.dentshoot #tx_intUp { position: fixed; left: calc(max(12px, env(safe-area-inset-left)) + 2px); right: auto; top: 96px; bottom: auto; } }
/* a seat in a dark hall: the way out of it is a big light button, not a dark one on the dark (a player couldn't find it) */
body.lulu-interior.touch.bw-seat #touchExtra #tx_intUp { background: #FFD54F; color: #2B1B2E; border: 3px solid #2B1B2E; box-shadow: 0 3px 0 #2B1B2E; width: auto; min-width: 84px; height: 62px; }
body.lulu-interior.touch.bw-seat #touchExtra #tx_intUp small { color: #2B1B2E; font-size: 13px; }
body.lulu-interior.touch.bw-seat #touchExtra #tx_intUp.here { animation: intUpHere .4s infinite alternate; } @keyframes intUpHere { to { transform: scale(1.18); } }
#intFade { position: fixed; inset: 0; background: #0d0710; opacity: 0; pointer-events: none; display: flex; align-items: center;
  justify-content: center; color: #fff; font: 700 30px var(--font); letter-spacing: .04em; }
#intFade.on { pointer-events: auto; }
body.lulu-interior #hud .hud-top > :not(#tripLabel), body.lulu-interior #tripLabel:not(.room), body.lulu-interior #hud .hud-br, body.lulu-interior #hud .pill.score { display: none !important; }
body.lulu-interior #touch .pedals { display: none !important; }
body.lulu-interior #stickZone span { visibility: hidden; }
.int-chip { display: flex; flex-direction: column; align-items: center; gap: 6px; pointer-events: none; }
/* (the chip lives in the RIGHT slot under the 📱 — see the HUD chip below — right-aligned and a little smaller; ci/lookpass3) */
.hud-slot.right .int-chip { align-items: flex-end; transform: scale(.85); transform-origin: top right; }
.hud-slot.right .int-chip .int-meter { max-width: min(250px, 44vw); }
/* (the room's name is the sign family's door plaque at the top — hud.js › roomSign; this keeps its words for screen readers
   + tests, out of sight: ONE title per room) */
.int-title { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.int-hint { background: rgba(255,248,238,.9); color: var(--ink); border-radius: 999px; padding: 4px 14px; font-weight: 600; font-size: 13px;
  white-space: nowrap; transition: opacity .6s; }
.int-hint.gone { opacity: 0; }
.int-meter { background: rgba(43,27,46,.82); color: #fff; border-radius: 16px; padding: 6px 14px; font-weight: 700; font-size: 15px; text-align: center; }
.int-meter .bar { margin-top: 5px; height: 7px; width: 150px; max-width: 100%; border-radius: 99px; background: rgba(255,255,255,.2); overflow: hidden; }
.int-meter .bar i { display: block; height: 100%; background: linear-gradient(90deg, #FFD740, #FF4081); }
.int-beat { width: 64px; height: 64px; border-radius: 50%; border: 5px solid #FFD740; display: flex; align-items: center; justify-content: center;
  font-size: 26px; font-weight: 700; color: #fff; background: rgba(43,27,46,.6); }
.int-caption { background: rgba(43,27,46,.88); color: #FFE082; border-radius: 18px; padding: 10px 20px; font-weight: 700; font-size: 18px;
  max-width: min(640px, 88vw); text-align: center; white-space: normal; }
@media (max-width: 560px) { .int-hint { font-size: 11px; } .int-caption { font-size: 15px; } }
body.tv .int-hint { font-size: 20px; padding: 6px 20px; }
body.tv .int-meter { font-size: 24px; } body.tv .int-caption { font-size: 28px; } body.tv .int-beat { width: 96px; height: 96px; font-size: 40px; }
`);
const fade = document.createElement("div");
fade.id = "intFade";
document.body.insertBefore(fade, document.getElementById("screen"));   // under menus + dialogue, over the HUD
function setFade(v, text) {
    fade.style.transition = "none";
    fade.style.opacity = String(v);
    fade.classList.toggle("on", v > 0.5);
    if (text !== undefined) fade.textContent = text;
}
function fadeAway() { fade.style.transition = "opacity .35s"; fade.style.opacity = "0"; fade.classList.remove("on"); }

// ── touch buttons (shown only inside) ────────────────────────────────────
// (a mini-game that waits for ✋ — `tap: true` on its mode: darts, the dance floor — keeps the ✋ up while it runs: `near` is
//  null during a mode, so on a phone there was NOTHING to press and the game could not be played; the owner, 2026-12-21)
// (a hushed ✋, the door she just came in by, shows none: USE stood there lit without a word, and pressed it threw her out again)
addTouchButton({ id: "intTalk", emoji: "✋", label: "USE", action: "interact", visible: () => !!(cur && cur.ready && ((cur.near && !cur.busy && !(cur.near.hush && cur.near.hush(cur))) || (cur.mode && (cur.mode.tap || cur.modeWord && !ctx.dialogOpen)))) });      // (a small game that shows "✋ Fasten the red one" has a ✋ to press: only those with `tap` had one, the others could not be played by touch)
addTouchButton({ id: "intLeave", emoji: "🚪", label: "LEAVE", action: "back", visible: () => canLeave(cur) });
// (B always answered while a ✋ ran on by itself — a shift at a window, a class, a seminar — but the button went the moment the room was busy: a finger was
//  held there till the end. It comes back once nobody is talking to her for a second; not for the blink between two lines)
let heldT = 0;
function canLeave(r) {
    if (!r || !r.ready || r.leaving || r.asking || (r.def.locked && r.def.locked(r))) { heldT = 0; return false; }
    if (r.mode) { heldT = 0; return false; }      // (in the middle of something: its own button is the way out — GET UP, WALK OFF, Press it on; LEAVE stood there and did nothing)
    if (!r.busy) { heldT = 0; return true; }
    if (ctx.dialogOpen) { heldT = 0; return false; }
    const n = performance.now(); if (!heldT) heldT = n;
    return n - heldT > 1000;
}
// (a mode she SITS in — a show, a film, the comedy club: `up: true` — is left with "back", and a finger had no "back" at all: she sat there till the end)
// `up`: true = GET UP, or the words for the button ("WALK OFF"). EVERY mode that reads P.back says it (test `waysout` reads the source).
const upBtn = addTouchButton({ id: "intUp", emoji: "🚪", label: "GET UP", action: "back", visible: () => {
    const up = !!(cur && cur.ready && cur.mode && !ctx.dialogOpen) && cur.mode.up; if (!up) return false;
    const w = up === true ? "GET UP" : up, l = upBtn && upBtn.querySelector("small"); if (l && l.textContent !== w) l.textContent = w;
    if (upBtn) upBtn.classList.toggle("here", Math.hypot(input.moveX || 0, input.moveY || 0) > 0.5);      // (a thumb that tries to walk away from a seat: this is the way)
    return true;
} });

// ── registry + state ─────────────────────────────────────────────────────
let cur = null;           // the Room Lulu is in
let prevStick2d = false;
export const current = () => cur;
// keep the controls hint in step with whatever the player picks up (pad ↔ keys ↔ touch)
on("device", () => { if (cur) { if (cur.hintShown && ctx.G.hint === cur.hintWas) ctx.G.hint = ""; cur.hintShown = false; } });       // (re-drawn for the new device by update() — or dropped on touch)
// the room's plaque comes back for 2 s when she's back in the room from something else: the pause menu, a minigame (update())
on("pause", ({ paused }) => { if (!paused && signFree(cur)) H.roomSignPing(2); });
// (…never over what somebody is saying)
const signFree = r => !!r && r.ready && ctx.state === "interior" && !(r.bubbles && r.bubbles.list.length) && !ctx.dialogOpen;

/** Register an interior: ctx.interiors[def.id] = { name, emoji, enter({ exit }), warm(), ready() }. */
export function defineInterior(def) {
    ctx.interiors[def.id] = {
        name: def.name, emoji: def.emoji,
        enter(opts = {}) { if (def.needs && !def.needs(opts)) { console.info("[interiors] " + def.id + ": nobody told it where she is"); return false; } return enterInterior(def, opts); },          // (def.needs(opts): a room that is a moment of a trip — a platform, a train — can't be stepped into out of nowhere)
        /** Fetch its models ahead of time (she's walking up to the door): the step inside is then a SOFT CUT — the
         *  street melts into the room — instead of a black screen. Safe to call again and again. → a promise */
        warm() {
            const hair = shared.get().luluHairStyle || "";
            if (def.stageLights) kitMore(def.id, def.stageLights);      // (its shaders are its own)
            if (def._warm && def._warmHair === hair) return def._warm;
            def._warmHair = hair; def._warmed = null;
            const hairP = hair ? ensureModels(["luluPerson_" + hair]).catch(() => { /* not a registered style */ }) : Promise.resolve();
            const p = def._warm = Promise.all([ensureModels([def.model, "interiorsProps", "luluPerson", ...(def.models || [])]), hairP])
                .then(() => { if (def._warm === p) def._warmed = hair; })
                .catch(() => { if (def._warm === p) def._warm = null; });
            return p;
        },
        /** Is everything it needs loaded right now (warm() finished for the hair she has today)? */
        ready() { return def._warmed === (shared.get().luluHairStyle || "") && roomKeys(def).all.every(k => !!models[k]); },
    };
    return def;
}
/** The models a room needs; Lulu's own hair style when that model is loaded. */
function roomKeys(def) {
    const s2 = shared.get(), hk = s2.luluHairStyle ? "luluPerson_" + s2.luluHairStyle : null;
    const luluKey = hk && models[hk] ? hk : "luluPerson";
    return { s2, luluKey, all: [def.model, "interiorsProps", luluKey, ...(def.models || [])] };
}

/** 🚪 THE ENTRY (ci/lookpass5-door): from the street, the room's first picture is the SETTLED one — her a step inside
 *  (up to `in` m past the doorway — the first spot where the lens rests ≤ `down` behind her instead of standing in the
 *  door's wall and climbing over her head), facing into the room, the camera already eased to where it rests (`settle` s of its own easing run before
 *  the first frame). For `hold` s the stick held from the street keeps meaning "in". ?entryshot=0 = before. */
const ENTRY = { in: 4.0, settle: 0.8, hold: 1.5, down: 33 * Math.PI / 180, cover: 0.12, near: 1.2,
    on: new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("entryshot") !== "0" };
const PUSH_IN = { x: 0.5, y: 0.45 };      // (where the held picture eases to: the doorway she's walking into)
function enterInterior(def, opts) {
    if (cur) { console.warn("[interiors] already inside", cur.def.id); return false; }
    cur = new Room(def, opts || {});
    const room = cur;
    // ci/doors stage 2: she WALKED into the doorway (features/foot walkIn) and the room is built-ready → no fade at all:
    // the swap happens on this frame, the free camera carried over (same pitch; behind her, as she faces in)
    if (ctx.foot && ctx.foot.walkingIn && ctx.interiors[def.id].ready()) {
        room.walked = true; room.entryShot = true;
        // (🚪 ci/lookpass5-door: the street's last frame melts into the room — the swap on one frame was a hard cut)
        let ok = room.behind(PUSH_IN);
        if (ok) return true;
        if (!ctx.skipping) dissolve(() => { setState("interior", { id: def.id, from: room.opts.from || "" }); ok = room.loadNow(); });
        else { setState("interior", { id: def.id, from: room.opts.from || "" }); ok = room.loadNow(); }
        if (ok || room.disposed) return true;
        room.load();
        return true;
    }
    // Everything's loaded (the door warmed it): a SOFT CUT — the frame of the street melts into the room, no black.
    if (!ctx.skipping && ctx.interiors[def.id].ready()) {
        room.entryShot = true;
        let ok = room.behind(PUSH_IN);
        if (ok) return true;
        dissolve(() => { setState("interior", { id: def.id, from: room.opts.from || "" }); ok = room.loadNow(); });
        if (ok || room.disposed) return true;
        room.load();          // (couldn't build in place: the loading path, behind its fade)
        return true;
    }
    // (…and one that still had to load: the same first picture behind its fade. Without this a phone's first visit began with the lens
    //  in the door's wall, looking down on her head — ci/polish-away)
    room.entryShot = true;
    setState("interior", { id: def.id, from: room.opts.from || "" });
    cur.load();
    return true;
}

registerState("interior", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() {
        document.body.classList.add("lulu-interior");
        if (!ctx.skipping) ui("doorIn");
        prevStick2d = !!input.stick2d;
        input.stick2d = true;
        H.padHint("");
    },
    exit() {
        document.body.classList.remove("lulu-interior"); fingerPlay(false);
        if (!ctx.skipping) ui("doorOut");
        input.stick2d = prevStick2d;
        H.prompt("");
        if (cur) { const r = cur; cur = null; r.dispose(); fadeAway(); }
    },
    update(dt, P) { if (cur) cur.update(dt, P); },
});

// 🎞️ (ci/alive) a room's person gets idle clips for its job (core/idles.js ROLES) from its id / model / pose
const ROLE_RX = [
    [/asleep|sleep|snor/i, "sleep"],
    [/dealer|croupier|stick/i, "dealer"],
    [/\bbar\b|cage|cashier|host|change|clerk|teller|bartend|barista|cashier|recept|keeper|counter|desk|baker|pizza|server|waiter|realtor|sheldon|vendor|icecream|nurse|secretar|agent|checkin/i, "clerk"],
    [/cop|guard|bounc|officer|secur|lifeguard|bailiff|segal|bruno/i, "guard"],
    [/wait|line|queue|patient|hypo|travel|passeng/i, "wait"],
    [/bochur|chavrus|student|learn/i, "study"],
    [/kid|child|baby/i, "fan"],
];
const CALM_ROOMS = /^(shul|yeshiva)/i;
function roleFor(id, key, pose, name) {
    if (pose && pose.sleep) return "sleep";
    const s = String(id) + " " + String(key) + " " + String(name || "");
    if (pose && pose.sit) return /asleep|sleep|snor/i.test(String(id)) ? "sleep" : /desk|recept|secretar|clerk|teller|cashier/i.test(String(id)) ? "clerk" : "seat";
    for (const [rx, r] of ROLE_RX) if (rx.test(s)) return r;
    return null;
}

/** The name on a room's door plaque: its proper name ("The Thirsty Scholar"), else its title in title case — "🍕 PIZZA SHMIZZA"
 *  → "Pizza Shmizza" (small words lower, short capitals like TKA kept). */
const SMALL = new Set(["the", "of", "and", "a", "an", "at", "on", "in", "to", "for", "by"]);
export function plaqueName(def) {
    const n = String(def.name || "").trim();
    if (/^[A-Z0-9]/.test(n)) return n;
    const t = String(def.title || n).replace(/[\p{Extended_Pictographic}\u{FE0F}]/gu, "").split(/\s+[—–-]\s+/)[0].trim();
    return t.split(/\s+/).map((w, i) => { const l = w.toLowerCase();
        if (i > 0 && SMALL.has(l)) return l;
        if (w.length <= 3 && w === w.toUpperCase() && !SMALL.has(l)) return w;
        return l.replace(/(^|[-'’])([a-z])/g, (m, p, c) => p + c.toUpperCase()).replace(/[’']S\b/g, "'s"); }).join(" ");
}

// ── the Room ─────────────────────────────────────────────────────────────
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
/**
 * 🎥 THE SAME CAMERA INSIDE AS OUTSIDE (ci/doors stage 1; the owner: "make all buildings walkable like in the same pov
 * as it is now on foot rather then the above pov"). Every room is seen and steered exactly as on foot outdoors: the free
 * third-person rig of core/camera.js (`ctx.cam.orbit` on the room's own camera — the same yaw / pitch, look speed,
 * invert, stick directions; up on the stick = away from the camera; run = the boost / a full push). Done ONCE here, so
 * no room def changes:
 *   • the camera never leaves the room: clipped to the room's box (bounds + the wall's thickness) and under its ceiling,
 *     pulled in toward her rather than through a wall (no lift over her head — there's a ceiling);
 *   • anything small enough to be furniture / a partition / a pillar that stands between the camera and her fades out
 *     (a ray from her head to the lens every other frame; the room's big shell meshes are never faded);
 *   • a chat / a look-at (rt.active, rt.focusAt) turns the camera gently over her shoulder toward who she talks to;
 *   • a mini-game (rt.mode) and `def.cam.fixed` keep the old from-above follow (their framing is part of the game).
 */
const ORBIT = { dist: 4.6, look: 1.25, fov: 60, wall: 0.45, ceil: 3.0, fadeR: 2.6, fadeTo: 0.18, up: 0.5, ceilGap: 0.3 };
// (ci/talkcam step 3: the lens a little higher, over her shoulder — ?roomcam=0 = today's)
export const ROOMCAM = { on: new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("roomcam") !== "0" };
// her own see-through when the lens is close: [solid from (m), faded from (m)] per screen shape, and how faded (ci/sweep-phone)
const SELF_FADE = { portrait: [3.0, 1.9], land: [1.6, 1.0], to: 0.12, cover: 0.32 };      // (cover: upright, solid while her box covers ≤ this share — ci/talkcam step 3)
// …and in a chat / at someone's ✋ the camera sits this far (rad) off straight-behind, so she doesn't hide them
const SHOULDER = 0.45;
// the heights over her feet (m) the fading looks from toward the lens: her chest, her head
/** Drawn, or drawn inside the room's one-mesh shell (onedraw.js hides the originals; their walls are still there). */
const there = o => o.visible || o.userData.inShell === true;
const FADE_AT = [0.95, 1.5];
// (🎯 the camera's rays meet a mesh through its tree of boxes — core/raytree.js: the same hits, without sweeping every triangle)
const INST_RAYCAST = THREE.InstancedMesh.prototype.raycast, MESH_RAYCAST = THREE.Mesh.prototype.raycast, NO_RAYCAST = THREE.Object3D.prototype.raycast, byDistance = (a, b) => a.distance - b.distance;
const NLO = new THREE.Vector3();
const RAY = new THREE.Raycaster(), RV = new THREE.Vector3(), RD = new THREE.Vector3(), RD2 = new THREE.Vector3(), RS = new THREE.Sphere(), RV2 = new THREE.Vector3();
const _LC = new THREE.Vector2();      // (🚪 lensCover: a point on the screen)
/** Her see-through (fadeSelf): a depth-only copy of each faded part, and taking one apart. */
const DEPTH_ONLY = new THREE.MeshBasicMaterial({ colorWrite: false });
function dropFade(m, f) {
    for (const c of f.ms) c.dispose();
    if (f.tw) { m.remove(f.tw); f.tw = null; }
    m.userData.selfFade = null;
}
/** Anyone (her, a person in the room) see-through (a < 1) or solid again (their own materials back; `drop`: the room is
 *  going) — a depth-only twin per faded part, so only the nearest surface shows. → is it faded now? */
export function fadeObj(o, a, drop = false) {
    const solid = drop || a > 0.985;
    if (solid && !o.userData.fadedNow) return false;
    o.userData.fadedNow = !solid;
    const meshes = [];
    o.traverse(m => { if (m.isMesh && !m.userData.depthTwin) meshes.push(m); });
    for (const m of meshes) {
        let f = m.userData.selfFade;
        // (her clothes changed under it — the fitting room re-dresses her: start again from what she wears now)
        if (f && m.material !== f.mat) { dropFade(m, f); f = null; }
        if (solid) { if (f) { m.material = f.m0; dropFade(m, f); } continue; }
        if (!f) {
            const m0 = m.material, ms = (Array.isArray(m0) ? m0 : [m0]).map(x => { const c = groundClone(x); c.transparent = true; c.depthWrite = false; return c; });
            f = m.userData.selfFade = { m0, ms, mat: Array.isArray(m0) ? ms : ms[0], tw: null };
            m.material = f.mat;
            // (a depth-only twin drawn after the room's solids: only her NEAREST surface shows through — without it the
            //  see-through head showed her face from behind, a ghost staring back at the camera; ci/sweep-camera)
            if (!m.isSkinnedMesh) {
                const tw = f.tw = new THREE.Mesh(m.geometry, DEPTH_ONLY);
                tw.userData.depthTwin = true; tw.renderOrder = 999; tw.castShadow = tw.receiveShadow = false; tw.name = "selfFadeDepth";
                m.add(tw);
            }
        }
        for (const c of f.ms) c.opacity = a;
        // (nobody left to see: nothing of them stands in the way either — City Hall's window: a customer faded to nothing cut a hole in the
        //  shape of a person in the one behind, who was all eyebrows and arms)
        if (f.tw) f.tw.visible = a > 0.05;
    }
    return !solid;
}
/** A node's true heading (rad, about +y) from its quaternion — rotation.y alone reads 180° as 0 (see build). */
const yawOf = o => { const q = o.quaternion; return Math.atan2(2 * (q.w * q.y + q.x * q.z), 1 - 2 * (q.y * q.y + q.x * q.x)); };
// 🎥 the USE SHOT (ci/roomcam): while she uses a thing (and while she sits) the camera frames HER + THE THING from the open
// side of the room — off her shoulder by one of these (rad, nicest first), at most `want` m back, never under `min` when
// another side has room; the pivot slides this far toward the thing (m). A seat is framed from in front (3/4).
const SHOT = { use: [0.8, 1.15, 0.45, 1.55], sit: [0.55, 0.95, 0.2, 1.35], want: 3.4, min: 2.3, lean: 0.7, k: 3.5, back: 0.9, spin: 3.0 };
// a person this close to the lens (m) — or standing on the line from it to her — fades out, as the furniture does
const PEOPLE_FADE = { lens: 1.15, line: 0.38, to: 0.15, k: 12,
    // (ci/lookpass3: …and anyone nearer the lens than her by `ahead` m whose body covers over `cover` of the picture, or
    //  stands over `tall` of its height on screen (`seen` of it in view) — a
    //  diner at the next table, a customer by the bank's counter drawn huge across a phone — goes for the frame, as the
    //  street hides people right at the lens; never the one she's talking to / facing)
    cover: 0.09, tall: 0.45, seen: 0.035, ahead: 0.6 };
const PV1 = new THREE.Vector3();
/** The share of the picture (0–1) a person's box (0.5 m wide, feet `y0` → head `y1`) covers through `cam`, clipped to the
 *  screen (1 when a corner is behind the lens); coverBox.h = how tall it stands, unclipped (share of the picture's height). */
export function coverBox(cam, x, y0, y1, z) {
    coverBox.h = 1;
    let x0 = 1, x1 = -1, ya = 1, yb = -1;
    for (const dx of [-0.25, 0.25]) for (const dz of [-0.25, 0.25]) for (const y of [y0, y1]) {
        PV1.set(x + dx, y, z + dz).project(cam);
        if (PV1.z > 1) return 1;
        x0 = Math.min(x0, PV1.x); x1 = Math.max(x1, PV1.x); ya = Math.min(ya, PV1.y); yb = Math.max(yb, PV1.y);
    }
    const cl = a => Math.max(-1, Math.min(1, a));
    coverBox.h = (yb - ya) / 2;
    return Math.max(0, cl(x1) - cl(x0)) * Math.max(0, cl(yb) - cl(ya)) / 4;
}
// 🎥 FACING A WALL (ci/lookpass3): she walked up to a wall and stopped there, and half the picture was the blank wall right
// behind her head. Once she's STOPPED (speed < `still`) facing a wall within `on` m (the room's bounds or its shell — never
// furniture), the camera eases (k: slow, no snap) `turn` rad round toward the side of her with more room, so the wall is
// seen at a slant and the room beside it opens up. The side is picked ONCE and held while she stays near that spot (≤ `stay`
// m from where it started, ≤ `off` m from the wall) — no hunting, no swinging back and forth as she walks along it; walking
// along a wall never starts it (she doesn't face it). Never by a door (the way out stays straight ahead), never while the
// player is looking round (the rig only takes an auto yaw while the look is idle). ?wallease=0 = before (pictures).
export const WALLEASE = { on: new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("wallease") !== "0",
    on_: 1.0, off: 1.5, stay: 1.6, still: 0.6, turn: 0.62, k: 1.1, door: 1.8, after: 90 };
const WV = new THREE.Vector3(), WD = new THREE.Vector3();
// the camera clip also looks from her chest (this far under the rig's pivot) to the lens
const CHEST_DROP = 0.4, CHEST_NEAR = 1.0, NO_OPEN = {};
// 🎥 ROOM TO STAND BACK (ci/camfix): in a small room the walls behind her pulled the lens in to ~1–2 m — her back filled the
// phone and the near-lens fade turned her into a big see-through ghost (Ima's house, the first room every player sees). While
// the player leaves the look alone, the camera eases round to the nearest direction with room to stand back (`want` m from
// her, by screen shape — her height ≈ ¼–⅓ of the picture), the way a camera operator steps into the open side of a set.
// def.cam.roomy: false turns it off for a room; ?roomy=0 too (before / after pictures).
/** A door-sized thing (its bounding sphere ≤ 1.5 m): faded in the clear zone even though it's floor-to-ceiling tall. */
function narrow(o) {
    if (o.userData.narrow == null) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); RS.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); o.userData.narrow = RS.radius <= 1.5; }
    return o.userData.narrow;
}
// (the SWING is off — steps [] — since 2026-12-05: turning the camera while she's lined up at a door turned "up" on the stick
//  with it, so walking out of the precinct / the bank missed the door, and the precinct's first frame showed nobody. The
//  rise + widen below still keep her from ever being a ghost. To bring a swing back: only after ~1.5 s standing still, never
//  while steered, and re-run doors + artpass + roomcam — see 3d/docs/next/ci-camfix.md › (A).)
export const ROOMY = { want: { port: 4.2, land: 3.6 }, every: 6, steps: [], k: 2.2,
    // never a ghost: a lens the walls hold closer than `far` rises (≤ `rise` m, under the ceiling) and looks down instead of
    // fading her — the fade is for furniture and walls, never the player (the coordinator: every room, upright first)
    rise: 1.4, riseK: 0.75, wide: 18, port: 0.76,
    // PINNED (`steps` stay empty: turning while she steers moved the door from under the stick, ci/camfix): she walked at the lens until
    // it stood at the wall with her head in it, nothing but hair in the picture. Standing still there (≤ `hd` m on the floor between
    // them), nobody steering, not `door` m from the way out: round her to the nearest side with room.
    pin: { hd: 0.9, door: 1.3, steps: [0.6, -0.6, 1.2, -1.2, 1.8, -1.8, 2.4, -2.4, Math.PI] },
    on: new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("roomy") !== "0" };
// 🎥 NEAR THE LENS (ci/polish4): the street thins a tree's crown that stands right at the lens, on the line to her or not
// (core/seethrough.js › SEE_NEAR); a room did nothing for a piece of furniture off that line — swung round at her shelf the
// lens stood by the door, the open door + the wardrobe's corner filled a third of a sideways phone. Every `every` fade ticks a
// coarse grid of rays (cols × rows) goes out through the picture; a furniture-sized PIECE (its whole group: a wardrobe's
// doors + what hangs inside go with it; bounding radius ≤ `r` m) that is the first thing a `share` of them meet, nearer the
// lens than `far` m AND `ahead` m nearer than her, goes — eased, like the faded pieces on the line. Never Lulu, never the
// people (they aren't the room's meshes), never a piece within `keep` m of her or of whoever she's facing (the shelf she
// stands at, the counter between them), never the room's shell. ?nearfade=0 = before (pictures).
// (ci/lookpass3: …and a piece that fills over `big` of the picture goes too when it's merely nearer the lens than her by
//  `ahead2` m — the pizza shop's chair + table across the bottom of an upright phone, a stranger's TV + hat stand at a
//  house's door: big, dark, and not quite "at the lens")
const PIECE = new WeakMap();
export const NEARFADE = { cols: 9, rows: 7, every: 3, share: 0.04, stay: 0.025, far: 2.6, ahead: 0.7, r: 1.6, keep: 0.4, big: 0.05, ahead2: 0.25, far2: 3.6, close: 1.2,
    on: new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("nearfade") !== "0" };
const NB = new THREE.Box3(), NV = new THREE.Vector2(), NP = new THREE.Vector3();
const RIDERS = new WeakMap();      // a faded piece → what stands on it (ridersOf)
const NEAR_GONE = 0.6;     // (a faded piece in the nearer 60 % of the way from the lens to her goes fully clear — ci/camfix2)
const LIFT_MARGIN = 0.05, LIFT_IN = 0.3;     // (liftClear: a shell piece this close BEHIND the lens doesn't count — only one between her and it)     // (…and pulls in only for an edge this close to the lens)

export class Room {
    constructor(def, opts) {
        this.def = def;
        this.opts = opts;
        this.hint0 = (ctx.G && ctx.G.hint) || "";      // (what the bottom line said when she came in)
        this.ready = false;
        this.disposed = false;
        this.t = 0;
        this.busy = false;
        this.lock = false;
        this.leaving = false;
        this.near = null;
        this.active = null;
        this.mode = null;
        this.people = [];
        this.byId = {};
        this.hots = [];
        this.timers = [];
        this.lightsList = [];
        this.vel = new THREE.Vector3();
        this.look = { x: 0, y: 0 };
        this.camLook = new THREE.Vector3();
        this.yaw = (def.cam && def.cam.yaw) || 0;
        this.luluPose = null;
        this.used = RUN_USED[def.id] || (RUN_USED[def.id] = {});   // one-off reward flags (the 2D barUsed / rewarded): once per interior per run
        const today = dailyUsed()[def.id];                          // (+ the coin ones already taken today: the labels / "again" lines agree)
        if (today) for (const k of Object.keys(today)) this.used[k] = true;
        this.data = {};          // scratch for the interior def
    }

    /** Everything is already loaded: build now — no fade (the caller's soft cut covers the frame). → built? */
    loadNow() {
        const k = roomKeys(this.def);
        if (!k.all.every(x => !!models[x])) return false;
        try { runSteps(this.steps(k.luluKey, k.s2), this.log = {}, Infinity, () => this.disposed); }
        catch (e) { console.error("[interiors] build", e); return false; }
        this.opened(true);
        return true;
    }
    /** She's in. soft: by a soft cut (…and she leaves the same way), else out of the black. */
    opened(soft) {
        if (soft) { this.soft = true; setFade(0, ""); }
        this.ready = true;
        this.fadeIn = soft ? 1 : 0;
        S.visits[this.def.id] = (S.visits[this.def.id] || 0) + 1;
        saveSoon();
        emit("stat", { id: "interiorVisits", n: 1 });
        emit("interior:enter", { id: this.def.id });
    }
    /** 🚪 Everything is loaded: hold the street's picture and make the room under it, a few ms a frame (slices.js). → false: not
     *  now (a skip, no picture to hold, the tests' fast clock): the caller builds it in this frame. */
    behind(push) {
        const k = roomKeys(this.def);
        if (!slicing() || !k.all.every(x => !!models[x])) return false;
        const cut = freeze({ push });
        if (!cut) return false;
        this.cut = cut;
        this.begin(k.luluKey, k.s2, true);
        setState("interior", { id: this.def.id, from: this.opts.from || "" });
        return true;
    }
    begin(luluKey, s2, soft) {
        this.log = {}; this.jobSoft = soft;
        this.job = this.steps(luluKey, s2, true);
        ctx.view = this.holding = holdView(null);
    }
    /** One frame's share of it. */
    advance() {
        let done = false;
        try { done = runSteps(this.job, this.log, undefined, () => this.disposed); }
        catch (e) { console.error("[interiors] build", e); this.job = null; this.finishLeave(); return; }
        if (this.disposed) return;
        if (!done) return;
        this.job = this.holding = null;
        this.set.show();
        this.opened(this.jobSoft);
        if (this.disposed) return;
        melt(this.cut); this.cut = 0;
    }
    async load() {
        setFade(1, `${this.def.emoji}`);
        const s2 = shared.get();
        let luluKey = "luluPerson";
        if (s2.luluHairStyle) {
            try { await ensureModels(["luluPerson_" + s2.luluHairStyle]); luluKey = "luluPerson_" + s2.luluHairStyle; } catch (e) { /* not a registered style */ }
        }
        try {
            await ensureModels([this.def.model, "interiorsProps", luluKey, ...(this.def.models || [])]);
        } catch (e) {
            console.error("[interiors] models", e);
            if (this.disposed) return;
            H.toast("🚪 The door's stuck!", "red");
            this.leaving = true; this.leaveT = 1; this.finishLeave();
            return;
        }
        if (this.disposed) return;
        if (slicing()) { this.begin(luluKey, s2, false); return; }
        try { runSteps(this.steps(luluKey, s2), this.log = {}, Infinity, () => this.disposed); }
        catch (e) {
            console.error("[interiors] build", e);
            this.finishLeave();
            return;
        }
        this.opened(false);
    }

    /** The room, made: a generator — every yield is a place where the frame may end (its value: the name of the step just done,
     *  timed in this.log). slow: a few ms a frame behind a held picture, the graphics card's share included; else all of it at once. */
    *steps(luluKey, s2, slow = false) {
        const def = this.def;
        const set = this.set = makeSet({ light: def.light || "indoor", sky: def.sky, fog: def.fog, room: !def.outdoor });
        if (def.fov) { set.camera.fov = def.fov; set.camera.updateProjectionMatrix(); }
        const root = this.root = models[def.model].clone(true);
        set.add(root);
        if (slow) { set.scene.userData.warm = false; ctx.view = this.holding = holdView(set); }      // (its shaders once all its lamps are up, not before)
        else set.show();
        if (def.outdoor && ctx.atmos && ctx.atmos.dress) ctx.atmos.dress(set);    // the beach at night is the beach at night
        root.updateMatrixWorld(true);
        yield "model";
        this.spots = {}; this.cols = []; this.fxs = {}; this.lightSpots = {};
        root.traverse(o => {
            const n = o.name || "";
            if (!/^(Spot|Col|Light|Fx)_/.test(n)) return;
            o.getWorldPosition(V);
            // (sets built in one Blender session get ".001"-style duplicate suffixes → "Spot_door001")
            const key = n.slice(n.indexOf("_") + 1).replace(/\.?\d{3}$/, "");
            // (her own spots read their TRUE heading: a clone copies the quaternion and the Euler read back from it only spans
            //  ±90° — a spot turned 180° came back as 0, so in the pizza shop, the clothes shop and the roadside rooms she
            //  walked in facing the door, the camera inside looking out at the street, and "up" walked her straight back out;
            //  ci/sweep-camera. Other spots keep their old reading: the sets' people were placed against it.)
            if (n.startsWith("Spot_")) this.spots[key] = { x: V.x, y: V.y, z: V.z, ry: key === "lulu" || key === "door" ? yawOf(o) : o.rotation.y };
            else if (n.startsWith("Fx_")) this.fxs[key] = { x: V.x, y: V.y, z: V.z, ry: o.rotation.y, node: o };
            else if (n.startsWith("Light_")) this.lightSpots[key] = V.clone();
            else this.cols.push({ id: key, x0: V.x - o.scale.x, x1: V.x + o.scale.x, z0: V.z - o.scale.z, z1: V.z + o.scale.z, on: true });
        });
        this.particles = new Particles(set);
        this.bubbles = new Bubbles(set);
        this.bubbles.heads = () => { const o = this.people ? this.people.map(q => q.p && q.p.obj) : []; if (this.lulu) o.push(this.lulu.obj); return o; };    // (ci/artpass: bubbles keep off other heads)
        this.bounds = def.bounds || { x0: -7, x1: 7, z0: -4.5, z1: 4.5 };

        // Lulu
        this.lulu = spawnPerson(luluKey, { colors: s2.luluHair ? { Hair: s2.luluHair } : null });
        const sp = this.spots.lulu || this.spots.door || { x: 0, z: 0, ry: 0 };
        this.lulu.obj.position.set(sp.x, this.groundAt(sp.x, sp.z), sp.z);
        this.lulu.obj.rotation.y = sp.ry;
        set.add(this.lulu.obj);

        yield "her";

        // HUD chip
        // (ci/lookpass3: the chip — "A GUEST of the Levys", the sneak meter — docks top-RIGHT under the 📱, in every shape: at
        //  top-centre it sat on the room and on her head, and a phone turned after she walked in kept it there; the left
        //  column is the hearts / coins / the day's streak + the room's USE / LEAVE buttons sideways)
        const slot = H.hudSlot("right");
        this.chip = document.createElement("div");
        this.chip.className = "int-chip";
        this.chip.innerHTML = `<div class="int-title">${def.title || def.name || ""}</div><div class="int-extra"></div>`;
        // the controls: at the bottom like every other screen, the FIRST visit of this room only, never on touch (update())
        const seen = store("interiors", { seen: {} }).seen, rid = def.id || def.name || def.title;
        this.hintFirst = !seen[rid]; seen[rid] = 1; saveSoon();
        this.hintShown = false;
        slot.appendChild(this.chip);
        this.extraEl = this.chip.querySelector(".int-extra");

        // (the street's flavour banners stay outside — the town's WELCOME, a shop's title — this room's own are next)
        if (H.dropBanners) H.dropBanners(b => b.prio <= 1);
        // 🌍 online (shared everything D): who's in the room and where — the build's dice — is seeded by the room + a 10-minute
        // slot of the world clock, so everyone walking in sees the same people at the same tables. What happens after is each
        // player's own (the dice go back to Math.random once it's built).
        const WS = ctx.mp && ctx.mp.worldSky, seedKey = WS && WS.on() && ctx.worldClock ? `${def.id || def.name || def.title}|${Math.floor(ctx.worldClock.now() / 600000)}` : null;
        this.cardPending = true;      // (lines said while the room builds wait for its title card too — bubble())
        const roll = seedKey ? dice(seedKey) : fn => fn();
        this.seedKey = seedKey;
        if (slow && def.build.steps) { const g = def.build.steps.call(def, this); for (let r; !(r = roll(() => g.next())).done;) yield r.value || "room"; }
        else roll(() => def.build(this));
        yield "room";
        for (const fn of [frontWall, onePieces, oneDraw, () => groundRoom(this, slow)]) { try { fn(this); } catch (e) { console.warn("[interiors] ground", def.id, e); } yield "floor"; }      // 🪑 what stands in it, darkens the floor (ground.js)
        evenLamps(this);               // 💡 every room the same number of lamps → the same shaders (roomkit.js)
        if (slow) yield* askShaders(set);
        // (houses — "home", Ima's — are the houses agent's: homes/sharedVisit.js shares their residents among friends; a def can opt
        //  out with sharedLife: false)
        { const inst = shareInst ? shareInst(def.id) : null, mine = def.id === "home" || def.id === "luluHome" || def.id === "realestateHouse" || def.sharedLife === false;
          this.shareKey = !mine && (seedKey || inst != null) ? `${def.id || def.name}|${inst == null ? "" : inst}` : null; }
        // a door hotspot for every interior
        if (this.spots.door && !this.hots.some(h => h.id === "door")) {
            // (ci/polish4: its PROMPT waits until she has stepped in — outArmed, as walking out does: coming through the door
            //  "Leave the Kollege" stood over the controls hint at the bottom in the very first frame. ✋ still works there)
            this.hot({ id: "door", spot: "door", r: 1.5, label: `🚪 Leave ${def.short || def.name}`, action: rt => rt.leave(), hush: rt => rt.outArmed === false });
        }
        { const m = roomMusic(def); if (m) A.setMusic(m); }          // (which room plays what: js/score.js › ROOM_MUSIC)
        // (what the camera's rays will meet, sorted a piece at a time while the room isn't shown yet: the first ray sorted all of it in one frame, 109 ms in the King Dovid; ci/glowup6)
        if (slow && this.orbitOn()) { NLO.copy(this.lulu.obj.position).y += 1.4; for (const x of this.rayList(NLO, 9)) if (x.isMesh && !x.isInstancedMesh && !x.isSkinnedMesh && !x.isBatchedMesh && x.raycast === MESH_RAYCAST && x.material && x.geometry.attributes.position.count > 200) { rayTree(x.geometry, x.material); yield "rays"; } }
        // (the free camera starts behind her as she comes in through the door, at the pitch it had outside — ci/doors)
        if (this.orbitOn() && ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = this.lulu.obj.rotation.y; ctx.cam.free.release(); }
        // the way out (stage 2): walking back into the door spot, heading out, IS leaving — armed once she's stepped in
        const dsp = this.spots.door;
        if (dsp) {
            const B = this.bounds, cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2, ox = dsp.x - cx, oz = dsp.z - cz;
            // (out = from the middle of the room toward the door, along the wall's axis)
            this.out = Math.abs(ox) / Math.max(1, B.x1 - B.x0) > Math.abs(oz) / Math.max(1, B.z1 - B.z0) ? { x: Math.sign(ox), z: 0 } : { x: 0, z: Math.sign(oz) || 1 };
            this.outArmed = false;
        }
        // 🚪 (ci/lookpass5-door) coming in from the street: see ENTRY
        if (this.entryShot && this.orbitOn() && ctx.cam && ctx.cam.free && ENTRY.on) {
            // (a room that left her on its door spot: she faces in — away from the door; a room that put her somewhere itself —
            //  the shul, in its women's section — keeps the way it stood her. Either way she steps in along it, below)
            const ds = this.spots.door, P0 = this.lulu.obj.position, atDoor = !this.spots.lulu && ds && Math.hypot(P0.x - ds.x, P0.z - ds.z) < 0.6;
            if (this.out && atDoor) this.lulu.obj.rotation.y = Math.atan2(-this.out.x, -this.out.z);
            this.entryOwn = !atDoor;
            const y = this.lulu.obj.rotation.y, L = this.lulu.obj.position, B = this.bounds, fx = Math.sin(y), fz = Math.cos(y);
            // a step inside — far enough that the lens rests at its normal height behind her (a small room's walls pull it in
            // and up): in 0.5 m steps, stopping at furniture (the room's own push-out) and short of the far walls, the first
            // spot where the settled lens looks down ≤ ENTRY.down (else the best one found)
            const P = new THREE.Vector3(), cam = this.set.camera;
            ctx.cam.free.yaw = y;
            this.entry = { t: 0, hold: true, yaw: y };
            let best = null;
            const towardDoor = this.out && (fx * this.out.x + fz * this.out.z) > 0.3;      // (never a step toward the way out)
            for (let d = 0; d <= (towardDoor ? 0 : ENTRY.in) + 1e-6; d += 0.5) {
                if (d > 0) {
                    P.set(L.x + fx * 0.5, L.y, L.z + fz * 0.5);
                    if (P.x < B.x0 + 0.8 || P.x > B.x1 - 0.8 || P.z < B.z0 + 0.8 || P.z > B.z1 - 0.8) break;
                    const bx = P.x, bz = P.z; this.collide(P, 0.32);
                    if (Math.hypot(P.x - bx, P.z - bz) > 0.05) break;
                    L.x = P.x; L.z = P.z; L.y = this.groundAt(L.x, L.z);
                }
                this.updateCamera(0, true);
                for (let i = 0, n = Math.round(ENTRY.settle * 30); i < n; i++) { this.updateCamera(1 / 30, false); if (i % 4 === 3) yield "camera"; }
                const down = Math.atan2(cam.position.y - (L.y + 1.1), Math.hypot(cam.position.x - L.x, cam.position.z - L.z)), cv = this.lensCover(cam);
                const score = down + cv * 2;
                if (!best || score < best.score) best = { score, x: L.x, z: L.z };
                if (down <= ENTRY.down && cv <= ENTRY.cover) break;
            }
            if (best && (Math.abs(best.x - L.x) > 1e-3 || Math.abs(best.z - L.z) > 1e-3)) { L.x = best.x; L.z = best.z; L.y = this.groundAt(L.x, L.z); }
            this.entryYaw = y; this.entryBlock = !!towardDoor;      // (the room stands her facing the door she came in by: see the stick)
        }
        this.updateCamera(0, true);
        // (…and the lens already where it rests: its own easing — the rise / widen in a small room, the fades — run now)
        if (this.entryYaw != null) { for (let i = 0, n = Math.round(ENTRY.settle * 30); i < n; i++) { this.updateCamera(1 / 30, false); if (i % 4 === 3) yield "camera"; } this.entry = { t: 0, hold: true, yaw: this.entryYaw, block: this.entryBlock }; }
        if (slow) {
            yield "camera";
            set.scene.userData.warm = true;
            yield* toCard(set, () => runHooks("prerenderView", 0, set.camera));
            yield "frame";               // (its first picture has a frame of its own)
        }
        // ONE title: the room's name on the sign family's door plaque, top-centre (hud.js › roomSign) — a drawn glyph, no emoji
        const ic = emojiIcon(def.emoji) || emojiIcon(String(def.title || "").trim().split(/\s/)[0]);
        H.roomSign({ name: plaqueName(def), sub: (typeof def.tagline === "function" ? def.tagline() : def.tagline) || null, icon: icon(ic || "door", { size: 22 }) });
        this.cardPending = false;
        this.cardT = 6;               // (ci/roomtitle: for a few seconds the plaque yields to any bubble already up — update())
    }

    hintHtml() {
        const locked = !!(this.def.locked && this.def.locked(this));      // (a locked room has no "leave" to teach)
        if (input.device === "touch") return locked ? `🕹️ walk · ✋ use` : `🕹️ walk · ✋ use · 🚪 leave`;
        return `${glyph("move")} walk · ${glyph("interact")} use${locked ? "" : ` · ${glyph("back")} leave`}`;
    }

    // ── helpers the interior defs use ──
    spot(name) { return this.spots[name] || null; }
    fx(name) { return this.fxs[name] || null; }
    node(name) { return findNodes(this.root, name)[0] || null; }
    add(obj) { this.set.add(obj); (this.built || (this.built = [])).push(obj); return obj; }
    /** What the camera's rays see of the room: its model AND everything its def built in code (rt.add — the houses, the
     *  clothes shop, the lanes… are code-built: before, the lens went through their walls / their front door filled a
     *  phone with one flat colour, and nothing of theirs ever faded). → [Object3D] */
    rayRoots() {
        // (only what's still in the scene: a room that merges its boxes — City Hall's bake() — takes the originals out)
        if (this.built && this.built.some(o => !o.parent)) this.built = this.built.filter(o => o.parent);
        RAY.camera = this.set.camera;
        return this.built && this.built.length ? [this.root, ...this.built] : [this.root];
    }
    /** What a fan of rays from `o` can meet within `reach` m (→ rayHits). A plain mesh counts only if its world bounding
     *  sphere comes that near (every point a ray can hit it at lies in that sphere); a BIG plain mesh (a room's merged shell,
     *  JFK's terminal: 12k triangles) is met through its tree of boxes (core/raytree.js); anything else
     *  (instanced, skinned, points…) as it is. The same objects in the order RAY.intersectObjects(rayRoots, true) visits
     *  them, so rayHits() returns its hits — same objects, same distances — for any ray from `o` with RAY.far ≤ reach,
     *  without walking the whole room and sweeping every triangle of the shell for each ray (JFK's terminal: ~100 ms every
     *  third frame in nearLens; ci/perf-nolag). */
    rayList(o, reach) {
        const out = [];
        const near = (sph, mw) => RS.copy(sph).applyMatrix4(mw).center.distanceTo(o) - RS.radius <= reach + 1e-3;
        const walk = x => {
            if (x.layers.test(RAY.layers) && x.raycast !== NO_RAYCAST) {
                const g = x.geometry;
                if (x.isMesh && x.raycast === MESH_RAYCAST && !x.isInstancedMesh && !x.isSkinnedMesh && !x.isBatchedMesh && g && g.attributes.position) {
                    if (g.boundingSphere === null) g.computeBoundingSphere();
                    if (near(g.boundingSphere, x.matrixWorld)) out.push(x);
                } else out.push(x);
            }
            const ch = x.children;
            for (let i = 0; i < ch.length; i++) walk(ch[i]);
        };
        for (const r of this.rayRoots()) walk(r);
        return out;
    }
    /** RAY's hits on a rayList(), nearest first — what RAY.intersectObjects(rayRoots, true) returns for a ray in its reach
     *  (each through its mesh's tree: core/raytree.js). */
    rayHits(list) {
        const hits = [];
        for (let i = 0; i < list.length; i++) {
            const x = list[i];
            // (a plain mesh whose ball the ray meets: its tree; anything else — skinned, instanced, many materials — as it does itself)
            const T = x.isMesh && x.raycast === MESH_RAYCAST && !x.isInstancedMesh && !x.isSkinnedMesh && !x.isBatchedMesh && x.material ? rayTree(x.geometry, x.material) : null;
            if (!T && x.isInstancedMesh && x.raycast === INST_RAYCAST && x.material && !Array.isArray(x.material)) { instHits(x, RAY, hits); continue; }
            if (!T) { x.raycast(RAY, hits); continue; }
            RS.copy(x.geometry.boundingSphere).applyMatrix4(x.matrixWorld);
            if (RAY.ray.distanceSqToPoint(RS.center) <= RS.radius * RS.radius * 1.0001 + 1e-9) treeHits(x, T, RAY, hits);
        }
        hits.sort(byDistance);
        return hits;
    }
    /** RAY as it is set now, through the whole room: RAY.intersectObjects(rayRoots, true), without the sweep. */
    rayNow() { return this.rayHits(this.rayList(RAY.ray.origin, RAY.far)); }
    /** Tests (ci/perf-nolag): the camera's ray through screen point (x, y) out to `far`, plain (intersectObjects) and the
     *  rayList / rayHits way → { plain, fast }: "uuid:distance" per hit, nearest first — they must be the same. */
    rayDebug(x, y, far) {
        const cam = this.set.camera, k = hs => hs.map(h => h.object.uuid + ":" + h.distance.toFixed(9));
        NV.set(x, y); RAY.setFromCamera(NV, cam); RAY.near = 0.02; RAY.far = far;
        const t0 = performance.now(), plain = k(RAY.intersectObjects(this.rayRoots(), true)), t1 = performance.now();
        const fast = k(this.rayHits(this.rayList(NLO.setFromMatrixPosition(cam.matrixWorld), far)));
        return { plain, fast, plainMs: t1 - t0, fastMs: performance.now() - t1 };
    }
    own(...x) { return this.set.own(...x); }
    groundAt(x, z) { return this.def.ground ? this.def.ground(x, z) : 0; }

    /** A clone of a prop from interiors_props (Prop_<name>). */
    prop(name) {
        const src = findNodes(models.interiorsProps, "Prop_" + name)[0];
        if (!src) return new THREE.Group();
        const c = src.clone(true);
        c.position.set(0, 0, 0);
        return c;
    }
    /** Put a prop in someone's right hand (Arm_R pivot is the shoulder; the hand is 0.44 m down). */
    hold(person, propName, { arm = "Arm_R", y = -0.47, z = 0.04, rx = 0 } = {}) {
        const a = person.limbs[arm];
        const pr = typeof propName === "string" ? this.prop(propName) : propName;
        pr.position.set(0, y, z);
        pr.rotation.x = rx;
        if (a) a.add(pr);
        return pr;
    }

    /** Lulu holds one thing at a time (a seltzer, a cone, a coffee…). null empties her hand. */
    luluHold(name, opts) {
        if (this.inHand) this.inHand.removeFromParent();
        this.inHand = name ? this.hold(this.lulu, name, opts) : null;
        this.inHandName = name || null;
        return this.inHand;
    }

    /** A point light at Light_<name>. optional lights are skipped (kept off-scene) on low quality / consoles. */
    pointLight(name, color, intensity = 6, distance = 9, decay = 1.6, optional = false) {
        const at = this.lightSpots[name];
        const l = new THREE.PointLight(color, intensity, distance, decay);
        if (at) l.position.copy(at);
        const q = save3d.settings.quality, pf = ctx.platform || {};
        const low = ctx.gfx ? ctx.gfx.tier === "low" : q === "low" || (q === "auto" && (pf.console || pf.tv));
        if (optional && low) return l;
        this.set.add(l); lampCame(this);
        this.lightsList.push(l);
        return l;
    }

    /**
     * Add a character at a Spot_. opts: colors, scale, pose {sit, talk…}, y (lift), collide (default true),
     * faceLulu (default true), r (collision radius), post(person, dt, t) for custom limb poses.
     */
    person(id, key, spotName, opts = {}) {
        const s = typeof spotName === "string" ? (this.spots[spotName] || { x: 0, z: 0, ry: 0 }) : spotName;
        const p = spawnPerson(key, { colors: readableSkirt(key, opts.colors || null, opts.name || id) || null, scale: opts.scale || 1, role: opts.role || roleFor(id, key, opts.pose, opts.name) });
        p.obj.position.set(s.x, (opts.y || 0) + (s.y || 0), s.z);
        p.obj.rotation.y = s.ry || 0;
        this.set.add(p.obj);
        if (CALM_ROOMS.test(this.def.id || "")) p.idleCalm = true;      // (ci/idlelife: nothing holy animated as a joke)
        const rec = { id, p, pose: opts.pose || {}, home: { x: s.x, z: s.z, ry: s.ry || 0 }, collide: opts.collide !== false,
            r: opts.r || 0.38, faceLulu: opts.faceLulu !== false, post: opts.post || null, name: opts.name || id, stool: !!opts.stool };
        this.people.push(rec);
        this.byId[id] = rec;
        return rec;
    }

    /** A hotspot: { id, spot | x,z, r, label (string | fn), who (person id), action(rt, h), enabled?() } */
    hot(h) {
        const s = h.spot ? this.spots[h.spot] : null;
        const rec = Object.assign({ r: 1.4 }, h);
        rec.x = h.x != null ? h.x : s ? s.x : 0;
        rec.z = h.z != null ? h.z : s ? s.z : 0;
        this.hots.push(rec);
        return rec;
    }

    /** Repeating ambient timer: fn(rt) every rand(min,max) s. gate=true → only when ctx.enabled("interiors"). */
    every(min, max, fn, { gate = true, first = null, mine = false } = {}) {
        // (mine: true — a moment that's only hers, e.g. a line aimed at her; everything else is the room's, shared online)
        // (its shared identity: WHAT it is — its code + timing — not the order it was made in: a room that makes a timer only on
        //  some screens (a quality tier, a first visit) must not shift every other timer's beat + dice — CI saw exactly that)
        const sig = String(min) + "|" + String(max) + "|" + String(fn).replace(/\s+/g, " ").slice(0, 400), seen = this._sigs || (this._sigs = {});
        seen[sig] = (seen[sig] | 0) + 1;
        const idx = (h01(sig) * 1e9 >>> 0).toString(36) + (seen[sig] > 1 ? "." + seen[sig] : "");
        this.timers.push({ min, max, fn, gate, t: first != null ? first : rand(min, max), idx, mine });
    }

    say(who, text, opts = {}) {
        if (this.disposed) return Promise.resolve(-1);
        if (opts.person) this.talker = opts.person;
        return say(who, String(text).replace(/\s*\n\s*/g, " "), opts).then(r => { this.talker = null; return r; });
    }
    choose(who, text, options, opts = {}) {
        if (this.disposed) return Promise.resolve(-1);
        if (opts.person) this.talker = opts.person;
        return choose(who, String(text).replace(/\s*\n\s*/g, " "), options, opts).then(r => { this.talker = null; return r; });
    }

    /** Coins: run coins + the shared wallet (the 2D footCoinsRun / runCoins / save.totalCoins). */
    coins(n, label, at) {
        addCoins(n, "interior:" + this.def.id);
        H.toast(label || `+${n} 💰`, "gold");
        sfx.coin();
        if (at) this.particles.burst(at, GOLD, 14, 2.2, 0.06);
        emit("stat", { id: "interiorCoins", n });
    }
    /** A one-off COIN reward (the free coffee / seltzer / ice cream…): true the first time today for this room + key,
     *  false after — for the rest of the real day, whatever the run. Sets rt.used[key] too. */
    onceToday(key) {
        if (this.used[key]) return false;
        this.used[key] = true;
        const u = dailyUsed(), m = u[this.def.id] || (u[this.def.id] = {});
        if (m[key]) return false;
        m[key] = true;
        saveSoon();
        return true;
    }
    /** ⭐ stars bank into the wallet, like the 2D footAwardStar(). */
    star(n = 1, label, at) {
        wallet.add(n);
        H.toast(label || `+${n} ⭐`, "gold");
        if (at) this.particles.burst(at, ["#FFD700", "#FFFFFF", "#FFF59D"], 10, 1.8, 0.05);
    }
    /** Spend from the wallet (2D chargeCoins). Returns true if paid. */
    pay(n) {
        // (features/connect: a person here may have said "on the house" — the one waiting offer covers this fee)
        if (n > 0 && ctx.connect && ctx.connect.waive && ctx.connect.waive(this.def.id, n) >= n) { tone(660, 0.1, "triangle", 0.1, 990); return true; }
        const ok = wallet.spend(n);
        if (ok) { H.toast(`−${n} 💰`, "red"); tone(520, 0.08, "triangle", 0.1, 330); }
        return ok;
    }
    burst(at, colors = CONFETTI, n = 14, speed = 2.4, size = 0.06, life, up, gravity) { this.particles.burst(at, colors, n, speed, size, life, up, gravity); }
    /** A speech bubble in the room. The room's entry title card (a banner, top-centre) never shares the screen with
     *  one (ci/roomtitle — the owner's biggest complaint is pop-ups on top of each other): when LULU speaks, the card
     *  steps aside at once (she did something — her line is the moment); anyone else's line waits until the card has
     *  gone (≤ 2.6 s, re-checked every 0.25 s). */
    bubble(text, at, secs, opts, waited = 0, beatOf = SHARE_STATS.ctx) {
        if (this.shareKey && !waited) SHARE_STATS.calls++;
        if ((this.cardPending || H.roomSignUp()) && !this.disposed) {
            const hers = at === this.lulu.obj || (at && at.isObject3D && this.lulu.obj && at.parent === this.lulu.obj);
            if (hers) { H.roomSignHide(); this.cardPending = false; }
            else if (waited < 2.6) { if (this.shareKey) SHARE_STATS.held++; this.timers.push({ once: true, t: 0.25, gate: false, fn: () => { if (!this.disposed) this.bubble(text, at, secs, opts, waited + 0.25, beatOf); } }); return; }
        }
        // (ci/polish-connect: a line held up for her — opts.hold — is never talked over by the same person's small talk)
        const T_ = this.t || 0, up = this.lineUp;
        if (up && up.at === at && up.hold && T_ < up.till && !(opts && opts.hold)) return;
        this.lineUp = { at, till: T_ + (secs || 2), hold: !!(opts && opts.hold) };
        // (her own line: never bigger than its normal size on screen, however close the lens is — ci/roomcam: the jukebox's
        //  "*clink* 1 💰 … 🎵 Mazel Tov, Merge Left" filled half the phone)
        const mine = at === this.lulu.obj || (at && at.isObject3D && this.lulu.obj && at.parent === this.lulu.obj);
        if (this.shareKey && !mine) { const q = this.people.find(q => q.p.obj === at); SHARE_STATS.said.push([q ? q.id : "?", String(text).slice(0, 60), beatOf || ""]); if (SHARE_STATS.said.length > 40) SHARE_STATS.said.shift(); }
        // (said right at her ✋, by somebody: the answer to it — fx.js › aside)
        const answer = !mine && this.usedAt != null && T_ - this.usedAt < 0.4;
        this.bubbles.say(text, at, secs, mine ? Object.assign({ cap: true }, opts) : answer ? Object.assign({ answer: true }, opts) : opts);
    }
    headOf(id) { const r = this.byId[id]; return r ? r.p.obj : null; }

    /** Walk Lulu to a point (cutscene-style). Resolves on arrival (or after maxT). */
    walkTo(x, z, maxT = 3) {
        return new Promise(res => { this.auto = { x, z, t: maxT, res }; });
    }
    /** Run a mode (mini-activity) that owns input until update(dt, P) returns true. */
    runMode(mode) {
        if (mode.tap) this.modeTapOn();
        return new Promise(res => { this.modeWord = ""; this.mode = Object.assign({ done: res }, mode); if (mode.start) mode.start(this); });
    }
    /** When she's taken out of the room in the middle of a mode (the title, an arrest, warped to a friend) its promise never settles, so nothing after
     *  `await runMode` runs. What must not outlive the room (listeners on the window, a sheet) is let go here: fn runs when the room is torn down. */
    onGone(fn) { (this.goneFns || (this.goneFns = [])).push(fn); }
    /** 📱🖱️ A mode with `tap: true` is played with ONE press (throw the dart, hit the beat): a tap / a click ANYWHERE on the
     *  picture — or on the mode's own drawing — is that press, the same as ✋ / ✕ / E. (Not a tap on a real button: those
     *  press what they say.) Bound once a room, taken off in dispose(). */
    modeTapOn() {
        if (this.modeTapOff) return;
        const h = e => {
            if (this.disposed || !this.mode || !this.mode.tap || ctx.dialogOpen) return;
            const t = e.target;
            if (t && t.closest && t.closest("button, a, input, select, textarea")) return;
            this.modeTap = true;
        };
        document.addEventListener("pointerdown", h, true);
        this.modeTapOff = () => document.removeEventListener("pointerdown", h, true);
    }
    wait(secs) { return new Promise(res => this.timers.push({ once: true, t: secs, fn: res, gate: false })); }
    /** 🌍 Is this room's life on the shared clock right now (a public room, online)? */
    get shared() { return !!this.shareKey && roomClock() != null; }
    /** 🌍 The beat number of `key` every `every` s on the shared clock (the same on every screen) — or null (not shared:
     *  the room's own timing). Rooms' tick code: act when it changes. */
    beat(key, every) { const T = this.shareKey ? roomClock() : null; return T == null ? null : Math.floor((T / 1000 + h01(this.shareKey + "#" + key) * every) / every); }
    /** 🌍 A repeating moment in a room's tick code (rooms' "every rand(min, max) s, do X" countdowns): call every frame;
     *  fn() runs when it's due — in a shared room on the world clock's beat (every (min + max) / 2 s) with the room's dice,
     *  the same moment + the same picks on every screen; otherwise its own random countdown, as before. → true if it ran. */
    moment(key, min, max, dt, fn) {
        const st = this._mom || (this._mom = {});
        const b = this.beat(key, Math.max(0.25, (min + max) / 2));
        if (b != null) {
            if (st[key] == null || b < st[key]) { st[key] = b; return false; }
            if (b === st[key]) return false;
            st[key] = b;
            SHARE_STATS.ctx = "m:" + key + ":" + b;
            try { withSeed(`${this.shareKey}|m:${key}|${b}`, fn); } finally { SHARE_STATS.ctx = null; }
            return true;
        }
        const k = "t:" + key;
        st[k] = (st[k] != null ? st[k] : rand(min, max)) - dt;
        if (st[k] > 0) return false;
        st[k] = rand(min, max);
        fn();
        return true;
    }
    /** 🌍 Where someone who walks a fixed route is RIGHT NOW on the shared clock: path = [[x, z], …] walked at `speed` m/s,
     *  `wait` s at each point, back and forth (loop: false) or round (loop: true), offset by a phase from `key` — a pure
     *  function of the world clock, so every screen (and anyone walking in later) sees them at the same spot. → { x, z, h,
     *  moving } (h: the heading they walk along), or null when the room isn't shared (the room's own walk code then). */
    pathAt(key, path, { speed = 1, wait = 1.2, loop = false } = {}, out = {}) {
        const T = this.shareKey ? roomClock() : null;
        if (T == null || !path || path.length < 2) return null;
        const pts = loop ? path.concat([path[0]]) : path.concat(path.slice(0, -1).reverse());
        let total = 0;
        const legs = [];
        for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]); legs.push({ a, b, len, t: len / Math.max(0.1, speed) }); total += wait + len / Math.max(0.1, speed); }
        if (total <= 0) return null;
        let u = ((T / 1000 + h01(this.shareKey + "#path:" + key) * total) % total + total) % total;
        for (const L of legs) {
            if (u < wait) { out.x = L.a[0]; out.z = L.a[1]; out.h = Math.atan2(L.b[0] - L.a[0], L.b[1] - L.a[1]); out.moving = false; return out; }
            u -= wait;
            if (u < L.t) { const f = L.t > 0 ? u / L.t : 1; out.x = L.a[0] + (L.b[0] - L.a[0]) * f; out.z = L.a[1] + (L.b[1] - L.a[1]) * f; out.h = Math.atan2(L.b[0] - L.a[0], L.b[1] - L.a[1]); out.moving = true; return out; }
            u -= L.t;
        }
        const e = pts[pts.length - 1]; out.x = e[0]; out.z = e[1]; out.h = 0; out.moving = false;
        return out;
    }
    /** 🌍 WHILE THE ROOM IS BUILT: fn() on dice of its own, the same on every screen. The build's common dice are not enough for a choice that
     *  matters (who is here, on which chair): three.js draws four numbers for the id of every shape, material and object it makes, and what is
     *  already made (a person's figure, a texture) isn't made again — a second visit's dice stood somewhere else, and so did the people. */
    fixed(key, fn) { return this.seedKey ? withSeed(this.seedKey + "|" + key, fn) : fn(); }
    /** 🌍 fn() with Math.random seeded from this room + key on every screen (synchronous code only) — or plain fn(). */
    seeded(key, fn) { return this.shareKey && roomClock() != null ? withSeed(this.shareKey + "|" + key, fn) : fn(); }

    // ── leaving ──
    async askLeave() {
        if (this.asking || this.leaving || this.disposed) return;
        // (a LOCKED room — features/fedprison's camp until she's released: no way out but the room's own; it says why)
        if (this.def.locked && this.def.locked(this)) { if (this.def.onLocked) { this.busy = true; Promise.resolve().then(() => this.def.onLocked(this)).catch(e => console.error(e)).finally(() => { this.busy = !!this.active; }); } return; }
        this.asking = true;
        this.busy = true;
        let i = 1;
        try { i = await this.choose(this.def.name, "Head back outside?", [`🚪 Leave ${this.def.short || ""}`.trim(), "💬 Stay a bit"], { emoji: this.def.emoji }); }
        finally { this.asking = false; this.busy = !!this.active; }      // (a ✋ still running keeps the room busy)
        if (i === 0) this.leave();
    }
    async leave() {
        if (this.def.locked && this.def.locked(this)) return void this.askLeave();      // (…nor by a ride she sent for on the phone: it says why, and she stays)
        if (this.leaving || this.disposed) return;
        if (this.def.beforeLeave) {
            this.busy = true;
            try { await this.def.beforeLeave(this); } catch (e) { console.error("[interiors] beforeLeave", e); }
            this.busy = false;
            if (this.disposed) return;
        }
        this.leaving = true;
        this.leaveT = 0;
        H.prompt("");
        sfx.click();
    }
    finishLeave() {
        if (this.disposed) return;
        const cb = this.opts.exit;
        if (this.walkOut && this.opts.from === "foot" && ctx.foot && ctx.foot.stepOut) ctx.foot.stepOut();
        const id = this.def.id;
        if (cur === this) cur = null;
        this.dispose();
        if (this.soft || this.walkOut) setFade(0, ""); else { setFade(1); fadeAway(); }
        if (ctx.G) ctx.G.invT = Math.max(ctx.G.invT || 0, 2.0);   // 2D: a 2 s shield back on the street
        emit("interior:exit", { id });
        if (typeof cb === "function") {
            A.setMusic("../walking.mp3");
            try { cb(); } catch (e) { console.error("[interiors] exit callback", e); }
        }
        if (ctx.state === "interior" && !cur) setState("title");      // (…unless the way out led straight into the next room: features/subway)
    }
    dispose() {
        if (this.disposed) return;
        this.disposed = true;
        // (gone before it was finished: thrown out, warped to a friend…)
        if (this.job) { try { this.job.return(); } catch (e) { /* it's this very step that failed, or left */ } this.job = null; }
        if (this.holding) { if (ctx.view === this.holding) ctx.view = null; this.holding = null; }
        if (this.cut) { melt(this.cut); this.cut = 0; }
        if (this.mode && this.mode.stop) { try { this.mode.stop(this); } catch (e) { console.error(e); } }
        if (this.modeTapOff) { this.modeTapOff(); this.modeTapOff = null; }
        for (const fn of this.goneFns || []) { try { fn(); } catch (e) { console.error(e); } }
        if (this.def.dispose) { try { this.def.dispose(this); } catch (e) { console.error(e); } }
        // ("interior:exit" is said when she walks out; this one ALWAYS, also when she's taken out of the middle of it: arrested, home, the title screen. What waited in here, a mode, rt.wait,
        //  rt.walkTo, never comes back then: a "somebody's at it" flag of a module is cleared by this, not by a finally)
        emit("interior:leave", { id: this.def.id });
        if (this.chip) this.chip.remove();
        H.roomSign(null);
        if (this.hintShown) { if (ctx.G.hint === this.hintWas) ctx.G.hint = ""; this.hintShown = false; }
        // (…and the one a seat or a job in here put up: arrested or taken home in the middle of it, "E clap · get up" stayed at the bottom of the street)
        if (ctx.G && ctx.G.hint && ctx.G.hint !== this.hint0) ctx.G.hint = "";
        H.prompt("");
        if (dialogIsOpen()) closeDialog();   // never strand a half-read line on the next screen
        if (H.dropBanners) H.dropBanners(b => b.key === "room");      // (…nor its title banner in the next place)
        if (this.bubbles) this.bubbles.clear();
        this.clearFades();
        this.fadeSelf(1, true);
        try { this.fadePeople(0, true); } catch (e) { /* */ }
        if (this.orbiting && ctx.cam && ctx.cam.free) ctx.cam.free.release();      // (outside, the street's rig starts fresh)
        if (this.set) {
            this.set.scene.traverse(o => { if (o.isInstancedMesh) o.dispose(); });
            this.set.dispose();
        }
        ungroundRoom(this);
        A.duckMusic(0.32);
    }

    // ── per frame ──
    update(dt, P) {
        if (this.job) { this.advance(); return; }
        groundTick(this, dt);
        if (this.disposed) return;
        this.t += dt;
        if (!this.ready) return;
        // (the title card arrived late — behind another banner — while somebody's bubble is up: it steps aside, so the card
        //  never draws over a speech bubble; ci/roomtitle)
        if (this.cardT > 0) {
            this.cardT -= dt;
            if (this.bubbles && this.bubbles.list.length && H.roomSignUp()) { H.roomSignHide(); this.cardT = 0; }
        }
        // features/houseitems: the thing in her hand / her pepper / a rocket, in THIS room (not homes' houses: there the
        // item button is SNEAK) — a context of its own, or "no rockets indoors"
        if (P && (P.item || P.fire) && this.def.id !== "home" && ctx.houseitems && ctx.houseitems.inRoom) {
            try { if (ctx.houseitems.inRoom(this, P)) { P.item = false; P.fire = false; } } catch (e) { console.error("[interiors] houseitems", e); }
        }
        if (this.fadeIn < 1) {
            this.fadeIn = Math.min(1, this.fadeIn + dt / 0.45);
            setFade(1 - this.fadeIn, "");
        }
        // the controls hint (first visit, pad / keys): the bottom line for 8 s — app.js shows ctx.G.hint there
        // (a room that sets its own bottom hint — JFK's hall — keeps it: ours only goes on an empty line)
        const wantHint = this.hintFirst && this.t < 8 && input.device !== "touch" && !this.mode && !document.querySelector("#bwCap.on");      // (nor under what the comedian is saying) (ci/artpass2: not under a table game's strip)
        if (wantHint) { const h = this.hintHtml(); if (this.hintShown ? ctx.G.hint !== h && (!ctx.G.hint || ctx.G.hint === this.hintWas) : !ctx.G.hint) { ctx.G.hint = h; this.hintWas = h; this.hintShown = true; } else if (!this.hintShown) this.hintFirst = false; }
        else if (this.hintShown) { if (ctx.G.hint === this.hintWas) ctx.G.hint = ""; this.hintShown = false; this.hintFirst = this.t < 8 && this.hintFirst; }
        if (this.leaving) {
            // (she WALKED out of the door: the street, this frame — no fade; ci/doors)
            if (this.walkOut) { this.finishLeave(); return; }
            // (she came in by a soft cut: the room melts back into the street the same way)
            if (this.soft && !ctx.skipping) { dissolve(() => this.finishLeave()); return; }
            this.leaveT += dt;
            setFade(Math.min(1, this.leaveT / 0.4));
            if (this.leaveT >= 0.42) this.finishLeave();
            return;
        }
        if (this.mode) {
            let done = false;
            if (this.modeTap && this.mode.tap) P.interact = true;
            this.modeTap = false;
            try { done = this.mode.update(this, dt, P); } catch (e) { console.error("[interiors mode]", e); done = true; }
            if (done) { const m = this.mode; this.mode = null; fingerPlay(false); if (m.stop) m.stop(this); m.done(); if (!this.staged && signFree(this)) H.roomSignPing(2); }
            P = {};
        }
        fingerPlay(!!(this.mode && this.mode.finger));
        this.updateLulu(dt);
        if (P.recentre && this.orbiting) ctx.cam.free.recentre(this.lulu.obj.rotation.y);     // (R3 / V: behind her, as outside)
        this.checkWalkOut();
        // input → hotspot / leave
        const free = !this.busy && !ctx.dialogOpen && !this.mode && !this.lock && !this.auto;
        this.near = free ? this.findNear() : null;
        if (free) {
            if (P.back) this.askLeave();
            else if ((P.interact || P.confirm) && this.near) this.use(this.near);
        } else if (P.back && !ctx.dialogOpen && !this.mode && !this.leaving && !this.asking) this.askLeave();
        // (ci/housefix: LEAVE always answers — dizzy from Bubbe's rolling pin, mid-walk, mid-✋: B still asks; a mode (the
        //  safe's dial) takes B itself and closes, and the next B asks)
        // (a hot with `hush(rt)` true works, but says nothing yet — the door, until she has stepped in)
        // (a mode's own words for ✋: `prompt`, a string or "" — features/dinner: what's on the next fork)
        if (this.mode && this.mode.prompt != null) { const w = this.modeWord = typeof this.mode.prompt === "function" ? this.mode.prompt() : this.mode.prompt; H.prompt(w && !ctx.dialogOpen ? `${glyph("interact")} ${w}` : ""); }
        else H.prompt(this.near && !(this.near.hush && this.near.hush(this)) ? `${glyph("interact")} ${typeof this.near.label === "function" ? this.near.label(this) : this.near.label}` : "");
        // characters
        const L = this.lulu.obj.position;
        // 🎞️ (ci/alive) heads turn: to Lulu when she walks close, to whoever is talking (core/idles.js — Person.glance)
        const tk = this.talker && ctx.dialogOpen && this.talker.p ? this.talker.p.obj.position : null;
        for (const q of this.people) {
            if (q.p.idleOn === false || q.pose.lie) continue;
            const o = q.p.obj.position;
            if (tk && q !== this.talker) {
                if ((o.x - tk.x) ** 2 + (o.z - tk.z) ** 2 < 36) {
                    // (ci/idlelife) a listener nods along now and then
                    if ((!q.p.gaze || q.p.gaze.t <= 0) && !q.p.idleA && !q.p.idleCalm && Math.random() < 0.35) q.p.idleClip("nod");
                    q.p.glance(tk.x, tk.z, 1.2);
                }
            }
            else if ((q.noticeT = (q.noticeT || 0) - dt) <= 0 && (o.x - L.x) ** 2 + (o.z - L.z) ** 2 < 11) { q.p.lookAt(L.x, L.z, 2.4 + Math.random()); q.noticeT = 4 + Math.random() * 3.5; }
        }
        for (const q of this.people) {
            if (q.stunt) continue;          // (💥 features/ruckus moves them: in a brawl)
            const talking = this.talker === q && ctx.dialogOpen;
            // 🌍 another player in this room is talking to / being served by this person (together/rooms.js › rx): turned to
            //    her and talking for a few seconds, on this screen too
            const other = q.rxT > 0 && !talking ? (q.rxT -= dt, true) : false;
            const pose = Object.assign({}, q.pose, talking || other ? { talk: true } : null);
            if (other && q.rxAt && q.rxAt.position && !q.pose.sit && !q.pose.lie) q.p.face(q.rxAt.position.x, q.rxAt.position.z, dt, 5);
            else if (q.faceLulu && !q.pose.sit && !q.pose.lie && (talking || (this.active && this.active.who === q.id))) q.p.face(L.x, L.z, dt, 5);
            q.p.update(dt, pose);
            if (q.stool && pose.sit) for (const k of ["Leg_L", "Leg_R"]) if (q.p.limbs[k]) q.p.limbs[k].rotateX(0.75);   // feet dangle off a bar stool
            if (q.post) q.post(q.p, dt, this.t, this);
        }
        if (this.def.tick) this.def.tick(this, dt);
        if (this.data.usables && ctx.usables) { try { ctx.usables.tick(this, dt, P); } catch (e) { console.error("[interiors] usables", e); } }
        if (ctx.alive && this.data.alive) { try { ctx.alive.tick(this, dt); } catch (e) { console.error("[interiors] alive", e); } }
        // timers (🌍 a shared room's repeating ones on the world clock's beat, with the room's dice — see roomClock)
        const RC = this.shareKey ? roomClock() : null;
        for (let i = this.timers.length - 1; i >= 0; i--) {
            const tm = this.timers[i];
            if (RC != null && !tm.once && !tm.mine && tm.max > 0) {
                const per = Math.max(0.5, (tm.min + tm.max) / 2), ph = tm.ph != null ? tm.ph : (tm.ph = h01(this.shareKey + "#" + tm.idx) * per);
                const n = Math.floor((RC / 1000 + ph) / per);
                if (tm.n == null || n < tm.n) { tm.n = n; continue; }        // (walked in mid-beat: the next beat, with everyone)
                if (n === tm.n) continue;
                tm.n = n;
                if (!tm.gate || ctx.enabled("interiors")) {
                    SHARE_STATS.ctx = tm.idx + ":" + n;       // (lines said in this moment remember which beat made them — tests)
                    try { withSeed(`${this.shareKey}|t${tm.idx}|${n}`, () => tm.fn(this)); }
                    catch (e) { SHARE_STATS.errs++; SHARE_STATS.lastErr = String(e && e.message || e).slice(0, 160); console.error("[interiors timer]", e); }
                    finally { SHARE_STATS.ctx = null; }
                }
                SHARE_STATS.beats++; SHARE_STATS.fired.push(tm.idx + ":" + n); if (SHARE_STATS.fired.length > 80) SHARE_STATS.fired.shift();
                continue;
            }
            tm.t -= dt;
            if (tm.t > 0) continue;
            if (tm.once) { this.timers.splice(i, 1); tm.fn(); continue; }
            tm.t = rand(tm.min, tm.max);
            if (!tm.gate || ctx.enabled("interiors")) { try { tm.fn(this); } catch (e) { console.error("[interiors timer]", e); } }
        }
        this.particles.update(dt);
        // (the camera first: the bubbles size themselves to the camera's view — fitted against last frame's camera, a
        //  bubble by the till came out 110–120 % of a phone's width while the camera swung in for the purchase)
        this.updateCamera(dt, false);
        this.bubbles.update(dt);
        // (ci/artpass: the room's name plaque docks away from the room's signs / boards — the TKA lobby's split-flap board)
        try { const ob = this.bubbles.obstacles(), L = this.lulu && this.lulu.obj; H.roomSignClear(ob.signs, ob.heads.find(h => h.o === L)); } catch (e) { /* no camera yet */ }      // (the plaque + the objective line keep off them)
    }

    /** ci/doors stage 2: walking out through the room's door = leaving (no question, no fade). */
    checkWalkOut() {
        const dsp = this.spots.door;
        if (!dsp || !this.out || this.leaving || this.busy || this.mode || this.lock || this.auto || ctx.dialogOpen || this.def.noWalkOut) return;
        const L = this.lulu.obj.position, d = Math.hypot(L.x - dsp.x, L.z - dsp.z);
        if (!this.outArmed) { if (d > 1.8) this.outArmed = true; return; }
        const v = this.vel.x * this.out.x + this.vel.z * this.out.z;
        if (d < 1.0 && v > 1.2) { this.walkOut = true; this.leave(); }
    }
    use(h) {
        this.busy = true;
        this.active = h; this.usedAt = this.t || 0;
        H.prompt("");
        const L = this.lulu.obj.position;
        const who = h.who && this.byId[h.who];
        const tx = who ? who.p.obj.position.x : h.x, tz = who ? who.p.obj.position.z : h.z;
        this.faceTo = { x: tx, z: tz };
        // (🌍 a shared room: the others in it see that person turn to her and talk — together/rooms.js sends one event)
        if (who && this.shareKey) emit("interiors:served", { rt: this, who: h.who, hot: h.id });
        Promise.resolve().then(() => h.action(this, h)).catch(e => console.error("[interiors action]", e)).finally(() => {
            this.busy = false; this.active = null; this.faceTo = null;
        });
    }

    findNear() {
        const L = this.lulu.obj.position, ry = this.lulu.obj.rotation.y;
        const fx = Math.sin(ry), fz = Math.cos(ry);
        let best = null, bs = 1e9;
        for (const h of this.hots) {
            if (h.enabled && !h.enabled(this)) continue;
            const who = h.who && this.byId[h.who];
            const x = h.track && who ? who.p.obj.position.x : h.x, z = h.track && who ? who.p.obj.position.z : h.z;
            const dx = x - L.x, dz = z - L.z, d = Math.hypot(dx, dz);
            if (d > h.r) continue;
            if (typeof h.label === "function" && h.label(this) == null) continue;          // (no words for it right now = not there: a leak that's dry, a seat after the speeches said "null")
            const facing = d > 0.01 ? (dx * fx + dz * fz) / d : 1;
            // (the one she FACES wins over one just beside her: two ✋ a step apart — a house's leaf blower + its broom —
            //  standing at one and facing it, the prompt was the other; ci/sweep-phone)
            // (…and a PERSON a little over a thing: the mom behind the seltzer bottle on her counter — facing both, the
            //  prompt was the bottle; stepping right up to the bottle still picks the bottle)
            // (h.pull: a thing with one small spot of its own that somebody may stand on all day; a person can be spoken to from any side)
            const score = d - facing * 1.0 - (h.who ? 0.3 : 0) - (h.pull || 0);
            if (score < bs) { bs = score; best = h; }
        }
        return best;
    }

    updateLulu(dt) {
        const o = this.lulu.obj;
        let mx = 0, mz = 0, run = 1;
        const canMove = !this.busy && !ctx.dialogOpen && !this.lock && !this.leaving && !this.mode;
        if (this.auto) {
            const dx = this.auto.x - o.position.x, dz = this.auto.z - o.position.z, d = Math.hypot(dx, dz);
            this.auto.t -= dt;
            if (d < 0.12 || this.auto.t <= 0) { const r = this.auto.res; this.auto = null; r(); }
            else { mx = dx / d; mz = dz / d; run = Math.min(1, d * 2); }
        } else if (canMove) {
            const ix = input.moveX, iy = input.moveY;
            if (this.orbiting) {
                // (as on foot: relative to the free camera — up = away from it; a full push / the boost = a run)
                // (🚪 the entry swing: the stick held through the door keeps meaning "in"; let go and pushed again = the
                //  player's own move — the swing stops where it is and the stick follows the camera, as everywhere)
                const E = this.entry;
                if (E && E.hold && Math.hypot(ix, iy) < 0.2) E.hold = false;
                else if (E && !E.hold && Math.hypot(ix, iy) >= 0.2) this.entry = null;
                const h = this.entry && this.entry.hold ? this.entry.yaw : ctx.cam.free.yaw, fx = Math.sin(h), fz = Math.cos(h);
                mx = fx * -iy - fz * ix; mz = fz * -iy + fx * ix;
                // (a room that stands her facing the door she came in by — the shul's women's section — : the push she carried
                //  in from the street would walk her straight back out; it stops her instead, the next push is hers)
                if (this.entry && this.entry.hold && this.entry.block) mx = mz = 0;
                if (input.boost || (input.device === "touch" && Math.hypot(ix, iy) > 0.9)) run = 1.45;
            } else {
                const c = Math.cos(this.yaw), s = Math.sin(this.yaw);
                mx = c * ix + s * iy;
                mz = -s * ix + c * iy;
            }
            const m = Math.hypot(mx, mz);
            if (m > 1) { mx /= m; mz /= m; }
        }
        const SPEED = this.def.walkSpeed || 3.4;
        const tx = mx * SPEED * run, tz = mz * SPEED * run;
        const k = 1 - Math.exp(-dt * 12);
        this.vel.x += (tx - this.vel.x) * k;
        this.vel.z += (tz - this.vel.z) * k;
        const p = o.position, wasY = p.y;
        p.x += this.vel.x * dt;
        p.z += this.vel.z * dt;
        this.collide(p, 0.32);
        p.y += ((this.seatY != null && this.data.sitting ? this.seatY : this.groundAt(p.x, p.z)) - p.y) * Math.min(1, dt * 12);      // (seatY: up on a bar stool — features/usables)
        const sp = Math.hypot(this.vel.x, this.vel.z);
        if (sp > 0.25) this.turnTo(Math.atan2(this.vel.x, this.vel.z), dt, 10);
        else if (this.faceTo) this.turnTo(Math.atan2(this.faceTo.x - p.x, this.faceTo.z - p.z), dt, 8);
        // (seated, a scene that keeps her LOWER than the floor — a tiny chair, the rug: def.luluPost — says how much: her legs fold to it)
        const drop = this.luluPose && this.luluPose.sit ? Math.max(0, this.groundAt(p.x, p.z) - wasY) : 0;
        this.lulu.update(dt, Object.assign({ walk: sp }, this.luluPose || {}, drop > 0.02 ? { seatDrop: drop } : null));
        if (this.def.luluPost) this.def.luluPost(this, dt);
    }
    turnTo(want, dt, rate) {
        const o = this.lulu.obj;
        let d = want - o.rotation.y;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        o.rotation.y += d * Math.min(1, dt * rate);
    }

    collide(p, r) {
        for (const c of this.cols) {
            if (!c.on) continue;
            const cx = clamp(p.x, c.x0, c.x1), cz = clamp(p.z, c.z0, c.z1);
            const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
            if (d2 >= r * r) continue;
            if (d2 > 1e-8) { const d = Math.sqrt(d2); p.x = cx + dx / d * r; p.z = cz + dz / d * r; }
            else {
                const l = p.x - c.x0, rr = c.x1 - p.x, t = p.z - c.z0, b = c.z1 - p.z, m = Math.min(l, rr, t, b);
                if (m === l) p.x = c.x0 - r; else if (m === rr) p.x = c.x1 + r; else if (m === t) p.z = c.z0 - r; else p.z = c.z1 + r;
            }
        }
        for (const q of this.people) {
            if (!q.collide) continue;
            const qp = q.p.obj.position, dx = p.x - qp.x, dz = p.z - qp.z, d = Math.hypot(dx, dz), rr = r + q.r;
            if (d < rr && d > 1e-4) { p.x = qp.x + dx / d * rr; p.z = qp.z + dz / d * rr; }
        }
        const B = this.bounds;
        p.x = clamp(p.x, B.x0, B.x1);
        p.z = clamp(p.z, B.z0, B.z1);
    }

    /** The free on-foot camera in this room right now (not a mini-game, not a fixed-camera room)? A mode that says `orbit: true` keeps it
     *  (a hop over a turnstile: the lens left for the room's old fixed place, above the ceiling, and the picture was blank for a second). */
    orbitOn() { return !(this.def.cam && this.def.cam.fixed) && (!this.mode || !!this.mode.orbit) && !!(ctx.cam && ctx.cam.orbit && ctx.cam.free); }
    /** How far the camera may sit from `tgt` along (dx, dy, dz): inside the room's box + under its ceiling. */
    camClip(tgt, dx, dy, dz, D) {
        const B = this.bounds, C = this.def.cam || {}, w = C.wall != null ? C.wall : ORBIT.wall;
        const ceil = (this.def.ceil || C.ceil || ORBIT.ceil) - 0.25;
        // (cam.open { x0, x1, z0, z1 }: metres the lens may step back past that side — a dollhouse's cut-away front, where the
        //  bounds' edge pinned it ~1 m behind her as she walked in and the near-lens fade made her a ghost; ci/camfix)
        const O = C.open || NO_OPEN;
        let t = D;
        if (dx > 1e-4) t = Math.min(t, (B.x1 + w + (O.x1 || 0) - tgt.x) / dx); else if (dx < -1e-4) t = Math.min(t, (B.x0 - w - (O.x0 || 0) - tgt.x) / dx);
        if (dz > 1e-4) t = Math.min(t, (B.z1 + w + (O.z1 || 0) - tgt.z) / dz); else if (dz < -1e-4) t = Math.min(t, (B.z0 - w - (O.z0 || 0) - tgt.z) / dz);
        if (dy > 1e-4) t = Math.min(t, (ceil - tgt.y) / dy);
        // …and the room's own walls (its big shell meshes: a set's walls don't always sit on its walking bounds)
        if (this.root && t > 0.6) {
            RAY.set(RV.set(tgt.x, tgt.y, tgt.z), RD.set(dx, dy, dz).normalize()); RAY.near = 0.2; RAY.far = t + 0.3;
            for (const h of this.rayNow()) {
                if (!h.object.isMesh || (this.fadeable(h.object) && !this.wallLike(h.object))) continue;
                t = Math.min(t, h.distance - 0.3);
                break;
            }
            // (…and from her CHEST to that spot: a big piece that can't fade — the shul's merged tables + benches — under the
            //  line from her shoulders still stood between the lens and her body, its edge 0.2 m from the lens; ci/sweep-camera)
            if (t > 0.6) {
                const cx = tgt.x + RD.x * t, cy = tgt.y + RD.y * t, cz = tgt.z + RD.z * t;
                RV.set(tgt.x, tgt.y - CHEST_DROP, tgt.z); RD2.set(cx - RV.x, cy - RV.y, cz - RV.z);
                const L = RD2.length();
                RAY.set(RV, RD2.normalize()); RAY.near = 0.2; RAY.far = L + 0.3;
                for (const h of this.rayNow()) {
                    if (!h.object.isMesh || (this.fadeable(h.object) && !this.wallLike(h.object))) continue;
                    // (only an edge right at the lens — the junk; something further off is part of the picture, and pulling the
                    //  lens in for it squeezed a stranger's kitchen: a mom's speech bubble came out wider than the phone)
                    if (L - h.distance < CHEST_NEAR) t = Math.min(t, t * Math.max(0, h.distance - 0.3) / L);
                    break;
                }
            }
        }
        // (tight: the rig may rise over her head — still under the ceiling, ORBIT.ceil leaves it the room)
        return { d: Math.max(0.6, t), noLift: false };
    }
    /** Floor-to-ceiling (≥ 2.2 m tall — a cell's wall, a partition): the camera stops at it rather than passing through and
     *  fading it (a holding cell's back corner left the lens 0.6 m outside the room). */
    wallLike(o) {
        if (o.userData.wallLike == null) {
            if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
            const b = o.geometry.boundingBox, sy = new THREE.Vector3(); o.getWorldScale(sy);
            o.userData.wallLike = (b.max.y - b.min.y) * sy.y >= 2.2;
        }
        return o.userData.wallLike;
    }
    /** Small enough to be furniture / a partition (faded when it's in the way), not the room's shell (clipped to). */
    fadeable(o) {
        if (o.userData.fadeOk == null) {
            if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
            RS.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
            o.userData.fadeOk = RS.radius < ORBIT.fadeR;
        }
        return o.userData.fadeOk;
    }
    /** Many of something, all over the room (not one thing made of copies): the camera fades a single copy of it. */
    manyOf(o) {
        if (!o.isInstancedMesh || o.count < 2) return false;
        if (o.boundingSphere === null) o.computeBoundingSphere();
        if (RS.copy(o.boundingSphere).applyMatrix4(o.matrixWorld).radius > ORBIT.fadeR) return true;
        for (let g = o.parent; g && g !== this.root; g = g.parent) if (g.userData.fadeWhole) return true;
        return false;
    }
    /** What she sits on, while the lens sees her from the front or the side: that never fades (it's not in front of her, it's under her: in the loft she
     *  squatted over a sofa's shadow). From behind its back is in the way like anything else. → { has(o), copy(o, i) } or null */
    seatNow(cam, L) {
        const lu = this.lulu, h = lu.obj.rotation.y; if (!((lu.sitK || 0) > 0.5) || !lu.obj.visible) { this.seatK = null; return null; }
        const tx = cam.position.x - L.x, tz = cam.position.z - L.z; if ((tx * Math.sin(h) + tz * Math.cos(h)) / (Math.hypot(tx, tz) || 1) < -0.3) return null;
        const S = this.seatK; if (S && S.n-- > 0 && Math.hypot(S.x - L.x, S.z - L.z) < 0.08) return S;
        const set = new Set(), cp = new Map(), M = new THREE.Matrix4(), B = new THREE.Box3(), hold = q => { const a = 0.06; return q.min.x < L.x + a && q.max.x > L.x - a && q.min.z < L.z + a && q.max.z > L.z - a && q.min.y < L.y + 0.4 && q.max.y > L.y + 0.22; }, bases = [];
        const box = (o, i) => { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); B.copy(o.geometry.boundingBox); if (i != null) { o.getMatrixAt(i, M); B.applyMatrix4(M); } return B.applyMatrix4(o.matrixWorld); };
        // (a sofa baked into one piece with the table beside it: is there really something under her?)
        const under = (x, b) => { if (b.max.x - b.min.x < 2.4 && b.max.z - b.min.z < 2.4) return true; RAY.set(RV.set(L.x, L.y + 1, L.z), RD.set(0, -1, 0)); RAY.near = 0; RAY.far = 0.8; const v = x.visible; x.visible = true; const q = RAY.intersectObject(x, false)[0]; x.visible = v; return !!q; };
        const walk = (x, keep) => { if (!x.visible && !(this.faded && this.faded.has(x)) || x === lu.obj || x.userData.person) return; if (x.isMesh && !x.isSkinnedMesh && !x.isBatchedMesh && x.geometry && x.geometry.attributes.position) {
            if (x.isInstancedMesh && this.manyOf(x)) { for (let i = 0; i < x.count; i++) { const b = box(x, i); if (keep ? keep(b) : hold(b)) { let c = cp.get(x); if (!c) cp.set(x, c = new Set()); c.add(i); if (!keep) bases.push(b.clone()); } } }
            else { const b = box(x).clone(); if (keep ? keep(b) : hold(b) && under(x, b)) { set.add(x); if (!keep) bases.push(b.clone()); } } }
            for (const c of x.children) walk(c, keep); };
        for (const q of this.rayRoots()) walk(q, null);
        // (its back, arms and cushions are often meshes of their own: whatever lies inside the seat's own ground, or touches it and is no wider)
        if (bases.length) { const G = bases.sort((a, b) => (b.max.x - b.min.x) * (b.max.z - b.min.z) - (a.max.x - a.min.x) * (a.max.z - a.min.z))[0], a = 0.16; for (const q of this.rayRoots()) walk(q, b => b.min.x > G.min.x - a && b.max.x < G.max.x + a && b.min.z > G.min.z - a && b.max.z < G.max.z + a && b.max.y < L.y + 1.7); }
        return this.seatK = { x: L.x, z: L.z, n: 45, has: o => set.has(o), copy: (o, i) => { const c = cp.get(o); return !!c && c.has(i); } };
    }
    /** Fade whatever furniture-sized thing stands between the lens and her (restored once it's clear). */
    fadeOccluders() {
        // (🚪 during the entry swing the lens moves fast: every frame, and quick — a hanger mustn't sit solid across her face)
        if (!this.root) return;
        if ((this.fadeTick = (this.fadeTick || 0) + 1) % 2 && !this.entry) { if (this.someGone) for (const [o, f] of this.someGone) goneSet(f.ms, o, f.left); return; }      // (they walk: where they are now)
        const cam = this.set.camera, L = this.lulu.obj.position;
        const faded = this.faded || (this.faded = new Map()), hit = new Set(), gone = new Set();
        // (one of MANY — a chair of a hall's 180, somebody in a crowd: that copy alone goes, never all of them; onegone.js)
        const copies = this.copyHits || (this.copyHits = new Map()); copies.clear();
        const one = h => { if (faded.has(h.object) || !this.manyOf(h.object)) return false; if (this.fadeable(h.object)) { let s = copies.get(h.object); if (!s) copies.set(h.object, s = new Set()); s.add(h.instanceId); } return true; };
        // (every ray below starts at the lens and ends within ~1.7 m of her: what they can meet, gathered once)
        const list = this.rayList(cam.position, cam.position.distanceTo(L) + 2.5);
        // (two lines: her chest AND her head — one line at chest height slipped just under a thin clothes rail 1.2 m from
        //  the lens in JFK's Maison de Gelt, left solid across her face; and FROM the lens — what the player sees is what
        //  faces the camera: from her side, a pizza oven she stood 0.27 m from started inside the ray's first 0.35 m and was
        //  never faded, its top filling a phone; ci/sweep-camera)
        for (const hy of FADE_AT) {
            RD.set(L.x, L.y + hy, L.z).sub(cam.position);
            const far = RD.length() - 0.3;
            if (far <= 0.2) continue;
            RAY.set(RV.copy(cam.position), RD.normalize()); RAY.near = 0.02; RAY.far = far;
            for (const h of this.rayHits(list)) {
                const o = h.object;
                if (!o.isMesh || one(h)) continue;
                if (h.distance < far * NEAR_GONE) gone.add(o);
                if (hit.has(o)) continue;
                if (this.fadeable(o)) hit.add(o);        // (the room's shell: never — the camera is clipped to it)
            }
        }
        // (…and whoever she talks to: the talk camera counts on furniture to fade before BOTH faces, and only hers was cleared — in the greenhouse a bush
        //  stood across Yanky. Their head, and only what stands in the nearer part of the way: never the counter or the window they are at)
        const T = ctx.talkcam, they = T && T.w > 0.05 && T.mode === "two" ? T.partner : null;
        if (they) {
            they.getWorldPosition(RV2); const q = this.people.find(x => x.p && x.p.obj === they);
            RD.set(RV2.x, RV2.y + (1.45 - (q && q.p.low || 0)) * (they.scale.y || 1), RV2.z).sub(cam.position);
            const far = RD.length() * 0.6;
            if (far > 0.3) {
                RAY.set(RV.copy(cam.position), RD.normalize()); RAY.near = 0.02; RAY.far = far;
                for (const h of this.rayHits(this.rayList(cam.position, far))) { const o = h.object; if (!o.isMesh || one(h) || !this.fadeable(o) || this.wallLike(o)) continue; hit.add(o); if (h.distance < far * NEAR_GONE) gone.add(o); }
            }
        }
        // (ci/camfix: + a clear zone round her — lines to ~0.9 m either side of her chest + knees; what stands on those in
        //  the nearer 85 % of the way, between the lens and her, fades too: stepped back out through a dollhouse's open
        //  front, the open front door stood as a big red slab beside her in the first picture of Ima's house)
        if (ROOMY.on) {
            const px = cam.position.x - L.x, pz = cam.position.z - L.z, pl = Math.hypot(px, pz) || 1, sx = -pz / pl, sz = px / pl;
            for (const [o, hy] of [[0.45, 1.0], [-0.45, 1.0], [0.9, 1.0], [-0.9, 1.0], [0.45, 0.4], [-0.45, 0.4], [0.75, 0.4], [-0.75, 0.4]]) {
                RD.set(L.x + sx * o, L.y + hy, L.z + sz * o).sub(cam.position);
                const far = RD.length() * 0.85;
                if (far <= 0.3) continue;
                RAY.set(RV.copy(cam.position), RD.normalize()); RAY.near = 0.02; RAY.far = far;
                for (const h of this.rayHits(list)) {
                    const x = h.object;
                    if (x.isMesh && one(h)) continue;
                    if (x.isMesh && h.distance < far / 0.85 * NEAR_GONE) gone.add(x);
                    if (!x.isMesh || hit.has(x)) continue;
                    // (a tall but narrow thing — a door standing open — fades here too; a partition / a room's wall never)
                    if (this.fadeable(x) && (!this.wallLike(x) || narrow(x))) hit.add(x);
                }
            }
        }
        if (NEARFADE.on && ROOMY.on) for (const o of this.nearLens(cam, L)) { hit.add(o); gone.add(o); }
        // (one thing in several meshes — `group.userData.fadeWhole`: a mailbox whose lid and flag move — goes as one: its body
        //  faded alone and left the lid and the flag hanging in the air)
        for (const o of [...hit]) {
            let g = o.parent; while (g && g !== this.root && !g.userData.fadeWhole) g = g.parent;
            if (g && g !== this.root) g.traverse(m => { if (m.isMesh) { hit.add(m); if (gone.has(o)) gone.add(m); } });
        }
        // (what stands ON a piece goes with it: the precinct's desk faded and left its glowing monitor hanging on her back)
        for (const o of [...hit]) {
            if (!faded.has(o)) RIDERS.set(o, this.ridersOf(o));
            const on = RIDERS.get(o); if (on) for (const m of on) { hit.add(m); if (gone.has(o)) gone.add(m); }
        }
        for (const [o, ids] of copies) {
            // (somebody's body, arms and legs are a mesh each, the same number in all of them: whoever goes, goes whole)
            let g = o.parent; while (g && g !== this.root && !g.userData.fadeWhole) g = g.parent;
            if (g && g !== this.root) g.traverse(m => { if (m === o || !m.isInstancedMesh) return; let s = copies.get(m); if (!s) copies.set(m, s = new Set()); for (const i of ids) s.add(i); });
        }
        // (a crowd whose hats, heads and arms are numbered each their own way says who belongs together: `mesh.userData.wholeOf(i)` → [[mesh, i]…])
        for (const [o, ids] of [...copies]) if (o.userData.wholeOf) for (const i of [...ids]) for (const [m, j] of o.userData.wholeOf(i)) { let s = copies.get(m); if (!s) copies.set(m, s = new Set()); s.add(j); }
        const seat = hit.size || copies.size ? this.seatNow(cam, L) : null;
        if (seat) { for (const o of [...hit]) if (seat.has(o)) { hit.delete(o); gone.delete(o); } for (const [o, ids] of [...copies]) { for (const i of [...ids]) if (seat.copy(o, i)) ids.delete(i); if (!ids.size) copies.delete(o); } }
        if (this.camFn && this.camFn.keep) for (const o of [...hit]) if (this.camFn.keep(o)) { hit.delete(o); gone.delete(o); }      // (camFn.keep(mesh): the thing this shot is OF, a piano, never fades from under her hands)
        const some = this.someGone || (this.someGone = new Map());
        for (const [o, ids] of copies) {
            let f = some.get(o);
            if (!f) { const m0 = o.material, ms = (Array.isArray(m0) ? m0 : [m0]).map(goneClone); some.set(o, f = { m0, ms, left: new Map() }); o.material = Array.isArray(m0) ? ms : ms[0]; }
            for (const i of ids) if (!f.left.has(i) && f.left.size < GONE_MAX) f.left.set(i, 1);
        }
        for (const [o, f] of some) {
            const ids = copies.get(o);
            for (const [i, a] of f.left) { const want = ids && ids.has(i) ? 0 : 1, b = a + (want - a) * (this.entry ? 0.85 : 0.35); if (want && b > 0.97) f.left.delete(i); else f.left.set(i, b); }
            if (!f.left.size) { o.material = f.m0; for (const m of f.ms) m.dispose(); some.delete(o); continue; }
            goneSet(f.ms, o, f.left);
        }
        for (const o of hit) if (!faded.has(o) && !some.has(o)) {
            const m0 = o.material, ms = (Array.isArray(m0) ? m0 : [m0]).map(m => { const c = groundClone(m); c.transparent = true; c.depthWrite = false; return c; });
            faded.set(o, { m0, ms, a: 1 });
            o.material = Array.isArray(m0) ? ms : ms[0];
        }
        for (const [o, f] of faded) {
            // (ci/camfix2: a piece nearer the lens than her — the front wall + the open front door behind her at Ima's
            //  door — goes ALL the way: a 0.18 wash across a phone read as a pale fog band, not as "see-through")
            const all = !!(this.camFn && this.camFn.fades), want = hit.has(o) ? (all || gone.has(o) ? 0 : ORBIT.fadeTo) : 1;      // (before a mirror: wholly gone, no pale wash over her)
            f.a += (want - f.a) * (this.entry ? 0.85 : 0.35);
            if (want === 1 && f.a > 0.97) { o.visible = true; o.material = f.m0; for (const m of f.ms) m.dispose(); faded.delete(o); continue; }
            // (the see-through copy keeps up with the thing itself: a laptop on a faded desk lit its screen, and it stayed dark)
            const m0 = Array.isArray(f.m0) ? f.m0 : [f.m0];
            f.ms.forEach((m, i) => { m.opacity = f.a; const q = m0[i]; if (!q) return; if (q.map !== undefined && m.map !== q.map) { m.map = q.map; m.needsUpdate = true; } if (q.color && m.color) m.color.copy(q.color); });
            o.visible = f.a > 0.03 || !(all || gone.has(o));
        }
    }
    /** The small loose things that stand on (or in) one piece of furniture: a monitor and its screen on a desk, a bag on a
     *  counter. Never a person, never copies, never something bigger than it stands on. → [Mesh] */
    ridersOf(o) {
        const out = o.picturesOn ? o.picturesOn() : [];
        if (o.isInstancedMesh || o.isSkinnedMesh || !this.fadeable(o) || this.wallLike(o)) return out;
        const boxOf = (m, B) => { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); return B.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); };
        const A = boxOf(o, new THREE.Box3()); if (A.max.y - A.min.y < 0.15) return out;
        const small = [];
        const walk = x => {
            if (!x.visible || x.userData.person) return;
            if (x.isMesh && x !== o && !out.includes(x) && !x.isInstancedMesh && !x.isSkinnedMesh && x.geometry && x.geometry.attributes.position) {
                const B = boxOf(x, new THREE.Box3()); if (B.max.y - B.min.y <= 0.9 && B.min.x > A.min.x - 0.1 && B.max.x < A.max.x + 0.1 && B.min.z > A.min.z - 0.1 && B.max.z < A.max.z + 0.1) small.push([x, B]);
            }
            for (const c of x.children) walk(c);
        };
        for (const r of this.rayRoots()) walk(r);
        const bases = [A];
        for (let pass = 0; pass < 2; pass++) for (let i = small.length - 1; i >= 0; i--) {
            const [m, B] = small[i], cx = (B.min.x + B.max.x) / 2, cy = (B.min.y + B.max.y) / 2, cz = (B.min.z + B.max.z) / 2;
            if (!bases.some(b => cx > b.min.x - 0.05 && cx < b.max.x + 0.05 && cz > b.min.z - 0.05 && cz < b.max.z + 0.05 && (Math.abs(B.min.y - b.max.y) < 0.1 || (cy > b.min.y && cy < b.max.y)))) continue;
            out.push(m); bases.push(B); small.splice(i, 1);
        }
        return out;
    }
    /** 🎥 NEARFADE: the meshes of the furniture pieces that fill a share of the picture right at the lens (→ an array,
     *  re-measured every NEARFADE.every fade ticks, kept in between). */
    nearLens(cam, L) {
        const N = this.nearN || (this.nearN = { t: 0, meshes: [], pieces: new Map() });
        if (N.t++ % NEARFADE.every) return N.meshes;
        const dHer = cam.position.distanceTo(NP.set(L.x, L.y + 1.0, L.z)), far = Math.min(NEARFADE.far2, dHer - NEARFADE.ahead2), near1 = Math.min(NEARFADE.far, dHer - NEARFADE.ahead);
        const counts = new Map(), bigs = new Map(), closes = new Set();
        if (far > 0.2) {
            const n = NEARFADE.cols * NEARFADE.rows;
            const list = this.rayList(NLO.setFromMatrixPosition(cam.matrixWorld), far);     // (= setFromCamera's origin)
            for (let i = 0; i < NEARFADE.cols; i++) for (let j = 0; j < NEARFADE.rows; j++) {
                NV.set(-1 + (2 * i + 1) / NEARFADE.cols, -1 + (2 * j + 1) / NEARFADE.rows);
                RAY.setFromCamera(NV, cam); RAY.near = 0.02; RAY.far = far;
                for (const h of this.rayHits(list)) {
                    if (!h.object.isMesh) continue;
                    const pc = this.pieceOf(h.object);
                    if (pc) { if (h.distance <= near1) counts.set(pc, (counts.get(pc) || 0) + 1 / n); bigs.set(pc, (bigs.get(pc) || 0) + 1 / n); if (h.distance < NEARFADE.close || (h.object.userData.fadeNear && h.distance < dHer - NEARFADE.ahead2)) closes.add(pc); }
                    // (only the FIRST thing that ray meets: what the player sees there — but a piece already faded away is
                    //  seen THROUGH: the ray goes on to what's behind it, so a chair's back behind its faded seat goes too)
                    if (pc && N.pieces.has(pc)) continue;
                    break;
                }
            }
        }
        // who must stay whole: her, and whoever she's talking to / facing
        const who = this.active && this.active.who && this.byId[this.active.who], nw = this.near && this.near.who && this.byId[this.near.who];
        const keepAt = [L, who && who.p.obj.position, nw && nw.p.obj.position].filter(Boolean);
        const out = [], prev = N.pieces; N.pieces = new Map(); N.why = [];
        for (const [pc, sh] of bigs) if (!counts.has(pc) && sh >= (prev.has(pc) ? NEARFADE.big * 0.75 : NEARFADE.big)) counts.set(pc, Math.max(sh, NEARFADE.share));
        // (…and anything right AT the lens — within `close` m — goes on one ray: a shelf's tins in the picture's corner
        //  were two rays of the grid, under `share`, and filled that corner huge; a room can opt a piece in from further
        //  off — `mesh.userData.fadeNear`: any ray that meets it nearer than her — a high shelf over the lens)
        for (const pc of closes) counts.set(pc, Math.max(counts.get(pc) || 0, NEARFADE.share));
        for (const [pc, sh] of counts) {
            if (sh < (prev.has(pc) ? NEARFADE.stay : NEARFADE.share)) { N.why.push([pc.meshes.length, +sh.toFixed(3), "small"]); continue; }
            let keep = false;
            // (…at her height: a high shelf over her head stood "within 0.4 m" of her and never faded at the lens; ci/lookpass3)
            for (const q of keepAt) { if (pc.box.min.y > q.y + 1.9) continue; NP.set(q.x, Math.max(pc.box.min.y, Math.min(q.y + 1.0, pc.box.max.y)), q.z); if (pc.box.distanceToPoint(NP) < NEARFADE.keep) { keep = true; break; } }
            if (keep) { N.why.push([pc.meshes.length, +sh.toFixed(3), "keep"]); continue; }
            N.pieces.set(pc, sh);
            out.push(...pc.meshes);
        }
        N.meshes = out;
        return out;
    }
    /** The furniture piece a mesh belongs to → { box, meshes } (cached), or null (the shell, a wall-like slab, a big merged
     *  cluster). The piece = the highest ancestor under the room's root that is still furniture-sized (a wardrobe's group). */
    pieceOf(o) {      // (kept beside the mesh, not in its userData: a mesh copies that as JSON, and a piece holds the mesh, so copying a bag off a counter threw)
        if (PIECE.has(o)) return PIECE.get(o);
        let pc = null;
        if (this.fadeable(o) && (!this.wallLike(o) || narrow(o))) {
            const roots = new Set(this.rayRoots()), sizeOf = x => { NB.setFromObject(x); return NB.isEmpty() ? 99 : NB.getSize(NP).length() / 2; };
            let top = o;
            if (sizeOf(o) <= NEARFADE.r) {
                for (let x = o.parent; x && !roots.has(x) && x.parent && sizeOf(x) <= NEARFADE.r; x = x.parent) top = x;
                const meshes = []; top.traverse(m => { if (m.isMesh) meshes.push(m); });
                if (meshes.every(m => !this.wallLike(m) || narrow(m))) pc = { box: new THREE.Box3().setFromObject(top), meshes };
            }
        }
        if (pc) for (const m of pc.meshes) PIECE.set(m, pc);
        else PIECE.set(o, null);
        return pc;
    }
    /** Tests: the near-lens pieces faded right now → [{ n (meshes), share, box }]. */
    nearDebug() { const N = this.nearN; return N ? [...N.pieces].map(([pc, sh]) => ({ n: pc.meshes.length, share: +sh.toFixed(2), name: pc.meshes[0].name || (pc.meshes[0].parent && pc.meshes[0].parent.name) || "", box: [pc.box.min.toArray(), pc.box.max.toArray()].map(a => a.map(v => +v.toFixed(2))) })) : []; }
    /** Tests: through a 15 × 11 grid of rays, the largest share of the picture one SOLID furniture piece (not faded below
     *  half) nearer the lens than her by 0.3 m fills → { max, name }. */
    nearShareDebug() {
        const cam = this.set.camera, L = this.lulu.obj.position; cam.updateMatrixWorld();
        const dHer = cam.position.distanceTo(NP.set(L.x, L.y + 1.0, L.z)), cnt = new Map(), n = 15 * 11;
        for (let i = 0; i < 15; i++) for (let j = 0; j < 11; j++) {
            NV.set(-1 + (2 * i + 1) / 15, -1 + (2 * j + 1) / 11); RAY.setFromCamera(NV, cam); RAY.near = 0.02; RAY.far = Math.max(0.1, dHer - 0.3);
            for (const h of this.rayNow()) {
                const o = h.object; if (!o.isMesh || !there(o)) continue;
                const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m.transparent && m.opacity < 0.5) continue;
                // (a piece counts as itself; a solid mesh that isn't a piece but is furniture-sized — not the shell — counts too)
                const pc = this.pieceOf(o) || (this.fadeable(o) && !this.wallLike(o) ? o : null); if (pc) cnt.set(pc, (cnt.get(pc) || 0) + 1 / n);
                break;
            }
        }
        // (a piece she stands at — within NEARFADE.keep of her, at her height — stays solid on purpose: not counted)
        for (const pc of [...cnt.keys()]) { if (!pc.box) continue; if (pc.box.min.y > L.y + 1.9) continue; NP.set(L.x, Math.max(pc.box.min.y, Math.min(L.y + 1.0, pc.box.max.y)), L.z); if (pc.box.distanceToPoint(NP) < NEARFADE.keep) cnt.delete(pc); }
        let max = 0, name = ""; for (const [pc, sh] of cnt) if (sh > max) { max = sh; const m0 = pc.meshes ? pc.meshes[0] : pc; name = m0.name || (m0.parent && m0.parent.name) || "mesh"; }
        return { max: +max.toFixed(3), name, dHer: +dHer.toFixed(2) };
    }
    /** Tests: what the near-lens grid's rays meet first → [{ name, d, share, piece (radius) | why }] (by mesh, biggest first). */
    nearHitsDebug() {
        const cam = this.set.camera; cam.updateMatrixWorld();
        const by = new Map(), n = NEARFADE.cols * NEARFADE.rows;
        for (let i = 0; i < NEARFADE.cols; i++) for (let j = 0; j < NEARFADE.rows; j++) {
            NV.set(-1 + (2 * i + 1) / NEARFADE.cols, -1 + (2 * j + 1) / NEARFADE.rows); RAY.setFromCamera(NV, cam); RAY.near = 0.02; RAY.far = 6;
            for (const h of RAY.intersectObjects(this.rayRoots(), true)) {
                const o = h.object; if (!o.isMesh) continue;
                const e = by.get(o) || { name: o.name || (o.parent && o.parent.name) || "mesh", d: 99, share: 0 };
                e.d = Math.min(e.d, +h.distance.toFixed(2)); e.share += 1 / n; by.set(o, e);
                break;
            }
        }
        const out = [];
        for (const [o, e] of by) {
            const pc = this.pieceOf(o);
            e.share = +e.share.toFixed(3);
            e.piece = pc ? +pc.box.getSize(NP).length().toFixed(2) : (!this.fadeable(o) ? "too big" : this.wallLike(o) ? "wall-like" : "group too big");
            e.faded = this.faded && this.faded.has(o) ? +this.faded.get(o).a.toFixed(2) : null; e.inNear = !!(pc && this.nearN && this.nearN.pieces.has(pc));
            out.push(e);
        }
        return out.sort((a, b) => b.share - a.share).slice(0, 10);
    }
    /** Tests: the first opaque room mesh between the lens and her chest ("" = a clear view). */
    /** 🚪 How much of the picture is something solid right at the lens (≤ ENTRY.near m; the floor doesn't count) — 0..1. */
    lensCover(cam) {
        const L = this.lulu.obj.position; let hit = 0, n = 0;
        cam.updateMatrixWorld(); RAY.camera = cam;
        const near = this.rayList(NLO.setFromMatrixPosition(cam.matrixWorld), ENTRY.near);
        for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
            n++; _LC.set(-0.9 + i * 0.45, -0.9 + j * 0.45); RAY.setFromCamera(_LC, cam); RAY.near = 0.02; RAY.far = ENTRY.near;
            for (const h of this.rayHits(near)) {
                const x = h.object, m = Array.isArray(x.material) ? x.material[0] : x.material;
                if (!x.isMesh || !there(x) || (m && m.opacity < 0.5) || h.point.y < L.y + 0.15) continue;
                let mine = false; for (let a = x; a; a = a.parent) if (a === this.lulu.obj) mine = true;
                if (!mine) { hit++; break; }
            }
        }
        return hit / n;
    }
    debugBlocked() {
        const cam = this.set.camera, L = this.lulu.obj.position;
        RV.copy(cam.position); RD.set(L.x, L.y + 1.0, L.z).sub(RV);
        const far = RD.length() - 0.3;
        RAY.set(RV, RD.normalize()); RAY.near = 0; RAY.far = far;
        for (const h of RAY.intersectObjects(this.rayRoots(), true)) {
            const m = h.object.material, op = Array.isArray(m) ? m[0].opacity : m.opacity;
            if (h.object.isMesh && there(h.object) && !(op < 0.5)) {
                const o = h.object; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
                const b = o.geometry.boundingBox, sc = new THREE.Vector3(); o.getWorldScale(sc);
                return `${o.name || "mesh"} @${h.distance.toFixed(2)} (${[(b.max.x - b.min.x) * sc.x, (b.max.y - b.min.y) * sc.y, (b.max.z - b.min.z) * sc.z].map(v => v.toFixed(1)).join("×")} at ${h.point.toArray().map(v => v.toFixed(1)).join(",")}; fade ${o.userData.fadeOk}, wall ${o.userData.wallLike})`;
            }
        }
        return "";
    }
    /** The rig's over-the-head lift (pressed against a wall, the lens rises and looks down) can carry the lens up BEHIND a
     *  wall whose bottom edge is above her pivot — a lintel over an opening: the room clip's ray from the pivot passed under
     *  it (a Lakewood house, "facing bubbe": the lens 0.09 m behind a 6 × 2.6 m wall at y 1.3…3.9). When the line from her
     *  chest to the lens hits the room's shell, the lens comes DOWN (toward her head height, quarter by quarter) to the first
     *  height that's clear, still looking at the same spot (none clear: left as it was). The lift is kept wherever it's
     *  clear — the low bakery's. */
    liftClear(cam) {
        if (!this.root) return;
        const L = this.lulu.obj.position, P = cam.position, y0 = L.y + 1.45;
        if (P.y <= y0 + 0.05) return;
        // → the distance along her chest → (P.x, y, P.z) at which the shell is hit, or 0 = clear
        const blocked = y => {
            RV.set(L.x, L.y + 1.0, L.z); RD.set(P.x - RV.x, y - RV.y, P.z - RV.z);
            const far = RD.length();
            RAY.set(RV, RD.normalize()); RAY.near = 0.15; RAY.far = Math.max(0.2, far - LIFT_MARGIN);
            for (const h of this.rayNow()) {
                if (!h.object.isMesh || !there(h.object) || (this.fadeable(h.object) && !this.wallLike(h.object))) continue;
                const m = h.object.material, op = Array.isArray(m) ? m[0].opacity : m.opacity;
                if (op < 0.5) continue;
                return h.distance;
            }
            return 0;
        };
        const hit0 = blocked(P.y);
        if (!hit0) return;
        cam.getWorldDirection(RD2);
        const dd = Math.max(0.5, Math.hypot(P.x - L.x, P.z - L.z, P.y - y0));
        const lx = P.x + RD2.x * dd, ly = P.y + RD2.y * dd, lz = P.z + RD2.z * dd;
        const top = P.y;
        for (let k = 1; k <= 4; k++) {
            const y = top - (top - y0) * k / 4;
            if (blocked(y)) continue;
            P.y = y;
            cam.lookAt(lx, ly, lz);
            this.liftCut = (this.liftCut | 0) + 1;
            return;
        }
        // (no height is clear — the lens is past the wall's plane, under a lintel: it comes IN along that line, to her side
        //  of the wall by LIFT_IN)
        RV.set(L.x, L.y + 1.0, L.z); RD.set(P.x - RV.x, P.y - RV.y, P.z - RV.z);
        const len = RD.length(), k = Math.max(0.25, hit0 - LIFT_IN) / len;
        P.set(RV.x + RD.x * k, RV.y + RD.y * k, RV.z + RD.z * k);
        cam.lookAt(lx, ly, lz);
        this.liftCut = (this.liftCut | 0) + 1;
    }
    orbitCamera(dt, snap) {
        const cam = this.set.camera, C = this.def.cam || {}, F = ctx.cam.free, L = this.lulu.obj.position;
        if (!this.orbiting) {
            // (back from a mini-game's fixed shot: the rig takes over from the picture on screen, no swing)
            if (!snap) F.fromCamera(cam);
            this.orbiting = true;
            snap = true;
        }
        if (snap) F.release();          // (a snap: the rig's follow point jumps to her this frame)
        // 🚪 the entry (above): the stick's "in" lasts ENTRY.hold s — or until she's moved by something else
        const E = this.entry;
        if (E) {
            const L0 = this.lulu.obj.position, jump = E.px != null && Math.hypot(L0.x - E.px, L0.z - E.pz) > 0.8;
            E.px = L0.x; E.pz = L0.z; E.t += snap ? 0 : dt;
            if (jump || (E.t > ENTRY.hold && !(E.block && E.hold))) this.entry = null;      // (a blocked push lasts till she lets go)
        }
        // a chat / a look-at: over her shoulder toward them (only while the player leaves the look alone)
        let auto = null, dist = C.orbitDist || ORBIT.dist;
        const shot = this.useFrame(snap ? 0 : dt);
        if (shot || this.data.sitting || (this.useShot && this.useShot.t > 0)) this.shotF = ctx.frames;
        const who = this.active && this.active.who && this.byId[this.active.who];
        // (a THING she's being walked past — a turnstile, a door — isn't looked at: the lens turned round to it, and once she was
        //  through it stood in front of her face, "forward" on the stick leading back out)
        let thing = !who && this.active && !this.auto && Math.abs(wrapAngle(Math.atan2(this.active.x - L.x, this.active.z - L.z) - yawOf(this.lulu.obj))) < 1.75 ? this.active : null;
        // (…nor one she has her back to a wall for: there's no room behind her on that line, and the lens stood inside her head for as
        //  long as the words lasted — one brown screen. ROOMY's way out of her hair looks after that picture)
        if (!this.active) this.backTo = this.offLook = null;
        if (thing && !this.focusAt && ROOMY.on && C.roomy !== false) {
            if (this.backTo !== thing && this.offLook !== thing) { this.backTo = thing; if (this.gapBehind(Math.atan2(thing.x - L.x, thing.z - L.z)) < ROOMY.pin.hd + 0.25) this.offLook = thing; }
            if (this.offLook === thing) thing = null;
        }
        const at = this.focusAt || (who ? who.p.obj.position : thing);
        // (standing at someone's ✋ — she walked up to them — the camera eases over her shoulder too: straight behind her,
        //  on a phone held upright her head + back hid the shopkeeper / the mom she's facing; ci/sweep-phone)
        const nw = !at && !this.entry && this.near && this.near.who && this.byId[this.near.who];      // (🚪 not while she walks in through the door: ENTRY)
        const at2 = at || (nw ? nw.p.obj.position : null);
        if (shot) dist = Math.min(dist, shot.dist);
        else if (at2 && Math.hypot(at2.x - L.x, at2.z - L.z) > 0.3) {
            const to = Math.atan2(at2.x - L.x, at2.z - L.z);
            // (a person: over the shoulder — on the side with room for the camera; straight on when neither side has
            //  room (a cramped kitchen: squeezed into a corner the camera rose over her head); a thing — a rack, a focus
            //  point — straight on, as before)
            const off = (who && !this.focusAt) || nw ? this.shoulderOff(to, dist) : 0;
            auto = { yaw: to + off, k: 3 };
            if (at) dist *= 0.85;
        }
        const pin = ROOMY.on && C.roomy !== false && ((this.roomy && this.roomy.yaw != null) || this.pinned(cam));      // (the lens in her hair, or on its way out of it: that comes first)
        if (!auto && !shot && !at2 && !pin && WALLEASE.on && C.roomy !== false) auto = this.wallEase(snap);
        else if (this.wallE) this.wallE.on = false;
        if (!auto && !shot && ROOMY.on && C.roomy !== false) auto = this.roomyYaw(cam, snap);
        const ceilY = (this.mode && this.mode.orbit ? 0 : this.lulu.obj.position.y) + (this.def.ceil || C.ceil || ORBIT.ceil) - ORBIT.ceilGap;
        // (upright, the orbit stands 1.3× farther back; in a room that made her a sixth of the picture — a little less: ci/camfix)
        if (ROOMY.on && C.roomy !== false && cam.aspect < 1 && !shot && !at2) dist *= ROOMY.port;      // (not at someone: the over-the-shoulder framing keeps its own)
        ctx.cam.orbit(shot ? (this.shotObj || (this.shotObj = { position: shot.piv })) : this.lulu.obj, { camera: cam, dist, look: ORBIT.look, y: this.lulu.obj.position.y, fov: (this.def.fov || ORBIT.fov) + (ROOMY.on ? this.widen || 0 : 0), auto,
            up: ROOMCAM.on ? ORBIT.up + (ROOMY.on ? this.riseUp || 0 : 0) : 0, maxY: ceilY, aim: at2 ? "ahead" : "mid",
            clip: (tgt, dx, dy, dz, D) => this.camClip(tgt, dx, dy, dz, D) }, snap ? 0 : dt);
        this.liftClear(cam);
        // 🎥 a conversation: the two-shot on top of the rig's pose (core/talkcam.js) — she's solid in it
        const tw = talkRoom(this, cam, snap ? 0 : dt, snap);
        this.fadeOccluders();
        this.fadePeople(snap ? 1 : dt);
        // 📱 a phone held upright in a small room (a shopfront, a stranger's hallway): the walls pull the lens in right behind
        // her and her head + back filled half the screen, hiding who she talks to — close in, she turns see-through
        // (ci/sweep-phone). Landscape / a big room: the camera sits far enough back, she stays solid.
        const P = cam.position, d = Math.hypot(P.x - L.x, P.z - L.z, (P.y - L.y - 1.2) * 0.5);
        const [far, near] = cam.aspect < 1 ? SELF_FADE.portrait : SELF_FADE.land;
        // (ci/talkcam step 3: upright, the raised lens sees over her — she stays SOLID unless she'd still cover a third of
        //  the screen; only then the old see-through by distance)
        const solidUp = ROOMCAM.on && cam.aspect < 1 && this.coverOf(cam) <= SELF_FADE.cover;
        let want = tw > 0.001 || solidUp ? 1 : d >= far ? 1 : d <= near ? SELF_FADE.to : SELF_FADE.to + (1 - SELF_FADE.to) * (d - near) / (far - near);
        // (ci/camfix: she is never faded — next frame the lens rises by what the walls took off its distance)
        if (ROOMY.on && C.roomy !== false) {
            // (never steeper than ~40°: a lens pinned close to a door rose straight over her head — the lobby looked down on her hair)
            const hd = Math.hypot(P.x - L.x, P.z - L.z);
            const riseTo = Math.min(ROOMY.rise, Math.max(0, far + 0.6 - d) * ROOMY.riseK, Math.max(0, hd * 0.8 - 0.6));
            this.riseUp = (this.riseUp || 0) + (riseTo - (this.riseUp || 0)) * (snap ? 1 : Math.min(1, dt * 4));
            // (…and a cramped room — the plane's cabin, a low ceiling that stops the rise — widens the lens a little)
            const wideTo = Math.min(ROOMY.wide, Math.max(0, (cam.aspect < 1 ? ROOMY.want.port : ROOMY.want.land) - d) * 10);
            this.widen = (this.widen || 0) + (wideTo - (this.widen || 0)) * (snap ? 1 : Math.min(1, dt * 3));
            want = 1;
        }
        this.selfA = this.selfA == null ? 1 : this.selfA + (want - this.selfA) * (snap ? 1 : Math.min(1, dt * 8));
        this.fadeSelf(this.selfA);
    }
    /** 🎥 FACING A WALL (WALLEASE): → { yaw, k } while she stands facing a wall, else null. */
    wallEase(snap) {
        const W = this.wallE || (this.wallE = { on: false, x: 0, z: 0, yaw: 0, wx: 0, wz: 0, nx: 0, nz: 0 });
        const L = this.lulu.obj.position;
        if (W.on) {
            const dPlane = (L.x - W.wx) * W.nx + (L.z - W.wz) * W.nz;
            if (Math.hypot(L.x - W.x, L.z - W.z) > WALLEASE.stay || dPlane > WALLEASE.off) W.on = false;
            return W.on ? { yaw: W.yaw, k: WALLEASE.k } : null;
        }
        // (never in a use shot's wake: at the jukebox she stands facing the wall — the shot letting go glides the lens back,
        //  and a turn on top of that read as a snap; roomuse)
        if (snap || Math.hypot(this.vel.x, this.vel.z) > WALLEASE.still || ctx.frames - (this.shotF || -1e9) < WALLEASE.after) return null;
        const ry = this.lulu.obj.rotation.y, fx = Math.sin(ry), fz = Math.cos(ry);
        const ahead = this.wallAhead(L, fx, fz, WALLEASE.on_ + 0.4);
        if (ahead > WALLEASE.on_) return null;
        // (the camera must be looking at it: behind her, not off to a side already)
        const F = ctx.cam.free, dy = Math.atan2(Math.sin(F.yaw - ry), Math.cos(F.yaw - ry));
        if (Math.abs(dy) > 0.5) return null;
        // (never at a door: the way out stays straight up the stick)
        const D = this.spots.door;
        if (D && Math.hypot(D.x - L.x, D.z - L.z) < WALLEASE.door) return null;
        for (const h of this.hots) if (h.id === "door" && Math.hypot(h.x - L.x, h.z - L.z) < WALLEASE.door) return null;
        // the side with more room along the wall (her right = facing turned +90°)
        const rx = fz, rz = -fx, right = this.wallAhead(L, rx, rz, 4), left = this.wallAhead(L, -rx, -rz, 4);
        const side = right >= left ? 1 : -1;
        W.on = true; W.x = L.x; W.z = L.z; W.wx = L.x + fx * ahead; W.wz = L.z + fz * ahead; W.nx = -fx; W.nz = -fz;
        W.yaw = ry + side * WALLEASE.turn;
        return { yaw: W.yaw, k: WALLEASE.k };
    }
    /** How far (m) from her chest along (dx, dz) to the room's bounds or a piece of its shell (furniture doesn't count). */
    wallAhead(L, dx, dz, far) {
        const B = this.bounds;
        let t = far;
        if (dx > 1e-4) t = Math.min(t, (B.x1 - L.x) / dx); else if (dx < -1e-4) t = Math.min(t, (B.x0 - L.x) / dx);
        if (dz > 1e-4) t = Math.min(t, (B.z1 - L.z) / dz); else if (dz < -1e-4) t = Math.min(t, (B.z0 - L.z) / dz);
        if (this.root) {
            RAY.set(WV.set(L.x, L.y + 1.0, L.z), WD.set(dx, 0, dz).normalize()); RAY.near = 0.05; RAY.far = t;
            for (const h of this.rayNow()) {
                if (!h.object.isMesh || (this.fadeable(h.object) && !this.wallLike(h.object))) continue;
                t = Math.min(t, h.distance);
                break;
            }
        }
        return Math.max(0, t);
    }
    /** 🎥 ROOMY: → { yaw, k } toward the nearest bearing with room to stand back (null: there's room where it looks now).
     *  Re-aimed every ROOMY.every frames (a dozen of the room clip's rays at most); kept while it's still the best. */
    roomyYaw(cam, snap) {
        const F = ctx.cam.free, L = this.lulu.obj.position, want = cam.aspect < 1 ? ROOMY.want.port : ROOMY.want.land;
        const R = this.roomy || (this.roomy = { f: -99, yaw: null, x: 0, z: 0 });
        // (a goal from somewhere else — she walked on, or the player turned the look — is forgotten)
        if (R.yaw != null && (Math.hypot(L.x - R.x, L.z - R.z) > 1.2 || F.idle < 0.2)) R.yaw = null;
        if (snap || ctx.frames - R.f >= ROOMY.every) {
            R.f = ctx.frames; R.x = L.x; R.z = L.z;
            const cp = Math.cos(F.pitch), sp = Math.sin(F.pitch);
            // (room = the clip from her middle AND from each shoulder: through a gap by a partition's end the middle line
            //  was clear while the wall's edge cut her body in half)
            const reach = yaw => {
                const dx = -Math.sin(yaw) * cp, dz = -Math.cos(yaw) * cp, px = Math.cos(yaw), pz = -Math.sin(yaw);
                let d = 99;
                for (const [o, y] of [[0, ORBIT.look], [0.32, 1.0], [-0.32, 1.0]]) {
                    const r = this.camClip(RV2.set(L.x + px * o, L.y + y, L.z + pz * o), dx, sp, dz, want + 0.3);
                    d = Math.min(d, typeof r === "number" ? r : r.d);
                }
                return d;
            };
            // (the bearing it's easing to stays the goal while it still has room — no hunting between two equal ones)
            const base = R.yaw != null && reach(R.yaw) >= want ? R.yaw : F.yaw;
            R.yaw = null;
            // (only when the lens would really be close — where she used to turn into a ghost — does it swing at all: short of
            //  the ideal is fine; at Ima's stove a swing for room turned the camera away from Ima)
            const trig = cam.aspect < 1 ? SELF_FADE.portrait[0] : SELF_FADE.land[0] + 0.6;
            if (reach(base) >= (base === F.yaw ? trig : want)) R.yaw = base === F.yaw ? null : base;
            else {
                let best = null, bestD = reach(base);
                for (const o of this.pinned(cam) ? ROOMY.pin.steps : ROOMY.steps) { const d = reach(base + o); if (d >= want) { best = base + o; break; } if (d > bestD + 0.4) { bestD = d; best = base + o; } }
                R.yaw = best;
            }
        }
        return R.yaw == null ? null : { yaw: R.yaw, k: ROOMY.k };
    }
    /** How far behind her, on the floor, the lens could stand if she were seen toward `yaw`. */
    gapBehind(yaw) {
        const F = ctx.cam.free, L = this.lulu.obj.position, cp = Math.cos(F.pitch), r = this.camClip(RV2.set(L.x, L.y + ORBIT.look, L.z), -Math.sin(yaw) * cp, Math.sin(F.pitch), -Math.cos(yaw) * cp, 3);
        return (typeof r === "number" ? r : r.d) * cp;
    }
    /** The lens stands at the wall, right at her head, and she isn't going anywhere (ROOMY.pin). */
    pinned(cam) {
        const L = this.lulu.obj.position, P = ROOMY.pin, near = q => q && Math.hypot(q.x - L.x, q.z - L.z) < P.door;
        return Math.hypot(cam.position.x - L.x, cam.position.z - L.z) < P.hd && Math.hypot(this.vel.x, this.vel.z) < WALLEASE.still
            && Math.hypot(input.moveX || 0, input.moveY || 0) < 0.2 && !near(this.spots.door) && !this.hots.some(h => h.id === "door" && near(h));
    }
    /** The share of the screen her body's box (0.7 × 1.75 × 0.7 m) covers through `cam` (0–1). */
    coverOf(cam) {
        const o = this.lulu.obj.position;
        cam.updateMatrixWorld();
        let x0 = 1, x1 = -1, y0 = 1, y1 = -1;
        for (const dx of [-0.35, 0.35]) for (const dz of [-0.35, 0.35]) for (const y of [0, 1.75]) {
            V2.set(o.x + dx, o.y + y, o.z + dz).project(cam);
            if (V2.z > 1) return 1;
            x0 = Math.min(x0, V2.x); x1 = Math.max(x1, V2.x); y0 = Math.min(y0, V2.y); y1 = Math.max(y1, V2.y);
        }
        const cl = a => Math.max(-1, Math.min(1, a));
        return Math.max(0, cl(x1) - cl(x0)) * Math.max(0, cl(y1) - cl(y0)) / 4;
    }
    /** Lulu herself see-through (a < 1) or solid again (her own materials back; `drop`: the room is going). */
    fadeSelf(a, drop = false) {
        const o = this.lulu && this.lulu.obj;
        if (!o) return;
        this.selfFaded = fadeObj(o, a, drop);
    }
    /** 🎥 People in the way (ci/roomcam): anyone closer than PEOPLE_FADE.lens to the lens, or standing on the line from it
     *  to her head, fades out (eased), like the furniture does; solid again once clear. `drop`: the room is going. */
    fadePeople(dt, drop = false) {
        // (ci/polish4: a scene that holds its own shot — the Kollege's class — says where its eye is and what it frames:
        //  rt.lensAt { f, eye, to: [points] }, fresh this frame or the last; the line is to its first subject)
        const LA = this.lensAt && ctx.frames - this.lensAt.f <= 1 ? this.lensAt : null;
        const cam = LA ? LA.eye : this.set.camera.position, L = LA && LA.to && LA.to[0] ? { x: LA.to[0].x, y: LA.to[0].y - 1.35, z: LA.to[0].z } : this.lulu.obj.position;
        const hx = L.x, hy = L.y + 1.35, hz = L.z, sx = hx - cam.x, sz = hz - cam.z, S2 = sx * sx + sz * sz, SL = Math.sqrt(S2);
        const lens = LA ? null : this.set.camera, dHer = Math.hypot(sx, sz);
        const who = this.active && this.active.who && this.byId[this.active.who], nw = this.near && this.near.who && this.byId[this.near.who], tk = ctx.dialogOpen ? this.talker : null;      // (tk: whoever is speaking, if the ✋ was somebody else's — the casino's host at the private table)
        if (lens) lens.updateMatrixWorld();
        // (…and the other players in here, features/together: a friend a step behind her was a head as wide as the phone)
        for (const q of this.others && this.others.length ? this.people.concat(this.others) : this.people) {
            const o = q.p && q.p.obj;
            if (!o) continue;
            let want = 1;
            if (!drop && o.visible && !(LA && LA.keep && LA.keep.includes(o))) {
                const px = o.position.x, pz = o.position.z, top = o.position.y + 1.75 * (o.scale.y || 1);
                const dy = cam.y > top ? cam.y - top : cam.y < o.position.y ? o.position.y - cam.y : 0;
                if (Math.hypot(px - cam.x, pz - cam.z, dy) < (LA && LA.r || PEOPLE_FADE.lens)) want = PEOPLE_FADE.to;
                else if (S2 > 0.25) {
                    const t = ((px - cam.x) * sx + (pz - cam.z) * sz) / S2;
                    // (on the line, nearer the lens than her by half a metre, and the line passes below their head)
                    if (t > 0 && t < 1 - 0.5 / SL && cam.y + (hy - cam.y) * t < top + 0.1 && Math.hypot(cam.x + sx * t - px, cam.z + sz * t - pz) < PEOPLE_FADE.line) want = PEOPLE_FADE.to;
                }
                if (want === 1 && lens && q !== who && q !== nw && q !== tk && Math.hypot(px - cam.x, pz - cam.z) < dHer - PEOPLE_FADE.ahead) {
                    const cv = coverBox(lens, px, o.position.y, top, pz);
                    if (cv > PEOPLE_FADE.cover || (cv > PEOPLE_FADE.seen && coverBox.h > PEOPLE_FADE.tall)) want = 0;
                }
            }
            q.camA = q.camA == null ? 1 : drop ? 1 : q.camA + (want - q.camA) * Math.min(1, dt * PEOPLE_FADE.k);
            if (drop || q.camA < 0.985 || o.userData.fadedNow) fadeObj(o, q.camA, drop);
        }
    }
    /** 🎥 THE USE SHOT (ci/roomcam; the coordinator from roomprops' pictures: at the jukebox the lens sat in the back of her
     *  head, at the mirror a customer's head filled the frame): while she uses a thing (usables: rt.useShot, ~2.8 s) or sits
     *  (rt.data.sitting), the camera swings to the side of the room with space and frames HER + THE THING — her back 3/4
     *  and the thing beside her, or a seat from in front; the pivot leans toward the thing. The player's own look always
     *  wins (a look = the shot lets go, no ease back); afterwards it eases back to the yaw it had. A chat / a look-at keeps
     *  its own framing. → { dist, piv } or null. */
    useFrame(dt) {
        const F = ctx.cam.free, C = this.camShot || (this.camShot = { on: false, back: 0 });
        const S = this.useShot, L0 = this.lulu.obj.position;
        if (S && S.t > 0) S.t -= dt;
        // (she walked off from the thing: the shot lets go now — it never steers the camera while she's on her way)
        if (S && S.t > 0) { if (S.x == null) { S.x = L0.x; S.z = L0.z; } else if (Math.hypot(L0.x - S.x, L0.z - S.z) > 0.6) S.t = 0; }
        const sit = this.data.sitting || null;
        const u = sit || (S && S.t > 0 ? S.u : null);
        if (!u || this.active || this.focusAt || ctx.dialogOpen || this.mode) {
            if (C.on) { C.on = false; C.back = C.looked ? 0 : SHOT.back; C.u = null; }
            if (C.back > 0) {
                // (never faster than SHOT.spin: from the far side of her, over 100 degrees round, it whipped back a metre a frame. The clock waits for it)
                const go = wrapAngle(C.yaw0 - F.yaw) * Math.min(1, dt * 3.2), most = SHOT.spin * dt;
                if (Math.abs(go) <= most) C.back -= dt;
                if (F.idle > 0.25) F.yaw += Math.max(-most, Math.min(most, go)); else C.back = 0;
            }
            return null;
        }
        const L = this.lulu.obj.position;
        if (!C.on) { C.yaw0 = C.back > 0 ? C.yaw0 : F.yaw; C.looked = false; }
        if (!C.on || C.u !== u) { C.on = true; C.u = u; C.pick = 0; C.side = 0; C.back = 0; }
        if (F.idle < 0.25) C.looked = true;      // (the player looked: the camera is theirs again)
        // where the thing is, and which way the shot looks
        let base, ks, piv = C.piv || (C.piv = new THREE.Vector3());
        piv.copy(L);
        if (sit) { base = yawOf(this.lulu.obj) + Math.PI; ks = SHOT.sit; }
        else {
            const o = u.obj || u.part;
            // (a thing merged into the room's kit — the lanes' jukebox — has no object: it's what she faces, an arm's length on)
            if (o && o.getWorldPosition) o.getWorldPosition(V2);
            else { const h = yawOf(this.lulu.obj); V2.set(L.x + Math.sin(h) * 0.6, 0, L.z + Math.cos(h) * 0.6); }
            const dx = V2.x - L.x, dz = V2.z - L.z, d = Math.hypot(dx, dz);
            base = d > 0.15 ? Math.atan2(dx, dz) : yawOf(this.lulu.obj);
            ks = SHOT.use;
            if (d > 0.15) { const m = Math.min(SHOT.lean, d * 0.45) / d; piv.x += dx * m; piv.z += dz * m; }
        }
        // (pick the side with space — again every ~0.6 s; the side it's on is kept unless the other has clearly more)
        if ((C.pick -= dt) <= 0) {
            C.pick = 0.6;
            const tgt = { x: piv.x, y: L.y + ORBIT.look, z: piv.z }, cp = Math.cos(F.pitch), sp = Math.sin(F.pitch);
            const room = y => Math.min(SHOT.want, this.camClip(tgt, -Math.sin(y) * cp, sp, -Math.cos(y) * cp, SHOT.want * 1.3).d);
            // (…and around people: a side whose lens would stand in someone, or look through them at her, scores less)
            const crowd = (y, r) => {
                const cx = tgt.x - Math.sin(y) * cp * r, cz = tgt.z - Math.cos(y) * cp * r;
                let n = 0;
                for (const q of this.people) {
                    const o = q.p && q.p.obj;
                    if (!o || !o.visible) continue;
                    const px = o.position.x - cx, pz = o.position.z - cz, sx = L.x - cx, sz = L.z - cz, S2 = sx * sx + sz * sz || 1;
                    const t = Math.max(0, Math.min(1, (px * sx + pz * sz) / S2));
                    const dl = Math.hypot(px, pz);
                    // (in the lens / on the line to her: a full mark; big in a corner of the picture — under 2 m: half)
                    if (dl < 1.2 || (t < 0.85 && Math.hypot(px - sx * t, pz - sz * t) < 0.45)) n++;
                    else if (dl < 2.0) n += 0.5;
                }
                return n;
            };
            let best = null;
            ks.forEach((k, i) => {
                for (const sg of k ? [1, -1] : [1]) {
                    const y = base + sg * k, r = room(y);
                    const score = Math.min(r, SHOT.min + 0.6) - i * 0.12 + (C.side === sg ? 0.25 : 0) + (r >= SHOT.min ? 1 : 0) - crowd(y, r) * 0.7;
                    if (!best || score > best.score) best = { y, r, sg, score };
                }
            });
            C.yaw = best.y; C.side = best.sg; C.dist = Math.max(SHOT.min, Math.min(SHOT.want, best.r));
        }
        if (!C.looked) F.yaw = F.yaw + wrapAngle(C.yaw - F.yaw) * Math.min(1, dt * SHOT.k);
        return { dist: C.dist, piv };
    }
    /** Which over-the-shoulder offset (rad) has room for the camera behind her, looking along `to` (re-checked every
     *  ~10 frames; the side it's on is kept unless the other has clearly more room). */
    shoulderOff(to, dist) {
        const S = this.sh || (this.sh = { t: 0, off: 0, to: 0 });
        if (S.t-- > 0 && Math.abs(wrapAngle(S.to - to)) < 0.2) return S.off;
        S.t = 10; S.to = to;
        const L = this.lulu.obj.position, tgt = { x: L.x, y: L.y + ORBIT.look, z: L.z }, p = ctx.cam.free.pitch, cp = Math.cos(p), sp = Math.sin(p);
        const room = a => { const r = this.camClip(tgt, -Math.sin(a) * cp, sp, -Math.cos(a) * cp, dist * 1.3); return r.d; };
        const side = Math.sign(wrapAngle(ctx.cam.free.yaw - to)) || 1;
        const here = room(to + side * SHOULDER), there = room(to - side * SHOULDER);
        const best = there > here + 0.4 ? -side : side, d = Math.max(here, there);
        S.off = d >= 2.4 ? best * SHOULDER : 0;
        return S.off;
    }
    /** Everything the camera had faded out of its way is solid again (a room that takes the camera itself: camFn; leaving). */
    clearFades() { if (this.someGone) { for (const [o, f] of this.someGone) { o.material = f.m0; for (const m of f.ms) m.dispose(); } this.someGone.clear(); } if (this.faded) { for (const [o, f] of this.faded) { o.visible = true; o.material = f.m0; for (const m of f.ms) m.dispose(); } this.faded.clear(); } }
    /** The fixed shot steps back on an upright screen — 1.6 times — and stood behind the front wall of a room that has one: a beam ran across her head.
     *  `to` comes in along the line from her until the room's shell is no longer between them (furniture fades / may stand there). */
    shellClip(to, snap) {
        if (!this.root) return;
        const L = this.lulu.obj.position, S = this.shellC || (this.shellC = { n: 0, k: 1 });
        RV.set(L.x, L.y + 1.5, L.z); RD.copy(to).sub(RV); const len = RD.length(); if (len < 2) return;
        if (snap || S.n++ % 5 === 0) {
            const shell = h => { if (!h.object.isMesh || !there(h.object) || (this.fadeable(h.object) && !this.wallLike(h.object))) return false; const m = h.object.material; return !((Array.isArray(m) ? m[0].opacity : m.opacity) < 0.5); };
            S.k = 1;
            for (const y of [1.5, 0.9]) {          // (her head, her waist)
                // (seen from the lens first: a wall drawn on its inside only hides nothing from out there)
                RV2.set(L.x, L.y + y, L.z); RAY.set(to, RD2.copy(RV2).sub(to).normalize()); RAY.near = 0.02; RAY.far = to.distanceTo(RV2) - 0.3; if (!this.rayNow().some(shell)) continue;
                RAY.set(RV2, RD2.negate()); RAY.near = 0.3; RAY.far = to.distanceTo(RV2); const h = this.rayNow().find(shell);
                if (h) S.k = Math.min(S.k, Math.max(1.2, h.distance - LIFT_IN) / len);
            }
        }
        if (S.k < 1) to.copy(RV).addScaledVector(RD, S.k);
    }
    updateCamera(dt, snap) {
        // (camFn(rt, dt, snap) → true: the room holds the camera itself for now — features/broadway: her seat at a show)
        if (this.camFn && this.camFn(this, dt, snap)) { if (this.selfFaded) { this.selfA = 1; this.fadeSelf(1); } if (this.camFn && this.camFn.fades) this.fadeOccluders(); return; }      // (camFn.fades: what stands between that lens and her fades as it does for the room's own — a mirror)
        if (this.orbitOn()) return this.orbitCamera(dt, snap);
        if (this.selfFaded) { this.selfA = 1; this.fadeSelf(1); }      // (a mini-game's / a fixed camera's shot: she's solid)
        if (this.orbiting) { this.orbiting = false; if (ctx.cam && ctx.cam.free) ctx.cam.free.release(); }
        const cam = this.set.camera, L = this.lulu.obj.position, C = this.def.cam || {};
        const aspect = window.innerWidth / Math.max(1, window.innerHeight);
        const k = aspect < 0.7 ? 1.6 : aspect < 1.05 ? 1.3 : 1;
        let dist = (C.dist || 7.4) * k, height = (C.height || 4.6) * k;
        const lk = 1 - Math.exp(-dt * 5);
        this.look.x += ((input.lookX || 0) * 0.75 - this.look.x) * (snap ? 1 : lk);
        this.look.y += ((input.lookY || 0) * 1.6 - this.look.y) * (snap ? 1 : lk);
        V.copy(L);
        if (C.centerZ != null) V.z += (C.centerZ - V.z) * (C.centerK != null ? C.centerK : 0.5);   // (a wide room: frame its middle, not just her)
        if (this.focusAt) { V.lerp(this.focusAt, 0.45); dist *= 0.78; height *= 0.82; }
        else if (this.active && !this.mode) {
            const who = this.active.who && this.byId[this.active.who];
            V2.set(who ? who.p.obj.position.x : this.active.x, 0, who ? who.p.obj.position.z : this.active.z);
            V.lerp(V2, 0.4); dist *= 0.84; height *= 0.86;
        }
        const B = this.bounds, m = C.clampX != null ? C.clampX : 2.2;
        V.x = clamp(V.x, Math.min(0, B.x0 + m), Math.max(0, B.x1 - m));
        const yaw = this.yaw + this.look.x;
        V2.set(V.x + Math.sin(yaw) * dist, V.y + height + this.look.y, V.z + Math.cos(yaw) * dist);
        this.shellClip(V2, snap);
        const pk = snap ? 1 : 1 - Math.exp(-dt * 3.2);
        cam.position.lerp(V2, pk);
        V.y += C.lookY != null ? C.lookY : 0.9;
        if (snap) this.camLook.copy(V); else this.camLook.lerp(V, 1 - Math.exp(-dt * 4));
        cam.lookAt(this.camLook);
    }
}
