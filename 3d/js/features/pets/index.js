// ─────────────────────────────────────────────────────────────────────────
//  features/pets — 🐾 PETS (roadmap 65, ci/pets; the owner, 2026-12-11: "let's work on adding a pet store and system in place.
//  Must be viewable for all players. Must be integrated nicely. Maybe even combine the farmer system.")
//
//  THE PET SYSTEM: what she owns (≤ TUNE.cap; ONE comes along, the rest stay home), picked names, a light mood (food +
//  attention; a neglected pet sulks and "Ima fed it" — it never dies, runs away or is taken; nothing on Shabbos / Yom Tov),
//  tricks learnt over real days, things to wear that everyone sees. Money only goes IN (adoption, food, toys, clothes).
//  The pet store is `features/pets/store/` (ci/petstore) and the farm's animals are `features/farm/` (ci/farm): both build on
//  `ctx.pets` (below) + the animal kit `rig.js`. Plan + API contract + what's left: 3d/docs/next/ci-pets.md.
//
//  Behind THE SWITCH (data.js › SWITCH): `?pets=1` / `?pets=0`; a test page only with `&enable=…pets…`. Never in Dina's mode.
//  Files: data.js (every number, name, price) · rules.js (pure: the save, mood, tricks, the wire form) · index.js (this).
//  Events: pets:adopt { pet } · pets:active { pet | null } · pets:give { item, pet } · pets:buy { item, price } ·
//          pets:fed { pet, item } · pets:mood { pet, feeling } · pets:trick { pet, trick, learnt } · pets:ima { pets }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { buyExtra, canPay } from "../garage/buy.js";
import { hebrewOf, isYomTov } from "../seasons/calendar.js";
import { SWITCH, TUNE, SPECIES, SPECIES_ORDER, LOOKS, NAMES, ITEMS, ITEM_ORDER, TRICKS, COMES, FIRSTS, SIZE } from "./data.js";
import * as R from "./rules.js";
import { isNative } from "../native/cap.js";
import { makeAnimal, makeHerd, defineAnimal, animalDef, clipsOf, bakePose, KIT } from "./rig.js";
import "./shapes.js";

// ── THE SWITCH ──
const Q = typeof location !== "undefined" ? location.search : "";
const QS = new URLSearchParams(Q).get("pets");
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (ctx.TEST && QS == null) SWITCH.on = /[?&]enable=[^&]*\bpets\b/.test(Q);

const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || !!G.dina || /^dina/.test(ctx.state || ""); };
/** Are pets part of the game on this page? (The store / the farm ask this before offering anything.) */
export const isOn = () => SWITCH.on && (SWITCH.app || !isNative());      // (THE APP BRAKE: inside the iPhone app only when data.js says so — no query can turn it on there)
/** … and right now (never in Dina's mode)? */
export const live = () => isOn() && !dina();

// ── the save ──
export const S = R.mend(store("pets", R.blank()));

// ── the day ──
let fakeToday = "";
const today = () => fakeToday || R.dayKey(new Date());
/** Shabbos / Yom Tov on that calendar day: nothing needs doing, nothing slips. */
export function restDay(key) {
    try {
        const [y, m, d] = key.split("-").map(Number);
        const date = new Date(y, m - 1, d, 12);
        if (date.getDay() === 6) return true;
        const h = hebrewOf(date);
        return !!(h && isYomTov(h.m, h.d));
    } catch (e) { return false; }
}
/** Roll every pet into today (mood slips for the days away; Ima fed the sulkers). Cheap; called at boot, at a run's start
 *  and from the pure API. → the pets Ima fed (their line is said once, by features/pets' home part). */
