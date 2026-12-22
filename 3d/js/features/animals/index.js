// ─────────────────────────────────────────────────────────────────────────
//  features/animals — 🐐 THE ANIMALS GET OUT (roadmap 89, ci/animals; the owner, 2026-12-22: "figure out how to integrate the farm
//  and animals more with the game"). Plan + the audit: 3d/docs/next/ci-animals.md.
//
//  A GOAT AT HER SIDE: lent by Yankel for the day, her own from the pen, or the loose one on the avenue (she takes the rope). It is a
//  GUEST in the pets' one slot (pets/index.js › setGuest), so it walks, rides in the car, comes into rooms and shows on every
//  player's screen the way a pet does. mind.js = what it's thinking (paper; standing on cars) · paper.js = LOST GOAT posters + the
//  signs it eats · doors.js = every room answers an animal, hers or a guest · stray.js = the loose one, on the world clock.
//  ctx.animals = { on, along(), take(name, from), home(), malka(obj), debug }.  3D save: "animals" { g: { n, from, day } }
//  Events: animals:along { name, from } · animals:home · animals:ate { key, kind } · animals:answer { room, kind }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { choose } from "../../core/dialog.js";
import { NAMES } from "../pets/data.js";
import { W, worldApi } from "../pets/world.js";
import { YANKEL_ROWS, isRest, liveDebug as FARM } from "../farm/live.js";
import { floater } from "../foot/bubbles.js";
import { voice } from "../farm/voices.js";
import { SWITCH, GOATS, TUNE, L, LL } from "./data.js";
import * as PAPER from "./paper.js";
import { M, think, herSay, bleat, climbErrand, eatErrand, carNear } from "./mind.js";
import { current } from "../interiors/engine.js";
import { doorsTick, staysOut, D } from "./doors.js";
import { strayTick, slot, ST } from "./stray.js";
import { looseTick, layFor, outNow, isOut, wire, news, dayNo, drop, LS } from "./loose.js";
import { HZ } from "./hazards.js";
import { CHAT_EXTRA } from "../react/index.js";
import { petMind, dogOdds, JB } from "./jobs.js";
import { parrotTick, hear, repeat, PR } from "./parrot.js";
import { gooseMind, gooseMenu, gooseTick, guard, guards, call, post, GS } from "./goose.js";
import { cityTick, hensOut, eggsBy, CT } from "./city.js";
import { localsTick, outHere, ziskindHelps, garbage, LC, dropLocals, spotsNow, actLocal } from "./locals.js";
import { toShow, fansTick, showNews, showOpen, SW } from "./show.js";
import { MALKA, GOOSE } from "./jobs-data.js";

