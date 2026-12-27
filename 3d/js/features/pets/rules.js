// features/pets/rules.js — 🐾 the pet RULES, pure (no THREE, no ctx, no DOM): what a save means, mood by the day, food,
// attention, tricks learnt over real days, what she may buy, and the few bytes that describe a pet to other players.
// Test: scripts/tests3d/petsrules.js. Every number is data.js.
import { TUNE, SPECIES, WIRE_ORDER, SPECIES_ORDER, LOOKS, NAMES, ITEMS, ITEM_ORDER, TRICKS } from "./data.js";
import { blocked } from "../accounts/rules.js";      // (pure: the username blocklists — one filter for every name)

export const lookKey = (sp, look) => `${sp}.${look}`;
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dayNum = key => { const [y, m, d] = String(key).split("-").map(Number); return Math.round(Date.UTC(y, (m || 1) - 1, d || 1) / 864e5); };
export const daysBetween = (a, b) => (a && b ? dayNum(b) - dayNum(a) : 0);
export const addDays = (key, n) => { const d = new Date(dayNum(key) * 864e5 + n * 864e5); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`; };

/** A fresh, valid save. */
export const blank = () => ({ list: [], active: "", seq: 0, bag: {}, own: [], ima: "", v: 1 });

/** Mend a save in place (a hand-edited or older one): unknown species / looks / names / items are dropped or defaulted,
 *  never more than the cap, mood inside its range. → the same object. */
export function mend(S) {
    if (!S || typeof S !== "object") return blank();
    if (!Array.isArray(S.list)) S.list = [];
    S.list = S.list.filter(p => p && SPECIES[p.sp]).slice(0, TUNE.cap);
    S.seq = Math.max(S.seq | 0, ...S.list.map(p => +String(p.id || "").slice(1) || 0), 0);
    const seen = new Set();
    for (const p of S.list) {
        const sp = SPECIES[p.sp];
        if (!sp.looks.includes(p.look)) p.look = sp.looks[0];
        p.name = clamp(p.name | 0, 0, NAMES[p.sp].length - 1);
        if (typeof p.cn !== "string" || checkName(p.cn)) { p.cn = ""; p.cnOk = 0; }      // (a typed name that no longer passes: the list name)
        p.cnOk = p.cn && p.cnOk ? 1 : 0; p.cnDay = typeof p.cnDay === "string" ? p.cnDay : "";
        p.mood = clamp(Number.isFinite(p.mood) ? p.mood : TUNE.moodStart, TUNE.moodFloor, TUNE.moodMax);
        p.wear = p.wear && typeof p.wear === "object" ? p.wear : {};
        for (const slot of Object.keys(p.wear)) { const it = ITEMS[p.wear[slot]]; if (!it || it.kind !== "wear" || it.slot !== slot || !it.for.includes(p.sp)) delete p.wear[slot]; }
        p.tricks = Array.isArray(p.tricks) ? p.tricks.filter(id => TRICKS.some(t => t.id === id && t.for.includes(p.sp))) : [];
        p.learn = p.learn && typeof p.learn === "object" ? p.learn : { reps: 0, day: "" };
        p.day = typeof p.day === "string" ? p.day : "";
        p.pets = p.pets | 0; p.plays = p.plays | 0;
        if (typeof p.id !== "string" || seen.has(p.id)) p.id = "p" + (++S.seq);
        seen.add(p.id);
    }
    if (!S.list.some(p => p.id === S.active)) S.active = "";
    S.bag = S.bag && typeof S.bag === "object" ? S.bag : {};
    for (const k of Object.keys(S.bag)) if (!ITEMS[k] || ITEMS[k].kind !== "food" || !(S.bag[k] > 0)) delete S.bag[k];
    S.own = Array.isArray(S.own) ? S.own.filter(id => ITEMS[id] && ITEMS[id].kind !== "food") : [];
    if (typeof S.ima !== "string") S.ima = "";
    return S;
}

/** Its name from the LIST (always there underneath a typed one: what other players see until the server says yes). */
export const listName = p => (p && NAMES[p.sp] ? NAMES[p.sp][p.name | 0] || NAMES[p.sp][0] : "");
/** Its name on HER screen: the one she typed, else the list name. */
export const petName = p => (p && p.cn ? p.cn : listName(p));
/** Its name for OTHER players as her own game knows it: the typed one only after the server's yes. */
export const publicName = p => (p && p.cn && p.cnOk ? p.cn : listName(p));

// ── a TYPED name (other players read it: treated like a username — the same blocklists; the SERVER decides) ──
export const NAME_MAX = 14;
/** Tidy what she typed: trimmed, single spaces. */
export const tidyName = s => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
/** → "" (fine) | "empty" | "long" | "chars" | "rude" | "staff" | "contact". (1–14: letters, digits, space, ' and -) */
export function checkName(text) {
    const n = String(text == null ? "" : text);
    if (!n.trim()) return "empty";
    if (n !== tidyName(n)) return "chars";
    if (n.length > NAME_MAX) return "long";
    if (!/^[A-Za-z0-9 '-]+$/.test(n) || !/[A-Za-z0-9]/.test(n)) return "chars";
    return blocked(n);
}
/** A line for each reason (interface text; the refusal is the username's own polite one). */
export const NAME_WHY = {
    empty: "Type a name, or tap an idea.", long: `Use ${NAME_MAX} characters or fewer.`, chars: "Use letters, numbers, spaces, ' and -.",
    rude: "Let's pick a friendlier name.", staff: "That name is kept for the game's helpers.", contact: "No contact details in a name, please.",
    day: "You can change the name again tomorrow.", refused: "That name can't be used. Pick another.",
};
/** Give a pet a name: an index into the list (any time), or a typed text (checked; at most one typed change a real day —
 *  a name is not a chat line). → { ok, typed } | { ok: false, why }. A typed name starts WITHOUT the server's yes (cnOk 0). */
export function setName(S, id, name, today) {
    const p = S.list.find(q => q.id === id);
    if (!p) return { ok: false, why: "unknown" };
    if (Number.isInteger(name)) {
        if (!(name >= 0 && name < NAMES[p.sp].length)) return { ok: false, why: "chars" };
        p.name = name; p.cn = ""; p.cnOk = 0;
        return { ok: true, typed: false };
    }
    const t = tidyName(name), li = NAMES[p.sp].indexOf(t);
    if (li >= 0) { p.name = li; p.cn = ""; p.cnOk = 0; return { ok: true, typed: false }; }      // (she typed a list name: it IS the list name)
    const why = checkName(t);
    if (why) return { ok: false, why };
    if (t === p.cn) return { ok: true, typed: true };
    if (p.cnDay === today) return { ok: false, why: "day" };
    p.cn = t; p.cnOk = 0; p.cnDay = today;
    return { ok: true, typed: true };
}
/** The server answered about her typed name: yes → other players may see it; no → back to the list name. */
export function nameAnswer(S, id, text, yes) {
    const p = S.list.find(q => q.id === id);
    if (!p || !p.cn || p.cn !== text) return false;
    if (yes) p.cnOk = 1; else { p.cn = ""; p.cnOk = 0; }
    return true;
}
/** A pet's number (the "3" of "p3"): how the server and other players tell her pets apart. */
export const petNo = p => +String((p && p.id) || "").slice(1) || 0;
export const speciesOf = p => (p ? SPECIES[p.sp] : null);
/** Does this kind of pet come along with her (a goldfish doesn't)? */
export const comesAlong = p => !!(p && SPECIES[p.sp] && SPECIES[p.sp].comes !== "home");
export const feeling = p => (!p ? "" : p.mood < TUNE.sulk ? "sulk" : p.mood >= TUNE.happy ? "happy" : "ok");

/** May she adopt this? → { ok, price } | { ok: false, why: "unknown" | "full" | "name" | "poor" } (coins = what she can pay). */
export function canAdopt(S, sp, look, name, coins) {
    const def = SPECIES[sp];
    if (!def) return { ok: false, why: "unknown" };
    look = look || def.looks[0];
    const L = LOOKS[lookKey(sp, look)];
    if (!L || !def.looks.includes(look)) return { ok: false, why: "unknown" };
    if (S.list.length >= TUNE.cap) return { ok: false, why: "full", price: L.price };
    if (name != null && !(Number.isInteger(name) && name >= 0 && name < NAMES[sp].length)) return { ok: false, why: "name", price: L.price };
    if (coins != null && coins < L.price) return { ok: false, why: "poor", price: L.price };
    return { ok: true, price: L.price, look };
}
/** A name she hasn't used yet for this species (the first free one; 0 when all are taken). */
export function freeName(S, sp) {
    const used = new Set(S.list.filter(p => p.sp === sp).map(p => p.name));
    for (let i = 0; i < NAMES[sp].length; i++) if (!used.has(i)) return i;
    return 0;
}
/** Add the pet (the fee is the caller's business). The first pet that can come along becomes the one with her. */
export function adopt(S, sp, look, name, today) {
    const p = { id: "p" + (++S.seq), sp, look, name: name | 0, mood: TUNE.moodStart, wear: {}, tricks: [], learn: { reps: 0, day: "" }, day: today, pets: 0, plays: 0, at: today };
    S.list.push(p);
    if (!S.active && comesAlong(p)) S.active = p.id;
    return p;
}

/** A NEW DAY for one pet: mood slips for each day that passed that wasn't a rest day (`rest(dayKey)` → Shabbos / Yom Tov),
 *  the day's counters reset, and a pet that starts the day sulking was fed by Ima (→ { ima: true }). Idempotent per day. */
export function newDay(p, today, rest = () => false) {
    if (!p.day) { p.day = today; return { days: 0, ima: false }; }
    const n = daysBetween(p.day, today);
    if (n < -1) { p.day = today; p.pets = 0; p.plays = 0; }      // (the phone's clock was put back: the pet's day begins again, or it was petted out until that day)
    if (n <= 0) return { days: 0, ima: false };
    let lost = 0;
    for (let i = 1; i <= Math.min(n, 30); i++) if (!rest(addDays(p.day, i))) lost += TUNE.moodDay;
    p.mood = clamp(p.mood - lost, TUNE.moodFloor, TUNE.moodMax);
    p.day = today; p.pets = 0; p.plays = 0;
    let ima = false;
    if (p.mood < TUNE.sulk && !rest(today)) { p.mood = Math.max(p.mood, TUNE.imaFed); ima = true; }
    return { days: n, ima };
}

/** Can this item be used on / by this pet? */
export const fits = (item, p) => !!(item && p && item.for.includes(p.sp));
/** Feed from the bag: → { ok, mood } | { ok: false, why: "none" | "wrong" | "full" }. */
export function feed(S, p, itemId) {
    const it = ITEMS[itemId];
    if (!it || it.kind !== "food" || !fits(it, p)) return { ok: false, why: "wrong" };
    if (!(S.bag[itemId] > 0)) return { ok: false, why: "none" };
    if (p.mood >= TUNE.moodMax) return { ok: false, why: "full" };
    S.bag[itemId]--; if (S.bag[itemId] <= 0) delete S.bag[itemId];
    p.mood = clamp(p.mood + it.mood, TUNE.moodFloor, TUNE.moodMax);
    return { ok: true, mood: p.mood };
}
/** The food in the bag this pet eats, best first ("" = none). */
export function foodFor(S, p) {
    return ITEM_ORDER.filter(id => ITEMS[id].kind === "food" && S.bag[id] > 0 && fits(ITEMS[id], p)).sort((a, b) => ITEMS[b].mood - ITEMS[a].mood)[0] || "";
}
/** ✋ pet it: always nice; counted for mood only `petCap` times a day. → mood gained */
export function petIt(p) { p.pets++; if (p.pets > TUNE.petCap) return 0; const m = p.mood; p.mood = clamp(m + TUNE.petGain, TUNE.moodFloor, TUNE.moodMax); return p.mood - m; }
/** A round of play (fetch, a toy): counted `playCap` times a day. → mood gained */
export function play(p) { p.plays++; if (p.plays > TUNE.playCap) return 0; const m = p.mood; p.mood = clamp(m + TUNE.playGain, TUNE.moodFloor, TUNE.moodMax); return p.mood - m; }

/** Put an item in her hands (bought or given): food → the bag, a toy / a thing to wear → owned once. */
export function grant(S, itemId) {
    const it = ITEMS[itemId];
    if (!it) return { ok: false, why: "unknown" };
    if (it.kind === "food") { S.bag[itemId] = (S.bag[itemId] | 0) + it.uses; return { ok: true, count: S.bag[itemId] }; }
    if (S.own.includes(itemId)) return { ok: false, why: "owned" };
    S.own.push(itemId);
    return { ok: true };
}
/** Dress a pet in something she owns (itemId "" / null = take that slot off). */
export function dress(S, p, itemId, slot) {
    if (!itemId) { if (slot) delete p.wear[slot]; else p.wear = {}; return { ok: true }; }
    const it = ITEMS[itemId];
    if (!it || it.kind !== "wear" || !fits(it, p)) return { ok: false, why: "wrong" };
    if (!S.own.includes(itemId)) return { ok: false, why: "none" };
    p.wear[it.slot] = itemId;
    return { ok: true };
}

/** The tricks this kind of pet can ever learn, in order. */
export const tricksFor = p => TRICKS.filter(t => t.for.includes(p.sp));
/** The trick it is learning now (null = knows them all / can't). */
export const learning = p => tricksFor(p).find(t => !p.tricks.includes(t.id)) || null;
/** She asks for the trick it is learning: a practice rep. After `trickReps` reps, on a day at least `trickGapDays` after the
 *  last trick was learnt, it knows it. → { learnt: id | "", reps, need, wait: bool (enough reps — it needs another day) } */
export function practice(p, today) {
    const t = learning(p);
    if (!t || feeling(p) === "sulk") return { learnt: "", reps: p.learn.reps | 0, need: TUNE.trickReps, wait: false, sulk: !!t };
    p.learn.reps = Math.min(TUNE.trickReps, (p.learn.reps | 0) + 1);
    const rested = !p.learn.day || Math.abs(daysBetween(p.learn.day, today)) >= TUNE.trickGapDays;
    if (p.learn.reps >= TUNE.trickReps && rested) { p.tricks.push(t.id); p.learn = { reps: 0, day: today }; return { learnt: t.id, reps: 0, need: TUNE.trickReps, wait: false }; }
    return { learnt: "", reps: p.learn.reps, need: TUNE.trickReps, wait: p.learn.reps >= TUNE.trickReps };
}

// ── what other players get: a pet in a few bytes ("d1.4.cs" ≈ 6–9 characters on the update she already sends) ──
// (the arcade's prize wear — never sold, so not in ITEM_ORDER — comes AFTER: the letters already on the wire never move)
const WEAR_IDS = ITEM_ORDER.filter(id => ITEMS[id].kind === "wear").concat(Object.keys(ITEMS).filter(id => ITEMS[id].prize && ITEMS[id].kind === "wear"));
const B36 = "0123456789abcdefghijklmnopqrstuvwxyz";
/** pet → "<species index><look index>.<name index>.<a letter per thing worn>" (+ "~<pet number>" once the server said yes to a typed name) */
export function toWire(p) {
    if (!p || !SPECIES[p.sp]) return "";
    const s = WIRE_ORDER.indexOf(p.sp), l = Math.max(0, SPECIES[p.sp].looks.indexOf(p.look));
    const w = Object.values(p.wear || {}).map(id => B36[WEAR_IDS.indexOf(id) + 1] || "").join("");
    return `${B36[s]}${B36[l]}.${(p.name | 0).toString(36)}${w ? "." + w : ""}${p.cn && p.cnOk && petNo(p) ? "~" + petNo(p).toString(36) : ""}`;
}
/** "…" → { sp, look, name (index), wear: { slot: itemId } } | null — never trusts the sender (bad input = no pet). */
export function fromWire(str) {
    if (typeof str !== "string" || str.length < 4 || str.length > 16) return null;
    const [body, tail] = str.split("~");
    const cn = tail && /^[0-9a-z]{1,3}$/.test(tail) ? parseInt(tail, 36) : 0;      // (a typed name exists: ASK THE SERVER for it — the text itself never rides the wire)
    const [a, n, w = ""] = body.split(".");
    if (!a || a.length !== 2 || n == null) return null;
    const sp = WIRE_ORDER[B36.indexOf(a[0])];
    if (!sp) return null;
    const look = SPECIES[sp].looks[B36.indexOf(a[1])];
    const name = parseInt(n, 36);
    if (!look || !(name >= 0 && name < NAMES[sp].length)) return null;
    const wear = {};
    for (const ch of w) { const it = ITEMS[WEAR_IDS[B36.indexOf(ch) - 1]]; if (it && it.for.includes(sp)) wear[it.slot] = it.id; }
    return { sp, look, name, wear, cn };
}