export function rollDay() {
    const t = today(), fed = [];
    for (const p of S.list) {
        const before = R.feeling(p);
        const r = R.newDay(p, t, restDay);
        if (r.ima) fed.push(p);
        if (r.days && R.feeling(p) !== before) emit("pets:mood", { pet: view(p), feeling: R.feeling(p) });
    }
    if (fed.length) { S.ima = t; emit("pets:ima", { pets: fed.map(view) }); }
    if (fed.length || S.list.some(p => p.day === t)) saveSoon();
    return fed;
}

// ── what the outside sees of a pet (a copy: nobody edits the save by accident) ──
function view(p) {
    if (!p) return null;
    const sp = SPECIES[p.sp], L = LOOKS[R.lookKey(p.sp, p.look)];
    return {
        id: p.id, species: p.sp, look: p.look, lookName: L ? L.name : "", speciesName: sp.name,
        name: R.petName(p), nameIndex: p.name | 0, listName: R.listName(p), typed: !!p.cn, nameSeen: !p.cn || !!p.cnOk, canType: p.cnDay !== today(), mood: Math.round(p.mood), feeling: R.feeling(p),
        wear: Object.assign({}, p.wear), tricks: p.tricks.slice(), learning: (R.learning(p) || {}).id || "",
        comes: sp.comes, home: sp.home, guest: !!p.guest, active: activeRaw() === p, adopted: p.at || "",
    };
}
/** { neck: itemId } → { neck: { shape, col } } for the rig. */
export const wearDefs = w => { const o = {}; for (const slot of Object.keys(w || {})) { const it = ITEMS[w[slot]]; if (it) o[slot] = { shape: it.shape, col: it.col, trim: it.trim }; } return o; };
/** How big this pet stands in the world (× the kit's size): data.js › SIZE. */
export const sizeOf = (sp, look) => SIZE[sp + "." + look] || SIZE[sp] || 1;
const byId = id => S.list.find(p => p.id === id) || null;
/** 🐐 A GUEST in the pet slot (roadmap 89, features/animals): a farm animal that comes along for a while: { id: "guest", sp, look,
 *  name (index), mood, wear, tricks }. Never owned, fed or saved here; her own pet stays home meanwhile. */
export const GUEST = { p: null };
export const along = () => (live() ? GUEST.p || byId(S.active) : null);
function setGuest(g) {
    GUEST.p = g && SPECIES[g.sp] ? Object.assign({ id: "guest", look: SPECIES[g.sp].looks[0], name: 0, mood: 70, wear: {}, tricks: [], pets: 0, plays: 0, learn: {}, guest: true }, g) : null;
    emit("pets:active", { pet: view(activeRaw()) });
    return !!GUEST.p;
}
const activeRaw = along;

// ── adopting, the one that comes along ──
/** Adopt: { name: index into names(species) (default: the first unused), look, free: true = a gift (no fee) }.
 *  The fee goes through garage/buy.js (never below 0; her bank card / a regular's price work like at any till).
 *  → { ok: true, pet } | { ok: false, why: "off" | "unknown" | "full" | "name" | "poor", price } */