const pickOf = a => a[Math.floor(Math.random() * a.length)], fill = (t, name) => t.replace(/\{name\}/g, name);
const S = store("animals", { g: null }); LS.store = S;
const dina = () => !!(ctx.G && ctx.G.mode === "dina");
export const isOn = () => SWITCH.on && !!ctx.pets && ctx.pets.on() && !dina();
const dayKey = () => { const d = ctx.worldDate ? ctx.worldDate() : new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
/** The guests by name: which species, which look, which of the farm's herd. */
const GUEST = Object.assign({}, ...Object.entries(GOATS).map(([n, g]) => ({ [n]: { sp: "goat", look: g.look, id: g.id } })), { [GOOSE.name]: { sp: "goose", look: "white", id: "ganz" } });
const spOf = n => (GUEST[n] ? GUEST[n].sp : "goat");
const RT = { leaving: null, street: 6, back: 8, sent: 0, t: 0 };

/** The goat with her: { name, from } | null. */
export const along = () => { const p = isOn() && ctx.pets.active(); return p && p.guest ? { name: p.name, species: p.species, from: S.g ? S.g.from : "" } : null; };
function wear() {
    const g = S.g;
    if (!g || !isOn()) { if (ctx.pets && ctx.pets.active() && ctx.pets.active().guest) ctx.pets.setGuest(null); return false; }
    const sp = spOf(g.n), i = NAMES[sp].indexOf(g.n); if (i < 0) { S.g = null; return false; }
    return ctx.pets.setGuest({ sp, look: g.look || (GUEST[g.n] || {}).look || "white", name: i });
}
/** A goat comes along. from: "yankel" (for the day) | "street" (for the day) | "pen" (her own: as long as she likes). at: { x, z, h } where it stands. */
export function take(name, from = "yankel", at = null) {
    if (!isOn() || NAMES[spOf(name)].indexOf(name) < 0) return false;
    worldApi.endErrand(); if (name === GOOSE.name && post()) S.post = null;
    S.g = { n: name, from, day: dayKey(), look: (GUEST[name] || {}).look || "white" }; saveSoon();
    const ok = wear(); M.hungry = 4; M.climbCd = 3; RT.street = 5;
    if (ok && at) RT.at = at;
    emit("animals:along", { name, from });
    return ok;
}
/** …and it goes home: `walk` = off down the street on its own legs (it knows the way). */
export function home(walk = false) {
    const c = W.comp, a = along(); if (!a) return false;
    if (walk && c && W.where === "foot") { worldApi.endErrand(); W.errand = leaveErrand(); return true; }
    S.g = null; saveSoon(); ctx.pets.setGuest(null); emit("animals:home", { name: a.name });
    return true;
}
function leaveErrand() {
    let t = 0, dir = null;
    return { kind: "leave", step(dt, her, c) {
        t += dt; if (!dir) dir = Math.atan2(c.x - her.x, c.z - her.z);
        if (t < 0.9) { c.animal.lookAt(null); c.face(her.x, her.z, dt); c.animal.set("idle"); return true; }
        c.goto(c.x + Math.sin(dir) * 9, c.z + Math.cos(dir) * 9, 4.6, dt, 0); c.animal.move(c.v);
        if (t > 5.5 || Math.hypot(c.x - her.x, c.z - her.z) > 24) { setTimeout(() => home(false), 0); return false; }
        return true;
    } };
}

// ── ✋ on it ──
W.guestMenu = async (p, c) => {
    if (p.sp === "goose") return gooseMenu(p, c);
    const name = ctx.pets.active().name, i = await choose(name, pickOf(L.menu), ["🤚 Scratch his chin", "👉 Send him home", "✖ Never mind"], { emoji: "🐐", portrait: false });
    if (!W.comp || W.comp !== c || !along()) return;
    if (i === 0) { if (W.errand && W.errand.kind === "climb") { bleat(c); worldApi.heart(3); } else { worldApi.doPet(p); voice("meh", c.group); } }
    else if (i === 1) { const l = pickOf(L.home); herSay(fill(l, name)); home(true); }
};
W.mind = (dt, her, c, p, rt) => { if (p && isOn()) W.errand = p.sp === "goose" ? gooseMind(dt, her, c, p, rt) : p.guest ? think(dt, her, c, p, rt) : petMind(dt, her, c, p, rt); };

/** What this town has decided about goats (features/bigidea): "banned" | "mow" | "". */
export function goatLaw() { try { const t = ctx.town && ctx.town.id, r = ctx.bigidea && ctx.bigidea.on ? ctx.bigidea.going().filter(g => g.st === "stands" && g.town === t) : []; return r.some(g => g.idea.do === "ban" && g.idea.what === "goats") ? "banned" : r.some(g => g.idea.what === "goatmow" && g.idea.do !== "close") ? "mow" : ""; } catch (e) { return ""; } }
// ── the street answers ──
W.street = (dt, c, p) => {
    if (p && p.sp === "goose") return;      // (she does her own talking: goose.js)
    if (ctx.engaged && ctx.engaged()) return;
    RT.street -= dt; RT.back -= dt;
    const H = ctx.homes; if (!H || !H.pedNear) return;
    const busy = W.errand && W.errand.kind;
    if (RT.back <= 0) {      // (it comes up beside somebody: they make room)
        const q = H.pedNear(c.x, c.z, 2.3, q => q.kind === "walker" && q.look !== "kid" && q.type !== "dog");
        RT.back = 0.7;
        if (q) { RT.back = 14; q.flee(c.x, c.z, 2.2, 0.55); q.face(c.x, c.z, 3); q.say(pickOf(L.back), 2.4); c.animal.lookAt(null); RT.street = Math.max(RT.street, 5); D.seen++; }
    }
    if (RT.street <= 0) {
        const kid = Math.random() < 0.45 && H.pedNear(c.x, c.z, TUNE.streetR, q => q.look === "kid"), q = kid || H.pedNear(c.x, c.z, TUNE.streetR + (busy ? 4 : 0), q => q.kind !== "bike" && q.type !== "dog");
        RT.street = q ? TUNE.streetGap[0] + Math.random() * (TUNE.streetGap[1] - TUNE.streetGap[0]) : 1.5;
        if (q) { q.face(c.x, c.z, 4); { const law = Math.random() < 0.5 ? goatLaw() : ""; q.say(pickOf(law ? L.law[law] : q.look === "kid" ? L.kid : L.street), 2.8); } D.seen++; try { H.stare(9, 3); } catch (e) { /* nobody out */ } }
    }
};

// ── Yankel lends one ──
let rowsIn = false;
function yankelRows() {
    if (!isOn()) return [];
    const a = along(), out = [];
    if (a && a.species === "goose") return [{ label: GOOSE.back, run: async () => { home(false); return pickOf(GOOSE.backSay); } }];
    if (a) return [{ label: fill(a.from === "pen" ? L.yankel.back.replace("Here's", "Put") : L.yankel.back, a.name), run: async () => { home(false); return fill(pickOf(L.yankel.backSay), a.name); } }];
    out.push({ label: L.yankel.ask, run: async () => {
        const names = Object.keys(GOATS).filter(n => !gone(GOATS[n].id)), i = await choose("Farmer Yankel", L.yankel.which, [...names, "✖ None"], { emoji: "👨‍🌾" });
        if (!names[i]) return null;
        take(names[i], "yankel"); return fill(pickOf(L.yankel.give), names[i]);
    } });
    if (!gone(GUEST[GOOSE.name].id)) out.push({ label: GOOSE.ask, run: async () => { take(GOOSE.name, "yankel"); return pickOf(GOOSE.give); } });
    for (const g of ctx.farm.pen().animals) if (g.kind === "goat") out.push({ label: fill(L.yankel.own, g.name), run: async () => { take(g.name, "pen"); return L.yankel.ownSay; } });
    return out;
}
/** Is this animal of the farm's herd out (with her, on the avenue, with a player she can see)? The herd doesn't draw it twice. */
export function gone(id) {
    if (!isOn()) return false;
    const is = n => GUEST[n] && GUEST[n].id === id, a = along(); if (id === GUEST[GOOSE.name].id && post()) return true;
    if ((a && a.from !== "pen" && is(a.name)) || (ST.name && is(ST.name))) return true;
    if (isOut(id)) return true;
    return !!ctx.pets.guests && ctx.pets.guests().some(is);
}

/** Malka is writing; the goat is in the car. → "eaten" (she gives up) | "again" (she has another pad) | null (no goat). crime/corrupt.js asks. */
export async function malka(who) {
    const c = W.comp, pet = isOn() ? ctx.pets.active() : null; if (isOn() && !(pet && c && (W.where === "car" || (c.shoulder && ctx.state === "playing")))) return ziskindHelps(who); if (!pet || !c || !(W.where === "car" || (c.shoulder && ctx.state === "playing"))) return null;
    if (pet.species !== "goat") {      // (a rabbit's ears, a cat on her pad, a bird that says it all: jobs-data.js › MALKA)
        const R = MALKA[pet.species]; if (!R) return null; const F = ctx.animals.debug.force.malka, up = F != null ? F : Math.random() < R.up;
        c.animal.set(pet.species === "goose" ? "hiss" : c.animal.clips.speak ? "speak" : "ride", { restart: true, once: pet.species !== "goose", then: "ride" }); c.chewT = 1.8; if (pet.species === "goose") voice("honk", c.group); else worldApi.voice(pet.species);
        emit("animals:job", { job: "malka", sp: pet.species, up }); await new Promise(r => setTimeout(r, ctx.skipping ? 0 : 900));
        return { up, line: pickOf(up ? R.yes : R.no) };
    }
    c.animal.set("chew"); c.chewT = 2.6; if (who) { const v = who.position; M.scraps.puff(ctx.scene, v.x, 1.35, v.z, 7); }
    M.ate++; emit("animals:ate", { key: "malka", kind: "malka" });
    const up = ctx.animals.debug.force.malka != null ? ctx.animals.debug.force.malka : Math.random() < TUNE.malkaGivesUp;
    await new Promise(r => setTimeout(r, ctx.skipping ? 0 : 900));
    return { up, line: pickOf(up ? L.malka.up : L.malka.again) };
}

// ── every frame ──
let booted = false, slow = 0;
hook("tick", dt => {
    if (ctx.paused) return;
    const live = isOn();
    if (!booted) { if (!ctx.pets || !ctx.foot) return; booted = true; if (live) wear(); }
    if (!rowsIn && live) { rowsIn = true; YANKEL_ROWS.push(yankelRows); }
    M.scraps.update(dt);
    if (W.comp && W.comp.chewT > 0) W.comp.chewT -= dt;
    if (RT.at && W.comp && W.where === "foot" && along()) { W.comp.place(RT.at.x, RT.at.z, RT.at.h); RT.at = null; }
    if (ctx.animals.debug.eachTick) ctx.animals.debug.eachTick(dt);      // (tests: a player who walks)
    HZ.list.length = 0; if (live) { looseTick(dt); if (ST.comp && !ST.comp.up) HZ.list.push({ x: ST.comp.x, z: ST.comp.z, r: 0.4, what: "goat" }); }
    gooseTick(dt, live); if (live) { parrotTick(dt); cityTick(dt); localsTick(dt); fansTick(dt); } else if (LC.live.size) dropLocals();
    if ((slow -= dt) > 0) { if (live) { strayTick(dt); doorsTick(dt); } return; }
    slow = 0.4;
    PAPER.tick(live && ctx.state !== "interior");
    if (live) { strayTick(dt); doorsTick(dt); }
    // (lent for the day: tomorrow it's back at the farm; nothing said, nothing lost)
    if (S.g && S.g.from !== "pen" && S.g.day !== dayKey() && !(ctx.engaged && ctx.engaged()) && ctx.state !== "interior") home(false);
});
on("run:start", () => { if (isOn()) wear(); });
on("animals:brake", e => { if (ctx.paused || !isOn()) return; const l = LL.brake[e.what]; if (l && ctx.banter && ctx.banter.say) try { ctx.banter.say(pickOf(l)); } catch (err) { /* quiet */ } });
CHAT_EXTRA.push(day => { const n = news(); return isOn() && n && Math.abs((n.day | 0) - dayNo()) <= 1 && (LL.news[n.kind] || showNews(n)) ? [{ day, who: "kvetchman", text: LL.news[n.kind] || showNews(n), paper: true }] : []; });

// ── other players: a goat ate it there too (one small event a meal) ──
on("animals:ate", e => { if (!e || e.kind === "malka") return; try { if (ctx.mp && ctx.mp.event && ctx.mp.connected) { ctx.mp.event("goat", { k: String(e.key).slice(0, 40) }); RT.sent++; } } catch (err) { /* offline */ } });
on("mp:event", e => { if (!e || e.k !== "goat" || !e.d || !isOn() || e.late) return; const s = PAPER.byKey(String(e.d.k || "")); if (s) PAPER.eat(s); });

ctx.animals = {
    get on() { return isOn(); }, along, take, home, gone, malka, staysOut, slot, layFor, outNow, wire,
    guard, guards, call, post, hear, outHere, toShow,
    /** Every animal out on this screen right now: [{ x, z, r, what }] (features/ruckus: nobody flies into one). */
    around() { const o = HZ.list.map(h => ({ x: h.x, z: h.z, r: h.r, what: h.what })), c = W.comp; if (c && W.where === "foot") o.push({ x: c.x, z: c.z, r: 0.45, what: c.sp }); if (ctx.pets.netDebug) for (const p of ctx.pets.netDebug().pups) if (!p.attached && p.visible) o.push({ x: p.x, z: p.z, r: 0.45, what: p.sp }); return o; },
    debug: { goatLaw, SW, showOpen, LC, garbage, spotsNow, actLocal, CT, hensOut, eggsBy, JB, PR, GS, dogOdds, repeat, LS, HZ, drop, S, SWITCH, M, D, ST, RT, PAPER, W, force: {}, isRest, FARM, room: () => current(), climb: (o = {}) => { const c = W.comp, K = c && carNear(c.x, c.z, o.r || 12); if (K) W.errand = climbErrand(K, o); return K && { hood: K.hood, roof: K.roof, hers: !!K.hers }; }, eatErrand, floater },
};