function adopt(speciesId, opts = {}) {
    if (!live()) return { ok: false, why: "off" };
    const sp = SPECIES[speciesId];
    // (a name she TYPED: checked here; it sits on top of a free list name, which is what others see until the server's yes)
    let typed = "", name = opts.name;
    if (typeof name === "string") { const t = R.tidyName(name), li = (NAMES[speciesId] || []).indexOf(t); if (li >= 0) name = li; else { const why = R.checkName(t); if (why) return { ok: false, why: "name", name: why }; typed = t; name = null; } }
    if (name == null) name = sp ? R.freeName(S, speciesId) : 0;
    const c = R.canAdopt(S, speciesId, opts.look, name, null);
    if (!c.ok) return c;
    if (!opts.free) {
        const r = buyExtra("pet", R.lookKey(speciesId, c.look), c.price);
        if (!r.ok) return { ok: false, why: r.why || "poor", price: c.price };
    }
    const p = R.adopt(S, speciesId, c.look, name, today());
    if (typed) { p.cn = typed; p.cnOk = 0; p.cnDay = today(); emit("pets:named", { id: p.id }); }
    saveSoon();
    emit("stat", { id: "petsAdopted", n: 1 });
    if (ctx.earn && ctx.earn.first) ctx.earn.first("pets.adopt", FIRSTS.adopt);
    emit("pets:adopt", { pet: view(p) });
    if (S.active === p.id) emit("pets:active", { pet: view(p) });
    return { ok: true, pet: view(p), price: opts.free ? 0 : c.price };
}
/** Would adopting go through? (A card greys its button with this.) coins: her pocket + what the bank would cover. */
function canAdopt(speciesId, look) {
    if (!live()) return { ok: false, why: "off" };
    const c = R.canAdopt(S, speciesId, look, null, null);
    if (c.ok && !canPay(c.price, "pet")) return { ok: false, why: "poor", price: c.price };
    return c;
}
/** Who comes along: a pet's id, or "" / null = nobody (they all stay home). A goldfish can't come: → false. */
function setActive(id) {
    if (!id) { if (S.active) { S.active = ""; saveSoon(); emit("pets:active", { pet: null }); } return true; }
    const p = byId(id);
    if (!p || !R.comesAlong(p)) return false;
    if (S.active !== p.id) { S.active = p.id; saveSoon(); emit("pets:active", { pet: view(p) }); }
    return true;
}
/** A new name: an index into names(species), a list name, or a name she TYPED (rules.js › setName: 1–14, the username
 *  filter at once, one typed change a real day; the server decides what OTHER players see — names.js).
 *  → { ok, typed } | { ok: false, why, line } */
function rename(id, name) {
    const r = R.setName(S, id, name, today());
    if (!r.ok) return Object.assign(r, { line: R.NAME_WHY[r.why] || R.NAME_WHY.refused });
    saveSoon(); emit("pets:active", { pet: view(byId(S.active)) });
    emit("pets:named", { id });
    return r;
}

// ── things: food, toys, clothes ──
/** Hand her an item FREE (a gift, a test): food → her bag (+uses), a toy / a thing to wear → owned.
 *  opts.pet = a pet id: food is fed to it right away, a thing to wear is put on it. → { ok, why? } */
function give(itemId, opts = {}) {
    if (!live()) return { ok: false, why: "off" };
    const it = ITEMS[itemId];
    if (!it) return { ok: false, why: "unknown" };
    const g = R.grant(S, itemId);
    if (!g.ok && !(g.why === "owned" && opts.pet)) return g;
    saveSoon();
    emit("pets:give", { item: itemId, pet: opts.pet || "" });
    if (opts.pet) {
        if (it.kind === "food") return feed(opts.pet, itemId);
        if (it.kind === "wear") return wear(opts.pet, itemId);
    }
    return { ok: true, count: g.count };
}
/** BUY an item at its data price (the pet store's till): pays through garage/buy.js, then give()s it.
 *  → { ok: true, price } | { ok: false, why: "off" | "unknown" | "owned" | "poor" } */
function buy(itemId, opts = {}) {
    if (!live()) return { ok: false, why: "off" };
    const it = ITEMS[itemId];
    if (!it) return { ok: false, why: "unknown" };
    if (it.kind !== "food" && S.own.includes(itemId)) return { ok: false, why: "owned" };
    const r = buyExtra("pet:" + it.kind, itemId, it.price);
    if (!r.ok) return { ok: false, why: r.why || "poor", price: it.price };
    emit("pets:buy", { item: itemId, price: it.price });
    const g = give(itemId, opts);
    return { ok: true, price: it.price, used: g };
}
/** Feed a pet from the bag (itemId omitted = the best food in the bag it eats). → { ok, mood } | { ok: false, why: "none" | "wrong" | "full" } */
function feed(id, itemId) {
    const p = byId(id || S.active);
    if (!p) return { ok: false, why: "unknown" };
    rollDay();
    const before = R.feeling(p);
    itemId = itemId || R.foodFor(S, p);
    if (!itemId) return { ok: false, why: "none" };
    const r = R.feed(S, p, itemId);
    if (!r.ok) return r;
    saveSoon();
    emit("pets:fed", { pet: view(p), item: itemId });
    if (R.feeling(p) !== before) emit("pets:mood", { pet: view(p), feeling: R.feeling(p) });
    return r;
}
/** Put something she owns on a pet (itemId "" = take everything off; { slot } = just that slot). */
function wear(id, itemId, slot) {
    const p = byId(id || S.active);
    if (!p) return { ok: false, why: "unknown" };
    const r = R.dress(S, p, itemId, slot);
    if (r.ok) { saveSoon(); emit("pets:active", { pet: view(byId(S.active)) }); }
    return r;
}
/** ✋ she petted it / played with it (the world part calls these; mood counts a few times a day). */
function petted(id) { const p = byId(id || S.active); if (!p) return 0; rollDay(); const g = R.petIt(p); bump(p, g); return g; }
function played(id) { const p = byId(id || S.active); if (!p) return 0; rollDay(); const g = R.play(p); bump(p, g); return g; }
function bump(p, g) { if (!g) return; saveSoon(); if (p.mood - g < TUNE.sulk && p.mood >= TUNE.sulk || p.mood - g < TUNE.happy && p.mood >= TUNE.happy) emit("pets:mood", { pet: view(p), feeling: R.feeling(p) }); }
/** She asks for a trick: one it knows → it does it; the one it is learning → a practice rep (learnt over real days). */
function trick(id, trickId) {
    const p = byId(id || S.active);
    if (!p) return { ok: false, why: "unknown" };
    rollDay();
    if (p.tricks.includes(trickId)) { emit("pets:trick", { pet: view(p), trick: trickId, learnt: false }); return { ok: true, knows: true }; }
    const L = R.learning(p);
    if (!L || L.id !== trickId) return { ok: false, why: "notyet" };
    const r = R.practice(p, today());
    saveSoon();
    if (r.learnt) { if (ctx.earn && ctx.earn.first) ctx.earn.first("pets.trick", FIRSTS.trick); emit("pets:trick", { pet: view(p), trick: r.learnt, learnt: true }); }
    return Object.assign({ ok: true, knows: false }, r);
}

// ── the service ──
ctx.pets = {
    /** Are pets on for this page (the switch)? */
    on: isOn,
    /** … and live right now (the switch, and not Dina's mode)? */
    live,
    /** The species she can adopt: [{ id, name, comes, home, tricks, looks: [{ id, key, name, price }], names: [..] }] */
    species: () => SPECIES_ORDER.map(id => { const s = SPECIES[id]; return { id, name: s.name, comes: s.comes, home: s.home, tricks: s.tricks, names: NAMES[id].slice(),
        looks: s.looks.map(l => ({ id: l, key: R.lookKey(id, l), name: LOOKS[R.lookKey(id, l)].name, price: LOOKS[R.lookKey(id, l)].price })) }; }),
    /** The picked names for a species (index = what she chooses + what goes over the wire). */
    names: speciesId => (NAMES[speciesId] || []).slice(),
    /** Her pets: [{ id, species, look, name, mood, feeling ("sulk" | "ok" | "happy"), wear, tricks, learning, comes, home, active }] */
    mine: () => (isOn() ? S.list.map(view) : []),
    /** The one that comes along (null = none / off / Dina's mode). */
    active: () => view(activeRaw()),
    /** How many she may own, and how many more. */
    cap: () => ({ max: TUNE.cap, left: Math.max(0, TUNE.cap - S.list.length) }),
    canAdopt, adopt, setActive, rename, setGuest,
    /** A typed name, checked as she types: → "" (fine) or a polite line. NAME_MAX = the field's length. */
    nameWhy: text => { const w = R.checkName(R.tidyName(text)); return w ? R.NAME_WHY[w] || R.NAME_WHY.refused : ""; }, NAME_MAX: R.NAME_MAX,
    /** Everything the store sells: [{ id, kind ("food" | "toy" | "wear"), name, price, for: [species], owned, count }] */
    items: () => ITEM_ORDER.map(id => { const it = ITEMS[id]; return Object.assign({}, it, { owned: it.kind !== "food" && S.own.includes(id), count: it.kind === "food" ? S.bag[id] | 0 : S.own.includes(id) ? 1 : 0 }); }),
    /** Her bag of food ({ id: feedings left }) and the toys / clothes she owns. */
    bag: () => Object.assign({}, S.bag),
    owned: () => S.own.slice(),
    buy, give, feed, wear, petted, played, trick,
    /** The tricks a pet can learn + where it is: [{ id, name, knows, learning, reps, need }] */
    tricks(id) { const p = byId(id || S.active); if (!p) return []; const L = R.learning(p); return R.tricksFor(p).map(t => ({ id: t.id, name: t.name, anim: t.anim, knows: p.tricks.includes(t.id), learning: !!L && L.id === t.id, reps: L && L.id === t.id ? p.learn.reps | 0 : 0, need: TUNE.trickReps })); },
    /** Does a pet wait at this room's door (true) or come in (false)? */
    waitsAt: roomId => { const id = String(roomId || ""); if (ctx.animals && ctx.animals.on) return ctx.animals.staysOut(id); /* (roadmap 89: every door answers an animal) */ return !COMES.some(w => id === w || id.startsWith(w)); },
    /** The world scale of a species / look (the store's pens + podium use it too). */
    sizeOf,
    rollDay,
    /** (multiplayer asks every tick) her pet for the wire: [wire, letter, dx×10, dz×10, h×100] | null — net.js */
    wireNow: () => null,
    /** A pet in a few bytes for other players, and back (rules.js). */
    toWire: R.toWire, fromWire: R.fromWire,
    /** THE ANIMAL KIT (rig.js): build any defined animal — the store's shelves, the farm, her pet. */
    kit: { makeAnimal, makeHerd, defineAnimal, animalDef, clipsOf, bakePose, KIT },
    /** One of her pets (or any species + look) as a live animal: → rig.js Animal { group, set, move, update, … } */
    make(pet, opts = {}) { const p = typeof pet === "string" ? byId(pet) : pet; if (!p) return null; const sp = p.sp || p.species; return makeAnimal(sp, Object.assign({ look: p.look, wear: wearDefs(p.wear), scale: sizeOf(sp, p.look) }, opts)); },
    debug: {
        S, SWITCH, TUNE, R,
        /** (tests) pin today: "2026-12-11" · "" = the real date */
        setDay(key) { fakeToday = key || ""; return today(); },
        /** (tests) forget every pet */
        reset() { Object.assign(S, R.blank()); saveSoon(); emit("pets:active", { pet: null }); return true; },
        coins: () => wallet.coins,
    },
};

on("run:start", () => { if (isOn()) rollDay(); });
if (isOn()) rollDay();

// the world part (lazy: these modules import this one)
import("./world.js").then(m => { ctx.pets.world = m.worldApi; }).catch(e => console.error("[pets world]", e));
import("./rooms.js").then(m => { ctx.pets.rooms = m.roomsApi; }).catch(e => console.error("[pets rooms]", e));
import("./net.js").then(m => { ctx.pets.wireNow = m.wireNow; ctx.pets.netDebug = m.netDebug; ctx.pets.guests = m.guests; }).catch(e => console.error("[pets net]", e));
import("./names.js").then(m => { ctx.pets.offerNames = m.offer; ctx.pets.namesDebug = m.namesDebug; }).catch(e => console.error("[pets names]", e));
import("./phone.js").catch(e => console.error("[pets phone]", e));
